// City pages (AR + EN): one data module, rendered by src/components/CityPage.astro via
// src/pages/[city].astro and src/pages/en/[city].astro.
//
// RULES for this file:
// - NO price figures anywhere (titles, meta, body, FAQ). Every price on a city page is a
//   <Price> / data-p cell rendered by the component.
// - Souks / markets: only the names cross-verified on 2026-12-29 from several market
//   guides (see the P0 brief). No opening hours, no shop counts, no invented names.
// - Each city's text is written for that city's market (its character, buyer tips and
//   FAQs differ), not a find-and-replace of one template.
//
// Shared wording that is genuinely identical in every city (why the raw price is the same,
// the invoice / hallmark checklist) lives in CityPage.astro, not here.

export const CITIES = [
  {
    slug: 'riyadh',
    name: { ar: 'الرياض', en: 'Riyadh' },
    ar: {
      title: 'سعر الذهب اليوم في الرياض | عيار 21 و24 بالريال',
      description: 'سعر الذهب اليوم في الرياض بالريال: جرام عيار 24 و22 و21 و18 و14 بيع وشراء، مع أسواق الذهب في الرياض مثل سوق طيبة والثميري والبطحاء ونصائح المصنعية.',
      crumb: 'سعر الذهب في الرياض',
      intro: 'الرياض أوسع أسواق الذهب في المملكة من حيث التنوّع: من محلات الأسواق الشعبية القديمة في وسط المدينة إلى معارض العلامات التجارية في العليا والتحلية وفروع المجمعات التجارية. هذا التنوّع يعني خيارات كثيرة لشبكة العروس والأطقم الكاملة، لكنه يعني أيضاً أن الفرق في المصنعية بين محل وآخر في العاصمة قد يكون واسعاً للقطعة نفسها تقريباً.',
      character: [
        'في وسط الرياض القديم، حول البطحاء والديرة وسوق الثميري، تغلب القطع العملية: السلاسل والأساور السادة والجنيهات عيار 21، وغالباً تكون المصنعية فيها أقل لأن التصميم أبسط وتكاليف المحل أخف. أما سوق طيبة على طريق الملك فهد في حي المروج فيجمع عدداً كبيراً من محلات الذهب في مكان واحد، وهو مناسب لمن يريد مقارنة الأسعار بين محلات متجاورة في زيارة واحدة.',
        'في المقابل، تعرض محلات العليا والتحلية وفروع المجمعات تصاميم العلامات التجارية والأطقم المرصعة، وتكون المصنعية فيها أعلى عادةً لأنها تشمل التصميم واسم العلامة وتكلفة الموقع. هذا الفرق لا يُسترد عند إعادة البيع، فالمحل يشتري منك على وزن الذهب الصافي فقط.',
      ],
      souks: [
        { name: 'سوق طيبة', note: 'طريق الملك فهد، حي المروج: محلات ذهب متجاورة كثيرة، مناسب للمقارنة السريعة.' },
        { name: 'سوق الثميري', note: 'من الأسواق التقليدية في وسط الرياض، يغلب عليه الذهب العملي والقطع السادة.' },
        { name: 'البطحاء والديرة', note: 'الأحياء المركزية القديمة، محلات شعبية وجنيهات وسلاسل.' },
        { name: 'معارض العليا والتحلية', note: 'معارض العلامات التجارية والأطقم المرصعة وشبكات العروس.' },
        { name: 'فروع المجمعات التجارية', note: 'فروع سلاسل المجوهرات داخل المولات، تصاميم حديثة ومصنعية أعلى عادةً.' },
      ],
      making: [
        'عند شراء شبكة عروس أو طقم كامل، اطلب المصنعية مفصّلة لكل قطعة (وزن القطعة × مصنعية الجرام) بدلاً من رقم إجمالي واحد للطقم، فهكذا يسهل مقارنة العرض بمحل آخر.',
        'قارن القطعة نفسها بالوزن نفسه في سوق طيبة أو الثميري وفي أحد معارض العليا قبل أن تقرر؛ إذا كان الفرق كله في المصنعية فأنت تدفع مقابل التصميم والعلامة، فقرّر إن كان ذلك يستحق.',
        'في المعارض ذات العلامات التجارية قد تكون المصنعية محسوبة على القطعة لا على الجرام؛ اطلب تحويلها إلى مصنعية للجرام حتى تقارنها بالمحلات الأخرى.',
      ],
      faq: [
        { question: 'أين أشتري الذهب في الرياض؟', answer: 'من أشهر أماكن شراء الذهب في الرياض سوق طيبة على طريق الملك فهد في حي المروج، وسوق الثميري ومحلات البطحاء والديرة في وسط المدينة القديم، إضافة إلى معارض العليا والتحلية وفروع المجمعات التجارية. الأسواق التقليدية تناسب القطع السادة والجنيهات، والمعارض تناسب التصاميم الحديثة والأطقم.' },
        { question: 'هل سعر الذهب في الرياض أعلى من جدة أو الدمام؟', answer: 'لا. سعر جرام الذهب الخام واحد في الرياض وجدة والدمام وبقية المدن، لأنه يُحسب من سعر الأونصة العالمي وسعر صرف الريال الثابت مقابل الدولار. ما يختلف هو المصنعية وهامش المحل، وهي تختلف داخل الرياض نفسها من سوق إلى آخر أكثر مما تختلف بين مدينة وأخرى.' },
        { question: 'لماذا تختلف المصنعية بين سوق طيبة ومعارض العليا؟', answer: 'لأن المصنعية تشمل أجرة التصنيع والتصميم وتكلفة المحل واسم العلامة التجارية. محلات الأسواق التقليدية تبيع غالباً تصاميم أبسط بتكاليف تشغيل أقل، بينما تضيف المعارض الكبرى قيمة التصميم والعلامة والموقع. سعر الذهب الخام نفسه لا يتغير بين المكانين.' },
        { question: 'ماذا أراجع عند شراء شبكة العروس في الرياض؟', answer: 'اطلب فاتورة ضريبية تذكر وزن كل قطعة وعيارها ومصنعيتها منفصلة، واسأل عن وزن الفصوص والأحجار وهل يُخصم عند إعادة البيع، وتأكد من ختم العيار على كل قطعة. وقارن سعر الجرام الخام في الفاتورة بالسعر المعروض في هذه الصفحة يوم الشراء.' },
      ],
      linkNote: 'سوق طيبة والثميري والبطحاء ومعارض العليا',
    },
    en: {
      title: 'Gold Price in Riyadh Today | 21K and 24K per Gram in SAR',
      description: 'Gold price in Riyadh today in SAR: 24K, 22K, 21K, 18K and 14K per gram, buy and sell, plus where to buy gold in Riyadh (Souq Taiba, Al-Thumairi, Al-Batha) and making-charge tips.',
      crumb: 'Gold price in Riyadh',
      intro: 'Riyadh has the widest range of gold sellers in the Kingdom, from the old popular souks in the city centre to branded showrooms on Olaya and Tahlia streets and jewellery chains inside the malls. That range is good news if you are shopping for a bridal set, but it also means the making charge on two similar pieces can differ a lot from one Riyadh shop to the next.',
      character: [
        'In the old centre around Al-Batha, Al-Deira and Souq Al-Thumairi, most shops sell practical pieces: plain chains, bangles and 21K gold pounds, usually with lower making charges because the designs are simpler and the shops cost less to run. Souq Taiba on King Fahd Road in Al Muruj brings a large number of gold shops together under one roof, which makes it the easiest place in the capital to compare offers side by side in one visit.',
        'The Olaya and Tahlia showrooms and the mall branches focus on branded designs, stone-set pieces and full bridal sets. Their making charge is normally higher because it covers the design, the brand name and the location. None of that is paid back when you sell: a shop buys gold back on its net gold weight only.',
      ],
      souks: [
        { name: 'Souq Taiba', note: 'King Fahd Road, Al Muruj district: many gold shops next to each other, good for quick comparison.' },
        { name: 'Souq Al-Thumairi', note: 'A traditional souk in central Riyadh, mostly practical and plain gold.' },
        { name: 'Al-Batha and Al-Deira', note: 'The old central districts: popular shops, gold pounds and chains.' },
        { name: 'Olaya and Tahlia showrooms', note: 'Branded showrooms, stone-set jewellery and bridal sets.' },
        { name: 'Mall branches', note: 'Jewellery chain branches inside malls, modern designs and usually a higher making charge.' },
      ],
      making: [
        'For a bridal set or a full jewellery set, ask for the making charge itemised per piece (piece weight × making per gram) instead of one total for the whole set, so you can compare the offer with another shop.',
        'Price the same piece at the same weight in Souq Taiba or Al-Thumairi and in an Olaya showroom before you decide. If the whole difference is in the making charge, you are paying for design and brand, so decide whether that is worth it to you.',
        'Branded showrooms sometimes quote making per piece rather than per gram. Ask them to convert it to a per-gram figure so you can compare it with other shops.',
      ],
      faq: [
        { question: 'Where can I buy gold in Riyadh?', answer: 'Well-known places to buy gold in Riyadh include Souq Taiba on King Fahd Road in Al Muruj, Souq Al-Thumairi and the shops of Al-Batha and Al-Deira in the old city centre, and the showrooms on Olaya and Tahlia streets and in the malls. The traditional souks suit plain pieces and gold pounds; the showrooms suit modern designs and full sets.' },
        { question: 'Is gold more expensive in Riyadh than in Jeddah or Dammam?', answer: 'No. The raw price of a gram of gold is the same in Riyadh, Jeddah, Dammam and every other Saudi city, because it is calculated from the international ounce price and the fixed riyal-dollar exchange rate. What differs is the making charge and the shop margin, and inside Riyadh those vary more from souk to showroom than they do between cities.' },
        { question: 'Why is the making charge higher in Olaya showrooms than in Souq Taiba?', answer: 'The making charge covers workmanship, design, shop costs and the brand name. Traditional souk shops mostly sell simpler designs with lower running costs, while large showrooms add the value of the design, the brand and the location. The raw gold price itself is the same in both places.' },
        { question: 'What should I check when buying a bridal gold set in Riyadh?', answer: 'Ask for a VAT invoice that lists the weight, karat and making charge of every piece separately, ask how much of the weight is stones and whether it is deducted when you sell, and check the karat hallmark on each piece. Then compare the raw gram price on the invoice with the price on this page on the day you buy.' },
      ],
      linkNote: 'Souq Taiba, Al-Thumairi, Al-Batha, Olaya showrooms',
    },
  },
  {
    slug: 'jeddah',
    name: { ar: 'جدة', en: 'Jeddah' },
    ar: {
      title: 'سعر الذهب اليوم في جدة | عيار 21 و24 بالريال',
      description: 'سعر الذهب اليوم في جدة بالريال: جرام عيار 24 و22 و21 و18 و14 بيع وشراء، مع أسواق الذهب في جدة مثل سوق البلد وسوق العلوي وسوق اليمامة ونصائح المصنعية.',
      crumb: 'سعر الذهب في جدة',
      intro: 'سوق الذهب في جدة له طابع حجازي واضح: محلات متلاصقة في المنطقة التاريخية تعرض التصاميم التقليدية جنباً إلى جنب مع المعارض الحديثة في المجمعات التجارية. ولأن جدة بوابة الحجاج والمعتمرين القادمين عبر مطار الملك عبدالعزيز الدولي، يجمع السوق بين أهل المدينة والزوار الذين يشترون الذهب قبل سفرهم.',
      character: [
        'في جدة التاريخية (البلد)، المسجلة في قائمة التراث العالمي لليونسكو، يمتد سوق الذهب بين الأزقة القديمة، ومنه سوق العلوي المعروف. المحلات هنا متجاورة على الشارع نفسه، والمنافسة بينها مباشرة، فيسهل على المشتري أن يسأل عدة محلات عن القطعة نفسها خلال دقائق.',
        'تشتهر جدة بالتصاميم الحجازية التقليدية والقطع المشغولة يدوياً، وهذه تحمل غالباً مصنعية أعلى من القطع السادة لأنها تتطلب عملاً أكثر. وإلى جانب البلد، يقصد المشترون سوق اليمامة للذهب في منطقة الكندرة، ومحلات الذهب في حي الصفا، والمجمعات التجارية الحديثة التي تضم فروع سلاسل المجوهرات.',
      ],
      souks: [
        { name: 'سوق الذهب في البلد (جدة التاريخية)', note: 'في المنطقة التاريخية المسجلة لدى اليونسكو، محلات متلاصقة ومنافسة مباشرة.' },
        { name: 'سوق العلوي', note: 'من أسواق البلد القديمة المعروفة، يجمع الذهب مع الأسواق الشعبية.' },
        { name: 'سوق اليمامة للذهب (الكندرة)', note: 'سوق ذهب معروف خارج المنطقة التاريخية.' },
        { name: 'محلات الذهب في حي الصفا', note: 'محلات أحياء سكنية يقصدها أهل شمال ووسط جدة.' },
        { name: 'المجمعات التجارية الحديثة', note: 'فروع العلامات التجارية والتصاميم العصرية.' },
      ],
      making: [
        'استفد من تلاصق المحلات في البلد: اسأل ثلاثة محلات متجاورة على الأقل عن مصنعية الجرام لقطعة بالوزن والعيار نفسيهما، فالمنافسة على الشارع نفسه تجعل التفاوض على المصنعية أسهل.',
        'القطع الحجازية المشغولة يدوياً تستحق مصنعيتها إذا كنت تشتري التصميم للزينة أو الإهداء، أما إذا كان هدفك الادخار فالقطع السادة أو الجنيهات أفضل لأن المصنعية لا تُسترد عند البيع.',
        'إذا كنت زائراً تشتري قبل السفر، حدّد الوزن والعيار الذي تريده مسبقاً، واحتفظ بالفاتورة الضريبية التي توضح الوزن والعيار والمصنعية.',
      ],
      faq: [
        { question: 'أين يقع سوق الذهب في جدة؟', answer: 'أشهر سوق للذهب في جدة هو سوق الذهب في البلد داخل جدة التاريخية، ومنه سوق العلوي. وتوجد كذلك أسواق ومحلات أخرى مثل سوق اليمامة للذهب في الكندرة ومحلات حي الصفا، إضافة إلى فروع المجوهرات في المجمعات التجارية الحديثة.' },
        { question: 'هل الذهب في سوق البلد أرخص من المولات؟', answer: 'سعر الذهب الخام واحد في الحالتين. الفرق في المصنعية وهامش المحل: محلات البلد متجاورة ومنافستها مباشرة، فيسهل فيها مقارنة العروض والتفاوض على المصنعية، بينما تضيف معارض المولات غالباً قيمة العلامة والموقع. قارن القطعة نفسها بالوزن نفسه قبل الحكم.' },
        { question: 'هل التصاميم الحجازية التقليدية تخسر عند إعادة البيع؟', answer: 'عند إعادة البيع يدفع المحل قيمة وزن الذهب الصافي بسعر البيع اليومي، ولا يدفع مقابل المصنعية أو التصميم. لذلك فالقطع المشغولة يدوياً ذات المصنعية العالية تُشترى للزينة والإهداء أكثر من الادخار.' },
        { question: 'هل سعر الذهب في جدة مختلف عن مكة أو الرياض؟', answer: 'لا، سعر جرام الذهب الخام واحد في جميع مدن المملكة لأنه مرتبط بسعر الأونصة العالمي وسعر الصرف الثابت. يمكنك استخدام الأسعار في هذه الصفحة مرجعاً لأي محل في جدة أو غيرها.' },
      ],
      linkNote: 'سوق البلد والعلوي واليمامة والصفا',
    },
    en: {
      title: 'Gold Price in Jeddah Today | 21K and 24K per Gram in SAR',
      description: 'Gold price in Jeddah today in SAR: 24K, 22K, 21K, 18K and 14K per gram, buy and sell, plus Jeddah gold markets (Al-Balad, Souq Al-Alawi, Yamama) and making-charge tips.',
      crumb: 'Gold price in Jeddah',
      intro: "Jeddah's gold trade has a strong Hijazi character: tightly packed shops in the historic district selling traditional designs, alongside modern showrooms in the city's malls. As the gateway for pilgrims who land at King Abdulaziz International Airport, Jeddah serves both residents and visitors buying gold before they travel on or fly home.",
      character: [
        'In historic Jeddah (Al-Balad), a UNESCO World Heritage site, the gold market runs through the old lanes and includes the well-known Souq Al-Alawi. Shops sit side by side on the same streets and compete directly, so a buyer can ask several of them about the same piece within a few minutes.',
        'Jeddah is known for traditional Hijazi designs and handcrafted pieces, which usually carry a higher making charge than plain gold because they take more work. Beyond Al-Balad, buyers also head to the Yamama gold market in the Kandara area, the gold shops of Al-Safa district and the modern mall complexes with jewellery chain branches.',
      ],
      souks: [
        { name: 'Al-Balad gold market (historic Jeddah)', note: 'Inside the UNESCO-listed old town: shops side by side, direct competition.' },
        { name: 'Souq Al-Alawi', note: 'One of the best-known old souks of Al-Balad, gold among traditional market stalls.' },
        { name: 'Yamama gold market (Kandara)', note: 'An established gold market outside the historic district.' },
        { name: 'Al-Safa gold shops', note: 'Neighbourhood gold shops used by residents of north and central Jeddah.' },
        { name: 'Modern mall complexes', note: 'Branded jewellery branches and contemporary designs.' },
      ],
      making: [
        'Use the fact that Al-Balad shops are next to each other: ask at least three neighbouring shops for their making charge per gram on a piece of the same weight and karat. Same-street competition makes the making charge easier to negotiate.',
        'Handcrafted Hijazi pieces are worth their making charge if you are buying the design to wear or give. If your aim is saving, plain pieces or gold pounds are the better choice, because the making charge is not paid back when you sell.',
        'If you are a visitor buying before a flight, decide the weight and karat you want in advance, and keep the VAT invoice showing weight, karat and making charge.',
      ],
      faq: [
        { question: 'Where is the gold souq in Jeddah?', answer: "Jeddah's best-known gold souq is the Al-Balad gold market in historic Jeddah, including Souq Al-Alawi. Other options include the Yamama gold market in Kandara, the gold shops of Al-Safa district, and the jewellery branches in the city's modern malls." },
        { question: 'Is gold cheaper in Al-Balad than in the malls?', answer: 'The raw gold price is the same in both. The difference is the making charge and the shop margin: Al-Balad shops are packed together and compete directly, which makes comparing and negotiating the making charge easier, while mall showrooms usually add brand and location value. Compare the same piece at the same weight before deciding.' },
        { question: 'Do traditional Hijazi designs lose value when resold?', answer: 'When you sell, a shop pays for the net gold weight at that day\'s selling price and does not pay for the making charge or the design. Handcrafted pieces with a high making charge are therefore better bought to wear or give than as savings.' },
        { question: 'Is the gold price in Jeddah different from Makkah or Riyadh?', answer: 'No. The raw price per gram is the same in every Saudi city because it is tied to the international ounce price and the fixed exchange rate. You can use the prices on this page as a reference for any shop in Jeddah or elsewhere.' },
      ],
      linkNote: 'Al-Balad, Souq Al-Alawi, Yamama, Al-Safa',
    },
  },
  {
    slug: 'dammam',
    name: { ar: 'الدمام', en: 'Dammam' },
    ar: {
      title: 'سعر الذهب اليوم في الدمام | عيار 21 و22 و24 بالريال',
      description: 'سعر الذهب اليوم في الدمام بالريال: جرام عيار 24 و22 و21 و18 و14 بيع وشراء، مع أسواق الذهب في الدمام مثل سوق الحب والحياة بلازا ونصائح شراء عيار 22.',
      crumb: 'سعر الذهب في الدمام',
      intro: 'سوق الذهب في الدمام والمنطقة الشرقية قريب في ذوقه من أسواق الخليج: يكثر فيه الطلب على المشغولات الخليجية والبحرينية الطابع وعلى عيار 22، إلى جانب عيار 21 المعتاد في المملكة. ويقارن كثير من المشترين في المنطقة بين محلات الدمام ومحلات الخبر وسوق الذهب في الثقبة القريبة قبل الشراء.',
      character: [
        'سوق الحب من الأسواق الشعبية التاريخية في الدمام، ويقصده من يبحث عن الذهب العملي والقطع التقليدية بعيداً عن المعارض الكبيرة. أما الحياة بلازا على شارع الملك سعود فيضم محلات ذهب في مجمع واحد، وتنتشر فروع المجوهرات كذلك في المجمعات التجارية الحديثة.',
        'تتميز الشرقية بمنافسة واضحة في السبائك والسلاسل السادة، وهي قطع تكون مصنعيتها منخفضة نسبياً ويُقارن سعرها بسهولة. ويُعد عيار 22 (نقاء 91.7%، ختم 916) شائعاً في المشغولات الخليجية، فانتبه أن سعره يختلف عن عيار 21 في الجدول.',
      ],
      souks: [
        { name: 'سوق الحب', note: 'سوق شعبي تاريخي في الدمام، ذهب عملي وقطع تقليدية.' },
        { name: 'الحياة بلازا (شارع الملك سعود)', note: 'محلات ذهب ومجوهرات في مجمع واحد.' },
        { name: 'فروع المجمعات التجارية', note: 'معارض المجوهرات الحديثة داخل المولات.' },
        { name: 'سوق الذهب في الخبر والثقبة (قريب)', note: 'يقارن به كثير من مشتري المنطقة الشرقية قبل الشراء.' },
      ],
      making: [
        'إذا اشتريت قطعة عيار 22، تأكد من ختم 916 على القطعة ومن ذكر العيار 22 في الفاتورة، وقارن سعر الجرام بصف عيار 22 في الجدول لا بصف عيار 21.',
        'في السلاسل والأساور السادة تكون المصنعية للجرام منخفضة والمنافسة عالية؛ اطلب رقم المصنعية للجرام صراحةً وقارنه بين محلين أو ثلاثة، فالفرق هنا يصنعه المحل لا سعر الذهب.',
        'استخدم هذه الصفحة مرجعاً واحداً إذا قارنت في اليوم نفسه بين محل في الدمام وآخر في الخبر أو الثقبة: سعر الذهب الخام لن يختلف، فكل فرق تراه هو مصنعية أو هامش.',
      ],
      faq: [
        { question: 'أين أشتري الذهب في الدمام؟', answer: 'من أماكن شراء الذهب في الدمام سوق الحب الشعبي التاريخي، والحياة بلازا على شارع الملك سعود، وفروع المجوهرات في المجمعات التجارية. ويقارن كثير من المشترين كذلك بمحلات الخبر وسوق الذهب في الثقبة القريبة.' },
        { question: 'لماذا ينتشر عيار 22 في الدمام والمنطقة الشرقية؟', answer: 'لأن ذوق المنطقة الشرقية قريب من أسواق الخليج المجاورة، وعيار 22 (نقاء 91.7% وختمه 916) شائع في المشغولات الخليجية والبحرينية الطابع. يُحسب سعره بالطريقة نفسها: سعر عيار 24 مضروباً في 22 ÷ 24.' },
        { question: 'هل سعر الذهب في الدمام يختلف عن الخبر؟', answer: 'لا، سعر جرام الذهب الخام واحد في الدمام والخبر وبقية المدن لأنه يُحسب من سعر الأونصة العالمي وسعر الصرف الثابت. الاختلاف بين محل وآخر يأتي من المصنعية وهامش المحل.' },
        { question: 'هل سبائك الذهب في الدمام معفاة من الضريبة؟', answer: 'سبائك الذهب الاستثمارية التي لا يقل نقاؤها عن 99%، مثل سبائك عيار 24، تخضع لنسبة الصفر في ضريبة القيمة المضافة في أي مدينة بالمملكة. أما المشغولات والجنيهات عيار 21 فتُطبق عليها الضريبة على إجمالي الفاتورة.' },
      ],
      linkNote: 'سوق الحب والحياة بلازا، وعيار 22 الخليجي',
    },
    en: {
      title: 'Gold Price in Dammam Today | 21K, 22K and 24K in SAR',
      description: 'Gold price in Dammam today in SAR: 24K, 22K, 21K, 18K and 14K per gram, buy and sell, plus Dammam gold markets (Souq Al-Hub, Al-Hayat Plaza) and tips for buying 22K gold.',
      crumb: 'Gold price in Dammam',
      intro: "The gold market in Dammam and the Eastern Province leans towards Gulf taste: there is strong demand for Gulf and Bahraini-style jewellery and for 22K gold, alongside the 21K that dominates elsewhere in the Kingdom. Many Eastern Province buyers also compare Dammam's shops with Al-Khobar and the nearby Al-Thuqbah gold souq before they buy.",
      character: [
        "Souq Al-Hub is one of Dammam's historic popular markets, where buyers look for practical gold and traditional pieces away from the big showrooms. Al-Hayat Plaza on King Saud Street groups gold shops in one complex, and jewellery chains have branches in the city's modern malls.",
        'The Eastern Province sees clear competition on bars and plain chains, pieces with a relatively low making charge whose price is easy to compare. 22K gold (91.7% pure, hallmarked 916) is common in Gulf-style jewellery, so remember that its price is different from the 21K row in the table.',
      ],
      souks: [
        { name: 'Souq Al-Hub', note: 'A historic popular market in Dammam: practical gold and traditional pieces.' },
        { name: 'Al-Hayat Plaza (King Saud Street)', note: 'Gold and jewellery shops in one complex.' },
        { name: 'Mall branches', note: 'Modern jewellery showrooms inside the malls.' },
        { name: 'Al-Khobar and Al-Thuqbah gold souq (nearby)', note: 'Often compared by Eastern Province buyers before they buy.' },
      ],
      making: [
        'If you buy a 22K piece, check for the 916 hallmark and that the invoice states 22K, and compare the gram price with the 22K row of the table, not the 21K row.',
        'On plain chains and bangles the making charge per gram is low and competition is high. Ask for the per-gram making charge explicitly and compare two or three shops: here the difference comes from the shop, not from the gold price.',
        'Use this page as your single reference when you compare a Dammam shop with one in Al-Khobar or Al-Thuqbah on the same day. The raw gold price will not differ, so any gap you see is making charge or margin.',
      ],
      faq: [
        { question: 'Where can I buy gold in Dammam?', answer: 'Places to buy gold in Dammam include the historic popular market Souq Al-Hub, Al-Hayat Plaza on King Saud Street, and jewellery branches in the malls. Many buyers also compare with shops in Al-Khobar and the nearby Al-Thuqbah gold souq.' },
        { question: 'Why is 22K gold so common in Dammam and the Eastern Province?', answer: 'Eastern Province taste is close to the neighbouring Gulf markets, and 22K (91.7% pure, hallmarked 916) is common in Gulf and Bahraini-style jewellery. Its price is calculated the same way as the other karats: the 24K price multiplied by 22 ÷ 24.' },
        { question: 'Is the gold price in Dammam different from Al-Khobar?', answer: 'No. The raw price per gram is the same in Dammam, Al-Khobar and every other city because it comes from the international ounce price and the fixed exchange rate. Differences between shops come from the making charge and the shop margin.' },
        { question: 'Are gold bars VAT-free in Dammam?', answer: 'Investment gold bars of at least 99% purity, such as 24K bars, are zero-rated for VAT in every Saudi city. Jewellery and 21K gold pounds carry VAT on the full invoice.' },
      ],
      linkNote: 'Souq Al-Hub, Al-Hayat Plaza, 22K Gulf gold',
    },
  },
  {
    slug: 'makkah',
    name: { ar: 'مكة المكرمة', en: 'Makkah' },
    short: { ar: 'مكة', en: 'Makkah' },
    ar: {
      title: 'سعر الذهب اليوم في مكة المكرمة | عيار 21 و24 بالريال',
      description: 'سعر الذهب اليوم في مكة المكرمة بالريال: جرام عيار 24 و22 و21 و18 و14 بيع وشراء، مع أسواق الذهب في مكة مثل العزيزية والعتيبية وشارع المنصور ونصائح شراء الهدايا.',
      crumb: 'سعر الذهب في مكة المكرمة',
      intro: 'سوق الذهب في مكة المكرمة يعيش على حركة الحجاج والمعتمرين طوال العام، لا في موسم الحج وحده. يغلب على المشترين هنا طلب الهدايا: قطع خفيفة الوزن، خواتم وأقراط وسلاسل صغيرة، يحملها الزائر إلى أهله. ولهذا يختلف أسلوب الشراء الذكي في مكة عن غيرها من المدن.',
      character: [
        'في المنطقة المركزية المحيطة بالمسجد الحرام، ومنها أبراج البيت (برج الساعة) والمحلات القريبة منها، يدفع المشتري عادةً مقابل الموقع والراحة، فتكون المصنعية أعلى في كثير من الأحيان. أما أسواق العزيزية وسوق العتيبية ومحلات شارع المنصور فهي أبعد قليلاً عن الحرم ويقصدها أهل مكة كذلك، وغالباً ما تُعرض فيها القطع نفسها بمصنعية أقل.',
        'في القطع الخفيفة تشكّل المصنعية جزءاً كبيراً من السعر النهائي، لأن قيمة الذهب نفسه صغيرة. لذلك يصنع فرق المصنعية بين محل وآخر فرقاً ملموساً في هدية صغيرة، أكثر مما يصنعه في قطعة ثقيلة.',
      ],
      souks: [
        { name: 'أسواق العزيزية', note: 'أسواق يقصدها أهل مكة والزوار، بعيدة نسبياً عن زحام المنطقة المركزية.' },
        { name: 'سوق العتيبية', note: 'من أسواق مكة الشعبية المعروفة.' },
        { name: 'محلات شارع المنصور', note: 'محلات ذهب على أحد الشوارع التجارية في مكة.' },
        { name: 'أبراج البيت (برج الساعة) والمنطقة المركزية', note: 'محلات قريبة من المسجد الحرام، مريحة للزائر وتكلفة موقعها أعلى.' },
      ],
      making: [
        'في الهدايا الخفيفة اسأل عن المصنعية للقطعة ثم اقسمها على وزنها لتعرف مصنعية الجرام الحقيقية؛ أحياناً تكون مصنعية قطعة صغيرة أعلى بكثير للجرام من قطعة أثقل.',
        'إن كان لديك وقت، قارن القطعة نفسها في المنطقة المركزية وفي العزيزية أو العتيبية؛ سعر الذهب الخام واحد، والفرق كله مصنعية وموقع.',
        'اطلب وزن القطعة على الميزان أمامك، واحتفظ بالفاتورة الضريبية التي تذكر الوزن والعيار والمصنعية منفصلة؛ ستحتاجها إن أردت بيع القطعة أو استبدالها لاحقاً.',
      ],
      faq: [
        { question: 'أين أشتري الذهب في مكة المكرمة؟', answer: 'من أماكن شراء الذهب في مكة المكرمة أسواق العزيزية وسوق العتيبية ومحلات شارع المنصور، إضافة إلى محلات أبراج البيت (برج الساعة) والمنطقة المركزية القريبة من المسجد الحرام. المحلات المركزية أقرب للزائر، والأسواق الأبعد قليلاً تُعرض فيها غالباً القطع نفسها بمصنعية أقل.' },
        { question: 'هل الذهب قرب الحرم أغلى؟', answer: 'سعر جرام الذهب الخام نفسه لا يتغير، فهو واحد في كل مدن المملكة. لكن المحلات في المواقع المركزية القريبة من الحرم تحمل تكاليف موقع أعلى، فقد تكون المصنعية فيها أعلى. قارن المصنعية للجرام قبل الشراء.' },
        { question: 'هل يرتفع سعر الذهب في مكة في موسم الحج؟', answer: 'سعر الذهب الخام يتبع سعر الأونصة العالمي وسعر الصرف الثابت، ولا يرتفع بسبب الموسم. ما قد يتغير في المواسم هو الزحام ومرونة المحل في التفاوض على المصنعية، لذلك يبقى سعر هذه الصفحة مرجعاً ثابتاً للمقارنة.' },
        { question: 'ماذا أراجع عند شراء هدية ذهب صغيرة في مكة؟', answer: 'تأكد من ختم العيار على القطعة، واطلب وزنها على الميزان، واحسب مصنعية الجرام الحقيقية بقسمة مصنعية القطعة على وزنها، واطلب فاتورة ضريبية تذكر الوزن والعيار والمصنعية منفصلة.' },
      ],
      linkNote: 'العزيزية والعتيبية وشارع المنصور وأبراج البيت',
    },
    en: {
      title: 'Gold Price in Makkah Today | 21K and 24K per Gram in SAR',
      description: 'Gold price in Makkah today in SAR: 24K, 22K, 21K, 18K and 14K per gram, buy and sell, plus Makkah gold markets (Al-Aziziyah, Al-Otaibiya, Al-Mansour Street) and gift-buying tips.',
      crumb: 'Gold price in Makkah',
      intro: "Makkah's gold market runs on pilgrims and Umrah visitors all year round, not only in the Hajj season. Much of the buying here is for gifts: lightweight rings, earrings and small chains that visitors take home to their families. That changes what smart buying looks like in Makkah compared with other cities.",
      character: [
        'In the central area around the Grand Mosque, including Abraj Al-Bait (the Clock Tower) and the shops nearby, buyers usually pay for location and convenience, and the making charge is often higher. The Al-Aziziyah markets, Al-Otaibiya market and the shops of Al-Mansour Street are a little further from the Haram, are used by Makkah residents as well, and often offer the same kind of pieces with a lower making charge.',
        'On lightweight pieces the making charge is a large part of the final price, because the gold itself is worth relatively little. A difference in making charge between two shops therefore matters more on a small gift than on a heavy piece.',
      ],
      souks: [
        { name: 'Al-Aziziyah markets', note: 'Used by residents and visitors, away from the crowds of the central area.' },
        { name: 'Al-Otaibiya market', note: 'One of Makkah\'s well-known popular markets.' },
        { name: 'Al-Mansour Street shops', note: 'Gold shops on one of Makkah\'s commercial streets.' },
        { name: 'Abraj Al-Bait (Clock Tower) and the central area', note: 'Shops close to the Grand Mosque: convenient for visitors, with higher location costs.' },
      ],
      making: [
        'For lightweight gifts, ask for the making charge on the piece and divide it by the weight to see the real making charge per gram. A small piece can carry a much higher per-gram making charge than a heavier one.',
        'If you have time, compare the same piece in the central area and in Al-Aziziyah or Al-Otaibiya. The raw gold price is the same; the whole difference is making charge and location.',
        'Ask for the piece to be weighed in front of you, and keep the VAT invoice showing weight, karat and making charge separately. You will need it if you want to sell or exchange the piece later.',
      ],
      faq: [
        { question: 'Where can I buy gold in Makkah?', answer: 'Places to buy gold in Makkah include the Al-Aziziyah markets, Al-Otaibiya market and the shops of Al-Mansour Street, as well as the shops in Abraj Al-Bait (the Clock Tower) and the central area near the Grand Mosque. Central shops are the most convenient for visitors; the markets a little further out often sell similar pieces with a lower making charge.' },
        { question: 'Is gold more expensive near the Haram?', answer: 'The raw price of a gram of gold does not change: it is the same in every Saudi city. Shops in central locations near the Haram carry higher location costs, though, so their making charge may be higher. Compare the making charge per gram before you buy.' },
        { question: 'Does the gold price in Makkah go up during Hajj?', answer: 'The raw gold price follows the international ounce price and the fixed exchange rate, so it does not rise because of the season. What can change in busy seasons is the crowding and how flexible shops are on the making charge, which is why the price on this page stays a fixed reference for comparison.' },
        { question: 'What should I check when buying a small gold gift in Makkah?', answer: 'Check the karat hallmark on the piece, ask for it to be weighed, work out the real making charge per gram by dividing the making charge on the piece by its weight, and ask for a VAT invoice that lists weight, karat and making charge separately.' },
      ],
      linkNote: 'Al-Aziziyah, Al-Otaibiya, Al-Mansour St, Clock Tower',
    },
  },
  {
    slug: 'madinah',
    name: { ar: 'المدينة المنورة', en: 'Madinah' },
    short: { ar: 'المدينة', en: 'Madinah' },
    ar: {
      title: 'سعر الذهب اليوم في المدينة المنورة | عيار 21 و24 بالريال',
      description: 'سعر الذهب اليوم في المدينة المنورة بالريال: جرام عيار 24 و22 و21 و18 و14 بيع وشراء، مع أسواق الذهب في المدينة مثل سوق بلال وسوق قباء والسوق الدولي ونصائح الشراء.',
      crumb: 'سعر الذهب في المدينة المنورة',
      intro: 'سوق الذهب في المدينة المنورة سوق هدايا للزوار في المقام الأول، إلى جانب أهل المدينة. والخيار فيه واضح بين طرفين: أسواق شعبية تناسب الميزانية المحدودة، ومحلات مركزية قرب المسجد النبوي وفروع في المجمعات التجارية أعلى تكلفة. معرفة هذا الفرق قبل الخروج للتسوق توفّر على المشتري كثيراً.',
      character: [
        'سوق بلال وسوق قباء من الأسواق التي يقصدها من يريد الذهب بميزانية معقولة، وتجد فيهما القطع الصغيرة والهدايا والذهب العملي. ويضم السوق الدولي محلات متنوعة كذلك. أما المحلات في المنطقة المركزية المحيطة بالمسجد النبوي فقريبة من الزائر ومريحة، وتكون مصنعيتها أعلى في الغالب بسبب الموقع، ومثلها فروع المجوهرات في المجمعات التجارية.',
        'كثير من زوار المدينة يشترون هدايا للأطفال أو قطعاً صغيرة للأهل، وهنا يفيد التفكير في العيار: عيار 18 أصلب وأنسب للقطع التي تُلبس يومياً أو للأطفال، وعيار 21 أعلى نقاءً وأقرب لقيمة الذهب عند إعادة البيع.',
      ],
      souks: [
        { name: 'سوق بلال', note: 'سوق شعبي مناسب للميزانية المحدودة والهدايا الصغيرة.' },
        { name: 'سوق قباء', note: 'سوق معروف في منطقة قباء، قطع عملية وهدايا.' },
        { name: 'السوق الدولي', note: 'سوق يضم محلات متنوعة.' },
        { name: 'المنطقة المركزية قرب المسجد النبوي', note: 'محلات قريبة ومريحة للزائر، بمصنعية أعلى غالباً.' },
        { name: 'فروع المجمعات التجارية', note: 'معارض المجوهرات الحديثة والعلامات التجارية.' },
      ],
      making: [
        'حدّد ميزانيتك بالوزن والعيار قبل أن تبدأ (مثلاً: هدية عيار 21 بوزن معيّن)، ثم اطلب من كل محل مصنعية الجرام لهذه القطعة تحديداً، فهذا أسهل من مقارنة أسعار نهائية لقطع مختلفة.',
        'قارن العرض في سوق بلال أو سوق قباء بعرض المحلات المركزية للقطعة نفسها؛ الذهب الخام بالسعر نفسه، والفرق مصنعية وموقع.',
        'لقطع الأطفال اسأل عن عيار 18 إذا كانت القطعة ستُلبس كثيراً، وتذكّر أن سعر جرامه أقل لأن نقاءه 75%.',
      ],
      faq: [
        { question: 'أين أشتري الذهب في المدينة المنورة؟', answer: 'من أماكن شراء الذهب في المدينة المنورة سوق بلال وسوق قباء والسوق الدولي، إضافة إلى المحلات في المنطقة المركزية القريبة من المسجد النبوي وفروع المجوهرات في المجمعات التجارية. الأسواق الشعبية تناسب الميزانية المحدودة، والمحلات المركزية أقرب للزائر.' },
        { question: 'ما الفرق بين الشراء من سوق بلال والشراء قرب المسجد النبوي؟', answer: 'سعر الذهب الخام واحد في المكانين. الفرق في المصنعية وهامش المحل: المحلات المركزية تحمل تكلفة موقع أعلى فتكون مصنعيتها أعلى غالباً، بينما تناسب الأسواق الشعبية مثل سوق بلال من يبحث عن سعر إجمالي أقل للقطعة نفسها.' },
        { question: 'هل عيار 18 مناسب لهدايا الأطفال؟', answer: 'عيار 18 (نقاء 75%) أصلب من عيار 21 لأن نسبة المعادن المضافة فيه أكبر، فيتحمل الاستعمال اليومي أكثر، وسعر جرامه أقل. أما عيار 21 فأعلى نقاءً وقيمته عند إعادة البيع أقرب لقيمة الذهب.' },
        { question: 'هل سعر الذهب في المدينة المنورة مثل مكة؟', answer: 'نعم، سعر جرام الذهب الخام واحد في المدينة المنورة ومكة المكرمة وبقية مدن المملكة، لأنه يُحسب من سعر الأونصة العالمي وسعر الصرف الثابت. ما يختلف هو المصنعية التي يحددها كل محل.' },
      ],
      linkNote: 'سوق بلال وقباء والسوق الدولي والمنطقة المركزية',
    },
    en: {
      title: 'Gold Price in Madinah Today | 21K and 24K per Gram in SAR',
      description: 'Gold price in Madinah today in SAR: 24K, 22K, 21K, 18K and 14K per gram, buy and sell, plus Madinah gold markets (Souq Bilal, Souq Quba, Al-Dawli market) and buying tips.',
      crumb: 'Gold price in Madinah',
      intro: "Madinah's gold market is above all a gift market for visitors, alongside the city's own residents. The choice is between two ends: popular souks that suit a limited budget, and central shops near the Prophet's Mosque and mall branches that cost more. Knowing that difference before you go shopping can save a buyer a good deal.",
      character: [
        "Souq Bilal and Souq Quba are where people go for gold on a sensible budget, with small pieces, gifts and practical gold. Al-Dawli (the International) market has a varied mix of shops too. Shops in the central area around the Prophet's Mosque are close and convenient for visitors, and their making charge is usually higher because of the location, as it is in the mall jewellery branches.",
        'Many visitors to Madinah buy gifts for children or small pieces for family, and the karat matters here: 18K is harder and better suited to pieces worn every day or by children, while 21K is purer and holds more of its gold value when resold.',
      ],
      souks: [
        { name: 'Souq Bilal', note: 'A popular souk suited to a limited budget and small gifts.' },
        { name: 'Souq Quba', note: 'A well-known souk in the Quba area: practical pieces and gifts.' },
        { name: 'Al-Dawli (International) market', note: 'A market with a varied mix of shops.' },
        { name: "Central area near the Prophet's Mosque", note: 'Close and convenient for visitors, usually with a higher making charge.' },
        { name: 'Mall branches', note: 'Modern jewellery showrooms and brands.' },
      ],
      making: [
        'Set your budget as a weight and karat before you start (for example, a 21K gift of a given weight), then ask each shop for its making charge per gram on that piece. That is easier than comparing final prices on different pieces.',
        'Compare the offer in Souq Bilal or Souq Quba with the central shops for the same piece. The raw gold price is identical; the gap is making charge and location.',
        "For children's pieces, ask about 18K if the piece will be worn often, and remember its gram price is lower because it is 75% pure.",
      ],
      faq: [
        { question: 'Where can I buy gold in Madinah?', answer: "Places to buy gold in Madinah include Souq Bilal, Souq Quba and Al-Dawli (the International) market, as well as the shops in the central area near the Prophet's Mosque and jewellery branches in the malls. The popular souks suit a limited budget; the central shops are the most convenient for visitors." },
        { question: "What is the difference between buying in Souq Bilal and near the Prophet's Mosque?", answer: 'The raw gold price is the same in both places. The difference is the making charge and the shop margin: central shops carry higher location costs and usually charge more for making, while popular souks such as Souq Bilal suit buyers looking for a lower total price on the same piece.' },
        { question: "Is 18K gold a good choice for children's gifts?", answer: '18K (75% pure) is harder than 21K because it contains more added metals, so it stands up better to everyday wear, and its gram price is lower. 21K is purer, and its resale value is closer to the value of the gold.' },
        { question: 'Is the gold price in Madinah the same as in Makkah?', answer: 'Yes. The raw price per gram is the same in Madinah, Makkah and every other Saudi city because it is calculated from the international ounce price and the fixed exchange rate. What differs is the making charge each shop sets.' },
      ],
      linkNote: "Souq Bilal, Souq Quba, Al-Dawli market, central area",
    },
  },
];

export const citySlug = (c) => `gold-price-in-${c.slug}`;
export const cityPath = (c, lang = 'ar') => (lang === 'en' ? `/en/${citySlug(c)}/` : `/${citySlug(c)}/`);
/** Short name for link lists ("مكة" / "Makkah"); full name elsewhere. */
export const cityShort = (c, lang = 'ar') => c.short?.[lang] ?? c.name[lang];

/** Every city route, both languages (for _routes.json / _redirects checks). */
export const CITY_PATHS = CITIES.flatMap((c) => [cityPath(c, 'ar'), cityPath(c, 'en')]);

/** hreflang pairs for Layout: { '/gold-price-in-riyadh/': { ar, en }, '/en/gold-price-in-riyadh/': { ar, en } }. */
export const CITY_LANGUAGE_VERSIONS = Object.fromEntries(
  CITIES.flatMap((c) => {
    const v = { ar: cityPath(c, 'ar'), en: cityPath(c, 'en') };
    return [[v.ar, v], [v.en, v]];
  })
);
