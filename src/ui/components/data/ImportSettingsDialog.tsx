import { useEffect, useRef } from "react";

export function ImportSettingsDialog({
	open,
	saving,
	onCancel,
	onMerge,
	onReplace,
}: {
	open: boolean;
	saving: boolean;
	onCancel: () => void;
	onMerge: () => void;
	onReplace: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const element = dialog.current;
		if (!element) return;
		if (open && !element.open) element.showModal();
		if (!open && element.open) element.close();
	}, [open]);

	return (
		<dialog
			ref={dialog}
			className="import-dialog"
			aria-labelledby="import-title"
			aria-describedby="import-description"
			onCancel={(event) => {
				event.preventDefault();
				if (!saving) onCancel();
			}}
		>
			<h2 id="import-title">Import settings</h2>
			<p id="import-description">
				Merge keeps settings missing from the file. Replace resets them to
				defaults.
			</p>
			<div className="button-row">
				<button type="button" disabled={saving} onClick={onCancel}>
					Cancel
				</button>
				<button type="button" disabled={saving} onClick={onReplace}>
					Replace
				</button>
				<button
					type="button"
					className="button-primary"
					disabled={saving}
					onClick={onMerge}
				>
					Merge
				</button>
			</div>
		</dialog>
	);
}
