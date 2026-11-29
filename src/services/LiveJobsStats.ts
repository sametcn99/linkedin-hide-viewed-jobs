import type { StatsResponse } from "../types";

const jobsUrls = [
	"https://www.linkedin.com/jobs",
	"https://www.linkedin.com/jobs/*",
];

export async function getLiveJobsStats(): Promise<StatsResponse[]> {
	const tabs = await chrome.tabs.query({ url: jobsUrls, discarded: false });
	const responses = await Promise.all(
		tabs.map(async ({ id }) => {
			if (id === undefined) return;
			try {
				const stats: StatsResponse | undefined = await chrome.tabs.sendMessage(
					id,
					{ type: "get-stats" },
				);
				if (stats?.isJobsPage) return stats;
			} catch {
				// The tab may still be loading or have navigated away.
			}
		}),
	);
	return responses.filter((stats) => stats !== undefined);
}
