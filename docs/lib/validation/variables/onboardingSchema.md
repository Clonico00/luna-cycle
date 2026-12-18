[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/validation](../README.md) / onboardingSchema

# Variable: onboardingSchema

> `const` **onboardingSchema**: `ZodObject`\<\{ `averageCycleLength`: `ZodNumber`; `averagePeriodLength`: `ZodNumber`; `lastPeriodStart`: `ZodString`; `name`: `ZodString`; \}, `$strip`\>

Defined in: [lib/validation.ts:21](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/validation.ts#L21)

Schema for the onboarding wizard data.

- `name` must be 1–50 chars after trimming.
- `averageCycleLength` must be 21–45 (medical range).
- `averagePeriodLength` must be 1–10.
- `lastPeriodStart` must be a valid ISO date string.
