[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/notifications](../README.md) / buildNotification

# Function: buildNotification()

> **buildNotification**(`lastPeriodStart`, `cycleLength`, `today`): [`PushMessage`](../interfaces/PushMessage.md) \| `null`

Defined in: [lib/notifications.ts:37](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/notifications.ts#L37)

Notification for `today`, or `null` when nothing is worth saying.

- 2 days before the predicted period: heads-up
- day the period is predicted to start
- first day of the fertile window (5 days before ovulation)

## Parameters

### lastPeriodStart

`string` \| `null`

### cycleLength

`number`

### today

`string`

## Returns

[`PushMessage`](../interfaces/PushMessage.md) \| `null`
