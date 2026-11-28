# TypeScript pinned to 6.0.x

**Date:** 2026-10-18 | **Status:** accepted (temporary)

## Context
`npm i -D typescript-eslint` failed with an ERESOLVE error. The project had TypeScript 7.0.2 (the native rewrite), while typescript-eslint 8.71.2 declares a peer range of `>=4.8.4 <6.1.0`.

## Decision
Pin TypeScript with `~6.0.0` (installed 6.0.3) so typescript-eslint and the project share one version.

## Why
typescript-eslint needs TypeScript's JavaScript API to parse code and compute types. TS 7 does not provide it, so `--force` or `--legacy-peer-deps` would install but fail at runtime. Typed linting (for example `no-floating-promises`) matters for an async service.

## Alternatives considered
- Keep TS 7 and skip ESLint: loses linting.
- `--force`: hides the conflict and breaks.

## Consequences
We stay on TS 6 until typescript-eslint supports TS 7. `tsx` is unaffected.

## Revisit when
typescript-eslint publishes TS 7 support. Check the typescript-eslint release notes.

## Tools that help
Dependabot or Renovate can be configured to ignore TypeScript major bumps until then.
