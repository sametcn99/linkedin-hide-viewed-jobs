import { useEffect, useState } from "react";
import { getLiveJobsStats } from "../../services/LiveJobsStats";
import type { StatsResponse } from "../../types";

const emptyStats: StatsResponse = {
	hiddenCount: 0,
	isJobsPage: false,
	cooldownSecondsLeft: 0,
};

export function usePopupStats(): StatsResponse {
	const [stats, setStats] = useState(emptyStats);
	useEffect(() => {
		let closed = false;
		let timer: number;
		const refresh = async () => {
			try {
				const tabs = await getLiveJobsStats();
				if (closed) return;
				setStats({
					isJobsPage: tabs.length > 0,
					hiddenCount: tabs.reduce((total, tab) => total + tab.hiddenCount, 0),
					cooldownSecondsLeft: Math.max(
						0,
						...tabs.map((tab) => tab.cooldownSecondsLeft),
					),
				});
			} catch {
				if (!closed) setStats(emptyStats);
			} finally {
				if (!closed) timer = window.setTimeout(() => void refresh(), 1000);
			}
		};
		void refresh();
		return () => {
			closed = true;
			window.clearTimeout(timer);
		};
	}, []);
	return stats;
}
