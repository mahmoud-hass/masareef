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
  /* بالِت التطبيق: الأخضر الأساسي والأحمر، ومعاهم درجات هادية بتفصل الفروع */
  var PALETTE = ['#0E6E5C', '#C89A3C', '#7A9A46', '#2F6E8C', '#7D6E93', '#3C8C79', '#C8371F', '#B0673F', '#5F8F5A', '#8A7B6B'];
  var MAX_CATS = 7;
  var RX1 = 150, RY1 = 232, RX2 = 240, RY2 = 402, RX2B = 264, RY2B = 452;

  function fmt(n) { return (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function pct(v, total) { return total > 0 ? Math.round((v / total) * 100) : 0; }
  function monthLabel(ym) { var p = ym.split('-'); return MONTHS[(Number(p[1]) || 1) - 1] + ' ' + p[0]; }
  function addMonths(ym, n) {
    var p = ym.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- بيانات التطبيق ---------- */
  var IMPORT_KEY = 'masareef.graphPreview.v1';
  var SOURCE = 'app';
  function loadRaw() {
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
    var isSpend = function (t) { return t.t === 'out' && kindOf(t) === 'spend'; };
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
  function layout(tree) {
    var expand = state.expand;
    var maxLeaves = expand ? 5 : 3;
    var nodes = [], links = [];
    var total = tree.total || 1;
    var root = { id: 'root', type: 'root', label: 'المصاريف الكلية', v: tree.total, x: 0, y: 0, r: 68, color: '#1A1D1F', depth: 0 };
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
      var agg = { id: '_rest', name: 'باقي التصنيفات', v: tail.reduce(function (a, c) { return a + c.v; }, 0), leaves: [], tx: [], places: {}, agg: true };
      cats = cats.slice(0, MAX_CATS - 1).concat([agg]);
    }
    var maxCat = cats.reduce(function (m, c) { return Math.max(m, c.v); }, 1);
    var maxLeaf = 1;
    cats.forEach(function (c) { (c.leaves || []).forEach(function (l) { maxLeaf = Math.max(maxLeaf, l.v); }); });

    var shrink = cats.length <= 5 ? 0.84 : 1;
    var gap = 0.09;
    var weights = cats.map(function (c) { return Math.max(c.v, total * 0.1); });
    var wsum = weights.reduce(function (a, b) { return a + b; }, 0);
    var free = Math.PI * 2 - gap * cats.length;
    var angle = -Math.PI / 2;

    cats.forEach(function (c, i) {
      var slot = free * (weights[i] / wsum);
      var a = angle + slot / 2;
      var r = 18 + 24 * Math.sqrt(c.v / maxCat);
      var node = {
        id: 'c:' + c.id, type: 'cat', label: c.name, v: c.v, x: Math.cos(a) * RX1 * shrink, y: Math.sin(a) * RY1 * shrink,
        r: r, color: c.agg ? '#8A8A92' : PALETTE[i % PALETTE.length], depth: 1, angle: a, cat: c
      };
      nodes.push(node);
      links.push({ from: root, to: node, color: node.color, pct: pct(c.v, total) });

      var leaves = (c.leaves || []).slice();
      /* فرع فيه بند واحد بنفس قيمة التصنيف = نفس الحاجة، مش بيتكرر */
      if (leaves.length === 1 && Math.abs(leaves[0].v - c.v) < 0.01) leaves = [];
      if (!expand && i >= 4) { angle += slot + gap; return; }
      if (!leaves.length) { angle += slot + gap; return; }
      var lg = 0.06, lav = Math.max(0.1, slot - lg * (leaves.length + 1));
      var lw = leaves.map(function (l) { return Math.max(l.v, c.v * 0.14); });
      var lws = lw.reduce(function (a, b) { return a + b; }, 0);
      var la = angle + lg;
      leaves.forEach(function (l, j) {
        var ls = lav * (lw[j] / lws);
        var aa = leaves.length === 1 ? a : la + ls / 2;
        var even = (j % 2 === 0);
        var rx = (even ? RX2 : RX2B) * shrink, ry = (even ? RY2 : RY2B) * shrink;
        var lr = 8 + 11 * Math.sqrt(l.v / maxLeaf);
        var ln = {
          id: 'l:' + c.id + ':' + l.id, type: 'leaf', label: l.name, v: l.v,
          x: Math.cos(aa) * rx, y: Math.sin(aa) * ry, r: lr, color: node.color,
          depth: 2, angle: aa, leaf: l, cat: c
        };
        nodes.push(ln);
        links.push({ from: node, to: ln, color: node.color });
        la += ls + lg;
      });
      angle += slot + gap;
    });
    var maxLeaves = 0;
    cats.forEach(function (c) { maxLeaves = Math.max(maxLeaves, (c.leaves || []).length); });
    return { nodes: nodes, links: links, root: root, maxLeaves: maxLeaves };
  }

  function tw(txt, size) { return String(txt || '').length * size * 0.56; }
  function bounds(nodes) {
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    function add(x1, y1, x2, y2) {
      minX = Math.min(minX, x1); maxX = Math.max(maxX, x2);
      minY = Math.min(minY, y1); maxY = Math.max(maxY, y2);
    }
    nodes.forEach(function (n) {
      add(n.x - n.r, n.y - n.r, n.x + n.r, n.y + n.r);
      if (n.type === 'root') {
        var rw = Math.max(tw('المصاريف', 22), tw(fmt(n.v) + ' جنيه', 23)) / 2;
        add(n.x - rw, n.y - 24, n.x + rw, n.y + n.r + 36);
      } else if (n.type === 'cat') {
        var cw = Math.max(tw(n.label, 25), tw(fmt(n.v), 20)) / 2;
        add(n.x - cw, n.y - n.r - 62, n.x + cw, n.y + n.r + 70);
      } else {
        var co = Math.cos(n.angle);
        var lx = n.x + co * (n.r + 10);
        var w = Math.max(tw(n.label, 21), tw(fmt(n.v), 18));
        if (co >= 0) add(lx - 4, n.y - 22, lx + w + 6, n.y + 30);
        else add(lx - w - 6, n.y - 22, lx + 4, n.y + 30);
      }
    });
    var pad = 14;
    return { x: minX - pad, y: minY - pad, w: Math.max(240, maxX - minX + pad * 2), h: Math.max(240, maxY - minY + pad * 2) };
  }

  var state = { ym: null, view: { k: 1, x: 0, y: 0 }, tree: null, selected: null, layout: null, expand: false };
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
    var b = bounds(g.nodes);
    var svg = svgEl('map');
    /* مساحة زيادة تحت عشان سطر التلميح ميغطيش آخر اسم */
    svg.setAttribute('viewBox', [b.x, b.y, b.w, b.h + 72].join(' '));

    var parts = [];
    parts.push('<defs>'
      + '<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#0E1F1B" flood-opacity="0.15"/></filter>'
      + '<pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.5" fill="#D9D9E0"/></pattern>'
      + '</defs>');
    parts.push('<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" fill="url(#dots)" opacity=".5"/>');
    parts.push('<g id="vp">');

    g.links.forEach(function (l) {
      var w = l.from.type === 'root' ? 2.6 : 1.6;
      var op = l.from.type === 'root' ? '.45' : '.28';
      parts.push('<line x1="' + l.from.x.toFixed(1) + '" y1="' + l.from.y.toFixed(1) + '" x2="' + l.to.x.toFixed(1) + '" y2="' + l.to.y.toFixed(1) + '" stroke="' + l.color + '" stroke-opacity="' + op + '" stroke-width="' + w + '" stroke-linecap="round"/>');
    });

    g.nodes.forEach(function (n) {
      var dim = state.selected && !isRelated(n) ? ' opacity=".3"' : '';
      parts.push('<g class="node" data-id="' + esc(n.id) + '"' + dim + '>');
      parts.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + n.r.toFixed(1) + '" fill="' + n.color + '" filter="url(#soft)"/>');
      parts.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + (n.y - n.r * 0.28).toFixed(1) + '" r="' + (n.r * 0.62).toFixed(1) + '" fill="#fff" opacity=".15"/>');
      if (n.type === 'root') {
        parts.push('<text x="' + n.x + '" y="' + (n.y - 4) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">المصاريف</text>');
        parts.push('<text x="' + n.x + '" y="' + (n.y + 20) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">الكلية</text>');
        parts.push(labelText(n.x, n.y + n.r + 30, 'middle', 23, 800, '#111214', fmt(n.v) + ' جنيه'));
      } else if (n.type === 'cat') {
        var down = Math.sin(n.angle) >= 0;
        var ty = down ? n.y + n.r + 26 : n.y - n.r - 36;
        parts.push(labelText(n.x, ty, 'middle', 25, 800, '#111214', n.label));
        parts.push(labelText(n.x, ty + 24, 'middle', 20, 700, '#6E6E76', fmt(n.v)));

      } else {
        var co = Math.cos(n.angle), so = Math.sin(n.angle);
        var anchor = co >= 0 ? 'end' : 'start';
        var lx = n.x + co * (n.r + 10), ly = n.y + so * (n.r + 10) + 7;
        parts.push('<g class="leaf-lbl">' + labelText(lx, ly, anchor, 20, 700, '#43434B', n.label)
          + labelText(lx, ly + 21, anchor, 17, 700, '#9A9AA2', fmt(n.v)) + '</g>');
      }
      parts.push('</g>');
    });

    parts.push('</g>');
    svg.innerHTML = parts.join('');
    state.layout = g;
    state.sparse = g.nodes.length <= 18 && (g.maxLeaves || 0) <= 2;
    applyView();
  }

  function renderBelow(tree) {
    var top = tree.cats.slice(0, 3);
    var max = top.length ? top[0].v : 1;
    svgEl('belowRows').innerHTML = top.map(function (c, i) {
      var color = PALETTE[i % PALETTE.length];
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

  function applyView() {
    var vp = document.querySelector('#map #vp');
    if (!vp) return;
    var v = state.view;
    var svg = svgEl('map');
    if (svg) svg.classList.toggle('zoomed', v.k >= 1.25 || !!state.sparse);
    vp.setAttribute('transform', 'translate(' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ') scale(' + v.k.toFixed(3) + ')');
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

  function bindGraph() {
    var svg = svgEl('map');
    var pts = [], start = null, pinch = null, moved = false;

    svg.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      pts.push({ id: e.pointerId, x: e.clientX, y: e.clientY });
      if (pts.length === 1) {
        start = { x: e.clientX, y: e.clientY, vx: state.view.x, vy: state.view.y };
        moved = false;
      } else if (pts.length === 2) {
        pinch = { d: dist(pts[0], pts[1]), k: state.view.k };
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
      if (Math.abs(dx) + Math.abs(dy) > 7) moved = true;
      if (!moved) return;
      var u = unitsPerPx();
      state.view.x = start.vx + dx * u;
      state.view.y = start.vy + dy * u;
      applyView();
    });

    function end(e) {
      var wasSingle = pts.length === 1;
      pts = pts.filter(function (q) { return q.id !== e.pointerId; });
      if (!pts.length) { svg.classList.remove('dragging'); start = null; pinch = null; }
      if (wasSingle && !moved) {
        var t = e.target.closest ? e.target.closest('.node') : null;
        if (t) openNode(t.getAttribute('data-id'));
        else if (state.selected) { state.selected = null; render(); }
      }
    }
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', function () { pts = []; start = null; pinch = null; svg.classList.remove('dragging'); });

    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      state.view.k = Math.min(3.4, Math.max(0.6, state.view.k * (e.deltaY < 0 ? 1.12 : 0.9)));
      applyView();
    }, { passive: false });

    svgEl('zIn').onclick = function () { state.view.k = Math.min(2.6, state.view.k * 1.25); applyView(); };
    svgEl('zOut').onclick = function () { state.view.k = Math.max(0.7, state.view.k / 1.25); applyView(); };
    svgEl('zFit').onclick = function () { state.view = { k: 1, x: 0, y: 0 }; applyView(); };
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
        return '<div class="r"><span class="dot" style="background:' + PALETTE[i % PALETTE.length] + '"></span><span class="n">' + esc(c.name) + '</span><span class="p">' + pct(c.v, tree.total) + '%</span><span class="a num">' + fmt(c.v) + '</span></div>';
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
    render();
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
