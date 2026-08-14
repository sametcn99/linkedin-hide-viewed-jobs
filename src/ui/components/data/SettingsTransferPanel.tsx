import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import UploadRoundedIcon from "@mui/icons-material/UploadRounded";
import { Button, Input, Stack } from "@mui/material";
import type { RefObject } from "react";
import { Panel } from "../common";

type Props = {
	fileInput: RefObject<HTMLInputElement | null>;
	onExport: () => void;
	onImport: (file: File) => void;
};

export function SettingsTransferPanel({
	fileInput,
	onExport,
	onImport,
}: Props) {
	return (
		<Panel
			title="Backup & restore"
			subtitle="Move your preferences safely between browsers."
			icon={<FolderOpenRoundedIcon fontSize="small" />}
		>
			<Stack
				direction={{ xs: "column", sm: "row", lg: "column" }}
				spacing={1.25}
			>
				<Button
					fullWidth
					variant="contained"
					startIcon={<DownloadRoundedIcon />}
					onClick={onExport}
				>
					Export
				</Button>
				<Button
					fullWidth
					variant="outlined"
					startIcon={<UploadRoundedIcon />}
					onClick={() => fileInput.current?.click()}
				>
					Import
				</Button>
				<Input
					inputRef={fileInput}
					type="file"
					inputProps={{ accept: ".json" }}
					sx={{ display: "none" }}
					onChange={(event) => {
						const file = (event.target as HTMLInputElement).files?.[0];
						if (file) onImport(file);
					}}
				/>
			</Stack>
		</Panel>
	);
}
