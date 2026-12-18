[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / getCycleDayForDate

# Function: getCycleDayForDate()

> **getCycleDayForDate**(`date`, `lastPeriodStart`, `cycleLength`): `number`

Defined in: [lib/cycle-engine.ts:241](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L241)

Cycle day (1-based, wrapping every `cycleLength` days) for **any** date,
past or future, relative to a known period start.

## Parameters

### date

`string`

ISO date to evaluate.

### lastPeriodStart

`string`

ISO date of a known period start.

### cycleLength

`number`

Average cycle length in days.

## Returns

`number`
