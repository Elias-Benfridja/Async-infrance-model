# Environment variables override .env, validated at startup

**Date:** 2026-10-18 | **Status:** accepted

## Context
Configuration (port, environment) must work locally and in Docker or production.

## Decision
- `.env` holds local development values. It is gitignored, with a committed `.env.example`.
- A real environment variable wins over `.env`. We tested this.
- `config.ts` validates `process.env` with zod (`PORT` coerced to a positive integer, `NODE_ENV` an enum), prints every issue, and exits non-zero on failure. The validated object is exported as `env`.

## Why
- Production platforms set variables themselves. A file must not silently override them.
- Failing at startup is better than failing later with `undefined` or `NaN`.
- Environment variables are always strings, so coercion is part of the validation.

## Alternatives considered
Reading `process.env` directly where needed: no validation, errors appear late.

## Consequences
New settings must be added to the schema and to `.env.example`.

## Revisit when
Configuration grows (secrets, many services) and needs a secrets manager.

## Tools that could replace hand-written code
- `@t3-oss/env-core` and `envalid` wrap the validate-env pattern.
- `dotenv` or `dotenvx` replace Node's `--env-file`.
