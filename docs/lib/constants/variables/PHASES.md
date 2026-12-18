[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/constants](../README.md) / PHASES

# Variable: PHASES

> `const` **PHASES**: `Record`\<[`CyclePhase`](../../../types/type-aliases/CyclePhase.md), [`PhaseInfo`](../../../types/interfaces/PhaseInfo.md)\>

Defined in: [lib/constants.ts:21](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/constants.ts#L21)

Complete phase configuration keyed by [CyclePhase](../../../types/type-aliases/CyclePhase.md).

Colours follow the design-system in `globals.css`.
`dayRange` is indicative (28-day default); actual boundaries
are computed dynamically by getPhaseForDay.
All human-facing strings are in **Spanish**.
