// Single source for the tax / making-charge facts shown across the site and used
// by the purchase calculator. Change here, rebuild, and every page agrees.
//
// PARKED FOR ANAS: confirm against ZATCA guidance.
// Current wording: 15% VAT on the full purchase invoice (gold value + making) for
// jewellery and 21k pounds; investment gold of >= 99% purity is zero-rated; a private
// individual selling used gold to a shop is not charged VAT.
export const VAT_RATE = 0.15;
// true = VAT on (gold value + making). false = VAT on making only (the old calculator rule).
export const VAT_ON_FULL_INVOICE = true;

// Indicative making charge per gram in Saudi shops (one range everywhere).
// PARKED FOR ANAS: no source in the repo; 15–50 was the calculator's range.
export const MAKING_MIN = 15;
export const MAKING_MAX = 50;
export const MAKING_RANGE_AR = `${MAKING_MIN} – ${MAKING_MAX} ريال للجرام تقريباً`;
export const MAKING_RANGE_EN = `about ${MAKING_MIN}–${MAKING_MAX} SAR per gram`;

// Price source facts (verified 2026-12-28: the saudi-gold-api Worker reads
// api.gold-api.com XAU, converts at the fixed 3.75 SAR/USD peg, cron every 15 min).
// The Worker code is not in this repo; if the Worker changes, change these lines.
export const PRICE_SOURCE_HOST = 'api.gold-api.com';
export const PRICE_REFRESH_MIN = 15;
export const USD_SAR_PEG = 3.75;
export const TROY_OUNCE_G = 31.1035;
export const TOLA_G = 11.6638;      // shown as "11.66 g"
export const POUND_21K_G = 8;       // Saudi gold pound = 8 g of 21k

// Pricing basis (verified on the live Worker payload 2026-12-29): gram_buy = raw gram
// x 1.005, gram_sell = raw x 0.995. The Worker's units.* (ounce/tola/pound/kilo) and
// per-karat .usd are MIDPOINT-based, so the site never shows them: every ounce, tola,
// pound, bar and USD figure is derived from the displayed gram buy/sell price instead
// (src/lib/prices.js UNIT_KEYS). One wording for that basis, used everywhere:
export const MARGIN_PCT = '0.5%';
export const METHOD_AR = `سعر الجرام الخام = سعر أونصة الذهب الفوري بالدولار × ${USD_SAR_PEG} (سعر الصرف الثابت: ${USD_SAR_PEG} ريال للدولار الواحد) ÷ ${TROY_OUNCE_G} جرام × نقاء العيار (العيار ÷ 24)، ويُحدَّث كل ${PRICE_REFRESH_MIN} دقيقة.`;
export const METHOD_EN = `Raw gram price = spot gold price in USD per ounce × ${USD_SAR_PEG} (the fixed peg: ${USD_SAR_PEG} SAR = 1 USD) ÷ ${TROY_OUNCE_G} grams × karat purity (karat ÷ 24), refreshed every ${PRICE_REFRESH_MIN} minutes.`;
export const MARGIN_AR = `الشراء = السعر الخام +${MARGIN_PCT}، والبيع للمحل = −${MARGIN_PCT}، أي أن فرق الشراء والبيع (الهامش) = 1% من السعر الخام، قبل المصنعية وضريبة القيمة المضافة.`;
export const MARGIN_EN = `Buy = raw gold price +${MARGIN_PCT}, sell to shop = −${MARGIN_PCT}, so the buy–sell spread is 1% of the raw price, before making charge and VAT.`;
// Same basis without the VAT clause: under the bullion table, where VAT is stated once
// (the ZATCA notice on /bullion/, one short footnote line elsewhere).
export const MARGIN_NOVAT_AR = `الشراء = السعر الخام +${MARGIN_PCT}، والبيع للمحل = −${MARGIN_PCT}، أي أن فرق الشراء والبيع (الهامش) = 1% من السعر الخام، قبل أجرة السك.`;
export const MARGIN_NOVAT_EN = `Buy = raw gold price +${MARGIN_PCT}, sell to shop = −${MARGIN_PCT}, so the buy–sell spread is 1% of the raw price, before any minting premium.`;
export const BULLION_VAT_AR = `ضريبة القيمة المضافة: السبائك عيار 24 بنقاء 99% فأكثر بنسبة الصفر، والجنيه (عيار 21) ${Math.round(VAT_RATE * 100)}% على كامل الفاتورة.`;
export const BULLION_VAT_EN = `VAT: 24K bars of 99% purity or more are zero-rated; the 21K pound carries ${Math.round(VAT_RATE * 100)}% on the full invoice.`;
export const UNITS_AR ='الأونصة والتولة والجنيه والسبائك محسوبة من سعر شراء/بيع الجرام.';
export const UNITS_EN = 'Ounce, tola, pound and bars are calculated from the gram buy/sell price above.';

// Zakat on gold — ONE basis for the calculator and every page text (src/lib/zakat.js).
// Basis: nisab = 85 g of PURE gold (24k-equivalent); other karats count by purity
// (karat / 24, the same purity method the price table uses). This is the value the
// calculator and all page text already used; the follow-up audit read the calculator
// as "87.50 g pure", but the shipped constant (repo and live JS) is 85.
// PARKED FOR ANAS (ruling): 85 g is the common 20-mithqal conversion; some sources
// use 87.48 g. If he rules otherwise, change NISAB_PURE_G only — calculator, page
// text, per-karat equivalents and the boundary test all follow.
export const NISAB_PURE_G = 85;
export const ZAKAT_RATE = 0.025;
