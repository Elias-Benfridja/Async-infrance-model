# Strict zod schema for POST /v1/predictions

**Date:** 2026-10-18 | **Status:** accepted

## Context
The prediction request comes from outside, so its shape cannot be trusted. The Milestone 1 contract (`golden_set.json`) is: `usual_sleep_duration` plus an ordered `days` array of `{ sleep, stress, medication, seizure }` (no dates), with `expected_probability` only in the test file.

## Decision
`predictions.schema.ts` validates the body with zod:
- `usual_sleep_duration` and `sleep` are numbers from 0 to 24. `stress` is a number from 0 to 10. `medication` and `seizure` are booleans (not coerced).
- `days` needs at least 5 entries and at most 366 entries.
- `.strict()` rejects unknown keys.
- The route uses `parse`, which throws a `ZodError` that the central error handler turns into a 400.
- A valid request gets a stub `202` with an `id` and `status: "queued"`.

## Why
- Types alone do not protect the server from what arrives over HTTP.
- Rejecting unknown keys turns client typos into 400s instead of silently ignored fields.
- No coercion: JSON already has real types, unlike environment variables.
- The order of `days` carries meaning, and the schema cannot check it. The expected order must be documented.

## Alternatives considered
`safeParse` in the route: more code in every route. Stripping unknown keys: hides client mistakes.

## Consequences
The schema must change when the contract changes. `z.infer` keeps the TypeScript type in sync.

## Revisit when
We version the API (`/v2`), or need to generate documentation from the schemas.

## Tools that could replace hand-written code
- `zod-validation-error` produces friendlier error messages.
- `@asteasolutions/zod-to-openapi` generates API docs from the schemas.
- `ts-rest` or `express-zod-api` tie routes, validation and types together.
