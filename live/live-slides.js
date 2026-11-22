/* ===== Live slides (1600×900). Each renders into a slide root and listens to the bus. ===== */
(function(){
const { $, esc, people, orders, qrSvg } = GTT;
const C = window.GTT_CONFIG, D = window.GTT_DATA;

const frame = (kicker, title, sub) => `
  <div class="kicker"><span class="dots">■■■■■■■</span>${kicker}</div>
  <div class="title">${title}</div>
  <div class="brand">CAFÉ DE CORAL<small>${esc(C.TEAM)} · live demo</small></div>
  <div class="rule"></div>
  ${sub ? `<div class="sub">${sub}</div>` : ''}`;
const foot = extra => `<div class="foot"><span>Live prototype for the competition: team schematic, not a CDC product interface.${extra ? ' ' + extra : ''}</span><span class="conn"></span></div>`;
const bars = (rows, unit) => rows.length ? rows.map(([l, v, mx]) => `<div class="brow"><span>${esc(l)}</span><div class="track"><div class="fill" style="width:${Math.round(v / mx * 100)}%"></div></div><b>${v}${unit || ''}</b></div>`).join('') : '<div class="cap">Waiting for the room…</div>';
const tbd = v => v === 'TBD' ? '<span class="tbd">TBD</span>' : esc(v);

/* ---------------- Cover: scan to join ---------------- */
window.LiveCover = function(root, bus){
  const url = C.SITE_URL.replace(/#.*$/, '').replace(/\/?$/, '/') + 'app.html';
  root.innerHTML = `<div class="cover">
    <div class="ck">GATEWAY TO TOMORROW · BUSINESS CASE COMPETITION 2026</div>
    <div class="ct">Café de Coral, made for Gen Z:<br>faster, tastier, healthier</div>
    <div class="cs">An AI-enabled marketing and CRM plan · ${esc(C.TEAM)}</div>
    <div class="cqr"><div class="qrbox">${qrSvg(url, 8)}</div>
      <div><div class="cq1">Scan to try it live</div><div class="cq2">Your phone becomes a Café de Coral app for the next 20 minutes. Anonymous, no login.</div>
      <div class="curl">${esc(url.replace(/^https?:\/\//, ''))}</div><div class="cjoin"><b class="nj">0</b> people joined</div></div></div>
  </div>${foot()}`;
  bus.on(s => { $('.nj', root).textContent = people(s).length; });
};

/* ---------------- Healthier · personal nutrition ---------------- */
window.LiveHealth = function(root, bus){
  root.innerHTML = frame('CRM · HEALTHIER · PERSONAL NUTRITION',
    'Personal nutrition goals make “healthy” a reason to choose CDC, using the menu it already has',
    'Set a goal on any phone: AI ranks today’s menu against it, and the room’s picks appear on the right') + `
  <div class="col" style="left:56px;width:470px">
    <div class="h">HOW IT WORKS</div>
    <ol class="steps"><li><b>Set a goal</b> by tapping, or in plain words</li><li><b>AI matches the menu</b>: nutrition data × the user’s own target × items available now</li><li><b>One best-fit combo</b> with kcal, protein and member price</li><li><b>Order and learn</b>: one tap via Club 100; the next visit opens with options that fit</li></ol>
    <div class="impact"><div><span>Investment</span>${tbd(D.nutritionImpact.investment)}</div><div><span>Net contribution</span>${tbd(D.nutritionImpact.netContribution)}</div></div>
    <div class="kpi"><b>KPIs</b> ${esc(D.nutritionImpact.kpi)}</div>
    <div class="guard"><b>GUARDRAIL</b>goals and allergies only when typed by the user; editable, deletable, never used to infer health</div>
  </div>
  <div class="phonebox" style="left:570px"><div class="glow"></div><div class="device"><div class="notch"></div><div class="screen" style="overflow:hidden"><iframe src="app.html#nut" title="Phone app" style="width:375px;height:740px;border:0;transform:scale(.8);transform-origin:0 0"></iframe></div></div></div>
  <div class="col" style="left:1000px;width:544px">
    <div class="h">LIVE FROM THE ROOM</div>
    <div class="feed" id="feed"></div>
    <div class="h" style="margin-top:14px">MOST-MATCHED DISHES</div><div id="agg"></div>
    <div class="nums"><div><b id="kOrd">0</b><span>orders to kitchen</span></div><div><b id="kFit">–</b><span>avg fit score</span></div><div><b id="kN">0</b><span>goals set</span></div></div>
  </div>${foot('Nutrition values illustrative until CDC menu data is loaded. Prices: rules engine, not AI.')}`;
  /* the phone in the frame is the real judge app; offline it reports here by postMessage, online it writes to Firebase like every judge */
  addEventListener('message', e => { const d = e.data && e.data.gttNut; if (d && !(bus.mode === 'firebase' && bus.connected)) bus.send('local-' + d.id, { name: d.name, nut: d.nut }); });
  bus.on(s => {
    const L = people(s).filter(p => p.nut && p.nut.dish).sort((a, b) => b.t - a.t);
    $('#feed', root).innerHTML = L.length ? L.slice(0, 4).map(p => `<div class="card ${p.nut.ordered ? 'ok' : ''}"><div class="who">${esc(p.name).toUpperCase()}${p.nut.ordered ? ' · ORDERED ✓' : ''}</div><div class="goal">Goal: ${esc(p.nut.goal)}</div><div class="dish">${esc(p.nut.dish)}<span>${p.nut.score}%</span></div></div>`).join('') : '<div class="empty">Waiting for the first goal…</div>';
    const cnt = {}; L.forEach(p => cnt[p.nut.dish] = (cnt[p.nut.dish] || 0) + 1);
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4), mx = Math.max(1, ...top.map(t => t[1]));
    $('#agg', root).innerHTML = bars(top.map(([d, c]) => [d, c, mx]));
    $('#kOrd', root).textContent = L.filter(p => p.nut.ordered).length;
    $('#kFit', root).textContent = L.length ? Math.round(L.reduce((a, p) => a + p.nut.score, 0) / L.length) + '%' : '–';
    $('#kN', root).textContent = L.length;
  });
};

/* ---------------- Tastier · limited DIY ---------------- */
window.LiveDIY = function(root, bus){
  const SH = { classic:'Classic Bake', onigiri:'Onigiri', burger:'Rice Burger', balls:'Rice Bites' };
  const SA = { tomato:'Tomato', pepper:'Black Pepper', curry:'Curry' };
  root.innerHTML = frame('MARKETING · TASTIER · CO-CREATE THE CLASSIC',
    'Let Gen Z reinvent the Baked Pork Chop Rice, and turn the room’s favourites into next season’s trial dish',
    'Every judge can build a version on their phone; each entry lands on this wall the moment it is submitted') + `
  <div class="col" style="left:56px;width:470px">
    <div class="h">HOW CO-CREATION WORKS</div>
    <ol class="steps"><li><b>Start from the classic</b>: a finished dish is ready to submit from the first tap</li><li><b>Reshape it like a character creator</b>: shape, pork chop cut, toppings, sauce, finish</li><li><b>Or tell the AI an idea</b> and keep refining the same creation</li><li><b>Name it and submit</b> to this season’s new-dish contest; chefs shortlist and trial the winners in store</li></ol>
    <div class="impact"><div><span>Investment</span>${tbd(D.diy.impact.investment)}</div><div><span>Net contribution</span>${tbd(D.diy.impact.netContribution)}</div></div>
    <div class="kpi"><b>KPIs</b> ${esc(D.diy.impact.kpi)}</div>
  </div>
  <div class="phonebox" style="left:570px"><div class="glow"></div><div class="device"><div class="notch"></div><div class="screen" style="overflow:hidden"><iframe src="app.html#diy" title="Phone app" style="width:375px;height:740px;border:0;transform:scale(.8);transform-origin:0 0"></iframe></div></div></div>
  <div class="col" style="left:1000px;width:544px">
    <div class="h" style="display:flex;justify-content:space-between;align-items:center"><span>CONTEST WALL · <span id="wN">0</span> ENTRIES</span><button class="rst" id="rst">↺ Reset room</button></div>
    <div class="wall" id="wall"></div>
    <div class="h" style="margin-top:14px">WHAT THE ROOM IS CHOOSING</div><div id="agg"></div>
  </div>${foot('Concept images are generated from each entry’s choices.')}`;
  let works = {};
  const paint = () => {
    const L = Object.values(works).sort((a, b) => b.t - a.t);
    $('#wN', root).textContent = L.length;
    /* the grid gets denser as entries come in: 2 columns up to 4, 3 up to 9, 4 up to 16, then "+N more" */
    const cols = L.length <= 4 ? 2 : L.length <= 9 ? 3 : 4, cap = cols * cols, shown = L.length > cap ? cap - 1 : cap;
    const wall = $('#wall', root); wall.className = 'wall c' + cols;
    wall.innerHTML = L.length ? L.slice(0, shown).map((w, i) => `<div class="wcard2 ${i === 0 ? 'new' : ''}"><div class="wimg">${drawDIY(w.cfg, [])}</div><div class="wnm">${esc(w.name)}</div><div class="wby">${esc(w.guest || '')} · #${esc(w.no)}</div></div>`).join('')
      + (L.length > shown ? `<div class="wmore">+${L.length - shown}<span>more entries</span></div>` : '') : '<div class="empty">Waiting for the first creation…</div>';
    const top = (f, names) => { const c = {}; L.forEach(w => { const v = f(w.cfg); if (v) c[v] = (c[v] || 0) + 1; }); const tp = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return tp ? [names[tp[0]] || tp[0], Math.round(tp[1] / L.length * 100), 100] : null; };
    const rows = [top(c => c.shape, SH), top(c => c.mixed ? null : c.sauce, SA)].filter(Boolean).map((r, i) => [(i ? 'Sauce: ' : 'Shape: ') + r[0], r[1], r[2]]);
    $('#agg', root).innerHTML = bars(rows, '%');
  };
  paint();
  try {
    if (bus.mode === 'firebase') firebase.database().ref('rooms/' + C.ROOM + '/works').on('value', s => { const v = s.val() || {}; works = {}; Object.values(v).forEach(w => works[w.no + '-' + w.t] = w); paint(); });
  } catch (e) {}
  addEventListener('message', e => { const w = e.data && e.data.gttWork; if (w) { works[w.no + '-' + w.t] = w; paint(); } });
  document.addEventListener('gtt-reset', () => { works = {}; paint(); });
  /* two-step reset button: first click arms it, second click clears the wall, people and every phone's daily count */
  const rb = $('#rst', root); let armed = null;
  rb.onclick = () => {
    if (!armed) { rb.textContent = 'Click again to clear everything'; rb.classList.add('armed'); armed = setTimeout(() => { armed = null; rb.textContent = '↺ Reset room'; rb.classList.remove('armed'); }, 3000); return; }
    clearTimeout(armed); armed = null; bus.reset(); rb.textContent = '✓ Cleared'; rb.classList.remove('armed');
    setTimeout(() => rb.textContent = '↺ Reset room', 1500);
    try { const f = root.querySelector('iframe'); f.contentWindow.postMessage({ gttReset: 1 }, '*'); } catch (e) {}
  };
};

/* ---------------- Faster · AI store manager ---------------- */
window.LiveManager = function(root, bus){
  const M = D.manager, S = M.slots;
  const st = { rain:false, promo:true, exam:false, now:2, decided:{}, log:[] };
  let roomOrders = 0;
  root.innerHTML = frame('OPERATIONS · FASTER · AI STORE MANAGER',
    'AI suggests how much to cook every 30 minutes; the store manager decides, and every decision teaches the model',
    'Orders placed on phones in this room flow straight into the forecast below') + `
  <div class="col" style="left:56px;width:400px">
    <div class="h">HOW IT WORKS</div>
    <ol class="steps"><li><b>Data</b>: POS and App orders, same-weekday history, weather, promotions</li><li><b>Forecast</b> the next 30-minute slot</li><li><b>Suggest</b> a batch size; the <b>manager confirms or adjusts</b></li><li><b>Learn</b>: actual sales and leftovers feed back</li></ol>
    <div class="impact"><div><span>Investment</span>${tbd(M.impact.investment)}</div><div><span>Waste saving</span>${tbd(M.impact.wasteSaving)}</div></div>
    <div class="kpi"><b>KPIs</b> ${esc(M.impact.kpi)}</div>
    <div class="guard"><b>GUARDRAIL</b>AI only suggests quantities; a person approves every batch</div>
  </div>
  <div class="dash" style="left:500px;width:1044px">
    <div class="dtop"><div><div class="dt">Store 0123 · Mong Kok · ${esc(M.dish)}</div><div class="ds">Manager tablet · today</div></div>
      <div class="tog"><span data-k="rain">Rain</span><span data-k="promo">App promo live</span><span data-k="exam">Exam week</span></div></div>
    <div class="dmid"><div id="chart"></div>
      <div class="sugg" id="sugg"></div></div>
    <div class="dbot"><div class="cmp" id="cmp"></div><div class="dlog" id="dlog"></div></div>
  </div>${foot('History, factors and outcomes illustrative until LZY’s model inputs are loaded.')}`;

  const f = () => 1 + (st.rain ? M.factors.rain : 0) + (st.promo ? M.factors.promo : 0) + (st.exam ? M.factors.exam : 0);
  const fc = i => Math.round(M.history[i] * f());
  const actual = i => Math.max(0, Math.round(M.history[i] * f() * (1 + ((i * 7) % 5 - 2) * 0.04)) + (i === st.now - 1 ? roomOrders : 0));
  function draw(){
    root.querySelectorAll('.tog span').forEach(t => t.classList.toggle('on', st[t.dataset.k]));
    const W = 640, H = 300, pad = 34, bw = (W - pad) / S.length, mx = Math.max(40, ...S.map((_, i) => Math.max(fc(i), actual(i))));
    const y = v => H - 24 - v / mx * (H - 50);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    [0, 10, 20, 30, 40].filter(v => v <= mx).forEach(v => svg += `<line x1="${pad}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${pad - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#888">${v}</text>`);
    S.forEach((s, i) => {
      const x = pad + i * bw + 8, w = bw - 16;
      const past = i < st.now, cur = i === st.now;
      svg += `<rect x="${x}" y="${y(fc(i))}" width="${w}" height="${y(0) - y(fc(i))}" fill="${cur ? '#F2B705' : past ? '#e9e9e9' : '#fbe7a1'}"/>`;
      if (past) svg += `<rect x="${x + w * 0.3}" y="${y(actual(i))}" width="${w * 0.4}" height="${y(0) - y(actual(i))}" fill="#1f9d55"/>`;
      svg += `<text x="${x + w / 2}" y="${y(past ? Math.max(fc(i), actual(i)) : fc(i)) - 6}" font-size="12" text-anchor="middle" font-weight="700" fill="#333">${fc(i)}</text>`;
      svg += `<text x="${x + w / 2}" y="${H - 6}" font-size="12" text-anchor="middle" fill="${cur ? '#111' : '#777'}" font-weight="${cur ? 700 : 400}">${s}</text>`;
    });
    svg += `<line x1="${pad}" x2="${W}" y1="${y(M.fixedBatch)}" y2="${y(M.fixedBatch)}" stroke="#c92a2a" stroke-dasharray="5 4"/><text x="${W - 4}" y="${y(M.fixedBatch) - 5}" font-size="11" text-anchor="end" fill="#c92a2a">today’s rule: cook ${M.fixedBatch} every slot</text>`;
    svg += `</svg><div class="leg"><span class="l1"></span>AI forecast <span class="l2"></span>actual sold <span class="l3"></span>next slot</div>`;
    $('#chart', root).innerHTML = svg;
    const n = fc(st.now), d = st.decided[st.now];
    $('#sugg', root).innerHTML = st.now >= S.length ? '<div class="sbig">Day closed</div><button class="cta dark" id="rs">Restart day</button>' : `
      <div class="slab">NEXT BATCH · ${S[st.now]}</div><div class="sbig">${d != null ? d : n}<small> portions</small></div>
      <div class="swhy">AI forecast ${n}${st.promo ? ' · promo +15%' : ''}${st.rain ? ' · rain −12%' : ''}${st.exam ? ' · exam +10%' : ''}${roomOrders ? ' · ' + roomOrders + ' live App orders' : ''}</div>
      <div class="sbtn"><button data-a="-2">−2</button><button data-a="ok" class="go">Confirm &amp; cook</button><button data-a="2">+2</button></div>`;
    const rs = $('#rs', root); if (rs) rs.onclick = () => { st.now = 2; st.decided = {}; st.log = []; draw(); };
    root.querySelectorAll('.sbtn button').forEach(b => b.onclick = () => {
      const a = b.dataset.a, cur = st.decided[st.now] != null ? st.decided[st.now] : n;
      if (a === 'ok') { st.log.unshift(`${S[st.now]} · cooked ${cur} (AI ${n})${cur !== n ? ' · manager adjusted' : ' · accepted'}`); st.now++; roomOrders = 0; }
      else st.decided[st.now] = Math.max(0, cur + (+a));
      draw(); });
    // comparison over the past slots
    let fw = 0, fs = 0, aw = 0, as = 0;
    for (let i = 0; i < Math.min(st.now, S.length); i++) { const a = actual(i);
      fw += Math.max(0, M.fixedBatch - a); fs += Math.max(0, a - M.fixedBatch);
      const c = st.decided[i] != null ? st.decided[i] : fc(i); aw += Math.max(0, c - a); as += Math.max(0, a - c); }
    $('#cmp', root).innerHTML = `<table><tr><th></th><th>Leftover portions</th><th>Short (stock-out)</th></tr>
      <tr><td>Fixed rule (${M.fixedBatch}/slot)</td><td>${fw}</td><td>${fs}</td></tr>
      <tr class="win"><td>AI + manager</td><td>${aw}</td><td>${as}</td></tr></table><div class="cap">So far today, ${S[0]}–${S[Math.max(0, st.now - 1)]} · illustrative</div>`;
    $('#dlog', root).innerHTML = '<b>DECISION LOG</b>' + (st.log.length ? st.log.slice(0, 4).map(l => `<div>${esc(l)}</div>`).join('') : '<div class="cap">Confirm a batch to start the log.</div>');
  }
  root.querySelectorAll('.tog span').forEach(t => t.onclick = () => { st[t.dataset.k] = !st[t.dataset.k]; draw(); });
  let seen = null;
  bus.on(s => { const o = orders(s).length; if (seen === null) seen = o; else if (o > seen) { roomOrders += o - seen; seen = o; } draw(); });
};
})();
