export type ColorKey = "viewed" | "applied" | "active" | "keyword";
export type DetectionMode = "hide" | "highlight";

export type PopupSettings = {
	showHidden: boolean;
	scrollGuard: boolean;
	reloadNavigation: boolean;
	detectionMode: DetectionMode;
	colors: Record<ColorKey, string>;
	opacity: number;
	keywords: string[];
};

export type PopupMessage = { text: string; error: boolean };
