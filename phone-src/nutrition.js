/* ================= NUTRITION LAYER: one pre-built database for menu, item page, AI Nutrition, DIY (and FitGo later) =================
   No AI call at order time. Every value below is a PROTOTYPE ESTIMATE: ingredient values per 100 g are typical figures for
   comparable foods (USDA FoodData Central style), multiplied by the team's portion assumptions. None of it is official CDC data.
   A dish without a recipe here simply shows no nutrition (fields left empty rather than guessed). */
Object.assign(TXT.zh, { nuT:'營養資訊', nuPer:'每份', nuK:'熱量', nuP:'蛋白質', nuC:'碳水', nuF:'脂肪', nuAbout:'約', nuInc:'已計入所選醬汁、飲品及加配',
  nuEst:'原型估算，非官方營養數據', nuNone:'暫未有營養資料', nuOff:'官方數據' });
Object.assign(TXT.en, { nuT:'Nutrition', nuPer:'per serving', nuK:'Energy', nuP:'Protein', nuC:'Carbs', nuF:'Fat', nuAbout:'approx.', nuInc:'Includes the sauce, drink and extras you picked',
  nuEst:'Prototype estimate, not official nutrition data', nuNone:'No nutrition data yet', nuOff:'Official data' });

/* ingredient values per 100 g (or 100 ml): [kcal, protein g, carbs g, fat g] */
const ING_N = {
  rice:[130,2.7,28.2,0.3], fried_rice_egg:[174,4.5,25,6], red_fried_rice:[160,3.5,24,5.5], soba:[99,5.1,21.4,0.1],
  pork_chop:[260,24,6,16], tomato_sauce_baked:[80,1.5,10,3.5], pepper_sauce:[100,1.5,12,5], curry_sauce:[120,1.5,9,9], cheese:[300,22,2,22], fried_egg:[196,13.6,0.8,15],
  eel:[236,23.6,0,15], chicken_thigh:[209,26,0,10.9], teriyaki:[89,5.9,15.6,0], beef_brisket:[220,22,2,14], potato:[77,2,17,0.1],
  char_siu:[270,25,13,13], soy_chicken:[230,24,3,14], roast_duck:[337,19,0,28], hainan_chicken:[215,23,0,13.5], sand_ginger_chicken:[215,23,1,13.5],
  ginger_oil:[400,0.5,3,43], sweet_soy:[120,2,25,0], veg:[40,2.5,5,1.5], fish_fried:[230,15,15,12], egg_corn_sauce:[120,6,8,7],
  pork_patty:[250,17,4,19], preserved_veg:[30,2,5,0.5], eggplant_braised:[130,1.5,9,10], minced_pork:[263,17,0,21], tomato_sauce_cn:[60,1,8,2.5],
  chicken_breast:[165,31,0,3.6], egg:[155,13,1.1,10.6], sweet_potato:[86,1.6,20,0.1], mixed_veg:[35,2,7,0.3], mackerel:[262,24,0,17.8], atka_mackerel:[195,24,0,10.5],
  dumpling:[200,9,24,8], dashi:[10,1.5,0.5,0.1], mushroom:[22,3,3.3,0.3], corn:[96,3.4,21,1.5], pineapple:[50,0.5,13,0.1], tomato:[18,0.9,3.9,0.2],
  broth_pork:[25,2,0.5,1.8], broth_chicken:[20,2,0.5,1.2], beef_slice:[330,17,0,29], beef_lean:[200,26,0,10], pork_slice:[250,18,0,19], veg_platter:[30,2,5,0.4], tofu:[76,8,1.9,4.8],
  veg_shark_soup:[55,1.5,8,1.8], lap_cheong:[420,15,13,35], spare_ribs:[280,18,3,22], lamb_stew:[250,17,3,19], beancurd_stick:[450,45,10,25],
  red_bean_soup:[90,3,18,0.4], old_fire_soup:[25,2.5,1,1], western_soup:[45,1.5,6,1.5], dessert_day:[100,1,22,1], egg_tart:[290,5,32,16], spring_roll:[230,4,22,14],
  salted_egg:[185,14,1.4,14], mango_jelly:[70,0,17,0], crab_tempura:[260,11,18,16], chacha:[90,2.5,16,1.8], blueberry_yogurt:[95,3.5,15,2.5], kitkat_pie:[300,4,32,18],
  sauce_tomato_cream:[110,1.5,8,8], sauce_pumpkin:[75,1,10,3.5],
  milk_tea:[50,1.3,7,1.8], coffee_hk:[45,1,7,1.5], black_coffee:[2,0.1,0,0], yuenyeung:[48,1.2,7,1.7], lemon_tea:[32,0,8,0], ovaltine:[70,2,12,1.5], lemon_water:[28,0,7,0],
  coke:[42,0,10.6,0], coke_zero:[0.3,0,0,0], sprite:[40,0,10,0], cream_soda:[45,0,11,0], red_bean_ice:[75,1.5,14,1.5], yeung_chi:[70,0.8,12,2.3], duck_lemon_tea:[30,0,7.5,0], coconut_coffee:[40,0.5,7,1.2]
};
const R_ = (n, g) => [n, g];
/* dish recipes: ingredient × grams per serving (team portion assumptions) */
const DISH_N = {
  '豬骨湯雙份美國穀飼牛鍋':[R_('broth_pork',200),R_('beef_slice',200),R_('veg_platter',200),R_('tofu',60)],
  '豬骨湯豚肉鍋':[R_('broth_pork',200),R_('pork_slice',120),R_('veg_platter',200),R_('tofu',60)],
  '豬骨湯美國穀飼牛．豚肉鍋':[R_('broth_pork',200),R_('beef_slice',100),R_('pork_slice',80),R_('veg_platter',200),R_('tofu',60)],
  '豬骨湯2人美國穀飼牛分享鍋':[R_('broth_pork',400),R_('beef_slice',360),R_('veg_platter',400),R_('tofu',120)],
  '豬骨湯美國穀飼牛．滑牛鍋':[R_('broth_pork',200),R_('beef_slice',100),R_('beef_lean',100),R_('veg_platter',200),R_('tofu',60)],
  '三黃雞姬松茸湯豚肉鍋':[R_('broth_chicken',200),R_('pork_slice',120),R_('mushroom',80),R_('veg_platter',200),R_('tofu',60)],
  '砂鍋紅燒素翅':[R_('veg_shark_soup',350)], '砂鍋紅燒素翅．白飯套餐':[R_('veg_shark_soup',350),R_('rice',250)],
  '焦招積臘味煲仔飯':[R_('rice',300),R_('lap_cheong',60),R_('sweet_soy',20),R_('veg',50)], '焦招積排骨煲仔飯':[R_('rice',300),R_('spare_ribs',120),R_('sweet_soy',20),R_('veg',50)],
  '古法枝竹羊腩煲．白飯':[R_('lamb_stew',250),R_('beancurd_stick',40),R_('rice',250)],
  '一哥焗豬扒飯餐':[R_('fried_rice_egg',280),R_('pork_chop',130),R_('tomato_sauce_baked',150)],
  '煎蛋芝味厚切一哥焗豬扒飯餐':[R_('fried_rice_egg',280),R_('pork_chop',160),R_('tomato_sauce_baked',150),R_('cheese',30),R_('fried_egg',50)],
  '和風汁鰻魚雞扒焗飯餐':[R_('fried_rice_egg',280),R_('eel',60),R_('chicken_thigh',120),R_('teriyaki',40)],
  '咖喱牛筋腩飯餐':[R_('rice',250),R_('beef_brisket',130),R_('curry_sauce',150),R_('potato',60)],
  '咖喱豬扒飯餐':[R_('rice',250),R_('pork_chop',120),R_('curry_sauce',150),R_('potato',60)],
  '叉燒飯餐':[R_('rice',250),R_('char_siu',110),R_('veg',60),R_('sweet_soy',15)], '油雞飯餐':[R_('rice',250),R_('soy_chicken',120),R_('veg',60),R_('sweet_soy',15)],
  '燒鴨飯餐':[R_('rice',250),R_('roast_duck',120),R_('veg',60),R_('sweet_soy',15)],
  '去骨海南雞．紅米炒飯餐':[R_('red_fried_rice',250),R_('hainan_chicken',140),R_('veg',60),R_('ginger_oil',15)],
  '滑蛋粟米魚塊．白飯':[R_('rice',250),R_('fish_fried',120),R_('egg_corn_sauce',150)], '梅菜蒸肉餅．白飯':[R_('rice',250),R_('pork_patty',150),R_('preserved_veg',20)],
  '半斤叉燒':[R_('char_siu',300)], '沙薑雞＋叉燒＋兩碗白飯':[R_('sand_ginger_chicken',350),R_('char_siu',200),R_('rice',500)],
  '魚香茄子飯':[R_('rice',250),R_('eggplant_braised',200),R_('minced_pork',40)], '鮮茄魚塊飯':[R_('rice',250),R_('fish_fried',120),R_('tomato_sauce_cn',150)],
  '香煎雞胸．烚蛋．甜薯雜菜':[R_('chicken_breast',130),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120)],
  '香煎雞胸．烚蛋．甜薯雜菜．紅米炒飯':[R_('chicken_breast',130),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120),R_('red_fried_rice',150)],
  '香煎雞胸．烚蛋．甜薯雜菜．蕎麥麵':[R_('chicken_breast',130),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120),R_('soba',150)],
  '香煎鯖魚柳．烚蛋．甜薯雜菜':[R_('mackerel',110),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120)],
  '香煎鯖魚柳．烚蛋．甜薯雜菜．紅米炒飯':[R_('mackerel',110),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120),R_('red_fried_rice',150)],
  '香煎鯖魚柳．烚蛋．甜薯雜菜．蕎麥麵':[R_('mackerel',110),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120),R_('soba',150)],
  '香煎花魚柳．烚蛋．甜薯雜菜':[R_('atka_mackerel',110),R_('egg',50),R_('sweet_potato',100),R_('mixed_veg',120)],
  '低GI黑松露菌菇鮮肉餃鰹魚湯蕎麥麵':[R_('soba',180),R_('dumpling',120),R_('dashi',300),R_('mushroom',40)],
  '是日原煲老火湯':[R_('old_fire_soup',400)], '是日糖水':[R_('red_bean_soup',250)], '白飯':[R_('rice',250)], '葡撻':[R_('egg_tart',60)],
  '粒粒紅豆冰':[R_('red_bean_ice',400)], '楊枝甘露冰 (增量)':[R_('yeung_chi',500)], '鴨屎香香水檸檬茶':[R_('duck_lemon_tea',450)], '椰青咖啡':[R_('coconut_coffee',400)],
  '凍奶茶':[R_('milk_tea',250)], '凍意式風味咖啡':[R_('coffee_hk',250)], '凍黑咖啡':[R_('black_coffee',250)], '凍鴛鴦':[R_('yuenyeung',250)], '凍阿華田':[R_('ovaltine',250)],
  '凍檸檬茶':[R_('lemon_tea',250)], '凍檸檬水':[R_('lemon_water',250)],
  '熱奶茶':[R_('milk_tea',250)], '熱意式風味咖啡':[R_('coffee_hk',250)], '熱黑咖啡':[R_('black_coffee',250)], '熱鴛鴦':[R_('yuenyeung',250)], '熱阿華田':[R_('ovaltine',250)],
  '熱檸檬茶':[R_('lemon_tea',250)], '熱檸檬水':[R_('lemon_water',250)]
};
/* order options (sauces, set drinks, combos, extras) */
const OPT_N = {
  '番茄忌廉汁':[R_('sauce_tomato_cream',80)], '南瓜汁':[R_('sauce_pumpkin',80)],
  '熱咖啡':[R_('coffee_hk',250)], '凍咖啡':[R_('coffee_hk',250)],
  '可口可樂':[R_('coke',330)], '可口可樂零系':[R_('coke_zero',330)], '雪碧':[R_('sprite',330)], '忌廉':[R_('cream_soda',330)],
  '楊枝甘露冰':[R_('yeung_chi',400)], '是日老火湯':[R_('old_fire_soup',300)], '是日西湯':[R_('western_soup',250)],
  '*加配香煎雞胸':[R_('chicken_breast',100)], '*加白飯':[R_('rice',250)], '*加配灼菜':[R_('veg',150)], '*加配鹹蛋(半隻)':[R_('salted_egg',30)], '*加配鹹蛋(一隻)':[R_('salted_egg',60)],
  '*加芒果啫喱':[R_('mango_jelly',100)], '*加配天婦羅軟殼蟹':[R_('crab_tempura',80)], '*加喳咋':[R_('chacha',250)], '*加配藍莓乳酪':[R_('blueberry_yogurt',100)],
  '*加配KitKat抹茶脆皮雪糕批':[R_('kitkat_pie',80)], '*加配是日老火湯':[R_('old_fire_soup',300)]
};
const COMBO_PART = { '灼菜':R_('veg',150), '是日西湯':R_('western_soup',250), '是日糖水':R_('red_bean_soup',250), '是日甜品':R_('dessert_day',100), '葡撻':R_('egg_tart',60), '春卷':R_('spring_roll',50) };

function nuSum(parts){
  if (!parts) return null;
  const o = { w:0, k:0, p:0, c:0, f:0 };
  parts.forEach(([n, g]) => { const v = ING_N[n]; if (!v) return; o.w += g; o.k += v[0] * g / 100; o.p += v[1] * g / 100; o.c += v[2] * g / 100; o.f += v[3] * g / 100; });
  return o;
}
const nuRound = o => o && { w: Math.round(o.w / 10) * 10, k: Math.round(o.k / 10) * 10, p: Math.round(o.p), c: Math.round(o.c), f: Math.round(o.f), src:'est', official:false };
/* one record per dish: { w g, k kcal, p, c, f g, src, official } or null when there is no basis */
const NUTRI = {}; Object.keys(DISH_N).forEach(n => NUTRI[n] = nuRound(nuSum(DISH_N[n])));
const nutOf = name => NUTRI[name] || null;
function optParts(name){
  if (OPT_N[name]) return OPT_N[name];
  if (DISH_N[name]) return DISH_N[name];
  if (name.startsWith('*加配') && name.includes('&')) return name.slice(3).split('&').map(s => COMBO_PART[s.trim()]).filter(Boolean);
  return null;
}
/* a dish plus whatever the guest picked in the item page */
const RICE_PART = ['rice','fried_rice_egg','red_fried_rice','soba'];
function nutWith(name, sel, rice){
  const base = DISH_N[name]; if (!base) return null;
  const parts = base.map(([n, g]) => rice === 'less' && RICE_PART.includes(n) ? [n, g * 0.6] : [n, g]); let extra = false;
  Object.values(sel || {}).forEach(arr => arr.forEach(o => { const p = optParts(o); if (p) { parts.push(...p); extra = true; } }));
  return Object.assign(nuRound(nuSum(parts)), { extra });
}
/* DIY: the creation is built from the same ingredient table */
function nutDIY(c){
  const P = [];
  P.push(c.shape === 'classic' ? R_('fried_rice_egg', 280) : c.shape === 'burger' ? R_('rice', 180) : R_('rice', 200));
  P.push(R_('pork_chop', c.chop === 'thick' ? 160 : 130));
  (c.tops || []).forEach(t => P.push({ cheese:R_('cheese',25), mushroom:R_('mushroom',30), corn:R_('corn',30), pineapple:R_('pineapple',40), tomato:R_('tomato',40) }[t]));
  P.push({ tomato:R_('tomato_sauce_baked',150), pepper:R_('pepper_sauce',100), curry:R_('curry_sauce',150) }[c.sauce] || R_('tomato_sauce_baked',150));
  if (c.look === 'grid') P.push(R_('cheese', 15));
  return nuRound(nuSum(P.filter(Boolean)));
}
const kcalLine = n => n ? `${t('nuAbout')} ${n.k} kcal` : '';
function nuCard(n){
  if (!n) return `<div class="nucard"><div class="nuh"><b>${t('nuT')}</b></div><p class="nuno">${t('nuNone')}</p></div>`;
  return `<div class="nucard"><div class="nuh"><b>${t('nuT')}</b><span>${t('nuPer')} · ${t('nuAbout')} ${n.w} g</span></div>
    <div class="nug"><div><b>${n.k}</b><span>kcal</span></div><div><b>${n.p}g</b><span>${t('nuP')}</span></div><div><b>${n.c}g</b><span>${t('nuC')}</span></div><div><b>${n.f}g</b><span>${t('nuF')}</span></div></div>
    ${n.extra ? `<p class="nuinc">${t('nuInc')}</p>` : ''}<p class="nuest">ⓘ ${n.official ? t('nuOff') : t('nuEst')}</p></div>`;
}
