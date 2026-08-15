import {
	Box,
	Card,
	CardContent,
	Stack,
	Switch,
	Typography,
} from "@mui/material";
import type { ReactNode } from "react";

export function Panel({
	title,
	subtitle,
	children,
	action,
	icon,
}: {
	title: string;
	subtitle?: string;
	children: ReactNode;
	action?: ReactNode;
	icon?: ReactNode;
}) {
	return (
		<Card elevation={0} sx={{ overflow: "visible" }}>
			<CardContent
				sx={{
					p: { xs: 2.5, sm: 3.25 },
					"&:last-child": { pb: { xs: 2.5, sm: 3.25 } },
				}}
			>
				<Stack
					sx={{
						display: "flex",
						flexDirection: "row",
						justifyContent: "space-between",
						alignItems: "flex-start",
						gap: 1.5,
						mb: 2.5,
					}}
				>
					<Stack
						direction="row"
						spacing={1.5}
						sx={{ alignItems: "flex-start" }}
					>
						{icon && (
							<Box
								sx={{
									display: "grid",
									placeItems: "center",
									width: 42,
									height: 42,
									flexShrink: 0,
									borderRadius: 2.5,
									color: "primary.main",
									bgcolor: "primary.light",
								}}
							>
								{icon}
							</Box>
						)}
						<Box>
							<Typography variant="h2">{title}</Typography>
							{subtitle && (
								<Typography
								variant="body2"
								color="text.secondary"
								sx={{ display: "block", mt: 0.75, lineHeight: 1.45 }}
								>
									{subtitle}
								</Typography>
							)}
						</Box>
					</Stack>
					{action}
				</Stack>
				{children}
			</CardContent>
		</Card>
	);
}

export function Setting({
	title,
	hint,
	checked,
	onChange,
}: {
	title: string;
	hint: string;
	checked: boolean;
	onChange: (value: boolean) => void;
}) {
	return (
		<Stack
			sx={{
				display: "flex",
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 2,
				width: "100%",
				px: { xs: 1.5, sm: 2 },
				py: 1.75,
				border: "1px solid",
				borderColor: "divider",
				borderRadius: 3,
				bgcolor: "rgba(255,255,255,.025)",
				"&:hover": {
					borderColor: "rgba(112,181,249,.35)",
					bgcolor: "rgba(112,181,249,.04)",
				},
			}}
		>
				<Box sx={{ minWidth: 0 }}>
				<Typography variant="body1" sx={{ fontWeight: 700 }}>
					{title}
				</Typography>
					<Typography
						variant="body2"
						color="text.secondary"
						sx={{ mt: 0.25 }}
					>
					{hint}
				</Typography>
			</Box>
			<Switch
				checked={checked}
				onChange={(event) => onChange(event.target.checked)}
				 slotProps={{ input: { "aria-label": title } }}
				sx={{ flexShrink: 0 }}
			/>
		</Stack>
	);
}
