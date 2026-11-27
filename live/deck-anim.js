/* ===== Round-2 deck: entrance animations and build steps on exported PPT pages (1600×900 page units).
   Sprites in slides/v12/fx/ are cut from the PPT itself, so every element ends exactly where it sits in the deck.
   Forward arrival plays the animation; going back shows the finished page. ===== */
(function(){
const META = {"1": {"banner": [220.0, 535.0, 506.0, 133.0], "phone": [810.0, 150.0, 313.0, 626.0], "qr": [1170.0, 288.0, 288.0, 357.0], "title": [182.0, 254.0, 533.0, 317.0]}, "6": {"halo": [833.0, 101.0, 721.0, 721.0], "tag": [270.0, 513.0, 506.0, 133.0], "title": [74.0, 288.0, 690.0, 254.0], "visual": [876.0, 152.0, 636.0, 628.0]}, "10": {"halo": [833.0, 101.0, 721.0, 721.0], "tag": [290.0, 513.0, 506.0, 133.0], "title": [127.0, 263.0, 697.0, 274.0], "visual": [924.0, 48.0, 567.0, 852.0]}, "11": {"arrow": [989.0, 398.0, 133.0, 11.0], "hl": [1149.0, 410.0, 271.0, 27.0], "lbl": [1155.0, 448.0, 225.0, 13.0], "n12": [1156.0, 374.0, 266.0, 61.0], "n5": [1154.0, 374.0, 221.0, 62.0], "n8": [1154.0, 374.0, 221.0, 62.0], "strike": [638.0, 401.0, 310.0, 4.0], "three": [1153.0, 374.0, 222.0, 62.0]}, "13": {"halo": [833.0, 101.0, 721.0, 721.0], "tag": [260.0, 483.0, 506.0, 133.0], "title": [78.0, 240.0, 783.0, 289.0], "visual": [919.0, 168.0, 606.0, 597.0]}, "15": {"card": [992.0, 210.0, 570.0, 383.0], "head": [993.0, 155.0, 569.0, 45.0], "s1": [1016.0, 238.0, 521.0, 101.0], "s2": [1016.0, 365.0, 521.0, 101.0], "s3": [1016.0, 492.0, 439.0, 75.0], "why": [993.0, 604.0, 569.0, 77.0], "poster": [38, 156, 931, 524]}, "5": {"bridge": [80.0, 566.0, 345.0, 47.0], "change": [806.0, 678.0, 765.0, 172.0], "chev": [485.0, 373.0, 45.0, 77.0], "keep": [31.0, 678.0, 766.0, 172.0], "panel": [536.0, 179.0, 1006.0, 465.0], "pk": [584.0, 215.0, 309.0, 13.0], "ptitle": [600.0, 266.0, 504.0, 286.0], "qa": [83.0, 269.0, 222.0, 157.0], "qb": [80.0, 269.0, 225.0, 157.0], "t1": [1187.0, 274.0, 313.0, 76.0], "t2": [1187.0, 378.0, 313.0, 75.0], "t3": [1187.0, 481.0, 313.0, 75.0], "tagline": [592.0, 589.0, 560.0, 25.0]}, "20": {"b1": [47.0, 391.0, 373.0, 16.0], "b2": [419.0, 391.0, 373.0, 16.0], "b3": [791.0, 391.0, 373.0, 16.0], "b4": [1163.0, 391.0, 389.0, 16.0], "e": [84.0, 688.0, 444.0, 115.0], "esg": [38.0, 611.0, 1524.0, 238.0], "g": [1072.0, 688.0, 431.0, 122.0], "l0": [36.0, 419.0, 20.0, 12.0], "l1": [410.0, 419.0, 20.0, 12.0], "l2": [782.0, 419.0, 20.0, 12.0], "l3": [1150.0, 419.0, 28.0, 11.0], "l4": [1505.0, 419.0, 46.0, 12.0], "n0": [34.0, 385.0, 28.0, 28.0], "n1": [404.0, 382.0, 33.0, 34.0], "n2": [775.0, 382.0, 33.0, 34.0], "n3": [1147.0, 382.0, 33.0, 34.0], "n4": [1535.0, 382.0, 33.0, 34.0], "p1": [45.0, 252.0, 349.0, 343.0], "p2": [419.0, 252.0, 347.0, 344.0], "p3": [790.0, 252.0, 349.0, 345.0], "p4": [1160.0, 252.0, 387.0, 343.0], "s": [592.0, 688.0, 423.0, 118.0], "y1": [49.0, 183.0, 1100.0, 49.0], "y23": [1163.0, 183.0, 385.0, 49.0]}};
const pad = n => String(n).padStart(2, '0');
const EASE = 'cubic-bezier(.2,.8,.2,1)', INOUT = 'cubic-bezier(.65,0,.35,1)';
function sprite(root, n, key, extra){
  const [x, y, w, h] = META[n][key];
  const im = document.createElement('img');
  im.className = 'fxs'; im.src = `slides/v12/fx/${pad(n)}_${key}.webp`; im.alt = '';
  im.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra || ''}`;
  root.appendChild(im); return im;
}
/* every page keeps its running animations so a fast page turn can finish them */
function runner(root){
  const L = [];
  return {
    go(el, frames, opt){ const a = el.animate(frames, Object.assign({ fill:'both', easing:EASE }, opt)); L.push(a); return a; },
    stop(){ L.splice(0).forEach(a => { try { a.cancel(); } catch (e) {} }); },
  };
}
const ANIM = {};

/* p.1 cover: phone slides in from the right, the title rises, then the QR */
ANIM.cover = (root, n) => {
  const banner = sprite(root, n, 'banner'), title = sprite(root, n, 'title'), phone = sprite(root, n, 'phone'), qr = sprite(root, n, 'qr');
  const cnt = root.querySelector('.cnt'), R = runner(root);
  return { play(){
    R.stop();
    R.go(phone, [{ opacity:0, transform:'translateX(220px)' }, { opacity:1, transform:'none' }], { duration:800, delay:80 });
    R.go(title, [{ opacity:0, transform:'translateY(70px)' }, { opacity:1, transform:'none' }], { duration:700, delay:320 });
    R.go(banner, [{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }], { duration:500, delay:700 });
    R.go(qr, [{ opacity:0, transform:'scale(.86)' }, { opacity:1, transform:'none' }], { duration:500, delay:980, easing:'cubic-bezier(.3,1.4,.5,1)' });
    if (cnt) R.go(cnt, [{ opacity:0, transform:'translateY(10px)' }, { opacity:1, transform:'none' }], { duration:400, delay:1250 });
  }, still(){ R.stop(); } };
};

/* chapter pages: one yellow sweep, title first, picture a beat later */
ANIM.chapter = (root, n) => {
  const halo = sprite(root, n, 'halo'), vis = sprite(root, n, 'visual'), tag = sprite(root, n, 'tag'), title = sprite(root, n, 'title');
  const bar = document.createElement('div'); bar.className = 'fxwipe'; root.appendChild(bar);
  const R = runner(root);
  return { play(){
    R.stop();
    R.go(root, [{ clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0 0 0 0)' }], { duration:480, easing:'cubic-bezier(.7,0,.25,1)' });
    R.go(bar, [{ transform:'translateX(-90px) skewX(-14deg)', opacity:1 }, { transform:'translateX(1510px) skewX(-14deg)', opacity:1 }], { duration:480, easing:'cubic-bezier(.7,0,.25,1)', fill:'none' });
    R.go(title, [{ opacity:0, transform:'translateX(-90px) skewX(-8deg)' }, { opacity:1, transform:'none' }], { duration:420, delay:230 });
    R.go(tag, [{ opacity:0, transform:'translateX(-70px)' }, { opacity:1, transform:'none' }], { duration:380, delay:400 });
    R.go(halo, [{ opacity:0, transform:'scale(.7)' }, { opacity:1, transform:'none' }], { duration:520, delay:360 });
    R.go(vis, [{ opacity:0, transform:'translateX(90px) scale(.94)' }, { opacity:1, transform:'none' }], { duration:560, delay:470 });
  }, still(){ R.stop(); } };
};

/* p.11 FitGo: 10–15 min is struck out, the number runs down to 3 MIN, then the yellow highlight */
ANIM.fitgo = (root, n) => {
  const strike = sprite(root, n, 'strike'), arrow = sprite(root, n, 'arrow'), hl = sprite(root, n, 'hl');
  const fr = ['n12', 'n8', 'n5'].map(k => sprite(root, n, k, 'opacity:0'));
  const three = sprite(root, n, 'three'), lbl = sprite(root, n, 'lbl');
  const R = runner(root), T0 = 350;
  return { play(){
    R.stop();
    R.go(strike, [{ transform:'scaleX(0)' }, { transform:'none' }], { duration:280, delay:T0, easing:'cubic-bezier(.5,0,.3,1)', transformOrigin:'left' });
    strike.style.transformOrigin = arrow.style.transformOrigin = hl.style.transformOrigin = 'left center';
    R.go(arrow, [{ transform:'scaleX(0)' }, { transform:'none' }], { duration:220, delay:T0 + 260 });
    fr.forEach((el, i) => R.go(el, [{ opacity:1 }, { opacity:1 }], { duration:75, delay:T0 + 420 + i * 75, fill:'none' }));
    R.go(three, [{ opacity:0, transform:'scale(1.22)' }, { opacity:1, transform:'none' }], { duration:280, delay:T0 + 645, easing:'cubic-bezier(.3,1.5,.5,1)' });
    three.style.transformOrigin = 'left center';
    R.go(hl, [{ transform:'scaleX(0)' }, { transform:'none' }], { duration:320, delay:T0 + 760 });
    R.go(lbl, [{ opacity:0, transform:'translateY(8px)' }, { opacity:1, transform:'none' }], { duration:260, delay:T0 + 900 });
  }, still(){ R.stop(); } };
};

/* p.15 Alex Fong: the poster opens full screen, then settles on the left; the campaign logic follows */
ANIM.poster = (root, n) => {
  const [x, y, w, h] = META[n].poster, RAD = 0.13076 * h, S = 1600 / w;
  const box = document.createElement('div'); box.className = 'fxposter';
  box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${RAD}px`;
  box.innerHTML = `<img src="slides/v12/fx/${pad(n)}_poster.webp" alt="">`;
  const right = ['head', 'card', 's1', 's2', 's3', 'why'].map(k => sprite(root, n, k));
  root.appendChild(box);
  const R = runner(root), FULL = `translate(${-x}px,${-y}px) scale(${S})`;
  return { play(){
    R.stop();
    R.go(box, [
      { transform:FULL + ' scale(1.04)', borderRadius:'0px', opacity:1, offset:0 },
      { transform:FULL, borderRadius:'0px', opacity:1, offset:.16 },
      { transform:FULL, borderRadius:'0px', opacity:1, offset:.42 },
      { transform:'none', borderRadius:RAD + 'px', opacity:1, offset:1 }], { duration:1250, easing:'cubic-bezier(.55,0,.2,1)' });
    right.forEach((el, i) => R.go(el, [{ opacity:0, transform:'translateX(48px)' }, { opacity:1, transform:'none' }], { duration:420, delay:1020 + i * 85 }));
  }, still(){ R.stop(); } };
};

/* ---------- Gen Z consideration ranking: p.4 (build step on the next click) and p.18 (on arrival); Café de Coral 21.5% → 30%, #5 → #3 ---------- */
const BRANDS = [
  ['McDonald’s', 50.9], ['Tam Jai SamGor', 33.0], ['KFC', 28.4], ['Starbucks', 26.4], ['Café de Coral', 21.5, 1], ['Fairwood', 20.3]
];
function ranking(root, cfg){
  const k = cfg.scale, box = document.createElement('div'); box.className = 'rk';
  box.style.cssText = `left:${cfg.x}px;top:${cfg.top}px;width:${cfg.w}px;height:${cfg.pitch * 6}px;--ns:${cfg.ns}px;--ss:${cfg.ss}px;--vs:${cfg.vs}px`;
  const rows = BRANDS.map(([name, v, cdc], i) => {
    const r = document.createElement('div'); r.className = 'rk-row' + (cdc ? ' cdc' : '');
    r.style.cssText = `height:${cfg.pitch}px;background:${cdc ? cfg.hl : 'transparent'}`;
    const sub = cfg.subs[i];
    r.innerHTML = `<div class="rk-n" style="left:${cfg.tx}px;top:${cfg.nameDy}px">${name}</div>`
      + (cdc ? `<div class="rk-s a" style="left:${cfg.tx}px;top:${cfg.subDy}px">${sub}</div><div class="rk-s b" style="left:${cfg.tx}px;top:${cfg.subDy}px">Year 3 ambition · from 21.5% today</div>`
             : `<div class="rk-s" style="left:${cfg.tx}px;top:${cfg.subDy}px">${sub}</div>`)
      + `<div class="rk-b" style="left:${cfg.bx}px;top:${cfg.barDy}px;width:${v * k}px;height:24px;background:${cdc ? '#FBD112' : '#C8C8C8'}"></div>`
      + (cdc ? `<div class="rk-up" style="left:${cfg.bx + v * k}px;top:${cfg.barDy}px;width:${(30 - v) * k}px;height:24px"></div><div class="rk-tk" style="left:${cfg.bx + v * k - 1}px;top:${cfg.barDy - 4}px"></div>` : '')
      + `<div class="rk-v" style="right:${cfg.w - cfg.vr}px;top:0;height:${cfg.pitch}px;line-height:${cfg.pitch}px">${v.toFixed(1)}%</div>`
      + `<div class="rk-rule" style="background:${cfg.rule}"></div>`;
    box.appendChild(r); return r;
  });
  root.appendChild(box);
  const val = box.querySelector('.cdc .rk-v');
  let raf = 0, state = null;
  function place(order, anim){
    rows.forEach(r => r.classList.toggle('mv', !!anim));
    order.forEach((bi, pos) => {
      const r = rows[bi], next = order[pos + 1];
      r.style.transform = `translateY(${pos * cfg.pitch}px)`;
      r.querySelector('.rk-rule').style.opacity = (BRANDS[bi][2] || next == null || BRANDS[next][2]) ? 0 : 1;
    });
  }
  function count(a, b, ms){
    cancelAnimationFrame(raf); const t0 = performance.now();
    const f = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); val.textContent = (a + (b - a) * e).toFixed(1) + '%'; if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  const START = [0, 1, 2, 3, 4, 5], END = [0, 1, 4, 2, 3, 5];
  return {
    get done(){ return state === 'end'; },
    start(){ state = 'start'; cancelAnimationFrame(raf); box.classList.remove('up', 'anim'); place(START, false); val.textContent = '21.5%'; },
    end(anim){
      state = 'end'; box.classList.toggle('anim', !!anim); place(END, anim);
      void box.offsetWidth; box.classList.add('up');
      if (anim) count(21.5, 30, 900); else { cancelAnimationFrame(raf); val.textContent = '30.0%'; }
    }
  };
}
const RK4 = { x:38, top:223, w:720, pitch:60, tx:22, nameDy:6, subDy:34, bx:330, barDy:18, vr:702, scale:270 / 50.9, hl:'#FFF4CC', rule:'#E6E6E6', ns:21.67, ss:15.83, vs:23.33,
  subs:['Value & convenience：Quick Meal Easy', 'More Control over Orders', 'Pop culture & collaborations', 'Lifestyle & loyalty', 'Everyday HK meals', 'Health & affordability'] };
const RK18 = { x:38, top:200, w:752, pitch:54, tx:22, nameDy:7, subDy:31, bx:322, barDy:16, vr:730, scale:280 / 50.9, hl:'#FFF5CC', rule:'#E3E3E3', ns:21.67, ss:15, vs:23.33,
  subs:['Value & convenience', 'More control over orders', 'Pop culture & collaborations', 'Lifestyle & loyalty', 'Everyday HK meals', 'Health & affordability'] };
ANIM.rank4 = root => {
  const rk = ranking(root, RK4);
  root.gttStep = () => { if (rk.done) return false; rk.end(true); return true; };
  return { play(){ rk.start(); }, still(){ rk.end(false); } };
};
ANIM.rank18 = root => {
  const rk = ranking(root, RK18); let t = 0;
  return { play(){ clearTimeout(t); rk.start(); t = setTimeout(() => rk.end(true), 550); }, still(){ clearTimeout(t); rk.end(false); } };
};

/* p.5 brand promise: the old perception is struck out line by line, then the new promise appears */
ANIM.promise = (root, n) => {
  const K = ['bridge', 'keep', 'change', 'chev', 'panel', 'pk', 'ptitle', 't1', 't2', 't3', 'tagline'], S = {};
  K.forEach(k => S[k] = sprite(root, n, k));
  const h = META[n].qb[3], cuts = [0, 45, 101, h];
  const qa = [0, 1, 2].map(() => sprite(root, n, 'qa')), qb = [0, 1, 2].map(() => sprite(root, n, 'qb'));
  const band = i => [cuts[i], h - cuts[i + 1]];
  [0, 1, 2].forEach(i => { const [t, b] = band(i); qa[i].style.clipPath = `inset(${t}px 0 ${b}px 100%)`; qb[i].style.clipPath = `inset(${t}px 0 ${b}px 0)`; });
  const R = runner(root);
  return { play(){
    R.stop();
    [0, 1, 2].forEach(i => {
      const [t, b] = band(i), d = 380 + i * 330;
      R.go(qb[i], [{ clipPath:`inset(${t}px 100% ${b}px 0)` }, { clipPath:`inset(${t}px 0 ${b}px 0)` }], { duration:320, delay:d, easing:'cubic-bezier(.5,0,.3,1)' });
      R.go(qa[i], [{ clipPath:`inset(${t}px 0 ${b}px 0)` }, { clipPath:`inset(${t}px 0 ${b}px 100%)` }], { duration:320, delay:d, easing:'cubic-bezier(.5,0,.3,1)' });
    });
    R.go(S.chev, [{ opacity:0, transform:'translateX(-24px)' }, { opacity:1, transform:'none' }], { duration:320, delay:1450 });
    R.go(S.panel, [{ clipPath:'inset(0 100% 0 0 round 22px)' }, { clipPath:'inset(0 0 0 0 round 22px)' }], { duration:520, delay:1520, easing:'cubic-bezier(.7,0,.25,1)' });
    R.go(S.pk, [{ opacity:0 }, { opacity:1 }], { duration:300, delay:1880 });
    R.go(S.ptitle, [{ opacity:0, transform:'scale(.88) rotate(-2deg)' }, { opacity:1, transform:'none' }], { duration:480, delay:1900, easing:'cubic-bezier(.3,1.3,.5,1)' });
    ['t1', 't2', 't3'].forEach((k, i) => R.go(S[k], [{ opacity:0, transform:'translateX(50px)' }, { opacity:1, transform:'none' }], { duration:360, delay:2080 + i * 90 }));
    R.go(S.tagline, [{ opacity:0, transform:'translateY(10px)' }, { opacity:1, transform:'none' }], { duration:360, delay:2350 });
    R.go(S.bridge, [{ opacity:0, transform:'translateY(10px)' }, { opacity:1, transform:'none' }], { duration:360, delay:2450 });
    R.go(S.keep, [{ opacity:0, transform:'translateY(24px)' }, { opacity:1, transform:'none' }], { duration:420, delay:2560 });
    R.go(S.change, [{ opacity:0, transform:'translateY(24px)' }, { opacity:1, transform:'none' }], { duration:420, delay:2660 });
  }, still(){ R.stop(); } };
};

/* p.20 roadmap: the timeline grows phase by phase (Build → Test → Scale → Evolve), then ESG */
ANIM.roadmap = (root, n) => {
  const K = ['y1', 'y23', 'b1', 'b2', 'b3', 'b4', 'n0', 'n1', 'n2', 'n3', 'n4', 'l0', 'l1', 'l2', 'l3', 'l4', 'p1', 'p2', 'p3', 'p4', 'esg', 'e', 's', 'g'], S = {};
  K.forEach(k => { S[k] = sprite(root, n, k); });
  ['b1', 'b2', 'b3', 'b4'].forEach(k => S[k].style.transformOrigin = 'left center');
  const R = runner(root), T0 = 250, STEP = 460;
  const pop = (el, d) => R.go(el, [{ opacity:0, transform:'scale(.2)' }, { opacity:1, transform:'none' }], { duration:300, delay:d, easing:'cubic-bezier(.3,1.6,.5,1)' });
  const fade = (el, d, dy) => R.go(el, [{ opacity:0, transform:`translateY(${dy || 14}px)` }, { opacity:1, transform:'none' }], { duration:380, delay:d });
  return { play(){
    R.stop();
    fade(S.y1, T0 - 100, -10); pop(S.n0, T0); fade(S.l0, T0, 6);
    [0, 1, 2, 3].forEach(k => {
      const t = T0 + 150 + k * STEP;
      R.go(S['b' + (k + 1)], [{ transform:'scaleX(0)' }, { transform:'none' }], { duration:430, delay:t, easing:'cubic-bezier(.4,0,.2,1)' });
      fade(S['p' + (k + 1)], t + 140);
      pop(S['n' + (k + 1)], t + 400); fade(S['l' + (k + 1)], t + 400, 6);
      if (k === 3) fade(S.y23, t - 60, -10);
    });
    const te = T0 + 150 + 4 * STEP + 120;
    R.go(S.esg, [{ opacity:0, transform:'translateY(40px)' }, { opacity:1, transform:'none' }], { duration:460, delay:te });
    ['e', 's', 'g'].forEach((k, i) => R.go(S[k], [{ opacity:0, transform:'translateY(18px) scale(.96)' }, { opacity:1, transform:'none' }], { duration:380, delay:te + 200 + i * 120 }));
  }, still(){ R.stop(); } };
};

const BY_PAGE = { 1:'cover', 4:'rank4', 5:'promise', 20:'roadmap', 6:'chapter', 10:'chapter', 11:'fitgo', 13:'chapter', 15:'poster', 18:'rank18' };
const CSS = `
.slide.deck>.fxs{position:absolute;display:block;pointer-events:none;user-select:none;-webkit-user-drag:none;will-change:transform,opacity}
.slide.deck>.fxwipe{position:absolute;left:0;top:-60px;width:70px;height:1020px;background:#1A1A1A;opacity:0;pointer-events:none;z-index:8}
.slide.deck>.fxposter{position:absolute;overflow:hidden;z-index:9;transform-origin:0 0;box-shadow:0 18px 50px rgba(0,0,0,.18)}
.fxposter img{width:100%;height:100%;display:block;object-fit:cover}
.rk{font-family:Arial,Helvetica,sans-serif;color:#1A1A1A}
.rk-row{position:absolute;left:0;top:0;width:100%}
.rk-row.mv{transition:transform .9s cubic-bezier(.65,0,.35,1)}
.rk-row.cdc{z-index:2}
.rk-row>div{position:absolute;white-space:nowrap}
.rk-n{font-size:var(--ns);font-weight:700}
.rk-s{font-size:var(--ss);color:#6B6B6B}
.rk-s.b{color:#B8962E;font-weight:700;opacity:0}
.rk-v{font-size:var(--vs);font-weight:700;text-align:right}
.rk-up{background:#FFE680;transform-origin:left center;transform:scaleX(0)}
.rk-tk{width:2px;height:32px;background:#1A1A1A;opacity:0}
.rk-rule{left:0;right:0;bottom:-.6px;height:1.25px;transition:opacity .3s}
.rk.anim .rk-up{transition:transform .8s .45s cubic-bezier(.2,.8,.2,1)}
.rk.anim .rk-tk,.rk.anim .rk-s{transition:opacity .4s .5s}
.rk.up .rk-up{transform:none}.rk.up .rk-tk{opacity:1}.rk.up .rk-s.a{opacity:0}.rk.up .rk-s.b{opacity:1}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

/* called by DeckSlide after the page and its live layer are built */
window.GTT_ANIM = (root, s) => {
  const k = BY_PAGE[s.n];
  /* ordinary pages: one quiet 200 ms fade */
  if (!k || !ANIM[k]) { root.addEventListener('gtt-enter', () => root.animate([{ opacity:0 }, { opacity:1 }], { duration:200, easing:'ease-out' })); return; }
  const a = ANIM[k](root, s.n);
  root.addEventListener('gtt-enter', e => (e.detail && e.detail.back) ? a.still() : a.play());
  a.still();
};
})();
