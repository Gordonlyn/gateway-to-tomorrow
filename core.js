/* ===== Core: sync bus, scoring, shared helpers ===== */
(function(){
const C = window.GTT_CONFIG, D = window.GTT_DATA;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Bus: local store always; Firebase mirrors it when reachable ----------
   people/{id} = { name, nut:{...}, diy:{...}, t } */
function makeBus(){
  const store = {}, subs = [];
  let ref = null;
  const bus = { mode:'local', connected:false };
  const emit = () => subs.forEach(f => f(store));
  const merge = (id, d) => { store[id] = Object.assign({}, store[id], d, { t: Date.now() }); };
  bus.send = (id, d) => {
    merge(id, d); emit();
    if (ref) try { ref.child(id).update(Object.assign({}, d, { t: firebase.database.ServerValue.TIMESTAMP })); } catch(e){}
  };
  bus.on = f => { subs.push(f); f(store); };
  bus.reset = () => { for (const k in store) delete store[k]; emit(); if (ref) { ref.remove(); ref.parent.child('works').remove(); ref.parent.child('resetAt').set(firebase.database.ServerValue.TIMESTAMP); } document.dispatchEvent(new Event('gtt-reset')); };
  bus.status = () => bus.mode === 'local' ? 'Offline mode: this computer only'
      : bus.connected ? '● Live · synced' : '○ Connecting… (works offline meanwhile)';
  try {
    if (C.FIREBASE && window.firebase) {
      firebase.initializeApp(C.FIREBASE);
      const db = firebase.database();
      ref = db.ref('rooms/' + C.ROOM + '/people');
      bus.mode = 'firebase';
      db.ref('.info/connected').on('value', s => { bus.connected = !!s.val(); document.dispatchEvent(new Event('gtt-conn')); });
      ref.on('value', s => {
        const v = s.val() || {};
        for (const k in store) if (!(k in v) && !k.startsWith('local-')) delete store[k];
        for (const k in v) store[k] = v[k];
        emit();
      });
    }
  } catch (e) { console.warn('Firebase unavailable, offline mode', e); bus.mode = 'local'; }
  return bus;
}

/* ---------- Healthier: AI best-fit scoring ---------- */
function score(m, G){
  let s = 100;
  if (G.kcal && m.k > G.kcal) s -= (m.k - G.kcal) / 6;
  if (G.prot && m.p < G.prot) s -= (G.prot - m.p) * 2.2;
  if (G.carb && m.c > 60) s -= (m.c - 60) / 2.5;
  if (m.$ > 50) s -= (m.$ - 50) * 0.6;
  if (m.f > 20) s -= (m.f - 20) / 2;
  if (G.kcal) s -= Math.abs(m.k - 0.92 * G.kcal) / 40;
  return Math.max(5, Math.round(s - 4));
}
function rank(G){
  return D.menu.map(m => Object.assign({}, m, { out: G.excl.some(x => m.t.includes(x)), s: score(m, G) }))
    .sort((a, b) => (a.out - b.out) || (b.s - a.s));
}
function goalText(G){
  const a = [];
  if (G.kcal) a.push('≤' + G.kcal + ' kcal');
  if (G.prot) a.push('protein ≥' + G.prot + 'g');
  if (G.carb) a.push('lower carbs');
  if (G.excl.length) a.push('no ' + G.excl.join('/'));
  return a.join(', ') || 'no limits';
}
function parseGoal(text, G){
  const s = text.toLowerCase(), got = [];
  if (/protein|高蛋白|增肌/.test(s)) { G.prot = 30; got.push('protein ≥30g'); }
  const m = s.match(/(under|below|<|≤|少于)\s*(\d{3})/);
  if (m) { G.kcal = +m[2]; got.push('≤' + m[2] + ' kcal'); }
  else if (/light|low[- ]?cal|低卡|轻/.test(s)) { G.kcal = 600; got.push('≤600 kcal'); }
  if (/low[- ]?carb|less rice|少碳水|少饭/.test(s)) { G.carb = true; got.push('lower carbs'); }
  [['pork', /no pork|不吃猪/], ['beef', /no beef|不吃牛/], ['seafood', /no (seafood|fish|shrimp)|不吃海鲜/]]
    .forEach(([x, r]) => { if (r.test(s) && !G.excl.includes(x)) { G.excl.push(x); got.push('no ' + x); } });
  return got;
}

/* ---------- Tastier: DIY price / kcal / rules ---------- */
function diyDefault(){
  const sel = {};
  D.diy.groups.forEach(g => sel[g.id] = g.multi ? [] : g.opts[0].id);
  return sel;
}
function diyBlocked(sel, gid, oid){
  for (const r of D.diy.rules) {
    if (sel[r.if[0]] === r.if[1] && r.block[0] === gid && r.block[1] === oid) return r.why;
    if (sel[r.block[0]] === r.block[1] && r.if[0] === gid && r.if[1] === oid) return r.why;
  }
  return null;
}
function diyCalc(sel){
  const b = D.diy.base; let $ = b.$, k = b.k, m = b.prep; const picks = [];
  D.diy.groups.forEach(g => {
    const ids = g.multi ? sel[g.id] : [sel[g.id]];
    ids.forEach(id => { const o = g.opts.find(x => x.id === id); if (!o) return;
      $ += o.$; k += o.k; m += o.m; if (o !== g.opts[0] || g.multi) picks.push(o.n); });
  });
  return { $, k, m, picks, changed: picks.length };
}
function diyName(sel){
  const c = diyCalc(sel);
  return c.picks.length ? 'Pork Chop Rice · ' + c.picks.join(', ') : 'Classic Baked Pork Chop Rice';
}

/* ---------- Room aggregates ---------- */
function people(store){ return Object.entries(store).map(([id, v]) => Object.assign({ id }, v)); }
function orders(store){
  const out = [];
  people(store).forEach(p => {
    if (p.nut && p.nut.ordered) out.push({ who: p.name, dish: p.nut.dish, t: p.nut.ot || p.t, src: 'nutrition' });
    if (p.diy && p.diy.ordered) out.push({ who: p.name, dish: D.diy.base.n, label: p.diy.name, t: p.diy.ot || p.t, src: 'diy' });
  });
  return out.sort((a, b) => b.t - a.t);
}

/* ---------- QR (local library, works offline) ---------- */
function qrSvg(text, cell){
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true }); }
  catch (e) { return '<div>' + esc(text) + '</div>'; }
}

window.GTT = { $, $$, esc, makeBus, rank, goalText, parseGoal, diyDefault, diyBlocked, diyCalc, diyName, people, orders, qrSvg };
})();
