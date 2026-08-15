import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import {
	Box,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from "@mui/material";
import type { PopupSettings } from "../../settings/types";
import { Panel } from "../common";

export function DetectionModePanel({
	value,
	onChange,
}: {
	value: PopupSettings["detectionMode"];
	onChange: (value: PopupSettings["detectionMode"]) => void;
}) {
	return (
		<Panel
			title="Detection mode"
			subtitle="Decide what happens when a viewed job is detected."
			icon={<FilterAltRoundedIcon fontSize="small" />}
		>
			<ToggleButtonGroup
				exclusive
				value={value}
				onChange={(_, next) => next && onChange(next)}
				sx={{
					display: "grid",
					gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
					gap: 1.5,
					"& .MuiToggleButtonGroup-grouped": {
						m: 0,
						width: "100%",
						minHeight: 94,
						border: "1px solid",
						borderColor: "divider",
						borderRadius: "14px !important",
						justifyContent: "flex-start",
						px: 2.25,
						py: 1.75,
						textTransform: "none",
						textAlign: "left",
						"&.Mui-selected": {
							borderColor: "primary.main",
							bgcolor: "rgba(112,181,249,.12)",
							color: "primary.main",
							boxShadow: "inset 0 0 0 1px rgba(112,181,249,.18)",
						},
					},
				}}
			>
				<ToggleButton value="hide">
					<VisibilityOffRoundedIcon sx={{ mr: 1.25 }} />
					<Box>
						<Typography sx={{ fontWeight: 700 }}>Hide cards</Typography>
						<Typography variant="caption" color="text.secondary">
							Remove viewed jobs from the list
						</Typography>
					</Box>
				</ToggleButton>
				<ToggleButton value="highlight">
					<VisibilityRoundedIcon sx={{ mr: 1.25 }} />
					<Box>
						<Typography sx={{ fontWeight: 700 }}>Highlight cards</Typography>
						<Typography variant="caption" color="text.secondary">
							Keep cards visible with a signal
						</Typography>
					</Box>
				</ToggleButton>
			</ToggleButtonGroup>
		</Panel>
	);
}
