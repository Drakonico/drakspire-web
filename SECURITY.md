# Security Policy

## Reporting a Vulnerability

Please do **not** open a public issue for security vulnerabilities.

Instead, report suspected vulnerabilities privately through GitHub's **Security Advisories** ("Report a vulnerability") on this repository, including:

- A description of the issue and its potential impact.
- Steps to reproduce or a minimal proof of concept.
- Browser, Node.js, or configuration details if relevant.

We will acknowledge reports and coordinate a fix and disclosure timeline privately.

## Security Model

- **No direct Jira access:** This static frontend never communicates with Jira Cloud and never handles Jira API tokens or credentials.
- **Client-side build-time configuration only:** Only `DRAKSPIRE_API_URL` is read at build time via `astro:env/client` (never store secrets in it). Although its value is embedded in the browser bundle, the API itself can remain private behind your VPN or reverse proxy.
- **Strict static output:** The production artifact (`./dist/`) contains only static HTML, CSS, SVG, fonts, and client island JS—no server runtime.
- **Safe external links:** Every external `target="_blank"` link includes `rel="noopener noreferrer"` (verified automatically by `scripts/health-check.mjs`).
- **Dependency notes:** Release/lint packages (`semantic-release`, `eslint`, etc.) are dev-only tools and are never bundled into `./dist/`.

## Safe Issue & PR Reporting

When filing bugs or pull requests, **never** paste:

- Jira API tokens, Basic Auth headers, or backend `.env` files.
- Real Jira Cloud tenant domains, private filter IDs, or personal Atlassian account IDs.
