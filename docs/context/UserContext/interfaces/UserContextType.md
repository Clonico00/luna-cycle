[**Luna Cycle — Documentación API**](../../../README.md)

***

[Luna Cycle — Documentación API](../../../README.md) / [context/UserContext](../README.md) / UserContextType

# Interface: UserContextType

Defined in: context/UserContext.tsx:25

## Properties

### completeOnboarding()

> **completeOnboarding**: (`data`) => `Promise`\<`void`\>

Defined in: context/UserContext.tsx:32

#### Parameters

##### data

[`OnboardingData`](../../../types/interfaces/OnboardingData.md)

#### Returns

`Promise`\<`void`\>

***

### error

> **error**: `string` \| `null`

Defined in: context/UserContext.tsx:28

***

### loading

> **loading**: `boolean`

Defined in: context/UserContext.tsx:27

***

### signInWithEmail()

> **signInWithEmail**: (`email`) => `Promise`\<\{ `error`: `string` \| `null`; \}\>

Defined in: context/UserContext.tsx:29

#### Parameters

##### email

`string`

#### Returns

`Promise`\<\{ `error`: `string` \| `null`; \}\>

***

### signOut()

> **signOut**: () => `Promise`\<`void`\>

Defined in: context/UserContext.tsx:30

#### Returns

`Promise`\<`void`\>

***

### updateProfile()

> **updateProfile**: (`data`) => `Promise`\<`void`\>

Defined in: context/UserContext.tsx:31

#### Parameters

##### data

`Partial`\<[`UserProfile`](../../../types/interfaces/UserProfile.md)\>

#### Returns

`Promise`\<`void`\>

***

### user

> **user**: [`UserProfile`](../../../types/interfaces/UserProfile.md) \| `null`

Defined in: context/UserContext.tsx:26
