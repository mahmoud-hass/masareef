/* مصنّف النية — char n-gram + انحدار لوجستي، أوزان int8 جوه model-weights.js.
   مفيش مكتبة، مفيش شبكة. نفس التطبيع والميزات اللي في ml/feats.py بالحرف. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MasareefClassifier = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩', FA = '۰۱۲۳۴۵۶۷۸۹';

  function fold(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
    s = s.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
    s = s.replace(/[۰-۹]/g, function (d) { return String(FA.indexOf(d)); });
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
         .replace(/ئ/g, 'ي').replace(/ؤ/g, 'و')
         .replace(/گ/g, 'ك').replace(/ڤ/g, 'ف').replace(/پ/g, 'ب')
         .replace(/چ/g, 'ج').replace(/ژ/g, 'ز');
    s = s.toLowerCase();
    s = s.replace(/[^0-9a-z\u0621-\u064A\s]/g, ' ');
    s = s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    return s;
  }
  function fnv(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function features(text) {
    var t = fold(text), out = [], words = t ? t.split(' ') : [], i, j, n, w, size;
    for (i = 0; i < words.length; i++) {
      w = words[i]; if (!w) continue;
      out.push('w:' + w); n = w.length;
      for (size = 2; size <= 4; size++) {
        if (n >= size) for (j = 0; j <= n - size; j++) out.push('c:' + w.substr(j, size));
      }
      if (n >= 3) { out.push('^:' + w.substr(0, 3)); out.push('$:' + w.substr(n - 3)); }
    }
    for (i = 0; i < words.length - 1; i++) out.push('b:' + words[i] + '_' + words[i + 1]);
    if (words.length === 1) out.push('one:' + words[0]);
    return out;
  }
  function b64bytes(b64) {
    var bin = (typeof atob === 'function') ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    var u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }

  function make(model) {
    var B = model.B, C = model.labels.length, labels = model.labels,
        scale = model.scale, bias = model.bias,
        bytes = b64bytes(model.w), W = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
    if (W.length !== B * C) throw new Error('weights size mismatch: ' + W.length + ' != ' + (B * C));
    var sc = new Float64Array(C), base = new Int32Array(C), i;
    for (i = 0; i < C; i++) { sc[i] = scale[i]; base[i] = i * B; }

    function classify(text) {
      var feats = features(text), z = new Float64Array(C), c, f, h, bk, sg, w;
      for (c = 0; c < C; c++) z[c] = bias[c];
      for (f = 0; f < feats.length; f++) {
        h = fnv(feats[f]); bk = h % B; sg = ((h >>> 31) & 1) ? 1 : -1;
        for (c = 0; c < C; c++) { w = W[base[c] + bk]; if (w) z[c] += w * sc[c] * sg; }
      }
      var mx = -1e9;
      for (c = 0; c < C; c++) if (z[c] > mx) mx = z[c];
      var sum = 0, p = new Float64Array(C);
      for (c = 0; c < C; c++) { p[c] = Math.exp(z[c] - mx); sum += p[c]; }
      var best = 0;
      for (c = 0; c < C; c++) { p[c] /= sum; if (p[c] > p[best]) best = c; }
      var top = [];
      for (c = 0; c < C; c++) top.push({ intent: labels[c], p: p[c] });
      top.sort(function (a, b) { return b.p - a.p; });
      return { intent: labels[best], confidence: p[best], top: top.slice(0, 3) };
    }
    return { classify: classify, B: B, classes: C, labels: labels, bytes: bytes.length };
  }
  return { make: make, fold: fold, features: features, fnv: fnv };
});
