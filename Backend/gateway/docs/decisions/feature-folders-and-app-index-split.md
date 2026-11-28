# Feature-based folders and the app.ts / index.ts split

**Date:** 2026-10-18 | **Status:** accepted

## Context
We needed a folder layout that stays readable as the gateway grows, and a way to test the app without starting a real server.

## Decision
- `src/features/<feature>/` holds each feature's routes and schema (`health`, `predictions`, `experiments`).
- `src/shared/` holds cross-cutting code (middleware, logger).
- `app.ts` builds the Express app and registers middleware and routes, but never listens.
- `index.ts` calls `listen`, keeps the server object, and owns the process lifecycle (signals, shutdown).

## Why
- Everything about one feature lives together, so adding or deleting a feature touches one folder.
- Because `app.ts` does not bind a port, tests can import `app` and send requests to it without a network port or cleanup.
- Process-level concerns (SIGTERM, exit codes) stay out of the app definition.

## Alternatives considered
Layer-based folders (`routes/`, `controllers/`, `models/`): simple at first, but one feature is spread over many folders.

## Consequences
Shared code needs discipline: if two features need the same thing, it moves to `shared/`.

## Revisit when
Features start depending on each other heavily.

## Tools that could replace hand-written code
- NestJS imposes a module structure and has generators (`nest g`).
- `supertest` plus a test runner (Vitest or Jest) is the usual way to test `app` directly.
