import { refreshToolbar } from "./services/ToolbarStatus";
import { checkForUpdate } from "./services/UpdateService";

const checkForLatestUpdate = () =>
	void checkForUpdate(chrome.runtime.getManifest().version);

chrome.runtime.onInstalled.addListener(() => {
	checkForLatestUpdate();
	void chrome.action.setBadgeBackgroundColor({ color: "#0a66c2" });
});

chrome.runtime.onStartup.addListener(() => {
	checkForLatestUpdate();
});

chrome.alarms.create("lhvj-update-check", {
	periodInMinutes: 24 * 60,
});

chrome.alarms.onAlarm.addListener((alarm) => {
	if (alarm.name === "lhvj-update-check") checkForLatestUpdate();
});

chrome.action.onClicked.addListener(() => {
	void chrome.tabs.create({
		url: chrome.runtime.getURL("index.html"),
	});
});

chrome.tabs.onUpdated.addListener((_tabId, change, tab) => {
	if (
		change.url ||
		((change.status || change.discarded !== undefined) &&
			tab.url?.startsWith("https://www.linkedin.com/jobs"))
	) {
		refreshToolbar();
	}
});
chrome.tabs.onRemoved.addListener(refreshToolbar);
chrome.tabs.onReplaced?.addListener(refreshToolbar);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
	if (message.type === "jobs-stats-changed" && sender.tab) {
		refreshToolbar();
		return;
	}
	if (message.type !== "get-settings") return;
	chrome.storage.local.get(null, (result) => {
		const settings: Record<string, unknown> = {};
		for (const [key, value] of Object.entries(result)) {
			if (key.startsWith("lhvj-")) settings[key] = value;
		}
		sendResponse(settings);
	});
	return true;
});

refreshToolbar();
