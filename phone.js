/* ===== Phone app: used by judges (#phone) and as the presenter phone inside live slides ===== */
(function(){
const { esc, rank, goalText, parseGoal, diyDefault, diyBlocked, diyCalc, diyName } = GTT;
const D = window.GTT_DATA;

window.PhoneApp = function(root, bus, id, name, startTab){
  const G = { kcal:600, prot:30, carb:false, excl:[] };
  let tab = startTab || 'health', view = 'goal', res = null, parsed = '';
  let sel = diyDefault(), diyView = 'build', note = '';
  root.classList.add('papp');

  const bar = () => `<div class="pbar"><span class="wm">CAFÉ DE CORAL</span><span class="me">${esc(name)}</span></div>`;
  const tabs = () => `<div class="ptabs"><span data-t="health" class="${tab==='health'?'on':''}">Meal for me</span><span data-t="diy" class="${tab==='diy'?'on':''}">Build my classic</span></div>`;
  const chip = (g, v, l, on, dis) => `<span class="chip ${on?'on':''} ${dis?'dis':''}" data-g="${g}" data-v="${v}" ${dis?`title="${esc(dis)}"`:''}>${l}</span>`;

  function render(){
    root.innerHTML = bar() + tabs() + '<div class="pbody"></div>';
    root.querySelectorAll('.ptabs span').forEach(s => s.onclick = () => { tab = s.dataset.t; render(); });
    const body = root.querySelector('.pbody');
    if (tab === 'health') (view === 'goal' ? goalView : view === 'result' ? resultView : doneView)(body);
    else (diyView === 'build' ? buildView : diyDoneView)(body);
  }

  /* ---------- Healthier ---------- */
  function goalView(b){
    b.innerHTML = `<div class="q">What do you want from this meal?</div>
     <div class="lab">Calories</div><div class="chips">${chip('kcal',500,'≤500',G.kcal==500)}${chip('kcal',600,'≤600',G.kcal==600)}${chip('kcal',700,'≤700',G.kcal==700)}${chip('kcal',0,'Any',!G.kcal)}</div>
     <div class="lab">Protein</div><div class="chips">${chip('prot',20,'≥20g',G.prot==20)}${chip('prot',30,'≥30g',G.prot==30)}${chip('prot',0,'Any',!G.prot)}</div>
     <div class="lab">Also</div><div class="chips">${chip('carb',1,'Lower carbs',G.carb)}${chip('ex','pork','No pork',G.excl.includes('pork'))}${chip('ex','beef','No beef',G.excl.includes('beef'))}${chip('ex','seafood','No seafood',G.excl.includes('seafood'))}</div>
     <form class="nl"><input placeholder="Or say it: high-protein, under 500" autocomplete="off"><button>Ask</button></form>
     <div class="eg">Try: “high-protein, lighter lunch, no beef”</div>
     <div class="parsed">${esc(parsed)}</div>
     <button class="cta go">Find my meal</button>
     <div class="small">Anonymous. Only what you tap or type is used; you can delete it.</div>`;
    b.querySelectorAll('.chip').forEach(c => c.onclick = () => { const g = c.dataset.g, v = c.dataset.v;
      if (g==='kcal') G.kcal = +v; else if (g==='prot') G.prot = +v; else if (g==='carb') G.carb = !G.carb;
      else G.excl.includes(v) ? G.excl.splice(G.excl.indexOf(v),1) : G.excl.push(v); render(); });
    const ask = t => { const got = parseGoal(t, G); parsed = got.length ? '✓ Understood: ' + got.join(' · ') : 'Try “high-protein, under 500”'; render(); };
    b.querySelector('form').onsubmit = e => { e.preventDefault(); ask(b.querySelector('input').value); };
    b.querySelector('.eg').onclick = () => ask('high-protein, lighter lunch, no beef');
    b.querySelector('.go').onclick = () => { res = null; view = 'result'; render(); };
  }
  function resultView(b){
    const r = rank(G).filter(m => !m.out), best = res || r[0];
    bus.send(id, { name, nut:{ goal: goalText(G), dish: best.n, score: best.s, k: best.k, p: best.p, price: best.$, ordered:false } });
    b.innerHTML = `<div class="hero"><div class="bf">${res?'YOUR PICK':'BEST FIT FOR YOU'}</div><div class="dn">${esc(best.n)}</div>
      <span class="fit">FIT SCORE ${best.s}%</span>
      <div class="st"><div><b>${best.k}</b>kcal</div><div><b>${best.p}g</b>protein</div><div><b>$${best.$}</b>member</div></div>
      <button class="cta ord">Order now · $${best.$}</button></div>
      <div class="lab" style="margin:10px 2px 4px">Also fits</div>
      ${r.filter(m => m.n !== best.n).slice(0,3).map(m => `<div class="mi" data-n="${esc(m.n)}"><span>${esc(m.n)}<small>${m.k} kcal · ${m.p}g · $${m.$}</small></span><b>${m.s}%</b></div>`).join('')}
      <div class="links"><a class="edit">Change goal</a><a class="del">Delete my goal</a></div>`;
    b.querySelectorAll('.mi').forEach(x => x.onclick = () => { res = r.find(m => m.n === x.dataset.n); render(); });
    b.querySelector('.ord').onclick = () => { bus.send(id, { name, nut:{ goal: goalText(G), dish: best.n, score: best.s, k: best.k, p: best.p, price: best.$, ordered:true, ot: Date.now() } }); res = best; view = 'done'; render(); };
    b.querySelector('.edit').onclick = () => { view = 'goal'; render(); };
    b.querySelector('.del').onclick = () => { Object.assign(G, { kcal:0, prot:0, carb:false, excl:[] }); parsed = 'Goal deleted.'; bus.send(id, { name, nut:null }); view = 'goal'; render(); };
  }
  function doneView(b){
    b.innerHTML = `<div class="okv"><div class="okt">✓ Order sent to kitchen</div><div class="no">A${100 + (id.length * 37 + Date.now()) % 800}</div>
      <div>${esc(res.n)}</div><div class="small">Watch the big screen.</div>
      <div class="push"><b>NEXT WEEK · 12:05</b>Here are 3 options that fit your usual routine.</div>
      <button class="cta dark again">Try another goal</button></div>`;
    b.querySelector('.again').onclick = () => { view = 'goal'; render(); };
  }

  /* ---------- Tastier: limited DIY ---------- */
  function buildView(b){
    const c = diyCalc(sel), base = D.diy.base;
    b.innerHTML = `<div class="q">Make the classic yours</div><div class="sub">${esc(base.n)} · from $${base.$}</div>
      ${D.diy.groups.map(g => `<div class="lab">${g.label}${g.multi?' (any)':''}</div><div class="chips">${g.opts.map(o => {
          const on = g.multi ? sel[g.id].includes(o.id) : sel[g.id] === o.id;
          const dis = !on && diyBlocked(sel, g.id, o.id);
          const d = o.$ ? (o.$ > 0 ? ' +$' + o.$ : ' −$' + (-o.$)) : '';
          return chip(g.id, o.id, esc(o.n) + d, on, dis); }).join('')}</div>`).join('')}
      <div class="parsed warn">${esc(note)}</div>
      <div class="sum"><div><b>$${c.$}</b>price</div><div><b>${c.k}</b>kcal</div><div><b>${c.m} min</b>ready in</div></div>
      <button class="cta ord">Order · $${c.$}</button>
      <div class="small">Options are limited on purpose: every combination uses one standard kitchen card.</div>`;
    b.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
      const g = D.diy.groups.find(x => x.id === ch.dataset.g), v = ch.dataset.v;
      if (ch.classList.contains('dis')) { note = '✗ ' + ch.title; render(); return; }
      note = '';
      if (g.multi) sel[g.id].includes(v) ? sel[g.id].splice(sel[g.id].indexOf(v),1) : sel[g.id].push(v);
      else sel[g.id] = v;
      bus.send(id, { name, diy:{ name: diyName(sel), sel: JSON.parse(JSON.stringify(sel)), price: diyCalc(sel).$, kcal: diyCalc(sel).k, prep: diyCalc(sel).m, ordered:false } });
      render(); });
    b.querySelector('.ord').onclick = () => {
      const c2 = diyCalc(sel);
      bus.send(id, { name, diy:{ name: diyName(sel), sel: JSON.parse(JSON.stringify(sel)), price: c2.$, kcal: c2.k, prep: c2.m, ordered:true, ot: Date.now() } });
      diyView = 'done'; render(); };
  }
  function diyDoneView(b){
    const c = diyCalc(sel);
    const steps = ['Base: ' + D.diy.groups[1].opts.find(o => o.id === sel.carb).n + (sel.portion === 'light' ? ', light scoop' : ', standard scoop'),
      'Protein: ' + D.diy.groups[3].opts.find(o => o.id === sel.protein).n,
      'Sauce: ' + D.diy.groups[2].opts.find(o => o.id === sel.sauce).n + ', 1 ladle'];
    if (sel.addon.length) steps.push('Add: ' + sel.addon.map(a => D.diy.groups[4].opts.find(o => o.id === a).n).join(', '));
    steps.push('Bake 4 min · pass');
    b.innerHTML = `<div class="okv"><div class="okt">✓ Order sent · ready in ${c.m} min</div><div class="no">D${100 + (Date.now() % 800)}</div>
      <div class="ticket"><b>KITCHEN CARD</b>${steps.map((s,i) => `<div>${i+1}. ${esc(s)}</div>`).join('')}</div>
      <button class="cta dark again">Build another</button></div>`;
    b.querySelector('.again').onclick = () => { diyView = 'build'; render(); };
  }

  render();
  return { setTab: t => { tab = t; render(); } };
};
})();
