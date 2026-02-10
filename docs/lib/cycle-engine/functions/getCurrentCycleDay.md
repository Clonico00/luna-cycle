[**Luna Cycle — Documentación API**](../../../README.md)

***

[Luna Cycle — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / getCurrentCycleDay

# Function: getCurrentCycleDay()

> **getCurrentCycleDay**(`lastPeriodStart`): `number`

Defined in: lib/cycle-engine.ts:81

Compute which day of the cycle corresponds to **today**.

## Parameters

### lastPeriodStart

`string`

ISO date (`YYYY-MM-DD`) of the last period start.

## Returns

`number`

1-based day number (minimum 1 even if the date is in the future).
