# Central error handler and one error shape

**Date:** 2026-10-18 | **Status:** accepted

## Context
Invalid payloads and failures should produce one consistent response, not a mix of formats.

## Decision
A four-parameter `errorHandler`, registered after all routes, returns `{ error: { code, message, requestId, details? } }`:
- `ZodError` becomes 400 `VALIDATION_ERROR`, with `details` as `[{ path, message }]`.
- Invalid JSON (body-parser's `entity.parse.failed`) becomes 400 `INVALID_JSON`.
- Anything else becomes 500 `INTERNAL_ERROR` with a generic message.
- The real error and stack are logged with the `requestId`.
- If `res.headersSent` is true, it calls `next(err)`.

## Why
- Express recognizes error handlers by their four parameters.
- Each branch returns, because sending a response does not stop the function and falling through would try a second response.
- 500 messages stay generic to avoid leaking internals (paths, SQL, library versions). The `requestId` links the client's report to the logged error.
- `code` is stable and machine-readable. `message` is for people.

## Alternatives considered
Handling errors inside each route: repeated, and inconsistent.

## Consequences
A catch-all JSON 404 was added as a middleware.

## Revisit when
We add more error types (auth, rate limiting, upstream failures).

## Tools that could replace hand-written code
- `http-errors` creates errors with a status code.
- `zod-validation-error` formats zod errors.
- RFC 9457 "problem details" (`application/problem+json`) is a standard alternative to our custom shape.
