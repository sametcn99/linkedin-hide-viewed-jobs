import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import {
	Box,
	IconButton,
	Slider,
	TextField,
	Tooltip,
	Typography,
} from "@mui/material";
import { DEFAULTS, STORAGE_KEYS } from "../../../constants/config";
import { initialSettings } from "../../settings/defaults";
import type { ColorKey, PopupSettings } from "../../settings/types";
import { Panel } from "../common";

const colorKeys: ColorKey[] = ["viewed", "applied", "active", "keyword"];
const colorStorageKeys: Record<ColorKey, string> = {
	viewed: STORAGE_KEYS.VIEWED_COLOR,
	applied: STORAGE_KEYS.APPLIED_COLOR,
	active: STORAGE_KEYS.ACTIVE_COLOR,
	keyword: STORAGE_KEYS.KEYWORD_COLOR,
};

export function HighlightSettings({
	settings,
	onColorChange,
	onOpacityChange,
	onReset,
}: {
	settings: PopupSettings;
	onColorChange: (key: ColorKey, value: string) => void;
	onOpacityChange: (value: number) => void;
	onReset: () => void;
}) {
	const colorsDirty = colorKeys.some(
		(key) =>
			settings.colors[key].toLowerCase() !==
			DEFAULTS[colorStorageKeys[key]].toLowerCase(),
	);
	const dirty = colorsDirty || settings.opacity !== initialSettings.opacity;
	return (
		<Panel
			title="Highlight appearance"
			subtitle="Personalize the visual signals used on job cards."
			icon={<PaletteRoundedIcon fontSize="small" />}
			action={
				dirty && (
					<Tooltip title="Reset highlight appearance">
						<IconButton size="small" onClick={onReset}>
							<AutorenewRoundedIcon fontSize="small" />
						</IconButton>
					</Tooltip>
				)
			}
		>
			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
					gap: 1.5,
				}}
			>
				{colorKeys.map((key) => (
					<Box
						key={key}
						sx={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 1.5,
							minHeight: 72,
							px: 2,
							py: 1.25,
							border: "1px solid",
							borderColor: "divider",
							borderRadius: 3,
							bgcolor: "rgba(255,255,255,.025)",
						}}
					>
							<Typography
								variant="body2"
								sx={{ fontWeight: 700, textTransform: "capitalize" }}
						>
							{key}
						</Typography>
						<TextField
							type="color"
							value={settings.colors[key]}
							onChange={(event) => onColorChange(key, event.target.value)}
							size="small"
							sx={{
								width: 58,
								"& input": { p: 0.5, height: 30, cursor: "pointer" },
								"& fieldset": { border: 0 },
							}}
						/>
					</Box>
				))}
			</Box>
			<Box
				sx={{
					mt: 1.75,
					p: { xs: 1.75, sm: 2.25 },
					bgcolor: "rgba(255,255,255,.045)",
					border: "1px solid",
					borderColor: "divider",
					borderRadius: 3,
				}}
			>
				<Box
					sx={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 2,
						mb: 1,
					}}
				>
				<Typography variant="body2" sx={{ fontWeight: 700 }}>
						Card opacity
					</Typography>
					<Typography
						variant="caption"
						color="primary.main"
						sx={{ fontWeight: 700 }}
					>
						{Math.round(settings.opacity * 100)}%
					</Typography>
				</Box>
				<Slider
					value={settings.opacity}
					min={0}
					max={1}
					step={0.01}
					onChange={(_, value) => onOpacityChange(value as number)}
					aria-label="Highlight opacity"
				/>
			</Box>
		</Panel>
	);
}
