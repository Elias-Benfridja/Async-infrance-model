# getRequestId returns "unknown" and logs an error, instead of throwing

**Date:** 2026-10-18 | **Status:** accepted

## Context
Express types `res.locals` as `Record<string, any>`, so `res.locals.requestId` is `any`. ESLint's `no-unsafe-assignment` flagged it in the request logger and the error handler.

## Decision
`getRequestId(res)` reads the value as `unknown`, returns it when it is a string, and otherwise logs an error and returns `"unknown"`.

## Why
- Narrowing from `unknown` proves the type at runtime. `as string` would only promise it to the compiler.
- The error handler calls this function, so it must never throw. A throw there would skip our JSON error shape and fall back to Express's HTML handler.
- A missing ID is a programmer error (middleware removed or registered in the wrong order). The error log names the likely cause.

## Alternatives considered
Throw: makes the mistake loud, but breaks the error handler. Type-augment `Locals`: does not help, because the intersection with `any` stays `any`.

## Consequences
A missing ID is only visible if someone reads the logs. A test that sends one request and asserts the `x-request-id` header should catch regressions (not written yet).

## Revisit when
We add tests, or move request context to `AsyncLocalStorage`.

## Tools that could replace hand-written code
`pino-http` provides `req.id`. `cls-rtracer` or `AsyncLocalStorage` remove the need to pass the ID through `res.locals`.
