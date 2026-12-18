[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/batch](../README.md) / mapInBatches

# Function: mapInBatches()

> **mapInBatches**\<`T`, `R`\>(`items`, `concurrency`, `worker`, `shouldStop?`): `Promise`\<\{ `results`: `PromiseSettledResult`\<`R`\>[]; `skipped`: `number`; \}\>

Defined in: [lib/batch.ts:22](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/batch.ts#L22)

Run `worker` over `items`, `concurrency` at a time. A failing worker never
stops the others: its error is returned in place of a value.
Stops starting new groups once `shouldStop()` returns true and reports how
many items were left untouched.

## Type Parameters

### T

`T`

### R

`R`

## Parameters

### items

readonly `T`[]

### concurrency

`number`

### worker

(`item`) => `Promise`\<`R`\>

### shouldStop?

() => `boolean`

## Returns

`Promise`\<\{ `results`: `PromiseSettledResult`\<`R`\>[]; `skipped`: `number`; \}\>
