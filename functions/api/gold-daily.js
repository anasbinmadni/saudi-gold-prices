// GET /api/gold-daily -> the latest previous-day stored record for the homepage change block.
// Read-only (recording happens in _middleware.js on page requests).
// status: "ok" | "no-binding" (KV GOLD_HISTORY not bound) | "no-yesterday" (no record in
// the last LOOKBACK_DAYS days). `yesterday` is yesterday's record when it exists, else the
// newest earlier one (its `date` field says which day); the field name is kept for
// compatibility.
import { DAILY_BINDING, readYesterday, readHistory } from '../../src/lib/daily.js';

export async function onRequestGet({ env }) {
  const kv = env[DAILY_BINDING];
  const yesterday = kv ? await readYesterday(kv) : null;
  // history: stored daily records (last 90 Riyadh days, ascending) for the SAR/g
  // chart. Additive field; existing {status, yesterday} consumers are unchanged.
  const history = kv ? await readHistory(kv, 90) : [];
  const status = !kv ? 'no-binding' : yesterday ? 'ok' : 'no-yesterday';
  return new Response(JSON.stringify({ status, yesterday, history }), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}
