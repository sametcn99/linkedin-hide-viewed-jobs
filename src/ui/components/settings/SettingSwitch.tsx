import { useId } from "react";

export function SettingSwitch({
	label,
	hint,
	checked,
	onChange,
}: {
	label: string;
	hint?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}) {
	const hintId = useId();
	return (
		<label className="switch-row">
			<span className="switch-copy">
				<span>{label}</span>
				{hint && <small id={hintId}>{hint}</small>}
			</span>
			<input
				type="checkbox"
				role="switch"
				aria-label={label}
				aria-checked={checked}
				aria-describedby={hint ? hintId : undefined}
				checked={checked}
				onChange={(event) => onChange(event.currentTarget.checked)}
			/>
			<span className="switch-track" aria-hidden="true" />
		</label>
	);
}
