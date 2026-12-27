// Real recordings, cut into one file (keys.wav). INDEX gives each clip's start and length in samples.
// Keyboards: kbsim by Thomas Lai (MIT). Typewriters: daktilo by Orhun Parmaksiz (MIT). See sound-licenses.txt.
const Sound = (() => {
  const SR = 44100, INDEX = {
    "mxblue.0":[0,3116],
    "mxblue.1":[3116,3113],
    "mxblue.2":[6229,3110],
    "mxblue.3":[9339,3107],
    "mxblue.4":[12446,3107],
    "mxblue.up":[15553,1419],
    "mxbrown.0":[16972,3283],
    "mxbrown.1":[20255,3320],
    "mxbrown.2":[23575,3374],
    "mxbrown.3":[26949,3356],
    "mxbrown.4":[30305,3384],
    "mxbrown.space":[33689,1646],
    "mxbrown.enter":[35335,4004],
    "mxbrown.back":[39339,3865],
    "mxbrown.up":[43204,2567],
    "mxblack.0":[45771,1923],
    "mxblack.1":[47694,1935],
    "mxblack.2":[49629,1857],
    "mxblack.3":[51486,1961],
    "mxblack.4":[53447,1974],
    "mxblack.space":[55421,2936],
    "mxblack.enter":[58357,3436],
    "mxblack.back":[61793,2677],
    "mxblack.up":[64470,1161],
    "holypanda.0":[65631,2687],
    "holypanda.1":[68318,2684],
    "holypanda.2":[71002,2679],
    "holypanda.3":[73681,2673],
    "holypanda.4":[76354,2667],
    "holypanda.space":[79021,12173],
    "holypanda.enter":[91194,2979],
    "holypanda.back":[94173,3031],
    "holypanda.up":[97204,2353],
    "turquoise.0":[99557,3839],
    "turquoise.1":[103396,3836],
    "turquoise.2":[107232,3834],
    "turquoise.3":[111066,3831],
    "turquoise.4":[114897,3829],
    "turquoise.space":[118726,2769],
    "turquoise.enter":[121495,3490],
    "turquoise.back":[124985,3128],
    "turquoise.up":[128113,1953],
    "buckling.0":[130066,3987],
    "buckling.1":[134053,4023],
    "buckling.2":[138076,4028],
    "buckling.3":[142104,4080],
    "buckling.4":[146184,4082],
    "buckling.space":[150266,4369],
    "buckling.enter":[154635,3095],
    "buckling.back":[157730,4751],
    "buckling.up":[162481,3447],
    "bluealps.0":[165928,3487],
    "bluealps.1":[169415,3487],
    "bluealps.2":[172902,3487],
    "bluealps.3":[176389,3487],
    "bluealps.4":[179876,3487],
    "bluealps.space":[183363,4231],
    "bluealps.enter":[187594,5610],
    "bluealps.back":[193204,5644],
    "bluealps.up":[198848,2992],
    "topre.0":[201840,5008],
    "topre.1":[206848,5210],
    "topre.2":[212058,4932],
    "topre.3":[216990,5191],
    "topre.4":[222181,5180],
    "topre.space":[227361,2528],
    "topre.enter":[229889,3881],
    "topre.back":[233770,4318],
    "topre.up":[238088,3354],
    "manual.0":[241442,11880],
    "manual.up":[253322,11799],
    "portable.0":[265121,8633],
    "return":[273754,32557],
    "bell":[306311,21707]};
  let ac, out, pcm = null, vol = .8, pack = 'manual'; const bufs = {};
  fetch('keys.wav').then(r => r.arrayBuffer()).then(b => { pcm = new Int16Array(b, 44); }).catch(() => {});
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const C = self.AudioContext || self.webkitAudioContext; if (!C) return;
    ac = new C({latencyHint:'interactive'}); out = ac.createGain(); out.gain.value = vol; out.connect(ac.destination);
  }
  function clip(n) {
    if (bufs[n] || !pcm || !INDEX[n]) return bufs[n]; const [a, len] = INDEX[n], b = ac.createBuffer(1, len, SR), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = pcm[a + i] / 32768; return bufs[n] = b;
  }
  function raw(n, g = 1, delay = 0, rate = 1) {
    if (!ac || vol <= 0) return; const b = clip(n); if (!b) return;
    const s = ac.createBufferSource(), q = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; q.gain.value = g; s.connect(q); q.connect(out); s.start(ac.currentTime + delay);
  }
  const old = () => pack === 'manual' || pack === 'portable', near = w => 1 + (Math.random() - .5) * w;
  // each key keeps its own recording, as on a real board
  const key = ch => old() ? raw(pack + '.0', .85 + Math.random() * .2, 0, near(.09)) : raw(`${pack}.${'qwertyuiop'.includes(ch) ? 1 : 'asdfghjkl'.includes(ch) ? 2 : 'zxcvbnm'.includes(ch) ? 3 : ch.codePointAt(0) % 5}`, .92 + Math.random() * .12, 0, near(.025));
  const part = (n, g) => INDEX[`${pack}.${n}`] ? raw(`${pack}.${n}`, g, 0, near(.02)) : key('g');
  const up = (g = 1) => INDEX[pack + '.up'] ? raw(pack + '.up', g, 0, near(.05)) : 0;
  const ACT = {
    space:() => old() ? raw(pack + '.0', .7, 0, .86) : part('space', 1), back:() => old() ? raw('manual.up', 1.5) : part('back', 1), enter:() => old() ? raw('return', 1) : part('enter', 1),
    wrap:() => old() && raw('return', 1), feed:() => old() ? raw('manual.up', 1.2, 0, 1.25) : up(1), click:() => old() ? raw('manual.up', .8, 0, 1.1) : up(.8), paper:() => old() && raw('return', .5),
    bell:() => old() && raw('bell', .8, .03), alarm:() => { for (let i = 0; i < 3; i++) raw('bell', 1, i * .5); }
  };
  return {init, key, up, act:n => ACT[n](), volume(v) { vol = v; if (out) out.gain.value = v; }, use(p) { pack = p; }, INDEX};
})();
