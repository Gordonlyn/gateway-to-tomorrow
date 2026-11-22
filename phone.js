/* ===== Phone app v2: one closed loop — discover → order → track → (feedback, member: next) =====
   Used by judges (#phone) and as the presenter phone inside live slides. */
(function(){
const { esc, rank, goalText, parseGoal, diyDefault, diyBlocked, diyCalc, diyName } = GTT;
const D = window.GTT_DATA;
const DEMO_SPEED = 4; // seconds of demo per real minute when tracking an order

window.PhoneApp = function(root, bus, id, name, start){
  const G = { kcal:600, prot:30, carb:false, excl:[] };
  let screen = start === 'health' ? 'goal' : start === 'diy' ? 'diy' : 'home';
  let nav = 'home', res = null, parsed = '', note = '', sel = diyDefault();
  const myOrders = []; let cur = null, timer = null;
  root.classList.add('papp');

  const chip = (g, v, l, on, dis) => `<span class="chip ${on?'on':''} ${dis?'dis':''}" data-g="${g}" data-v="${v}" ${dis?`title="${esc(dis)}"`:''}>${l}</span>`;
  const top = (title, back) => `<div class="pbar">${back ? '<span class="back">‹</span>' : '<span class="wm">CAFÉ DE CORAL</span>'}<span class="ptitle">${title || ''}</span><span class="me">${esc(name)}</span></div>`;
  const tabbar = () => `<div class="nav">${[['home','⌂','Home'],['orders','≡','Orders'],['me','☺','Me']].map(([k,i,l]) => `<span data-n="${k}" class="${nav===k?'on':''}"><b>${i}</b>${l}</span>`).join('')}</div>`;
  const go = s => { screen = s; render(); root.scrollTop = 0; const sc = root.closest('.screen'); if (sc) sc.scrollTop = 0; };

  function render(){
    const V = { home, goal, result, diy, fitgo, track, orders, me }[screen];
    root.innerHTML = '';
    V();
    const b = root.querySelector('.back'); if (b) b.onclick = () => go(nav === 'orders' ? 'orders' : 'home');
    root.querySelectorAll('.nav span').forEach(s => s.onclick = () => { nav = s.dataset.n; go(nav); });
  }
  const page = (html, title, back) => { root.innerHTML = top(title, back) + `<div class="pbody">${html}</div>` + tabbar(); };

  /* ---------- 1. Discover ---------- */
  function home(){
    const c = D.campaign;
    page(`<div class="hi">Hi ${esc(name.split(' ')[0])}, what’s lunch today?</div>
      <div class="camp"><div class="ctag">${esc(c.partner)} × CAFÉ DE CORAL</div><div class="cti">${esc(c.title)}</div><div class="ctx">${esc(c.text)}</div><span class="clink">See high-protein picks ›</span></div>
      <div class="tiles">
        <div class="tile" data-to="goal"><span class="tk">HEALTHIER</span><b>Meal for my goal</b><small>Tell us your target, AI picks from today’s menu</small></div>
        <div class="tile" data-to="diy"><span class="tk">TASTIER</span><b>Make the classic mine</b><small>Baked Pork Chop Rice, your way</small></div>
        <div class="tile" data-to="fitgo"><span class="tk">FASTER</span><b>Grab &amp; go in ${D.fitgo.pickupMin} min</b><small>Ready-made boxes, pay and pick up</small></div>
      </div>`);
    root.querySelectorAll('.tile').forEach(t => t.onclick = () => go(t.dataset.to));
    root.querySelector('.camp').onclick = () => { G.prot = 30; parsed = '✓ Campaign goal: protein ≥30g'; go('goal'); };
  }

  /* ---------- 2a. Healthier: goal → best fit ---------- */
  function goal(){
    page(`<div class="q">What do you want from this meal?</div>
     <div class="lab">Calories</div><div class="chips">${chip('kcal',500,'≤500',G.kcal==500)}${chip('kcal',600,'≤600',G.kcal==600)}${chip('kcal',700,'≤700',G.kcal==700)}${chip('kcal',0,'Any',!G.kcal)}</div>
     <div class="lab">Protein</div><div class="chips">${chip('prot',20,'≥20g',G.prot==20)}${chip('prot',30,'≥30g',G.prot==30)}${chip('prot',0,'Any',!G.prot)}</div>
     <div class="lab">Also</div><div class="chips">${chip('carb',1,'Lower carbs',G.carb)}${chip('ex','pork','No pork',G.excl.includes('pork'))}${chip('ex','beef','No beef',G.excl.includes('beef'))}${chip('ex','seafood','No seafood',G.excl.includes('seafood'))}</div>
     <form class="nl"><input placeholder="Or say it: high-protein, under 500" autocomplete="off"><button>Ask</button></form>
     <div class="eg">Try: “high-protein, lighter lunch, no beef”</div>
     <div class="parsed">${esc(parsed)}</div>
     <button class="cta go">Find my meal</button>
     <div class="small">Anonymous. Only what you tap or type is used; you can delete it.</div>`, 'Meal for my goal', true);
    root.querySelectorAll('.chip').forEach(c => c.onclick = () => { const g = c.dataset.g, v = c.dataset.v;
      if (g==='kcal') G.kcal = +v; else if (g==='prot') G.prot = +v; else if (g==='carb') G.carb = !G.carb;
      else G.excl.includes(v) ? G.excl.splice(G.excl.indexOf(v),1) : G.excl.push(v); render(); });
    const ask = t => { const got = parseGoal(t, G); parsed = got.length ? '✓ Understood: ' + got.join(' · ') : 'Try “high-protein, under 500”'; render(); };
    root.querySelector('form').onsubmit = e => { e.preventDefault(); ask(root.querySelector('input').value); };
    root.querySelector('.eg').onclick = () => ask('high-protein, lighter lunch, no beef');
    root.querySelector('.go').onclick = () => { res = null; go('result'); };
  }
  function result(){
    const r = rank(G).filter(m => !m.out), best = res || r[0];
    bus.send(id, { name, nut:{ goal: goalText(G), dish: best.n, score: best.s, k: best.k, p: best.p, price: best.$, ordered:false } });
    page(`<div class="hero"><div class="bf">${res?'YOUR PICK':'BEST FIT FOR YOU'}</div><div class="dn">${esc(best.n)}</div>
      <span class="fit">FIT SCORE ${best.s}%</span>
      <div class="st"><div><b>${best.k}</b>kcal</div><div><b>${best.p}g</b>protein</div><div><b>$${best.$}</b>member</div></div>
      <button class="cta ord">Order now · $${best.$}</button></div>
      <div class="lab" style="margin:12px 0 4px">Also fits</div>
      ${r.filter(m => m.n !== best.n).slice(0,3).map(m => `<div class="mi" data-n="${esc(m.n)}"><span>${esc(m.n)}<small>${m.k} kcal · ${m.p}g · $${m.$}</small></span><b>${m.s}%</b></div>`).join('')}
      <div class="links"><a class="edit">Change goal</a><a class="del">Delete my goal</a></div>`, 'Best fit', true);
    root.querySelectorAll('.mi').forEach(x => x.onclick = () => { res = r.find(m => m.n === x.dataset.n); render(); });
    root.querySelector('.ord').onclick = () => {
      bus.send(id, { name, nut:{ goal: goalText(G), dish: best.n, score: best.s, k: best.k, p: best.p, price: best.$, ordered:true, ot: Date.now() } });
      place({ kind:'health', title: best.n, sub: best.k + ' kcal · ' + best.p + 'g protein', price: best.$, eta: 6, note:'Cooked in the batch the AI store manager planned for this slot' }); };
    root.querySelector('.edit').onclick = () => go('goal');
    root.querySelector('.del').onclick = () => { Object.assign(G, { kcal:0, prot:0, carb:false, excl:[] }); parsed = 'Goal deleted.'; bus.send(id, { name, nut:null }); go('goal'); };
  }

  /* ---------- 2b. Tastier: limited DIY ---------- */
  function diy(){
    const c = diyCalc(sel), base = D.diy.base;
    page(`<div class="q">Make the classic yours</div><div class="sub">${esc(base.n)} · from $${base.$}</div>
      ${D.diy.groups.map(g => `<div class="lab">${g.label}${g.multi?' (any)':''}</div><div class="chips">${g.opts.map(o => {
          const on = g.multi ? sel[g.id].includes(o.id) : sel[g.id] === o.id;
          const dis = !on && diyBlocked(sel, g.id, o.id);
          const d = o.$ ? (o.$ > 0 ? ' +$' + o.$ : ' −$' + (-o.$)) : '';
          return chip(g.id, o.id, esc(o.n) + d, on, dis); }).join('')}</div>`).join('')}
      <div class="parsed warn">${esc(note)}</div>
      <div class="sum"><div><b>$${c.$}</b>price</div><div><b>${c.k}</b>kcal</div><div><b>${c.m} min</b>ready in</div></div>
      <button class="cta ord">Order · $${c.$}</button>
      <div class="small">Options are limited on purpose: every combination uses one standard kitchen card.</div>`, 'Make it mine', true);
    root.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
      const g = D.diy.groups.find(x => x.id === ch.dataset.g), v = ch.dataset.v;
      if (ch.classList.contains('dis')) { note = '✗ ' + ch.title; render(); return; }
      note = '';
      if (g.multi) sel[g.id].includes(v) ? sel[g.id].splice(sel[g.id].indexOf(v),1) : sel[g.id].push(v);
      else sel[g.id] = v;
      const c2 = diyCalc(sel);
      bus.send(id, { name, diy:{ name: diyName(sel), sel: JSON.parse(JSON.stringify(sel)), price: c2.$, kcal: c2.k, prep: c2.m, ordered:false } });
      render(); });
    root.querySelector('.ord').onclick = () => {
      const c2 = diyCalc(sel);
      bus.send(id, { name, diy:{ name: diyName(sel), sel: JSON.parse(JSON.stringify(sel)), price: c2.$, kcal: c2.k, prep: c2.m, ordered:true, ot: Date.now() } });
      const steps = ['Base: ' + D.diy.groups[1].opts.find(o => o.id === sel.carb).n + (sel.portion === 'light' ? ', light scoop' : ', standard scoop'),
        'Protein: ' + D.diy.groups[3].opts.find(o => o.id === sel.protein).n,
        'Sauce: ' + D.diy.groups[2].opts.find(o => o.id === sel.sauce).n + ', 1 ladle'];
      if (sel.addon.length) steps.push('Add: ' + sel.addon.map(a => D.diy.groups[4].opts.find(o => o.id === a).n).join(', '));
      steps.push('Bake 4 min · pass');
      place({ kind:'diy', title: diyName(sel).replace('Pork Chop Rice · ', 'My Pork Chop Rice: '), sub: c2.k + ' kcal', price: c2.$, eta: c2.m, note:'Made to order from one standard kitchen card', card: steps }); };
  }

  /* ---------- 2c. Faster: FitGo grab & go ---------- */
  function fitgo(){
    page(`<div class="q">Grab &amp; go</div><div class="sub">Ready now at the FitGo shelf · pick up in ${D.fitgo.pickupMin} min</div>
      ${D.fitgo.boxes.map((b, i) => `<div class="box"><div><b>${esc(b.n)}</b><small>${b.k} kcal · ${b.p}g protein</small><span class="left ${b.left < 6 ? 'low' : ''}">${b.left} left on shelf</span></div><button class="cta sm" data-i="${i}">$${b.$}</button></div>`).join('')}
      <div class="small">Shelf stock is refilled from the AI store manager’s batch plan, so boxes stay fresh and rarely run out.</div>`, 'FitGo', true);
    root.querySelectorAll('.box button').forEach(bt => bt.onclick = () => {
      const b = D.fitgo.boxes[+bt.dataset.i]; if (b.left > 0) b.left--;
      bus.send(id, { name, fitgo:{ name: b.n, price: b.$, ordered:true, ot: Date.now() } });
      place({ kind:'fitgo', title: b.n, sub: b.k + ' kcal', price: b.$, eta: D.fitgo.pickupMin, note:'Taken from the FitGo shelf, no cooking wait' }); });
  }

  /* ---------- 3. Order → number → tracking ---------- */
  function place(o){
    o.no = (o.kind === 'diy' ? 'D' : o.kind === 'fitgo' ? 'F' : 'A') + (100 + Math.floor(Math.random() * 800));
    o.t0 = Date.now(); o.points = Math.round(o.price);
    myOrders.unshift(o); cur = o; nav = 'orders'; go('track');
  }
  function stage(o){ const el = (Date.now() - o.t0) / 1000 / DEMO_SPEED, left = Math.max(0, Math.ceil(o.eta - el));
    return { left, st: left <= 0 ? 2 : el < Math.min(1, o.eta / 3) ? 0 : 1 }; }
  function track(){
    const o = cur; if (!o) return go('orders');
    const s = stage(o), names = ['Received', o.kind === 'fitgo' ? 'Packing' : 'Cooking', 'Ready'];
    page(`<div class="okt">${s.st === 2 ? '✓ Ready for pickup' : '✓ Paid · order sent'}</div>
      <div class="no">${o.no}</div><div class="ot">${esc(o.title)}</div><div class="small" style="text-align:center">${esc(o.sub)} · $${o.price} · +${o.points} Club 100 points</div>
      <div class="eta">${s.st === 2 ? 'Show this number at the counter' : `Ready in about <b>${s.left} min</b>`}</div>
      <div class="prog">${names.map((n, i) => `<div class="${i <= s.st ? 'on' : ''}"><span></span>${n}</div>`).join('')}</div>
      <div class="why">${esc(o.note)}</div>
      ${o.card ? `<div class="ticket"><b>KITCHEN CARD</b>${o.card.map((x, i) => `<div>${i + 1}. ${esc(x)}</div>`).join('')}</div>` : ''}
      ${s.st === 2 ? '<button class="cta dark rate">Rate this meal</button>' : ''}
      <div class="small" style="text-align:center">Demo runs fast: 1 minute ≈ ${DEMO_SPEED} seconds</div>`, 'Order ' + o.no, true);
    const r = root.querySelector('.rate'); if (r) r.onclick = () => { r.outerHTML = '<div class="soon">Feedback, badges and next-visit picks come in the next version.</div>'; };
    clearTimeout(timer); if (s.st < 2) timer = setTimeout(() => { if (screen === 'track' && cur === o) render(); }, 1000);
  }
  function orders(){
    page(myOrders.length ? myOrders.map((o, i) => { const s = stage(o);
      return `<div class="mi" data-i="${i}"><span>${esc(o.title)}<small>${o.no} · $${o.price} · ${s.st === 2 ? 'Ready' : s.left + ' min'}</small></span><b>${s.st === 2 ? '✓' : '…'}</b></div>`; }).join('')
      : '<div class="empty2">No orders yet.<br><a class="h">Order your first meal ›</a></div>', 'My orders');
    root.querySelectorAll('.mi').forEach(x => x.onclick = () => { cur = myOrders[+x.dataset.i]; go('track'); });
    const h = root.querySelector('.h'); if (h) h.onclick = () => { nav = 'home'; go('home'); };
  }
  function me(){
    const pts = myOrders.reduce((a, o) => a + o.points, 0);
    page(`<div class="card2"><div class="lab">Club 100</div><div class="pts">${pts}<small> points</small></div><div class="small">${myOrders.length} order${myOrders.length === 1 ? '' : 's'} this visit</div></div>
      <div class="lab">My goal</div><div>${esc(goalText(G))} <a class="edit2">edit</a></div>
      <div class="soon">Next version: badges, weekly missions and the new-dish co-creation contest.</div>
      <div class="small">Privacy: anonymous demo ID; your goal is used only for picks and can be deleted on the goal screen.</div>`, 'Me');
    root.querySelector('.edit2').onclick = () => { nav = 'home'; go('goal'); };
  }

  render();
  return { go };
};
})();
