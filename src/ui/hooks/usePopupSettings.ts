import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "../../constants/config";
import { initialSettings } from "../settings/defaults";
import {
	getColorStorageKey,
	getPopupSettings,
	storageSet,
} from "../settings/storage";
import type { ColorKey, DetectionMode, PopupSettings } from "../settings/types";

export function usePopupSettings() {
	const [settings, setSettings] = useState<PopupSettings>(initialSettings);
	const [duplicateKeyword, setDuplicateKeyword] = useState(false);

	useEffect(() => {
		void getPopupSettings().then(setSettings);
	}, []);

	const updateSetting = (
		key: string,
		value: string,
		patch: Partial<PopupSettings>,
	) => {
		storageSet({ [key]: value });
		setSettings((current) => ({ ...current, ...patch }));
	};

	const updateColor = (key: ColorKey, value: string) => {
		setSettings((current) => ({
			...current,
			colors: { ...current.colors, [key]: value },
		}));
		storageSet({ [getColorStorageKey(key)]: value });
	};

	const updateOpacity = (opacity: number) => {
		setSettings((current) => ({ ...current, opacity }));
		storageSet({ [STORAGE_KEYS.OPACITY]: opacity.toFixed(2) });
	};

	const resetAppearance = () => {
		setSettings((current) => ({
			...current,
			colors: { ...initialSettings.colors },
			opacity: initialSettings.opacity,
		}));
		for (const [key, value] of Object.entries(initialSettings.colors)) {
			storageSet({ [getColorStorageKey(key as ColorKey)]: value });
		}
		storageSet({ [STORAGE_KEYS.OPACITY]: initialSettings.opacity.toFixed(2) });
	};

	const addKeyword = (input: string) => {
		const value = input.trim().toLowerCase();
		if (!value) return false;
		if (settings.keywords.includes(value)) {
			setDuplicateKeyword(true);
			window.setTimeout(() => setDuplicateKeyword(false), 1800);
			return false;
		}
		const keywords = [...settings.keywords, value];
		setSettings((current) => ({ ...current, keywords }));
		storageSet({ [STORAGE_KEYS.CUSTOM_KEYWORDS]: JSON.stringify(keywords) });
		return true;
	};

	const removeKeyword = (keyword: string) => {
		const keywords = settings.keywords.filter((value) => value !== keyword);
		setSettings((current) => ({ ...current, keywords }));
		storageSet({ [STORAGE_KEYS.CUSTOM_KEYWORDS]: JSON.stringify(keywords) });
	};

	return {
		settings,
		reloadSettings: async () => setSettings(await getPopupSettings()),
		duplicateKeyword,
		updateSetting,
		updateColor,
		updateOpacity,
		resetAppearance,
		addKeyword,
		removeKeyword,
		setDetectionMode: (value: DetectionMode) =>
			updateSetting(STORAGE_KEYS.DETECTION_MODE, value, {
				detectionMode: value,
			}),
	};
}
