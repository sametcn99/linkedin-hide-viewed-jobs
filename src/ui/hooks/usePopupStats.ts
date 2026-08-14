import { useEffect, useState } from "react";
import type { StatsResponse } from "../types";

const emptyStats: StatsResponse = {
	hiddenCount: 0,
	isJobsPage: false,
	cooldownSecondsLeft: 0,
};

export function usePopupStats(): StatsResponse {
	const [stats, setStats] = useState(emptyStats);
	useEffect(() => {
		const refresh = async () => {
			try {
				const tabs = await chrome.tabs.query({
					url: [
						"https://www.linkedin.com/jobs",
						"https://www.linkedin.com/jobs/*",
					],
				});
				const tab = tabs.find((item) => item.id !== undefined);
				if (!tab?.id) return setStats(emptyStats);
				setStats(
					(await chrome.tabs.sendMessage(tab.id, {
						type: "get-stats",
					})) as StatsResponse,
				);
			} catch {
				setStats(emptyStats);
			}
		};
		void refresh();
		const timer = window.setInterval(() => void refresh(), 1000);
		return () => window.clearInterval(timer);
	}, []);
	return stats;
}
