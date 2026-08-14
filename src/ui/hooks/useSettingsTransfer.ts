import { useRef, useState } from "react";
import { STORAGE_KEYS } from "../../constants/config";
import type { PopupMessage } from "../settings/types";

type ImportSettings = Record<string, unknown>;

const getStoredSettings = () =>
	new Promise<Record<string, unknown>>((resolve) =>
		(
			chrome.storage.local.get as unknown as (
				keys: string[],
				callback: (items: Record<string, unknown>) => void,
			) => void
		)(Object.values(STORAGE_KEYS), resolve),
	);

export function useSettingsTransfer() {
	const fileInput = useRef<HTMLInputElement>(null);
	const [importData, setImportData] = useState<ImportSettings | null>(null);
	const [message, setMessage] = useState<PopupMessage | null>(null);

	const exportSettings = async () => {
		const settings = await getStoredSettings();
		const manifest = chrome.runtime.getManifest();
		const payload = {
			_meta: {
				name: manifest.name,
				version: manifest.version,
				exportedAt: new Date().toISOString(),
			},
			settings,
		};
		const url = URL.createObjectURL(
			new Blob([JSON.stringify(payload, null, 2)], {
				type: "application/json",
			}),
		);
		const link = document.createElement("a");
		link.href = url;
		link.download = `lhvj-settings-${manifest.version}.json`;
		link.click();
		URL.revokeObjectURL(url);
		setMessage({ text: "Settings exported", error: false });
	};

	const readImport = (file: File) => {
		const reader = new FileReader();
		reader.onload = () => {
			try {
				const parsed = JSON.parse(reader.result as string) as {
					settings?: Record<string, unknown>;
				};
				const allowed = new Set(Object.values(STORAGE_KEYS));
				const filtered = Object.fromEntries(
					Object.entries(parsed.settings ?? {}).filter(([key]) =>
						allowed.has(key),
					),
				);
				if (!Object.keys(filtered).length)
					throw new Error("No valid settings found");
				setImportData(filtered);
			} catch (error) {
				setMessage({
					text: error instanceof Error ? error.message : "Failed to parse file",
					error: true,
				});
			}
		};
		reader.readAsText(file);
	};

	const applyImport = async (replace: boolean) => {
		if (!importData) return;
		if (replace) await chrome.storage.local.remove(Object.values(STORAGE_KEYS));
		await chrome.storage.local.set(importData);
		window.location.reload();
	};

	return {
		fileInput,
		importData,
		message,
		exportSettings,
		readImport,
		applyImport,
		cancelImport: () => setImportData(null),
	};
}
