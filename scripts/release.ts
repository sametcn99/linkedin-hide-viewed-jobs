import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { browsers, buildBrowsers } from "./build-browsers";

const releaseDirectory = join(process.cwd(), "release");
const packageJson = (await Bun.file("package.json").json()) as {
	version: string;
};

await rm(releaseDirectory, { recursive: true, force: true });
await mkdir(releaseDirectory, { recursive: true });
await buildBrowsers(true);

for (const browser of browsers) {
	const source = join(
		process.cwd(),
		"dist",
		browser,
		`linkedin-hide-viewed-jobs-${packageJson.version}.zip`,
	);
	const destination = join(
		releaseDirectory,
		`linkedin-hide-viewed-jobs-${browser}.zip`,
	);
	await cp(source, destination);
}
