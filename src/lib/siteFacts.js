// Single source for the tax / making-charge facts shown across the site and used
// by the purchase calculator. Change here, rebuild, and every page agrees.
//
// PARKED FOR ANAS (see claude-package handover): confirm against ZATCA guidance.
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
