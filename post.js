// Stamps, postmarks, postal labels and papers. Drawn once here, used on screen and in the exports.
const Post = (() => {
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), T = Math.PI * 2;
  let uid = 0, en = false; const tr = (b, e) => en ? e : b;
  const EN = {shapla:'Water Lily',golap:'Rose',joba:'Hibiscus',podmo:'Lotus',surjomukhi:'Sunflower',shiuli:'Shiuli',krishnochura:'Flame Tree',kadam:'Kadam',beli:'Jasmine',gada:'Marigold',dalia:'Dahlia',aporajita:'Butterfly Pea',kath:'Frangipani',cosmos:'Cosmos',togor:'Pinwheel',palash:'Palash',nouka:'Sailboat',pakhi:'Magpie Robin',gram:'Village',chad:'Moonlight',khaam:'Envelope',baksho:'Post Box',projapoti:'Butterfly'};
  const petal = (len, w, rot, fill, line, y = 0) => `<path transform="rotate(${rot}) translate(0 ${-y})" d="M0 0C${-len * w * 1.9} ${-len * .45} ${-len * w} ${-len} 0 ${-len}C${len * w} ${-len} ${len * w * 1.9} ${-len * .45} 0 0" fill="${fill}" stroke="${line}" stroke-width=".8"/>`;
  const ring = (n, len, w, fill, line, off = 0) => Array.from({length:n}, (_, i) => petal(len, w, 360 / n * i + off, fill, line)).join('');
  const dots = (n, r, s, fill, off = 0) => Array.from({length:n}, (_, i) => `<circle cx="${(Math.cos(T * i / n + off) * r).toFixed(1)}" cy="${(Math.sin(T * i / n + off) * r).toFixed(1)}" r="${s}" fill="${fill}"/>`).join('');
  const veins = (n, len, c, off = 0) => Array.from({length:n}, (_, i) => `<path transform="rotate(${360 / n * i + off})" d="M0 -6V${-len}M-2 -8L-4 ${-len * .8}M2 -8L4 ${-len * .8}" stroke="${c}" stroke-width=".7" fill="none"/>`).join('');
  const leaf = (x, y, r, s, c = '#4f8a4c') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-9 -8 -8 -22 0 -30C8 -22 9 -8 0 0" fill="${c}" stroke="#2c5630" stroke-width=".8"/><path d="M0 -1V-26M0 -8L-4 -13M0 -8L4 -13M0 -15L-3 -19M0 -15L3 -19" stroke="#2c5630" stroke-width=".7" fill="none"/></g>`;
  const stem = `<path d="M0 0C3 18 -4 32 2 58" stroke="#3b6e3d" stroke-width="3.200" fill="none"/>` + leaf(0, 40, -62, .85) + leaf(0, 34, 58, .8);
  // name, background, head
  const FLOWERS = {
    shapla:['শাপলা','#2f6f73', () => ring(11, 30, .2, '#f7f2f6', '#c993b4') + ring(11, 23, .2, '#fff', '#d9a6c4', 16) + ring(8, 14, .22, '#fdf0f6', '#d9a6c4') + dots(10, 5, 1.7, '#e5b53a') + '<circle r="3.500" fill="#e5a92a"/>'],
    golap:['গোলাপ','#efe0c0', () => ring(6, 28, .42, '#a31627', '#6d0b18') + ring(5, 22, .44, '#bd1f33', '#7d0f1e', 30) + ring(4, 16, .46, '#cf3044', '#8b1526', 10) + '<circle r="7.500" fill="#dc4a5b" stroke="#8b1526"/><path d="M-4 1C-4 -6 5 -5 4 1C3 5 -2 4 -1 0C0 -2 2 -1 1.500 1" fill="none" stroke="#7d0f1e" stroke-width="1.300"/>'],
    joba:['জবা','#e9d9b0', () => ring(5, 30, .38, '#c9252c', '#8e1218') + veins(5, 22, '#8e1218') + '<path d="M0 0Q12 -10 21 -27" stroke="#f0c23c" stroke-width="2.600" fill="none"/>' + [0,1,2,3,4].map(i => `<circle cx="${16 + i * 1.9}" cy="${-19 - i * 2.8}" r="2" fill="#f5cf4d"/>`).join('')],
    podmo:['পদ্ম','#25506b', () => [-80,80,-58,58].map(r => petal(31, .2, r, '#e98fb1', '#b34d78')).join('') + [-38,38].map(r => petal(33, .2, r, '#f2abc5', '#b34d78')).join('') + [-19,19].map(r => petal(34, .2, r, '#f8c6d8', '#b34d78')).join('') + petal(35, .2, 0, '#fde1ea', '#b34d78') + '<path d="M-15 -1Q0 9 15 -1Z" fill="#e5b53a"/>'],
    surjomukhi:['সূর্যমুখী','#3a6c8c', () => ring(20, 31, .12, '#f4b81e', '#c07d0c') + ring(20, 26, .12, '#fbcf43', '#c98a14', 9) + '<circle r="12.500" fill="#4d2a12"/>' + dots(16, 10, 1.2, '#8a5522') + dots(11, 6.5, 1.2, '#7a4619') + dots(6, 3, 1.1, '#96602a')],
    shiuli:['শিউলি','#24344f', () => ring(7, 28, .2, '#fffdf7', '#cfc8b6') + ring(7, 10, .22, '#f07a1f', '#c4570c', 25) + '<circle r="4" fill="#e8640f"/>'],
    krishnochura:['কৃষ্ণচূড়া','#dfe5c4', () => [72,144,216,288].map(r => petal(30, .33, r, '#d8321f', '#96190d')).join('') + petal(31, .34, 0, '#fbe2a8', '#c08a2c') + '<path d="M0 -8V-26M-3 -10L-6 -22M3 -10L6 -22" stroke="#d8321f" stroke-width="1"/>' + Array.from({length:9}, (_, i) => `<g transform="rotate(${110 + i * 17})"><path d="M0 0V-20" stroke="#8e1a10" stroke-width="1"/><circle cy="-21" r="1.700" fill="#5e120b"/></g>`).join('')],
    kadam:['কদম','#4b7a55', () => Array.from({length:44}, (_, i) => `<g transform="rotate(${i * 360 / 44})"><path d="M0 0V-24" stroke="#e58a1c" stroke-width="1.700"/><circle cy="${i % 2 ? -26 : -23}" r="1.800" fill="#fff6dc"/></g>`).join('') + '<circle r="17" fill="#ee9a26"/>' + dots(18, 14, 1.3, '#ffe3a0') + dots(12, 9, 1.3, '#ffd884') + dots(6, 4, 1.3, '#ffe3a0')],
    beli:['বেলি','#5b3e63', () => ring(9, 27, .27, '#fffef9', '#c9c8b4') + ring(8, 20, .28, '#fffef9', '#d2d1bd', 20) + ring(6, 12, .32, '#fbfae9', '#c9c8a6', 10) + '<circle r="3" fill="#e9e6b0"/>'],
    gada:['গাঁদা','#7a2433', () => ring(18, 29, .15, '#e8890f', '#b45f07') + ring(16, 24, .16, '#f29b1c', '#bd6a08', 8) + ring(13, 18, .18, '#f8b134', '#c8780d', 3) + ring(9, 12, .22, '#fcc552', '#cf8415', 14) + '<circle r="4" fill="#e8890f"/>'],
    dalia:['ডালিয়া','#24453d', () => ring(18, 31, .13, '#9c2461', '#65103b') + ring(16, 26, .14, '#b5397a', '#751a49', 10) + ring(14, 20, .16, '#cc5a94', '#8b2a5a', 4) + ring(10, 13, .2, '#e08ab4', '#a04372', 12) + '<circle r="4" fill="#f3b9d2"/>'],
    aporajita:['অপরাজিতা','#ecdcb4', () => petal(33, .46, 0, '#33449f', '#1e2a6e') + petal(24, .26, 0, '#fff7cf', '#c9b862') + petal(15, .2, 0, '#f0d565', '#c9a92e') + petal(20, .3, 118, '#4659bd', '#26327f') + petal(20, .3, 242, '#4659bd', '#26327f')],
    kath:['কাঠগোলাপ','#3f7c5a', () => ring(5, 31, .32, '#fffdf4', '#d5cba8', 8) + ring(5, 16, .26, '#f8d75c', '#f2c94a', 8) + '<circle r="3" fill="#e8a820"/>'],
    cosmos:['কসমস','#d5e4ea', () => ring(8, 30, .25, '#d667a5', '#96356d') + veins(8, 24, '#a94680') + '<circle r="6.500" fill="#e9b024"/>' + dots(9, 4.6, 1.2, '#a86f0c')],
    togor:['টগর','#33596b', () => ring(5, 30, .3, '#fffffb', '#bfc8c0') + ring(5, 21, .24, '#f3f5ec', '#c9d0c2', 36) + '<circle r="4" fill="#e2dc8c"/>'],
    palash:['পলাশ','#e4e0cc', () => [-64,-32,0,32,64].map((r, i) => petal(31 - Math.abs(i - 2) * 2, .2, r, ['#c43d10','#dd5416','#ee6c22','#dd5416','#c43d10'][i], '#7e2406')).join('') + '<path d="M-10 0Q0 -9 10 0Q0 8 -10 0" fill="#3a2316"/>']
  };
  const water = (y, c) => [0,1,2].map(i => `<path d="M8 ${y + i * 9}q7 -4 14 0t14 0t14 0t14 0t14 0t14 0" stroke="${c}" stroke-width="1.400" fill="none"/>`).join('');
  const SCENES = {
    nouka:['নৌকা', `<rect x="8" y="8" width="84" height="92" fill="#f0b765"/><circle cx="66" cy="38" r="13" fill="#d9482b"/><rect x="8" y="66" width="84" height="34" fill="#2d6a78"/>${water(76, '#9fd0d2')}<path d="M44 24V66" stroke="#4a2a16" stroke-width="2"/><path d="M46 26Q76 38 70 60L46 62Z" fill="#fff3da" stroke="#b98d4f"/><path d="M42 30Q24 44 26 60L42 62Z" fill="#c8442c"/><path d="M14 62Q22 76 50 76Q78 76 88 58Q74 67 50 67Q26 67 14 62" fill="#53301a"/>`],
    pakhi:['দোয়েল', `<rect x="8" y="8" width="84" height="92" fill="#cfe0d2"/><path d="M8 84Q50 70 92 82" stroke="#6b4527" stroke-width="5" fill="none"/>${leaf(24, 80, -30, .7)}${leaf(80, 78, 24, .7)}<path d="M66 60L88 26L80 24L58 52Z" fill="#17191d"/><path d="M28 44Q30 30 42 32Q54 34 64 50Q70 64 58 72Q40 78 32 64Q28 56 28 44" fill="#17191d"/><path d="M33 60Q38 74 54 72Q60 68 60 62Q46 66 33 60" fill="#fff"/><path d="M46 48L66 58L50 58Z" fill="#fff"/><path d="M28 40L18 40L29 45Z" fill="#17191d"/><circle cx="35" cy="40" r="1.800" fill="#fff"/><path d="M46 73V80M52 73V79" stroke="#17191d" stroke-width="1.600"/>`],
    gram:['গ্রাম', `<rect x="8" y="8" width="84" height="92" fill="#9ccbd6"/><circle cx="30" cy="30" r="9" fill="#fbe08a"/><path d="M8 70Q40 58 92 68V100H8Z" fill="#6da14e"/><path d="M8 86Q50 76 92 88V100H8Z" fill="#d9b04a"/><path d="M76 72Q72 46 78 28" stroke="#6b4527" stroke-width="3" fill="none"/>${[-100,-60,-20,20,60,100].map(r => `<path transform="translate(78 28) rotate(${r})" d="M0 0Q5 -10 0 -21Q-5 -10 0 0" fill="#2f6b3a"/>`).join('')}<path d="M18 56L42 38L66 56Z" fill="#a8672a"/><path d="M23 56H61V76H23Z" fill="#e8cf9c"/><path d="M37 62H47V76H37Z" fill="#5a3218"/>`],
    chad:['চাঁদ রাত', `<rect x="8" y="8" width="84" height="92" fill="#1d2747"/><circle cx="56" cy="40" r="19" fill="#f8e7ae"/><circle cx="64" cy="35" r="16" fill="#1d2747"/>${[[22,24],[32,48],[80,62],[20,66],[78,20],[44,72]].map(([x, y]) => `<path d="M${x} ${y - 4}L${x + 1} ${y - 1}L${x + 4} ${y}L${x + 1} ${y + 1}L${x} ${y + 4}L${x - 1} ${y + 1}L${x - 4} ${y}L${x - 1} ${y - 1}Z" fill="#fff2c4"/>`).join('')}<path d="M8 84Q30 74 50 84T92 80V100H8Z" fill="#0e1428"/>`],
    khaam:['খাম', `<rect x="8" y="8" width="84" height="92" fill="#b8402f"/><g transform="rotate(-7 50 54)"><rect x="19" y="34" width="62" height="42" fill="#fff6e2" stroke="#7c2318"/><path d="M19 34L50 58L81 34M19 76L43 53M81 76L57 53" stroke="#7c2318" stroke-width="1.500" fill="none"/><circle cx="50" cy="58" r="6" fill="#8e1a16"/></g><path d="M12 22h16M10 28h12M74 86h16M80 92h10" stroke="#f3cf9a" stroke-width="2"/>`],
    baksho:['ডাকবাক্স', `<rect x="8" y="8" width="84" height="92" fill="#ecd9ab"/><path d="M8 88H92V100H8Z" fill="#8a9a5b"/><path d="M34 90V36Q34 22 50 22Q66 22 66 36V90Z" fill="#c42a21" stroke="#7e130d"/><path d="M30 34Q32 18 50 18Q68 18 70 34Z" fill="#a81f17" stroke="#7e130d"/><rect x="40" y="42" width="20" height="4" fill="#2a0d0a"/><rect x="40" y="52" width="20" height="14" fill="#fff3da"/><path d="M43 56H57M43 61H53" stroke="#7e130d"/><rect x="31" y="86" width="38" height="6" fill="#2a1a16"/>`],
    projapoti:['প্রজাপতি', `<rect x="8" y="8" width="84" height="92" fill="#e6ead0"/>${[1,-1].map(s => `<g transform="translate(50 54) scale(${s} 1)"><path d="M2 -4C10 -34 40 -34 36 -12C34 0 14 4 2 0Z" fill="#e4761b" stroke="#2a1510" stroke-width="2"/><path d="M2 2C18 0 32 10 25 24C18 34 4 20 2 6Z" fill="#f2a63a" stroke="#2a1510" stroke-width="2"/><path d="M4 -4L30 -22M4 -3L34 -11M4 4L22 20" stroke="#2a1510"/><circle cx="30" cy="-17" r="2.500" fill="#fff"/><circle cx="21" cy="18" r="2.500" fill="#fff"/><path d="M0 -10Q6 -24 12 -28" stroke="#2a1510" stroke-width="1.300" fill="none"/></g>`).join('')}<path d="M50 42V74" stroke="#2a1510" stroke-width="5" stroke-linecap="round"/>`]
  };
  const NAMES = Object.fromEntries([['none', ['ছাড়া']], ...Object.entries(FLOWERS).map(([k, v]) => [k, [v[0]]]), ...Object.entries(SCENES).map(([k, v]) => [k, [v[0]]])]);
  const F = `font-family="'Anek Bangla','Noto Sans Bengali','Nirmala UI',sans-serif"`;
  function stamp(k) {                        // 100 x 120, with perforated edge
    const f = FLOWERS[k], s = SCENES[k]; if (!f && !s) return ''; const id = 'pf' + ++uid; let p = '';
    for (let i = 0; i <= 10; i++) p += `<circle cx="${i * 10}" cy="0" r="3"/><circle cx="${i * 10}" cy="120" r="3"/>`; for (let i = 1; i < 12; i++) p += `<circle cx="0" cy="${i * 10}" r="3"/><circle cx="100" cy="${i * 10}" r="3"/>`;
    const light = f && parseInt(f[1].slice(1, 3), 16) > 170;
    const art = f ? `<rect x="8" y="8" width="84" height="92" fill="${f[1]}"/><rect x="11" y="11" width="78" height="86" fill="none" stroke="${light ? '#6b4a2a' : '#fff'}" stroke-opacity=".45"/><g transform="translate(50 43)">${stem}${f[2]()}</g>` : s[1];
    return `<defs><mask id="${id}"><rect width="100" height="120" fill="#fff"/><g fill="#000">${p}</g></mask></defs><g mask="url(#${id})"><rect width="100" height="120" fill="#fffdf5"/>${art}<text x="9" y="113" font-size="${en ? 10 : 11}" font-weight="600" fill="#2b211c" ${F}>${tr((f || s)[0], EN[k])}</text><text x="91" y="113" text-anchor="end" font-size="11.500" font-weight="700" fill="#8e1a16" ${F}>${tr('৫ ৳', '৳5')}</text></g>`;
  }
  const SEAL_INK = {navy:['নীল-কালো','#1b2140'],black:['কালো','#17120f'],red:['লাল','#a3131a'],blue:['নীল','#143f93'],violet:['বেগুনি','#4c1f7c'],green:['সবুজ','#12502f']};
  const SEALS = {round:['গোল সিল'],oval:['ডিম্বাকার সিল'],box:['চৌকো সিল'],none:['সিল ছাড়া']};
  const MON = ['জানু','ফেব্রু','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
  function seal(kind, ink, t) {              // centred on 0,0; about 92 wide
    if (!SEALS[kind] || kind === 'none') return ''; const c = (SEAL_INK[ink] || SEAL_INK.navy)[1], d = new Date(t), id = 'arc' + ++uid;
    const day = en ? `${d.getDate()} ${'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()]}` : `${bn(d.getDate())} ${MON[d.getMonth()]}`, yr = tr(bn(d.getFullYear()), d.getFullYear()), tx = (y, s, x, w = 700) => `<text y="${y}" font-size="${s}" font-weight="${w}" text-anchor="middle" ${F}>${x}</text>`;
    const star = (x, y) => `<path transform="translate(${x} ${y}) scale(.55)" d="M0 -6L1.700 -1.800L6 -1.800L2.600 1L3.800 5.400L0 2.800L-3.800 5.400L-2.600 1L-6 -1.800L-1.700 -1.800Z"/>`;
    let b;
    if (kind === 'box') b = `<g fill="none" stroke="${c}"><rect x="-45" y="-32" width="90" height="64" rx="4" stroke-width="3"/><rect x="-40.500" y="-27.500" width="81" height="55" rx="2" stroke-width="1"/><path d="M-40 -13H40M-40 14H40" stroke-width="1.200"/></g><g fill="${c}">${tx(-16.5, en ? 8.6 : 10, tr('খটখট ডাকঘর', 'KHOTKHOT POST'))}${tx(8, 20, day)}${tx(24.5, 11, yr)}</g>`;
    else {
      const rx = kind === 'oval' ? 52 : 44, ry = kind === 'oval' ? 38 : 44, ix = rx - 13, iy = ry - 13, ax = rx - 10.5, ay = ry - 10.5;
      b = `<g fill="none" stroke="${c}"><ellipse rx="${rx}" ry="${ry}" stroke-width="3"/><ellipse rx="${rx - 3.6}" ry="${ry - 3.6}" stroke-width=".9"/><ellipse rx="${ix}" ry="${iy}" stroke-width="1.300"/></g><defs><path id="${id}" d="M${-ax} 0A${ax} ${ay} 0 0 1 ${ax} 0"/></defs><g fill="${c}"><text font-size="8.800" font-weight="700" text-anchor="middle" ${F}><textPath href="#${id}" startOffset="50%">${tr('খটখট ডাকঘর', 'KHOTKHOT POST')}</textPath></text>${[-34,-17,0,17,34].map(a => star(Math.sin(a * Math.PI / 180) * (rx - 8.300), Math.cos(a * Math.PI / 180) * (ry - 8.300))).join('')}<rect x="${-rx - 3}" y="-12" width="${rx * 2 + 6}" height="24" fill="${c}"/>${tx(-16, 8.5, tr('চিঠি', 'LETTER'))}${tx(23, 11, yr)}</g><g fill="#fffaf0">${tx(6.6, 19, day)}</g>`;
    }
    return `<g opacity=".93">${b}</g>`;
  }
  // stamp and postmark together; viewBox 225 x 145
  function corner(o) {
    const c = (SEAL_INK[o.sealInk] || SEAL_INK.navy)[1], on = o.stamp && o.seal !== 'none', has = NAMES[o.flower] && o.flower !== 'none';
    const waves = on ? [-21,-10.5,0,10.5,21].map(y => `<path d="M-14 ${68 + y}q10 -8 20 0t20 0t20 0t20 0t18 -2" fill="none" stroke="${c}" stroke-width="2.400" opacity=".8"/>`).join('') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-116 -10 225 145" width="450" height="290">${has ? stamp(o.flower) : ''}${waves}${on ? `<g transform="translate(-58 66) rotate(-9) scale(${o.seal === 'oval' ? 1.03 : 1.17})">${seal(o.seal, o.sealInk, o.t)}</g>` : ''}</svg>`;
  }
  const LABELS = {none:['ছাড়া'],air:['বিমান ডাক'],reg:['রেজিস্টার্ড'],exp:['জরুরি'],book:['বুক পোস্ট'],wax:['গালার মোহর']};
  function label(k) {                         // viewBox 170 x 70
    const w = (x, y, s, t, f, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" fill="${f}" text-anchor="${a}" ${F}>${t}</text>`; let b = '';
    if (k === 'air') b = `<path d="M4 8H150L166 35L150 62H4Z" fill="#1c4d9e"/><path d="M9 13H147L160 35L147 57H9Z" fill="none" stroke="#fff" stroke-width="1.500"/>${w(94, 34, 20, tr('বিমান ডাক', 'AIR MAIL'), '#fff')}${w(94, 50, 12, tr('AIR MAIL', 'PAR AVION'), '#fff')}<path d="M18 38L42 24Q48 22 47 27L38 33L42 48L38 49L31 37L25 41L26 46L23 47L20 42L15 40L16 37Z" fill="#fff"/>`;
    if (k === 'reg') b = `<rect x="4" y="8" width="162" height="54" fill="#fffdf6" stroke="#b3202a" stroke-width="3"/><path d="M48 8V62" stroke="#b3202a" stroke-width="2"/><text x="26" y="48" font-size="36" font-weight="700" fill="#b3202a" text-anchor="middle" font-family="Georgia,serif">R</text>${w(107, 32, en ? 16 : 18, tr('রেজিস্টার্ড', 'REGISTERED'), '#b3202a')}${w(107, 53, 15, tr('নং ০২৭', 'No. 027'), '#1d1713')}`;
    if (k === 'exp') b = `<g transform="rotate(-4 85 35)"><rect x="6" y="10" width="158" height="50" rx="5" fill="none" stroke="#b01620" stroke-width="4"/><rect x="12" y="16" width="146" height="38" rx="2" fill="none" stroke="#b01620" stroke-width="1.200"/>${w(85, 44, 25, tr('জরুরি চিঠি', 'URGENT'), '#b01620')}</g>`;
    if (k === 'book') b = `<rect x="4" y="12" width="162" height="46" fill="#e8c65a" stroke="#4a3410" stroke-width="2"/><path d="M9 17H161V53H9Z" fill="none" stroke="#4a3410"/>${w(85, 43, en ? 21 : 24, tr('বুক পোস্ট', 'BOOK POST'), '#4a3410')}`;
    if (k === 'wax') { let p = ''; for (let i = 0; i < 72; i++) { const a = T * i / 72, r = 30 + Math.sin(a * 3 + 1) * 1.8 + Math.sin(a * 7) * 1.3 + Math.sin(a * 5 + 2) * 1.4; p += `${i ? 'L' : 'M'}${(35 + Math.cos(a) * r).toFixed(1)} ${(35 + Math.sin(a) * r).toFixed(1)}`; }
      const id = 'wx' + ++uid; b = `<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#d8433b"/><stop offset=".5" stop-color="#a81c1c"/><stop offset="1" stop-color="#650b0d"/></radialGradient></defs><path d="${p}Z" fill="#2a070766" transform="translate(1.500 2.500)"/><path d="${p}Z" fill="url(#${id})"/><circle cx="35" cy="35" r="21.500" fill="#961718" stroke="#5e0a0c" stroke-width="2"/><circle cx="35" cy="35.800" r="21.500" fill="none" stroke="#ee7a6c" stroke-width=".9"/><g transform="translate(35 42) scale(.42)" stroke="none" opacity=".9">${ring(5, 28, .34, '#c9332f', '#5e0a0c')}${ring(5, 16, .34, '#d9524a', '#5e0a0c', 36)}</g>`; }
    return b ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 70" width="510" height="210">${b}</svg>` : '';
  }

  /* ---------- papers ---------- */
  const PAPERS = {cream:['ক্রিম','#f3ead6'],white:['সাদা','#fbfaf6'],burnt:['আগুনে পোড়া','#dcbc84'],parch:['প্রাচীন পুঁথি','#e2c892'],old:['পুরনো','#dfc79a'],folded:['ভাঁজ পড়া','#eadfc6'],tea:['চায়ের দাগ','#efe3c8'],air:['এয়ারমেইল','#f6f4ee'],inland:['ইনল্যান্ড লেটার','#c9dcea'],telegram:['টেলিগ্রাম','#f1dfa2'],royal:['রাজকীয়','#f7efdb'],vine:['লতাপাতা','#f7f2e3'],ruled:['রুলটানা','#f8f4e6'],ledger:['হিসাবের খাতা','#f3efda'],grid:['গ্রাফ','#eef1ea'],dots:['ডটেড','#f7f4ea'],kraft:['ক্রাফট','#c39a6b'],rose:['গোলাপি','#f3d9d4'],sky:['আকাশি','#d9e7ea'],mint:['পুদিনা','#dcebdc']};
  const EDGE = {burnt:1,royal:1,vine:1,air:1,inland:1,parch:1};     // stamp sits further in on these
  let grain; { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), im = g.createImageData(160, 160); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random(); im.data[i] = 90; im.data[i+1] = 60; im.data[i+2] = 30; im.data[i+3] = v * v * 26; } g.putImageData(im, 0, 0); grain = c; }
  const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = h2(i, j), q = h2(i + 1, j), r = h2(i, j + 1), s = h2(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };
  const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.3 + 9, y * 2.3) * .27 + vn(x * 5.1, y * 5.1 + 7) * .18;
  // Eats the edges away and chars them. All distances are in em, so screen and export match.
  function burn(g, W, H, e, hard) {
    const im = g.getImageData(0, 0, W, H), d = im.data, pw = W / e, ph = H / e, reach = hard ? 4.2 : 2.2;
    const holes = hard ? [[pw * .035, ph * .62, 1.5],[pw * .97, ph * .8, 1.9],[pw * .5, ph * .985, 1.7],[pw * .02, ph * .02, 2.2],[pw * .985, ph * .985, 2.8]] : [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ex = x / e, ey = y / e; let q = Math.min(ex, ey, pw - ex, ph - ey);
      if (hard) for (const [a, b, r] of holes) { const t = Math.hypot(ex - a, ey - b) - r + .7; if (t < q) q = t; }
      if (q > reach) { if (x > reach * e && x < W - reach * e && q > reach + 3 && ey < ph - 8 && (ey > 6)) { const skip = Math.floor(Math.min(W - reach * e - 4 * e - x, W)); if (skip > 1 && ex > 6) x += skip - 1; } continue; }
      const i = (y * W + x) * 4, n = fbm(ex * .75, ey * .75);
      const k = q - (hard ? n * 1.9 - .25 : n * .5 - .1);
      if (k <= 0) { d[i+3] = 0; continue; }
      if (hard) {
        const f = k < .16 ? 1 : k < .55 ? 1 - (k - .16) * .55 : Math.max(0, .785 * (1 - (k - .55) / (1.5 + n * 1.3))), c = k < .16 ? [16,10,7] : k < .5 ? [44,22,10] : [104,58,20];
        for (let j = 0; j < 3; j++) d[i+j] += (c[j] - d[i+j]) * f;
        d[i+3] = Math.min(255, k * e * 255);
      } else { const f = Math.max(0, .55 * (1 - k / 1.7)); d[i] += (120 - d[i]) * f; d[i+1] += (76 - d[i+1]) * f; d[i+2] += (30 - d[i+2]) * f; d[i+3] = Math.min(255, k * e * 255); }
    }
    g.putImageData(im, 0, 0);
  }
  function blot(g, W, H, e, amt) {            // soft age stains
    for (let i = 0; i < 26; i++) { const x = h2(i, 3) * W, y = h2(i, 8) * H, r = (2 + h2(i, 5) * 7) * e, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(122,74,22,${amt * (.4 + h2(i, 9) * .6)})`); q.addColorStop(1, 'rgba(122,74,22,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  function paint(g, W, H, e, k, L, S, fam) {
    const ln = (x1, y1, x2, y2, col, w = Math.max(1, e * .035)) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    g.fillStyle = PAPERS[k][1]; g.fillRect(0, 0, W, H);
    const lh = S.gap * e, y0 = (L.mt + S.gap * .22) * e, mx = L.ml * e * .8;
    const vig = (a, c = '138,90,32') => { const r = g.createRadialGradient(W / 2, H / 2, W * .4, W / 2, H / 2, Math.hypot(W, H) * .58); r.addColorStop(0, `rgba(${c},0)`); r.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = r; g.fillRect(0, 0, W, H); };
    if (k === 'ruled') { for (let y = y0 % lh; y < H; y += lh) ln(0, y, W, y, '#5a86ad99'); ln(mx, 0, mx, H, '#c9524c99'); }
    if (k === 'ledger') { for (let y = y0 % lh; y < H; y += lh) ln(0, y, W, y, '#6a9a7c88'); for (const x of [mx - e * .22, mx, W - mx, W - mx + e * .22]) ln(x, 0, x, H, '#b8322fa0'); vig(.18); }
    if (k === 'grid') { for (let y = y0 % (lh / 2); y < H; y += lh / 2) ln(0, y, W, y, '#5c8f8248'); for (let x = 0; x < W; x += lh / 2) ln(x, 0, x, H, '#5c8f8248'); }
    if (k === 'dots') { g.fillStyle = '#6b5a4a80'; for (let y = lh / 4; y < H; y += lh / 2) for (let x = lh / 4; x < W; x += lh / 2) { g.beginPath(); g.arc(x, y, e * .07, 0, 7); g.fill(); } }
    if (k === 'old') vig(.36);
    if (k === 'parch') { blot(g, W, H, e, .16); vig(.4, '112,68,18'); }
    if (k === 'burnt') { blot(g, W, H, e, .22); vig(.5, '96,52,14'); }
    if (k === 'tea') { vig(.14); for (const [x, y, r, a] of [[W * .8, H * .72, 4.6, 1], [W * .2, H * .9, 3.4, .6]]) for (let i = 0; i < 90; i++) { const t = T * i / 90, q = vn(i * .13, r); g.strokeStyle = `rgba(122,70,20,${a * (.12 + q * .3)})`; g.lineWidth = e * (.12 + q * .22); g.beginPath(); g.arc(x, y, r * e + Math.sin(t * 3) * e * .06, t, t + T / 88); g.stroke(); } const s = g.createRadialGradient(W * .8, H * .72, 0, W * .8, H * .72, 4.5 * e); s.addColorStop(0, '#7a461400'); s.addColorStop(1, '#7a461426'); g.fillStyle = s; g.beginPath(); g.arc(W * .8, H * .72, 4.5 * e, 0, 7); g.fill(); }
    if (k === 'folded' || k === 'inland') { const fold = (x, y, w, h, v) => { const q = v ? g.createLinearGradient(x - e, 0, x + e, 0) : g.createLinearGradient(0, y - e, 0, y + e); q.addColorStop(0, '#0000'); q.addColorStop(.47, '#4a341c30'); q.addColorStop(.5, '#4a341c55'); q.addColorStop(.52, '#ffffff90'); q.addColorStop(1, '#fff0'); g.fillStyle = q; v ? g.fillRect(x - e, 0, e * 2, H) : g.fillRect(0, y - e, W, e * 2); }; fold(0, H / 3); fold(0, H * 2 / 3); if (k === 'folded') { fold(W / 2, 0, 0, 0, 1); vig(.2); } }
    if (k === 'inland') { g.strokeStyle = '#27527f'; g.lineWidth = e * .1; g.strokeRect(e * .8, e * .8, W - e * 1.6, H - e * 1.6); g.setLineDash([e * .3, e * .22]); g.lineWidth = e * .05; g.strokeRect(e * 1.1, e * 1.1, W - e * 2.2, H - e * 2.2); g.setLineDash([]); }
    if (k === 'telegram') { const y = (L.mt - 2.3) * e; ln(L.ml * e, y, W - L.ml * e, y, '#3a2c14', e * .13); ln(L.ml * e, y + e * .22, W - L.ml * e, y + e * .22, '#3a2c14', e * .04); g.fillStyle = '#3a2c14'; g.font = `600 ${e * 1.5}px ${fam}`; g.fillText(tr('টেলিগ্রাম', 'TELEGRAM'), L.ml * e, y - e * .6); vig(.2); }
    if (k === 'royal') { g.strokeStyle = '#a77b2c'; for (const [o, w] of [[.8, .16], [1.12, .05]]) { g.lineWidth = e * w; g.strokeRect(o * e, o * e, W - 2 * o * e, H - 2 * o * e); } for (const [x, y, a] of [[0, 0, 0], [W, 0, 1], [W, H, 2], [0, H, 3]]) { g.save(); g.translate(x, y); g.rotate(a * Math.PI / 2); g.scale(e, e); g.fillStyle = PAPERS.royal[1]; g.fillRect(.6, .6, 1.3, 1.3); g.strokeStyle = '#a77b2c'; g.lineWidth = .1; g.beginPath(); g.arc(1.25, 1.25, .42, 0, 7); g.moveTo(1.9, .95); g.bezierCurveTo(3.4, .9, 3.6, 2.1, 2.6, 2); g.bezierCurveTo(2.1, 1.9, 2.3, 1.4, 2.7, 1.55); g.moveTo(.95, 1.9); g.bezierCurveTo(.9, 3.4, 2.1, 3.6, 2, 2.6); g.bezierCurveTo(1.9, 2.1, 1.4, 2.3, 1.55, 2.7); g.stroke(); g.fillStyle = '#a77b2c'; g.beginPath(); g.arc(1.25, 1.25, .18, 0, 7); g.fill(); g.restore(); } }
    if (k === 'vine') { const o = 1 * e, per = 2 * (W + H - 4 * o), at = s => { const a = W - 2 * o, b = H - 2 * o; s = (s + per) % per; return s < a ? [o + s, o, 0] : s < a + b ? [W - o, o + s - a, 1] : s < 2 * a + b ? [W - o - (s - a - b), H - o, 2] : [o, H - o - (s - 2 * a - b), 3]; };
      g.strokeStyle = '#4c7a4a'; g.lineWidth = e * .09; g.beginPath(); const N = Math.round(per / e / 2.4) * 2; for (let i = 0; i <= N * 8; i++) { const [x, y, q] = at(per * i / N / 8), w = Math.sin(i / 8 * Math.PI) * e * .26, a = q * Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](x - Math.sin(a) * w, y + Math.cos(a) * w); } g.stroke();
      for (let i = 0; i < N; i++) { const [x, y, q] = at(per * (i + .5) / N); g.save(); g.translate(x, y); g.rotate(q * Math.PI / 2 + (i % 2 ? .6 : Math.PI - .6)); g.scale(e, e); if (i % 6 === 3) { g.fillStyle = '#c0485a'; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(Math.cos(T * j / 5) * .26, Math.sin(T * j / 5) * .26, .24, .17, T * j / 5, 0, 7); g.fill(); } g.fillStyle = '#ecc04a'; g.beginPath(); g.arc(0, 0, .13, 0, 7); g.fill(); } else { g.fillStyle = i % 4 < 2 ? '#6b9c5c' : '#4c7a4a'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-.32, -.5, 0, -.95); g.quadraticCurveTo(.32, -.5, 0, 0); g.fill(); } g.restore(); } }
    if (k === 'air') { const b = e * .75; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(b, b, W - 2 * b, H - 2 * b); g.clip('evenodd'); let i = 0; for (let x = -H; x < W; x += e * 1.9) { g.fillStyle = i++ % 2 ? '#2b4a8c' : '#b9312c'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.lineTo(x + H + e, 0); g.lineTo(x + e, H); g.fill(); } g.restore(); }
    const s = Math.max(1, W / 1000); g.save(); g.scale(s, s); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W / s, H / s); g.restore();
    if (k === 'burnt') burn(g, W, H, e, true); if (k === 'parch') burn(g, W, H, e, false);
  }
  const torn = k => k === 'burnt' || k === 'parch';
  return {lang:l => { en = l === 'en'; }, NAMES, stamp, corner, seal, SEALS, SEAL_INK, LABELS, label, PAPERS, EDGE, paint, torn};
})();
