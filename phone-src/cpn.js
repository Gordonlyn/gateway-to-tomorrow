/* ================= COUPONS: "今期優惠券放送" (follows the CDC app's coupon page; demo offers, no real redemption) =================
   Two kinds: 'disc' = money off at checkout when the spend reaches min; 'set' = a member set price that goes straight into the cart. */
Object.assign(TXT.zh, { cpT:'今期優惠券放送', cpAll:'全部', cpAM:'早市', cpPM:'午市', cpTea:'茶市', cpEve:'晚市', cpClub:'1 Club 會員',
  cpMine:'已收藏優惠券', cpNone:'仲未收藏優惠券，撳任何一張優惠券就可以收藏', cpGet:'收藏', cpGot:'已收藏', cpUse:'立即使用', cpUseN:'使用',
  cpTerms:'使用條款', cpCard:'會員卡', cpAdded:'已加入購物車', cpSaved:'已收藏，結帳時自動使用', cpTitle:'優惠券', cpPick:'揀一張優惠券',
  cpNeed:n => `再買 $${n} 就用得`, cpOff:'優惠券折扣', cpNoUse:'唔使用', cpDemo:'示範優惠，唔會真正扣減' });
Object.assign(TXT.en, { cpT:'Coupons this week', cpAll:'All', cpAM:'Breakfast', cpPM:'Lunch', cpTea:'Tea', cpEve:'Dinner', cpClub:'1 Club Member',
  cpMine:'My coupons', cpNone:'No coupons saved yet. Tap any coupon to save it.', cpGet:'Save', cpGot:'Saved', cpUse:'Use now', cpUseN:'Use',
  cpTerms:'Terms', cpCard:'Member card', cpAdded:'Added to cart', cpSaved:'Saved. It applies automatically at checkout.', cpTitle:'Coupon', cpPick:'Choose a coupon',
  cpNeed:n => `Spend $${n} more to use`, cpOff:'Coupon discount', cpNoUse:'None', cpDemo:'Demo offer, nothing is charged' });

const ART = s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#FFE7A3"/><text x="60" y="78" font-size="46" text-anchor="middle">${s}</text></svg>`);
const COUPONS = [
  { id:'m10', slot:'all', type:'disc', off:10, min:50, theme:'thO', tag:['全日','優惠','All','day'], head:['手機點餐限定','App orders only'], sub:['惠顧滿$50','Spend $50 or more'], phone:true },
  { id:'b18', slot:'am', type:'set', price:18, orig:26, tag:['早市','優惠','Break','fast'], head:['會員限定套餐價','Member set price'], sub:['茶葉蛋2隻·茶/啡','2 tea eggs · tea/coffee'], art:'🥚☕' },
  { id:'b29', slot:'am', type:'set', price:29, orig:38, tag:['早市','優惠','Break','fast'], head:['會員限定套餐價','Member set price'], sub:['滑蛋魚柳漢堡·精選湯粉(細)·茶/啡','Fish & egg burger · small noodle soup · tea/coffee'], art:'🍔🍜' },
  { id:'b16', slot:'am', type:'set', price:16, orig:22, tag:['早市','優惠','Break','fast'], head:['會員限定套餐價','Member set price'], sub:['時令水果·菠蘿包·茶/啡','Fruit · pineapple bun · tea/coffee'], art:'🍎🍍' },
  { id:'l48', slot:'pm', type:'set', price:48, orig:58, tag:['午市','優惠','Lunch','deal'], head:['會員限定套餐價','Member set price'], sub:['一哥焗豬扒飯餐','Baked Pork Chop Rice set'], from:'一哥焗豬扒飯餐' },
  { id:'l40', slot:'pm', type:'disc', off:8, min:40, theme:'thO', tag:['午市','優惠','Lunch','deal'], head:['滿$40減$8','$8 off $40'], sub:['午市堂食 / 自取','Lunch dine-in or pickup'], big:'$8' },
  { id:'t22', slot:'tea', type:'set', price:22, orig:27, tag:['茶市','優惠','Tea','time'], head:['下午茶會員價','Tea-time member price'], sub:['葡撻·凍檸檬茶','Egg tart · iced lemon tea'], from:'葡撻' },
  { id:'n58', slot:'eve', type:'set', price:58, orig:68, tag:['晚市','優惠','Dinner','deal'], head:['會員限定套餐價','Member set price'], sub:['咖喱牛筋腩飯餐','Curry beef brisket rice set'], from:'咖喱牛筋腩飯餐' },
  { id:'c15', slot:'club', type:'disc', off:15, min:80, theme:'thK', tag:['會員','專享','Club','only'], head:['Club 100 會員','Club 100 members'], sub:['惠顧滿$80減$15','$15 off $80'], big:'$15' },
  { id:'c42', slot:'club', type:'set', price:42, orig:47, theme:'thG', tag:['會員','專享','Club','only'], head:['健康餐會員價','Healthy meal member price'], sub:['香煎雞胸·烚蛋·甜薯雜菜','Chicken breast · egg · sweet potato veg'], from:'香煎雞胸．烚蛋．甜薯雜菜' }
];
/* photos are borrowed from the menu items, so each picture is stored only once in app.html */
COUPONS.forEach(c => { if (c.from) { const it = CATS.flatMap(x => x.items).find(x => x.n === c.from); if (it) c.img = it.img; } });
const CPN_SLOTS = [['all','cpAll'],['am','cpAM'],['pm','cpPM'],['tea','cpTea'],['eve','cpEve'],['club','cpClub']];
/* set coupons live in a hidden menu category, so the cart, checkout and manager view treat them like any other line */
const CPN_CI = CATS.length;
CATS.push({ id:'cpn', n:'電子券', hide:true, img:'', items: COUPONS.filter(c => c.type === 'set').map(c => ({ n:'(電子券) ' + c.sub[0], p:c.price, img:c.img || ART(c.art), g:'none', cp:c.id })) });
const L2 = a => LANG === 'zh' ? a[0] : a[1];
let CPN = (() => { try { return Object.assign({ got:[], use:null }, JSON.parse(localStorage.getItem('gtt-cpn') || '{}')); } catch (e) { return { got:[], use:null }; } })();
const cpnSave = () => { try { localStorage.setItem('gtt-cpn', JSON.stringify(CPN)); } catch (e) {} };
let cpTab = 'all', cpOpen = null, cpDrawer = false, cpFrom = 'home';

/* ---------- money off at checkout ---------- */
const cpnOf = id => COUPONS.find(c => c.id === id);
function cpnBest(total){ const ok = CPN.got.map(cpnOf).filter(c => c && c.type === 'disc' && total >= c.min); return ok.sort((a, b) => b.off - a.off)[0] || null; }
function cpnApplied(total){ if (CPN.use === 'none') return null; const c = CPN.use ? cpnOf(CPN.use) : null; return c && c.type === 'disc' && total >= c.min ? c : cpnBest(total); }
window.cpnDisc = total => { const c = cpnApplied(total); return c ? c.off : 0; };

/* ---------- views ---------- */
function cpnCard(c, small){
  const got = CPN.got.includes(c.id), tg = LANG === 'zh' ? c.tag.slice(0, 2) : c.tag.slice(2);
  const big = c.type === 'set' ? c.price : c.off;
  const pic = c.phone ? `<div class="cphone"><i></i><b><small>$</small>${big}</b></div>` : (c.img || c.art) ? `<div class="cpic">${c.img ? `<img src="${c.img}" alt="">` : `<span>${c.art}</span>`}</div>` : '';
  return `<button class="cpc ${c.theme || ''} ${small ? 'sm' : ''} ${c.phone ? 'cpph' : ''}" data-cp="${c.id}">
    <span class="ctag">${tg[0]}<br>${tg[1]}</span>${pic}
    <span class="crt"><b class="chd">${L2(c.head)}</b>${c.phone ? '' : `<b class="cbig"><small>$</small>${big}</b>`}<span class="csub">${L2(c.sub)}</span></span>
    ${got ? `<span class="cgot">✓ ${t('cpGot')}</span>` : ''}</button>`;
}
function cpnTerms(c){
  const slot = { all: Z('全日 07:00–22:00', 'All day 07:00–22:00'), am: Z('早市 07:00–11:00', 'Breakfast 07:00–11:00'), pm: Z('午市 11:00–14:30', 'Lunch 11:00–14:30'),
    tea: Z('茶市 14:30–17:30', 'Tea 14:30–17:30'), eve: Z('晚市 17:30–22:00', 'Dinner 17:30–22:00'), club: Z('Club 100 會員全日適用', 'Club 100 members, all day') }[c.slot];
  return [slot, c.type === 'disc' ? Z(`單一訂單惠顧滿 $${c.min} 可減 $${c.off}，結帳時自動使用`, `$${c.off} off a single order of $${c.min} or more, applied at checkout`)
    : Z(`會員價 $${c.price}（原價 $${c.orig}），每張限用一次`, `Member price $${c.price} (usually $${c.orig}), one use per coupon`),
    Z('只限手機點餐，不可與其他優惠同時使用', 'App orders only. Cannot be combined with other offers'), Z('有效期至 2026年12月31日', 'Valid until 31 Dec 2026')];
}
function cpnV(){
  const list = COUPONS.filter(c => cpTab === 'all' || c.slot === cpTab || (cpTab !== 'club' && c.slot === 'all'));
  const mine = CPN.got.map(cpnOf).filter(Boolean), o = cpOpen && cpnOf(cpOpen);
  return `<div class="cp"><div class="cphd"><button class="ob" data-cpback>${BACK}</button><h3>${t('cpT')}</h3><span class="ob"></span></div>
  <div class="cptabs">${CPN_SLOTS.map(([id, k]) => `<button class="${cpTab === id ? 'on' : ''}" data-cpt="${id}">${t(k)}</button>`).join('')}</div>
  <div class="cpl">${list.map(c => cpnCard(c)).join('')}<p class="cpdemo">${t('cpDemo')}</p></div>
  <button class="cpclub" data-sheet><b>club</b><b>100</b><span>${t('cpCard')}</span></button>
  <div class="cpdr ${cpDrawer ? 'on' : ''}"><button class="cpdh" data-cpdr><span class="chev2">${cpDrawer ? '⌄' : '⌃'}</span>${t('cpMine')}${mine.length ? `<em>${mine.length}</em>` : ''}</button>
    <div class="cpdl">${mine.length ? mine.map(c => `<div class="cpmr"><div><b>${L2(c.head)}${c.type === 'set' ? ' $' + c.price : ' −$' + c.off}</b><span>${L2(c.sub)}</span></div><button data-cpuse="${c.id}">${t('cpUseN')}</button></div>`).join('') : `<p class="cpno">${t('cpNone')}</p>`}</div></div>
  ${o ? `<div class="omask cpm" data-cpx><div class="cpsh" data-cpin><button class="cpxb" data-cpx>${X}</button>${cpnCard(o, true)}
    <h4>${t('cpTerms')}</h4><ul>${cpnTerms(o).map(x => `<li>${x}</li>`).join('')}</ul>
    <div class="cpbt"><button class="cpg ${CPN.got.includes(o.id) ? 'done' : ''}" data-cpget="${o.id}">${CPN.got.includes(o.id) ? '✓ ' + t('cpGot') : t('cpGet')}</button><button class="cpu" data-cpuse="${o.id}">${t('cpUse')}</button></div></div></div>` : ''}
  <div class="dim" data-close></div><div class="sheet">${sheetV()}</div></div>`;
}
function cpnRe(){ const l = app.querySelector('.cpl'), top = l ? l.scrollTop : 0; renderAppInner(); const l2 = app.querySelector('.cpl'); if (l2) l2.scrollTop = top; }
function cpnUse(id){
  const c = cpnOf(id); if (!CPN.got.includes(id)) CPN.got.push(id); cpOpen = null; cpDrawer = false;
  if (c.type === 'set') { const ii = CATS[CPN_CI].items.findIndex(x => x.cp === id); cart.push({ ci: CPN_CI, ii, sel:{}, qty:1, note:'', rice:'normal' }); cpnSave(); page = 'oCart'; renderApp(); toast(t('cpAdded')); }
  else { CPN.use = id; cpnSave(); page = 'menu'; renderApp(); toast(t('cpSaved')); }
}
function bindCpn(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s);
  q('[data-cpback]').onclick = () => { page = cpFrom === 'menu' ? 'menu' : 'home'; renderApp(); applyLangButtons(); };
  qa('[data-cpt]').forEach(b => b.onclick = () => { cpTab = b.dataset.cpt; renderAppInner(); });
  qa('.cpl [data-cp]').forEach(b => b.onclick = () => { cpOpen = b.dataset.cp; cpnRe(); });
  qa('[data-cpx]').forEach(b => b.onclick = e => { if (e.target.closest('[data-cpin]') && !e.target.closest('.cpxb')) return; cpOpen = null; cpnRe(); });
  qa('[data-cpget]').forEach(b => b.onclick = () => { const id = b.dataset.cpget; if (!CPN.got.includes(id)) { CPN.got.push(id); cpnSave(); toast(t('cpSaved')); } cpnRe(); });
  qa('[data-cpuse]').forEach(b => b.onclick = () => cpnUse(b.dataset.cpuse));
  const dr = q('[data-cpdr]'); if (dr) dr.onclick = () => { cpDrawer = !cpDrawer; q('.cpdr').classList.toggle('on', cpDrawer); dr.querySelector('.chev2').textContent = cpDrawer ? '⌄' : '⌃'; };
  qa('[data-sheet]').forEach(b => b.onclick = () => openSheet(true));
  qa('[data-close]').forEach(b => b.onclick = () => openSheet(false));
}
