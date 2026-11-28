# ESM instead of CommonJS

**Date:** 2026-10-18 | **Status:** accepted

## Context
Node projects can use CommonJS (`require`) or ES modules (`import`). The module system affects imports, tooling and some runtime behavior.

## Decision
The gateway is ESM: `"type": "module"` in `package.json` and `module: "nodenext"` in `tsconfig.json`.

## Why
- ESM is the standard module system, and some packages are now ESM-only.
- It supports top-level `await`.
- The event-loop warm-up showed a real difference: in ESM, top-level code runs inside a promise job, so `Promise.then` printed before `process.nextTick`. In CJS the order is reversed.

## Alternatives considered
CommonJS: fewer import rules, but it is the older system and increasingly awkward with modern dependencies.

## Consequences
- Relative imports need explicit `.js` extensions in the TypeScript source, even though the files are `.ts`.
- `__dirname` does not exist. Use `import.meta.dirname`.

## Revisit when
A dependency we need cannot be imported from ESM.

## Tools that could replace hand-written code
- Bundlers (`tsup`, `esbuild`) remove the need for `.js` extensions in source.
- TypeScript's `rewriteRelativeImportExtensions` option, and recent Node versions that run `.ts` files directly, change how extensions work. Check the docs for your Node and TypeScript versions.
