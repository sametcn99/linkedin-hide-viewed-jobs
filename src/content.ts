import { App } from "./App";
import { ChromeStorageService } from "./storage/ChromeStorageService";
import type { StatsResponse } from "./types";

const storage = new ChromeStorageService();

const isFrameVisible = (frame: Element): boolean => {
	if (frame.hasAttribute("hidden")) return false;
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
	if (window !== window.top) {
		return (
			!!frameElement?.matches('iframe[data-testid="interop-iframe"]') &&
			isFrameVisible(frameElement)
		);
	}

	const visibleInteropFrame = document.querySelector(
		'iframe[data-testid="interop-iframe"]',
	);
	return !visibleInteropFrame || !isFrameVisible(visibleInteropFrame);
};

let reportedCount: number | null = null;

const reportStatsChange = (stats: StatsResponse): void => {
	const count =
		stats.isJobsPage && shouldRespondWithStats() ? stats.hiddenCount : null;
	if (count === reportedCount) return;
	reportedCount = count;
	void chrome.runtime.sendMessage({ type: "jobs-stats-changed" }).catch(() => {
		// The extension may have been reloaded while the page was open.
	});
};

storage.ready().then(() => {
	const app = new App(storage, reportStatsChange);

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

		for (const [key, change] of Object.entries(changes)) {
			if (!key.startsWith("lhvj-") || change.newValue === change.oldValue)
				continue;
			lhvjChanges[key] = {
				newValue:
					typeof change.newValue === "string" ? change.newValue : undefined,
				oldValue:
					typeof change.oldValue === "string" ? change.oldValue : undefined,
			};
		}

		if (Object.keys(lhvjChanges).length === 0) return;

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
