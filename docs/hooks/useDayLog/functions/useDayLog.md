[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [hooks/useDayLog](../README.md) / useDayLog

# Function: useDayLog()

> **useDayLog**(`userId`): `object`

Defined in: [hooks/useDayLog.ts:23](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/hooks/useDayLog.ts#L23)

## Parameters

### userId

`string` \| `undefined`

## Returns

`object`

### fetchLog

> **fetchLog**: (`date`) => `Promise`\<`void`\>

#### Parameters

##### date?

`string` = `...`

#### Returns

`Promise`\<`void`\>

### fetchLogsForRange

> **fetchLogsForRange**: (`startDate`, `endDate`) => `Promise`\<[`DayLog`](../../../types/interfaces/DayLog.md)[]\>

#### Parameters

##### startDate

`string`

##### endDate

`string`

#### Returns

`Promise`\<[`DayLog`](../../../types/interfaces/DayLog.md)[]\>

### loading

> **loading**: `boolean`

### log

> **log**: [`DayLog`](../../../types/interfaces/DayLog.md) \| `null`

### saveLog

> **saveLog**: (`data`) => `Promise`\<`void`\>

#### Parameters

##### data

###### date?

`string`

###### energy?

[`EnergyLevel`](../../../types/type-aliases/EnergyLevel.md)

###### flow?

[`FlowIntensity`](../../../types/type-aliases/FlowIntensity.md)

###### moods?

[`Mood`](../../../types/type-aliases/Mood.md)[]

###### notes?

`string`

###### symptoms?

[`Symptom`](../../../types/type-aliases/Symptom.md)[]

#### Returns

`Promise`\<`void`\>
