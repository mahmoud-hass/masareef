/* مصاريفي — عقل الشات (نسخة ١)
   دوال بس: مفيش شبكة، مفيش موديل، مفيش كتابة في الجهاز غير روابط الكلمة ← البند اللي اتعلمها.
   اللي بره بيدخل: النص + الحالة (بيانات + سؤال معلّق). اللي بيرجع: {reply, actions, pending}.
   الأرقام كلها بتتحسب هنا من state.data — مفيش رقم من بره. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ChatEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ============ ١) تنظيف الكلام ============ */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  function normalise(text) {
    var s = String(text == null ? '' : text);
    s = s.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    s = s.replace(/[۰-۹]/g, function (d) { return String(FA_DIGITS.indexOf(d)); });
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');      // تشكيل + تطويل
    s = s.replace(/[أإآٱ]/g, 'ا');
    s = s.replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/ة/g, 'ه');
    s = s.replace(/ى/g, 'ي');
    s = s.replace(/(^|[^\d])\./g, '$1 ').replace(/\.($|[^\d])/g, ' $1');  /* النقطة مسافة إلا بين رقمين */
    s = s.replace(/[^\p{L}\p{N}.\s]/gu, ' ');               // ترقيم ورموز ← مسافة
    s = s.replace(/(^|\s)ب(?=\d)/g, '$1');      /* بـ٤٥ ← ٤٥ */
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }
  /* شكل للمطابقة بس: تكرار الحرف بيتقلّم (حلوووو = حلو) */
  function fold(word) {
    return String(word || '').replace(/(.)\1{2,}/g, '$1$1');
  }
  function tokens(text) {
    var n = normalise(text);
    return n ? n.split(' ') : [];
  }
  function has(list, text) {
    var t = tokens(text), f = t.map(fold);
    for (var i = 0; i < list.length; i++) {
      var w = fold(list[i]);
      if (f.indexOf(w) >= 0) return true;
    }
    return false;
  }

  /* ============ ٢) قراءة المبلغ ============ */
  var NUM = {
    'واحد': 1, 'واحده': 1, 'اتنين': 2, 'اثنين': 2, 'تنين': 2, 'تلاته': 3, 'تلات': 3, 'ثلاثه': 3,
    'اربعه': 4, 'اربع': 4, 'خمسه': 5, 'خمس': 5, 'سته': 6, 'ست': 6, 'سبعه': 7, 'سبع': 7,
    'تمانيه': 8, 'تمنيه': 8, 'تمن': 8, 'تسعه': 9, 'تسع': 9, 'عشره': 10, 'عشر': 10,
    'عشرين': 20, 'تلاتين': 30, 'تلاتيين': 30, 'اربعين': 40, 'خمسين': 50, 'ستين': 60,
    'سبعين': 70, 'تمانين': 80, 'تسعين': 90,
    'ميه': 100, 'مية': 100, 'مايه': 100, 'مئه': 100, 'ميتين': 200, 'متين': 200,
    'تلتميه': 300, 'تلتمية': 300, 'ربعميه': 400, 'خمسميه': 500, 'خمسميت': 500,
    'ستميه': 600, 'سبعميه': 700, 'تمنميه': 800, 'تسعميه': 900,
    'الف': 1000, 'ألف': 1000, 'الاف': 1000, 'الالف': 1000, 'الفين': 2000, 'مليون': 1000000
  };
  var VAGUE = ['شويه', 'كتير', 'حاجه', 'حاجات', 'مبلغ', 'كام', 'قد', 'ايه', 'فلوس', 'مصاريف', 'حوالين', 'تقريبا'];
  var JOINERS = ['و', 'او', 'بـ', 'ب', 'حوالي', 'نحو', 'يساوي'];
  var FRACTIONS = { 'ونص': 0.5, 'نص': 0.5, 'وربع': 0.25, 'ربع': 0.25, 'وتلات': 0.33 };

  function normNumWord(w) { return fold(String(w || '').replace(/^و/, '')); }

  /* بيرجع {ok:true, value} أو {ok:false, reason:'vague'|'multiple'|'none'|'range'} */
  function parseAmount(text) {
    var t = tokens(text);
    if (!t.length) return { ok: false, reason: 'none' };
    var digits = [], words = [], i, w, f;
    for (i = 0; i < t.length; i++) {
      w = t[i]; f = fold(w);
      if (/^و\d+(\.\d+)?$/.test(w)) { digits.push({ at: i, v: Number(w.slice(1)) }); continue; }   /* و١٠٠ */
      if (/^\d+(\.\d+)?$/.test(w)) { digits.push({ at: i, v: Number(w) }); continue; }
      var fw2 = normNumWord(w);
      if (fw2 === 'الاف' || fw2 === 'الالف') { words.push({ at: i, v: 1000, raw: 'الاف' }); continue; }
      if (NUM[fw2] != null) words.push({ at: i, v: NUM[fw2], raw: fw2 });
    }
    /* أرقام مكتوبة */
    if (digits.length) {
      if (digits.length > 1) return { ok: false, reason: 'multiple' };
      var d = digits[0], val = d.v;
      if (String(Math.trunc(d.v)).length >= 7) return { ok: false, reason: 'range' };
      for (var k = d.at + 1; k < t.length; k++) {
        var nx = fold(t[k]);
        if (nx === 'الف' || nx === 'الاف' || nx === 'k') { val = val * 1000; continue; }
        if (nx === 'مليون') { val = val * 1000000; continue; }
        if (FRACTIONS[nx] != null && /^(و?نص|و?ربع)$/.test(nx)) { val = val + FRACTIONS[nx]; continue; }
        if (JOINERS.indexOf(nx) >= 0) continue;
        break;
      }
      if (!(val > 0)) return { ok: false, reason: 'range' };
      if (val > 1000000) return { ok: false, reason: 'range' };
      return { ok: true, value: round2(val), at: d.at };
    }
    /* كلام */
    if (!words.length) {
      for (i = 0; i < t.length; i++) if (VAGUE.indexOf(fold(t[i])) >= 0) return { ok: false, reason: 'vague' };
      return { ok: false, reason: 'none' };
    }
    var val2 = 0, cluster = 0, prevAt = -1, frac = 0, sawBig = false;
    for (i = 0; i < words.length; i++) {
      var it = words[i];
      if (prevAt >= 0 && it.at - prevAt > 1) {
        /* بينهم كلمة مش وصلة ← مبلغين */
        var between = t.slice(prevAt + 1, it.at).filter(function (x) { return JOINERS.indexOf(fold(x)) < 0; });
        if (between.length) return { ok: false, reason: 'multiple' };
      }
      var v = it.v;
      if (it.raw === 'الاف' || it.raw === 'الف') { cluster = (cluster || 1) * 1000; val2 = cluster; sawBig = true; }
      else if (v >= 1000) { cluster = cluster + v; val2 = cluster; sawBig = true; }
      else { cluster = cluster + v; val2 = cluster; }
      prevAt = it.at;
    }
    /* ونص / وربع */
    for (i = 0; i < t.length; i++) {
      var fw = fold(t[i]);
      if (/^ونص$/.test(fw) || /^وربع$/.test(fw)) frac = FRACTIONS[fw];
    }
    val2 = val2 + frac;
    if (!(val2 > 0)) return { ok: false, reason: 'range' };
    if (val2 > 1000000) return { ok: false, reason: 'range' };
    return { ok: true, value: round2(val2) };
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  /* «ده رقم لوحده؟» — أرقام أو كلمات أرقام أو جنيه/ألف وبس. أي كلام تاني مش رقم مجرد. */
  function bareAmount(text) {
    var t = normalise(text);
    if (!t) return null;
    var ws = t.split(' ');
    if (ws.length > 3) return null;
    var a = parseAmount(text);
    if (!a || !a.ok || !(a.value > 0)) return null;
    var ok = 0;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      if (/^\d+([.,]\d+)?$/.test(w)) { ok++; continue; }
      if (NUM[fold(w)] != null || NUM[w] != null || NUM[normNumWord(w)] != null) { ok++; continue; }
      if (['جنيه', 'جنية', 'ج', 'الف', 'الاف', 'بس', 'كده', 'كدا', 'بالظبط', 'دولار', 'k'].indexOf(w) >= 0) { ok++; continue; }
      if (JOINERS.indexOf(fold(w)) >= 0) { ok++; continue; }
    }
    return ok === ws.length ? a : null;
  }
  function daysWord(n) { n = Number(n) || 0; return n === 1 ? 'يوم' : (n === 2 ? 'يومين' : (n <= 10 ? n + ' أيام' : n + ' يوم')); }

  /* ============ ٣) الأفعال والكلمات ============ */
  var VERB_OUT = ['صرفت', 'دفعت', 'اشتريت', 'كلت', 'شربت', 'رحت', 'خدت', 'اخدت', 'سلفت', 'حجزت', 'ركبت', 'سددت', 'طلعت', 'دفعت'];
  var VERB_IN = ['قبضت', 'وصلني', 'استلمت', 'دخل', 'جالي', 'اخدت', 'استلفت', 'كسبت'];
  var VERB_FUTURE = ['هشتري', 'اشتري', 'هجيب', 'اجيب', 'ناوي', 'عايز', 'محتاج', 'هصرف', 'بفكر'];

  var CATS = [
    { id: 'food', name: 'أكل', kw: ['اكل', 'فطار', 'فطور', 'غدا', 'غداء', 'عشا', 'عشاء', 'كشري', 'فول', 'طعميه', 'ساندوتش', 'ساندويتش', 'برجر', 'بيتزا', 'فراخ', 'لحمه', 'رز', 'مكرونه', 'عصير', 'قهوه', 'شاي', 'نسكافيه', 'حلو', 'حلويات', 'ايس', 'كريم', 'مطعم', 'دليفري', 'سفره', 'وجبه', 'شاورما', 'فطير', 'اتعشيت', 'اتغديت', 'اتفطرت'] },
    { id: 'transport', name: 'مواصلات', kw: ['تاكسي', 'اوبر', 'كريم', 'مشوار', 'مترو', 'اتوبيس', 'باص', 'ميكروباص', 'تكتك', 'توكتوك', 'بنزين', 'سولار', 'تذكره', 'قطار', 'طيارة', 'طياره', 'مواصلات', 'سواق', 'اوبر'] },
    { id: 'market', name: 'ماركت', kw: ['ماركت', 'بقاله', 'خضار', 'فاكهه', 'بيض', 'لبن', 'جبنه', 'عيش', 'مياه', 'ميه', 'بقالة', 'سوق', 'لحمه', 'فراخ'] },
    { id: 'home', name: 'بيت', kw: ['ايجار', 'اثاث', 'كرسي', 'سجاده', 'صابون', 'منظفات', 'موبليه', 'ستاير', 'سرير'] },
    { id: 'bills', name: 'فواتير', kw: ['فاتوره', 'كهربا', 'غاز', 'نت', 'اشتراك', 'باقه', 'رصيد', 'تليفون', 'ارضي', 'انترنت', 'كارت', 'شحن', 'غرامه', 'مخالفه', 'رسوم'] },
    { id: 'health', name: 'صحة', kw: ['دوا', 'دواء', 'صيدليه', 'دكتور', 'دكتوره', 'عياده', 'مستشفي', 'تحليل', 'اشعه', 'سنان', 'اسنان', 'نظاره', 'علاج', 'كشف'] },
    { id: 'care', name: 'عناية', kw: ['حلاق', 'كوافير', 'دوا', 'دكتور', 'صيدليه', 'علاج'] },
  { id: 'fun', name: 'ترفيه', kw: ['سينما', 'فيلم', 'لعبه', 'خروجه', 'حفله', 'ملاهي', 'بلايستيشن', 'نتفليكس', 'فسحه', 'قهوة', 'كافيه', 'جيم', 'اشتركت'] },
    { id: 'edu', name: 'تعليم', kw: ['كورس', 'كتاب', 'كتب', 'دوره', 'محاضره', 'جامعه', 'مدرسه', 'ملازم', 'امتحان', 'دروس'] },
    { id: 'work', name: 'شغل', kw: ['شغل', 'شحن', 'مكتب', 'طباعه', 'اوراق', 'ادوات'] },
    { id: 'maint', name: 'صيانة', kw: ['صيانه', 'تصليح', 'ميكانيكي', 'كهربائي', 'سباك', 'قطع', 'غيار', 'زيت', 'كاوتش', 'سمكري', 'نجار', 'شاشه', 'تكييف', 'غساله', 'تلاجه', 'عربيه', 'غسيل'] },
    { id: 'shop', name: 'مشتريات', kw: ['هدوم', 'تيشيرت', 'بنطلون', 'جزمة', 'جزمه', 'شنطه', 'موبايل', 'لابتوب', 'سماعه', 'شاحن', 'مشتريات', 'قميص', 'جاكيت', 'شوز', 'كوتشي', 'هديه', 'لعبه'] },
    { id: 'personal', name: 'شخصي', kw: ['حلاق', 'كوافير', 'برفان', 'عطر', 'مستلزمات', 'شخصي', 'حمام'] },
    { id: 'transfer', name: 'تحويلات', kw: ['حولت', 'تحويل', 'انستاباي', 'فودافون', 'كاش', 'بنكي', 'محفظه'] },
    { id: 'debt', name: 'ديون', kw: ['سلفه', 'دين', 'قسط', 'اقساط', 'قرض', 'جمعيه'] }
  ];
  var AMBIG = { 'قهوه': ['food', 'fun'], 'مياه': ['market', 'bills'], 'ميه': ['market', 'bills'], 'تليفون': ['bills', 'shop'], 'لحمه': ['food', 'market'] };
  var CAT_BY_ID = {}; CATS.forEach(function (c) { CAT_BY_ID[c.id] = c; });
  /* كل الكلمات بتتطبع بنفس شكل التنظيف عشان المطابقة تبقى على شكل واحد */
  CATS.forEach(function (c) { c.kw = c.kw.concat([c.name]).map(function (k) { return fold(normalise(k)); }); });
  (function () {
    var extra = { bills: ['فواتير', 'فاتوره'], fun: ['ترفيه', 'فسح'], edu: ['تعليم', 'مصاريف دراسه'], health: ['صحه'], market: ['سوبر ماركت', 'بقاله'] };
    Object.keys(extra).forEach(function (id) {
      var c = CAT_BY_ID[id]; if (!c) return;
      extra[id].forEach(function (w) { var f = fold(normalise(w)); if (c.kw.indexOf(f) < 0) c.kw.push(f); });
    });
  })();
  (function () {
    var a2 = {};
    Object.keys(AMBIG).forEach(function (k) { a2[fold(normalise(k))] = AMBIG[k]; });
    AMBIG = a2;
  })();

  function catFromText(text, links) {
    var t = tokens(text).map(fold);
    var hits = [];
    for (var i = 0; i < t.length; i++) {
      var w = t[i];
      if (/^\d+(\.\d+)?$/.test(w) || NUM[w] != null || NUM[normNumWord(w)] != null) continue;  /* كلمة رقم مش بند */
      if (links && links[w]) { hits.push({ id: links[w], at: i, strong: true }); continue; }
      if (AMBIG[w]) { hits.push({ id: AMBIG[w][0], alt: AMBIG[w][1], at: i, ambiguous: true }); continue; }
      var bare = w.replace(/^ال/, ''), bare2 = w.replace(/^لل/, '');
      for (var j = 0; j < CATS.length; j++) {
        if (CATS[j].kw.indexOf(w) >= 0 ||
            (bare !== w && CATS[j].kw.indexOf(bare) >= 0) ||
            (bare2 !== w && CATS[j].kw.indexOf(bare2) >= 0)) { hits.push({ id: CATS[j].id, at: i }); break; }
      }
    }
    if (!hits.length) return null;
    /* «التليفون الجديد» شراء جهاز، مش فاتورة */
    var nt = normalise(text);
    if (/(جديد|جديده|زيرو)/.test(nt) && /(تليفون|موبايل|لابتوب|شاشه|تلاجه|غساله)/.test(nt)) {
      for (var z = 0; z < hits.length; z++) if (hits[z].id === 'bills') { hits[z].id = 'shop'; }
    }
    /* البند الأقرب للمبلغ هو المقصود؛ ولو مفيش مبلغ، أول بند مذكور */
    var h = hits[0];
    var pool = hits.filter(function (x) { return x.id !== 'home'; });
    if (!pool.length) pool = hits;
    var amtAt = (parseAmount(text) || {}).at;
    if (typeof amtAt === 'number') {
      var best = null, bd = 1e9;
      for (var q = 0; q < pool.length; q++) {
        var dd = Math.abs(pool[q].at - amtAt);
        if (dd < bd) { bd = dd; best = pool[q]; }
      }
      if (best) h = best;
    }
    return { id: h.id, alt: h.alt || null, ambiguous: !!h.ambiguous };
  }
  /* ============ ٤) النوايا ============ */
  var SMALL = [
    { re: /^(عامل ايه|عامله ايه|اخبارك|ايه اخبارك|ايه الاخبار|ازيك|ازيك يا|اخبارك ايه)/, reply: 'تمام الحمد لله، إنت عامل ايه؟ … لو حابب نبدأ، قوللي صرفت إيه النهاردة.' },
    { re: /^(صباح الخير|صباح الفل|صباح النور)/, reply: 'صباح الفل. … تحب نبدأ بيومك؟' },
    { re: /^(مساء الخير|مسا الخير|مساء الفل|مساء النور)/, reply: 'مساء الجمال. … عندك حاجة تتسجل؟' },
    { re: /^(شكرا|شكرا جدا|متشكر|تسلم|تسلم ايدك|الله ينور)/, reply: 'العفو، ده شغلي. … في حاجة تانية؟' },
    { re: /^(سلام عليكم|السلام عليكم)/, reply: 'وعليكم السلام. … تحتاج تسجل حاجة؟' },
    { re: /^(يلا )?(تصبح علي خير|باي|سلام)/, reply: 'وإنت من أهله. … بكرة نتكلم في مصاريفك.' },
    { re: /^(هههه|ههه|😂|😄|😀)/, reply: 'هههه. … قوللي بقى صرفت إيه النهاردة.' },
    { re: /^(انت مين|مين انت|بتعمل ايه|انت بتعمل ايه|(ازاي|إزاي) بتشتغل|بتشتغل ازاي)/, reply: 'أنا مساعد مصاريفك — بسجل وأحسب وأجاوب على أسئلتك في الفلوس.' },
    { re: /^(تمام|ماشي|طيب|اوك|اوكي|حاضر|خلاص)( يا .*)?$/, reply: 'ماشي. … قوللي لما تحتاج حاجة.' },
    { re: /^(سلام عليكم|السلام عليكم)/, reply: 'وعليكم السلام. … تحتاج تسجل حاجة؟' },
    { re: /^(اهلا|اهلا بيك|اهلا وسهلا|هاي|هالو)/, reply: 'أهلا بيك. … قوللي صرفت إيه النهاردة.' },
    { re: /^(وحشتني|اشتقتلك|ابقي تعالي|ابقي تعالى|تحياتي|تحياتى|سلامتك)/, reply: 'تسلم. … قوللي لما تحتاج حاجة في فلوسك.' },
    { re: /^(مين عملك|مين عاملك|مين اللي عاملك|انت مين بالظبط|انت بوت|انت روبوت|انت برنامج)/, reply: 'أنا مساعد مصاريفك — بسجل وأحسب وأجاوب على أسئلتك في الفلوس.' },
    { re: /^(ابقي تعالي|ابقي تعالى|ابقي نورنا|نورت|منور)/, reply: 'تسلم. … قوللي لما تحتاج حاجة في فلوسك.' }
  ];
  var MONEY_WORDS = ['صرفت', 'دفعت', 'اشتريت', 'كلت', 'شربت', 'قبضت', 'سلفت', 'استلفت', 'دين', 'قسط', 'جنيه', 'مرتب', 'كام', 'باقي', 'فاضل', 'مصاريف', 'حوش', 'جمعيه'];
  var OUT_OF_SCOPE_REPLY = 'أنا للفلوس بس — مش هقدر أفيدك في ده. … تحب تشوف صرفت كام النهاردة؟';
  var OUT_OF_SCOPE_REPLY_2 = 'مش شغلي بصراحة. … عندك حاجة تتسجل؟';

  /* الإلغاء: نفس الشكل في المكانين (مع سؤال معلّق ومن غيره) */
  var CANCEL_RE = /^(خلاص\s+)?(الغي|بلاش|سيبك|سيبه|مش مهم|كمل|مفيش داعي|كفايه)(\s+[^\d\s]+){0,2}$/;
  function isSmall(t) {
    for (var i = 0; i < SMALL.length; i++) if (SMALL[i].re.test(t)) return SMALL[i].reply;
    return null;
  }
  function hasMoneyWord(t) {
    for (var i = 0; i < MONEY_WORDS.length; i++) if (t.indexOf(MONEY_WORDS[i]) >= 0) return true;
    return false;
  }
  function dateOf(text, today) {
    var t = tokens(text);
    var base = parseYmd(today || '2026-12-29');
    function shift(n) { var d = new Date(base.getTime()); d.setDate(d.getDate() - n); return ymdOf(d); }
    if (t.indexOf('امبارح') >= 0 || t.indexOf('امس') >= 0) return shift(1);
    if (t.indexOf('اول') >= 0 && t.indexOf('امبارح') >= 0) return shift(2);
    for (var i = 0; i < t.length; i++) {
      var m = t[i].match(/^(\d{1,2})[\/.-](\d{1,2})$/);
      if (m) return base.getFullYear() + '-' + pad2(Number(m[2])) + '-' + pad2(Number(m[1]));
    }
    return ymdOf(base);
  }
  function parseYmd(s) { var p = String(s || '').split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function ymdOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  var PARTY_STOP = ['من', 'ل', 'الي', 'علي', 'مع', 'سلفت', 'استلفت', 'وصلني', 'قبضت', 'جنيه', 'بـ'];
  function partyOf(text) {
    var t = tokens(text);
    for (var i = 0; i < t.length - 1; i++) {
      if (t[i] === 'من' || t[i] === 'ل' || t[i] === 'الي' || t[i] === 'لـ') {
        var w = t[i + 1];
        if (!w || /^\d/.test(w) || NUM[fold(w)] != null || PARTY_STOP.indexOf(w) >= 0) continue;
        var c = catFromText(w, null);
        if (c) continue;
        return w;
      }
    }
    /* «سلفت مصطفى ٢٠٠» — الاسم بعد الفعل على طول */
    for (var j = 0; j < t.length - 1; j++) {
      if (t[j] === 'سلفت') {
        var n = t[j + 1];
        if (n && !/^\d/.test(n) && NUM[fold(n)] == null && !catFromText(n, null)) return n;
      }
    }
    return null;
  }
  function recurringOf(text) {
    var t = normalise(text);
    if (/كل يوم|يوميا|كل يومين/.test(t)) return 'daily';
    if (/كل اسبوع|اسبوعيا/.test(t)) return 'weekly';
    if (/كل شهر|شهريا|كل اول شهر/.test(t)) return 'monthly';
    return null;
  }

  /* النية بالترتيب (قواعد) */
  function rulesIntent(text, state) {
    var raw = String(text || '').trim();
    var t = normalise(raw);
    var amt = parseAmount(raw);
    var slots = {
      amount: amt.ok ? amt.value : null,
      amountReason: amt.ok ? null : amt.reason,
      cat: catFromText(raw, state && state.links) || null,
      party: partyOf(raw),
      date: dateOf(raw, state && state.data && state.data.today),
      recurring: recurringOf(raw),
      obj: objectOf(raw),
      text: raw
    };
    var money = hasMoneyWord(t) || amt.ok;
    var small = isSmall(t);
    if (small && !money) return { intent: 'smalltalk', slots: slots, reply: small };

    if (CANCEL_RE.test(t)) return { intent: 'cancel', slots: slots };
    if (/(امسح|الغي|شيل|احذف|عدل|غير)/.test(t)) return { intent: 'edit', slots: slots };
    /* سيناريو */
    if (/(جمعيه)/.test(t)) return { intent: 'scenario_jameya', slots: slots };
    if (/(قسط ولا كاش|كاش ولا قسط|اقساط ولا كاش)/.test(t)) {
      if (!slots.amount) {
        var ns = (t.match(/\d+/g) || []).map(Number);
        var mo0 = t.match(/(\d+)\s*شهر/), nn0 = mo0 ? Number(mo0[1]) : 0, pr0 = 0;
        ns.forEach(function (x) { if (x !== nn0 && x > pr0) pr0 = x; });
        if (pr0) slots.amount = pr0;
      }
      return { intent: 'scenario_cash_vs_inst', slots: slots };
    }
    if (/(حاجات كتير|هصرف كتير|عايز اصرف كتير|مصاريف كتير الشهر)/.test(t)) return { intent: 'scenario_bulk', slots: slots };
    if (/(اكتر|اكبر|اعلي).{0,12}(بند|حاجه|حاجة)|(بند|حاجه).{0,12}(اكتر|اكبر)|فلوسي (رايحه|بتروح)|بصرف عليها|بتصرف عليها|فلوسي بتتصرف فين/.test(t)) return { intent: 'query_biggest', slots: slots };
    if (/(احوش|اوفر|هدف|عايز اوصل لـ|عايز اجمع|اوفر ازاي|ازاي اوفر|اعمل ايه عشان اوفر|علمني احوش|طريقه اوفر|ازاي احوش)/.test(t)) return { intent: 'scenario_save', slots: slots };
    if (/(لو |اقدر|هقدر|هشتري|اشتري(?!ت)|هجيب|اجيب|ناوي|محتاج اشتري|عايز اشتري|عايز اجيب)/.test(t)) return { intent: 'scenario_buy', slots: slots };
    if (/(قارن|الفرق بين|اكتر من الشهر|اقل من الشهر|الشهر اللي فات)/.test(t)) return { intent: 'compare', slots: slots };
    /* ديون وسلف */
    if (/(استلفت|سلفت من|خدت سلفه)/.test(t)) return { intent: 'record_borrow', slots: slots };
    if (/(سلفت|اديته سلفه|سلفته)/.test(t) && !/استلفت/.test(t)) return { intent: 'record_lend', slots: slots };
    if (/(^|\s)(دين|ديون|مديون)(\s|$)|عليا فلوس|ليا فلوس|عليا ديون/.test(t)) return { intent: 'query_debt', slots: slots };
    /* تسجيل */
    if (/(قبضت|وصلني|استلمت|مرتب|راتب|جالي)/.test(t) && amt.ok) return { intent: 'record_in', slots: slots };
    if (/(صرفت|دفعت|اشتريت|كلت|شربت|رحت|خدت|اخدت|حجزت|ركبت|سددت|طلعت|كلفني|خلصت|جبت|شريت|شحنت|غسلت|صلحت|اتعشيت)/.test(t) && amt.ok) return { intent: 'record_out', slots: slots };
    /* فعل + أكتر من مبلغ ← يسأل أنهي مبلغ */
    if (amt.reason === 'multiple' && /(صرفت|دفعت|اشتريت|كلت|شربت|رحت|خدت|اخدت|سددت|كلفني)/.test(t)) return { intent: 'record_out', slots: slots, twoAmounts: true };
    if (/(صرفت|دفعت|اشتريت|كلت|شربت|رحت|خدت|اخدت|حجزت|سددت|طلعت)/.test(t) && amt.reason === 'multiple') return { intent: 'record_out', slots: slots };
    /* أسئلة */
    if (/(فاضل|باقي|معايا|عندي|لسه)/.test(t) && /(كام|قد ايه)/.test(t)) return { intent: 'query_left', slots: slots };
    if (/(كام|قد ايه|قد كده)/.test(t)) {
      if (slots.cat && slots.cat.id === 'debt') return { intent: 'query_debt', slots: slots };
      if (slots.cat) return { intent: 'query_category', slots: slots };
      return { intent: 'query_total', slots: slots };
    }
    if (/(باقي|فاضل|معايا|عندي)/.test(t)) return { intent: 'query_left', slots: slots };
    /* فعل من غير مبلغ ← يسأل بكام */
    if (/(صرفت|دفعت|اشتريت|كلت|شربت|رحت|خدت|اخدت|حجزت|ركبت|سددت|طلعت)/.test(t)) return { intent: 'record_out', slots: slots };
    if (amt.ok) return { intent: 'record_out', slots: slots };
    if (small) return { intent: 'smalltalk', slots: slots, reply: small };
    /* جملة قصيرة غامضة: نسأل، مش نقول «مش شغلي» */
    if (/^(يعني ايه|يعني ايه ده|ايه ده|مش فاهم|مش واضح|ايه)$/.test(t)) return { intent: 'unsure', slots: slots, options: [], text: raw };
    return { intent: 'out_of_scope', slots: slots };
  }

  /* ============ ٤.٥) المصنّف (اختياري، بيتقفل لوحده لو مش محمّل) ============ */
  var MODEL = null;
  var MODEL_MIN = 0.20;   /* فوق كده الموديل يقود؛ تحته القواعد، ولو القواعد كمان ضايعة بنسأل */
  function setModel(m) { MODEL = (m && typeof m.classify === 'function') ? m : null; return !!MODEL; }
  function setModelFloor(v) { var n = Number(v); if (isFinite(n) && n >= 0 && n <= 1) MODEL_MIN = n; return MODEL_MIN; }
  function hasModel() { return !!MODEL; }
  /* الموديل بيقود لو واثق، والقواعد شبكة أمان تحته. لو مش واثق خالص → القواعد،
     ولو القواعد كمان ضايعة → السؤال (out_of_scope) مش التخمين. */
  function modelTake(ruleCls, text) {
    if (!MODEL || !ruleCls) return null;
    var m;
    try { m = MODEL.classify(text); } catch (e) { return null; }
    if (!m || !m.intent) return null;
    var p = Number(m.confidence) || 0;
    if (p < MODEL_MIN) return null;
    var intent = m.intent;
    if (intent === 'out_of_scope') return null;   /* «مش فاهم» تتسأل، مش تتحوّل لـ«مش شغلي» */
    var tt = normalise(text);
    /* سؤال من غير علامة سؤال والقواعد شايفاه تسجيل → القواعد («صرفت على الأكل» مش «صرفت كام») */
    if (!/(كام|قد ايه|قد كده|فين|ليه|ازاي|امتى|مقارنه|الفرق)/.test(tt) && /^query_/.test(intent) && /^record_/.test(ruleCls.intent)) return null;
    /* فعل شراء صريح → القواعد («عايز أجيب موبايل» مش تحويش) */
    if (ruleCls.intent === 'scenario_buy' && /(اجيب|هجيب|اشتري|هشتري|جيب|شاري)/.test(tt) && !/(كاش|قسط|تقسيط|اقساط)/.test(tt)) return null;
    if (intent === 'smalltalk' && !ruleCls.reply) return null;  /* محتاج رد صغير جاهز من القواعد */
    /* لو القواعد عرفت إنه سلام، مش نسيب الموديل يقول «مش شغلي» */
    if (intent === 'out_of_scope' && ruleCls.intent === 'smalltalk') return null;
    /* سلام مطابق بالحرف أو أكبر بند أو بند معروف: القواعد أدق */
    if (ruleCls.intent === 'smalltalk' && ruleCls.reply) return null;
    if ((ruleCls.intent === 'query_biggest' || ruleCls.intent === 'query_category') && !/^record_/.test(intent)) return null;
    if (intent === 'compare' && ruleCls.intent === 'record_out' && ruleCls.slots && ruleCls.slots.amount) return null;
    if (intent === 'query_total' && ruleCls.slots && ruleCls.slots.cat) intent = 'query_category';
    return { intent: intent, slots: ruleCls.slots, reply: ruleCls.reply,
             model: { intent: m.intent, p: p, rules: ruleCls.intent } };
  }
  /* ============ ٤.٧) ذاكرة التعلّم الشخصية (على جهازه، منفصلة عن بياناته) ============ */
  var MEM = null, MEM_MAX = 200, MEM_MIN = 0.66;
  function setMemory(store) {
    MEM = (store && typeof store.get === 'function' && typeof store.set === 'function') ? store : null;
    return !!MEM;
  }
  function memAll() {
    try { var a = MEM ? MEM.get() : null; return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
    catch (e) { return []; }
  }
  function memSave(a) { try { if (MEM) MEM.set(a.slice(-MEM_MAX)); } catch (e) {} }
  function memCount() { return memAll().length; }
  function memForget() { memSave([]); return 0; }
  /* كلمات مش بتفرق في المعنى */
  var STOP = {
    'من': 1, 'في': 1, 'علي': 1, 'عن': 1, 'ان': 1, 'انا': 1, 'انت': 1, 'هو': 1, 'هي': 1,
    'كان': 1, 'كانت': 1, 'يا': 1, 'يعني': 1, 'ال': 1, 'و': 1, 'او': 1, 'ب': 1, 'ل': 1,
    'ده': 1, 'دي': 1, 'دا': 1, 'الي': 1, 'مع': 1, 'كل': 1, 'بعد': 1, 'قبل': 1, 'بس': 1,
    'عشان': 1, 'لو': 1, 'ما': 1, 'هنا': 1, 'فيه': 1, 'بقا': 1, 'كده': 1, 'تاني': 1,
    'عليا': 0, 'ليا': 0, 'ولا': 1, 'ايه': 0
  };
  /* مفاهيم: كلمات مختلفة بنفس المعنى تتحوّل لنفس الرمز */
  var CONCEPT = [
    ['SPEND', /(صرفت|دفعت|دفع|اكلت|شربت|كلفني|جبت|اشتريت|شريت|ركبت|اتعشيت|اتغديت|اتفطرت|سددت|خلصت|شحنت|صلحت|غسلت|حولت)/],
    ['PLAN', /(هصرف|هشتري|هجيب|هحول|هقدر|اقدر|ينفع|بفكر|ناوي|محتاج اشتري|عايز اصرف|عايز اشتري|عايز اجيب|عايز اسافر)/],
    ['SAVE', /(اوفر|احوش|اجمع|حوش|توفير|اوصل لـ)/],
    ['DEBT_OWE', /(ديون|دين|مديون|عليا فلوس|عليا ديون|عليا)/],
    ['DEBT_OWED', /((^|\s)ليا فلوس|عند الناس|مستحق|ليا عند)/],
    ['INCOME', /(مرتب|راتب|قبضت|وصلني|استلمت|جالي)/],
    ['LEFT', /(فاضل|باقي|معايا|باقيلي|لسه)/],
    ['QTY', /(كام|قد ايه|قد كده)/],
    ['BUY', /(اشتري|اجيب|هجيب|بفكر)/],
    ['LEND', /(سلفت|اديته سلفه|سلفه|سلفته)/],
    ['BORROW', /(استلفت|خدت سلفه)/],
    ['EAT', /(اكل|اكلت|كشري|مطعم|عشا|فطار|غدا|كافيه)/],
    ['TRANSPORT', /(مواصلات|بنزين|تاكسي|مشاوير|اتوبيس|مترو|ركبت)/],
    ['PHONE', /(تليفون|موبايل|خط)/],
    ['BILL', /(فاتوره|كهربا|غاز|نت|رصيد)/],
    ['BIGGEST', /(اكتر بند|اكبر بند|بتروح فين|بصرف عليه|اكتر حاجه|اكتر حاجة)/],
    ['INST', /(اقساط|قسط|تقسيط)/],
    ['CASH', /(كاش|مره واحده)/],
    ['COMPARE', /(قارن|الشهر اللي فات|الفرق)/],
    ['NEW', /(جديد|جديده|زيرو)/],
    ['MONTH', /(شهر|الشهر)/],
    ['WANT', /(عايز|نفسي|محتاج|حابب)/]
  ];
  /* وزن كل نوع: الفعل/المعنى ٣، السؤال الكمي ٣، الرقم ٢، الشهر نص، كلمة غريبة ١ */
  function conceptWeight(k) {
    if (k.indexOf('N:') === 0) return 2;
    if (k === 'MONTH') return 0.5;
    if (k === 'WANT') return 0.5;
    if (k === 'QTY') return 3;
    if (k.indexOf('w:') === 0) return 0.3;   /* كلمة بره المفاهيم: وزنها خفيف */
    return 3;
  }
  function conceptsOf(s) {
    var t = normalise(s), out = [], seen = {};
    var amt = parseAmount(s);
    if (amt && amt.ok) { out.push('N:' + amt.value); seen['N:' + amt.value] = 1; }
    function put(k) { if (!seen[k]) { seen[k] = 1; out.push(k); } }
    for (var c = 0; c < CONCEPT.length; c++) if (CONCEPT[c][1].test(t)) put(CONCEPT[c][0]);
    var ws = t.split(' ');
    for (var i = 0; i < ws.length; i++) {
      if (/^\d+(\.\d+)?$/.test(ws[i])) { put('N:' + ws[i]); continue; }   /* الأرقام من غير fold */
      var w = fold(ws[i]);
      if (!w || STOP[w]) continue;
      var mapped = false;
      for (var c2 = 0; c2 < CONCEPT.length; c2++) if (CONCEPT[c2][1].test(w)) { mapped = true; break; }
      if (!mapped && w.length > 2) put('w:' + w);
    }
    return out;
  }
  function idfOf(k) {
    var all = memAll(), n = Math.max(all.length, 1), df = 0;
    for (var i = 0; i < all.length; i++) {
      if (conceptsOf(all[i].t || '').indexOf(k) >= 0) df++;
    }
    return Math.log((n + 1) / (df + 1)) + 1;
  }
  function tri(s) {
    var o = {}, t = fold(normalise(s));
    for (var i = 0; i < t.length - 2; i++) o[t.substr(i, 3)] = 1;
    return o;
  }
  function charSim(a, b) {
    var A = tri(a), B = tri(b), ka = Object.keys(A), kb = Object.keys(B);
    if (!ka.length || !kb.length) return 0;
    var inter = 0;
    ka.forEach(function (k) { if (B[k]) inter++; });
    return inter / (ka.length + kb.length - inter);
  }
  /* التشابه = مفاهيم (بوزن الندرة) + شكل الحروف، مع بعض */
  function simOf(a, b) {
    var A = conceptsOf(a), B = conceptsOf(b);
    /* لو الاتنين فيهم مفاهيم، الكلمات الغريبة متحسبش (بس بتشيل ضوضاء) */
    var cA = A.filter(function (k) { return k.indexOf('w:') !== 0; });
    var cB = B.filter(function (k) { return k.indexOf('w:') !== 0; });
    if (cA.length && cB.length) { A = cA; B = cB; }
    var setScore = 0;
    if (A.length && B.length) {
      var uni = {}, inter = 0, tot = 0, k;
      for (var i = 0; i < A.length; i++) uni[A[i]] = 1;
      for (var j = 0; j < B.length; j++) uni[B[j]] = 1;
      var inA = {}, inB = {};
      for (i = 0; i < A.length; i++) inA[A[i]] = 1;
      for (j = 0; j < B.length; j++) inB[B[j]] = 1;
      for (k in uni) { var w = conceptWeight(k); tot += w; if (inA[k] && inB[k]) inter += w; }
      setScore = tot > 0 ? inter / tot : 0;
    }
    var c = charSim(a, b);
    if (!A.length || !B.length) return c;
    return round2(0.9 * setScore + 0.1 * c);
  }

  function memMatch(text) {
    var all = memAll(), best = null;
    for (var i = 0; i < all.length; i++) {
      var sc = simOf(text, all[i].t || '');
      if (!best || sc > best.p) best = { p: sc, intent: all[i].i, from: all[i].t };
    }
    return (best && best.p >= MEM_MIN) ? best : null;
  }
  function memLearn(text, intent) {
    var all = memAll(), t = String(text || '').trim();
    if (!t || !intent) return all.length;
    for (var i = 0; i < all.length; i++) {
      if (all[i].t === t) { all[i].i = intent; all[i].at = Date.now(); memSave(all); return all.length; }
    }
    all.push({ t: t, i: intent, at: Date.now() });
    memSave(all);
    return Math.min(all.length, MEM_MAX);
  }
  var SAY = {
    record_out: 'سجلت مصروف', record_in: 'سجلت دخل', query_total: 'بسأل صرفت كام',
    query_left: 'بسأل فاضل معايا كام', query_debt: 'بسأل عن الديون', compare: 'بقارن بالشهر اللي فات',
    scenario_buy: 'بفكر أشتري حاجة', scenario_save: 'عايز أحوش', scenario_jameya: 'جمعية',
    scenario_cash_vs_inst: 'كاش ولا أقساط', scenario_bulk: 'مصاريف كتير الشهر ده',
    record_borrow: 'استلفت', record_lend: 'سلفت حد', edit: 'تعديل أو مسح',
    cancel: 'إلغاء', smalltalk: 'كلام عادي', out_of_scope: 'حاجة مش عن الفلوس'
  };
  function hasTx(state) {
    var d = (state && state.data) || {};
    var cur = monthNow(d) || {};
    return Object.keys(cur.cats || {}).length > 0 || (d.months || []).length > 0;
  }
  /* الاختيار مستحيل في الحالة دي؟ */
  function possible(i, state) {
    var d = (state && state.data) || {};
    if (i === 'explain') return !!(state && state.lastCalc);
    if (i === 'edit') return !!(state && state.lastCalc) || hasTx(state);
    if (i === 'query_debt') return !!(d.debts && (d.debts.owe || d.debts.owed));
    if (i === 'compare') return (d.months || []).length >= 2;
    if (i === 'query_biggest' || i === 'query_total' || i === 'query_category') return hasTx(state);
    return true;
  }
  /* الاختيارات بتتبني من اللي مفتوح في المحادثة، مش قايمة ثابتة */
  function unsureOptions(text, state) {
    var opts = [], seen = {};
    function add(i, label) {
      if (!i || seen[i] || i === 'out_of_scope' || i === 'cancel') return;
      if (!label && !SAY[i]) return;
      if (!possible(i, state)) return;
      seen[i] = 1; opts.push({ intent: i, label: label || SAY[i] });
    }
    var t = normalise(text);
    var p = state && state.pending;

    /* ١) في سؤال معلّق: الاختيارات إجابات عليه */
    if (p) {
      if (p.kind === 'pick_intent' && p.held && p.held.options && p.held.options.length) {
        return p.held.options.slice(0, 3);
      }
      if (p.kind === 'mode' || p.kind === 'months' || p.kind === 'save_months' || p.kind === 'cash_or_installments') {
        add('scenario_cash_vs_inst', 'أدفعها كاش');
        add('scenario_save', 'أحوش بدل ما أشتري');
        add('record_out', 'سجل مصروف بدلها');
      } else if (p.kind === 'category') {
        var cc = catFromText(text, state && state.links);
        if (cc) add('record_out', 'سجله في ' + ((CAT_BY_ID[cc.id] || {}).name || 'البند ده'));
        add('query_total', 'بسأل صرفت كام');
        add('record_out', 'سجل مصروف');
      } else if (p.kind === 'amount' || p.kind === 'which_amount' || p.kind === 'price') {
        add('scenario_buy', 'بفكر أشتري حاجة');
        add('query_total', 'بسأل صرفت كام');
        add('record_in', 'سجلت دخل');
      } else {
        add('record_out');
      }
      if (opts.length) return opts.slice(0, 3);
    }

    /* ٢) بند متذكر في الجملة: الاختيارات حواليه */
    var cat = catFromText(text, state && state.links);
    if (cat && (CAT_BY_ID[cat.id] || {}).name) {
      var nm = CAT_BY_ID[cat.id].name;
      add('record_out', 'سجلت مصروف في ' + nm);
      add('query_category', 'بسأل صرفت كام في ' + nm);
      add('query_biggest', 'أكبر بند بصرف عليه');
      if (opts.length) return opts.slice(0, 3);
    }

    /* ٣) آخر حاجة اتحسبت: الاختيارات حوالين الحساب */
    if (state && state.lastCalc) {
      add('explain', 'افهمني الحساب تاني');
      add('record_out');
      add('query_total');
      return opts.slice(0, 3);
    }

    /* ٤) مفيش سياق: أقرب نوايا من المصنّف، مختلفة عن بعض */
    if (MODEL) { try { (MODEL.classify(text).top || []).forEach(function (x) { add(x.intent); }); } catch (e) {} }
    if (hasTx(state)) { add('record_out'); add('query_total'); add('smalltalk'); }
    else { add('record_out'); add('record_in'); add('smalltalk'); }
    return opts.slice(0, 3);
  }
  function pickFrom(text, options) {
    var t = normalise(text), idx = -1, m;
    m = t.match(/^(\d+)$/);
    if (m) idx = Number(m[1]) - 1;
    else {
      m = t.match(/^(اول|اولي|تاني|تانيه|تالت|تالته)/);
      if (m) idx = ['اول', 'اولي'].indexOf(m[1]) >= 0 ? 0 : (['تاني', 'تانيه'].indexOf(m[1]) >= 0 ? 1 : 2);
      else {
        for (var i = 0; i < (options || []).length; i++) {
          var lab = normalise(options[i].label);
          if (lab && t.indexOf(lab) >= 0) { idx = i; break; }
        }
      }
    }
    return (options && options[idx]) ? { intent: options[idx].intent, label: options[idx].label } : null;
  }
  function tidyIntent(intent, cls) {
    if (intent === 'smalltalk' && !cls.reply) return null;
    if (intent === 'query_total' && cls.slots && cls.slots.cat) return 'query_category';
    return intent;
  }
  function classifyIntent(text, state) {
    var cls = rulesIntent(text, state);
    /* ١) ذاكرته الشخصية الأول: أقرب جملة اتأكد منها هو */
    var mm = memMatch(text);
    if (mm) {
      var mi = tidyIntent(mm.intent, cls);
      if (mi) return { intent: mi, slots: cls.slots, reply: cls.reply, memory: { p: mm.p, from: mm.from } };
    }
    /* ٢) المصنّف العام */
    var mv = modelTake(cls, text);
    if (mv) return mv;
    /* ٣) ولا واحد واثق: نسأل اختيار واضح بدل التخمين */
    if (cls.intent === 'out_of_scope') {
      var tv = normalise(text);
      var vague = /^(يعني ايه|يعني ايه ده|ايه ده|مش فاهم|مش واضح|ايه)$/.test(tv);
      var howQ = /^(ازاي|إزاي|ليه|امتي|امتى|اشرحلي|علمني|ايه هو|ايه هي|فين|مين|اكتبلي|الجو|ايه عاصمه|ايه معني)/.test(tv);
      var shortT = tv.split(' ').filter(function (x) { return x; }).length <= 4;
      var moneyHint = /(فلوس|جنيه|مصروف|مصاريف|صرفت|دفعت|مرتب|راتب|دين|حوش|اوفر|سلف|قرض|باقي|فاضل|ميزانيه|دخل|قسط|عربون|سعر|بكام)/.test(tv) || (!howQ && !!(cls.slots && cls.slots.cat));
      var ctxOpen = !!(state && (state.pending || state.lastCalc));
      var nonMoney = /(نكته|ماتش|فيزيا|انجليزي|كود|اطبخ|طبخ|مواعيد|القطر|الجو|عاصمه|رئيس|كوره|اغنيه|بلايستيشن)/.test(tv);
      if (!moneyHint && nonMoney) return cls;
      if (vague || moneyHint || ctxOpen || (shortT && !howQ)) return { intent: 'unsure', slots: cls.slots, options: unsureOptions(text, state), text: String(text || '') };
      return cls;
    }
    return cls;
  }

  /* ============ ٥) الأرقام من بياناته ============ */
  function fmt(n) {
    var v = Math.round(Number(n) || 0);          /* جنيه صحيح، مفيش كسور في أي رد */
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return (v < 0 ? '-' : '') + s;
  }
  function monthsOf(data) {
    var ms = (data && data.months) || [];
    return ms.slice().sort(function (a, b) { return a.ym < b.ym ? 1 : -1; });
  }
  /* صورة الفلوس: رقم واحد لكل حاجة، وكل رقم ليه مصدر واحد.
     - الشهر الحالي فيه دخل مسجل؟ يبقى هو الأساس (دخله ومصروفه).
     - لأ؟ يبقى متوسط الشهور اللي فيها دخل — ودخله ومصروفه من نفس الشهور.
     - مفيش دخل خالص؟ التحويلات، ولو مفيش، مفيش صورة أصلاً (src='none') وبنطلب الدخل. */
  function picture(data) {
    var ms = monthsOf(data).slice(0, 3);
    var cur = ms.filter(function (m) { return m.ym === (data && data.ym); })[0] || null;
    var p = { inc: 0, exp: 0, surplus: 0, src: 'none', label: '', months: 0 };
    if (cur && Number(cur.income) > 0) {
      p.inc = Number(cur.income) || 0; p.exp = Number(cur.spent) || 0;
      p.src = 'month'; p.label = 'الشهر ده'; p.months = 1;
    } else {
      var w = ms.filter(function (m) { return Number(m.income) > 0; });
      if (w.length) {
        var si = 0, se = 0;
        w.forEach(function (m) { si += Number(m.income) || 0; se += Number(m.spent) || 0; });
        p.inc = si / w.length; p.exp = se / w.length;
        p.src = 'avg'; p.months = w.length;
        p.label = w.length === 1 ? 'الشهر اللي فيه دخل' : ('متوسط ' + w.length + ' شهور فيها دخل');
      } else {
        var t = transferAvg(data);
        if (t > 0) {
          var se2 = 0, ne2 = 0;
          ms.forEach(function (m) { if (Number(m.spent) > 0) { se2 += Number(m.spent) || 0; ne2++; } });
          p.inc = t; p.exp = ne2 ? se2 / ne2 : 0; p.src = 'transfer'; p.months = ne2;
          p.label = 'متوسط التحويلات';
        }
      }
    }
    p.inc = round2(p.inc); p.exp = round2(p.exp); p.surplus = round2(p.inc - p.exp);
    return p;
  }
  function avgOf(data) { var p = picture(data); return { avgIncome: p.inc, avgExpense: p.exp, months: p.months }; }
  /* منين جت الأرقام: دخل ومصروف بس — من غير ما نعيد النتيجة مرتين */
  function breakdown(p) {
    if (!p || p.src === 'none') return '';
    var pre = p.src === 'month' ? '' : 'متوسط ';
    return pre + 'دخل ' + fmt(p.inc) + ' ومصروف ' + fmt(p.exp);
  }
  function sourceLine(p) { var b = breakdown(p); return b ? ('(' + b + '.)') : ''; }
  /* الفاضل المتاح فعلاً دلوقتي (بعد ديون الشهر) */
  function capacity(data) {
    var pic = picture(data), cur = monthNow(data);
    var debts = Number((data && data.debtsThisMonth) || 0);
    return pic.src === 'month' ? round2(pic.inc - cur.spent - debts) : round2(pic.surplus - debts);
  }
  function catAvg(data, id) {
    var ms = monthsOf(data).slice(0, 3), sum = 0, n = 0;
    ms.forEach(function (m) { var v = Number((m.cats || {})[id] || 0); if (v > 0) { sum += v; n++; } });
    return n ? round2(sum / n) : 0;
  }
  function months1(n) { var v = Math.round((Number(n) || 0) * 10) / 10; return String(v); }
  /* السعر الحقيقي: المبلغ بمقياس حياته هو — أكله وشغله. البيانات مش كفاية؟ بيسكت. */
  function realPrice(data, amount) {
    var a = Number(amount) || 0;
    if (!(a > 0)) return '';
    var parts = [];
    var food = catAvg(data, 'food');
    if (food > 0 && a / food >= 0.3) parts.push(months1(a / food) + ' شهر من أكلك (' + fmt(food) + ' في الشهر)');
    var p = picture(data);
    if (p.inc > 0) {
      var day = p.inc / 30;
      if (day > 0) { var dn = Math.round(a / day); parts.push((dn === 1 ? 'يوم' : dn === 2 ? 'يومين' : fmt(dn) + ' ' + (dn <= 10 ? 'أيام' : 'يوم')) + ' شغل (دخلك ' + fmt(p.inc) + ' في الشهر)'); }
    }
    if (!parts.length) return '';
    return 'السعر الحقيقي: ' + fmt(a) + ' = ' + parts.join('، أو ') + '.';
  }
  function thingName(held) { return (held && held.thing && held.thing.word) ? defOf(held.thing.word) : ''; }
  /* الحكم: بينفع ولا لأ، وسبب واحد مفهوم — والرفض بيتسجل لوحده */
  function markVerdict(state, ok, name, amount, reason) {
    state.verdict = { k: ok ? 'ok' : 'bad', name: String(name || ''), amount: Number(amount) || 0, reason: String(reason || '') };
    if (!ok && (Number(amount) || 0) > 0) {
      state.verdict.action = { type: 'said_no', name: String(name || 'حاجة'), amount: Number(amount) || 0, reason: String(reason || ''), date: (state.data && state.data.today) || '' };
    }
    return state.verdict;
  }
  /* التحويلات مش دخل جديد، بس لو مفيش دخل مسجل هي اللي بتحرك الشهر — بنحسبها ونقول */
  function transferAvg(data) {
    var ms = monthsOf(data).slice(0, 3), sum = 0, n = 0;
    ms.forEach(function (m) { var v = (m.cats && m.cats.transfer) || 0; if (v > 0) { sum += v; n++; } });
    return n ? round2(sum / n) : 0;
  }
  function incomeOf(data) { var p = picture(data); return { income: p.inc, source: p.src }; }
  function incomeNote(inc) {
    if (inc && inc.source === 'transfer') return 'بحسب التحويلات (' + fmt(inc.income) + ' في الشهر) كدخل — مفيش دخل مسجل غيرها. ';
    return '';
  }
  function surplusOf(data) { return picture(data).surplus; }
  function monthNow(data) {
    var ms = monthsOf(data);
    var cur = ms.filter(function (m) { return m.ym === data.ym; })[0];
    return cur || { ym: data.ym, spent: 0, income: 0 };
  }
  function leftOf(data) {
    var cur = monthNow(data), p = picture(data);
    var debts = Number(data.debtsThisMonth || 0);
    return { left: round2(p.inc - cur.spent - debts), income: p.inc, spent: cur.spent, debts: debts, usedAvg: p.src === 'avg', src: p.src };
  }
  function catTotal(data, id) {
    var cur = monthNow(data);
    return Number((cur.cats && cur.cats[id]) || 0);
  }

  /* ============ ٦) الردود ============ */
  function replyRecord(slots, linkWord) {
    var name = (CAT_BY_ID[slots.cat] && CAT_BY_ID[slots.cat].name) || 'شخصي';
    return 'تمام، سجلت ' + fmt(slots.amount) + ' جنيه ' + name + '.';
  }
  /* التنبيه مرة واحدة عند أول تعدية، وبعدها بس لو زاد بمقدار معتبر (١٠٪ أو ٢٠٠ جنيه) */
  var WARN_STEP = 0.10, WARN_MIN = 200;
  function budgetLine(data, slots, st) {
    var amt = Number(slots.amount || 0);
    var b = (data.budgets && data.budgets[slots.cat]) || null;
    if (b && slots.type !== 'in') {
      var after = catTotal(data, slots.cat) + amt;
      var nmB = (CAT_BY_ID[slots.cat] || {}).name || '';
      var store = (st && (st.warned || (st.warned = {}))) || {};
      var wk = ((monthNow(data) || {}).key || '') + ':' + slots.cat;
      var seen = store[wk] || 0;
      if (after > b) {
        var step = Math.max(b * WARN_STEP, WARN_MIN);
        if (!seen || after - seen >= step) {
          store[wk] = after;
          return '\n' + nmB + ' عدّى سقفه: ' + fmt(after) + ' من ' + fmt(b) + ' — زيادة ' + fmt(after - b) + ' جنيه.';
        }
        return '';
      }
      if (after >= b * 0.8 && !seen) {
        store[wk] = -1;
        return '\n' + nmB + ' وصل ' + fmt(after) + ' من ' + fmt(b) + ' — فاضل ' + fmt(b - after) + ' جنيه.';
      }
    }
    var mb = Number(data.monthBudget || 0);
    if (mb > 0) {
      var afterM = monthNow(data).spent + amt;
      if (afterM > mb) return '\nخلي بالك: مصروف الشهر هيعدي الميزانية بـ' + fmt(afterM - mb) + ' جنيه.';
    }
    return '';
  }
  function repeatLine(slots) {
    if (slots.recurring !== 'monthly') return '';
    return '\nتحب أضيفها كفاتورة شهرية تتكرر لوحدها؟';
  }

  /* ============ ٧) الحالة والسؤال المعلّق ============ */
  var STATE_TTL = 30 * 60 * 1000;
  /* أسئلة متابعة قصيرة بتخص المحادثة اللي مفتوحة — مش موضوع جديد */
  var FOLLOW = /(ما تعرفش|مش عارف تحسبها|مش عارفه تحسبها|احسبها|ليه|ازاي|يعني ايه|ما ينفعش|ينفع تحسبها|مش فاهم)/;
  var WHY = {
    price: 'بكام؟',
    income: 'محتاج أعرف دخلك في الشهر عشان أحسب الفايض — دخلك كام؟',
    cash_or_installments: 'تدفع كاش ولا أقساط؟',
    save_months: 'على كام شهر تحبها؟',
    amount: 'بكام؟',
    category: 'على إيه المصروف ده؟',
    newcat: 'أعمله بند جديد؟ قول أيوه أو لأ.',
    repeat: 'أضيفها فاتورة شهرية؟ أيوه أو لأ.',
    months: 'على كام شهر؟',
    jameya_share: 'الجمعية بكام في الشهر؟',
    jameya_months: 'على كام شهر، وهتقبض امتى؟',
    bulk_total: 'تقريبًا بكام؟',
    goal: 'عايز توصل لكام؟',
    party: 'مين؟',
    which_amount: 'في أكتر من مبلغ — أسجل أنهي واحد؟'
  };
  /* السؤال المعلّق بيفضل عايش بعد إعادة تحميل الصفحة، زي ما المحادثة نفسها بتفضل */
  var CTX_KEY = 'masareef.chatctx.v1', CTX_TTL = 30 * 60 * 1000;
  function saveCtx(state) {
    try {
      if (typeof localStorage === 'undefined' || !state) return;
      localStorage.setItem(CTX_KEY, JSON.stringify({
        pending: state.pending || null, lastCalc: state.lastCalc || null,
        lastOptions: state.lastOptions || null, turns: state.turns || 0, at: Date.now()
      }));
    } catch (e) {}
  }
  function loadCtx(st) {
    try {
      if (typeof localStorage === 'undefined') return st;
      var c = JSON.parse(localStorage.getItem(CTX_KEY) || 'null');
      if (c && c.at && Date.now() - c.at < CTX_TTL) {
        st.pending = c.pending || null;
        st.lastCalc = c.lastCalc || null;
        st.lastOptions = c.lastOptions || null;
        st.turns = Number(c.turns) || 0;
        st.lastAt = Number(c.at) || 0;
        if (st.pending) st.pending.sessionId = st.sessionId;
      }
    } catch (e) {}
    return st;
  }
  function newState(data) {
    return loadCtx({ data: data || null, pending: null, links: {}, turns: 0, lastAt: 0, sessionId: 's1', log: [], createdCats: [] });
  }
  function out(state, reply, extra) {
    var acts = (extra && extra.actions) || [];
    var v = state.verdict || null;
    if (v && v.action) acts = acts.concat([v.action]);
    var r = { reply: reply, actions: acts, pending: state.pending || null, verdict: v };
    if (extra && extra.pending !== undefined) { state.pending = extra.pending; r.pending = state.pending; }
    state.log.push({ at: state.turns, reply: reply });
    return r;
  }
  function ask(state, kind, question, held, extra) {
    if (kind === 'pick_intent') {
      state.lastOptions = { options: (held && held.options) || [], at: state.turns, text: (held && held.text) || '', slots: (held && held.slots) || {} };
    }
    state.pending = {
      kind: kind, question: question, reask: question,
      held: held || {}, noProgress: 0, askedAt: state.turns,
      sessionId: state.sessionId
    };
    return out(state, question, Object.assign({ actions: (extra && extra.actions) || [] }, { pending: state.pending }));
  }
  function isComplete(cls) {
    if (!cls) return false;
    if (cls.intent === 'smalltalk' || cls.intent === 'out_of_scope') return true;
    if (cls.intent === 'query_total' || cls.intent === 'query_category' || cls.intent === 'query_left' || cls.intent === 'query_debt') return true;
    if (cls.intent === 'compare') return true;
    if (cls.intent.indexOf('scenario_') === 0) return true;
    if (cls.intent === 'edit' || cls.intent === 'cancel') return true;
    if (cls.intent.indexOf('record_') === 0 && cls.slots.amount) return true;
    return false;
  }

  /* ============ ٧.٥) «ليه؟» — نفس الأرقام اللي بنى عليها رده ============ */
  var WHY_Q = /^(ليه|ليه كده|ازاي|ازاي كده|يعني ايه|مش فاهم|مش فاهمه|وضح|وضحلي|اشرحلي|فسرلي|بس ليه)$/;
  function explainLast(state) {
    var c = state.lastCalc;
    if (!c) return 'مش فاهمك — قوللي تاني عايز تعرف إيه.';
    if (c.kind === 'inst') {
      return 'لأن القسط ' + fmt(c.pay) + ' وفاضلك ' + fmt(c.surplus) + '، فبيفضل معاك ' + fmt(c.rest) + ' في الشهر — حوالي ' + fmt(c.perDay) + ' في اليوم. القسط لوحده ' + c.share + '٪ من فاضلك.';
    }
    if (c.kind === 'cash') {
      return 'لأن ' + (c.thing ? defOf(c.thing.word) : 'الحاجة') + ' بـ' + fmt(c.price) + ' وفاضلك ' + fmt(c.surplus) + ' في الشهر، فمحتاج ' + monthsWord(c.need) + ' تحوشها من غير ما تلمس باقي مصاريفك.';
    }
    if (c.kind === 'save') {
      return 'لأن هدفك ' + fmt(c.target) + ' وفاضلك ' + fmt(c.surplus) + ' في الشهر، فمحتاج ' + monthsWord(c.need) + ' على الأقل.';
    }
    if (c.kind === 'bulk') {
      return 'لأن فاضل الشهر ' + fmt(c.left) + ' والمصاريف اللي بتقول عليها ' + fmt(c.total) + '، فالفرق ' + fmt(Math.abs(c.left - c.total)) + (c.total > c.left ? ' أكتر من الفاضل.' : ' في السهولة.');
    }
    if (c.kind === 'record') {
      return 'لأنك قلت ' + fmt(c.amount) + ' جنيه ' + (c.cat || '') + '، وسجلتها زي ما قلت.';
    }
    return 'مش فاهمك — قوللي تاني عايز تعرف إيه.';
  }

  /* ============ ٨) الإجابة ============ */
  function answer(state, text, nowMs) {
    var res = answerCore(state, text, nowMs);
    saveCtx(state);
    return res;
  }
  function answerCore(state, text, nowMs) {
    state = state || newState(null);
    if (!state.links) state.links = {};
    state.verdict = null;
    state.turns = (state.turns || 0) + 1;
    var now = nowMs || Date.now();
    var t = normalise(text);
    var bareAmt = bareAmount(text);

    if (state.pending) {
      if ((state.lastAt && now - state.lastAt > STATE_TTL) || state.pending.sessionId !== state.sessionId) state.pending = null;
    }
    state.lastAt = now;

    if (CANCEL_RE.test(t)) {
      state.pending = null;
      return out(state, 'خلاص سيبناها. قوللي لما تحتاج حاجة.', { pending: null });
    }

    /* «ليه؟ / إزاي؟» بعد أي رد فيه أرقام: نشرح نفس الأرقام، سواء فيه سؤال مفتوح أو لأ */
    if (state.lastCalc && WHY_Q.test(t)) return out(state, explainLast(state), { pending: state.pending });

    /* سؤال متابعة قصير والكلام مفتوح: نرد جوه المحادثة، مش «مش شغلي» */
    if (state.pending && t.length <= 40 && FOLLOW.test(t)) {
      var kk = state.pending.kind;
      state.pending.noProgress = (state.pending.noProgress || 0) + 1;
      if (state.pending.noProgress >= 4) { state.pending = null; return out(state, 'خلاص سيبناها. قوللي تاني لما تحب.', { pending: null }); }
      return out(state, 'أقدر. ' + (WHY[kk] || 'كمّل معايا وأنا أحسبها.'), { pending: state.pending });
    }


    /* رقم لوحده ومفيش سؤال مفتوح: مش بنسجل حاجة على طول — بنسأل الأول */
    if (!state.pending && bareAmt) {
      return ask(state, 'bare_amount', 'الـ' + fmt(bareAmt.value) + ' دي مصروف ولا دخل؟', { amount: bareAmt.value });
    }

    var cls = classifyIntent(text, state);

    var barePick = lastOptionPick(text, state);
    if (barePick) return barePick;

    if (state.pending) {
      /* رقم لوحده والسؤال مش سؤال رقم: منسجلش حاجة — نعيد السؤال */
      var NUM_KINDS = ['amount', 'which_amount', 'price', 'income', 'months', 'save_months', 'jameya_share', 'jameya_months', 'bulk_total', 'bare_amount'];
      if (bareAmt && NUM_KINDS.indexOf(state.pending.kind) < 0) {
        state.pending.noProgress = (state.pending.noProgress || 0) + 1;
        return out(state, state.pending.reask, { pending: state.pending });
      }
      var used = consumePending(state, text, cls);
      if (used) return used;
      if (cls.intent === 'unsure' && (cls.options || []).length) {
        var pp = state.pending;
        var txtO = 'مش متأكد منك. ده إيه؟\n' +
          cls.options.map(function (o, i) { return (i + 1) + '. ' + o.label; }).join('\n') +
          '\n(ولسه بسألك: ' + pp.reask + ')';
        return out(state, txtO, { pending: pp });
      }
      if (isComplete(cls)) {
        /* جملة كاملة مش إجابة للسؤال: نجاوبها ونسيب السؤال معلّق (مرتين بالكتير) */
        var p0 = state.pending;
        p0.detours = (p0.detours || 0) + 1;
        var ansNew = handle(state, cls, text);
        if ((!state.pending || state.pending === p0) && p0.detours <= 2 && p0.kind !== 'newcat' && p0.kind !== 'repeat') {
          state.pending = p0;
          ansNew.reply = String(ansNew.reply || '') + '\n(ولسه بسألك: ' + p0.reask + ')';
          ansNew.pending = state.pending;
        }
        return ansNew;
      }
      else {
        state.pending.noProgress = (state.pending.noProgress || 0) + 1;
        if (state.pending.noProgress >= 3) {
          state.pending = null;
          return out(state, 'خلاص سيبناها. قوللي تاني لما تحب.', { pending: null });
        }
        return out(state, state.pending.reask, { pending: state.pending });
      }
    }
    return handle(state, cls, text);
  }

  /* رقم لوحده بعد ما عرضنا اختيارات = اختيار، مش مبلغ */
  function lastOptionPick(text, state) {
    var m = normalise(text).match(/^([1-9])$/);
    if (!m || !state || !state.lastOptions) return null;
    var lo = state.lastOptions;
    if ((state.turns || 0) - (lo.at || 0) > 4) return null;
    var opt = (lo.options || [])[Number(m[1]) - 1];
    if (!opt) return null;
    memLearn(lo.text || text, opt.intent);
    var saved = lo.slots || {};
    state.pending = null;
    state.lastOptions = null;
    var res = handle(state, { intent: opt.intent, slots: saved, reply: null }, lo.text || text);
    if (res && res.reply) res.reply = 'تمام، فهمتها: ' + opt.label + '.\n' + res.reply;
    return res;
  }
  var DUNNO_RE = /^(مش عارف|معرفش|مش عارفه|مش متاكد|مش متأكد|مش فاكر|نسيت|تقريبا|تقريبًا|مش عارف والله)/;
  var DUNNO_MSG = {
    price: 'معلش، اكتب سعر تقريبي وأنا أحسبها على طول.',
    amount: 'اكتب المبلغ اللي فاكره، ولو تقريبي مفيش مشكلة.',
    which_amount: 'في أكتر من مبلغ — اكتب المبلغ اللي تقصده.',
    cash_or_installments: 'تحب تدفعها كاش ولا أقساط؟',
    months: 'اكتب عدد الشهور، من ١ لـ٦٠.',
    save_months: 'على كام شهر تحب تحوشها؟',
    category: 'على إيه؟ اكتب كلمة واحدة وأنا أسجلها في بندها.',
    income: 'دخلك في الشهر كام؟ اكتب رقم تقريبي وأنا أكمل.',
    repeat: 'تتكرر كل شهر؟ قوللي أيوه ولا لأ.',
    newcat: 'أعمله بند جديد وأسجل فيه؟ أيوه ولا لأ.',
    party: 'مين الشخص؟ اكتب اسمه.',
    jameya_share: 'بتدفع كام في الشهر في الجمعية؟',
    jameya_months: 'على كام شهر الجمعية؟',
    bulk_total: 'إجمالي المصاريف اللي في دماغك كام؟'
  };
  function consumePending(state, text, cls) {
    var p = state.pending, held = p.held || {}, amt, cat, w;
    /* «مش عارف» = إجابة، مش كلام جديد: نطمّن ونسيب السؤال مفتوح */
    if (DUNNO_RE.test(normalise(text))) {
      return out(state, DUNNO_MSG[p.kind] || 'معلش، قوللي أقرب حاجة في دماغك وأنا أكمل.', { pending: p });
    }
    if (p.kind === 'amount' || p.kind === 'which_amount') {
      amt = parseAmount(text);
      if (amt.ok) { held.amount = amt.value; p.held = held; return continueRecord(state, held, p); }
      if (amt.reason === 'multiple') return out(state, 'في أكتر من مبلغ. أسجل كام؟', { pending: p });
      return null;
    }
    if (p.kind === 'category') {
      var c = catFromText(text, state.links);
      if (!c && isComplete(cls) && cls.intent !== 'record_out' && cls.intent !== 'record_in') return null;
      if (c) { held.cat = c.id; p.held = held; return continueRecord(state, held, p); }
      var STOPW = ['علي', 'على', 'في', 'من', 'الي', 'ل', 'ب', 'ده', 'دي', 'دا', 'كان', 'حاجه'];
      w = tokens(text).filter(function (x) { return !/^\d/.test(x) && x.length > 1 && STOPW.indexOf(x) < 0; })[0];
      if (w) {
        held.pendingWord = w; p.held = held;
        return ask(state, 'newcat', 'مفيش بند اسمه «' + w + '». أعمله وأسجل فيه ' + fmt(held.amount) + ' جنيه؟', held);
      }
      return null;
    }
    if (p.kind === 'newcat') {
      var tt = tokens(text).join(' ');
      if (/^(ايوه|اه|ايوة|ايوا|ماشي|تمام|اكيد|طبعا|يلا)/.test(tt)) {
        var nm = held.pendingWord;
        state.links[fold(nm)] = 'c_' + nm;
        state.createdCats = (state.createdCats || []).concat([nm]);
        state.pending = null;
        return out(state, 'عملت بند «' + nm + '» وسجلت فيه ' + fmt(held.amount) + ' جنيه.', {
          actions: [{ type: 'create_cat', name: nm, id: 'c_' + nm }, { type: 'add_tx', kind: held.type || 'out', amount: held.amount, cat: 'c_' + nm, catName: nm, date: held.date, note: held.text }], pending: null
        });
      }
      if (/^(لا|لأ|مش|بلاش)/.test(tt)) {
        held.cat = 'personal'; p.held = held;
        state.pending = null;
        return out(state, 'تمام، سجلتها في شخصي: ' + fmt(held.amount) + ' جنيه.', { actions: [{ type: 'add_tx', kind: held.type || 'out', amount: held.amount, cat: 'personal', date: held.date, note: held.text }], pending: null });
      }
      return null;
    }
    if (p.kind === 'income') {
      var amtI = parseAmount(text);
      if (amtI.ok) {
        held.income = amtI.value;
        p.held = held;
        var actsI = [{ type: 'add_tx', kind: 'in', amount: amtI.value, cat: 'income', date: (state.data && state.data.today) || '', note: 'دخل' }];
        if (state.data) {
          if (!state.data.months || !state.data.months.length) {
            state.data.months = [{ ym: state.data.ym, label: '', spent: 0, income: amtI.value, cats: {} }];
          } else {
            state.data.months[0].income = round2((Number(state.data.months[0].income) || 0) + amtI.value);
          }
        }
        state.pending = null;
        if (held.price) {
          return ask(state, 'cash_or_installments', 'تمام، سجلت دخلك ' + fmt(amtI.value) + ' جنيه في الشهر. تحب نحسبها كاش ولا أقساط؟', held, { actions: actsI });
        }
        return out(state, 'تمام، سجلت دخلك ' + fmt(amtI.value) + ' جنيه في الشهر.', { actions: actsI, pending: null });
      }
      return null;
    }
    if (p.kind === 'save_months') {
      var mo1 = normalise(text).match(/(\d+)/);
      var nm1 = mo1 ? Number(mo1[1]) : 0;
      if (nm1 > 0 && nm1 <= 240) { held.wantMonths = nm1; p.held = held; return saveMonthsAdvice(state, held, p); }
      return null;
    }
    if (p.kind === 'repeat') {
      var ty = tokens(text).join(' ');
      if (/^(ايوه|اه|ايوة|ايوا|ماشي|تمام|اكيد|طبعا|يلا)/.test(ty)) {
        state.pending = null;
        return out(state, 'تمام، هتتكرر كل شهر لوحدها.', { actions: [{ type: 'add_recurring', amount: held.amount, cat: held.cat, name: held.text, party: held.party }], pending: null });
      }
      if (/^(لا|لأ|مش|بلاش)/.test(ty)) { state.pending = null; return out(state, 'ماشي، سجلتها المرة دي بس.', { pending: null }); }
      return null;
    }
    if (p.kind === 'party') {
      w = tokens(text).filter(function (x) { return !/^\d/.test(x); })[0];
      if (w) { held.party = w; p.held = held; return finishDebt(state, held, p); }
      return null;
    }
    if (p.kind === 'cash_or_installments') {
      var tc = normalise(text);
      var spNow = round2(incomeOf(state.data || {}).income - avgOf(state.data || {}).avgExpense);
      if (spNow <= 0) {
        if (/(كاش|مره واحده|علي طول|علي بعضه|كله مره)/.test(tc)) { p.held.mode = 'cash'; return noFitAdvice(state, p.held, 'cash'); }
        if (/(قسط|اقساط|تقسيط|بالتقسيط)/.test(tc)) { p.held.mode = 'inst'; return noFitAdvice(state, p.held, 'inst'); }
      }
      if (/(كاش|مره واحده|علي طول|علي بعضه|كله مره)/.test(tc)) { held.mode = 'cash'; p.held = held; return cashAdvice(state, held, p); }
      if (/(قسط|اقساط|تقسيط|بالتقسيط)/.test(tc)) {
        held.mode = 'inst'; p.held = held;
        var mm0 = tc.match(/(\d+)\s*شهر/);
        if (mm0 && Number(mm0[1]) > 0 && Number(mm0[1]) <= 60) { held.months = Number(mm0[1]); return instAdvice(state, held, p); }
        return ask(state, 'months', 'على كام شهر؟', held);
      }
      return null;
    }
    if (p.kind === 'months') {
      if (/(كاش|مره واحده|علي طول|كله مره)/.test(normalise(text))) { held.mode = 'cash'; p.held = held; return cashAdvice(state, held, p); }
      var m = normalise(text).match(/(\d+)/);
      var n = m ? Number(m[1]) : (parseAmount(text).ok ? parseAmount(text).value : 0);
      if (n > 0 && n <= 60) { held.months = n; p.held = held; return instAdvice(state, held, p); }
      return out(state, 'كام شهر؟ اكتب رقم من ١ لـ٦٠.', { pending: p });
    }
    if (p.kind === 'pick_intent') {
      var pick = pickFrom(text, p.held.options);
      if (pick) {
        var saved = p.held.slots || {};
        memLearn(p.held.text, pick.intent);
        state.pending = null;
        var res = handle(state, { intent: pick.intent, slots: saved, reply: null }, p.held.text);
        if (res && res.reply) res.reply = 'تمام، فهمتها: ' + pick.label + '.\n' + res.reply;
        return res;
      }
      /* مش اختيار من القايمة: نسيبه يكمل كلامه عادي والسؤال يفضل معلّق */
      return null;
    }
    if (p.kind === 'price') {
      amt = parseAmount(text);
      if (amt.ok && amt.value > 0 && amt.value < 100) {
        return out(state, 'الـ' + fmt(amt.value) + ' جنيه؟ ولا قصدك ' + fmt(amt.value * 1000) + '؟ اكتب الرقم كامل وأنا أكمل.', { pending: p });
      }
      if (amt.ok) {
        held.price = amt.value; p.held = held;
        var picP = picture(state.data || {});
        var nmP = thingName(held);
        if (picP.src === 'none') return ask(state, 'income', 'عشان أحكم على ' + (nmP || 'الحاجة دي') + ' صح، محتاج أعرف دخلك. دخلك في الشهر كام؟', held);
        return ask(state, 'cash_or_installments', (nmP ? nmP + ' بـ' + fmt(amt.value) + '. ' : 'تمام. ') + payQ(held.thing), held);
      }
      return null;
    }
    if (p.kind === 'bare_amount') {
      var tb = normalise(text);
      if (/(مصروف|صرفت|دفعت|خرج|اشتريت|كلت)/.test(tb)) { held.type = 'out'; p.held = held; return ask(state, 'category', 'على إيه الـ' + fmt(held.amount) + '؟', held); }
      if (/(دخل|قبضت|مرتب|راتب|جالي|وصلني|استلمت|حولت|تحويل)/.test(tb)) {
        state.pending = null;
        return out(state, 'تمام، سجلت دخل ' + fmt(held.amount) + ' جنيه.', { actions: [{ type: 'add_tx', kind: 'in', amount: held.amount, cat: 'income', note: 'دخل' }], pending: null });
      }
      if (/(مش|بلاش|لا|سيب|الغي)/.test(tb)) { state.pending = null; return out(state, 'خلاص سيبناها.', { pending: null }); }
      return null;
    }
    if (p.kind === 'jameya_share') {
      amt = parseAmount(text);
      if (amt.ok) { held.share = amt.value; p.held = held; return ask(state, 'jameya_months', 'على كام شهر، وهتقبض امتى؟', held); }
      return null;
    }
    if (p.kind === 'jameya_months') {
      var mm = normalise(text).match(/(\d+)/);
      var cnt = mm ? Number(mm[1]) : 0;
      if (cnt > 0 && cnt <= 60) { held.months = cnt; p.held = held; return jameyaAdvice(state, held, p); }
      return out(state, 'على كام شهر؟ اكتب رقم.', { pending: p });
    }
    if (p.kind === 'bulk_total') {
      amt = parseAmount(text);
      if (amt.ok) { held.total = amt.value; p.held = held; return bulkAdvice(state, held, p); }
      return null;
    }
    if (p.kind === 'goal') {
      amt = parseAmount(text);
      if (amt.ok) { held.target = amt.value; p.held = held; return saveAdvice(state, held, p); }
      return null;
    }
    return null;
  }

  /* ============ ١١) التسجيل والسلف ============ */
  /* الاسم اللي بعد الفعل ومش بند معروف = اقتراح بند جديد */
  var SKIP = ['علي', 'علي', 'في', 'من', 'الي', 'ل', 'ب', 'النهارده', 'امبارح', 'امس', 'الشهر', 'ده', 'دي', 'دا', 'جنيه', 'كمان', 'بس',
    'انا', 'انت', 'هو', 'هي', 'احنا', 'هما', 'كنت', 'كان', 'رحت', 'عديت', 'بعدين', 'بعدها', 'قبل', 'الصبح', 'النهاردة', 'اخر', 'الاخر',
    'شحنت', 'غسلت', 'اتعشيت', 'صلحت', 'جبت', 'شريت', 'خلصت', 'حولت', 'سجل', 'ضيف', 'كلفني', 'وصلت', 'خد', 'طلع', 'بقى', 'بقيت'];
  function nounOf(text) {
    var t = tokens(text), out = null;
    for (var i = 0; i < t.length; i++) {
      var w = String(t[i] || '').replace(/[.،,]+$/, '');
      if (!w) continue;
      if (/^\d/.test(w) || NUM[fold(w)] != null || NUM[normNumWord(w)] != null) continue;
      if (SKIP.indexOf(w) >= 0) continue;
      if (VERB_OUT.indexOf(w) >= 0 || VERB_IN.indexOf(w) >= 0) continue;
      if (/^(صرفت|دفعت|اشتريت|كلت|شربت|رحت|خدت|اخدت|حجزت|سددت|طلعت)$/.test(w)) continue;
      if (catFromText(w, null)) continue;
      out = w; break;
    }
    return out;
  }
  /* ============ ١٠.٥) الكلام عن الحاجة اللي هو قالها ============ */
  var BUY_VERBS = ['اجيب', 'هجيب', 'جيب', 'اشتري', 'هشتري', 'اشتريت', 'شاري', 'هاخد', 'اخد', 'خدت'];
  function objectOf(text) {
    var t = tokens(text);
    for (var i = 0; i < t.length - 1; i++) {
      if (BUY_VERBS.indexOf(t[i]) >= 0) {
        var w = t[i + 1];
        if (!/^\d/.test(w) && SKIP.indexOf(w) < 0 && VERB_OUT.indexOf(w) < 0 && NUM[fold(w)] == null) return w;
      }
    }
    return null;
  }
  function disp(w) { return String(w || '').replace(/ه$/, 'ة'); }          /* تلاجه ← تلاجة */
  function isFem(w) { return /(ه|ة)$/.test(String(w || '')); }
  function defOf(w) { var d = disp(w); return /^ال/.test(d) ? d : 'ال' + d; }
  function thingFor(slots) {
    if (!slots) return null;
    if (slots.obj) return { word: slots.obj };
    if (slots.cat) { var cn = slots.cat.name || (CAT_BY_ID[slots.cat.id] && CAT_BY_ID[slots.cat.id].name); if (cn) return { word: cn }; }
    return null;
  }
  function priceQ(thing) {
    if (!thing || !thing.word) return 'بكام؟';
    return defOf(thing.word) + (isFem(thing.word) ? ' دي سعرها كام؟' : ' ده سعره كام؟');
  }
  function payQ(thing) {
    return (thing && thing.word) ? ('تدفع ' + defOf(thing.word) + ' كاش ولا أقساط؟') : 'تدفع كاش ولا أقساط؟';
  }
  function amountQ(thing) {
    return (thing && thing.word) ? (defOf(thing.word) + ' بكام؟') : 'بكام؟';
  }
  /* صيغة الرد على التسجيل — بتتغيّر عشان ما تتكررش */
  var ACK_OUT = [
    function (a, n) { return 'تمام، سجلت ' + a + ' جنيه ' + n + '.'; },
    function (a, n) { return a + ' جنيه على ' + n + '.'; },
    function (a, n) { return 'سجلت ' + a + ' جنيه ' + n + '.'; },
    function (a, n) { return 'ماشي — ' + a + ' جنيه ' + n + '.'; }
  ];
  var ACK_IN = [
    function (a) { return 'تمام، سجلت دخل ' + a + ' جنيه.'; },
    function (a) { return 'دخل ' + a + ' جنيه اتسجل.'; },
    function (a) { return 'سجلت دخل ' + a + ' جنيه.'; }
  ];
  function ackIdx(state, key, n) {
    state.ack = state.ack || {};
    var i = state.ack[key] || 0;
    state.ack[key] = i + 1;
    return i % n;
  }

  function startRecord(state, cls, kind) {
    var s = cls.slots;
    var held = { type: kind, amount: s.amount, cat: s.cat ? s.cat.id : null, date: s.date, party: s.party, text: s.text, recurring: s.recurring, thing: thingFor(s) };
    if (s.amountReason === 'multiple') return ask(state, 'which_amount', 'في أكتر من مبلغ في الجملة. أسجل كام؟', held);
    if (s.amountReason === 'vague') return ask(state, 'amount', 'شوية دي كام؟', held);
    if (kind === 'out' && !held.cat && s.amount) {
      var nw = nounOf(s.text);
      if (nw && nw.length > 2) { held.pendingWord = nw; return ask(state, 'newcat', 'مفيش بند اسمه «' + nw + '». أعمله وأسجله فيه؟', held); }
    }
    return continueRecord(state, held, state.pending);
  }
  function continueRecord(state, held, p) {
    if (!held.amount) return ask(state, 'amount', amountQ(held.thing), held);
    if (held.type === 'in') held.cat = 'income';          /* الدخل مش محتاج بند */
    if (!held.cat) return ask(state, 'category', 'على إيه الـ' + fmt(held.amount) + '؟', held);
    state.pending = null;
    var name = (CAT_BY_ID[held.cat] && CAT_BY_ID[held.cat].name) || held.cat;
    var acts = [{ type: 'add_tx', kind: held.type || 'out', amount: held.amount, cat: held.cat, catName: name, date: held.date, party: held.party, note: held.text }];
    var reply = held.type === 'in'
      ? ACK_IN[ackIdx(state, 'in', ACK_IN.length)](fmt(held.amount))
      : ACK_OUT[ackIdx(state, 'out', ACK_OUT.length)](fmt(held.amount), name);
    if (held.type !== 'in') reply += budgetLine(state.data || {}, held, state);
    if (held.party) reply += '\n(' + held.party + ')';
    if (held.recurring === 'monthly') return ask(state, 'repeat', reply + repeatLine(held), held, { actions: acts });
    state.lastCalc = { kind: 'record', amount: held.amount, cat: name };
    return out(state, reply, { actions: acts, pending: null });
  }
  function startDebt(state, cls, kind) {
    var s = cls.slots;
    var held = { type: kind, amount: s.amount, party: s.party, date: s.date, text: s.text };
    if (!held.amount) return ask(state, 'amount', (kind === 'lend' ? 'سلفت كام؟' : 'استلفت كام؟'), held);
    if (!held.party) return ask(state, 'party', (kind === 'lend' ? 'سلفت مين؟' : 'استلفت من مين؟'), held);
    return finishDebt(state, held, state.pending);
  }
  function finishDebt(state, held, p) {
    state.pending = null;
    var what = held.type === 'lend' ? 'سلفة اديتها' : 'سلفة خدتها';
    return out(state, 'تمام، سجلت ' + what + ' ' + fmt(held.amount) + ' جنيه' + (held.party ? ' لـ' + held.party : '') + '.', {
      actions: [{ type: 'add_debt', kind: held.type, amount: held.amount, party: held.party, date: held.date }], pending: null
    });
  }

  /* ============ ١٢) المستشار ============ */
  /* الحكم: «ينفع» أو «مش هينفع» الأول، وبعده جملة واحدة بأرقامه.
     الرقم اللي بيتقال مرة واحدة بس؛ تفصيل الدخل والمصروف بيروح للكارت أو لسؤال «ليه؟». */
  function pricePhrase(nm, price) {
    return nm ? (nm + ' بـ' + fmt(price)) : ('المبلغ ' + fmt(price));
  }
  function cashAdvice(state, held, p) {
    var d = state.data || {}, pic = picture(d), price = Number(held.price) || 0;
    var nm = thingName(held), cap = capacity(d);
    var label = nm || ('الـ' + fmt(price) + ' جنيه'), pr = pricePhrase(nm, price);
    if (pic.src === 'none') {
      return ask(state, 'income', 'عشان أحكم على ' + (nm || 'الحاجة دي') + '، محتاج أعرف دخلك في الشهر. دخلك كام؟', held);
    }
    if (cap <= 0 || price > cap) {
      var gap = round2(price - cap);
      markVerdict(state, false, label, price,
        'فاضلك ' + fmt(cap) + ' من ' + breakdown(pic) + (cap > 0 ? ' — ناقص ' + fmt(gap) + '.' : ' — مفيش فايض.'));
      var msgB = 'مش هينفع تدفع ' + label + ' كاش دلوقتي — ' +
        (cap > 0 ? ('فاضل من الشهر ' + fmt(cap) + ' و' + pr + '، ناقص ' + fmt(gap) + '.') : ('مفيش فايض في الشهر: ' + breakdown(pic) + '.')) +
        (cap <= 0 ? ' محتاج تقلل مصروفك ' + fmt(round2(price - cap)) + ' عشان تجيبها.' : '');
      var rpB = realPrice(d, price);
      if (rpB) msgB += '\n' + rpB;
      return out(state, msgB, { pending: null });
    }
    var leftAfter = round2(cap - price);
    markVerdict(state, true, label, price,
      'فاضلك ' + fmt(cap) + ' من ' + breakdown(pic) + ' — ' + pr + '، ' + (leftAfter > 0 ? 'يفضل ' + fmt(leftAfter) + '.' : 'هياخد الفاضل كله.'));
    var msg = 'ينفع تدفع ' + label + ' كاش — ' + pr + ' وفاضل من الشهر ' + fmt(cap) + '، ' +
      (leftAfter > 0 ? ('هيفضل معاك ' + fmt(leftAfter) + '.') : 'هياخد الفاضل كله، يفضل تستنى الشهر الجاي.');
    var rp = realPrice(d, price);
    if (rp) msg += '\n' + rp;
    state.lastCalc = { kind: 'cash', price: price, surplus: cap, need: 1, thing: held.thing };
    return out(state, msg, { pending: null });
  }
  function noFitAdvice(state, held, mode) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), price = Number(held.price) || 0;
    var nm = thingName(held), cap = capacity(d);
    var label = nm || ('الـ' + fmt(price) + ' جنيه'), pr = pricePhrase(nm, price);
    markVerdict(state, false, label, price,
      cap > 0 ? ('فاضلك ' + fmt(cap) + ' من ' + breakdown(pic) + ' — ناقص ' + fmt(round2(price - cap)) + '.')
              : ('مفيش فايض في الشهر: ' + breakdown(pic) + '.'));
    var msg = 'مش هينفع تدفع ' + label + ' دلوقتي — ' +
      (cap > 0 ? ('فاضل من الشهر ' + fmt(cap) + ' و' + pr + '، ناقص ' + fmt(round2(price - cap)) + '.')
               : ('مفيش فايض في الشهر (' + breakdown(pic) + ').'));
    if (mode === 'inst') {
      var n = Number(held.months) || 12, pay = round2(price / n);
      msg += ' ولو أقساط على ' + monthsWord(n) + '، القسط ' + fmt(pay) + ' — يعني محتاج تقلل مصروفك ' + fmt(round2(pay - Math.max(0, cap))) + ' كل شهر.';
    }
    var rpN = realPrice(d, price);
    if (rpN) msg += '\n' + rpN;
    return out(state, msg, { pending: null });
  }
  function saveMonthsAdvice(state, held, p) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), price = Number(held.price) || 0;
    var want = Number(held.wantMonths) || 0, nm = thingName(held), cap = capacity(d);
    var label = nm || ('الـ' + fmt(price) + ' جنيه');
    if (pic.src === 'none') return out(state, 'محتاج أعرف دخلك عشان أحسبها صح. دخلك في الشهر كام؟', { pending: null });
    if (cap <= 0) {
      markVerdict(state, false, label, price, 'مفيش فايض تحوش منه: ' + breakdown(pic) + '.');
      return out(state, 'مش هينفع تحوش ' + fmt(price) + ' لـ' + (nm || 'الحاجة دي') + ' — مفيش فايض في الشهر (' + breakdown(pic) + ').', { pending: null });
    }
    var need = Math.max(1, Math.ceil(price / cap));
    var per = want > 0 ? round2(price / want) : 0;
    state.lastCalc = { kind: 'save', target: price, surplus: cap, need: need };
    if (want > 0 && per > cap) {
      markVerdict(state, false, label, price, 'محتاج تحوش ' + fmt(per) + ' في الشهر وفاضلك ' + fmt(cap) + '.');
      return out(state, 'مش هينفع ' + label + ' في ' + monthsWord(want) + ' — محتاج تحوش ' + fmt(per) + ' وفاضلك ' + fmt(cap) + '. أسرع حاجة تقدر عليها ' + monthsWord(need) + '.', { pending: null });
    }
    markVerdict(state, true, label, price, 'تحوش ' + fmt(per) + ' من فاضل ' + fmt(cap) + '.');
    return out(state, 'ينفع ' + label + ' في ' + monthsWord(want) + ' — تحوش ' + fmt(per) + ' في الشهر من فاضل ' + fmt(cap) + '، وهيفضل معاك ' + fmt(round2(cap - per)) + '.', { pending: null });
  }
  function instAdvice(state, held, p) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), price = Number(held.price) || 0;
    var n = Number(held.months) || 12, nm = thingName(held), cap = capacity(d);
    var label = nm || ('الـ' + fmt(price) + ' جنيه');
    if (pic.src === 'none') return ask(state, 'income', 'محتاج أعرف دخلك الأول عشان أحسب القسط. دخلك في الشهر كام؟', held);
    var pay = round2(price / n), total = round2(pay * n);
    var base = cap > 0 ? cap : 0;
    var pct = base > 0 ? Math.round(pay / base * 100) : 100;
    if (base <= 0 || pct > 70) {
      var big = pay > base;
      markVerdict(state, false, label, price,
        'القسط ' + fmt(pay) + ' وفاضلك ' + fmt(base) + (big ? ' — القسط أكبر من الفاضل.' : ' — ' + pct + '٪ منه.'));
      return out(state, 'مش هينفع ' + label + ' أقساط ' + monthsWord(n) + ' — القسط ' + fmt(pay) + ' و' + (big ? ('فاضل الشهر ' + fmt(base) + '، القسط أكبر من الفاضل كله.') : ('فاضل الشهر ' + fmt(base) + '، القسط لوحده ' + pct + '٪ منه.')) + ' محتاج تقلل مصروفك ' + fmt(round2(pay - base)) + ' في الشهر.', { pending: null });
    }
    var head = 'القسط ' + fmt(pay) + ' من فاضل ' + fmt(base) + ' (' + pct + '٪)، وهيفضل معاك ' + fmt(round2(base - pay)) + '.';
    if (pct > 35) {
      markVerdict(state, true, label, price, 'القسط ' + fmt(pay) + ' = ' + pct + '٪ من فاضلك ' + fmt(base) + '.');
      return out(state, 'ينفع، بس هيضغط الشهر — ' + label + ' أقساط ' + monthsWord(n) + ': ' + head, { pending: null });
    }
    markVerdict(state, true, label, price, 'القسط ' + fmt(pay) + ' = ' + pct + '٪ من فاضلك ' + fmt(base) + '.');
    return out(state, 'ينفع ' + label + ' أقساط ' + monthsWord(n) + ' — إجمالي ' + fmt(total) + '، ' + head, { pending: null });
  }
  function bulkAdvice(state, held, p) {
    state.pending = null;
    var d = state.data || {}, l = leftOf(d), total = Number(held.total) || 0;
    state.lastCalc = { kind: 'bulk', total: total, left: l };
    if (!avgOf(d).months) return out(state, 'لسه معنديش مصروف مسجل كفاية. سجّل كام عملية وأنا أحسبها.', { pending: null });
    if (total > l.left) {
      markVerdict(state, false, 'مصاريف ' + fmt(total), total, 'فاضل الشهر ' + fmt(l.left) + ' والمبلغ ' + fmt(total) + '.');
      return out(state, 'مش هينفع تصرف ' + fmt(total) + ' كله — فاضل الشهر ' + fmt(l.left) + '، ناقص ' + fmt(round2(total - l.left)) + '.', { pending: null });
    }
    markVerdict(state, true, 'مصاريف ' + fmt(total), total, 'فاضل الشهر ' + fmt(l.left) + ' والمبلغ ' + fmt(total) + '.');
    var msg = 'ينفع تصرف ' + fmt(total) + ' — فاضل الشهر ' + fmt(l.left) + '، وهيفضل معاك ' + fmt(round2(l.left - total)) + '.';
    if (d.daysLeft) msg += ' يعني ' + fmt(round2((l.left - total) / d.daysLeft)) + ' في اليوم لباقي ' + daysWord(d.daysLeft) + '.';
    return out(state, msg, { pending: null });
  }
  function saveAdvice(state, held, p) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), cap = capacity(d);
    var target = Number(held.target) || 0;
    if (pic.src === 'none') return out(state, 'محتاج أعرف دخلك الأول. دخلك في الشهر كام؟', { pending: null });
    if (cap <= 0) {
      markVerdict(state, false, 'تحويش ' + fmt(target), target, 'مفيش فايض في الشهر: ' + breakdown(pic) + '.');
      return out(state, 'مش هينفع تحوش ' + fmt(target) + ' دلوقتي — مفيش فايض في الشهر (' + breakdown(pic) + ').', { pending: null });
    }
    var need = Math.max(1, Math.ceil(target / cap));
    markVerdict(state, true, 'تحويش ' + fmt(target), target, 'تحوش ' + fmt(cap) + ' من فاضلك.');
    return out(state, 'ينفع توصل لـ' + fmt(target) + ' — تحوش ' + fmt(cap) + ' في الشهر، يعني ' + monthsWord(need) + '.', { pending: null });
  }
  function jameyaAdvice(state, held, p) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), cap = capacity(d);
    var share = Number(held.share) || 0, n = Number(held.months) || 0;
    if (pic.src === 'none') return out(state, 'محتاج أعرف دخلك الأول. دخلك في الشهر كام؟', { pending: null });
    var pct = cap > 0 ? Math.round(share / cap * 100) : 100;
    var msg;
    if (share > cap) {
      markVerdict(state, false, 'الجمعية ' + fmt(share), share, 'أكبر من فاضلك ' + fmt(cap) + '.');
      msg = 'مش هينفع — الجمعية ' + fmt(share) + ' في الشهر وفاضلك ' + fmt(cap) + ' (' + breakdown(pic) + ').';
    } else if (share > cap * 0.7) {
      markVerdict(state, true, 'الجمعية ' + fmt(share), share, 'هتاخد ' + pct + '٪ من فاضلك ' + fmt(cap) + '.');
      msg = 'ينفع بس هيضغط الشهر — الجمعية ' + fmt(share) + ' = ' + pct + '٪ من فاضلك ' + fmt(cap) + '، هيفضل معاك ' + fmt(round2(cap - share)) + '.';
    } else {
      markVerdict(state, true, 'الجمعية ' + fmt(share), share, 'هتاخد ' + pct + '٪ من فاضلك ' + fmt(cap) + '.');
      msg = 'ينفع — الجمعية ' + fmt(share) + ' = ' + pct + '٪ من فاضلك ' + fmt(cap) + '، هيفضل معاك ' + fmt(round2(cap - share)) + ' في الشهر.';
    }
    if (n) msg += ' وهتقبض ' + fmt(round2(share * n)) + ' بعد ' + monthsWord(n) + '.';
    return out(state, msg, { pending: null });
  }

  /* ============ ١٣) الأسئلة والمقارنة ============ */
  /* الفترة اللي بيسأل عنها: النهاردة / امبارح / الأسبوع ده */
  function addDays(ymdStr, n) {
    var p = String(ymdStr || '').split('-').map(Number);
    if (p.length !== 3 || !p[0]) return ymdStr;
    var dt = new Date(p[0], p[1] - 1, p[2]);
    dt.setDate(dt.getDate() + n);
    function z(x) { return (x < 10 ? '0' : '') + x; }
    return dt.getFullYear() + '-' + z(dt.getMonth() + 1) + '-' + z(dt.getDate());
  }
  function weekStart(ymdStr) {
    var p = String(ymdStr || '').split('-').map(Number);
    if (p.length !== 3 || !p[0]) return ymdStr;
    var dt = new Date(p[0], p[1] - 1, p[2]);
    var back = (dt.getDay() + 1) % 7;          /* الأسبوع بيبدأ السبت */
    return addDays(ymdStr, -back);
  }
  function periodOf(t) {
    if (/(النهارده|النهاردة|اليوم|دلوقتي)/.test(t)) return 'today';
    if (/(امبارح|امس|البارحه)/.test(t)) return 'yesterday';
    if (/(الاسبوع ده|الاسبوع دا|هذا الاسبوع|الاسبوع الحالي)/.test(t)) return 'week';
    return null;
  }
  /* مجموع أيام من data.days (بيجيها التطبيق) — بيرجع null لو مفيش أيام أصلاً */
  function sumDays(data, from, to, cat) {
    var days = (data && data.days) || null;
    if (!days) return null;
    var sum = 0;
    Object.keys(days).forEach(function (k) {
      if (k < from || k > to) return;
      var rec = days[k] || {};
      if (cat) sum += Number((rec.c || {})[cat] || 0);
      else sum += Number(rec.t || 0);
    });
    return round2(sum);
  }
  function periodLabel(per, data) {
    if (per === 'today') return 'النهاردة';
    if (per === 'yesterday') return 'امبارح';
    if (per === 'week') return 'الأسبوع ده';
    return 'الشهر ده';
  }
  function queryTotal(state, text) {
    var d = state.data || {};
    var per = periodOf(normalise(text || ''));
    if (per) {
      var today = d.today || '';
      var from = per === 'today' ? today : (per === 'yesterday' ? addDays(today, -1) : weekStart(today));
      var to = per === 'yesterday' ? addDays(today, -1) : today;
      var v = sumDays(d, from, to, null);
      var lab = periodLabel(per, d);
      if (v === null) return out(state, 'مش عندي تفصيل يوم بيوم لسه — بس الشهر ده صرفت ' + fmt(monthNow(d).spent) + ' جنيه.', {});
      if (!v) return out(state, 'مفيش مصاريف مسجلة ' + lab + '.', {});
      return out(state, 'صرفت ' + lab + ' ' + fmt(v) + ' جنيه.', {});
    }
    return queryTotalMonth(state);
  }
  function queryTotalMonth(state) {
    var d = state.data || {}, cur = monthNow(d), ms = monthsOf(d);
    var prev = ms.filter(function (m) { return m.ym < d.ym; })[0];
    var msg = 'صرفت الشهر ده ' + fmt(cur.spent) + ' جنيه.';
    if (prev && prev.spent > 0) {
      var diff = round2(prev.spent - cur.spent);
      msg += ' الشهر اللي فات ' + fmt(prev.spent) + ' — ' + (diff >= 0 ? 'وفرت ' + fmt(diff) : 'صرفت زيادة ' + fmt(-diff)) + '.';
    }
    return out(state, msg, {});
  }
  function queryCategory(state, cls) {
    var d = state.data || {}, cat = cls.slots.cat.id, name = (CAT_BY_ID[cat] || {}).name || cat;
    var perC = periodOf(normalise(cls.slots.text || ''));
    if (perC) {
      var todayC = d.today || '';
      var fromC = perC === 'today' ? todayC : (perC === 'yesterday' ? addDays(todayC, -1) : weekStart(todayC));
      var toC = perC === 'yesterday' ? addDays(todayC, -1) : todayC;
      var vc = sumDays(d, fromC, toC, cat);
      var labC = periodLabel(perC, d);
      if (vc === null) { /* مفيش أيام: نكمل بالشهر */ }
      else if (!vc) return out(state, 'مفيش مصاريف على ' + name + ' ' + labC + '.', {});
      else return out(state, name + ' ' + labC + ': ' + fmt(vc) + ' جنيه.', {});
    }
    var total = catTotal(d, cat), spent = monthNow(d).spent;
    var lim = Number((d.budgets || {})[cat] || 0);
    if (!total) {
      return out(state, lim ? ('مسجلتش حاجة في ' + name + ' الشهر ده — سقفه ' + fmt(lim) + ' جنيه.') : ('مسجلتش حاجة في ' + name + ' الشهر ده.'), {});
    }
    var pct = spent > 0 ? Math.round((total / spent) * 100) : 0;
    var msg = name + ' خد ' + fmt(total) + ' جنيه الشهر ده — ' + pct + '٪ من مصروفك.';
    if (lim) msg += total > lim ? (' عدّى سقفه بـ' + fmt(total - lim) + ' من ' + fmt(lim) + '.') : (' فاضل من سقفه ' + fmt(lim - total) + ' من ' + fmt(lim) + '.');
    return out(state, msg, {});
  }
  function queryLeft(state) {
    var d = state.data || {}, l = leftOf(d), pic = picture(d);
    if (pic.src === 'none') return out(state, 'مسجلتش دخل لسه، فمش عارف أقولك فاضل كام. دخلك في الشهر كام؟', {});
    var msg = 'فاضلك ' + fmt(l.left) + ' جنيه الشهر ده';
    if (d.daysLeft) msg += ' — يعني ' + fmt(round2(Math.max(0, l.left) / d.daysLeft)) + ' في اليوم لباقي ' + daysWord(d.daysLeft) + '.';
    else msg += '.';
    msg += '\n' + sourceLine(pic);
    return out(state, msg, {});
  }
  function queryDebt(state) {
    var d = state.data || {}, owe = Number(d.debts && d.debts.owe || 0), owed = Number(d.debts && d.debts.owed || 0);
    var msg = owe ? 'عليك ' + fmt(owe) + ' جنيه.' : 'مفيش عليك حاجة مسجلة.';
    if (owed) msg += ' وليك ' + fmt(owed) + ' جنيه.';
    return out(state, msg, {});
  }
  function monthsWord(n) {
    n = Number(n) || 0;
    if (n === 1) return 'شهر';
    if (n === 2) return 'شهرين';
    if (n >= 3 && n <= 10) return n + ' شهور';
    return n + ' شهر';
  }
  function biggestCat(d) {
    var cur = monthNow(d || {}), cats = (cur && cur.cats) || {}, best = null;
    Object.keys(cats).forEach(function (k) { var v = Number(cats[k]) || 0; if (v > 0 && (!best || v > best.v)) best = { id: k, v: v }; });
    if (!best) return null;
    best.name = (CAT_BY_ID[best.id] && CAT_BY_ID[best.id].name) || best.id;
    return best;
  }
  /* «ازاي اوفر؟» من غير مبلغ: نصيحة من أرقامه هو */
  function saveHow(state) {
    state.pending = null;
    var d = state.data || {}, pic = picture(d), sp = capacity(d);
    if (pic.src === 'none') return out(state, 'محتاج أعرف دخلك الأول. دخلك في الشهر كام؟', { pending: null });
    if (sp <= 0) return out(state, 'مش هينفع تحوش دلوقتي — مفيش فايض في الشهر (' + breakdown(pic) + '). نبدأ نقلل مصروف الأول؟', { pending: null });
    var put = round2(sp * 0.5);
    var months5 = Math.max(1, Math.ceil(5000 / put));
    var msg = 'فاضلك في الشهر حوالي ' + fmt(sp) + '. لو حطيت نصه — ' + fmt(put) + ' — يبقى 5٬000 في ' + monthsWord(months5) + '.';
    var big = biggestCat(d);
    if (big) msg += '\nوأسهل حاجة تقلل منها ' + big.name + ': ' + fmt(big.v) + ' الشهر ده.';
    return out(state, msg, { pending: null });
  }
  function queryBiggest(state) {
    var d = state.data || {}, cur = monthNow(d);
    var cats = cur.cats || {}, best = null, total = 0;
    Object.keys(cats).forEach(function (k) { var v = Number(cats[k]) || 0; total += v; if (!best || v > best.v) best = { id: k, v: v }; });
    if (!best || best.v <= 0) return out(state, 'لسه مفيش مصاريف مسجلة الشهر ده.', {});
    var name = (CAT_BY_ID[best.id] && CAT_BY_ID[best.id].name) || best.id;
    var pct = total > 0 ? Math.round(best.v / total * 100) : 0;
    var cut = round2(best.v * 0.2);
    return out(state, 'أكتر بند صرفت عليه ' + name + ': ' + fmt(best.v) + ' جنيه — ' + pct + '٪ من مصروف الشهر (' + fmt(total) + ').\nلو قللت ' + name + ' ٢٠٪ توفر حوالي ' + fmt(cut) + ' في الشهر.', {});
  }
  function compareMonths(state) {
    var d = state.data || {}, ms = monthsOf(d);
    if (ms.length < 2) return out(state, 'محتاج شهرين بيانات على الأقل عشان أقارن.', {});
    var a = ms[0], b = ms[1];
    var diff = round2(b.spent - a.spent);
    var pct = b.spent > 0 ? Math.round((diff / b.spent) * 100) : 0;
    return out(state, a.label + ' ' + fmt(a.spent) + ' جنيه، و' + b.label + ' ' + fmt(b.spent) + ' — ' + (diff >= 0 ? 'وفرت ' + fmt(diff) + '، يعني ' + Math.abs(pct) + '٪ أقل' : 'صرفت زيادة ' + fmt(-diff) + '، يعني ' + Math.abs(pct) + '٪ أكتر') + '.', {});
  }

  /* ============ ١٤) التوجيه ============ */
  function handle(state, cls, text) {
    var s = cls.slots;
    switch (cls.intent) {
      case 'cancel':
        return out(state, 'تمام، سيبناها.', {});
      case 'explain':
        return out(state, explainLast(state), {});
      case 'unsure':
        var opts = cls.options || [];
        return ask(state, 'pick_intent', 'مش متأكد منك. ده إيه؟\n' +
          opts.map(function (o, i) { return (i + 1) + '. ' + o.label; }).join('\n'),
          { options: opts, slots: cls.slots, text: cls.text });
      case 'smalltalk':
        state.smallN = (state.smallN || 0) + 1;
        return out(state, cls.reply, {});
      case 'out_of_scope':
        state.smallN = (state.smallN || 0) + 1;
        return out(state, state.smallN > 1 ? OUT_OF_SCOPE_REPLY_2 : OUT_OF_SCOPE_REPLY, {});
      case 'record_out': return startRecord(state, cls, 'out');
      case 'record_in': return startRecord(state, cls, 'in');
      case 'record_lend': return startDebt(state, cls, 'lend');
      case 'record_borrow': return startDebt(state, cls, 'borrow');
      case 'query_total': return queryTotal(state, cls.slots.text);
      case 'query_category': return queryCategory(state, cls);
      case 'query_left': return queryLeft(state);
      case 'query_debt': return queryDebt(state);
      case 'compare': return compareMonths(state);
      case 'query_biggest': return queryBiggest(state);
      case 'scenario_buy':
        var buyThing = thingFor(s);
        if (s.amount) {
          var held = { price: s.amount, thing: buyThing };
          var d = state.data || {}, picB = picture(d);
          var nmB = (buyThing && buyThing.word) ? defOf(buyThing.word) : '';
          if (picB.src === 'none') return ask(state, 'income', 'عشان أحكم على ' + (nmB || 'الحاجة دي') + ' صح، محتاج أعرف دخلك. دخلك في الشهر كام؟', held);
          return ask(state, 'cash_or_installments', (nmB ? nmB + ' بـ' + fmt(s.amount) + '. ' : 'تمام. ') + payQ(buyThing), held);
        }
        return ask(state, 'price', 'تمام. ' + priceQ(buyThing), { thing: buyThing });
      case 'scenario_jameya':
        if (s.amount) { return ask(state, 'jameya_months', 'على كام شهر، وهتقبض امتى؟', { share: s.amount }); }
        return ask(state, 'jameya_share', 'الجمعية بكام في الشهر؟', {});
      case 'scenario_bulk':
        if (s.amount) return bulkAdvice(state, { total: s.amount }, null);
        return ask(state, 'bulk_total', 'تقريبًا هتصرف كام؟', {});
      case 'scenario_save':
        if (s.amount) return saveAdvice(state, { target: s.amount }, null);
        if (s.amountReason === 'multiple') {
          var nums = (normalise(text).match(/\d+/g) || []).map(Number);
          var mo = normalise(text).match(/(\d+)\s*شهر/);
          var months = mo ? Number(mo[1]) : 0, target = 0;
          nums.forEach(function (x) { if (x !== months && x > target) target = x; });
          if (target) return saveAdvice(state, { target: target, wantMonths: months }, null);
        }
        return saveHow(state);
      case 'scenario_cash_vs_inst': {
        var nums = (normalise(text).match(/\d+/g) || []).map(Number);
        var mo = normalise(text).match(/(\d+)\s*شهر/);
        var n = mo ? Number(mo[1]) : 12;
        var price = s.amount || 0;
        if (!price) { nums.forEach(function (x) { if (x !== n && x > price) price = x; }); }
        if (!price) return ask(state, 'price', priceQ(thingFor(s)), { thing: thingFor(s) });
        var pay = round2(price / n), total = round2(pay * n), extra = round2(total - price);
        var msg = 'أقساط ' + monthsWord(n) + ': ' + fmt(pay) + ' في الشهر، والإجمالي ' + fmt(total) + '.';
        if (extra > 0) msg += ' يعني ' + fmt(extra) + ' زيادة عن الكاش.';
        else msg += ' مفيش زيادة عن الكاش، بس الضغط اليومي أقل.';
        return out(state, msg, {});
      }
      case 'edit': {
        var t2 = normalise(text);
        if (/امسح/.test(t2) && /(اخر|اخيره)/.test(t2)) return out(state, 'مسحت آخر واحدة.', { actions: [{ type: 'delete_last' }] });
        if (/عدل/.test(t2)) {
          if (s.amount) return out(state, 'عدلت المبلغ لـ' + fmt(s.amount) + ' جنيه.', { actions: [{ type: 'edit_last_amount', amount: s.amount }] });
          return ask(state, 'amount', 'أعدله لكام؟', {});
        }
        return out(state, 'تمام.', {});
      }
      default:
        state.smallN = (state.smallN || 0) + 1;
        return out(state, state.smallN > 1 ? OUT_OF_SCOPE_REPLY_2 : OUT_OF_SCOPE_REPLY, {});
    }
  }

  return {
    normalise: normalise, parseAmount: parseAmount, classifyIntent: classifyIntent,
    rulesIntent: rulesIntent, setModel: setModel, setModelFloor: setModelFloor, hasModel: hasModel, modelTake: modelTake, answer: answer,
    setMemory: setMemory, memLearn: memLearn, memCount: memCount, memForget: memForget, memMatch: memMatch, incomeOf: incomeOf,
    newState: newState, catFromText: catFromText, CATS: CATS, CAT_BY_ID: CAT_BY_ID, fmt: fmt,
    simOf: simOf, unsureOptions: unsureOptions, conceptsOf: conceptsOf,
    avgOf: avgOf, surplusOf: surplusOf, monthNow: monthNow, leftOf: leftOf, catTotal: catTotal,
    picture: picture, capacity: capacity, realPrice: realPrice, bareAmount: bareAmount, sourceLine: sourceLine,
    _tokens: tokens, _fold: fold, _handle: handle
  };
});
