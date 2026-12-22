# Laila

Serverless functions platform: deploy a function from Git, get an HTTPS URL, scale to zero.

## Quick start
1. Install Node 26+, pnpm, Git, and Docker Desktop (on Windows use the WSL2 backend)
2. `git clone https://github.com/Udaythedev/laila && cd laila`
3. `cp .env.example .env`
4. `pnpm install`
5. `pnpm preflight` (checks your setup and tells you what to fix)
6. `pnpm dev:infra` (starts Postgres, Redis and S3-compatible storage)

Stop with `pnpm dev:infra:down`. Wipe all local data with `pnpm dev:reset`.

| Service | Address |
|---|---|
| Postgres | `localhost:5432` |
| Redis | `localhost:6379` |
| S3 API (RustFS) | `http://localhost:9000` |
| S3 console | `http://localhost:9001` |

### Troubleshooting
- **Docker is not running:** start Docker Desktop and wait until it says "running".
- **First start is slow:** Docker downloads about 500 MB of images once; later starts take seconds. If a download fails with "connection reset", re-run `pnpm dev:infra`; it resumes where it stopped.
- **Image won't pull:** check your internet connection, or run `docker login`.
- **Port already in use:** another Postgres/Redis is running on your machine; stop it or change the port in `docker-compose.yml`.
- **Wrong Node version:** run `node -v`; it must match `.nvmrc`.

## Layout
| Path | Owner | Purpose |
|---|---|---|
| `apps/api` | A | Control plane API |
| `services/gateway`, `services/invoker` | B | Request routing and sandboxed execution |
| `services/builder`, `apps/cli` | C | Build pipeline and CLI |
| `apps/dashboard`, `infra`, `.github` | D | Dashboard, CI/CD, infrastructure |
| `packages/shared`, `contracts` | All (A maintains) | Shared types and contracts |

See `CONTRIBUTING.md` for how we work and `docs/` for architecture and ADRs.
