import type { PopupMessage } from "../../settings/types";
import type { UpdateInfo } from "../../update-check";

export function UpdatePanel({
	version,
	updateInfo,
	checking,
	message,
	onCheck,
}: {
	version: string;
	updateInfo: UpdateInfo | null;
	checking: boolean;
	message: PopupMessage | null;
	onCheck: () => void;
}) {
	return (
		<section className="settings-section" aria-labelledby="updates-heading">
			<div className="about-row">
				<h2 id="updates-heading">
					Updates {version && <span className="version">v{version}</span>}
				</h2>
				<a
					className="muted-link"
					href="https://github.com/sametcn99/linkedin-hide-viewed-jobs"
					target="_blank"
					rel="noreferrer"
				>
					GitHub <span aria-hidden="true">↗</span>
				</a>
			</div>
			<div className="button-row">
				<button type="button" onClick={onCheck} disabled={checking}>
					{checking ? "Checking…" : "Check for updates"}
				</button>
			</div>
			{updateInfo?.hasUpdate && (
				<p className="feedback update-links">
					<a href={updateInfo.downloadUrl} target="_blank" rel="noreferrer">
						Download v{updateInfo.latestVersion}
					</a>
					<a href={updateInfo.releaseUrl} target="_blank" rel="noreferrer">
						Release notes
					</a>
				</p>
			)}
			{message && (
				<p
					className={message.error ? "feedback error" : "feedback"}
					role="status"
				>
					{message.text}
				</p>
			)}
		</section>
	);
}
