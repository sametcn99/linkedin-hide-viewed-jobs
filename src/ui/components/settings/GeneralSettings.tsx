import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { Stack } from "@mui/material";
import { STORAGE_KEYS } from "../../../constants/config";
import type { PopupSettings } from "../../settings/types";
import { Panel, Setting } from "../common";

type Props = {
	settings: PopupSettings;
	onChange: (key: string, value: string, patch: Partial<PopupSettings>) => void;
};

export function GeneralSettings({ settings, onChange }: Props) {
	return (
		<Panel
			title="Core settings"
			subtitle="Choose how the extension behaves while you browse."
			icon={<TuneRoundedIcon fontSize="small" />}
		>
			<Stack spacing={1.25}>
				<Setting
					title="Enabled"
					hint="Master switch for the extension"
					checked={settings.showHidden}
					onChange={(value) =>
						onChange(STORAGE_KEYS.SHOW_HIDDEN, value ? "1" : "0", {
							showHidden: value,
						})
					}
				/>
				<Setting
					title="Scroll Guard"
					hint="Slows down rapid scrolling through viewed jobs"
					checked={settings.scrollGuard}
					onChange={(value) =>
						onChange(STORAGE_KEYS.SCROLL_GUARD, value ? "1" : "0", {
							scrollGuard: value,
						})
					}
				/>
				<Setting
					title="Reload on Navigation"
					hint="Re-scan the page after LinkedIn route changes"
					checked={settings.reloadNavigation}
					onChange={(value) =>
						onChange(STORAGE_KEYS.RELOAD_NAVIGATION, value ? "1" : "0", {
							reloadNavigation: value,
						})
					}
				/>
			</Stack>
		</Panel>
	);
}
