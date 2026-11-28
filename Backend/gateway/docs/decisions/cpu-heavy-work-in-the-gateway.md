# Where CPU-heavy work could sneak into the gateway

**Date:** 2026-10-18 | **Status:** accepted (guideline)

## Context
The blocking-route experiment showed that Node runs JavaScript on a single thread. A 2-second synchronous loop made a `/health` request wait 1.8 s, while the same server logged it as 1 to 2 ms. A non-blocking 2-second wait left `/health` at about 3 ms.

## Decision
Keep the gateway to I/O and light work. Heavy computation (the model) lives in the Python worker, behind the queue.

## Where heavy work could sneak in
- `JSON.parse` / `JSON.stringify` of large bodies or results.
- Loops over `days` (up to about 365 entries per request) multiplied by many requests.
- Zod validation of very large arrays.
- Hashing and other CPU-bound crypto.
- Regular expressions with catastrophic backtracking.
- Synchronous file APIs, and logging very large objects.

## Why
One blocked callback delays every client, not just the one that caused it.

## Consequences
- Bound input size: `express.json({ limit })` and a maximum on `days`.
- In-process logs cannot see event-loop blocking, so also measure from outside.

## Revisit when
The gateway needs a compute step that cannot go to the worker.

## Tools that could help
- `worker_threads` or `piscina` for CPU work inside Node.
- `perf_hooks.monitorEventLoopDelay` and `clinic.js` to measure and find blocking.
- k6 or `autocannon` for load tests from the outside.
