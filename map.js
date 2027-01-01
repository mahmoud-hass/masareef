/* خريطة المصاريف — عرض جراف لبيانات تطبيق مصاريفي الحقيقية.
   بيقرا نفس مفتاح التطبيق (masareef.v1) من نفس الأصل، ومش بيكتب حاجة. */
(function () {
  'use strict';

  var KEY = 'masareef.v1';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var FALLBACK_CATS = [
    { id: 'food', name: 'أكل', kind: 'spend', parent: null },
    { id: 'transport', name: 'مواصلات', kind: 'spend', parent: null },
    { id: 'market', name: 'ماركت', kind: 'spend', parent: null },
    { id: 'home', name: 'بيت', kind: 'spend', parent: null },
    { id: 'bills', name: 'فواتير', kind: 'spend', parent: null },
    { id: 'health', name: 'صحة', kind: 'spend', parent: null },
    { id: 'fun', name: 'ترفيه', kind: 'spend', parent: null },
    { id: 'edu', name: 'تعليم', kind: 'spend', parent: null },
    { id: 'work', name: 'شغل', kind: 'spend', parent: null },
    { id: 'maint', name: 'صيانة', kind: 'spend', parent: null },
    { id: 'shop', name: 'مشتريات', kind: 'spend', parent: null },
    { id: 'personal', name: 'شخصي', kind: 'spend', parent: null },
    { id: 'transfer', name: 'تحويلات', kind: 'spend', parent: null },
    { id: 'debt', name: 'ديون', kind: 'debt', parent: null }
  ];
  /* فرع = لون واحد. درجات متساوية التشبّع والإضاءة عشان الألوان ما تتخانقش */
  var HUES = [210, 38, 288, 336, 8, 95, 258];
  var ROOT_COLOR = '#45A793';
  function catColor(h) { return 'hsl(' + h + ',34%,45%)'; }
  function leafColor(h) { return 'hsl(' + h + ',30%,60%)'; }
  function restColor(h) { return 'hsl(' + h + ',24%,73%)'; }
  var MAX_CATS = 5;
  var RX1 = 188, RY1 = 268;

  function fmt(n) { return (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function pct(v, total) { return total > 0 ? Math.round((v / total) * 100) : 0; }
  function monthLabel(ym) { var p = ym.split('-'); return MONTHS[(Number(p[1]) || 1) - 1] + ' ' + p[0]; }
  function addMonths(ym, n) {
    var p = ym.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }


  /* ---------- بيانات تجريبية (للمعاينة بس: ?demo=1) ---------- */
  var DEMO = {
    settings: { cats: [
      { id: 'home', name: 'سكن', kind: 'spend' },
      { id: 'food', name: 'أكل وشرب', kind: 'spend' },
      { id: 'trans', name: 'مواصلات', kind: 'spend' },
      { id: 'bills', name: 'فواتير', kind: 'spend' },
      { id: 'health', name: 'صحة', kind: 'spend' },
      { id: 'fun', name: 'ترفيه', kind: 'spend' },
      { id: 'edu', name: 'تعليم', kind: 'spend' }
    ] },
    tx: (function () {
      var rows = [
        ['home', 'إيجار', 2400, '', '2026-12-01'],
        ['home', 'كهربا', 430, '', '2026-12-04'],
        ['home', 'غاز ومية', 210, '', '2026-12-06'],
        ['food', 'سوبرماركت', 620, 'سبينس', '2026-12-03'],
        ['food', 'سوبرماركت', 380, 'كارفور', '2026-12-12'],
        ['food', 'سوبرماركت', 240, 'أوفر', '2026-12-19'],
        ['food', 'مطاعم', 420, 'أبو طارق', '2026-12-07'],
        ['food', 'مطاعم', 200, 'حضرموت', '2026-12-21'],
        ['food', 'قهوة', 320, 'ستاربكس', '2026-12-09'],
        ['trans', 'بنزين', 480, 'موبيل', '2026-12-02'],
        ['trans', 'بنزين', 300, 'توتال', '2026-12-17'],
        ['trans', 'أوبر', 420, '', '2026-12-11'],
        ['trans', 'صيانة', 150, 'ورشة', '2026-12-23'],
        ['bills', 'موبايل', 380, 'فودافون', '2026-12-05'],
        ['bills', 'إنترنت', 250, 'وي', '2026-12-05'],
        ['bills', 'اشتراكات', 400, 'نتفليكس', '2026-12-08'],
        ['bills', 'اشتراكات', 235, 'سبوتيفاي', '2026-12-08'],
        ['health', 'صيدلية', 460, 'العزبي', '2026-12-14'],
        ['health', 'دكتور', 260, 'د. سامي', '2026-12-15'],
        ['fun', 'خروجات', 360, '', '2026-12-20'],
        ['fun', 'سينما', 220, 'سينيما مول', '2026-12-27'],
        ['edu', 'كورس', 400, 'يوديمي', '2026-12-10']
      ];
      var out = rows.map(function (r, i) {
        return { id: 'd' + i, t: 'out', a: r[2], c: r[0], n: r[1], p: r[3], d: r[4], ts: 0, tk: '' };
      });
      out.push({ id: 'inc', t: 'in', a: 12000, c: 'personal', n: 'مرتب', p: '', d: '2026-12-01', ts: 0, tk: 'income' });
      return out;
    })()
  };

  if (/[?&]demo=1/.test(location.search)) {
    document.addEventListener('DOMContentLoaded', function () {
      var st = document.createElement('style');
      st.textContent = '*{transition:none!important;animation:none!important}';
      document.head.appendChild(st);
    });
  }

  /* ---------- بيانات التطبيق ---------- */
  var IMPORT_KEY = 'masareef.graphPreview.v1';
  var SOURCE = 'app';
  function loadRaw() {
    if (/[?&]demo=1/.test(location.search)) { SOURCE = 'demo'; return DEMO; }
    var raw = null, imported = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    try { imported = localStorage.getItem(IMPORT_KEY); } catch (e) {}
    var live = null;
    try { live = raw ? JSON.parse(raw) : null; } catch (e) { live = null; }
    if (live && Array.isArray(live.tx) && live.tx.length) return live;
    if (imported) {
      try {
        var imp = JSON.parse(imported);
        if (imp && Array.isArray(imp.tx) && imp.tx.length) { SOURCE = 'import'; return imp; }
      } catch (e) {}
    }
    return live;
  }

  var DATA = (function build(raw) {
    var cats = (raw && raw.settings && Array.isArray(raw.settings.cats) && raw.settings.cats.length)
      ? raw.settings.cats : FALLBACK_CATS;
    cats = cats.map(function (c) {
      if (!c || !c.id || !c.name) return null;
      return { id: String(c.id), name: String(c.name), kind: c.kind || 'spend', parent: c.parent ? String(c.parent) : null };
    }).filter(Boolean);
    var byId = {};
    cats.forEach(function (c) { byId[c.id] = c; });

    var tx = (raw && Array.isArray(raw.tx) ? raw.tx : []).filter(function (t) {
      return t && t.d && isFinite(Number(t.a)) && Number(t.a) > 0;
    }).map(function (t) {
      return {
        id: String(t.id || ''), t: t.t === 'in' ? 'in' : 'out', a: Number(t.a),
        c: t.c || 'personal', n: typeof t.n === 'string' ? t.n : '',
        p: typeof t.p === 'string' ? t.p : '', d: String(t.d).slice(0, 10), tk: t.tk || ''
      };
    });

    function catOf(id) { return byId[id] || { id: id, name: 'تاني', kind: 'spend', parent: null }; }
    function rootOf(id) {
      var c = catOf(id), guard = 0;
      while (c.parent && byId[c.parent] && guard++ < 8) c = byId[c.parent];
      return c;
    }
    function kindOf(t) {
      if (t.t === 'in') return 'income';
      if (t.tk) return t.tk;
      return catOf(t.c).kind || 'spend';
    }
    /* سداد الديون المسجل في كروت الديون جزء من مصاريف شهره */
    (raw && Array.isArray(raw.debts) ? raw.debts : []).forEach(function (d) {
      if (!d || !Array.isArray(d.pays)) return;
      d.pays.forEach(function (p, i) {
        var a = Number(p && p.a) || 0;
        if (!(a > 0) || !p.d) return;
        tx.push({
          id: 'dp:' + d.id + ':' + i + ':' + String(p.d).slice(0, 10), t: 'out', a: a, c: 'debt',
          n: String(d.name || 'قسط'), p: '', d: String(p.d).slice(0, 10), tk: 'debt'
        });
      });
    });
    var isSpend = function (t) { return t.t === 'out' && (kindOf(t) === 'spend' || kindOf(t) === 'debt'); };
    var months = {};
    tx.forEach(function (t) { months[t.d.slice(0, 7)] = 1; });

    return {
      cats: cats, tx: tx, catOf: catOf, rootOf: rootOf, kindOf: kindOf, isSpend: isSpend,
      months: Object.keys(months).sort()
    };
  })(loadRaw());

  function spendOf(ym) { return DATA.tx.filter(function (t) { return t.d.slice(0, 7) === ym && DATA.isSpend(t); }); }
  function incomeOf(ym) { return DATA.tx.filter(function (t) { return t.d.slice(0, 7) === ym && t.t === 'in'; }).reduce(function (a, t) { return a + t.a; }, 0); }
  function totalOf(ym) { return spendOf(ym).reduce(function (a, t) { return a + t.a; }, 0); }

  function leafKeyOf(t, rc) {
    return (t.c !== rc.id) ? 'cat:' + t.c : 'n:' + (((t.n && t.n.trim()) || (t.p && t.p.trim()) || 'مصروف').toLowerCase());
  }

  function catTree(ym) {
    var list = spendOf(ym), total = list.reduce(function (a, t) { return a + t.a; }, 0);
    var map = {};
    list.forEach(function (t) {
      var rc = DATA.rootOf(t.c);
      var c = map[rc.id] || (map[rc.id] = { id: rc.id, name: rc.name, v: 0, leaves: {}, tx: [], places: {} });
      c.v += t.a; c.tx.push(t);
      if (t.p) c.places[t.p] = (c.places[t.p] || 0) + t.a;
      var key = leafKeyOf(t, rc);
      var label = (t.c !== rc.id) ? DATA.catOf(t.c).name : ((t.n && t.n.trim()) || (t.p && t.p.trim()) || 'مصروف');
      var l = c.leaves[key] || (c.leaves[key] = { id: key, name: label, v: 0, tx: [], places: {} });
      l.v += t.a; l.tx.push(t);
      if (t.p) l.places[t.p] = (l.places[t.p] || 0) + t.a;
    });
    var cats = Object.keys(map).map(function (k) {
      var c = map[k];
      c.leaves = Object.keys(c.leaves).map(function (x) { return c.leaves[x]; }).sort(function (a, b) { return b.v - a.v; });
      c.pct = pct(c.v, total);
      return c;
    }).sort(function (a, b) { return b.v - a.v; });
    return { total: total, income: incomeOf(ym), cats: cats, tx: list };
  }

  /* ---------- ترتيب ---------- */
  var F = { root: 26, rootAmt: 22, cat: 22, catAmt: 18, leaf: 21 };

  function edgePath(a, b, bend) {
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    var ux = dx / d, uy = dy / d;
    var x1 = a.x + ux * (a.r + 2), y1 = a.y + uy * (a.r + 2);
    var x2 = b.x - ux * (b.r + 5), y2 = b.y - uy * (b.r + 5);
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var k = (bend == null ? 0.12 : bend) * d;
    var cx = mx - uy * k, cy = my + ux * k;
    return {
      d: 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1),
      mx: (x1 + 2 * cx + x2) / 4, my: (y1 + 2 * cy + y2) / 4
    };
  }

  function layout(tree) {
    var expand = state.expand;
    var maxLeaves = expand ? 4 : 2;
    var nodes = [], links = [];
    var total = tree.total || 1;
    var root = { id: 'root', type: 'root', label: 'المصاريف الكلية', v: tree.total, x: 0, y: 0, r: 66, color: ROOT_COLOR, depth: 0 };
    nodes.push(root);

    var cats = tree.cats.slice().map(function (c) {
      var all = (c.leaves || []).slice();
      var show = all.slice(0, maxLeaves), rest = all.slice(maxLeaves);
      if (rest.length) {
        show.push({
          id: 'rest:' + c.id, name: 'باقي ' + c.name, v: rest.reduce(function (a, l) { return a + l.v; }, 0),
          tx: rest.reduce(function (a, l) { return a.concat(l.tx); }, []), places: {}, rest: true
        });
      }
      return { id: c.id, name: c.name, v: c.v, tx: c.tx, places: c.places, leaves: show, allLeaves: all, pct: c.pct };
    });
    if (cats.length > MAX_CATS) {
      var tail = cats.slice(MAX_CATS - 1);
      var agg = { id: '_rest', name: 'باقي الفئات', v: tail.reduce(function (a, c) { return a + c.v; }, 0), leaves: [], tx: [], places: {}, agg: true };
      cats = cats.slice(0, MAX_CATS - 1).concat([agg]);
    }
    var maxCat = cats.reduce(function (m, c) { return Math.max(m, c.v); }, 1);
    var maxLeaf = 1;
    cats.forEach(function (c) { (c.leaves || []).forEach(function (l) { maxLeaf = Math.max(maxLeaf, l.v); }); });

    var shrink = cats.length <= 5 ? 0.86 : 1;
    var gap = 0.13;
    var weights = cats.map(function (c) { return Math.max(c.v, total * 0.09); });
    var wsum = weights.reduce(function (a, b) { return a + b; }, 0);
    var free = Math.PI * 2 - gap * cats.length;
    var angle = -Math.PI / 2;

    cats.forEach(function (c, i) {
      var slot = free * (weights[i] / wsum);
      var a = angle + slot / 2;
      var hue = HUES[i % HUES.length];
      var r = 33 + 13 * Math.sqrt(c.v / maxCat);
      var node = {
        id: 'c:' + c.id, type: 'cat', label: c.name, v: c.v,
        x: Math.cos(a) * RX1 * shrink, y: Math.sin(a) * RY1 * shrink,
        r: r, color: c.agg ? '#6F7783' : catColor(hue), hue: hue, depth: 1, angle: a, cat: c
      };
      nodes.push(node);
      links.push({ from: root, to: node, color: node.color, pct: pct(c.v, total) });

      var leaves = (c.leaves || []).slice();
      if (leaves.length === 1 && Math.abs(leaves[0].v - c.v) < 0.01) leaves = [];
      if (!leaves.length) { angle += slot + gap; return; }
      var n = leaves.length;
      /* فانلة متماثلة، محور الفرع نفسه فاضي عشان اسم الفرع يقف عليه */
      var st = Math.max(0.62, Math.min(0.78, slot * 0.6));
      var offs = [st, -st, st * 1.75, -st * 1.75, st * 2.4, -st * 2.4];
      leaves.forEach(function (l, j) {
        var aa = a + offs[j % offs.length];
        var lr = 13 + 8 * Math.sqrt(l.v / maxLeaf);
        /* البند يقعد جنب فرعه مش بعيد عنه */
        var reach = node.r + lr + 64;
        var ln = {
          id: 'l:' + c.id + ':' + l.id, type: 'leaf', label: l.name, v: l.v,
          x: node.x + Math.cos(aa) * reach, y: node.y + Math.sin(aa) * reach, r: lr,
          color: l.rest ? restColor(hue) : leafColor(hue),
          depth: 2, angle: aa, leaf: l, cat: c
        };
        nodes.push(ln);
        links.push({ from: node, to: ln, color: catColor(hue) });
      });
      angle += slot + gap;
    });
    return { nodes: nodes, links: links, root: root };
  }

  /* الأسماء: كل اسم برّه العقدة على نفس خط الشعاع، ومفيش اسم على عقدة */
  function labelBox(o) {
    var x1 = o.anchor === 'end' ? o.x : (o.anchor === 'start' ? o.x - o.w : o.x - o.w / 2);
    return { x1: x1, x2: x1 + o.w, y1: o.y - o.top, y2: o.y + o.bot };
  }

  function placeLabels(nodes) {
    var out = {};
    nodes.forEach(function (n) {
      if (n.type === 'root') {
        var rw = Math.max(tw(n.label, F.root), tw(fmt(n.v) + ' جنيه', F.rootAmt));
        out[n.id] = { x: n.x, y: n.y - n.r - 52, anchor: 'middle', w: rw, top: 24, bot: 46, size: F.root, amt: F.rootAmt, root: true };
        return;
      }
      /* الخط على قد الدايرة: كل ما الدايرة تصغر الاسم يصغر معاها */
      var size = n.type === 'cat' ? 7.5 + n.r * 0.17 : 6.5 + n.r * 0.2;
      var amt = size * 0.84;
      var y = n.y + n.r + size * 1.3;
      var w = Math.max(tw(n.label, size), n.type === 'cat' ? tw(fmt(n.v), amt) : 0);
      out[n.id] = { x: n.x, y: y, anchor: 'middle', w: w, size: size, amt: amt,
        top: size * 0.95, bot: n.type === 'cat' ? amt * 1.25 : size * 0.4 };
    });
    placeRootLabel(nodes, out);
    return out;
  }

  /* اسم المركز: تحت الدايرة بالظبط، وبننزّله لتحت لحد ما يبقى فاضي من الدواير والأسماء */
  function placeRootLabel(nodes, labels) {
    var root = null, cats = [];
    nodes.forEach(function (n) { if (n.type === 'root') root = n; else if (n.type === 'cat') cats.push(n); });
    var rl = labels['root'];
    if (!root || !rl) return;
    rl.x = root.x;
    var base = root.y + root.r + 16 + rl.top;
    var bestY = base, bestHits = 1e9;
    for (var step = 0; step < 16; step++) {
      var cy = base + step * 7;
      var box = { x1: rl.x - rl.w / 2 - 10, x2: rl.x + rl.w / 2 + 10, y1: cy - rl.top - 6, y2: cy + rl.bot + 6 };
      var hits = 0;
      cats.forEach(function (c) {
        var cb = { x1: c.x - c.r - 8, x2: c.x + c.r + 8, y1: c.y - c.r - 8, y2: c.y + c.r + 8 };
        if (box.x1 < cb.x2 && box.x2 > cb.x1 && box.y1 < cb.y2 && box.y2 > cb.y1) hits += 2;
        var cl = labels[c.id];
        if (cl) {
          var lb = { x1: cl.x - cl.w / 2 - 8, x2: cl.x + cl.w / 2 + 8, y1: cl.y - cl.top - 4, y2: cl.y + cl.bot + 4 };
          if (box.x1 < lb.x2 && box.x2 > lb.x1 && box.y1 < lb.y2 && box.y2 > lb.y1) hits += 1;
        }
      });
      if (hits < bestHits) { bestHits = hits; bestY = cy; }
      if (hits === 0) break;
    }
    rl.y = bestY;
  }

  function tw(txt, size) { return String(txt || '').length * size * 0.62; }

  function bounds(nodes, labels) {
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    function add(x1, y1, x2, y2) {
      minX = Math.min(minX, x1); maxX = Math.max(maxX, x2);
      minY = Math.min(minY, y1); maxY = Math.max(maxY, y2);
    }
    nodes.forEach(function (n) {
      add(n.x - n.r, n.y - n.r, n.x + n.r, n.y + n.r);
      var lb = labels[n.id];
      if (!lb || lb.hidden || n.type === 'leaf') return;
      var bx = labelBox(lb);
      add(bx.x1, bx.y1, bx.x2, bx.y2);
    });
    var pad = 22;
    return { x: minX - pad, y: minY - pad, w: Math.max(240, maxX - minX + pad * 2), h: Math.max(240, maxY - minY + pad * 2) };
  }

  var state = { ym: null, view: { k: 1, x: 0, y: 0 }, vs: { k: 1, x: 0, y: 0 }, drag: false, lastMove: 0,
    tree: null, selected: null, layout: null, expand: false,
    pvx: 0, pvy: 0, psamp: [],
    mo: { raf: 0, last: 0, nodes: {}, links: [], plbl: [], nlbl: [] }, ph: { vx: 0, vy: 0, on: false } };
  function svgEl(id) { return document.getElementById(id); }

  function render() {
    var ym = state.ym, tree = state.tree;
    svgEl('monthLbl').textContent = monthLabel(ym);
    svgEl('sumSpent').textContent = fmt(tree.total);
    var left = tree.income - tree.total;
    svgEl('sumIncome').textContent = fmt(tree.income);
    var leftEl = svgEl('sumLeft');
    leftEl.textContent = (left < 0 ? '−' : '') + fmt(Math.abs(left));
    leftEl.className = 'num ' + (left < 0 ? 'neg' : 'pos');

    if (!tree.total) {
      svgEl('mapWrap').hidden = true;
      svgEl('sum').hidden = true;
      svgEl('below').hidden = true;
      svgEl('emptyWrap').hidden = false;
      return;
    }
    svgEl('mapWrap').hidden = false;
    svgEl('sum').hidden = false;
    svgEl('below').hidden = false;
    svgEl('emptyWrap').hidden = true;
    if (SOURCE === 'import') svgEl('importNote').hidden = false;
    renderBelow(tree);

    var g = layout(tree);
    var labels = placeLabels(g.nodes);
    var b = bounds(g.nodes, labels);
    var svg = svgEl('map');
    /* مساحة زيادة تحت عشان سطر التلميح ميغطيش آخر اسم */
    svg.setAttribute('viewBox', [b.x, b.y, b.w, b.h + 64].join(' '));

    var parts = [];
    parts.push('<defs>'
      + '<filter id="soft" x="-70%" y="-70%" width="240%" height="240%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#10241F" flood-opacity="0.15"/></filter>'
      + '<pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="1.4" cy="1.4" r="1.4" fill="#DADAE2"/></pattern>'
      + '<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>'
      + '</defs>');
    var bp = 360;
    parts.push('<rect x="' + (b.x - bp) + '" y="' + (b.y - bp) + '" width="' + (b.w + bp * 2) + '" height="' + (b.h + bp * 2) + '" fill="url(#dots)" opacity=".45"/>');
    parts.push('<g id="vp">');

    var pcts = [];
    g.links.forEach(function (l, li) {
      var fromRoot = l.from.type === 'root';
      var e = edgePath(l.from, l.to, fromRoot ? 0.09 : 0.14);
      parts.push('<path data-lnk="' + li + '" d="' + e.d + '" fill="none" stroke="' + l.color + '" stroke-opacity="' + (fromRoot ? '0.55' : '0.45') + '" stroke-width="' + (fromRoot ? '2.1' : '1.5') + '" stroke-linecap="round"/>');
      if (l.pct != null) {
        var dx = l.to.x - l.from.x, dy = l.to.y - l.from.y;
        var dist = Math.hypot(dx, dy) || 1;
        /* النسبة في نص المسافة الفاضية بين الدايرتين */
        var tMin = Math.max(0.38, (l.from.r + 22) / dist);
        var tMax = Math.max(tMin + 0.02, (dist - l.to.r - 28) / dist);
        var t = Math.min(tMax, Math.max(tMin, (l.from.r + (dist - l.to.r)) / 2 / dist));
        var px = l.from.x + dx * t, py = l.from.y + dy * t;
        var rlb = labels['root'], g = 0;
        function onRootLbl() {
          return !!(rlb && py > rlb.y - 46 && py < rlb.y + 58
            && px > rlb.x - rlb.w / 2 - 26 && px < rlb.x + rlb.w / 2 + 26);
        }
        while (onRootLbl() && t < tMax && g < 8) {
          t = Math.min(tMax, t + 0.04);
          px = l.from.x + dx * t; py = l.from.y + dy * t;
          g++;
        }
        if (onRootLbl()) px = rlb.x + (dx >= 0 ? 1 : -1) * (rlb.w / 2 + 26);
        pcts.push('<g class="plbl" data-plbl="' + li + '">' + labelText(px, py + 6, 'middle', 18, 800, l.color, l.pct + '%') + '</g>');
      }
    });

    var topLabels = [];
    var glassDefs = [];
    g.nodes.forEach(function (n, ni) {
      var gid = 'ng' + ni, fid = 'tg' + ni, sid = 'sg' + ni, cid = 'cg' + ni;
      var tint = n.type === 'root' ? 0.96 : (n.type === 'cat' ? 0.9 : 0.78);
      var shade = mixDark(n.color, 0.5);
      var deep = mixDark(n.color, n.type === 'root' ? 0.38 : (n.type === 'cat' ? 0.3 : 0.3));
      var glowOp = n.type === 'root' ? 0.9 : (n.type === 'cat' ? 0.75 : 0.6);
      var glowBlur = n.type === 'root' ? 3.6 : (n.type === 'cat' ? 2.9 : 2.1);
      var halo = Math.max(0.9, (n.type === 'root' ? lb0size(n) : (n.type === 'cat' ? 7.5 + n.r * 0.17 : 6.5 + n.r * 0.2)) * 0.2);
      glassDefs.push('<radialGradient id="' + gid + '" cx="32%" cy="24%" r="86%">'
        + '<stop offset="0" stop-color="#ffffff" stop-opacity="0.72"/>'
        + '<stop offset="9%" stop-color="#ffffff" stop-opacity="0.24"/>'
        + '<stop offset="24%" stop-color="' + n.color + '" stop-opacity="' + (tint * 0.82).toFixed(2) + '"/>'
        + '<stop offset="62%" stop-color="' + n.color + '" stop-opacity="' + tint.toFixed(2) + '"/>'
        + '<stop offset="88%" stop-color="' + n.color + '" stop-opacity="' + Math.min(1, tint + 0.02).toFixed(2) + '"/>'
        + '<stop offset="100%" stop-color="' + shade + '" stop-opacity="' + Math.min(1, tint + 0.04).toFixed(2) + '"/>'
        + '</radialGradient>');
      glassDefs.push('<linearGradient id="' + sid + '" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0" stop-color="' + shade + '" stop-opacity="0"/>'
        + '<stop offset="55%" stop-color="' + shade + '" stop-opacity="0.05"/>'
        + '<stop offset="100%" stop-color="' + shade + '" stop-opacity="0.34"/>'
        + '</linearGradient>');
      glassDefs.push('<filter id="' + cid + '" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="' + Math.max(2, n.r * 0.28).toFixed(1) + '"/></filter>');
      glassDefs.push('<filter id="' + fid + '" x="-70%" y="-70%" width="240%" height="240%"><feDropShadow dx="0" dy="0" stdDeviation="' + glowBlur + '" flood-color="' + n.color + '" flood-opacity="' + glowOp + '"/></filter>');
      var dim = state.selected && !isRelated(n) ? ' opacity=".32"' : '';
      var lb = labels[n.id];
      parts.push('<g class="node" data-id="' + esc(n.id) + '"' + dim + '>');
      parts.push('<g class="art" data-art="' + esc(n.id) + '">');
      parts.push('<ellipse cx="' + n.x.toFixed(1) + '" cy="' + (n.y + n.r * 0.86).toFixed(1) + '" rx="' + (n.r * 0.78).toFixed(1) + '" ry="' + (n.r * 0.3).toFixed(1) + '" fill="' + n.color + '" opacity=".38" filter="url(#' + cid + ')"/>');
      parts.push('<ellipse cx="' + n.x.toFixed(1) + '" cy="' + (n.y + n.r * 0.95).toFixed(1) + '" rx="' + (n.r * 0.9).toFixed(1) + '" ry="' + (n.r * 0.22).toFixed(1) + '" fill="#10241F" opacity=".16" filter="url(#glow)"/>');
      parts.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + n.r.toFixed(1) + '" fill="url(#' + gid + ')"/>');
      parts.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + n.r.toFixed(1) + '" fill="url(#' + sid + ')"/>');
      parts.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + Math.max(0.6, n.r - Math.max(0.5, n.r * 0.03)).toFixed(1) + '" fill="none" stroke="rgba(255,255,255,.72)" stroke-width="' + Math.max(0.8, n.r * 0.04).toFixed(1) + '"/>');
      if (n.r > 5) {
        parts.push('<ellipse cx="' + (n.x - n.r * 0.32).toFixed(1) + '" cy="' + (n.y - n.r * 0.46).toFixed(1) + '" rx="' + (n.r * 0.21).toFixed(1) + '" ry="' + (n.r * 0.14).toFixed(1) + '" fill="#fff" opacity=".92" transform="rotate(-22 ' + n.x.toFixed(1) + ' ' + n.y.toFixed(1) + ')"/>');
        parts.push('<circle cx="' + (n.x - n.r * 0.5).toFixed(1) + '" cy="' + (n.y - n.r * 0.2).toFixed(1) + '" r="' + Math.max(0.7, n.r * 0.075).toFixed(1) + '" fill="#fff" opacity=".7"/>');
      }
      parts.push('</g></g>');
      if (n.type === 'root') {
        topLabels.push('<g class="nlbl" data-nlbl="root">'
          + labelText(lb.x, lb.y, 'middle', lb.size, 800, '#111214', n.label)
          + labelText(lb.x, lb.y + lb.amt * 1.28, 'middle', lb.amt, 700, '#6E6E76', fmt(n.v) + ' جنيه') + '</g>');
      } else if (n.type === 'cat') {
        topLabels.push('<g class="nlbl" data-nlbl="' + esc(n.id) + '"><g class="lbl">' + labelText(lb.x, lb.y, 'middle', lb.size, 800, '#111214', n.label)
          + labelText(lb.x, lb.y + lb.amt * 1.35, 'middle', lb.amt, 700, '#7A7A83', fmt(n.v)) + '</g></g>');
      } else {
        topLabels.push('<g class="nlbl" data-nlbl="' + esc(n.id) + '"><g class="lbl">' + labelText(lb.x, lb.y, 'middle', lb.size, 700, '#3F3F48', n.label) + '</g></g>');
      }
    });

    parts.push('<defs>' + glassDefs.join('') + '</defs>');
    parts = parts.concat(topLabels);
    parts = parts.concat(pcts);
    parts.push('</g>');
    svg.innerHTML = parts.join('');
    state.layout = g;
    state.sparse = g.nodes.length <= 9;
    collectMotion(g);
    applyView(true);
  }

  function renderBelow(tree) {
    var top = tree.cats.slice(0, 3);
    var max = top.length ? top[0].v : 1;
    svgEl('belowRows').innerHTML = top.map(function (c, i) {
      var color = catColor(HUES[i % HUES.length]);
      return '<div class="brow"><span class="dot" style="background:' + color + '"></span>'
        + '<span class="nm">' + esc(c.name) + '</span>'
        + '<span class="track"><i style="width:' + Math.max(4, Math.round(c.v / max * 100)) + '%;background:' + color + '"></i></span>'
        + '<span class="pc num">' + pct(c.v, tree.total) + '%</span>'
        + '<span class="am num">' + fmt(c.v) + '</span></div>';
    }).join('');
    var prevTotal = totalOf(addMonths(state.ym, -1));
    svgEl('belowNote').textContent = prevTotal > 0
      ? (tree.total >= prevTotal ? 'أعلى من الشهر اللي فات بـ ' + fmt(tree.total - prevTotal) : 'أقل من الشهر اللي فات بـ ' + fmt(prevTotal - tree.total))
      : '';
  }


  function hslToRgb(h, sat, li) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * li - 1)) * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = li - c / 2, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  }

  function mixDark(col, amt) {
    var rgb = null;
    var str = String(col);
    if (str.charAt(0) === '#') {
      var h = str.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      rgb = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    } else {
      var m = str.match(/hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/);
      if (!m) return str;
      rgb = hslToRgb(parseFloat(m[1]), parseFloat(m[2]) / 100, parseFloat(m[3]) / 100);
    }
    return '#' + rgb.map(function (v) {
      var n = Math.round(v * (1 - amt));
      n = Math.max(0, Math.min(255, n));
      return ('0' + n.toString(16)).slice(-2);
    }).join('');
  }

  function lb0size(n) { return F.root; }

  function labelGlow(x, y, anchor, size, weight, fill, filt, txt, halo) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="' + weight
      + '" fill="' + fill + '" paint-order="stroke" stroke="#fff" stroke-width="' + halo + '" stroke-linejoin="round" filter="' + filt + '">' + esc(txt) + '</text>';
  }

  function labelText(x, y, anchor, size, weight, fill, txt) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-weight="' + weight
      + '" fill="' + fill + '" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">' + esc(txt) + '</text>';
  }

  function isRelated(n) {
    if (!state.selected) return true;
    var s = state.selected;
    if (n.id === s.id) return true;
    if (s.type === 'root') return true;
    if (s.type === 'cat') return n.id === 'c:' + s.cat.id || (n.type === 'leaf' && n.cat.id === s.cat.id);
    if (s.type === 'leaf') return n.id === 'c:' + s.cat.id || n.id === s.id;
    return true;
  }

  function applyView(snap) {
    var v = state.view, svg = svgEl('map'), vs = state.vs;
    if (svg) { svg.classList.toggle('zoomed', v.k >= 1.25 || !!state.sparse); svg.classList.toggle('labels', v.k >= 1.12); }
    if (snap) { vs.k = v.k; vs.x = v.x; vs.y = v.y; }
    paintView();
    kick();
  }

  function paintView() {
    var vp = document.querySelector('#map #vp');
    if (!vp) return;
    var s = state.vs;
    vp.setAttribute('transform', 'translate(' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) + ') scale(' + s.k.toFixed(4) + ')');
  }

  /* ---------- تفاعل ---------- */
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function currentVB() {
    var v = svgEl('map').getAttribute('viewBox').split(' ').map(Number);
    return { x: v[0], y: v[1], w: v[2], h: v[3] };
  }
  function unitsPerPx() {
    var svg = svgEl('map'), rect = svg.getBoundingClientRect(), vb = currentVB();
    return Math.max(vb.w / Math.max(1, rect.width), vb.h / Math.max(1, rect.height));
  }

  /* ---------- حدود الخريطة: الكور ما تخرجش برّه الشاشة ---------- */
  function contentExtent() {
    var g = state.layout;
    if (!g || !g.nodes || !g.nodes.length) return { minX: -460, minY: -460, maxX: 460, maxY: 460 };
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    g.nodes.forEach(function (n) {
      minX = Math.min(minX, n.x - n.r); maxX = Math.max(maxX, n.x + n.r);
      minY = Math.min(minY, n.y - n.r); maxY = Math.max(maxY, n.y + n.r);
    });
    var pad = 54;
    return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
  }
  function viewBounds() {
    var vb = currentVB(), k = state.view.k, m = 10;
    var e = contentExtent();
    var slackX = vb.w * 0.30, slackY = vb.h * 0.24;
    var loX, hiX, loY, hiY;
    if ((e.maxX - e.minX) * k >= vb.w) { loX = vb.x + vb.w - e.maxX * k; hiX = vb.x - e.minX * k; }
    else { loX = vb.x + m - e.minX * k - slackX; hiX = vb.x + vb.w - m - e.maxX * k + slackX; }
    if ((e.maxY - e.minY) * k >= vb.h) { loY = vb.y + vb.h - e.maxY * k; hiY = vb.y - e.minY * k; }
    else { loY = vb.y + m - e.minY * k - slackY; hiY = vb.y + vb.h - m - e.maxY * k + slackY; }
    if (loX > hiX) { loX = hiX = (loX + hiX) / 2; }
    if (loY > hiY) { loY = hiY = (loY + hiY) / 2; }
    return { loX: loX, hiX: hiX, loY: loY, hiY: hiY };
  }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  /* مقاومة مطّاطية: بتمشي مع صباعه، وبترجع بالراحة */
  function rubber(v, lo, hi) {
    if (v < lo) { var d = lo - v; return lo - (d * 0.42) / (1 + d / 210); }
    if (v > hi) { var e = v - hi; return hi + (e * 0.42) / (1 + e / 210); }
    return v;
  }

  function stopPhysics() { var ph = state.ph; ph.on = false; ph.vx = 0; ph.vy = 0; }
  function startPhysics(vx, vy) {
    var ph = state.ph;
    ph.on = true; ph.vx = vx || 0; ph.vy = vy || 0;
    kick();
  }
  function settle() { startPhysics(0, 0); }

  /* ---------- حركة ناعمة + وصلات مرنة ---------- */
  function collectMotion(g) {
    var svg = svgEl('map'), mo = state.mo, i;
    mo.nodes = {};
    g.nodes.forEach(function (n) { mo.nodes[n.id] = { n: n, ox: 0, oy: 0, vx: 0, vy: 0, el: null }; });
    var arts = svg.querySelectorAll('g.art');
    for (i = 0; i < arts.length; i++) {
      var aid = arts[i].getAttribute('data-art'), an = mo.nodes[aid];
      if (an) an.el = arts[i];
    }
    mo.links = [];
    var paths = svg.querySelectorAll('path[data-lnk]');
    for (i = 0; i < paths.length; i++) {
      var l = g.links[Number(paths[i].getAttribute('data-lnk'))];
      if (!l) continue;
      mo.links.push({ el: paths[i], from: l.from.id, to: l.to.id, bend: (l.from.type === 'root' ? 0.09 : 0.14) });
    }
    mo.plbl = [];
    var pls = svg.querySelectorAll('g.plbl');
    for (i = 0; i < pls.length; i++) {
      var txt = pls[i].querySelector('text');
      var lj = g.links[Number(pls[i].getAttribute('data-plbl'))];
      if (!txt || !lj) continue;
      var x0 = Number(txt.getAttribute('x')), y0 = Number(txt.getAttribute('y'));
      var dx = lj.to.x - lj.from.x, dy = lj.to.y - lj.from.y, dd = Math.hypot(dx, dy) || 1;
      var t = ((x0 - lj.from.x) * dx + (y0 - lj.from.y) * dy) / (dd * dd);
      mo.plbl.push({ el: txt, from: lj.from.id, to: lj.to.id, t: Math.max(0, Math.min(1, t)), x0: x0, y0: y0 });
    }
    mo.nlbl = [];
    var nls = svg.querySelectorAll('g.nlbl');
    for (i = 0; i < nls.length; i++) mo.nlbl.push({ el: nls[i], id: nls[i].getAttribute('data-nlbl') });
    state.drag = false;
  }

  function kick() {
    var mo = state.mo;
    if (mo.raf) return;
    mo.last = performance.now();
    mo.raf = requestAnimationFrame(stepMotion);
  }

  function paintNodes(velX, velY) {
    var mo = state.mo, i, o;
    for (var id in mo.nodes) {
      o = mo.nodes[id];
      if (o.el) o.el.setAttribute('transform', 'translate(' + o.ox.toFixed(2) + ' ' + o.oy.toFixed(2) + ')');
    }
    for (i = 0; i < mo.links.length; i++) {
      var L = mo.links[i], a = mo.nodes[L.from], b = mo.nodes[L.to];
      if (!a || !b) continue;
      var ax = a.n.x + a.ox, ay = a.n.y + a.oy, bx = b.n.x + b.ox, by = b.n.y + b.oy;
      var ddx = bx - ax, ddy = by - ay, dd = Math.hypot(ddx, ddy) || 1;
      var ux = ddx / dd, uy = ddy / dd;
      var extra = (velX * -uy + velY * ux) * 0.0009;
      var bend = Math.max(0.02, Math.min(0.34, L.bend + Math.max(-0.22, Math.min(0.22, extra))));
      var e = edgePath({ x: ax, y: ay, r: a.n.r }, { x: bx, y: by, r: b.n.r }, bend);
      L.el.setAttribute('d', e.d);
    }
    for (i = 0; i < mo.plbl.length; i++) {
      var p = mo.plbl[i], pa = mo.nodes[p.from], pb = mo.nodes[p.to];
      if (!pa || !pb) continue;
      p.el.setAttribute('x', (p.x0 + pa.ox * (1 - p.t) + pb.ox * p.t).toFixed(1));
      p.el.setAttribute('y', (p.y0 + pa.oy * (1 - p.t) + pb.oy * p.t).toFixed(1));
    }
    for (i = 0; i < mo.nlbl.length; i++) {
      var nl = mo.nlbl[i], no = mo.nodes[nl.id];
      if (!no) continue;
      nl.el.setAttribute('transform', 'translate(' + no.ox.toFixed(2) + ' ' + no.oy.toFixed(2) + ')');
    }
  }

  function stepMotion(now) {
    var mo = state.mo, ph = state.ph, v = state.view, vs = state.vs;
    var dt = Math.min(0.05, Math.max(0.001, (now - mo.last) / 1000));
    mo.last = now;
    var busy = false;

    /* موميمنم + ارتداد على الحدود */
    if (ph.on) {
      var b = viewBounds();
      var outX = v.x < b.loX ? b.loX - v.x : (v.x > b.hiX ? b.hiX - v.x : 0);
      var outY = v.y < b.loY ? b.loY - v.y : (v.y > b.hiY ? b.hiY - v.y : 0);
      if (outX || outY) {
        ph.vx += (outX * 118 - ph.vx * 20.5) * dt;
        ph.vy += (outY * 118 - ph.vy * 20.5) * dt;
      } else {
        var decay = Math.exp(-2.35 * dt);
        ph.vx *= decay; ph.vy *= decay;
      }
      v.x += ph.vx * dt; v.y += ph.vy * dt;
      var sp = Math.hypot(ph.vx, ph.vy), outMax = Math.max(Math.abs(outX), Math.abs(outY));
      if (sp > 2 || outMax > 0.4) busy = true;
      else {
        ph.on = false; ph.vx = 0; ph.vy = 0;
        v.x = clamp(v.x, b.loX, b.hiX); v.y = clamp(v.y, b.loY, b.hiY);
      }
    }

    /* نعومة: العرض بيلحق الهدف بدل ما يقفز */
    var f = 1 - Math.exp(-26 * dt);
    if (Math.abs(vs.x - v.x) > 0.02 || Math.abs(vs.y - v.y) > 0.02 || Math.abs(vs.k - v.k) > 0.0004) {
      vs.x += (v.x - vs.x) * f; vs.y += (v.y - vs.y) * f; vs.k += (v.k - vs.k) * f;
      busy = true;
    } else if (vs.x !== v.x || vs.y !== v.y || vs.k !== v.k) { vs.x = v.x; vs.y = v.y; vs.k = v.k; }
    paintView();

    /* الوصلات المرنة: الدواير بتتأخر شوية عن الحركة وترجع بموميمنم */
    if (!ph.on && state.drag && now - state.lastMove > 110) {
      ph.vx *= Math.exp(-14 * dt); ph.vy *= Math.exp(-14 * dt);
      state.pvx *= Math.exp(-14 * dt); state.pvy *= Math.exp(-14 * dt);
    }
    var velX = state.drag ? state.pvx : ph.vx;
    var velY = state.drag ? state.pvy : ph.vy;
    for (var id in mo.nodes) {
      var o = mo.nodes[id], n = o.n;
      var cap = 3 + (n.depth || 0) * 8;
      var wgt = 0.2 + (n.depth || 0) * 1.0;
      var tx = clamp(-velX * 0.028 * wgt, -cap, cap);
      var ty = clamp(-velY * 0.028 * wgt, -cap, cap);
      o.vx += ((tx - o.ox) * 95 - o.vx * 13) * dt;
      o.vy += ((ty - o.oy) * 95 - o.vy * 13) * dt;
      o.ox += o.vx * dt; o.oy += o.vy * dt;
      if (Math.abs(o.ox) > 0.02 || Math.abs(o.oy) > 0.02 || Math.abs(o.vx) > 0.4 || Math.abs(o.vy) > 0.4) busy = true;
      else if (o.ox !== 0 || o.oy !== 0) { o.ox = 0; o.oy = 0; o.vx = 0; o.vy = 0; }
    }
    paintNodes(velX, velY);

    if (busy) mo.raf = requestAnimationFrame(stepMotion);
    else { mo.raf = 0; ph.vx = 0; ph.vy = 0; }
  }

  function bindGraph() {
    var svg = svgEl('map');
    var pts = [], start = null, pinch = null, moved = false;
    var lastT = 0, prevX = 0, prevY = 0, lastCX = 0, lastCY = 0, pressEl = null;

    function clearPress() { if (pressEl) { pressEl.classList.remove('press'); pressEl = null; } }

    svg.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      stopPhysics();
      state.drag = true;
      pts.push({ id: e.pointerId, x: e.clientX, y: e.clientY });
      if (pts.length === 1) {
        start = { x: e.clientX, y: e.clientY, vx: state.view.x, vy: state.view.y };
        moved = false;
        lastT = performance.now(); prevX = state.view.x; prevY = state.view.y;
        lastCX = e.clientX; lastCY = e.clientY; state.pvx = 0; state.pvy = 0; state.psamp = [{ t: performance.now(), x: e.clientX, y: e.clientY }];
        var nodeEl = e.target.closest ? e.target.closest('.node') : null;
        pressEl = nodeEl;
        if (nodeEl) nodeEl.classList.add('press');
      } else if (pts.length === 2) {
        pinch = { d: dist(pts[0], pts[1]), k: state.view.k };
        clearPress();
      }
      svg.classList.add('dragging');
    });

    svg.addEventListener('pointermove', function (e) {
      var p = null;
      for (var i = 0; i < pts.length; i++) if (pts[i].id === e.pointerId) p = pts[i];
      if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      if (pts.length >= 2 && pinch) {
        var d = dist(pts[0], pts[1]);
        state.view.k = Math.min(3.4, Math.max(0.6, pinch.k * (d / (pinch.d || 1))));
        applyView();
        return;
      }
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 7) { moved = true; clearPress(); }
      if (!moved) return;
      var u = unitsPerPx(), b = viewBounds();
      var nx = rubber(start.vx + dx * u, b.loX, b.hiX);
      var ny = rubber(start.vy + dy * u, b.loY, b.hiY);
      var now = performance.now(), dts = now - lastT;
      state.lastMove = now;
      if (dts > 4) {
        var vx = (nx - prevX) / dts * 1000, vy = (ny - prevY) / dts * 1000;
        state.ph.vx = state.ph.vx * 0.62 + vx * 0.38;
        state.ph.vy = state.ph.vy * 0.62 + vy * 0.38;
        var ps = state.psamp;
        ps.push({ t: now, x: e.clientX, y: e.clientY });
        while (ps.length > 2 && now - ps[0].t > 90) ps.shift();
        var p0 = ps[0], p1 = ps[ps.length - 1], pdt = Math.max(8, p1.t - p0.t);
        state.pvx = (p1.x - p0.x) / pdt * 1000 * u;
        state.pvy = (p1.y - p0.y) / pdt * 1000 * u;
        lastT = now; prevX = nx; prevY = ny; lastCX = e.clientX; lastCY = e.clientY;
      }
      state.view.x = nx; state.view.y = ny;
      applyView();
    });

    function end(e) {
      var wasSingle = pts.length === 1;
      var tapped = pressEl;
      pts = pts.filter(function (q) { return q.id !== e.pointerId; });
      if (!pts.length) { svg.classList.remove('dragging'); start = null; pinch = null; }
      clearPress();
      try { if (svg.releasePointerCapture) svg.releasePointerCapture(e.pointerId); } catch (err) {}
      if (wasSingle && !moved) {
        if (tapped) openNode(tapped.getAttribute('data-id'));
        else if (state.selected) { state.selected = null; render(); }
        return;
      }
      if (!pts.length) {
        state.drag = false;
        var sp = Math.hypot(state.ph.vx, state.ph.vy);
        startPhysics(sp > 25 ? state.ph.vx : 0, sp > 25 ? state.ph.vy : 0);
      }
    }
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', function () {
      pts = []; start = null; pinch = null; clearPress(); state.drag = false;
      svg.classList.remove('dragging'); settle();
    });

    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      state.view.k = Math.min(3.4, Math.max(0.6, state.view.k * (e.deltaY < 0 ? 1.12 : 0.9)));
      applyView(); settle();
    }, { passive: false });

    svgEl('zIn').onclick = function () { state.view.k = Math.min(2.6, state.view.k * 1.25); applyView(); settle(); };
    svgEl('zOut').onclick = function () { state.view.k = Math.max(0.7, state.view.k / 1.25); applyView(); settle(); };
    svgEl('zFit').onclick = function () { state.view = { k: 1, x: 0, y: 0 }; applyView(); settle(); };
  }

  /* ---------- الشيت ---------- */
  function openSheet(title, html) {
    svgEl('sheetTitle').textContent = title;
    svgEl('sheetBody').innerHTML = html;
    svgEl('sheet').classList.add('on');
    svgEl('backdrop').classList.add('on');
  }
  function closeSheet() {
    svgEl('sheet').classList.remove('on');
    svgEl('backdrop').classList.remove('on');
  }
  svgEl('sheetX').onclick = function () { closeSheet(); state.selected = null; render(); };
  svgEl('backdrop').onclick = function () { closeSheet(); state.selected = null; render(); };

  function trendOf(fn) {
    var out = [];
    for (var i = 5; i >= 0; i--) { var ym = addMonths(state.ym, -i); out.push({ ym: ym, v: fn(ym) }); }
    return out;
  }
  function sparkHTML(points) {
    var max = Math.max.apply(null, points.map(function (p) { return p.v; }).concat([1]));
    var w = 100, h = 40, n = points.length;
    var coords = points.map(function (p, i) {
      var x = n === 1 ? w / 2 : (i * w) / (n - 1);
      var y = h - 5 - (p.v / max) * (h - 12);
      return [x, y];
    });
    var line = coords.map(function (c) { return c[0].toFixed(1) + ',' + c[1].toFixed(1); }).join(' ');
    var area = '0,' + h + ' ' + line + ' ' + w + ',' + h;
    return '<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none">'
      + '<polygon points="' + area + '" fill="#0E6E5C" opacity=".08"/>'
      + '<polyline points="' + line + '" fill="none" stroke="#0E6E5C" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
      + '</svg>';
  }
  function placesHTML(places) {
    var keys = Object.keys(places || {}).sort(function (a, b) { return places[b] - places[a]; }).slice(0, 4);
    if (!keys.length) return '';
    return '<div class="card"><div class="card-title">الأماكن</div><div class="rows">' + keys.map(function (k) {
      return '<div class="r"><span class="dot" style="background:#0E6E5C"></span><span class="n">' + esc(k) + '</span><span class="a num">' + fmt(places[k]) + '</span></div>';
    }).join('') + '</div></div>';
  }
  function avgOf(fn, ym) {
    var vals = [];
    for (var i = 1; i <= 3; i++) { var v = fn(addMonths(ym, -i)); if (v > 0) vals.push(v); }
    if (!vals.length) return null;
    return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
  }

  function openNode(id) {
    var node = (state.layout.nodes || []).filter(function (n) { return n.id === id; })[0];
    if (!node) return;
    state.selected = node;
    render();
    var ym = state.ym, tree = state.tree;

    if (node.type === 'root') {
      var rows = tree.cats.map(function (c, i) {
        return '<div class="r"><span class="dot" style="background:' + catColor(HUES[i % HUES.length]) + '"></span><span class="n">' + esc(c.name) + '</span><span class="p">' + pct(c.v, tree.total) + '%</span><span class="a num">' + fmt(c.v) + '</span></div>';
      }).join('');
      openSheet('المصاريف الكلية',
        '<div class="bigamt"><div><span class="v num">' + fmt(tree.total) + '</span><span class="u">جنيه</span></div>'
        + '<div class="sub">' + monthLabel(ym) + ' · ' + tree.tx.length + ' عملية</div></div>'
        + '<div class="chips"><span class="chip">' + tree.cats.length + ' تصنيف</span>'
        + (tree.income > 0 ? '<span class="chip grey">الدخل ' + fmt(tree.income) + '</span>' : '')
        + (tree.income > 0 ? '<span class="chip ' + (tree.income - tree.total < 0 ? 'red' : '') + '">المتبقي ' + fmt(tree.income - tree.total) + '</span>' : '') + '</div>'
        + '<div class="card"><div class="card-title">اتجاه الصرف — ٦ شهور</div>' + sparkHTML(trendOf(totalOf)) + '</div>'
        + '<div class="card"><div class="card-title">الفروع</div><div class="rows">' + rows + '</div></div>');
      return;
    }

    if (node.type === 'cat') {
      var c = node.cat;
      var catFn = function (m) {
        return spendOf(m).filter(function (t) { return DATA.rootOf(t.c).id === c.id; }).reduce(function (a, t) { return a + t.a; }, 0);
      };
      var avg = avgOf(catFn, ym), prev = catFn(addMonths(ym, -1));
      var dir = prev > 0 ? (c.v > prev ? 'أعلى من الشهر اللي فات بـ ' + fmt(c.v - prev) : (c.v < prev ? 'أقل من الشهر اللي فات بـ ' + fmt(prev - c.v) : 'زي الشهر اللي فات')) : '';
      var leaves = (c.leaves || []).map(function (l) {
        return '<div class="r"><span class="dot" style="background:' + node.color + '"></span><span class="n">' + esc(l.name) + '</span><span class="p">' + pct(l.v, c.v) + '%</span><span class="a num">' + fmt(l.v) + '</span></div>';
      }).join('');
      openSheet(c.name,
        '<div class="bigamt"><div><span class="v num">' + fmt(c.v) + '</span><span class="u">جنيه</span></div>'
        + '<div class="sub">' + pct(c.v, tree.total) + '% من مصاريف ' + monthLabel(ym) + '</div></div>'
        + '<div class="chips"><span class="chip">' + c.tx.length + ' عملية</span>'
        + (avg != null ? '<span class="chip grey">متوسطك ' + fmt(Math.round(avg)) + '</span>' : '')
        + (dir ? '<span class="chip ' + (prev > 0 && c.v > prev ? 'red' : '') + '">' + dir + '</span>' : '') + '</div>'
        + '<div class="card"><div class="card-title">اتجاه الصرف — ٦ شهور</div>' + sparkHTML(trendOf(catFn)) + '</div>'
        + (leaves ? '<div class="card"><div class="card-title">البنود</div><div class="rows">' + leaves + '</div></div>' : '')
        + placesHTML(c.places));
      return;
    }

    var l = node.leaf, pc = node.cat;
    var leafFn = function (m) {
      return spendOf(m).filter(function (t) {
        var rc = DATA.rootOf(t.c);
        return rc.id === pc.id && leafKeyOf(t, rc) === l.id;
      }).reduce(function (a, t) { return a + t.a; }, 0);
    };
    var sorted = l.tx.slice().sort(function (a, b) { return b.d.localeCompare(a.d); });
    var avgL = avgOf(leafFn, ym);
    openSheet(l.name,
      '<div class="bigamt"><div><span class="v num">' + fmt(l.v) + '</span><span class="u">جنيه</span></div>'
      + '<div class="sub">' + pct(l.v, pc.v) + '% من ' + esc(pc.name) + ' · ' + pct(l.v, tree.total) + '% من الشهر</div></div>'
      + '<div class="chips"><span class="chip grey">' + esc(pc.name) + '</span>'
      + '<span class="chip">' + l.tx.length + ' عملية</span>'
      + (avgL != null ? '<span class="chip grey">متوسطك ' + fmt(Math.round(avgL)) + '</span>' : '') + '</div>'
      + '<div class="card"><div class="card-title">اتجاه الصرف — ٦ شهور</div>' + sparkHTML(trendOf(leafFn)) + '</div>'
      + placesHTML(l.places)
      + '<div class="card"><div class="card-title">العمليات</div><div class="rows">'
      + sorted.slice(0, 6).map(function (t) {
        return '<div class="r"><span class="n">' + esc(t.n || DATA.catOf(t.c).name) + (t.p ? ' · ' + esc(t.p) : '') + '</span><span class="p">' + t.d.slice(5) + '</span><span class="a num">' + fmt(t.a) + '</span></div>';
      }).join('') + '</div></div>');
  }

  /* ---------- الشهور ---------- */
  function openMonths() {
    var list = DATA.months.slice().reverse();
    if (!list.length) list = [state.ym];
    var html = '<div class="months">' + list.map(function (m) {
      return '<button data-ym="' + m + '" class="' + (m === state.ym ? 'on' : '') + '">' + monthLabel(m) + '<small class="num">' + fmt(totalOf(m)) + '</small></button>';
    }).join('') + '</div>';
    openSheet('اختار الشهر', html);
    svgEl('sheetBody').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ym]');
      if (!b) return;
      state.ym = b.getAttribute('data-ym');
      state.selected = null;
      state.tree = catTree(state.ym);
      state.view = { k: 1, x: 0, y: 0 };
      closeSheet();
      render();
    }, { once: true });
  }

  function boot() {
    var months = DATA.months;
    var now = new Date();
    var cur = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    state.ym = months.indexOf(cur) >= 0 ? cur : (months.length ? months[months.length - 1] : cur);
    state.tree = catTree(state.ym);
    /* باراميترات للمعاينة بس: open=1 يفتح كل البنود، z=1.6 يبدأ مقرّب */
    var qp = new URLSearchParams(location.search);
    if (qp.get('open') === '1') {
      state.expand = true;
      var eb = svgEl('expandBtn');
      if (eb) { eb.classList.add('on'); eb.textContent = 'مختصر'; }
    }
    var z0 = parseFloat(qp.get('z') || '');
    render();
    if (z0 > 0) {
      var vb = currentVB();
      state.view = { k: z0, x: -(vb.x + vb.w / 2) * (z0 - 1), y: -(vb.y + vb.h / 2) * (z0 - 1) };
      applyView();
    }
    /* باراميتر معاينة: sel=cat0 أو sel=root يفتح شيت التفاصيل على طول */
    var selq = qp.get('sel');
    if (selq) {
      var ns = (state.layout && state.layout.nodes) || [];
      var tnode = selq === 'root' ? ns.filter(function (n) { return n.type === 'root'; })[0]
        : selq === 'cat0' ? ns.filter(function (n) { return n.type === 'cat'; })[0]
        : ns.filter(function (n) { return n.id === selq; })[0];
      if (tnode) setTimeout(function () {
        openNode(tnode.id);
        var sh = svgEl('sheet'), bd = svgEl('backdrop');
        if (sh) { sh.style.transition = 'none'; sh.style.transform = 'translateY(0)'; }
        if (bd) { bd.style.transition = 'none'; bd.style.opacity = '1'; }
      }, 120);
    }
    bindGraph();
    svgEl('monthBtn').onclick = openMonths;
    var impBtn = svgEl('importBtn');
    if (impBtn) impBtn.onclick = function () {
      var box = svgEl('importBox');
      box.hidden = !box.hidden;
    };
    var impGo = svgEl('importGo');
    if (impGo) impGo.onclick = function () {
      var txt = (svgEl('importText').value || '').trim();
      if (!txt) return;
      var d = null;
      try { d = JSON.parse(txt); } catch (e) { d = null; }
      if (d && d.state && Array.isArray(d.state.tx)) d = d.state;
      if (!d || !Array.isArray(d.tx) || !d.tx.length) { svgEl('importMsg').textContent = 'الملف ده مش نسخة احتياطية من التطبيق.'; return; }
      try {
        localStorage.setItem(IMPORT_KEY, JSON.stringify({ settings: d.settings || {}, tx: d.tx }));
        location.reload();
      } catch (e) { svgEl('importMsg').textContent = 'مش قادر أحفظ النسخة هنا.'; }
    };
    svgEl('expandBtn').onclick = function () {
      state.expand = !state.expand;
      state.selected = null;
      this.classList.toggle('on', state.expand);
      this.textContent = state.expand ? 'مختصر' : 'كل الفروع';
      state.view = { k: 1, x: 0, y: 0 };
      render();
    };
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }

  boot();
})();
