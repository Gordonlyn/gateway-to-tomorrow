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
  document.addEventListener('gtt-reset', () => { ROOM.works = {}; ROOM.emit();
    /* and every live phone in the deck goes back to its first screen */
    document.querySelectorAll('iframe').forEach(f => { try { if (f.contentWindow && !f.dataset.src) f.contentWindow.postMessage({ gttReset: 1 }, '*'); } catch (e) {} }); });
}

/* a number that pops when it changes */
function setNum(el, v){ if (!el) return; const s = String(v); if (el.textContent === s) return; el.textContent = s; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

/* ---------- live phone: same frame as the PPT screenshots (1278×2790, bezel 54, radius 170, 150px status bar) ---------- */
/* status bar on top (50 app px) and an iOS home-indicator strip at the bottom (HB app px) sit outside the app frame,
   so the app's bottom buttons are never hidden under the phone's rounded corners */
const HB = 26;
const appBg = hash => ({ fitgo:'#FFFCF3', mgr:'#FFFFFF' })[hash] || '#FBF6EE';
function livePhone(x, y, w, hash, dark, hh){
  const h = hh || w * 2790 / 1278, B = w * 54 / 1278, R = w * 170 / 1278, k = (w - 2 * B) / 390;
  return `<div class="lph ${dark ? 'dk' : ''}" style="${box(x, y, w, h)}border-radius:${R}px;padding:${B}px" data-w="${w}" data-h="${h}">
    <div class="lscr" style="border-radius:${R - B}px;background:${appBg(hash)}">
      <div class="lsb" style="height:${50 * k}px;font-size:${15 * k}px;padding:0 ${30 * k}px"><b>9:41</b><i style="width:${120 * k}px;height:${34 * k}px;top:${11 * k}px"></i><span class="lic"><svg viewBox="0 0 60 14" style="height:${12 * k}px"><rect x="0" y="9" width="3.4" height="5" rx="1"/><rect x="5" y="6" width="3.4" height="8" rx="1"/><rect x="10" y="3" width="3.4" height="11" rx="1"/><rect x="15" y="0" width="3.4" height="14" rx="1"/><path d="M29 12.5l2.3-2.6a3.2 3.2 0 00-4.6 0zM24.4 7.6l1.6 1.7a4.6 4.6 0 016.1 0l1.6-1.7a6.9 6.9 0 00-9.3 0zM22 5l1.6 1.7a8 8 0 0110.8 0L36 5a10.3 10.3 0 00-14 0z"/><rect x="40" y="1.5" width="17" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="41.8" y="3.3" width="13.4" height="7.4" rx="1.6"/><rect x="58" y="5" width="1.6" height="4" rx=".8"/></svg></span></div>
      <iframe data-src="app.html#${hash}" title="Live app" style="width:390px;height:${Math.floor((h - 2 * B) / k - 50 - HB)}px;transform:scale(${k})"></iframe>
      <div class="lhb" style="height:${HB * k}px"><i style="width:${134 * k}px;height:${5 * k}px"></i></div>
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
  f.dataset.cur = hash; ZM.querySelector('.lscr').style.background = appBg(hash);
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
  let last = '', seen = null;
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
        /* a creation that just arrived pops in with a short yellow glow */
        if (seen && !seen.has(w.no + '-' + w.t)) { void c.offsetWidth; c.classList.add('fresh'); }
      });
      seen = new Set(L.map(w => w.no + '-' + w.t));
    }
    const top = (f, names) => { const c = {}; L.forEach(w => { const v = w.cfg && f(w.cfg); if (v) c[v] = (c[v] || 0) + 1; }); const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return t ? [names[t[0]] || t[0], Math.round(t[1] / L.length * 100)] : null; };
    const rows = [top(c => c.shape, SH), top(c => c.mixed ? null : c.sauce, SA)].filter(Boolean);
    /* favourite bars grow from their last value to the new one */
    const fv = $('.favs', root), was = [...fv.querySelectorAll('.ft div')].map(d => d.style.width);
    fv.innerHTML = rows.length ? rows.map(([l, v], i) => `<div class="fr"><span>${esc(l)}</span><div class="ft"><div style="width:${was[i] || '0%'}"></div></div><b>${v}%</b></div>`).join('') : '<div class="fr wait">Favourites appear as entries come in</div>';
    requestAnimationFrame(() => requestAnimationFrame(() => fv.querySelectorAll('.ft div').forEach((d, i) => { if (rows[i]) d.style.width = rows[i][1] + '%'; })));
  });
};

/* p.10 co-creation: the poster dish becomes the room's own favourite creation */
FX.cocreate = root => {
  root.insertAdjacentHTML('beforeend', `<div class="pdish" style="${box(89, 426, 415, 186)}"><img src="slides/v12/dish.webp" alt=""></div><div class="psticker" style="display:none"></div>`);
  ROOM.on(s => {
    const L = s.works, d = $('.pdish', root), st = $('.psticker', root);
    if (!L.length) { if (!d.querySelector('img')) d.innerHTML = '<img src="slides/v12/dish.webp" alt="">'; st.style.display = 'none'; return; }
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

/* ---------- p.19 interactive financial model + risk map (team model v6, 12 months, HK$M) ---------- */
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
/* risk map frame, same as the PPT: demand 0–120% across, project cost 80–160% up, 5% cells coloured by net benefit */
const HM = { x:720, y:357.7, w:820.6, h:402.6, d0:0, d1:120, c0:80, c1:160, step:5 };
const HMC = [[-4, '#D9A6A1'], [0, '#EDD3CD'], [5, '#F7E7B4'], [15, '#DFEADB'], [25, '#B7D1B0'], [Infinity, '#8DB386']];
const fmCSS = `
.fm{position:absolute;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A}
.fm-kv{color:#FBD112;font-size:50px;font-weight:700;letter-spacing:-.5px;white-space:nowrap;line-height:1.15}
.fm-kv.neg{color:#FF8A80}
.fm-pills{display:flex;gap:6px}
.fm-pill{pointer-events:auto;cursor:pointer;width:88px;height:30px;box-sizing:border-box;border-radius:15px;border:1.5px solid #D0D0D0;background:#fff;font:700 16px/27px Arial;text-align:center;transition:.2s}
.fm-pill.on{background:#1A1A1A;border-color:#1A1A1A;color:#FBD112}
.fm-sl .lb{position:absolute;left:0;top:0;font-size:21px}
.fm-sl .vl{position:absolute;right:0;top:0;font-size:22px;font-weight:700}
.fm-tr{position:absolute;left:0;top:32px;width:560px;height:12px;border-radius:6px;background:#F4F4F4;pointer-events:auto;cursor:pointer}
.fm-tr::before{content:'';position:absolute;left:0;right:0;top:-14px;bottom:-14px}
.fm-fill{position:absolute;left:0;top:0;height:12px;border-radius:6px;background:#FBD112}
.fm-knob{position:absolute;top:-6px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#fff;border:1.5px solid #C9C9C9;box-shadow:0 2px 6px rgba(0,0,0,.18);cursor:grab;box-sizing:border-box}
.fm-tr.drag .fm-knob{cursor:grabbing;transform:scale(1.15)}
.fm-chip{pointer-events:auto;cursor:pointer;position:absolute;width:180px;height:36px;box-sizing:border-box;border-radius:18px;border:1.5px solid #D0D0D0;background:#fff;color:#6B6B6B;font:700 17.5px/33px Arial;text-align:center;transition:.2s}
.fm-chip.on{background:#FBD112;border-color:#FBD112;color:#1A1A1A}
.fm-sct{font-size:33.3px;font-weight:700;white-space:nowrap;transition:color .3s}
.fm-scs{font-size:16.7px;color:#6B6B6B;white-space:pre}
.fm-strip{background:#FFF4CC;border-radius:7px;font-size:20px;font-weight:700;line-height:44px;padding-left:22px;box-sizing:border-box;transition:background .3s}
.fm-strip.neg{background:#F6D9D9}
.fm-map{pointer-events:auto;cursor:crosshair;overflow:hidden}
.fm-map canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.fm-ln{position:absolute;pointer-events:none;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1),width .35s cubic-bezier(.2,.8,.2,1),height .35s cubic-bezier(.2,.8,.2,1)}
.fm-lh{height:0;border-top:1.6px dashed #555}
.fm-lv{width:0;border-left:1.6px dashed #555}
.fm-pt{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#FBD112;border:4px solid #1A1A1A;box-sizing:border-box;pointer-events:none;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 0 0 rgba(251,209,18,.7);animation:fmPulse 2s infinite}
@keyframes fmPulse{0%{box-shadow:0 0 0 0 rgba(26,26,26,.35)}70%{box-shadow:0 0 0 14px rgba(26,26,26,0)}100%{box-shadow:0 0 0 0 rgba(26,26,26,0)}}
.fm-tag{position:absolute;width:124px;height:30px;margin-left:-62px;border-radius:6px;background:#1A1A1A;color:#FBD112;font:700 18.3px/30px Arial;text-align:center;pointer-events:none;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1),color .3s}
.fm-tag.neg{color:#FF8A80}
.fm-zl{font-size:16.7px;font-weight:700;letter-spacing:1.7px;pointer-events:none}
.fm-tip{position:absolute;pointer-events:none;background:#fff;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.18);padding:7px 11px;font-size:15px;line-height:1.35;white-space:nowrap;opacity:0;transition:opacity .15s;z-index:5}
.fm-tip b{font-size:18px}
.fm-tip.on{opacity:1}
`;
FX.finmodel = root => {
  if (!document.getElementById('fm-css')) { const st = document.createElement('style'); st.id = 'fm-css'; st.textContent = fmCSS; document.head.appendChild(st); }
  const S = { d:100, m:100, c:100 };
  const kx = [80.4, 476.1, 835.8, 1195.5];
  let h = kx.map((x, i) => `<div class="fm fm-kv k${i}" style="${box(x, 206.4, 360)}"></div>`).join('');
  h += `<div class="fm fm-pills" style="${box(318, 304, 290)}">${Object.keys(FMS).map(n => `<div class="fm-pill" data-s="${n}">${n}</div>`).join('')}</div>`;
  FML.forEach((L, i) => {
    h += `<div class="fm fm-sl" data-k="${L.key}" style="${box(38, 354 + i * 78, 560, 50)}"><div class="vl"></div><div class="fm-tr"><div class="fm-fill"></div><div class="fm-knob"></div></div></div>`;
  });
  FMI.forEach((I, k) => h += `<div class="fm-chip" data-i="${k}" style="left:${38 + (k % 3) * 190}px;top:${606.6 + Math.floor(k / 3) * 48}px">${I.name}</div>`);
  h += `<div class="fm fm-sct" style="${box(60, 734, 520)}"></div><div class="fm fm-scs" style="${box(60, 780.8, 520)}"></div>`;
  h += `<div class="fm fm-map" style="${box(HM.x, HM.y, HM.w, HM.h)}"><canvas></canvas>
    <div class="fm-ln fm-lh"></div><div class="fm-ln fm-lv"></div><div class="fm-pt"></div><div class="fm-tag"></div>
    <div class="fm fm-zl" style="left:14px;top:10px;color:#8E2A22">LOSS</div><div class="fm fm-zl" style="right:14px;bottom:10px;color:#2F5E2A">PROFIT</div>
    <div class="fm-tip"></div></div>`;
  h += `<div class="fm fm-strip" style="${box(38, 820.4, 1523, 44)}"></div>`;
  root.insertAdjacentHTML('beforeend', h);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
  const money = v => (v < 0 ? '−' : '+') + 'HK$' + Math.abs(v).toFixed(1) + 'M';
  const short = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1) + 'M';
  const port = () => { let R = 0, Cn = 0, K = 0; FMI.forEach(I => { if (I.on) { R += I.rev; Cn += I.c; K += I.k; } }); return { R, Cn, K }; };
  const net = (P, d, m, c) => P.Cn * d / 100 * m / 100 - P.K * c / 100;
  const beAt = (P, m, c) => P.Cn > 0 && m > 0 ? P.K * c / (P.Cn * m / 100) : Infinity;   /* demand % where net = 0 */
  const colour = v => HMC.find(([t]) => v < t)[1];
  const X = d => (d - HM.d0) / (HM.d1 - HM.d0) * HM.w, Y = c => (HM.c1 - c) / (HM.c1 - HM.c0) * HM.h;
  /* canvas */
  const map = q('.fm-map'), cv = map.querySelector('canvas'), ctx = cv.getContext('2d'), DPR = 2.5;
  cv.width = Math.round(HM.w * DPR); cv.height = Math.round(HM.h * DPR);
  function paint(P){
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, HM.w, HM.h);
    for (let c = HM.c0; c < HM.c1; c += HM.step) for (let d = HM.d0; d < HM.d1; d += HM.step) {
      ctx.fillStyle = P.K > 0 ? colour(net(P, d + HM.step / 2, S.m, c + HM.step / 2)) : '#EEEEEE';
      const x0 = X(d), x1 = X(d + HM.step), y0 = Y(c + HM.step), y1 = Y(c);
      ctx.fillRect(Math.floor(x0 * DPR) / DPR, Math.floor(y0 * DPR) / DPR, Math.ceil((x1 - x0) * DPR + 1) / DPR, Math.ceil((y1 - y0) * DPR + 1) / DPR);
    }
    if (P.K > 0 && P.Cn > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, HM.w, HM.h); ctx.clip();
      ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 3.75; ctx.setLineDash([11, 7]);
      ctx.beginPath(); ctx.moveTo(X(beAt(P, S.m, HM.c0)), Y(HM.c0)); ctx.lineTo(X(beAt(P, S.m, HM.c1)), Y(HM.c1)); ctx.stroke(); ctx.restore();
    }
  }
  function draw(){
    const P = port(), N = net(P, S.d, S.m, S.c), Kc = P.K * S.c / 100, be = beAt(P, S.m, 100) * S.c / 100, be140 = beAt(P, S.m, 140);
    const kv = [P.K ? '+HK$' + (P.R * S.d / 100).toFixed(1) + 'M' : '—', P.K ? money(N) : '—', Kc > 0 ? (N < 0 ? "−" : "") + Math.abs(Math.round(N / Kc * 100)) + "%" : '—', isFinite(be) ? Math.round(be) + '% of plan' : '—'];
    kv.forEach((v, i) => { const el = q('.k' + i); setNum(el, v); el.classList.toggle('neg', (i === 1 || i === 2) && N < 0); });
    FML.forEach(L => {
      const el = q(`.fm-sl[data-k="${L.key}"]`), f = (S[L.key] - L.min) / (L.max - L.min) * 100;
      el.querySelector('.vl').textContent = S[L.key] + '%'; el.querySelector('.fm-fill').style.width = f + '%'; el.querySelector('.fm-knob').style.left = f + '%';
    });
    qa('.fm-pill').forEach(p => { const s = FMS[p.dataset.s]; p.classList.toggle('on', s.d === S.d && s.m === S.m && s.c === S.c); });
    qa('.fm-chip').forEach(ch => ch.classList.toggle('on', FMI[+ch.dataset.i].on));
    /* current scenario */
    const [tt, tc] = !P.K ? ['No initiative selected', '#6B6B6B'] : N < 0 ? ['Net loss', '#8E2A22'] : N < 5 ? ['Low return', '#9A7413'] : ['Positive return', '#3E7A4F'];
    const sct = q('.fm-sct'); sct.textContent = tt; sct.style.color = tc;
    q('.fm-scs').textContent = `${S.d}% demand  ·  ${S.c}% cost  ·  ${S.m}% contribution`;
    /* risk map + where we are on it */
    paint(P);
    const px = X(Math.min(HM.d1, Math.max(HM.d0, S.d))), py = Y(Math.min(HM.c1, Math.max(HM.c0, S.c)));
    Object.assign(q('.fm-lh').style, { left:'0px', top:py + 'px', width:px + 'px' });
    Object.assign(q('.fm-lv').style, { left:px + 'px', top:py + 'px', height:(HM.h - py) + 'px' });
    Object.assign(q('.fm-pt').style, { left:px + 'px', top:py + 'px' });
    const tag = q('.fm-tag'); tag.textContent = P.K ? short(N) : '—'; tag.classList.toggle('neg', N < 0);
    Object.assign(tag.style, { left:Math.min(HM.w - 66, Math.max(66, px)) + 'px', top:(py < 60 ? py + 22 : py - 50) + 'px' });
    /* one-line read-out */
    const st = q('.fm-strip'); st.classList.toggle('neg', N < 0);
    st.textContent = !P.K ? 'Switch at least one initiative on to see the economics.'
      : N >= 0 ? `Net benefit stays positive until demand falls below ${Math.round(be)}% of plan; with costs 40% over plan, below ${Math.round(be140)}%.`
      : `At these assumptions the plan loses ${money(N).replace('−', '')}; demand must reach ${Math.round(be)}% of plan to break even.`;
  }
  qa('.fm-pill').forEach(p => p.onclick = e => { e.stopPropagation(); Object.assign(S, FMS[p.dataset.s]); draw(); });
  qa('.fm-chip').forEach(ch => ch.onclick = e => {
    e.stopPropagation(); const I = FMI[+ch.dataset.i]; I.on = !I.on;
    if (I.id === 'cc' && I.on) FMI[0].on = false; if (I.id === 'ms' && I.on) FMI[5].on = false;
    draw();
  });
  qa('.fm-sl').forEach(el => {
    const L = FML.find(x => x.key === el.dataset.k), tr = el.querySelector('.fm-tr');
    const set = ev => { const b = tr.getBoundingClientRect(); let f = (ev.clientX - b.left) / b.width; f = Math.max(0, Math.min(1, f)); const v = Math.round((L.min + f * (L.max - L.min)) / 5) * 5; if (v !== S[L.key]) { S[L.key] = v; draw(); } };
    tr.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); tr.setPointerCapture(ev.pointerId); tr.classList.add('drag'); set(ev); });
    tr.addEventListener('pointermove', ev => { if (tr.classList.contains('drag')) set(ev); });
    const end = () => tr.classList.remove('drag'); tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
  });
  /* the map itself: hover reads a cell, click or drag moves the scenario there */
  const tip = q('.fm-tip');
  const at = ev => { const b = map.getBoundingClientRect(), fx = (ev.clientX - b.left) / b.width, fy = (ev.clientY - b.top) / b.height;
    return { fx, fy, d:Math.max(20, Math.min(HM.d1, Math.round((HM.d0 + fx * (HM.d1 - HM.d0)) / 5) * 5)), c:Math.max(HM.c0, Math.min(HM.c1, Math.round((HM.c1 - fy * (HM.c1 - HM.c0)) / 5) * 5)) }; };
  let mdrag = false;
  const moveTo = p => { if (p.d !== S.d || p.c !== S.c) { S.d = p.d; S.c = p.c; draw(); } };
  map.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); map.setPointerCapture(ev.pointerId); mdrag = true; moveTo(at(ev)); });
  map.addEventListener('pointermove', ev => {
    const p = at(ev); if (mdrag) moveTo(p);
    const P = port(), v = net(P, p.d, S.m, p.c);
    tip.innerHTML = `<b style="color:${v < 0 ? '#8E2A22' : '#2F5E2A'}">${P.K ? money(v) : '—'}</b><br>${p.d}% demand · ${p.c}% cost`;
    const x = p.fx * HM.w, y = p.fy * HM.h;
    tip.style.left = (x > HM.w - 220 ? x - 200 : x + 16) + 'px'; tip.style.top = (y > HM.h - 70 ? y - 62 : y + 16) + 'px'; tip.classList.add('on');
  });
  const mend = () => { mdrag = false; }; map.addEventListener('pointerup', mend); map.addEventListener('pointercancel', mend);
  map.addEventListener('pointerleave', () => tip.classList.remove('on'));
  draw();
};

window.DeckSlide = function(root, s, bus){
  if (!ROOM.started) { ROOM.started = true; startRoom(bus); }
  root.innerHTML = `<img class="bg" src="slides/v12/${String(s.n).padStart(2, '0')}.webp" alt="Page ${s.n}">`;
  /* appendix navigation: clickable index cards, section bar and ← Index button (rects in 1600×900 page units) */
  ((window.GTT_LINKS || {})[s.n] || []).forEach(([x, y, w, h, t]) => {
    const a = document.createElement('a'); a.className = 'dlk'; a.href = '#p' + t; a.title = 'Go to p.' + t;
    a.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; root.appendChild(a);
  });
  appxNav(root, s.n);
  if (s.fx && FX[s.fx]) { FX[s.fx](root, bus); wire(root); }
  if (window.GTT_ANIM) window.GTT_ANIM(root, s);
};

/* ---------- main page ⇄ appendix: the Café de Coral logo (top right) jumps to the matching appendix page;
   on every appendix page a "Back" pill returns to the page you came from (or the main page that section belongs to) ---------- */
const APPX_GO = { 1:22, 2:53, 3:42, 4:43, 5:49, 7:23, 8:23, 9:26, 11:29, 12:32, 14:35, 15:38, 17:53, 18:43, 19:56, 20:57 };
const APPX_CODE = { 22:'Q&A index', 23:'T1.1', 26:'T2.1', 29:'F1.1', 32:'F2.1', 35:'H1.1', 38:'H2.1', 42:'R1', 43:'R2', 49:'R8', 53:'FIN1', 56:'FIN4', 57:'E1' };
const APPX_BACK = n => n === 22 ? 2 : n <= 25 ? 7 : n <= 28 ? 9 : n <= 31 ? 11 : n <= 34 ? 12 : n <= 37 ? 14 : n <= 41 ? 15 : n === 42 ? 3 : n <= 45 ? 4 : n <= 47 ? 3 : n <= 50 ? 5 : n === 51 ? 4 : n === 52 ? 2 :
  n === 53 || n === 55 ? 17 : n === 54 ? 18 : n === 56 ? 19 : n <= 60 ? 20 : n === 61 ? 3 : n === 62 ? 7 : 12;
let appxFrom = 0;
const appxBackTo = n => appxFrom || APPX_BACK(n);
function appxNav(root, n){
  if (n <= 21) {
    root.addEventListener('gtt-enter', () => { appxFrom = 0; });
    const t = APPX_GO[n]; if (!t) return;
    const a = document.createElement('a'); a.className = 'dlk axlogo'; a.href = '#p' + t; a.title = 'Appendix ' + (APPX_CODE[t] || 'p.' + t);
    a.innerHTML = `<span>Appendix ${APPX_CODE[t] || ''} →</span>`; a.style.cssText = 'left:1405px;top:12px;width:186px;height:96px';
    a.addEventListener('click', () => { appxFrom = n; }); root.appendChild(a); return;
  }
  /* p.22 index: the logo goes back too; p.23+: a pill next to "← Index" */
  const a = document.createElement('a'); a.className = n === 22 ? 'dlk axlogo' : 'dlk axback'; a.href = '#p' + APPX_BACK(n);
  if (n === 22) a.style.cssText = 'left:1405px;top:12px;width:186px;height:96px';
  else a.style.cssText = 'left:1296px;top:26px;width:134px;height:32px';
  const paint = () => { const t = appxBackTo(n); a.href = '#p' + t; a.title = 'Back to p.' + t; a.innerHTML = n === 22 ? `<span>← Back to p.${t}</span>` : `↩ Back · p.${t}`; };
  paint(); root.addEventListener('gtt-enter', paint);
  a.addEventListener('click', e => { e.preventDefault(); const t = appxBackTo(n); appxFrom = 0; location.hash = '#p' + t; });
  root.appendChild(a);
}
})();
