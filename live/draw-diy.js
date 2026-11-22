/* ================= DIY renderer: config -> SVG concept image ================= */
const DIYC = {
  sauce: { tomato:'#D9452B', pepper:'#4A2A1A', curry:'#E3A21A' },
  rice:'#FFF7E6', crust:'#E6A24A', chop:'#B9672C', chopIn:'#D9914E', cheese:'#FFD34D'
};
function svgDefs(){ return `<defs>
  <pattern id="rice" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="${DIYC.rice}"/>
    <ellipse cx="3" cy="3" rx="2.6" ry="1.3" fill="#fff" stroke="#EADCC2" stroke-width=".6" transform="rotate(25 3 3)"/>
    <ellipse cx="10" cy="7" rx="2.6" ry="1.3" fill="#fff" stroke="#EADCC2" stroke-width=".6" transform="rotate(-30 10 7)"/></pattern>
  <pattern id="crumb" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${DIYC.crust}"/>
    <circle cx="2" cy="3" r="1.3" fill="#C9822F"/><circle cx="7" cy="8" r="1.1" fill="#F3C277"/><circle cx="8" cy="2" r=".9" fill="#B8722A"/></pattern>
  <pattern id="pep" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${DIYC.sauce.pepper}"/><circle cx="2" cy="2" r=".9" fill="#111"/><circle cx="6" cy="5" r=".7" fill="#222"/></pattern>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#482100" flood-opacity=".18"/></filter>
</defs>`; }
const sFill = s => s === 'pepper' ? 'url(#pep)' : DIYC.sauce[s];

/* pork chop seen from above */
function chopTop(style, x, y, s){
  const g = (inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  const slab = `<path d="M-62 -6c4-22 34-34 66-30 26 3 52 12 56 28 4 18-22 30-58 30-38 0-68-8-64-28z" fill="${DIYC.chop}"/>
    <path d="M-54 -6c4-16 30-25 58-22 22 2 44 10 46 22 2 13-18 22-50 22-32 0-58-6-54-22z" fill="${DIYC.chopIn}"/>
    <path d="M58 -14c10-2 18 4 16 10s-10 6-16 2" fill="#F4E6CF" stroke="#E2CCAA" stroke-width="2"/>
    <g stroke="#8E4A1C" stroke-width="3" stroke-linecap="round" opacity=".55"><path d="M-30 -14l30 18M-6 -20l30 18M18 -22l24 14"/></g>`;
  if (style === 'whole') return g(slab);
  if (style === 'thick') return g(`<g transform="translate(0 9)"><path d="M-50 -6c4-20 28-30 54-27 22 3 42 11 46 25 3 16-18 26-48 26-31 0-56-7-52-24z" fill="#8C4818"/></g>
    <g transform="scale(.82)">${slab}</g>`);
  if (style === 'strips') return g([-36,-12,12,36].map((dx,i) => `<g transform="translate(${dx} ${i%2?4:-2}) rotate(-14)"><rect x="-9" y="-30" width="18" height="60" rx="7" fill="${DIYC.chop}"/><rect x="-6" y="-26" width="12" height="52" rx="5" fill="${DIYC.chopIn}"/></g>`).join(''));
  /* dice */
  return g([[-34,-10],[-6,-16],[24,-10],[-22,12],[8,10],[38,12]].map(([dx,dy]) =>
    `<g transform="translate(${dx} ${dy})"><rect x="-11" y="-8" width="22" height="20" rx="4" fill="#8C4818"/><rect x="-11" y="-12" width="22" height="16" rx="4" fill="${DIYC.chopIn}"/></g>`).join(''));
}
/* pork chop layer seen from the side (inside a rice burger) */
function chopSide(style, x, y, w){
  if (style === 'dice') { const n = 5; return Array.from({length:n}, (_, i) => `<rect x="${x - w/2 + i*w/n + 2}" y="${y-9}" width="${w/n - 4}" height="18" rx="4" fill="${i%2?DIYC.chop:DIYC.chopIn}"/>`).join(''); }
  if (style === 'strips') return [0,1,2].map(i => `<rect x="${x-w/2-4}" y="${y-10+i*7}" width="${w+8}" height="7" rx="3.5" fill="${i%2?DIYC.chopIn:DIYC.chop}"/>`).join('');
  const h = style === 'thick' ? 24 : 13;
  return `<rect x="${x-w/2-8}" y="${y-h/2}" width="${w+16}" height="${h}" rx="${h/2}" fill="${DIYC.chop}"/><rect x="${x-w/2-4}" y="${y-h/2+3}" width="${w+8}" height="${h-7}" rx="${(h-7)/2}" fill="${DIYC.chopIn}"/>
    ${style === 'whole' ? `<rect x="${x+w/2+4}" y="${y-4}" width="14" height="8" rx="4" fill="#F4E6CF" stroke="#E2CCAA"/>` : ''}`;
}
/* pork chop cut open: what you see inside an onigiri or rice burger */
function chopCross(style, x, y, w){
  const crust = '#9C5524', meat = '#E9BE8E', line = '#D8A06C';
  if (style === 'strips') { const n = 4, g = 8, cw = (w - g*(n-1)) / n;
    return Array.from({length:n}, (_, i) => { const cx = x - w/2 + i*(cw+g); return `<rect x="${cx}" y="${y-cw/2}" width="${cw}" height="${cw}" rx="${cw*.38}" fill="${crust}"/><rect x="${cx+4}" y="${y-cw/2+4}" width="${cw-8}" height="${cw-8}" rx="${cw*.3}" fill="${meat}"/>`; }).join(''); }
  if (style === 'dice') return [[-36,-9],[-12,-11],[12,-9],[36,-11],[-24,11],[0,10],[24,11]].map(([dx,dy]) =>
    `<rect x="${x+dx*w/96-9}" y="${y+dy-9}" width="18" height="18" rx="4" fill="${crust}"/><rect x="${x+dx*w/96-6}" y="${y+dy-6}" width="12" height="12" rx="3" fill="${meat}"/>`).join('');
  const h = style === 'thick' ? 38 : 20, ww = style === 'thick' ? w * .8 : w;
  return `<rect x="${x-ww/2}" y="${y-h/2}" width="${ww}" height="${h}" rx="${h*.45}" fill="${crust}"/>
    <rect x="${x-ww/2+5}" y="${y-h/2+5}" width="${ww-10}" height="${h-10}" rx="${(h-10)*.45}" fill="${meat}"/>
    <path d="M${x-ww/2+14} ${y}h${ww-28}${style === 'thick' ? `M${x-ww/2+18} ${y-7}h${ww-36}M${x-ww/2+18} ${y+7}h${ww-36}` : ''}" stroke="${line}" stroke-width="1.6" stroke-linecap="round"/>
    ${style === 'whole' ? `<rect x="${x+ww/2-4}" y="${y-6}" width="18" height="12" rx="6" fill="#F6E9D3" stroke="#E2CCAA" stroke-width="1.5"/>` : ''}`;
}
/* toppings */
function topping(k, x, y, s = 1){
  const t = `translate(${x} ${y}) scale(${s})`;
  if (k === 'cheese') return `<path transform="${t}" d="M-14 -8h28l-2 10c-1 6-5 4-6 10-1 4-5 4-6 0-1-5-4-4-6-1-2 4-6 3-6-2z" fill="${DIYC.cheese}" stroke="#F2B71E" stroke-width="1.5"/>`;
  if (k === 'mushroom') return `<g transform="${t}"><path d="M-13 2c0-10 6-15 13-15s13 5 13 15z" fill="#9A6A45"/><rect x="-4" y="1" width="8" height="10" rx="3" fill="#EAD9C0"/></g>`;
  if (k === 'corn') return `<g transform="${t}" fill="#FFC928" stroke="#E9A90F" stroke-width="1">${[[-7,-3],[2,-6],[6,3],[-3,5]].map(([a,b]) => `<rect x="${a}" y="${b}" width="7" height="6" rx="2"/>`).join('')}</g>`;
  if (k === 'pineapple') return `<g transform="${t}"><path d="M-12 8L0 -12 12 8z" fill="#FFD84A" stroke="#E9B21A" stroke-width="1.5" stroke-linejoin="round"/><path d="M-5 2h10M-2 -3h4" stroke="#E9B21A" stroke-width="1.4"/></g>`;
  /* tomato */ return `<g transform="${t}"><path d="M-12 2a12 10 0 0 0 24 0z" fill="#E2362A"/><path d="M-9 2a9 6 0 0 0 18 0z" fill="#F06A4F"/><circle cx="-4" cy="5" r="1.3" fill="#FFE1A8"/><circle cx="4" cy="5" r="1.3" fill="#FFE1A8"/></g>`;
}
/* final touches (cheese lines) inside a box */
function look(kind, x, y, w, h, strokes){
  const st = `fill="none" stroke="${DIYC.cheese}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".95"`;
  if (kind === 'grid') { let p = ''; for (let i = 1; i < 5; i++) { p += `M${x + i*w/5} ${y}l${-w*.12} ${h}M${x} ${y + i*h/5}l${w} ${-h*.08}`; } return `<path d="${p}" ${st}/>`; }
  if (kind === 'wave') return `<path d="${[0.3,0.55,0.8].map(f => `M${x} ${y+h*f}q${w/8} -12 ${w/4} 0t${w/4} 0t${w/4} 0t${w/4} 0`).join('')}" ${st}/>`;
  if (kind === 'smile') { const cx = x + w/2, cy = y + h/2; return `<g ${st}><circle cx="${cx - w*.18}" cy="${cy - h*.12}" r="3" fill="${DIYC.cheese}"/><circle cx="${cx + w*.18}" cy="${cy - h*.12}" r="3" fill="${DIYC.cheese}"/><path d="M${cx - w*.26} ${cy + h*.06}q${w*.26} ${h*.36} ${w*.52} 0"/></g>`; }
  if (kind === 'draw' && strokes && strokes.length) return `<path d="${strokes.join('')}" ${st} stroke-width="4"/>`;
  return '';
}
const sideBowl = (sauce) => `<g filter="url(#sh)"><ellipse cx="282" cy="186" rx="26" ry="11" fill="#fff" stroke="#E8DCCB" stroke-width="2"/><ellipse cx="282" cy="184" rx="20" ry="7" fill="${sFill(sauce)}"/></g>`;

let _cid = 0;
function drawDIY(c, strokes){
  const L = 'cl' + (++_cid), R = 'cr' + _cid;
  const S = c.sauce, pour = c.mode === 'pour', tops = c.tops;
  let body = '';
  if (c.shape === 'classic') {
    body = `<g filter="url(#sh)"><ellipse cx="160" cy="132" rx="142" ry="64" fill="#fff" stroke="#E8DCCB" stroke-width="3"/>
      <ellipse cx="20" cy="124" rx="16" ry="9" fill="#fff" stroke="#E8DCCB" stroke-width="3"/><ellipse cx="300" cy="124" rx="16" ry="9" fill="#fff" stroke="#E8DCCB" stroke-width="3"/></g>
      <ellipse cx="160" cy="126" rx="122" ry="50" fill="url(#rice)"/>
      ${pour ? `<path d="M48 124c6-30 60-46 112-46s104 14 110 42-46 50-112 50-116-14-110-46z" fill="${sFill(S)}" opacity=".93"/>` : ''}
      ${chopTop(c.chop, 160, 118, 1)}
      ${[[78,126],[238,132],[112,154],[210,100],[150,160],[252,112]].map(([x,y],i) => tops[i%Math.max(tops.length,1)] ? topping(tops[i%tops.length], x, y, 1) : '').join('')}
      ${look(c.look, 104, 88, 112, 58, strokes)}
      ${pour ? '' : sideBowl(S)}`;
  }
  if (c.shape === 'onigiri') {   /* one onigiri cut down the middle, two halves opened side by side */
    const tri = 'M160 28Q175 28 184 46L252 162Q262 184 236 186L84 186Q58 184 68 162L136 46Q145 28 160 28Z';
    const half = (dx, rot, i) => `<g transform="translate(${dx} 6) rotate(${rot} 160 120) translate(160 120) scale(.66) translate(-160 -120)">
        <g filter="url(#sh)"><path d="${tri}" fill="#EFE0C4"/></g>
        <path d="${tri}" fill="url(#rice)" transform="translate(160 107) scale(.93) translate(-160 -107)"/>
        <g clip-path="url(#${L})"><rect x="40" y="150" width="240" height="50" fill="#21311E"/><path d="M40 155h240" stroke="#34502E" stroke-width="2.5"/></g>
        <ellipse cx="160" cy="112" rx="50" ry="30" fill="${pour ? sFill(S) : '#F3DFC0'}"/>
        ${chopCross(c.chop, 160, 112, 76)}
        ${tops[i] ? topping(tops[i], 160 + (i ? 30 : -30), 84, .9) : ''}
        ${look(c.look, 134, 52, 52, 22, null)}</g>`;
    body = `<defs><clipPath id="${L}"><path d="${tri}"/></clipPath></defs>
      <ellipse cx="160" cy="190" rx="130" ry="14" fill="#F0E4D2"/>
      ${half(-62, -6, 0)}${half(62, 6, 1)}
      ${pour ? '' : sideBowl(S)}`;
  }
  if (c.shape === 'burger') {   /* cut-in-half view: layers are visible */
    const patty = (y, top) => top
      ? `<path d="M74 ${y+50}c0-34 38-56 86-56s86 22 86 56z" fill="url(#crumb)"/><path d="M84 ${y+50}c2-26 34-44 76-44s74 18 76 44z" fill="url(#rice)"/>`
      : `<rect x="74" y="${y}" width="172" height="40" rx="14" fill="url(#crumb)"/><rect x="84" y="${y}" width="152" height="30" rx="10" fill="url(#rice)"/>`;
    body = `<ellipse cx="160" cy="190" rx="124" ry="14" fill="#F0E4D2"/><g filter="url(#sh)">
      ${patty(146, false)}
      ${pour ? `<rect x="70" y="128" width="180" height="20" rx="10" fill="${sFill(S)}"/>` : ''}
      ${tops.includes('cheese') ? `<path d="M70 130h180l-8 14-12-6-14 9-14-7-16 9-16-8-16 9-16-8-14 8-12-7-12 7-10-6z" fill="${DIYC.cheese}"/>` : ''}
      ${chopCross(c.chop, 160, 118, 150)}
      ${tops.filter(k => k !== 'cheese').map((k, i) => topping(k, i ? 226 : 94, 102, .85)).join('')}
      ${patty(44, true)}</g>
      ${look(c.look, 112, 52, 96, 34, strokes)}
      ${pour ? '' : sideBowl(S)}`;
  }
  if (c.shape === 'balls') {   /* three bites, each cut in half to show the filling */
    const sauces = c.mixed ? ['tomato','pepper','curry'] : [S, S, S];
    body = `<rect x="26" y="150" width="268" height="30" rx="12" fill="#D9A86C"/><rect x="26" y="150" width="268" height="8" rx="4" fill="#E8BE86"/>`;
    [86,160,234].forEach((x, i) => {
      body += `<g filter="url(#sh)"><circle cx="${x}" cy="116" r="38" fill="url(#crumb)"/></g>
        <circle cx="${x}" cy="116" r="31" fill="url(#rice)"/>
        <ellipse cx="${x}" cy="118" rx="25" ry="16" fill="${(pour || c.mixed) ? sFill(sauces[i]) : '#F3DFC0'}"/>
        <g transform="translate(${x} 118) scale(.5) translate(${-x} -118)">${chopCross(c.chop, x, 118, 96)}</g>
        ${tops[i % Math.max(tops.length, 1)] ? topping(tops[i % tops.length], x + 18, 94, .55) : ''}
        ${look(c.look, x - 16, 80, 32, 12, null)}`;
    });
    if (!pour && !c.mixed) body += sideBowl(S);
  }
  return `<svg viewBox="0 0 320 210" xmlns="http://www.w3.org/2000/svg">${svgDefs()}${body}</svg>`;
}
