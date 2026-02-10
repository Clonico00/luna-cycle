[**Luna Cycle — Documentación API**](../../../README.md)

***

[Luna Cycle — Documentación API](../../../README.md) / [components/SymptomLogger](../README.md) / SymptomLoggerProps

# Interface: SymptomLoggerProps

Defined in: components/SymptomLogger.tsx:22

## Properties

### initialData?

> `optional` **initialData**: `object`

Defined in: components/SymptomLogger.tsx:30

#### energy?

> `optional` **energy**: [`EnergyLevel`](../../../types/type-aliases/EnergyLevel.md)

#### flow?

> `optional` **flow**: [`FlowIntensity`](../../../types/type-aliases/FlowIntensity.md)

#### moods?

> `optional` **moods**: [`Mood`](../../../types/type-aliases/Mood.md)[]

#### notes?

> `optional` **notes**: `string`

#### symptoms?

> `optional` **symptoms**: [`Symptom`](../../../types/type-aliases/Symptom.md)[]

***

### onSave()

> **onSave**: (`data`) => `void`

Defined in: components/SymptomLogger.tsx:23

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
