// Build-time price snapshot: fetched once per build, shared by every page.
// If the API is unreachable or returns junk, the snapshot is null and pages render
// neutral placeholders ("—") instead of any old/hardcoded price.
import { GOLD_API_URL, isValidPayload } from './prices.js';

let pending;

export function getSnapshot() {
  if (!pending) {
    pending = (async () => {
      if (process.env.GOLD_SNAPSHOT === 'off') return null;
      try {
        const res = await fetch(GOLD_API_URL, { signal: AbortSignal.timeout(10000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!isValidPayload(data)) throw new Error('unexpected payload shape');
        const fetchedAt = new Date();
        console.log(`[gold] build-time snapshot OK at ${fetchedAt.toISOString()} (spot ${data.spot_usd_oz} USD/oz)`);
        return { data, fetchedAt };
      } catch (err) {
        console.warn(`[gold] build-time snapshot unavailable (${err?.message ?? err}); rendering placeholders`);
        return null;
      }
    })();
  }
  return pending;
}
