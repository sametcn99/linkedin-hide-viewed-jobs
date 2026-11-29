export type TDetectionMode = "hide" | "highlight";
export type TDetectedJobState = "viewed" | "applied";
export type THighlightColorTarget = TDetectedJobState | "active" | "keyword";

export interface StatsResponse {
	hiddenCount: number;
	isJobsPage: boolean;
	cooldownSecondsLeft: number;
}
