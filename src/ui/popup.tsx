import { createRoot } from "react-dom/client";
import { SettingsPage } from "./components/PopupApp";
import "./popup.css";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(<SettingsPage />);
}
