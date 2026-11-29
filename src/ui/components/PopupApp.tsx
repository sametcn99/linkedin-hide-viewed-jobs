import { STORAGE_KEYS } from "../../constants/config";
import { usePopupSettings } from "../hooks/usePopupSettings";
import { usePopupStats } from "../hooks/usePopupStats";
import { usePopupUpdates } from "../hooks/usePopupUpdates";
import { usePopupVersion } from "../hooks/usePopupVersion";
import { useSettingsTransfer } from "../hooks/useSettingsTransfer";
import { ImportSettingsDialog } from "./data/ImportSettingsDialog";
import { SettingsTransferPanel } from "./data/SettingsTransferPanel";
import { SettingsHeader } from "./PopupHeader";
import { DetectionModePanel } from "./settings/DetectionModePanel";
import { GeneralSettings } from "./settings/GeneralSettings";
import { HighlightSettings } from "./settings/HighlightSettings";
import { KeywordsPanel } from "./settings/KeywordsPanel";
import { SettingSwitch } from "./settings/SettingSwitch";
import { UpdatePanel } from "./updates/UpdatePanel";

export function SettingsPage() {
	const version = usePopupVersion();
	const stats = usePopupStats();
	const settings = usePopupSettings();
	const updates = usePopupUpdates(version);
	const transfer = useSettingsTransfer(settings.reloadSettings);
	const { showHidden, detectionMode } = settings.settings;

	return (
		<>
			<SettingsHeader stats={stats} />

			<main className="page-width settings-layout">
				<div className="settings-column">
					<section
						className="settings-section"
						aria-labelledby="filter-heading"
					>
						<h2 id="filter-heading">Job filtering</h2>
						<SettingSwitch
							label="Filter viewed jobs"
							checked={showHidden}
							onChange={(value) =>
								settings.updateSetting(
									STORAGE_KEYS.SHOW_HIDDEN,
									value ? "1" : "0",
									{
										showHidden: value,
									},
								)
							}
						/>
						<DetectionModePanel
							value={detectionMode}
							onChange={settings.setDetectionMode}
						/>
					</section>

					<KeywordsPanel
						keywords={settings.settings.keywords}
						duplicate={settings.duplicateKeyword}
						onAdd={settings.addKeyword}
						onRemove={settings.removeKeyword}
					/>

					{detectionMode === "highlight" && (
						<HighlightSettings
							settings={settings.settings}
							onColorChange={settings.updateColor}
							onOpacityChange={settings.updateOpacity}
							onReset={settings.resetAppearance}
						/>
					)}
				</div>

				<div className="settings-column secondary-settings">
					<GeneralSettings
						settings={settings.settings}
						onChange={settings.updateSetting}
					/>
					<SettingsTransferPanel
						fileInput={transfer.fileInput}
						message={transfer.message}
						onExport={() => void transfer.exportSettings()}
						onImport={transfer.readImport}
					/>
					<UpdatePanel
						version={version}
						updateInfo={updates.updateInfo}
						checking={updates.checking}
						message={updates.message}
						onCheck={() => void updates.checkForUpdates()}
					/>
				</div>
			</main>

			<ImportSettingsDialog
				open={Boolean(transfer.importData)}
				saving={transfer.importing}
				onCancel={transfer.cancelImport}
				onMerge={() => void transfer.applyImport(false)}
				onReplace={() => void transfer.applyImport(true)}
			/>
		</>
	);
}
