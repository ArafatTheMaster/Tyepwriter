// Phonetic (roman -> Bangla) engine, and grapheme helpers.
const Bangla = (() => {
  const H = '্';
  const CONS = {kkh:'ক্ষ',kSh:'ক্ষ',kh:'খ',k:'ক',ggh:'জ্ঞ',gg:'জ্ঞ',jNG:'জ্ঞ',gh:'ঘ',g:'গ',NGc:'ঞ্চ',NGj:'ঞ্জ',NG:'ঞ',Ng:'ঙ',
    nkh:'ঙ্খ',nk:'ঙ্ক',nch:'ঞ্ছ',nc:'ঞ্চ',njh:'ঞ্ঝ',nj:'ঞ্জ',nTh:'ণ্ঠ',nT:'ণ্ট',nD:'ণ্ড',
    chh:'ছ',cch:'চ্ছ',ch:'ছ',c:'চ',jh:'ঝ',j:'জ',J:'জ',Th:'ঠ',T:'ট',Dh:'ঢ',D:'ড',N:'ণ',th:'থ',t:'ত',dh:'ধ',d:'দ',n:'ন',
    ph:'ফ',f:'ফ',p:'প',bh:'ভ',v:'ভ',b:'ব',m:'ম',z:'য',r:'র',l:'ল',ShTh:'ষ্ঠ',shTh:'ষ্ঠ',ShT:'ষ্ট',shT:'ষ্ট',shN:'ষ্ণ',Sh:'ষ',sh:'শ',S:'শ',s:'স',h:'হ',
    Rh:'ঢ়',R:'ড়',q:'ক',x:'ক্স'};
  const VOW = {rri:['ঋ','ৃ'],OI:['ঐ','ৈ'],OU:['ঔ','ৌ'],a:['আ','া'],i:['ই','ি'],ee:['ঈ','ী'],I:['ঈ','ী'],oo:['উ','ু'],u:['উ','ু'],U:['ঊ','ূ'],e:['এ','ে'],E:['এ','ে'],o:['অ',''],O:['ও','ো'],A:['আ','া']};
  const KEYS = [...new Set([...Object.keys(CONS),...Object.keys(VOW),'ngg','ngk','ng','t``','rr','^','``','`',':','y','Y','Z','w'])].sort((a,b)=>b.length-a.length);
  // which consonants may join under which
  const JOIN = {};
  'ক:কটতলসম খ: গ:ধনমল ঘ:ন চ:চছ জ:জঝ ট:ট ড:ড ণ:ঠডঢণম ত:তথনম দ:দধভম ধ:ন ন:তথদধনমসড প:টতপলস ফ:ল ব:জদধবল ভ:ল ম:নপফবভমল ল:কগটডপমল শ:চছনমল ষ:কটঠণপম স:কখটতথনপফমল হ:নমল'.split(' ').forEach(s=>{const [a,b]=s.split(':');JOIN[a]=b||''});
  const DICT = Object.fromEntries(`amra আমরা|tomra তোমরা|tomar তোমার|tomake তোমাকে|tomader তোমাদের|tora তোরা|tor তোর|toke তোকে|amake আমাকে|amader আমাদের|apni আপনি|apnar আপনার|apnake আপনাকে|apnader আপনাদের|se সে|ora ওরা|tara তারা|tar তার|take তাকে|tini তিনি|or ওর|oke ওকে|o ও|ar আর|er এর|ei এই|oi ওই|sei সেই|eta এটা|ota ওটা|seta সেটা|ekta একটা|ekti একটি|ekhane এখানে|okhane ওখানে|sekhane সেখানে|kothay কোথায়|keno কেন|kemon কেমন|kivabe কীভাবে|kibhabe কীভাবে|ki কি|kon কোন|kono কোনো|kichu কিছু|ekhon এখন|tokhon তখন|jokhon যখন|kokhon কখন|bhalo ভালো|valo ভালো|kharap খারাপ|bhalobasa ভালোবাসা|valobasa ভালোবাসা|bhalobasi ভালোবাসি|valobasi ভালোবাসি|korbo করবো|korchi করছি|korte করতে|kore করে|kora করা|koro করো|korlam করলাম|korche করছে|holo হলো|hobe হবে|hoy হয়|hoye হয়ে|hoyeche হয়েছে|jabo যাবো|jacchi যাচ্ছি|jete যেতে|jay যায়|jai যাই|jodi যদি|je যে|jonno জন্য|jonne জন্যে|na না|nei নেই|noy নয়|nai নাই|ache আছে|achi আছি|acho আছো|achen আছেন|chilo ছিল|chilam ছিলাম|theke থেকে|thake থাকে|diye দিয়ে|niye নিয়ে|dite দিতে|nite নিতে|bole বলে|bolo বলো|bolte বলতে|bollo বললো|bollam বললাম|kotha কথা|likhte লিখতে|likhi লিখি|lekha লেখা|likhchi লিখছি|chithi চিঠি|cithi চিঠি|desh দেশ|bangla বাংলা|bangladesh বাংলাদেশ|dhaka ঢাকা|manush মানুষ|jibon জীবন|somoy সময়|shomoy সময়|din দিন|rat রাত|raat রাত|sokal সকাল|bikel বিকেল|dupur দুপুর|sondha সন্ধ্যা|bristi বৃষ্টি|brishti বৃষ্টি|akash আকাশ|nodi নদী|ful ফুল|phul ফুল|gan গান|gaan গান|mon মন|moner মনের|mone মনে|priyo প্রিয়|prio প্রিয়|diary ডায়েরি|ma মা|baba বাবা|bhai ভাই|vai ভাই|bon বোন|bondhu বন্ধু|bari বাড়ি|ghor ঘর|kaj কাজ|kaaj কাজ|boi বই|notun নতুন|purono পুরনো|onek অনেক|khub খুব|sob সব|shob সব|sobai সবাই|shobai সবাই|abar আবার|aj আজ|aaj আজ|ajke আজকে|kal কাল|kalke কালকে|gelo গেল|asbo আসবো|asche আসছে|ase আসে|eshe এসে|ese এসে|sathe সাথে|shathe সাথে|songe সঙ্গে|kache কাছে|dure দূরে|dhonnobad ধন্যবাদ|dhonnobaad ধন্যবাদ|shuvo শুভ|shubho শুভ|subho শুভ|shuvechha শুভেচ্ছা|shuvessa শুভেচ্ছা|assalamu আসসালামু|alaikum আলাইকুম|nomoskar নমস্কার|allah আল্লাহ|inshallah ইনশাআল্লাহ|dekha দেখা|dekhi দেখি|dekho দেখো|dekhte দেখতে|parbo পারবো|pari পারি|parte পারতে|chai চাই|cai চাই|chao চাও|jani জানি|jano জানো|jana জানা|shudhu শুধু|sudhu শুধু|kintu কিন্তু|tobe তবে|tobu তবু|ebong এবং|othoba অথবা|karon কারণ|protidin প্রতিদিন|shohor শহর|gram গ্রাম|school স্কুল|cha চা|pani পানি|jol জল|bhat ভাত|vat ভাত|mach মাছ|taka টাকা|kobita কবিতা|golpo গল্প|shopno স্বপ্ন|sopno স্বপ্ন|smriti স্মৃতি|hridoy হৃদয়|alo আলো|chobi ছবি|shanti শান্তি|santi শান্তি|sundor সুন্দর|shundor সুন্দর|eto এত|koto কত|joto যত|moto মতো|ek এক|dui দুই|tin তিন|char চার|pach পাঁচ|cholo চলো|chokh চোখ|choto ছোট|boro বড়|bolbo বলবো|shurjo সূর্য|surjo সূর্য|bochor বছর|botsor বৎসর|mas মাস|shotti সত্যি|sotti সত্যি|likhbo লিখবো|porbo পড়বো|thakbo থাকবো|tomay তোমায়|amay আমায়|hashi হাসি|hasi হাসি|kanna কান্না|chad চাঁদ|chand চাঁদ`.split('|').map(s=>s.split(' ')));

  function conv(s, plain) {
    let out = '', last = '', open = false, vow = '';   // last: consonant that can join the next; open: a vowel sign fits here
    const put = (t, l, o) => { out += t; last = l; open = o; vow = ''; };
    for (let i = 0; i < s.length;) {
      const k = KEYS.find(k => s.startsWith(k, i)) || s[i];
      i += k.length;
      if (k === 'ngg') put('ঙ্গ', 'গ', true);
      else if (k === 'ngk') put('ঙ্ক', 'ক', true);
      else if (k === 'ng') put('ং', '', false);
      else if (k === 't``') put('ৎ', '', false);
      else if (k === '``') put(H, '', false);
      else if (k === '`') last = '';
      else if (k === '^') out += 'ঁ';
      else if (k === ':') put('ঃ', '', false);
      else if (k === 'rr') put('র' + H, '', false);
      else if (k === 'y' || k === 'Y' || k === 'Z') last && k !== 'Y' ? put(H + 'য', '', true) : put('য়', '', true);
      else if (k === 'w') last ? put(H + 'ব', '', true) : put('ও', '', false);
      else if (VOW[k]) { const glide = !open && k === 'a' && /[iIeE]/.test(vow); put(glide ? 'য়া' : VOW[k][open ? 1 : 0], '', false); vow = k; }
      else if (CONS[k]) {
        const c = CONS[k], join = !plain && last && (c === 'র' ? last !== 'র' : (JOIN[last] || '').includes(c[0]));
        const base = [...c].filter(x => x !== '\u09bc').pop();
        put((join ? H : '') + c, /^[RN]h?$/.test(k) && k !== 'N' ? '' : base, true);
      } else put(k, '', false);
    }
    return out;
  }
  const word = r => DICT[r] || conv(r);
  const options = r => [...new Set([word(r), conv(r), conv(r, true)])].slice(0, 2).concat(r);
  // Direct Unicode layouts: latin key -> Bangla letter. Jatiya and Probhat follow the xkb definitions.
  const lay = t => Object.fromEntries(t.trim().split(/\s+/).map(p => [p[0], p.slice(1)]));
  const SAME = 'qঙ Qং wয Wয় eড Eঢ rপ Rফ tট Tঠ yচ Yছ uজ Uঝ iহ Iঞ oগ Oঘ pড় Pঢ় jক Jখ kত Kথ lদ Lধ vর Vল bন Bণ mম Mশ ';
  const LAYOUT = {
    unijoy: lay(SAME + 'aৃ Aর্ sু Sূ dি Dী fা Fঅ g্ G। hব Hভ z্র Z্য xও Xৌ cে Cৈ nস Nষ \\ৎ |ঃ &ঁ'),
    jatiya: lay(SAME + 'aৃ Aৗ sু Sূ dি Dী fব Fভ g্ G। hা Hঅ zঁ Zঃ xো Xৌ cে Cৈ nস Nষ'),
    probhat: lay('qদ Qধ wূ Wঊ eী Eঈ rর Rড় tট Tঠ yএ Yঐ uু Uউ iি Iই oও Oঔ pপ Pফ [ে {ৈ ]ো }ৌ aা Aঅ sস Sষ dড Dঢ fত Fথ gগ Gঘ hহ Hঃ jজ Jঝ kক Kখ lল Lং zয় Zয xশ Xঢ় cচ Cছ vআ Vঋ bব Bভ nন Nণ mম Mঙ <ৃ >ঁ /্ &ঞ *ৎ')
  };
  const IND = {'া':'আ','ি':'ই','ী':'ঈ','ু':'উ','ূ':'ঊ','ৃ':'ঋ','ে':'এ','ৈ':'ঐ','ো':'ও','ৌ':'ঔ'};
  // Joins one typed letter to the cluster before it. Returns [replacement for that cluster or null, text to insert].
  function join(p, s) {
    if (IND[s]) {
      if (s === 'া' && p.endsWith('ে')) return [p.slice(0, -1) + 'ো', ''];
      if (p.endsWith(H)) return [p.slice(0, -1), IND[s]];
      if (/[\u0995-\u09b9\u09dc-\u09df]\u09bc?ঁ$/.test(p)) return [p.slice(0, -1) + s + 'ঁ', ''];
      if (!/[\u0995-\u09b9\u09dc-\u09df]\u09bc?$/.test(p)) return [null, IND[s]];
    }
    if (s === 'ৗ' && p.endsWith('ে')) return [p.slice(0, -1) + 'ৌ', ''];
    if (s === '্য' && p === 'র') return ['র\u200d্য', ''];
    return [null, s];
  }
  const DIG = '০১২৩৪৫৬৭৮৯';
  const single = c => /\d/.test(c) ? DIG[c] : c === '.' ? '।' : c === '$' ? '৳' : c;

  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('bn', {granularity:'grapheme'}) : null;
  function split(s) {                    // keep conjuncts (…্ + consonant) in one piece
    const g = seg ? [...seg.segment(s)].map(x => x.segment) : [...s], r = [];
    for (const c of g) {
      const p = r[r.length - 1];
      if (p && (/^[\u0981-\u0983\u09bc\u09be-\u09cd\u09d7\u200c\u200d]/.test(c) && /[\u0980-\u09ff]/.test(p) || /\u09cd\u200d?$/.test(p) && /^[\u0995-\u09b9\u09dc-\u09df]/.test(c))) r[r.length - 1] += c;
      else r.push(c === '\r\n' || c === '\r' ? '\n' : c);
    }
    return r;
  }
  const isBn = c => /[\u0964\u0965\u0980-\u09ff]/.test(c);
  return {LAYOUT, join, conv, word, options, single, split, isBn, DICT};
})();
if (typeof module !== 'undefined') module.exports = Bangla;
