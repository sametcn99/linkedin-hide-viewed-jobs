import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { Box, Container, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { usePopupSettings } from "../hooks/usePopupSettings";
import { usePopupStats } from "../hooks/usePopupStats";
import { usePopupUpdates } from "../hooks/usePopupUpdates";
import { usePopupVersion } from "../hooks/usePopupVersion";
import { useSettingsTransfer } from "../hooks/useSettingsTransfer";
import { ImportSettingsDialog } from "./data/ImportSettingsDialog";
import { SettingsTransferPanel } from "./data/SettingsTransferPanel";
import { FeedbackToasts } from "./FeedbackToasts";
import { PopupHeader } from "./PopupHeader";
import { StatusBanners } from "./StatusBanners";
import { DetectionModePanel } from "./settings/DetectionModePanel";
import { GeneralSettings } from "./settings/GeneralSettings";
import { HighlightSettings } from "./settings/HighlightSettings";
import { KeywordsPanel } from "./settings/KeywordsPanel";
import { UpdatePanel } from "./updates/UpdatePanel";

export function PopupApp() {
	const version = usePopupVersion();
	const stats = usePopupStats();
	const settings = usePopupSettings();
	const updates = usePopupUpdates(version);
	const transfer = useSettingsTransfer();
	const duplicateMessage = useMemo(
		() =>
			settings.duplicateKeyword
				? { text: "Keyword already added", error: true }
				: null,
		[settings.duplicateKeyword],
	);

	return (
		<Box
			sx={{
				minWidth: 320,
				minHeight: "100vh",
				background:
					"radial-gradient(circle at 50% 0%, #172b3b 0, #090c0f 34rem, #000 72rem)",
			}}
		>
			<PopupHeader version={version} stats={stats} />
			<Container component="main" maxWidth="lg" sx={{ py: { xs: 3, sm: 4.5 } }}>
				<StatusBanners stats={stats} updateInfo={updates.updateInfo} />
				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							lg: "minmax(0, 1.65fr) minmax(300px, .85fr)",
						},
						gap: { xs: 2, sm: 3 },
						mt: 3,
					}}
				>
					<Stack spacing={{ xs: 2, sm: 3 }}>
						<GeneralSettings
							settings={settings.settings}
							onChange={settings.updateSetting}
						/>
						<DetectionModePanel
							value={settings.settings.detectionMode}
							onChange={settings.setDetectionMode}
						/>
						{settings.settings.detectionMode === "highlight" && (
							<HighlightSettings
								settings={settings.settings}
								onColorChange={settings.updateColor}
								onOpacityChange={settings.updateOpacity}
								onReset={settings.resetAppearance}
							/>
						)}
						<KeywordsPanel
							keywords={settings.settings.keywords}
							duplicate={settings.duplicateKeyword}
							onAdd={settings.addKeyword}
							onRemove={settings.removeKeyword}
						/>
					</Stack>
					<Stack
						spacing={{ xs: 2, sm: 3 }}
						sx={{
							alignSelf: "start",
							position: { lg: "sticky" },
							top: { lg: 24 },
						}}
					>
						<UpdatePanel
							version={version}
							updateInfo={updates.updateInfo}
							checking={updates.checking}
							onCheck={() => void updates.checkForUpdates()}
						/>
						<SettingsTransferPanel
							fileInput={transfer.fileInput}
							onExport={() => void transfer.exportSettings()}
							onImport={transfer.readImport}
						/>
					</Stack>
				</Box>
				<Typography
					component="footer"
					variant="caption"
					color="text.secondary"
					textAlign="center"
					sx={{ display: "block", mt: { xs: 4, sm: 6 } }}
				>
					Settings are stored locally in your browser.
				</Typography>
			</Container>
			<ImportSettingsDialog
				open={Boolean(transfer.importData)}
				onCancel={transfer.cancelImport}
				onMerge={() => void transfer.applyImport(false)}
				onReplace={() => void transfer.applyImport(true)}
			/>
			<FeedbackToasts
				messages={[updates.message, transfer.message, duplicateMessage]}
			/>
		</Box>
	);
}
