// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const send = vi.fn();
const deleted = vi.fn();
let subscriptions: { user_id: string; endpoint: string; p256dh: string; auth: string }[] = [];

vi.mock('web-push', () => ({
  setVapidDetails: vi.fn(),
  sendNotification: (...args: unknown[]) => send(...args),
}));
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table: string) =>
      table === 'profiles'
        ? {
            select: () => ({
              in: async (_: string, ids: string[]) => ({
                data: ids.map((id) => ({
                  id,
                  last_period_start: '2026-01-01',
                  average_cycle_length: 28,
                })),
              }),
            }),
          }
        : {
            select: () => ({
              order: () => ({
                range: async (from: number, to: number) => ({
                  data: subscriptions.slice(from, to + 1),
                  error: null,
                }),
              }),
            }),
            delete: () => ({ in: async (_: string, list: string[]) => deleted(list) }),
          },
  }),
}));

import { GET } from '@/app/api/cron/notify/route';

const call = (secret = 's3cret') =>
  GET(
    new Request('http://localhost/api/cron/notify', {
      headers: { authorization: `Bearer ${secret}` },
    }),
  );

describe('GET /api/cron/notify', () => {
  beforeEach(() => {
    // Two days before the next period: everyone has something to receive.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-01-27T07:00:00Z'));
    vi.stubEnv('CRON_SECRET', 's3cret');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'k');
    vi.stubEnv('NEXT_PUBLIC_VAPID_PUBLIC_KEY', 'pub');
    vi.stubEnv('VAPID_PRIVATE_KEY', 'priv');
    send.mockReset().mockResolvedValue({});
    deleted.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('refuses calls without the secret', async () => {
    expect((await call('wrong')).status).toBe(401);
    expect(send).not.toHaveBeenCalled();
  });

  it('reaches every subscription past the 1000-row page and drops dead ones', async () => {
    subscriptions = Array.from({ length: 1205 }, (_, i) => ({
      user_id: `u${i}`,
      endpoint: `e${i}`,
      p256dh: 'p',
      auth: 'a',
    }));
    send.mockImplementation(async (sub: { endpoint: string }) => {
      if (sub.endpoint === 'e7') throw Object.assign(new Error('gone'), { statusCode: 410 });
    });

    const body = await (await call()).json();

    expect(body).toMatchObject({ subscriptions: 1205, sent: 1204, removed: 1, skipped: 0 });
    expect(deleted).toHaveBeenCalledWith(['e7']);
  });
});
