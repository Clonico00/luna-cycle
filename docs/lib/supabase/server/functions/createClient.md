[**Lunara — Documentación API**](../../../../README.md)

***

[Lunara — Documentación API](../../../../README.md) / [lib/supabase/server](../README.md) / createClient

# Function: createClient()

> **createClient**(): `Promise`\<`SupabaseClient`\<`any`, `"public"`, `"public"`, `any`, `any`\>\>

Defined in: [lib/supabase/server.ts:23](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/supabase/server.ts#L23)

Create a Supabase client for use on the **server** (Route Handlers,
Server Components, Middleware).

## Returns

`Promise`\<`SupabaseClient`\<`any`, `"public"`, `"public"`, `any`, `any`\>\>

A configured Supabase server client with cookie-based auth.
