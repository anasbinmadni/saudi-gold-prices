// GET /api/gold-daily -> yesterday's stored daily record for the homepage change block.
// Read-only (recording happens in _middleware.js on page requests).
// status: "ok" | "no-binding" (KV GOLD_HISTORY not bound) | "no-yesterday" (no record).
import { DAILY_BINDING, readYesterday } from '../../src/lib/daily.js';

export async function onRequestGet({ env }) {
  const kv = env[DAILY_BINDING];
  const yesterday = kv ? await readYesterday(kv) : null;
  const status = !kv ? 'no-binding' : yesterday ? 'ok' : 'no-yesterday';
  return new Response(JSON.stringify({ status, yesterday }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}
