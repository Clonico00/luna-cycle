[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [components/SymptomLogger](../README.md) / SymptomLoggerProps

# Interface: SymptomLoggerProps

Defined in: [components/SymptomLogger.tsx:16](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/SymptomLogger.tsx#L16)

## Properties

### initialData?

> `optional` **initialData?**: `object`

Defined in: [components/SymptomLogger.tsx:24](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/SymptomLogger.tsx#L24)

#### energy?

> `optional` **energy?**: [`EnergyLevel`](../../../types/type-aliases/EnergyLevel.md)

#### flow?

> `optional` **flow?**: [`FlowIntensity`](../../../types/type-aliases/FlowIntensity.md)

#### moods?

> `optional` **moods?**: [`Mood`](../../../types/type-aliases/Mood.md)[]

#### notes?

> `optional` **notes?**: `string`

#### symptoms?

> `optional` **symptoms?**: [`Symptom`](../../../types/type-aliases/Symptom.md)[]

***

### onSave

> **onSave**: (`data`) => `void`

Defined in: [components/SymptomLogger.tsx:17](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/SymptomLogger.tsx#L17)

#### Parameters

##### data

###### energy

[`EnergyLevel`](../../../types/type-aliases/EnergyLevel.md)

###### flow

[`FlowIntensity`](../../../types/type-aliases/FlowIntensity.md)

###### moods

[`Mood`](../../../types/type-aliases/Mood.md)[]

###### notes

`string`

###### symptoms

[`Symptom`](../../../types/type-aliases/Symptom.md)[]

#### Returns

`void`
