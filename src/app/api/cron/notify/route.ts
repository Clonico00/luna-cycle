import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { setVapidDetails, sendNotification } from 'web-push';
import { buildNotification, todayInTimeZone } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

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
  // ?test=1 sends a test message to every subscription (still requires CRON_SECRET).
  const isTest = new URL(request.url).searchParams.get('test') === '1';

  const { data: subs, error } = await supabase
    .from('push_subscriptions')
    .select('user_id, endpoint, p256dh, auth');
  if (error) return NextResponse.json({ error: 'subscriptions_failed' }, { status: 500 });
  const subscriptions = (subs ?? []) as SubscriptionRow[];

  const userIds = [...new Set(subscriptions.map((s) => s.user_id))];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, last_period_start, average_cycle_length')
    .in('id', userIds);
  const profileById = new Map((profiles as ProfileRow[] | null)?.map((p) => [p.id, p]));

  let sent = 0;
  let removed = 0;
  for (const sub of subscriptions) {
    const profile = profileById.get(sub.user_id);
    if (!profile) continue;
    const message = isTest
      ? { title: '🌙 Luna Cycle', body: 'Notificación de prueba: los avisos funcionan.', url: '/' }
      : buildNotification(profile.last_period_start, profile.average_cycle_length, today);
    if (!message) continue;

    try {
      await sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(message),
      );
      sent++;
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
        removed++;
      }
    }
  }

  return NextResponse.json({ today, subscriptions: subscriptions.length, sent, removed });
}
