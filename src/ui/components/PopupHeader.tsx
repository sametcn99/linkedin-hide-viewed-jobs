import type { StatsResponse } from "../../types";

export function SettingsHeader({ stats }: { stats: StatsResponse }) {
	return (
		<header className="page-header">
			<div className="page-width header-content">
				<div className="brand-row">
					<img
						src="/assets/icons/favicon-32x32.png"
						width="32"
						height="32"
						alt=""
					/>
					<h1>Hide Viewed Jobs</h1>
				</div>
				<div className="session">
					<div className="status-row">
						<span className="live-status" role="status">
							<span
								className={
									stats.isJobsPage ? "status-dot connected" : "status-dot"
								}
								aria-hidden="true"
							/>
							{stats.isJobsPage
								? "LinkedIn Jobs connected"
								: "No Jobs tab connected"}
						</span>
						{stats.isJobsPage ? (
							<span className="detected-count">
								{stats.hiddenCount} detected
							</span>
						) : (
							<a
								className="jobs-link"
								href="https://www.linkedin.com/jobs/"
								target="_blank"
								rel="noreferrer"
							>
								Open Jobs <span aria-hidden="true">↗</span>
							</a>
						)}
					</div>
					{stats.cooldownSecondsLeft > 0 && (
						<p className="cooldown">
							Scroll Guard active · {stats.cooldownSecondsLeft}s
						</p>
					)}
				</div>
			</div>
		</header>
	);
}
