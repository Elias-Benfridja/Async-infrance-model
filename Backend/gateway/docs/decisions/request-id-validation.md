# Request ID: accept a client value only if it matches a strict pattern

**Date:** 2026-10-18 | **Status:** accepted

## Context
Every request needs an ID so a log line, an error response and a client report can be matched.

## Decision
- Accept the client's `x-request-id` only if it matches `/^[A-Za-z0-9-]{1,64}$/`. Otherwise generate `randomUUID()`.
- Set it on the response header and on `res.locals.requestId`.
- Register the middleware first, so every later log line and error has an ID.
- `getRequestId(res)` narrows the `any` value from `res.locals` to a string.

## Why
Client input is untrusted. Without a check, a client could send huge values, control characters or confusing content that ends up in logs and downstream tools. The pattern limits length and characters.

## Alternatives considered
Always generate our own ID: safest, but breaks tracing across services. Accept anything: simplest, and unsafe.

## Consequences
An invalid client ID is silently replaced, so the client's value is lost.

## Revisit when
We add distributed tracing, where a standard header may be preferable.

## Tools that could replace hand-written code
- `pino-http` (`genReqId`) or `express-request-id` generate and propagate IDs.
- OpenTelemetry uses the W3C `traceparent` header for cross-service tracing.
- `AsyncLocalStorage` (or `cls-rtracer`) makes the ID available without passing `res` around.
