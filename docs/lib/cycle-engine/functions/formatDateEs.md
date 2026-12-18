[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/cycle-engine](../README.md) / formatDateEs

# Function: formatDateEs()

> **formatDateEs**(`dateStr`, `formatStr?`): `string`

Defined in: [lib/cycle-engine.ts:221](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/cycle-engine.ts#L221)

Format an ISO date string into a **Spanish** human-readable string.

## Parameters

### dateStr

`string`

ISO date like `2026-02-10`.

### formatStr?

`string` = `'d MMM yyyy'`

`date-fns` format pattern, defaults to `d MMM yyyy`.

## Returns

`string`

Formatted date, e.g. `"10 feb 2026"`.
