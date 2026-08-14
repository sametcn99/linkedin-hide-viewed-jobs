import { DEFAULTS, STORAGE_KEYS } from "../../constants/config";
import type { PopupSettings } from "./types";

export const initialSettings: PopupSettings = {
	showHidden: false,
	scrollGuard: true,
	reloadNavigation: false,
	detectionMode: "hide",
	colors: {
		viewed: DEFAULTS[STORAGE_KEYS.VIEWED_COLOR],
		applied: DEFAULTS[STORAGE_KEYS.APPLIED_COLOR],
		active: DEFAULTS[STORAGE_KEYS.ACTIVE_COLOR],
		keyword: DEFAULTS[STORAGE_KEYS.KEYWORD_COLOR],
	},
	opacity: 0.1,
	keywords: [],
};
