/* ================= APP: home / member QR / me ================= */
Object.assign(TXT.zh, {
  morning:'早晨！', noon:'午安！', eve:'晚安！', store:'選擇分店',
  heroTag:'今期共創 · 焗豬扒飯', heroQ:'你想點配呢份焗豬扒飯？', order:'配搭我嘅豬扒飯',
  ai:'AI 幫你揀', diy:'AI 配搭', diyS:'創作你嘅經典菜', nut:'AI 營養推介', nutS:'搵到啱你嘅一餐', isNew:'NEW',
  nHome:'首頁', nMenu:'點餐', nQR:'會員碼', nOff:'優惠', nMe:'我的',
  qrT:'Club 100 · 會員卡', qrTip:'結賬時出示會員碼', memNo:'會員編號',
  m1:'樂賞錢', m2:'樂賞分', m3:'樂賞印',
  tier:'Club 100 會員', week:'今星期剩 1 日，食多 3 次就可以賺 $5',
  l1:'我的訂單', l2:'我的健康目標', l3:'我的 DIY 作品', l4:'喜愛分店', l5:'語言', l6:'重播開場', l7:'設定',
  soonT:'下一步製作', soonP:'呢一頁會喺之後逐步加入。', back:'返回首頁', toast:'下一步製作中'
});
Object.assign(TXT.en, {
  morning:'Good morning!', noon:'Good afternoon!', eve:'Good evening!', store:'Choose a store',
  heroTag:'Co-create · Baked Pork Chop Rice', heroQ:'How would you build this pork chop rice?', order:'Build my pork chop rice',
  ai:'Discover with AI', diy:'AI DIY', diyS:'Make the classic yours', nut:'AI Nutrition', nutS:'Find the meal that fits you', isNew:'NEW',
  nHome:'Home', nMenu:'Order', nQR:'Member', nOff:'Offers', nMe:'Me',
  qrT:'Club 100 · Member card', qrTip:'Show this code at checkout', memNo:'Member no.',
  m1:'Reward $', m2:'Points', m3:'Stamps',
  tier:'Club 100 member', week:'1 day left this week: 3 more meals to earn $5',
  l1:'My orders', l2:'My health goal', l3:'My DIY creations', l4:'Favourite stores', l5:'Language', l6:'Replay intro', l7:'Settings',
  soonT:'Coming next', soonP:'This page will be added step by step.', back:'Back to home', toast:'Coming next'
});
const t = k => TXT[LANG][k];
const I = {  // line icons
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  menu:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 7s1 4 3 4"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 18v3"/>',
  off:'<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" transform="translate(0 1) scale(1 .9)"/><path d="M9 9h.01M15 15h.01M15 9l-6 6"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  chev:'<path d="M9 6l6 6-6 6"/>', down:'<path d="M6 9l6 6 6-6"/>',
  spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v4M17 5h4"/>',
  chef:'<path d="M7 14a4 4 0 0 1-1-7.9A5 5 0 0 1 15 4a4 4 0 0 1 3 7.5V14M7 14v6h10v-6M7 17h10"/>',
  heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M5 12h4l1.5-3 2.5 6 1.5-3H19"/>',
  bag:'<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  goal:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".5"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const DISH = `<svg viewBox="0 0 260 150"><ellipse cx="130" cy="92" rx="122" ry="52" fill="#fff" stroke="#EADFCF" stroke-width="3"/>
 <ellipse cx="18" cy="84" rx="16" ry="9" fill="#fff" stroke="#EADFCF" stroke-width="3"/><ellipse cx="242" cy="84" rx="16" ry="9" fill="#fff" stroke="#EADFCF" stroke-width="3"/>
 <ellipse cx="130" cy="84" rx="104" ry="40" fill="#E0582A"/><ellipse cx="130" cy="80" rx="98" ry="34" fill="#F07A3A"/>
 <path d="M62 78c4-22 40-34 76-30s56 14 58 26-26 26-66 26-72-6-68-22z" fill="#B5642A"/>
 <path d="M70 76c6-16 38-24 68-21s48 11 50 20-22 19-58 19-64-4-60-18z" fill="#D08A45"/>
 <g fill="#FFE28A" opacity=".9"><circle cx="100" cy="70" r="6"/><circle cx="150" cy="64" r="7"/><circle cx="128" cy="82" r="5"/><circle cx="170" cy="78" r="5"/><circle cx="88" cy="84" r="4"/></g>
 <path d="M112 52l14 6-10 6zM156 54l16 4-12 8z" fill="#D7261E"/>
 <g fill="#4E9A3A"><circle cx="58" cy="96" r="4.5"/><circle cx="206" cy="92" r="4.5"/><circle cx="190" cy="104" r="4"/><circle cx="74" cy="108" r="4"/></g>
 <g fill="#FFD23F"><rect x="196" y="74" width="9" height="7" rx="2"/><rect x="52" y="80" width="9" height="7" rx="2"/><rect x="120" y="106" width="9" height="7" rx="2"/></g></svg>`;

const guest = localStorage.getItem('gtt-guest') || (() => { const g = String(1000 + Math.floor(Math.random()*9000)); localStorage.setItem('gtt-guest', g); return g; })();
const W = { cash:12, pts:860, stamp:'3/8', week:2 };   // demo wallet values
let page = 'home', sheetOpen = false;
const app = document.getElementById('app');

function greet(){ const h = new Date().getHours(); return h < 12 ? t('morning') : h < 18 ? t('noon') : t('eve'); }
const langBox = () => `<div class="lang"><button data-l="zh">繁</button><button data-l="en">EN</button></div>`;
const ptsRow = () => `<div class="pts"><button data-go="me"><b>${t('m1')}</b><span>$${W.cash}</span></button><button data-go="me"><b>${t('m2')}</b><span>${W.pts}</span></button><button data-go="me"><b>${t('m3')}</b><span>${W.stamp}</span></button></div>`;

function homeV(){ return `<div class="hd hm"><div class="row"><img class="logo" src="@@A3@@" alt="Café de Coral">${modeSw(false)}${langBox()}</div>
    <div class="hi">${greet()}</div>
    <button class="store" data-toast>${ic('pin')}${t('store')}${ic('down')}</button>
    <div class="hq"><button class="hq1" data-go="menu"><i>${ic('menu')}</i><b>${Z('立即點餐', 'Order now')}</b><span>${Z('堂食 · 外賣', 'Dine-in · delivery')}<em>→</em></span></button>
      <button class="hq2" data-go="fg"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M10 2.5h4M18.5 6l1.5-1.5"/></svg></i><small><s></s>${Z('附近 3 個', '3 nearby')}</small>
        <b>FitGo</b><span>${Z('3 分鐘快取', '3-min grab & go')} →</span></button></div></div>
  <div class="hero"><div class="pic"><img src="@@A7@@" alt=""><span class="tag">${t('heroTag')}</span></div>
    <div class="hb"><h2>${Z('經典，由你創作。', 'A classic, made by you.')}</h2><button class="go" data-go="diy">${Z('立即創作', 'Create now')} →</button></div></div>
  <div class="sec">${ic('spark')}${t('ai')}</div>
  <div class="duo"><button class="ai d" data-pick><span class="new">${t('isNew')}</span><i class="ic">${ic('spark')}</i><b>${Z('唔知食咩？', 'Can’t decide?')}</b><span>${Z('AI 即刻幫你揀一款', 'Let AI pick a meal for you')}</span></button>
    <button class="ai n" data-go="nut"><span class="new">${t('isNew')}</span><i class="ic">${ic('heart')}</i><b>${t('nut')}</b><span>${t('nutS')}</span></button></div>
  ${picksV()}`; }

/* ---------- 今日推介: three real dishes from the menu, one tap to the item page ---------- */
const PICKS = [['一哥焗豬扒飯餐', '招牌焗豬扒飯', 'Signature baked pork chop', '經典港式', 'HK classic'],
  ['香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯', '營養精選', 'Nutrition pick', '睇營養資訊', 'See nutrition'],
  ['咖喱牛筋腩飯餐', '人氣咖喱飯', 'Popular curry rice', '立即點餐', 'Order now']];
function findItem(name){ for (let ci = 0; ci < CATS.length; ci++) { const ii = CATS[ci].items.findIndex(x => x.n === name); if (ii >= 0) return { ci, ii, it: CATS[ci].items[ii] }; } return null; }
function picksV(){
  const L = PICKS.map(p => ({ p, f: findItem(p[0]) })).filter(x => x.f);
  return `<div class="tpk"><div class="tph"><b>${Z('今日推介', 'Today’s picks')}</b><button data-go="menu">${Z('查看餐牌', 'Full menu')} ›</button></div>
    <div class="tpl">${L.map(({ p, f }) => `<button data-tpick="${p[0]}"><span class="tpi"><img src="${f.it.img}" alt=""><em>$${f.it.p}</em></span><b>${Z(p[1], p[2])}</b><small>${Z(p[3], p[4])}</small></button>`).join('')}</div></div>`;
}
/* open one dish straight on its option page */
function openItem(name, msg){ const f = findItem(name); if (!f) return;
  page = 'menu'; oItem = { ci: f.ci, ii: f.ii, sel:{}, qty:1, note:'', rice:'normal' }; oOpen = {}; oSubOpen = {}; sheetOpen = false;
  renderApp(); applyLangButtons(); if (msg) setTimeout(() => toast(msg), 250); }
const AI_DAILY = ['一哥焗豬扒飯餐', '叉燒飯餐', '咖喱牛筋腩飯餐', '油雞飯餐', '去骨海南雞．紅米炒飯餐', '香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯', '香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯', '焦招積臘味煲仔飯'];
let lastPick = '';
function aiPickOne(){ const L = AI_DAILY.filter(n => n !== lastPick && findItem(n)); const n = L[Math.floor(Math.random() * L.length)]; lastPick = n;
  openItem(n, Z('AI 幫你揀咗呢款，唔啱可以返轉頭再揀', 'AI picked this one. Go back to pick again')); }

function meV(){ const list = [['bag','l1'],['goal','l2'],['chef','l3'],['pin','l4']];
  return `<div class="me"><div class="hd"><div class="row"><img class="logo" src="@@A3@@" alt="Café de Coral">${langBox()}</div>
    <div class="prof"><div class="av">G</div><div><b>Guest ${guest}</b><span>${t('tier')}</span></div></div></div>
  <div class="wallet">${ptsRow()}<div class="week">${t('week')}
    <div class="bar"><i></i><i></i><i></i><i></i><i></i><span class="fill" style="width:${W.week*20}%"></span><em style="left:60%">$5</em><em style="left:90%">$10</em></div></div></div>
  <div class="list">${list.map(([i,k]) => `<button data-toast>${ic(i)}${t(k)}<em>${ic('chev')}</em></button>`).join('')}</div>
  <div class="list"><button data-lang>${ic('globe')}${t('l5')}<em>${LANG==='zh'?'繁體中文':'English'}</em></button>
    <button data-replay>${ic('play')}${t('l6')}<em></em></button><button data-toast>${ic('gear')}${t('l7')}<em>${ic('chev')}</em></button></div></div>`; }

function soonV(icon, title){ return `<div class="ph"><div class="big">${ic(icon)}</div><h3>${title}</h3><p>${t('soonP')}</p><button class="back" data-go="home">${t('back')}</button></div>`; }

function sheetV(){ return `<div class="grab"></div><div class="sh">${t('qrT')}<button class="x" data-close>×</button></div>
  <div class="card"><div class="ct"><img src="@@A3@@" alt="">· club 100</div>
    <div class="qrb">${qr('CDC-CLUB100-DEMO-' + guest)}<span class="demo">DEMO</span></div>
    <div class="no">${t('memNo')} 2613 3${guest}</div><div class="tip">${t('qrTip')}</div></div>${ptsRow()}`; }

function qr(text){ try { const q = qrcode(0,'M'); q.addData(text); q.make(); return q.createSvgTag({cellSize:4, margin:0, scalable:true}); } catch(e){ return text; } }

const scrollMem = {}; let shownPage = null;
function renderApp(){
  /* remember where each page was scrolled, so going in and back out keeps the same position */
  const prev = app.querySelector('.scr, .dscroll'); if (prev && shownPage) scrollMem[shownPage] = prev.scrollTop;
  renderAppInner();
  const sc = app.querySelector('.scr, .dscroll'); if (sc) sc.scrollTop = scrollMem[page] || 0;
  shownPage = page;
  if (sp.classList.contains('out')) setChrome(chromeFor(page));
}
function renderAppInner(){
  const views = { home: homeV, me: meV, off: () => soonV('off', t('nOff')),
                  diy: diyV, diyName: nameV, diyOk: okV };
  const tabs = [['home','home','nHome'],['menu','menu','nMenu'],['qr','qr','nQR'],['off','off','nOff'],['me','me','nMe']];
  const navOn = ['diy','nut'].includes(page) ? 'home' : page;
  if (page === 'nut') { page = 'menu'; openPrefs('home'); }
  if (page === 'off') { page = 'cpn'; cpFrom = 'home'; }
  if (page === 'cpn') { app.innerHTML = cpnV() + '<div class="toast"></div>'; bindCpn(); return; }
  if (page === 'fg') { app.innerHTML = fgV() + '<div class="toast"></div>'; bindFg(); return; }
  if (page === 'mgr') { app.innerHTML = mgrV() + '<div class="toast"></div>'; bindMgr(); return; }
  if (orderViews[page]) { app.innerHTML = orderViews[page]() + '<div class="toast"></div>'; bindOrder(); return; }
  if (page.startsWith('diy')) { app.innerHTML = views[page]() + '<div class="toast"></div>';
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { page = b.dataset.go; renderApp(); applyLangButtons(); });
    bindDIY(); return; }
  app.innerHTML = `<div class="scr">${views[page]()}</div>
    <nav class="nav">${tabs.map(([id,icon,k]) => id === 'qr'
      ? `<button class="qr" data-sheet><i>${ic(icon)}</i>${t(k)}</button>`
      : `<button class="${navOn===id?'on':''}" data-go="${id}">${ic(icon)}${t(k)}</button>`).join('')}</nav>
    <div class="dim ${sheetOpen?'on':''}" data-close></div><div class="sheet ${sheetOpen?'on':''}">${sheetV()}</div><div class="toast"></div>`;
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { page = b.dataset.go; sheetOpen = false; renderApp(); applyLangButtons(); });
  app.querySelectorAll('[data-sheet]').forEach(b => b.onclick = () => openSheet(true));
  app.querySelectorAll('[data-tpick]').forEach(b => b.onclick = () => openItem(b.dataset.tpick));
  app.querySelectorAll('[data-pick]').forEach(b => b.onclick = aiPickOne);
  bindMode();
  app.querySelectorAll('[data-close]').forEach(b => b.onclick = () => openSheet(false));
  app.querySelectorAll('[data-toast]').forEach(b => b.onclick = () => toast(t('toast')));
  app.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { LANG = LANG === 'zh' ? 'en' : 'zh'; localStorage.setItem('gtt-lang', LANG); applyLang(); });
  app.querySelectorAll('[data-replay]').forEach(b => b.onclick = () => build());
}
/* deep links: app.html#diy opens the creator directly, app.html#home skips the intro */
function deepLink(){ const h = location.hash.replace('#',''); if (h === 'resetlimit') { localStorage.removeItem('gtt-works'); location.replace(location.pathname + '#home'); return; } if (h === 'diy' || h === 'home' || h === 'menu' || h === 'nut' || h === 'mgr' || h === 'fitgo') { sp.style.transition = 'none'; sp.classList.add('out'); page = h === 'fitgo' ? 'fg' : h; if (h === 'fitgo') FG.from = 'home'; renderApp(); applyLangButtons(); } }
addEventListener('hashchange', () => deepLink());
function openSheet(on){ sheetOpen = on; app.querySelector('.dim').classList.toggle('on', on); app.querySelector('.sheet').classList.toggle('on', on); }
function toast(m){ const el = app.querySelector('.toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 1400); }
function applyLangButtons(){ document.querySelectorAll('.lang button').forEach(b => { b.classList.toggle('on', b.dataset.l === LANG);
  b.onclick = e => { e.stopPropagation(); LANG = b.dataset.l; localStorage.setItem('gtt-lang', LANG); applyLang(); }; }); }

/* ---------- when the app is embedded in the presentation deck ---------- */
if (window.parent !== window) {
  /* page-turn keys go up to the deck (postMessage, so it also works when the deck runs from local files) */
  document.addEventListener('keydown', e => {
    const t = e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || e.target.isContentEditable) return;
    if (['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Escape'].includes(e.key) || ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey) || (e.key === 'R' && e.shiftKey)) {
      e.preventDefault(); try { parent.postMessage({ gttKey: e.key, shift: e.shiftKey }, '*'); } catch (_) {} }
  });
  /* a mouse drag scrolls sideways rows (shapes, toppings, tabs) like a finger would */
  const scroller = el => { for (; el && el !== document.body; el = el.parentElement) { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) return el; } return null; };
  let d = null;
  document.addEventListener('mousedown', e => { if (e.button !== 0) return; const el = scroller(e.target); if (el) d = { el, x: e.clientX, left: el.scrollLeft, moved: false, snap: el.style.scrollSnapType, beh: el.style.scrollBehavior }; }, true);
  document.addEventListener('mousemove', e => { if (!d) return; const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) { d.moved = true; d.el.style.scrollSnapType = 'none'; d.el.style.scrollBehavior = 'auto'; d.el.style.cursor = 'grabbing'; document.body.style.userSelect = 'none'; }
    if (d.moved) { d.el.scrollLeft = d.left - dx; e.preventDefault(); } }, true);
  const end = () => { if (!d) return; const x = d; d = null; x.el.style.cursor = ''; document.body.style.userSelect = ''; x.el.style.scrollBehavior = x.beh; x.el.style.scrollSnapType = x.snap;
    if (x.moved) document.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true }); };
  document.addEventListener('mouseup', end, true); document.documentElement.addEventListener('mouseleave', end); addEventListener('blur', end);
  document.addEventListener('mouseover', e => { const el = scroller(e.target); if (el && !el.dataset.grab) { el.dataset.grab = 1; el.style.cursor = 'grab'; } }, true);
  /* Shift+R in the deck: every embedded phone forgets this session (cart, creations, FitGo holds, coupons, AI goals) and starts over in English */
  addEventListener('message', e => { if (e.source !== parent || !(e.data && e.data.gttReset)) return;
    ['gtt-works', 'gtt-orders', 'gtt-fg', 'gtt-cpn', 'gtt-aim', 'gtt-lang'].forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    location.reload(); });
}
