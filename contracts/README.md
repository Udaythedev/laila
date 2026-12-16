# Contracts
Agree on these in Week 1. Change only via PR approved by every affected owner.

| Contract | Producer | Consumer | Format |
|---|---|---|---|
| REST API | A | C, D | OpenAPI 3 (`openapi.yaml`) |
| Build job payload | A | C | Zod schema in `packages/shared` |
| Build output manifest | C | B | Zod schema in `packages/shared` |
| `stratus.json` | C | A (validates) | JSON schema |
| Function routing table | A | B | `functions` + `active_version` tables, mirrored in Redis |
| Log/metric events | B, C | A, D | Redis stream or HTTP ingest |
| Deployment states | A | all | enum in `packages/shared` |
