# Contributing

Thank you for contributing! This frontend is a strictly static Astro 7 + Tailwind CSS v4 + Preact Islands web application consuming the companion read-only Go recommendation API.

## Prerequisites

- Node.js `>= 22.23.4`
- Optional: Docker (to run the companion backend in `JIRA_MODE=mock`) and `pre-commit` (for local git hooks)

## Branching & Release Model

This repository uses two long-lived branches with automated `semantic-release` ([.releaserc.json](./.releaserc.json)):

- **`develop`** — Default integration branch. **Open all feature and fix pull requests against `develop`.** Merges publish snapshot prereleases (`vX.Y.Z-snapshot.N`).
- **`master`** — Production release branch. Promotions from `develop` to `master` publish stable releases (`vX.Y.Z`) and update `CHANGELOG.md`, `package.json`, and `package-lock.json`.

Commits are validated with [Conventional Commits](https://www.conventionalcommits.org/) via [commitlint.config.mjs](./commitlint.config.mjs):

- `feat:` → minor bump (`0.1.0` → `0.2.0`)
- `fix:` → patch bump (`0.1.0` → `0.1.1`)
- `feat!:` or `BREAKING CHANGE:` → major bump (`0.x.y` → `1.0.0`)
- `docs:`, `style:`, `refactor:`, `test:`, `chore:` → no release unless combined with `feat`/`fix`/breaking

Preview the next release locally with `make release-dry-run`.

## Step-by-Step Development Workflow

1. **Fork/clone and branch from `develop`:**

   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feat/short-description
   ```

2. **Install dependencies (and optional git hooks):**

   ```bash
   make setup   # npm install + pre-commit & commit-msg hooks
   ```

   Or install dependencies only with `npm install`.

3. **Run locally:**
   - **With Dockerized mock backend (single command):**
     ```bash
     make dev-mock
     ```
   - **Without Docker (dual-repo workflow):** Start `make run-mock` (or `make run`) in `../backend`, then run `make dev` in this repository. The frontend serves at `http://127.0.0.1:4321` and connects to `PUBLIC_API_BASE_URL` (default `http://localhost:8080`).

4. **Follow the static frontend guardrails:**
   - Keep `output: "static"` in `astro.config.mjs`. Do **not** add server adapters, `export const prerender = false`, Server Islands (`server:defer`), or Astro Actions.
   - Keep layout chrome (`.astro` components) static with zero client JavaScript; isolate runtime interactivity inside `src/components/islands/`.
   - Keep styling on Tailwind CSS v4 (`@tailwindcss/vite` + `@theme` in `src/styles/global.css`) without adding a legacy `tailwind.config.js`.
   - Self-hosted fonts in `src/styles/fonts.css` must keep `font-display: block` (enforced by `scripts/health-check.mjs`).
   - Never call Jira Cloud directly from the browser; communicate only with the backend via `PUBLIC_API_BASE_URL`.
   - Respect `prefers-reduced-motion: reduce` for animations and transitions, and include `rel="noopener noreferrer"` on every `target="_blank"` link.

5. **Format and run the full verification suite:**

   ```bash
   make format
   make verify      # format:check, lint, astro check, build, health check
   make pre-commit  # Optional: run all pre-commit hooks
   ```

6. **Commit with Conventional Commits and open a PR targeting `develop`:**

   ```bash
   git commit -m "feat: add concise description"
   git push -u origin feat/short-description
   ```

   All PRs targeting `develop` or `master` validate both commit messages and the PR title against Conventional Commits.

## CI Workflows

- **[.github/workflows/verify.yml](./.github/workflows/verify.yml)** — Runs on pushes to `develop`/`master` and PRs to `develop`: Prettier (`format:check`), ESLint (`lint`), `astro check`, static `astro build`, and `scripts/health-check.mjs`.
- **[.github/workflows/verify-commits.yml](./.github/workflows/verify-commits.yml)** — Runs on all PRs to `develop`/`master` (including title/body edits): validates Conventional Commits for both the commit range and the PR title.
- **[.github/workflows/release.yml](./.github/workflows/release.yml)** — Runs `semantic-release` on pushes to `develop`/`master`, then updates `CHANGELOG.md`, `package.json`, `package-lock.json`, pushes tags, and creates GitHub Releases.
- **[.github/dependabot.yml](./.github/dependabot.yml)** — Weekly grouped `npm` (minor/patch) and `github-actions` update PRs targeting `develop`.

## Pull Request Checklist

- [ ] Branched from and targeting `develop` (unless promoting `develop` → `master`).
- [ ] `make verify` passes with 0 errors and 0 warnings.
- [ ] `./dist/` remains 100% static (verified by `npm run health`).
- [ ] Relevant `docs/*.md` files are updated if user flows, architecture, or deployment behavior changed.
- [ ] Commit messages follow Conventional Commits.
- [ ] No secrets, private Jira URLs, or personal identifiers are included.
