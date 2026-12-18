[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / getPhaseForDay

# Function: getPhaseForDay()

> **getPhaseForDay**(`day`, `cycleLength?`): [`CyclePhase`](../../../types/type-aliases/CyclePhase.md)

Defined in: [lib/cycle-engine.ts:49](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L49)

Determines the current [CyclePhase](../../../types/type-aliases/CyclePhase.md) for a 1-based day number.

Phase boundaries are **proportional** to `cycleLength` so they
scale automatically for users with shorter or longer cycles.

## Parameters

### day

`number`

The current day in the cycle (1-based).

### cycleLength?

`number` = `DEFAULT_CYCLE_LENGTH`

Total cycle length in days, defaults to 28.

## Returns

[`CyclePhase`](../../../types/type-aliases/CyclePhase.md)

The cycle phase the given day falls into.

## Example

```ts
getPhaseForDay(1);       // 'menstrual'
getPhaseForDay(14);      // 'ovulation'
getPhaseForDay(10, 35);  // 'follicular'
```
