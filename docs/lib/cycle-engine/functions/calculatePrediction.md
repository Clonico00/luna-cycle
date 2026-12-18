[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / calculatePrediction

# Function: calculatePrediction()

> **calculatePrediction**(`lastPeriodStart`, `cycleLength?`, `periodLength?`): [`CyclePrediction`](../../../types/interfaces/CyclePrediction.md)

Defined in: [lib/cycle-engine.ts:105](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L105)

Generate a full [CyclePrediction](../../../types/interfaces/CyclePrediction.md) based on the user’s parameters.

The algorithm automatically advances to the current effective cycle
when `today` is past the given `lastPeriodStart + cycleLength`.

Ovulation is assumed at **14 days before the next period**
(luteal phase constant), which is the standard medical model.

## Parameters

### lastPeriodStart

`string`

ISO date of the last known period start.

### cycleLength?

`number` = `DEFAULT_CYCLE_LENGTH`

Average cycle length in days.

### periodLength?

`number` = `DEFAULT_PERIOD_LENGTH`

Average menstrual bleeding duration in days.

## Returns

[`CyclePrediction`](../../../types/interfaces/CyclePrediction.md)

A fully computed CyclePrediction.
