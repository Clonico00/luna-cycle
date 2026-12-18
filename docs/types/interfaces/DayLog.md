[**Lunara — Documentación API**](../../README.md)

***

[Lunara — Documentación API](../../README.md) / [types](../README.md) / DayLog

# Interface: DayLog

Defined in: [types/index.ts:84](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L84)

A single day log entry stored in Supabase `day_logs` table.

Each record is **unique per (userId, date)** —
upserting on conflict ensures idempotent saves.

## Properties

### createdAt

> **createdAt**: `string`

Defined in: [types/index.ts:93](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L93)

***

### date

> **date**: `string`

Defined in: [types/index.ts:87](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L87)

***

### energy

> **energy**: [`EnergyLevel`](../type-aliases/EnergyLevel.md)

Defined in: [types/index.ts:91](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L91)

***

### flow

> **flow**: [`FlowIntensity`](../type-aliases/FlowIntensity.md)

Defined in: [types/index.ts:88](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L88)

***

### id

> **id**: `string`

Defined in: [types/index.ts:85](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L85)

***

### moods

> **moods**: [`Mood`](../type-aliases/Mood.md)[]

Defined in: [types/index.ts:89](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L89)

***

### notes

> **notes**: `string`

Defined in: [types/index.ts:92](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L92)

***

### symptoms

> **symptoms**: [`Symptom`](../type-aliases/Symptom.md)[]

Defined in: [types/index.ts:90](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L90)

***

### updatedAt

> **updatedAt**: `string`

Defined in: [types/index.ts:94](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L94)

***

### userId

> **userId**: `string`

Defined in: [types/index.ts:86](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/types/index.ts#L86)
