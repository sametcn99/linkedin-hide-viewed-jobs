import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import { Alert, Link, Stack } from "@mui/material";
import type { StatsResponse } from "../types";
import type { UpdateInfo } from "../update-check";

export function StatusBanners({
	stats,
	updateInfo,
}: {
	stats: StatsResponse;
	updateInfo: UpdateInfo | null;
}) {
	return (
		<Stack spacing={1.25}>
			{stats.cooldownSecondsLeft > 0 && (
				<Alert
					icon={<AccessTimeRoundedIcon fontSize="small" />}
					severity="warning"
					sx={{ py: 0 }}
				>{`Scroll Guard cooldown ${stats.cooldownSecondsLeft}s`}</Alert>
			)}
			{!stats.isJobsPage && (
				<Alert severity="info" sx={{ py: 0, justifyContent: "center" }}>
					Open a LinkedIn Jobs page to see live stats
				</Alert>
			)}
			{updateInfo?.hasUpdate && (
				<Alert
					severity="success"
					action={
						<Link
							href={updateInfo.downloadUrl}
							target="_blank"
							rel="noreferrer"
							color="inherit"
							sx={{ fontWeight: 700 }}
						>
							Download v{updateInfo.latestVersion}
						</Link>
					}
				>
					Update available
				</Alert>
			)}
		</Stack>
	);
}
