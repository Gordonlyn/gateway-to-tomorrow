/* ================= STORE MANAGER MODE: one switch on the home header, the same app seen from behind the counter =================
   Real data from this session (orders placed, DIY works, nutrition goals; from every phone when Firebase is live)
   is added on top of a SIMULATED store day so the dashboard is never empty. Everything simulated is labelled as such. */
const Z = (zh, en) => LANG === 'zh' ? zh : en;
const modeSw = on => `<div class="msw ${on ? 'm' : ''}"><button class="${on ? '' : 'on'}" data-mode="c">${Z('顧客', 'Guest')}</button><button class="${on ? 'on' : ''}" data-mode="m">${Z('店長', 'Manager')}</button><i></i></div>`;

/* ---------- real data recorded by this phone ---------- */
const mgrLocal = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
window.mgrRecord = o => { const L = mgrLocal('gtt-orders'); L.push(o); try { localStorage.setItem('gtt-orders', JSON.stringify(L.slice(-80))); } catch (e) {}
  try { SYNC.order(o); } catch (e) {} };
function realData(){
  const D = (typeof SYNC !== 'undefined' && SYNC.data) || {}, live = typeof SYNC !== 'undefined' && SYNC.live;
  let orders = [], works = [], goals = [];
  if (live && D.people) {
    Object.values(D.people).forEach(p => { if (p.orders) orders.push(...Object.values(p.orders)); if (p.nut && p.nut.goal) goals.push(p.nut); });
    works = D.works || [];
  } else {
    orders = mgrLocal('gtt-orders'); works = mgrLocal('gtt-works');
    if (AIM && AIM.set) goals.push({ pre: AIM.preset, kt: AIM.kcal, pt: AIM.prot, ex: AIM.excl, carb: AIM.carb });
  }
  return { orders, works, goals, live };
}

/* ---------- simulated store day (follows the clock, so it is stable within a day) ---------- */
const HW = { 7:.045, 8:.06, 9:.05, 10:.04, 11:.07, 12:.13, 13:.12, 14:.06, 15:.045, 16:.04, 17:.06, 18:.1, 19:.09, 20:.05, 21:.025 };
const HSUM = Object.values(HW).reduce((a, b) => a + b, 0);
const BASE_DAY = 640, WX = { rain:.1, t:24, lift:.07 };   // Saturday afternoon near HKMU: cloudy, 19–25°C, dry
/* outside opening hours the demo runs at lunch time, and says so */
function mClock(){ const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h >= 7 && h < 22 ? { h, demo:false } : { h: 12 + 40 / 60, demo:true }; }
const hourOrders = h => BASE_DAY * (HW[h] || 0) / HSUM;
const TOP_SIM = [['一哥焗豬扒飯餐',.14,9],['叉燒飯餐',.09,-3],['咖喱牛筋腩飯餐',.08,4],['油雞飯餐',.07,1],['去骨海南雞．紅米炒飯餐',.06,12],['香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯',.05,22],['焦招積臘味煲仔飯',.045,-6],['豬骨湯豚肉鍋',.04,6]];
const FITGO = [['何文田港鐵站','Ho Man Tin MTR Station','600m'],['都會大學 HKMU 校園','HKMU Campus','150m'],['何文田廣場','Ho Man Tin Plaza','800m']];
const FG_SKU = [['香煎雞胸能量碗','Chicken Power Bowl',14],['鯖魚柳藜麥碗','Mackerel Quinoa Bowl',12],['蕎麥麵雞胸沙律','Soba Chicken Salad',12],['黑松露餃子蕎麥麵','Truffle Dumpling Soba',10],['無糖豆漿','Unsweetened Soy Milk',20],['希臘乳酪杯','Greek Yogurt Cup',16]];
const FG_RATE = [[2.6,1.4,1.8,.9,2.2,1.6],[1.8,1.1,1.2,.8,3.1,1.3],[1.2,1.6,.9,.5,1.9,2.4]];
let MS = { tick:0, restock:{}, staffFix:false, tab:'all' };

function sim(){
  const C = mClock(), H = C.h, h0 = Math.floor(H), R = realData();
  let so = 0; Object.keys(HW).forEach(h => { h = +h; if (h < h0) so += hourOrders(h); else if (h === h0) so += hourOrders(h) * (H - h0); });
  so = Math.round(so) + Math.floor(MS.tick / 2);
  const realN = R.orders.length, orders = so + realN, revenue = Math.round(so * 56.5 + R.orders.reduce((a, o) => a + (o.total || 0), 0));
  /* best sellers */
  const cnt = {}; TOP_SIM.forEach(([n, s]) => cnt[n] = Math.round(so * s));
  const realCnt = {}; R.orders.forEach(o => (o.lines || []).forEach(l => { realCnt[l.n] = (realCnt[l.n] || 0) + (l.qty || 1); cnt[l.n] = (cnt[l.n] || 0) + (l.qty || 1); }));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, c]) => ({ n, c, real: realCnt[n] || 0, tr: (TOP_SIM.find(x => x[0] === n) || [0, 0, 0])[2] }));
  /* FitGo stock: restocked at 07:00 and 14:00, plus any restock the manager schedules here */
  const fg = FITGO.map(([fz, fe, d], fi) => ({ n: Z(fz, fe), d, s: FG_SKU.map(([nz, ne, cap], si) => { const n = Z(nz, ne); const r = FG_RATE[fi][si], last = H >= 14 ? 14 : 7, key = fi + '-' + si;
    const sold = Math.round(r * (H - last)) + Math.floor((MS.tick + si + fi) / 6) * (r > 2 ? 1 : 0);
    /* two fast sellers are always running low in the demo, so the restock flow can be shown at any time */
    const hot = (fi === 0 && si === 0) ? 2 : (fi === 1 && si === 4) ? 3 : null;
    const st = Math.max(0, (MS.restock[key] ? cap : hot != null ? hot : Math.max(0, cap - sold)) - (typeof fgTaken === 'function' ? fgTaken(fi, si) : 0));
    return { n, cap, st, r, key, eta: st / r * 60, chg: -Math.round(r) }; }) }));
  const alerts = []; fg.forEach(f => f.s.forEach(s => { if (!MS.restock[s.key] && (s.st <= 3 || s.eta < 60)) alerts.push({ f, s }); }));
  alerts.sort((a, b) => a.s.eta - b.s.eta);
  /* forecast: a dry, mild Saturday lifts walk-in traffic */
  const wxF = 1 + WX.lift;
  const fc = Object.keys(HW).map(Number).map(h => ({ h, v: Math.round(hourOrders(h) * (h > h0 ? wxF : 1)), past: h < h0, now: h === h0 }));
  /* staff: 1 cashier + kitchen staff per ~22 orders an hour */
  const blocks = [[7, 11], [11, 14], [14, 17], [17, 22]].map(([a, b], i) => { let pk = 0; for (let h = a; h < b; h++) pk = Math.max(pk, hourOrders(h) * wxF);
    const need = Math.ceil(pk / 22) + 2, has = [5, 6, 4, 5][i] + (MS.staffFix && i === 1 ? 1 : 0) + (MS.staffFix && i === 3 ? 1 : 0); return { a, b, need, has, now: h0 >= a && h0 < b }; });
  return { C, R, so, orders, realN, revenue, avg: Math.round(revenue / Math.max(1, orders)), top, fg, alerts, fc, blocks, wxF };
}

/* ---------- DIY + nutrition aggregates ---------- */
function diyAgg(R){
  const base = { sauce:{ tomato:17, pepper:13, curry:8 }, tops:{ cheese:21, pineapple:15, corn:18, mushroom:11, tomato:6 }, shape:{ classic:12, onigiri:11, burger:9, balls:6 } };
  const A = JSON.parse(JSON.stringify(base));
  R.works.forEach(w => { const c = w.cfg || {}; if (c.sauce) A.sauce[c.sauce] = (A.sauce[c.sauce] || 0) + 1; if (c.shape) A.shape[c.shape] = (A.shape[c.shape] || 0) + 1; (c.tops || []).forEach(x => A.tops[x] = (A.tops[x] || 0) + 1); });
  return { A, total: 38 + R.works.length };
}
function nutAgg(R){
  const pre = { balanced:34, protein:27, light:19, custom:12 }, ex = { pork:9, beef:14, seafood:6, chicken:3 }; let kt = 0, kn = 0, carb = 11;
  R.goals.forEach(g => { const p = g.pre || 'custom'; pre[p] = (pre[p] || 0) + 1; (g.ex || []).forEach(x => ex[x] = (ex[x] || 0) + 1); if (g.kt) { kt += g.kt; kn++; } if (g.carb) carb++; });
  const n = Object.values(pre).reduce((a, b) => a + b, 0);
  return { pre, ex, n, carb, avgK: Math.round((680 * 92 + kt) / (92 + kn) / 10) * 10, real: R.goals.length };
}

/* ---------- small chart helpers ---------- */
const bars = (rows, max, cls) => rows.map(([l, v, extra]) => `<div class="mbr ${cls || ''}"><span class="l">${l}</span><span class="b"><i style="width:${Math.max(3, v / max * 100)}%"></i></span><b>${extra != null ? extra : v}</b></div>`).join('');
function hourChart(fc){
  const W = 330, Hh = 110, bw = W / fc.length, mx = Math.max(...fc.map(x => x.v)) * 1.1;
  return `<svg viewBox="0 0 ${W} ${Hh + 18}" class="mch">${fc.map((x, i) => { const h = x.v / mx * Hh, y = Hh - h;
    return `<rect x="${i * bw + 3}" y="${y}" width="${bw - 6}" height="${h}" rx="3" class="${x.past ? 'p' : x.now ? 'n' : 'f'}"/>${x.now ? `<text x="${i * bw + bw / 2}" y="${y - 4}" text-anchor="middle" class="nt">${Z('而家', 'now')}</text>` : ''}
      ${i % 2 === 0 ? `<text x="${i * bw + bw / 2}" y="${Hh + 14}" text-anchor="middle">${x.h}</text>` : ''}`; }).join('')}</svg>`;
}
const pct = (a, n) => Math.round(a / Math.max(1, n) * 100) + '%';

/* ---------- view ---------- */
function mgrV(){
  const S = sim(), R = S.R, C = S.C, dz = diyAgg(R), nz = nutAgg(R), tm = Math.floor(C.h) + ':' + String(Math.round((C.h % 1) * 60)).padStart(2, '0');
  const tag = R.live ? `<span class="mlive on">● ${Z('全場手機即時', 'Live from every phone')}</span>` : `<span class="mlive">● ${Z('本機數據 + 模擬營運', 'This phone + simulated day')}</span>`;
  const sec = (id, ic, title, sub, body) => `<section class="msec" id="m-${id}"><div class="msh"><span class="mic">${ic}</span><div><b>${title}</b><span>${sub}</span></div></div>${body}</section>`;
  const realTag = n => n ? `<em class="mreal">+${n} ${Z('本場', 'live')}</em>` : '';
  const wkK = o => (o.lines || []).map(l => l.n + (l.qty > 1 ? ' ×' + l.qty : '')).join('、');
  const latestO = R.orders.slice(-3).reverse();
  const latestW = R.works.slice(-4).reverse();
  const tabs = [['ord', Z('點餐', 'Orders')], ['fg', 'FitGo'], ['ops', Z('經營', 'Ops')], ['diy', 'DIY'], ['nut', Z('營養', 'Nutrition')]];
  return `<div class="mg"><div class="mhd"><div class="row"><img class="logo" src="@@A3@@" alt="Café de Coral">${modeSw(true)}${langBox()}</div>
    <div class="mtt"><b>${Z('店長模式', 'Manager mode')} · ${t('oStore')}</b><span>${C.demo ? Z('示範時間 ', 'Demo time ') : ''}${tm}</span></div>${tag}
    <div class="mkpi"><div><span>${Z('今日訂單', 'Orders today')}</span><b>${S.orders}</b></div><div><span>${Z('營業額', 'Sales')}</span><b>$${(S.revenue / 1000).toFixed(1)}k</b></div>
      <div><span>${Z('平均客單', 'Avg ticket')}</span><b>$${S.avg}</b></div><div class="${S.alerts.length ? 'warn' : ''}"><span>${Z('待處理提醒', 'Alerts')}</span><b>${S.alerts.length + (S.blocks.some(b => b.need > b.has) ? 1 : 0)}</b></div></div></div>
  <div class="mtabs">${tabs.map(([id, l]) => `<button data-mtab="${id}">${l}</button>`).join('')}</div>
  <div class="mscr">
  ${sec('ord', '🧾', Z('普通點餐', 'Ordering'), Z('訂單量 · 熱銷菜品', 'Order volume · best sellers'), `
    <div class="mcard"><div class="mct">${Z('每小時訂單', 'Orders by hour')}<span class="mlg"><i class="p"></i>${Z('已完成', 'done')}<i class="f"></i>${Z('預測', 'forecast')}</span></div>${hourChart(S.fc)}
      <div class="msplit"><div><b>${pct(.52 * S.so, S.so)}</b><span>${Z('堂食', 'Dine-in')}</span></div><div><b>${pct(.31 * S.so + S.realN, S.orders)}</b><span>App</span></div><div><b>${pct(.17 * S.so, S.so)}</b><span>${Z('外賣', 'Delivery')}</span></div></div></div>
    <div class="mcard"><div class="mct">${Z('熱銷菜品（今日）', 'Best sellers today')}</div>
      ${S.top.map((x, i) => `<div class="mtop"><span class="rk">${i + 1}</span><span class="nm">${x.n}${realTag(x.real)}</span><b>${x.c}</b><em class="${x.tr >= 0 ? 'up' : 'dn'}">${x.tr >= 0 ? '▲' : '▼'}${Math.abs(x.tr)}%</em></div>`).join('')}
      <p class="mnote">${Z('▲▼ 對比上週同日', '▲▼ vs same day last week')}</p></div>
    ${latestO.length ? `<div class="mcard"><div class="mct">${Z('剛剛收到嘅訂單', 'Just received')}</div>${latestO.map(o => `<div class="mord"><b>#${o.pick || '—'}</b><span>${wkK(o)}${(o.lines || []).some(l => l.rice === 'less') ? ` · ${Z('少飯', 'less rice')}` : ''}</span><em>$${o.total}</em></div>`).join('')}</div>` : ''}`)}
  ${sec('fg', '🧊', Z('附近 FitGo', 'FitGo nearby'), Z('庫存變化 · 補貨提醒', 'Stock changes · restock alerts'), `
    ${S.alerts.length ? `<div class="malerts">${S.alerts.slice(0, 3).map(({ f, s }) => `<div class="mal"><div><b>⚠ ${f.n}</b><span>${s.n} ${Z('剩', 'left:')} ${s.st} · ${Z('約', 'about')} ${Math.max(5, Math.round(s.eta / 5) * 5)} ${Z('分鐘售罄', 'min to sell out')}</span></div>
      <button data-mrs="${s.key}">${Z('安排補貨', 'Restock')}</button></div>`).join('')}</div>` : `<div class="mok">✓ ${Z('所有 FitGo 庫存充足', 'All FitGo fridges are well stocked')}</div>`}
    ${S.fg.map(f => `<div class="mcard fg"><div class="mct">${f.n}<span class="md">${f.d}</span></div>${f.s.map(s => `<div class="mfg ${s.st <= 3 && !MS.restock[s.key] ? 'low' : ''}"><span class="l">${s.n}</span><span class="b"><i style="width:${s.st / s.cap * 100}%"></i></span><b>${s.st}/${s.cap}</b><em>${MS.restock[s.key] ? Z('已補', 'filled') : s.chg + Z('/時', '/h')}</em></div>`).join('')}</div>`).join('')}`)}
  ${sec('ops', '📈', Z('模擬經營數據', 'Simulated operations'), Z('天氣 · 需求預測 · 員工安排', 'Weather · demand forecast · staffing'), `
    <div class="mcard wx"><div class="mwx"><span class="wi">☁️</span><div><b>${WX.t}°C ${Z('多雲，下午乾爽', 'Cloudy, dry afternoon')}</b><span>${Z('全日 19–25°C · 降雨機率', '19–25°C today · Rain chance')} ${Math.round(WX.rain * 100)}%</span></div></div>
      <div class="mchips"><i class="up">${Z('凍飲', 'Cold drinks')} +12%</i><i class="up">${Z('外賣', 'Takeaway')} +8%</i><i class="up">${Z('週六人流', 'Saturday traffic')} +7%</i><i class="dn">${Z('熱飲', 'Hot drinks')} −8%</i></div></div>
    <div class="mcard"><div class="mct">${Z('未來 4 小時需求預測', 'Next 4 hours forecast')}</div>
      <div class="mfc">${S.fc.filter(x => x.h > Math.floor(S.C.h)).slice(0, 4).map(x => `<div><span>${x.h}:00</span><b>${x.v}</b><em>±${Math.round(x.v * .12)}</em></div>`).join('')}</div>
      <p class="mnote">${Z('已計入天氣影響；備料建議：豬扒 +8 件、檸檬茶 +1 桶', 'Weather included. Prep: +8 pork chops, +1 urn of lemon tea')}</p></div>
    <div class="mcard"><div class="mct">${Z('員工安排', 'Staffing')}<span class="mlg">${Z('建議 / 已排', 'needed / rostered')}</span></div>
      ${S.blocks.map(b => `<div class="mst ${b.need > b.has ? 'gap' : ''} ${b.now ? 'now' : ''}"><span class="l">${b.a}:00–${b.b}:00</span><span class="pp">${'<i></i>'.repeat(b.has)}${'<i class="x"></i>'.repeat(Math.max(0, b.need - b.has))}</span><b>${b.need}/${b.has}</b></div>`).join('')}
      ${S.blocks.some(b => b.need > b.has) ? `<div class="mstx"><span>${Z('週六天氣乾爽人流多，午市同晚市各欠 1 人', 'Dry Saturday, more walk-ins: lunch and dinner are each 1 short')}</span><button data-mstaff>${Z('一鍵調更', 'Fix roster')}</button></div>` : `<div class="mok">✓ ${Z('人手已按預測調整', 'Roster matches the forecast')}</div>`}</div>`)}
  ${sec('diy', '🎨', 'DIY', Z('實時作品 · 食材偏好', 'Live creations · ingredient preferences'), `
    <div class="mcard"><div class="mct">${Z('今日作品', 'Creations today')}<b class="mbig">${dz.total}</b></div>
      ${latestW.length ? latestW.map(w => `<div class="mord"><b>#${w.no || ''}</b><span>${w.name || ''}</span><em>${w.cfg && w.cfg.sauce ? n('sauce', w.cfg.sauce) + ((w.cfg.tops || [])[0] ? ' · ' + n('tops', w.cfg.tops[0]) : '') : (w.guest || '')}</em></div>`).join('') : `<p class="mnote">${Z('評審喺 DIY 完成作品後會即時出現喺呢度', 'Creations from the DIY page appear here as they are made')}</p>`}</div>
    <div class="mcard"><div class="mct">${Z('醬汁', 'Sauce')}</div>${bars(Object.entries(dz.A.sauce).map(([k, v]) => [n('sauce', k), v, pct(v, Object.values(dz.A.sauce).reduce((a, b) => a + b, 0))]), Math.max(...Object.values(dz.A.sauce)))}
      <div class="mct s">${Z('配料', 'Toppings')}</div>${bars(Object.entries(dz.A.tops).sort((a, b) => b[1] - a[1]).map(([k, v]) => [n('tops', k), v]), Math.max(...Object.values(dz.A.tops)))}
      <div class="mct s">${Z('造型', 'Shape')}</div>${bars(Object.entries(dz.A.shape).sort((a, b) => b[1] - a[1]).map(([k, v]) => [n('shape', k), v]), Math.max(...Object.values(dz.A.shape)))}
      <p class="minsight">💡 ${Z('「菠蘿 + 黑椒」組合本週升得最快，可以考慮做下期限定', '“Pineapple + black pepper” is rising fastest this week: a candidate for the next limited edition')}</p></div>`)}
  ${sec('nut', '🥗', 'Smart Nutrition', Z('匿名匯總嘅健康餐偏好', 'Anonymous, aggregated health-meal preferences'), `
    <div class="mcard"><div class="mct">${Z('今日設定目標人數', 'Guests with a goal today')}<b class="mbig">${nz.n}</b></div>
      ${bars([[t('aiBal'), nz.pre.balanced || 0, pct(nz.pre.balanced, nz.n)], [t('aiProt'), nz.pre.protein || 0, pct(nz.pre.protein, nz.n)], [t('aiLight'), nz.pre.light || 0, pct(nz.pre.light, nz.n)], [Z('自訂', 'Custom'), (nz.pre.custom || 0) + (nz.pre.null || 0), pct((nz.pre.custom || 0) + (nz.pre.null || 0), nz.n)]], nz.n * .45, 'g')}
      <div class="msplit"><div><b>≤${nz.avgK}</b><span>${Z('平均熱量上限', 'Avg kcal limit')}</span></div><div><b>${pct(nz.carb, nz.n)}</b><span>${Z('揀少飯', 'Less rice')}</span></div><div><b>${pct(31, 92)}</b><span>${Z('跟 AI 推介落單', 'Ordered an AI pick')}</span></div></div></div>
    <div class="mcard"><div class="mct">${Z('唔食嘅食材', 'Foods avoided')}</div>${bars(Object.entries(nz.ex).sort((a, b) => b[1] - a[1]).map(([k, v]) => [t(EXCL_KEY[k]), v, pct(v, nz.n)]), nz.n * .3)}
      <p class="minsight">💡 ${Z('高蛋白需求集中喺午市，建議雞胸餐午市備貨 +20%', 'High-protein demand peaks at lunch: stock 20% more chicken-breast meals before 12:00')}</p>
      <p class="mpriv">🔒 ${Z('只顯示匿名匯總，少於 5 人嘅組合唔會顯示；唔儲存個人健康資料', 'Aggregates only. Groups under 5 people are hidden; no personal health data is stored')}</p></div>`)}
  <p class="mfoot">${Z('模擬營運數據用作示範（天氣、FitGo、員工、基準訂單）；本場落單、DIY 作品同營養目標為真實互動數據。', 'Weather, FitGo, staffing and baseline orders are simulated for the demo; orders, DIY works and goals made in this session are real.')}</p>
  </div></div>`;
}
function mgrRe(){ const s = app.querySelector('.mscr'), top = s ? s.scrollTop : 0; renderAppInner(); const s2 = app.querySelector('.mscr'); if (s2) s2.scrollTop = top; }
function bindMode(){
  /* slide the switch first, then cross-fade the page; the switch, logo and language box keep their place */
  app.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { const m = b.dataset.mode === 'm'; if (m === (page === 'mgr') || bindMode.busy) return;
    bindMode.busy = true; const sw = b.closest('.msw'); sw.classList.toggle('m', m); sw.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    const go = () => { page = m ? 'mgr' : 'home'; sheetOpen = false; renderApp(); applyLangButtons(); };
    setTimeout(() => { if (document.startViewTransition) { const vt = document.startViewTransition(go); vt.finished.finally(() => bindMode.busy = false); }
      else { go(); const r = app.firstElementChild; if (r) r.classList.add('mfade'); bindMode.busy = false; } }, 240); });
}
function bindMgr(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s);
  bindMode(); applyLangButtons();
  qa('[data-mtab]').forEach(b => b.onclick = () => { const s = q('#m-' + b.dataset.mtab), sc = q('.mscr'); sc.scrollTo({ top: s.offsetTop - sc.offsetTop - 6, behavior:'smooth' }); });
  qa('[data-mrs]').forEach(b => b.onclick = () => { MS.restock[b.dataset.mrs] = true; toast(Z('已安排由北街分店補貨', 'Restock sent from North Street')); setTimeout(mgrRe, 300); });
  const sf = q('[data-mstaff]'); if (sf) sf.onclick = () => { MS.staffFix = true; toast(Z('已通知 2 位兼職加更', '2 part-timers notified')); setTimeout(mgrRe, 300); };
  try { SYNC.watch(() => { if (page === 'mgr') mgrRe(); }); } catch (e) {}
}
setInterval(() => { if (page === 'mgr' && !document.hidden && !app.querySelector('.toast.on')) { MS.tick++; mgrRe(); } }, 5000);
