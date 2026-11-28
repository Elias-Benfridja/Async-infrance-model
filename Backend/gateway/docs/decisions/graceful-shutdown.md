# Graceful shutdown on SIGTERM / SIGINT

**Date:** 2026-10-18 | **Status:** accepted

## Context
Docker, Kubernetes and `kill` stop a process with SIGTERM. Killing it at once would cut requests in flight.

## Decision
`index.ts` handles SIGTERM and SIGINT:
- A `shuttingDown` flag makes the handler idempotent.
- `server.close(callback)` stops accepting new connections, lets in-flight requests finish, and calls the callback when all connections have ended.
- A 10 s force-exit timer (`unref()`'d so it does not keep the process alive) exits with code 1 if something hangs. The timeout fits Docker's default 10 s grace period.
- On a clean close, nothing holds the event loop open, so the process exits with code 0 on its own. On error we set `process.exitCode = 1` instead of calling `process.exit()`.

## Why
Tested with a temporary slow route: pressing Ctrl+C during a 5 s request still delivered the response, and a new request during shutdown was refused. `close()` shuts only the listening socket. Existing connection sockets stay open until they finish.

## Alternatives considered
Calling `process.exit()` immediately: loses in-flight requests.

## Consequences
When Redis, Postgres and BullMQ are added, their connections must close before exit, or the process hangs until the timer fires. Handlers for `uncaughtException` and `unhandledRejection` are not added yet.

## Revisit when
We add those connections and workers.

## Tools that could replace hand-written code
`@godaddy/terminus` (shutdown hooks and health endpoints), `http-terminator`, or `stoppable`.
