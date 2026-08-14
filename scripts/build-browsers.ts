import { $ } from "bun";

export const browsers = ["chrome", "edge", "firefox", "chromium"] as const;

export async function buildBrowsers(withZip = false): Promise<void> {
	for (const browser of browsers) {
		const zipFlag = withZip ? "--zip" : "";
		await $`bunx extension build --browser ${browser} ${zipFlag}`;
	}
}
