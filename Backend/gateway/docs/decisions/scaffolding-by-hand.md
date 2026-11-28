# Scaffolding the project by hand

**Date:** 2026-10-18 | **Status:** accepted

## Context
Project generators can create a working Express + TypeScript setup in one command.

## Decision
Set the project up manually: `npm init`, install dependencies, and write `tsconfig.json` and scripts ourselves.

## Why
- Each setting was a decision we had to understand: `strict`, `rootDir: src`, `outDir: dist`, `module: nodenext`, `types: ["node"]`. We dropped `declaration` and `jsx` because the gateway is an app, not a library, and has no React.
- When something broke (version conflicts, module resolution, missing scripts), we knew where to look.

## Alternatives considered
Generators and templates: faster, but they hide the reasoning behind each setting.

## Consequences
Slower to start, and easier to get a detail wrong (for example scripts placed outside the `scripts` object).

## Revisit when
Starting a new service where the learning value is gone.

## Tools that could replace hand-written code
- `tsc --init` generates a commented `tsconfig.json`.
- Shared base configs (the community `@tsconfig/*` packages) provide tested starting points.
- NestJS CLI and community Express + TypeScript templates generate whole projects.
