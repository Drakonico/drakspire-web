# Deployment & Hosting Guide

This guide is for operators and team leads building and hosting the static web app so an engineering team can use it. For local development, see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Important Build-Time Behavior

Because this site builds with Astro `output: "static"`, **`PUBLIC_API_BASE_URL` is baked into the JavaScript bundle at build time** (`npm run build`). Setting it as a runtime environment variable on Nginx or a container serving `./dist/` has **no effect**.

Rebuild `./dist/` whenever the backend API URL changes (for example, between staging and production).

## 1. Build the Static Artifact (`./dist/`)

With Node.js `>= 22.23.4`:

```bash
npm ci
PUBLIC_API_BASE_URL=https://drakspire-api.internal.example.com npm run build
npm run health
```

The resulting `./dist/` folder contains only static HTML, CSS, SVG, fonts, and client island JavaScript—no Node.js server is required in production.

## 2. Host `./dist/`

Deploy `./dist/` to any static web server, CDN, or object storage service:

### Option A — Nginx

```nginx
server {
    listen 8080;
    server_name drakspire.internal.example.com;
    root /usr/share/nginx/html;
    index index.html;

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

Upload the contents of `./dist/` to AWS S3 + CloudFront, Cloudflare Pages, Netlify, or an internal static hosting bucket. Configure the build command with `PUBLIC_API_BASE_URL` set to your deployed backend URL and publish directory `./dist/`.

## 3. Pair with the Backend

1. **Match `CORS_ALLOWED_ORIGIN` on the backend** to the exact scheme, domain, and non-standard port of the hosted frontend (e.g., `CORS_ALLOWED_ORIGIN=https://drakspire.internal.example.com`).
2. **Match HTTPS schemes (mixed-content rule):** If the frontend is served over `https://`, `PUBLIC_API_BASE_URL` **must** also use `https://`. Modern browsers block HTTP API requests initiated from HTTPS pages.

## 4. Access Control (Important Security Boundary)

> **Important security boundary:** This application has **no built-in user login**. Anyone who can reach the frontend (and the paired backend API) can view team members and recommended Jira issue keys/summaries/links.

For team deployments:

- Host both the static frontend and the Go backend behind your corporate VPN, private network, Tailscale tailnet, or an authenticating reverse proxy (such as OAuth2 Proxy, Cloudflare Access, or internal SSO ingress).
- Never store Jira API tokens or secrets in this frontend repository or its build environment.

## 5. Troubleshooting

| Symptom                                                             | Likely Cause                                                                | Fix                                                                                                                                                |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_UNREACHABLE` showing `http://localhost:8080` in production | Built without setting `PUBLIC_API_BASE_URL`.                                | Rebuild `./dist/` with `PUBLIC_API_BASE_URL=https://<your-backend-url> npm run build`.                                                             |
| `BACKEND_UNREACHABLE` even though backend `/api/health` works       | Backend `CORS_ALLOWED_ORIGIN` does not include the frontend's exact origin. | Add the exact frontend origin (scheme + host + optional port) to backend `CORS_ALLOWED_ORIGIN` and check backend logs for CORS rejection warnings. |
| Browser console reports mixed content blocked                       | Frontend served via `https://` calling an `http://` backend URL.            | Terminate TLS on the backend (or reverse proxy) and rebuild with an `https://` `PUBLIC_API_BASE_URL`.                                              |
| Users still see an old UI or old backend URL after redeploy         | Browser cached `index.html`.                                                | Serve `index.html` with `Cache-Control: no-cache` and only mark hashed `/_astro/*` assets as `immutable`.                                          |
