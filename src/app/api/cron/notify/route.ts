import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { setVapidDetails, sendNotification } from 'web-push';
import { buildNotification, todayInTimeZone } from '@/lib/notifications';
import { chunk, mapInBatches } from '@/lib/batch';

export const dynamic = 'force-dynamic';
/** Vercel Hobby allows up to 60 s per run. */
export const maxDuration = 60;

const PAGE_SIZE = 1000; // Supabase returns at most 1000 rows per request
const ID_CHUNK = 200; // keeps the `in (...)` filter well under URL limits
const CONCURRENCY = 20; // pushes sent at the same time
const TIME_BUDGET_MS = 50_000; // stop starting new sends before the platform kills us

interface SubscriptionRow {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface ProfileRow {
  id: string;
  last_period_start: string | null;
  average_cycle_length: number;
}

/**
 * Daily job (Vercel Cron). Sends at most one notification per user.
 * Protected by `Authorization: Bearer $CRON_SECRET`, which Vercel adds to cron calls.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  if (!url || !serviceKey || !vapidPublic || !vapidPrivate) {
    return NextResponse.json({ error: 'not_configured' }, { status: 500 });
  }

  setVapidDetails('mailto:noreply@luna-cycle.app', vapidPublic, vapidPrivate);
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  const today = todayInTimeZone();

  const startedAt = Date.now();

  // Page through every subscription (a single query is capped at 1000 rows).
  const subscriptions: SubscriptionRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('push_subscriptions')
      .select('user_id, endpoint, p256dh, auth')
      .order('endpoint')
      .range(from, from + PAGE_SIZE - 1);
    if (error) return NextResponse.json({ error: 'subscriptions_failed' }, { status: 500 });
    const page = (data ?? []) as SubscriptionRow[];
    subscriptions.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  // Look profiles up in groups so the filter never grows without bound.
  const userIds = [...new Set(subscriptions.map((s) => s.user_id))];
  const profileById = new Map<string, ProfileRow>();
  for (const ids of chunk(userIds, ID_CHUNK)) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, last_period_start, average_cycle_length')
      .in('id', ids);
    for (const p of (profiles ?? []) as ProfileRow[]) profileById.set(p.id, p);
  }

  // Only the subscriptions that actually have something to send today.
  const due = subscriptions.flatMap((sub) => {
    const profile = profileById.get(sub.user_id);
    if (!profile) return [];
    const message = buildNotification(
      profile.last_period_start,
      profile.average_cycle_length,
      today,
    );
    return message ? [{ sub, message }] : [];
  });

  const expired: string[] = [];
  const { results, skipped } = await mapInBatches(
    due,
    CONCURRENCY,
    async ({ sub, message }) => {
      try {
        await sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(message),
        );
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) expired.push(sub.endpoint);
        throw err;
      }
    },
    () => Date.now() - startedAt > TIME_BUDGET_MS,
  );
  const sent = results.filter((r) => r.status === 'fulfilled').length;

  // Forget devices that no longer exist.
  for (const endpoints of chunk(expired, ID_CHUNK)) {
    await supabase.from('push_subscriptions').delete().in('endpoint', endpoints);
  }
  const removed = expired.length;

  return NextResponse.json({
    today,
    subscriptions: subscriptions.length,
    due: due.length,
    sent,
    removed,
    skipped,
  });
}
