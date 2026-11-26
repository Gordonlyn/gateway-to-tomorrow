/* ================= FITGO: grab-and-go smart fridges near you — Find → Choose → Collect =================
   Locations, stock and lockers are SIMULATED (same fridges and stock model as the manager dashboard); no GPS, payment or hardware.
   A reservation takes one off the shared stock, so the manager's FitGo panel drops by one too. */
const FG_POS = [[248, 62], [92, 118], [292, 176]];               // pin positions on the drawn map (360 × 220)
const FG_ME = [158, 128];
const FG_WALK = [5, 2, 12], FG_HOURS = ['07:00–22:00', '07:00–23:00', '08:00–21:00'];
const FG_EXIT = [['近正門', 'By the main entrance'], ['C 出口大堂', 'Exit C concourse'], ['地下大堂', 'G/F lobby']];
const FG_INFO = [ // price, kcal, tag (zh, en), menu photo to borrow (or emoji)
  [48, 520, ['高蛋白', 'High protein'], '香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯'],
  [52, 480, ['Omega-3', 'Omega-3'], '香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯'],
  [46, 430, ['低 GI', 'Low-GI'], '香煎雞胸．烚蛋．甜薯雜菜．蕎麥麵'],
  [50, 510, ['低 GI', 'Low-GI'], '低GI黑松露菌菇鮮肉餃鰹魚湯蕎麥麵'],
  [12, 90, ['無添加糖', 'No added sugar'], '🥛'],
  [18, 150, ['高蛋白', 'High protein'], '🫐']];
const fgImg = i => { const k = FG_INFO[i][3]; if (!/^[一-鿿A-Z]/.test(k)) return ART(k);
  for (const c of CATS) { const it = c.items.find(x => x.n === k); if (it) return it.img; } return ART('🥗'); };

const fgLoad = () => { try { return JSON.parse(localStorage.getItem('gtt-fg') || '[]'); } catch (e) { return []; } };
let FGR = fgLoad();                                               // reservations: { st, sku, code, lk, t, done }
const fgSave = () => { try { localStorage.setItem('gtt-fg', JSON.stringify(FGR.slice(-30))); } catch (e) {} };
/* the manager dashboard subtracts these from its simulated stock */
window.fgTaken = (st, sku) => FGR.filter(r => r.st === st && r.sku === sku && new Date(r.t).toDateString() === new Date().toDateString()).length;

let FG = { step:'find', st:1, sku:null, from:'home', open:false };
const fgStock = () => { try { return sim().fg; } catch (e) { return FITGO.map(() => ({ s: FG_SKU.map(([, , c]) => ({ st: c })) })); } };
const fgActive = () => FGR.filter(r => !r.done && Date.now() - r.t < 30 * 60e3).slice(-1)[0];

function fgMap(stock){
  const pins = FG_POS.map(([x, y], i) => { const on = i === FG.st, n = stock[i].s.reduce((a, s) => a + s.st, 0);
    return `<g class="fgpin ${on ? 'on' : ''}" data-fgst="${i}" transform="translate(${x} ${y})"><path d="M0 0c-9-12-15-18-15-26a15 15 0 0 1 30 0c0 8-6 14-15 26z"/>
      <text y="-21" text-anchor="middle">${n}</text></g>`; }).join('');
  const [px, py] = FG_POS[FG.st];
  return `<svg class="fgmap" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="220" fill="#ECEAE2"/>
    <rect x="196" y="96" width="70" height="56" rx="8" fill="#CFE6C4"/><rect x="18" y="150" width="78" height="52" rx="8" fill="#CFE6C4"/><rect x="292" y="14" width="56" height="34" rx="6" fill="#CFE6C4"/>
    <path d="M-10 92 L370 76" stroke="#fff" stroke-width="16"/><path d="M-10 172 L370 150" stroke="#fff" stroke-width="12"/>
    <path d="M132 -10 L142 230" stroke="#fff" stroke-width="14"/><path d="M286 -10 L250 230" stroke="#fff" stroke-width="12"/><path d="M40 -10 L60 100" stroke="#fff" stroke-width="7"/>
    <path d="M${FG_ME[0]} ${FG_ME[1]} Q ${(FG_ME[0] + px) / 2} ${Math.min(FG_ME[1], py) - 30} ${px} ${py - 4}" fill="none" stroke="#1d1d1b" stroke-width="2.5" stroke-dasharray="5 6" stroke-linecap="round" class="fgroute"/>
    <circle cx="${FG_ME[0]}" cy="${FG_ME[1]}" r="16" fill="#3B7BF6" opacity=".18" class="fgpulse"/><circle cx="${FG_ME[0]}" cy="${FG_ME[1]}" r="7" fill="#3B7BF6" stroke="#fff" stroke-width="3"/>
    ${pins}</svg>`;
}

function fgFindV(stock){
  const i = FG.st, S = stock[i].s, total = S.reduce((a, s) => a + s.st, 0);
  const best = S.map((s, k) => ({ k, st: s.st })).filter(x => x.st > 0 && x.k < 4).sort((a, b) => b.st - a.st)[0];
  const [fz, fe] = FITGO[i];
  return `<div class="fgbody"><div class="fgmapw">${fgMap(stock)}<span class="fgwalk">📍 ${Z(`步行 ${FG_WALK[i]} 分鐘`, `${FG_WALK[i]} min walk`)}</span>
      <span class="fgsim">${Z('模擬位置', 'Simulated map')}</span></div>
    <div class="fgst">${FITGO.map(([z, e], k) => `<button class="${k === i ? 'on' : ''}" data-fgst="${k}">${Z(z, e)}<small>${FITGO[k][2]}</small></button>`).join('')}</div>
    <div class="fgcard"><h4>FitGo · ${Z(fz, fe)}</h4><p>${Z(...FG_EXIT[i])} · ${Z('營業', 'Open')} ${FG_HOURS[i]}</p>
      <div class="fgstat"><div><b>${total}</b><span>${Z('件即食', 'ready now')}</span></div><div><b>${FG_WALK[i]} min</b><span>${Z('步行', 'walk')}</span></div><div><b>1 min</b><span>${Z('取餐', 'pickup')}</span></div></div>
      ${best ? `<button class="fgfeat" data-fgpick="${best.k}"><img src="${fgImg(best.k)}" alt=""><div><b>${Z(...FG_SKU[best.k].slice(0, 2))}</b><span>${FG_INFO[best.k][1]} kcal · ${Z(...FG_INFO[best.k][2])}</span></div><em>$${FG_INFO[best.k][0]}</em></button>` : ''}</div></div>
  <div class="fgfoot"><button class="fgbtn" data-fgstep="menu">${Z('睇餐點', 'View meals')} →</button><p>${Z('App 內付款 · 掃碼開櫃 · 拎咗就走', 'Pay in app · scan the locker · grab & go')}</p></div>`;
}

function fgMenuV(stock){
  const i = FG.st, S = stock[i].s;
  return `<div class="fgbody"><div class="fgsub">FitGo · ${Z(...FITGO[i].slice(0, 2))} · ${Z(`步行 ${FG_WALK[i]} 分鐘`, `${FG_WALK[i]} min walk`)}</div>
    <div class="fglist">${S.map((s, k) => { const out = s.st <= 0, low = s.st <= 3, on = FG.sku === k;
      return `<button class="fgit ${on ? 'on' : ''} ${out ? 'out' : ''}" data-fgpick="${k}" ${out ? 'disabled' : ''}><img src="${fgImg(k)}" alt="">
        <div><b>${Z(...FG_SKU[k].slice(0, 2))}</b><span class="fgtag">${FG_INFO[k][1]} kcal · ${Z(...FG_INFO[k][2])}</span>
        <span class="fgleft ${out ? 'x' : low ? 'lo' : ''}">${out ? Z('已售罄', 'Sold out') : low ? Z(`最後 ${s.st} 件`, `Only ${s.st} left`) : Z(`尚餘 ${s.st} 件`, `${s.st} left`)}</span></div>
        <em>$${FG_INFO[k][0]}</em>${on ? '<i class="fgck">✓</i>' : ''}</button>`; }).join('')}</div>
    <p class="fgnote">${Z('庫存每 5 秒更新 · 模擬數據', 'Stock refreshes every 5 s · simulated data')}</p></div>
  <div class="fgfoot"><button class="fgbtn ${FG.sku == null ? 'dim' : ''}" data-fgres>${FG.sku == null ? Z('揀一款餐', 'Pick a meal') : Z(`預留 · $${FG_INFO[FG.sku][0]}`, `Reserve meal · $${FG_INFO[FG.sku][0]}`)}</button>
    <p>${Z('示範：唔會真正收費', 'Demo: nothing is charged')}</p></div>`;
}

function fgDoneV(){
  const r = FG.open ? FG.last : fgActive(); if (!r) { FG.step = 'find'; return fgFindV(fgStock()); }
  const left = Math.max(0, 30 - Math.floor((Date.now() - r.t) / 60e3));
  return `<div class="fgbody fgdone ${FG.open ? 'opened' : ''}">
    <div class="fgok">${FG.open ? '🎉' : '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#1d1d1b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</div>
    <h3>${FG.open ? Z('櫃門已開，慢慢食！', 'Locker open. Enjoy!') : Z('可以取餐', 'Ready to collect')}</h3>
    <p class="fgwhere">FitGo · ${Z(...FITGO[r.st].slice(0, 2))}</p>
    <div class="fgmeal"><img src="${fgImg(r.sku)}" alt=""><div><b>${Z(...FG_SKU[r.sku].slice(0, 2))}</b><span>$${FG_INFO[r.sku][0]} · ${FG_INFO[r.sku][1]} kcal</span></div></div>
    <div class="fgqr">${FG.open ? `<div class="fglock"><div class="door"></div><span>${r.lk}</span></div>` : `${qr('CDC-FITGO-' + r.code)}<span>DEMO</span>`}</div>
    <div class="fglk"><span>${Z('櫃門', 'LOCKER')}</span><b>${r.lk}</b><small>${Z('取餐碼', 'Code')} ${r.code}${FG.open ? '' : ' · ' + Z(`保留 ${left} 分鐘`, `held for ${left} min`)}</small></div></div>
  <div class="fgfoot">${FG.open ? `<button class="fgbtn" data-fgend>${Z('完成', 'Done')}</button>` : `<button class="fgbtn" data-fgopen>${Z('模擬取餐（掃碼開櫃）', 'Simulate pickup')}</button>`}
    <p>${Z('喺櫃前掃 QR 碼就會開門 · 示範', 'Scan the QR at the fridge to open the door · demo')}</p></div>`;
}

function fgV(){
  const stock = fgStock();
  const title = FG.step === 'menu' ? Z('即食餐點', 'Ready now') : FG.step === 'done' ? Z('取餐', 'Collect') : Z('搵 FitGo', 'Find FitGo');
  const steps = ['find', 'menu', 'done'], si = steps.indexOf(FG.step);
  const body = FG.step === 'menu' ? fgMenuV(stock) : FG.step === 'done' ? fgDoneV() : fgFindV(stock);
  return `<div class="fgp"><div class="fghd"><button class="ob" data-fgback>${BACK}</button><h3>${title}</h3><span class="fgn">${FG.step === 'find' ? Z('附近 3 個', '3 nearby') : ''}</span></div>
    <div class="fgsteps">${[Z('搵', 'Find'), Z('揀', 'Choose'), Z('取', 'Collect')].map((s, k) => `<span class="${k < si ? 'ok' : k === si ? 'on' : ''}"><i>${k < si ? '✓' : k + 1}</i>${s}</span>`).join('<em></em>')}</div>
    ${body}</div>`;
}
function fgRe(){ const sc = app.querySelector('.fgbody'), top = sc ? sc.scrollTop : 0; app.innerHTML = fgV() + '<div class="toast"></div>'; bindFg(); const s2 = app.querySelector('.fgbody'); if (s2) s2.scrollTop = top; }

function bindFg(){
  const q = s => app.querySelectorAll(s);
  q('[data-fgback]').forEach(b => b.onclick = () => {
    if (FG.step === 'menu') { FG.step = 'find'; return fgRe(); }
    if (FG.step === 'done' && !FG.open) { FG.step = 'find'; return fgRe(); }
    FG.open = false; FG.step = fgActive() ? 'done' : 'find'; page = FG.from; renderApp(); applyLangButtons(); });
  q('[data-fgst]').forEach(b => b.onclick = () => { const k = +b.dataset.fgst; if (k !== FG.st) { FG.st = k; FG.sku = null; } fgRe(); });
  q('[data-fgstep]').forEach(b => b.onclick = () => { FG.step = b.dataset.fgstep; fgRe(); });
  q('[data-fgpick]').forEach(b => b.onclick = () => { FG.sku = +b.dataset.fgpick; FG.step = 'menu'; fgRe(); });
  q('[data-fgres]').forEach(b => b.onclick = () => {
    if (FG.sku == null) return toast(Z('先揀一款餐', 'Pick a meal first'));
    const code = String(Math.floor(1000 + Math.random() * 9000)), lk = 'ABC'[FG.st] + String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    FGR.push({ st: FG.st, sku: FG.sku, code, lk, t: Date.now(), done: false }); fgSave();
    if (window.mgrRecord) mgrRecord({ t: Date.now(), total: FG_INFO[FG.sku][0], ch: 'fitgo', lines: [{ n: 'FitGo · ' + FG_SKU[FG.sku][0], qty: 1, p: FG_INFO[FG.sku][0] }] });
    FG.step = 'done'; FG.open = false; FG.sku = null; fgRe(); });
  q('[data-fgopen]').forEach(b => b.onclick = () => { const r = fgActive(); if (!r) return; r.done = true; fgSave(); FG.last = r; FG.open = true; fgRe(); });
  q('[data-fgend]').forEach(b => b.onclick = () => { FG.open = false; FG.step = 'find'; page = FG.from; renderApp(); applyLangButtons(); });
}
setInterval(() => { if (page === 'fg' && FG.step === 'menu' && !document.hidden && !app.querySelector('.toast.on')) { MS.tick++; fgRe(); } }, 5000);
