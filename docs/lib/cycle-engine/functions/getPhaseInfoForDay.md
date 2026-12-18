[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / getPhaseInfoForDay

# Function: getPhaseInfoForDay()

> **getPhaseInfoForDay**(`day`, `cycleLength?`): [`PhaseInfo`](../../../types/interfaces/PhaseInfo.md)

Defined in: [lib/cycle-engine.ts:70](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L70)

Convenience wrapper that returns the full [PhaseInfo](../../../types/interfaces/PhaseInfo.md) for a day.

## Parameters

### day

`number`

Cycle day (1-based).

### cycleLength?

`number` = `DEFAULT_CYCLE_LENGTH`

Total cycle length, defaults to 28.

## Returns

[`PhaseInfo`](../../../types/interfaces/PhaseInfo.md)

The matching [PhaseInfo](../../../types/interfaces/PhaseInfo.md) object from PHASES.
