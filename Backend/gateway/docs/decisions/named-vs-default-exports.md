# Named exports instead of default exports

**Date:** 2026-10-18 | **Status:** accepted

## Context
Each module can export its main value as `default` or under a name.

## Decision
Use named exports everywhere (`export const app`, `export const env`, `export function requestLogger`).

## Why
- The name is fixed at the definition, so every importer uses the same name. A default export can be imported under any name, which makes searching and refactoring harder.
- Editors can rename a symbol across files, and typos in an import fail at compile time.
- Auto-import and "find all references" work more predictably.

## Alternatives considered
Default exports: shorter imports, but inconsistent naming across the codebase.

## Consequences
Slightly more verbose imports (`import { app } from ...`).

## Revisit when
A tool or framework requires a default export (some config files do, for example `eslint.config.mjs`, which is an exception).

## Tools that could replace hand-written code
An ESLint rule such as `import/no-default-export` (from `eslint-plugin-import` or `eslint-plugin-import-x`) enforces the convention automatically.
