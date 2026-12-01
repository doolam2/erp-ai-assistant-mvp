/* 불러오는 중(스켈레톤) — 매출 대시보드(dashboard.html)에만 연결.
   틀(GNB·LNB·페이지 제목·카드 이름·패널 제목·표 머리·범례·월 눈금)은 그대로 두고, 값이 들어올 자리만 막대로 바꾼다.
   막대는 값과 같은 칸 안에 그려 칸 크기가 변하지 않으므로, 내용이 도착해도 화면이 밀리지 않는다.

   화면에 들어올 때 1.4초 / 법인·연도 필터를 바꿀 때 0.9초 / L 키 또는 페이지 제목 누르기 = 다시 재생
   ?state=loading 으로 고정, ?state=slow 는 10초 넘었을 때의 안내 문구까지(캡처·검토용).
   다른 스크립트(motion.js·demo.js)는 고치지 않았다. */
(function () {
  var main = document.querySelector('.main');
  if (!main) return;
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var SHIMMER = 'background:linear-gradient(100deg,var(--sk) 38%,var(--sk-hi) 50%,var(--sk) 62%) 0 0/200% 100% fixed;animation:swsk 2s linear infinite';
  var HOST = '.sk-on .kpi .num,.sk-on .kpi .meta,.sk-on .kpi .delta,.sk-on table.grid td,.sk-on .hbar-row .val,.sk-on .hbar-row:has(svg) .nm,.sk-on .panel>p';
  var css = ''
    + '.main{--sk:color-mix(in srgb,var(--ink) 9%,transparent);--sk-hi:color-mix(in srgb,var(--ink) 4%,transparent)}'
    + '@keyframes swsk{from{background-position:100% 0}to{background-position:-100% 0}}'
    /* 값 글자는 투명하게, 같은 칸 안에 막대 */
    + HOST + '{position:relative;color:transparent !important}'
    + HOST.replace(/,/g, '>*,') + '>*{visibility:hidden}'
    + HOST.replace(/,/g, '::after,') + '::after,.sk-on .combo::before,.sk-on .panel svg:not(.line){' + SHIMMER + '}'
    + '.sk-on .kpi .num::after{content:"";position:absolute;left:0;top:5px;bottom:5px;width:64%;border-radius:6px}'
    + '.sk-on .kpi .meta::after{content:"";position:absolute;left:0;top:2px;bottom:2px;width:72%;border-radius:4px}'
    + '.sk-on .kpi .delta::after{content:"";position:absolute;left:0;top:2px;bottom:2px;width:46%;border-radius:4px}'
    + '.sk-on table.grid td::after{content:"";position:absolute;left:12px;top:50%;margin-top:-5px;height:10px;width:min(58%,92px);border-radius:5px}'
    + '.sk-on table.grid td.r::after{left:auto;right:12px;width:min(44%,64px)}'
    + '.sk-on .hbar-row .val::after{content:"";position:absolute;right:0;top:50%;margin-top:-5px;height:10px;width:44px;border-radius:5px}'
    + '.sk-on .hbar-row:has(svg) .nm::after{content:"";position:absolute;left:0;top:50%;margin-top:-5px;height:10px;width:64px;border-radius:5px}'
    + '.sk-on .panel>p::after{content:"";position:absolute;left:0;top:3px;bottom:3px;width:190px;max-width:100%;border-radius:4px}'
    /* 가로 막대는 빈 트랙만, 차트는 그림 영역만 면으로 */
    + '.sk-on .hbar i{visibility:hidden}'
    + '.sk-on .combo .bars,.sk-on .combo svg.line,.sk-on .combo .ylab,.sk-on .combo .grid-lines{visibility:hidden}'
    + '.sk-on .combo::before{content:"";position:absolute;inset:0 0 26px 40px;border-radius:8px}'
    + '.sk-on .combo::before{opacity:.75}'
    + '.sk-on .panel svg:not(.line){clip-path:inset(calc(50% - 5px) 0 round 5px)}'
    + '.sk-on .panel svg:not(.line)>*{visibility:hidden}'
    /* 아이폰 사파리는 fixed 배경을 제대로 그리지 못하므로 막대마다 따로 흐르게 한다 */
    + '@supports (-webkit-touch-callout:none){.sk-on *,.sk-on *::before,.sk-on *::after{background-attachment:scroll !important}}'
    + '.sk-note{font-size:12px;font-weight:500;color:var(--g08)}'
    + '@media (prefers-reduced-motion:reduce){.sk-on *,.sk-on *::before,.sk-on *::after{animation:none !important}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* motion.js 의 숫자 올라가기가 도중에 다시 재생돼도 원래 값으로 끝나도록, 진입 전에 원본을 잡아 둔다 */
  var nums = [];
  function capture() {
    main.querySelectorAll('.kpi .num').forEach(function (el) {
      var n = el.childNodes[0];
      if (n && n.nodeType === 3 && !n._sk) { n._sk = 1; nums.push([n, n.textContent]); }
    });
  }
  /* demo.js 가 나중에 붙이는 AI 위젯 카드까지 — 모든 스크립트가 끝난 뒤, 모션이 시작되기 전 */
  document.addEventListener('DOMContentLoaded', capture);

  var timers = [];
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function note(on) {
    var n = main.querySelector('.sk-note');
    if (!on) { if (n) n.remove(); return; }
    if (n) return;
    n = document.createElement('span');
    n.className = 'sk-note';
    n.setAttribute('role', 'status');
    n.textContent = '평소보다 오래 걸리고 있습니다. 잠시만 기다려 주세요.';
    var sub = main.querySelector('.page-head .sub');
    if (sub) sub.after(n);
  }
  function skel(on) {
    main.classList.toggle('sk-on', on);
    main.setAttribute('aria-busy', on ? 'true' : 'false');
    if (!on) note(false);
  }

  /* 내용 도착 — 막대를 걷고, 값만 채워지는 모션(막대 자라기·선 그리기·숫자 올라가기)을 재생.
     카드와 패널 틀은 이미 보이고 있으므로 다시 떠오르지 않게 그 부분만 되돌린다 */
  function arrive() {
    clear();
    skel(false);
    nums.forEach(function (p) { p[0].textContent = p[1]; });
    if (REDUCE || !window.swmotion) return;
    window.swmotion.replay();
    main.querySelectorAll('.panel,.kpi').forEach(function (el) {
      el.style.transition = 'none'; el.style.opacity = ''; el.style.transform = '';
    });
  }
  function run(ms) {
    clear();
    capture();
    skel(true);
    later(function () { note(true); }, 10000);
    later(arrive, ms);
  }

  /* 법인·연도 필터 변경 → 다시 불러오는 동안 */
  document.addEventListener('change', function (e) {
    if (e.target.matches && e.target.matches('select.sel, select.ctl')) run(900);
  });
  /* L 키 = 다시 재생 */
  document.addEventListener('keydown', function (e) {
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'l' || e.key === 'L') run(1400);
  });
  /* 키보드가 없는 기기(아이폰 등) — 페이지 제목을 누르면 다시 재생 */
  var h1 = main.querySelector('.page-head h1');
  if (h1) h1.addEventListener('click', function () { run(1400); });
  window.swskel = { run: run };

  /* 진입 */
  var q = null;
  try { q = new URLSearchParams(location.search).get('state'); } catch (err) {}
  if (q === 'loading' || q === 'slow') { skel(true); if (q === 'slow') note(true); }
  else run(1400);
})();
