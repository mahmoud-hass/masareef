/* كوربس الاختبار — مولّد من القوالب والكلمات، مش جمل مكتوبة بإيد.
   نفس الملف بيشتغل في المتصفح (ChatCorpus) وفي node. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ChatCorpus = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* بيانات عيّنة — أرقام افتراضية للعرض بس، مش بيانات محمود */
  function sampleData() {
    return {
      sample: true,
      today: '2026-12-29', ym: '2026-12',
      months: [
        { ym: '2026-12', label: 'ديسمبر', spent: 6200, income: 9000, cats: { food: 2100, transport: 900, bills: 1500, fun: 600, shop: 1100 } },
        { ym: '2026-11', label: 'نوفمبر', spent: 7100, income: 9000, cats: { food: 2400, transport: 800, bills: 1400 } },
        { ym: '2026-10', label: 'أكتوبر', spent: 6800, income: 9000, cats: { food: 2200, transport: 850 } }
      ],
      daysLeft: 3, debtsThisMonth: 0,
      debts: { owe: 2400, owed: 500 },
      budgets: { food: 2000 }
    };
  }

  var AMOUNTS = [
    { txt: '50', v: 50 }, { txt: '٥٠', v: 50 }, { txt: 'خمسين', v: 50 }, { txt: 'خمسين جنيه', v: 50 },
    { txt: 'مية', v: 100 }, { txt: 'مية وخمسين', v: 150 }, { txt: 'ألف', v: 1000 },
    { txt: 'ألف وخمسميت', v: 1500 }, { txt: 'ميتين', v: 200 }, { txt: 'تلاتة ونص', v: 3.5 },
    { txt: '٣٥', v: 35 }, { txt: 'سبعمية', v: 700 }, { txt: 'تلات آلاف', v: 3000 }, { txt: 'ألفين وخمسمية', v: 2500 }
  ];
  var OUT_VERBS = ['صرفت', 'دفعت', 'اشتريت', 'كلت', 'شربت', 'رحت', 'خدت', 'حجزت', 'ركبت', 'طلعت', 'سددت', 'دفعت'];
  var CATS = [
    { id: 'food', w: ['أكل', 'كشري', 'فطار', 'غدا', 'عشا', 'ساندوتش', 'بيتزا', 'فراخ', 'مطعم', 'عصير'] },
    { id: 'transport', w: ['مواصلات', 'تاكسي', 'مترو', 'أتوبيس', 'بنزين', 'مشوار', 'قطار'] },
    { id: 'market', w: ['ماركت', 'بقالة', 'خضار', 'فاكهة', 'لبن', 'بيض', 'عيش'] },
    { id: 'bills', w: ['فواتير', 'كهربا', 'غاز', 'نت', 'اشتراك', 'باقة', 'رصيد'] },
    { id: 'health', w: ['صحة', 'دوا', 'دكتور', 'صيدلية', 'تحليل', 'عيادة', 'أسنان'] },
    { id: 'fun', w: ['ترفيه', 'سينما', 'فيلم', 'لعبة', 'خروجة', 'حفلة'] },
    { id: 'edu', w: ['تعليم', 'كورس', 'كتاب', 'دورة', 'محاضرة', 'ملازم'] },
    { id: 'maint', w: ['صيانة', 'تصليح', 'ميكانيكي', 'سباك', 'كاوتش', 'زيت'] },
    { id: 'shop', w: ['مشتريات', 'هدوم', 'تيشيرت', 'جزمة', 'شنطة', 'لابتوب', 'سماعة'] },
    { id: 'home', w: ['إيجار', 'أثاث', 'كرسي', 'سجادة', 'صابون'] }
  ];
  var IN_WORDS = [
    { verb: 'قبضت', noun: 'المرتب' }, { verb: 'قبضت', noun: 'الراتب' }, { verb: 'استلمت', noun: 'فلوس' },
    { verb: 'وصلني', noun: 'مبلغ' }, { verb: 'جالي', noun: 'دخل' }
  ];
  var OOS = ['مين رئيس مصر', 'قوللي نكتة', 'إيه أحسن موبايل في السوق', 'مين كسب الماتش امبارح',
    'اكتبلي كود بايثون', 'فسرلي الفيزياء', 'إيه أخبار الطقس', 'مين أحسن دكتور في القاهرة'];

  function gen() {
    var cases = [], i, j, k, a, c;
    /* تسجيل مصروف بفعل */
    for (i = 0; i < OUT_VERBS.length; i++)
      for (j = 0; j < AMOUNTS.length; j++)
        for (k = 0; k < CATS.length; k++) {
          a = AMOUNTS[j]; c = CATS[k];
          cases.push({ group: 'record_out_verb', text: OUT_VERBS[i] + ' ' + a.txt + ' على ' + c.w[0], expect: { intent: 'record_out', amount: a.v, cat: c.id } });
        }
    /* تسجيل من غير فعل */
    var noverb = ['', 'النهاردة ', 'امبارح '];
    for (i = 0; i < noverb.length; i++)
      for (j = 0; j < AMOUNTS.length; j++)
        for (k = 0; k < CATS.length; k++) {
          a = AMOUNTS[j]; c = CATS[k];
          cases.push({ group: 'record_out_noverb', text: (noverb[i] + a.txt + ' ' + c.w[0]).trim(), expect: { intent: 'record_out', amount: a.v, cat: c.id } });
        }
    /* دخل */
    for (i = 0; i < IN_WORDS.length; i++)
      for (j = 0; j < 8; j++) {
        a = AMOUNTS[j];
        cases.push({ group: 'record_in', text: IN_WORDS[i].verb + ' ' + IN_WORDS[i].noun + ' ' + a.txt, expect: { intent: 'record_in', amount: a.v } });
      }
    /* سلف */
    for (j = 0; j < 8; j++) {
      a = AMOUNTS[j];
      cases.push({ group: 'record_lend', text: 'سلفت مصطفى ' + a.txt, expect: { intent: 'record_lend', amount: a.v } });
      cases.push({ group: 'record_borrow', text: 'استلفت من يوسف ' + a.txt, expect: { intent: 'record_borrow', amount: a.v } });
    }
    /* أسئلة */
    var qs = ['صرفت كام الشهر ده', 'صرفت كام', 'كام صرفت الشهر ده', 'قد إيه صرفت الشهر ده'];
    qs.forEach(function (q) { cases.push({ group: 'query_total', text: q, expect: { intent: 'query_total' } }); });
    ['الأكل', 'المواصلات', 'الفواتير', 'الصحة', 'الترفيه'].forEach(function (w) {
      cases.push({ group: 'query_category', text: w + ' صرفت كام', expect: { intent: 'query_category' } });
    });
    cases.push({ group: 'query_left', text: 'فاضل معايا كام', expect: { intent: 'query_left' } });
    cases.push({ group: 'query_left', text: 'باقي معايا كام', expect: { intent: 'query_left' } });
    cases.push({ group: 'query_debt', text: 'عليا ديون قد إيه', expect: { intent: 'query_debt' } });
    /* مقارنة */
    ['قارن الشهر ده باللي فات', 'صرفت أكتر من الشهر اللي فات', 'الشهر اللي فات صرفت أكتر ولا ده'].forEach(function (q) {
      cases.push({ group: 'compare', text: q, expect: { intent: 'compare' } });
    });
    /* سيناريو */
    ['عايز أشتري تليفون', 'عايز أجيب لابتوب', 'محتاج أشتري غسالة', 'ناوي أشتري موبايل'].forEach(function (q) {
      cases.push({ group: 'scenario_buy', text: q, expect: { intent: 'scenario_buy' } });
    });
    cases.push({ group: 'scenario_jameya', text: 'عايز أدخل جمعية', expect: { intent: 'scenario_jameya' } });
    cases.push({ group: 'scenario_bulk', text: 'عايز أجيب حاجات كتير الشهر ده', expect: { intent: 'scenario_bulk' } });
    cases.push({ group: 'scenario_save', text: 'عايز أحوش ٢٠ ألف', expect: { intent: 'scenario_save' } });
    /* كلام صغير */
    ['عامل ايه', 'إيه أخبارك', 'صباح الخير', 'مساء الخير', 'شكراً', 'تصبح على خير', 'إزيك', 'انت مين'].forEach(function (q) {
      cases.push({ group: 'smalltalk', text: q, expect: { intent: 'smalltalk' } });
    });
    /* بره النطاق */
    OOS.forEach(function (q) { cases.push({ group: 'out_of_scope', text: q, expect: { intent: 'out_of_scope' } }); });
    return cases;
  }

  /* عشرين جملة مكتوبة بإيد — اللي في التصميم */
  function hand() {
    return [
      { text: 'صرفت ٥٠ جنيه أكل النهاردة', expect: { intent: 'record_out', amount: 50, cat: 'food' } },
      { text: 'اكلت كشري بـ٤٥', expect: { intent: 'record_out', amount: 45, cat: 'food' } },
      { text: 'تاكسي ٣٥', expect: { intent: 'record_out', amount: 35, cat: 'transport' } },
      { text: 'دفعت الكهربا ٢٤٠', expect: { intent: 'record_out', amount: 240, cat: 'bills' } },
      { text: 'خدت دوا بـ٦٠ من الصيدلية', expect: { intent: 'record_out', amount: 60, cat: 'health' } },
      { text: 'قبضت المرتب ٩٠٠٠', expect: { intent: 'record_in', amount: 9000 } },
      { text: 'وصلني ٥٠٠ من أحمد', expect: { intent: 'record_in', amount: 500 } },
      { text: 'سلفت مصطفى ٢٠٠', expect: { intent: 'record_lend', amount: 200 } },
      { text: 'استلفت من يوسف ٣٠٠', expect: { intent: 'record_borrow', amount: 300 } },
      { text: 'صرفت خمسين جنيه بنزين', expect: { intent: 'record_out', amount: 50, cat: 'transport' } },
      { text: 'دفعت ألف وخمسميت إيجار', expect: { intent: 'record_out', amount: 1500, cat: 'home' } },
      { text: 'اشتريت تشطيبات بـ١٢٠٠', expect: { intent: 'record_out', amount: 1200 } },
      { text: 'صرفت على الأكل', expect: { intent: 'record_out' } },
      { text: 'صرفت ٥٠ وفاضل ٢٠', expect: { intent: 'record_out' } },
      { text: 'صرفت كام الشهر ده؟', expect: { intent: 'query_total' } },
      { text: 'الأكل صرف كام؟', expect: { intent: 'query_category' } },
      { text: 'قارن الشهر ده باللي فات', expect: { intent: 'compare' } },
      { text: 'لو صرفت ٢٠٠٠ على موبايل أقدر؟', expect: { intent: 'scenario_buy', amount: 2000 } },
      { text: 'قسط ولا كاش لموبايل ١٢٠٠٠ على ١٢ شهر؟', expect: { intent: 'scenario_cash_vs_inst', amount: 12000 } },
      { text: 'مين رئيس مصر؟', expect: { intent: 'out_of_scope' } }
    ];
  }

  /* حالات صعبة مكتوبة بإيد ومش من القوالب — عشان نقيس التعميم مش الحفظ */
  function edge() {
    return [
      { text: 'دفعت ١٥٠٠ جنيه للسباك', expect: { intent: 'record_out', amount: 1500, cat: 'maint' } },
      { text: 'وصلني ٣٠٠٠ من الشغل', expect: { intent: 'record_in', amount: 3000 } },
      { text: 'خمسة وعشرين جنيه تاكسي', expect: { intent: 'record_out', amount: 25, cat: 'transport' } },
      { text: 'صرفت تلات آلاف على الصيانة', expect: { intent: 'record_out', amount: 3000, cat: 'maint' } },
      { text: 'كلت عشا بـ٨٥ جنيه', expect: { intent: 'record_out', amount: 85, cat: 'food' } },
      { text: 'دفعت ألفين وخمسمية إيجار الشهر ده', expect: { intent: 'record_out', amount: 2500, cat: 'home' } },
      { text: 'شربت عصير بـ١٥', expect: { intent: 'record_out', amount: 15, cat: 'food' } },
      { text: 'رحت المستشفى ودفعت ٤٠٠', expect: { intent: 'record_out', amount: 400, cat: 'health' } },
      { text: 'صرفت ١٢٠ على الكتاب', expect: { intent: 'record_out', amount: 120, cat: 'edu' } },
      { text: 'حجزت تذكرة قطار بـ٢٥٠', expect: { intent: 'record_out', amount: 250, cat: 'transport' } },
      { text: 'قبضت ١٢ ألف', expect: { intent: 'record_in', amount: 12000 } },
      { text: 'استلمت ٧٥٠ من الشغل', expect: { intent: 'record_in', amount: 750 } },
      { text: 'سلفت أحمد ميتين جنيه', expect: { intent: 'record_lend', amount: 200 } },
      { text: 'استلفت من ماما ألف', expect: { intent: 'record_borrow', amount: 1000 } },
      { text: 'صرفت ٩٠ على البنزين', expect: { intent: 'record_out', amount: 90, cat: 'transport' } },
      { text: 'دفعت ٣٥٠ نت', expect: { intent: 'record_out', amount: 350, cat: 'bills' } },
      { text: 'اشتريت جزمة بـ٦٥٠', expect: { intent: 'record_out', amount: 650, cat: 'shop' } },
      { text: 'صرفت ٢٠ على مترو', expect: { intent: 'record_out', amount: 20, cat: 'transport' } },
      { text: 'كلت فطار بـ٣٠', expect: { intent: 'record_out', amount: 30, cat: 'food' } },
      { text: 'صرفت ٦٠٠ على كورس', expect: { intent: 'record_out', amount: 600, cat: 'edu' } },
      { text: 'فاضل معايا كام النهاردة', expect: { intent: 'query_left' } },
      { text: 'صرفت كام على المواصلات', expect: { intent: 'query_category' } },
      { text: 'المواصلات كلفتني كام', expect: { intent: 'query_category' } },
      { text: 'عليا فلوس لمين', expect: { intent: 'query_debt' } },
      { text: 'عايز أحوش ٣٠ ألف للسفر', expect: { intent: 'scenario_save', amount: 30000 } },
      { text: 'ينفع أشتري لابتوب بـ٢٠ ألف', expect: { intent: 'scenario_buy', amount: 20000 } },
      { text: 'لو دخلت جمعية بـ٢٠٠٠ ينفع', expect: { intent: 'scenario_jameya', amount: 2000 } },
      { text: 'صباح الفل', expect: { intent: 'smalltalk' } },
      { text: 'مين أحسن لاعب في العالم', expect: { intent: 'out_of_scope' } },
      { text: 'اكتبلي رسالة لمديري', expect: { intent: 'out_of_scope' } }
    ];
  }

  return { sampleData: sampleData, generate: gen, hand: hand, edge: edge, AMOUNTS: AMOUNTS };
});
