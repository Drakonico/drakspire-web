# Deployment & Hosting Guide

This guide is for operators and team leads building and hosting the static web app so an engineering team can use it. For local development, see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Important Build-Time Behavior

Because this site builds with Astro `output: "static"`, **`DRAKSPIRE_API_URL` is validated and baked into the JavaScript bundle at build time** (`astro:env/client` schema in `astro.config.mjs`). Setting it as a runtime environment variable on Nginx or a container serving `./dist/` has **no effect**.

> **Note on private deployments:** The URL value is embedded in browser JavaScript (so never put secrets or tokens in it), but **Drakspire API itself does not need to be publicly exposed on the internet**—it can live strictly on your corporate VPN, internal network, or behind an authenticating reverse proxy.

Rebuild `./dist/` whenever the backend API URL changes (for example, between staging and production).

## Build-Time Environment Variables

| Variable                   | Required                    | Default                 | Description                                                                                                                                                                                     |
| -------------------------- | --------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DRAKSPIRE_API_URL`        | Yes (for non-local deploys) | `http://localhost:8080` | Base URL of the companion **Drakspire API** backend (never point directly at Jira Cloud). Trailing slashes are trimmed automatically. Inlined into `./dist/_astro/*.js` during `npm run build`. |
| `ASTRO_TELEMETRY_DISABLED` | No                          | —                       | Set to `1` in CI or restricted build environments to disable Astro CLI telemetry.                                                                                                               |
| `XDG_CONFIG_HOME`          | No                          | —                       | Set to a writable directory such as `/tmp` when building inside read-only or ephemeral CI/container home directories.                                                                           |

**Precedence order** (highest to lowest, per Astro/Vite):

1. Shell environment variables passed to the build command (`DRAKSPIRE_API_URL=... npm run build`)
2. `.env.production.local`
3. `.env.production`
4. `.env.local`
5. `.env`
6. Built-in fallback (`http://localhost:8080`)

## 1. Compile `./dist/` with Build Variables

All options require Node.js `>= 22.23.4`. The resulting `./dist/` folder contains only static HTML, CSS, SVG, fonts, and client island JavaScript—no Node.js server is required in production.

### Option 1 — Inline Shell Variable (Recommended for CI/CD)

```bash
npm ci
ASTRO_TELEMETRY_DISABLED=1 \
  DRAKSPIRE_API_URL=https://drakspire-api.internal.example.com \
  npm run build
npm run health
```

### Option 2 — Using `.env.production` (Local / Manual Builds)

```bash
cp .env.example .env.production
# Edit .env.production and set:
# DRAKSPIRE_API_URL=https://drakspire-api.internal.example.com

npm ci
npm run build
npm run health
```

All `.env*` files except `.env.example` are gitignored, so environment-specific URLs stay out of Git history.

### Option 3 — Using `Makefile`

```bash
DRAKSPIRE_API_URL=https://drakspire-api.internal.example.com make build
make health
```

### Option 4 — Containerized Static Build (`--build-arg`)

When packaging the static site into an Nginx image, pass `DRAKSPIRE_API_URL` as a Docker **build argument** (passing `-e DRAKSPIRE_API_URL=...` to `docker run` will **not** work because Nginx only serves static files):

```dockerfile
FROM node:24-alpine AS builder
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

ARG DRAKSPIRE_API_URL
ENV ASTRO_TELEMETRY_DISABLED=1 \
    DRAKSPIRE_API_URL=${DRAKSPIRE_API_URL}

RUN npm run build && npm run health

FROM nginx:alpine
COPY --from=builder /src/dist /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build \
  --build-arg DRAKSPIRE_API_URL=https://drakspire-api.internal.example.com \
  -t drakspire-web:prod .
```

### Verify the Compiled `./dist/` Artifact

Before uploading `./dist/`, confirm your target backend URL was baked into the generated client bundle:

```bash
grep -rn "drakspire-api.internal.example.com" dist/_astro/
```

If that command returns no matches, the build fell back to `http://localhost:8080` and must be rebuilt with `DRAKSPIRE_API_URL` set.

## 2. Host `./dist/`

Deploy `./dist/` to any static web server, CDN, or object storage service:

### Option A — Nginx

```nginx
server {
    listen 8080;
    server_name drakspire.internal.example.com;
    root /usr/share/nginx/html;
    index index.html;

    error_page 403 /403.html;
    error_page 404 /404.html;
    error_page 500 503 504 /50x.html;

    location /_astro/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache";
    }
}
```

### Option B — Caddy (Automatic HTTPS)

```caddyfile
drakspire.internal.example.com {
    root * /srv/drakspire-web
    file_server
    encode gzip zstd
}
```

### Option C — Object Storage / Static Hosts

Upload the contents of `./dist/` to AWS S3 + CloudFront, Cloudflare Pages, Netlify, or an internal static hosting bucket. Configure the build command with `DRAKSPIRE_API_URL` set to your deployed backend URL and publish directory `./dist/`.

The build outputs standalone, self-contained, zero-JavaScript static error pages (inline CSS + inline SVG, zero external asset requests) that make no backend calls and expose no internal details:

- `/403.html` — HTTP `403` (Access denied)
- `/404.html` — HTTP `404` (Page not found)
- `/50x.html` — HTTP `500`, `503`, `504` (Service unavailable)

**AWS CloudFront + S3 (OAC) notes:**

- Do **not** attach the `AllViewer` Origin Request Policy to an S3 REST origin (forwarding the browser `Host` header causes S3 `403` errors); leave it unset or use `CORS-S3Origin`.
- Attach a `viewer-request` CloudFront Function (`cloudfront-js-2.0`) to resolve clean subdirectory paths (`/en/` → `/en/index.html`, `/es/` → `/es/index.html`).
- Map Custom Error Responses to `/403.html`, `/404.html`, and `/50x.html` (never to root `/index.html`, which causes a redirect loop).

## 3. Pair with the Backend

1. **Match `CORS_ALLOWED_ORIGIN` on the backend** to the exact scheme, domain, and non-standard port of the hosted frontend (e.g., `CORS_ALLOWED_ORIGIN=https://drakspire.internal.example.com`).
2. **Match HTTPS schemes (mixed-content rule):** If the frontend is served over `https://`, `DRAKSPIRE_API_URL` **must** also use `https://`. Modern browsers block HTTP API requests initiated from HTTPS pages.
3. **Same-origin reverse proxy (optional):** If your reverse proxy routes `/api/*` on the frontend host directly to Drakspire API, build with `DRAKSPIRE_API_URL=https://drakspire.internal.example.com` so API calls stay same-origin and avoid cross-origin CORS preflights.

## 4. Access Control (Important Security Boundary)

> **Important security boundary:** This application has **no built-in user login**. Anyone who can reach the frontend (and the paired backend API) can view team members and recommended Jira issue keys/summaries/links.

For team deployments:

- Host both the static frontend and the Go backend behind your corporate VPN, private network, Tailscale tailnet, or an authenticating reverse proxy (such as OAuth2 Proxy, Cloudflare Access, or internal SSO ingress).
- Never store Jira API tokens or secrets in this frontend repository or its build environment.

## 5. Troubleshooting

| Symptom                                                             | Likely Cause                                                                | Fix                                                                                                                                                |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_UNREACHABLE` showing `http://localhost:8080` in production | Built without setting `DRAKSPIRE_API_URL`.                                  | Rebuild `./dist/` with `DRAKSPIRE_API_URL=https://<your-backend-url> npm run build` and verify with `grep -rn "<your-backend-url>" dist/_astro/`.  |
| `BACKEND_UNREACHABLE` even though backend `/api/health` works       | Backend `CORS_ALLOWED_ORIGIN` does not include the frontend's exact origin. | Add the exact frontend origin (scheme + host + optional port) to backend `CORS_ALLOWED_ORIGIN` and check backend logs for CORS rejection warnings. |
| Browser console reports mixed content blocked                       | Frontend served via `https://` calling an `http://` backend URL.            | Terminate TLS on the backend (or reverse proxy) and rebuild with an `https://` `DRAKSPIRE_API_URL`.                                                |
| Users still see an old UI or old backend URL after redeploy         | Browser cached `index.html`.                                                | Serve `index.html` with `Cache-Control: no-cache` and only mark hashed `/_astro/*` assets as `immutable`.                                          |
