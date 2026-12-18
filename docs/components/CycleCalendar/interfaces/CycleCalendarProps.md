[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [components/CycleCalendar](../README.md) / CycleCalendarProps

# Interface: CycleCalendarProps

Defined in: [components/CycleCalendar.tsx:30](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L30)

## Properties

### cycleLength

> **cycleLength**: `number`

Defined in: [components/CycleCalendar.tsx:32](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L32)

***

### lastPeriodStart

> **lastPeriodStart**: `string`

Defined in: [components/CycleCalendar.tsx:31](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L31)

***

### loggedDates?

> `optional` **loggedDates?**: `string`[]

Defined in: [components/CycleCalendar.tsx:36](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L36)

ISO dates (`yyyy-MM-dd`) that already have a saved daily log.

***

### onDayClick?

> `optional` **onDayClick?**: (`date`) => `void`

Defined in: [components/CycleCalendar.tsx:34](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L34)

#### Parameters

##### date

`string`

#### Returns

`void`

***

### onMonthChange?

> `optional` **onMonthChange?**: (`monthStart`, `monthEnd`) => `void`

Defined in: [components/CycleCalendar.tsx:41](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L41)

Called on mount and whenever the visible month changes, with the first
and last ISO date of that month. Pass a stable (memoised) callback.

#### Parameters

##### monthStart

`string`

##### monthEnd

`string`

#### Returns

`void`

***

### periodLength

> **periodLength**: `number`

Defined in: [components/CycleCalendar.tsx:33](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/components/CycleCalendar.tsx#L33)
