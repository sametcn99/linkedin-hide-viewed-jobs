import {
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Typography,
} from "@mui/material";

type Props = {
	open: boolean;
	onCancel: () => void;
	onMerge: () => void;
	onReplace: () => void;
};

export function ImportSettingsDialog({
	open,
	onCancel,
	onMerge,
	onReplace,
}: Props) {
	return (
		<Dialog open={open} onClose={onCancel}>
			<DialogTitle>Replace all settings?</DialogTitle>
			<DialogContent>
				<Typography variant="body2" color="text.secondary">
					Choose whether to overwrite existing settings or merge the imported
					values.
				</Typography>
			</DialogContent>
			<DialogActions>
				<Button onClick={onCancel}>Cancel</Button>
				<Button onClick={onMerge}>Merge</Button>
				<Button color="error" variant="contained" onClick={onReplace}>
					Replace
				</Button>
			</DialogActions>
		</Dialog>
	);
}
