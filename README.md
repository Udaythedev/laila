# Stratus

Serverless functions platform: deploy a function from Git, get an HTTPS URL, scale to zero.

## Quick start
```bash
cp .env.example .env
corepack enable && pnpm install
pnpm dev:infra        # Postgres, Redis, MinIO
```

## Layout
| Path | Owner | Purpose |
|---|---|---|
| `apps/api` | A | Control plane API |
| `services/gateway`, `services/invoker` | B | Request routing and sandboxed execution |
| `services/builder`, `apps/cli` | C | Build pipeline and CLI |
| `apps/dashboard`, `infra`, `.github` | D | Dashboard, CI/CD, infrastructure |
| `packages/shared`, `contracts` | All (A maintains) | Shared types and contracts |

See `CONTRIBUTING.md` for how we work and `docs/` for architecture and ADRs.
