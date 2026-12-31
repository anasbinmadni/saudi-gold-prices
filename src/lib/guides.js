// Question-format guides + worked examples for the owner pages (rendered by
// src/components/GuideBlock.astro). Content update 2026-12-30.
//
// RULES for this file:
// - NO typed price figures. Every gold price is a { k, m } price segment / row, i.e. a live
//   <Price> data-p cell; the only typed amounts are making-charge ESTIMATES derived from
//   siteFacts MAKING_MIN / MAKING_MAX and labelled as estimates in the copy.
// - VAT, making range, nisab and zakat rate come from siteFacts / zakat.js (one source).
// - No em dash in any string (tests/guides.test.mjs).
// - Question H3s follow the plan's cluster 13 question wording; answers lead with the number.
import { MAKING_MIN, MAKING_MAX, VAT_RATE, PRICE_REFRESH_MIN, USD_SAR_PEG, TROY_OUNCE_G, POUND_21K_G } from './siteFacts.js';
import { NISAB_PURE_G, ZAKAT_RATE, purity } from './zakat.js';
import { UNIT_KEYS } from './prices.js';

const r6 = (x) => Math.round(x * 1e6) / 1e6;
const fmt = (x) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(r6(x));
const P = (k, m = 1) => ({ k, m: r6(m) });
const L = (href, text) => ({ href, text });
const VAT = VAT_RATE;
const VAT_PCT = Math.round(VAT_RATE * 100);
const ZPCT = ZAKAT_RATE * 100;

// Jewellery purchase example: raw gold + estimated making, VAT on the full invoice, resale.
function jewelleryExample(k, w, lang, item) {
  const buy = `${k}K.gram_buy`;
  const sell = `${k}K.gram_sell`;
  const mk = (f) => `${fmt(MAKING_MIN * w * f)}`;
  const MK = (f) => `${fmt(MAKING_MAX * w * f)}`;
  if (lang === 'en') {
    return {
      h3: `Worked example: the full cost of a ${w} gram ${k}K ${item}`,
      lead: `We assume a making charge of ${MAKING_MIN} to ${MAKING_MAX} SAR per gram, an estimated range for Saudi shops; your shop sets the real figure. Every gold amount runs on the live price and updates on its own.`,
      rows: [
        { label: `Raw gold value (${w} g x gram buy price)`, price: [buy, w] },
        { label: `Estimated making charge (${MAKING_MIN} to ${MAKING_MAX} SAR/g)`, text: `${mk(1)} to ${MK(1)} SAR` },
        { label: `${VAT_PCT}% VAT on the gold value`, price: [buy, r6(w * VAT)] },
        { label: `${VAT_PCT}% VAT on the making charge`, text: `${mk(VAT)} to ${MK(VAT)} SAR` },
        { label: 'Estimated invoice total (gold + making, both with VAT)', price: [buy, r6(w * (1 + VAT))], plus: `${mk(1 + VAT)} to ${MK(1 + VAT)} SAR`, total: true },
        { label: `What a shop pays if you sell it later (${w} g x gram sell price)`, price: [sell, w] },
      ],
      note: 'The gap between the invoice total and the last row is your exit cost: making charge, VAT and the 1% buy and sell spread. None of it comes back when you sell, so buy high-making pieces to wear, not to save.',
    };
  }
  return {
    // item is masculine in every call (سوار، خاتم، طقم), hence وزنه.
    h3: `مثال محسوب: الكلفة الكاملة لـ${item} عيار ${k} وزنه ${w} جرام`,
    lead: `افترضنا مصنعية بين ${MAKING_MIN} و${MAKING_MAX} ريالاً للجرام، وهو نطاق تقديري لمحلات السعودية، والرقم الفعلي يحدده محلك. كل مبالغ الذهب بسعر اللحظة وتتحدث تلقائياً.`,
    rows: [
      { label: `قيمة الذهب الخام (${w} جرام × سعر شراء الجرام)`, price: [buy, w] },
      { label: `المصنعية التقديرية (${MAKING_MIN} إلى ${MAKING_MAX} ريال للجرام)`, text: `${mk(1)} إلى ${MK(1)} ر.س` },
      { label: `ضريبة القيمة المضافة ${VAT_PCT}% على قيمة الذهب`, price: [buy, r6(w * VAT)] },
      { label: `ضريبة القيمة المضافة ${VAT_PCT}% على المصنعية`, text: `${mk(VAT)} إلى ${MK(VAT)} ر.س` },
      { label: 'الإجمالي التقديري للفاتورة (الذهب مع ضريبته + المصنعية مع ضريبتها)', price: [buy, r6(w * (1 + VAT))], plus: `${mk(1 + VAT)} إلى ${MK(1 + VAT)} ر.س`, total: true },
      { label: `ما يدفعه المحل لو بعت القطعة لاحقاً (${w} جرام × سعر البيع)`, price: [sell, w] },
    ],
    note: 'الفرق بين الإجمالي والسطر الأخير هو كلفة الخروج: المصنعية والضريبة وفرق الشراء والبيع (1% من السعر الخام)، ولا يُسترد منها شيء عند البيع. لذلك اشترِ القطع عالية المصنعية للزينة، لا للادخار.',
  };
}

// 24K: the same 10 g as an investment bar (zero-rated) and as jewellery (VAT on the full invoice).
function barVsJewelleryExample(lang) {
  const w = 10;
  const mk = (f) => fmt(MAKING_MIN * w * f);
  const MK = (f) => fmt(MAKING_MAX * w * f);
  if (lang === 'en') {
    return {
      h3: 'Worked example: 10 grams of 24K, bar versus jewellery',
      lead: `The same 10 grams of gold, two tax treatments. Jewellery making uses the estimated ${MAKING_MIN} to ${MAKING_MAX} SAR per gram range; a bar's minting premium is set by the brand, so we do not estimate it.`,
      rows: [
        { label: 'Raw value of a 10 g bar (10 g x gram buy price)', price: ['24K.gram_buy', w] },
        { label: 'VAT on a 24K bar of 99% purity or more', text: '0 SAR (zero-rated)' },
        { label: 'Minting premium on the bar', text: 'Set by the brand; ask for it as a separate line' },
        { label: `The same gold as jewellery: gold with ${VAT_PCT}% VAT + making with VAT`, price: ['24K.gram_buy', r6(w * (1 + VAT))], plus: `${mk(1 + VAT)} to ${MK(1 + VAT)} SAR`, total: true },
        { label: 'What a shop pays for 10 g of 24K when you sell', price: ['24K.gram_sell', w] },
      ],
      note: 'Amounts run on the live price. The VAT gap alone is why savers usually buy 24K as bars and keep jewellery for wearing: the same gold, a lighter invoice.',
    };
  }
  return {
    h3: 'مثال محسوب: 10 جرامات عيار 24 سبيكةً أو مشغولات',
    lead: `الذهب نفسه، 10 جرامات، بمعاملتين ضريبيتين. مصنعية المشغولات هنا النطاق التقديري ${MAKING_MIN} إلى ${MAKING_MAX} ريالاً للجرام، وأجرة سك السبيكة تحددها الشركة فلا نقدّرها.`,
    rows: [
      { label: 'القيمة الخام لسبيكة 10 جرام (10 × سعر شراء الجرام)', price: ['24K.gram_buy', w] },
      { label: 'ضريبة القيمة المضافة على سبيكة عيار 24 بنقاء 99% فأكثر', text: '0 ر.س (نسبة الصفر)' },
      { label: 'أجرة سك السبيكة', text: 'تحددها الشركة، اطلبها في سطر منفصل' },
      { label: `الذهب نفسه مشغولات: الذهب مع ضريبة ${VAT_PCT}% + المصنعية مع ضريبتها`, price: ['24K.gram_buy', r6(w * (1 + VAT))], plus: `${mk(1 + VAT)} إلى ${MK(1 + VAT)} ر.س`, total: true },
      { label: 'ما يدفعه المحل مقابل 10 جرامات عيار 24 عند البيع', price: ['24K.gram_sell', w] },
    ],
    note: 'المبالغ بسعر اللحظة. فرق الضريبة وحده يفسّر لماذا يُدَّخر عيار 24 سبائك في الغالب، بينما تُشترى المشغولات للزينة.',
  };
}

const KARAT_AR = {
  21: {
    h2: 'أسئلة عيار 21 مع مثال محسوب بسعر اليوم',
    qa: [
      { q: 'كم سعر الذهب اليوم في السعودية بيع وشراء عيار 21؟', a: [[
        'سعر جرام عيار 21 اليوم ', P('21K.gram_buy'), ' ريال عند الشراء من المحل، و', P('21K.gram_sell'),
        ` ريال عند البيع للمحل، قبل المصنعية والضريبة. الفرق بين السعرين 1% من السعر الخام، ويتغير الرقمان مع سعر الأونصة العالمي، ويُحدَّثان كل ${PRICE_REFRESH_MIN} دقيقة.`,
      ]] },
      { q: 'كم سعر 10 جرام ذهب عيار 21 مع المصنعية؟', a: [[
        'قيمة الذهب الخام في 10 جرامات عيار 21 اليوم ', P('21K.gram_buy', 10),
        ` ريال. أضف مصنعية تقديرية بين ${MAKING_MIN} و${MAKING_MAX} ريالاً للجرام، ثم ضريبة القيمة المضافة ${VAT_PCT}% على إجمالي الفاتورة، كما في المثال المحسوب أدناه.`,
      ]] },
      { q: 'لماذا يختلف سعر قطعة عيار 21 من محل إلى آخر؟', a: [[
        'سعر الجرام الخام واحد في كل المحلات والمدن، فالاختلاف يأتي من المصنعية وهامش المحل. اطلب مصنعية الجرام رقماً واضحاً وقارنها بين محلين أو ثلاثة، كما نشرح في صفحة ',
        L('/gold-price-in-riyadh/', 'سعر الذهب في الرياض'), ' لأسواق العاصمة.',
      ]] },
    ],
    example: jewelleryExample(21, 10, 'ar', 'سوار'),
  },
  18: {
    h2: 'أسئلة عيار 18 مع مثال محسوب بسعر اليوم',
    qa: [
      { q: 'كم سعر الذهب اليوم عيار 18 للجرام؟', a: [[
        'سعر جرام عيار 18 اليوم ', P('18K.gram_buy'), ' ريال عند الشراء و', P('18K.gram_sell'),
        ' ريال عند البيع للمحل، قبل المصنعية والضريبة. عيار 18 نقاؤه 75%، فسعر جرامه الخام يساوي ثلاثة أرباع سعر جرام عيار 24.',
      ]] },
      { q: 'هل عيار 18 أرخص من عيار 21؟', a: [[
        'للجرام الخام نعم: جرام عيار 18 اليوم ', P('18K.gram_buy'), ' ريال مقابل ', P('21K.gram_buy'),
        ' ريال لجرام عيار 21. لكن مشغولات عيار 18 غالباً تصاميم دقيقة أو مرصعة، فمصنعيتها أعلى، وقد يصبح سعر القطعة النهائي أعلى من قطعة عيار 21 بالوزن نفسه.',
      ]] },
      { q: 'كم سعر خاتم ذهب عيار 18 مع المصنعية؟', a: [[
        'يعتمد على وزن الذهب الصافي في الخاتم بعد استبعاد الفصوص، ثم المصنعية والضريبة. المثال أدناه لخاتم 5 جرامات، ولأي وزن آخر استخدم ',
        L('/gold-calculator/', 'حاسبة سعر الذهب'), ' واختر عيار 18.',
      ]] },
    ],
    example: jewelleryExample(18, 5, 'ar', 'خاتم'),
  },
  22: {
    h2: 'أسئلة عيار 22 مع مثال محسوب بسعر اليوم',
    qa: [
      { q: 'كم سعر جرام الذهب عيار 22 اليوم؟', a: [[
        'سعر جرام عيار 22 اليوم ', P('22K.gram_buy'), ' ريال عند الشراء و', P('22K.gram_sell'),
        ' ريال عند البيع للمحل، قبل المصنعية والضريبة. نقاؤه 22 من 24 جزءاً، أي أعلى من عيار 21 الذي يبلغ سعر جرامه اليوم ', P('21K.gram_buy'), ' ريال.',
      ]] },
      { q: 'كيف أتأكد أن القطعة عيار 22 فعلاً؟', a: [[
        'ابحث عن ختم 916 على القطعة، وتأكد أن الفاتورة الضريبية تذكر عيار 22 وسعر جرامه، لا سعر عيار 21. هذا التحقق ضروري خاصة في المشغولات الخليجية الشائعة في ',
        L('/gold-price-in-dammam/', 'سعر الذهب في الدمام'), ' والمنطقة الشرقية.',
      ]] },
      { q: 'هل عيار 22 مناسب للادخار؟', a: [[
        'نسبة الذهب فيه مرتفعة، لكن المشغولات تحمل مصنعية وضريبة لا تُستردان عند البيع. إذا كان هدفك الادخار وحده، فالسبائك عيار 24 بنقاء 99% فأكثر بلا ضريبة ومصنعيتها أقل.',
      ]] },
    ],
    example: jewelleryExample(22, 20, 'ar', 'طقم'),
  },
  24: {
    h2: 'أسئلة عيار 24 مع مثال محسوب بسعر اليوم',
    qa: [
      { q: 'كم سعر جرام الذهب عيار 24 اليوم؟', a: [[
        'سعر جرام عيار 24 اليوم ', P('24K.gram_buy'), ' ريال عند الشراء و', P('24K.gram_sell'),
        ` ريال عند البيع للمحل. هو المرجع النقي لبقية الأعيرة، ويُحسب من سعر الأونصة الفوري (`, P('spot_usd_oz'),
        ` دولار) × ${USD_SAR_PEG} ÷ ${TROY_OUNCE_G} جرام، مع هامش الشراء والبيع.`,
      ]] },
      { q: 'لماذا لا تُصاغ أغلب المجوهرات من عيار 24؟', a: [[
        'لأن الذهب الخالص لين ويُخدش ويتشكل بسهولة، فلا يصلح لأغلب القطع التي تُلبس يومياً أو تُثبَّت فيها الأحجار. لذلك يُخلط الذهب بمعادن أخرى في عيار 22 و21 و18، ويبقى عيار 24 غالباً للسبائك.',
      ]] },
      { q: 'لماذا سبائك عيار 24 بلا ضريبة والمشغولات بضريبة؟', a: [[
        `الذهب الاستثماري بنقاء 99% فأكثر خاضع لنسبة الصفر في ضريبة القيمة المضافة، أما المشغولات فتُطبق عليها ضريبة ${VAT_PCT}% على كامل الفاتورة. قارن أوزان السبائك وأسعارها في `,
        L('/bullion/', 'أسعار سبائك الذهب'), '.',
      ]] },
    ],
    example: barVsJewelleryExample('ar'),
  },
};

const KARAT_EN = {
  21: {
    h2: '21K questions with a worked example at today\'s price',
    qa: [
      { q: 'How much is 10 grams of 21K gold with the making charge?', a: [[
        'The raw gold value of 10 grams of 21K today is ', P('21K.gram_buy', 10),
        ` SAR. Add an estimated making charge of ${MAKING_MIN} to ${MAKING_MAX} SAR per gram, then ${VAT_PCT}% VAT on the full invoice, as in the worked example below.`,
      ]] },
      { q: 'How much is a Saudi gold pound today?', a: [[
        `The Saudi gold pound is ${POUND_21K_G} grams of 21K, so its raw price today is `, P(...UNIT_KEYS.poundBuy), ' SAR to buy and ', P(...UNIT_KEYS.poundSell),
        ' SAR when you sell it to a shop. Shops add a small making charge, and VAT applies to the full invoice of a pound.',
      ]] },
      { q: 'Why does the price of a 21K piece differ from shop to shop?', a: [[
        'The raw gram price is the same in every shop and city, so the difference comes from the making charge and the shop margin. Ask for the making charge per gram as a clear figure and compare two or three shops, as explained for the capital on the ',
        L('/en/gold-price-in-riyadh/', 'gold price in Riyadh'), ' page.',
      ]] },
    ],
    example: jewelleryExample(21, 10, 'en', 'bracelet'),
  },
  18: {
    h2: '18K questions with a worked example at today\'s price',
    qa: [
      { q: 'Is 18K gold cheaper than 21K?', a: [[
        'Per raw gram, yes: 18K is ', P('18K.gram_buy'), ' SAR today against ', P('21K.gram_buy'),
        ' SAR for 21K, because it is 75% pure instead of 87.5%. But 18K pieces are often fine or stone-set designs with a higher making charge, so the final price of a piece can end up above a 21K piece of the same weight.',
      ]] },
      { q: 'How much is an 18K gold ring with the making charge?', a: [[
        'It depends on the net gold weight of the ring after stones are excluded, plus the making charge and VAT. The example below is a 5 gram ring; for any other weight, use the ',
        L('/en/gold-calculator/', 'gold price calculator'), ' and choose 18K.',
      ]] },
      { q: 'What happens to the stones when I sell 18K jewellery?', a: [[
        'The shop pays only for the net gold weight at the 18K sell price, so stone and zircon weight is deducted and the stones themselves are usually not paid for as gold. Keep the invoice, which states the gold and stone weights separately.',
      ]] },
    ],
    example: jewelleryExample(18, 5, 'en', 'ring'),
  },
  22: {
    h2: '22K questions with a worked example at today\'s price',
    qa: [
      { q: 'How much is 22K gold per gram compared with 21K?', a: [[
        '22K is ', P('22K.gram_buy'), ' SAR per gram to buy today, against ', P('21K.gram_buy'),
        ' SAR for 21K. The gap is purity alone: 22K is 22 parts of 24 pure gold (91.7%) and 21K is 21 parts (87.5%).',
      ]] },
      { q: 'How do I know a piece is really 22K?', a: [[
        'Look for the 916 hallmark on the piece and check that the VAT invoice states 22K and its gram price, not the 21K price. This check is essential for the Gulf-style jewellery common on the ',
        L('/en/gold-price-in-dammam/', 'gold price in Dammam'), ' page and across the Eastern Province.',
      ]] },
      { q: 'Is 22K a good choice for saving?', a: [[
        'It holds a high share of gold, but jewellery carries a making charge and VAT that are not paid back when you sell. If saving is the only goal, 24K bars of 99% purity or more are zero-rated and carry a lower premium.',
      ]] },
    ],
    example: jewelleryExample(22, 20, 'en', 'jewellery set'),
  },
  24: {
    h2: '24K questions with a worked example at today\'s price',
    qa: [
      { q: 'Why is most jewellery not made from 24K gold?', a: [[
        'Pure gold is soft, so it scratches and bends easily and is not suited to most pieces worn every day or set with stones. Gold is therefore alloyed with other metals for 22K, 21K and 18K, and 24K is mostly sold as bars.',
      ]] },
      { q: 'Why are 24K bars VAT-free while jewellery is not?', a: [[
        `Investment gold of 99% purity or more is zero-rated for VAT, while jewellery carries ${VAT_PCT}% VAT on the full invoice. Compare bar weights and prices on the `,
        L('/en/bullion/', 'gold bar prices'), ' page.',
      ]] },
      { q: 'How much is a 24K kilo bar today?', a: [[
        'A 1 kilogram 24K bar is worth ', P('24K.gram_buy', 1000), ' SAR raw today to buy and ', P('24K.gram_sell', 1000),
        ' SAR when sold to a shop, before any minting premium. It is the 24K gram price multiplied by the weight.',
      ]] },
    ],
    example: barVsJewelleryExample('en'),
  },
};

/** Guide for a karat owner page (18 / 21 / 22 / 24), Arabic or English. */
export function karatGuide(karat, lang = 'ar') {
  return (lang === 'en' ? KARAT_EN : KARAT_AR)[karat];
}

export const USED_GUIDE = {
  ar: {
    h2: 'أسئلة بيع الذهب المستعمل مع مثال محسوب',
    qa: [
      { q: 'كم سعر الذهب المستعمل اليوم في السعودية؟', a: [[
        'يُفترض أن يدفع المحل اليوم نحو ', P('21K.gram_sell'), ' ريال لجرام عيار 21 الصافي، و', P('18K.gram_sell'),
        ' ريال لجرام عيار 18، و', P('24K.gram_sell'), ' ريال لجرام عيار 24. هذه أسعار البيع للمحل المرجعية، وبيع الفرد للذهب المستعمل لا تُخصم منه ضريبة القيمة المضافة.',
      ]] },
      { q: 'كم سعر الذهب اليوم بيع وشراء؟', a: [[
        'سعر شراء جرام عيار 21 من المحل اليوم ', P('21K.gram_buy'), ' ريال، وسعر بيعه للمحل ', P('21K.gram_sell'),
        ' ريال. الفرق بينهما 1% من السعر الخام، وهو جزء مما تخسره بين الشراء والبيع، إضافة إلى المصنعية والضريبة اللتين لا تُستردان.',
      ]] },
      { q: 'هل عرض المحل لذهبي عادل؟', a: [[
        'اضرب الوزن الصافي في سعر البيع لعيار قطعتك من الجدول، فهذا هو المرجع. إذا جاء العرض أقل بكثير فاسأل عن السبب: خصم وزن الفصوص، أو عيار أقل مما تتوقع، أو هامش المحل، ثم قارن بعرض محل ثانٍ في اليوم نفسه.',
      ], [
        'ويمكنك حساب المبلغ لأي وزن من وضع البيع في ', L('/gold-calculator/', 'حاسبة سعر الذهب'), '.',
      ]] },
    ],
    example: {
      h3: 'مثال محسوب: بيع سوار عيار 21 وخاتم عيار 18',
      lead: 'سوار عيار 21 وزنه 30 جراماً بلا فصوص، وخاتم عيار 18 وزنه 6 جرامات منها جرام واحد فصوص. المبالغ بسعر اللحظة وتتحدث تلقائياً.',
      rows: [
        { label: 'السوار: 30 جرام × سعر بيع جرام عيار 21', price: ['21K.gram_sell', 30] },
        { label: 'الخاتم: 5 جرامات صافية × سعر بيع جرام عيار 18', price: ['18K.gram_sell', 5] },
        { label: 'ضريبة القيمة المضافة على بيع الفرد', text: '0 ر.س' },
        { label: 'لو حُسب السوار خطأً بسعر عيار 18', price: ['18K.gram_sell', 30], total: true },
      ],
      note: 'افرز القطع حسب العيار قبل الوزن: السطر الأخير يوضح المبلغ الذي تقبضه لو حُسب ذهب عيار 21 بسعر عيار 18، وهو أقل من السطر الأول. وتذكّر أن المحل لا يدفع مقابل وزن الفصوص.',
    },
  },
  en: {
    h2: 'Selling used gold: questions and a worked example',
    qa: [
      { q: 'What is the gold buy and sell price today?', a: [[
        'Buying a gram of 21K from a shop costs ', P('21K.gram_buy'), ' SAR today, and selling it to a shop pays ', P('21K.gram_sell'),
        ' SAR. The gap is 1% of the raw price, part of what you lose between buying and selling, on top of the making charge and VAT, which are not paid back.',
      ]] },
      { q: 'Is the shop\'s offer for my gold fair?', a: [[
        'Multiply the net weight by the sell price for your karat in the table: that is your reference. If the offer is much lower, ask why (stone weight deducted, a lower karat than you expected, or the shop margin), then compare with a second shop on the same day.',
      ], [
        'You can work out the amount for any weight with the sell mode of the ', L('/en/gold-calculator/', 'gold price calculator'), '.',
      ]] },
      { q: 'Should I sell used gold or keep it?', a: [[
        'That decision is yours, and this site gives no investment advice. What it gives you is the exact figure: the net weight times today\'s sell price, refreshed every ',
        `${PRICE_REFRESH_MIN} minutes, so you can see what selling would pay before you decide.`,
      ]] },
    ],
    example: {
      h3: 'Worked example: selling a 21K bracelet and an 18K ring',
      lead: 'A 30 gram 21K bracelet with no stones, and a 6 gram 18K ring of which 1 gram is stones. Amounts use the live price and update automatically.',
      rows: [
        { label: 'Bracelet: 30 g x 21K gram sell price', price: ['21K.gram_sell', 30] },
        { label: 'Ring: 5 net grams x 18K gram sell price', price: ['18K.gram_sell', 5] },
        { label: 'VAT on a private sale', text: '0 SAR' },
        { label: 'If the bracelet were wrongly priced as 18K', price: ['18K.gram_sell', 30], total: true },
      ],
      note: 'Separate pieces by karat before they are weighed: the last row shows what you would receive if 21K gold were priced as 18K, well below the first row. And the shop never pays for stone weight.',
    },
  },
};

// Zakat worked example: 100 g of 21K jewellery + a 20 g 24K bar, valued at the 24K gram
// buy price (the calculator's basis, src/lib/zakat.js).
const Z_JEWEL = 100;
const Z_BAR = 20;
const Z_PURE = r6(Z_JEWEL * purity(21) + Z_BAR);
const Z_BELOW = 90;
const Z_BELOW_PURE = r6(Z_BELOW * purity(21));

export const ZAKAT_GUIDE = {
  ar: {
    h2: 'أسئلة زكاة الذهب مع مثال محسوب بسعر اليوم',
    qa: [
      { q: 'كم نصاب الذهب بالريال اليوم؟', a: [[
        'قيمة النصاب اليوم ', P('24K.gram_buy', NISAB_PURE_G), ` ريال، وهي قيمة ${NISAB_PURE_G} جراماً من الذهب الخالص بسعر شراء جرام عيار 24 الآن. تتغير هذه القيمة مع سعر الذهب، والمعتبر هو السعر يوم إخراج الزكاة.`,
      ]] },
      { q: 'كم زكاة 100 جرام ذهب عيار 21؟', a: [[
        `100 جرام من عيار 21 تساوي ${fmt(100 * purity(21))} جرام ذهب خالص، وهي فوق النصاب. قيمتها اليوم `, P('24K.gram_buy', 100 * purity(21)),
        ` ريال، فتكون الزكاة ${ZPCT}% منها، أي `, P('24K.gram_buy', 100 * purity(21) * ZAKAT_RATE), ' ريال إذا حال عليها الحول.',
      ]] },
      { q: 'هل أحسب زكاة الذهب بسعر الشراء أم بسعر البيع؟', a: [[
        'تحسب هذه الحاسبة القيمة بسعر شراء جرام عيار 24. سعر البيع للمحل أقل منه بنحو 1%، فالفرق في مبلغ الزكاة صغير. إذا أردت اعتماد أحد السعرين فاسأل أهل العلم، ويمكنك معرفة سعر البيع من صفحة ',
        L('/used-gold/', 'سعر بيع الذهب المستعمل'), '.',
      ]] },
    ],
    example: {
      h3: 'مثال محسوب: حلي عيار 21 وسبيكة عيار 24',
      lead: `تملك حلياً عيار 21 وزنها ${Z_JEWEL} جرام وسبيكة عيار 24 وزنها ${Z_BAR} جراماً، وحال عليها الحول. المبالغ بسعر اللحظة وتتحدث تلقائياً.`,
      rows: [
        { label: `الذهب الخالص في الحلي (${Z_JEWEL} × 87.5%)`, text: `${fmt(Z_JEWEL * purity(21))} جرام` },
        { label: 'الذهب الخالص في السبيكة', text: `${Z_BAR} جرام` },
        { label: `المجموع مقارنة بالنصاب (${NISAB_PURE_G} جراماً خالصاً)`, text: `${fmt(Z_PURE)} جرام، بلغ النصاب` },
        { label: 'قيمة الذهب بسعر شراء جرام عيار 24 اليوم', price: ['24K.gram_buy', Z_PURE] },
        { label: `الزكاة الواجبة (${ZPCT}%)`, price: ['24K.gram_buy', r6(Z_PURE * ZAKAT_RATE)], total: true },
      ],
      note: `لو كانت الحلي ${Z_BELOW} جراماً من عيار 21 بلا سبيكة، فالخالص ${fmt(Z_BELOW_PURE)} جرام، وهو أقل من النصاب، فلا زكاة فيها على هذا الأساس. هذا حساب توضيحي وليس فتوى.`,
    },
  },
  en: {
    h2: 'Gold zakat questions with a worked example at today\'s price',
    qa: [
      { q: 'What is the gold nisab in riyals today?', a: [[
        'The nisab is worth ', P('24K.gram_buy', NISAB_PURE_G), ` SAR today: ${NISAB_PURE_G} grams of pure gold at the current 24K gram buy price. The figure moves with the gold price, and the price on the day zakat is paid is the one that counts.`,
      ]] },
      { q: 'How much zakat is due on 100 grams of 21K gold?', a: [[
        `100 grams of 21K hold ${fmt(100 * purity(21))} grams of pure gold, above the nisab. Their value today is `, P('24K.gram_buy', 100 * purity(21)),
        ` SAR, so zakat at ${ZPCT}% is `, P('24K.gram_buy', 100 * purity(21) * ZAKAT_RATE), ' SAR once a lunar year has passed.',
      ]] },
      { q: 'Should gold zakat use the buy price or the sell price?', a: [[
        'This calculator values gold at the 24K gram buy price. The sell-to-shop price is about 1% lower, so the difference in zakat is small. If you want to rely on one price or the other, ask a scholar; the sell price is on the ',
        L('/en/used-gold/', 'used gold price'), ' page.',
      ]] },
    ],
    example: {
      h3: 'Worked example: 21K jewellery and a 24K bar',
      lead: `You own ${Z_JEWEL} grams of 21K jewellery and a ${Z_BAR} gram 24K bar, held for a full lunar year. Amounts use the live price and update automatically.`,
      rows: [
        { label: `Pure gold in the jewellery (${Z_JEWEL} x 87.5%)`, text: `${fmt(Z_JEWEL * purity(21))} g` },
        { label: 'Pure gold in the bar', text: `${Z_BAR} g` },
        { label: `Total against the nisab (${NISAB_PURE_G} g pure)`, text: `${fmt(Z_PURE)} g, nisab reached` },
        { label: 'Value at today\'s 24K gram buy price', price: ['24K.gram_buy', Z_PURE] },
        { label: `Zakat due (${ZPCT}%)`, price: ['24K.gram_buy', r6(Z_PURE * ZAKAT_RATE)], total: true },
      ],
      note: `With only ${Z_BELOW} grams of 21K and no bar, the pure weight is ${fmt(Z_BELOW_PURE)} g, below the nisab, so no zakat is due on this basis. This is a worked illustration, not a fatwa.`,
    },
  },
};

export const BULLION_GUIDE_AR = {
  h2: 'أسئلة السبائك مع مثال محسوب بسعر اليوم',
  qa: [
    { q: 'كم سعر سبيكة الذهب 100 جرام في السعودية اليوم؟', a: [[
      'سعر سبيكة 100 جرام عيار 24 الخام اليوم ', P('24K.gram_buy', 100), ' ريال للشراء، و', P('24K.gram_sell', 100),
      ' ريال عند بيعها للمحل. تضيف الشركة أو المحل أجرة سك تختلف حسب العلامة، ولا تُضاف ضريبة القيمة المضافة إذا كان النقاء 99% فأكثر.',
    ]] },
    { q: 'كم سعر أونصة الذهب بالريال اليوم؟', a: [[
      `الأونصة ${TROY_OUNCE_G} جرام، وسعرها الخام اليوم `, P(...UNIT_KEYS.ounceBuy), ' ريال للشراء. أما سعرها العالمي الفوري فهو ', P('spot_usd_oz'),
      ` دولار، ويُحوَّل بسعر الصرف الثابت ${USD_SAR_PEG} ريال للدولار.`,
    ]] },
    { q: 'كم سعر الجنيه الذهب السعودي اليوم؟', a: [[
      `الجنيه السعودي ${POUND_21K_G} جرامات من عيار 21، فسعره الخام اليوم `, P(...UNIT_KEYS.poundBuy), ' ريال للشراء و', P(...UNIT_KEYS.poundSell),
      ` ريال عند بيعه للمحل. ولأنه من عيار 21 لا من الذهب الاستثماري، تُطبق عليه ضريبة القيمة المضافة ${VAT_PCT}% على كامل الفاتورة.`,
    ], [
      'السبائك والجنيهات تدخل في حساب الزكاة إذا بلغت النصاب وحال عليها الحول، ويمكنك جمعها مع بقية ذهبك في ',
      L('/zakat-calculator/', 'حاسبة زكاة الذهب'), '.',
    ]] },
  ],
  example: {
    h3: 'مثال محسوب: شراء سبيكة 50 جرام وبيعها في اليوم نفسه',
    lead: 'يوضح المثال كلفة الدخول والخروج من السبيكة حتى لو لم يتغير سعر الذهب. المبالغ بسعر اللحظة وتتحدث تلقائياً.',
    rows: [
      { label: 'سعر الشراء الخام (50 جرام × سعر شراء جرام عيار 24)', price: ['24K.gram_buy', 50] },
      { label: 'ضريبة القيمة المضافة (نقاء 99% فأكثر)', text: '0 ر.س' },
      { label: 'أجرة السك', text: 'تحددها الشركة، اطلبها في سطر منفصل' },
      { label: 'ما يدفعه المحل عند البيع (50 جرام × سعر البيع)', price: ['24K.gram_sell', 50], total: true },
    ],
    note: 'الفرق بين السطر الأول والأخير هو فرق الشراء والبيع، أي 1% من السعر الخام، وتُضاف إليه أجرة السك التي لا تُسترد غالباً. لذلك تحقق السبائك أفضل نتيجة في الادخار لمدة أطول، لا في البيع السريع.',
  },
};
