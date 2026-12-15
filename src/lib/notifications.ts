/**
 * @module notifications
 *
 * Decides which (if any) push notification a user should get on a given day.
 * Pure and timezone-agnostic: callers pass `today` as `YYYY-MM-DD`.
 */

import { getCycleDayForDate } from '@/lib/cycle-engine';

export interface PushMessage {
  title: string;
  body: string;
  /** Path opened when the notification is tapped. */
  url: string;
}

/** Time zone used to decide what "today" is for the daily job. */
export const NOTIFICATION_TIME_ZONE = 'Europe/Madrid';

/** `YYYY-MM-DD` for `now` in {@link NOTIFICATION_TIME_ZONE}. */
export function todayInTimeZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: NOTIFICATION_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Notification for `today`, or `null` when nothing is worth saying.
 *
 * - 2 days before the predicted period: heads-up
 * - day the period is predicted to start
 * - first day of the fertile window (5 days before ovulation)
 */
export function buildNotification(
  lastPeriodStart: string | null,
  cycleLength: number,
  today: string,
): PushMessage | null {
  if (!lastPeriodStart || !Number.isFinite(cycleLength) || cycleLength < 15) return null;

  const cycleDay = getCycleDayForDate(today, lastPeriodStart, cycleLength);
  const daysToPeriod = (cycleLength - cycleDay + 1) % cycleLength;
  const fertileStartDay = cycleLength - 14 - 5;

  if (daysToPeriod === 2) {
    return {
      title: '🌑 Tu periodo se acerca',
      body: 'Se espera en 2 días. Ve preparándote y cuídate.',
      url: '/',
    };
  }
  if (daysToPeriod === 0) {
    return {
      title: '🌑 Hoy se espera tu periodo',
      body: 'Si ha empezado, regístralo con un toque.',
      url: '/',
    };
  }
  if (cycleDay === fertileStartDay) {
    return {
      title: '🌕 Empieza tu ventana fértil',
      body: 'Los próximos días son tus días más fértiles.',
      url: '/calendar',
    };
  }
  return null;
}
