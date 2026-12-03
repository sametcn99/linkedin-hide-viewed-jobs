# LinkedIn Hide Viewed Jobs

A browser extension that hides or highlights job postings you have already viewed on LinkedIn.

<!-- marketing-cover -->

![Skip the jobs you’ve seen. LinkedIn Hide Viewed Jobs with color-coded job cards.](assets/marketing/linkedin-hide-viewed-jobs-cover.jpg)

<!-- marketing-cover -->

<!-- screenshot-gallery -->

## Screenshots

### Job search results

[![LinkedIn search results with a blue selected job, green viewed jobs, an amber applied job, and an unhighlighted unviewed job](assets/screenshots/linkedin-job-search-results.png)](assets/screenshots/linkedin-job-search-results.png)

### Jobs home

[![LinkedIn Jobs home with an unhighlighted unviewed job, an amber applied job, and green viewed jobs](assets/screenshots/linkedin-jobs-home.png)](assets/screenshots/linkedin-jobs-home.png)

<!-- screenshot-gallery -->

## Features

- Hide or highlight viewed, applied, active, and keyword-matched cards.
- Support LinkedIn single-page navigation and lazy-loaded job cards.
- Scroll Guard for rapid scrolling through detected cards.
- Custom keywords with persistent settings.
- Configurable highlight colors and opacity.
- JSON import and export for settings.
- Persistent popup window bounds.
- Built-in update checks against GitHub Releases.

## Extension settings

![Extension settings for hiding and highlighting job cards](assets/screenshots/extension.png)

## Download

Grab the latest build for your browser from [GitHub Releases](https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases) — or use a permanent link that always points to the newest version:

- [Chrome](https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases/latest/download/linkedin-hide-viewed-jobs-chrome.zip)
- [Edge](https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases/latest/download/linkedin-hide-viewed-jobs-edge.zip)
- [Firefox](https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases/latest/download/linkedin-hide-viewed-jobs-firefox.zip)
- [Chromium · Helium · Brave · Opera · Vivaldi](https://github.com/sametcn99/linkedin-hide-viewed-jobs/releases/latest/download/linkedin-hide-viewed-jobs-chromium.zip)

## Installation

<details>
<summary>Google Chrome</summary>

1. Download and unzip `linkedin-hide-viewed-jobs-chrome.zip`.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

</details>

<details>
<summary>Microsoft Edge</summary>

1. Download and unzip `linkedin-hide-viewed-jobs-edge.zip`.
2. Open `edge://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

</details>

<details>
<summary>Mozilla Firefox</summary>

1. Download and unzip `linkedin-hide-viewed-jobs-firefox.zip`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select the `manifest.json` inside the unzipped folder.

Temporary add-ons are removed when Firefox restarts — reload after each restart.

</details>

<details>
<summary>Chromium, Helium, Brave, Opera, Vivaldi</summary>

1. Download and unzip `linkedin-hide-viewed-jobs-chromium.zip`.
2. Open your browser's extensions page (`brave://extensions`, `opera://extensions`, `vivaldi://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

</details>

## Development

Requirements: Bun and a modern Chromium or Firefox browser.

```bash
bun install
bun run dev
```

Create a production build with:

```bash
bun run build
```

Load the generated browser-specific directory from `dist/` as an unpacked extension.

## Project Layout

```text
src/
  App.ts             # LinkedIn content runtime
  background.ts      # Extension service worker
  content.ts         # Content script entry
  constants/         # Configuration and selectors
  interfaces/        # Domain interfaces
  services/          # Detection and routing services
  storage/           # Storage contracts and Chrome adapter
  ui/                # Injected styles and popup feature
```

The popup follows a feature-based structure under `src/ui/components/` and `src/ui/hooks/`.

## Privacy

The extension runs locally, stores settings in `chrome.storage.local`, and does not collect or transmit user data.

## License

MIT
