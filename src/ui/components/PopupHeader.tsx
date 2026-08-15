import GitHubIcon from "@mui/icons-material/GitHub";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import {
	AppBar,
	Box,
	Button,
	Chip,
	Container,
	Toolbar,
	Typography,
} from "@mui/material";
import type { StatsResponse } from "../types";

export function PopupHeader({
	version,
	stats,
}: {
	version: string;
	stats: StatsResponse;
}) {
	return (
		<>
			<AppBar
				position="static"
				color="transparent"
				elevation={0}
				sx={{
					bgcolor: "rgba(29,34,38,.92)",
					borderBottom: "1px solid",
					borderColor: "divider",
					backdropFilter: "blur(16px)",
				}}
			>
				<Container maxWidth="lg">
					<Toolbar
						disableGutters
						sx={{
							minHeight: { xs: 64, sm: 72 },
							display: "flex",
							alignItems: "center",
							gap: 2,
						}}
					>
						<Box
							sx={{
								display: "flex",
								alignItems: "center",
								gap: 1.5,
								flex: 1,
								minWidth: 0,
							}}
						>
							<Box
								sx={{
									display: "grid",
									placeItems: "center",
									width: 40,
									height: 40,
									flexShrink: 0,
									borderRadius: 3,
									color: "common.white",
									background: "linear-gradient(145deg, #0a66c2, #004182)",
									boxShadow: "0 8px 20px rgba(10,102,194,.24)",
								}}
							>
								<VisibilityOffRoundedIcon />
							</Box>
							<Box sx={{ minWidth: 0 }}>
								<Typography sx={{ fontWeight: 800 }} noWrap>
									Hide Viewed Jobs
								</Typography>
							</Box>
						</Box>
						<Box
							sx={{
								display: "flex",
								alignItems: "center",
								gap: { xs: 0.75, sm: 1.25 },
								flexShrink: 0,
							}}
						>
							<Chip
								label={`v${version || "—"}`}
								size="small"
								variant="outlined"
								sx={{ fontWeight: 700, display: { xs: "none", sm: "flex" } }}
							/>
							<Button
								component="a"
								href="https://github.com/sametcn99/linkedin-hide-viewed-jobs"
								target="_blank"
								rel="noopener noreferrer"
								color="inherit"
								size="small"
								startIcon={<GitHubIcon fontSize="small" />}
								endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 15 }} />}
								sx={{
									minHeight: 34,
									px: { xs: 1, sm: 1.25 },
									whiteSpace: "nowrap",
								}}
							>
								GitHub
							</Button>
						</Box>
					</Toolbar>
				</Container>
			</AppBar>
			<Box
				sx={{
					background:
						"linear-gradient(135deg, #111820 0%, #102f49 58%, #0a4f79 100%)",
					color: "common.white",
					position: "relative",
					overflow: "hidden",
				}}
			>
				<Box
					sx={{
						position: "absolute",
						width: 420,
						height: 420,
						borderRadius: "50%",
						bgcolor: "rgba(255,255,255,.07)",
						right: -120,
						top: -250,
					}}
				/>
				<Container
					maxWidth="lg"
					sx={{ position: "relative", py: { xs: 3.5, sm: 5 } }}
				>
					<Box
						sx={{
							display: "flex",
							flexDirection: { xs: "column", md: "row" },
							alignItems: { xs: "stretch", md: "center" },
							justifyContent: "space-between",
							gap: { xs: 3, md: 5 },
						}}
					>
						<Box sx={{ minWidth: 0, maxWidth: 650 }}>
							<Typography variant="h1">
								A cleaner LinkedIn Jobs experience.
							</Typography>
							<Typography
								sx={{
									mt: 1.25,
									color: "rgba(255,255,255,.76)",
									maxWidth: 560,
									fontSize: { xs: ".95rem", sm: "1.05rem" },
									lineHeight: 1.7,
								}}
							>
								Control how viewed jobs are handled, tune visual signals, and
								keep your search focused.
							</Typography>
						</Box>
						<Box
							sx={{
								width: { xs: "100%", md: 280 },
								maxWidth: { xs: "100%", md: 300 },
								flexShrink: 0,
								p: { xs: 2, sm: 2.25 },
								borderRadius: 3,
								bgcolor: "rgba(255,255,255,.1)",
								border: "1px solid rgba(255,255,255,.15)",
								backdropFilter: "blur(12px)",
							}}
						>
							<Box
								sx={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 1,
								}}
							>
								<Typography
									variant="caption"
									sx={{
										color: "rgba(255,255,255,.7)",
										letterSpacing: ".12em",
										fontWeight: 700,
									}}
								>
									LIVE SESSION
								</Typography>
								<Box
									component="span"
									sx={{
										px: 1,
										py: 0.35,
										borderRadius: 10,
										bgcolor: stats.isJobsPage
											? "rgba(87,201,139,.16)"
											: "rgba(255,255,255,.1)",
										color: stats.isJobsPage
											? "#83e6b4"
											: "rgba(255,255,255,.65)",
										fontSize: ".68rem",
										fontWeight: 700,
									}}
								>
									{stats.isJobsPage ? "LIVE" : "IDLE"}
								</Box>
							</Box>
							<Box
								sx={{
									display: "flex",
									alignItems: "baseline",
									gap: 1.25,
									mt: 1.25,
								}}
							>
								<Typography
									sx={{
										fontSize: { xs: "2.25rem", sm: "2.5rem" },
										lineHeight: 1,
										fontWeight: 800,
										letterSpacing: "-.04em",
									}}
								>
									{stats.isJobsPage ? stats.hiddenCount : "—"}
								</Typography>
								<Typography
									sx={{ color: "rgba(255,255,255,.72)", fontSize: ".9rem" }}
								>
									jobs detected
								</Typography>
							</Box>
							<Typography
								variant="caption"
								sx={{
									display: "block",
									mt: 1.5,
									color: stats.isJobsPage ? "#83e6b4" : "rgba(255,255,255,.6)",
								}}
							>
								{stats.isJobsPage
									? "Connected to LinkedIn Jobs"
									: "Waiting for a LinkedIn Jobs tab"}
							</Typography>
						</Box>
					</Box>
				</Container>
			</Box>
		</>
	);
}
