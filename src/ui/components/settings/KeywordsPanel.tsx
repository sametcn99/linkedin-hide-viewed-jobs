import { useState } from "react";

export function KeywordsPanel({
	keywords,
	duplicate,
	onAdd,
	onRemove,
}: {
	keywords: string[];
	duplicate: boolean;
	onAdd: (value: string) => boolean;
	onRemove: (value: string) => void;
}) {
	const [keyword, setKeyword] = useState("");

	return (
		<section className="settings-section" aria-labelledby="keywords-heading">
			<h2 id="keywords-heading">Custom keywords</h2>
			<form
				className="keyword-form"
				onSubmit={(event) => {
					event.preventDefault();
					if (onAdd(keyword)) setKeyword("");
				}}
			>
				<input
					type="text"
					aria-label="Custom keyword"
					placeholder="Add a keyword"
					value={keyword}
					onChange={(event) => setKeyword(event.currentTarget.value)}
				/>
				<button
					type="submit"
					className="button-primary"
					disabled={!keyword.trim()}
				>
					Add
				</button>
			</form>
			{duplicate && (
				<p className="feedback error" role="status">
					Keyword already added.
				</p>
			)}
			{keywords.length > 0 && (
				<ul className="keyword-list" aria-label="Saved keywords">
					{keywords.map((item) => (
						<li key={item}>
							<span>{item}</span>
							<button
								type="button"
								className="chip-remove"
								aria-label={`Remove ${item}`}
								onClick={() => onRemove(item)}
							>
								×
							</button>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
