import { STORAGE_KEYS } from "../../../constants/config";
import type { PopupSettings } from "../../settings/types";
import { SettingSwitch } from "./SettingSwitch";

export function GeneralSettings({
	settings,
	onChange,
}: {
	settings: PopupSettings;
	onChange: (key: string, value: string, patch: Partial<PopupSettings>) => void;
}) {
	return (
		<section className="settings-section" aria-labelledby="browser-heading">
			<h2 id="browser-heading">Browser behavior</h2>
			<SettingSwitch
				label="Scroll Guard"
				hint="Slow down rapid scrolling through viewed jobs."
				checked={settings.scrollGuard}
				onChange={(value) =>
					onChange(STORAGE_KEYS.SCROLL_GUARD, value ? "1" : "0", {
						scrollGuard: value,
					})
				}
			/>
			<SettingSwitch
				label="Reload on navigation"
				hint="Reload LinkedIn when the page changes."
				checked={settings.reloadNavigation}
				onChange={(value) =>
					onChange(STORAGE_KEYS.RELOAD_NAVIGATION, value ? "1" : "0", {
						reloadNavigation: value,
					})
				}
			/>
		</section>
	);
}
