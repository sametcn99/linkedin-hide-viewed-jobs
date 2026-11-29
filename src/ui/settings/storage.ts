import { DEFAULTS, STORAGE_KEYS } from "../../constants/config";
import { initialSettings } from "./defaults";
import type { ColorKey, PopupSettings } from "./types";

const storageGet = (keys: string[]): Promise<Record<string, unknown>> =>
	new Promise((resolve) =>
		(
			chrome.storage.local.get as unknown as (
				keys: string[],
				callback: (items: Record<string, unknown>) => void,
			) => void
		)(keys, resolve),
	);

export const storageSet = (value: Record<string, string>): void => {
	void chrome.storage.local.set(value);
};

export function parseKeywords(value: unknown): string[] {
	if (typeof value !== "string") return [];
	try {
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed)
			? parsed.filter((item): item is string => typeof item === "string")
			: [];
	} catch {
		return [];
	}
}

export async function getPopupSettings(): Promise<PopupSettings> {
	const result = await storageGet(Object.values(STORAGE_KEYS));
	const opacity =
		typeof result[STORAGE_KEYS.OPACITY] === "string"
			? Number(result[STORAGE_KEYS.OPACITY])
			: NaN;
	return {
		showHidden: result[STORAGE_KEYS.SHOW_HIDDEN] === "1",
		scrollGuard: result[STORAGE_KEYS.SCROLL_GUARD] !== "0",
		reloadNavigation: result[STORAGE_KEYS.RELOAD_NAVIGATION] === "1",
		detectionMode:
			result[STORAGE_KEYS.DETECTION_MODE] === "highlight"
				? "highlight"
				: "hide",
		colors: {
			viewed:
				(result[STORAGE_KEYS.VIEWED_COLOR] as string) ||
				DEFAULTS[STORAGE_KEYS.VIEWED_COLOR],
			applied:
				(result[STORAGE_KEYS.APPLIED_COLOR] as string) ||
				DEFAULTS[STORAGE_KEYS.APPLIED_COLOR],
			active:
				(result[STORAGE_KEYS.ACTIVE_COLOR] as string) ||
				DEFAULTS[STORAGE_KEYS.ACTIVE_COLOR],
			keyword:
				(result[STORAGE_KEYS.KEYWORD_COLOR] as string) ||
				DEFAULTS[STORAGE_KEYS.KEYWORD_COLOR],
		},
		opacity: Number.isFinite(opacity)
			? Math.max(0, Math.min(1, opacity))
			: initialSettings.opacity,
		keywords: parseKeywords(result[STORAGE_KEYS.CUSTOM_KEYWORDS]),
	};
}

export function getColorStorageKey(key: ColorKey): string {
	return {
		viewed: STORAGE_KEYS.VIEWED_COLOR,
		applied: STORAGE_KEYS.APPLIED_COLOR,
		active: STORAGE_KEYS.ACTIVE_COLOR,
		keyword: STORAGE_KEYS.KEYWORD_COLOR,
	}[key];
}
