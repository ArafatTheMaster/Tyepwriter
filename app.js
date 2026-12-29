{
const $ = id => document.getElementById(id), W = window;
const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
const bnNum = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const phone = matchMedia('(max-width:600px)'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- choices ---------- */
const PAPERS = Post.PAPERS;
const SIZES = {A4:[210,297],A3:[297,420],A5:[148,210],A6:[105,148],B5:[176,250],Letter:[216,279],Legal:[216,356],A4L:[297,210],Post:[152,102],Square:[210,210],Story:[135,240]};
const SIZE_N = {A4:'A4',A3:'A3',A5:'A5',A6:'A6',B5:'B5',Letter:'Letter',Legal:'Legal',A4L:'A4 আড়াআড়ি',Post:'পোস্টকার্ড',Square:'চৌকো',Story:'স্টোরি ৯:১৬'};
const INKS = {auto:['কাগজের সাথে মানানসই'],black:['গাঢ় কালো','#050403'],blue:['নীল','#142b6c'],red:['লাল','#8f1212'],green:['সবুজ','#124428'],violet:['বেগুনি','#421e6c'],sepia:['সেপিয়া','#482509']};
// the "auto" ink: the shade that suits each paper, always dark enough to read
const PAPER_INK = {cream:'#0b0705',white:'#050505',burnt:'#1f0a02',parch:'#2a1004',old:'#221005',folded:'#140c06',tea:'#1f0f05',air:'#0c1838',inland:'#0a1d45',telegram:'#17110a',royal:'#2b0d0a',vine:'#0c2413',ruled:'#0b1a4a',ledger:'#0d0b08',grid:'#0a1f1b',dots:'#0b0908',kraft:'#140903',rose:'#35091a',sky:'#0a1f33',mint:'#0a2616'};
const inkOf = k => k === 'auto' || !INKS[k] ? PAPER_INK[S.paper] || '#0b0705' : INKS[k][1];
const MACHINES = {red:['লাল','#a8322b','#7c211d','#f4ead6','#2b1a16'],green:['বোতল সবুজ','#2f5d4b','#1c3c30','#f2ecd8','#1b2a22'],coal:['কয়লা','#35363a','#1d1e21','#d9d6cd','#1a1a1c'],blue:['আকাশি','#4c7f96','#2f576a','#fbf5e6','#1d2d35'],mustard:['সরষে','#c08a22','#8a5f12','#2a2118','#f7ecd2'],rose:['গোলাপি','#c9808a','#96535f','#fff5ee','#3c1c22']};
const FONTS = {elite:['Special Elite','"Special Elite"'],prime:['Courier Prime','"Courier Prime"'],cutive:['Cutive Mono','"Cutive Mono"']};
const D = {lang:'bn',paper:'cream',size:'A4',ink:'auto',machine:'red',font:'elite',em:phone.matches?27:38,gap:1.7,curve:true,carriage:false,rough:true,strike:false,sound:'manual',vol:.8,bell:true,lamp:true,warm:.7,power:.8,spread:.55,flower:'shapla',stamp:true,seal:'round',sealInk:'navy',label:'none',layout:'unijoy',deep:.85,mar:.07,pz:.6,inkall:true,xw:'page',xf:'png',keys:true,fold:false,native:false};
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const S = Object.assign({}, D, load('khotkhot.set', {}));
const newInk = !load('khotkhot.ink2', 0); // one-time move of older letters from the paler black to the new ink
if (newInk) { if (S.ink === 'black') S.ink = 'auto'; S.deep = Math.max(S.deep, .85); }

/* ---------- letters: a cell is {c: cluster, x: struck, k: ink} ---------- */
const SAMPLE = 'প্রিয় ডায়েরি,\n\nবছরটা শেষ হয়ে এলো। এখন ছোট ছোট জিনিসগুলোই বেশি ভালো লাগে: ধীর সকাল, এক কাপ চা, একটা ভালো বই।\n\nDear Diary, next year I want to write more letters, by hand or by ';
let box = load('khotkhot.box', null), cur;
if (!Array.isArray(box) || !box.length) box = [{id:'l' + Date.now(), t:Date.now(), runs:[['black',0,SAMPLE]], sample:1}];
if (newInk) { box.forEach(l => l.runs.forEach(x => { if (x[0] === 'black') x[0] = 'auto'; })); save('khotkhot.ink2', 1); save('khotkhot.box', box); save('khotkhot.set', S); }
let cells = [], pos = 0, comp = null, undo = [], redo = [], lastKind = '';
const mk = (s, k = S.ink) => Bangla.split(s).map(c => ({c, x:0, k}));
const pack = () => { const r = []; for (const o of cells) { const l = r[r.length-1]; if (l && l[0] === o.k && l[1] === o.x) l[2] += o.c; else r.push([o.k, o.x, o.c]); } return r; };
const unpack = r => r.flatMap(([k, x, s]) => Bangla.split(s).map(c => ({c, x, k})));
const text = () => cells.filter(o => !o.x).map(o => o.c).join('');
let saveT;
let full = null;
function persist(now) { clearTimeout(saveT); if (full) return; const f = () => { cur.runs = pack(); if (!save('khotkhot.box', box) && !persist.warned) { persist.warned = 1; toast('এই ব্রাউজারে সেভ হচ্ছে না। লেখা রাখতে ডাউনলোড করে নিন।'); } save('khotkhot.cur', cur.id); }; now ? f() : saveT = setTimeout(f, 300); }
const saveSet = () => save('khotkhot.set', S);
function open(l) { if (cur) persist(true); cur = l; cells = unpack(l.runs); pos = cells.length; comp = null; undo = []; redo = []; rung = ''; view = null; draw(); }

/* ---------- layout, in em ---------- */
const cv = document.createElement('canvas').getContext('2d'); let wc = new Map(), bnFam = '"SubhaUser","SubhaLocal"';
const latin = () => FONTS[S.font][1], fam = () => `${latin()},${bnFam},"Tiro Bangla",monospace`;
let BK = 1.12;
function width(c) { if (c === '\n') return 0; let w = wc.get(c); if (w === undefined) { const bn = Bangla.isBn(c); cv.font = `100px ${bn ? bnFam + ',"Tiro Bangla"' : fam()}`; w = cv.measureText(c).width / 100 * (bn ? BK : 1); wc.set(c, w); } return w; }
let L = {lines:[], per:1};
function layout() {
  const pw = S.em, ph = pw * SIZES[S.size][1] / SIZES[S.size][0], ml = Math.max(pw * S.mar, {burnt:2.7,royal:2.3,vine:2.1,parch:1.9,inland:1.7,air:1.5}[S.paper] || .8), cw = pw - ml * 2, mt = Math.max(8, pw * .26), lh = S.gap, per = Math.max(3, Math.floor((ph - mt - pw * .1) / lh));
  const lines = []; let st = 0, x = 0, brk = -1;
  const xs = new Float32Array(cells.length + 1);
  const end = e => { lines.push({a:st, b:e}); st = e; x = 0; brk = -1; };
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i].c;
    if (c === '\n') { xs[i] = x; end(i + 1); continue; }
    const w = width(c);
    if (x + w > cw && c !== ' ' && i > st) {
      if (brk > st) { end(brk); for (let j = st; j < i; j++) { xs[j] = x; x += width(cells[j].c); } } else end(i);
    }
    xs[i] = x; x += w; if (c === ' ' || c === '-') brk = i + 1;
  }
  lines.push({a:st, b:cells.length});
  L = {lines, xs, pw, ph, ml, cw, mt, lh, per, pages:Math.max(1, Math.ceil(lines.length / per))};
}
function caret(p = pos) {
  let n = L.lines.length - 1; while (n > 0 && L.lines[n].a > p) n--;
  let x = p === L.lines[n].a ? 0 : L.xs[p-1] + width(cells[p-1].c);
  if (x > L.cw + .3) { if (n === L.lines.length - 1 || L.lines[n+1].a === p) return {n:n + 1, x:0, hang:1}; x = L.cw; }
  return {n, x};
}
const inkW = () => S.deep * .034;
const hash = (c, x) => { let h = Math.round(x * 50) * 7919 + 17; for (const q of c) h = (h ^ q.codePointAt(0)) * 16777619 >>> 0; return h; };
const wear = (o, x) => { const h = hash(o.c, x); return S.rough ? [((h & 15) / 15 - .5) * .07, 1 - (.26 - (h >> 4 & 15) / 58) * (1.05 - S.deep), ((h >> 8 & 15) / 15 - .5) * 2.4] : [0, 1, 0]; };

/* ---------- drawing the sheet ---------- */
let E = 14, platY = 300, SW = 600, shownPage = -1, view = null, at = {n:0,x:0}, lineEls = [], fresh = null;
const cornerSvg = () => Post.corner({...S, t:cur.t}), inset = () => Post.EDGE[S.paper] ? 1.9 : 1.1;
let paperKey = '';
function drawPaper() {
  const c = $('paper'), q = Math.min(2, devicePixelRatio || 1) * (Post.torn(S.paper) ? .8 : 1), w = Math.round(L.pw * E * q), hh = Math.round(L.ph * E * q), key = [S.paper, S.size, S.gap, S.em, w, hh, fontOk, S.paper === 'telegram' && S.lang].join();
  $('sheet').classList.toggle('torn', Post.torn(S.paper)); if (key === paperKey) return; paperKey = key;
  c.width = w; c.height = hh; Post.paint(c.getContext('2d', {willReadFrequently:Post.torn(S.paper)}), w, hh, w / L.pw, S.paper, L, S, bnFam + ',"Tiro Bangla",serif');
}
function decorate() {
  const e = E, box = (side, w, r, s) => `<div style="position:absolute;${side}:${(side === 'left' ? inset() + .9 : inset() + .2) * e}px;top:${inset() * e}px;width:${w * e}px;height:${w * r * e}px">${s.replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')}</div>`;
  let h = '';
  if ((view ? view.page : shownPage) === 0) { if (S.flower !== 'none' || S.stamp) h += box('right', cornerW(), 145 / 225, cornerSvg()); if (S.label !== 'none') h += box('left', labelW(), 70 / 170, Post.label(S.label)); }
  $('deco').innerHTML = h;
}
const cornerW = () => L.pw * .27, labelW = () => L.pw * .21;
const pageOf = n => Math.floor(n / L.per);
function drawLines(pg) {
  const host = $('lines'), first = pg * L.per, last = Math.min(L.lines.length, first + L.per);
  for (let k = 0; k < L.per; k++) {
    const n = first + k, l = n < last ? L.lines[n] : null; let el = lineEls[k];
    if (!l) { if (el && el.sig) { el.sig = ''; el.textContent = ''; } continue; }
    if (!el) { el = lineEls[k] = document.createElement('div'); el.className = 'ln'; host.append(el); }
    el.style.top = `${(L.mt + k * L.lh) * E}px`; el.style.left = `${L.ml * E}px`;
    let sig = ''; for (let i = l.a; i < l.b; i++) { const o = cells[i]; sig += o.c + (o.x ? '×' : '') + o.k[0] + o.k[2]; }
    if (el.sig === sig && !(fresh && fresh.i >= l.a && fresh.i < l.b)) continue;
    el.sig = sig; el.textContent = '';
    for (let i = l.a; i < l.b; i++) {
      const o = cells[i]; if (o.c === '\n' || o.c === ' ' && !o.x) continue;
      const x = L.xs[i], [dy, op, rot] = wear(o, x), s = document.createElement('i');
      s.className = (Bangla.isBn(o.c) ? 'bn' : '') + (o.x ? ' x' : '') + (fresh && i >= fresh.i && i < fresh.j ? ' new' : '');
      s.style.cssText = `left:calc(var(--e)*${x.toFixed(3)});color:${inkOf(o.k)};opacity:${op.toFixed(2)};transform:translateY(${dy.toFixed(3)}em) rotate(${rot.toFixed(1)}deg)`;
      s.textContent = o.c === ' ' ? '\u00a0' : o.c; el.append(s);
    }
  }
}
function place(ret) {
  const n = view ? view.n : at.n, pg = view ? view.page : pageOf(at.n), k = view ? view.k : at.n % L.per;
  const pwpx = L.pw * E, cx = -pwpx / 2 + (L.ml + at.x) * E;
  const y = platY - (L.mt + k * L.lh) * E - E * .42 - 11;
  $('sheet').style.transform = `translate(${-pwpx / 2}px,${y}px)`;
  $('world').classList.toggle('ret', !!ret); $('sled').classList.toggle('ret', !!ret);
  const room = Math.max(0, SW / 2 - 30);
  const wx = S.carriage ? -cx : 0, sx = S.carriage ? 0 : Math.max(-room, Math.min(room, cx));
  $('world').style.transform = `translateX(${wx}px)`; $('sled').style.transform = $('beam').style.transform = `translateX(${sx}px)`;
  $('roller').style.setProperty('--roll', `${(at.n * 12) % 60}px`);
  $('ta').style.top = `${platY - 30}px`;
}
function draw(ret) {
  layout(); at = caret(); const pg = view ? view.page : pageOf(at.n);
  if (pg !== shownPage) { shownPage = pg; for (const e of lineEls) if (e) e.sig = ''; decorate(); }
  drawLines(pg); place(ret); fresh = null; status();
}
function status() {
  const n = cells.reduce((a, o) => a + (!o.x && o.c !== '\n'), 0);
  $('count').textContent = `${bnNum(n.toLocaleString('en-IN'))} অক্ষর`;
  $('bPage').textContent = `${SIZE_N[S.size]}  ${bnNum((view ? view.page : pageOf(at.n)) + 1)}/${bnNum(Math.max(L.pages, pageOf(at.n) + 1))}`;
}
function resize() {
  const r = $('stage').getBoundingClientRect(); SW = r.width; platY = Math.round(r.height - Math.min(96, r.height * .32));
  layout(); E = Math.min(SW * (phone.matches ? .88 + S.pz * .08 : .72 + S.pz * .18), 620 + S.pz * 380) / L.pw; if (S.carriage) E *= 1.15;
  const sh = $('sheet').style; sh.setProperty('--e', E + 'px'); sh.width = L.pw * E + 'px'; sh.height = L.ph * E + 'px'; sh.setProperty('--bk', BK); sh.setProperty('--bo', bnBase); sh.setProperty('--lf', fam()); sh.setProperty('--ink-w', (inkW() * E).toFixed(2) + 'px'); sh.setProperty('--bf', bnFam + ',"Tiro Bangla",serif'); sh.backgroundColor = PAPERS[S.paper][1];
  $('clip').style.height = platY + 'px'; $('roller').style.top = platY - 2 + 'px'; const rw = Math.min(L.pw * E + 26, S.carriage ? 1e4 : SW - 62); $('roller').style.width = rw + 'px'; $('roller').style.marginLeft = -rw / 2 + 'px';
  $('sled').style.top = platY - 2 + 'px'; $('shade').style.bottom = 'auto'; $('shade').style.height = platY - 2 + 'px';
  $('lean').className = $('sheet').className = S.curve ? 'curve' : '';
  for (const e of lineEls) if (e) e.sig = ''; $('lines').textContent = ''; lineEls = []; drawPaper(); shownPage = -1; draw();
}
let bnBase = 0;
function lampStops() { const w = S.warm, k = .8 + S.power * .2, c = (r, g, b, m = 1) => `rgb(${[r, g, b].map(v => Math.round(Math.min(255, v * m))).join()})`; return [[0, c(255, 251 - w * 12, 240 - w * 40, k)], [.4, c(255, 243 - w * 16, 226 - w * 46, k * .97)], [.78, c(178, 172, 160)], [1, c(96, 102, 98)]]; }
function light() {
  const w = S.warm, g = `255,${Math.round(232 - w * 60)},${Math.round(205 - w * 125)}`, p = S.power, b = $('beam').style, sp = 14 + S.spread * 40;
  document.body.classList.toggle('day', !S.lamp);
  const R = document.documentElement.style;
  R.setProperty('--room', S.lamp ? '#1b3a30' : '#c9d3bf'); R.setProperty('--room2', S.lamp ? '#0b1a15' : '#93a892');
  b.background = S.lamp ? `radial-gradient(${sp * 11}px ${240 + sp * 7}px at 50% 50%,${lampStops().map(([o, c]) => `${c} ${o * 100}%`).join(',')})` : 'none';
  machine();
}
function machine() {
  const m = MACHINES[S.machine], R = document.documentElement.style; ['--body','--body2','--key','--keyink'].forEach((k, i) => R.setProperty(k, m[i+1]));
  $('sledsvg').innerHTML = sled(m);
}
function sled(m) {
  const ink = inkOf(S.ink); let bars = '';
  for (let i = 0; i < 27; i++) { const a = (-62 + i * 124 / 26) * Math.PI / 180; bars += `<path d="M${Math.sin(a) * 34} ${100 - Math.cos(a) * 24}L${Math.sin(a) * 84} ${92 - Math.cos(a) * 46}" stroke="${i % 2 ? '#b9bdbd' : '#e6e8e8'}" stroke-width="2.200"/>`; }
  const spool = (x, id) => `<circle cx="${x}" cy="30" r="21" fill="#17181a"/><circle cx="${x}" cy="30" r="17" fill="${ink}" stroke="#0005"/><g class="spool" id="${id}"><circle cx="${x}" cy="30" r="9" fill="#cfd3d3"/><path d="M${x - 9} 30h18M${x - 4.5} 22.200l9 15.600M${x + 4.500} 22.200l-9 15.600" stroke="#555" stroke-width="1.500"/></g>`;
  return `<path d="M-88 34Q-88 14 -66 12H66Q88 14 88 34V104H-88Z" fill="${m[2]}"/><path d="M-88 34Q-88 14 -66 12H66Q88 14 88 34" fill="none" stroke="#fff4" stroke-width="2"/><path d="M-46 104Q-46 36 0 34Q46 36 46 104Z" fill="#101113"/><g stroke-linecap="round">${bars}</g>${spool(-62,'sp1')}${spool(62,'sp2')}<path d="M-47 16L-12 1H12L47 16" fill="none" stroke="${ink}" stroke-width="5"/><path d="M-13 -9V12M13 -9V12" stroke="#d5d9d9" stroke-width="3.500" stroke-linecap="round"/>${S.lamp ? `<path d="M30 12L36 -2" stroke="#cfd3d3" stroke-width="3"/><path d="M27 -9L45 -3L38 4L29 1Z" fill="${m[1]}" stroke="#0005"/><ellipse cx="33" cy="-6" rx="8" ry="3" transform="rotate(18 33 -6)" fill="#ffe9b8"/>` : ''}`;
}

/* ---------- machine motion ---------- */
let spin = 0, rung = '';
function strike(ch) {
  spin += 24; for (const i of ['sp1','sp2']) { const s = $(i); if (s) s.style.transform = `rotate(${spin}deg)`; }
  if (calm) return;
  const j = $('jolt'); j.classList.remove('hit'); void j.offsetWidth; j.classList.add('hit');
  const a = ((ch.codePointAt(0) * 37) % 27 / 26 - .5) * 118;
  $('arm').getAnimations().forEach(x => x.cancel());
  $('arm').animate([{opacity:1,transform:`rotate(${a}deg) scaleY(.55)`},{opacity:1,transform:'rotate(0) scaleY(1)',offset:.3},{opacity:1,transform:'rotate(0) scaleY(.98)',offset:.42},{opacity:0,transform:`rotate(${a}deg) scaleY(.55)`}], {duration:135});
}
const SOUNDS = {manual:['ভারী টাইপরাইটার'],portable:['পোর্টেবল টাইপরাইটার'],topre:['নরমাল কিবোর্ড (রাবার ডোম)'],mxblue:['Cherry MX Blue, ক্লিকি'],mxbrown:['Cherry MX Brown'],mxblack:['Cherry MX Black'],holypanda:['Holy Panda'],turquoise:['গভীর থক'],bluealps:['Blue Alps'],buckling:['পুরনো IBM কিবোর্ড']};
if (!SOUNDS[S.sound] && S.sound !== 'off') S.sound = {mblue:'mxblue',mbrown:'mxbrown',mthock:'turquoise',mnormal:'topre',mlaptop:'topre',electric:'portable'}[S.sound] || 'manual';
const snd = n => { if (S.sound === 'off') return; Sound.use(S.sound); Sound.act(n); }, tap = ch => { if (S.sound === 'off') return; Sound.use(S.sound); ch === ' ' ? Sound.act('space') : Sound.key(ch); };
const release = () => { if (S.sound !== 'off') Sound.up(); };
addEventListener('keyup', e => { if (e.target.tagName !== 'INPUT') release(); });
const swing = () => { const l = $('lever'); l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); };
function after(prev, kind, ch) {              // sound + movement for one keystroke
  const wrapped = at.n > prev.n, full = pageOf(at.n) !== pageOf(prev.n);
  if (kind === 'type') { strike(ch); tap(ch); }
  if (kind === 'nl') snd('enter');
  if (wrapped) { swing(); if (kind !== 'nl') snd('wrap'); rung = ''; }
  else if (kind === 'type' && S.bell && at.x > L.cw - 4.2 && prev.x <= at.x && rung !== 'l' + at.n) { rung = 'l' + at.n; snd('bell'); }
  if (at.x < L.cw - 5) rung = '';
}

/* ---------- editing ---------- */
function mark(kind) { if (kind !== lastKind || kind === 'big' || undo.length === 0 || mark.n++ > 20) { undo.push({r:pack(), p:pos}); if (undo.length > 120) undo.shift(); mark.n = 0; } redo = []; lastKind = kind; }
function step(from, to) { if (!from.length) return; endComp(); to.push({r:pack(), p:pos}); const s = from.pop(); cells = unpack(s.r); pos = Math.min(s.p, cells.length); lastKind = ''; draw(); persist(); snd('click'); }
function put(s, quiet) {                       // insert at the caret, joining marks onto the previous cluster
  view = null; const prev = at, p = cells[pos-1]; let add;
  if (p && !p.x && p.c !== '\n' && s !== '\n') { const j = Bangla.split(p.c + s); if (j[0] !== p.c) { cells.splice(pos - 1, 1); pos--; add = j.map(c => ({c, x:0, k:S.ink})); } }
  add ||= mk(s); cells.splice(pos, 0, ...add); fresh = {i:pos, j:pos + add.length}; pos += add.length;
  const nl = s === '\n'; layout(); const nx = caret(); draw(nx.n > prev.n); persist();
  if (!quiet) after(prev, nl ? 'nl' : 'type', s);
}
function setComp(roman) {
  view = null; const prev = at;
  if (!comp) comp = {a:pos, n:0, r:''};
  const nw = mk(comp.o || Bangla.word(roman)), old = cells.slice(comp.a, comp.a + comp.n); let same = 0; while (same < nw.length && same < old.length && nw[same].c === old[same].c) same++;
  cells.splice(comp.a, comp.n, ...nw); fresh = {i:comp.a + Math.min(same, nw.length - 1), j:comp.a + nw.length}; if (roman.length < comp.r.length) fresh = null;
  const grew = roman.length > comp.r.length; comp.n = nw.length; comp.r = roman; pos = comp.a + comp.n;
  if (!roman) comp = null;
  layout(); const nx = caret(); draw(nx.n > prev.n); persist(); sug(); if (grew) after(prev, 'type', roman.slice(-1));
}
function endComp() { if (comp) { comp = null; sug(); } }
const PHON = /[A-Za-z`^:]/;
function key(ch) {                             // one printable character from any keyboard
  Sound.init(); if (ch === ' ') lastKind = ''; if (ch !== '\n') mark('t');
  if (S.lang === 'bn' && (S.layout !== 'roman' || Bangla.isBn(ch))) {
    endComp(); ch = Bangla.isBn(ch) ? ch : Bangla.LAYOUT[S.layout][ch] || Bangla.single(ch);
    if (ch !== '\n' && Bangla.isBn(ch)) {
      const p = cells[pos-1], [rep, add] = Bangla.join(p && !p.x ? p.c : '', ch);
      if (rep !== null) { cells.splice(--pos, 1); if (add) { cells.splice(pos++, 0, {c:rep, x:0, k:p.k}); ch = add; } else ch = rep; } else ch = add;
    }
  } else if (S.lang === 'bn') {
    if (PHON.test(ch) && !(ch === ':' && !comp)) { if (comp) comp.o = null; return setComp((comp ? comp.r : '') + ch); }
    endComp(); ch = Bangla.single(ch);
  } else if (comp) endComp();
  if (ch === '\n') mark('big');
  put(ch); sug();
}
function back() {
  Sound.init(); view = null; if (comp) { comp.o = null; const r = comp.r.slice(0, -1); snd('back'); return setComp(r); }
  if (!pos) return snd('click'); mark('b'); const prev = at;
  if (S.strike) { let i = pos - 1; while (i >= 0 && (cells[i].x || cells[i].c === '\n')) i--; if (i < 0) return; cells[i].x = 1; fresh = {i, j:i + 1}; strike('x'); tap('x'); }
  else { const o = cells[pos-1], cp = [...o.c]; if (cp.length > 1 && Bangla.isBn(o.c)) { cp.pop(); if (cp[cp.length-1] === '্') cp.pop(); cells[pos-1] = {...o, c:cp.join('')}; } else { cells.splice(--pos, 1); } snd('back'); }
  draw(at.n > 0 && caret().n < prev.n); persist(); sug();
}
function del() { if (pos < cells.length) { mark('b'); endComp(); cells.splice(pos, 1); snd('back'); draw(); persist(); } }
function move(p, n) { endComp(); view = null; const o = at.n; pos = Math.max(0, Math.min(cells.length, p)); lastKind = ''; draw(); snd(at.n !== o || n ? 'feed' : 'click', .7); }
function updown(d) { const n = Math.max(0, Math.min(L.lines.length - 1, at.n + d)), l = L.lines[n]; move(near(n, at.x), 1); }
function near(n, x) { const l = L.lines[n]; let b = l.a, bd = Math.abs(x); const e = l.b > l.a && cells[l.b-1].c === '\n' ? l.b - 1 : l.b; for (let i = l.a; i < e; i++) { const d = Math.abs(L.xs[i] + width(cells[i].c) - x); if (d < bd) { bd = d; b = i + 1; } } return b; }
function paste(t) { if (!t) return; endComp(); mark('big'); t = t.replace(/\r\n?/g, '\n').replace(/\t/g, '    '); const add = mk(t); cells.splice(pos, 0, ...add); pos += add.length; view = null; draw(); persist(); snd('paper'); }

/* ---------- keyboards ---------- */
const ta = $('ta'), SENT = '\u200b\u200b'; let ime = 0;
const resetTa = () => { ta.value = SENT; try { ta.setSelectionRange(2, 2); } catch {} };
const focusTa = () => { ta.focus({preventScroll:true}); resetTa(); };
const flash = c => { const q = [...document.querySelectorAll('.k')].find(k => k.dataset.c === c || k.dataset.c === c.toLowerCase() || k.dataset.s === c); if (q) { q.classList.add('dn'); setTimeout(() => q.classList.remove('dn'), 110); } };
let playing = null;
addEventListener('keydown', e => {
  const t = e.target, field = t !== ta && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
  if (e.key === 'Escape') { if (playing) stopPlay(); else if (!$('panel').hidden) close(); else ta.blur(); return; }
  if (field || e.isComposing || e.key === 'Process') return;
  const mod = e.ctrlKey || e.metaKey, gr = e.getModifierState && e.getModifierState('AltGraph');
  if (mod && !gr) {
    const k = e.key.toLowerCase();
    if (k === 'z') { e.preventDefault(); e.shiftKey ? step(redo, undo) : step(undo, redo); }
    else if (k === 'y') { e.preventDefault(); step(redo, undo); }
    else if (k === 'c' && !String(getSelection())) { e.preventDefault(); copy(); }
    else if (k === 'm') { e.preventDefault(); lang(); }
    else if (k === 'v') focusTa();
    return;
  }
  if (e.altKey && !gr) return;
  if (t.tagName === 'BUTTON' && /^(Enter| |Tab)$/.test(e.key)) return;
  if (playing) { stopPlay(); }
  const pg = L.per, act = {Enter:() => key('\n'), Backspace:back, Delete:del, Tab:() => { Sound.init(); mark('t'); endComp(); put('    '); }, ArrowLeft:() => move(pos - 1), ArrowRight:() => move(pos + 1), ArrowUp:() => updown(-1), ArrowDown:() => updown(1), PageUp:() => updown(-pg), PageDown:() => updown(pg), Home:() => move(L.lines[Math.min(at.n, L.lines.length - 1)].a), End:() => move(near(Math.min(at.n, L.lines.length - 1), 1e3))}[e.key];
  if (act) { if (e.key === 'Tab' && t !== ta && t !== document.body) return; e.preventDefault(); flash(e.key); Sound.init(); act(); }
  else if (e.key.length === 1 || (e.key !== 'Unidentified' && [...e.key].length === 1)) { e.preventDefault(); flash(e.key); key(e.key); }
});
ta.addEventListener('beforeinput', e => {
  if (e.isComposing || /Composition/.test(e.inputType)) return;
  if (e.inputType.startsWith('deleteContentB') || e.inputType.startsWith('deleteWordB')) { e.preventDefault(); back(); resetTa(); }
  else if (/insertLineBreak|insertParagraph/.test(e.inputType)) { e.preventDefault(); key('\n'); }
  else if (e.inputType === 'insertText' && e.data) { e.preventDefault(); feed(e.data); }
});
function feed(s) { Bangla.isBn(s) && [...s].length > 1 ? (Sound.init(), endComp(), mark('t'), put(s), sug()) : [...s].forEach(key); }
ta.addEventListener('compositionstart', () => { endComp(); mark('big'); ime = {a:pos, n:0, s:''}; });
const imeSet = s => { if (!ime || s === ime.s) return; Sound.init(); const prev = at, grew = s.length > ime.s.length, a = mk(s); cells.splice(ime.a, ime.n, ...a); ime.n = a.length; pos = ime.a + a.length; if (a.length) fresh = {i:pos - 1, j:pos}; ime.s = s; view = null; layout(); draw(caret().n > prev.n); persist(); if (grew) after(prev, 'type', s.slice(-1)); else snd('back'); };
ta.addEventListener('compositionupdate', e => imeSet(e.data || ''));
ta.addEventListener('compositionend', e => { imeSet(e.data || ''); ime = 0; setTimeout(resetTa); });
ta.addEventListener('input', e => { if (ime || e.isComposing) return; const v = ta.value.replace(/\u200b/g, ''); if (v) feed(v); else if (ta.value.length < 2) back(); resetTa(); });
addEventListener('paste', e => { if (e.target !== ta && /INPUT/.test(e.target.tagName)) return; e.preventDefault(); paste(e.clipboardData.getData('text/plain')); resetTa(); });

const R1 = 'qwertyuiop', R2 = 'asdfghjkl', R3 = 'zxcvbnm', NUM = '1234567890', SY2 = '@#$&*()\'"', SY3 = '%-+=/;:';
const BNK = {q:'ৎ',w:'ও',e:'এ',r:'র',t:'ত',y:'য়',u:'উ',i:'ই',o:'অ',p:'প',a:'আ',s:'স',d:'দ',f:'ফ',g:'গ',h:'হ',j:'জ',k:'ক',l:'ল',z:'য',x:'ক্স',c:'চ',v:'ভ',b:'ব',n:'ন',m:'ম',I:'ঈ',U:'ঊ',O:'ও',T:'ট',D:'ড',N:'ণ',R:'ড়',S:'শ',Y:'য়'};
const VOWS = [['অ','ঃ'],['আ','ৎ'],['ই','ঈ'],['উ','ঊ'],['এ','ঐ'],['ও','ঔ'],['ো','ৌ'],['ঋ','ৃ'],['ঁ','ং'],['।','?']];
let shift = 0, sym = false;
function keys() {
  const P = phone.matches, up = shift > 0, bn = S.lang === 'bn';
  const dir = bn && S.layout !== 'roman' && !sym, M = dir ? Bangla.LAYOUT[S.layout] : null, show = x => /^[\u0981-\u0983\u09be-\u09cd\u09d7]/.test(x) ? '\u25cc' + x : x;
  const k = (c, s) => {
    const v = up ? c.toUpperCase() : c, o = up ? c : c.toUpperCase(), main = sym ? s : v, alt = sym ? '' : dir ? o : s;
    const small = dir ? show(M[o] || '') : sym ? '' : bn ? (BNK[v] || BNK[c]) : s, big = dir ? show(M[v] || v) : bn && /\d/.test(main) ? bnNum(main) : main;
    return `<button class="k" data-c="${esc(main)}" data-s="${esc(alt)}" tabindex="-1"><small>${esc(small)}</small><b>${esc(big)}</b></button>`;
  };
  const vrow = dir ? `<div class="kr v">${VOWS.map(([x, y]) => { if (up) [x, y] = [y, x]; return `<button class="k" data-c="${x}" data-s="${y}" tabindex="-1"><small>${show(y)}</small><b>${show(x)}</b></button>`; }).join('')}</div>` : '';
  $('keys').classList.toggle('five', !!vrow);
  const f = (id, h, cls = '', l = '') => `<button class="k w ${cls}" data-f="${id}" tabindex="-1" aria-label="${l}">${h}</button>`;
  const r = (a, b) => [...a].map((c, i) => k(c, b[i])).join('');
  const sh = f('shift', ic('shift'), up ? 'on' : '', 'শিফট'), bk = f('back', ic('bksp'), '', 'মুছুন'), en = f('enter', ic('ent'), '', 'নতুন লাইন');
  const pun = (c, s) => `<button class="k" data-c="${esc(up ? s : c)}" data-s="${esc(s)}" tabindex="-1"><small>${s}</small><b>${esc(bn && c === '.' ? '।' : c)}</b></button>`;
  const lg = f('lang', bn ? 'বাং' : 'EN', '', 'ভাষা বদলান'), nm = f('sym', sym ? 'abc' : (bn ? '১২৩' : '123'), '', 'সংখ্যা ও চিহ্ন'), mic = SR ? f('mic', ic('mic'), rec ? 'on' : '', 'মুখে বলে লিখুন') : '', sp = `<button class="k sp" data-c=" " tabindex="-1" aria-label="স্পেস"></button>`;
  $('keys').innerHTML = vrow + (P
    ? `<div class="kr">${r(R1, NUM)}</div><div class="kr">${r(R2, SY2)}</div><div class="kr">${sh}${r(R3, SY3)}${bk}</div><div class="kr">${nm}${lg}${mic}${sp}${pun(',', '!')}${pun('.', '?')}${en}</div>`
    : `<div class="kr">${f('tab', ic('tab'), '', 'ট্যাব')}${r(R1, NUM)}${bk}</div><div class="kr">${f('caps', ic('caps'), shift === 2 ? 'on' : '', 'ক্যাপস লক')}${r(R2, SY2)}${en}</div><div class="kr">${sh}${r(R3, SY3)}${pun(',', '!')}${pun('.', '?')}${sh}</div><div class="kr">${lg}${mic}${sp}${f('native', ic('kbd'), S.native ? 'on' : '', 'ফোনের নিজের কিবোর্ড')}${nm}</div>`);
}
function sug() {
  const o = comp ? Bangla.options(comp.r) : []; $('sug').innerHTML = o.map(x => `<button tabindex="-1">${esc(x)}</button>`).join('');
  if (!comp && S.lang === 'bn' && S.layout === 'roman' && !cells.length) $('sug').innerHTML = `<button tabindex="-1" disabled>${S.lang === 'bn' ? 'লিখুন: ami → আমি' : ''}</button>`;
}
$('sug').addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('button'); if (!b || !comp) return; comp.o = b.textContent; const r = comp.r; setComp(r); endComp(); Sound.init(); put(' '); });
const LAY = {unijoy:['ইউনিজয় (বিজয়ের মতো)'],jatiya:['জাতীয়'],probhat:['প্রভাত'],roman:['বাংলিশ']};
function lang() { endComp(); S.lang = S.lang === 'bn' ? 'en' : 'bn'; saveSet(); keys(); sug(); Post.lang(S.lang); drawPaper(); decorate(); if (/flower|paper/.test(openP)) again(); toast(S.lang === 'bn' ? `বাংলা, ${LAY[S.layout][0]}` : 'English'); snd('click'); }
{
  const act = {back, enter:() => key('\n'), tab:() => { mark('t'); endComp(); put('    '); }, shift:() => { shift = shift ? 0 : 1; keys(); snd('click'); }, caps:() => { shift = shift === 2 ? 0 : 2; keys(); snd('click'); }, sym:() => { sym = !sym; keys(); snd('click'); }, lang, mic:() => mic(), native:() => nativeKb()};
  let rep, hold, held = new Map();
  $('keys').addEventListener('pointerdown', e => {
    const b = e.target.closest('.k'); if (!b) return; e.preventDefault(); if (playing) stopPlay(); Sound.init(); b.classList.add('dn');
    const o = {b, done:false}; held.set(e.pointerId, o);
    if (b.dataset.f) { o.done = true; if (b.dataset.f === 'mic') { o.done = false; return; } act[b.dataset.f](); if (b.dataset.f === 'back') { clearTimeout(rep); rep = setTimeout(function go() { back(); rep = setTimeout(go, 75); }, 420); } return; }
    if (b.dataset.s) hold = setTimeout(() => { if (!o.done) { o.done = true; key(b.dataset.s); b.classList.remove('dn'); } }, 380);
    else { o.done = true; key(b.dataset.c); }
  });
  const up = e => { const o = held.get(e.pointerId); if (!o) return; held.delete(e.pointerId); release(); clearTimeout(rep); clearTimeout(hold); o.b.classList.remove('dn'); if (o.done || e.type === 'pointercancel') return; o.done = true; if (o.b.dataset.f === 'mic') return mic(); key(o.b.dataset.c); if (shift === 1) { shift = 0; keys(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  $('keys').addEventListener('contextmenu', e => e.preventDefault());
}
function nativeKb() { S.native = !S.native; saveSet(); ta.inputMode = S.native ? 'text' : 'none'; ta.blur(); if (S.native) S.keys = false; shell(); setTimeout(focusTa, 60); }

/* ---------- voice ---------- */
const SR = W.SpeechRecognition || W.webkitSpeechRecognition; let rec = null;
function mic() {
  if (rec) { rec.stop(); return; }
  try { rec = new SR(); } catch { return; } rec.lang = S.lang === 'bn' ? 'bn-BD' : 'en-US'; rec.continuous = true; rec.interimResults = false;
  rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) play(e.results[i][0].transcript.trim() + ' ', true); };
  rec.onerror = e => { if (/not-allowed|service|audio/.test(e.error)) toast('এখানে মাইক্রোফোন পাওয়া যাচ্ছে না। কিবোর্ডে লিখুন।'); };
  rec.onend = () => { rec = null; keys(); }; try { rec.start(); toast('বলুন, মেশিন লিখছে'); } catch { rec = null; } keys();
}

/* ---------- replay: the machine types by itself ---------- */
let queue = [];
function play(s, more) { const q = Bangla.split(s).map(c => ({c, x:0, k:S.ink})); if (more) { queue.push(...q); if (!playing) tick(); } }
function tick() { const o = queue.shift(); if (!o) { playing = null; return; } endComp(); const ink = S.ink; S.ink = o.k in INKS ? o.k : ink; put(o.c); if (o.x) cells[pos-1].x = 1; S.ink = ink; playing = setTimeout(tick, o.c === '\n' ? 480 : at.x < .01 ? 420 : 70 + Math.random() * 95 + (/[।.,;!?]/.test(o.c) ? 170 : 0)); }
function replay() { if (!cells.length) return toast('আগে কিছু লিখুন'); close(); persist(true); endComp(); Sound.init(); full = cells; queue = cells.map(o => ({...o})); cells = []; pos = 0; draw(); playing = setTimeout(tick, 500); watch(); }
function watch() { if (!full) return; if (!playing && !queue.length) { full = null; return; } setTimeout(watch, 300); }
function stopPlay() { clearTimeout(playing); playing = null; queue = []; if (full) { cells = full; pos = cells.length; full = null; draw(); persist(true); } }

/* ---------- rolling the paper by wheel, drag or tap ---------- */
{
  const st = $('stage'); let acc = 0, d = null;
  const roll = n => { const base = view ? view.n : at.n, m = Math.max(0, Math.min(L.lines.length - 1, base + n)); if (m === base) return; endComp(); view = {n:m, page:pageOf(m), k:m % L.per}; draw(); snd('feed'); };
  st.addEventListener('wheel', e => { e.preventDefault(); acc += e.deltaMode ? e.deltaY * 20 : e.deltaY; const s = L.lh * E; const n = Math.trunc(acc / s); if (n) { acc -= n * s; roll(n); } }, {passive:false});
  st.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; Sound.init(); if (playing) stopPlay(); d = {y:e.clientY, x:e.clientX, m:0, moved:false}; try { st.setPointerCapture(e.pointerId); } catch {} });
  st.addEventListener('pointermove', e => { if (!d) return; const n = Math.trunc((d.y - e.clientY) / (L.lh * E)); if (n !== d.m) { d.moved = true; roll(n - d.m); d.m = n; } });
  st.addEventListener('pointerup', e => {
    if (!d) return; const m = d.moved; d = null; if (!$('panel').hidden) { close(); return; }
    if (!m) { // tap: find the nearest line on screen
      let best = null, bd = 1e9; const pg = view ? view.page : pageOf(at.n);
      lineEls.forEach((el, k) => { const n = pg * L.per + k; if (!el || n >= L.lines.length) return; const r = el.getBoundingClientRect(), y = Math.abs(r.bottom - E * .4 - e.clientY); if (y < bd) { bd = y; best = [n, r]; } });
      if (best && bd < 60) { const scale = $('sheet').getBoundingClientRect().width / (L.pw * E) || 1; const pr = best[1]; move(near(best[0], (e.clientX - pr.left) / E / (S.curve ? Math.min(1, scale) : 1)), 1); }
    }
    focusTa();
  });
}

/* ---------- panels ---------- */
const panel = $('panel'); $('mach').append(panel); let openP = null;
const chips = (id, o, sel, sw) => `<div class="ch" data-set="${id}">${Object.entries(o).map(([k, v]) => `<button data-v="${k}" aria-pressed="${String(sel) === k}">${sw ? `<span class="sw" style="background:${v[1]}"></span>` : ''}${v[0]}</button>`).join('')}</div>`;
const chk = (id, l) => `<label class="c"><input type="checkbox" id="s-${id}" data-chk="${id}" ${S[id] ? 'checked' : ''}>${l}</label>`;
const rng = (id, l, a = 0, b = 1, st = .05) => `<label class="r"><span>${l}</span><input type="range" id="s-${id}" data-rng="${id}" min="${a}" max="${b}" step="${st}" value="${S[id]}"></label>`;
const FS = [9, 36], fsNow = () => Math.round(595 / S.em);
const sizer = () => `<div class="fs"><button data-fs="-1" aria-label="লেখা ছোট করুন">অ−</button><input type="range" id="s-fs" min="${FS[0]}" max="${FS[1]}" step="1" value="${fsNow()}" aria-label="লেখার মাপ"><button data-fs="1" aria-label="লেখা বড় করুন">অ+</button><output id="fsv">${bnNum(fsNow())}</output></div>`;
function setFs(v) { v = Math.max(FS[0], Math.min(FS[1], v)); if (v === fsNow()) return; endComp(); S.em = 595 / v; changed('em'); const i = $('s-fs'); if (i) { i.value = v; $('fsv').textContent = bnNum(v); } }
const widths = () => rng('mar', 'দুই পাশের ফাঁকা', .02, .16, .005) + rng('pz', 'মেশিনে পাতা চওড়া');
const act = (id, l) => `<button class="act" data-a="${id}">${l}</button>`;
const title = l => { const s = l.runs.map(r => r[1] ? '' : r[2]).join('').trim(); return s.split('\n')[0].slice(0, 60) || 'খালি চিঠি'; };
let q = '';
const listHtml = () => box.filter(l => !q || l.runs.map(r => r[2]).join('').toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.t - a.t).map(l => `<div class="let ${l === cur ? 'cur' : ''}"><button data-open="${l.id}"><span>${esc(title(l))}</span><span>${new Date(l.t).toLocaleDateString('bn-BD', {day:'numeric', month:'long', year:'numeric'})}${l.sample ? ' (নমুনা চিঠি)' : ''}</span></button><button data-del="${l.id}" aria-label="চিঠি মুছুন">${ic('x')}</button></div>`).join('') || '<p>কোনো চিঠি পাওয়া যায়নি।</p>';
const only = (...k) => Object.fromEntries(k.map(x => [x, SOUNDS[x]]));
const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const thumbs = (id, o, f) => `<div class="th" data-set="${id}">${Object.entries(o).map(([k, v]) => `<button data-v="${k}" aria-pressed="${S[id] === k}">${f(k)}<span>${v[0]}</span></button>`).join('')}</div>`;
function paperThumbs() { panel.querySelectorAll('[data-pt]').forEach(c => { const l = {pw:14, ph:17.4, ml:2, mt:4.6}, e = Post.torn(c.dataset.pt) ? 100 / 26 : 100 / 14; c.width = 100; c.height = 124; Post.paint(c.getContext('2d', {willReadFrequently:true}), 100, 124, e, c.dataset.pt, l, {gap:2}, bnFam + ',"Tiro Bangla",serif'); }); }
const P = {
  box:() => `<h2>চিঠির বাক্স</h2>${act('new', 'নতুন কাগজ')}<input type="search" id="q" placeholder="চিঠি খুঁজুন" aria-label="চিঠি খুঁজুন" value="${esc(q)}"><div id="list">${listHtml()}</div><p>চিঠিগুলো এই ব্রাউজারেই থাকে। জরুরি লেখা ডাউনলোড করে রাখুন।</p>`,
  paper:() => `<h2>কাগজ</h2>${thumbs('paper', PAPERS, k => `<canvas data-pt="${k}"></canvas>`)}<h3>মাপ</h3>${chips('size', Object.fromEntries(Object.entries(SIZE_N).map(([k, v]) => [k, [v]])), S.size)}<h3>চওড়া ও ফাঁকা</h3>${widths()}${chk('curve', 'কাগজ রোলারে বাঁকানো থাকবে')}`,
  ribbon:() => `<h2>লেখা ও কালি</h2><h3>লেখার মাপ</h3>${sizer()}<h3>কালির রং</h3>${chips('ink', Object.fromEntries(Object.entries(INKS).map(([k, v]) => [k, [v[0], inkOf(k)]])), S.ink, 1)}${chk('inkall', 'পুরো চিঠির কালি বদলাবে (বন্ধ করলে শুধু এর পরের লেখায়)')}${rng('deep', 'কালির গাঢ়ত্ব')}${chk('rough', 'অসমান কালি ও একটু হেলানো অক্ষর')}`,
  flower:() => `<h2>ডাকটিকিট ও সিল</h2><h3>সিল</h3>${chips('seal', Post.SEALS, S.seal)}<h3>সিলের কালি</h3>${chips('sealInk', Post.SEAL_INK, S.sealInk, 1)}<h3>তারিখ</h3><label class="r"><span>সিলের তারিখ</span><input type="date" id="sdate" value="${isoDay(cur.t)}"></label><h3>ফুল ও ছবির ডাকটিকিট</h3>${thumbs('flower', Post.NAMES, k => k === 'none' ? '' : `<svg viewBox="0 0 100 120">${Post.stamp(k)}</svg>`)}<h3>ডাকের লেবেল</h3>${chips('label', Post.LABELS, S.label)}`,
  lamp:() => `<h2>ল্যাম্প</h2>${chk('lamp', 'রাতের ঘর, ল্যাম্প জ্বালানো')}${rng('warm', 'উষ্ণতা')}${rng('power', 'আলোর জোর')}${rng('spread', 'আলোর বিস্তার')}`,
  sound:() => `<h2>শব্দ ও ঘণ্টা</h2><h3>টাইপরাইটার</h3>${chips('sound', only('manual', 'portable'), S.sound)}<h3>নরমাল কিবোর্ড</h3>${chips('sound', only('topre'), S.sound)}<h3>মেকানিক্যাল কিবোর্ড</h3>${chips('sound', only('mxblue', 'mxbrown', 'mxblack', 'holypanda', 'turquoise', 'bluealps', 'buckling'), S.sound)}<h3>নীরব</h3>${chips('sound', {off:['শব্দ বন্ধ']}, S.sound)}${rng('vol', 'ভলিউম')}${chk('bell', 'লাইনের শেষে ঘণ্টা (টাইপরাইটারের শব্দে)')}<p>সব শব্দ আসল কিবোর্ড ও টাইপরাইটারের রেকর্ডিং। সূত্র: kbsim (Thomas Lai), daktilo (Orhun Parmaksız), MIT লাইসেন্স।</p>`,
  machine:() => `<h2>মেশিনের রং</h2>${chips('machine', MACHINES, S.machine, 1)}<h3>চলার ধরন</h3>${chips('carriage', {false:['হাতুড়ি এগোয়'],true:['কাগজ সরে (আসল ক্যারেজ)']}, S.carriage)}`,
  set:() => `<h2>সেটিংস</h2><h3>বাংলা ফন্ট</h3><p id="fst">${fontOk ? 'শুভ লেটারপ্রেস চালু আছে।' : 'শুভ লেটারপ্রেস এখনো যোগ হয়নি। ফন্টের zip বা ttf ফাইলটা একবার বেছে দিন, এই ব্রাউজার মনে রাখবে।'}</p>${act('font', fontOk ? 'ফন্ট বদলান' : 'শুভ লেটারপ্রেস যোগ করুন')}<h3>ইংরেজি ফন্ট</h3>${chips('font', FONTS, S.font)}<h3>লেখার মাপ</h3>${sizer()}<h3>লাইনের ফাঁক</h3>${chips('gap', {1.7:['ঘন'],2.1:['দেড়'],2.6:['ডাবল']}, S.gap)}<h3>ভুল হলে</h3>${chips('strike', {false:['মুছে যাবে'],true:['কেটে দেবে']}, S.strike)}<h3>বাংলা কিবোর্ড লেআউট</h3>${chips('layout', LAY, S.layout)}<p>Ctrl+M চাপলে বাংলা ও ইংরেজি বদলায়। যুক্তাক্ষর: ক, তারপর হসন্ত (্), তারপর ত দিলে ক্ত। কি-এর উপরের ছোট অক্ষরটা চেপে ধরে রাখলে বা শিফট দিলে আসে। কম্পিউটারে Avro বা Bijoy (Unicode) চালু থাকলে এখানে EN রাখুন।</p>${act('native', S.native ? 'মেশিনের কিবোর্ডে ফিরুন' : 'ফোনের নিজের কিবোর্ড ব্যবহার করুন')}`,
  count:() => { const t = text(), w = t.split(/\s+/).filter(Boolean).length; return `<h2>লেখার হিসাব</h2><p>${bnNum(w)} শব্দ, ${bnNum(L.lines.length)} লাইন, ${bnNum(L.pages)} পৃষ্ঠা। লেখার কোনো সীমা নেই, পাতা ভরলে নিজে থেকে নতুন পাতা আসে।</p>`; },
  timer:() => `<h2>লেখার টাইমার</h2><p>সময় শেষ হলে ঘণ্টা বাজবে।</p><div class="ch">${[5,10,15,25,45].map(m => `<button data-t="${m}">${bnNum(m)} মিনিট</button>`).join('')}${tEnd ? '<button data-t="0">থামান</button>' : ''}</div>`,
  share:() => { const t = text(); return `<h2>শেয়ার ও ডাউনলোড</h2>${chips('xw', {page:['শুধু পাতা'],machine:['মেশিনসহ পাতা']}, S.xw)}<canvas id="pv" width="10" height="10" role="img" aria-label="যা নামবে তার নমুনা"></canvas>${widths()}${canSave ? chips('xf', {png:['PNG ছবি'],jpg:['JPG ছবি'],pdf:['PDF, সব পৃষ্ঠা'],txt:['টেক্সট']}, S.xf) : '<p>ফাইল ডাউনলোড এখানে চালু নেই।</p>'}<div class="ch" style="margin-top:12px">${canSave ? `<button class="act" style="background:#a8322b;color:#fff" data-a="save">HD ডাউনলোড</button>` : ''}<a class="act wa" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t.length <= 1500 ? t : '')}">WhatsApp-এ লেখা পাঠান</a></div><div class="ch" style="margin-top:8px"><button data-a="copyimg">ছবি কপি</button><button data-a="copy">লেখা কপি</button><button data-a="replay">আবার টাইপ হতে দেখুন</button></div><p>WhatsApp-এ ছবি দিতে: ছবি ডাউনলোড করে চ্যাটে যোগ করুন, অথবা "ছবি কপি" চেপে WhatsApp Web-এ পেস্ট করুন।</p>`; }
};
function show(p) {
  if (openP === p) return close(); if (!openP && S.keys) $('mach').style.setProperty('--kh', $('keys').offsetHeight + $('sug').offsetHeight + 'px'); openP = p; $('mach').classList.add('open');
  panel.innerHTML = `<button class="cl" data-a="close" aria-label="বন্ধ করুন">${ic('x')}</button>` + P[p](); panel.hidden = false; panel.scrollTop = 0; exp(); if (p === 'share') preview(); if (p === 'paper') paperThumbs(); if (/flower|paper/.test(p)) topOfPage(); else if (view) { view = null; draw(); }
}
// roll the first page down so its stamp and top edge can be seen while choosing
function topOfPage() { const fit = Math.floor((platY - ($('bar').offsetTop + 66)) / E / L.lh - L.mt / L.lh), k = Math.max(0, Math.min(fit, L.lines.length - 1, L.per - 1)); if (pageOf(at.n) === 0 && at.n <= k) return; endComp(); view = {n:k, page:0, k}; draw(); }
const again = () => { const t = panel.scrollTop, p = openP; if (!p) return; openP = null; show(p); panel.scrollTop = t; };
function close() { openP = null; panel.hidden = true; $('mach').classList.remove('open'); exp(); if (view) { view = null; draw(); } focusTa(); }
const exp = () => document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-expanded', b.dataset.p === openP));
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { Sound.init(); snd('click'); show(b.dataset.p); } });
function changed(id) {
  saveSet(); if (/^(font|em|gap|size|paper|curve|carriage|mar|pz)$/.test(id)) { if (id === 'font') { wc.clear(); loadFonts(); } view = null; resize(); if (/flower|paper/.test(openP)) topOfPage(); if (openP === 'share') preview(); if (/paper|size/.test(id)) snd('paper'); }
  else if (id === 'layout') { endComp(); keys(); sug(); } else if (id === 'xw' || id === 'xf') preview(); else if (/lamp|warm|power|spread/.test(id)) { light(); if (id === 'lamp') snd('click'); } else if (id === 'deep') { $('sheet').style.setProperty('--ink-w', (inkW() * E).toFixed(2) + 'px'); lineEls.forEach(l => l && (l.sig = '')); draw(); } else if (/^(ink|inkall|machine)$/.test(id)) { machine(); if (id !== 'machine' && S.inkall && cells.some(o => o.k !== S.ink)) { endComp(); mark('big'); cells.forEach(o => o.k = S.ink); draw(); persist(); } } else if (/^(flower|stamp|seal|sealInk|label)$/.test(id)) { if (id === 'seal') { S.stamp = S.seal !== 'none'; saveSet(); snd('back'); } decorate(); }
  else if (/rough/.test(id)) { lineEls.forEach(l => l && (l.sig = '')); draw(); }
  if (id === 'vol') Sound.volume(S.vol); if (id === 'sound') 'khotkhot'.split('').forEach((c, i) => { setTimeout(() => tap(c), i * 125); setTimeout(release, i * 125 + 70); }); if (id === 'vol') tap('k'); if (id === 'bell' && S.bell) snd('bell');
}
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const g = b.closest('[data-set]'), d = b.dataset;
  if (g && d.v !== undefined) { const id = g.dataset.set, v = d.v; S[id] = v === 'true' ? true : v === 'false' ? false : /^(em|gap)$/.test(id) ? +v : v; panel.querySelectorAll(`[data-set=${id}] button`).forEach(x => x.setAttribute('aria-pressed', x === b)); changed(id); }
  else if (d.open) { const l = box.find(x => x.id === d.open); open(l); snd('paper'); close(); }
  else if (d.del) { const i = box.findIndex(x => x.id === d.del), l = box[i]; box.splice(i, 1); if (!box.length) box.push(blank()); if (l === cur) { cur = null; open([...box].sort((a, b) => b.t - a.t)[0]); } persist(true); again(); toast('চিঠি মোছা হলো', 'ফেরত আনুন', () => { box.push(l); persist(true); if (openP === 'box') again(); }); }
  else if (d.t) { tEnd = +d.t ? Date.now() + d.t * 60000 : 0; ticker(); close(); }
  else if (d.a) ({close, copy, replay, native:() => { nativeKb(); close(); }, font:() => pick.click(), new:() => { const l = blank(); box.push(l); open(l); sug(); persist(true); $('sheet').animate([{translate:'0 110%'},{translate:'0 0'}], {duration:calm ? 0 : 420, easing:'cubic-bezier(.2,.7,.3,1)'}); snd('paper'); close(); }, save:() => exportAs(S.xf), copyimg:copyImg})[d.a]?.();
});
panel.addEventListener('click', e => { if (e.target.closest('#wa') && text().length > 1500) { copy(); toast('লেখা বড়, তাই কপি করে দিলাম। চ্যাটে পেস্ট করুন।'); } });
panel.addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.chk) { S[d.chk] = t.checked; changed(d.chk); } else if (d.rng) { S[d.rng] = +t.value; changed(d.rng); } else if (t.id === 's-fs') setFs(+t.value); else if (t.id === 'sdate') { const [y, m, dd] = t.value.split('-').map(Number); if (dd) { cur.t = new Date(y, m - 1, dd, 12).getTime(); persist(); decorate(); } } else if (t.id === 'q') { q = t.value; $('list').innerHTML = listHtml(); } });
const blank = () => ({id:'l' + Date.now() + (Math.random() * 1e4 | 0), t:Date.now(), runs:[]});
let toastT; function toast(m, a, f) { const t = $('toast'); t.textContent = m; if (a) { const b = document.createElement('button'); b.textContent = a; b.onclick = () => { f(); t.className = ''; }; t.append(b); } t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => t.className = '', a ? 6000 : 2600); }
let tEnd = 0, tI; function ticker() { clearInterval(tI); const f = () => { const s = Math.round((tEnd - Date.now()) / 1000); if (!tEnd) { $('tleft').textContent = ''; clearInterval(tI); return; } if (s <= 0) { tEnd = 0; f(); Sound.act('alarm'); toast('সময় শেষ, একটু জিরিয়ে নিন'); return; } $('tleft').textContent = bnNum(`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`); }; f(); if (tEnd) tI = setInterval(f, 500); }
function copy() { const t = text(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('লেখা কপি হয়েছে'), () => toast('কপি করা গেল না')); }

/* ---------- export ---------- */
let dl = null, canSave = !W.claude?.use; W.claude?.use?.('downloads').then(d => { dl = d; canSave = !!d; if (openP === 'share') again(); });
async function sheetCanvas(pg, wpx = 1654, clear) {
  const e = wpx / L.pw, c = document.createElement('canvas'); c.width = wpx; c.height = Math.round(L.ph * e); const g = c.getContext('2d');
  const torn = Post.torn(S.paper);
  Post.paint(g, c.width, c.height, e, S.paper, L, S, bnFam + ',"Tiro Bangla",serif');
  if (torn && !clear) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
  const pic = async (s, x, w, hh) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/width="(\d+)" height="(\d+)"/, (m, p, q) => `width="${p * 3}" height="${q * 3}"`)); try { await im.decode(); g.drawImage(im, x, inset() * e, w, hh); } catch {} };
  if (pg === 0) { const w = cornerW() * e, v = labelW() * e; if (S.flower !== 'none' || S.stamp) await pic(cornerSvg(), c.width - (inset() + .2) * e - w, w, w * 145 / 225); if (S.label !== 'none') await pic(Post.label(S.label), (inset() + .9) * e, v, v * 70 / 170); }
  for (let k = 0; k < L.per; k++) { const l = L.lines[pg * L.per + k]; if (!l) break; for (let i = l.a; i < l.b; i++) { const o = cells[i]; if (o.c === '\n') continue; const x = L.xs[i], bn = Bangla.isBn(o.c), [dy, op, rot] = wear(o, x), w = width(o.c) * e; g.save(); g.translate((L.ml + x) * e + w / 2, (L.mt + k * L.lh + dy) * e - .22 * e); g.rotate(rot * Math.PI / 180); g.globalAlpha = op; g.fillStyle = g.strokeStyle = inkOf(o.k); g.font = `${e * (bn ? BK : 1)}px ${bn ? bnFam + ',"Tiro Bangla"' : fam()}`; g.fillText(o.c, -w / 2, 0); if (S.deep) { g.lineWidth = inkW() * e; g.lineJoin = 'round'; g.strokeText(o.c, -w / 2, 0); } if (o.x) { g.lineWidth = e * .09; for (const y of [-.38, -.2]) { g.beginPath(); g.moveTo(-w * .6, y * e + .05 * e); g.lineTo(w * .6, y * e - .05 * e); g.stroke(); } } g.restore(); } }
  return c;
}
// the whole machine with the page in it, without the keyboard
async function sceneCanvas(pg, W = 2400) {
  const PW = W * (.66 + S.pz * .18), e = PW / L.pw, src = await sheetCanvas(pg, Math.round(Math.min(2000, W * .84)), true), sc = src.width / PW;
  const n = Math.max(0, Math.min(L.per, L.lines.length - pg * L.per) - 1), l = L.lines[pg * L.per + n], lastC = l.b > l.a ? L.xs[l.b-1] + width(cells[l.b-1].c) : 0;
  const depth = (L.mt + n * L.lh) * e + .5 * e + W * .014, sn = S.curve ? .34 : 0, cs = S.curve ? .94 : 1, Pd = PW * 2.4;
  const hp = depth * cs * Pd / (Pd + depth * sn), below = W * .33, H = Math.round(Math.max(W * .9, hp + below + W * .13)), plat = H - below, mid = W / 2;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), m = MACHINES[S.machine], css = getComputedStyle(document.documentElement);
  const bg = g.createRadialGradient(mid, plat, 0, mid, plat, H * .95); bg.addColorStop(0, css.getPropertyValue('--room').trim()); bg.addColorStop(1, css.getPropertyValue('--room2').trim()); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (S.curve) { const sg = src.getContext('2d'), r = 2.6 * e * sc; sg.globalCompositeOperation = 'destination-in'; sg.globalAlpha = 1; sg.fillStyle = '#000'; sg.beginPath(); sg.moveTo(0, src.height); sg.lineTo(0, r); sg.quadraticCurveTo(0, 0, r, 0); sg.lineTo(src.width - r, 0); sg.quadraticCurveTo(src.width, 0, src.width, r); sg.lineTo(src.width, src.height); sg.fill(); }
  const wAt = y => PW * Pd / (Pd + y * sn), tw = wAt(depth), cut = S.curve ? 2.6 * e : 0;
  if (!Post.torn(S.paper)) { g.save(); g.shadowColor = '#000a'; g.shadowBlur = W * .025; g.fillStyle = PAPERS[S.paper][1]; g.beginPath(); g.moveTo(mid - PW / 2 + 3, plat); g.lineTo(mid - tw / 2 + 3, plat - hp + cut); g.quadraticCurveTo(mid - tw / 2 + 3, plat - hp + 3, mid - tw / 2 + cut, plat - hp + 3); g.lineTo(mid + tw / 2 - cut, plat - hp + 3); g.quadraticCurveTo(mid + tw / 2 - 3, plat - hp + 3, mid + tw / 2 - 3, plat - hp + cut); g.lineTo(mid + PW / 2 - 3, plat); g.fill(); g.restore(); }
  const inv = Y => Y * Pd / (cs * Pd - Y * sn);
  if (sn) for (let Y = 0; Y < hp; Y += 1) { const y0 = inv(Y), y1 = Math.min(depth, inv(Y + 1)), w = wAt(y0); g.drawImage(src, 0, (depth - y1) * sc, src.width, Math.max(.5, (y1 - y0) * sc), mid - w / 2, plat - Y - 1, w, 1.6); }
  else g.drawImage(src, 0, 0, src.width, depth * sc, mid - PW / 2, plat - depth, PW, depth);
  const cx = Math.max(W * .2, Math.min(W * .8, mid - PW / 2 + (L.ml + Math.min(lastC, L.cw)) * e));
  if (S.lamp) { const R = Math.max(hp * 1.3, W * (.6 + S.spread * .5)), q = g.createRadialGradient(cx, plat, 0, cx, plat, R); lampStops().forEach(([o, k]) => q.addColorStop(o, k)); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, W, plat); g.globalCompositeOperation = 'source-over'; }
  const u = W / 1000, bar = (x, y, w, h, st, r = 5 * u) => { const q = g.createLinearGradient(0, y, 0, y + h); st.forEach(([o, k]) => q.addColorStop(o, k)); g.fillStyle = q; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.save(); g.translate(mid - PW / 2 - 40 * u, plat + 8 * u); g.rotate(-.42); const lv = g.createLinearGradient(-6 * u, 0, 6 * u, 0); lv.addColorStop(0, '#777'); lv.addColorStop(.45, '#f6f8f8'); lv.addColorStop(1, '#666'); g.fillStyle = lv; g.beginPath(); g.roundRect(-6 * u, -92 * u, 12 * u, 92 * u, 6 * u); g.fill(); g.restore();
  // body, then roller and type basket in front
  const by = plat + 26 * u, body = g.createLinearGradient(0, by, 0, H); body.addColorStop(0, m[1]); body.addColorStop(1, m[2]); g.save(); g.shadowColor = '#0008'; g.shadowBlur = 30 * u; g.fillStyle = body; g.beginPath(); g.moveTo(W * .05, H + 60 * u); g.lineTo(W * .08, by + 60 * u); g.quadraticCurveTo(W * .085, by, W * .15, by); g.lineTo(W * .85, by); g.quadraticCurveTo(W * .915, by, W * .92, by + 60 * u); g.lineTo(W * .95, H + 60 * u); g.fill(); g.restore();
  g.strokeStyle = '#ffffff55'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(W * .15, by + 2 * u); g.lineTo(W * .85, by + 2 * u); g.stroke();
  bar(W * .075, H - 62 * u, W * .85, 9 * u, [[0, '#f4f6f6'], [.5, '#a9adad'], [1, '#6d7171']]);
  const rw = PW + 44 * u, dark = [[0, '#3a3b3d'], [.25, '#5d5f62'], [.55, '#1b1c1e'], [1, '#08090a']]; bar(mid - rw / 2, plat - 3 * u, rw, 40 * u, dark);
  for (const x of [mid - rw / 2 - 40 * u, mid + rw / 2 + 6 * u]) { bar(x, plat - 13 * u, 34 * u, 60 * u, dark); g.fillStyle = '#ffffff14'; for (let i = 0; i < 9; i++) g.fillRect(x, plat + (-9 + i * 6) * u, 34 * u, 2 * u); }
  const im = new Image(), sw = 310 * u; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-95 -10 190 116" width="950" height="580">${sled(m)}</svg>`); try { await im.decode(); g.drawImage(im, cx - sw / 2, plat - 14 * u, sw, sw * 116 / 190); } catch {}
  const py = plat + 118 * u, pan = g.createLinearGradient(0, py, 0, H); pan.addColorStop(0, m[1]); pan.addColorStop(1, m[2]); g.save(); g.shadowColor = '#0009'; g.shadowBlur = 16 * u; g.shadowOffsetY = -4 * u; g.fillStyle = pan; g.beginPath(); g.moveTo(W * .051, H + 60 * u); g.lineTo(W * .069, py + 20 * u); g.quadraticCurveTo(W * .07, py, W * .1, py); g.lineTo(W * .9, py); g.quadraticCurveTo(W * .93, py, W * .931, py + 20 * u); g.lineTo(W * .949, H + 60 * u); g.fill(); g.restore();
  g.beginPath(); g.moveTo(W * .1, py + 2 * u); g.lineTo(W * .9, py + 2 * u); g.stroke(); bar(W * .075, H - 62 * u, W * .85, 9 * u, [[0, '#f4f6f6'], [.5, '#a9adad'], [1, '#6d7171']]);
  return c;
}
const shot = (pg, w) => S.xw === 'machine' ? sceneCanvas(pg, w || 2400) : sheetCanvas(pg, w || 2480);
const curPage = () => view ? view.page : Math.min(pageOf(at.n), L.pages - 1);
let pvN = 0; async function preview() { const n = ++pvN, c = await shot(curPage(), 700), p = $('pv'); if (n !== pvN || !p) return; p.width = c.width; p.height = c.height; p.getContext('2d').drawImage(c, 0, 0); }
async function copyImg() { try { if (!W.ClipboardItem) throw 0; await navigator.clipboard.write([new ClipboardItem({'image/png':shot(curPage(), 1800).then(c => blobOf(c, 'image/png'))})]); toast('ছবি কপি হয়েছে, চ্যাটে পেস্ট করুন'); } catch { toast('এই ব্রাউজারে ছবি কপি হয় না। ডাউনলোড করে পাঠান।'); } }
const blobOf = (c, t, q) => new Promise(r => c.toBlob(r, t, q));
async function pdf() {
  const n = L.pages, enc = new TextEncoder(), parts = [], off = []; let len = 0;
  const w = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }, obj = (i, f) => { off[i] = len; w(`${i} 0 obj\n`); f(); w('\nendobj\n'); };
  w('%PDF-1.4\n'); obj(1, () => w('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => w(`<</Type/Pages/Count ${n}/Kids[${Array.from({length:n}, (_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  for (let i = 0; i < n; i++) {
    if (n > 3) toast(`পৃষ্ঠা ${bnNum(i + 1)} / ${bnNum(n)}`); const c = await shot(i), mw = S.xw === 'machine' ? 595.28 : SIZES[S.size][0] * 72 / 25.4, mh = mw * c.height / c.width, j = new Uint8Array(await (await blobOf(c, 'image/jpeg', .93)).arrayBuffer()), a = 3 + i * 3, s = `q ${mw.toFixed(2)} 0 0 ${mh.toFixed(2)} 0 0 cm /I Do Q`;
    obj(a, () => w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${mw.toFixed(2)} ${mh.toFixed(2)}]/Resources<</XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>`)); obj(a + 1, () => w(`<</Length ${s.length}>>stream\n${s}\nendstream`));
    obj(a + 2, () => { w(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); w(j); w('\nendstream'); });
  }
  const x = len, T = 3 + n * 3; w(`xref\n0 ${T}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${T}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, {type:'application/pdf'});
}
async function exportAs(k) {
  endComp(); toast('ফাইল তৈরি হচ্ছে');
  try {
    const data = k === 'txt' ? new Blob(['\ufeff' + text()], {type:'text/plain'}) : k === 'pdf' ? await pdf() : await blobOf(await shot(curPage()), k === 'jpg' ? 'image/jpeg' : 'image/png', .95);
    const d = new Date(cur.t), filename = `chithi-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.${k}`;
    if (dl) await dl.save({filename, data}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); }
    toast('ফাইল তৈরি'); return data;
  } catch { toast('ফাইল সেভ হয়নি'); }
}

/* ---------- the person's own Bangla font: read here, kept in this browser, never uploaded ---------- */
let fontOk = false;
const pick = document.createElement('input'); pick.type = 'file'; pick.id = 'fontfile'; pick.accept = '.zip,.ttf,.otf,.woff,.woff2'; pick.hidden = true; document.body.append(pick);
const idb = (m, v) => new Promise((res, rej) => { const o = indexedDB.open('khotkhot', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = rej; o.onsuccess = () => { const t = o.result.transaction('f', m), s = t.objectStore('f'), r = v ? s.put(v, 'bn') : s.get('bn'); r.onsuccess = () => res(r.result); r.onerror = rej; }; });
async function unzip(buf) {                    // picks the upright Unicode font out of the foundry's zip
  const d = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw 0;
  let p = d.getUint32(e + 16, true); const list = [];
  for (let i = d.getUint16(e + 10, true); i--;) { const nl = d.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); list.push({name, m:d.getUint16(p + 10, true), n:d.getUint32(p + 20, true), o:d.getUint32(p + 42, true)}); p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); }
  const f = list.filter(x => /\.(ttf|otf)$/i.test(x.name) && !/ansi|__MACOSX/i.test(x.name)).sort((a, b) => /italic/i.test(a.name) - /italic/i.test(b.name))[0]; if (!f) throw 0;
  const s = f.o + 30 + d.getUint16(f.o + 26, true) + d.getUint16(f.o + 28, true), raw = buf.slice(s, s + f.n);
  return f.m === 0 ? raw : new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
async function useFont(buf) { const f = new FontFace('SubhaUser', buf); await f.load(); document.fonts.forEach(x => x.family.replace(/"/g, '') === 'SubhaUser' && document.fonts.delete(x)); document.fonts.add(f); fontOk = true; tune(); }
async function takeFont(file) {
  if (!file) return; try { let b = await file.arrayBuffer(); if (new DataView(b).getUint32(0) === 0x504b0304) b = await unzip(b); await useFont(b); try { await idb('readwrite', b); } catch {} toast('বাংলা ফন্ট বসে গেছে'); if (openP === 'set') again(); } catch { toast('এই ফাইলে ইউনিকোড ফন্ট পাওয়া গেল না'); } pick.value = '';
}
pick.onchange = () => takeFont(pick.files[0]);
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); takeFont(e.dataTransfer.files[0]); });
function tune() { wc.clear(); BK = fontOk ? SUBHA : 1.02; resize(); }
const SUBHA = 1.2;
const loadFonts = () => Promise.all([document.fonts.load(`20px ${latin()}`, 'Aa'), document.fonts.load('20px "Tiro Bangla"', 'আমি')]).then(() => { wc.clear(); resize(); }).catch(() => {});

/* ---------- shell and start ---------- */
function shell() { document.body.classList.toggle('nokeys', !S.keys); document.body.classList.toggle('fold', S.fold); keys(); sug(); resize(); }
function clearAll() { if (!cells.length) return toast('কাগজ আগে থেকেই খালি'); if (playing) stopPlay(); endComp(); mark('big'); cells = []; pos = 0; view = null; rung = ''; delete cur.sample; draw(); sug(); persist(); snd('paper'); toast('সব লেখা মোছা হলো', 'ফেরত আনুন', () => step(undo, redo)); focusTa(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-fs]'); if (b) { Sound.init(); setFs(fsNow() + +b.dataset.fs); } });
$('bClear').onclick = () => { Sound.init(); clearAll(); };
$('fold').onclick = () => { S.fold = !S.fold; close(); saveSet(); shell(); snd('click'); };
$('kbd').onclick = () => { S.keys = !S.keys; if (S.keys && S.native) { S.native = false; ta.inputMode = 'none'; } saveSet(); shell(); focusTa(); snd('click'); };
new ResizeObserver(() => resize()).observe($('stage')); phone.addEventListener('change', shell);
addEventListener('pagehide', () => full ? 0 : persist(true));
if (S.native) ta.inputMode = 'text';
Sound.volume(S.vol); cur = box.find(l => l.id === load('khotkhot.cur', '')) || box[0]; cells = unpack(cur.runs); pos = cells.length;
Post.lang(S.lang); light(); shell(); loadFonts(); focusTa();
document.fonts.load('20px "SubhaLocal"', 'আ').then(f => { if (f.length && !fontOk) { fontOk = true; tune(); } }).catch(() => {});
idb('readonly').then(b => b && useFont(b)).catch(() => {});
setTimeout(() => { if (!fontOk && !load('khotkhot.fontasked', 0) && save('khotkhot.fontasked', 1)) toast('শুভ লেটারপ্রেস ফন্টটা একবার যোগ করুন', 'ফাইল বাছুন', () => pick.click()); }, 1800);
}
