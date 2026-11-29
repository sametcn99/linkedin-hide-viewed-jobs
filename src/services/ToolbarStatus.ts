import { getLiveJobsStats } from "./LiveJobsStats";

const connectedIcon = {
	16: "/assets/icons/favicon-16x16.png",
	32: "/assets/icons/favicon-32x32.png",
};
const disconnectedIcon = {
	16: "/assets/icons/toolbar-disabled-16.png",
	32: "/assets/icons/toolbar-disabled-32.png",
};

let lastConnected: boolean | undefined;
let lastCount: number | undefined;
let refreshPending = false;
let refreshing = false;

export function refreshToolbar(): void {
	refreshPending = true;
	if (refreshing) return;
	refreshing = true;
	void updateToolbar();
}

async function updateToolbar(): Promise<void> {
	try {
		while (refreshPending) {
			refreshPending = false;
			const stats = await getLiveJobsStats();
			if (refreshPending) continue;

			const connected = stats.length > 0;
			const count = stats.reduce((total, tab) => total + tab.hiddenCount, 0);
			if (connected === lastConnected && count === lastCount) continue;

			if (connected !== lastConnected) {
				await chrome.action.setIcon({
					path: connected ? connectedIcon : disconnectedIcon,
				});
			}

			const title = connected
				? `Hide Viewed Jobs — ${count} detected`
				: "Hide Viewed Jobs — waiting for a LinkedIn Jobs tab";
			await Promise.all([
				chrome.action.setBadgeText({
					text: count > 9999 ? "10k+" : count > 0 ? String(count) : "",
				}),
				chrome.action.setTitle({ title }),
			]);
			lastConnected = connected;
			lastCount = count;
		}
	} catch (error) {
		console.warn("Could not refresh the toolbar status", error);
	} finally {
		refreshing = false;
		if (refreshPending) refreshToolbar();
	}
}
