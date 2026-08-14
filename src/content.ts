import { App } from "./App";
import { ChromeStorageService } from "./storage/ChromeStorageService";

const storage = new ChromeStorageService();

const isFrameVisible = (frame: Element): boolean => {
	const style = window.getComputedStyle(frame);
	return (
		style.display !== "none" &&
		style.visibility !== "hidden" &&
		Number.parseFloat(style.opacity || "1") !== 0
	);
};

/**
 * Only the document currently presenting the Jobs UI should answer popup
 * stats requests. LinkedIn keeps its `/preload` interop iframe mounted while
 * it is hidden, so letting every injected frame answer would make the popup
 * receive an arbitrary frame's count.
 */
const shouldRespondWithStats = (): boolean => {
	const frameElement = window.frameElement;
	if (frameElement) {
		return (
			frameElement.matches('iframe[data-testid="interop-iframe"]') &&
			isFrameVisible(frameElement)
		);
	}

	const visibleInteropFrame = document.querySelector(
		'iframe[data-testid="interop-iframe"]',
	);
	return !visibleInteropFrame || !isFrameVisible(visibleInteropFrame);
};

storage.ready().then(() => {
	const app = new App(storage);

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", () => app.init(), {
			once: true,
		});
	} else {
		app.init();
	}

	chrome.storage.onChanged.addListener((changes, areaName) => {
		if (areaName !== "local") return;

		const lhvjChanges: Record<
			string,
			{ newValue?: string; oldValue?: string }
		> = {};
		let hasRelevantChange = false;

		for (const [key, change] of Object.entries(changes)) {
			if (!key.startsWith("lhvj-") || typeof change?.newValue === "undefined")
				continue;
			if (change.newValue !== change.oldValue) hasRelevantChange = true;
			if (typeof change.newValue === "string") {
				lhvjChanges[key] = {
					newValue: change.newValue,
					oldValue: change.oldValue as string | undefined,
				};
			} else {
				lhvjChanges[key] = {
					newValue: undefined,
					oldValue: change.oldValue as string | undefined,
				};
			}
		}

		if (!hasRelevantChange) return;

		storage.updateCacheFromChanges(lhvjChanges);
		app.refreshSettings();
	});

	chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
		if (message.type === "get-stats") {
			if (!shouldRespondWithStats()) return false;
			sendResponse(app.getStats());
			return true;
		}
	});
});
