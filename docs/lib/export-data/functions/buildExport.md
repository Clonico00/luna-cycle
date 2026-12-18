[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/export-data](../README.md) / buildExport

# Function: buildExport()

> **buildExport**(`input`): `object`

Defined in: [lib/export-data.ts:2](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/export-data.ts#L2)

Build the JSON document offered by "Descargar mis datos".

## Parameters

### input

#### cycleRecords

`unknown`[]

#### dayLogs

`unknown`[]

#### email?

`string`

#### now?

`Date`

#### profile

`unknown`

## Returns

`object`

### cycleRecords

> **cycleRecords**: `unknown`[] = `input.cycleRecords`

### dayLogs

> **dayLogs**: `unknown`[] = `input.dayLogs`

### email

> **email**: `string` \| `null`

### exportedAt

> **exportedAt**: `string`

### profile

> **profile**: `unknown` = `input.profile`
