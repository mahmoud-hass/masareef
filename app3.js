
// مصاريفي — تطبيق مصاريف ودخل وديون. البيانات محلية على الجهاز.
function mountMasareef(ROOT, OPTS) {
const CSS = String.raw`
:host, :root{
  --bg:#F4F4F6;
  --card:#FFFFFF;
  --ink:#111214;
  --ink-2:#6E6E76;
  --ink-3:#9A9AA2;
  --line:#ECECEF;
  --green:#0E6E5C;
  --green-soft:#E7F1EE;
  --green-soft-2:#EDF5F2;
  --red:#C8371F;
  --red-soft:#FBEDEA;
  --radius:26px;
  --shadow:0 10px 30px rgba(16,24,22,.055);
  --shadow-sm:0 2px 8px rgba(16,24,22,.05);
  --nav-h:calc(64px + env(safe-area-inset-bottom));
  --font:-apple-system,BlinkMacSystemFont,"SF Arabic","Geeza Pro","Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
svg{width:24px;height:24px;display:inline-block;vertical-align:middle;flex:0 0 auto}
.round-btn svg{width:21px;height:21px}
.cta svg{width:22px;height:22px}
.mini svg{width:18px;height:18px}
.key svg{width:26px;height:26px}
.tx-ico svg{width:24px;height:24px}
.cat .c svg{width:26px;height:26px}
:host{display:block;background:var(--bg);color:var(--ink);font-family:var(--font);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;min-height:100dvh;overscroll-behavior-y:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}
button{font-family:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}
input,textarea{font-family:inherit;color:inherit}
h1,h2,h3,p{margin:0}
.num{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate;display:inline-block}
.wrap{max-width:520px;margin:0 auto;padding:0 18px calc(var(--nav-h) + 92px);}
/* ---------- top bar ---------- */
.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(env(safe-area-inset-top) + 18px) 0 18px}
.month-btn{display:inline-flex;align-items:center;gap:6px;font-size:27px;font-weight:800;letter-spacing:-.3px;color:var(--ink)}
.month-btn svg{color:var(--ink-2);margin-top:4px}
.round-btn{width:44px;height:44px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;font-weight:700;font-size:18px;flex:0 0 auto}
.round-btn.plain{background:#fff;box-shadow:var(--shadow-sm);color:var(--ink)}
.round-btn:active{transform:scale(.95)}
/* ---------- cards ---------- */
.card{background:var(--card);border-radius:var(--radius);box-shadow:var(--shadow);padding:20px}
.card + .card{margin-top:14px}
.sec-head{display:flex;align-items:center;justify-content:space-between;margin:26px 4px 12px}
.sec-head h2{font-size:19px;font-weight:800;letter-spacing:-.2px}
.sec-head .link{color:var(--green);font-size:15px;font-weight:700}
/* ---------- hero ---------- */
.hero{padding:22px 22px 20px}
.hero-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;min-height:34px}
.pill{background:#F1F1F4;border-radius:999px;padding:7px 14px;font-size:14px;color:var(--ink-2);font-weight:600;white-space:nowrap}
.hero-label{font-size:15px;color:var(--ink-2);font-weight:600;padding-top:6px}
.hero-amount{display:flex;align-items:baseline;justify-content:flex-start;gap:8px;margin-top:6px}
.hero-amount .v{font-size:58px;font-weight:800;letter-spacing:-2px;line-height:1.05}
.hero-amount .u{font-size:16px;color:var(--ink-2);font-weight:600}
.bar{height:9px;border-radius:999px;background:#EDEDF0;overflow:hidden;margin-top:16px}
.bar > i{display:block;height:100%;min-width:9px;border-radius:999px;background:var(--green);transition:width .35s ease}
.bar > i.over{background:var(--red)}
.hero-foot{display:flex;align-items:center;justify-content:space-between;margin-top:12px;font-size:15px}
.hero-foot .pct{color:var(--ink-2)}
.hero-foot .rest{color:var(--green);font-weight:800}
.hero-foot .rest.neg{color:var(--red)}
/* ---------- transaction rows ---------- */
.list{padding:4px 20px}
.tx{display:flex;align-items:center;gap:14px;padding:15px 0;border-bottom:1px solid var(--line)}
.tx:last-child{border-bottom:0}
.tx-ico{width:50px;height:50px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;flex:0 0 auto}
.tx-main{flex:1;min-width:0}
.tx-name{font-size:17px;font-weight:800;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tx-sub{font-size:13.5px;color:var(--ink-3);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tx-sub.wrap{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.8}
.tx-amt{font-size:19px;font-weight:800;letter-spacing:-.4px;white-space:nowrap}
.rep-row .r-val, .total-card .amt .v, .hero-amount .v{font-feature-settings:'tnum'}
.tx-amt.out{color:var(--red)}
.tx-amt.in{color:var(--green)}
/* ---------- cta ---------- */
.cta{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:62px;border-radius:22px;background:var(--green);color:#fff;font-size:19px;font-weight:800;margin-top:18px;box-shadow:0 14px 26px rgba(14,110,92,.22)}
.cta:active{transform:translateY(1px)}
.cta.ghost{background:#fff;color:var(--green);box-shadow:var(--shadow-sm)}
.cta.dock{position:fixed;left:50%;transform:translateX(-50%);right:auto;width:calc(100% - 36px);bottom:calc(var(--nav-h) + 10px);max-width:484px;margin:0;z-index:15}
/* ---------- empty ---------- */
.empty{text-align:center;padding:26px 10px;color:var(--ink-3);font-size:15px;line-height:1.7}
.empty b{display:block;color:var(--ink);font-size:17px;margin-bottom:6px;font-weight:800}
/* ---------- nav ---------- */
.nav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #E8E8EC;display:flex;justify-content:space-around;align-items:flex-start;padding:8px 6px env(safe-area-inset-bottom);max-width:520px;margin:0 auto;z-index:20}
.nav button,.nav a{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 0 6px;color:var(--ink-3);font-size:11.5px;font-weight:600;text-decoration:none}
.nav button.active{color:var(--green);font-weight:800}
.nav svg{width:25px;height:25px}
/* ---------- month screen ---------- */
.ask{padding:16px 16px 14px}
.ask-h{font-size:19px;font-weight:800;letter-spacing:-.2px}
.ask-sub{font-size:12.5px;color:var(--ink-2);margin-top:4px}
.ask-row{display:flex;gap:8px;margin-top:12px}
.ask-row input{flex:1;height:48px;border-radius:16px;border:1px solid var(--line);padding:0 14px;font-family:inherit;font-size:15px;background:#fff}
.ask-go{height:48px;padding:0 18px;border-radius:16px;background:var(--green);color:#fff;font-weight:800;font-size:15px;border:0}
.ask-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.ask-chips button{height:36px;padding:0 13px;border-radius:999px;background:#F2F2F5;color:var(--ink);font-size:13px;font-weight:600;border:0}
.ask-a{margin-top:12px;background:#F7F7F9;border-radius:14px;padding:12px;font-size:14.5px;line-height:1.7}
.verdict{margin-top:10px;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.verdict b{font-size:16px}
.verdict span{font-size:13px;opacity:.85}
.verdict.ok{background:var(--green-soft);color:var(--green)}
.verdict.heavy{background:#FFF3E4;color:#8A5A00}
.verdict.bad{background:var(--red-soft);color:var(--red)}
.today{display:flex;gap:8px;margin:12px 0 4px}
.t-cell{flex:1;background:#fff;border-radius:16px;padding:11px 10px;box-shadow:var(--shadow-sm)}
.mfold{margin:12px 0 2px;background:#fff;border-radius:18px;box-shadow:var(--shadow-sm);padding:0 14px}
.mfold summary{list-style:none;cursor:pointer;padding:14px 0;font-size:13.5px;color:var(--ink-2);font-weight:600}
.mfold summary::-webkit-details-marker{display:none}
.mfold summary:after{content:'⌄';float:left;color:var(--ink-3)}
.mfold[open] summary:after{content:'⌃'}
.mfold .card{box-shadow:none;padding:0 0 10px;margin:0}
.t-l{font-size:11.5px;color:var(--ink-2)}
.t-v{font-size:14px;font-weight:800;margin-top:4px}
.month-total{text-align:center;padding:4px 0 6px}
.month-total .lbl{font-size:15px;color:var(--ink-2);font-weight:600}
.month-total .amt{display:flex;align-items:baseline;justify-content:center;gap:8px;margin-top:4px}
.month-total .amt .v{font-size:56px;font-weight:800;letter-spacing:-2px}
.month-total .amt .u{font-size:16px;color:var(--ink-2);font-weight:600}
.catrow{margin-bottom:20px}
.catrow:last-child{margin-bottom:0}
.catrow-top{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:9px}
.catrow-name{font-size:17px;font-weight:800}
.catrow-pct{font-size:15px;color:var(--ink-3)}
.catrow .bar{margin-top:0}
.delta{display:flex;align-items:center;gap:12px;justify-content:center;background:var(--green-soft-2);border-radius:22px;padding:16px;margin-top:14px;font-size:15.5px;font-weight:700;color:var(--green);text-align:center}
.delta.up{background:var(--red-soft);color:var(--red)}
.delta .circ{width:34px;height:34px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:0 0 auto;box-shadow:var(--shadow-sm)}
.day-head{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;color:var(--ink-3);font-weight:700;padding:18px 4px 6px}
/* ---------- debts ---------- */
.seg{display:flex;background:#E9E9ED;border-radius:18px;padding:4px;gap:4px;margin-bottom:16px}
.seg button{flex:1;height:46px;border-radius:15px;font-size:16px;font-weight:700;color:var(--ink-2)}
.seg button.on{background:#fff;color:var(--ink);box-shadow:0 2px 8px rgba(16,24,22,.08);font-weight:800}
.total-card{display:flex;align-items:center;justify-content:space-between;gap:10px}
.total-card .lbl{font-size:15.5px;color:var(--ink-2);font-weight:600}
.total-card .amt{display:flex;align-items:baseline;gap:6px}
.total-card .amt .v{font-size:30px;font-weight:800;letter-spacing:-1px}
.total-card .amt .u{font-size:14px;color:var(--ink-2)}
.debt{padding:20px}
.debt-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.debt-name{font-size:19px;font-weight:800;letter-spacing:-.3px}
.debt-rem{text-align:left}
.debt-rem .l{font-size:13px;color:var(--ink-3);font-weight:600}
.debt-rem .v{font-size:24px;font-weight:800;letter-spacing:-.8px;margin-top:2px}
.debt .bar{margin-top:14px}
.debt-foot{display:flex;align-items:center;justify-content:space-between;margin-top:12px;font-size:14px;color:var(--ink-2)}
.debt-foot .fin{color:var(--ink-2)}
.debt-actions{display:flex;gap:8px;margin-top:14px}
.mini{flex:1;height:44px;border-radius:14px;background:#F4F4F6;font-size:14.5px;font-weight:700;color:var(--ink)}
.mini.green{background:var(--green);color:#fff}
/* ---------- reports ---------- */
.rep-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line);font-size:15.5px}
.rep-row:last-child{border-bottom:0}
.rep-row .r-name{font-weight:700}
.rep-row .r-val{font-weight:800;direction:ltr}
.rep-row .r-val.up{color:var(--red)}
.rep-row .r-val.down{color:var(--green)}
.rep-row .r-val.flat{color:var(--ink-3)}
.card-title{font-size:17px;font-weight:800;margin-bottom:6px}
.card-sub{font-size:13.5px;color:var(--ink-3);line-height:1.6;margin-bottom:6px}
.sugg{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)}
.sugg:last-child{border-bottom:0}
.sugg .dot{width:9px;height:9px;border-radius:50%;background:var(--green);margin-top:8px;flex:0 0 auto}
.sugg .dot.warn{background:var(--red)}
.sugg p{font-size:15.5px;line-height:1.65}
.sugg b{font-weight:800}
.field{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}
.field:last-of-type{border-bottom:0}
.field label{font-size:15px;font-weight:700;color:var(--ink)}
.field input{flex:1;max-width:190px;border:0;background:#F4F4F6;border-radius:14px;height:46px;padding:0 14px;font-size:17px;font-weight:700;text-align:left;direction:ltr}
.field input[type=date]{direction:ltr;text-align:left;font-size:15px}
.plan-line{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--line)}
.plan-line:last-child{border-bottom:0}
.plan-num{width:28px;height:28px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;font-size:14px;font-weight:800;flex:0 0 auto}
.plan-main{flex:1;font-size:15.5px;font-weight:700}
.plan-side{font-size:14px;color:var(--ink-2)}
.result{background:var(--green-soft-2);border-radius:18px;padding:16px;margin-top:12px;font-size:15.5px;line-height:1.7;font-weight:700;color:var(--green)}
.result.bad{background:var(--red-soft);color:var(--red)}
.result .big{display:block;font-size:19px;font-weight:800;margin-bottom:4px}
/* ---------- sheets ---------- */
.backdrop{position:fixed;inset:0;background:rgba(12,16,15,.32);opacity:0;transition:opacity .22s;z-index:40;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
.backdrop.on{opacity:1}
.sheet{position:fixed;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;background:var(--bg);border-radius:28px 28px 0 0;z-index:41;transform:translateY(102%);transition:transform .28s cubic-bezier(.32,.72,0,1);max-height:96dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(env(safe-area-inset-bottom) + 12px)}
.sheet.on{transform:translateY(0)}
.sheet-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 6px;position:sticky;top:0;background:var(--bg);z-index:2}
.sheet-head h3{font-size:20px;font-weight:800;flex:1;text-align:center;letter-spacing:-.3px}
.sheet-head .x{width:40px;height:40px;border-radius:50%;background:#E6E6EA;display:grid;place-items:center;color:var(--ink-2)}
.sheet-head .sp{width:40px;flex:0 0 auto}
/* add sheet */
.amount-box{text-align:center;padding:10px 0 4px}
.amount-box .lbl{font-size:15px;color:var(--ink-2);font-weight:600}
.amount-line{display:flex;align-items:baseline;justify-content:center;gap:8px;margin-top:2px}
.amount-line .v{font-size:54px;font-weight:800;letter-spacing:-2px;line-height:1.1;min-width:40px}
.amount-line .v.dim{color:#C9C9D0}
.amount-line .u{font-size:16px;color:var(--ink-2);font-weight:600}
.amount-rule{height:3px;border-radius:3px;background:var(--green);width:96px;margin:6px auto 0;transition:width .2s}
.type-toggle{display:flex;justify-content:center;gap:8px;margin:12px 0 2px}
.type-toggle button{padding:8px 18px;border-radius:999px;font-size:14.5px;font-weight:700;background:#EBEBEF;color:var(--ink-2)}
.type-toggle button.on{background:var(--green);color:#fff}
.cats{display:grid;grid-template-columns:repeat(5,1fr);gap:8px 6px;padding:14px 12px 4px}
.cat{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}
.cat .c{width:50px;height:50px;border-radius:50%;background:#fff;box-shadow:var(--shadow-sm);display:grid;place-items:center;color:var(--green);transition:background .15s,color .15s,transform .15s}
.cat span{font-size:11.5px;color:var(--ink-2);font-weight:600;white-space:normal;text-align:center;line-height:1.25;max-width:66px;overflow-wrap:break-word}
.cat.on .c{background:var(--green);color:#fff;transform:translateY(-2px)}
.cat.on span{color:var(--green);font-weight:800}
.details{margin:8px 20px 0;background:#fff;border-radius:18px;padding:2px 14px}
.details .d-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}
.details .d-row:last-child{border-bottom:0}
.details .d-row span{font-size:14.5px;color:var(--ink-2);font-weight:600;flex:0 0 auto}
.details input{border:0;background:#F4F4F6;border-radius:12px;height:42px;padding:0 12px;font-size:15.5px;flex:1;min-width:0}
.details input[type=date]{direction:ltr;text-align:left;flex:0 0 132px}
.save-btn{display:block;width:calc(100% - 40px);margin:16px 20px 12px;height:60px;border-radius:20px;background:var(--green);color:#fff;font-size:19px;font-weight:800;box-shadow:0 12px 24px rgba(14,110,92,.2)}
.save-btn:disabled{opacity:.45;box-shadow:none}
.keypad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 20px 10px}
.key{height:56px;border-radius:18px;background:#fff;font-size:26px;font-weight:700;box-shadow:var(--shadow-sm);display:grid;place-items:center}
.key:active{background:#F0F0F3}
.key svg{color:var(--ink-2)}
/* month picker */
.months{padding:6px 20px 10px}
.months button{display:flex;width:100%;align-items:center;justify-content:space-between;padding:16px 4px;border-bottom:1px solid var(--line);font-size:17px;font-weight:700}
.months button.on{color:var(--green)}
.months button small{font-size:13.5px;color:var(--ink-3);font-weight:600}
/* debt form */
.form{padding:6px 20px 0}
.form .f-row{margin-bottom:14px}
.form .f-row > label{display:block;font-size:14px;color:var(--ink-2);font-weight:700;margin-bottom:7px}
.form input,.form select{width:100%;height:52px;border-radius:16px;border:0;background:#fff;box-shadow:var(--shadow-sm);padding:0 16px;font-size:17px;font-weight:700}
.form input[type=date]{direction:ltr;text-align:left}
.form .two{display:flex;gap:12px}
.form .two > div{flex:1}
.hint{font-size:13px;color:var(--ink-3);line-height:1.6;margin-top:6px}
.toast{position:fixed;left:50%;bottom:calc(var(--nav-h) + 92px);transform:translate(-50%,20px);background:#15191A;color:#fff;padding:12px 20px;border-radius:16px;font-size:14.5px;font-weight:600;opacity:0;transition:.25s;z-index:60;max-width:88vw;text-align:center;pointer-events:none}
.toast.on{opacity:1;transform:translate(-50%,0)}
.io-box{width:100%;min-height:110px;border-radius:16px;border:1px solid var(--line);background:#F8F8FA;padding:12px;font-size:13px;direction:ltr;text-align:left;font-family:ui-monospace,Menlo,monospace}
.tag{display:inline-block;font-size:12.5px;font-weight:700;color:var(--green);background:var(--green-soft);border-radius:999px;padding:5px 11px}
.tag.red{color:var(--red);background:var(--red-soft)}
.small{font-size:13px;color:var(--ink-3);line-height:1.7}
.divider{height:1px;background:var(--line);margin:16px 0}
@media (max-width:360px){
  .hero-amount .v{font-size:48px}
  .month-total .amt .v{font-size:46px}
  .amount-line .v{font-size:52px}
}

/* ---------- chat ---------- */
.chat{display:flex;flex-direction:column;height:calc(100dvh - var(--nav-h) - env(safe-area-inset-top) - 10px);padding-top:calc(env(safe-area-inset-top) + 10px)}
.chat-head{display:flex;align-items:center;justify-content:space-between;padding:0 4px 8px}
.chat-head h1{font-size:25px;font-weight:800;letter-spacing:-.3px}
.chat-head .sub{font-size:12.5px;color:var(--ink-3);font-weight:600}
.chat-log{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:9px;padding:6px 2px 10px}
.msg{max-width:84%;padding:11px 14px;border-radius:18px;font-size:15.5px;line-height:1.7;white-space:pre-wrap;word-break:break-word}
.msg.b{background:#fff;box-shadow:var(--shadow-sm);align-self:flex-start;border-bottom-right-radius:7px}
.msg.u{background:var(--green);color:#fff;align-self:flex-end;border-bottom-left-radius:7px}
.chips{display:flex;flex-wrap:wrap;gap:7px;padding:6px 0 8px}
.chips button{background:#fff;border:1px solid var(--line);border-radius:999px;padding:8px 13px;font-size:12.8px;font-weight:700;color:var(--ink-2)}
.chat-input{display:flex;gap:8px;align-items:center;background:#fff;border-radius:24px;padding:5px 5px 5px 14px;box-shadow:var(--shadow-sm)}
.chat-input input{flex:1;border:0;background:transparent;height:52px;font-size:17px;min-width:0}
.chat-input{min-height:62px}
.chat-input button{width:44px;height:44px;border-radius:50%;background:var(--green);color:#fff;display:grid;place-items:center;flex:0 0 auto}
/* ---------- مساحة محجوزة لزرار المساعد العايم (المرحلة ٣ — لسه مش مبني) ----------
   مكانه: دايرة 56×56، ناحية الشمال، فوق زرار "سجل مصروف" بـ12px.
   محجوز هنا ومفيش أي حاجة تانية بتقعد فيه. */
:host, :root{ --fab-size:56px; --fab-gap:12px; --fab-reserve:calc(var(--fab-size) + var(--fab-gap)) }
#app{padding-bottom:calc(var(--nav-h) + 20px + var(--fab-reserve) + 62px)}
#app.no-dock{padding-bottom:calc(var(--nav-h) + 20px + var(--fab-reserve))}
#fabSlot{position:fixed;left:18px;bottom:calc(var(--nav-h) + 10px + 62px + var(--fab-gap));width:var(--fab-size);height:var(--fab-size);border-radius:50%;z-index:16;pointer-events:none;opacity:0}
#fabSlot.debug{opacity:1;background:rgba(14,110,92,.16);border:2px dashed var(--green)}
.toast{bottom:calc(var(--nav-h) + 92px)}
.toast.sheet-open{bottom:calc(env(safe-area-inset-bottom) + 18px)}
.subcats{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 8px}
.subcats button{background:#fff;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:12.8px;font-weight:700;color:var(--ink-2)}
.subcats button.on{background:var(--green);color:#fff;border-color:var(--green)}
.cat.add-cat .c{background:#F1F1F4;color:var(--green);box-shadow:none;border:1.5px dashed #CFCFD8}
.quick-cat{margin:10px 16px 4px;background:#fff;border-radius:18px;padding:12px;box-shadow:var(--shadow-sm);display:flex;flex-direction:column;gap:8px}
.quick-cat input{border:0;background:#F4F4F6;border-radius:12px;height:46px;padding:0 12px;font-size:16px;font-weight:700}
.quick-cat .qc-row{display:flex;gap:8px}
.quick-cat select{flex:1;height:44px;border:0;border-radius:12px;background:#F4F4F6;padding:0 8px;font-size:14px;font-weight:700}
.quick-cat .qc-actions{display:flex;gap:8px}
/* ---------- زرار العين (إخفاء الأرقام الكبيرة) ---------- */
.eye{width:30px;height:30px;border-radius:50%;display:inline-grid;place-items:center;color:var(--ink-3);background:#EFEFF2;vertical-align:middle;flex:0 0 auto;margin-inline-start:6px}
.eye:active{background:#E2E2E8}
.eye svg{width:17px;height:17px}
.masked{font-size:.56em;letter-spacing:2px;color:var(--ink-2);font-weight:700}
.hero-amount .masked{font-size:.62em}
/* ---------- زرار المساعد العايم: 56×56 شمال، فوق «سجل مصروف» بـ12px ---------- */
#fabSlot{pointer-events:auto;opacity:1;background:var(--green);color:#fff;display:grid;place-items:center;box-shadow:0 10px 22px rgba(14,110,92,.3);border:0}
#fabSlot svg{width:26px;height:26px}
#fabSlot:active{transform:scale(.95)}
#fabSlot.hide{display:none}
/* ---------- كروت التسجيل من الشات ---------- */
.due{margin:0 0 12px;background:#FFF8E8;border:1px solid #F2E3BF;border-radius:20px;padding:12px 14px}
.due-row{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:6px 0}
.due-row + .due-row{border-top:1px solid #F2E3BF}
.due-txt{font-size:14.5px;font-weight:700;color:#6B5320;line-height:1.6;flex:1}
.due-acts{display:flex;gap:6px;flex:0 0 auto}
.due-acts .mini{height:36px;padding:0 12px;font-size:13px;flex:0 0 auto;background:#fff}
.due-acts .mini.green{background:var(--green);color:#fff}
.chat-key{display:block;width:100%;margin:0 0 8px;padding:11px 14px;border-radius:16px;background:#FFF6E6;color:#7A5A16;font-size:13.5px;font-weight:700;text-align:center}
.entry{max-width:92%;align-self:flex-start;background:#fff;box-shadow:var(--shadow-sm);border-radius:18px;padding:12px 14px;border-bottom-right-radius:7px;display:flex;flex-direction:column;gap:8px}
.entry-note{font-size:12.5px;color:var(--ink-3);font-weight:700}
.entry-row{display:flex;align-items:center;gap:8px}
.entry-row input{border:0;background:#F4F4F6;border-radius:12px;height:42px;padding:0 12px;font-size:15px;flex:1;min-width:0}
.entry-row input[type=date]{flex:0 0 128px;direction:ltr;text-align:left}
.entry-amt{font-size:19px;font-weight:800;direction:ltr;text-align:left;flex:0 0 96px}
.entry-unit{font-size:13px;color:var(--ink-2);font-weight:700;flex:0 0 auto}
.entry-cat{flex:1;height:42px;border:0;border-radius:12px;background:#F4F4F6;padding:0 10px;font-size:15px;font-weight:700}
.entry-actions{display:flex;gap:8px;margin-top:2px}
.msg.typing{color:var(--ink-3);font-size:14px}
.soft-line{margin:14px 2px;font-size:13.5px;color:var(--ink-3);font-weight:700}
.rp{margin-top:8px;font-size:12.5px;color:var(--ink-2);line-height:1.75;background:#F7F7F9;border-radius:14px;padding:10px 12px;font-weight:600}
.tx-ico.saved{background:var(--green-soft);color:var(--green)}
.saved-amt{color:var(--green);font-weight:800;font-size:15px;direction:ltr;text-align:left;flex:0 0 auto}
.rowchev{color:var(--ink-3);flex:0 0 auto;display:flex;align-items:center}
.ro{font-size:15px;font-weight:700;color:var(--ink);padding:6px 0}
.fgroup{font-size:13px;font-weight:800;color:var(--ink-2);padding:10px 4px 4px}
.sec-head .sub{font-size:12.5px;color:var(--ink-3);font-weight:700}
.msg-raw{align-self:flex-start;max-width:92%;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;line-height:1.5;color:var(--ink-3);direction:ltr;text-align:left;padding:4px 8px;background:#F4F4F6;border-radius:10px;word-break:break-all}
`;
'use strict';
/* ============ helpers ============ */
const $ = (s, r) => (r || ROOT).querySelector(s);
ROOT.innerHTML = '<style>' + CSS + (OPTS.isViewer ? '\n:host{position:relative;display:block;height:100%;min-height:0;max-height:100%;overflow:hidden;border-radius:22px}#app{height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(var(--nav-h) + 104px)}.nav{position:absolute}.sheet{position:absolute;max-height:100%}.backdrop{position:absolute}.toast{position:absolute;bottom:calc(var(--nav-h) + 86px)}.cta.dock{position:absolute;bottom:calc(var(--nav-h) + 10px)}.chat{height:calc(100% - var(--nav-h))}.wrap{padding-top:20px}.chat{padding-top:26px}' : '') + '</style>'
  + '<div class="wrap" id="app"></div><nav class="nav" id="nav"></nav><div id="fabSlot" aria-hidden="true"></div><div id="sheets"></div><div class="toast" id="toast"></div>';
const app = $('#app'), nav = $('#nav'), sheetRoot = $('#sheets'), toastEl = $('#toast');
const pad = n => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

function fmt(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
}
function money(n) { return fmt(n) + ' جنيه'; }
/* العد بالعربي: ١ / ٢ / ٣-١٠ جمع / ١١+ مفرد */
function pl(n, one, two, few, many) {
  n = Number(n) || 0;
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return n + ' ' + few;
  return n + ' ' + many;
}
/* الشات بقى محلي بالكامل: مفيش مفتاح ولا شبكة ولا موديل. */

/* عرض الأرقام الكبيرة: مخفي أول ما التطبيق يفتح، وبيفضل ظاهر للجلسة بس (مش محفوظ) */
let SHOW = false;
const STAR = '★★★★';
const bigNum = n => (SHOW ? fmt(n) : '<span class="masked">' + STAR + '</span>');
const eyeBtn = () => `<button class="eye" data-act="toggleShow" aria-label="${SHOW ? 'إخفاء الأرقام' : 'إظهار الأرقام'}">${SHOW ? I.eyeoff : I.eye}</button>`;
function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function ymOf(s) { return String(s).slice(0, 7); }
function parseYmd(s) { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); }
function monthLabel(ym) { const [y, m] = ym.split('-').map(Number); return MONTHS[m - 1] + ' ' + y; }
function dayLabel(s) {
  const today = new Date(), d = parseYmd(s);
  const diff = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - d) / 86400000);
  if (diff === 0) return 'النهاردة';
  if (diff === 1) return 'امبارح';
  if (diff === 2) return 'أول امبارح';
  return d.getDate() + ' ' + MONTHS[d.getMonth()];
}
function addMonths(ym, n) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function askConfirm(msg) {
  return new Promise(resolve => {
    const back = document.createElement('div');
    back.className = 'backdrop on';
    back.style.zIndex = '50';
    const box = document.createElement('div');
    box.className = 'sheet on';
    box.style.zIndex = '51';
    box.style.padding = '24px 20px calc(env(safe-area-inset-bottom) + 18px)';
    box.innerHTML = '<p style="font-size:17px;font-weight:700;line-height:1.65;text-align:center;margin:0 0 18px">' + esc(msg) + '</p>'
      + '<div style="display:flex;gap:10px"><button class="mini" data-ask="no" style="height:52px">لأ</button><button class="mini green" data-ask="yes" style="height:52px">أيوه</button></div>';
    const done = v => { back.remove(); box.remove(); resolve(v); };
    box.addEventListener('click', e => {
      const t = e.target.closest('[data-ask]');
      if (!t) return;
      done(t.getAttribute('data-ask') === 'yes');
    });
    back.addEventListener('click', () => done(false));
    sheetRoot.append(back, box);
  });
}
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toastEl.classList.remove('on'), 2400); }

/* ============ icons ============ */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.6 12 3.8l8.5 6.8V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.2" width="16" height="17.6" rx="3"/><path d="M8.2 8.4h7.6M8.2 12h7.6M8.2 15.6h4.6"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.8" y="5.6" width="18.4" height="12.8" rx="3.4"/><path d="M2.8 10h18.4"/><circle cx="7" cy="14.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.6"/><circle cx="5.2" cy="6.2" r="1.9"/><circle cx="18.8" cy="6.6" r="1.9"/><circle cx="6.2" cy="18" r="1.9"/><circle cx="18" cy="17.6" r="1.9"/><path d="M7 7.4 10 10.2M17 7.8 14 10.3M7.6 16.6 10.2 13.8M16.6 16.2 14 13.7"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 20V11M10 20V4.5M15.5 20v-6M21 20V8"/></svg>',
  fork: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 11.4h17.2a8.6 8.6 0 0 1-17.2 0Z"/><path d="M12 3.2c1.3 1.2 1.3 2.5 0 3.7s-1.3 2.5 0 3.7"/></svg>',
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5h15M4.5 16.5v2.2M19.5 16.5v2.2M3.5 12.8l1.6-5A2.4 2.4 0 0 1 7.4 6.2h9.2a2.4 2.4 0 0 1 2.3 1.6l1.6 5v3.7h-17z"/><circle cx="7.4" cy="14" r="1.1" fill="currentColor" stroke="none"/><circle cx="16.6" cy="14" r="1.1" fill="currentColor" stroke="none"/></svg>',
  house: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 10.4 12 4l8.2 6.4V19a1.4 1.4 0 0 1-1.4 1.4H5.2A1.4 1.4 0 0 1 3.8 19z"/><path d="M9.6 20.4v-6h4.8v6"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.2h13v17.6l-2.2-1.4-2.2 1.4-2.1-1.4-2.2 1.4-2.1-1.4z"/><path d="M8.6 8.2h6.8M8.6 12h6.8"/></svg>',
  person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.6 20.4c0-3.6 3.3-5.6 7.4-5.6s7.4 2 7.4 5.6"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18"/><path d="M16.5 15h1.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.3 14.4a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
  chev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  del: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5h9.2A1.3 1.3 0 0 1 20 6.8v10.4a1.3 1.3 0 0 1-1.3 1.3H9.5L3.8 12z"/><path d="m12.6 9.6 4.2 4.8M16.8 9.6l-4.2 4.8"/></svg>',
  down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.8h6V7M6.5 7l.8 13h9.4l.8-13"/></svg>',
  down2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v13M6.5 11.5 12 17l5.5-5.5M4.5 20h15"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4 3.6 10.4l6.6 2.4 2.4 6.6L20 4Z"/><path d="M10.2 12.8 20 4"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.6c0 4-3.8 7.2-8.5 7.2-1 0-2-.15-2.9-.42L4 20.5l1.2-3.6C3.8 15.5 3 13.6 3 11.6 3 7.6 6.8 4.4 11.5 4.4s9 3.2 9 7.2Z"/><path d="M8.4 11.6h.01M11.9 11.6h.01M15.4 11.6h.01"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 8.4h14.8l-1.2 11.2a1.6 1.6 0 0 1-1.6 1.4H7.4a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M8.8 8.4V6.6a3.2 3.2 0 0 1 6.4 0v1.8"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.2S3.6 15 3.6 9.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.4 1.8c0 5.6-8.4 10.8-8.4 10.8Z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.8 15.4 12l-5.2 3.2z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 5.2A2 2 0 0 1 6.4 3.4H19v17.2H6.4a2 2 0 0 1-2-1.8z"/><path d="M4.4 17.4h14.6"/></svg>',
  brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="7.4" width="17.6" height="12.4" rx="2.4"/><path d="M8.6 7.4V5.6a1.6 1.6 0 0 1 1.6-1.6h3.6a1.6 1.6 0 0 1 1.6 1.6v1.8"/><path d="M3.2 12.4h17.6"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.8 3.6a5 5 0 0 0-4.2 7.6L3.8 18v2.2h2.2l6.8-6.8a5 5 0 0 0 7.6-4.2l-2.8 2.8-3-1.2-1.2-3z"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.4h2.4l2.2 11.2h10.2"/><path d="M6.6 7.6h13.8l-1.6 6.2H8.2"/><circle cx="9.4" cy="19.4" r="1.3"/><circle cx="17.4" cy="19.4" r="1.3"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 8.6h13.2M14.4 5.4l3.2 3.2-3.2 3.2"/><path d="M19.6 15.4H6.4M9.6 12.2 6.4 15.4l3.2 3.2"/></svg>',
  hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.4 11V5.8a1.6 1.6 0 0 1 3.2 0V11"/><path d="M11.6 10.4V4.8a1.6 1.6 0 0 1 3.2 0v5.6"/><path d="M14.8 10.6V6.6a1.6 1.6 0 0 1 3.2 0V15a5.6 5.6 0 0 1-5.6 5.6h-1.6A5 5 0 0 1 6 16.4l-1.4-3a1.6 1.6 0 0 1 2.6-1.8l1.2 1.4"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 12s3.4-6.2 9.4-6.2S21.4 12 21.4 12s-3.4 6.2-9.4 6.2S2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="2.7"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.4 20 20"/><path d="M9.6 6.1A9.7 9.7 0 0 1 12 5.8c6 0 9.4 6.2 9.4 6.2a17 17 0 0 1-2.9 3.6M6.3 7.7A17.2 17.2 0 0 0 2.6 12S6 18.2 12 18.2c1 0 1.9-.2 2.7-.5"/><path d="M9.9 10a2.7 2.7 0 0 0 3.9 3.8"/></svg>',
  up2: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V7M6.5 12.5 12 7l5.5 5.5M4.5 4h15"/></svg>'
};
/* التصنيفات = بيانات محفوظة في S.settings.cats، مش كود.
   kind: spend = مصروف بيتحسب في الإجماليات · income = دخل
         money = علاقة فلوس (سلف، دين، تحويل) — مبتتحسبش مصروف خالص */
const CAT_KINDS = ['spend', 'income', 'money', 'debt'];   // debt = قسط/دين: بيتحسب لوحده، مش من المصروف
const DEFAULT_CATS = [
  { id: 'food', name: 'أكل', kind: 'spend', icon: 'fork', parent: null },
  { id: 'transport', name: 'مواصلات', kind: 'spend', icon: 'car', parent: null },
  { id: 'market', name: 'ماركت', kind: 'spend', icon: 'bag', parent: null },
  { id: 'home', name: 'بيت', kind: 'spend', icon: 'house', parent: null },
  { id: 'bills', name: 'فواتير', kind: 'spend', icon: 'receipt', parent: null },
  { id: 'health', name: 'صحة', kind: 'spend', icon: 'heart', parent: null },
  { id: 'fun', name: 'ترفيه', kind: 'spend', icon: 'play', parent: null },
  { id: 'edu', name: 'تعليم', kind: 'spend', icon: 'book', parent: null },
  { id: 'work', name: 'شغل', kind: 'spend', icon: 'brief', parent: null },
  { id: 'maint', name: 'صيانة', kind: 'spend', icon: 'wrench', parent: null },
  { id: 'shop', name: 'مشتريات', kind: 'spend', icon: 'cart', parent: null },
  { id: 'personal', name: 'شخصي', kind: 'spend', icon: 'person', parent: null },
  { id: 'transfer', name: 'تحويلات', kind: 'spend', icon: 'swap', parent: null },
  { id: 'owed_to_me', name: 'فلوس ليّا', kind: 'money', icon: 'hand', parent: null },
  { id: 'owed_by_me', name: 'فلوس عليّ', kind: 'money', icon: 'hand', parent: null },
  { id: 'lent', name: 'سلفة اديتها', kind: 'money', icon: 'swap', parent: null },
  { id: 'borrowed', name: 'سلفة خدتها', kind: 'money', icon: 'swap', parent: null },
  { id: 'debt', name: 'ديون', kind: 'debt', icon: 'card', parent: null }
];
/* بيضيف أي تصنيف أساسي ناقص، من غير ما يلمس الموجود ولا يكرر اسم موجود.
   الحسابات القديمة مش بتتأثر: نوع كل عملية متسجل عليها وقت التسجيل (tk). */
function seedCats(list) {
  const cur = Array.isArray(list) ? list.slice() : [];
  const nameKey = x => norm0(x);
  const haveId = {}, haveName = {};
  cur.forEach(c => { haveId[c.id] = 1; haveName[nameKey(c.name)] = 1; });
  let added = 0;
  DEFAULT_CATS.forEach(d => {
    if (haveId[d.id] || haveName[nameKey(d.name)]) return;
    cur.push({ id: d.id, name: d.name, kind: d.kind, icon: d.icon, parent: null });
    haveId[d.id] = 1; haveName[nameKey(d.name)] = 1; added++;
  });
  return { list: cur, added: added };
}
let CATS = DEFAULT_CATS.slice();
function normCat(c) {
  if (!c || typeof c !== 'object') return null;
  const id = String(c.id || c.k || '').trim();
  const name = String(c.name || '').trim();
  if (!id || !name) return null;
  return {
    id: id, name: name,
    kind: CAT_KINDS.indexOf(c.kind) >= 0 ? c.kind : 'spend',
    icon: typeof c.icon === 'string' ? c.icon : 'person',
    parent: c.parent ? String(c.parent) : null
  };
}
function applyCats() {
  const list = Array.isArray(S.settings.cats) ? S.settings.cats.map(normCat).filter(Boolean) : [];
  CATS = list.length ? list : DEFAULT_CATS.slice();
  return CATS;
}
const catIcon = c => {
  const v = c && c.icon;
  if (typeof v === 'string' && I[v]) return I[v];
  if (typeof v === 'string' && v.indexOf('<svg') === 0) return v;
  return I.person;
};
const catOf = id => CATS.filter(c => c.id === id)[0] || CATS.filter(c => c.k === id)[0] || { id: id, name: 'تاني', kind: 'spend', icon: 'person', parent: null };
function catKindOf(id) {
  if (id === 'income') return 'income';
  const c = catOf(id);
  return CAT_KINDS.indexOf(c.kind) >= 0 ? c.kind : 'spend';
}
const childrenOf = id => CATS.filter(c => c.parent === id);
const rootsOf = () => CATS.filter(c => !c.parent || !CATS.some(x => x.id === c.parent));
function catSel(catId) {
  const c = catOf(catId);
  if (c.parent && CATS.some(x => x.id === c.parent)) return { cat: c.parent, sub: c.id };
  return { cat: catId, sub: '' };
}
/* كل عملية بتشيل نوع تصنيفها وقت التسجيل (tk) عشان لو التصنيفات اتغيرت الأرقام القديمة متتحركش */
function txKind(t) { return t.tk || (t.t === 'in' ? 'income' : catKindOf(t.c)); }
/* المصروف = فلوس خرجت من إيده فعلاً: مصروف عادي أو قسط/دين اتدفع */
function isSpend(t) { return t.t === 'out' && (txKind(t) === 'spend' || txKind(t) === 'debt'); }
function isMoney(t) { return txKind(t) === 'money'; }
function isDebtPay(t) { return t.t === 'out' && txKind(t) === 'debt'; }
/* إجمالي الأقساط/الديون في شهر — بيتعرض لوحده، ومش داخل في إجمالي المصروف */
function debtSum(ym) { return sum(txOfMonth(ym).filter(isDebtPay)); }

/* ============ state ============ */
const KEY = 'masareef.v1';          // نفس المفتاح القديم: بياناته اللي على تليفونه بتتقري زي ما هي          // نفس المفتاح القديم: بياناته اللي على تليفونه بتتقري زي ما هي
const SCHEMA = 3;
const BUILD = 'مصاريفي · نسخة 4.1 · 1 يناير 2027';
const blank = () => ({ v: SCHEMA, settings: { budget: 0 }, tx: [], debts: [], bills: [], chat: [], ctx: null, saidNo: [], forgot: [], chatCtx: null, meta: { cloudAt: 0, cloudErr: '' } });
const STORE = makeStore(OPTS.storage);
function makeStore(ad) {
  if (!ad.chunked) return {
    get: () => { try { return ad.get(KEY); } catch (e) { return null; } },
    set: v => ad.set(KEY, v),
    capacity: null
  };
  const CHUNK = 5000, MAX = 8;
  return {
    get: () => {
      let s = '';
      for (let i = 0; i < MAX; i++) { const v = ad.get(KEY + '.' + i); if (!v) break; s += v; }
      return s || null;
    },
    set: v => {
      if (v == null) { for (let i = 0; i < MAX; i++) ad.set(KEY + '.' + i, null); return; }
      if (v.length > CHUNK * MAX) throw new Error('too-big');
      let i = 0;
      for (let p = 0; p < v.length; p += CHUNK) ad.set(KEY + '.' + (i++), v.slice(p, p + CHUNK));
      for (let j = i; j < MAX; j++) ad.set(KEY + '.' + j, null);
    },
    capacity: CHUNK * MAX
  };
}

/* ============ تخزين دائم: IndexedDB مرآة + لقطة كل يوم ============ */
const IDB_NAME = 'masareef', IDB_STORE = 'kv', SNAP_KEEP = 16;
let idbP = null;
function idb() {
  if (idbP) return idbP;
  idbP = new Promise(res => {
    try {
      if (!window.indexedDB) return res(null);
      const rq = indexedDB.open(IDB_NAME, 1);
      rq.onupgradeneeded = () => { const db = rq.result; if (db && !db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE); };
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => res(null);
      rq.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  return idbP;
}
function idbDo(mode, fn) {
  return idb().then(db => new Promise(res => {
    if (!db) return res(null);
    let req;
    try {
      const tx = db.transaction(IDB_STORE, mode);
      req = fn(tx.objectStore(IDB_STORE));
      tx.oncomplete = () => res(req && 'result' in req ? req.result : null);
      tx.onerror = () => res(null);
      tx.onabort = () => res(null);
    } catch (e) { res(null); }
  })).catch(() => null);
}
const idbGet = k => idbDo('readonly', st => st.get(k));
const idbPut = (k, v) => idbDo('readwrite', st => st.put(v, k));
const idbDel = k => idbDo('readwrite', st => st.delete(k));
const idbKeys = () => idbDo('readonly', st => st.getAllKeys());

function mirror(raw) {
  if (OPTS && OPTS.fresh) return;
  const day = ymd(new Date());
  idbPut('current', raw);
  idbPut('snap:' + day, raw);
  idbKeys().then(keys => {
    const snaps = (keys || []).filter(k => String(k).indexOf('snap:') === 0).sort().reverse();
    snaps.slice(SNAP_KEEP).forEach(k => idbDel(k));
  });
}

/* ============ تحويل أي نسخة قديمة للشكل الحالي ============ */
function migrate(d) {
  const from = Number(d && d.v) || 1;
  const out = blank();
  let dropped = 0;
  out.settings = Object.assign({ budget: 0 }, (d && d.settings) || {});
  const inCats = (Array.isArray(d && d.settings && d.settings.cats) && d.settings.cats.length)
    ? d.settings.cats.map(normCat).filter(Boolean) : DEFAULT_CATS;
  const seeded = seedCats(inCats);
  out.settings.cats = seeded.list;
  const kindIn = k => {
    if (k === 'income') return 'income';
    const c = inCats.filter(x => x.id === k)[0];
    return (c && CAT_KINDS.indexOf(c.kind) >= 0) ? c.kind : 'spend';
  };
  out.tx = (Array.isArray(d && d.tx) ? d.tx : []).map(t => {
    if (!t || !t.d) { dropped++; return null; }
    const a = Number(t.a);
    if (!isFinite(a) || a <= 0) { dropped++; return null; }
    const ds = String(t.d).slice(0, 10);
    return {
      id: String(t.id || uid()),
      t: t.t === 'in' ? 'in' : 'out',
      a: Math.round(a * 100) / 100,
      c: t.c || 'personal',
      n: typeof t.n === 'string' ? t.n : '',
      d: ds,
      ts: Number(t.ts) || parseYmd(ds).getTime() || Date.now(),
      p: typeof t.p === 'string' ? t.p : '',
      tk: (t.t === 'out' && kindIn(t.c) === 'debt')
        ? 'debt'
        : (CAT_KINDS.indexOf(t.tk) >= 0 ? t.tk : (t.t === 'in' ? 'income' : kindIn(t.c)))
    };
  }).filter(Boolean);
  out.debts = (Array.isArray(d && d.debts) ? d.debts : []).filter(x => x && x.name).map(x => ({
    id: String(x.id || uid()),
    k: x.k === 'owed' ? 'owed' : 'owe',
    name: String(x.name),
    total: Number(x.total) || 0,
    installment: Number(x.installment) || 0,
    rate: Number(x.rate) || 0,
    start: x.start || ymd(new Date()),
    pays: Array.isArray(x.pays) ? x.pays.filter(y => y && y.d && Number(y.a) > 0).map(y => ({ d: String(y.d).slice(0, 10), a: Number(y.a) })) : []
  }));
  out.bills = (Array.isArray(d && d.bills) ? d.bills : []).filter(x => x && x.name).map(x => ({
    id: String(x.id || uid()),
    name: String(x.name).slice(0, 40),
    amount: Number(x.amount) || 0,
    due: /^\d{4}-\d{2}-\d{2}$/.test(String(x.due || '')) ? String(x.due) : ymd(new Date()),
    repeat: x.repeat === 'once' ? 'once' : 'monthly',
    cat: String(x.cat || 'bills'),
    log: Array.isArray(x.log) ? x.log.filter(y => /^\d{4}-\d{2}-\d{2}$/.test(String(y))).slice(-24) : [],
    snooze: /^\d{4}-\d{2}-\d{2}$/.test(String(x.snooze || '')) ? String(x.snooze) : ''
  }));
  out.chat = Array.isArray(d && d.chat) ? d.chat.filter(m => m && typeof m.t === 'string').slice(-60) : [];
  out.saidNo = (Array.isArray(d && d.saidNo) ? d.saidNo : []).filter(x => x && x.name).map(x => ({
    id: String(x.id || uid()),
    name: String(x.name).slice(0, 40),
    amount: Number(x.amount) || 0,
    reason: String(x.reason || '').slice(0, 140),
    d: /^\d{4}-\d{2}-\d{2}$/.test(String(x.d || '')) ? String(x.d).slice(0, 10) : ymd(new Date()),
    ts: Number(x.ts) || Date.now()
  }));
  out.forgot = (Array.isArray(d && d.forgot) ? d.forgot : []).filter(x => x && x.name).map(x => ({
    id: String(x.id || uid()),
    kind: x.kind === 'owe' ? 'owe' : 'owed',
    name: String(x.name).slice(0, 40),
    amount: Number(x.amount) || 0,
    d: /^\d{4}-\d{2}-\d{2}$/.test(String(x.d || '')) ? String(x.d).slice(0, 10) : ymd(new Date()),
    note: String(x.note || '').slice(0, 60),
    ts: Number(x.ts) || Date.now()
  }));
  out.chatCtx = (d && d.chatCtx && typeof d.chatCtx === 'object') ? d.chatCtx : null;
  out.ctx = (d && d.ctx && typeof d.ctx === 'object') ? { intent: d.ctx.intent || null, cat: d.ctx.cat || null, scope: d.ctx.scope || null, amount: d.ctx.amount == null ? null : d.ctx.amount } : null;
  out.meta = Object.assign({ cloudAt: 0, cloudErr: '' }, (d && d.meta) || {});
  out.v = SCHEMA;
  return { state: out, from: from, dropped: dropped, seeded: seeded.added };
}

let S = blank();
let saveWarned = false;
function load() {
  try {
    const raw = STORE.get();
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return false;
    const m = migrate(d);
    S = m.state;
    applyCats();
    if (S.ctx) CTX = S.ctx;
    if (m.from !== SCHEMA || m.seeded) { try { STORE.set(JSON.stringify(S)); } catch (e) {} }
    return true;
  } catch (e) { S = blank(); return false; }
}
function bootRestore(done) {
  idbGet('current').then(raw => {
    if (!raw) return done(false);
    try {
      const m = migrate(JSON.parse(raw));
      if (!m.state.tx.length && !m.state.debts.length) return done(false);
      S = m.state;
      applyCats();
      try { STORE.set(JSON.stringify(S)); } catch (e) {}
      done(true);
    } catch (e) { done(false); }
  });
}
function save() {
  const raw = JSON.stringify(S);
  try { STORE.set(raw); }
  catch (e) {
    if (String(e && e.message) === 'too-big') { toast('البيانات وصلت لحد التخزين المسموح هنا. صدّر نسخة احتياطية وامسح القديم.'); return; }
    if (!saveWarned) { saveWarned = true; toast('مش قادر أحفظ. المساحة المخصصة للتخزين اتملت.'); }
    if (OPTS.onStorageError) OPTS.onStorageError();
  }
  mirror(raw);
  cloudAuto();
}

/* ============ نسخة احتياطية كاملة (الشكل اللي أي حد يقدر يقراه) ============ */
function backupPayload(withReport) {
  const dates = S.tx.map(t => t.d).sort();
  const months = {};
  S.tx.forEach(t => { months[ymOf(t.d)] = 1; });
  const p = {
    app: 'masareef',
    schema: SCHEMA,
    v: SCHEMA,
    exported: new Date().toISOString(),
    counts: { tx: S.tx.length, debts: S.debts.length, months: Object.keys(months).length },
    range: { from: dates[0] || null, to: dates.length ? dates[dates.length - 1] : null },
    settings: { budget: Number(S.settings.budget) || 0 },
    tx: S.tx,
    debts: S.debts,
    bills: S.bills || [],
    chat: S.chat || []
  };
  if (withReport) p.report = ENGINE.report();
  return p;
}

/* ============ نسخة سحابية على GitHub Gist ============ */
const CLOUD = {
  api: 'https://api.github.com',
  tok() { return (S.settings.cloud && S.settings.cloud.token) || ''; },
  gid() { return (S.settings.cloud && S.settings.cloud.gist) || ''; },
  hdr() { return { 'Authorization': 'Bearer ' + this.tok(), 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }; },
  async find() {
    const r = await fetch(this.api + '/gists?per_page=100', { headers: this.hdr() });
    if (!r.ok) return null;
    const arr = await r.json();
    const hit = (Array.isArray(arr) ? arr : []).filter(g => g && g.files && g.files['masareef.json'])
      .sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')))[0];
    return hit ? hit.id : null;
  },
  async push() {
    if (!this.tok()) return { ok: false, err: 'no-token' };
    const body = JSON.stringify({
      description: 'مصاريفي — نسخة احتياطية',
      public: false,
      files: { 'masareef.json': { content: JSON.stringify(backupPayload(true), null, 1) } }
    });
    let id = this.gid();
    if (!id) { id = await this.find(); if (id) S.settings.cloud.gist = id; }
    const r = await fetch(id ? this.api + '/gists/' + id : this.api + '/gists', { method: id ? 'PATCH' : 'POST', headers: this.hdr(), body: body });
    if (!r.ok) {
      if (r.status === 401 || r.status === 403) S.settings.cloud.bad = true;
      S.meta.cloudErr = 'http-' + r.status;
      return { ok: false, err: 'http-' + r.status };
    }
    const j = await r.json();
    if (j && j.id) S.settings.cloud.gist = j.id;
    if (S.settings.cloud) delete S.settings.cloud.bad;
    S.meta.cloudAt = Date.now(); S.meta.cloudErr = '';
    try { STORE.set(JSON.stringify(S)); } catch (e) {}
    return { ok: true, id: j && j.id };
  },
  async pull() {
    if (!this.tok()) return { ok: false, err: 'no-token' };
    let id = this.gid();
    if (!id) { id = await this.find(); if (!id) return { ok: false, err: 'no-gist' }; S.settings.cloud.gist = id; }
    const r = await fetch(this.api + '/gists/' + id, { headers: this.hdr() });
    if (!r.ok) return { ok: false, err: 'http-' + r.status };
    const j = await r.json();
    const f = j && j.files && j.files['masareef.json'];
    if (!f) return { ok: false, err: 'no-file' };
    let text = f.content;
    if ((!text || f.truncated) && f.raw_url) { const rr = await fetch(f.raw_url); if (rr.ok) text = await rr.text(); }
    if (!text) return { ok: false, err: 'empty' };
    return { ok: true, text: text };
  }
};
function cloudAuto() {
  if (!(S.settings.cloud && S.settings.cloud.token) || S.settings.cloud.bad) return;
  clearTimeout(cloudAuto._t);
  cloudAuto._t = setTimeout(() => { CLOUD.push(); }, 6000);
}

/* ============ derived ============ */
const outTx = () => S.tx.filter(isSpend);
const inTx = () => S.tx.filter(t => t.t === 'in');
/* كل سداد مسجل في كارت الدين بيظهر كعملية في شهره — مصدر واحد للحقيقة، ومفيش تكرار */
const debtPayRows = () => {
  const out = [];
  (S.debts || []).forEach(d => {
    (d.pays || []).forEach((p, i) => {
      const a = Number(p.a) || 0;
      if (!(a > 0) || !p.d) return;
      out.push({
        id: 'dp:' + d.id + ':' + i + ':' + String(p.d).slice(0, 10),
        t: 'out', a: a, c: 'debt', n: (d.name || 'قسط دين').slice(0, 40),
        d: String(p.d).slice(0, 10), ts: 0, p: '', tk: 'debt', debtId: d.id
      });
    });
  });
  return out;
};
const txOfMonth = ym => S.tx.filter(t => ymOf(t.d) === ym)
  .concat(debtPayRows().filter(t => ymOf(t.d) === ym))
  .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.ts || 0) - (a.ts || 0)));
const sum = arr => arr.reduce((a, t) => a + (Number(t.a) || 0), 0);
const spentOf = ym => sum(txOfMonth(ym).filter(isSpend));
const incomeOf = ym => sum(txOfMonth(ym).filter(t => t.t === 'in'));
const debtPaid = d => (d.pays || []).reduce((a, p) => a + (Number(p.a) || 0), 0);
const debtRem = d => Math.max(0, (Number(d.total) || 0) - debtPaid(d));
const debtLastPay = d => (d.pays || []).length ? d.pays.slice().sort((a, b) => (a.d < b.d ? 1 : -1))[0].d : null;
/* اللي لسه عليه / اللي لسه ليه عند الناس */
const debtOwedLeft = () => (S.debts || []).filter(d => (d.k || 'owe') === 'owe').reduce((a, d) => a + debtRem(d), 0);
const debtMineLeft = () => (S.debts || []).filter(d => d.k === 'owed').reduce((a, d) => a + debtRem(d), 0);
function debtFinish(d) {
  const rem = debtRem(d), inst = Number(d.installment) || 0;
  if (rem <= 0) return { months: 0, label: 'خلصت' };
  if (inst <= 0) return { months: null, label: 'حدد القسط' };
  const months = Math.ceil(rem / inst);
  const now = new Date();
  const f = new Date(now.getFullYear(), now.getMonth() + months, 1);
  return { months, label: 'هتخلص ' + MONTHS[f.getMonth()] + ' ' + f.getFullYear() };
}

/* ============ مستحقات النهاردة (تذكير جوه التطبيق، من غير إشعارات) ============ */
function dayDiff(a, b) { return Math.round((parseYmd(a) - parseYmd(b)) / 86400000); }
function billCycle(b, today) {
  const base = b.due, t = parseYmd(today), start = parseYmd(base);
  if (b.repeat === 'once') return start <= t ? base : null;
  if (start > t) return null;
  let y = start.getFullYear(), m = start.getMonth(), d = start.getDate();
  let cur = base;
  for (let i = 0; i < 240; i++) {
    const next = new Date(y, m + 1, Math.min(d, 28));
    if (next > t) break;
    y = next.getFullYear(); m = next.getMonth();
    cur = ymd(next);
  }
  return cur;
}
function dueItems() {
  const today = ymd(new Date()), out = [];
  (S.bills || []).forEach(b => {
    const cycle = billCycle(b, today);
    if (!cycle) return;
    if ((b.log || []).indexOf(cycle) >= 0) return;
    if (b.snooze && dayDiff(b.snooze, today) >= 0) return;
    out.push({ kind: 'bill', id: b.id, name: b.name, amount: Number(b.amount) || 0, due: cycle, late: dayDiff(today, cycle) });
  });
  S.debts.filter(d => (d.k || 'owe') === 'owe' && debtRem(d) > 0).forEach(d => {
    const due = ymd(nextDueDate(d));
    if (dayDiff(today, due) < 0) return;
    if (d.snooze && dayDiff(d.snooze, today) >= 0) return;
    out.push({ kind: 'debt', id: d.id, name: d.name, amount: Number(d.installment) || 0, due: due, late: dayDiff(today, due) });
  });
  return out.sort((a, b) => b.late - a.late);
}
function dueLine(it) {
  const nm = it.name, amt = it.amount > 0 ? ' — ' + fmt(it.amount) + ' جنيه' : '';
  if (it.late <= 0) return (it.kind === 'debt' ? 'خلي بالك النهارده عندك قسط ' : 'خلي بالك النهارده عندك ') + nm + amt;
  if (it.late === 1) return 'فاتك امبارح ' + nm + amt;
  return 'فاتك ' + nm + ' بـ' + pl(it.late, 'يوم', 'يومين', 'أيام', 'يوم') + amt;
}
function payBillNow(id) {
  const b = (S.bills || []).filter(x => x.id === id)[0];
  if (!b) return;
  const today = ymd(new Date()), cycle = billCycle(b, today) || today;
  b.log = (b.log || []).concat([cycle]).slice(-24);
  b.snooze = '';
  if (Number(b.amount) > 0) {
    S.tx.push({ id: uid(), t: 'out', a: aiNum(b.amount), c: b.cat || 'bills', n: b.name, d: today, ts: Date.now(), p: '', tk: catKindOf(b.cat || 'bills') });
  }
  save(); render();
  toast('اتسجلت — تمام');
}
function snoozeBill(id) {
  const tomorrow = ymd(new Date(Date.now() + 86400000));
  const b = (S.bills || []).filter(x => x.id === id)[0];
  if (b) { b.snooze = tomorrow; save(); render(); toast('هفكرك بكرة'); return; }
  const d = S.debts.filter(x => x.id === id)[0];
  if (d) { d.snooze = tomorrow; save(); render(); toast('هفكرك بكرة'); }
}
function payDebtNow(id) {
  const d = S.debts.filter(x => x.id === id)[0];
  if (!d) return;
  const amt = Number(d.installment) || 0;
  if (amt > 0) { d.pays = (d.pays || []).concat([{ d: ymd(new Date()), a: amt }]); d.snooze = ''; save(); render(); toast('اتسجل القسط'); }
  else openDebtDetail(id);
}
function dueCard() {
  const items = dueItems();
  if (!items.length) return '';
  return `<div class="due">${items.map(it => `<div class="due-row">
    <div class="due-txt">${esc(dueLine(it))}</div>
    <div class="due-acts">
      <button class="mini green" data-act="duePaid" data-kind="${it.kind}" data-id="${esc(it.id)}">دفعت</button>
      <button class="mini" data-act="dueSnooze" data-id="${esc(it.id)}">بكرة</button>
    </div>
  </div>`).join('')}</div>`;
}

/* ============ router ============ */
const R = { view: 'home', month: ymd(new Date()).slice(0, 7) };
const NAV = [
  { k: 'home', name: 'الرئيسية', icon: I.home },
  { k: 'log', name: 'سجل', icon: I.list },
  { k: 'debts', name: 'ديون', icon: I.card },
  { k: 'reports', name: 'تقارير', icon: I.chart },
  { k: 'map', name: 'خريطة', icon: I.map, href: 'map.html' },
  { k: 'ask', name: 'اسأل', icon: I.chat }
];
function go(view) {
  R.view = view;
  if (view === 'log') R.month = R.month || ymd(new Date()).slice(0, 7);
  try { history.replaceState(null, '', '#' + view); } catch (e) {}
  render(); window.scrollTo({ top: 0 });
}
/* الشريط تحت بيشتغل من جوه الخريطة كمان: بنقرا التاب من الهاش */
(function () {
  var h = String(location.hash || '').replace('#', '');
  if (h && NAV.some(function (n) { return n.k === h && !n.href; })) R.view = h;
})();
function render() {
  app.className = 'wrap' + (R.view === 'home' || R.view === 'log' ? '' : ' no-dock');
  const fab = $('#fabSlot');
  if (fab) {
    fab.innerHTML = I.chat;
    fab.setAttribute('role', 'button');
    fab.setAttribute('aria-label', 'اسأل المساعد');
    fab.setAttribute('data-act', 'go');
    fab.setAttribute('data-view', 'ask');
    fab.classList.toggle('hide', R.view === 'ask');
  }
  nav.innerHTML = NAV.map(n => n.href
    ? `<a href="${n.href}" aria-label="${n.name}">${n.icon}<span>${n.name}</span></a>`
    : `<button data-act="go" data-view="${n.k}" class="${R.view === n.k ? 'active' : ''}">${n.icon}<span>${n.name}</span></button>`).join('');
  if (R.view === 'home') app.innerHTML = viewHome();
  else if (R.view === 'log') app.innerHTML = viewLog();
  else if (R.view === 'debts') app.innerHTML = viewDebts();
  else if (R.view === 'ask') app.innerHTML = viewAsk();
  else app.innerHTML = viewReports();
  if (R.view === 'ask') { const lg = $('#chatLog'); if (lg) lg.scrollTop = lg.scrollHeight; }
}

/* ============ home ============ */
function txRow(t, opts) {
  const c = catOf(t.c);
  const isOut = t.t === 'out';
  const name = t.n && t.n.trim() ? t.n : (isOut ? c.name : 'دخل');
  const sub = isOut ? `${dayLabel(t.d)} · ${c.name}` : `${dayLabel(t.d)} · دخل`;
  const act = t.debtId ? `data-act="openDebt" data-id="${esc(t.debtId)}"` : `data-act="editTx" data-id="${t.id}"`;
  return `<div class="tx" ${act}>
    <div class="tx-ico">${isOut ? catIcon(c) : I.down2}</div>
    <div class="tx-main"><div class="tx-name">${esc(name)}</div><div class="tx-sub">${esc(sub)}</div></div>
    <div class="tx-amt ${isOut ? 'out' : 'in'}"><span class="num">${isOut ? '−' : '+'}${fmt(t.a)}</span></div>
  </div>`;
}

/* ============ الرئيسية الجديدة: قبل ما تصرف ============ */
let ASK_OUT = '';
function daySpent(ymdStr) {
  return r2(S.tx.filter(t => t.t === 'out' && t.d === ymdStr && txKind(t) === 'spend').reduce((a, t) => a + (Number(t.a) || 0), 0));
}
function monthLeft() {
  const ym = ymd(new Date()).slice(0, 7), st = ENGINE.month(ym);
  const budget = Number(S.settings.budget) || 0;
  return { left: r2((budget > 0 ? budget : st.income) - st.spent), daysLeft: st.daysLeft || 1, spent: st.spent, budget: budget, income: st.income };
}
/* حكم واحد بنفس المقياس في كل حاجة */
function verdictOf(amount) {
  const m = monthLeft(), days = Math.max(1, m.daysLeft);
  const perDay = m.left > 0 ? m.left / days : 0;
  if (m.left <= 0) return { k: 'bad', t: 'مش هينفع دلوقتي', d: 'مفيش فاضل من الشهر — صرفت ' + fmt(m.spent) + ' والمتاح ' + fmt(m.budget > 0 ? m.budget : m.income) + '.' };
  if (amount > 0 && amount > m.left) return { k: 'bad', t: 'مش هينفع دلوقتي', d: 'المبلغ ' + fmt(amount) + ' والفاضل معاك ' + fmt(m.left) + ' للشهر كله.' };
  const after = amount > 0 ? r2(m.left - amount) : m.left;
  const perDayAfter = Math.round(after / days);
  if (amount > 0 && (amount > m.left * 0.5 || perDayAfter < perDay * 0.4)) {
    return { k: 'heavy', t: 'ده كتير', d: 'يفضل معاك ' + fmt(after) + ' جنيه — يعني ' + fmt(perDayAfter) + ' في اليوم لآخر الشهر.' };
  }
  return { k: 'ok', t: 'ينفع', d: 'يفضل معاك ' + fmt(after) + ' جنيه — يعني ' + fmt(perDayAfter) + ' في اليوم لآخر الشهر.' };
}
function verdictHTML(v) {
  if (!v) return '';
  const t = v.k === 'ok' ? 'ينفع' : 'مش هينفع';
  return `<div class="verdict ${v.k}"><b>${t}</b><span>${esc((v.name ? v.name + ' — ' : '') + (v.reason || ''))}</span></div>`;
}
function homeAsk(text) {
  const q = String(text || '').trim();
  if (!q) return;
  const E = ChatE();
  if (!E) { ASK_OUT = 'المحرك مش محمّل — حدّث الصفحة.'; render(); return; }
  const st = chatState();
  let r = null, intent = '';
  try { const c = E.classifyIntent(q, st); intent = (c && c.intent) || ''; } catch (e) {}
  try { r = E.answer(st, q, Date.now()); } catch (e) { r = { reply: 'مش قادر أفهمها دلوقتي. جرّب صيغة تانية.', actions: [] }; }
  try { chatSaveCtx(); } catch (e) {}
  try { chatApply(r.actions || []); } catch (e) {}
  /* الحكم والكلام من نفس الحساب اللي جوه المحرك — مش حساب تاني هنا */
  const v = (r && r.verdict) ? r.verdict : null;
  const body = String(r.reply || '');
  ASK_OUT = `<div class="ask-a">${esc(body).replace(/\n/g, '<br>')}</div>`
    + (v ? verdictHTML(v) : '')
    + (v && v.amount > 0 && body.indexOf('السعر الحقيقي') < 0 ? realPriceHTML(v.amount) : '');
  render();
  const box = ROOT.getElementById ? ROOT.getElementById('askOut') : null;
}

/* ============ «قلت لها لأ»: كل رفض بيتسجل لوحده ============ */
function saidNoList() {
  const all = Array.isArray(S.saidNo) ? S.saidNo : [];
  return all.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
}
function saidNoBlock() {
  const ym = ymd(new Date()).slice(0, 7);
  const list = saidNoList().filter(x => ymOf(x.d) === ym);
  if (!list.length) return `<div class="soft-line">«قلت لها لأ» — لسه مفيش حاجة رفضتها الشهر ده.</div>`;
  const total = list.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  return `<div class="sec-head"><h2>قلت لها لأ</h2><span class="sub">${pl(list.length, 'حاجة واحدة', 'حاجتين', 'حاجات', 'حاجة')} · ${fmt(total)} جنيه فضلت في جيبك</span></div>
  <div class="card list">
    ${list.map(x => `<div class="tx" data-act="saidNo" data-id="${esc(x.id)}">
      <div class="tx-main"><div class="tx-name">${esc(x.name)}</div><div class="tx-sub wrap">${esc(x.reason || 'رفضتها')} · ${dayLabel(x.d)}</div></div>
      <div class="saved-amt"><span class="num">${fmt(x.amount)}</span></div>
      <span class="rowchev">${I.chev}</span>
    </div>`).join('')}
  </div>`;
}

/* ============ «السعر الحقيقي»: المبلغ بمقياس حياته هو ============ */
function realPriceHTML(amount) {
  const E = ChatE();
  if (!E || !E.realPrice) return '';
  let s = '';
  try { s = E.realPrice(chatData(), amount) || ''; } catch (e) { s = ''; }
  return s ? `<div class="rp">${esc(s)}</div>` : '';
}

/* ============ «الفلوس المنسية»: ليك وعليك ============ */
function daysAgoWord(n) {
  n = Number(n) || 0;
  if (n <= 0) return 'النهاردة';
  if (n === 1) return 'امبارح';
  if (n === 2) return 'يومين';
  if (n <= 10) return n + ' أيام';
  return n + ' يوم';
}
function forgotItems() {
  const today = ymd(new Date());
  const manual = (Array.isArray(S.forgot) ? S.forgot : []).map(x => ({
    id: x.id, kind: x.kind === 'owe' ? 'owe' : 'owed', name: x.name,
    amount: Number(x.amount) || 0, d: x.d, note: x.note || '', auto: false
  }));
  const auto = [];
  (S.debts || []).forEach(d => {
    const total = Number(d.total) || 0, rem = debtRem(d);
    if (total > 0 && rem <= 0 && (d.pays || []).length) {
      auto.push({
        id: 'auto:debt:' + d.id, kind: d.k === 'owed' ? 'owed' : 'owe',
        name: 'قسط خلص: ' + d.name, amount: total, d: debtLastPay(d) || today,
        note: 'اتسدد بالكامل', auto: true
      });
    }
    if (d.k === 'owed' && rem > 0 && d.start && dayDiff(today, d.start) > 30) {
      auto.push({
        id: 'auto:lent:' + d.id, kind: 'owed', name: 'سلفة لـ' + d.name,
        amount: rem, d: d.start, note: 'لسه مرجعتش', auto: true
      });
    }
  });
  return manual.concat(auto);
}
function forgotBlock() {
  const items = forgotItems();
  const head = `<div class="sec-head"><h2>الفلوس المنسية</h2><button class="link" data-act="forgotNew">ضيف</button></div>`;
  if (!items.length) return head + `<div class="soft-line">مفيش فلوس معلّقة — ليك ولا عليك.</div>`;
  const today = ymd(new Date());
  const owed = items.filter(x => x.kind === 'owed'), owe = items.filter(x => x.kind === 'owe');
  const tOwed = owed.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const tOwe = owe.reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const row = x => {
    const age = Math.max(0, dayDiff(today, x.d));
    return `<div class="tx">
      <div class="tx-ico">${I.hand}</div>
      <div class="tx-main"><div class="tx-name">${esc(x.name)}</div>
        <div class="tx-sub wrap">${x.note ? esc(x.note) : ''}${age > 30 ? (x.note ? '<br>' : '') + '<b class="tag red">عدّى عليه ' + pl(age, 'يوم', 'يومين', 'أيام', 'يوم') + '</b>' : (x.note ? ' · ' : '') + daysAgoWord(age)}</div></div>
      <div class="tx-amt ${x.kind === 'owed' ? 'saved-amt' : 'out'}"><span class="num">${fmt(x.amount)}</span></div>
      ${x.auto ? '' : `<button class="mini" data-act="forgotDel" data-id="${esc(x.id)}">${I.trash}</button>`}
    </div>`;
  };
  return head + `<div class="card list">
    ${owed.length ? `<div class="fgroup">ليك <b class="num">${fmt(tOwed)}</b></div>` + owed.map(row).join('') : ''}
    ${owe.length ? `<div class="fgroup">عليك <b class="num">${fmt(tOwe)}</b></div>` + owe.map(row).join('') : ''}
  </div>`;
}
function openSaidNo(id) {
  const x = saidNoList().filter(y => y.id === id)[0];
  if (!x) return;
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="closeSheet">${I.back}</button><h3>قلت لها لأ</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row"><label>الحاجة</label><div class="ro">${esc(x.name)}</div></div>
      <div class="f-row two">
        <div><label>المبلغ (جنيه)</label><div class="ro num">${fmt(x.amount)}</div></div>
        <div><label>التاريخ</label><div class="ro">${dayLabel(x.d)}</div></div>
      </div>
      <div class="f-row"><label>سبب الرفض</label><div class="ro">${esc(x.reason || 'مفيش سبب مسجل')}</div></div>
      <button class="mini" style="width:100%;margin-top:10px;color:var(--red)" data-act="saidNoDel" data-id="${esc(x.id)}">امسحها من القايمة</button>
    </div>`);
}
function openForgotForm() {
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="closeSheet">${I.back}</button><h3>فلوس منسية</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row"><label>الحاجة</label><input id="fgName" placeholder="مثال: مرتجع قميص" maxlength="40"></div>
      <div class="f-row two">
        <div><label>المبلغ (جنيه)</label><input id="fgAmount" type="number" inputmode="decimal" placeholder="0"></div>
        <div><label>التاريخ</label><input id="fgDate" type="date" value="${ymd(new Date())}"></div>
      </div>
      <div class="f-row"><label>الاتجاه</label><select id="fgKind">
        <option value="owed">ليك — حد مديون لك</option>
        <option value="owe">عليك — انت مديون</option>
      </select></div>
      <div class="f-row"><label>ملاحظة (اختياري)</label><input id="fgNote" placeholder="مثال: لسه مستني" maxlength="60"></div>
      <button class="cta" data-act="forgotSave">حفظ</button>
      <div class="hint">الأقساط اللي خلصت والسلف القديمة بتظهر هنا لوحدها من بياناتك.</div>
    </div>`);
}
function saveForgot() {
  const name = ((($('#fgName') || {}).value) || '').trim();
  const amount = Number((($('#fgAmount') || {}).value) || 0);
  const d = (($('#fgDate') || {}).value) || ymd(new Date());
  const kind = (($('#fgKind') || {}).value) === 'owe' ? 'owe' : 'owed';
  const note = ((($('#fgNote') || {}).value) || '').trim();
  if (!name) { toast('اكتب اسم الحاجة'); return; }
  if (!(amount > 0)) { toast('اكتب المبلغ'); return; }
  S.forgot = (Array.isArray(S.forgot) ? S.forgot : []).concat([{
    id: uid(), kind: kind, name: name.slice(0, 40), amount: r2(amount),
    d: d, note: note.slice(0, 60), ts: Date.now()
  }]);
  save(); closeSheet(); render(); toast('اتضافت');
}

function todayStrip() {
  const today = ymd(new Date());
  const spentToday = daySpent(today);
  const m = monthLeft();
  const perDay = m.left > 0 ? Math.round(m.left / Math.max(1, m.daysLeft)) : 0;
  const due = dueItems()[0];
  return `<div class="today">
    <div class="t-cell"><div class="t-l">صرفت النهاردة</div><div class="t-v"><span class="num">${fmt(spentToday)}</span> جنيه</div></div>
    <div class="t-cell"><div class="t-l">فاضل لك النهاردة</div><div class="t-v"><span class="num">${fmt(Math.max(0, perDay - spentToday))}</span> جنيه</div></div>
    <div class="t-cell"><div class="t-l">${due ? 'مستحق' : 'مفيش مستحق'}</div><div class="t-v">${due ? esc(due.name) + ' <span class="num">' + fmt(due.amount) + '</span>' : '—'}</div></div>
  </div>`;
}
function viewHome() {
  const ym = ymd(new Date()).slice(0, 7);
  const spent = spentOf(ym), budget = Number(S.settings.budget) || 0;
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const rest = budget - spent;
  const last = txOfMonth(ym).slice(0, 4);
  const now = new Date();
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  const perDay = budget > 0 && rest > 0 ? rest / daysLeft : 0;
  const debtHome = debtSum(ym);
  const inc = incomeOf(ym);
  const owedLeft = debtOwedLeft(), mineLeft = debtMineLeft();
  const freeLeft = r2((budget > 0 ? budget : inc) - spent);
  const debtLine = owedLeft > 0
    ? `<div class="small" style="margin-top:8px;text-align:center;color:var(--ink-3)">عليك ديون <b class="num">${bigNum(owedLeft)}</b> جنيه لسه ماسددتهاش — مش متخصومة</div>`
    : '';
  const mineLine = mineLeft > 0
    ? `<div class="small" style="margin-top:6px;text-align:center;color:var(--ink-3)">ليك عند الناس <b class="num">${bigNum(mineLeft)}</b> جنيه — متوقع تحصيله</div>`
    : '';
  const hero = budget > 0
    ? `<div class="hero-top">
         <div class="hero-label">صرفت في ${MONTHS[now.getMonth()]}</div>
         <button class="pill" data-act="settings">الميزانية ${fmt(budget)}</button>
       </div>
       <div class="hero-amount"><span class="v num">${bigNum(spent)}</span><span class="u">جنيه</span>${eyeBtn()}</div>
       ${debtHome > 0 ? `<div class="small" style="margin-top:4px">منها ديون <b class="num" style="color:var(--ink)">${bigNum(debtHome)}</b> جنيه</div>` : ''}
       <div class="bar"><i class="${spent > budget ? 'over' : ''}" style="width:${Math.min(100, pct)}%"></i></div>
       <div class="hero-foot">
         <div class="rest ${rest < 0 ? 'neg' : ''}">${rest < 0 ? 'عديت بـ ' + bigNum(-rest) : 'متبقي ' + bigNum(rest)} جنيه</div>
         <div class="pct"><span class="num">${pct}%</span> من الميزانية</div>
       </div>
       ${debtLine}${mineLine}
       ${rest > 0 ? `<div class="small" style="margin-top:10px;text-align:center">يعني <b style="color:var(--green)">${bigNum(Math.round(perDay))} جنيه</b> في اليوم لآخر الشهر (فاضل ${pl(daysLeft, 'يوم', 'يومين', 'أيام', 'يوم')})</div>` : ''}`
    : `<div class="hero-top">
         <div class="hero-label">صرفت في ${MONTHS[now.getMonth()]}</div>
         <button class="pill" data-act="settings" style="background:var(--green-soft);color:var(--green);font-weight:700">حدد الميزانية</button>
       </div>
       <div class="hero-amount"><span class="v num">${bigNum(spent)}</span><span class="u">جنيه</span>${eyeBtn()}</div>
       ${debtHome > 0 ? `<div class="small" style="margin-top:4px">منها ديون <b class="num" style="color:var(--ink)">${bigNum(debtHome)}</b> جنيه</div>` : ''}
       <div class="bar"><i style="width:0%"></i></div>
       <div class="hero-foot"><div class="pct">حدد ميزانية الشهر عشان أعرف أقولك فاضل كام</div></div>
       <div class="small" style="margin-top:10px;text-align:center">فاضل من دخل الشهر <b class="num" style="color:${freeLeft < 0 ? 'var(--red)' : 'var(--green)'}">${bigNum(freeLeft)}</b> جنيه</div>
       ${debtLine}${mineLine}`;
  return `
  <div class="topbar">
    <button class="month-btn" data-act="pickMonth">${MONTHS[now.getMonth()]} ${I.chev}</button>
    <button class="round-btn" data-act="settings" aria-label="الإعدادات">${I.gear}</button>
  </div>
  <div class="card ask">
    <div class="ask-h">هتصرف على إيه؟</div>
    <div class="ask-sub">اكتبها بالكلام العادي، وأنا أقولك ينفع ولا لأ من أرقامك.</div>
    <div class="ask-row">
      <input id="askIn" type="text" placeholder="مثلًا: عايز أجيب تلاجة بـ١٢٠٠٠">
      <button class="ask-go" data-act="askGo">اسأل</button>
    </div>
    <div class="ask-chips">
      <button data-act="askChip" data-t="عايز أجيب حاجة">عايز أجيب حاجة</button>
      <button data-act="askChip" data-t="أقسط ولا كاش">أقسط ولا كاش</button>
      <button data-act="askChip" data-t="أقدر اصرف كام النهاردة">أقدر اصرف كام النهاردة</button>
      <button data-act="askChip" data-t="فاضل معايا كام">فاضل معايا كام</button>
    </div>
    <div id="askOut">${ASK_OUT || ''}</div>
  </div>
  ${todayStrip()}
  ${dueCard()}
  ${saidNoBlock()}
  ${forgotBlock()}
  <details class="mfold">
    <summary>ميزانية ${MONTHS[now.getMonth()]}: صرفت ${fmt(spent)}${budget > 0 ? ' من ' + fmt(budget) : ''}${budget > 0 && rest > 0 ? ' · فاضل ' + fmt(rest) : ''}</summary>
    <div class="card hero">${hero}</div>
  </details>
  <div class="sec-head"><h2>آخر العمليات</h2><button class="link" data-act="go" data-view="log">الكل</button></div>
  <div class="card list">
    ${last.length ? last.map(t => txRow(t)).join('') : `<div class="empty"><b>لسه مفيش عمليات</b>سجل أول مصروف من الزرار اللي تحت، أو جرّب ببيانات تجريبية من الإعدادات</div>`}
  </div>
  <button class="cta dock" data-act="add">سجل مصروف ${I.plus}</button>`;
}

/* ============ add / edit sheet ============ */
let A = null;
function openAdd(tx) {
  A = tx
    ? (function () {
        const sel = catSel(tx.c || 'food');
        return { editId: tx.id, type: tx.t, amount: String(tx.a), cat: sel.cat, sub: sel.sub, note: tx.n || '', date: tx.d, party: tx.p || '' };
      })()
    : { editId: null, type: 'out', amount: '', cat: (rootsOf()[0] || { id: 'food' }).id, sub: '', note: '', date: ymd(new Date()), party: '' };
  const html = `
    <div class="sheet-head">
      <button class="x" data-act="closeSheet">${I.x}</button>
      <h3>${tx ? 'تعديل العملية' : 'مصروف جديد'}</h3>
      <div class="sp"></div>
    </div>
    <div class="type-toggle">
      <button data-act="setType" data-type="out" class="${A.type === 'out' ? 'on' : ''}">مصروف</button>
      <button data-act="setType" data-type="in" class="${A.type === 'in' ? 'on' : ''}">دخل</button>
    </div>
    <div class="amount-box">
      <div class="lbl">المبلغ</div>
      <div class="amount-line"><span class="v ${A.amount ? '' : 'dim'}" id="amtView">${A.amount || '0'}</span><span class="u">جنيه</span></div>
      <div class="amount-rule" id="amtRule"></div>
    </div>
    <div id="catWrap">${catsHtml()}</div>
    <div class="details" id="detailsWrap">${detailsHtml()}</div>
    <button class="save-btn" id="saveBtn" data-act="saveTx" ${A.amount ? '' : 'disabled'}>حفظ</button>
    <div class="keypad">
      ${[1,2,3,4,5,6,7,8,9].map(d => `<button class="key" data-act="key" data-k="${d}">${d}</button>`).join('')}
      <button class="key" data-act="key" data-k="del">${I.del}</button>
      <button class="key" data-act="key" data-k="0">0</button>
      <button class="key" data-act="key" data-k=".">.</button>
    </div>
    ${tx ? `<button class="mini" style="width:calc(100% - 40px);margin:0 20px 6px;color:var(--red)" data-act="delTx" data-id="${tx.id}">امسح العملية</button>` : ''}`;
  openSheet(html);
  const rule = $('#amtRule');
  if (rule) rule.style.width = Math.min(140, 60 + (A.amount.length * 10)) + 'px';
}
function catsHtml() {
  if (A.type === 'in') return '';
  const roots = rootsOf().filter(c => c.kind !== 'income');
  const kids = A.cat ? childrenOf(A.cat) : [];
  const onRoot = c => A.cat === c.id || (A.sub && catOf(A.sub).parent === c.id);
  const addTile = `<button class="cat add-cat" data-act="catQuickNew"><span class="c">${I.plus}</span><span>جديد</span></button>`;
  if (A.newCat) {
    const parents = rootsOf().filter(c => c.kind !== 'income');
    return `<div class="quick-cat">
      <input id="qcName" placeholder="اسم التصنيف الجديد" maxlength="24" value="">
      <div class="qc-row">
        <select id="qcParent">
          <option value="">تصنيف رئيسي</option>
          ${parents.map(c => `<option value="${esc(c.id)}"${A.newCat.parent === c.id ? ' selected' : ''}>جوه «${esc(c.name)}»</option>`).join('')}
        </select>
        <select id="qcKind">
          <option value="spend">مصروف</option>
          <option value="money">علاقة فلوس</option>
          <option value="debt">قسط/دين</option>
        </select>
      </div>
      <div class="qc-actions">
        <button class="mini green" data-act="catQuickSave">أضف واختاره</button>
        <button class="mini" data-act="catQuickCancel">إلغاء</button>
      </div>
    </div>`;
  }
  return `<div class="cats">${roots.map(c => `<button class="cat ${onRoot(c) ? 'on' : ''}" data-act="setCat" data-cat="${esc(c.id)}"><span class="c">${catIcon(c)}</span><span>${esc(c.name)}</span></button>`).join('')}${addTile}</div>` +
    (kids.length ? `<div class="subcats">${kids.map(k => `<button data-act="setSub" data-sub="${esc(k.id)}" class="${A.sub === k.id ? 'on' : ''}">${esc(k.name)}</button>`).join('')}</div>` : '');
}
function detailsHtml() {
  const money = A.type === 'out' && catKindOf(A.sub || A.cat) === 'money';
  return `<div class="d-row"><input id="noteIn" placeholder="ملاحظة (اختياري)" value="${esc(A.note)}" maxlength="60"><input id="dateIn" type="date" value="${A.date}" max="${ymd(new Date())}"></div>` +
    (money ? `<div class="d-row"><span>الطرف التاني</span><input id="partyIn" placeholder="اسم الشخص أو الجهة" value="${esc(A.party || '')}" maxlength="40"></div>` : '');
}
function keepDraft() {
  const n = $('#noteIn'), d = $('#dateIn'), pt = $('#partyIn');
  if (n) A.note = n.value;
  if (d && d.value) A.date = d.value;
  if (pt) A.party = pt.value;
}
function keyPress(k) {
  if (!A) return;
  if (k === 'del') A.amount = A.amount.slice(0, -1);
  else if (k === '.') { if (!A.amount.includes('.') && A.amount.length) A.amount += '.'; }
  else {
    if (A.amount === '0') A.amount = '';
    if (A.amount.replace('.', '').length >= 9) return;
    const dot = A.amount.indexOf('.');
    if (dot >= 0 && A.amount.length - dot > 2) return;
    A.amount += k;
  }
  const v = $('#amtView'), btn = $('#saveBtn'), rule = $('#amtRule');
  if (v) { v.textContent = A.amount || '0'; v.classList.toggle('dim', !A.amount); }
  if (btn) btn.disabled = !(Number(A.amount) > 0);
  if (rule) rule.style.width = Math.min(140, 60 + A.amount.length * 10) + 'px';
}
function saveTx() {
  const amount = Number(A.amount);
  if (!(amount > 0)) { toast('اكتب مبلغ أكبر من صفر'); return; }
  const noteIn = $('#noteIn'), dateIn = $('#dateIn'), partyIn = $('#partyIn');
  const note = noteIn ? noteIn.value.trim() : A.note;
  const date = dateIn && dateIn.value ? dateIn.value : A.date;
  const party = partyIn ? partyIn.value.trim() : (A.party || '');
  const cat = A.type === 'in' ? 'income' : (A.sub || A.cat);
  const tk = A.type === 'in' ? 'income' : catKindOf(cat);
  if (A.editId) {
    const t = S.tx.find(x => x.id === A.editId);
    if (t) { t.a = amount; t.t = A.type; t.c = cat; t.n = note; t.d = date; t.p = party; t.tk = tk; }
    toast('اتعدلت');
  } else {
    S.tx.push({ id: uid(), t: A.type, a: amount, c: cat, n: note, d: date, ts: Date.now(), p: party, tk: tk });
    toast(tk === 'money' ? 'اتسجلت الحركة' : (A.type === 'out' ? 'اتسجل المصروف' : 'اتسجل الدخل'));
  }
  save(); closeSheet(); A = null; render();
}

/* ============ sheet plumbing ============ */
let sheetEl = null, backEl = null;
function openSheet(html) {
  closeSheet(true);
  backEl = document.createElement('div');
  backEl.className = 'backdrop';
  backEl.setAttribute('data-act', 'closeSheet');
  sheetEl = document.createElement('div');
  sheetEl.className = 'sheet';
  sheetEl.innerHTML = html;
  sheetRoot.append(backEl, sheetEl);
  toastEl.classList.add('sheet-open');
  if (ROOT === document) document.body.style.overflow = 'hidden';
  const b0 = backEl, s0 = sheetEl;
  requestAnimationFrame(() => {
    if (!b0 || !s0 || !b0.isConnected || !s0.isConnected) return;
    b0.classList.add('on'); s0.classList.add('on');
  });
}
function closeSheet(instant) {
  const b = backEl, s = sheetEl;
  backEl = sheetEl = null;
  toastEl.classList.remove('sheet-open');
  if (ROOT === document) document.body.style.overflow = '';
  if (!b || !s) return;
  if (instant) { b.remove(); s.remove(); return; }
  b.classList.remove('on'); s.classList.remove('on');
  setTimeout(() => { b.remove(); s.remove(); }, 300);
}

/* ============ month picker ============ */
function openMonthPicker() {
  const now = new Date();
  const cur = R.month || ymd(now).slice(0, 7);
  const opts = [];
  for (let i = 0; i < 18; i++) {
    const ym = addMonths(ymd(now).slice(0, 7), -i);
    const sp = spentOf(ym), inc = incomeOf(ym);
    opts.push(`<button data-act="setMonth" data-ym="${ym}" class="${ym === cur ? 'on' : ''}">
      <span>${monthLabel(ym)}</span>
      <small>${sp || inc ? 'صرفت ' + fmt(sp) + ' · دخل ' + fmt(inc) : 'مفيش عمليات'}</small>
    </button>`);
  }
  openSheet(`<div class="sheet-head"><button class="x" data-act="closeSheet">${I.x}</button><h3>اختار الشهر</h3><div class="sp"></div></div>
    <div class="months">${opts.join('')}</div>`);
}

/* ============ محرّك الحساب ============
   كل رقم هنا محسوب من العمليات المسجلة. مفيش تقدير ولا تخمين، ومفيش أي موديل
   بيعمل حساب. الشات (المرحلة ٣) هيسأل المحرّك ده ويصيغ الجواب بس. */
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const ENGINE = {
  month(ym) {
    ym = ym || ymd(new Date()).slice(0, 7);
    const all = txOfMonth(ym);
    const outs = all.filter(isSpend), ins = all.filter(t => t.t === 'in');
    const debts = all.filter(isDebtPay);
    const spent = sum(outs), income = sum(ins);
    const parts = ym.split('-').map(Number);
    const dim = new Date(parts[0], parts[1], 0).getDate();
    const now = new Date();
    const isCurrent = ym === ymd(now).slice(0, 7);
    const daysElapsed = isCurrent ? Math.min(now.getDate(), dim) : dim;
    const budget = Number(S.settings.budget) || 0;
    return {
      ym: ym, label: monthLabel(ym), isCurrent: isCurrent,
      spent: r2(spent), debt: r2(sum(debts)), debtCount: debts.length,
      income: r2(income), net: r2(income - spent),
      count: all.length, outCount: outs.length, inCount: ins.length,
      avgPerDay: r2(spent / (daysElapsed || 1)),
      avgPerTx: outs.length ? r2(spent / outs.length) : 0,
      daysElapsed: daysElapsed, daysInMonth: dim,
      daysLeft: isCurrent ? dim - now.getDate() + 1 : 0,
      projected: r2((spent / (daysElapsed || 1)) * dim),
      budget: budget, budgetLeft: budget ? r2(budget - spent) : null,
      budgetPct: budget ? Math.round(spent / budget * 100) : null,
      firstDate: all.length ? all[all.length - 1].d : null,
      lastDate: all.length ? all[0].d : null
    };
  },
  categories(ym) {
    const m = this.month(ym);
    const prevYm = addMonths(m.ym, -1);
    const rows = {};
    txOfMonth(m.ym).filter(isSpend).forEach(t => {
      const k = t.c || 'personal';
      const r = rows[k] = rows[k] || { key: k, name: catOf(k).name, total: 0, count: 0 };
      r.total += Number(t.a) || 0; r.count++;
    });
    const prevCats = monthCats(prevYm);
    const list = Object.keys(rows).map(k => {
      const r = rows[k];
      const prev = Number(prevCats[k]) || 0;
      const a3 = catAvg(k, m.ym, 3);
      return {
        key: k, name: r.name, total: r2(r.total), count: r.count,
        share: m.spent ? Math.round(r.total / m.spent * 100) : 0,
        prev: r2(prev), delta: r2(r.total - prev),
        avg3: a3 == null ? null : r2(a3)
      };
    }).sort((a, b) => b.total - a.total);
    return { ym: m.ym, total: m.spent, list: list };
  },
  compare(ym) {
    const cur = this.month(ym);
    const prevYm = addMonths(cur.ym, -1);
    const prev = this.month(prevYm);
    const cc = this.categories(cur.ym).list, pc = this.categories(prevYm).list;
    const keys = [];
    cc.forEach(c => { if (keys.indexOf(c.key) < 0) keys.push(c.key); });
    pc.forEach(c => { if (keys.indexOf(c.key) < 0) keys.push(c.key); });
    const byCat = keys.map(k => {
      const a = cc.filter(c => c.key === k)[0], b = pc.filter(c => c.key === k)[0];
      const curV = a ? a.total : 0, prevV = b ? b.total : 0;
      return { key: k, name: catOf(k).name, cur: curV, prev: prevV, delta: r2(curV - prevV) };
    }).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
    const delta = cur.spent - prev.spent;
    return {
      ym: cur.ym, prevYm: prevYm, spent: cur.spent, prevSpent: prev.spent,
      delta: r2(delta), pct: prev.spent ? Math.round(delta / prev.spent * 100) : null,
      byCategory: byCat
    };
  },
  largest(ym, n) {
    const list = txOfMonth(ym || ymd(new Date()).slice(0, 7)).filter(isSpend)
      .slice().sort((a, b) => (Number(b.a) || 0) - (Number(a.a) || 0)).slice(0, n || 5);
    return list.map(t => ({
      id: t.id, name: (t.n && t.n.trim()) ? t.n : catOf(t.c).name,
      cat: t.c, catName: catOf(t.c).name, amount: r2(Number(t.a) || 0), date: t.d, party: t.p || ''
    }));
  },
  /* بيدوّر على كلمة في الملاحظة الأول، ولو مفيش بيدوّر في اسم التصنيف */
  matchTx(term) {
    const q = norm0(term);
    if (!q) return { rows: [], by: 'none' };
    const outs = S.tx.filter(isSpend);
    const byNote = outs.filter(t => norm0(t.n || '').indexOf(q) >= 0);
    if (byNote.length) return { rows: byNote, by: 'note' };
    const ck = catFromText(q);
    if (ck) return { rows: outs.filter(t => t.c === ck), by: 'category' };
    return { rows: [], by: 'none' };
  },
  spendOn(term, ym) {
    const m = this.matchTx(term);
    const rows = ym ? m.rows.filter(t => ymOf(t.d) === ym) : m.rows;
    const byMonth = {};
    rows.forEach(t => { const k = ymOf(t.d); byMonth[k] = r2((byMonth[k] || 0) + (Number(t.a) || 0)); });
    const list = rows.slice().sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.ts || 0) - (a.ts || 0)));
    return {
      term: term, matchedBy: m.by, total: r2(sum(rows)), count: rows.length,
      avg: rows.length ? r2(sum(rows) / rows.length) : 0,
      byMonth: byMonth,
      last: list.length ? list[0].d : null,
      first: list.length ? list[list.length - 1].d : null,
      list: list.slice(0, 10).map(t => ({ date: t.d, amount: r2(Number(t.a) || 0), name: t.n || catOf(t.c).name, party: t.p || '' }))
    };
  },
  lastOn(term) {
    const m = this.matchTx(term);
    if (!m.rows.length) return null;
    const last = m.rows.slice().sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.ts || 0) - (a.ts || 0)))[0];
    return {
      date: last.d, amount: r2(Number(last.a) || 0), name: last.n || catOf(last.c).name,
      cat: last.c, catName: catOf(last.c).name, matchedBy: m.by, party: last.p || ''
    };
  },
  /* علاقات الفلوس: سلف ودين وتحويلات — منفصلة تمامًا عن المصاريف */
  money(ym) {
    const rows = S.tx.filter(t => isMoney(t) && (!ym || ymOf(t.d) === ym));
    const byParty = {};
    rows.forEach(t => {
      const party = (t.p || '').trim() || 'بدون اسم';
      const v = Number(t.a) || 0;
      byParty[party] = r2((byParty[party] || 0) + (t.t === 'in' ? -v : v));
    });
    return {
      count: rows.length,
      out: r2(sum(rows.filter(t => t.t === 'out'))),
      in: r2(sum(rows.filter(t => t.t === 'in'))),
      byParty: byParty
    };
  },
  report() {
    const cur = ymd(new Date()).slice(0, 7);
    const months = [0, 1, 2, 3, 4, 5].map(i => addMonths(cur, -i));
    return {
      generated: new Date().toISOString(),
      currency: 'EGP',
      today: ymd(new Date()),
      current: this.month(cur),
      previous: this.month(addMonths(cur, -1)),
      compare: this.compare(cur),
      categories: this.categories(cur).list,
      months: months.map(ym => { const m = this.month(ym); return { ym: ym, spent: m.spent, income: m.income, count: m.count }; }),
      largest: this.largest(cur, 5),
      money: this.money(cur),
      recurring: recurringItems(),
      debts: S.debts.map(d => ({
        name: d.name, kind: d.k === 'owed' ? 'owed' : 'owe',
        total: Number(d.total) || 0, paid: r2(debtPaid(d)), remaining: r2(debtRem(d)),
        installment: Number(d.installment) || 0, nextDue: ymd(nextDueDate(d))
      })),
      allTime: { spent: r2(sum(S.tx.filter(isSpend))), income: r2(sum(S.tx.filter(t => t.t === 'in'))), tx: S.tx.length }
    };
  }
};

/* ============ log / month ============ */
function catBreakdown(ym) {
  const rows = {};
  txOfMonth(ym).filter(isSpend).forEach(t => { rows[t.c] = (rows[t.c] || 0) + (Number(t.a) || 0); });
  const total = Object.values(rows).reduce((a, b) => a + b, 0);
  return { total, list: Object.keys(rows).map(k => ({ k, v: rows[k], pct: total ? Math.round((rows[k] / total) * 100) : 0 })).sort((a, b) => b.v - a.v) };
}
function viewLog() {
  const ym = R.month;
  const list = txOfMonth(ym);
  const spent = spentOf(ym), inc = incomeOf(ym);
  const debtMo = debtSum(ym);
  const { total, list: cats } = catBreakdown(ym);
  const prev = addMonths(ym, -1), prevSpent = spentOf(prev);
  let delta = '';
  if (prevSpent <= 0) {
    if (spent > 0) delta = `<div class="delta" style="background:#F1F1F4;color:var(--ink-2)"><div>${monthLabel(prev)} مكنش فيه مصاريف — مفيش مقارنة</div></div>`;
  } else {
    const diff = spent - prevSpent;
    const pct = prevSpent > 0 ? Math.round(Math.abs(diff) / prevSpent * 100) : 0;
    if (diff > 0) delta = `<div class="delta up"><div class="circ">${I.up}</div><div>أكتر من الشهر اللي فات بـ <b>${fmt(diff)} جنيه</b>${prevSpent ? ` (${pct}%)` : ''}</div></div>`;
    else if (diff < 0) delta = `<div class="delta"><div class="circ">${I.down}</div><div>أقل من الشهر اللي فات بـ <b>${fmt(-diff)} جنيه</b>${prevSpent ? ` (${pct}%)` : ''}</div></div>`;
    else delta = `<div class="delta"><div>زي الشهر اللي فات بالظبط</div></div>`;
  }
  const groups = {};
  list.forEach(t => { (groups[t.d] = groups[t.d] || []).push(t); });
  const days = Object.keys(groups).sort().reverse();
  const big = ENGINE.largest(ym, 5);
  return `
  <div class="topbar">
    <button class="month-btn" style="font-size:22px" data-act="pickMonth">${monthLabel(ym)} ${I.chev}</button>
    <button class="round-btn plain" data-act="add" aria-label="إضافة">${I.plus}</button>
  </div>
  <div class="month-total">
    <div class="lbl">إجمالي المصروف</div>
    <div class="amt"><span class="v num">${bigNum(spent)}</span><span class="u">جنيه</span>${eyeBtn()}</div>
    ${debtMo > 0 ? `<div class="small" style="margin-top:6px">منها ديون <b class="num" style="color:var(--ink)">${bigNum(debtMo)}</b> جنيه</div>` : ''}
    ${inc > 0 ? `<div class="small" style="margin-top:6px">دخل الشهر <b style="color:var(--green)">${bigNum(inc)} جنيه</b> · الصافي <b>${bigNum(inc - spent)} جنيه</b></div>` : ''}
  </div>
  ${cats.length ? `<div class="card" style="margin-top:16px">
    <div class="card-title" style="margin-bottom:16px">التصنيفات</div>
    ${cats.map(c => {
      const hs = catCapState(c.k, c.v);
      return `<div class="catrow${hs && hs.over ? ' over' : ''}">
      <div class="catrow-top"><div class="catrow-name">${catOf(c.k).name}</div><div class="catrow-pct"><span class="num">${c.pct}%</span></div></div>
      <div class="bar"><i style="width:${Math.max(3, c.pct)}%;${hs && hs.over ? 'background:var(--red)' : ''}"></i></div>
      <div class="small" style="margin-top:6px">${fmt(c.v)} جنيه${hs
        ? (hs.over
          ? ` من ${fmt(hs.lim)} · <b style="color:var(--red)">عدّى سقفه بـ${fmt(c.v - hs.lim)}</b>`
          : ` من ${fmt(hs.lim)} · فاضل ${fmt(hs.left)}`)
        : ''}</div>
    </div>`;
    }).join('')}
  </div>` : ''}
  ${delta}
  ${big.length > 1 ? `<div class="card">
    <div class="card-title">أكبر ٥ مصاريف</div>
    <div class="card-sub">أغلى العمليات في ${monthLabel(ym)} — دوس على أي واحدة تعدّلها</div>
    ${big.map(t => `<button class="rep-row" style="width:100%;text-align:start" data-act="editTx" data-id="${esc(t.id)}">
      <div class="r-name">${esc(t.name)}<div class="small" style="margin-top:2px">${esc(t.catName)} · ${dayLabel(t.date)}</div></div>
      <div class="r-val"><span class="num">${fmt(t.amount)}</span></div>
    </button>`).join('')}
  </div>` : ''}
  <div class="sec-head"><h2>عمليات الشهر</h2><span class="small"><span class="num">${list.length}</span> عملية</span></div>
  ${list.length ? `<div class="card list">${days.map(d => `<div class="day-head"><span>${dayLabel(d)}</span><span class="num">${sum(groups[d].filter(isSpend)) > 0 ? fmt(sum(groups[d].filter(isSpend))) : ''}</span></div>${groups[d].map(t => txRow(t)).join('')}`).join('')}</div>`
      : `<div class="card"><div class="empty"><b>مفيش عمليات في ${monthLabel(ym)}</b>اختار شهر تاني من فوق، أو سجل مصروف جديد</div></div>`}
  <button class="cta dock" data-act="add">سجل مصروف ${I.plus}</button>`;
}

/* ============ debts ============ */
let debtTab = 'owe';
function viewDebts() {
  const list = S.debts.filter(d => (d.k || 'owe') === debtTab);
  const total = list.reduce((a, d) => a + debtRem(d), 0);
  const tabName = debtTab === 'owe' ? 'عليّا' : 'ليّا';
  const cards = list.map(d => {
    const rem = debtRem(d), paid = debtPaid(d), tot = Number(d.total) || 0;
    const pct = tot > 0 ? Math.min(100, Math.round((paid / tot) * 100)) : 0;
    const f = debtFinish(d), lp = debtLastPay(d);
    return `<div class="card debt" data-act="openDebt" data-id="${d.id}">
      <div class="debt-top">
        <div class="debt-name">${esc(d.name || 'دين')}</div>
        <div class="debt-rem"><div class="l">المتبقي</div><div class="v num">${fmt(rem)}</div></div>
      </div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="debt-foot">
        <div class="fin">${f.label}</div>
        <div>القسط ${fmt(d.installment || 0)} جنيه</div>
      </div>
      <div class="debt-foot" style="margin-top:6px">
        <div>مدفوع ${fmt(paid)} من ${fmt(tot)}</div>
        <div>آخر قسط ${lp ? dayLabel(lp) : 'لسه مفيش'}</div>
      </div>
      <div class="debt-actions">
        <button class="mini green" data-act="payDebt" data-id="${d.id}">سدد قسط</button>
      </div>
    </div>`;
  }).join('');
  return `
  <div class="topbar">
    <h1 style="font-size:27px;font-weight:800;letter-spacing:-.3px">الديون</h1>
    <button class="round-btn plain" data-act="addDebt" aria-label="دين جديد">${I.plus}</button>
  </div>
  <div class="seg">
    <button data-act="debtTab" data-tab="owe" class="${debtTab === 'owe' ? 'on' : ''}">عليّا</button>
    <button data-act="debtTab" data-tab="owed" class="${debtTab === 'owed' ? 'on' : ''}">ليّا</button>
  </div>
  <div class="card total-card">
    <div class="lbl">إجمالي المتبقي ${tabName}</div>
    <div class="amt"><span class="v num">${bigNum(total)}</span><span class="u">جنيه</span>${eyeBtn()}</div>
  </div>
  ${list.length ? cards : `<div class="card" style="margin-top:14px"><div class="empty"><b>مفيش ديون ${tabName}</b>اضغط + فوق وسجل أول دين</div></div>`}
  <button class="cta ghost" data-act="addDebt">${I.plus} ضيف دين</button>`;
}
let D = null;
function openDebtForm(d) {
  D = d ? Object.assign({}, d) : { id: null, k: debtTab, name: '', total: '', installment: '', rate: '', start: ymd(new Date()) };
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="closeSheet">${I.x}</button><h3>${d ? 'تعديل الدين' : 'دين جديد'}</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row">
        <label>النوع</label>
        <div class="seg" style="margin:0">
          <button data-act="debtKind" data-k="owe" class="${D.k === 'owe' ? 'on' : ''}">عليّا (أنا مدين)</button>
          <button data-act="debtKind" data-k="owed" class="${D.k === 'owed' ? 'on' : ''}">ليّا (حد مديونلي)</button>
        </div>
      </div>
      <div class="f-row"><label>الاسم</label><input id="dName" placeholder="مثال: قرض التليفون" value="${esc(D.name)}" maxlength="40"></div>
      <div class="f-row two">
        <div><label>الإجمالي</label><input id="dTotal" type="number" inputmode="decimal" placeholder="0" value="${D.total === '' ? '' : D.total}"></div>
        <div><label>القسط الشهري</label><input id="dInst" type="number" inputmode="decimal" placeholder="0" value="${D.installment === '' ? '' : D.installment}"></div>
      </div>
      <div class="f-row two">
        <div><label>فايدة % (اختياري)</label><input id="dRate" type="number" inputmode="decimal" placeholder="0" value="${D.rate === '' || D.rate == null ? '' : D.rate}"></div>
        <div><label>أول قسط / تاريخ البدء</label><input id="dStart" type="date" value="${D.start || ymd(new Date())}"></div>
      </div>
      <button class="cta" style="margin-top:6px" data-act="saveDebt">حفظ</button>
      ${d ? `<button class="mini" style="width:100%;margin-top:10px;color:var(--red)" data-act="delDebt" data-id="${d.id}">امسح الدين</button>` : ''}
      <div class="hint">«هتخلص …» بتتحسب من المتبقي ÷ القسط، يعني لو فاضل 4,200 والقسط 700 يبقى 6 شهور.</div>
    </div>`);
}
function saveDebt() {
  const name = $('#dName').value.trim();
  const total = Number($('#dTotal').value) || 0;
  const inst = Number($('#dInst').value) || 0;
  const rate = Number($('#dRate').value) || 0;
  const start = $('#dStart').value || ymd(new Date());
  if (!name) { toast('اكتب اسم الدين'); return; }
  if (!(total > 0)) { toast('اكتب إجمالي أكبر من صفر'); return; }
  if (D.id) {
    const d = S.debts.find(x => x.id === D.id);
    if (d) { d.name = name; d.total = total; d.installment = inst; d.rate = rate; d.k = D.k; d.start = start; }
    toast('اتعدل');
  } else {
    S.debts.push({ id: uid(), k: D.k, name, total, installment: inst, rate, start, pays: [] });
    toast('اتضاف الدين');
  }
  save(); closeSheet(); D = null; render();
}
function openDebtDetail(id) {
  const d = S.debts.find(x => x.id === id);
  if (!d) return;
  const rem = debtRem(d), paid = debtPaid(d), f = debtFinish(d);
  const pays = (d.pays || []).map((p, i) => ({ p: p, i: i })).sort((a, b) => (a.p.d < b.p.d ? 1 : -1));
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="closeSheet">${I.x}</button><h3>${esc(d.name)}</h3><div class="sp"></div></div>
    <div class="card" style="margin:0 20px 14px">
      <div class="total-card"><div class="lbl">المتبقي</div><div class="amt"><span class="v num">${fmt(rem)}</span><span class="u">جنيه</span></div></div>
      <div class="bar"><i style="width:${d.total ? Math.min(100, Math.round(paid / d.total * 100)) : 0}%"></i></div>
      <div class="debt-foot"><div>مدفوع ${fmt(paid)} من ${fmt(d.total)}</div><div>${f.label}</div></div>
      <div class="debt-foot" style="margin-top:6px"><div>القسط ${fmt(d.installment || 0)} جنيه</div><div>${f.months != null ? 'فاضل ' + f.months + ' قسط' : ''}</div></div>
    </div>
    <div class="form">
      <div class="f-row two">
        <div><label>مبلغ السداد</label><input id="payAmt" type="number" inputmode="decimal" value="${rem > 0 ? Math.min(Number(d.installment) || rem, rem) : ''}"></div>
        <div><label>التاريخ</label><input id="payDate" type="date" value="${ymd(new Date())}"></div>
      </div>
      <button class="cta" style="margin-top:0" data-act="doPay" data-id="${d.id}">سجّل السداد</button>
      <button class="mini" style="width:100%;margin-top:10px" data-act="editDebt" data-id="${d.id}">تعديل بيانات الدين</button>
    </div>
    <div class="sec-head" style="margin:18px 24px 8px"><h2 style="font-size:16px">سجل السداد</h2></div>
    <div class="card list" style="margin:0 20px 16px">
      ${pays.length ? pays.map(row => `<div class="tx"><div class="tx-ico">${I.down2}</div><div class="tx-main"><div class="tx-name">قسط</div><div class="tx-sub">${dayLabel(row.p.d)}</div></div><div class="tx-amt in"><span class="num">${fmt(row.p.a)}</span></div><button class="mini" style="margin-inline-start:10px;padding:4px 8px" data-act="delPay" data-id="${d.id}" data-i="${row.i}" aria-label="امسح السداد">${I.x}</button></div>`).join('') : `<div class="empty">لسه مفيش سداد مسجل</div>`}
    </div>`);
}
function doPay(id) {
  const d = S.debts.find(x => x.id === id);
  if (!d) return;
  const amt = Number($('#payAmt').value) || 0;
  const date = $('#payDate').value || ymd(new Date());
  if (!(amt > 0)) { toast('اكتب مبلغ السداد'); return; }
  d.pays = d.pays || [];
  d.pays.push({ d: date, a: amt });
  save(); closeSheet(); render(); toast('اتسجل السداد');
}

/* ============ analysis ============ */
function monthCats(ym) {
  const m = {};
  txOfMonth(ym).filter(isSpend).forEach(t => { m[t.c] = (m[t.c] || 0) + (Number(t.a) || 0); });
  return m;
}
function recurringItems() {
  const now = ymd(new Date()).slice(0, 7);
  const yms = [0, 1, 2].map(i => addMonths(now, -i));
  const map = {};
  S.tx.filter(isSpend).forEach(t => {
    const ym = ymOf(t.d);
    if (yms.indexOf(ym) < 0) return;
    const label = (t.n || '').trim() || catOf(t.c).name;
    const key = t.c + '|' + label.toLowerCase();
    const m = map[key] = map[key] || { label, cat: t.c, by: {} };
    (m.by[ym] = m.by[ym] || []).push(Number(t.a) || 0);
  });
  const out = [];
  Object.keys(map).forEach(k => {
    const m = map[k], keys = Object.keys(m.by);
    if (keys.length < 2) return;
    const all = keys.reduce((a, k2) => a.concat(m.by[k2]), []).sort((a, b) => a - b);
    const med = all[Math.floor(all.length / 2)] || 0;
    if (!(med > 0)) return;
    const consistent = all.every(v => Math.abs(v - med) / med <= 0.12);
    if (!consistent) return;
    out.push({ label: m.label, cat: m.cat, amount: med, months: keys.length });
  });
  return out.sort((a, b) => b.amount - a.amount);
}
function averages() {
  const now = ymd(new Date()).slice(0, 7);
  let inc = 0, exp = 0, nI = 0, nE = 0;
  [0, 1, 2].forEach(i => {
    const ym = addMonths(now, -i), a = incomeOf(ym), e = spentOf(ym);
    if (a > 0) { inc += a; nI++; }
    if (e > 0) { exp += e; nE++; }
  });
  return { avgIncome: nI ? inc / nI : 0, avgExpense: nE ? exp / nE : 0, months: Math.max(nI, nE) };
}
function debtPlan(strategy) {
  const list = S.debts.filter(d => (d.k || 'owe') === 'owe' && debtRem(d) > 0);
  const sorted = list.slice().sort((a, b) => strategy === 'rate'
    ? ((Number(b.rate) || 0) - (Number(a.rate) || 0)) || (debtRem(a) - debtRem(b))
    : debtRem(a) - debtRem(b));
  let months = 0;
  const rows = sorted.map(d => {
    const rem = debtRem(d), inst = Number(d.installment) || 0;
    const m = inst > 0 ? Math.ceil(rem / inst) : null;
    if (m) months += m;
    return { d, rem, m };
  });
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + months, 1);
  return { rows, months, endLabel: months ? MONTHS[end.getMonth()] + ' ' + end.getFullYear() : null, total: sorted.reduce((a, d) => a + debtRem(d), 0) };
}
function monthsBack(n, fromYm) {
  const base = fromYm || ymd(new Date()).slice(0, 7);
  const arr = [];
  for (let i = 1; i <= n; i++) arr.push(addMonths(base, -i));
  return arr;
}
function catAvg(catKey, ym, n) {
  const list = monthsBack(n || 3, ym);
  let total = 0, count = 0;
  list.forEach(m => { if (spentOf(m) > 0) { total += (monthCats(m)[catKey] || 0); count++; } });
  return count ? total / count : null;
}
function monthStats(ym) {
  const now = new Date();
  const isCurrent = ym === ymd(now).slice(0, 7);
  const parts = ym.split('-').map(Number);
  const dim = new Date(parts[0], parts[1], 0).getDate();
  const spent = spentOf(ym);
  const daysElapsed = isCurrent ? now.getDate() : dim;
  const dailyAvg = daysElapsed ? spent / daysElapsed : 0;
  const projection = Math.round(dailyAvg * dim);
  const daysLeft = isCurrent ? dim - now.getDate() + 1 : 0;
  return { spent: spent, dim: dim, daysElapsed: daysElapsed, dailyAvg: dailyAvg, projection: projection, daysLeft: daysLeft, isCurrent: isCurrent };
}
function changesList(ym) {
  const cur = monthCats(ym);
  const rows = Object.keys(cur).map(k => {
    const avg = catAvg(k, ym, 3);
    if (avg == null) return null;
    return { k: k, cur: cur[k], avg: avg, diff: cur[k] - avg };
  }).filter(Boolean);
  return rows.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}
function suggestions(ym) {
  const st = monthStats(ym), budget = Number(S.settings.budget) || 0, out = [];
  const cur = monthCats(ym);
  const cats = Object.keys(cur).map(k => ({ k: k, v: cur[k] })).sort((a, b) => b.v - a.v);
  if (!cats.length || st.spent <= 0) return [{ tone: 'muted', text: 'لسه محتاج بيانات أكتر — سجل شوية مصاريف الشهر ده وأنا أقولك إنت ماشي إزاي.' }];
  const top = cats[0];
  out.push({ tone: 'warn', text: catOf(top.k).name + ' خد ' + Math.round(top.v / st.spent * 100) + '% من مصروفك الشهر ده (' + fmt(top.v) + ' جنيه).' });
  const chg = changesList(ym).filter(c => c.diff > 0).slice(0, 2);
  chg.forEach(c => {
    out.push({ tone: 'warn', text: catOf(c.k).name + ' أعلى من متوسطك في آخر 3 شهور (' + fmt(c.avg) + ') بـ' + fmt(c.diff) + '. لو رجّعته زي ما كان، توفّر حوالي ' + fmt(c.diff) + ' في الشهر.' });
  });
  if (budget > 0 && st.isCurrent) {
    const pct = Math.round(st.spent / budget * 100), rest = budget - st.spent;
    if (rest < 0) out.push({ tone: 'warn', text: 'عديت ميزانيتك بـ' + fmt(-rest) + ' جنيه ولسه ' + st.daysLeft + ' يوم في الشهر.' });
    else out.push({ tone: 'warn', text: 'صرفت ' + pct + '% من ميزانيتك ولسه ' + st.daysLeft + ' يوم. باقي ' + fmt(rest) + ' يعني ' + fmt(Math.round(rest / st.daysLeft)) + ' في اليوم.' });
    if (st.daysElapsed >= 3) {
      const gap = st.projection - budget;
      out.push({ tone: gap > 0 ? 'warn' : 'good', text: gap > 0
        ? 'بالسرعة دي هتقفل الشهر على ' + fmt(st.projection) + ' — يعني زيادة ' + fmt(gap) + ' عن ميزانيتك.'
        : 'بالسرعة دي هتقفل الشهر على ' + fmt(st.projection) + ' — أقل من ميزانيتك بـ' + fmt(-gap) + '.' });
    }
  }
  const rec = recurringItems();
  if (rec.length) {
    const t = rec.reduce((a, r) => a + r.amount, 0);
    out.push({ tone: 'warn', text: 'عندك ' + rec.length + ' حاجات بتتكرر كل شهر بـ' + fmt(t) + ' — دي أول حاجة تشوفها.' });
  }
  const inc = incomeOf(ym);
  if (inc > 0) {
    const rate = Math.round((inc - st.spent) / inc * 100);
    if (rate > 0) out.push({ tone: 'good', text: 'بتوفر ' + rate + '% من دخلك الشهر ده (' + fmt(inc - st.spent) + ' جنيه).' });
    else out.push({ tone: 'warn', text: 'مصروفك أكبر من دخلك بـ' + fmt(st.spent - inc) + ' جنيه الشهر ده.' });
  }
  return out;
}
function buyCalc(amount, targetDate) {
  const av = averages();
  if (!av.months || av.avgIncome <= 0) return { ok: null, msg: 'لسه محتاج بيانات أكتر — سجل دخلك ومصروفك شهر على الأقل عشان أقدر أحسب.' };
  const surplus = av.avgIncome - av.avgExpense;
  if (surplus <= 0) return { ok: false, msg: 'متوسط مصروفك ' + fmt(av.avgExpense) + ' ومتوسط دخلك ' + fmt(av.avgIncome) + ' — مفيش فايض تحوش منه. قلل مصروفك الأول.' };
  const need = Math.ceil(amount / surplus);
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + need, 1);
  const endLabel = MONTHS[end.getMonth()] + ' ' + end.getFullYear();
  const target = targetDate ? parseYmd(targetDate) : null;
  const monthsToTarget = target ? Math.max(0, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())) : null;
  if (amount <= surplus * 0.5) return { ok: true, msg: 'تقدر، ومش هتفرق معاك كتير. فايضك ' + fmt(surplus) + ' في الشهر، وهيفضل معاك ' + fmt(surplus - amount) + '.' };
  if (amount <= surplus) return { ok: true, msg: 'تقدر تشتريها الشهر ده، بس هتضغط الشهر — هيفضل معاك ' + fmt(surplus - amount) + ' بس من الفايض.' };
  const weeks = Math.max(1, Math.round(need * 4.3));
  if (monthsToTarget != null && monthsToTarget > 0) {
    if (need <= monthsToTarget) return { ok: true, msg: 'تقدر توصلها في الميعاد لو حوشت ' + fmt(Math.round(amount / monthsToTarget)) + ' في الشهر. بالوتيرة الحالية تخلص حوالي ' + endLabel + '.' };
    return { ok: false, msg: 'مش هتوصلها في الميعاد ده. محتاج ' + fmt(Math.round(amount / monthsToTarget)) + ' في الشهر وفايضك ' + fmt(surplus) + ' — بالوتيرة دي تخلص ' + endLabel + '.' };
  }
  return { ok: true, msg: 'مش هتقدر من فايض شهر واحد. الأفضل تستنى حوالي ' + weeks + ' أسبوع — هتحوش ' + fmt(surplus) + ' في الشهر وتخلص حوالي ' + endLabel + '.' };
}
function debtPlanText(plan) {
  if (!plan.rows.length) return 'مفيش ديون عليّا مسجلة. تمام كده.';
  const f = plan.rows[0];
  let s = 'ابدأ بـ' + f.d.name + ' — ' + (f.m != null ? 'أصغر دين وتخلص منه في ' + pl(f.m, 'شهر', 'شهرين', 'شهور', 'شهر') : 'حدد القسط بتاعه الأول عشان أعرف أحسب') + '.';
  if (plan.rows.length > 1) s += ' وبعدها ' + plan.rows[1].d.name + (plan.rows.length > 2 ? '، وبعدهم الباقي' : '') + '.';
  s += ' كل الديون تخلص في ' + plan.months + ' شهر — يعني حوالي ' + plan.endLabel + '.';
  return s;
}

/* ============ reports ============ */
R.plan = 'small';
function viewReports() {
  const ym = R.month;
  const st = monthStats(ym);
  const br = catBreakdown(ym);
  const cats = br.list;
  const chg = changesList(ym).slice(0, 3);
  const rec = recurringItems();
  const recTotal = rec.reduce((a, r) => a + r.amount, 0);
  const sug = suggestions(ym);
  const plan = debtPlan(R.plan);
  const budget = Number(S.settings.budget) || 0;
  const hasSpend = br.total > 0;
  const inc = incomeOf(ym);
  const quick = `<div class="card">
    <div class="card-title">نظرة سريعة على ${MONTHS[(ym.split('-')[1] | 0) - 1]}</div>
    <div style="display:flex;gap:10px;margin-top:12px">
      <div style="flex:1;background:#F7F7F9;border-radius:16px;padding:12px">
        <div class="small">صرفت</div>
        <div style="font-size:20px;font-weight:800;margin-top:4px"><span class="num">${fmt(br.total)}</span></div>
      </div>
      <div style="flex:1;background:#F7F7F9;border-radius:16px;padding:12px">
        <div class="small">${st.isCurrent ? 'معدلك اليومي' : 'معدل اليوم'}</div>
        <div style="font-size:20px;font-weight:800;margin-top:4px"><span class="num">${fmt(Math.round(st.dailyAvg))}</span></div>
      </div>
      <div style="flex:1;background:#F7F7F9;border-radius:16px;padding:12px">
        <div class="small">${st.isCurrent ? 'متوقع تقفل على' : 'إجمالي الشهر'}</div>
        <div style="font-size:20px;font-weight:800;margin-top:4px"><span class="num">${fmt(st.isCurrent ? st.projection : br.total)}</span></div>
      </div>
    </div>
    ${budget > 0 && st.isCurrent ? `<div class="small" style="margin-top:12px">فاضل <b>${pl(st.daysLeft, 'يوم', 'يومين', 'أيام', 'يوم')}</b> · ${br.total > budget
      ? `<b style="color:var(--red)">عديت الميزانية بـ${fmt(br.total - budget)}</b>`
      : `<b style="color:var(--green)">${fmt(Math.round((budget - br.total) / st.daysLeft))} في اليوم</b> لآخر الشهر`}${inc > 0 ? ` · دخل الشهر ${fmt(inc)}` : ''}</div>` : (inc > 0 ? `<div class="small" style="margin-top:12px">دخل الشهر ${fmt(inc)}</div>` : '')}
  </div>`;

  return `
  <div class="topbar">
    <h1 style="font-size:27px;font-weight:800;letter-spacing:-.3px">تقارير</h1>
    <button class="round-btn" data-act="settings" aria-label="الإعدادات">${I.gear}</button>
  </div>
  <div style="display:flex;justify-content:center;margin-bottom:14px">
    <button class="month-btn" style="font-size:20px" data-act="pickMonth">${monthLabel(ym)} ${I.chev}</button>
  </div>
  ${!hasSpend && !S.tx.length ? `<div class="card"><div class="empty"><b>لسه محتاج بيانات أكتر</b>سجل شوية عمليات (أو جرّب البيانات التجريبية من الإعدادات) وأنا أوريك الأرقام</div></div>` : ''}
  ${quick}
  <div class="card">
    <div class="card-title">أعلى التصنيفات</div>
    <div class="card-sub">${hasSpend ? 'إجمالي الشهر ' + fmt(br.total) + ' جنيه' : 'لسه محتاج بيانات أكتر'}</div>
    ${cats.length ? cats.map(c => {
      const cs = catCapState(c.k, c.v);
      const dl = cs && st.isCurrent ? ' · فاضل ' + pl(st.daysLeft, 'يوم', 'يومين', 'أيام', 'يوم') : '';
      return `<div class="catrow${cs && cs.over ? ' over' : ''}">
      <div class="catrow-top"><div class="catrow-name">${catOf(c.k).name}</div><div class="catrow-pct"><span class="num">${c.pct}%</span></div></div>
      <div class="bar"><i style="width:${Math.max(3, c.pct)}%;${cs && cs.over ? 'background:var(--red)' : ''}"></i></div>
      <div class="small" style="margin-top:6px">${fmt(c.v)} جنيه${cs
        ? (cs.over
          ? ` من ${fmt(cs.lim)} · <b style="color:var(--red)">عدّى سقفه بـ${fmt(c.v - cs.lim)}</b>${dl}`
          : ` من ${fmt(cs.lim)} · فاضل ${fmt(cs.left)}${dl}`)
        : ''}</div>
    </div>`;
    }).join('') : `<div class="small">مفيش مصاريف مسجلة الشهر ده.</div>`}
  </div>
  <div class="card">
    <div class="card-title">سقوف عدت في شهور فاتت</div>
    <div class="card-sub">كل شهر محسوب بالسقف اللي كان وقتها</div>
    ${(() => {
      const hist = capHistory(6);
      return hist.length
        ? hist.map(h => `<div class="rep-row">
            <div class="r-name">في ${monthLabel(h.ym)} صرفت فوق حد ${esc(h.name)}<div class="small" style="margin-top:2px">${fmt(h.total)} من ${fmt(h.lim)}</div></div>
            <div class="r-val"><span class="num" style="color:var(--red)">+${fmt(h.over)}</span></div>
          </div>`).join('')
        : `<div class="small">مفيش شهور عدت فيها سقف.</div>`;
    })()}
  </div>
  <div class="card">
    <div class="card-title">أكبر 3 تغييرات</div>
    <div class="card-sub">كل تصنيف مقارن بمتوسطه في آخر 3 شهور</div>
    ${chg.length ? chg.map(c => {
      const up = c.diff > 0;
      return `<div class="rep-row"><div class="r-name">${catOf(c.k).name}<div class="small" style="margin-top:2px">متوسطك ${fmt(Math.round(c.avg))} · الشهر ده ${fmt(c.cur)}</div></div>
        <div class="r-val ${up ? 'up' : 'down'}"><span class="num">${up ? '+' : '−'}${fmt(Math.abs(c.diff))}</span></div></div>`;
    }).join('') : `<div class="small">لسه محتاج بيانات أكتر — محتاج شهرين على الأقل عشان أقارن.</div>`}
  </div>
  <div class="card">
    <div class="card-title">مصاريف ثابتة</div>
    <div class="card-sub">${rec.length ? 'عندك ' + rec.length + ' حاجات بتتكرر كل شهر بـ' + fmt(recTotal) + ' — دي أول حاجة تشوفها.' : 'لسه محتاج بيانات أكتر — لما تسجل نفس الحاجة شهرين على الأقل هتظهر هنا.'}</div>
    ${rec.map(r => `<div class="rep-row"><div class="r-name">${esc(r.label)} <span class="tag" style="font-size:11.5px">ثابت</span></div><div class="r-val">${fmt(r.amount)}</div></div>`).join('')}
    ${rec.length ? `<div class="rep-row" style="border-top:1px solid var(--line);margin-top:4px"><div class="r-name">الإجمالي في الشهر</div><div class="r-val">${fmt(recTotal)}</div></div>` : ''}
  </div>
  <div class="card">
    <div class="card-title">أقولك إيه</div>
    <div class="card-sub">كل جملة محسوبة من أرقامك</div>
    ${sug.map(s => `<div class="sugg"><div class="dot ${s.tone === 'warn' ? 'warn' : s.tone === 'good' ? 'good' : ''}"></div><p>${esc(s.text)}</p></div>`).join('')}
  </div>
  <div class="card">
    <div class="card-title">أقدر أشتري؟</div>
    <div class="card-sub">اكتب المبلغ ومحتاجها امتى، وأنا أحسبها من متوسط دخلك ومصروفك في آخر 3 شهور</div>
    <div class="field"><label>المبلغ</label><input id="buyAmt" type="number" inputmode="decimal" placeholder="0"></div>
    <div class="field"><label>محتاجها امتى</label><input id="buyDate" type="date" min="${ymd(new Date())}"></div>
    <div id="buyRes"></div>
  </div>
  <div class="card">
    <div class="card-title">خطة الديون</div>
    <div class="seg" style="margin-top:12px">
      <button data-act="planStrategy" data-s="small" class="${R.plan === 'small' ? 'on' : ''}">الأصغر الأول</button>
      <button data-act="planStrategy" data-s="rate" class="${R.plan === 'rate' ? 'on' : ''}">الأعلى فايدة</button>
    </div>
    ${plan.rows.length ? `<div class="small" style="margin:4px 0 10px">${esc(debtPlanText(plan))}</div>
      ${plan.rows.map((r, i) => `<div class="plan-line">
        <div class="plan-num">${i + 1}</div>
        <div class="plan-main">${esc(r.d.name)}<div class="small" style="margin-top:2px">متبقي ${fmt(r.rem)} جنيه · قسط ${fmt(r.d.installment || 0)}</div></div>
        <div class="plan-side">${r.m != null ? pl(r.m, 'شهر', 'شهرين', 'شهور', 'شهر') : 'حدد القسط'}</div>
      </div>`).join('')}
      <div class="result"><span class="big">${pl(plan.months, 'شهر', 'شهرين', 'شهور', 'شهر')} وتكون خلصت كل الديون</span>آخر دين يتسدد حوالي ${plan.endLabel} · إجمالي ${fmt(plan.total)} جنيه</div>`
      : `<div class="small">مفيش ديون عليّا مسجلة.</div>`}
    ${R.plan === 'rate' && S.debts.some(d => (d.k || 'owe') === 'owe' && !(Number(d.rate) > 0)) ? `<div class="hint">مفيش فايدة مسجلة على بعض الديون، فات رتبت بالمبلغ المتبقي.</div>` : ''}
  </div>
  <div class="small" style="text-align:center;margin:18px 8px 0">كل الحسابات دي بتتم على بياناتك المحفوظة على تليفونك، من غير أي نت.</div>`;
}

/* ============ settings ============ */
function openSettings() {
  const b = Number(S.settings.budget) || 0;
  const cloud = S.settings.cloud || {};
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="closeSheet">${I.x}</button><h3>الإعدادات</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row">
        <label>الميزانية الشهرية (جنيه)</label>
        <input id="budgetIn" type="number" inputmode="decimal" placeholder="مثال: 12000" value="${b || ''}">
        <div class="hint">بتتطبق على كل الشهور. سيبه فاضي لو مش عايز ميزانية.</div>
      </div>
      <button class="cta" style="margin-top:0" data-act="saveBudget">حفظ الميزانية</button>

      <div class="divider"></div>
      <div class="card-title">فواتير ومستحقات</div>
      <div class="card-sub">${(S.bills || []).length ? (S.bills || []).length + ' فاتورة مسجلة — بتظهر في الرئيسية يوم ميعادها' : 'ضيف فاتورة أو قسط بميعاد، وهيظهرلك في الرئيسية يوم ما يحين'}</div>
      <button class="mini" style="width:100%;height:48px" data-act="openBills">إدارة الفواتير</button>

      <div class="divider"></div>
      <div class="card-title">التصنيفات</div>
      <div class="card-sub" id="catStatus">${pl(CATS.length, 'تصنيف', 'تصنيفين', 'تصنيفات', 'تصنيف')} — تقدر تضيف وتغيّر الاسم وتمسح، والعمليات مش بتضيع.</div>
      <button class="mini" style="width:100%;height:48px" data-act="openCats">إدارة التصنيفات</button>
      <button class="mini" style="width:100%;height:48px;margin-top:10px" data-act="openCatCaps">سقوف البنود</button>

      <div class="divider"></div>
      <div class="card-title">النسخة الاحتياطية</div>
      <div class="card-sub" id="bkStatus">بقرا حالة النسخ…</div>
      <div class="f-row two">
        <button class="mini green" style="height:50px" data-act="export">تنزيل ملف</button>
        <button class="mini" style="height:50px" data-act="share">مشاركة</button>
      </div>
      <div class="f-row two" style="margin-top:10px">
        <button class="mini" style="height:50px" data-act="importPick">استيراد من ملف</button>
        <button class="mini" style="height:50px" data-act="openSnaps">نسخ محفوظة</button>
      </div>
      <div id="snapList"></div>
      <input id="fileIn" type="file" accept=".json,application/json" style="display:none">
      <div class="f-row" style="margin-top:14px">
        <label>أو الصق محتوى نسخة احتياطية</label>
        <textarea id="pasteIn" class="io-box" placeholder='{"app":"masareef", ...}'></textarea>
      </div>
      <div class="f-row two" style="margin-top:10px">
        <button class="mini" style="height:48px" data-act="copyJson">انسخ</button>
        <button class="mini" style="height:48px" data-act="importText">استورد من النص</button>
      </div>

      <div class="divider"></div>
      <div class="card-title">نسخة سحابية على GitHub</div>
      <div class="card-sub">نسخة بتترفع لوحدها على حسابك في GitHub. ترجّعها على أي تليفون، وبقدر أقراها لما تطلب مني. مجانية، ومحتاجة توكن مرة واحدة بس.</div>
      ${cloud.token ? `
        <div class="hint">${cloud.gist ? ('مربوطة' + (S.meta.cloudAt ? ' · آخر رفع: ' + new Date(S.meta.cloudAt).toLocaleString('ar-EG') : '')) : 'التوكن متحفظ — ارفع أول نسخة'}</div>
        ${cloud.bad ? '<div class="hint" style="color:var(--red)">GitHub رفض التوكن. اعمله واحد جديد وصلحه.</div>' : ''}
        <div class="f-row two" style="margin-top:10px">
          <button class="mini green" style="height:48px" data-act="cloudPush">ارفع دلوقتي</button>
          <button class="mini" style="height:48px" data-act="cloudPull">استرجع من السحابة</button>
        </div>
        <button class="mini" style="height:44px;width:100%;margin-top:10px;color:var(--red)" data-act="cloudOff">اقفل النسخة السحابية</button>`
      : `
        <div class="hint">١. افتح <b>github.com/settings/tokens</b> واعمل توكن (classic) بصلاحية <b>gist</b> بس.<br>٢. انسخ التوكن والصقه هنا.<br>٣. اضغط شغّل.</div>
        <div class="f-row" style="margin-top:10px"><input id="tokIn" type="password" placeholder="ghp_..." autocomplete="off" spellcheck="false" style="direction:ltr;text-align:left"></div>
        <button class="mini green" style="height:48px;width:100%" data-act="cloudOn">شغّل</button>`}

      <div class="divider"></div>
      <div class="card-title">تجربة</div>
      <div class="f-row two">
        <button class="mini" style="height:50px" data-act="demo">بيانات تجريبية</button>
        <button class="mini" style="height:50px;color:var(--red)" data-act="clearAll">مسح كل البيانات</button>
      </div>
      <div class="hint">${BUILD}</div>
    </div>`);
  refreshBackup();
}
let B = null;
function openBills() {
  const list = (S.bills || []).slice().sort((a, b) => (a.due < b.due ? -1 : 1));
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="openSettings">${I.back}</button><h3>الفواتير والمستحقات</h3><div class="sp"></div></div>
    <div class="form">
      <div class="card-sub">الفواتير اللي بتتكرر كل شهر بتفضل شغالة، والمرة الواحدة بتختفي بعد ما تدفعها. التذكير بيظهر في الرئيسية يوم الميعاد، من غير إشعارات.</div>
      ${list.length ? list.map(b => `<div class="rep-row">
        <div class="r-name">${esc(b.name)}<div class="small" style="margin-top:2px">${b.repeat === 'once' ? 'مرة واحدة' : 'كل شهر'} · ${b.due}${b.amount ? ' · ' + fmt(b.amount) + ' جنيه' : ''}</div></div>
        <div style="display:flex;gap:6px;flex:0 0 auto">
          <button class="mini" style="height:34px;padding:0 10px;font-size:12.5px" data-act="billEdit" data-id="${esc(b.id)}">تعديل</button>
          <button class="mini" style="height:34px;padding:0 10px;font-size:12.5px;color:var(--red)" data-act="billDel" data-id="${esc(b.id)}">مسح</button>
        </div>
      </div>`).join('') : '<div class="empty">لسه مفيش فواتير</div>'}
      <button class="cta" style="margin-top:14px" data-act="billNew">ضيف فاتورة ${I.plus}</button>
    </div>`);
}
function openBillForm(id) {
  const b = id ? (S.bills || []).filter(x => x.id === id)[0] : null;
  B = b ? Object.assign({}, b) : { id: null, name: '', amount: '', due: ymd(new Date()), repeat: 'monthly', cat: 'bills' };
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="openBills">${I.back}</button><h3>${b ? 'تعديل الفاتورة' : 'فاتورة جديدة'}</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row"><label>الاسم</label><input id="bName" placeholder="مثال: قسط التليفون" value="${esc(B.name)}" maxlength="40"></div>
      <div class="f-row two">
        <div><label>المبلغ (جنيه)</label><input id="bAmount" type="number" inputmode="decimal" placeholder="0" value="${B.amount === '' ? '' : B.amount}"></div>
        <div><label>الميعاد</label><input id="bDue" type="date" value="${esc(B.due)}"></div>
      </div>
      <div class="f-row"><label>التكرار</label><select id="bRepeat">
        <option value="monthly"${B.repeat === 'monthly' ? ' selected' : ''}>كل شهر</option>
        <option value="once"${B.repeat === 'once' ? ' selected' : ''}>مرة واحدة</option>
      </select></div>
      <button class="cta" data-act="billSave">حفظ</button>
      ${b ? `<button class="mini" style="width:100%;margin-top:10px;color:var(--red)" data-act="billDel" data-id="${esc(b.id)}">امسح الفاتورة</button>` : ''}
      <div class="hint">«دفعت» بيسجلها مصروف على تصنيف الفواتير في يوم الدفع.</div>
    </div>`);
}
function saveBill() {
  const name = ($('#bName') || {}).value || '';
  const amount = Number((($('#bAmount') || {}).value) || 0);
  const due = (($('#bDue') || {}).value) || ymd(new Date());
  const repeat = (($('#bRepeat') || {}).value) || 'monthly';
  if (!name.trim()) { toast('اكتب اسم الفاتورة'); return; }
  if (B.id) {
    const b = (S.bills || []).filter(x => x.id === B.id)[0];
    if (b) { b.name = name.trim(); b.amount = amount; b.due = due; b.repeat = repeat; b.snooze = ''; }
    toast('اتعدلت');
  } else {
    S.bills = (S.bills || []).concat([{ id: uid(), name: name.trim(), amount: amount, due: due, repeat: repeat, cat: 'bills', log: [], snooze: '' }]);
    toast('اتضافت');
  }
  save(); openBills();
}
function refreshBackup() {
  const el = $('#bkStatus');
  if (!el) return;
  el.textContent = 'عندك ' + S.tx.length + ' عملية و' + S.debts.length + ' دين. البيانات بتتحفظ على تليفونك في مكانين، وكل يوم بتتعمل نسخة لوحدها.';
  idbKeys().then(keys => {
    const snaps = (keys || []).filter(k => String(k).indexOf('snap:') === 0).sort().reverse();
    const el2 = $('#bkStatus');
    if (!el2 || !snaps.length) return;
    el2.textContent += ' آخر نسخة: ' + snapLabel(snaps[0]) + '.';
  });
}
function snapLabel(k) {
  const s = String(k).replace('snap:', '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const dt = parseYmd(s);
    return dayLabel(s) + ' · ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()];
  }
  return s;
}
async function showSnaps() {
  const el = $('#snapList');
  if (!el) return;
  el.innerHTML = '<div class="hint" style="margin-top:10px">بقرا النسخ…</div>';
  const keys = (await idbKeys() || []).filter(k => String(k).indexOf('snap:') === 0).sort().reverse().slice(0, 10);
  if (!keys.length) { el.innerHTML = '<div class="hint" style="margin-top:10px">مفيش نسخ محفوظة على الجهاز لسه — بتتعمل لوحدها أول ما تسجل أي حاجة.</div>'; return; }
  el.innerHTML = '<div class="hint" style="margin-top:10px">دوس على اليوم اللي عايز ترجّعه:</div>' +
    keys.map(k => `<button class="mini" style="width:100%;height:46px;margin-top:8px" data-act="restoreSnap" data-k="${esc(k)}">${esc(snapLabel(k))}</button>`).join('');
}
async function restoreSnap(k) {
  const raw = await idbGet(k);
  if (!raw) { toast('النسخة دي مش موجودة'); return; }
  let m;
  try { m = migrate(JSON.parse(raw)); } catch (e) { toast('النسخة دي تالفة'); return; }
  if (!(await askConfirm('ترجّع نسخة ' + snapLabel(k) + '؟ (' + m.state.tx.length + ' عملية) — اللي عندك دلوقتي هيتستبدل.'))) return;
  const keep = S.settings.cloud;
  S = m.state;
  if (keep) S.settings.cloud = keep;
  applyCats();
  save(); closeSheet(); render();
  toast('رجعت نسخة ' + snapLabel(k));
}
async function cloudOn() {
  const inp = $('#tokIn');
  const tok = inp ? inp.value.trim() : '';
  if (!/^[A-Za-z0-9_]{20,}$/.test(tok)) { toast('التوكن شكله مش مظبوط'); return; }
  S.settings.cloud = { token: tok, gist: '' };
  save();
  toast('بحاول أرفع أول نسخة…');
  const r = await CLOUD.push();
  if (r.ok) { toast('اترفعت النسخة السحابية'); }
  else { S.settings.cloud.bad = true; save(); toast('GitHub رفض التوكن (' + r.err + ')'); }
  closeSheet(); setTimeout(openSettings, 320);
}
async function cloudPushNow() {
  toast('برفع…');
  const r = await CLOUD.push();
  toast(r.ok ? 'اترفعت' : 'مش عارف أرفع (' + r.err + ')');
  closeSheet(); setTimeout(openSettings, 320);
}
async function cloudPullNow() {
  const r = await CLOUD.pull();
  if (!r.ok) { toast('مش لاقي نسخة (' + r.err + ')'); return; }
  await applyImport(r.text, true);
}
/* سقوف البنود: بتتحفظ جوه settings.catBudgets — زيادة على البيانات القديمة، مش تغيير فيها.
   أي بند مفيهوش سقف بيتعامل زي الأول بالظبط. */
function catCap(id) { const b = S.settings.catBudgets || {}; return Number(b[id]) || 0; }

/* تاريخ السقوف: كل تغيير بيتسجل بتاريخه، والشهر القديم بيتحاسب بسقفه وقتها.
   تخزين زيادة على البيانات القديمة — الشكل والمفتاح زي ما هما. */
function capLog() { return Array.isArray(S.settings.catCapLog) ? S.settings.catCapLog : []; }
function capLogPush(id, v) {
  const log = capLog().slice();
  const mine = log.filter(e => e && e.id === id).sort((a, b) => (a.d < b.d ? -1 : 1));
  const last = mine[mine.length - 1];
  const val = Math.round(Number(v) || 0);
  if (last && Number(last.v) === val) return;
  log.push({ d: ymd(new Date()), id: id, v: val });
  S.settings.catCapLog = log.slice(-500);
}
/* السقف اللي كان ساري في الشهر ده */
function capAt(id, ym) {
  const all = capLog().filter(e => e && e.id === id).sort((a, b) => (a.d < b.d ? -1 : 1));
  if (!all.length) return catCap(id);          /* مفيش تاريخ: بنستخدم الحالي */
  const end = ym + '-31';
  const upto = all.filter(e => String(e.d || '') <= end);
  if (!upto.length) return 0;                  /* السقف اتحدد بعد الشهر ده */
  return Number(upto[upto.length - 1].v) || 0;
}
/* شهور فاتت عدّت سقوفها */
function capHistory(monthsBack) {
  const out = [], cur = ymd(new Date()).slice(0, 7), n = monthsBack || 6;
  for (let i = 1; i <= n; i++) {
    const ym = addMonths(cur, -i), m = ENGINE.month(ym);
    if (!m || !m.spent) continue;
    ENGINE.categories(ym).list.forEach(c => {
      const lim = capAt(c.key, ym);
      if (lim > 0 && c.total > lim) out.push({ ym: ym, name: catOf(c.key).name, over: r2(c.total - lim), total: r2(c.total), lim: lim });
    });
  }
  out.sort((a, b) => (a.ym === b.ym ? b.over - a.over : (a.ym < b.ym ? 1 : -1)));
  return out;
}
function catCapState(id, spent) {
  const lim = catCap(id);
  if (!lim) return null;
  return { lim: lim, left: r2(lim - spent), over: spent > lim, pct: lim ? Math.round((spent / lim) * 100) : 0 };
}
function capCats() {
  const out = [];
  rootsOf().forEach(c => {
    if (c.kind === 'spend') out.push(c);
    childrenOf(c.id).forEach(k => { if (k.kind === 'spend') out.push(k); });
  });
  return out;
}
function openCatCaps() {
  const list = capCats();
  const budget = Number(S.settings.budget) || 0;
  const rows = list.map(c => {
    const lim = catCap(c.id);
    return `<div class="rep-row">
      <div class="r-name">${esc(c.name)}<div class="small" style="margin-top:2px">${lim ? 'سقفه ' + fmt(lim) + ' في الشهر' : 'مفيش سقف'}</div></div>
      <input class="capIn" data-id="${esc(c.id)}" type="number" inputmode="decimal" min="0" step="1"
        placeholder="مفيش سقف" value="${lim ? lim : ''}"
        style="width:110px;flex:0 0 auto;text-align:center">
    </div>`;
  }).join('');
  const sum = list.reduce((a, c) => a + catCap(c.id), 0);
  const over = budget > 0 && sum > budget;
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="settings">${I.back}</button><h3>سقوف البنود</h3><div class="sp"></div></div>
    <div class="form">
      <div class="card-sub">حدد لكل بند أقصى مبلغ تقدر تصرفه فيه في الشهر. اللي تسيبه فاضي = مفيش سقف.</div>
      ${rows || `<div class="empty">مفيش بنود مصاريف</div>`}
      <div class="rep-row" style="border-top:1px solid var(--line);margin-top:8px">
        <div class="r-name">مجموع السقوف</div>
        <div class="r-val"><span class="num">${fmt(sum)}</span></div>
      </div>
      ${budget > 0 ? `<div class="small" style="margin-top:6px">ميزانية الشهر ${fmt(budget)} — ${over
        ? `<b style="color:var(--red)">السقوف أكتر من الميزانية بـ${fmt(sum - budget)}</b>`
        : `فاضل ${fmt(budget - sum)} من غير سقوف`}</div>`
        : `<div class="small" style="margin-top:6px">مفيش ميزانية شهرية محددة — تقدر تحددها من الإعدادات وتشوف السقوف بتوافقها ولا لأ.</div>`}
      <button class="cta" style="margin-top:16px" data-act="capSave">حفظ السقوف</button>
      <div class="hint">السقف بيتطبق على الشهر الحالي والشهور الجاية، ومش بيغيّر أي عملية مسجلة.</div>
    </div>`);
}
function saveCatCaps() {
  const ins = ROOT.querySelectorAll('.capIn');
  const obj = {};
  ins.forEach(el => {
    const id = el.getAttribute('data-id');
    const v = Number(String(el.value || '').replace(/[^\d.]/g, ''));
    if (id && v > 0) obj[id] = Math.round(v);
  });
  const oldCaps = S.settings.catBudgets || {};
  const ids = Object.keys(Object.assign({}, oldCaps, obj));
  ids.forEach(id => {
    const before = Number(oldCaps[id]) || 0, after = Number(obj[id]) || 0;
    if (before !== after) capLogPush(id, after);
  });
  S.settings.catBudgets = obj;
  save();
  toast(Object.keys(obj).length ? 'اتحفظت السقوف' : 'مفيش سقوف محددة');
  openCats();
}
function openCats() {
  const rows = [];
  rootsOf().forEach(c => {
    rows.push(catMgrRow(c, false));
    childrenOf(c.id).forEach(k => rows.push(catMgrRow(k, true)));
  });
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="openSettings">${I.back}</button><h3>التصنيفات</h3><div class="sp"></div></div>
    <div class="form">
      <div class="card-sub">تصنيفاتك انت. غيّر الاسم في أي وقت — العمليات المسجلة بتفضل مكانها. لو مسحت تصنيف عليه عمليات، هنسألك تنقلهم فين.</div>
      ${rows.join('')}
      <button class="mini" style="width:100%;height:46px;margin-top:14px" data-act="openCatCaps">سقوف البنود (اختياري)</button>
      <button class="cta" style="margin-top:12px" data-act="catNew">تصنيف جديد ${I.plus}</button>
      <div class="hint">عايز تصنيف جوه تصنيف؟ دوس «+ فرعي» جنب التصنيف الكبير.</div>
    </div>`);
}
function catMgrRow(c, isChild) {
  const used = S.tx.filter(t => t.c === c.id).length;
  const kids = childrenOf(c.id).length;
  return `<div class="rep-row" style="${isChild ? 'padding-inline-start:20px' : ''}">
    <div class="r-name">${esc(c.name)}${c.kind === 'money' ? ' <span class="tag" style="font-size:11px">علاقة فلوس</span>' : ''}${c.kind === 'income' ? ' <span class="tag" style="font-size:11px">دخل</span>' : ''}${c.kind === 'debt' ? ' <span class="tag" style="font-size:11px">ديون</span>' : ''}
      <div class="small" style="margin-top:2px">${used ? pl(used, 'عملية', 'عمليتين', 'عمليات', 'عملية') : 'مفيش عمليات'}${kids ? ' · ' + kids + ' فرعي' : ''}</div></div>
    <div style="display:flex;gap:6px;flex:0 0 auto">
      ${!isChild ? `<button class="mini" style="height:34px;padding:0 10px;font-size:12.5px;white-space:nowrap" data-act="catAddSub" data-id="${esc(c.id)}">+ فرعي</button>` : ''}
      <button class="mini" style="height:34px;padding:0 10px;font-size:12.5px;white-space:nowrap" data-act="catEdit" data-id="${esc(c.id)}">تعديل</button>
      <button class="mini" style="height:34px;padding:0 10px;font-size:12.5px;color:var(--red);white-space:nowrap" data-act="catDelete" data-id="${esc(c.id)}">مسح</button>
    </div>
  </div>`;
}
function openCatForm(id, parent) {
  const c = id ? catOf(id) : null;
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="openCats">${I.back}</button><h3>${c ? 'تعديل التصنيف' : 'تصنيف جديد'}</h3><div class="sp"></div></div>
    <div class="form">
      <div class="f-row"><label>الاسم</label><input id="catName" value="${c ? esc(c.name) : ''}" placeholder="مثال: تشطيبات كهرباء" maxlength="24"></div>
      ${c ? '' : `<div class="f-row"><label>النوع</label><select id="catKind">
        <option value="spend">مصروف — بيتحسب في إجمالي مصاريفك</option>
        <option value="money">علاقة فلوس (سلف/دين/تحويل) — مش مصروف</option>
        <option value="debt">قسط/دين — بيتحسب لوحده ومش من المصروف</option>
        <option value="income">دخل</option>
      </select></div>`}
      ${parent ? `<div class="hint">هيتضاف تحت «${esc(catOf(parent).name)}».</div>` : ''}
      <button class="cta" data-act="catSave" data-id="${id ? esc(id) : ''}" data-parent="${parent ? esc(parent) : ''}">حفظ</button>
      ${c ? `<button class="mini" style="width:100%;height:46px;margin-top:12px;color:var(--red)" data-act="catDelete" data-id="${esc(c.id)}">امسح التصنيف</button>` : ''}
    </div>`);
}
function catSave(id, parent) {
  const nameEl = $('#catName');
  const name = nameEl ? nameEl.value.trim() : '';
  if (!name) { toast('اكتب اسم للتصنيف'); return; }
  const kindEl = $('#catKind');
  const list = CATS.map(c => Object.assign({}, c));
  if (id) {
    const c = list.filter(x => x.id === id)[0];
    if (c) { c.name = name; if (kindEl) c.kind = kindEl.value; }
  } else {
    list.push({
      id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1000),
      name: name, kind: kindEl ? kindEl.value : 'spend', icon: 'person', parent: parent || null
    });
  }
  S.settings.cats = list;
  applyCats(); save(); openCats();
  toast('اتحفظ');
}
async function catDelete(id) {
  const c = catOf(id);
  const kids = childrenOf(id);
  const used = S.tx.filter(t => t.c === id).length;
  if (kids.length) { toast('تحته ' + kids.length + ' تصنيف فرعي — امسحهم أو غيّر مكانهم الأول'); return; }
  if (!used) {
    if (!(await askConfirm('تمسح تصنيف «' + c.name + '»؟'))) return;
    S.settings.cats = CATS.filter(x => x.id !== id).map(x => Object.assign({}, x));
    applyCats(); save(); openCats();
    toast('اتمسح');
    return;
  }
  openCatMove(id, used);
}
function openCatMove(id, used) {
  const targets = CATS.filter(c => c.id !== id && c.kind !== 'income');
  openSheet(`
    <div class="sheet-head"><button class="x" data-act="openCats">${I.back}</button><h3>انقل العمليات</h3><div class="sp"></div></div>
    <div class="form">
      <div class="card-sub">تصنيف «${esc(catOf(id).name)}» عليه ${pl(used, 'عملية', 'عمليتين', 'عمليات', 'عملية')}. مش هيمسح وعملياته تضيع — اختار تصنيف تنقلهم عليه:</div>
      ${targets.map(t => `<button class="mini" style="width:100%;height:46px;margin-top:8px" data-act="catMoveTo" data-from="${esc(id)}" data-to="${esc(t.id)}">${esc(t.name)}</button>`).join('')}
    </div>`);
}
function catMoveTo(from, to) {
  let n = 0;
  const kind = catKindOf(to);
  S.tx.forEach(t => { if (t.c === from) { t.c = to; t.tk = kind; n++; } });
  S.settings.cats = CATS.filter(x => x.id !== from).map(x => Object.assign({}, x));
  applyCats(); save(); openCats();
  toast('اتنقلت ' + n + ' عملية واتمسح التصنيف');
}

function saveBudget() {
  const v = Number($('#budgetIn').value) || 0;
  S.settings.budget = v > 0 ? v : 0;
  save(); closeSheet(); render(); toast(v > 0 ? 'اتحفظت الميزانية' : 'اتشالت الميزانية');
}
function exportData(share) {
  const text = JSON.stringify(backupPayload(true), null, 2);
  const name = 'masareef-' + ymd(new Date()) + '.json';
  if (share && navigator.canShare) {
    try {
      const file = new File([text], name, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'نسخة مصاريفي' }).then(() => toast('اتبعتت')).catch(() => {});
        return;
      }
    } catch (e) {}
  }
  if (OPTS.isViewer) {
    const ta0 = $('#pasteIn');
    if (ta0) { ta0.value = text; ta0.select(); }
    toast('الملف جاهز تحت — انسخه واحفظه في مكان آمن');
    return;
  }
  try {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('اتنزل الملف — دوّر عليه في Files');
  } catch (e) {
    toast('مش قادر أنزّل الملف. انسخ النص من الإعدادات.');
  }
  const ta = $('#pasteIn');
  if (ta) { ta.value = text; ta.select && ta.select(); }
}
async function applyImport(text, fromCloud) {
  let d;
  try { d = JSON.parse(text); } catch (e) { toast('الملف مش JSON صالح'); return; }
  if (!d || typeof d !== 'object') { toast('الملف مش مفهوم'); return; }
  const m = migrate(d);
  if (!m.state.tx.length && !m.state.debts.length) { toast('الملف مافيهوش عمليات'); return; }
  const msg = (fromCloud ? 'النسخة السحابية فيها ' : 'الاستيراد هيستبدل كل البيانات الحالية (' + S.tx.length + ' عملية) بـ')
    + pl(m.state.tx.length, 'عملية', 'عمليتين', 'عمليات', 'عملية') + (m.state.debts.length ? ' و' + pl(m.state.debts.length, 'دين', 'دينين', 'ديون', 'دين') : '') + '. تكمل؟';
  if (!(await askConfirm(msg))) return;
  const keep = S.settings.cloud;
  S = m.state;
  if (keep) S.settings.cloud = keep;
  applyCats();
  if (S.ctx) CTX = S.ctx;
  save(); closeSheet(); render();
  toast('اتستوردت ' + S.tx.length + ' عملية و' + S.debts.length + ' دين');
}
function demoData() {
  const today = new Date();
  const ym = ymd(today).slice(0, 7), prev = addMonths(ym, -1), prev2 = addMonths(ym, -2);
  const dIn = (ymv, day) => { const [y, m] = ymv.split('-').map(Number); const last = new Date(y, m, 0).getDate(); return ymv + '-' + pad(Math.min(day, last)); };
  const rows = [
    [ym, 2, 'out', 45, 'personal', 'قهوة'], [ym, 3, 'out', 620, 'food', 'سوبر ماركت'], [ym, 4, 'out', 350, 'transport', 'بنزين'],
    [ym, 6, 'out', 180, 'food', 'عشاء بره'], [ym, 8, 'in', 9500, 'income', 'المرتب'], [ym, 9, 'out', 2400, 'bills', 'إيجار'],
    [ym, 10, 'out', 430, 'bills', 'كهربا'], [ym, 11, 'out', 700, 'debt', 'قسط التليفون'], [ym, 13, 'out', 260, 'transport', 'أوبر'],
    [ym, 15, 'out', 520, 'food', 'سوبر ماركت'], [ym, 17, 'out', 300, 'personal', 'هدوم'], [ym, 19, 'out', 90, 'personal', 'قهوة'],
    [prev, 2, 'out', 40, 'personal', 'قهوة'], [prev, 3, 'out', 580, 'food', 'سوبر ماركت'], [prev, 5, 'out', 340, 'transport', 'بنزين'],
    [prev, 8, 'in', 9500, 'income', 'المرتب'], [prev, 9, 'out', 2400, 'bills', 'إيجار'], [prev, 10, 'out', 400, 'bills', 'كهربا'],
    [prev, 11, 'out', 700, 'debt', 'قسط التليفون'], [prev, 14, 'out', 410, 'food', 'عشاء بره'], [prev, 18, 'out', 210, 'transport', 'أوبر'],
    [prev, 22, 'out', 95, 'personal', 'قهوة'],
    [prev2, 3, 'out', 560, 'food', 'سوبر ماركت'], [prev2, 8, 'in', 9000, 'income', 'المرتب'], [prev2, 9, 'out', 2400, 'bills', 'إيجار'],
    [prev2, 11, 'out', 700, 'debt', 'قسط التليفون'], [prev2, 16, 'out', 330, 'transport', 'بنزين'], [prev2, 21, 'out', 85, 'personal', 'قهوة']
  ];
  const base = Date.now();
  rows.forEach((r, i) => {
    S.tx.push({ id: uid() + i, t: r[2], a: r[3], c: r[4], n: r[5], d: dIn(r[0], r[1]), ts: base - i * 1000 });
  });
  S.debts.push(
    { id: uid() + 'd1', k: 'owe', name: 'قرض التليفون', total: 5600, installment: 700, rate: 0, start: dIn(prev2, 11), pays: [{ d: dIn(prev2, 11), a: 700 }, { d: dIn(prev, 11), a: 700 }] },
    { id: uid() + 'd2', k: 'owe', name: 'قرض العربية', total: 18000, installment: 1500, rate: 0, start: dIn(prev, 5), pays: [{ d: dIn(prev, 5), a: 1500 }] },
    { id: uid() + 'd3', k: 'owed', name: 'سلفة لأحمد', total: 900, installment: 300, rate: 0, start: dIn(ym, 6), pays: [] }
  );
  if (!S.settings.budget) S.settings.budget = 12000;
  save(); closeSheet(); R.view = 'home'; render();
  toast('اتضافت بيانات تجريبية — امسحها من الإعدادات في أي وقت');
}

/* ============ اسأل: بوت مصري على أرقامك ============ */
const MONTHS_N = MONTHS.map(m => norm0(m));
function norm0(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/[؟?،,!.؛;:]/g, ' ')
    .replace(/([ء-ي])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
function extractAmount(t) {
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(الف|مليون|k)?/);
  if (!m) return null;
  let v = parseFloat(String(m[1]).replace(',', '.'));
  if (!isFinite(v)) return null;
  if (m[2] === 'الف' || m[2] === 'k') v *= 1000;
  if (m[2] === 'مليون') v *= 1000000;
  return v;
}
const CAT_WORDS = {
  food: ['اكل', 'مطعم', 'مطاعم', 'طلبات', 'سوبر ماركت', 'بقاله', 'فطار', 'غدا', 'عشا', 'اكل بره', 'وجبات', 'سناك'],
  transport: ['مواصلات', 'بنزين', 'اوبر', 'تاكسي', 'ميكروباص', 'مترو', 'اتوبيس', 'سواق', 'توصيله'],
  home: ['بيت', 'ايجار', 'اثاث', 'صيانه', 'شقه', 'ادوات'],
  bills: ['فواتير', 'فاتوره', 'كهربا', 'كهرباء', 'ميه', 'غاز', 'نت', 'انترنت', 'تليفون', 'اشتراك'],
  personal: ['شخصي', 'هدوم', 'لبس', 'حلاق', 'قهوه', 'خروجه', 'ترفيه', 'ادويه', 'قهاوي'],
  debt: ['ديون', 'قسط', 'اقساط', 'دين']
};
function catWord(t) {
  const keys = Object.keys(CAT_WORDS);
  let best = null, len = 0;
  for (let i = 0; i < keys.length; i++) {
    CAT_WORDS[keys[i]].forEach(w => { if (w.length > len && t.indexOf(w) >= 0) { len = w.length; best = w; } });
  }
  return best;
}
function catFromText(t) {
  const w = catWord(t);
  if (!w) return null;
  const keys = Object.keys(CAT_WORDS);
  for (let i = 0; i < keys.length; i++) if (CAT_WORDS[keys[i]].indexOf(w) >= 0) return keys[i];
  return null;
}
function scopeFromText(t) {
  const now = new Date(), cur = ymd(now).slice(0, 7);
  if (has(t, ['الشهر اللي فات', 'الشهر الماضي', 'شهر اللي فات', 'الشهرالسابق', 'الشهر الي فات'])) return { kind: 'm', ym: addMonths(cur, -1), label: 'الشهر اللي فات', named: true };
  if (has(t, ['اخر 3 شهور', 'اخر تلات شهور', 'تلات شهور', '3 شهور', 'ثلاث شهور', 'اخر 3'])) return { kind: 'r', months: 3, label: 'آخر 3 شهور', named: true };
  if (has(t, ['السنه دي', 'السنه', 'هذا العام', 'العام ده'])) return { kind: 'y', label: 'السنة دي', named: true };
  for (let i = 0; i < MONTHS_N.length; i++) {
    if (t.indexOf(MONTHS_N[i]) >= 0) {
      let ym = cur.slice(0, 4) + '-' + pad(i + 1);
      if (ym > cur) ym = (Number(cur.slice(0, 4)) - 1) + '-' + pad(i + 1);
      return { kind: 'm', ym: ym, label: MONTHS[i], named: true };
    }
  }
  return { kind: 'm', ym: cur, label: 'الشهر ده', named: false };
}
function spentInScope(sc) {
  if (sc.kind === 'm') return spentOf(sc.ym);
  const now = new Date();
  if (sc.kind === 'r') {
    let s = 0;
    for (let i = 0; i < sc.months; i++) s += spentOf(addMonths(ymd(now).slice(0, 7), -i));
    return s;
  }
  return S.tx.filter(t => isSpend(t) && t.d.slice(0, 4) === String(now.getFullYear())).reduce((a, t) => a + t.a, 0);
}
function incomeInScope(sc) {
  if (sc.kind === 'm') return incomeOf(sc.ym);
  const now = new Date();
  if (sc.kind === 'r') {
    let s = 0;
    for (let i = 0; i < sc.months; i++) s += incomeOf(addMonths(ymd(now).slice(0, 7), -i));
    return s;
  }
  return S.tx.filter(t => t.t === 'in' && t.d.slice(0, 4) === String(now.getFullYear())).reduce((a, t) => a + t.a, 0);
}
function catTotalInScope(catKey, sc) {
  const pick = t => isSpend(t) && t.c === catKey;
  if (sc.kind === 'm') return txOfMonth(sc.ym).filter(pick).reduce((a, t) => a + t.a, 0);
  const now = new Date();
  if (sc.kind === 'r') {
    let s = 0;
    for (let i = 0; i < sc.months; i++) s += txOfMonth(addMonths(ymd(now).slice(0, 7), -i)).filter(pick).reduce((a, t) => a + t.a, 0);
    return s;
  }
  return S.tx.filter(t => pick(t) && t.d.slice(0, 4) === String(now.getFullYear())).reduce((a, t) => a + t.a, 0);
}
function pick2(list) { return list[Math.floor(Math.random() * list.length)]; }
function nextDueDate(d) {
  const last = debtLastPay(d);
  const base = last ? parseYmd(last) : parseYmd(d.start || ymd(new Date()));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let m = new Date(base.getFullYear(), base.getMonth() + 1, Math.min(base.getDate(), 28));
  let guard = 0;
  while (m < today && guard++ < 60) m = new Date(m.getFullYear(), m.getMonth() + 1, Math.min(base.getDate(), 28));
  return m;
}
function botDebts() {
  const owe = S.debts.filter(d => (d.k || 'owe') === 'owe' && debtRem(d) > 0);
  if (!owe.length) return 'مفيش ديون عليّا مسجلة — تمام كده 👌';
  const total = owe.reduce((a, d) => a + debtRem(d), 0);
  const next = owe.slice().sort((a, b) => nextDueDate(a) - nextDueDate(b))[0];
  const due = nextDueDate(next);
  const finishes = owe.map(d => debtFinish(d)).filter(f => f.months != null);
  const lastOne = finishes.sort((a, b) => b.months - a.months)[0];
  const parts = [];
  parts.push('عليك ' + fmt(total) + ' جنيه في ' + owe.length + (owe.length === 1 ? ' دين' : ' ديون') + '.');
  parts.push('أقرب قسط ' + next.name + ' ' + fmt(next.installment || 0) + ' يوم ' + due.getDate() + ' ' + MONTHS[due.getMonth()] + '.');
  if (lastOne) parts.push('وآخر دين هيخلص ' + lastOne.label.replace('هتخلص ', '') + '.');
  return parts.join(' ');
}
function botOwed() {
  const owed = S.debts.filter(d => d.k === 'owed' && debtRem(d) > 0);
  if (!owed.length) return 'مفيش حد مديونلك بحاجة مسجلة.';
  const total = owed.reduce((a, d) => a + debtRem(d), 0);
  return 'ليك عند الناس ' + fmt(total) + ' جنيه: ' + owed.map(d => d.name + ' ' + fmt(debtRem(d))).join('، ') + '.';
}
function botCanBuy(amount) {
  const now = new Date(), ym = ymd(now).slice(0, 7);
  let inc = incomeOf(ym), sp = spentOf(ym);
  const av = averages();
  if (!inc && av.avgIncome) { inc = Math.round(av.avgIncome); sp = Math.round(av.avgExpense); }
  if (!inc) return 'لسه محتاج بيانات أكتر — سجل دخلك ومصروفك شهر على الأقل وأنا أحسبها ليك.';
  const surplus = inc - sp;
  if (surplus <= 0) return 'دخلك الشهر ده ' + fmt(inc) + ' ومصروفك ' + fmt(sp) + ' — مفيش فايض، فمش هينفع تشتريها غير لو قللت مصروفك.';
  if (amount <= surplus * 0.6) return 'تقدر عادي. دخلك ' + fmt(inc) + ' ومصروفك ' + fmt(sp) + '، فايضك ' + fmt(surplus) + ' — هيفضل معاك ' + fmt(surplus - amount) + '.';
  if (amount <= surplus) return 'تقدر، بس هياخد معظم فايضك. فايضك ' + fmt(surplus) + ' وهيفضل معاك ' + fmt(surplus - amount) + ' بس.';
  const inst = Math.ceil(amount / 12);
  const left = surplus - inst;
  if (left > 0) {
    return 'دخلك الشهر ده ' + fmt(inc) + ' ومصروفك ' + fmt(sp) + '. كاش هيضغط الشهر. لو قسط ' + fmt(inst) + '، هيفضلك ' + fmt(left) + ' — تقدر بس مش هتوفر.';
  }
  return 'دخلك ' + fmt(inc) + ' ومصروفك ' + fmt(sp) + '، فايضك ' + fmt(surplus) + '. حتى بالقسط (' + fmt(inst) + ') مش هينفع — لازم تقلل مصروفك الأول.';
}
function botCategory(catKey, sc, word) {
  if (word) {
    const so = ENGINE.spendOn(word, sc.kind === 'm' ? sc.ym : null);
    if (so.matchedBy === 'note' && so.count) {
      return 'صرفت على «' + word + '» ' + fmt(so.total) + ' جنيه في ' + sc.label + ' (' + so.count + ' مرة). ده كله داخل في تصنيف ' + catOf(catKey).name + '، والتصنيف كله ' + fmt(catTotalInScope(catKey, sc)) + '.';
    }
  }
  const v = catTotalInScope(catKey, sc);
  const total = spentInScope(sc);
  const name = catOf(catKey).name;
  if (!v) return 'مسجلتش مصاريف ' + name + ' في ' + sc.label + '.';
  const pct = total ? Math.round(v / total * 100) : 0;
  let s = '';
  if (word && norm0(word) !== norm0(name)) s += '«' + word + '» داخلة في تصنيف ' + name + '. ';
  s += 'صرفت على ' + name + ' ' + fmt(v) + ' جنيه في ' + sc.label + ' — ' + pct + '% من مصروفك.';
  if (sc.kind === 'm') {
    const avg = catAvg(catKey, sc.ym, 3);
    if (avg != null && avg > 0) {
      s += v > avg * 1.15 ? ' ده أعلى من متوسطك في آخر 3 شهور (' + fmt(Math.round(avg)) + ').'
        : v < avg * 0.85 ? ' ده أقل من متوسطك في آخر 3 شهور (' + fmt(Math.round(avg)) + ').'
        : ' ده قريب من متوسطك في آخر 3 شهور (' + fmt(Math.round(avg)) + ').';
    }
  }
  if (sc.kind === 'm') {
    const prev = addMonths(sc.ym, -1), pv = monthCats(prev)[catKey] || 0;
    if (pv > 0) {
      const d = v - pv;
      s += d > 0 ? ' الشهر اللي فات كان ' + fmt(pv) + '، يعني زاد ' + fmt(d) + '.' : (d < 0 ? ' الشهر اللي فات كان ' + fmt(pv) + '، يعني قل ' + fmt(-d) + '.' : ' زي الشهر اللي فات بالظبط.');
    }
  }
  return s;
}
function botTopCats(sc) {
  const total = spentInScope(sc);
  if (!total) return 'مفيش مصاريف مسجلة في ' + sc.label + '.';
  const rows = CATS.map(c => ({ c: c.name, v: catTotalInScope(c.k, sc) })).filter(r => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
  return 'أكتر حاجة بتصرف عليها في ' + sc.label + ': ' + rows.map(r => r.c + ' ' + fmt(r.v) + ' (' + Math.round(r.v / total * 100) + '%)').join('، وبعدها ') + '.';
}
function botSavings(catKey, sc) {
  const now = new Date(), ym = ymd(now).slice(0, 7);
  const inc = incomeOf(ym), sp = spentOf(ym);
  if (!sp) return 'محتاج بيانات أكتر — سجل مصاريفك الأول وأنا أقولك توفر إزاي.';
  if (catKey) {
    const cv = catTotalInScope(catKey, sc || { kind: 'm', ym: ym, label: 'الشهر ده' });
    const nm = catOf(catKey).name;
    if (!cv) return 'مسجلتش مصاريف ' + nm + ' عشان أحسبلك توفر منها.';
    const sv = Math.round(cv * 0.1);
    return 'صرفت على ' + nm + ' ' + fmt(cv) + ' في الشهر ده. لو قللته 10% بس توفر ' + fmt(sv) + ' في الشهر، يعني ' + fmt(sv * 12) + ' في السنة.';
  }
  const surplus = inc - sp;
  const rows = CATS.map(c => ({ k: c.k, name: c.name, v: monthCats(ym)[c.k] || 0 })).filter(r => r.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
  const ten = rows.reduce((a, r) => a + r.v * 0.1, 0);
  let s = '';
  if (inc > 0) s += surplus > 0 ? 'فايضك الشهر ده ' + fmt(surplus) + ' جنيه. ' : 'مصروفك أكبر من دخلك بـ' + fmt(-surplus) + '. ';
  s += 'أكبر بنودك: ' + rows.map(r => r.name + ' ' + fmt(r.v)).join('، ') + '.';
  s += ' لو قللتهم 10% بس توفر ' + fmt(Math.round(ten)) + ' في الشهر، يعني ' + fmt(Math.round(ten * 12)) + ' في السنة.';
  return s;
}
function botRemaining(sc) {
  const sp = spentInScope(sc), inc = incomeInScope(sc), budget = Number(S.settings.budget) || 0;
  const now = new Date();
  const isCur = sc.kind === 'm' && sc.ym === ymd(now).slice(0, 7);
  if (budget > 0 && isCur) {
    const rest = budget - sp;
    const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
    if (rest >= 0) return 'فاضل من ميزانيتك ' + fmt(rest) + ' جنيه في ' + sc.label + '، يعني ' + fmt(Math.round(rest / daysLeft)) + ' في اليوم لآخر الشهر.';
    return 'مفيش فاضل — عديت ميزانيتك بـ' + fmt(-rest) + ' جنيه.';
  }
  if (inc > 0) {
    const net = inc - sp;
    if (net >= 0) return 'معاك ' + fmt(net) + ' جنيه فاضلين في ' + sc.label + '، من دخل ' + fmt(inc) + ' بعد مصاريف ' + fmt(sp) + '.';
    return 'مصاريفك في ' + sc.label + ' عدّت دخلك بـ' + fmt(-net) + ' جنيه.';
  }
  return 'مسجلتش دخل ولا ميزانية في ' + sc.label + '، فمش قادر أحسب الفاضل. سجّل دخلك أو حدد ميزانية الأول.';
}
function botSummary(sc) {
  const sp = spentInScope(sc), inc = incomeInScope(sc);
  const budget = Number(S.settings.budget) || 0;
  let s = 'صرفت ' + fmt(sp) + ' في ' + sc.label;
  if (inc > 0) s += inc >= sp ? ' ودخلك ' + fmt(inc) + ' — الصافي ' + fmt(inc - sp) : ' ودخلك ' + fmt(inc) + ' — يعني مصروفك أكتر من دخلك بـ' + fmt(sp - inc);
  s += '.';
  if (budget > 0 && sc.kind === 'm' && sc.ym === ymd(new Date()).slice(0, 7)) {
    const rest = budget - sp;
    const daysLeft = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate() + 1;
    s += rest >= 0 ? ' فاضل من ميزانيتك ' + fmt(rest) + ' يعني ' + fmt(Math.round(rest / daysLeft)) + ' في اليوم لآخر الشهر.' : ' وعديت ميزانيتك بـ' + fmt(-rest) + '.';
  }
  return s;
}
function botBudget() {
  const budget = Number(S.settings.budget) || 0;
  if (!budget) return 'محددتش ميزانية لسه. افتح الإعدادات من الترس فوق واكتب ميزانية الشهر، وأنا أتابعها معاك.';
  const now = new Date(), ym = ymd(now).slice(0, 7), sp = spentOf(ym);
  const rest = budget - sp;
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  if (rest < 0) return 'ميزانيتك ' + fmt(budget) + ' وصرفت ' + fmt(sp) + ' — عديت بـ' + fmt(-rest) + ' جنيه ولسه ' + daysLeft + ' يوم.';
  return 'ميزانيتك ' + fmt(budget) + '، صرفت ' + fmt(sp) + ' (' + Math.round(sp / budget * 100) + '%)، فاضل ' + fmt(rest) + ' يعني ' + fmt(Math.round(rest / daysLeft)) + ' في اليوم لآخر الشهر.';
}
function botFixed() {
  const rec = recurringItems();
  if (!rec.length) return 'لسه مفيش مصاريف بتتكرر — لما تسجل نفس الحاجة شهرين على الأقل هتظهر هنا.';
  const total = rec.reduce((a, r) => a + r.amount, 0);
  return 'عندك ' + rec.length + ' مصاريف ثابتة بـ' + fmt(total) + ' في الشهر: ' + rec.map(r => r.label + ' ' + fmt(r.amount)).join('، ') + '.';
}
function botLargest(sc) {
  const ym = sc && sc.kind === 'm' ? sc.ym : ymd(new Date()).slice(0, 7);
  const rows = ENGINE.largest(ym, 5);
  if (!rows.length) return 'مفيش مصاريف مسجلة في ' + monthLabel(ym) + '.';
  return 'أكبر ' + rows.length + ' مصاريف في ' + monthLabel(ym) + ': ' + rows.map((r, i) => (i + 1) + ') ' + r.name + ' ' + fmt(r.amount) + ' (' + dayLabel(r.date) + ')').join('، ') + '.';
}
function botLastSpend(c) {
  const term = c.word || (c.cat ? catOf(c.cat).name : '');
  if (!term) return 'على إيه بالظبط؟ اكتبلي: «آخر مرة صرفت على القهوة امتى؟»';
  const r = ENGINE.lastOn(term);
  if (!r) return 'مفيش مصروف مسجل باسم «' + term + '» — لو لسه مسجلتوش، سجله وأنا أتابعه.';
  const extra = norm0(r.name) !== norm0(term) ? ' — ' + r.name : '';
  return 'آخر مرة صرفت على «' + term + '» كانت ' + dayLabel(r.date) + ' (' + r.date + ') بـ' + fmt(r.amount) + ' جنيه' + extra + '.';
}
function botHelp() {
  return 'مش فاهم قصدك. جرب تقولي: «باقي عليا ديون قد إيه؟» ولا «أقدر أشتري حاجة بـ5000؟» ولا «صرفت كام على الأكل الشهر ده؟»';
}
function rxOf(p) {
  const parts = norm0(p).split(' ').filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(parts.join('\\s*'));
}
function has(t, list) {
  for (let i = 0; i < list.length; i++) if (rxOf(list[i]).test(t)) return list[i];
  return null;
}
const P = {
  greet: ['ازيك', 'ازيك يا', 'اهلا', 'اهلا بيك', 'سلام', 'سلام عليكم', 'صباح الخير', 'مساء الخير', 'مرحبا', 'هاي', 'هلا', 'هاي يا', 'صباحو', 'اخبارك', 'اخبارك ايه'],
  owed: ['فلوسي اللي عند', 'مأخد مني', 'خد مني فلوس', 'عند مين فلوسي', 'مين معاه فلوسي', 'ليا فلوس', 'ليك فلوس', 'فلوس عند', 'مديونلي', 'مديونالي', 'مديون ليا', 'حد مديون', 'ليك عند', 'ليا عند', 'فلوسي عند', 'عليه فلوس', 'فلوس ليا', 'هيرجعلي', 'هيرجع لي', 'الناس اللي مديونالي', 'مين مديون'],
  budget: ['ميزانيه', 'ميزانيتي', 'الميزانيه', 'ميزانيتى', 'ميزانيه الشهر'],
  fixed: ['متكرره', 'المصاريف المتكرره', 'المصاريف الثابته', 'الحاجات اللي بتتكرر', 'مصاريف ثابته', 'مصاريف متكرره', 'بتتكرر', 'بيتكرر', 'الحاجات الثابته', 'مصروف ثابت', 'حاجه ثابته', 'الثابته'],
  savings: ['اوفر', 'هوفر', 'اوفر ازاي', 'ازاي اوفر', 'توفير', 'احوش', 'اقلل مصروفي', 'اقلل مصاريفي', 'اوفر كام', 'اوفر منين', 'اوفر فلوس', 'اوفر في الشهر'],
  topCats: ['بتروح فين', 'بتروح على ايه', 'بياكل فلوسي', 'راحت فلوسي', 'فلوسي راحت فين', 'اكبر مصاريف', 'اكتر حاجه', 'اكتر حاجه بصرف', 'اكبر بند', 'اكتر بند', 'اكبر مصروف', 'اكتر مصروف', 'بصرف في ايه', 'بصرف على ايه', 'فين بصرف', 'على ايه بصرف', 'مصاريفي رايحه فين', 'بصرف كتير في ايه', 'اكتر حاجه بتاكل فلوسي'],
  debts: ['ديون', 'دين', 'اقساط', 'قسط', 'عليا', 'متبقي عليا', 'باقي عليا', 'فاضل عليا', 'لسه عليا', 'هخلص', 'مديون', 'ديونى'],
  canBuy: ['ادفع', 'هقدر', 'هيأثر', 'هياثر', 'يأثر', 'هتفرق', 'لو جبت', 'اقدر اشتري', 'ينفع اشتري', 'ممكن اشتري', 'هشتري', 'اجيب', 'اشتري', 'اقدر اجيب', 'ينفع اجيب', 'معايا اشتري', 'اقدر اقسط', 'اقدر على قسط', 'هينفع اجيب', 'اقدر علي', 'ينفع اجيب', 'هقدر اشتري', 'اقدر جيب'],
  money: ['كام', 'قد ايه', 'كتير', 'زاد', 'قل', 'مصروف', 'صرفت', 'بصرف', 'خد', 'وصل', 'كلف', 'بكام', 'اد ايه'],
  remaining: ['الباقي معايا', 'الباقي كام', 'باقي معايا', 'باقي كام', 'معايا كام', 'اللي فاضل', 'اللي باقي', 'فاضل كام', 'باقيلي كام', 'باقيلي'],
  summary: ['عملت ايه في فلوسي', 'دخل', 'خرج', 'المصاريف', 'صرفت', 'مصروفي', 'مصاريفي', 'دخلي', 'حالتي', 'ملخص', 'الشهر عامل', 'كام في الشهر', 'مصاريف الشهر', 'فاضل معايا', 'تقرير', 'مجموع مصاريفي', 'اد ايه صرفت', 'اوضاعي'],
  lastSpend: ['اخر مره', 'اخر مرة', 'امتي صرفت', 'امتى صرفت', 'اخر مره صرفت', 'اخر مرة صرفت', 'اخر تاريخ', 'صرفت امتي', 'صرفت امتى', 'امتي اخر مره', 'امتى اخر مره', 'اخر مره اشتريت', 'اخر مرة اشتريت'],
  largest: ['اغلي مصاريف', 'اغلى مصاريف', 'اكبر 5', 'اكبر خمسه', 'اكبر خمسة', 'اغلي 5', 'اغلى 5', 'اكبر عمليات', 'اغلي عمليات', 'اغلى عمليات']
};
Object.keys(P).forEach(k => { P[k] = P[k].map(norm0); });
Object.keys(CAT_WORDS).forEach(k => { CAT_WORDS[k] = CAT_WORDS[k].map(norm0); });
/* ============ ذاكرة المحادثة ============ */
let CTX = { intent: null, cat: null, scope: null, amount: null };
function botDebtPay(amount) {
  const owe = S.debts.filter(d => (d.k || 'owe') === 'owe' && debtRem(d) > 0);
  if (!owe.length) return 'مفيش ديون عليّا مسجلة، فمفيش حاجة تتسدد.';
  const total = owe.reduce((a, d) => a + debtRem(d), 0);
  const after = Math.max(0, total - amount);
  const target = owe.slice().sort((a, b) => nextDueDate(a) - nextDueDate(b))[0];
  const rem = debtRem(target);
  const newRem = Math.max(0, rem - amount);
  const inst = Number(target.installment) || 0;
  let s = 'لو سددت ' + fmt(amount) + ' دلوقتي: إجمالي اللي عليك يبقى ' + fmt(after) + ' جنيه.';
  if (newRem <= 0) s += ' و' + target.name + ' يخلص خلاص.';
  else if (inst > 0) {
    const m = Math.ceil(newRem / inst), was = Math.ceil(rem / inst);
    const plural = n => n === 1 ? 'قسط واحد' : n === 2 ? 'قسطين' : n + ' أقساط';
    s += ' و' + target.name + ' يبقى عليه ' + fmt(newRem) + ' (' + plural(m) + (m === was ? ' زي ما هي' : ' بدل ' + was) + ').';
  } else {
    s += ' و' + target.name + ' يبقى عليه ' + fmt(newRem) + '.';
  }
  return s;
}
function botBudgetHypo(amount) {
  const now = new Date(), ym = ymd(now).slice(0, 7), sp = spentOf(ym);
  const budget = Number(S.settings.budget) || 0;
  if (!budget) return 'محددتش ميزانية لسه، فمش عارف أحسب. تحب تحددها من الإعدادات؟';
  const rest = budget - sp - amount;
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
  if (rest < 0) return 'لو صرفت ' + fmt(amount) + ' كمان، هتعدي الميزانية بـ' + fmt(-rest) + ' جنيه.';
  return 'لو صرفت ' + fmt(amount) + ' كمان، يفضل من ميزانيتك ' + fmt(rest) + ' جنيه — يعني ' + fmt(Math.round(rest / daysLeft)) + ' في اليوم لآخر الشهر.';
}

function classifyRaw(t, info, words) {
  const hasCat = !!info.cat;
  const greet = has(t, P.greet);
  if (greet && words.length <= 5 && !hasCat && info.amount == null && !has(t, P.debts)) return 'greet';
  if (has(t, P.owed) && !/عليا/.test(t)) return 'owed';
  if (has(t, P.budget)) return 'budget';
  if (has(t, P.fixed)) return 'fixed';
  if (has(t, P.savings)) return 'savings';
  if (has(t, P.largest)) return 'largest';
  if (has(t, P.lastSpend)) return 'lastSpend';
  if (has(t, P.topCats)) return 'topCats';
  if (has(t, P.canBuy)) return 'canBuy';
  const debtish = has(t, ['باقي عليا', 'فاضل عليا', 'لسه عليا', 'متبقي عليا', 'عليا', 'هخلص', 'مديون', 'عندي دين', 'عندي ديون', 'عندى دين', 'عندى ديون', 'كام دين', 'ديوني', 'اقساطي', 'مطلوب منه', 'من الدين', 'الدين']);
  if (info.cat === 'debt' && /اقساط|قسط/.test(t) && has(t, P.money) && !/صرفت|بصرف|كلفني|راح|دفعت|خد/.test(t)) return 'debts';
  if (has(t, P.remaining) && !has(t, P.owed) && !debtish) return 'remaining';
  if (hasCat && has(t, P.money) && !/تمن|سعر/.test(t) && !(info.cat === 'debt' && debtish)) return 'catSpend';
  if (has(t, P.debts) && !/صرفت|بصرف|مصروفي|مصاريفي|مصاريف الشهر/.test(t)) return 'debts';
  if (has(t, P.summary)) return 'summary';
  if (words.length <= 2) {
    const exact = CATS.find(c => CAT_WORDS[c.k].some(w => w === t || ('ال' + w) === t));
    if (exact) return 'catSpend';
  }
  if (info.amount != null && /حوش|هجيب|شاري|عايز اشتري/.test(t)) return 'canBuy';
  return 'unknown';
}
function isFollowUp(t, words, info, rawIntent) {
  if (!CTX.intent) return false;
  const lead = /^(و|ولو|طب|طيب|وكمان|كمان|وبعدين|يعني|ولا|دلوقتي)/.test(t);
  const hasNew = info.amount != null || !!info.cat || (info.scope && info.scope.named);
  const short = words.length <= 4;
  if (rawIntent === 'remaining') return false;
  if (rawIntent === CTX.intent) return false;
  if (CTX.intent === 'summary' && rawIntent !== 'unknown' && rawIntent !== 'greet' && rawIntent !== 'summary') return false;
  if (rawIntent === 'unknown') return hasNew || lead;
  if (lead && hasNew) return true;
  if (lead && short && rawIntent !== 'greet') return true;
  return false;
}
function classify(raw, noCtx) {
  const t = norm0(raw);
  const info = { t: t, amount: extractAmount(t), scope: scopeFromText(t), cat: catFromText(t), word: catWord(t), follow: false };
  const words = t.split(' ').filter(Boolean);
  const rawIntent = t ? classifyRaw(t, info, words) : 'unknown';
  if (noCtx || !CTX.intent) { info.intent = rawIntent; return info; }
  if (isFollowUp(t, words, info, rawIntent)) {
    info.intent = CTX.intent;
    info.follow = true;
    if (!info.cat && CTX.cat) { info.cat = CTX.cat; info.word = null; }
    if (!(info.scope && info.scope.named) && CTX.scope) info.scope = CTX.scope;
    if (info.amount == null && CTX.amount != null) info.amount = CTX.amount;
  } else {
    info.intent = rawIntent;
  }
  return info;
}
function answer(raw, noCtx) {
  const c = classify(raw, noCtx);
  const t = c.t, sc = c.scope, cat = c.cat, amount = c.amount;
  let out;
  if (c.intent === 'greet') out = pick2(['أهلاً! اسألني عن مصاريفك أو ديونك وأنا أقولك بالأرقام.', 'أهلاً بيك. عايز تعرف إيه: صرفت كام، ولا الديون، ولا تقدر تشتري حاجة؟']);
  else if (c.intent === 'owed') out = botOwed();
  else if (c.intent === 'debts') out = (amount != null && (c.follow || /سدد|دفع|هسدد|ادفع/.test(t))) ? botDebtPay(amount) : botDebts();
  else if (c.intent === 'budget') out = (amount != null && c.follow) ? botBudgetHypo(amount) : botBudget();
  else if (c.intent === 'fixed') out = botFixed();
  else if (c.intent === 'savings') out = botSavings(cat, sc);
  else if (c.intent === 'topCats') out = botTopCats(sc);
  else if (c.intent === 'largest') out = botLargest(sc);
  else if (c.intent === 'lastSpend') out = botLastSpend(c);
  else if (c.intent === 'canBuy') out = amount == null ? 'تمام، المبلغ كام؟ اكتبلي مثلاً: «أقدر أشتري حاجة بـ5000؟»' : botCanBuy(amount);
  else if (c.intent === 'remaining') out = botRemaining(sc);
  else if (c.intent === 'catSpend') out = botCategory(cat, sc, c.word);
  else if (c.intent === 'summary') {
    out = botSummary(sc);
    if (/على ايه|علي ايه|وعلى|و على/.test(t)) out += ' ' + botTopCats(sc);
  } else out = botHelp();
  if (!noCtx) {
    CTX = {
      intent: c.intent === 'greet' ? CTX.intent : c.intent,
      cat: c.cat || (c.intent === CTX.intent ? CTX.cat : null),
      scope: c.scope || CTX.scope,
      amount: c.amount
    };
    S.ctx = CTX;
  }
  return out;
}

/* ============ الشات: عقل القواعد المحلي (بدون نت وبدون موديل) ============
   كل الفهم والتسجيل والحساب على الجهاز. مفيش أي رقم من بره بياناته. */
function aiNum(n) { return Math.round((Number(n) || 0) * 100) / 100; }
const ChatE = () => (typeof window !== 'undefined' ? window.ChatEngine : null);

/* الموديل والذاكرة: بيتظبطوا مرة واحدة، أول ما الشات يشتغل.
   الذاكرة ليها مفتاح لوحدها — مش مع بياناته المالية. */
let CHAT_WIRED = false;
function chatWire() {
  const E = ChatE();
  if (!E || CHAT_WIRED) return;
  CHAT_WIRED = true;
  try {
    const C = (typeof window !== 'undefined' && window.MasareefClassifier) || null;
    const W = (typeof window !== 'undefined' && window.MasareefModel) || null;
    if (C && W && E.setModel) E.setModel(C.make(W));
  } catch (e) {}
  try {
    if (E.setMemory) E.setMemory({
      get: function () { try { return JSON.parse(localStorage.getItem('masareef.chatmem.v1') || '[]'); } catch (e) { return []; } },
      set: function (a) { try { localStorage.setItem('masareef.chatmem.v1', JSON.stringify(a || [])); } catch (e) {} }
    });
  } catch (e) {}
}

/* بيانات الشات: بتتبني من نفس أرقام التطبيق كل مرة */
function chatData() {
  const now = new Date(), cur = ymd(now).slice(0, 7);
  const months = [0, 1, 2].map(i => {
    const ym = addMonths(cur, -i), m = ENGINE.month(ym), cats = {};
    ENGINE.categories(ym).list.forEach(c => { cats[c.key] = c.total; });
    return { ym: ym, label: m.label, spent: m.spent, income: m.income, cats: cats };
  });
  const m0 = ENGINE.month(cur);
  /* يوم بيوم: عشان «صرفت كام النهاردة / امبارح / الأسبوع ده» تتجاوب من الفترة نفسها */
  const days = {};
  const since = ymd(new Date(Date.now() - 35 * 86400000));
  S.tx.filter(isSpend).forEach(x => {
    const dd = x.d;
    if (!dd || dd < since) return;
    const o = days[dd] || (days[dd] = { t: 0, c: {} });
    const a = aiNum(x.a) || 0;
    o.t = r2(o.t + a);
    const ck = x.c || 'personal';
    o.c[ck] = r2((o.c[ck] || 0) + a);
  });
  const rem = k => r2(S.debts.filter(d => (d.k || 'owe') === k).reduce((x, d) => x + Math.max(0, (Number(d.total) || 0) - debtPaid(d)), 0));
  return {
    today: ymd(now), ym: cur, months: months, days: days,
    daysLeft: m0.daysLeft, debtsThisMonth: m0.debt,
    debts: { owe: rem('owe'), owed: rem('owed') },
    budgets: S.settings.catBudgets || {},
    monthBudget: Number(S.settings.budget) || 0
  };
}

let CHAT_STATE = null;
const CHAT_CTX_TTL = 30 * 60 * 1000;
function chatState() {
  const E = ChatE();
  if (!E) return null;
  chatWire();
  if (!CHAT_STATE) {
    CHAT_STATE = E.newState(chatData());
    /* السؤال المعلّق بيفضل عايش بعد إعادة التحميل — زي ما المحادثة نفسها بتفضل */
    try {
      const fromData = (S && S.chatCtx && S.chatCtx.at) ? S.chatCtx : null;
      const c = fromData || JSON.parse(localStorage.getItem(CHAT_CTX_KEY) || 'null');
      if (c && c.at && Date.now() - c.at < CHAT_CTX_TTL) {
        CHAT_STATE.pending = c.pending || null;
        CHAT_STATE.lastCalc = c.lastCalc || null;
        CHAT_STATE.lastOptions = c.lastOptions || null;
        CHAT_STATE.turns = Number(c.turns) || 0;
        CHAT_STATE.lastAt = Number(c.at) || 0;
        if (CHAT_STATE.pending) CHAT_STATE.pending.sessionId = CHAT_STATE.sessionId;
      }
    } catch (e) {}
  } else CHAT_STATE.data = chatData();
  if (!S.chatLinks) S.chatLinks = {};
  CHAT_STATE.links = S.chatLinks;
  return CHAT_STATE;
}
const CHAT_CTX_KEY = 'masareef.chatctx.v1';
function chatSaveCtx() {
  if (!CHAT_STATE) return;
  const ctx = {
    pending: CHAT_STATE.pending || null,
    lastCalc: CHAT_STATE.lastCalc || null,
    lastOptions: CHAT_STATE.lastOptions || null,
    turns: CHAT_STATE.turns || 0,
    at: Date.now()
  };
  try { localStorage.setItem(CHAT_CTX_KEY, JSON.stringify(ctx)); } catch (e) {}
  try { S.chatCtx = ctx; save(); } catch (e) {}
}

function chatApply(actions) {
  if (!actions || !actions.length) return;
  actions.forEach(a => {
    if (!a) return;
    if (a.type === 'add_tx') {
      const kind = a.kind === 'in' ? 'in' : 'out';
      S.tx.push({
        id: uid(), t: kind, a: aiNum(a.amount), c: a.cat || 'personal',
        n: String(a.note || '').slice(0, 60), d: a.date || ymd(new Date()), ts: Date.now(),
        p: String(a.party || '').slice(0, 40),
        tk: kind === 'in' ? 'income' : catKindOf(a.cat || 'personal')
      });
    }
    if (a.type === 'add_debt') {
      S.debts.push({
        id: uid(), k: a.kind === 'lend' ? 'owed' : 'owe',
        name: String(a.party || 'بدون اسم').slice(0, 30), total: aiNum(a.amount),
        installment: 0, rate: 0, start: a.date || ymd(new Date()), pays: []
      });
    }
    if (a.type === 'create_cat') {
      const list = (S.settings.cats && S.settings.cats.length ? S.settings.cats : DEFAULT_CATS.slice()).slice();
      if (!list.some(c => c.id === a.id || norm0(c.name) === norm0(a.name))) {
        list.push({ id: a.id, name: String(a.name || '').slice(0, 20), kind: 'spend', icon: 'person', parent: null });
      }
      S.settings.cats = list; applyCats();
    }
    if (a.type === 'delete_last') { if (S.tx.length) S.tx.pop(); }
    if (a.type === 'edit_last_amount') { const t = S.tx[S.tx.length - 1]; if (t) t.a = aiNum(a.amount); }
    if (a.type === 'said_no') {
      S.saidNo = Array.isArray(S.saidNo) ? S.saidNo : [];
      const d = a.date || ymd(new Date());
      const nm = String(a.name || 'حاجة').slice(0, 40);
      const dup = S.saidNo.some(x => norm0(x.name) === norm0(nm) && Number(x.amount) === Number(a.amount) && x.d === d);
      if (!dup && Number(a.amount) > 0) {
        S.saidNo.push({ id: uid(), name: nm, amount: aiNum(a.amount), reason: String(a.reason || '').slice(0, 140), d: d, ts: Date.now() });
      }
    }
    if (a.type === 'add_recurring') {
      S.bills = (S.bills || []).concat([{
        id: uid(), name: String(a.name || 'مصروف متكرر').slice(0, 30), amount: aiNum(a.amount),
        due: ymd(new Date()), repeat: 'monthly', cat: a.cat || 'personal', log: [], snooze: ''
      }]);
    }
  });
  save();
}

function viewAsk() {
  const msgs = S.chat || [];
  const chips = ['صرفت كام الشهر ده؟', 'النهاردة كلت كشري بـ٥٠', 'فاضل معايا كام', 'عايز أشتري تليفون'];
  return `
  <div class="chat">
    <div class="chat-head"><h1>اسأل</h1><span class="sub">بيفهم كلامك · والأرقام من بياناتك · من غير نت</span></div>
    <div class="chat-log" id="chatLog">
      ${msgs.length ? msgs.map(m => `<div class="msg ${m.r === 'u' ? 'u' : 'b'}">${m.r === 'u' ? esc(m.t) : esc(m.t).replace(/\n/g, '<br>')}</div>`).join('')
        : `<div class="msg b">أهلاً يا محمود. قوللي اللي حصل: «صرفت ٥٠ جنيه أكل» أو «اكلت كشري بـ٤٥»، واسألني: «صرفت كام الشهر ده؟» أو «عايز أشتري تليفون».</div>`}
    </div>
    <div class="chips">${chips.map(c => `<button data-act="chip" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="chat-input">
      <input id="askIn" placeholder="اكتب اللي حصل…" autocomplete="off" enterkeyhint="send">
      <button data-act="sendAsk" aria-label="ابعت">${I.send}</button>
    </div>
  </div>`;
}

function pushChat(role, text) {
  S.chat = S.chat || [];
  S.chat.push({ r: role, t: String(text == null ? '' : text) });
  if (S.chat.length > 60) S.chat = S.chat.slice(-60);
  save();
}
function sendAsk(text) {
  const q = String(text || '').trim();
  if (!q) return;
  const E = ChatE();
  pushChat('u', q);
  if (!E) { pushChat('b', 'المحرك مش محمّل — حدّث الصفحة وجرب تاني.'); render(); return; }
  let r;
  try { r = E.answer(chatState(), q, Date.now()); }
  catch (e) { r = { reply: 'حصلت مشكلة وأنا بفهم الجملة. جرب تقولها بطريقة تانية.', actions: [], pending: null }; }
  try { chatSaveCtx(); } catch (e) {}
  try { chatApply(r.actions); } catch (e) {}
  pushChat('b', r.reply);
  render();
}

/* ============ buy calculator wiring ============ */
function refreshBuy() {
  const a = $('#buyAmt'), d = $('#buyDate'), box = $('#buyRes');
  if (!a || !box) return;
  const amount = Number(a.value) || 0;
  if (!(amount > 0)) { box.innerHTML = ''; return; }
  const r = buyCalc(amount, d && d.value ? d.value : null);
  const cls = r.ok === true ? '' : r.ok === false ? ' bad' : '';
  box.innerHTML = '<div class="result' + cls + '">' + esc(r.msg) + '</div>';
}

/* ============ events ============ */
ROOT.addEventListener('click', async ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.getAttribute('data-act');
  switch (act) {
    case 'go': go(el.getAttribute('data-view')); break;
    case 'toggleShow': SHOW = !SHOW; render(); break;
    case 'duePaid': if (el.getAttribute('data-kind') === 'debt') payDebtNow(el.getAttribute('data-id')); else payBillNow(el.getAttribute('data-id')); break;
    case 'dueSnooze': snoozeBill(el.getAttribute('data-id')); break;
    case 'saidNo': openSaidNo(el.getAttribute('data-id')); break;
    case 'saidNoDel': {
      const id = el.getAttribute('data-id');
      if (!(await askConfirm('تمسحها من «قلت لها لأ»؟'))) return;
      S.saidNo = (Array.isArray(S.saidNo) ? S.saidNo : []).filter(x => x.id !== id);
      save(); closeSheet(); render(); toast('اتشالت');
      break;
    }
    case 'forgotNew': openForgotForm(); break;
    case 'forgotSave': saveForgot(); break;
    case 'forgotDel': {
      const id = el.getAttribute('data-id');
      S.forgot = (Array.isArray(S.forgot) ? S.forgot : []).filter(x => x.id !== id);
      save(); render(); toast('اتشالت');
      break;
    }
    case 'openBills': openBills(); break;
    case 'billNew': openBillForm(null); break;
    case 'billEdit': openBillForm(el.getAttribute('data-id')); break;
    case 'billSave': saveBill(); break;
    case 'billDel': { const id = el.getAttribute('data-id'); if (await askConfirm('تمسح الفاتورة دي؟')) { S.bills = (S.bills || []).filter(b => b.id !== id); save(); openBills(); } break; }
    case 'add': openAdd(null); break;
    case 'editTx': { const t = S.tx.find(x => x.id === el.getAttribute('data-id')); if (t) openAdd(t); break; }
    case 'key': keyPress(el.getAttribute('data-k')); break;
    case 'setCat': {
      keepDraft();
      const picked = el.getAttribute('data-cat');
      if (A.cat !== picked) A.sub = '';
      A.cat = picked;
      const w = $('#catWrap'); if (w) w.innerHTML = catsHtml();
      const dw = $('#detailsWrap'); if (dw) dw.innerHTML = detailsHtml();
      break;
    }
    case 'setSub': {
      keepDraft();
      const sub = el.getAttribute('data-sub');
      A.sub = A.sub === sub ? '' : sub;
      const w = $('#catWrap'); if (w) w.innerHTML = catsHtml();
      const dw = $('#detailsWrap'); if (dw) dw.innerHTML = detailsHtml();
      break;
    }
    case 'setType': keepDraft(); A.type = el.getAttribute('data-type');
      { const w = $('#catWrap'); if (w) w.innerHTML = catsHtml(); }
      { const dw = $('#detailsWrap'); if (dw) dw.innerHTML = detailsHtml(); }
      ROOT.querySelectorAll('.type-toggle button').forEach(b => b.classList.toggle('on', b.getAttribute('data-type') === A.type));
      break;
    case 'catQuickNew': keepDraft(); A.newCat = { parent: A.cat || '' }; { const w = $('#catWrap'); if (w) w.innerHTML = catsHtml(); } break;
    case 'catQuickCancel': keepDraft(); A.newCat = null; { const w = $('#catWrap'); if (w) w.innerHTML = catsHtml(); } break;
    case 'catQuickSave': {
      keepDraft();
      const nameEl = $('#qcName'), parEl = $('#qcParent'), kindEl = $('#qcKind');
      const name = nameEl ? nameEl.value.trim() : '';
      if (!name) { toast('اكتب اسم التصنيف'); break; }
      const parent = parEl ? parEl.value : '';
      const kind = kindEl ? kindEl.value : 'spend';
      const exists = CATS.filter(c => norm0(c.name) === norm0(name))[0];
      let id;
      if (exists) { id = exists.id; toast('التصنيف موجود بالفعل'); }
      else {
        id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
        const list = CATS.map(c => Object.assign({}, c));
        list.push({ id: id, name: name, kind: parent ? catKindOf(parent) : kind, icon: 'person', parent: parent || null });
        S.settings.cats = list;
        applyCats();
        toast('اتضاف التصنيف');
      }
      A.newCat = null;
      const par = catOf(id).parent;
      if (par) { A.cat = par; A.sub = id; } else { A.cat = id; A.sub = ''; }
      { const w = $('#catWrap'); if (w) w.innerHTML = catsHtml(); }
      { const dw = $('#detailsWrap'); if (dw) dw.innerHTML = detailsHtml(); }
      break;
    }
    case 'saveTx': saveTx(); break;
    case 'delTx': {
      const id = el.getAttribute('data-id');
      if (!(await askConfirm('تمسح العملية دي؟'))) return;
      S.tx = S.tx.filter(t => t.id !== id); save(); closeSheet(); render(); toast('اتمسحت');
      break;
    }
    case 'closeSheet': closeSheet(); break;
    case 'pickMonth': openMonthPicker(); break;
    case 'setMonth': R.month = el.getAttribute('data-ym'); closeSheet(); if (R.view === 'home') R.view = 'log'; render(); window.scrollTo({ top: 0 }); break;
    case 'debtTab': debtTab = el.getAttribute('data-tab'); render(); break;
    case 'addDebt': openDebtForm(null); break;
    case 'openDebt': openDebtDetail(el.getAttribute('data-id')); break;
    case 'payDebt': openDebtDetail(el.getAttribute('data-id')); break;
    case 'doPay': doPay(el.getAttribute('data-id')); break;
    case 'editDebt': { const d = S.debts.find(x => x.id === el.getAttribute('data-id')); if (d) openDebtForm(d); break; }
    case 'delPay': {
      const did = el.getAttribute('data-id'), pi = Number(el.getAttribute('data-i'));
      const dd = S.debts.find(x => x.id === did);
      if (!dd || !(dd.pays || [])[pi]) return;
      if (!(await askConfirm('تمسح السداد ده؟ هيرجع للميزانية'))) return;
      dd.pays.splice(pi, 1);
      save(); closeSheet(); render(); toast('اتمسح السداد ورجع للميزانية');
      break;
    }
    case 'delDebt': {
      const id = el.getAttribute('data-id');
      if (!(await askConfirm('تمسح الدين ده بكل سداده؟'))) return;
      /* السدادات اللي اتدفعت بتفضل في السجل حتى بعد مسح الدين */
      debtPayRows().filter(r => r.debtId === id).forEach(r => {
        S.tx.push({ id: r.id, t: 'out', a: r.a, c: 'debt', n: r.n, d: r.d, ts: Date.now(), p: '', tk: 'debt' });
      });
      S.debts = S.debts.filter(d => d.id !== id); save(); closeSheet(); render(); toast('اتمسح');
      break;
    }
    case 'saveDebt': saveDebt(); break;
    case 'debtKind': D.k = el.getAttribute('data-k');
      ROOT.querySelectorAll('[data-act="debtKind"]').forEach(b => b.classList.toggle('on', b.getAttribute('data-k') === D.k));
      break;
    case 'settings': openSettings(); break;
    case 'saveBudget': saveBudget(); break;
    case 'export': exportData(false); break;
    case 'share': exportData(true); break;
    case 'openSnaps': showSnaps(); break;
    case 'restoreSnap': restoreSnap(el.getAttribute('data-k')); break;
    case 'cloudOn': cloudOn(); break;
    case 'openCats': openCats(); break;
    case 'openCatCaps': openCatCaps(); break;
    case 'askGo': {
      const inp = ROOT.getElementById ? ROOT.getElementById('askIn') : null;
      homeAsk(inp ? inp.value : '');
      break;
    }
    case 'askChip': homeAsk(el.getAttribute('data-t')); break;
    case 'capSave': saveCatCaps(); break;
    case 'catNew': openCatForm(null, null); break;
    case 'catEdit': openCatForm(el.getAttribute('data-id'), null); break;
    case 'catAddSub': openCatForm(null, el.getAttribute('data-id')); break;
    case 'catSave': catSave(el.getAttribute('data-id') || null, el.getAttribute('data-parent') || null); break;
    case 'catDelete': catDelete(el.getAttribute('data-id')); break;
    case 'catMoveTo': catMoveTo(el.getAttribute('data-from'), el.getAttribute('data-to')); break;
    case 'cloudPush': cloudPushNow(); break;
    case 'cloudPull': cloudPullNow(); break;
    case 'cloudOff': {
      if (await askConfirm('تقفل النسخة السحابية؟ اللي مرفوع على GitHub هيفضل زي ما هو.')) {
        S.settings.cloud = null; save(); closeSheet(); setTimeout(openSettings, 320);
      }
      break;
    }
    case 'copyJson': {
      const ta = $('#pasteIn');
      if (!ta || !ta.value) { toast('اضغط تصدير الأول'); break; }
      ta.select(); ta.setSelectionRange(0, ta.value.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      toast(ok ? 'اتنسخ' : 'علّم على النص وانسخه بإيدك');
      break;
    }
    case 'importPick': { const f = $('#fileIn'); if (f) f.click(); break; }
    case 'importText': { const ta = $('#pasteIn'); if (ta) await applyImport(ta.value); break; }
    case 'demo': if (S.tx.length || S.debts.length) { if (!(await askConfirm('في بيانات موجودة بالفعل. أضيف البيانات التجريبية فوقها؟'))) return; } demoData(); break;
    case 'clearAll': {
      if (!(await askConfirm('هتمسح كل العمليات والديون والإعدادات نهائيًا. متأكد؟'))) return;
      const keepCloud = S.settings.cloud;
      S = blank(); if (keepCloud) S.settings.cloud = keepCloud;
      applyCats();
      CTX = { intent: null, cat: null, scope: null, amount: null }; save(); closeSheet(); R.view = 'home'; render(); toast('اتمسحت كل البيانات');
      break;
    }
    case 'planStrategy': R.plan = el.getAttribute('data-s'); render(); break;
    case 'sendAsk': { const inp = $('#askIn'); const q = inp ? inp.value : ''; if (inp) inp.value = ''; sendAsk(q); break; }
    case 'chip': sendAsk(el.getAttribute('data-q')); break;
  }
});
ROOT.addEventListener('input', ev => {
  if (ev.target && (ev.target.id === 'buyAmt' || ev.target.id === 'buyDate')) refreshBuy();
});
ROOT.addEventListener('change', ev => {
  if (ev.target && ev.target.id === 'fileIn') {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { void applyImport(String(rd.result || '')); };
    rd.onerror = () => toast('مش قادر أقرا الملف');
    rd.readAsText(f);
  }
});
ROOT.addEventListener('keydown', ev => {
  const tgt = ev.target;
  if (tgt && tgt.id === 'askIn') {
    if (ev.key === 'Enter') { ev.preventDefault(); const q = tgt.value; tgt.value = ''; sendAsk(q); }
    return;
  }
  if (!A) return;
  if (ev.key >= '0' && ev.key <= '9') keyPress(ev.key);
  else if (ev.key === '.' || ev.key === ',') keyPress('.');
  else if (ev.key === 'Backspace' && (ROOT.activeElement ? ROOT.activeElement.tagName : '') !== 'INPUT') keyPress('del');
  else if (ev.key === 'Enter') saveTx();
  else if (ev.key === 'Escape') closeSheet();
});

/* ============ start ============ */
const hadLocal = load();
if (!hadLocal) applyCats();
if (hadLocal) mirror(JSON.stringify(S));   // أول ما يفتح، نتأكد إن في نسخة على الجهاز
render();
if (!hadLocal && !(OPTS && OPTS.fresh)) {
  bootRestore(function (restored) {
    if (!restored) return;
    if (S.ctx) CTX = S.ctx;
    render();
    toast('رجّعت بياناتك من النسخة المحفوظة على الجهاز');
  });
}

return { render: render, answer: answer, classify: classify, engine: ENGINE, backup: backupPayload, migrate: migrate, cats: function () { return CATS; }, resetCtx: function () { CTX = { intent: null, cat: null, scope: null, amount: null }; S.ctx = CTX; }, askTurn: function (q) { return answer(q); }, destroy: function () { ROOT.innerHTML = ''; } };
}
