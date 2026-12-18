[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/app-lock](../README.md) / lockStore

# Variable: lockStore

> `const` **lockStore**: `object`

Defined in: [lib/app-lock.ts:109](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/app-lock.ts#L109)

## Type Declaration

### getServerSnapshot

> **getServerSnapshot**: () => `boolean`

#### Returns

`boolean`

### emit()

> **emit**(): `void`

#### Returns

`void`

### getSnapshot()

> **getSnapshot**(): `boolean`

#### Returns

`boolean`

### lock()

> **lock**(): `void`

#### Returns

`void`

### reset()

> **reset**(): `void`

Test helper: forget cached state.

#### Returns

`void`

### subscribe()

> **subscribe**(`listener`): () => `boolean`

#### Parameters

##### listener

() => `void`

#### Returns

() => `boolean`

### unlock()

> **unlock**(): `void`

#### Returns

`void`
