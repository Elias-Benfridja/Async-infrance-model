# Keeping noUncheckedIndexedAccess and exactOptionalPropertyTypes

**Date:** 2026-10-18 | **Status:** accepted

## Context
`strict` does not include every safety option. These two are extra and cause friction.

## Decision
Keep both enabled.

## Why
- `noUncheckedIndexedAccess`: reading `array[i]` or `record[key]` gives `T | undefined`, so we must handle the missing case. Our data is arrays of daily logs where index mistakes are easy.
- `exactOptionalPropertyTypes`: an optional property (`details?: X`) may be absent, but may not be set to `undefined`. In the error body, `details` is only present for validation errors, so we build the object without it elsewhere.

## Alternatives considered
Turn them off to reduce friction: fewer errors now, more runtime bugs later.

## Consequences
More explicit checks. Some third-party typings need workarounds.

## Revisit when
A dependency's types make them unworkable.

## Tools that could replace hand-written code
Strict shared base configs (for example `@tsconfig/strictest`) set these flags for you.
