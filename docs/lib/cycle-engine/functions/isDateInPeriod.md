[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / isDateInPeriod

# Function: isDateInPeriod()

> **isDateInPeriod**(`date`, `lastPeriodStart`, `periodLength?`, `cycleLength?`): `boolean`

Defined in: [lib/cycle-engine.ts:162](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L162)

Check whether a given date falls within a period (bleeding) range.

Checks the current cycle and the next **two** projected cycles
to support calendar-style rendering of future periods.

## Parameters

### date

`string`

ISO date to check.

### lastPeriodStart

`string`

Reference period start date.

### periodLength?

`number` = `DEFAULT_PERIOD_LENGTH`

Bleeding length in days.

### cycleLength?

`number` = `DEFAULT_CYCLE_LENGTH`

Full cycle length in days.

## Returns

`boolean`

`true` if `date` is within any checked period window.
