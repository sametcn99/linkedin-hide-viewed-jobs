import { createTheme } from "@mui/material";

export const theme = createTheme({
	palette: {
		mode: "dark",
		primary: { main: "#70b5f9", dark: "#0a66c2", light: "#18354d" },
		success: { main: "#57c98b" },
		warning: { main: "#f5b85c" },
		background: { default: "#000000", paper: "#1d2226" },
		text: { primary: "rgba(255,255,255,.92)", secondary: "#b0b3b8" },
		divider: "rgba(255,255,255,.12)",
	},
	shape: { borderRadius: 16 },
	typography: {
		fontFamily: "Roboto, sans-serif",
		h1: {
			fontSize: "clamp(1.85rem, 4vw, 2.75rem)",
			fontWeight: 700,
			letterSpacing: "-0.04em",
		},
		h2: { fontSize: "1.15rem", fontWeight: 700, letterSpacing: "-0.015em" },
		button: { fontWeight: 700, textTransform: "none" },
	},
	components: {
		MuiCssBaseline: {
			styleOverrides: {
				body: { minWidth: 320, minHeight: "100vh", backgroundColor: "#000000" },
				"*": { boxSizing: "border-box" },
			},
		},
		MuiCard: {
			styleOverrides: {
				root: {
					border: "1px solid rgba(255,255,255,.12)",
					borderRadius: 20,
					boxShadow: "0 14px 36px rgba(0,0,0,.28)",
				},
			},
		},
		MuiButton: {
			defaultProps: { size: "medium" },
			styleOverrides: { root: { borderRadius: 12, minHeight: 42 } },
		},
		MuiOutlinedInput: {
			styleOverrides: {
				root: {
					backgroundColor: "rgba(255,255,255,.04)",
					"&:hover .MuiOutlinedInput-notchedOutline": {
						borderColor: "rgba(255,255,255,.28)",
					},
				},
			},
		},
		MuiToggleButton: {
			styleOverrides: { root: { color: "#b0b3b8" } },
		},
		MuiAlert: {
			styleOverrides: { root: { borderRadius: 14, alignItems: "center" } },
		},
		MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 9 } } },
		MuiTextField: { defaultProps: { variant: "outlined" } },
		MuiSwitch: {
			styleOverrides: {
				root: {
					width: 48,
					height: 28,
					padding: 0,
					margin: 0,
					"& .MuiSwitch-switchBase": {
						padding: 3,
						transitionDuration: "180ms",
						"&.Mui-checked": {
							transform: "translateX(20px)",
							color: "#ffffff",
							"& + .MuiSwitch-track": {
								opacity: 1,
								backgroundColor: "#0a66c2",
							},
						},
					},
					"& .MuiSwitch-thumb": {
						boxSizing: "border-box",
						width: 22,
						height: 22,
						boxShadow: "0 2px 5px rgba(0,0,0,.35)",
					},
					"& .MuiSwitch-track": {
						borderRadius: 14,
						opacity: 1,
						backgroundColor: "#5f6b76",
					},
				},
			},
		},
	},
});
