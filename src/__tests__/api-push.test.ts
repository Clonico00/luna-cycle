// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';

const getUser = vi.fn();
const upsert = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser }, from: () => ({ upsert }) }),
}));

import { POST } from '@/app/api/push/subscribe/route';

const post = (body: unknown) =>
  POST(
    new Request('http://localhost/api/push/subscribe', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  );
const keys = { p256dh: 'p', auth: 'a' };

describe('POST /api/push/subscribe', () => {
  beforeEach(() => {
    getUser.mockReset().mockResolvedValue({ data: { user: { id: 'u1' } } });
    upsert.mockReset().mockResolvedValue({ error: null });
  });

  it('needs a session', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect((await post({ endpoint: 'https://fcm.googleapis.com/x', keys })).status).toBe(401);
  });

  it('rejects incomplete bodies and unknown push hosts', async () => {
    expect((await post({ endpoint: 'https://fcm.googleapis.com/x' })).status).toBe(400);
    expect((await post({ endpoint: 'https://evil.example/x', keys })).status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('stores the subscription under the signed-in user', async () => {
    expect((await post({ endpoint: 'https://fcm.googleapis.com/x', keys })).status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'u1' }),
      expect.anything(),
    );
  });
});
