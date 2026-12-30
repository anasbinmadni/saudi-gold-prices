// Content data for the calculator pages (/gold-calculator/, /en/gold-calculator/)
// and the English 14K per-gram page (/en/14k-gold-price-per-gram/).
// Plain JS so tests can import titles / metas / FAQs directly. No price figures
// live here: every price on those pages is a live <Price> hook or the shared
// GoldCalculator rates (build snapshot -> edge rewrite -> browser refresh).
import { MAKING_RANGE_EN, MAKING_RANGE_AR, VAT_RATE } from './siteFacts.js';

const vatPct = Math.round(VAT_RATE * 100);

// 14K has no Arabic/round-14 counterpart, so it keeps the per-gram URL that
// matches its search query; the other karats use the round-14 /en/<k>-karat/ pages.
export const karatPathEn = (k) => (k === 14 ? '/en/14k-gold-price-per-gram/' : `/en/${k}-karat/`);

// Purity = karat / 24 (the site's pricing basis, src/lib/prices.js). Hallmark =
// fineness stamp in parts per thousand. 14K is not in the Worker payload: its
// gram price is the 24K gram price x 14/24 (UNIT_KEYS.k14Buy / k14Sell), the
// same figure as the rates-table 14K row and the calculator's 14K rate.
export const EN_KARATS = [
  {
    k: 14, purity: '58.3%', hallmark: '585',
    title: '14K Gold Price per Gram Today in Saudi Arabia',
    description: `14K gold price per gram today in Saudi Arabia: buy and sell in SAR for 1, 5 and 10 grams and a tola, before making charge and ${vatPct}% VAT.`,
    intro: '14K gold is 58.3% pure gold (14 parts out of 24) alloyed with other metals, which makes it hard, scratch-resistant and well suited to rings and everyday pieces that take knocks. It is less common in Saudi souqs than 21K, but it is widely sold internationally, so its per-gram price is a useful reference when you compare an imported or online piece with local prices.',
    useH: 'What 14K gold is used for',
    use: [
      'Because only 58.3% of its weight is gold, a gram of 14K always costs 58.3% of the 24K gram price, so a finished 14K piece is lighter on the budget than the same design in 21K while keeping a real gold content that holds resale value by weight.',
      'The alloy metals also make 14K paler in colour than 21K and 22K. Check the 585 hallmark on the piece and ask for the making charge per gram separately: on lower-karat jewellery the making charge is a larger share of the final invoice, so it is the part worth comparing between shops.',
    ],
    faq: [
      { question: 'How much is 1 gram of 14K gold in Saudi Arabia today?', answer: 'The table at the top of this page shows today\'s 14K price per gram in Saudi riyals, buy and sell, with the Riyadh time of the last update. It is the raw-gold price before making charges and VAT, worked out from the live 24K gram price at 58.3% purity (14 divided by 24).' },
      { question: 'Is 14K real gold?', answer: 'Yes. 14K is 58.3% pure gold mixed with other metals for strength, and it is stamped 585. It contains less gold per gram than 18K (75%) or 21K (87.5%), which is why its gram price is lower, but it is still valued by its gold weight when you sell it.' },
      { question: 'Why is the 14K gram price lower than 21K?', answer: 'Gold is priced by pure-gold content. A gram of 14K holds 14/24 pure gold and a gram of 21K holds 21/24, so at the same international spot price the 14K gram costs about two thirds of the 21K gram. The making charge and VAT are then added on top in the shop.' },
      { question: `Is there VAT on 14K gold jewellery in Saudi Arabia?`, answer: `Yes. Jewellery carries ${vatPct}% VAT on the whole invoice, the gold value plus the making charge. Only investment gold of 99% purity or more, such as 24K bars, is zero-rated, and a private individual selling used gold to a shop is not charged VAT.` },
      { question: 'What will a shop pay for my 14K gold?', answer: 'A shop buys by weight at the sell price per gram in the table above, based on the 58.3% gold content, and the making charge you paid when buying is not refunded. Stones are usually deducted from the weight, so ask how the piece will be weighed before you agree.' },
    ],
  },
  // 18K/21K/22K/24K English pages live at /en/<k>-karat/ (round 14, EnKaratPage);
  // only purity/hallmark are needed here for the comparison + calculator tables.
  { k: 18, purity: '75%', hallmark: '750' },
  { k: 21, purity: '87.5%', hallmark: '875' },
  { k: 22, purity: '91.7%', hallmark: '916' },
  { k: 24, purity: '99.9%', hallmark: '999' },
];

export const CALC_EN = {
  title: 'Gold Calculator: Price by Karat and Weight in SAR',
  description: `Gold calculator for Saudi Arabia: value 24K, 22K, 21K, 18K and 14K gold by weight in SAR, with making charge and ${vatPct}% VAT, buy or sell.`,
  faq: [
    { question: 'How does this gold calculator work?', answer: `Choose buy or sell, the karat and the weight in grams. Buying adds the making charge per gram and ${vatPct}% VAT on the whole invoice; selling values the gold alone at the sell price per gram, with no making charge or VAT. Rates are today's live gram prices in Saudi riyals.` },
    { question: 'What is the difference between the buy and sell price?', answer: 'The buy price is the raw gram price plus 0.5%, the reference for buying raw gold from a shop before making charges and VAT. The sell price is the raw price minus 0.5%, the reference for what a shop pays you for gold by weight. Finished jewellery costs more than the buy price once making and VAT are added.' },
    { question: `How much making charge and VAT should I enter?`, answer: `Making charges in Saudi shops usually run ${MAKING_RANGE_EN} depending on design, brand and shop; enter the per-gram figure the shop quotes. VAT is ${vatPct}% on the gold value plus making for jewellery, while 24K investment bars of 99% purity or more are zero-rated, so set the making charge to zero and treat the total as before any minting premium for bars.` },
    { question: 'Can I calculate 14K, 18K, 21K, 22K and 24K gold here?', answer: 'Yes. The calculator covers 24K, 22K, 21K, 18K and 14K at today\'s gram price for each karat. 14K (58.3% pure) is worked out from the 24K gram price at 14/24 purity, the same figure shown in the rates table on this site.' },
    { question: 'How do I work out the value of gold I want to sell?', answer: 'Switch the calculator to Sell, choose the karat stamped on the piece (for example 875 for 21K, 750 for 18K) and enter the net gold weight in grams, without stones. The result is the reference amount a shop pays by weight; the making charge from the original purchase is not refunded.' },
  ],
};

export const CALC_AR = {
  title: 'حاسبة سعر الذهب اليوم في السعودية | بيع وشراء',
  description: `حاسبة سعر الذهب في السعودية: احسب قيمة عيار 24 و22 و21 و18 و14 حسب الوزن بالريال، مع المصنعية وضريبة ${vatPct}% عند الشراء أو البيع للمحل.`,
  faq: [
    { question: 'كيف تعمل حاسبة سعر الذهب؟', answer: `اختر الشراء أو البيع، ثم العيار والوزن بالجرام. عند الشراء تُضاف المصنعية لكل جرام وضريبة القيمة المضافة ${vatPct}% على إجمالي الفاتورة، وعند البيع تُحسب قيمة الذهب وحده بسعر بيع الجرام بدون مصنعية أو ضريبة. الأسعار المستخدمة هي أسعار الجرام المباشرة اليوم بالريال السعودي.` },
    { question: 'ما الفرق بين سعر الشراء وسعر البيع في الحاسبة؟', answer: 'سعر الشراء هو سعر الجرام الخام مضافاً إليه 0.5%، وهو المرجع لشراء الذهب الخام من المحل قبل المصنعية والضريبة. وسعر البيع هو السعر الخام منقوصاً منه 0.5%، وهو مرجع ما يدفعه لك المحل مقابل الذهب بالوزن. المشغولات الجاهزة أغلى من سعر الشراء بعد إضافة المصنعية والضريبة.' },
    { question: 'كم أُدخل للمصنعية والضريبة؟', answer: `مصنعية الذهب في المحلات السعودية عادة ${MAKING_RANGE_AR} حسب التصميم والعلامة والمحل؛ أدخل الرقم الذي يذكره المحل لكل جرام. الضريبة ${vatPct}% على قيمة الذهب مع المصنعية للمشغولات، بينما السبائك الاستثمارية عيار 24 بنقاء 99% فأكثر معفاة، فاجعل المصنعية صفراً واعتبر الناتج قبل أجرة السك عند حساب السبائك.` },
    { question: 'هل تحسب الحاسبة عيار 14 و18 و21 و22 و24؟', answer: 'نعم، تغطي الحاسبة عيار 24 و22 و21 و18 و14 بسعر جرام كل عيار اليوم. عيار 14 (نقاء 58.3%) يُحسب من سعر جرام عيار 24 بنسبة 14/24، وهو الرقم نفسه الظاهر في جدول الأسعار في هذا الموقع.' },
    { question: 'كيف أحسب قيمة ذهب أريد بيعه للمحل؟', answer: 'حوّل الحاسبة إلى البيع، واختر العيار المدموغ على القطعة (مثل 875 لعيار 21 و750 لعيار 18)، وأدخل وزن الذهب الصافي بالجرام بدون الفصوص. الناتج هو المبلغ المرجعي الذي يدفعه المحل بالوزن، والمصنعية المدفوعة عند الشراء لا تُسترد.' },
  ],
};
