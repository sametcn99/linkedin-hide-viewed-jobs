import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import SystemUpdateAltRoundedIcon from "@mui/icons-material/SystemUpdateAltRounded";
import { Button, Chip, Link, Stack, Typography } from "@mui/material";
import type { UpdateInfo } from "../../update-check";
import { Panel } from "../common";

type Props = {
	version: string;
	updateInfo: UpdateInfo | null;
	checking: boolean;
	onCheck: () => void;
};

export function UpdatePanel({ version, updateInfo, checking, onCheck }: Props) {
	const subtitle = updateInfo?.latestVersion
		? updateInfo.hasUpdate
			? `You are on v${version}, latest is v${updateInfo.latestVersion}`
			: `You are on the latest version (v${version})`
		: "Check for new releases";
	return (
		<Panel
			title="Extension updates"
			subtitle={subtitle}
			icon={<SystemUpdateAltRoundedIcon fontSize="small" />}
			action={
				<Chip
					label={`v${version || "—"}`}
					size="small"
					color={updateInfo?.hasUpdate ? "warning" : "default"}
				/>
			}
		>
			<Stack spacing={1.25}>
				{updateInfo?.hasUpdate && (
					<>
						<Typography variant="body2" color="warning.main">
							A new version is available. Download it and reload the extension
							manually.
						</Typography>
						<Button
							component={Link}
							href={updateInfo.downloadUrl}
							target="_blank"
							rel="noreferrer"
							variant="outlined"
							fullWidth
						>
							Download v{updateInfo.latestVersion}
						</Button>
						<Link
							href={updateInfo.releaseUrl}
							target="_blank"
							rel="noreferrer"
							variant="caption"
							underline="hover"
							align="center"
						>
							View release notes
						</Link>
					</>
				)}
				<Button
					variant="contained"
					fullWidth
					startIcon={<AutorenewRoundedIcon />}
					disabled={checking}
					onClick={onCheck}
				>
					{checking ? "Checking..." : "Check for updates"}
				</Button>
			</Stack>
		</Panel>
	);
}
