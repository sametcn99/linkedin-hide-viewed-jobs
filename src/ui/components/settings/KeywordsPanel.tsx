import AddRoundedIcon from "@mui/icons-material/AddRounded";
import LabelRoundedIcon from "@mui/icons-material/LabelRounded";
import {
	Box,
	Button,
	Chip,
	InputAdornment,
	TextField,
	Typography,
} from "@mui/material";
import { useState } from "react";
import { Panel } from "../common";

export function KeywordsPanel({
	keywords,
	duplicate,
	onAdd,
	onRemove,
}: {
	keywords: string[];
	duplicate: boolean;
	onAdd: (value: string) => boolean;
	onRemove: (value: string) => void;
}) {
	const [keyword, setKeyword] = useState("");
	const submit = () => {
		if (onAdd(keyword)) setKeyword("");
	};
	return (
		<Panel
			title="Custom keywords"
			subtitle="Add extra signals on top of the built-in keyword list."
			icon={<LabelRoundedIcon fontSize="small" />}
		>
			<Box
				sx={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					gap: 1,
					minHeight: 38,
					mb: 2.5,
				}}
			>
				{keywords.length === 0 && (
					<Typography variant="body2" color="text.secondary">
						No custom keywords yet.
					</Typography>
				)}
				{keywords.map((item) => (
					<Chip
						key={item}
						label={item}
						size="small"
						onDelete={() => onRemove(item)}
					/>
				))}
			</Box>
			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" },
					gap: 1,
				}}
			>
				<TextField
					fullWidth
					size="small"
					value={keyword}
					placeholder="Add keyword and press Enter"
					onChange={(event) => setKeyword(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault();
							submit();
						}
					}}
					slotProps={{
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<AddRoundedIcon fontSize="small" />
								</InputAdornment>
							),
						},
					}}
				/>
				<Button
					variant="contained"
					onClick={submit}
					sx={{ minWidth: 132, px: 2.5, whiteSpace: "nowrap" }}
				>
					Add keyword
				</Button>
			</Box>
			{duplicate && (
				<Typography
					variant="caption"
					color="warning.main"
					sx={{ display: "block", mt: 1 }}
				>
					Already added
				</Typography>
			)}
		</Panel>
	);
}
