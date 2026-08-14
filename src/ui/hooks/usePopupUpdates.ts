import { useEffect, useState } from "react";
import type { PopupMessage } from "../settings/types";
import { checkForUpdate, type UpdateInfo } from "../update-check";

export function usePopupUpdates(version: string) {
	const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
	const [message, setMessage] = useState<PopupMessage | null>(null);
	const [checking, setChecking] = useState(false);

	useEffect(() => {
		if (!version) return;
		let active = true;
		void checkForUpdate(version).then((info) => {
			if (active) setUpdateInfo(info);
		});
		return () => {
			active = false;
		};
	}, [version]);

	const checkForUpdates = async () => {
		setChecking(true);
		try {
			const info = await checkForUpdate(version || "0.0.0", { force: true });
			setUpdateInfo(info);
			setMessage({
				text: info.error
					? `Check failed: ${info.error}`
					: info.hasUpdate
						? `Update available: v${info.latestVersion}`
						: "You are on the latest version",
				error: Boolean(info.error),
			});
		} finally {
			setChecking(false);
		}
	};

	return { updateInfo, message, checking, checkForUpdates };
}
