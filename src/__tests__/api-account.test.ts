// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const getUser = vi.fn();
const deleteUser = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser } }),
}));
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ auth: { admin: { deleteUser } } }),
}));

import { DELETE } from '@/app/api/account/route';

describe('DELETE /api/account', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-key');
    getUser.mockReset();
    deleteUser.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('rejects visitors without a session', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect((await DELETE()).status).toBe(401);
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('deletes only the signed-in user', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    deleteUser.mockResolvedValue({ error: null });
    expect((await DELETE()).status).toBe(200);
    expect(deleteUser).toHaveBeenCalledWith('u1');
  });

  it('reports a failure instead of pretending it worked', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    deleteUser.mockResolvedValue({ error: new Error('nope') });
    expect((await DELETE()).status).toBe(500);
  });
});
