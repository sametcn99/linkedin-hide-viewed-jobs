import { checkForUpdate } from "./services/UpdateService";

const checkForLatestUpdate = () =>
	void checkForUpdate(chrome.runtime.getManifest().version);

chrome.runtime.onInstalled.addListener(() => {
	checkForLatestUpdate();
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

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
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
