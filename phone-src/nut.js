/* ================= AI NUTRITION MODE: set a goal once → back on the normal menu with AI ranking, badges and a goal check =================
   Not a separate ordering system: the preferences only change how the CDC menu is ranked and labelled.
   Nothing is hidden. Matching meals go first, the rest say why they do not fit, and "less rice" is offered instead of a "no".
   All numbers come from the same estimated database as the menu (nutrition.js). No AI call happens at order time. */
Object.assign(TXT.zh, {
  nutT:'AI 營養推介', aiQ:'今日想點食？', aiQs:'你嘅目標，你嘅一餐。', aiLight:'輕盈一餐', aiProt:'高蛋白', aiBal:'均衡飲食',
  aiKcal:'熱量上限', aiPro:'蛋白質目標', aiNo:'有咩唔想食？', aiNoPork:'唔食豬肉', aiNoBeef:'唔食牛肉', aiNoSea:'唔食魚類', aiNoChk:'唔食雞肉', aiCarb:'少啲飯',
  aiTalk:'或者直接同 AI 講', aiTalkPh:'例如：想食高蛋白，600 卡以下，唔食牛', aiTalkHint:'試下：「輕食午餐，唔食豬」', aiGot:'AI 明白咗：', aiMiss:'冇聽明，試下揀上面嘅選項',
  aiApply:'套用偏好，開始揀餐', aiSave:'更新推薦', aiPriv:'匿名使用，只用你揀或者打嘅內容，隨時可以關閉。',
  aiMode:'AI 智能營養模式', aiModeOff:'開啟 AI 營養模式，幫你揀啱目標嘅餐', aiEdit:'修改偏好', aiRec:'AI 推薦', aiNoLim:'唔限',
  aiFit:'完全符合營養目標', aiAdj:w => `${w}就符合目標`, aiOverK:'超出目前熱量目標', aiLowP:'蛋白質低過目標', aiHas:'含', aiHealthy:'查看健康配搭',
  aiGoal:'對比你嘅目標', aiRice:'飯量', aiRiceLess:'少飯', aiNoodleLess:'少麵', aiRiceNormal:'正常', aiOk:'符合', aiOver:'超出', aiPLow:'偏低',
  aiTry:n => `揀「少飯」就會降到約 ${n} kcal`, aiSecS:'按你嘅目標排好，其他餐照揀得，會標明原因', aiLive:'你嘅目標已經同步到大屏幕', aiTurnOn:'開啟',
  tPork:'豬肉', tBeef:'牛肉', tSea:'魚類', tChk:'雞肉', aiBest:'最佳推介', aiMatch:'匹配度', aiWhyLess:w => `揀${w}版本`, aiWhyPro:'高蛋白', aiWhyLight:'輕盈', aiWhyKcal:'熱量啱啱好', aiWhyFat:'低脂', aiFull:'完整菜單', aiFullS:'所有餐照揀得，已標明同你目標嘅差距', aiKUnit:'kcal', aiOffT:'已關閉 AI 營養模式'
});
Object.assign(TXT.en, {
  nutT:'AI Nutrition', aiQ:'What are you in the mood for?', aiQs:'Your goal, your meal.', aiLight:'Light meal', aiProt:'High protein', aiBal:'Balanced',
  aiKcal:'Calorie limit', aiPro:'Protein goal', aiNo:'Anything you avoid?', aiNoPork:'No pork', aiNoBeef:'No beef', aiNoSea:'No fish', aiNoChk:'No chicken', aiCarb:'Less rice',
  aiTalk:'Or just tell the AI', aiTalkPh:'e.g. high-protein, under 600 kcal, no beef', aiTalkHint:'Try: “light lunch, no pork”', aiGot:'AI understood: ', aiMiss:'Not sure, try the options above',
  aiApply:'Apply and start ordering', aiSave:'Update picks', aiPriv:'Anonymous. Only what you tap or type is used, and you can switch it off any time.',
  aiMode:'AI Smart Nutrition', aiModeOff:'Turn on AI Nutrition to find meals that fit your goal', aiEdit:'Edit', aiRec:'AI Picks', aiNoLim:'Any',
  aiFit:'Fits your nutrition goal', aiAdj:w => `Fits with ${w.toLowerCase()}`, aiOverK:'Above your calorie goal', aiLowP:'Below your protein goal', aiHas:'Has ', aiHealthy:'See a healthier way',
  aiGoal:'Against your goal', aiRice:'Rice', aiRiceLess:'Less rice', aiNoodleLess:'Less noodles', aiRiceNormal:'Regular', aiOk:'OK', aiOver:'Over', aiPLow:'Low',
  aiTry:n => `Choose “less rice” to bring it to about ${n} kcal`, aiSecS:'Ranked for your goal. Every other meal is still there, with the reason shown.', aiLive:'Your goal is now on the big screen', aiTurnOn:'Turn on',
  tPork:'pork', tBeef:'beef', tSea:'fish', tChk:'chicken', aiBest:'Best match', aiMatch:'Match', aiWhyLess:w => `${w} version`, aiWhyPro:'High protein', aiWhyLight:'Light', aiWhyKcal:'Right calories', aiWhyFat:'Low fat', aiFull:'Full menu', aiFullS:'Everything is still here, each marked against your goal', aiKUnit:'kcal', aiOffT:'AI Nutrition is off'
});

const AI_PRESETS = { light:{ kcal:500, prot:20 }, protein:{ kcal:700, prot:35 }, balanced:{ kcal:800, prot:25 } };
const AIM_DEF = { on:false, set:false, preset:'balanced', kcal:800, prot:25, excl:[], carb:false };
let AIM = (() => { try { return Object.assign({}, AIM_DEF, JSON.parse(localStorage.getItem('gtt-aim') || '{}')); } catch (e) { return { ...AIM_DEF }; } })();
const aiSave = () => { try { localStorage.setItem('gtt-aim', JSON.stringify(AIM)); } catch (e) {} };
let aiPrefOpen = false, aiFrom = 'menu', aiDraft = null, aiGotTx = '';

/* what each dish contains, read from its recipe (so the exclusions stay in step with the database) */
const TAG_ING = {
  pork:['pork_chop','char_siu','pork_patty','minced_pork','pork_slice','broth_pork','lap_cheong','spare_ribs','dumpling'],
  beef:['beef_brisket','beef_slice','beef_lean'],
  seafood:['eel','fish_fried','mackerel','atka_mackerel','dashi','crab_tempura'],
  chicken:['chicken_thigh','soy_chicken','hainan_chicken','sand_ginger_chicken','chicken_breast','broth_chicken']
};
const TAG_KEY = { pork:'tPork', beef:'tBeef', seafood:'tSea', chicken:'tChk' };
const EXCL_KEY = { pork:'aiNoPork', beef:'aiNoBeef', seafood:'aiNoSea', chicken:'aiNoChk' };
const RICE_ING = ['rice','fried_rice_egg','red_fried_rice','soba'];
const dishTags = name => { const r = DISH_N[name] || []; return Object.keys(TAG_ING).filter(k => r.some(([i]) => TAG_ING[k].includes(i))); };
const hasRice = name => (DISH_N[name] || []).some(([i]) => RICE_ING.includes(i));
const riceWord = name => (DISH_N[name] || []).some(([i]) => i !== 'soba' && RICE_ING.includes(i)) ? t('aiRiceLess') : t('aiNoodleLess');
const NOT_MEAL = ['cold','hot','cool','snack','soup','bbqtake'];
const CAT_OF = {}; CATS.forEach(c => c.items.forEach(it => { if (!CAT_OF[it.n]) CAT_OF[it.n] = c.id; }));
const isMeal = it => !NOT_MEAL.includes(CAT_OF[it.n]) && !!nutOf(it.n);

/* how well a meal matches (5-98), used to rank and for the big screen. Four parts, so fitting meals still differ:
   calories close to ~80% of the limit (35) · protein vs goal (30) · protein density (20) · fat / carb balance (15) */
function aiParts(n, G){
  const K = G.kcal || 0, P = G.prot || 0, out = {};
  if (K) { const ideal = 0.8 * K; out.k = n.k <= K ? Math.max(0, 35 - Math.abs(n.k - ideal) / ideal * 70) : Math.max(0, 20 - (n.k - K) / K * 150); } else out.k = 28;
  if (P) out.p = n.p >= P ? 22 + Math.min(8, (n.p - P) / P * 16) : Math.max(0, 30 * n.p / P - 10); else out.p = 22;
  const pd = n.k ? n.p * 4 / n.k : 0; out.d = Math.min(20, pd / 0.35 * 20);
  const fs = n.k ? n.f * 9 / n.k : 0, cs = n.k ? n.c * 4 / n.k : 0;
  out.b = Math.max(0, 15 - Math.max(0, fs - 0.3) * 60 - (G.carb ? Math.max(0, cs - 0.45) * 50 : 0));
  return out;
}
function aiScore(n, G){ const o = aiParts(n, G); return Math.max(5, Math.min(98, Math.round(o.k + o.p + o.d + o.b))); }
/* one or two plain reasons shown under an AI pick */
function aiWhy(it, st, G){
  G = G || AIM; const n = st.n, r = [], pd = n.p * 4 / n.k, fs = n.f * 9 / n.k;
  if (st.s === 'adj') r.push(tf('aiWhyLess', riceWord(it.n)));
  if (pd >= 0.25) r.push(t('aiWhyPro'));
  if (G.kcal && n.k <= 0.65 * G.kcal) r.push(t('aiWhyLight')); else if (G.kcal && n.k <= G.kcal && Math.abs(n.k - 0.8 * G.kcal) <= 0.15 * G.kcal) r.push(t('aiWhyKcal'));
  if (fs < 0.3) r.push(t('aiWhyFat'));
  if (G.prot && n.p < G.prot) r.push(t('aiLowP'));
  if (G.kcal && n.k > G.kcal) r.push(t('aiOverK'));
  return r.slice(0, 2);
}
/* fit · adj (fits with less rice) · over (calories) · low (protein) · out (has something you avoid) */
function aiStatus(it, G){
  G = G || AIM; if (!isMeal(it)) return null;
  const tags = dishTags(it.n), bad = tags.filter(x => G.excl.includes(x));
  const rice = hasRice(it.n), base = (G.carb && rice) ? nutWith(it.n, {}, 'less') : nutOf(it.n);
  const okK = n => !G.kcal || n.k <= G.kcal, okP = n => !G.prot || n.p >= G.prot;
  let s, n = base;
  if (bad.length) s = 'out';
  else if (okK(base) && okP(base)) s = 'fit';
  else if (!okK(base) && rice && !G.carb) { const l = nutWith(it.n, {}, 'less'); if (okK(l) && okP(l)) { s = 'adj'; n = l; } else s = okK(base) ? 'low' : 'over'; }
  else s = okK(base) ? 'low' : 'over';
  const rank = { fit:0, adj:1, low:2, over:3, out:4 }[s];
  return { s, n, base, bad, rice, score: s === 'out' ? 0 : Math.max(5, Math.min(s === 'fit' ? 98 : s === 'adj' ? 90 : 69, aiScore(n, G) - (s === 'adj' ? 6 : 0))), rank };
}
function aiAll(){ const L = []; CATS.forEach((c, ci) => c.items.forEach((it, ii) => { const st = aiStatus(it); if (st && !L.some(x => x.it.n === it.n)) L.push({ ci, ii, it, st }); }));
  return L.sort((a, b) => (a.st.rank - b.st.rank) || (b.st.score - a.st.score)); }
function aiPicks(){ const L = aiAll(); const fit = L.filter(x => x.st.s === 'fit').slice(0, 6), adj = L.filter(x => x.st.s === 'adj').slice(0, 2);
  let P = [...fit, ...adj]; if (P.length < 4) P = [...P, ...L.filter(x => !P.includes(x) && x.st.s !== 'out')].slice(0, 4); return P; }

const kTxt = k => k > 1000 || !k ? t('aiNoLim') : '≤ ' + k + ' kcal';
function goalChips(G){ G = G || AIM; const a = [];
  if (G.kcal) a.push(['k', '≤' + G.kcal + ' kcal']);
  if (G.prot) a.push(['p', '≥' + G.prot + 'g ' + (LANG === 'zh' ? '蛋白質' : 'protein')]);
  if (G.carb) a.push(['c', t('aiCarb')]);
  G.excl.forEach(x => a.push(['x:' + x, t(EXCL_KEY[x])]));
  return a; }
const goalEN = (G = AIM) => { const a = []; if (G.kcal) a.push('≤' + G.kcal + ' kcal'); if (G.prot) a.push('protein ≥' + G.prot + 'g'); if (G.carb) a.push('less rice');
  if (G.excl.length) a.push('no ' + G.excl.map(x => x === 'seafood' ? 'fish' : x).join('/')); return a.join(', ') || 'no limits'; };

/* free text → the same settings the buttons give (simple rules on the phone, so it works offline) */
function aiParse(text, d){
  const s = text.toLowerCase(), got = [];
  if (/light|low[- ]?cal|輕|轻|減肥|减肥|瘦/.test(s)) { Object.assign(d, AI_PRESETS.light, { preset:'light' }); got.push(t('aiLight')); }
  if (/protein|高蛋白|增肌|健身|gym/.test(s)) { Object.assign(d, { preset:'protein', prot:35, kcal: d.preset === 'light' ? 600 : 700 }); got.push(t('aiProt')); }
  const m = s.match(/(\d{3,4})\s*(卡|kcal|cal|大卡)/) || s.match(/(?:under|below|少於|少于|低於|低于)\s*(\d{3,4})/) || s.match(/(\d{3,4})\s*(?:以下|之內|以内)/);
  if (m) { d.kcal = Math.min(1000, Math.max(400, Math.round(+m[1] / 50) * 50)); d.preset = null; got.push('≤' + d.kcal + ' kcal'); }
  const p = s.match(/(\d{2})\s*g?\s*(?:蛋白|protein)/); if (p) { d.prot = Math.min(60, Math.max(10, Math.round(+p[1] / 5) * 5)); d.preset = null; got.push('≥' + d.prot + 'g'); }
  if (/low[- ]?carb|less rice|少碳水|少飯|少饭|少啲飯/.test(s)) { d.carb = true; got.push(t('aiCarb')); }
  [['pork', /no pork|唔食豬|不吃猪|不吃豬|走豬|戒豬/], ['beef', /no beef|唔食牛|不吃牛|走牛|戒牛/], ['seafood', /no (seafood|fish)|唔食魚|不吃鱼|不吃魚|唔食海鮮|海鮮敏感|海鲜过敏/], ['chicken', /no chicken|唔食雞|不吃鸡|不吃雞/]]
    .forEach(([x, r]) => { if (r.test(s) && !d.excl.includes(x)) { d.excl.push(x); got.push(t(EXCL_KEY[x])); } });
  return got;
}

/* icons */
const IC_LEAF = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/></svg>';
const IC_DB = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>';
const IC_HEART = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/></svg>';
const IC_FIRE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c4 0 7-2.6 7-6.5 0-4-3-6-4-9.5-2 1.5-3 3.5-3 5.5-1-1-1.8-2-2-3.5C7.5 9 5 11.5 5 14.5 5 18.4 8 21 12 21z"/></svg>';
const IC_PRO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5l11 11M4 9l5-5M15 20l5-5M3 11l8-8M13 21l8-8"/></svg>';
const IC_SPARK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg>';
const IC_TUNE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
const IC_SEND = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>';

/* ---------- preferences: full page (from home) or a sheet over the menu ---------- */
const pctK = k => Math.round((Math.min(k || 1050, 1050) - 400) / 650 * 100), pctP = p => Math.round(((p || 10) - 10) / 50 * 100);
function prefV(){
  const d = aiDraft, sheet = aiFrom === 'menu';
  const preset = (id, ic, k) => { const P = AI_PRESETS[id]; return `<button class="apc ${d.preset === id ? 'on' : ''}" data-apre="${id}"><i>${ic}</i><b>${t(k)}</b><span>≤${P.kcal} kcal · ≥${P.prot}g</span></button>`; };
  return `<div class="apref ${sheet ? 'asheet' : ''}">${sheet ? '<div class="amask" data-aclose></div>' : ''}<div class="apb">
    <div class="ahd"><button class="ab" data-aclose aria-label="close">${sheet ? X : BACK}</button><b>${t('nutT')}</b><span class="ab"></span></div>
    <div class="asc">
      <h2>${t('aiQ')}</h2><p class="asub">${t('aiQs')}</p>
      <div class="apcs">${preset('light', IC_LEAF, 'aiLight')}${preset('protein', IC_DB, 'aiProt')}${preset('balanced', IC_HEART, 'aiBal')}</div>
      <div class="acard">
        <div class="arow"><span class="al">${IC_FIRE}${t('aiKcal')}</span><b data-akv>${kTxt(d.kcal)}</b></div>
        <input type="range" class="arng" min="400" max="1050" step="50" value="${d.kcal || 1050}" data-ark style="--v:${pctK(d.kcal)}%">
        <div class="aends"><span>400</span><span>1000+</span></div>
        <div class="arow"><span class="al">${IC_PRO}${t('aiPro')}</span><b data-apv>≥ ${d.prot}g</b></div>
        <input type="range" class="arng" min="10" max="60" step="5" value="${d.prot}" data-arp style="--v:${pctP(d.prot)}%">
        <div class="aends"><span>10g</span><span>60g</span></div>
      </div>
      <h3>${t('aiNo')}</h3>
      <div class="achips">${['pork','beef','seafood','chicken'].map(x => `<button class="${d.excl.includes(x) ? 'on' : ''}" data-ax="${x}">${t(EXCL_KEY[x])}</button>`).join('')}
        <button class="${d.carb ? 'on' : ''}" data-acarb>${t('aiCarb')}</button></div>
      <h3>${t('aiTalk')}</h3>
      <div class="atalk"><span class="spk">${IC_SPARK}</span><input data-atx placeholder="${t('aiTalkPh')}"><button data-aask aria-label="ask">${IC_SEND}</button></div>
      ${aiGotTx ? `<div class="agot">${IC_SPARK} ${aiGotTx}</div>` : `<button class="ahint" data-ahint>${t('aiTalkHint')}</button>`}
    </div>
    <div class="aft"><button class="abig" data-aapply>${sheet && AIM.set ? t('aiSave') : t('aiApply')} →</button><p>${t('aiPriv')}</p></div>
  </div></div>`;
}

/* ---------- on the menu ---------- */
function aiBarV(){
  if (!AIM.on) return `<button class="aibar off" data-aon><span class="spk">${IC_SPARK}</span><span class="atx">${t('aiModeOff')}</span><span class="agon">${t('aiTurnOn')} ›</span></button>`;
  return `<div class="aibar"><div class="r1"><span class="spk">${IC_SPARK}</span><b>${t('aiMode')}</b><span class="sp1"></span>
      <button class="tg on" data-aoff aria-label="off"><i></i></button></div>
    <div class="r2"><div class="gchs">${goalChips().map(([k, l]) => `<button class="gch" data-arm="${k}">${l} <i>×</i></button>`).join('')}</div>
      <button class="aed" data-aedit>${IC_TUNE}${t('aiEdit')}</button></div></div>`;
}
function aiBadge(it){
  if (!AIM.on) return '';
  const st = aiStatus(it); if (!st) return '';
  if (st.s === 'fit') return `<span class="aib fit">✓ ${t('aiFit')}</span>`;
  if (st.s === 'adj') return `<span class="aib adj">✓ ${tf('aiAdj', riceWord(it.n))}</span>`;
  if (st.s === 'out') return `<span class="aib out">${t('aiHas')}${st.bad.map(x => t(TAG_KEY[x])).join('、')}</span>`;
  return `<span class="aib over">${st.s === 'over' ? t('aiOverK') : t('aiLowP')}</span>`;
}
/* under the calorie line: a gentle way to make it fit, instead of a "no" */
function aiHint(it){ if (!AIM.on) return ''; const st = aiStatus(it); return st && st.s === 'over' && st.rice ? `<span class="ahl">${t('aiHealthy')} →</span>` : ''; }
function aiSection(){
  if (!AIM.on) return '';
  const P = aiPicks(), pz = LANG === 'zh' ? '蛋白質' : 'protein';
  return `<section data-osec="ai" class="aisec"><div class="aihd"><h4><span class="spk">${IC_SPARK}</span>${t('aiRec')}</h4><p class="aisub">${t('aiSecS')}</p></div>
    ${P.map(({ ci, ii, it, st }, i) => { const why = aiWhy(it, st), col = st.score >= 85 ? 'hi' : st.score >= 70 ? 'md' : 'lo';
      return `<div class="aicard ${i === 0 ? 'afirst' : ''}" data-oit="${ci}-${ii}" ${st.s === 'adj' ? 'data-oless' : ''}>
      ${i === 0 ? `<span class="arib">${IC_SPARK}${t('aiBest')}</span>` : ''}
      <div class="arank">${i + 1}</div>
      <div class="atx2"><b>${it.n}</b>
        <span class="kc">${kcalLine(st.n)}${st.s === 'adj' ? ` (${riceWord(it.n)})` : ''} · ${st.n.p}g ${pz}</span>${coLine(it.n)}
        <div class="awhy">${why.map(w => `<i>${w}</i>`).join('')}</div>
        <div class="abot"><span class="pr">${$(it.p)}</span><span class="amt ${col}"><small>${t('aiMatch')}</small><b>${st.score}%</b><span class="abar"><span style="width:${st.score}%"></span></span></span></div></div>
      <div class="aimg"><img src="${it.img}" alt=""><button class="add" aria-label="add">${PLUS}</button></div></div>`; }).join('')}
    <div class="aifull"><b>${t('aiFull')}</b><span>${t('aiFullS')}</span></div></section>`;
}
/* item page: compare with the goal + rice amount (the "Meal Studio" step) */
function riceSeg(it){
  if (!hasRice(it.n)) return '';
  const r = oItem.rice === 'less' ? 'less' : 'normal';
  return `<div class="arice"><span>${t('aiRice')}</span><div class="aseg"><button class="${r === 'normal' ? 'on' : ''}" data-arice="normal">${t('aiRiceNormal')}</button><button class="${r === 'less' ? 'on' : ''}" data-arice="less">${riceWord(it.n)} −40%</button></div></div>`;
}
function aiGoalBox(it, n){
  if (!n) return '';
  if (!AIM.on || !isMeal(it)) return riceSeg(it);
  const bad = dishTags(it.n).filter(x => AIM.excl.includes(x)), okK = !AIM.kcal || n.k <= AIM.kcal, okP = !AIM.prot || n.p >= AIM.prot;
  const all = okK && okP && !bad.length;
  const less = oItem.rice !== 'less' && hasRice(it.n) && !okK ? nutWith(it.n, oItem.sel, 'less') : null;
  const row = (ok, l, v, g) => `<div class="agr ${ok ? 'ok' : 'no'}"><span>${l}</span><b>${v}</b><em>${g}</em><i>${ok ? '✓' : '!'}</i></div>`;
  return `<div class="agoal ${all ? 'ok' : ''}"><div class="agh"><span class="spk">${IC_SPARK}</span><b>${t('aiGoal')}</b><span class="sp1"></span><em>${all ? '✓ ' + t('aiFit') : ''}</em></div>
    ${AIM.kcal ? row(okK, t('nuK'), n.k + ' kcal', '≤ ' + AIM.kcal) : ''}${AIM.prot ? row(okP, t('nuP'), n.p + 'g', '≥ ' + AIM.prot + 'g') : ''}
    ${bad.length ? row(false, t('aiHas').trim() || 'Has', bad.map(x => t(TAG_KEY[x])).join('、'), t(EXCL_KEY[bad[0]])) : ''}
    ${less ? `<p class="atry">${IC_SPARK} ${tf('aiTry', less.k)}</p>` : ''}${riceSeg(it)}</div>`;
}

/* ---------- big screen ---------- */
const AI_EN = { '香煎雞胸．烚蛋．甜薯雜菜':'Chicken Breast, Egg & Sweet Potato Veg', '香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯':'Chicken Breast Set with Red Rice',
  '香煎雞胸．烚蛋．甜薯雜菜．蕎麥麵':'Chicken Breast Set with Soba', '香煎鯖魚柳．烚蛋．甜薯雜菜':'Mackerel, Egg & Sweet Potato Veg', '香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯':'Mackerel Set with Red Rice',
  '香煎鯖魚柳．烚蛋．甜薯雜菜．蕎麥麵':'Mackerel Set with Soba', '香煎花魚柳．烚蛋．甜薯雜菜':'Atka Mackerel, Egg & Sweet Potato Veg', '低GI黑松露菌菇鮮肉餃鰹魚湯蕎麥麵':'Low-GI Truffle Dumpling Soba',
  '去骨海南雞．紅米炒飯餐':'Hainan Chicken with Red Rice', '滑蛋粟米魚塊．白飯':'Fish Fillet with Egg & Corn, Rice', '梅菜蒸肉餅．白飯':'Steamed Pork Patty, Rice',
  '叉燒飯餐':'BBQ Pork Rice', '油雞飯餐':'Soy Sauce Chicken Rice', '燒鴨飯餐':'Roast Duck Rice', '和風汁鰻魚雞扒焗飯餐':'Eel & Chicken Baked Rice', '咖喱牛筋腩飯餐':'Curry Beef Brisket Rice',
  '咖喱豬扒飯餐':'Curry Pork Chop Rice', '一哥焗豬扒飯餐':'Baked Pork Chop Rice', '煎蛋芝味厚切一哥焗豬扒飯餐':'Cheesy Thick Pork Chop Rice with Egg', '魚香茄子飯':'Yu-Xiang Eggplant Rice',
  '鮮茄魚塊飯':'Fish in Tomato Sauce, Rice', '焦招積臘味煲仔飯':'Claypot Rice with Chinese Sausage', '焦招積排骨煲仔飯':'Claypot Rice with Spare Ribs', '古法枝竹羊腩煲．白飯':'Lamb Brisket Pot, Rice',
  '砂鍋紅燒素翅':'Braised Vegetarian Shark Fin Soup', '砂鍋紅燒素翅．白飯套餐':'Vegetarian Shark Fin Soup with Rice', '豬骨湯豚肉鍋':'Pork Bone Broth Hotpot', '豬骨湯美國穀飼牛．滑牛鍋':'US Beef Hotpot',
  '豬骨湯雙份美國穀飼牛鍋':'Double US Beef Hotpot', '豬骨湯美國穀飼牛．豚肉鍋':'US Beef & Pork Hotpot', '豬骨湯2人美國穀飼牛分享鍋':'US Beef Hotpot for Two', '三黃雞姬松茸湯豚肉鍋':'Chicken & Matsutake Pork Hotpot' };
function enName(n){ return AI_EN[n] || n; }
function aiSync(extra){
  try {
    const top = (extra && extra.it) ? { it: extra.it, st: aiStatus(extra.it) || { score: 0, n: nutOf(extra.it.n) || { k:0, p:0 } } } : aiPicks()[0];
    if (!top) return;
    const n = (extra && extra.n) || top.st.n || { k:0, p:0 };
    SYNC.nut({ goal: goalEN(), dish: enName(top.it.n), dishZh: top.it.n, score: top.st.score || 0, kcal: n.k, prot: n.p, ordered: !!(extra && extra.ordered), ot: extra && extra.ordered ? Date.now() : 0,
      pre: AIM.preset || 'custom', kt: AIM.kcal || 0, pt: AIM.prot || 0, ex: AIM.excl || [], carb: !!AIM.carb });
  } catch (e) {}
}
window.aiOnAdd = line => { if (!AIM.on) return; const it = itemOf(line.ci, line.ii); if (!isMeal(it)) return; aiSync({ it, n: nutWith(it.n, line.sel, line.rice) }); };
window.aiOnOrder = lines => { if (!AIM.on) return; const l = lines.find(l => isMeal(itemOf(l.ci, l.ii))); if (!l) return; const it = itemOf(l.ci, l.ii); aiSync({ it, n: nutWith(it.n, l.sel, l.rice), ordered: true }); };

function openPrefs(from){
  aiFrom = from; aiPrefOpen = true; aiGotTx = '';
  aiDraft = JSON.parse(JSON.stringify(AIM));
  if (!AIM.set) Object.assign(aiDraft, AI_PRESETS.balanced, { preset:'balanced' });
  if (from === 'home') setChrome('#FBF6EE');
}
function closePrefs(){ aiPrefOpen = false; aiDraft = null; if (aiFrom === 'home') { page = 'home'; renderApp(); applyLangButtons(); } else { orerender(); } }

function bindAI(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s);
  const on = q('[data-aon]'); if (on) on.onclick = () => { if (!AIM.set) { openPrefs('menu'); orerender(); return; } AIM.on = true; aiSave(); oCatOn = 'ai'; oMenuTop = 0; aiSync(); orerender(); const l = q('.olist'); if (l) l.scrollTop = 0; };
  const off = q('[data-aoff]'); if (off) off.onclick = () => { AIM.on = false; aiSave(); if (oCatOn === 'ai') oCatOn = CATS[0].id; orerender(); toast(t('aiOffT')); };
  const ed = q('[data-aedit]'); if (ed) ed.onclick = () => { openPrefs('menu'); orerender(); };
  qa('[data-arm]').forEach(b => b.onclick = () => { const k = b.dataset.arm;
    if (k === 'k') AIM.kcal = 0; else if (k === 'p') AIM.prot = 0; else if (k === 'c') AIM.carb = false; else AIM.excl = AIM.excl.filter(x => 'x:' + x !== k);
    AIM.preset = null; aiSave(); aiSync(); orerender(); });
  if (!aiPrefOpen) return;
  const d = aiDraft, sc = () => { const s = q('.asc'); return s ? s.scrollTop : 0; };
  const re = () => { const top = sc(); orerender(); const s = q('.asc'); if (s) s.scrollTop = top; };
  qa('[data-aclose]').forEach(b => b.onclick = closePrefs);
  qa('[data-apre]').forEach(b => b.onclick = () => { Object.assign(d, AI_PRESETS[b.dataset.apre], { preset: b.dataset.apre }); aiGotTx = ''; re(); });
  const rk = q('[data-ark]'), rp = q('[data-arp]');
  if (rk) rk.oninput = () => { const v = +rk.value; d.kcal = v > 1000 ? 0 : v; d.preset = null; rk.style.setProperty('--v', pctK(d.kcal) + '%'); q('[data-akv]').textContent = kTxt(d.kcal); qa('[data-apre]').forEach(b => b.classList.remove('on')); };
  if (rp) rp.oninput = () => { d.prot = +rp.value; d.preset = null; rp.style.setProperty('--v', pctP(d.prot) + '%'); q('[data-apv]').textContent = '≥ ' + d.prot + 'g'; qa('[data-apre]').forEach(b => b.classList.remove('on')); };
  qa('[data-ax]').forEach(b => b.onclick = () => { const x = b.dataset.ax; d.excl = d.excl.includes(x) ? d.excl.filter(y => y !== x) : [...d.excl, x]; b.classList.toggle('on'); });
  const cb = q('[data-acarb]'); if (cb) cb.onclick = () => { d.carb = !d.carb; cb.classList.toggle('on'); };
  const ask = txt => { if (!txt.trim()) return; const g = aiParse(txt, d); aiGotTx = g.length ? t('aiGot') + g.join('、') : t('aiMiss'); re(); };
  const a = q('[data-aask]'), tx = q('[data-atx]');
  if (a) a.onclick = () => ask(tx.value);
  if (tx) tx.onkeydown = e => { if (e.key === 'Enter') ask(tx.value); };
  const h = q('[data-ahint]'); if (h) h.onclick = () => { const s = LANG === 'zh' ? '輕食午餐，唔食豬' : 'light lunch, no pork'; tx.value = s; ask(s); };
  q('[data-aapply]').onclick = () => {
    AIM = Object.assign({}, d, { on:true, set:true }); aiSave();
    const wasHome = aiFrom === 'home'; aiPrefOpen = false; aiDraft = null; oCatOn = 'ai'; oMenuTop = 0; aiSync();
    if (wasHome) { page = 'menu'; renderApp(); applyLangButtons(); } else { orerender(); const l = q('.olist'); if (l) l.scrollTop = 0; }
  };
}
