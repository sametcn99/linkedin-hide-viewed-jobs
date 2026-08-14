import { CssBaseline, ThemeProvider } from "@mui/material";
import { createRoot } from "react-dom/client";
import "react-toastify/ReactToastify.css";
import { PopupApp } from "./components/PopupApp";
import { theme } from "./theme";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<PopupApp />
		</ThemeProvider>,
	);
}
