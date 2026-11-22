/* ================= AI NUTRITION: set a goal → best-fit meal → one-tap order (linked to the screen) ================= */
Object.assign(TXT.zh, {
  nTitle:'AI 營養推介', nAsk:'你呢餐想要咩？', nKcal:'卡路里', nProt:'蛋白質', nAlso:'其他', nAny:'唔限',
  nCarb:'少啲碳水', nPork:'唔食豬', nBeef:'唔食牛', nSea:'唔食海鮮', nPh:'或者直接講：高蛋白、500卡以下', nAskBtn:'問 AI', nTry:'試下：「高蛋白，輕食午餐，唔食牛」',
  nGo:'幫我揀', nPriv:'匿名使用，只會用你揀或者打嘅內容，隨時可以刪除。', nGot:'AI 明白咗：',
  nFor:'為你今餐揀好', nBest:'最啱你', nFit:'吻合度', nK:'kcal', nP:'蛋白質', nVal:'抵食', nOrder:'Club 100 一鍵落單', nMore:'仲有呢啲都啱你',
  nEdit:'改目標', nWhy:'點解揀佢', nConf:'確認落單', nConfP:'會用 Club 100 會員帳戶付款（示範，唔會真正收費）', nCancel:'取消',
  nDone:'已送去廚房', nPick:'取餐編號', nNext:'下次開 App，AI 會記得你嘅目標。', nToCart:'改去購物車再揀加配', nLive:'你嘅目標已經同步到大屏幕', nNone:'冇完全啱嘅，揀咗最接近嘅',
  nLunch:'午餐', nDinner:'晚餐', nBreak:'今餐'
});
Object.assign(TXT.en, {
  nTitle:'AI Nutrition', nAsk:'What do you want from this meal?', nKcal:'Calories', nProt:'Protein', nAlso:'Also', nAny:'Any',
  nCarb:'Lower carbs', nPork:'No pork', nBeef:'No beef', nSea:'No seafood', nPh:'Or say it: high-protein, under 500', nAskBtn:'Ask AI', nTry:'Try: “high-protein, lighter lunch, no beef”',
  nGo:'Find my meal', nPriv:'Anonymous. Only what you tap or type is used; you can delete it.', nGot:'AI understood: ',
  nFor:'Picked for your', nBest:'Best fit for you', nFit:'fit', nK:'kcal', nP:'protein', nVal:'Great value', nOrder:'One-tap order with Club 100', nMore:'More picks that fit',
  nEdit:'Change goal', nWhy:'Why this one', nConf:'Confirm order', nConfP:'Paid with your Club 100 account (demo, no real charge)', nCancel:'Cancel',
  nDone:'Sent to the kitchen', nPick:'Pickup no.', nNext:'Next time you open the app, AI remembers your goal.', nToCart:'Add to cart and choose extras instead', nLive:'Your goal is now on the big screen', nNone:'Nothing fits fully, here is the closest',
  nLunch:'lunch', nDinner:'dinner', nBreak:'meal'
});

/* illustrative nutrition until CDC menu data is loaded; names must match the order menu so "add to cart" finds them */
const NU = [
  ['香煎雞胸．烚蛋．甜薯雜菜','Chicken Breast, Egg & Sweet Potato Veg',430,42,38,[]],
  ['香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯','Chicken Breast Set with Red Rice',560,44,62,[]],
  ['香煎雞胸．烚蛋．甜薯雜菜．蕎麥麵','Chicken Breast Set with Soba',540,43,60,[]],
  ['香煎鯖魚柳．烚蛋．甜薯雜菜','Mackerel, Egg & Sweet Potato Veg',480,32,36,['seafood']],
  ['香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯','Mackerel Set with Red Rice',610,34,62,['seafood']],
  ['低GI黑松露菌菇鮮肉餃鰹魚湯蕎麥麵','Low-GI Truffle Dumpling Soba',520,24,70,['pork','seafood']],
  ['去骨海南雞．紅米炒飯餐','Hainan Chicken with Red Rice',690,38,80,[]],
  ['滑蛋粟米魚塊．白飯','Fish Fillet with Egg & Corn, Rice',650,30,92,['seafood']],
  ['梅菜蒸肉餅．白飯','Steamed Pork Patty, Rice',720,28,95,['pork']],
  ['叉燒飯餐','BBQ Pork Rice',760,30,105,['pork']],
  ['和風汁鰻魚雞扒焗飯餐','Eel & Chicken Baked Rice',820,40,100,['seafood']],
  ['咖喱牛筋腩飯餐','Curry Beef Brisket Rice',850,34,110,['beef']],
  ['一哥焗豬扒飯餐','Baked Pork Chop Rice',880,38,105,['pork']],
  ['豬骨湯豚肉鍋','Pork Bone Broth Hotpot',700,40,40,['pork']],
  ['豬骨湯美國穀飼牛．滑牛鍋','US Beef Hotpot',760,48,38,['beef','pork']]
].map(([n, en, k, p, c, x]) => { let ci = -1, ii = -1; CATS.forEach((cat, a) => cat.items.forEach((it, b) => { if (it.n === n && ci < 0) { ci = a; ii = b; } }));
  const it = ci >= 0 ? itemOf(ci, ii) : { p: 50, img: '' }; return { n, en, k, p, c, x, ci, ii, price: it.p, img: it.img }; });

let NG = { kcal:600, prot:30, carb:false, excl:[] }, nStep = 'goal', nPickI = 0, nGot = '', nOrdered = null, nConfirm = false, nRank = [];
const nScore = (m, G) => { let s = 100;
  if (G.kcal && m.k > G.kcal) s -= (m.k - G.kcal) / 5;
  if (G.prot && m.p < G.prot) s -= (G.prot - m.p) * 2.2;
  if (G.carb && m.c > 60) s -= (m.c - 60) / 2;
  if (G.kcal) s -= Math.abs(m.k - 0.9 * G.kcal) / 40;
  return Math.max(8, Math.min(99, Math.round(s))); };
const nRanked = () => NU.map(m => ({ ...m, out: NG.excl.some(x => m.x.includes(x)), s: nScore(m, NG) })).sort((a, b) => (a.out - b.out) || (b.s - a.s));
const nGoalEN = () => { const a = []; if (NG.kcal) a.push('≤' + NG.kcal + ' kcal'); if (NG.prot) a.push('protein ≥' + NG.prot + 'g'); if (NG.carb) a.push('lower carbs');
  if (NG.excl.length) a.push('no ' + NG.excl.join('/')); return a.join(', ') || 'no limits'; };
const nGoalZH = () => { const a = []; if (NG.kcal) a.push('≤' + NG.kcal + ' kcal'); if (NG.prot) a.push('蛋白質 ≥' + NG.prot + 'g'); if (NG.carb) a.push(t('nCarb'));
  NG.excl.forEach(x => a.push(t({ pork:'nPork', beef:'nBeef', seafood:'nSea' }[x]))); return a.join('、') || t('nAny'); };
const nGoalTxt = () => LANG === 'zh' ? nGoalZH() : nGoalEN();
function nParse(text){
  const s = text.toLowerCase(), got = [];
  if (/protein|高蛋白|增肌|蛋白/.test(s)) { NG.prot = 30; got.push(LANG === 'zh' ? '蛋白質 ≥30g' : 'protein ≥30g'); }
  const m = s.match(/(under|below|<|≤|少於|少于|以下|低於)?\s*(\d{3})\s*(卡|kcal|cal)?\s*(以下|之內)?/);
  if (m && (m[1] || m[3] || m[4])) { NG.kcal = Math.min(700, Math.max(500, Math.round(+m[2] / 100) * 100)); got.push('≤' + NG.kcal + ' kcal'); }
  else if (/light|low[- ]?cal|低卡|輕|轻|減肥|减肥/.test(s)) { NG.kcal = 500; got.push('≤500 kcal'); }
  if (/low[- ]?carb|less rice|少碳水|少飯|少饭|唔要飯/.test(s)) { NG.carb = true; got.push(t('nCarb')); }
  [['pork', /no pork|唔食豬|不吃猪|不吃豬|走豬/], ['beef', /no beef|唔食牛|不吃牛|走牛/], ['seafood', /no (seafood|fish)|唔食海鮮|不吃海鲜|海鮮敏感|海鲜过敏/]]
    .forEach(([x, r]) => { if (r.test(s) && !NG.excl.includes(x)) { NG.excl.push(x); got.push(t({ pork:'nPork', beef:'nBeef', seafood:'nSea' }[x])); } });
  return got;
}
const meal = () => { const h = new Date().getHours(); return h < 16 ? t('nLunch') : t('nDinner'); };
const nName = m => LANG === 'zh' ? m.n : m.en;
const chip = (on, attr, label) => `<button class="nchip ${on ? 'on' : ''}" ${attr}>${label}</button>`;

function nutV(){
  const head = `<div class="nhd"><button class="nb" data-go="home">${BACK}</button><b>${t('nTitle')}</b><span class="nb"></span></div>`;
  if (nStep === 'goal') return `<div class="nu">${head}<div class="nsc">
    <h2>${t('nAsk')}</h2>
    <div class="nl">${t('nKcal')}</div><div class="nrow">${[500, 600, 700, 0].map(v => chip(NG.kcal === v, `data-nk="${v}"`, v ? '≤' + v : t('nAny'))).join('')}</div>
    <div class="nl">${t('nProt')}</div><div class="nrow">${[20, 30, 0].map(v => chip(NG.prot === v, `data-np="${v}"`, v ? '≥' + v + 'g' : t('nAny'))).join('')}</div>
    <div class="nl">${t('nAlso')}</div><div class="nrow">${chip(NG.carb, 'data-nc', t('nCarb'))}${[['pork','nPork'],['beef','nBeef'],['seafood','nSea']].map(([x, k]) => chip(NG.excl.includes(x), `data-nx="${x}"`, t(k))).join('')}</div>
    <div class="nask"><input data-ntx placeholder="${t('nPh')}"><button data-nask>${t('nAskBtn')}</button></div>
    ${nGot ? `<div class="ngot">✨ ${t('nGot')}${nGot}</div>` : `<button class="ntry" data-ntry>${t('nTry')}</button>`}
  </div><div class="nft"><button class="nbig" data-nfind>${t('nGo')}</button><p>${t('nPriv')}</p></div></div>`;
  const R = nRank, m = R[nPickI], others = R.filter((x, i) => i !== nPickI && !x.out).slice(0, 3);
  const reasons = [
    [m.k <= (NG.kcal || 9999), `${m.k} kcal${NG.kcal ? ' ≤ ' + NG.kcal : ''}`],
    [m.p >= (NG.prot || 0), `${t('nP')} ${m.p}g${NG.prot ? ' ≥ ' + NG.prot + 'g' : ''}`],
    ...(NG.carb ? [[m.c <= 60, (LANG === 'zh' ? '碳水 ' : 'carbs ') + m.c + 'g']] : []),
    ...NG.excl.map(x => [!m.x.includes(x), t({ pork:'nPork', beef:'nBeef', seafood:'nSea' }[x])]),
    [true, (LANG === 'zh' ? '會員價 ' : 'Member price ') + '$' + m.price]];
  return `<div class="nu">${head}<div class="nsc">
    <div class="nhero"><div class="nfor">${t('nFor')}<br><span>${meal()}</span></div>
      <div class="nimg"><img src="${m.img}" alt=""><span class="nfit">${m.s}%<small>${t('nFit')}</small></span></div>
      <div class="ncard"><div class="nbt">${m.out ? t('nNone') : t('nBest')}</div><h3>${nName(m)}</h3>
        <div class="nbadges"><span>🔥 <b>${m.k}</b> ${t('nK')}</span><span>💪 <b>${m.p}g</b> ${t('nP')}</span><span>％ ${t('nVal')}</span></div>
        <div class="ngoal">🎯 ${nGoalTxt()}</div>
        ${nOrdered === m.n ? `<div class="ndone">✓ ${t('nDone')} · ${t('nPick')} <b>${nOrdered && window.nPickNo}</b><small>${t('nNext')}</small></div>`
          : `<button class="nbig" data-norder>${t('nOrder')} · $${m.price}</button><button class="nlink" data-ncart>${t('nToCart')}</button>`}</div></div>
    <div class="nwhy"><div class="nl">${t('nWhy')}</div>${reasons.map(([ok, s]) => `<div class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'} ${s}</div>`).join('')}</div>
    <div class="nl" style="margin:16px 4px 8px">${t('nMore')}</div>
    <div class="nmore">${others.map(o => `<button data-npick="${R.indexOf(o)}"><img src="${o.img}" alt=""><b>${nName(o)}</b><span>🔥 ${o.k} kcal · 💪 ${o.p}g</span><em>${o.s}%</em></button>`).join('')}</div>
    <button class="nedit" data-nedit>✎ ${t('nEdit')}</button>
    ${SYNC.live ? `<p class="nlive">● ${t('nLive')}</p>` : ''}
  </div>
  ${nConfirm ? `<div class="nmask"><div class="nsheet"><h3>${t('nConf')}</h3><div class="nsum"><img src="${m.img}" alt=""><div><b>${nName(m)}</b><span>${m.k} kcal · ${m.p}g · $${m.price}</span></div></div>
    <p>${t('nConfP')}</p><button class="nbig" data-nyes>${t('nConf')} · $${m.price}</button><button class="nlink" data-nno>${t('nCancel')}</button></div></div>` : ''}</div>`;
}
function nSync(extra){ const m = nRank[nPickI]; if (!m) return;
  SYNC.nut(Object.assign({ goal: nGoalEN(), dish: m.en, dishZh: m.n, score: m.s, kcal: m.k, prot: m.p }, extra || {})); }
function bindNut(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s), re = () => { const sc = q('.nsc'), top = sc ? sc.scrollTop : 0; renderAppInner(); const s2 = q('.nsc'); if (s2) s2.scrollTop = top; };
  qa('[data-go]').forEach(b => b.onclick = () => { page = b.dataset.go; renderApp(); applyLangButtons(); });
  qa('[data-nk]').forEach(b => b.onclick = () => { NG.kcal = +b.dataset.nk; nGot = ''; re(); });
  qa('[data-np]').forEach(b => b.onclick = () => { NG.prot = +b.dataset.np; nGot = ''; re(); });
  qa('[data-nc]').forEach(b => b.onclick = () => { NG.carb = !NG.carb; nGot = ''; re(); });
  qa('[data-nx]').forEach(b => b.onclick = () => { const x = b.dataset.nx; NG.excl = NG.excl.includes(x) ? NG.excl.filter(y => y !== x) : [...NG.excl, x]; nGot = ''; re(); });
  const ask = txt => { const g = nParse(txt); nGot = g.length ? g.join('、') : (LANG === 'zh' ? '冇聽明，試下揀上面嘅選項' : 'not sure, try the options above'); re(); };
  const a = q('[data-nask]'); if (a) a.onclick = () => ask(q('[data-ntx]').value);
  const tx = q('[data-ntx]'); if (tx) tx.onkeydown = e => { if (e.key === 'Enter') ask(tx.value); };
  const tr = q('[data-ntry]'); if (tr) tr.onclick = () => { const s = LANG === 'zh' ? '高蛋白，輕食午餐，唔食牛' : 'high-protein, lighter lunch, no beef'; q('[data-ntx]').value = s; ask(s); };
  const f = q('[data-nfind]'); if (f) f.onclick = () => { nRank = nRanked(); nPickI = 0; nStep = 'result'; nOrdered = null; nSync({ ordered:false }); renderApp(); };
  qa('[data-npick]').forEach(b => b.onclick = () => { nPickI = +b.dataset.npick; nOrdered = null; nSync({ ordered:false }); renderApp(); });
  const ed = q('[data-nedit]'); if (ed) ed.onclick = () => { nStep = 'goal'; nGot = ''; renderApp(); };
  const o = q('[data-norder]'); if (o) o.onclick = () => { nConfirm = true; re(); };
  const no = q('[data-nno]'); if (no) no.onclick = () => { nConfirm = false; re(); };
  const yes = q('[data-nyes]'); if (yes) yes.onclick = () => { const m = nRank[nPickI]; nConfirm = false; nOrdered = m.n; window.nPickNo = String(100 + Math.floor(Math.random() * 900));
    nSync({ ordered:true, ot: Date.now() }); re(); };
  const ct = q('[data-ncart]'); if (ct) ct.onclick = () => { const m = nRank[nPickI]; if (m.ci < 0) return;
    page = 'menu'; renderApp(); oItem = { ci: m.ci, ii: m.ii, sel:{}, qty:1, note:'' }; oOpen = {}; oSubOpen = {}; orerender(); };
}
