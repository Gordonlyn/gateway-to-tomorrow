/* ===== All numbers live here. "TBD" = waiting for the owner's Word file. =====
   Values marked illustrative are placeholders, not CDC data. */
window.GTT_DATA = {
  // ---------- Healthier: nutrition (owner: Mia) ----------
  menu: [ // kcal, protein g, carbs g, fat g, member price HK$ — ILLUSTRATIVE
    {n:"Teriyaki Chicken Rice Combo", k:560, p:34, c:62, f:16, $:49, t:["chicken"]},
    {n:"Grilled Salmon Set",          k:480, p:31, c:45, f:18, $:67, t:["fish","seafood"]},
    {n:"Steamed Ginger Chicken Rice", k:520, p:32, c:66, f:12, $:48, t:["chicken"]},
    {n:"Chicken Breast Salad Bowl",   k:390, p:33, c:22, f:14, $:49, t:["chicken"]},
    {n:"Curry Chicken Cutlet Set",    k:620, p:28, c:75, f:24, $:52, t:["chicken"]},
    {n:"Beef Brisket Noodles",        k:540, p:26, c:70, f:15, $:46, t:["beef"]},
    {n:"Baked Pork Chop Rice",        k:850, p:32, c:98, f:36, $:54, t:["pork"]},
    {n:"Shrimp Fried Rice",           k:760, p:20, c:105,f:26, $:45, t:["seafood"]},
  ],
  nutritionImpact: { investment:"TBD", netContribution:"TBD", kpi:"share of App orders using a goal · repeat rate vs control · add-on attach rate" },

  // ---------- Tastier: limited DIY (owner: Wayne) ----------
  diy: {
    base: { n:"Baked Pork Chop Rice", $:54, k:850, prep:6 },   // ILLUSTRATIVE
    groups: [
      { id:"portion", label:"Portion", opts:[
        {id:"reg",   n:"Regular",          $:0,  k:0,    m:0},
        {id:"light", n:"Light (less rice)",$:-3, k:-150, m:0} ]},
      { id:"carb", label:"Base", opts:[
        {id:"fried", n:"Egg fried rice (classic)", $:0, k:0,   m:0},
        {id:"spag",  n:"Spaghetti",                $:0, k:-40, m:0},
        {id:"brown", n:"Brown rice",               $:3, k:-60, m:0} ]},
      { id:"sauce", label:"Sauce", opts:[
        {id:"tomato", n:"Tomato (classic)", $:0, k:0,  m:0},
        {id:"cream",  n:"White cream",      $:2, k:90, m:0},
        {id:"pepper", n:"Black pepper",     $:0, k:10, m:0} ]},
      { id:"protein", label:"Protein", opts:[
        {id:"pork",    n:"Pork chop (classic)", $:0,  k:0,   m:0},
        {id:"chicken", n:"Chicken chop",        $:2,  k:-70, m:0},
        {id:"double",  n:"Double pork chop",    $:15, k:260, m:1} ]},
      { id:"addon", label:"Add-on", multi:true, opts:[
        {id:"cheese", n:"Cheese top", $:5, k:110, m:0},
        {id:"egg",    n:"Fried egg",  $:4, k:90,  m:0},
        {id:"salad",  n:"Side salad", $:8, k:60,  m:0} ]},
    ],
    // rules the kitchen can actually run (ILLUSTRATIVE, Wayne to confirm)
    rules: [
      { if:["portion","light"], block:["protein","double"], why:"Double chop needs the regular oven tray" },
      { if:["carb","brown"],    block:["sauce","cream"],   why:"Cream sauce is batched for rice/spaghetti only" },
    ],
    impact: { investment:"TBD", netContribution:"TBD", kpi:"DIY share of orders · avg ticket vs classic · prep time within SLA" },
  },

  // ---------- Faster: AI store manager (owner: LZY) ----------
  manager: {
    dish: "Baked Pork Chop Rice",
    slots: ["11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30"],
    history: [9,15,27,33,24,13,8,6],     // avg portions per slot, same weekday — ILLUSTRATIVE
    fixedBatch: 20,                      // today's rule of thumb: cook 20 per slot
    factors: { rain:-0.12, promo:0.15, exam:0.10 },
    impact: { investment:"TBD", wasteSaving:"TBD", laborSaving:"TBD", kpi:"waste portions · stock-outs · manager acceptance rate" },
  },
  // ---------- Faster: FitGo ready-made boxes (owner: Mabel) ----------
  fitgo: { pickupMin: 3, impact:{ investment:"TBD", netContribution:"TBD" },
    boxes: [ // ILLUSTRATIVE
      {n:"Teriyaki Chicken Box",   k:520, p:31, $:42, left:12},
      {n:"Char Siu Egg Rice Box",  k:610, p:26, $:39, left:7},
      {n:"Veggie Tofu Rice Box",   k:450, p:18, $:36, left:5},
    ]},
  // ---------- Healthier: partner campaign (owner: Mia) ----------
  campaign: { title:"Fuel your run week", partner:"Partner TBD", text:"High-protein picks + gym day pass draw for Club 100 members", until:"TBD" },
};
