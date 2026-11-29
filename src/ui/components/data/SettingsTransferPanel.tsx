import type { RefObject } from "react";
import type { PopupMessage } from "../../settings/types";

export function SettingsTransferPanel({
	fileInput,
	message,
	onExport,
	onImport,
}: {
	fileInput: RefObject<HTMLInputElement | null>;
	message: PopupMessage | null;
	onExport: () => void;
	onImport: (file: File) => void;
}) {
	return (
		<section className="settings-section" aria-labelledby="backup-heading">
			<h2 id="backup-heading">Settings backup</h2>
			<div className="button-row">
				<button type="button" onClick={() => fileInput.current?.click()}>
					Import
				</button>
				<button type="button" onClick={onExport}>
					Export
				</button>
			</div>
			<input
				ref={fileInput}
				type="file"
				accept=".json,application/json"
				hidden
				onChange={(event) => {
					const input = event.currentTarget;
					const file = input.files?.[0];
					input.value = "";
					if (file) onImport(file);
				}}
			/>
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
