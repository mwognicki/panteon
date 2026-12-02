# Mobile Application Guidance

This file provides guidance for the agent skill operating in `apps/mobile/`.

## Local Purpose

React hybrid mobile frontend for Panteon, intended for later wrapping with Capacitor. Built with Vite in static-build mode (no SSR, no server) and TanStack Router (file-based routing), styled with Chakra UI v3.

## Module Structure

- **`routes/`** — File-based routes. File names map to URL paths via TanStack Router conventions. Routes should primarily act as wrappers that load the corresponding view components from `components/`.
- **`components/`** — View and reusable UI components. Design, layouting, and business logic live here rather than directly in route files.
- **`hooks/`** — Custom React hooks.
- **`lib/`** — Utility functions and helpers.
- **`locales/`** — App-owned Lingui message catalogs.

## Naming Conventions

Follow TypeScript best practices. Use kebab-case for directories and PascalCase for React component files.

## Testing Philosophy

- **Test only remarkable changes.** Scaffold and boilerplate do not need tests.
- **Tests protect project-authored behavior, not framework behavior.**
- **A test is warranted when:** domain logic changes, a contract changes, or a bug fix needs regression coverage.
- **No manual linting.** Lint runs automatically on push via the pre-push hook.

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Production build (static `dist/`) |
| `pnpm preview` | Preview production build |
| `pnpm test` | Run Vitest suite |
| `pnpm typecheck` | TypeScript check without emit |
| `pnpm lint` | ESLint check (auto-fix on pre-push) |
| `pnpm i18n:extract` | Extract source messages into Lingui catalogs and remove obsolete entries |

## Localization

See the [localization contributor guide](../docs/content/internals/localization.mdx)
for authoring messages, catalog ownership, and the extraction/build workflow.

## Entry Points

| File | Purpose |
|---|---|
| `vite.config.ts` | Vite configuration; `base: './'` keeps assets relative for file:// loading inside a native shell |
| `index.html` | Static HTML entry |
| `src/main.tsx` | Client entry; mounts Lingui, Chakra, and router providers |
| `lingui.config.ts` | Source locale and catalog extraction configuration |
| `src/router.tsx` | TanStack Router bootstrap with generated route tree |
| `src/routes/__root.tsx` | Root route |
