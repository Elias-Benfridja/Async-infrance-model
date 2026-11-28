# Experiment routes only exist in development

**Date:** 2026-10-18 | **Status:** accepted

## Context
`/experiments/blocking` deliberately blocks the event loop for 2 seconds. It must not exist outside development.

## Decision
In `app.ts`, mount the experiments router only when `env.NODE_ENV === "development"`.

## Why
- An allowlist (`=== "development"`) fails closed: a new environment such as `staging` does not get the route by default. `!== "production"` would.
- Test: `NODE_ENV=production npm run dev`, then `curl /experiments/blocking` returns a 404 immediately.

## Alternatives considered
Deleting the route: removes the risk completely, but the experiment can no longer be reproduced.

## Consequences
Unmatched paths currently return Express's default HTML 404, not our JSON error shape. A catch-all JSON 404 handler is still to be added.

## Revisit when
The experiment is no longer needed. Then delete it.

## Tools that help
Feature flags are the heavier alternative, and not worth it here.
