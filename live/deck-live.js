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
function livePhone(x, y, w, hash, dark){
  const h = w * 2790 / 1278, B = w * 54 / 1278, R = w * 170 / 1278, k = (w - 2 * B) / 390;
  return `<div class="lph ${dark ? 'dk' : ''}" style="${box(x, y, w, h)}border-radius:${R}px;padding:${B}px" data-w="${w}">
    <div class="lscr" style="border-radius:${R - B}px">
      <div class="lsb" style="height:${50 * k}px;font-size:${15 * k}px;padding:0 ${30 * k}px"><b>9:41</b><i style="width:${120 * k}px;height:${34 * k}px;top:${11 * k}px"></i><span class="lic"><svg viewBox="0 0 60 14" style="height:${12 * k}px"><rect x="0" y="9" width="3.4" height="5" rx="1"/><rect x="5" y="6" width="3.4" height="8" rx="1"/><rect x="10" y="3" width="3.4" height="11" rx="1"/><rect x="15" y="0" width="3.4" height="14" rx="1"/><path d="M29 12.5l2.3-2.6a3.2 3.2 0 00-4.6 0zM24.4 7.6l1.6 1.7a4.6 4.6 0 016.1 0l1.6-1.7a6.9 6.9 0 00-9.3 0zM22 5l1.6 1.7a8 8 0 0110.8 0L36 5a10.3 10.3 0 00-14 0z"/><rect x="40" y="1.5" width="17" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="41.8" y="3.3" width="13.4" height="7.4" rx="1.6"/><rect x="58" y="5" width="1.6" height="4" rx=".8"/></svg></span></div>
      <iframe data-src="app.html#${hash}" title="Live app" style="width:390px;height:844px;transform:scale(${k})"></iframe>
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
  const w = +p.dataset.w, s = 830 / (w * 2790 / 1278), r = p.getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(), sc = st.width / 1600;
  const cx = (r.left - st.left) / sc + w / 2, cy = (r.top - st.top) / sc + r.height / sc / 2;
  p.style.transform = `translate(${800 - cx}px,${450 - cy}px) scale(${s})`; p.classList.add('big');
  p.closest('.slide').classList.add('dim');
}
function unbig(p){ p.style.transform = ''; p.classList.remove('big'); const sl = p.closest('.slide'); if (sl) sl.classList.remove('dim'); }
window.GTT_ZOOM = { close: zoomClose, isOpen: () => !!(ZM && ZM.classList.contains('on')) || !!document.querySelector('.lph.big'),
  toggleOn(slide){ const p = slide.querySelector('.lph'); if (!p) return false; p.classList.contains('big') ? unbig(p) : big(p); return true; } };

/* keys pressed inside an embedded app still turn pages (same origin only) */
/* mouse drag scrolls the app's sideways rows (shapes, toppings, tabs) like a finger would */
function dragScroll(doc){
  const win = doc.defaultView;
  const scroller = el => { for (; el && el !== doc.body; el = el.parentElement) { const cs = win.getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) return el; } return null; };
  let d = null;
  doc.addEventListener('mousedown', e => { if (e.button !== 0) return; const el = scroller(e.target); if (el) d = { el, x: e.clientX, left: el.scrollLeft, moved: false, snap: el.style.scrollSnapType, beh: el.style.scrollBehavior }; }, true);
  doc.addEventListener('mousemove', e => { if (!d) return; const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) { d.moved = true; d.el.style.scrollSnapType = 'none'; d.el.style.scrollBehavior = 'auto'; d.el.style.cursor = 'grabbing'; doc.body.style.userSelect = 'none'; }
    if (d.moved) { d.el.scrollLeft = d.left - dx; e.preventDefault(); } }, true);
  const end = () => { if (!d) return; const x = d; d = null; x.el.style.cursor = ''; doc.body.style.userSelect = ''; x.el.style.scrollBehavior = x.beh; x.el.style.scrollSnapType = x.snap;
    if (x.moved) doc.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true }); };
  doc.addEventListener('mouseup', end, true); doc.documentElement.addEventListener('mouseleave', end); win.addEventListener('blur', end);
  /* show a grab cursor over rows that can move */
  doc.addEventListener('mouseover', e => { const el = scroller(e.target); if (el && !el.dataset.grab) { el.dataset.grab = 1; el.style.cursor = 'grab'; } }, true);
}
function hookFrame(f){
  f.addEventListener('load', () => { try { dragScroll(f.contentDocument); } catch (e) {} try {
    f.contentDocument.addEventListener('keydown', e => {
      const t = e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || e.target.isContentEditable) return;
      if (['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Escape'].includes(e.key) || ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey)) { e.preventDefault(); document.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, shiftKey: e.shiftKey })); }
    });
  } catch (e) {} });
}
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
  root.insertAdjacentHTML('beforeend', `<div class="pdish" style="${box(89, 426, 415, 186)}"><img src="slides/v5/dish.webp" alt=""></div><div class="psticker" style="display:none"></div>`);
  ROOM.on(s => {
    const L = s.works, d = $('.pdish', root), st = $('.psticker', root);
    if (!L.length) { if (!d.querySelector('img')) d.innerHTML = '<img src="slides/v5/dish.webp" alt="">'; st.style.display = 'none'; return; }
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

window.DeckSlide = function(root, s, bus){
  if (!ROOM.started) { ROOM.started = true; startRoom(bus); }
  root.innerHTML = `<img class="bg" src="slides/v5/${String(s.n).padStart(2, '0')}.webp" alt="Page ${s.n}">`;
  if (s.fx && FX[s.fx]) { FX[s.fx](root, bus); wire(root); }
};
})();
