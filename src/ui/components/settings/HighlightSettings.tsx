import { initialSettings } from "../../settings/defaults";
import type { ColorKey, PopupSettings } from "../../settings/types";

const colorOptions = [
	["viewed", "Viewed"],
	["applied", "Applied"],
	["active", "Active"],
	["keyword", "Keyword"],
] as const;

export function HighlightSettings({
	settings,
	onColorChange,
	onOpacityChange,
	onReset,
}: {
	settings: PopupSettings;
	onColorChange: (key: ColorKey, value: string) => void;
	onOpacityChange: (value: number) => void;
	onReset: () => void;
}) {
	const dirty =
		settings.opacity !== initialSettings.opacity ||
		colorOptions.some(
			([key]) => settings.colors[key] !== initialSettings.colors[key],
		);

	return (
		<section className="settings-section" aria-labelledby="appearance-heading">
			<h2 id="appearance-heading">Highlight appearance</h2>
			<div className="appearance-settings">
				<div className="color-options">
					{colorOptions.map(([key, label]) => (
						<label key={key}>
							<input
								type="color"
								value={settings.colors[key]}
								onChange={(event) =>
									onColorChange(key, event.currentTarget.value)
								}
							/>
							{label}
						</label>
					))}
				</div>
				<label className="opacity-control">
					<span>Opacity</span>
					<output>{Math.round(settings.opacity * 100)}%</output>
					<input
						type="range"
						min="0"
						max="1"
						step="0.01"
						value={settings.opacity}
						aria-label="Highlight opacity"
						onChange={(event) =>
							onOpacityChange(event.currentTarget.valueAsNumber)
						}
					/>
				</label>
				<button
					type="button"
					className="text-button reset-button"
					disabled={!dirty}
					onClick={onReset}
				>
					Reset appearance
				</button>
			</div>
		</section>
	);
}
