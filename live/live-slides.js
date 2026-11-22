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
  const url = C.SITE_URL.replace(/#.*$/, '') + '#phone';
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
  <div class="phonebox" style="left:570px"><div class="glow"></div><div class="device"><div class="notch"></div><div class="screen" id="ph"></div></div></div>
  <div class="col" style="left:1000px;width:544px">
    <div class="h">LIVE FROM THE ROOM</div>
    <div class="feed" id="feed"></div>
    <div class="h" style="margin-top:14px">MOST-MATCHED DISHES</div><div id="agg"></div>
    <div class="nums"><div><b id="kOrd">0</b><span>orders to kitchen</span></div><div><b id="kFit">–</b><span>avg fit score</span></div><div><b id="kN">0</b><span>goals set</span></div></div>
  </div>${foot('Nutrition values illustrative until CDC menu data is loaded. Prices: rules engine, not AI.')}`;
  PhoneApp($('#ph', root), bus, 'local-presenter', 'Presenter', 'health');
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
  const base = D.diy.base;
  root.innerHTML = frame('MARKETING · TASTIER · MAKE THE CLASSIC YOURS',
    'Limited DIY keeps the taste people remember, and lets Gen Z make it theirs without slowing the kitchen',
    'Build a Baked Pork Chop Rice on any phone: price, kcal and prep time update live; every combo maps to one kitchen card') + `
  <div class="col" style="left:56px;width:470px">
    <div class="h">WHY IT STAYS SIMPLE</div>
    <ol class="steps"><li><b>One signature base</b>, ${D.diy.groups.length} choice groups, ${D.diy.groups.reduce((a, g) => a + g.opts.length, 0)} options</li><li><b>Rules block what the kitchen can’t run</b>:${D.diy.rules.map(r => `<br><small>· ${esc(r.why)}</small>`).join('')}</li><li><b>Price and kcal shown before ordering</b>, set by rules, not AI</li><li><b>AI reads the room’s builds</b> to suggest the next limited edition</li></ol>
    <div class="impact"><div><span>Investment</span>${tbd(D.diy.impact.investment)}</div><div><span>Net contribution</span>${tbd(D.diy.impact.netContribution)}</div></div>
    <div class="kpi"><b>KPIs</b> ${esc(D.diy.impact.kpi)}</div>
  </div>
  <div class="phonebox" style="left:570px"><div class="glow"></div><div class="device"><div class="notch"></div><div class="screen" id="ph"></div></div></div>
  <div class="col" style="left:1000px;width:544px">
    <div class="h">WHAT THE ROOM IS BUILDING</div>
    <div class="feed" id="feed"></div>
    <div class="h" style="margin-top:14px">MOST-PICKED OPTION PER GROUP</div><div id="agg"></div>
    <div class="nums"><div><b id="kT">–</b><span>avg ticket vs $${base.$} classic</span></div><div><b id="kK">–</b><span>avg kcal</span></div><div><b id="kO">0</b><span>DIY orders</span></div></div>
  </div>${foot('Options, prices and kcal illustrative until the kitchen test.')}`;
  PhoneApp($('#ph', root), bus, 'local-presenter', 'Presenter', 'diy');
  bus.on(s => {
    const L = people(s).filter(p => p.diy && p.diy.name).sort((a, b) => b.t - a.t);
    $('#feed', root).innerHTML = L.length ? L.slice(0, 3).map(p => `<div class="card ${p.diy.ordered ? 'ok' : ''}"><div class="who">${esc(p.name).toUpperCase()}${p.diy.ordered ? ' · ORDERED ✓' : ' · BUILDING…'}</div><div class="dish">${esc(p.diy.name.replace('Pork Chop Rice · ', ''))}<span>$${p.diy.price}</span></div><div class="goal" style="color:#555">${p.diy.kcal} kcal · ready in ${p.diy.prep} min</div></div>`).join('') : '<div class="empty">Waiting for the first build…</div>';
    const rows = [];
    D.diy.groups.filter(g => !g.multi).forEach(g => {
      const c = {}; L.forEach(p => { const v = p.diy.sel && p.diy.sel[g.id]; if (v) c[v] = (c[v] || 0) + 1; });
      const tp = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
      if (tp) rows.push([g.label + ': ' + g.opts.find(o => o.id === tp[0]).n, Math.round(tp[1] / L.length * 100), 100]);
    });
    $('#agg', root).innerHTML = bars(rows, '%');
    const avg = f => Math.round(L.reduce((a, p) => a + p.diy[f], 0) / L.length);
    $('#kT', root).textContent = L.length ? (avg('price') - base.$ >= 0 ? '+$' : '−$') + Math.abs(avg('price') - base.$) : '–';
    $('#kK', root).textContent = L.length ? avg('kcal') : '–';
    $('#kO', root).textContent = L.filter(p => p.diy.ordered).length;
  });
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
