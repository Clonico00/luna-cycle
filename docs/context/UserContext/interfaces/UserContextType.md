[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [context/UserContext](../README.md) / UserContextType

# Interface: UserContextType

Defined in: [context/UserContext.tsx:26](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L26)

## Properties

### completeOnboarding

> **completeOnboarding**: (`data`) => `Promise`\<`void`\>

Defined in: [context/UserContext.tsx:33](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L33)

#### Parameters

##### data

[`OnboardingData`](../../../types/interfaces/OnboardingData.md)

#### Returns

`Promise`\<`void`\>

***

### error

> **error**: `string` \| `null`

Defined in: [context/UserContext.tsx:29](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L29)

***

### loading

> **loading**: `boolean`

Defined in: [context/UserContext.tsx:28](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L28)

***

### signInWithEmail

> **signInWithEmail**: (`email`) => `Promise`\<\{ `error`: `string` \| `null`; \}\>

Defined in: [context/UserContext.tsx:30](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L30)

#### Parameters

##### email

`string`

#### Returns

`Promise`\<\{ `error`: `string` \| `null`; \}\>

***

### signOut

> **signOut**: () => `Promise`\<`void`\>

Defined in: [context/UserContext.tsx:31](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L31)

#### Returns

`Promise`\<`void`\>

***

### startPeriod

> **startPeriod**: (`date`) => `Promise`\<`boolean`\>

Defined in: [context/UserContext.tsx:35](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L35)

Register a period start (ISO date) and refresh the predictions.

#### Parameters

##### date

`string`

#### Returns

`Promise`\<`boolean`\>

***

### updateProfile

> **updateProfile**: (`data`) => `Promise`\<`void`\>

Defined in: [context/UserContext.tsx:32](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L32)

#### Parameters

##### data

`Partial`\<[`UserProfile`](../../../types/interfaces/UserProfile.md)\>

#### Returns

`Promise`\<`void`\>

***

### user

> **user**: [`UserProfile`](../../../types/interfaces/UserProfile.md) \| `null`

Defined in: [context/UserContext.tsx:27](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/context/UserContext.tsx#L27)
