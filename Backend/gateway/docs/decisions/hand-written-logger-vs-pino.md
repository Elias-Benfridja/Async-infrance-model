# Hand-written logger and request logger (vs pino)

**Date:** 2026-10-18 | **Status:** accepted for now

## Context
We need structured logs, and one log line per request with its request ID, method, path, status and duration.

## Decision
- `shared/logger.ts` is a small hand-written logger: one JSON line per call with `level`, `time`, `msg` and extra fields. Errors go to stderr. The extra fields are spread first, so our own fields win.
- `request-logger.ts` logs on the response's `finish` event, with level by status (5xx error, 4xx warn, otherwise info).
- Start time, method and path are captured when the request arrives, because routers change `req.url` while handling.

## Why
- Writing it showed what structured logging actually is and what a logging library does for us.
- Logging on `finish` is the only point where the status and duration exist.
- `req.originalUrl` without the query string gives the real path without leaking query parameters.

## Known limits
- `finish` never fires when the client disconnects early, so those requests are not logged. Listening to `close` as well would cover them.
- The logger measures time from when the middleware runs. The blocking experiment showed `/health` logged as about 1 ms while the client waited 1.8 s, because the request sat in the OS queue until the event loop was free. In-process timing cannot see event-loop blocking.
- Request bodies contain user health logs, so they must never be logged.
- No level filtering, redaction, child loggers or async transport.

## Alternatives considered
pino or winston.

## Revisit when
We need level filtering by environment, field redaction, request-scoped context, or better performance.

## Tools that could replace hand-written code
- `pino` replaces `logger.ts`. `pino-http` replaces `request-logger.ts` and can generate or accept request IDs (`genReqId`). `pino-pretty` makes dev output readable.
- `winston` is the main alternative.
- Measure what logs cannot: `perf_hooks.monitorEventLoopDelay`, and external latency tools (k6).
