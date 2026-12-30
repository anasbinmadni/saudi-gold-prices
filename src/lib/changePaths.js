// Pages that render the today-vs-yesterday hooks (HeroPrices card deltas and/or ChangeBlock):
// both homepages and every AR + EN city page (derived from src/lib/cities.js, so a new city
// is covered automatically). The edge middleware fills the comparison only on these paths.
// Kept out of daily.js so the browser bundle (live-prices.js -> daily.js) never pulls in
// the city content.
import { CITY_PATHS } from './cities.js';

export const CHANGE_PATHS = new Set(['/', '/en/', ...CITY_PATHS]);
