[**Luna Cycle — Documentación API**](../../README.md)

***

[Luna Cycle — Documentación API](../../README.md) / [types](../README.md) / DayLog

# Interface: DayLog

Defined in: types/index.ts:84

A single day log entry stored in Supabase `day_logs` table.

Each record is **unique per (userId, date)** —
upserting on conflict ensures idempotent saves.

## Properties

### createdAt

> **createdAt**: `string`

Defined in: types/index.ts:93

***

### date

> **date**: `string`

Defined in: types/index.ts:87

***

### energy

> **energy**: [`EnergyLevel`](../type-aliases/EnergyLevel.md)

Defined in: types/index.ts:91

***

### flow

> **flow**: [`FlowIntensity`](../type-aliases/FlowIntensity.md)

Defined in: types/index.ts:88

***

### id

> **id**: `string`

Defined in: types/index.ts:85

***

### moods

> **moods**: [`Mood`](../type-aliases/Mood.md)[]

Defined in: types/index.ts:89

***

### notes

> **notes**: `string`

Defined in: types/index.ts:92

***

### symptoms

> **symptoms**: [`Symptom`](../type-aliases/Symptom.md)[]

Defined in: types/index.ts:90

***

### updatedAt

> **updatedAt**: `string`

Defined in: types/index.ts:94

***

### userId

> **userId**: `string`

Defined in: types/index.ts:86
