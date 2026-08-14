# Contributing

## Setup

```bash
bun install
bun run dev
```

Run Biome checks with:

```bash
bun run check
```

## Architecture

The `src/` directory is the complete extension source. Content logic, storage adapters, domain services, and popup UI are direct children of `src`.

Popup code is organized by feature:

```text
src/ui/
  popup.html
  popup.tsx
  update-check.ts
  components/
  hooks/
  types.ts
```

Use MUI components for popup UI elements. Keep browser API access in hooks or feature services, and keep reusable visual components focused and presentation-oriented.

## Pull Requests

- Preserve existing extension behavior.
- Run `bun run check` and `bun run build` before opening a pull request.
- Keep changes focused and update documentation when behavior changes.
