# Contributing

- Branch from `main`: `a/feat-secrets`, `b/fix-reaper` (prefix = your letter).
- Small PRs (under ~400 lines). One approving review from the code owner. CI must pass.
- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`.
- Definition of done: code + tests + docs/contracts updated + logs/metrics + merged + deployed to staging.
- Anything hard to reverse gets an ADR in `docs/adr/`.
- Contracts (`/contracts`, `/packages/shared`) change only with approval from every affected owner.
- Never commit secrets. Use `.env` locally (git-ignored) and the CI secret store.

## For new contributors
1. Pick an issue labelled `good first issue` or `help wanted` and comment "I'll take this".
2. Fork the repo, create a branch from `main`, and open a pull request.
3. Contract files (`/contracts`, `/packages/shared`) are changed only by the core team.
