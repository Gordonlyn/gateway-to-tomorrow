/* ================= FOOD TRANSPARENCY: carbon footprint layer, an extension of Smart Nutrition =================
   Built on the same recipes as the nutrition layer (DISH_N / OPT_N / optParts in nutrition.js), so less rice and extras
   change the footprint in the same tap as the calories. No new home entry: it lives in the menu list and the item page.

   PROTOTYPE ESTIMATE ONLY. Emission factors are global averages per kg of food product (Poore & Nemecek 2018, Science,
   as published by Our World in Data), not Café de Coral's own supply-chain data. Rules used:
   - footprint = grams in the recipe × factor per kg; cooked rice and noodles are converted back to dry weight
     (rice ÷ 2.5, noodles ÷ 2.2); meat portions are not adjusted for cooking loss;
   - mixed items (sauces, fried rice, desserts, drinks) use a simple share of their main ingredients;
   - covers land use, farming, processing, transport, packaging and retail; excludes in-store cooking, waste and delivery.
   Suppliers and origins are not invented: every supplier is "Pending Verification"; an origin is shown only where the
   menu name itself states it (e.g. "美國穀飼牛" = US grain-fed beef). */
Object.assign(TXT.zh, { coT:'環境足跡', coEst:'Prototype Estimate · 原型估算', coPer:'每份預計碳排放', coRef:'對照餐', coRefN:'一哥焗豬扒飯餐（標準份量，不含飲品及加配）',
  coLess:'比對照餐少', coMore:'比對照餐多', coSame:'與對照餐相若', coIsRef:'此餐即為對照餐', coInc:'已計入：', coIncR:'少飯', coIncO:'所選飲品及加配', coYours:'你揀嘅', coX:n => `（約 ${n} 倍）`, coSrc:'查看食材來源', coFarm:'From Farm to Plate',
  coFarmT:'由農場到餐桌', coMain:'主要食材', coSup:'供應商', coOrg:'產地', coPend:'待核實 Pending Verification', coMenuSaid:'（餐牌標示）', coShare:'碳排貢獻',
  coMix:'碳排放構成', coHow:'計算方法', coThis:'今餐', coNone:'暫未有碳足跡資料', coBack:'返回',
  coM1:'碳排放 = 每樣食材份量（克）× 該類食物每公斤平均碳排放系數。',
  coM2:'系數來源：Poore & Nemecek (2018), Science，經 Our World in Data 整理之全球平均值；未按大家樂實際產地及供應商調整，實際數值可能有明顯差異。',
  coM3:'白飯、炒飯按熟重 ÷2.5 換算成生米，麵類 ÷2.2；肉類未調整烹調失重。醬汁、甜品、飲品按主要材料比例粗略估算。',
  coM4:'範圍：耕種／養殖、土地用途、加工、運輸、包裝及零售；未計門店烹調能源、廚餘及外送。',
  coM5:'對照餐固定為一哥焗豬扒飯餐（標準份量，不含飲品及加配），方便比較不同選擇。',
  coM6:'供應商及產地資料有待大家樂提供後核實；除餐牌名稱已標示嘅產地外，一律顯示「待核實」，不作推斷。',
  cB:'牛肉', cP:'豬肉', cC:'禽肉', cL:'羊肉', cF:'魚及海產', cE:'蛋及奶類', cR:'米飯及麵', cV:'蔬果及豆類', cS:'醬汁及油', cD:'飲品及甜品' });
Object.assign(TXT.en, { coT:'Environmental Footprint', coEst:'Prototype Estimate', coPer:'Estimated emissions per meal', coRef:'Reference meal', coRefN:'Baked Pork Chop Rice (standard portion, no drink or extras)',
  coLess:'less than the reference meal', coMore:'more than the reference meal', coSame:'About the same as the reference meal', coIsRef:'This is the reference meal', coInc:'Includes: ', coIncR:'less rice', coIncO:'the drink and extras you picked', coYours:'your pick', coX:n => ` (about ${n}×)`, coSrc:'See where the ingredients come from', coFarm:'From Farm to Plate',
  coFarmT:'From Farm to Plate', coMain:'Main ingredients', coSup:'Supplier', coOrg:'Origin', coPend:'Pending Verification', coMenuSaid:' (as stated on the menu)', coShare:'Share of emissions',
  coMix:'Where the emissions come from', coHow:'How we calculate it', coThis:'This meal', coNone:'No footprint data yet', coBack:'Back',
  coM1:'Emissions = grams of each ingredient × the average emissions per kg for that type of food.',
  coM2:'Factors: Poore & Nemecek (2018), Science, global averages as published by Our World in Data. They are not adjusted for Café de Coral’s actual origins or suppliers, so real values may differ a lot.',
  coM3:'Cooked rice is converted to dry rice (÷ 2.5) and noodles ÷ 2.2; meat is not adjusted for cooking loss. Sauces, desserts and drinks are rough estimates from their main ingredients.',
  coM4:'Scope: farming, land use, processing, transport, packaging and retail. In-store cooking energy, food waste and delivery are not included.',
  coM5:'The reference meal is fixed as Baked Pork Chop Rice (standard portion, no drink or extras), so different choices can be compared.',
  coM6:'Supplier and origin data are pending verification with Café de Coral. Only origins already stated in a menu name are shown; nothing else is assumed.',
  cB:'Beef', cP:'Pork', cC:'Poultry', cL:'Lamb', cF:'Fish & seafood', cE:'Eggs & dairy', cR:'Rice & noodles', cV:'Veg, fruit & beans', cS:'Sauces & oil', cD:'Drinks & desserts' });

/* emission groups for the chart (soft greens and earth tones) */
const CO_CAT = { B:'#8C5A3C', L:'#A87952', P:'#C98B6B', C:'#E0B07A', F:'#6F9FA8', E:'#E8CB7D', R:'#B9C99A', V:'#7FAF7B', S:'#A9BFA2', D:'#D7DCC8' };
/* kg CO2e per kg as it sits in the recipe, group, zh name, en name */
const ING_C = {
  rice:[1.8,'R','白飯','Steamed rice'], fried_rice_egg:[2.1,'R','蛋炒飯','Egg fried rice'], red_fried_rice:[2.0,'R','紅米炒飯','Red rice fried rice'], soba:[0.7,'R','蕎麥麵','Soba noodles'],
  pork_chop:[12.3,'P','豬扒','Pork chop'], tomato_sauce_baked:[1.6,'S','焗飯茄汁','Baked tomato sauce'], pepper_sauce:[1.8,'S','黑椒汁','Black pepper sauce'], curry_sauce:[2.0,'S','咖喱汁','Curry sauce'],
  cheese:[23.9,'E','芝士','Cheese'], fried_egg:[5.0,'E','煎蛋','Fried egg'], eel:[13.6,'F','鰻魚','Eel'], chicken_thigh:[9.9,'C','雞扒','Chicken thigh'], teriyaki:[1.5,'S','和風汁','Teriyaki sauce'],
  beef_brisket:[99.5,'B','牛筋腩','Beef brisket'], potato:[0.46,'V','薯仔','Potato'], char_siu:[11.5,'P','叉燒','BBQ pork'], soy_chicken:[9.9,'C','豉油雞','Soy sauce chicken'],
  roast_duck:[9.9,'C','燒鴨','Roast duck'], hainan_chicken:[9.9,'C','海南雞','Hainan chicken'], sand_ginger_chicken:[9.9,'C','沙薑雞','Sand ginger chicken'], ginger_oil:[3.8,'S','薑蓉油','Ginger oil'],
  sweet_soy:[1.5,'S','甜豉油','Sweet soy sauce'], veg:[0.53,'V','時菜','Greens'], fish_fried:[9.8,'F','魚塊','Fish fillet'], egg_corn_sauce:[2.5,'E','滑蛋粟米汁','Egg & corn sauce'],
  pork_patty:[11.0,'P','肉餅','Pork patty'], preserved_veg:[0.6,'V','梅菜','Preserved greens'], eggplant_braised:[1.0,'V','魚香茄子','Braised eggplant'], minced_pork:[12.3,'P','免治豬肉','Minced pork'],
  tomato_sauce_cn:[1.5,'S','鮮茄汁','Tomato sauce'], chicken_breast:[9.9,'C','雞胸','Chicken breast'], egg:[4.7,'E','烚蛋','Boiled egg'], sweet_potato:[0.43,'V','甜薯','Sweet potato'],
  mixed_veg:[0.53,'V','雜菜','Mixed vegetables'], mackerel:[13.6,'F','鯖魚柳','Mackerel fillet'], atka_mackerel:[13.6,'F','花魚柳','Atka mackerel fillet'], dumpling:[5.0,'P','鮮肉餃','Pork dumplings'],
  dashi:[0.2,'S','鰹魚湯','Bonito broth'], mushroom:[0.53,'V','菌菇','Mushrooms'], corn:[1.7,'V','粟米','Corn'], pineapple:[1.05,'V','菠蘿','Pineapple'], tomato:[2.1,'V','番茄','Tomato'],
  broth_pork:[0.8,'P','豬骨湯','Pork bone broth'], broth_chicken:[0.6,'C','雞湯','Chicken broth'], beef_slice:[99.5,'B','牛肉片','Sliced beef'], beef_lean:[99.5,'B','滑牛','Tender beef'],
  pork_slice:[12.3,'P','豚肉片','Sliced pork'], veg_platter:[0.53,'V','雜菜拼盤','Vegetable platter'], tofu:[3.2,'V','豆腐','Tofu'], veg_shark_soup:[1.0,'V','素翅羹','Vegetarian shark-fin soup'],
  lap_cheong:[11.0,'P','臘腸','Chinese sausage'], spare_ribs:[12.3,'P','排骨','Spare ribs'], lamb_stew:[32.0,'L','羊腩','Lamb brisket'], beancurd_stick:[3.5,'V','枝竹','Beancurd sticks'],
  red_bean_soup:[0.8,'D','紅豆沙','Red bean soup'], old_fire_soup:[0.8,'D','老火湯','Slow-cooked soup'], western_soup:[1.2,'D','西湯','Western soup'], dessert_day:[1.5,'D','是日甜品','Dessert of the day'],
  egg_tart:[4.0,'D','葡撻','Egg tart'], spring_roll:[2.5,'D','春卷','Spring roll'], salted_egg:[4.7,'E','鹹蛋','Salted egg'], mango_jelly:[1.2,'D','芒果啫喱','Mango jelly'],
  crab_tempura:[16.0,'F','天婦羅軟殼蟹','Soft-shell crab tempura'], chacha:[1.0,'D','喳咋','Cha cha'], blueberry_yogurt:[2.8,'E','藍莓乳酪','Blueberry yoghurt'], kitkat_pie:[6.0,'D','KitKat 雪糕批','KitKat ice-cream bar'],
  sauce_tomato_cream:[3.0,'S','番茄忌廉汁','Tomato cream sauce'], sauce_pumpkin:[0.8,'S','南瓜汁','Pumpkin sauce'],
  milk_tea:[1.0,'D','奶茶','Milk tea'], coffee_hk:[1.0,'D','咖啡','Coffee'], black_coffee:[0.5,'D','黑咖啡','Black coffee'], yuenyeung:[1.0,'D','鴛鴦','Yuenyeung'], lemon_tea:[0.3,'D','檸檬茶','Lemon tea'],
  ovaltine:[1.3,'D','阿華田','Ovaltine'], lemon_water:[0.2,'D','檸檬水','Lemon water'], coke:[0.35,'D','可樂','Cola'], coke_zero:[0.25,'D','零系可樂','Cola zero'], sprite:[0.35,'D','雪碧','Sprite'],
  cream_soda:[0.35,'D','忌廉','Cream soda'], red_bean_ice:[1.2,'D','紅豆冰','Red bean ice'], yeung_chi:[1.5,'D','楊枝甘露','Mango pomelo sago'], duck_lemon_tea:[0.3,'D','香水檸檬茶','Lemon tea'],
  coconut_coffee:[1.0,'D','椰青咖啡','Coconut coffee']
};
/* origins only where the menu name says so; everything else stays Pending Verification */
const coOrigin = (dish, ing) => /美國/.test(dish) && /^beef_/.test(ing) ? (LANG === 'zh' ? '美國' : 'United States') : '';

function coCalc(dish, sel, rice){
  const base = DISH_N[dish]; if (!base) return null;
  const L = base.map(([n, g]) => [n, rice === 'less' && RICE_PART.includes(n) ? g * 0.6 : g, 'dish']); const less = rice === 'less' && base.some(([n]) => RICE_PART.includes(n)); let opt = false;
  Object.values(sel || {}).forEach(arr => arr.forEach(o => { const p = optParts(o); if (p) { p.forEach(([n, g]) => L.push([n, g, 'opt'])); opt = true; } }));
  const rows = []; L.forEach(([n, g, from]) => { const f = ING_C[n]; if (!f) return; const r = rows.find(x => x.n === n); const kg = f[0] * g / 1000;
    if (r) { r.g += g; r.kg += kg; } else rows.push({ n, g, kg, cat: f[1], from }); });
  const kg = rows.reduce((s, r) => s + r.kg, 0); rows.sort((a, b) => b.kg - a.kg);
  return { kg, rows, extra: less || opt, less, opt, dish };
}
const CO_REF = () => coCalc('一哥焗豬扒飯餐', {}, 'normal');
const coFmt = kg => (kg >= 10 ? kg.toFixed(0) : kg >= 1 ? kg.toFixed(1) : kg.toFixed(2)) + ' kg';
const co2Of = name => { const c = coCalc(name, {}, 'normal'); return c ? c.kg : null; };
const LEAF = '<svg class="leaf" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>';
/* menu list: one quiet line under the calories */
const coIncV = c => c.extra ? `<p class="coinc">${t('coInc')}${[c.less && (LANG === 'zh' ? riceWord(c.dish) : t('coIncR')), c.opt && t('coIncO')].filter(Boolean).join(LANG === 'zh' ? '、' : ', ')}</p>` : '';
const coLine = name => { const k = co2Of(name); return k == null ? '' : `<span class="co2">${LEAF}${coFmt(k)} CO₂e</span>`; };

/* item page card, right under nutrition (and the rice switch) */
function coCard(it){
  const c = coCalc(it.n, oItem.sel, oItem.rice);
  if (!c) return `<div class="cocard"><div class="coh">${LEAF}<b>${t('coT')}</b></div><p class="cono">${t('coNone')}</p></div>`;
  const ref = CO_REF(), d = c.kg - ref.kg, pct = Math.round(Math.abs(d) / ref.kg * 100), isRef = it.n === '一哥焗豬扒飯餐' && !c.extra;
  const max = Math.max(c.kg, ref.kg), w = v => Math.max(3, Math.round(v / max * 100));
  const cmp = isRef ? t('coIsRef') : pct < 3 ? t('coSame') : LANG === 'zh' ? `${d < 0 ? t('coLess') : t('coMore')} ${coFmt(Math.abs(d))}${c.kg / ref.kg >= 2 ? tf('coX', (c.kg / ref.kg).toFixed(1)) : `（${d < 0 ? '−' : '+'}${pct}%）`}` : `${coFmt(Math.abs(d))} ${d < 0 ? t('coLess') : t('coMore')}${c.kg / ref.kg >= 2 ? tf('coX', (c.kg / ref.kg).toFixed(1)) : ` (${d < 0 ? '−' : '+'}${pct}%)`}`;
  return `<div class="cocard"><div class="coh">${LEAF}<b>${t('coT')}</b><span class="coest">${t('coEst')}</span></div>
    <div class="cobig"><b>${coFmt(c.kg).replace(' kg', '')}</b><span>kg CO₂e</span><em>${t('coPer')}</em></div>
    <div class="cocmp ${isRef || pct < 3 ? '' : d < 0 ? 'lo' : 'hi'}">${cmp}</div>
    <div class="cobars"><div><span>${t('coThis')}</span><i><s style="width:${w(c.kg)}%"></s></i><em>${coFmt(c.kg)}</em></div>
      <div class="ref"><span>${t('coRef')}</span><i><s style="width:${w(ref.kg)}%"></s></i><em>${coFmt(ref.kg)}</em></div></div>
    <p class="coref">${t('coRef')}${LANG === 'zh' ? '：' : ': '}${t('coRefN')}</p>${coIncV(c)}
    <button class="cogo" data-cofarm>${t('coSrc')} · ${t('coFarm')}<span>›</span></button></div>`;
}

/* donut of emission groups */
function coDonut(c){
  const G = {}; c.rows.forEach(r => G[r.cat] = (G[r.cat] || 0) + r.kg);
  const L = Object.entries(G).sort((a, b) => b[1] - a[1]), R = 42, C = 2 * Math.PI * R; let off = 0;
  const arcs = L.map(([k, v]) => { const len = v / c.kg * C, s = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${CO_CAT[k]}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`; off += len; return s; }).join('');
  return `<div class="codo"><svg viewBox="0 0 120 120"><g transform="rotate(-90 60 60)">${arcs}</g><text x="60" y="57" text-anchor="middle">${coFmt(c.kg).replace(' kg', '')}</text><text x="60" y="73" text-anchor="middle" class="u">kg CO₂e</text></svg>
    <ul>${L.map(([k, v]) => `<li><i style="background:${CO_CAT[k]}"></i>${t('c' + k)}<b>${Math.round(v / c.kg * 100)}%</b></li>`).join('')}</ul></div>`;
}
/* From Farm to Plate page */
function coFarmV(it){
  const c = coCalc(it.n, oItem.sel, oItem.rice); if (!c) return '';
  const nm = LANG === 'en' && typeof AI_EN !== 'undefined' && AI_EN[it.n] ? AI_EN[it.n] : it.n;
  const rows = c.rows.map(r => { const f = ING_C[r.n], pc = r.kg / c.kg * 100, o = coOrigin(it.n, r.n);
    return `<div class="cofr"><div class="cof1"><i style="background:${CO_CAT[r.cat]}"></i><b>${LANG === 'zh' ? f[2] : f[3]}</b><span>${Math.round(r.g)} g</span>${r.from === 'opt' ? `<u>${t('coYours')}</u>` : ''}<em>${coFmt(r.kg)}</em></div>
      <div class="cobar2"><s style="width:${Math.max(2, pc).toFixed(1)}%;background:${CO_CAT[r.cat]}"></s><small>${pc < 1 ? '<1' : Math.round(pc)}%</small></div>
      <dl><dt>${t('coSup')}</dt><dd class="pend">${t('coPend')}</dd><dt>${t('coOrg')}</dt><dd class="${o ? '' : 'pend'}">${o ? o + t('coMenuSaid') : t('coPend')}</dd></dl></div>`; }).join('');
  return `<div class="cofarm"><div class="cfhd"><button class="ob" data-cofarmx aria-label="${t('coBack')}">${BACK}</button><div><small>${t('coFarm')}</small><b>${LANG === 'zh' ? t('coFarmT') : nm}</b></div></div>
    <div class="cfsc"><div class="cftop">${LANG === 'zh' ? `<p class="cfdish">${it.n}</p>` : ''}<span class="coest">${t('coEst')}</span>${coIncV(c)}</div>
      <section><h4>${t('coMix')}</h4>${coDonut(c)}</section>
      <section><h4>${t('coMain')}<span>${t('coShare')}</span></h4>${rows}</section>
      <section class="cfhow"><h4>${t('coHow')}</h4><ol>${['coM1', 'coM2', 'coM3', 'coM4', 'coM5', 'coM6'].map(k => `<li>${t(k)}</li>`).join('')}</ol></section></div></div>`;
}
