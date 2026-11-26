/* ===== Round-2 deck: live layers drawn on top of the exported PPT pages (stage 1600×900, same coordinates as the PPT) ===== */
(function(){
const { $, esc } = GTT;
const C = window.GTT_CONFIG;
const BASE = C.SITE_URL.replace(/#.*$/, '').replace(/\/?$/, '/');
const SELF = (() => { try { return 'g' + localStorage.getItem('gtt-guest'); } catch (e) { return ''; } })();
const DEF = { shape:'classic', chop:'whole', tops:[], sauce:'tomato', mode:'pour', look:'none', cut:false, mixed:false };
const dish = cfg => { try { return drawDIY(Object.assign({}, DEF, cfg || {}, { tops: (cfg && Array.isArray(cfg.tops)) ? cfg.tops : [] }), []); } catch (e) { return ''; } };
const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;${h != null ? 'height:' + h + 'px;' : ''}`;

/* ---------- room data: people, works and orders under rooms/{ROOM} ---------- */
const ROOM = { people:{}, works:{}, subs:[] };
ROOM.on = f => { ROOM.subs.push(f); f(ROOM.stats()); };
ROOM.emit = () => { const s = ROOM.stats(); ROOM.subs.forEach(f => { try { f(s); } catch (e) { console.warn(e); } }); };
ROOM.stats = () => {
  const P = Object.entries(ROOM.people).filter(([id]) => id !== SELF).map(([id, v]) => Object.assign({ id }, v));
  const W = Object.values(ROOM.works).sort((a, b) => b.t - a.t);
  let orders = 0; P.forEach(p => { if (p.orders) orders += Object.keys(p.orders).length; });
  const goals = P.filter(p => p.nut && p.nut.goal);
  return { joined: P.length, works: W, orders, goals };
};
function startRoom(bus){
  bus.on(store => { ROOM.people = Object.assign({}, store); ROOM.emit(); });
  try { if (bus.mode === 'firebase') firebase.database().ref('rooms/' + C.ROOM + '/works').on('value', s => { const v = s.val() || {}; ROOM.works = {}; Object.values(v).forEach(w => ROOM.works[w.no + '-' + w.t] = w); ROOM.emit(); }); } catch (e) {}
  /* offline: phones embedded in the deck report through postMessage */
  addEventListener('message', e => { const w = e.data && e.data.gttWork; if (w) { ROOM.works[w.no + '-' + w.t] = w; ROOM.emit(); } });
  document.addEventListener('gtt-reset', () => { ROOM.works = {}; ROOM.emit(); });
}

/* a number that pops when it changes */
function setNum(el, v){ if (!el) return; const s = String(v); if (el.textContent === s) return; el.textContent = s; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

/* ---------- live phone: same frame as the PPT screenshots (1278×2790, bezel 54, radius 170, 150px status bar) ---------- */
function livePhone(x, y, w, hash, dark, hh){
  const h = hh || w * 2790 / 1278, B = w * 54 / 1278, R = w * 170 / 1278, k = (w - 2 * B) / 390;
  return `<div class="lph ${dark ? 'dk' : ''}" style="${box(x, y, w, h)}border-radius:${R}px;padding:${B}px" data-w="${w}" data-h="${h}">
    <div class="lscr" style="border-radius:${R - B}px">
      <div class="lsb" style="height:${50 * k}px;font-size:${15 * k}px;padding:0 ${30 * k}px"><b>9:41</b><i style="width:${120 * k}px;height:${34 * k}px;top:${11 * k}px"></i><span class="lic"><svg viewBox="0 0 60 14" style="height:${12 * k}px"><rect x="0" y="9" width="3.4" height="5" rx="1"/><rect x="5" y="6" width="3.4" height="8" rx="1"/><rect x="10" y="3" width="3.4" height="11" rx="1"/><rect x="15" y="0" width="3.4" height="14" rx="1"/><path d="M29 12.5l2.3-2.6a3.2 3.2 0 00-4.6 0zM24.4 7.6l1.6 1.7a4.6 4.6 0 016.1 0l1.6-1.7a6.9 6.9 0 00-9.3 0zM22 5l1.6 1.7a8 8 0 0110.8 0L36 5a10.3 10.3 0 00-14 0z"/><rect x="40" y="1.5" width="17" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="41.8" y="3.3" width="13.4" height="7.4" rx="1.6"/><rect x="58" y="5" width="1.6" height="4" rx=".8"/></svg></span></div>
      <iframe data-src="app.html#${hash}" title="Live app" style="width:390px;height:${Math.round((h - 2 * B) / k)}px;transform:scale(${k})"></iframe>
    </div><button class="lzoom" title="Enlarge (Z)">⤢</button></div>`;
}

/* ---------- shared big phone for "tap a screenshot to try it live" ---------- */
let ZM = null;
function zoomOpen(hash){
  if (!ZM) {
    ZM = document.createElement('div'); ZM.id = 'zm';
    ZM.innerHTML = `<div class="zbg"></div>${livePhone(600, 13, 400, hash, false)}<div class="zhint">Live app · Esc to close</div>`;
    document.getElementById('stage').appendChild(ZM);
    ZM.querySelector('.zbg').onclick = zoomClose;
    ZM.querySelector('.lzoom').onclick = zoomClose;
  }
  const f = ZM.querySelector('iframe');
  const want = 'app.html#' + hash;
  if (!f.getAttribute('src')) { f.src = want; hookFrame(f); }
  else if (f.dataset.cur !== hash) { try { f.contentWindow.location.hash = hash; } catch (e) { f.src = want; } }
  f.dataset.cur = hash;
  requestAnimationFrame(() => ZM.classList.add('on'));
}
function zoomClose(){ if (ZM) ZM.classList.remove('on'); wallClose(); document.querySelectorAll('.lph.big').forEach(p => unbig(p)); }
/* enlarge an in-slide live phone in place, so the app keeps its state */
function big(p){
  const w = +p.dataset.w, s = 830 / (+p.dataset.h || w * 2790 / 1278), r = p.getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(), sc = st.width / 1600;
  const cx = (r.left - st.left) / sc + w / 2, cy = (r.top - st.top) / sc + r.height / sc / 2;
  p.style.transform = `translate(${800 - cx}px,${450 - cy}px) scale(${s})`; p.classList.add('big');
  p.closest('.slide').classList.add('dim');
}
function unbig(p){ p.style.transform = ''; p.classList.remove('big'); const sl = p.closest('.slide'); if (sl) sl.classList.remove('dim'); }
window.GTT_ZOOM = { close: zoomClose, isOpen: () => !!(ZM && ZM.classList.contains('on')) || !!document.querySelector('.lph.big'),
  toggleOn(slide){ const p = slide.querySelector('.lph'); if (!p) return false; p.classList.contains('big') ? unbig(p) : big(p); return true; } };

/* keys pressed inside an embedded app still turn pages: the app posts them up (works on file:// too, where the frames are cross-origin);
   mouse drag on sideways rows is handled inside the app itself */
function hookFrame(f){}
addEventListener('message', e => {
  const k = e.data && e.data.gttKey; if (!k) return;
  if (![...document.querySelectorAll('iframe')].some(f => f.contentWindow === e.source)) return;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: !!e.data.shift }));
});
/* iframes load the first time their slide (or the one before it) is shown */
window.GTT_WAKE = el => el.querySelectorAll('iframe[data-src]').forEach(f => { f.src = f.dataset.src; f.removeAttribute('data-src'); hookFrame(f); });

function wire(root){
  root.querySelectorAll('.lph .lzoom').forEach(b => b.onclick = e => { e.stopPropagation(); const p = b.closest('.lph'); p.classList.contains('big') ? unbig(p) : big(p); });
  root.querySelectorAll('.hot').forEach(h => h.onclick = () => zoomOpen(h.dataset.hash));
}
const hot = (x, y, w, h, hash, label) => `<div class="hot" data-hash="${hash}" style="${box(x, y, w, h)}"><span>${label || 'Tap to try it live'}</span></div>`;
const liveTag = (x, y, txt, dark) => `<div class="ltag ${dark ? 'dk' : ''}" style="left:${x}px;top:${y}px"><i></i>${txt}</div>`;

/* ---------- "+N more entries" opens every creation in the room (live, scrollable; Esc / × / backdrop closes) ---------- */
let WA = null, waOn = false;
const wcard = w => `<div class="wc"><div class="wi">${dish(w.cfg)}</div><div class="wnm">${esc(w.name || 'Untitled')}</div><div class="wby">${esc(w.guest || '')} · #${esc(w.no)}</div></div>`;
function wallDraw(){
  if (!WA || !waOn) return;
  const L = ROOM.stats().works;
  WA.querySelector('.wah b').textContent = L.length;
  const key = L.map(w => w.no + '-' + w.t).join('|');
  if (WA.dataset.key !== key) { WA.dataset.key = key; WA.querySelector('.wal').innerHTML = L.map(wcard).join(''); }
}
function wallOpen(){
  if (!WA) {
    WA = document.createElement('div'); WA.id = 'wa';
    WA.innerHTML = `<div class="zbg"></div><div class="wap"><div class="wah"><span><i></i>ALL CREATIONS · <b>0</b> entries</span><button class="wax" title="Close (Esc)">×</button></div><div class="wal"></div></div>`;
    document.getElementById('stage').appendChild(WA);
    WA.querySelector('.zbg').onclick = wallClose; WA.querySelector('.wax').onclick = wallClose;
    ROOM.on(wallDraw);
  }
  waOn = true; wallDraw(); WA.querySelector('.wal').scrollTop = 0;
  requestAnimationFrame(() => WA.classList.add('on'));
}
function wallClose(){ waOn = false; if (WA) WA.classList.remove('on'); }

/* ---------- page layers ---------- */
const FX = {};

/* p.2 cover: live join counter where the PPT has "128 people joined" */
FX.cover = root => {
  root.insertAdjacentHTML('beforeend', `<div class="cnt" style="${box(1175, 660, 278, 100)}"><div class="c1"><i>●</i>&nbsp; LIVE</div><div class="c2"><b class="nj">0</b>&nbsp; people joined</div></div>`);
  ROOM.on(s => setNum($('.nj', root), s.joined));
};

/* p.8 Meal Studio: the three screenshots open the real creator */
FX.meal = root => {
  root.insertAdjacentHTML('beforeend', [87, 337, 587].map(x => hot(x, 226, 202, 442, 'diy')).join(''));
};

/* p.9 live experience: real phone + live wall + room favourites */
FX.diy = root => {
  const SH = { classic:'Classic Bake', onigiri:'Onigiri', burger:'Rice Burger', balls:'Rice Bites' };
  const SA = { tomato:'Tomato sauce', pepper:'Black pepper sauce', curry:'Curry sauce' };
  const X = [840, 1086, 1331], Y = [248, 416, 584];
  root.insertAdjacentHTML('beforeend', `
    ${livePhone(447, 194, 298, 'diy', false)}
    <div class="wcnt" style="${box(1300, 194, 261, 30)}"><i></i><b class="wn">0</b>&nbsp;entries</div>
    <div class="wgrid">${Y.map(y => X.map(x => `<div class="wc" style="${box(x, y, 230, 152)}"></div>`).join('')).join('')}</div>
    <div class="favs" style="${box(840, 796, 721, 60)}"></div>`);
  const cells = root.querySelectorAll('.wc');
  cells[8].onclick = () => { if (cells[8].classList.contains('more')) wallOpen(); };
  let last = '';
  ROOM.on(s => {
    const L = s.works; setNum($('.wn', root), L.length);
    const key = L.slice(0, 9).map(w => w.no + '-' + w.t).join('|') + '#' + L.length;
    if (key !== last) {
      last = key;
      cells.forEach((c, i) => {
        const w = L[i];
        if (i === 8 && L.length > 9) { c.className = 'wc more'; c.innerHTML = `<b>+${L.length - 8}</b><span>more entries</span><em>Tap to see all</em>`; return; }
        if (!w) { c.className = 'wc empty'; c.innerHTML = `<span>${i === 0 ? 'Waiting for the first creation…' : ''}</span>`; return; }
        c.className = 'wc' + (i === 0 ? ' new' : '');
        c.innerHTML = `<div class="wi">${dish(w.cfg)}</div><div class="wnm">${esc(w.name || 'Untitled')}</div><div class="wby">${esc(w.guest || '')} · #${esc(w.no)}</div>`;
      });
    }
    const top = (f, names) => { const c = {}; L.forEach(w => { const v = w.cfg && f(w.cfg); if (v) c[v] = (c[v] || 0) + 1; }); const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return t ? [names[t[0]] || t[0], Math.round(t[1] / L.length * 100)] : null; };
    const rows = [top(c => c.shape, SH), top(c => c.mixed ? null : c.sauce, SA)].filter(Boolean);
    $('.favs', root).innerHTML = rows.length ? rows.map(([l, v]) => `<div class="fr"><span>${esc(l)}</span><div class="ft"><div style="width:${v}%"></div></div><b>${v}%</b></div>`).join('') : '<div class="fr wait">Favourites appear as entries come in</div>';
  });
};

/* p.10 co-creation: the poster dish becomes the room's own favourite creation */
FX.cocreate = root => {
  root.insertAdjacentHTML('beforeend', `<div class="pdish" style="${box(89, 426, 415, 186)}"><img src="slides/v11/dish.webp" alt=""></div><div class="psticker" style="display:none"></div>`);
  ROOM.on(s => {
    const L = s.works, d = $('.pdish', root), st = $('.psticker', root);
    if (!L.length) { if (!d.querySelector('img')) d.innerHTML = '<img src="slides/v11/dish.webp" alt="">'; st.style.display = 'none'; return; }
    /* the most-chosen base + sauce in the room; its most recent entry stands for it */
    const sig = w => (w.cfg && w.cfg.shape) + '/' + (w.cfg && (w.cfg.mixed ? 'mix' : w.cfg.sauce));
    const c = {}; L.forEach(w => c[sig(w)] = (c[sig(w)] || 0) + 1);
    const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0], w = L.find(x => sig(x) === best);
    d.innerHTML = dish(w.cfg);
    st.style.display = '';
    st.innerHTML = `<small><i></i>FROM THIS ROOM</small><b>${esc(w.name || 'Untitled')}</b><span>${esc(w.guest || '')} · top pick of ${L.length} ${L.length === 1 ? 'entry' : 'entries'}</span>`;
  });
};

/* p.13 copilot: screen 01 is the live manager view reading this room */
FX.copilot = root => {
  root.insertAdjacentHTML('beforeend', livePhone(87, 226, 202, 'mgr', true) + liveTag(124, 650, 'LIVE · THIS ROOM', true) + hot(337, 226, 202, 442, 'mgr') + hot(587, 226, 202, 442, 'mgr'));
};

/* p.12 FitGo: the phone next to the fridge is the real FitGo flow (Find → Choose → Collect); Z or ⤢ enlarges it */
FX.fitgo = root => {
  root.insertAdjacentHTML('beforeend', livePhone(384, 230, 184, 'fitgo', false, 381) + liveTag(393, 205, 'LIVE · PRESS Z'));
};

/* p.15 nutrition: screen 3 is the live AI picker; 1 and 2 open the menu */
FX.nutrition = root => {
  root.insertAdjacentHTML('beforeend', livePhone(820, 228, 177, 'nut', false) + hot(135, 228, 177, 386, 'menu') + hot(449, 228, 177, 386, 'menu')
    + `<div class="ltag" style="left:745px;top:203px"><i></i><b class="ng">0</b>&nbsp;goals</div>`);
  ROOM.on(s => setNum($('.ng', root), s.goals.length));
};

/* p.20 closing: what the room did tonight */
FX.closing = root => {
  root.insertAdjacentHTML('beforeend', `<div class="recap" style="${box(1066, 700, 401, 92)}"><div class="rk"><i></i>LIVE · THIS ROOM TODAY</div>
    <div class="rr"><div><b class="r1">0</b><span>joined</span></div><div><b class="r2">0</b><span>creations</span></div><div><b class="r3">0</b><span>goals set</span></div><div><b class="r4">0</b><span>orders</span></div></div></div>`);
  ROOM.on(s => { setNum($('.r1', root), s.joined); setNum($('.r2', root), s.works.length); setNum($('.r3', root), s.goals.length); setNum($('.r4', root), s.orders); });
};

/* ---------- p.18 interactive financial model (team model v6, 12 months, HK$M) ---------- */
const FMI = [
  { id:'ms', name:'Meal Studio', rev:16.541, c:8.495, k:0.326, on:true },
  { id:'fg', name:'FitGo', rev:13.632, c:9.589, k:6.660, on:true },
  { id:'ai', name:'AI Copilot', rev:3.125, c:4.541, k:0.298, on:true },
  { id:'hn', name:'Smart Nutrition', rev:6.160, c:2.622, k:0.061, on:true },
  { id:'hl', name:'Active Lifestyle', rev:21.102, c:8.981, k:1.542, on:true },
  { id:'cc', name:'Co-Creation (alt.)', rev:0.012, c:0.006, k:0.017, on:false }
];
const FMS = { Downside:{ d:60, m:90, c:120 }, Base:{ d:100, m:100, c:100 }, Upside:{ d:120, m:100, c:90 } };
const FML = [ { key:'d', name:'Demand achievement', min:20, max:140 }, { key:'m', name:'Contribution per order vs plan', min:60, max:120 }, { key:'c', name:'Project cost vs plan', min:80, max:160 } ];
const fmCSS = `
.fm{position:absolute;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A}
.fm-kpi{background:#1A1A1A;border-radius:16px}
.fm-kl{color:#E6E6E6;font-size:18px}
.fm-kv{color:#FBD112;font-size:50px;font-weight:700;letter-spacing:-1px;white-space:nowrap}
.fm-kv.neg{color:#FF8A80}
.fm-dv{position:absolute;width:1px;background:rgba(255,255,255,.22)}
.fm-h{color:#B8962E;font-size:17.5px;font-weight:700;letter-spacing:.12em}
.fm-pills{display:flex;gap:8px}
.fm-pill{pointer-events:auto;cursor:pointer;width:88px;height:30px;border-radius:15px;border:1.5px solid #D0D0D0;background:#fff;font:700 16px/27px Arial;text-align:center;transition:.2s}
.fm-pill.on{background:#1A1A1A;border-color:#1A1A1A;color:#FBD112}
.fm-sl .lb{position:absolute;left:0;top:0;font-size:21px}
.fm-sl .vl{position:absolute;right:0;top:0;font-size:22px;font-weight:700}
.fm-tr{position:absolute;left:0;top:32px;width:560px;height:12px;border-radius:6px;background:#F4F4F4;pointer-events:auto;cursor:pointer}
.fm-tr::before{content:'';position:absolute;left:0;right:0;top:-14px;bottom:-14px}
.fm-fill{position:absolute;left:0;top:0;height:12px;border-radius:6px;background:#FBD112}
.fm-knob{position:absolute;top:-6px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#fff;border:1.5px solid #C9C9C9;box-shadow:0 2px 6px rgba(0,0,0,.18);cursor:grab}
.fm-tr.drag .fm-knob{cursor:grabbing;transform:scale(1.15)}
.fm-chip{pointer-events:auto;cursor:pointer;position:absolute;width:180px;height:36px;border-radius:18px;border:1.5px solid #D0D0D0;background:#fff;color:#6B6B6B;font:700 17px/33px Arial;text-align:center;transition:.2s}
.fm-chip.on{background:#FBD112;border-color:#FBD112;color:#1A1A1A}
.fm-panel{background:#F4F4F4;border-radius:14px}
.fm-ax{font-size:16.5px;color:#6B6B6B}
.fm-ch{font-size:17.5px;font-weight:700;text-align:center}
.fm-cell{pointer-events:auto;cursor:pointer;position:absolute;width:130px;height:38px;border-radius:6px;font-size:19px;text-align:center;line-height:38px;background:#E3EFE6;transition:background .25s}
.fm-cell.neg{background:#F6D9D9;color:#9B1C1C}
.fm-cell.cur{background:#FBD112;font-weight:700}
.fm-cell:hover{outline:2px solid #1A1A1A}
.fm-bar{position:absolute;bottom:0;width:150px;border-radius:4px 4px 0 0;transition:height .35s cubic-bezier(.2,.8,.2,1)}
.fm-bv{position:absolute;width:150px;text-align:center;font-size:20px;font-weight:700;transition:bottom .35s cubic-bezier(.2,.8,.2,1)}
.fm-bn{position:absolute;width:150px;text-align:center;font-size:16.5px;color:#6B6B6B}
.fm-strip{background:#FFF4CC;border-radius:8px;font-size:20px;font-weight:700;line-height:44px;padding-left:22px;transition:background .3s}
.fm-strip.neg{background:#F6D9D9}
`;
FX.finmodel = root => {
  if (!document.getElementById('fm-css')) { const st = document.createElement('style'); st.id = 'fm-css'; st.textContent = fmCSS; document.head.appendChild(st); }
  const S = { d:100, m:100, c:100 };
  const kx = [80, 476, 836, 1196];
  let h = `<div class="fm fm-kpi" style="${box(38, 154, 1523, 134)}"></div>`;
  ['Incremental revenue', 'Net project benefit', 'Return on project cost', 'Break-even demand'].forEach((l, i) => {
    h += `<div class="fm fm-kl" style="${box(kx[i], 175, 340)}">${l}</div><div class="fm fm-kv k${i}" style="${box(kx[i], 204, 360)}"></div>`;
  });
  [440, 800, 1160].forEach(x => h += `<div class="fm fm-dv" style="left:${x}px;top:178px;height:86px"></div>`);
  h += `<div class="fm fm-h" style="${box(38, 312, 300)}">STRESS TEST</div><div class="fm fm-pills" style="${box(318, 304, 290)}">${Object.keys(FMS).map(n => `<div class="fm-pill" data-s="${n}">${n}</div>`).join('')}</div>`;
  FML.forEach((L, i) => {
    h += `<div class="fm fm-sl" data-k="${L.key}" style="${box(38, 354 + i * 78, 560, 50)}"><div class="lb">${L.name}</div><div class="vl"></div><div class="fm-tr"><div class="fm-fill"></div><div class="fm-knob"></div></div></div>`;
  });
  h += `<div class="fm" style="${box(38, 594, 560)}font-size:16px;font-weight:700;color:#6B6B6B;letter-spacing:.08em">PORTFOLIO · TAP TO SWITCH AN INITIATIVE ON OR OFF</div>`;
  FMI.forEach((I, k) => h += `<div class="fm-chip" data-i="${k}" style="left:${38 + (k % 3) * 190}px;top:${620 + Math.floor(k / 3) * 48}px">${I.name}</div>`);
  h += `<div class="fm fm-h" style="${box(630, 312, 700)}">NET BENEFIT SENSITIVITY · HK$M</div>` + liveTag(1388, 306, 'LIVE · TRY IT');
  h += `<div class="fm fm-panel" style="${box(630, 344, 931, 396)}"></div>`;
  h += `<div class="fm fm-ax" style="${box(650, 356, 140)}">Cost vs plan ↓</div><div class="fm fm-ax" style="${box(760, 356, 780)}text-align:center">Demand achievement →</div>`;
  const D = [40, 60, 80, 100, 120], CO = [80, 100, 120, 140];
  D.forEach((d, j) => h += `<div class="fm fm-ch" style="${box(760 + j * 150, 380, 130)}">${d}%</div>`);
  CO.forEach((c, i) => {
    h += `<div class="fm fm-ch" style="${box(650, 410 + i * 48 + 9, 90)}text-align:left">${c}%</div>`;
    D.forEach((d, j) => h += `<div class="fm-cell" data-d="${d}" data-c="${c}" style="left:${760 + j * 150}px;top:${410 + i * 48}px"></div>`);
  });
  const BX = [820, 1050, 1280], BB = 708;
  ['Contribution', 'Project cost', 'Net benefit'].forEach((n, k) => {
    h += `<div class="fm" style="${box(BX[k], BB - 100, 150, 100)}"><div class="fm-bar b${k}" style="left:0;background:${['#FBD112', '#9A9A9A', '#1A1A1A'][k]}"></div></div><div class="fm fm-bv v${k}" style="left:${BX[k]}px"></div><div class="fm fm-bn" style="left:${BX[k]}px;top:${BB + 4}px">${n}</div>`;
  });
  h += `<div class="fm" style="left:780px;top:${BB}px;width:750px;height:1px;background:#BBBBBB"></div>`;
  h += `<div class="fm fm-strip" style="${box(38, 758, 1523, 44)}"></div>`;
  root.insertAdjacentHTML('beforeend', h);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
  const f1 = v => (Math.abs(v) >= 9.95 ? v.toFixed(1) : v.toFixed(1));
  const money = v => (v < 0 ? '−' : '+') + 'HK$' + Math.abs(v).toFixed(1) + 'M';
  function calc(d, m, c){
    let R = 0, Cn = 0, K = 0; FMI.forEach(I => { if (I.on) { R += I.rev; Cn += I.c; K += I.k; } });
    return { R: R * d / 100, C: Cn * d / 100 * m / 100, K: K * c / 100, Cbase: Cn, Kbase: K, get N(){ return this.C - this.K; } };
  }
  function draw(){
    const r = calc(S.d, S.m, S.c), N = r.N, be = r.Cbase > 0 ? r.K / (r.Cbase * S.m / 100) * 100 : 0;
    const kv = [money(r.R).replace('−', '+'), money(N), r.K > 0 ? Math.round(N / r.K * 100) + '%' : '—', be > 0 ? Math.round(be) + '% of plan' : '—'];
    kv.forEach((v, i) => { const el = q('.k' + i); setNum(el, v); el.classList.toggle('neg', i < 3 && N < 0 && i > 0); });
    FML.forEach(L => {
      const el = q(`.fm-sl[data-k="${L.key}"]`), f = (S[L.key] - L.min) / (L.max - L.min) * 100;
      el.querySelector('.vl').textContent = S[L.key] + '%'; el.querySelector('.fm-fill').style.width = f + '%'; el.querySelector('.fm-knob').style.left = f + '%';
    });
    qa('.fm-pill').forEach(p => { const s = FMS[p.dataset.s]; p.classList.toggle('on', s.d === S.d && s.m === S.m && s.c === S.c); });
    qa('.fm-chip').forEach(ch => ch.classList.toggle('on', FMI[+ch.dataset.i].on));
    qa('.fm-cell').forEach(el => {
      const v = calc(+el.dataset.d, S.m, +el.dataset.c).N; el.textContent = f1(v);
      el.classList.toggle('neg', v < 0); el.classList.toggle('cur', +el.dataset.d === S.d && +el.dataset.c === S.c);
    });
    const sc = 95 / 60, vals = [r.C, r.K, N];
    vals.forEach((v, k) => { const hgt = Math.max(0, Math.min(100, v * sc)); q('.b' + k).style.height = hgt + 'px'; const vb = q('.v' + k); vb.style.top = (BB - hgt - 26) + 'px'; vb.textContent = f1(v); vb.style.color = v < 0 ? '#C8261E' : '#1A1A1A'; });
    const st = q('.fm-strip');
    st.classList.toggle('neg', N < 0);
    st.textContent = !r.Kbase ? 'Switch at least one initiative on to see the economics.'
      : N >= 0 ? `Under these assumptions the plan returns ${money(N)} net; it stays positive until demand falls below ${Math.round(be)}% of plan.`
      : `Under these assumptions the plan loses ${money(N).replace('−', '')}; demand must reach ${Math.round(be)}% of plan to break even.`;
  }
  qa('.fm-pill').forEach(p => p.onclick = e => { e.stopPropagation(); Object.assign(S, FMS[p.dataset.s]); draw(); });
  qa('.fm-cell').forEach(el => el.onclick = e => { e.stopPropagation(); S.d = +el.dataset.d; S.c = +el.dataset.c; draw(); });
  qa('.fm-chip').forEach(ch => ch.onclick = e => {
    e.stopPropagation(); const I = FMI[+ch.dataset.i]; I.on = !I.on;
    if (I.id === 'cc' && I.on) FMI[0].on = false; if (I.id === 'ms' && I.on) FMI[5].on = false;
    draw();
  });
  qa('.fm-sl').forEach(el => {
    const L = FML.find(x => x.key === el.dataset.k), tr = el.querySelector('.fm-tr');
    const set = ev => { const b = tr.getBoundingClientRect(); let f = (ev.clientX - b.left) / b.width; f = Math.max(0, Math.min(1, f)); S[L.key] = Math.round((L.min + f * (L.max - L.min)) / 5) * 5; draw(); };
    tr.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); tr.setPointerCapture(ev.pointerId); tr.classList.add('drag'); set(ev); });
    tr.addEventListener('pointermove', ev => { if (tr.classList.contains('drag')) set(ev); });
    const end = () => tr.classList.remove('drag'); tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
  });
  draw();
};

window.DeckSlide = function(root, s, bus){
  if (!ROOM.started) { ROOM.started = true; startRoom(bus); }
  root.innerHTML = `<img class="bg" src="slides/v11/${String(s.n).padStart(2, '0')}.webp" alt="Page ${s.n}">`;
  /* appendix navigation: clickable index cards, section bar and ← Index button (rects in 1600×900 page units) */
  ((window.GTT_LINKS || {})[s.n] || []).forEach(([x, y, w, h, t]) => {
    const a = document.createElement('a'); a.className = 'dlk'; a.href = '#p' + t; a.title = 'Go to p.' + t;
    a.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; root.appendChild(a);
  });
  if (s.fx && FX[s.fx]) { FX[s.fx](root, bus); wire(root); }
};
})();
