[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / getCurrentCycleDay

# Function: getCurrentCycleDay()

> **getCurrentCycleDay**(`lastPeriodStart`): `number`

Defined in: [lib/cycle-engine.ts:84](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L84)

Compute which day of the cycle corresponds to **today**.

## Parameters

### lastPeriodStart

`string`

ISO date (`YYYY-MM-DD`) of the last period start.

## Returns

`number`

1-based day number (minimum 1 even if the date is in the future).
