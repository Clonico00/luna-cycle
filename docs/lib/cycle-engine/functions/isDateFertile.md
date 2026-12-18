[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / isDateFertile

# Function: isDateFertile()

> **isDateFertile**(`date`, `lastPeriodStart`, `cycleLength?`): `boolean`

Defined in: [lib/cycle-engine.ts:193](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L193)

Check whether a given date falls within the fertile window.

The fertile window spans from **5 days before ovulation** to
**1 day after ovulation**.

## Parameters

### date

`string`

ISO date to check.

### lastPeriodStart

`string`

Reference period start.

### cycleLength?

`number` = `DEFAULT_CYCLE_LENGTH`

Full cycle length.

## Returns

`boolean`

`true` if `date` falls within the fertile window.
