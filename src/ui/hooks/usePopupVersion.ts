import { useEffect, useState } from "react";

export function usePopupVersion(): string {
	const [version, setVersion] = useState("");
	useEffect(() => {
		try {
			setVersion(chrome.runtime.getManifest().version);
		} catch {
			setVersion("");
		}
	}, []);
	return version;
}
