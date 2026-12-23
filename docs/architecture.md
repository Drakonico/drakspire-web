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

| File                                | Responsibility                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `src/layouts/BaseLayout.astro`      | Document `<head>`, font loading, dark-only page chrome, and shared layout structure. |
| `src/components/Header.astro`       | Top header with brand emblem and title.                                              |
| `src/components/Footer.astro`       | Footer with hairline divider and project notice.                                     |
| `src/components/DraklandMark.astro` | Pure inline SVG emblem.                                                              |
| `src/pages/index.astro`             | Main static route mounting the single interactive Preact island.                     |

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

## Build-Time Verification (`scripts/health-check.mjs`)

`npm run health` validates the built `./dist/` directory to enforce static-only guarantees:

- Confirms HTML output exists and contains no SSR runtime markers.
- Verifies internal asset and route links resolve inside `./dist/`.
- Confirms CSS bundles preserve `font-display: block`.
- Checks external `target="_blank"` links include `rel="noopener noreferrer"`.
