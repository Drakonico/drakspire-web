# Architecture

This frontend is a strictly **static** Astro 7 + Tailwind CSS v4 + Preact Islands application (`output: "static"`). It has no server runtime and never contacts Jira Cloud directly—all data comes from the companion Go recommendation API configured at build time via `DRAKSPIRE_API_URL` (`astro:env/client` schema in `astro.config.mjs`).

For the backend's OpenAPI 3.1 contract, see `../backend/docs/openapi.yaml` (in the companion backend repository).

## Data Flow

```text
Browser
  │
  ├── Static HTML / CSS / SVG / self-hosted .woff2 (served from ./dist/)
  │
  └── RecommendationWorkspace.tsx (Preact Client Island)
        ├── localStorage["drakspire_selected_account_id"]
        ├── GET {DRAKSPIRE_API_URL}/api/members
        └── GET {DRAKSPIRE_API_URL}/api/recommendation?accountId=<id>
              │
              ▼
         Go Backend API ──(read-only REST v3)──▶ Jira Cloud
```

## Project Layout & Components

### Static Shell (Zero Client JavaScript)

| File                                 | Responsibility                                                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `src/data/i18n.ts`                   | Typed locale configuration (`LOCALES`, `DEFAULT_LOCALE`, `LOCALE_META`), `CONTENT` dictionary, and `interpolate`.     |
| `src/layouts/BaseLayout.astro`       | Document `<head>`, `<html lang>`, `hreflang` links, font loading, dark-only page chrome, and shared structure.        |
| `src/components/Header.astro`        | Top header with brand emblem, read-only badge, and pill-style `EN \| ES` language switcher.                           |
| `src/components/Footer.astro`        | Footer with hairline divider and localized project notice.                                                            |
| `src/components/DraklandMark.astro`  | Pure inline SVG emblem.                                                                                               |
| `src/components/WorkspacePage.astro` | Shared localized workspace shell mounting `RecommendationWorkspace` with the selected `locale`.                       |
| `src/pages/index.astro`              | Root redirect page detecting `navigator.language` with a static fallback language picker (`/en/` and `/es/`).         |
| `src/pages/en/index.astro`           | English static workspace route (`/en/`).                                                                              |
| `src/pages/es/index.astro`           | Spanish static workspace route (`/es/`).                                                                              |
| `src/components/ErrorPage.astro`     | Self-contained, inline-styled, zero-JS, no-leak static error layout shared by `403.html`, `404.html`, and `50x.html`. |
| `src/pages/403.astro`                | Static `403.html` Access Denied page (emitted via `build.format: "preserve"`).                                        |
| `src/pages/404.astro`                | Static `404.html` Page Not Found page.                                                                                |
| `src/pages/50x.astro`                | Shared static `50x.html` page for HTTP `500`, `503`, and `504` responses.                                             |

### Interactive Client Island (`src/components/islands/`)

| Component                     | Responsibility                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `RecommendationWorkspace.tsx` | Top-level island managing member loading, `localStorage` persistence, fetch/refresh lifecycle, loading/error states, and layout composition. |
| `MemberSelector.tsx`          | Engineer dropdown + Refresh button.                                                                                                          |
| `ActiveTasksBanner.tsx`       | Prominent WIP warning banner showing all open tasks across every configured category with category/filter labels and Jira links.             |
| `RecommendationCard.tsx`      | Primary recommended task card (key, summary, category/filter, estimate + default indicator, assignment badge, direct Jira button).           |
| `UpcomingTasksList.tsx`       | Ordered preview of up to 5 next eligible candidate tasks.                                                                                    |
| `CategoryEvaluations.tsx`     | Decision transparency panel: category priorities (`P1`, `P2`, ...), quota bars, outcomes, and per-filter Jira quick links.                   |
| `EmptyBacklogState.tsx`       | Clear empty-backlog explanation when no eligible candidates remain (highlighting quota-exhausted categories).                                |
| `ErrorBanner.tsx`             | Structured error display showing error code, message, and retry action.                                                                      |

### Client Library (`src/lib/`)

| File         | Responsibility                                                                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api.ts`     | Typed `fetch` wrapper for `/api/members` and `/api/recommendation`, normalizing network/CORS failures to `BACKEND_UNREACHABLE` and backend errors to `ApiClientError`. |
| `storage.ts` | Safe `localStorage` wrapper for `drakspire_selected_account_id` (handles privacy mode / storage errors silently).                                                      |
| `types.ts`   | TypeScript interfaces mirroring the Go backend JSON contract (`MembersResponse`, `RecommendationResponse`, `CategoryEvaluation`, `ApiErrorEnvelope`).                  |

## Styling, Fonts & Static Invariants

- **Palette:** Dark-only Deep Slate-Obsidian theme defined with Tailwind CSS v4 `@theme` tokens in `src/styles/global.css` (using `@tailwindcss/vite`, no `tailwind.config.js`).
- **Typography:** Self-hosted `.woff2` fonts (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`) configured in `src/styles/fonts.css` with `font-display: block`.
- **Assets:** Pure SVG emblems and `public/favicon.svg` (no raster icons).
- **Motion & Accessibility:** Animations and transitions respect `prefers-reduced-motion: reduce`; all external links with `target="_blank"` include `rel="noopener noreferrer"`.

## Internationalization (i18n)

Static localization uses Astro's built-in i18n routing (`prefixDefaultLocale: true`, `redirectToDefaultLocale: false`) with English (`en`) as default and Spanish (`es`) alongside it. All UI copy lives in `src/data/i18n.ts`; backend data (Jira summaries, filter names, statuses, and Jira API error messages) is displayed verbatim.

To add a new locale (for example, `fr`):

1. Add `"fr"` to `i18n.locales` in `astro.config.mjs`.
2. Add `"fr"` to `LOCALES`, `LOCALE_META`, and `CONTENT` in `src/data/i18n.ts` (TypeScript enforces completeness against `LocaleContent`).
3. Create `src/pages/fr/index.astro` rendering `<WorkspacePage locale="fr" />`.
4. Update the redirect check in `src/pages/index.astro` if you want automatic browser-language detection for it.
5. Add `"fr/index.html"` to `REQUIRED_FILES` and `CONTENT_ROUTES` in `scripts/health-check.mjs`.

## Build-Time Verification (`scripts/health-check.mjs`)

`npm run health` validates the built `./dist/` directory to enforce static-only guarantees:

- Confirms HTML output exists and contains no SSR runtime markers.
- Verifies internal asset and route links resolve inside `./dist/`.
- Confirms CSS bundles preserve `font-display: block`.
- Checks external `target="_blank"` links include `rel="noopener noreferrer"`.
- Verifies static error pages (`403.html`, `404.html`, `50x.html`) are fully self-contained (inline `<style>`, zero external stylesheets, zero `/_astro/` references) and contain zero `<script>` tags, zero Astro islands, zero `<meta name="generator">` tags, and no backend API URLs or `/api/` paths.
