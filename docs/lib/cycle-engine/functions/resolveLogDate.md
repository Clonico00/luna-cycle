[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / resolveLogDate

# Function: resolveLogDate()

> **resolveLogDate**(`param`, `today`): `string`

Defined in: [lib/cycle-engine.ts:255](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L255)

Validate a `?date=` query value for the daily log.
Returns the date when it is a real `YYYY-MM-DD` not after `today`,
otherwise falls back to `today`.

## Parameters

### param

`string` \| `null` \| `undefined`

### today

`string`

## Returns

`string`
