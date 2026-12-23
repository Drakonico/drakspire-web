# Drakspire Web

Strictly static Astro 7 + Tailwind CSS v4 + Preact Islands web application that displays an engineer's open Jira work, their next recommended task, upcoming tasks, and quota transparency—powered by the companion read-only Go recommendation API.

## Highlights

- **100% static output:** Builds to plain HTML, CSS, SVG, self-hosted fonts, and a single Preact Client Island (`./dist/`), with zero server runtime and zero direct calls to Jira Cloud.
- **Decision transparency:** Shows open WIP warnings across all categories, priority order, quota bars, up to 5 upcoming candidates, and direct links to Jira issues and saved filters.
- **Zero-credential local preview:** Spin up the companion backend in `JIRA_MODE=mock` with one Docker command.

## Quick Start (Mock Backend via Docker)

Test the full UI locally without Jira Cloud credentials (requires Docker and Node.js `>= 22.23.4`):

```bash
# Build & start the mock backend container, then launch the Astro dev server
make dev-mock

# Or build the static ./dist/ bundle pointing to the mock backend and preview it
make preview-mock
```

Useful container helpers:

```bash
make backend-mock-up    # Build and start mock backend container in the background
make backend-mock-logs  # Stream logs from the mock backend container
make backend-mock-down  # Stop and remove the mock backend container
```

To connect to an already-running live or local backend instead, copy `.env.example` to `.env`, set `PUBLIC_API_BASE_URL` (default `http://localhost:8080`), and run `npm run dev`.

## Documentation

| Goal                                                                                         | Document                                       |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Use the app as an engineer (UI walkthrough & states)                                         | [docs/user-guide.md](./docs/user-guide.md)     |
| Deploy and host `./dist/` for a team (build-time URL, Nginx/Caddy/CDN, CORS, access control) | [docs/deployment.md](./docs/deployment.md)     |
| Understand the static architecture, components, and data flow                                | [docs/architecture.md](./docs/architecture.md) |
| Contribute and follow the development/release workflow                                       | [CONTRIBUTING.md](./CONTRIBUTING.md)           |
| Report vulnerabilities and review security boundaries                                        | [SECURITY.md](./SECURITY.md)                   |

## Companion Backend

This frontend exclusively consumes the companion read-only Go recommendation API (**Drakspire API**, `drakspire-api` / `../backend` in the dual-repo workspace). See `../backend/docs/openapi.yaml` for the full OpenAPI 3.1.0 contract.

## License

Licensed under the [MIT License](./LICENSE).
