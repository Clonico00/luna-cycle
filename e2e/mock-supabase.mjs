// Minimal stand-in for Supabase so the end-to-end tests never touch real data.
import http from 'node:http';

const user = {
  id: '00000000-0000-0000-0000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.com',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
};

const tenDaysAgo = new Date(Date.now() - 9 * 86_400_000).toISOString().slice(0, 10);

const profile = {
  id: user.id,
  email: user.email,
  name: 'Prueba',
  average_cycle_length: 28,
  average_period_length: 5,
  last_period_start: tenDaysAgo,
  onboarding_completed: true,
  created_at: user.created_at,
  updated_at: user.created_at,
};

const logs = new Map();
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': '*',
};

http
  .createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { ...headers, 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, headers);
      return res.end();
    }
    const url = new URL(req.url, 'http://localhost');
    const single = (req.headers.accept ?? '').includes('vnd.pgrst.object');

    if (url.pathname === '/auth/v1/user') return send(200, user);
    if (url.pathname === '/rest/v1/profiles') return send(200, single ? profile : [profile]);
    if (url.pathname === '/rest/v1/day_logs') {
      if (req.method === 'POST') {
        let raw = '';
        req.on('data', (chunk) => (raw += chunk));
        return req.on('end', () => {
          const row = [JSON.parse(raw)].flat()[0];
          logs.set(row.date, row);
          send(201, single ? row : [row]);
        });
      }
      const date = url.searchParams.get('date')?.replace(/^eq\./, '');
      const found = logs.get(date);
      if (single) return found ? send(200, found) : send(406, { code: 'PGRST116' });
      return send(200, [...logs.values()]);
    }
    return send(200, {});
  })
  .listen(Number(process.env.MOCK_PORT ?? 54321));
