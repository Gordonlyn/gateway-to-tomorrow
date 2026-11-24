/* ================= DIY: create my baked pork chop rice ================= */
const N = {
  zh: { shape:{classic:'經典焗飯',onigiri:'三角飯糰',burger:'迷你飯堡',balls:'一口飯波'},
        chop:{whole:'原塊',thick:'厚切',strips:'切條',dice:'粒粒'},
        tops:{cheese:'芝士',mushroom:'蘑菇',corn:'粟米',pineapple:'菠蘿',tomato:'番茄'},
        sauce:{tomato:'茄汁',pepper:'黑椒汁',curry:'咖喱汁'}, sShort:{tomato:'茄汁',pepper:'黑椒',curry:'咖喱'},
        mode:{pour:'淋面',side:'另上'}, look:{none:'原味',grid:'芝士格紋',wave:'波浪',smile:'笑臉',draw:'自己畫'},
        cat:{shape:'造型',chop:'豬扒',tops:'配料',sauce:'醬汁',look:'賣相'} },
  en: { shape:{classic:'Classic Bake',onigiri:'Onigiri',burger:'Rice Burger',balls:'Rice Bites'},
        chop:{whole:'Whole',thick:'Thick-cut',strips:'Strips',dice:'Cubes'},
        tops:{cheese:'Cheese',mushroom:'Mushroom',corn:'Corn',pineapple:'Pineapple',tomato:'Tomato'},
        sauce:{tomato:'Tomato',pepper:'Black Pepper',curry:'Curry'}, sShort:{tomato:'Tomato',pepper:'Black Pepper',curry:'Curry'},
        mode:{pour:'Poured',side:'On the side'}, look:{none:'Plain',grid:'Cheese grid',wave:'Waves',smile:'Smiley',draw:'Draw it'},
        cat:{shape:'Shape',chop:'Pork chop',tops:'Toppings',sauce:'Sauce',look:'Finish'} }
};
Object.assign(TXT.zh, { order:'創作我嘅焗豬扒飯', dTitle:'創作我嘅焗豬扒飯', dAsk:'你想將焗豬扒飯變成點？', dPh:'例如：整成三角飯糰，加菠蘿',
  dIns:['變成飯糰','整到一啖一件','幫我畫個芝士笑臉','厚切豬扒加菠蘿','黑椒汁另上'], dDice:'隨機靈感', dTalk:'講個新諗法', dNext:'下一步', dTalkT:'講個新諗法 · AI 幫你改', dOr:'或者自己揀', dMax:'最多揀兩款', dFull:'配料最多揀兩款，請先取消其中一款。',
  dThink:'AI 創作中…', dDone:'完成創作', dNone:'我未識呢個要求。試下：「變成飯堡」「加菠蘿」「黑椒汁另上」。', dGot:'改好咗：',
  dCutC:'經典焗盤已經見到成塊豬扒，試下變成飯糰？', dCutOn:'已經係切開一半嘅樣，中間塊豬扒睇得好清楚。', dDraw:'用手指喺圖上畫', dClear:'清除', dRandom:'🎲 隨機靈感：',
  dRandom2:'想改邊樣？直接講，或者喺下面揀。', dCut:'切開', dMixed:'每粒唔同口味',
  nTitle:'幫你嘅作品改個名', nSub:'今期新品賽 · 焗豬扒飯', nBtn:'投稿到今期新品賽', nLeft:'今日仲可以投稿 {n} 次', nOut:'今日已經投稿 3 次，聽日再嚟！', nOutBtn:'今日投稿已滿', nBack:'再改一改',
  okT:'投稿成功！', okP:'你嘅作品已經加入今期新品賽。廚師團隊會揀出最受歡迎嘅作品試做。', okLive:'● 已經出現喺大屏幕', okLocal:'○ 已儲存喺手機（未連線大屏）', okNo:'作品編號', okAgain:'再創作一份', okHome:'返回首頁' });
Object.assign(TXT.en, { order:'Create my pork chop rice', dTitle:'Create my pork chop rice', dAsk:'What would you turn this pork chop rice into?', dPh:'e.g. make it an onigiri, add pineapple',
  dIns:['Make it an onigiri','Bite-sized please','Draw a cheese smiley','Thick-cut chop with pineapple','Pepper sauce on the side'], dDice:'Surprise me', dTalk:'Share an idea', dNext:'Next', dTalkT:'Share an idea · AI edits it', dOr:'Or pick it yourself', dMax:'Pick up to two', dFull:'Up to two toppings. Remove one first.',
  dThink:'AI is creating…', dDone:'Finish', dNone:"I didn't get that yet. Try: “rice burger”, “add pineapple”, “pepper sauce on the side”.", dGot:'Updated: ',
  dCutC:'The classic bake already shows the whole chop. Try an onigiri?', dCutOn:'It is already shown cut in half, so you can see the chop inside.', dDraw:'Draw on the picture', dClear:'Clear', dRandom:'🎲 Surprise: ',
  dRandom2:'Want to change anything? Just say it, or pick below.', dCut:'Cut open', dMixed:'Different flavour each',
  nTitle:'Name your creation', nSub:'New dish contest · Baked Pork Chop Rice', nBtn:'Submit to the contest', nLeft:'{n} submissions left today', nOut:'You have submitted 3 times today. Come back tomorrow!', nOutBtn:'Daily limit reached', nBack:'Keep editing',
  okT:'Submitted!', okP:'Your creation is in this round of the contest. Our chefs will trial the most popular ideas.', okLive:'● Now on the big screen', okLocal:'○ Saved on this phone (big screen not connected)', okNo:'Entry no.', okAgain:'Create another', okHome:'Back to home' });

const DIY0 = () => ({ shape:'classic', chop:'whole', tops:['corn','pineapple'], sauce:'tomato', mode:'pour', look:'none', cut:false, mixed:false });
let D = DIY0(), strokes = [], dTab = 'shape', chat = [], dName = '', lastEntry = null;
const n = (g, k) => N[LANG][g][k];
function autoName(c){
  const zh = LANG === 'zh', top = c.tops[0] ? n('tops', c.tops[0]) : '';
  const sauce = c.mixed ? (zh ? '三味' : 'Trio') : n('sShort', c.sauce);
  return zh ? sauce + top + n('shape', c.shape) : [sauce, top, n('shape', c.shape)].filter(Boolean).join(' ');
}

/* ---------- "AI": understand a sentence and change the current creation ---------- */
function understand(text, c){
  let s = ' ' + text.toLowerCase() + ' ';
  const had = JSON.parse(JSON.stringify(c)), notes = [];
  const has = r => r.test(s);
  if (has(/飯糰|饭团|onigiri|三角/)) c.shape = 'onigiri';
  else if (has(/飯堡|饭堡|burger|漢堡|汉堡/)) c.shape = 'burger';
  else if (has(/一啖|一口|飯波|饭波|bite|ball/)) c.shape = 'balls';
  else if (has(/經典|经典|焗盤|焗盘|classic/)) c.shape = 'classic';
  if (has(/不同口味|唔同口味|三味|different|mix/)) { c.mixed = true; if (c.shape !== 'balls') c.shape = 'balls'; }
  if (has(/厚切|thick/)) c.chop = 'thick'; else if (has(/切條|切条|條|条|strip/)) c.chop = 'strips';
  else if (has(/粒粒|切粒|cube|dice/)) c.chop = 'dice'; else if (has(/原塊|原块|whole/)) c.chop = 'whole';
  if (has(/格紋|格纹|grid|lattice/)) c.look = 'grid'; else if (has(/波浪|wave/)) c.look = 'wave';
  else if (has(/笑臉|笑脸|smile|😊/)) c.look = 'smile';
  s = s.replace(/芝士(笑臉|笑脸|格紋|格纹|波浪)|cheese (smile|smiley|grid|wave)/g, '');
  if (has(/黑椒|pepper/)) c.sauce = 'pepper'; else if (has(/咖喱|curry/)) c.sauce = 'curry';
  else if (has(/茄汁|番茄醬|ketchup|tomato sauce/)) c.sauce = 'tomato';
  s = s.replace(/茄汁|番茄醬|tomato sauce/g, '');
  if (has(/另上|分開|分开|on the side|dip|蘸|點醬/)) c.mode = 'side'; else if (has(/淋|pour|cover/)) c.mode = 'pour';
  if (has(/切開|切开|切半|一半|中間|中间|cut|half|inside/)) { if (c.shape === 'classic') notes.push(t('dCutC')); else if (c.shape === 'balls') c.cut = true; else notes.push(t('dCutOn')); }
  if (has(/合埋|唔切|不切|uncut|whole again/)) c.cut = false;
  const TW = { cheese:/芝士|cheese/, mushroom:/蘑菇|菇|mushroom/, corn:/粟米|玉米|corn/, pineapple:/菠蘿|菠萝|pineapple/, tomato:/番茄|蕃茄|tomato/ };
  for (const k in TW) {
    const neg = new RegExp('(唔要|不要|走|冇|no |without |remove )\\s*(' + TW[k].source + ')');
    if (neg.test(s)) c.tops = c.tops.filter(x => x !== k);
    else if (TW[k].test(s) && !c.tops.includes(k)) { if (c.tops.length < 2) c.tops.push(k); else if (!notes.includes(t('dFull'))) notes.push(t('dFull')); }
  }
  return { changes: diff(had, c), notes };
}
function diff(a, b){
  const out = [];
  ['shape','chop','sauce','mode','look'].forEach(g => { if (a[g] !== b[g]) out.push(n('cat', g === 'mode' ? 'sauce' : g) + ' → ' + n(g, b[g])); });
  if (a.tops.join() !== b.tops.join()) out.push(n('cat','tops') + ' → ' + (b.tops.map(k => n('tops', k)).join(' + ') || '—'));
  if (a.cut !== b.cut && b.cut) out.push(t('dCut'));
  if (a.mixed !== b.mixed && b.mixed) out.push(t('dMixed'));
  return out;
}
function surprise(){
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const tops = ['cheese','mushroom','corn','pineapple','tomato'].sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 2));
  D = { shape: pick(['onigiri','burger','balls','classic']), chop: pick(['whole','thick','strips','dice']), tops,
        sauce: pick(['tomato','pepper','curry']), mode: pick(['pour','pour','side']), look: pick(['none','grid','wave','smile']), cut:false, mixed:false };
  strokes = [];
  chat.push({ who:'ai', text: t('dRandom') + autoName(D) + '。' + t('dRandom2') });
}

/* ---------- screens ---------- */
const OPTS = { shape:['classic','onigiri','burger','balls'], chop:['whole','thick','strips','dice'],
  tops:['cheese','mushroom','corn','pineapple','tomato'], sauce:['tomato','pepper','curry'], look:['none','grid','wave','smile'] };
/* close-up ingredient icons for the topping cards */
const ING = {
  cheese:`<svg viewBox="0 0 100 70"><path d="M14 52L58 14l30 22v18z" fill="#FFC93C"/><path d="M14 52h74v8H14z" fill="#F2B21E"/><path d="M58 14l30 22H14z" fill="#FFE07A"/>
    <g fill="#F2B21E"><circle cx="40" cy="44" r="5"/><circle cx="62" cy="40" r="3.5"/><circle cx="74" cy="47" r="4"/><circle cx="28" cy="50" r="2.5"/></g></svg>`,
  mushroom:`<svg viewBox="0 0 100 70"><path d="M22 36c0-18 13-28 28-28s28 10 28 28z" fill="#A9714A"/><path d="M28 30c4-10 12-15 22-15" stroke="#C9926A" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M22 36h56c0 4-4 6-8 6H30c-4 0-8-2-8-6z" fill="#E7D3B8"/><path d="M40 42h20l-2 20c0 4-16 4-16 0z" fill="#F1E3CC"/></svg>`,
  corn:`<svg viewBox="0 0 100 70"><g transform="rotate(-28 50 35)"><ellipse cx="50" cy="35" rx="34" ry="14" fill="#FFC928"/>
    <g fill="#FFE070">${[22,32,42,52,62,72].map(x => `<circle cx="${x}" cy="29" r="4"/><circle cx="${x+5}" cy="37" r="4"/><circle cx="${x}" cy="44" r="3"/>`).join('')}</g>
    <path d="M80 35c8-10 16-12 18-10-4 2-8 8-10 14z" fill="#7DB34A"/><path d="M80 35c6 8 14 10 18 8-4-2-8-6-10-12z" fill="#5E9A35"/></g></svg>`,
  pineapple:`<svg viewBox="0 0 100 70"><g transform="translate(50 38)"><path d="M-30 18L0 -24 30 18z" fill="#FFD84A" stroke="#E9B21A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-16 4h32M-8 -8h16M-22 12h44" stroke="#E9B21A" stroke-width="2.5"/><path d="M-30 18h60v5h-60z" fill="#F2A71E"/></g></svg>`,
  tomato:`<svg viewBox="0 0 100 70"><circle cx="44" cy="38" r="24" fill="#E2362A"/><path d="M32 26c4-6 12-8 18-6" stroke="#F58A7A" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M44 16l-8-6 6 1 2-6 2 6 6-1z" fill="#3F8F3A"/>
    <g transform="translate(76 46)"><path d="M-14 0a14 12 0 0 0 28 0z" fill="#E2362A"/><path d="M-11 0a11 8 0 0 0 22 0z" fill="#F36A52"/><circle cx="-4" cy="4" r="1.6" fill="#FFE1A8"/><circle cx="4" cy="4" r="1.6" fill="#FFE1A8"/></g></svg>`
};
function optCfg(g, k){
  const c = JSON.parse(JSON.stringify(D));
  if (g === 'tops') { if (c.tops.includes(k)) c.tops = c.tops.filter(x => x !== k); else if (c.tops.length < 2) c.tops.push(k); }
  else c[g] = k;
  if (g === 'shape' && k !== 'balls') c.mixed = false;
  return c;
}
function diyV(){
  return `<div class="dv">
    <div class="dtop"><button class="bk" data-go="home">‹</button><b>${t('dTitle')}</b><span></span></div>
    <div class="stage" id="stage"><div class="side"><div class="nm" id="dnm">${autoName(D)}</div>
        <button class="dice" data-dice>🎲 ${t('dDice')}</button></div>
      <div class="art" id="art">${drawDIY(D, strokes)}</div><div class="dkc" id="dkc">${kcalLine(nutDIY(D))} · ${t('nuEst')}</div>
      <div class="said" id="said"></div>
      <div class="think"><i></i>${t('dThink')}</div></div>
    <div class="ctabs">${Object.keys(OPTS).map(g => `<button class="${dTab===g?'on':''}" data-tab="${g}">${n('cat', g)}</button>`).join('')}</div>
    <div class="dscroll" id="dscroll">${Object.keys(OPTS).map((g, gi) => `<section class="sec2" data-sec="${g}">
      <div class="sh2"><b>${gi + 1}</b>${n('cat', g)}${g === 'tops' ? `<small>${t('dMax')}</small>` : ''}</div>
      ${g === 'sauce' ? `<div class="seg">${['pour','side'].map(m => `<button class="${D.mode===m?'on':''}" data-mode="${m}">${n('mode', m)}</button>`).join('')}</div>` : ''}
      ${g === 'shape' && D.shape === 'balls' ? `<div class="seg"><button class="${D.mixed?'on':''}" data-mixed>${t('dMixed')}</button></div>` : ''}
      <div class="row" data-row="${g}">${OPTS[g].map(k => { const on = g === 'tops' ? D.tops.includes(k) : D[g] === k;
          const prev = g === 'tops' ? ING[k] : g === 'sauce' ? `<svg viewBox="0 0 64 40">${svgDefs()}<ellipse cx="32" cy="22" rx="24" ry="13" fill="${sFill(k)}"/></svg>` + drawDIY(optCfg(g, k), []) : drawDIY(optCfg(g, k), []);
          const full = g === 'tops' && !on && D.tops.length >= 2;
          return `<button class="opt ${on?'on':''} ${full?'full':''}" data-g="${g}" data-opt="${k}"><i class="${g === 'sauce' ? 'two' : ''}">${prev}</i><span>${n(g, k)}</span><b class="tick">✓</b></button>`; }).join('')}</div>
      </section>`).join('')}<div class="endpad"></div>
    </div>
    <div class="dbar"><button class="ghost talk" data-talk>💬 ${t('dTalk')}</button><button class="go" data-next>${t('dNext')} ↓</button></div>
    <div class="dim" data-talkx></div>
    <div class="sheet talkS"><div class="grab"></div><div class="sh">${t('dTalkT')}<button class="x" data-talkx>×</button></div>
      <div class="chat">${chat.slice(-2).map(m => `<div class="msg ${m.who === 'ai' ? 'bot' : m.who}">${esc(m.text)}</div>`).join('') || `<div class="msg bot">${t('dAsk')}</div>`}</div>
      <form class="ask" id="ask"><input id="askIn" placeholder="${t('dPh')}" autocomplete="off"><button aria-label="send">✦</button></form>
      <div class="ins">${t('dIns').map(x => `<button data-ins="${esc(x)}">${x}</button>`).join('')}</div></div></div>`;
}
function nameV(){
  return `<div class="dv"><div class="dtop"><button class="bk" data-go="diy">‹</button><b>${t('nTitle')}</b><span></span></div>
    <div class="dscroll"><div class="wcard"><div class="wart">${drawDIY(D, strokes)}</div>
      <input class="wname" id="wname" maxlength="18" value="${esc(dName || autoName(D))}">
      <div class="wsub">${t('nSub')}</div>
      <div class="wtags">${summary().map(x => `<span>${x}</span>`).join('')}</div></div>
      <div class="quota ${leftToday() ? '' : 'out'}">${leftToday() ? t('nLeft').replace('{n}', leftToday()) : t('nOut')}</div></div>
    <div class="dbar"><button class="ghost" data-go="diy">${t('nBack')}</button><button class="go" data-submit ${leftToday() ? '' : 'disabled'}>${leftToday() ? t('nBtn') : t('nOutBtn')}</button></div></div>`;
}
function okV(){
  const e = lastEntry;
  return `<div class="dv"><div class="dscroll okp"><div class="okc"><div class="badge">✓</div><h3>${t('okT')}</h3><p>${t('okP')}</p><div class="live ${SYNC.live?'on':''}">${SYNC.live ? t('okLive') : t('okLocal')}</div></div>
    <div class="wcard"><div class="wart">${drawDIY(e.cfg, e.strokes)}</div><div class="wn">${esc(e.name)}</div>
      <div class="wsub">${t('okNo')} #${e.no} · Guest ${guest}</div><div class="wtags">${summary(e.cfg).map(x => `<span>${x}</span>`).join('')}</div></div></div>
    <div class="dbar"><button class="ghost" data-go="home">${t('okHome')}</button><button class="go" data-again>${t('okAgain')}</button></div></div>`;
}
function summary(c = D){
  return [n('shape', c.shape), n('chop', c.chop) + (LANG==='zh'?'豬扒':' chop'), (c.mixed ? t('dMixed') : n('sauce', c.sauce) + ' · ' + n('mode', c.mode)),
    ...c.tops.map(k => n('tops', k)), ...(c.look !== 'none' ? [n('look', c.look)] : []), ...(c.cut ? [t('dCut')] : [])];
}

/* ---------- behaviour ---------- */
function bindDIY(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s);
  const rerender = () => { const y = q('.dscroll') ? q('.dscroll').scrollTop : 0, xs = [...qa('.row')].map(r => r.scrollLeft); renderApp(); applyLangButtons(); const sc = q('.dscroll'); if (sc) sc.scrollTop = y; qa('.row').forEach((r, i) => r.scrollLeft = xs[i] || 0); };
  const refreshArt = (pop) => { q('#art').innerHTML = drawDIY(D, strokes); q('#dnm').textContent = autoName(D); const kc = q('#dkc'); if (kc) kc.textContent = kcalLine(nutDIY(D)) + ' · ' + t('nuEst'); if (pop) { q('#art').classList.remove('pop'); void q('#art').offsetWidth; q('#art').classList.add('pop'); } };
  const said = text => { const el = q('#said'); if (!el) return; el.textContent = text; el.classList.add('on'); clearTimeout(said.h); said.h = setTimeout(() => el.classList.remove('on'), 3200); };
  const talk = on => { q('.talkS').classList.toggle('on', on); q('[data-talkx].dim').classList.toggle('on', on); if (on) setTimeout(() => q('#askIn').focus(), 300); };
  const ask = text => {
    if (!text.trim()) return;
    chat.push({ who:'me', text }); talk(false); q('#askIn').blur();
    q('#stage').classList.add('busy');
    setTimeout(() => {
      const r = understand(text, D);
      const reply = r.changes.length ? t('dGot') + r.changes.join('、') + (r.notes.length ? ' ' + r.notes.join(' ') : '') : (r.notes[0] || t('dNone'));
      chat.push({ who:'ai', text: reply });
      rerender(); q('#art').classList.add('pop'); said(reply);
    }, 900);
  };
  if (q('#ask')) {
    q('#ask').onsubmit = e => { e.preventDefault(); ask(q('#askIn').value); };
    qa('[data-ins]').forEach(b => b.onclick = () => ask(b.dataset.ins));
    q('[data-talk]').onclick = () => talk(true);
    qa('[data-talkx]').forEach(b => b.onclick = () => talk(false));
    /* one long page: tabs jump to a section, scrolling highlights the section you are in */
    const sc = q('#dscroll'), secs = Object.keys(OPTS);
    const goSec = g => { const el = q(`[data-sec="${g}"]`); sc.scrollTo({ top: el.offsetTop - sc.offsetTop - 6, behavior: 'smooth' }); };
    const spy = () => { let cur = secs[0];
      secs.forEach(g => { const el = q(`[data-sec="${g}"]`); if (el.offsetTop - sc.offsetTop - 40 <= sc.scrollTop) cur = g; });
      const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 8; if (atEnd) cur = secs[secs.length - 1];
      dTab = cur; qa('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === cur));
      const last = cur === secs[secs.length - 1], nb = q('[data-next]');
      nb.textContent = last ? t('dDone') + ' →' : t('dNext') + ' ↓'; nb.classList.toggle('fin', last); };
    const pad = q('.endpad'), lastEl = q(`[data-sec="${secs[secs.length-1]}"]`);
    if (pad && lastEl) { const cs = getComputedStyle(sc); pad.style.height = Math.max(14, sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - lastEl.offsetHeight - 20) + 'px'; }
    sc.onscroll = spy; spy();
    qa('[data-tab]').forEach(b => b.onclick = () => goSec(b.dataset.tab));
    q('[data-next]').onclick = () => { const i = secs.indexOf(dTab); if (i === secs.length - 1) { dName = ''; page = 'diyName'; rerender(); } else goSec(secs[i + 1]); };
    qa('[data-opt]').forEach(b => b.onclick = () => { if (b.classList.contains('full')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); said(t('dFull')); return; } D = optCfg(b.dataset.g, b.dataset.opt); rerender(); q('#art').classList.add('pop'); });
    qa('[data-mode]').forEach(b => b.onclick = () => { D.mode = b.dataset.mode; rerender(); q('#art').classList.add('pop'); });
    qa('[data-mixed]').forEach(b => b.onclick = () => { D.mixed = !D.mixed; rerender(); q('#art').classList.add('pop'); });
    q('[data-dice]').onclick = () => { surprise(); rerender(); q('#art').classList.add('pop'); said(chat[chat.length-1].text); };

  }
  if (q('#wname')) q('#wname').oninput = e => dName = e.target.value;
  if (q('[data-submit]')) q('[data-submit]').onclick = () => {
    if (!leftToday()) { rerender(); return; }
    const works = JSON.parse(localStorage.getItem('gtt-works') || '[]');
    lastEntry = { no: String(100 + Math.floor(Math.random() * 900)), name: (dName || autoName(D)).trim(), cfg: JSON.parse(JSON.stringify(D)), strokes: strokes.slice(), t: Date.now() };
    works.push(lastEntry); localStorage.setItem('gtt-works', JSON.stringify(works));
    if (window.onDIYSubmit) window.onDIYSubmit(lastEntry);   // hook for the big screen later
    page = 'diyOk'; rerender();
  };
  if (q('[data-again]')) q('[data-again]').onclick = () => { D = DIY0(); strokes = []; chat = []; dTab = 'shape'; page = 'diy'; rerender(); };
}
/* each phone can submit at most 3 creations per day */
const DAILY_MAX = 3;
const todayKey = () => new Date().toLocaleDateString('en-CA');
function leftToday(){ const works = JSON.parse(localStorage.getItem('gtt-works') || '[]'); return Math.max(0, DAILY_MAX - works.filter(w => new Date(w.t).toLocaleDateString('en-CA') === todayKey()).length); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
