# Spike #5: Hand-run function container behind a reverse proxy

- **Date:** 2026-12-22
- **Environment:** Windows (Git Bash / UCRT64) + Docker Desktop
- **Proxy tested:** Caddy (`caddy:2-alpine`)
- **Function image:** `laila-fn-hello:latest` (Node 22 Alpine hello-world HTTP server)

## Setup
- Created a shared Docker bridge network (`laila-spike`).
- Ran the function container (`fn-hello`) on the network with **no published host ports**.
- Ran Caddy (`spike-proxy`) on the same network, publishing port `8080` and routing `Host: hello.localhost` → `fn-hello:8080` (returning `404` for unknown hosts).

## Measurements
| Metric | Value | Notes |
| --- | --- | --- |
| Image disk usage | `239 MB` | `laila-fn-hello:latest` (Node 22 Alpine) |
| Image content size | `61.6 MB` | Compressed/content size from `docker images` |
| Stopped container behavior | `502 Bad Gateway` | Returned by Caddy when `fn-hello` is stopped |
| Cold start (`docker start` → first `200 OK`) | `446 ms` (`0.446s`) | Polled via `curl` every `50 ms` (`user 0.076s`, `sys 0.263s`) |

## Key Findings & Gotchas
- **Container-name DNS works cleanly:** Caddy reached `fn-hello:8080` over the user-defined bridge network without exposing any function ports to the host.
- **Cold-start gap is confirmed:** When the function container is stopped, the reverse proxy immediately returns `502 Bad Gateway`. This is the exact gap **Invoker (#19)** needs to intercept by starting the container, waiting for readiness, and then proxying.
- **Baseline cold start is ~450 ms:** Starting an already-created Node Alpine container and serving the first `200 OK` took `446 ms` with a `50 ms` poll interval (actual readiness is likely slightly lower due to polling granularity).
- **Readiness polling is required:** Proxying immediately after `docker start` fails until the HTTP server binds its port, so the invoker needs a TCP/HTTP health poll before forwarding the request.

## Open Questions for Next Issues
- **#6 (gVisor):** How much cold-start latency and memory overhead does `runsc` add on top of this `446 ms` baseline?
- **#18 (Gateway):** Keep Caddy as the edge reverse proxy or handle dynamic hostname routing directly in Node/TS?
- **#34 (Warm pool):** Will `~450 ms` cold starts be acceptable for initial Phase 1 traffic, or should hot functions move to a warm pool early?