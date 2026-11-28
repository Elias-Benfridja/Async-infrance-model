# tsx for development, tsc for build and type checking

**Date:** 2026-10-18 | **Status:** accepted

## Context
We need a fast dev loop, plus a way to catch type errors and produce production output.

## Decision
- `dev`: `tsx watch --env-file=.env src/index.ts` runs TypeScript directly and restarts on change.
- `build` / `start`: `tsc` compiles to `dist/`, and `node dist/index.js` runs it.
- `typecheck`: `tsc --noEmit`. `lint`: `eslint .`. The older `dev:build` and `dev:run` scripts remain as the `tsc --watch` alternative.

## Why
- `tsx` strips types without checking them, so it is fast, but a type error does not stop the server. We saw this with the `logs` vs `days` mix-up: the server would start fine and fail at runtime.
- Therefore type safety comes from `typecheck` and ESLint, not from the dev server.

## Alternatives considered
`tsc --watch` plus `node --watch dist/index.js`: always type-checks, but slower and two processes. `ts-node`: slower and awkward with ESM.

## Consequences
Run `npm run typecheck` and `npm run lint` regularly. They should run in CI later.

## Revisit when
Recent Node versions' built-in TypeScript support is mature enough to drop `tsx`.

## Tools that could replace hand-written code
`nodemon`, `tsup --watch`, or Node's own `--watch` with native type stripping can replace `tsx`. Check the docs for your Node version.
