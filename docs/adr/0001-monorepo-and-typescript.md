# ADR-0001: Monorepo with pnpm workspaces and TypeScript
- Status: accepted

## Context
Four people, shared contracts, one language to ease review and pairing.

## Decision
One monorepo, pnpm workspaces, TypeScript everywhere. Revisit Go for the gateway only if benchmarks demand it.

## Consequences
Single CI pipeline, shared types package, easier cross-area changes.
