import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import { Alert, Link, Stack, Typography } from "@mui/material";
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
					component={Link}
					href={updateInfo.releaseUrl}
					target="_blank"
					severity="success"
					action={
						<Typography fontWeight={700}>
							v{updateInfo.latestVersion}
						</Typography>
					}
				>
					Update available
				</Alert>
			)}
		</Stack>
	);
}
