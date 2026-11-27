/* ================= ORDER: menu → item → cart → checkout (follows the CDC app flow) ================= */
Object.assign(TXT.zh, {
  oCoupon:'使用餐券', oDine:'堂食', oStore:'北街', oAddr:'香港堅尼地城北街16號地下H舖', oSpecial:'特別要求',
  oPick:n => `請選擇 ${n} 項`, oMust:'*必選', oUpTo:(a,b) => `最多選擇 ${a} - ${b} 項`, oNext:'下一步', oNeed:'請先選擇：',
  oCart:'購物車', oEdit:'修改', oDel:'移除', oDup:'複製', oClear:'清空購物車', oDisc:'所有折扣將於結帳時顯示', oTotal:'總計', oSub:'小計',
  oPay:'結帳', oEmpty:'購物車未有嘢', oGoMenu:'去點餐',
  oS1:'訂單詳情', oWhere:'堂食地點', oWhen:'堂食時間', oNow:'即時 (請完成下單後30分鐘內取餐)',
  oS2:'優惠', oCode:'輸入折扣碼', oReward:'使用獎賞', oS3:'付款方式',
  oName:'名字', oArea:'地區碼', oTel:'電話', oMail:'電郵', oRcpt:'接收電郵收據及取餐通知', oAgree:'本人已閱讀並同意', oTnc:'條款及細則',
  oPlace:'落單', oPrice:'查看價錢詳情', oOK:'確認',
  eName:'請輸入名字', eTel:'請輸入有效的電話號碼', eMail:'請輸入有效的電子郵件地址', eTnc:'請先同意條款及細則',
  oDone:'落單成功', oDoneP:'多謝惠顧！請喺 30 分鐘內到分店取餐。', oNo:'訂單編號', oPickNo:'取餐編號', oHome:'返回首頁', oDemo:'示範版本 · 唔會真正收費',
  oNote:'特別要求', oNotePh:'例如：少飯、走蔥、汁另上', oSave:'完成', oAdded:'已加入購物車', oView:'查看購物車', oFree:'包', oDone2:'已選', oMust2:'必選 · 揀 1 項', oOpt:n => `可選 · 最多 ${n} 項`, oMore:n => `顯示全部 ${n} 款`, oN:n => `共 ${n} 款`,
  oFold:'收起', oChange:'更改', oPickBtn:'揀', oStill:'仲未揀：', oAllSet:'必選項目已揀好', oHSauce:'配雞胸 / 魚柳嘅汁', oHDrink:'套餐跟一杯，轉凍飲或特飲要補差價', oHCombo:'+$11 揀一組兩款小食',
  oHAddon:'單點加配，最多 3 款', oHDrink2:'想多一杯飲品就喺度加', oSoon:'示範版本未開放', oQty:'數量'
});
Object.assign(TXT.en, {
  oCoupon:'Use coupon', oDine:'Dine-in', oStore:'North Street', oAddr:'Shop H, G/F, 16 North Street, Kennedy Town, HK', oSpecial:'Special request',
  oPick:n => `Choose ${n}`, oMust:'*Required', oUpTo:(a,b) => `Choose ${a} - ${b}`, oNext:'Next', oNeed:'Please choose: ',
  oCart:'Cart', oEdit:'Edit', oDel:'Remove', oDup:'Copy', oClear:'Clear cart', oDisc:'All discounts are shown at checkout', oTotal:'Total', oSub:'Subtotal',
  oPay:'Checkout', oEmpty:'Your cart is empty', oGoMenu:'Order now',
  oS1:'Order details', oWhere:'Dine-in store', oWhen:'Dine-in time', oNow:'Now (pick up within 30 min of ordering)',
  oS2:'Offers', oCode:'Enter promo code', oReward:'Use rewards', oS3:'Payment',
  oName:'Name', oArea:'Code', oTel:'Phone', oMail:'Email', oRcpt:'Email me the receipt and pickup notice', oAgree:'I have read and agree to the', oTnc:'Terms & Conditions',
  oPlace:'Place order', oPrice:'View price details', oOK:'OK',
  eName:'Please enter your name', eTel:'Please enter a valid phone number', eMail:'Please enter a valid email address', eTnc:'Please agree to the Terms & Conditions',
  oDone:'Order placed', oDoneP:'Thank you! Please collect your meal within 30 minutes.', oNo:'Order no.', oPickNo:'Pickup no.', oHome:'Back to home', oDemo:'Demo only · no real payment',
  oNote:'Special request', oNotePh:'e.g. less rice, no spring onion, sauce on the side', oSave:'Done', oAdded:'Added to cart', oView:'View cart', oFree:'Included', oDone2:'Done', oMust2:'Required · pick 1', oOpt:n => `Optional · up to ${n}`, oMore:n => `Show all ${n}`, oN:n => `${n} options`,
  oFold:'Hide', oChange:'Change', oPickBtn:'Pick', oStill:'Still to pick: ', oAllSet:'All required choices made', oHSauce:'Sauce for your chicken or fish', oHDrink:'One drink is included; iced or special drinks cost a little more', oHCombo:'+$11 for a pair of sides',
  oHAddon:'Extras, up to 3', oHDrink2:'Add another drink here', oSoon:'Not available in this demo', oQty:'Qty'
});
const tf = (k, ...a) => { const v = TXT[LANG][k]; return typeof v === 'function' ? v(...a) : v; };

/* ---------- menu data (dine-in, North Street). src: s = seen in the CDC app, f = foodpanda (dine-in estimate), e = estimate ---------- */
const CATS = [
  { id:'hotpot', n:'火鍋', img:'@@P_c_hotpot@@', items:[
    ['豬骨湯雙份美國穀飼牛鍋',86,'@@P_hp0@@','hot'], ['豬骨湯豚肉鍋',65,'@@P_hp1@@','hot'], ['豬骨湯美國穀飼牛．豚肉鍋',77,'@@P_hp2@@','hot'],
    ['豬骨湯2人美國穀飼牛分享鍋',196,'@@P_hp3@@','hot'], ['豬骨湯美國穀飼牛．滑牛鍋',77,'@@P_hp4@@','hot'], ['三黃雞姬松茸湯豚肉鍋',72,'@@P_c_hotpot@@','hot'] ]},
  { id:'shark', n:'砂鍋紅燒素翅', img:'@@P_c_shark@@', items:[ ['砂鍋紅燒素翅',38,'@@P_c_shark@@','none'], ['砂鍋紅燒素翅．白飯套餐',52,'@@P_c_shark@@','set'] ]},
  { id:'claypot', n:'焦招積煲仔飯', img:'@@P_c_claypot@@', items:[ ['焦招積臘味煲仔飯',62,'@@P_c_claypot@@','set'], ['焦招積排骨煲仔飯',62,'@@P_c_claypot@@','set'] ]},
  { id:'lamb', n:'古法枝竹羊腩煲', img:'@@P_c_lamb@@', items:[ ['古法枝竹羊腩煲．白飯',72,'@@P_c_lamb@@','set'] ]},
  { id:'sig', n:'一哥招牌系列', img:'@@P_c_signature@@', items:[
    ['一哥焗豬扒飯餐',58,'@@A7@@','set'], ['煎蛋芝味厚切一哥焗豬扒飯餐',61,'@@P_c_signature@@','set'], ['和風汁鰻魚雞扒焗飯餐',60,'@@P_c_signature@@','set'] ]},
  { id:'curry', n:'港式咖喱', img:'@@P_c_curry@@', items:[ ['咖喱牛筋腩飯餐',68,'@@P_c_curry@@','set'], ['咖喱豬扒飯餐',56,'@@P_c_curry@@','set'] ]},
  { id:'bbqset', n:'一哥推介燒味(套餐)', img:'@@P_c_bbqset@@', items:[
    ['叉燒飯餐',52,'@@P_c_bbqset@@','set'], ['油雞飯餐',50,'@@P_c_bbqset@@','set'], ['燒鴨飯餐',56,'@@P_c_bbqset@@','set'], ['去骨海南雞．紅米炒飯餐',59,'@@P_c_bbqtake@@','set'] ]},
  { id:'quick', n:'晚市小菜快餸', img:'@@P_c_chinese@@', items:[ ['滑蛋粟米魚塊．白飯',59,'@@P_c_chinese@@','set'], ['梅菜蒸肉餅．白飯',59,'@@P_c_chinese@@','set'] ]},
  { id:'bbqtake', n:'燒味外賣', img:'@@P_c_bbqtake@@', items:[ ['半斤叉燒',32,'@@P_c_bbqtake@@','none'], ['沙薑雞＋叉燒＋兩碗白飯',79,'@@P_c_bbqtake@@','none'] ]},
  { id:'chinese', n:'中式飯麵(套餐)', img:'@@P_c_chinese@@', items:[ ['魚香茄子飯',59,'@@P_c_chinese@@','set'], ['鮮茄魚塊飯',60,'@@P_c_chinese@@','set'] ]},
  { id:'fit', n:'全日夠晒營', img:'@@P_c_protein@@', items:[
    ['香煎雞胸．烚蛋．甜薯雜菜',47,'@@P_pr0@@','fit'], ['香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯',50,'@@P_pr1@@','fit'], ['香煎雞胸．烚蛋．甜薯雜菜．蕎麥麵',50,'@@P_pr2@@','fit'],
    ['香煎鯖魚柳．烚蛋．甜薯雜菜',57,'@@P_pr3@@','fit'], ['香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯',60,'@@P_pr4@@','fit'], ['香煎鯖魚柳．烚蛋．甜薯雜菜．蕎麥麵',60,'@@P_pr3@@','fit'],
    ['香煎花魚柳．烚蛋．甜薯雜菜',57,'@@P_pr3@@','fit'], ['低GI黑松露菌菇鮮肉餃鰹魚湯蕎麥麵',50,'@@P_pr2@@','set'] ]},
  { id:'soup', n:'原煲老火湯', img:'@@P_c_soup@@', items:[ ['是日原煲老火湯',22,'@@P_c_soup@@','none'] ]},
  { id:'snack', n:'小食其他', img:'@@P_c_snack@@', items:[ ['是日糖水',12,'@@P_c_snack@@','none'], ['白飯',9,'@@P_c_snack@@','none'], ['葡撻',9,'@@P_c_snack@@','none'] ]},
  { id:'cool', n:'至「Cool」冰冰', img:'@@P_c_cool@@', items:[ ['粒粒紅豆冰',22,'@@P_c_cool@@','none'], ['楊枝甘露冰 (增量)',31,'@@P_c_cool@@','none'], ['鴨屎香香水檸檬茶',31,'@@P_c_colddrink@@','none'], ['椰青咖啡',24,'@@P_c_cool@@','none'] ]},
  { id:'cold', n:'凍飲', img:'@@P_c_colddrink@@', items:[ ['凍奶茶',18], ['凍意式風味咖啡',18], ['凍黑咖啡',18], ['凍鴛鴦',18], ['凍阿華田',18], ['凍檸檬茶',18], ['凍檸檬水',18] ].map(x => [...x, '@@P_c_colddrink@@', 'none']) },
  { id:'hot', n:'熱飲', img:'@@P_c_colddrink@@', items:[ ['熱奶茶',15], ['熱意式風味咖啡',17], ['熱黑咖啡',17], ['熱鴛鴦',15], ['熱阿華田',15], ['熱檸檬茶',15], ['熱檸檬水',15] ].map(x => [...x, '@@P_c_colddrink@@', 'none']) }
].map(c => ({ ...c, items: c.items.map(([n, p, img, g]) => ({ n, p, img, g })) }));

/* ---------- option groups ---------- */
const DR = (hot, cold, soda, sp, soup) => [
  { n:'熱飲', o:[['熱奶茶',hot],['熱咖啡',hot],['熱鴛鴦',hot],['熱檸檬茶',hot],['熱阿華田',hot],['熱檸檬水',hot]] },
  { n:'冷飲', o:[['凍奶茶',cold],['凍咖啡',cold],['凍黑咖啡',cold],['凍鴛鴦',cold],['凍檸檬茶',cold],['凍阿華田',cold],['凍檸檬水',cold]] },
  { n:'汽水', o:[['可口可樂',soda],['可口可樂零系',soda],['雪碧',soda],['忌廉',soda]] },
  { n:'特飲', o:[['粒粒紅豆冰',sp],['鴨屎香香水檸檬茶',sp + 4],['楊枝甘露冰',sp + 4]] },
  { n:'湯', o:[['是日老火湯',soup],['是日西湯',soup]] } ];
const COMBO = ['灼菜 & 是日西湯','灼菜 & 是日糖水','灼菜 & 是日甜品','是日糖水 & 是日西湯','是日糖水 & 是日甜品','是日甜品 & 是日西湯','葡撻 & 是日甜品','葡撻 & 是日糖水','春卷 & 灼菜','春卷 & 是日西湯'].map(n => ['*加配' + n, 11]);
const ADDON = [['*加配香煎雞胸',15],['*加白飯',9],['*加配灼菜',12],['*加配鹹蛋(半隻)',3],['*加配鹹蛋(一隻)',6],['*加芒果啫喱',5],['*加配天婦羅軟殼蟹',18],['*加喳咋',7],['*加配藍莓乳酪',6],['*加配KitKat抹茶脆皮雪糕批',11]];
const dinner = () => new Date().getHours() >= 17;
function groupsFor(it){
  const D = dinner(), G = [];
  if (it.g === 'fit') G.push({ id:'sauce', t:'選汁水口味', min:1, max:1, o:[['番茄忌廉汁',0],['南瓜汁',0]] });
  if (it.g === 'set' || it.g === 'fit') {
    G.push({ id:'drink', t: D ? '晚餐飲轉老火湯/冰' : '湯/熱飲(午)', min:1, max:1, subs: DR(0, 3, 3, 8, 0) });
    G.push({ id:'combo', t:'+$加配優惠', min:0, max:1, o:COMBO });
  }
  if (it.g !== 'none') {
    G.push({ id:'addon', t: D ? '晚市加配' : '跨時段加配', min:0, max:3, o:ADDON, subs:[{ n:'湯', o:[['*加配是日老火湯',12]] }] });
    G.push({ id:'drink2', t: D ? '晚市加配飲品' : '午市加配飲品', min:0, max:1, subs: DR(10, 12, 12, 18, 12) });
  }
  return G;
}
const allOpts = g => [...(g.o || []), ...(g.subs || []).flatMap(s => s.o)];
const optPrice = (g, name) => (allOpts(g).find(o => o[0] === name) || [0, 0])[1];

/* ---------- state ---------- */
let cart = [], oItem = null, oOpen = {}, oSubOpen = {}, oMenuTop = 0, oCatOn = CATS[0].id, oPayForm = { name:'', tel:'', mail:'', rcpt:true, tnc:false, pay:'WeChat Pay' }, oLast = null, oBump = false;
const itemOf = (ci, ii) => CATS[ci].items[ii];
const lineAdd = l => { const it = itemOf(l.ci, l.ii); const gs = groupsFor(it); return Object.entries(l.sel).reduce((s, [gid, arr]) => { const g = gs.find(x => x.id === gid); return s + (g ? arr.reduce((a, n) => a + optPrice(g, n), 0) : 0); }, 0); };
const lineTotal = l => (itemOf(l.ci, l.ii).p + lineAdd(l)) * l.qty;
const cartTotal = () => cart.reduce((s, l) => s + lineTotal(l), 0);
const payTotal = () => Math.max(0, cartTotal() - (window.cpnDisc ? cpnDisc(cartTotal()) : 0));
const cartCount = () => cart.reduce((s, l) => s + l.qty, 0);
const $ = n => `$ ${n}`;
const X = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const CARTI = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5.2 4H2V2h4.6l.9 2H21a1 1 0 0 1 .9 1.4l-3.4 6.6a2 2 0 0 1-1.8 1H8.1l-1 1.8V15H19v2H7a2 2 0 0 1-1.8-3l1.4-2.5L5.2 4z"/></svg>';
const GLOBE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>';

/* ---------- views ---------- */
function menuV(){
  return `<div class="om">
  <div class="ohd"><button class="ob" data-ogo="home">${BACK}</button><span class="sp1"></span>
    <button class="opill" data-ocpn>${t('oCoupon')}</button><button class="oic" data-olang>${GLOBE}</button>
    <button class="oic cartb" data-ogo="oCart">${CARTI}${cartCount() ? `<b>${cartCount()}</b>` : ''}</button></div>
  <div class="ostore"><span class="dine">${PIN}${t('oDine')}</span><span class="addr">${t('oAddr')}</span>${CHEV}</div>
  ${aiBarV()}
  <div class="obody">
    <div class="ocats">${AIM.on ? `<button class="aicat ${oCatOn === 'ai' ? 'on' : ''}" data-ocat="ai"><span class="aitile">${IC_SPARK}</span><span>${t('aiRec')}</span></button>` : ''}${CATS.filter(c => !c.hide).map(c => `<button class="${c.id === oCatOn ? 'on' : ''}" data-ocat="${c.id}"><img src="${c.img}" alt=""><span>${c.n}</span></button>`).join('')}</div>
    <div class="olist">${aiSection()}${CATS.map((c, ci) => c.hide ? '' : `<section data-osec="${c.id}"><h4>${c.n}</h4>${c.items.map((it, ii) =>
      `<div class="oit" data-oit="${ci}-${ii}"><div class="tx"><div>${aiBadge(it)}<b>${it.n}</b>${nutOf(it.n) ? `<span class="kc">${kcalLine(nutOf(it.n))}</span>` : ''}${coLine(it.n)}${aiHint(it)}</div><span class="pr">${$(it.p)}</span></div><button class="add" aria-label="add">${PLUS}</button><img src="${it.img}" alt=""></div>`).join('')}</section>`).join('')}<div class="oend"></div></div>
  </div>
  ${cart.length ? `<div class="ocbar ${oBump || ''}"><button class="obig wimg" data-ogo="oCart"><span class="bimg"><img src="${itemOf(cart[0].ci, cart[0].ii).img}" alt=""><b>${cartCount()}</b></span>${t('oView')}　${$(cartTotal())}</button></div>` : ''}
  ${oItem ? itemV() : ''}${aiPrefOpen ? prefV() : ''}</div>`;
}
/* ---------- options as picture tiles (clear like a fast-food kiosk): you always see what is picked ---------- */
const OPT_IC = [[/番茄|茄/, '🍅'], [/南瓜/, '🎃'], [/鴛鴦|奶茶/, '🧋'], [/黑咖啡|咖啡/, '☕'], [/阿華田/, '🍫'], [/檸檬茶|檸檬水|鴨屎香/, '🍋'],
  [/可樂/, '🥤'], [/雪碧/, '🥤'], [/忌廉/, '🥤'], [/紅豆冰/, '🍧'], [/楊枝甘露|芒果/, '🥭'], [/老火湯/, '🍲'], [/西湯/, '🥣'], [/雞胸/, '🍗'], [/白飯/, '🍚'],
  [/灼菜/, '🥬'], [/糖水/, '🫘'], [/甜品/, '🍮'], [/葡撻/, '🥧'], [/春卷/, '🌯'], [/鹹蛋/, '🥚'], [/軟殼蟹/, '🦀'], [/喳咋/, '🥣'], [/乳酪/, '🫐'], [/雪糕批|KitKat/, '🍦']];
const optIc = n => (OPT_IC.find(([r]) => r.test(n)) || [0, '🍽'])[1];
const optName = n => n.replace(/^\*加配|^\*加/, '').replace(/\s*&\s*/g, ' + ');
const isHot = n => /^熱/.test(n), isCold = n => /^凍/.test(n);
function optTile(g, [n, p]){
  const on = (oItem.sel[g.id] || []).includes(n), combo = n.includes('&');
  const ic = combo ? n.replace(/^\*加配/, '').split('&').map(x => optIc(x)).join('') : optIc(n);
  return `<button class="otile ${on ? 'on' : ''} ${isHot(n) ? 'hot' : isCold(n) ? 'cold' : ''}" data-oopt="${g.id}" data-n="${n}">
    <span class="oi ${combo ? 'two' : ''}">${ic}</span><span class="otn">${optName(n)}</span><span class="otp">${p ? '+' + $(p) : t('oFree')}</span>${on ? '<i class="ock">✓</i>' : ''}</button>`;
}
const OHINT = { sauce:'oHSauce', drink:'oHDrink', combo:'oHCombo', addon:'oHAddon', drink2:'oHDrink2' };
function groupV(g, i, gs){
  const chosen = oItem.sel[g.id] || [], done = g.min ? chosen.length >= g.min : chosen.length > 0;
  const open = oOpen[g.id] != null ? oOpen[g.id] : (g.min ? !done : false);
  const st = g.min ? (done ? `<em class="ok">✓ ${t('oDone2')}</em>` : `<em class="req">${t('oMust2')}</em>`) : `<em class="opt">${tf('oOpt', g.max)}</em>`;
  const all = [...(g.o || []), ...(g.subs || []).flatMap(x => x.o)];
  let body = '';
  if (open) {
    if (g.subs && g.subs.length > 1) {
      const cur = oSubOpen[g.id] || (g.subs.find(x => x.o.some(o => chosen.includes(o[0]))) || g.subs[0]).n, sub = g.subs.find(x => x.n === cur) || g.subs[0];
      body = `<div class="otabs">${g.subs.map(x => `<button class="${x.n === sub.n ? 'on' : ''}" data-osubt="${g.id}" data-n="${x.n}">${x.n}${x.o.some(o => chosen.includes(o[0])) ? ' ✓' : ''}</button>`).join('')}</div>
        <div class="ogrid">${[...(g.o || []), ...sub.o].map(o => optTile(g, o)).join('')}</div>`;
    } else {
      const more = all.length > 6 && !oSubOpen[g.id + ':all'], show = more ? all.slice(0, 6) : all;
      body = `<div class="ogrid">${show.map(o => optTile(g, o)).join('')}</div>${more ? `<button class="omore" data-omore="${g.id}">${tf('oMore', all.length)} ⌄</button>` : ''}`;
    }
  }
  const peek = !open && !chosen.length ? `<span class="opeek">${[...new Set(all.flatMap(o => o[0].replace(/^\*加配/, '').split('&').map(optIc)))].slice(0, 6).map(e => `<i>${e}</i>`).join('')}<b>${tf('oN', all.length)}</b></span>` : '';
  return `<section class="og ${done ? 'ogdone' : ''} ${open ? 'open' : ''}" data-og="${g.id}"><div class="oh" data-otog="${g.id}"><span class="num">${done ? '✓' : i + 1}</span>
    <div class="ht"><span>${g.t}</span><div class="oht">${st}<small>${t(OHINT[g.id] || 'oHAddon')}</small></div>
      ${chosen.length ? `<div class="ochips">${chosen.map(n => `<span>${optIc(n.includes('&') ? n.split('&')[0] : n)} ${optName(n)}${optPrice(g, n) ? ' +' + $(optPrice(g, n)) : ''}</span>`).join('')}</div>` : peek}</div>
    <span class="otg">${open ? t('oFold') : chosen.length ? t('oChange') : t('oPickBtn')}</span></div>${body}</section>`;
}
function itemV(){
  const it = itemOf(oItem.ci, oItem.ii), gs = groupsFor(it), tot = (it.p + lineAdd(oItem)) * oItem.qty;
  return `<div class="odt"><div class="dhd"><button class="ox" data-oclose>${X}</button>
    <div class="dt"><h2>${it.n}</h2><div class="drow"><span class="dp">${$(it.p)}</span><button class="spc" data-onote>${t('oSpecial')}${oItem.note ? ' ✓' : ''}</button></div></div>
    <div class="dimg"><img src="${it.img}" alt=""></div></div>
    <div class="dsc">${(n => nuCard(n) + aiGoalBox(it, n) + (n ? coCard(it) : ''))(nutWith(it.n, oItem.sel, oItem.rice))}${gs.map((g, i) => groupV(g, i, gs)).join('')}
      <div class="oqty"><span>${t('oQty')}</span><button data-oq="-1">−</button><b>${oItem.qty}</b><button data-oq="1">+</button></div><div class="oend2"></div></div>
    <div class="dft">${(() => { const miss = gs.filter(g => g.min && !(oItem.sel[g.id] || []).length); return miss.length ? `<p class="omiss">${t('oStill')}${miss.map(g => g.t).join('、')}</p>` : `<p class="omiss ok">✓ ${t('oAllSet')}</p>`; })()}
      <button class="obig ${gs.some(g => g.min && !(oItem.sel[g.id] || []).length) ? 'dim2' : ''}" data-onext>${t('oNext')}　${$(tot)}</button></div>
    ${oItem.noteOpen ? `<div class="omask"><div class="omod"><h3>${t('oNote')}</h3><textarea placeholder="${t('oNotePh')}" data-onotetx>${oItem.note || ''}</textarea><button class="ook" data-onotesave>${t('oSave')}</button></div></div>` : ''}${oItem.farm ? coFarmV(it) : ''}</div>`;
}
function cartV(){
  if (!cart.length) return `<div class="oc"><div class="ohd2"><button class="ob" data-ogo="menu">${BACK}</button><h3>${t('oCart')}</h3><span class="ob"></span></div>
    <div class="oempty"><p>${t('oEmpty')}</p><button class="obig sm" data-ogo="menu">${t('oGoMenu')}</button></div></div>`;
  return `<div class="oc"><div class="ohd2"><button class="ob" data-ogo="menu">${BACK}</button><h3>${t('oCart')}</h3><span class="ob"></span></div>
  <div class="ocs"><div class="ocard">${cart.map((l, i) => { const it = itemOf(l.ci, l.ii), gs = groupsFor(it);
    return `<div class="cl"><div class="c1"><b>${it.n}</b><span class="bp">${$(it.p)}</span><span class="sp1"></span><b class="lt">${$(lineTotal(l))}</b></div>
      ${l.qty > 1 ? `<div class="c2">× ${l.qty}</div>` : ''}
      ${Object.entries(l.sel).flatMap(([gid, arr]) => arr.map(n => `<div class="c2"><i>1x</i> ${n} ${$(optPrice(gs.find(g => g.id === gid), n))}</div>`)).join('')}
      ${l.rice === 'less' ? `<div class="c2">${riceWord(it.n)}</div>` : ''}
      ${l.note ? `<div class="c2 nt">${t('oNote')}：${l.note}</div>` : ''}
      <div class="c3"><button data-oedit="${i}">✎ ${t('oEdit')}</button><span class="sp1"></span><button class="g" data-odel="${i}">− ${t('oDel')}</button><button data-odup="${i}">+ ${t('oDup')}</button></div></div>`; }).join('')}
    <div class="clr"><button data-oclear>🗑 ${t('oClear')}</button></div></div></div>
  <div class="oft"><p class="disc">${t('oDisc')}</p><div class="tot"><span>${t('oTotal')}</span><span>${$(cartTotal())}</span></div>
    <button class="obig wimg" data-ogo="oPay"><span class="bimg"><img src="${itemOf(cart[0].ci, cart[0].ii).img}" alt=""><b>${cartCount()}</b></span>${t('oPay')}　${$(cartTotal())}</button></div></div>`;
}
function mapSVG(){
  return `<svg viewBox="0 0 320 180" class="omap"><rect width="320" height="180" fill="#F3EEE4"/>
  <g fill="#E8E1D3">${[[10,10,70,40],[100,8,90,45],[210,12,96,40],[12,72,60,48],[150,80,70,40],[240,70,70,50],[20,140,90,36],[130,135,80,40],[230,140,80,36]].map(([x,y,w,h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`).join('')}</g>
  <g stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"><path d="M-10 62 L330 30"/><path d="M-10 128 L330 110"/><path d="M90 -10 L120 190"/><path d="M228 -10 L210 190"/></g>
  <circle cx="160" cy="98" r="22" fill="#F8C64A33"/><path d="M160 72a12 12 0 0 0-12 12c0 9 12 22 12 22s12-13 12-22a12 12 0 0 0-12-12z" fill="#D93A2B"/><circle cx="160" cy="84" r="4.5" fill="#fff"/></svg>`;
}
function payV(){
  const f = oPayForm;
  return `<div class="oc"><div class="ohd2"><button class="ob" data-ogo="oCart">${BACK}</button><h3>${t('oPay')}</h3><span class="ob"></span></div>
  <div class="ocs">
    <div class="ocard ps"><h3><span class="bn">1</span>${t('oS1')}</h3>
      <div class="pi"><span class="pic">🍽</span><div><b>${t('oWhere')}</b><p>${t('oStore')}<br>${t('oAddr')}</p></div></div>
      <div class="pi"><span class="pic">🕒</span><div><b>${t('oWhen')}</b><p>${t('oNow')}</p></div></div>${mapSVG()}</div>
    <div class="ocard ps"><h3><span class="bn">2</span>${t('oS2')}</h3>
      <div class="pi c"><span class="pic">🏷</span><input class="oin" placeholder="${t('oCode')}"></div>
      <button class="pi c rw" data-osoon><span class="pic">🎁</span><b>${t('oReward')}</b><span class="sp1"></span>▸</button>
      ${(() => { const mine = CPN.got.map(cpnOf).filter(c => c && c.type === 'disc'), ap = cpnApplied(cartTotal());
        return `<label class="pi c rw cprow"><span class="pic">🎟</span><b>${t('cpTitle')}</b><span class="sp1"></span><select class="osel" data-ocp>
          ${mine.map(c => { const ok = cartTotal() >= c.min; return `<option value="${c.id}" ${ap && ap.id === c.id ? 'selected' : ''} ${ok ? '' : 'disabled'}>${L2(c.head)} −$${c.off}${ok ? '' : ' · ' + tf('cpNeed', c.min - cartTotal())}</option>`; }).join('')}
          <option value="none" ${ap ? '' : 'selected'}>${t('cpNoUse')}</option></select></label>`; })()}</div>
    <div class="ocard ps"><h3><span class="bn">3</span>${t('oS3')}<span class="sp1"></span>
      <select class="osel" data-of="pay">${['WeChat Pay','AlipayHK','PayMe','Visa / Mastercard','Apple Pay','八達通 Octopus'].map(p => `<option ${p === f.pay ? 'selected' : ''}>${p}</option>`).join('')}</select></h3>
      <label class="fl"><span>${t('oName')} *</span><input data-of="name" value="${f.name}"></label>
      <div class="frow"><label class="fl s"><span>${t('oArea')} *</span><select><option>+852</option><option>+853</option><option>+86</option></select></label>
        <label class="fl"><span>${t('oTel')} *</span><input data-of="tel" inputmode="tel" value="${f.tel}"></label></div>
      <label class="fl"><span>${t('oMail')}</span><input data-of="mail" inputmode="email" value="${f.mail}"></label>
      <label class="ck"><input type="checkbox" data-of="rcpt" ${f.rcpt ? 'checked' : ''}><i></i>${t('oRcpt')}</label></div>
    <div class="oend2"></div></div>
  <div class="oft"><div class="tot s"><span>${t('oSub')}</span><span>${$(cartTotal())}</span></div>
    ${cpnDisc(cartTotal()) ? `<div class="tot s cpoff"><span>${t('cpOff')}</span><span>− ${$(cpnDisc(cartTotal()))}</span></div>` : ''}<div class="tot"><span>${t('oTotal')}</span><span>${$(payTotal())}</span></div>
    <label class="ck"><input type="checkbox" data-of="tnc" ${f.tnc ? 'checked' : ''}><i></i>${t('oAgree')} <u>${t('oTnc')}</u></label>
    <button class="obig" data-oplace>${t('oPlace')}${$(payTotal())}</button></div>
  <div class="omask hide" data-oerr><div class="omod"><p data-oerrtx></p><button class="ook link" data-oerrok>${t('oOK')}</button></div></div></div>`;
}
function doneV(){
  const o = oLast || { no:'—', pick:'—', total:0, lines:[] };
  return `<div class="oc"><div class="ohd2"><span class="ob"></span><h3>${t('oDone')}</h3><span class="ob"></span></div>
  <div class="ocs"><div class="ocard done"><div class="tick">✓</div><h2>${t('oDone')}</h2><p>${t('oDoneP')}</p>
    <div class="pk"><span>${t('oPickNo')}</span><b>${o.pick}</b></div><div class="dl"><span>${t('oNo')}</span><span>${o.no}</span></div>
    ${o.lines.map(l => `<div class="dl"><span>${l.n}${l.qty > 1 ? ' × ' + l.qty : ''}</span><span>${$(l.p)}</span></div>`).join('')}
    ${o.disc ? `<div class="dl"><span>${t('cpOff')}</span><span>− ${$(o.disc)}</span></div>` : ''}    <div class="dl b"><span>${t('oTotal')}</span><span>${$(o.total)}</span></div><p class="demo">${t('oDemo')}</p></div></div>
  <div class="oft"><button class="obig" data-ogo="home">${t('oHome')}</button></div></div>`;
}
const orderViews = { menu: menuV, oCart: cartV, oPay: payV, oDone: doneV };

/* ---------- behaviour ---------- */
function ogo(p){ if (page === 'menu') { const l = app.querySelector('.olist'); if (l) oMenuTop = l.scrollTop; } page = p; oItem = null; renderApp(); applyLangButtons(); }
function orerender(){
  const l = app.querySelector('.olist'), top = l ? l.scrollTop : oMenuTop, d = app.querySelector('.dsc'), dtop = d ? d.scrollTop : 0, ct = app.querySelector('.ocats'), cTop = ct ? ct.scrollTop : 0;
  const c = app.querySelector('.ocs'), ctop = c ? c.scrollTop : 0;
  renderAppInner();
  const l2 = app.querySelector('.olist'); if (l2) l2.scrollTop = top; const d2 = app.querySelector('.dsc'); if (d2) d2.scrollTop = dtop;
  const ct2 = app.querySelector('.ocats'); if (ct2) ct2.scrollTop = cTop; const c2 = app.querySelector('.ocs'); if (c2) c2.scrollTop = ctop;
}
function oErr(msg){ const m = app.querySelector('[data-oerr]'); app.querySelector('[data-oerrtx]').textContent = msg; m.classList.remove('hide'); }
function bindOrder(){
  const q = s => app.querySelector(s), qa = s => app.querySelectorAll(s);
  qa('[data-ogo]').forEach(b => b.onclick = () => ogo(b.dataset.ogo));
  qa('[data-osoon]').forEach(b => b.onclick = () => toast(t('oSoon')));
  qa('[data-ocpn]').forEach(b => b.onclick = () => { const l = app.querySelector('.olist'); if (l) oMenuTop = l.scrollTop; cpFrom = 'menu'; cpTab = 'all'; page = 'cpn'; renderApp(); });
  const ocp = q('[data-ocp]'); if (ocp) ocp.onchange = () => { CPN.use = ocp.value; cpnSave(); orerender(); };
  qa('[data-olang]').forEach(b => b.onclick = () => { LANG = LANG === 'zh' ? 'en' : 'zh'; localStorage.setItem('gtt-lang', LANG); applyLang(); });
  const list = q('.olist');
  if (list) {
    list.scrollTop = oMenuTop;
    const secs = qa('[data-osec]');
    const spy = () => { let cur = secs[0].dataset.osec; secs.forEach(s => { if (s.offsetTop - list.offsetTop - 30 <= list.scrollTop) cur = s.dataset.osec; });
      if (list.scrollTop + list.clientHeight >= list.scrollHeight - 4) cur = secs[secs.length - 1].dataset.osec;
      if (cur !== oCatOn) { oCatOn = cur; qa('[data-ocat]').forEach(b => b.classList.toggle('on', b.dataset.ocat === cur));
        const b = q(`[data-ocat="${cur}"]`), ct = q('.ocats'); if (b && ct && (b.offsetTop < ct.scrollTop || b.offsetTop + b.offsetHeight > ct.scrollTop + ct.clientHeight)) ct.scrollTo({ top: b.offsetTop - 40, behavior:'smooth' }); } };
    list.onscroll = spy;
    qa('[data-ocat]').forEach(b => b.onclick = () => { const s = q(`[data-osec="${b.dataset.ocat}"]`); list.scrollTo({ top: s.offsetTop - list.offsetTop, behavior:'smooth' }); });
    qa('[data-oit]').forEach(r => r.onclick = () => { const [ci, ii] = r.dataset.oit.split('-').map(Number); oMenuTop = list.scrollTop;
      const it = itemOf(ci, ii), less = (r.hasAttribute('data-oless') || (AIM.on && AIM.carb) || (AIM.on && !!r.querySelector('.ahl'))) && hasRice(it.n);
      oItem = { ci, ii, sel:{}, qty:1, note:'', rice: less ? 'less' : 'normal' }; oOpen = {}; oSubOpen = {}; orerender(); });
  }
  if (oItem) {
    const it = itemOf(oItem.ci, oItem.ii), gs = groupsFor(it);
    q('[data-oclose]').onclick = () => { oItem = null; orerender(); };
    const isOpen = g => { const ch = oItem.sel[g.id] || []; return oOpen[g.id] != null ? oOpen[g.id] : (g.min ? ch.length < g.min : false); };
    qa('[data-otog]').forEach(h => h.onclick = () => { const g = gs.find(x => x.id === h.dataset.otog); oOpen[g.id] = !isOpen(g); orerender(); });
    qa('[data-osubt]').forEach(h => h.onclick = () => { oSubOpen[h.dataset.osubt] = h.dataset.n; orerender(); });
    qa('[data-omore]').forEach(h => h.onclick = () => { oSubOpen[h.dataset.omore + ':all'] = true; orerender(); });
    qa('[data-oopt]').forEach(b => b.onclick = () => { const g = gs.find(x => x.id === b.dataset.oopt), n = b.dataset.n, cur = oItem.sel[g.id] || [];
      let picked = false;
      if (cur.includes(n)) oItem.sel[g.id] = cur.filter(x => x !== n);
      else if (g.max === 1) { oItem.sel[g.id] = [n]; picked = true; }
      else if (cur.length >= g.max) { toast(tf('oUpTo', g.min, g.max)); return; }
      else { oItem.sel[g.id] = [...cur, n]; picked = true; }
      if (!oItem.sel[g.id].length) delete oItem.sel[g.id];
      /* single choice picked: fold this step and open the next one still waiting, like a kiosk */
      if (picked && g.max === 1) { oOpen[g.id] = false; const nx = gs.slice(gs.indexOf(g) + 1).find(x => x.min && !(oItem.sel[x.id] || []).length);
        orerender(); const el = q(`[data-og="${(nx || g).id}"]`), sc = q('.dsc'); if (el && sc) sc.scrollTo({ top: el.offsetTop - sc.offsetTop - 8, behavior:'smooth' }); return; }
      orerender(); });
    qa('[data-oq]').forEach(b => b.onclick = () => { oItem.qty = Math.max(1, oItem.qty + Number(b.dataset.oq)); orerender(); });
    q('[data-onote]').onclick = () => { oItem.noteOpen = true; orerender(); };
    const cf = q('[data-cofarm]'); if (cf) cf.onclick = () => { oItem.farm = true; orerender(); };
    const cx = q('[data-cofarmx]'); if (cx) cx.onclick = () => { oItem.farm = false; orerender(); };
    qa('[data-arice]').forEach(b => b.onclick = () => { oItem.rice = b.dataset.arice; orerender(); });
    const ns = q('[data-onotesave]'); if (ns) ns.onclick = () => { oItem.note = q('[data-onotetx]').value.trim(); oItem.noteOpen = false; orerender(); };
    q('[data-onext]').onclick = () => {
      const miss = gs.find(g => g.min && !(oItem.sel[g.id] || []).length);
      if (miss) { oOpen[miss.id] = true; orerender(); const s = q(`[data-og="${miss.id}"]`); q('.dsc').scrollTo({ top: s.offsetTop - q('.dsc').offsetTop, behavior:'smooth' });
        s.classList.add('flash'); toast(t('oNeed') + miss.t); return; }
      const line = { ci: oItem.ci, ii: oItem.ii, sel: JSON.parse(JSON.stringify(oItem.sel)), qty: oItem.qty, note: oItem.note, rice: oItem.rice || 'normal' };
      if (window.aiOnAdd) aiOnAdd(line);
      const was0 = !cart.length;
      if (oItem.edit != null) cart[oItem.edit] = line; else cart.push(line);
      const wasEdit = oItem.edit != null; oItem = null;
      if (wasEdit) { page = 'oCart'; renderApp(); } else { oBump = was0 ? 'in' : 'bump'; orerender(); oBump = false; } };
  }
  qa('[data-oedit]').forEach(b => b.onclick = () => { const i = +b.dataset.oedit, l = cart[i]; page = 'menu'; renderApp();
    oItem = { ...JSON.parse(JSON.stringify(l)), edit: i }; oOpen = {}; oSubOpen = {}; orerender(); });
  qa('[data-odel]').forEach(b => b.onclick = () => { const i = +b.dataset.odel; if (cart[i].qty > 1) cart[i].qty--; else cart.splice(i, 1); orerender(); });
  qa('[data-odup]').forEach(b => b.onclick = () => { cart[+b.dataset.odup].qty++; orerender(); });
  const clr = q('[data-oclear]'); if (clr) clr.onclick = () => { cart = []; orerender(); };
  qa('[data-of]').forEach(el => el.onchange = el.oninput = () => { oPayForm[el.dataset.of] = el.type === 'checkbox' ? el.checked : el.value; });
  const ok = q('[data-oerrok]'); if (ok) ok.onclick = () => q('[data-oerr]').classList.add('hide');
  bindAI();
  const pl = q('[data-oplace]'); if (pl) pl.onclick = () => { const f = oPayForm;
    if (!f.name.trim()) return oErr(t('eName'));
    if (!/^\d{8}$/.test(f.tel.replace(/\s/g, ''))) return oErr(t('eTel'));
    if ((f.rcpt || f.mail) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.mail.trim())) return oErr(t('eMail'));
    if (!f.tnc) return oErr(t('eTnc'));
    const usedCp = cpnApplied(cartTotal());
    oLast = { no: 'CDC' + Date.now().toString().slice(-8), pick: String(100 + Math.floor(Math.random() * 900)), total: payTotal(), disc: cartTotal() - payTotal(),
      lines: cart.map(l => ({ n: itemOf(l.ci, l.ii).n, qty: l.qty, p: lineTotal(l) })) };
    if (window.aiOnOrder) aiOnOrder(cart);
    if (window.mgrRecord) mgrRecord({ t: Date.now(), pick: oLast.pick, total: oLast.total, ai: !!(typeof AIM !== 'undefined' && AIM.on), lines: cart.map(l => ({ n: itemOf(l.ci, l.ii).n, qty: l.qty, p: lineTotal(l), rice: l.rice || 'normal' })) });
    if (usedCp) { CPN.got = CPN.got.filter(x => x !== usedCp.id); CPN.use = null; cpnSave(); }
    cart.forEach(l => { const cp = itemOf(l.ci, l.ii).cp; if (cp) { CPN.got = CPN.got.filter(x => x !== cp); cpnSave(); } });
    cart = []; page = 'oDone'; renderApp(); };
}
