# ADR-0002: Contracts v1

- Status: **PROPOSED** (to be agreed in the contracts meeting, issue #13)
- Date: 2026-12-22
- Deciders: A (control plane), B (execution), C (build and toolchain), D (dashboard and ops)

How to use this document: every section has proposed defaults. In the meeting, tick **Agreed** or write the change.
Anything still open goes to the table at the end with an owner and a date.

---

## 1. Global conventions
| Topic | Proposal | Decision |
|---|---|---|
| IDs | UUID v4 (`gen_random_uuid()` in Postgres), lowercase string in JSON | [ ] |
| Timestamps | Postgres `timestamptz`; JSON ISO 8601 UTC, e.g. `2026-12-22T04:06:31Z` | [ ] |
| JSON field names | `camelCase` in APIs and events; `snake_case` in the database | [ ] |
| Language | TypeScript everywhere; shared types and Zod schemas in `packages/shared` | [ ] |
| Request ID | Every request carries `X-Request-Id` (generated at the gateway or API if missing) and it appears in every log line | [ ] |

## 2. REST API (owner: A)
| Topic | Proposal | Decision |
|---|---|---|
| Base path | `/v1`; breaking changes mean `/v2` | [ ] |
| Auth header | `Authorization: Bearer <access JWT or API key>` | [ ] |
| Success shape | Single: `{ "data": {...} }`. List: `{ "data": [...], "nextCursor": "..." }` | [ ] |
| Pagination | `?limit=50&cursor=...` (default 50, max 200) | [ ] |
| Error shape | `{ "error": { "code": "FUNCTION_NOT_FOUND", "message": "...", "details": {}, "requestId": "..." } }` | [ ] |
| Status codes | 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 422 semantic, 429 rate limited, 5xx server | [ ] |
| Idempotency | `Idempotency-Key` header on `POST /v1/functions/:id/deployments` | [ ] |
| Spec file | `contracts/openapi.yaml`, generated TS client for D and C | [ ] |

## 3. Functions and hostnames
| Topic | Proposal | Decision |
|---|---|---|
| Function name | `^[a-z][a-z0-9-]{0,30}[a-z0-9]$`, max 32 chars, unique per project | [ ] |
| Public hostname | `{name}-{id6}.{domain}`, where `id6` is 6 random lowercase characters made at creation (keeps one wildcard certificate `*.{domain}`, avoids name clashes) | [ ] |
| Reserved names | `www`, `api`, `app`, `dashboard`, `admin`, `status`, `docs` | [ ] |

## 4. Limits (v1 defaults)
| Limit | Default | Maximum | Decision |
|---|---|---|---|
| Invocation timeout | 10 s | 60 s | [ ] |
| Memory | 128 MB | 1024 MB (128, 256, 512, 1024) | [ ] |
| Request / response body | 6 MB | 6 MB | [ ] |
| Concurrent invocations per function | 10 | 50 | [ ] |
| Env vars per function | n/a | 50 (secret value max 4 KB) | [ ] |
| Artifact size | n/a | 50 MB | [ ] |
| Build timeout | 5 min | 10 min | [ ] |
| Idle time before scale to zero | 10 min | n/a | [ ] |

## 5. Deployment state machine (owner: A, enforced in Postgres)
States: `QUEUED`, `BUILDING`, `READY`, `FAILED`, `CANCELLED`.

| From | Allowed to |
|---|---|
| QUEUED | BUILDING, CANCELLED |
| BUILDING | READY, FAILED, CANCELLED |
| READY, FAILED, CANCELLED | (terminal) |

The version that receives traffic is a separate pointer, `functions.active_version_id`. Rollback changes the pointer; it never changes a deployment's state. Decision: [ ]

## 6. `laila.json` (owner: C, validated by A)
```json
{
  "name": "hello",
  "runtime": "node26",
  "entrypoint": "index.handler",
  "memoryMb": 128,
  "timeoutSec": 10,
  "env": { "LOG_LEVEL": "info" }
}
```
- Supported runtimes at launch: `node26` (current LTS) and one Python version. Exact Python version to confirm in the meeting: ______
- Secrets are never in this file; they are set through the API or CLI.
- Decision: [ ]

## 7. Build job payload (A to C), via BullMQ queue `builds`
```json
{
  "jobId": "uuid",
  "deploymentId": "uuid",
  "functionId": "uuid",
  "source": { "type": "git", "url": "https://github.com/...", "ref": "main" },
  "config": { "...": "parsed laila.json" },
  "limits": { "buildTimeoutSec": 300 }
}
```
`source` may also be `{ "type": "zip", "objectKey": "uploads/<id>.zip" }`. Decision: [ ]

## 8. Build output manifest (C to B)
```json
{
  "deploymentId": "uuid",
  "functionId": "uuid",
  "runtime": "node26",
  "entrypoint": "index.handler",
  "artifact": { "type": "image", "ref": "registry/laila/<id>:<sha>", "sha256": "...", "sizeBytes": 1234567 },
  "limits": { "memoryMb": 128, "timeoutSec": 10 },
  "builtAt": "2026-12-22T04:06:31Z"
}
```
Open: is the artifact a container image or a zip in S3 that a base image loads? Decision: [ ]

## 9. Routing table (A writes, B reads)
- Postgres is the source of truth (`functions`, `function_versions`, `active_version_id`).
- A mirrors it to Redis: key `route:{hostname}` holding the JSON `{ functionId, versionId, artifact, limits, envRef }`.
- On any change A publishes to the Redis channel `route-updates`. The gateway caches for at most 5 s and refreshes on that message.
- Decision: [ ]

## 10. Logs and metrics (B and C produce, A and D consume)
Log event, written to Redis stream `logs` and stored by A:
```json
{
  "ts": "2026-12-22T04:06:31.123Z",
  "source": "build",
  "level": "info",
  "functionId": "uuid",
  "deploymentId": "uuid",
  "requestId": "uuid",
  "seq": 42,
  "message": "..."
}
```
`source` is `build`, `invoke` or `system`. `seq` is per deployment or per request and lets clients replay in order.

Metric names (Prometheus, prefix `laila_`):
- `laila_invocations_total{function,status}`
- `laila_invocation_duration_seconds{function}`
- `laila_cold_starts_total{function}`
- `laila_build_duration_seconds{runtime,result}`
- `laila_queue_depth{queue}`

Decision: [ ]

## 11. Service-to-service auth
- v1: a shared `SERVICE_TOKEN` environment variable sent as `Authorization: Bearer`. It must never be exposed to user code. Rotation is documented in the runbook.
- Later: mutual TLS between services.
- Decision: [ ]

## 12. Rules
- Contract files (`contracts/`, `packages/shared`) change only through a PR approved by every affected owner.
- Breaking changes need a new version (`/v2`, or a `version` field in events) and a note in this ADR's changelog.

## Open questions
| # | Question | Owner | Due |
|---|---|---|---|
| 1 | Artifact format: image or zip in S3? | B and C | |
| 2 | Which Python version? | C | |
| 3 | Do secrets reach the invoker through Redis or an API call? | A and B | |
| 4 | Domain name and DNS provider for staging | D | |

## Changelog
- 2026-12-22: proposal drafted.
