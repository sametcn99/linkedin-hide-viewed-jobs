import type { DetectionMode } from "../../settings/types";

export function DetectionModePanel({
	value,
	onChange,
}: {
	value: DetectionMode;
	onChange: (value: DetectionMode) => void;
}) {
	return (
		<fieldset className="mode-field">
			<legend>Detection mode</legend>
			<div className="mode-options">
				<label>
					<input
						type="radio"
						name="detection-mode"
						value="hide"
						checked={value === "hide"}
						onChange={() => onChange("hide")}
					/>
					<span>Hide</span>
				</label>
				<label>
					<input
						type="radio"
						name="detection-mode"
						value="highlight"
						checked={value === "highlight"}
						onChange={() => onChange("highlight")}
					/>
					<span>Highlight</span>
				</label>
			</div>
		</fieldset>
	);
}
