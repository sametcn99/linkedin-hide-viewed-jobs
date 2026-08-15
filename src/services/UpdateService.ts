import { DOM_IDS } from "../constants";

const GITHUB_RELEASES_URL =
	"https://api.github.com/repos/sametcn99/linkedin-hide-viewed-jobs/releases/latest";
const GITHUB_RELEASES_PAGE =
	"https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases/latest";
const AUTO_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

export interface UpdateInfo {
	currentVersion: string;
	latestVersion: string | null;
	releaseUrl: string;
	downloadUrl: string;
	releaseNotes: string | null;
	hasUpdate: boolean;
	checkedAt: number;
	error: string | null;
}

interface CachedCheck {
	checkedAt: number;
	latestVersion: string | null;
	releaseUrl?: string;
	downloadUrl?: string;
	releaseNotes?: string | null;
	error: string | null;
}

interface GitHubRelease {
	tag_name?: string;
	html_url?: string;
	body?: string | null;
	assets?: Array<{
		name?: string;
		browser_download_url?: string;
	}>;
}

function parseVersion(version: string): number[] {
	return version
		.replace(/^v/, "")
		.split(".")
		.map((part) => parseInt(part, 10) || 0);
}

export function isNewerVersion(latest: string, current: string): boolean {
	const latestParts = parseVersion(latest);
	const currentParts = parseVersion(current);
	const length = Math.max(latestParts.length, currentParts.length);

	for (let index = 0; index < length; index++) {
		const latestPart = latestParts[index] ?? 0;
		const currentPart = currentParts[index] ?? 0;
		if (latestPart > currentPart) return true;
		if (latestPart < currentPart) return false;
	}

	return false;
}

function getCached(): Promise<CachedCheck | null> {
	return new Promise((resolve) => {
		chrome.storage.local.get(DOM_IDS.UPDATE_CHECK_STORAGE_KEY, (result) => {
			const raw = result[DOM_IDS.UPDATE_CHECK_STORAGE_KEY];
			resolve(raw && typeof raw === "object" ? (raw as CachedCheck) : null);
		});
	});
}

function setCached(value: CachedCheck): Promise<void> {
	return new Promise((resolve) => {
		chrome.storage.local.set(
			{ [DOM_IDS.UPDATE_CHECK_STORAGE_KEY]: value },
			() => resolve(),
		);
	});
}

function getBrowserAssetName(): string {
	const userAgent = navigator.userAgent;
	if (/Firefox/i.test(userAgent)) return "firefox";
	if (/Edg/i.test(userAgent)) return "edge";
	if (/Chrome/i.test(userAgent)) return "chrome";
	return "chromium";
}

function getDownloadUrl(release: GitHubRelease): string {
	const assets = release.assets ?? [];
	const browserAssetName = getBrowserAssetName();
	const preferredNames = [
		`linkedin-hide-viewed-jobs-${browserAssetName}.zip`,
		"linkedin-hide-viewed-jobs-chromium.zip",
	];

	for (const name of preferredNames) {
		const asset = assets.find(
			(candidate) => candidate.name === name && candidate.browser_download_url,
		);
		if (asset?.browser_download_url) return asset.browser_download_url;
	}

	return release.html_url || GITHUB_RELEASES_PAGE;
}

function fetchLatestRelease(): Promise<GitHubRelease> {
	return new Promise((resolve, reject) => {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

		fetch(GITHUB_RELEASES_URL, {
			headers: { Accept: "application/vnd.github+json" },
			signal: controller.signal,
		})
			.then((response) => {
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				return response.json() as Promise<GitHubRelease>;
			})
			.then((release) => {
				if (!release.tag_name) throw new Error("No version in response");
				resolve(release);
			})
			.catch((error: unknown) => {
				reject(error instanceof Error ? error : new Error("Network error"));
			})
			.finally(() => clearTimeout(timer));
	});
}

export function shouldAutoCheck(cached: CachedCheck | null): boolean {
	return !cached || Date.now() - cached.checkedAt > AUTO_CHECK_INTERVAL_MS;
}

export function checkForUpdate(
	currentVersion: string,
	options: { force?: boolean } = {},
): Promise<UpdateInfo> {
	return new Promise((resolve) => {
		const finish = (
			info: Omit<UpdateInfo, "currentVersion" | "releaseUrl" | "downloadUrl"> &
				Partial<Pick<UpdateInfo, "releaseUrl" | "downloadUrl">>,
		) => {
			resolve({
				currentVersion,
				releaseUrl: GITHUB_RELEASES_PAGE,
				downloadUrl: GITHUB_RELEASES_PAGE,
				...info,
			});
		};

		const run = () => {
			void fetchLatestRelease()
				.then((release) => {
					const rawVersion = release.tag_name;
					if (!rawVersion) throw new Error("No version in response");
					const latestVersion = rawVersion.replace(/^v/, "").trim();
					const cached: CachedCheck = {
						checkedAt: Date.now(),
						latestVersion,
						releaseUrl: release.html_url || GITHUB_RELEASES_PAGE,
						downloadUrl: getDownloadUrl(release),
						releaseNotes: release.body || null,
						error: null,
					};
					void setCached(cached);
					finish({
						latestVersion,
						releaseUrl: cached.releaseUrl,
						downloadUrl: cached.downloadUrl,
						releaseNotes: cached.releaseNotes ?? null,
						hasUpdate: isNewerVersion(latestVersion, currentVersion),
						checkedAt: cached.checkedAt,
						error: null,
					});
				})
				.catch((error: Error) => {
					const cached: CachedCheck = {
						checkedAt: Date.now(),
						latestVersion: null,
						error: error.message || "Network error",
					};
					void setCached(cached);
					finish({
						latestVersion: null,
						releaseNotes: null,
						hasUpdate: false,
						checkedAt: cached.checkedAt,
						error: cached.error,
					});
				});
		};

		if (options.force) {
			run();
			return;
		}

		void getCached().then((cached) => {
			if (!cached || shouldAutoCheck(cached)) {
				run();
				return;
			}

			finish({
				latestVersion: cached.latestVersion,
				releaseUrl: cached.releaseUrl,
				downloadUrl: cached.downloadUrl,
				releaseNotes: cached.releaseNotes ?? null,
				hasUpdate: cached.latestVersion
					? isNewerVersion(cached.latestVersion, currentVersion)
					: false,
				checkedAt: cached.checkedAt,
				error: cached.error,
			});
		});
	});
}
