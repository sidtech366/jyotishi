/* ===== 🎯 जीवन-घटना इंजन (विवाह • रोज़गार • रोग • ऊपरी बाधा) =====
   घटना-समय = KP कारकत्व (भाव-संधि, नक्षत्र-स्वामी, उप-स्वामी) + विंशोत्तरी महादशा-अंतर्दशा-प्रत्यंतर
             + गुरु-शनि दोहरा गोचर + आयु-संभावना। पूरी आयु की समयरेखा — बीते और आने वाले सभी योग।
   रोज़गार-क्षेत्र = दशमेश, दशम के ग्रह, दशमेश का नक्षत्र-स्वामी, दशम पर दृष्टि, दशमांश (D10), अमात्यकारक, KP दशम उप-स्वामी।
   रोग = भाव (कालपुरुष अंग) व ग्रह की पीड़ा का अंक — हर कुंडली का अपना क्रम। */
const EV = (() => {
  const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const NAKL = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const VIM = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const SL = Astro.SIGN_LORD, DAY = 864e5, YR = 365.25 * DAY;
  const hn = h => ((h - 1) % 12 + 12) % 12 + 1, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const H = p => K.P[p].hi, BP = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;
  const ORD = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
  const MO = ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
  const mY = d => MO[d.getMonth()] + ' ' + d.getFullYear();
  const lord = (k, h) => SL[(k.lagnaSign + h - 1) % 12];
  const ins = (k, h) => PL.filter(p => k.planets[p].house === h);
  const ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  const aspH = (k, p) => (ASP[p] || [7]).map(n => hn(k.planets[p].house + n - 1));
  const aspects = (k, p, h) => aspH(k, p).includes(h);
  const same = (k, a, b) => k.planets[a].sign === k.planets[b].sign;
  const MAL = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'];
  const str = (k, p) => (typeof STR === 'function' ? STR(k, p) : 3);
  const gender = () => (typeof AVK !== 'undefined' && AVK && AVK.u && AVK.u.g) || '';
  const ageAt = (k, d) => (d - k.birth) / YR;

  /* ---------- KP कारकत्व ---------- */
  function kp(k) {
    if (k._kp) return k._kp;
    let C = null, D = null, cha = null;
    try { const o = AVK && AVK.k === k ? AVK.o : null; if (o) { C = o.C; D = o.P; cha = o.cha; } } catch (e) { }
    if (!C) {   /* AVK न हो तो भाव-चलित के बिना राशि-भाव से */
      D = {}; cha = {}; PL.forEach(p => { D[p] = k.planets[p].lon; cha[p] = k.planets[p].house; });
      C = Array.from({ length: 12 }, (_, i) => ((k.lagnaSign + i) % 12) * 30 + k.lagnaDeg);
    }
    const own = {}; PL.forEach(p => own[p] = []);
    for (let i = 0; i < 12; i++) own[SL[Math.floor(C[i] / 30)]].push(i + 1);
    const star = p => NAKL[Math.floor(D[p] / (40 / 3)) % 9];
    const sig = {};
    PL.forEach(p => {
      const m = {}, a = (h, w) => { m[h] = Math.max(m[h] || 0, w); }, s = star(p);
      a(cha[s], 1); own[s].forEach(h => a(h, .75)); a(cha[p], .85); own[p].forEach(h => a(h, .55));
      if (p === 'Rahu' || p === 'Ketu') { const sl = SL[Math.floor(D[p] / 30)]; a(cha[sl], .7); own[sl].forEach(h => a(h, .5)); PL.forEach(x => { if (x !== p && cha[x] === cha[p]) a(cha[x], .6); }); }
      sig[p] = m;
    });
    const sub = l => { const LK = window.AVLK; return LK && LK.kpLords ? LK.kpLords(l)[2] : star; };
    const csl = h => { const LK = window.AVLK; return LK && LK.kpLords ? LK.kpLords(C[h - 1])[2] : lord(k, h); };
    return k._kp = { sig, csl, star, cha, own, C, D };
  }
  const sigS = (m, pos, neg) => { let a = 0, b = 0; pos.forEach(h => a += m[h] || 0); (neg || []).forEach(h => b += m[h] || 0); return Math.min(a, 2.2) - .55 * Math.min(b, 2.2); };
  const sigList = (m, hs) => hs.filter(h => (m[h] || 0) >= .5);

  /* ---------- घटनाएँ ---------- */
  const EVT = {
    vivah: g => ({
      pos: [2, 7, 11], neg: [1, 6, 10], cusp: 7, hs: [7, 1],
      par: [['L7', 3], ['in7', 2.2], [g === 'F' ? 'Jupiter' : 'Venus', 2.4], [g === 'F' ? 'Venus' : 'Jupiter', g ? 1 : 2], ['L2', 1.2], ['L11', 1.2], ['Rahu', .6], ['L1', .5]].concat(g === 'F' ? [['Mars', .8]] : []),
      kar: g === 'F' ? ['Jupiter'] : g === 'M' ? ['Venus'] : ['Venus', 'Jupiter'],
      age: g === 'F' ? [24, 3.6] : g === 'M' ? [26.5, 4] : [25.3, 4], min: 18, max: 42
    }),
    job: () => ({ pos: [2, 6, 10, 11], neg: [5, 8, 12], cusp: 10, hs: [10, 6], par: [['L10', 3], ['in10', 2.2], ['L6', 1.8], ['Saturn', 1.2], ['Sun', 1], ['L11', 1.2], ['L2', .8]], kar: ['Saturn', 'Sun'], age: [24, 4], min: 17, max: 45 }),
    rog: () => ({ pos: [6, 8, 12], neg: [1, 5, 11], cusp: 6, hs: [1, 6, 8], par: [['L6', 2], ['L8', 2.6], ['L12', 1.2], ['in6', 1], ['in8', 2], ['Saturn', .8], ['Rahu', .8], ['Mars', .6]], kar: [], age: null, min: 1, max: 80 })
  };

  /* ---------- दशा-काल ---------- */
  function pds(a) {   // प्रत्यंतर
    const out = [], len = a.end - a.start; let s = +a.start, i = NAKL.indexOf(a.lord);
    for (let j = 0; j < 9; j++) { const p = NAKL[(i + j) % 9], e = s + len * VIM[p] / 120; out.push({ lord: p, s, e }); s = e; }
    return out;
  }
  function dashaAt(k, t) {
    const M = k.dasha.list.find(d => d.start <= t && d.end > t); if (!M) return null;
    const A = M.antar.find(x => x.start <= t && x.end > t); if (!A) return null;
    if (!A._pd) A._pd = pds(A);
    const P = A._pd.find(x => x.s <= t && x.e > t) || A._pd[8];
    return { M: M.lord, A: A.lord, P: P.lord };
  }
  /* ---------- गोचर (महीनेवार कैश) ---------- */
  const TRC = {};
  function trAt(d) { const key = d.getFullYear() * 12 + d.getMonth(); if (!TRC[key]) TRC[key] = Astro.transit(new Date(d.getFullYear(), d.getMonth(), 15)); return TRC[key]; }
  const JH = [0, 4, 6, 8], SH = [0, 2, 6, 9];

  /* ---------- पूरी आयु की समयरेखा ---------- */
  function timeline(k, id, opt) {
    opt = opt || {};
    const g = gender(), E = EVT[id](g), KP = kp(k), T = typeof tblOf === 'function' ? tblOf(k, E.par) : {};
    const pmax = Math.max(1, ...Object.values(T));
    const CF = Object.assign({ wk: .8, am: .25, sd: 1, wm: .15, wa: .5, wp: .35, tf: .9 }, window.EVCFG || {});
    const R = {}; PL.forEach(p => { R[p] = CF.wk * sigS(KP.sig[p], E.pos, E.neg) + (1 - CF.wk) * 2.2 * ((T[p] || 0) / pmax); });
    /* देरी के योग से आयु-केंद्र आगे */
    let [ac, sd] = E.age || [0, 0], late = [];
    if (id === 'vivah') {
      const q = k.planets;
      ins(k, 7).filter(p => ['Saturn', 'Rahu', 'Ketu', 'Sun'].includes(p)).forEach(p => late.push(H(p) + ' सप्तम में'));
      if (aspects(k, 'Saturn', 7)) late.push('शनि की सप्तम पर दृष्टि');
      if (q.Saturn.house === 1) late.push('शनि लग्न में');
      const kr = E.kar[0]; if (kr && (q[kr].dignity === 'neech' || q[kr].combust || [6, 8, 12].includes(q[kr].house))) late.push(`कारक ${H(kr)} कमज़ोर`);
      if ([6, 8, 12].includes(q[lord(k, 7)].house)) late.push(`सप्तमेश ${H(lord(k, 7))} ${q[lord(k, 7)].house}वें भाव में`);
      const early = [];
      if (ins(k, 7).some(p => ['Venus', 'Jupiter', 'Moon', 'Mercury'].includes(p))) early.push('सप्तम में शुभ ग्रह');
      if ([1, 7, 2, 11].includes(q[lord(k, 7)].house) && str(k, lord(k, 7)) >= 4) early.push('सप्तमेश बलवान');
      if (q.Venus.house === 1 || q.Venus.house === 7) early.push('शुक्र लग्न/सप्तम में');
      ac += .9 * Math.min(late.length, 3) - .8 * Math.min(early.length, 2);
      E.early = early;
    }
    const tgt = new Set(); E.hs.forEach(h => { tgt.add((k.lagnaSign + h - 1) % 12); tgt.add(k.planets[lord(k, h)].sign); }); E.kar.forEach(p => tgt.add(k.planets[p].sign));
    const now = new Date(), from = new Date(k.birth.getTime() + E.min * YR), to = new Date(Math.min(k.birth.getTime() + E.max * YR, now.getTime() + (opt.ahead || 22) * YR));
    const mo = [];
    for (let d = new Date(from.getFullYear(), from.getMonth(), 1); d < to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      const ds = dashaAt(k, d); if (!ds) continue;
      const sd_ = CF.wm * R[ds.M] + CF.wa * R[ds.A] + CF.wp * R[ds.P];
      const t = trAt(d); let j = 0, s = 0; tgt.forEach(x => { if (JH.includes((x - t.Jupiter + 12) % 12)) j = 1; if (SH.includes((x - t.Saturn + 12) % 12)) s = 1; });
      const j1 = E.hs.some(h => JH.includes(((k.lagnaSign + h - 1) % 12 - t.Jupiter + 24) % 12)) || E.kar.some(p => [0, 4, 8].includes((k.planets[p].sign - t.Jupiter + 12) % 12));
      const tf = (j && s ? .6 : j ? .3 : s ? .1 : 0) + (j1 ? .4 : 0);
      const age = ageAt(k, d), af = E.age ? CF.am + (1 - CF.am) * Math.exp(-.5 * Math.pow((age - ac) / (sd * CF.sd), 2)) : 1;
      mo.push({ d, age, ds, dash: sd_, tf, v: (sd_ + CF.tf * tf) * af, raw: sd_ + CF.tf * tf, dt: j && s });
    }
    if (!mo.length) return { win: [], R, E, late, ac, mo };
    /* बीता और आने वाला भाग — दोनों की अपनी सीमा, ताकि दोनों ओर के प्रबल योग दिखें */
    const thOf = arr => { const vs = arr.map(m => m.v).sort((a, b) => a - b); return vs.length ? Math.max(vs[Math.floor(vs.length * (opt.pct || .8))], .3) : 9; };
    const pastM = mo.filter(m => m.d < now), futM = mo.filter(m => m.d >= now), thP = thOf(pastM), thF = Math.min(thOf(futM), thP);
    const win = []; let cur = null, gap = 0;
    mo.forEach(m => {
      const th = m.d < now ? thP : thF;
      if (m.v >= th) { if (!cur) cur = { ms: [] }; cur.ms.push(m); gap = 0; }
      else if (cur) { gap++; if (gap > 2) { win.push(cur); cur = null; gap = 0; } }
    });
    if (cur) win.push(cur);
    const split = ms => { if (ms.length <= 18) return [ms]; let bi = 0, bs = -1; for (let i = 0; i + 12 <= ms.length; i++) { const sm = ms.slice(i, i + 12).reduce((a, m) => a + m.v, 0); if (sm > bs) { bs = sm; bi = i; } }
      const L = ms.slice(0, bi), Rr = ms.slice(bi + 12); return [...(L.length >= 4 ? split(L) : []), ms.slice(bi, bi + 12), ...(Rr.length >= 4 ? split(Rr) : [])]; };
    const W = win.flatMap(w => split(w.ms).map(ms => ({ ms }))).filter(w => w.ms.length >= 2).map(w => {
      const top = w.ms.map(m => m.v).sort((a, b) => b - a).slice(0, 4), sc = top.reduce((a, b) => a + b, 0) / top.length;
      const pk = w.ms.reduce((a, m) => m.v > a.v ? m : a, w.ms[0]), cnt = {};
      w.ms.forEach(m => { const key = m.ds.M + '|' + m.ds.A; cnt[key] = (cnt[key] || 0) + 1; });
      const [mm, aa] = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0].split('|');
      const s = w.ms[0].d, e = new Date(w.ms[w.ms.length - 1].d.getFullYear(), w.ms[w.ms.length - 1].d.getMonth() + 1, 0);
      return { s, e, a1: Math.floor(ageAt(k, s)), a2: Math.floor(ageAt(k, e)), sc, pk: pk.d, M: mm, A: aa, P: pk.ds.P, dt: w.ms.some(m => m.dt), raw: top[0] };
    });
    W.forEach(w => { w.when = w.e < now ? 'past' : w.s > now ? 'fut' : 'now'; });
    const best = Math.max(...W.map(w => w.sc), .01), bF = Math.max(...W.filter(w => w.when !== 'past').map(w => w.sc), .01);
    W.forEach(w => { w.rel = w.sc / best; const r = w.when === 'past' ? w.rel : Math.max(w.rel, .92 * w.sc / bF); w.st = r >= .9 ? 3 : r >= .72 ? 2 : 1; });
    return { win: W, R, E, late, ac, KP, mo };
  }

  /* ---------- विवाह ---------- */
  function vivah(k) {
    const g = gender(), TL = timeline(k, 'vivah'), KP = kp(k), csl = KP.csl(7), m = KP.sig[csl], now = new Date(), age = ageAt(k, now);
    const pos = sigList(m, [2, 7, 11]), neg = sigList(m, [1, 6, 10]);
    const prom = pos.length >= 2 || (pos.includes(7) && neg.length <= 1) ? 'g' : pos.length ? 'm' : 'b';
    const W = TL.win, past = W.filter(w => w.when === 'past'), fut = W.filter(w => w.when !== 'past');
    const bestAll = W.slice().sort((a, b) => b.sc - a.sc)[0];
    const bestPast = past.slice().sort((a, b) => b.sc - a.sc)[0], bestFut = fut.slice().sort((a, b) => b.sc - a.sc)[0];
    const firstFut = fut.find(w => w.st >= 2) || fut[0];
    return { TL, csl, pos, neg, prom, W, past, fut, bestAll, bestPast, bestFut, firstFut, age, g };
  }
  const rng = w => `${mY(w.s)} – ${mY(w.e)}`;
  const ageR = w => w.a1 === w.a2 ? `आयु ${w.a1}` : `आयु ${w.a1}–${w.a2}`;
  const STAR = n => '★'.repeat(n) + '<span style="opacity:.3">' + '★'.repeat(3 - n) + '</span>';
  const tlHtml = (W, lbl) => `<div class="ev-tl">${W.map(w => `<div class="ev-r ${w.when}${w.st === 3 ? ' top' : ''}"><span class="ev-a">${ageR(w)}</span><span class="ev-d">${rng(w)}<small>${H(w.M)}–${H(w.A)}${w.dt ? ' • दोहरा गोचर' : ''}</small></span><span class="ev-s">${STAR(w.st)}<small>${w.when === 'past' ? 'बीत चुका' : w.when === 'now' ? 'अभी चल रहा' : 'आने वाला'}</small></span></div>`).join('')}</div>`;

  function vivahHtml(k) {
    const V = vivah(k), q = k.planets, SP = V.g === 'M' ? 'पत्नी' : V.g === 'F' ? 'पति' : 'जीवनसाथी';
    if (!V.W.length) return { h: '<p>दशा-गोचर से कोई स्पष्ट विवाह-काल नहीं निकला — जन्म समय दोबारा जाँचें।</p>', s: '' };
    let h = `<p class="ev-kp">${V.prom === 'g' ? '✅' : V.prom === 'm' ? '🟡' : '⚠️'} <b>विवाह का वादा (KP):</b> सप्तम भाव का उप-स्वामी ${BP(V.csl)} — ${V.pos.length ? V.pos.join(', ') + ' भाव (विवाह-भाव) से जुड़ा' : 'विवाह-भावों (2, 7, 11) से सीधा नहीं जुड़ा'}${V.neg.length ? `; ${V.neg.join(', ')} भाव से भी (${V.prom === 'g' ? 'हल्की अड़चन' : 'देरी/अड़चन'})` : ''}। ${V.prom === 'g' ? 'विवाह का योग पक्का है।' : V.prom === 'm' ? 'विवाह होगा, पर प्रयास और सही समय ज़रूरी।' : 'विवाह में देरी या बाधा के संकेत — उपाय सहित प्रयास करें।'}</p>`;
    /* निर्णय */
    const B = V.bestAll, bp = V.bestPast, bf = V.bestFut, ff = V.firstFut;
    let verdict = '', s = '';
    if (bp && bp.rel >= .72 && V.age >= 21) {
      verdict += `<div class="ev-v past"><b>🔙 यदि विवाह हो चुका है:</b> सबसे प्रबल बीता योग <b>${rng(bp)}</b> (${ageR(bp)}) — ${H(bp.M)} महादशा, ${H(bp.A)} अंतर्दशा${bp.dt ? ', गुरु-शनि का दोहरा गोचर' : ''}। विवाह इसी के आसपास हुआ हो, तो जन्म-समय व फलादेश सही हैं।</div>`;
      if (ff) verdict += `<div class="ev-v fut"><b>➡️ यदि अभी नहीं हुआ:</b> अगला प्रबल समय <b>${rng(ff)}</b> (${ageR(ff)})${bf && bf !== ff && bf.st === 3 ? `; सबसे मज़बूत आगे का योग ${rng(bf)}` : ''}।</div>`;
      s = `विवाह-योग: ${bp.s.getFullYear()}–${String(bp.e.getFullYear()).slice(2)} (आयु ${bp.a1}) प्रबल${ff ? `; न हुआ हो तो ${ff.s.getFullYear()}` : ''}`;
    } else if (ff) {
      const main = (bf && bf.st === 3 && bf.s - ff.e < 4 * 365 * DAY) ? bf : ff;
      verdict += `<div class="ev-v fut"><b>📌 सबसे संभावित समय:</b> <b>${rng(main)}</b> (${ageR(main)}) — ${H(main.M)} महादशा, ${H(main.A)} अंतर्दशा, ${H(main.P)} प्रत्यंतर${main.dt ? '; इसी बीच गुरु-शनि का दोहरा गोचर सप्तम/सप्तमेश पर' : ''}।</div>`;
      const alt = V.fut.filter(w => w !== main && w.st >= 2).slice(0, 2);
      if (alt.length) verdict += `<p>🔁 दूसरे अवसर: ${alt.map(w => `<b>${rng(w)}</b> (${ageR(w)})`).join(', ')}</p>`;
      s = `विवाह: ${mY(main.s)} – ${mY(main.e)} (आयु ${main.a1}${main.a2 !== main.a1 ? '–' + main.a2 : ''})`;
    }
    h += verdict;
    if (V.TL.late.length) h += `<p class="qa-why">⏳ देरी के कारक: ${V.TL.late.join('; ')} — इसलिए आयु-अनुमान थोड़ा आगे रखा गया है।</p>`;
    else if (V.TL.E.early && V.TL.E.early.length) h += `<p class="qa-why">⚡ जल्दी विवाह के कारक: ${V.TL.E.early.join('; ')}।</p>`;
    const TW = V.W.filter(w => w.st >= 2 || w.a1 <= 35);
    h += `<details class="ev-dd" open><summary>🕰️ पूरी आयु-समयरेखा — सभी विवाह-योग (${TW.length})</summary>${tlHtml(TW)}<p class="ev-n">★★★ = सबसे प्रबल • बीते योग से मिलान करें: जिस योग में विवाह हुआ, उससे जन्म-समय की पुष्टि होती है। आधार: KP उप-स्वामी, महादशा-अंतर्दशा-प्रत्यंतर, गुरु-शनि गोचर व आयु।</p></details>`;
    return { h, s, V };
  }

  /* ---------- रोज़गार: क्षेत्र व प्रकार ---------- */
  const FLD = {
    Sun: ['सरकारी सेवा / प्रशासन', 'राजनीति / नेतृत्व', 'चिकित्सा (हृदय/आँख)', 'बिजली / ऊर्जा विभाग'],
    Moon: ['नर्सिंग / देखभाल / अस्पताल', 'होटल / खाद्य / डेयरी', 'पानी / पेय / दूध व्यापार', 'जनसंपर्क / सेल्स / यात्रा'],
    Mars: ['पुलिस / सेना / सुरक्षा', 'इंजीनियरिंग / निर्माण / मशीन', 'ज़मीन-प्रॉपर्टी', 'सर्जरी / खेल / फ़ायर'],
    Mercury: ['व्यापार / वाणिज्य / दुकान', 'अकाउंट / बैंक / CA', 'लेखन / मीडिया / पत्रकारिता', 'IT / कंप्यूटर / डेटा'],
    Jupiter: ['शिक्षण / प्रोफेसर / कोचिंग', 'कानून / वकालत / न्यायालय', 'बैंक / वित्त / सलाहकार', 'धर्म / ज्योतिष / पुरोहित'],
    Venus: ['कला / संगीत / फ़िल्म', 'फ़ैशन / सौंदर्य / कपड़ा', 'वाहन / लग्जरी / सजावट', 'होटल / पर्यटन / इवेंट'],
    Saturn: ['उद्योग / कारखाना / मज़दूर-प्रबंधन', 'लोहा / तेल / खनन / केमिकल', 'बड़ी संस्था / सरकारी विभाग में नौकरी', 'ठेकेदारी / सिविल / कृषि'],
    Rahu: ['IT / इलेक्ट्रॉनिक्स / ऑनलाइन', 'विदेशी कंपनी / आयात-निर्यात', 'शेयर / रिसर्च / जोखिम वाला व्यापार', 'राजनीति / मीडिया / दवा'],
    Ketu: ['शोध / गणित / कोडिंग', 'वैकल्पिक चिकित्सा / आयुर्वेद', 'आध्यात्म / तंत्र / ज्योतिष', 'तकनीकी बारीक काम']
  };
  const COMBO = {
    'Mars+Saturn': 'इंजीनियरिंग, मशीनरी, निर्माण, लोहा-स्टील, ठेकेदारी', 'Mars+Sun': 'पुलिस, सेना, प्रशासन, सरकारी तकनीकी पद', 'Mars+Mercury': 'इंजीनियरिंग (इलेक्ट्रिकल/कंप्यूटर हार्डवेयर), तकनीकी व्यापार',
    'Mars+Rahu': 'इलेक्ट्रिकल, मशीन, जोखिम वाले तकनीकी काम, सुरक्षा', 'Mars+Ketu': 'सर्जरी, तकनीकी मरम्मत, हथियार-सुरक्षा', 'Mars+Moon': 'प्रॉपर्टी, केमिकल, मेडिकल, होटल-खान-पान', 'Mars+Venus': 'वाहन/ऑटोमोबाइल, डिज़ाइन-निर्माण, खेल-फ़िटनेस', 'Jupiter+Mars': 'प्रॉपर्टी-कानून, सेना/पुलिस में अधिकारी, इंजीनियरिंग-शिक्षा',
    'Jupiter+Mercury': 'बैंकिंग, अकाउंट, शिक्षा, सलाह, प्रकाशन', 'Jupiter+Sun': 'सरकारी उच्च पद, शिक्षा-प्रशासन, न्याय', 'Jupiter+Ketu': 'ज्योतिष, धर्म, आध्यात्म, शोध', 'Jupiter+Moon': 'शिक्षण, खाद्य-व्यापार, समाज-सेवा, अस्पताल प्रबंधन', 'Jupiter+Venus': 'वित्त-लग्जरी, होटल, कला-शिक्षा, विवाह-इवेंट', 'Jupiter+Saturn': 'कानून, बड़ी संस्था में प्रबंधक, सरकारी विभाग', 'Jupiter+Rahu': 'विदेशी शिक्षा/कंपनी, वित्तीय जोखिम-व्यापार, कानून',
    'Mercury+Rahu': 'IT, सॉफ्टवेयर, ऑनलाइन व्यापार, डिजिटल मार्केटिंग', 'Mercury+Venus': 'डिज़ाइन, मीडिया, फ़ैशन-व्यापार, कपड़ा', 'Mercury+Moon': 'व्यापार, सेल्स, लेखन, यात्रा-एजेंसी', 'Mercury+Sun': 'अकाउंट, प्रशासनिक लिपिक/अधिकारी, लेखन', 'Mercury+Saturn': 'अकाउंट-ऑडिट, डेटा, इंजीनियरिंग-ड्राफ़्टिंग, थोक व्यापार', 'Ketu+Mercury': 'कोडिंग, गणित, शोध, बारीक तकनीकी काम',
    'Moon+Venus': 'होटल, खाद्य, सौंदर्य, कपड़ा, कला', 'Saturn+Venus': 'ऑटोमोबाइल, निर्माण-सजावट, कारीगरी, फ़र्नीचर', 'Rahu+Saturn': 'विदेशी कंपनी, कारखाना, तेल-केमिकल, बड़ी मशीनें', 'Rahu+Venus': 'फ़िल्म-मीडिया, फ़ैशन, लग्जरी-व्यापार', 'Moon+Saturn': 'पानी-तेल व्यापार, सेवा-क्षेत्र, अस्पताल-कर्मचारी', 'Moon+Sun': 'सरकारी सेवा, प्रशासन, जनसेवा', 'Saturn+Sun': 'सरकारी विभाग, खनन/ऊर्जा, प्रशासनिक नौकरी', 'Rahu+Sun': 'राजनीति, सरकारी ठेके, विदेश-प्रशासन', 'Moon+Rahu': 'विदेश-व्यापार, आयात-निर्यात, होटल-पर्यटन', 'Sun+Venus': 'कला-प्रशासन, सरकारी सांस्कृतिक विभाग, सौंदर्य-व्यापार', 'Ketu+Mars': 'सर्जरी, तकनीकी मरम्मत, हथियार-सुरक्षा'
  };
  function career(k) {
    const q = k.planets, KP = kp(k), wt = {}, why = {}, add = (p, w, t) => { wt[p] = (wt[p] || 0) + w; (why[p] = why[p] || []).push(t); };
    const l10 = lord(k, 10);
    add(l10, 3, 'दशमेश'); ins(k, 10).forEach(p => add(p, 2.6, 'दशम भाव में'));
    const st10 = KP.star(l10); if (st10 !== l10) add(st10, 1.2, 'दशमेश का नक्षत्र-स्वामी');
    PL.forEach(p => { if (q[p].house !== 10 && aspects(k, p, 10) && !['Rahu', 'Ketu'].includes(p)) add(p, .9, 'दशम पर दृष्टि'); });
    const c10 = KP.csl(10); add(c10, 1.4, 'KP दशम उप-स्वामी');
    if (typeof VARGA !== 'undefined' && VARGA.d10) {
      const lag = VARGA.d10(k.lagnaSign * 30 + k.lagnaDeg), d = {}; PL.forEach(p => d[p] = VARGA.d10(q[p].lon));
      const dl1 = SL[lag], dl10 = SL[(lag + 9) % 12]; add(dl10, 1.5, 'दशमांश का दशमेश'); add(dl1, .9, 'दशमांश लग्नेश');
      PL.forEach(p => { if (d[p] === (lag + 9) % 12) add(p, 1.1, 'दशमांश के दशम में'); });
    }
    const AK = PL.slice(0, 7).map(p => [p, q[p].lon % 30]).sort((a, b) => b[1] - a[1]), amk = AK[1][0]; add(amk, 1.4, 'अमात्यकारक (जैमिनी)');
    PL.forEach(p => { if (wt[p]) wt[p] *= .55 + .15 * str(k, p); });
    const top = Object.entries(wt).sort((a, b) => b[1] - a[1]), tot = top.slice(0, 4).reduce((a, x) => a + x[1], 0);
    const pr = top.slice(0, 4).map(([p, w]) => ({ p, w, pct: Math.round(100 * w / tot), why: [...new Set(why[p])] }));
    const t2 = pr.slice(0, 2).map(x => x.p).sort(), combo = COMBO[t2.join('+')] || COMBO[t2.slice().reverse().join('+')];
    /* प्रकार: सरकारी नौकरी / निजी नौकरी / अपना व्यापार / साझेदारी-सलाह */
    const m10 = KP.sig[c10], L = h => lord(k, h);
    let G = 0, J = 0, Bz = 0, Pt = 0; const r = { G: [], J: [], Bz: [], Pt: [] }, A = (k_, v, t) => { if (k_ === 'G') G += v; if (k_ === 'J') J += v; if (k_ === 'Bz') Bz += v; if (k_ === 'Pt') Pt += v; r[k_].push(t); };
    if ((m10[6] || 0) >= .5) A('J', 2, `KP दशम उप-स्वामी ${H(c10)} छठे (सेवा) भाव से जुड़ा`);
    if ((m10[7] || 0) >= .5) A('Bz', 2, `KP दशम उप-स्वामी ${H(c10)} सातवें (व्यापार) भाव से जुड़ा`);
    if ((m10[3] || 0) >= .5 && (m10[11] || 0) >= .5) A('Bz', .8, 'दशम उप-स्वामी 3-11 (स्वयं का प्रयास-लाभ) से');
    const h10 = q[l10].house;
    if ([6, 10, 2].includes(h10)) A('J', 1.6, `दशमेश ${H(l10)} ${h10}वें भाव में`);
    if ([7, 11, 3].includes(h10)) A('Bz', 1.6, `दशमेश ${H(l10)} ${h10}वें भाव में`);
    if (h10 === 7 || q[L(7)].house === 10) A('Pt', 1.6, 'दशम-सप्तम का संबंध — साझेदारी');
    ins(k, 7).forEach(p => { if (['Mercury', 'Venus', 'Jupiter', 'Rahu', 'Moon'].includes(p)) A(p === 'Jupiter' ? 'Pt' : 'Bz', 1.1, `${H(p)} सप्तम में`); });
    ins(k, 6).forEach(p => { if (['Sun', 'Saturn', 'Mars', 'Jupiter'].includes(p)) A('J', 1, `${H(p)} छठे (सेवा) भाव में`); });
    if (str(k, 'Mercury') >= 4) A('Bz', 1.2, 'व्यापार-कारक बुध बलवान'); if (str(k, 'Saturn') >= 4) A('J', 1.1, 'सेवा-कारक शनि बलवान');
    if ([10, 11, 1, 9].includes(q.Sun.house) && str(k, 'Sun') >= 3) A('G', 1.6, `सूर्य ${q.Sun.house}वें भाव में बलवान`);
    if (['uchch', 'swa'].includes(q.Sun.dignity)) A('G', 1.2, 'सूर्य ' + K.DIG[q.Sun.dignity]);
    if (l10 === 'Sun' || same(k, 'Sun', l10)) A('G', 1, 'सूर्य का दशम से संबंध');
    if (q.Jupiter.house === 10 || aspects(k, 'Jupiter', 10)) A('G', .6, 'गुरु का दशम पर प्रभाव');
    if (q.Mars.house === 10 && str(k, 'Mars') >= 3) A('G', .7, 'मंगल दशम में — पुलिस/सेना/तकनीकी सेवा');
    if (str(k, 'Sun') <= 2) G -= 1;
    if ([10, 11].includes(q.Rahu.house)) A('Bz', .9, `राहु ${q.Rahu.house}वें भाव में`);
    if (q.Jupiter.house === 7 || (m10[7] || 0) >= .5 && (m10[9] || 0) >= .5) A('Pt', .8, 'सलाह/परामर्श के योग');
    const v = { G: Math.max(G, 0) + .3, J: Math.max(J, 0) + .6, Bz: Math.max(Bz, 0) + .5, Pt: Math.max(Pt, 0) + .3 }, sm = v.G + v.J + v.Bz + v.Pt;
    const pc = {}; Object.keys(v).forEach(x => pc[x] = Math.round(100 * v[x] / sm)); pc.J += 100 - (pc.G + pc.J + pc.Bz + pc.Pt);
    return { pr, combo, c10, l10, amk, pc, r };
  }
  function careerHtml(k) {
    const C = career(k), NM = { G: '🏛️ सरकारी नौकरी', J: '👔 निजी नौकरी', Bz: '🏪 अपना व्यापार', Pt: '🤝 साझेदारी / सलाह-फ़्रीलांस' };
    const order = Object.keys(C.pc).sort((a, b) => C.pc[b] - C.pc[a]), main = order[0], job = C.pc.G + C.pc.J, biz = C.pc.Bz + C.pc.Pt;
    const vj = Math.abs(job - biz) <= 12 ? 'नौकरी और व्यापार दोनों संभव — नौकरी के साथ साइड-काम सबसे अच्छा' : job > biz ? 'नौकरी अधिक अनुकूल' : 'व्यापार/अपना काम अधिक अनुकूल';
    let h = `<div class="ev-bars">${order.map(x => `<div class="ev-b"><span>${NM[x]}</span><i><em style="width:${C.pc[x]}%"></em></i><b>${C.pc[x]}%</b></div>`).join('')}</div>`;
    h += `<p>✅ <b>${vj}</b> — नौकरी कुल ${job}%, अपना काम कुल ${biz}%।</p>`;
    order.slice(0, 2).forEach(x => { if (C.r[x].length) h += `<p class="qa-why">${NM[x]}: ${[...new Set(C.r[x])].slice(0, 4).join('; ')}</p>`; });
    h += `<div class="ev-fl"><b>🎯 आपका कार्य-क्षेत्र (प्रबलता के क्रम में)</b>${C.combo ? `<p class="ev-cb">⭐ सबसे सटीक मेल: <b>${C.combo}</b></p>` : ''}${C.pr.map((x, i) => `<div class="ev-fr"><span>${i + 1}. ${BP(x.p)} <small>${x.pct}%</small></span><div><b>${FLD[x.p].slice(0, i ? 2 : 3).join(', ')}</b><small>${x.why.join(', ')}</small></div></div>`).join('')}</div>`;
    const s = `${vj}; क्षेत्र: ${C.combo ? C.combo.split(',').slice(0, 2).join(',') : FLD[C.pr[0].p].slice(0, 2).join(', ')}`;
    return { h, s, C };
  }
  function jobHtml(k) {
    const TL = timeline(k, 'job'), W = TL.win, age = ageAt(k, new Date()), past = W.filter(w => w.when === 'past'), fut = W.filter(w => w.when !== 'past');
    if (!W.length) return { h: '<p>दशा-गोचर से स्पष्ट समय नहीं निकला।</p>', s: '' };
    const fp = past.slice().sort((a, b) => b.sc - a.sc)[0], ff = fut.find(w => w.st >= 2) || fut[0];
    let h = '', s = '';
    if (fp && age >= 20) { h += `<div class="ev-v past"><b>🔙 बीते वर्षों का प्रबल रोज़गार-योग:</b> <b>${rng(fp)}</b> (${ageR(fp)}) — नौकरी/काम इसी समय शुरू या बदला हो, तो कुंडली सही।</div>`; }
    if (ff) { h += `<div class="ev-v fut"><b>${fp && age >= 24 ? '📈 आगे नई नौकरी / पदोन्नति / काम में बढ़त:' : '📌 नौकरी / काम लगने का सबसे संभावित समय:'}</b> <b>${rng(ff)}</b> (${ageR(ff)}) — ${H(ff.M)}–${H(ff.A)}${ff.dt ? ', गुरु-शनि का दोहरा गोचर दशम पर' : ''}।</div>`; s = `रोज़गार: ${mY(ff.s)} – ${mY(ff.e)}`; }
    h += `<details class="ev-dd"><summary>🕰️ पूरी समयरेखा — सभी रोज़गार-योग (${W.length})</summary>${tlHtml(W)}</details>`;
    return { h, s };
  }

  /* ---------- रोग: अंग व प्रकार ---------- */
  const PART = { 1: 'सिर, दिमाग़, चेहरा', 2: 'आँख (दाईं), दाँत, मुँह, गला', 3: 'गला, कान, कंधे, हाथ, श्वास-नली', 4: 'छाती, फेफड़े, हृदय', 5: 'पेट, लीवर, पाचन', 6: 'आँतें, किडनी, पाचन-संक्रमण', 7: 'पेट का निचला भाग, मूत्र, प्रजनन अंग', 8: 'गुप्तांग, बवासीर, पुराने/छिपे रोग', 9: 'कूल्हे, जाँघ, नसें', 10: 'घुटने, जोड़, हड्डियाँ, कमर', 11: 'पिंडली, टखने, रक्त-संचार', 12: 'पैर, बाईं आँख, नींद' };
  const SPART = ['सिर', 'चेहरा-गला', 'कंधे-फेफड़े', 'छाती-पेट', 'हृदय-पीठ', 'आँतें-पाचन', 'किडनी-कमर', 'गुप्तांग-मूत्र', 'जाँघ-लीवर', 'घुटने-हड्डियाँ', 'पिंडली-रक्तसंचार', 'पैर-नींद'];
  const NAT = { Saturn: 'पुराना/धीमा रोग — दर्द, जकड़न, सूखापन, कमज़ोरी', Mars: 'सूजन, जलन, चोट, खून की गड़बड़ी, ऑपरेशन', Rahu: 'अज्ञात/देर से पकड़ में आने वाला रोग, संक्रमण, एलर्जी, गलत दवा', Ketu: 'फोड़ा-घाव, वायरल, अचानक उठने वाला दर्द', Sun: 'गर्मी-पित्त, BP, जलन, कमज़ोर हड्डी', Moon: 'कफ, पानी रुकना, सर्दी, मन से जुड़ी परेशानी' };
  const PDIS = { Sun: 'हृदय, BP, आँखें, हड्डियाँ, सिरदर्द', Moon: 'मन-नींद, घबराहट, सर्दी-जुकाम, कफ, पानी की कमी/अधिकता', Mars: 'खून, BP, चोट-ऑपरेशन, बुखार, बवासीर', Mercury: 'त्वचा, नसें, एलर्जी, बोलने-सूँघने की दिक्कत', Jupiter: 'लीवर, शुगर, मोटापा, चर्बी', Venus: 'शुगर, किडनी, मूत्र, हार्मोन, गुप्त रोग', Saturn: 'जोड़-दर्द, कमर, नसें, दाँत, पुराना रोग', Rahu: 'एलर्जी, संक्रमण, विषैला असर, डर-फ़ोबिया', Ketu: 'वायरल, घाव, रीढ़, ऐसा रोग जिसका कारण न मिले' };
  function rog(k) {
    const q = k.planets, hs = {}, why = {}, L = h => lord(k, h);
    const ad = (h, v, t) => { hs[h] = (hs[h] || 0) + v; (why[h] = why[h] || []).push(t); };
    const ps = {}, pw = {}, pa = (p, v, t) => { ps[p] = (ps[p] || 0) + v; (pw[p] = pw[p] || []).push(t); };
    for (let h = 1; h <= 12; h++) {
      ins(k, h).forEach(p => { if (MAL.includes(p)) ad(h, p === 'Sun' ? .5 : p === 'Ketu' ? .8 : 1, `${H(p)} बैठा`); });
      PL.forEach(p => { if (['Saturn', 'Mars', 'Rahu'].includes(p) && q[p].house !== h && aspects(k, p, h)) ad(h, .45, `${H(p)} की दृष्टि`); });
      const l = L(h); if ([6, 8, 12].includes(q[l].house) && ![6, 8, 12].includes(h)) ad(h, .6, `भावेश ${H(l)} ${q[l].house}वें भाव में`);
      if (str(k, l) <= 2) ad(h, .4, `भावेश ${H(l)} कमज़ोर`);
      if (q.Jupiter.house === h || aspects(k, 'Jupiter', h)) { hs[h] = (hs[h] || 0) - .6; }
    }
    [6, 8].forEach(h => { const l = L(h); ad(q[l].house, .7, `${h === 6 ? 'रोगेश (षष्ठेश)' : 'अष्टमेश'} ${H(l)} यहाँ`); });
    PL.forEach(p => {
      const x = q[p]; if (x.dignity === 'neech') pa(p, 1.2, 'नीच'); if (x.combust && p !== 'Sun') pa(p, .8, 'अस्त');
      if ([6, 8, 12].includes(x.house)) pa(p, .8, x.house + 'वें भाव में');
      MAL.forEach(m => { if (m !== p && same(k, p, m) && !(p === 'Sun' && m === 'Sun')) pa(p, m === 'Sun' ? .3 : .7, H(m) + ' के साथ'); });
      if ([L(6), L(8)].includes(p) && p !== L(1)) pa(p, .5, p === L(6) ? 'रोगेश' : 'अष्टमेश');
      if (str(k, p) >= 4) ps[p] = (ps[p] || 0) - .6;
    });
    /* चंद्र की पक्ष-बलहीनता */
    const el = (q.Moon.lon - q.Sun.lon + 360) % 360; if (el < 60 || el > 300) pa('Moon', .7, 'क्षीण (अमावस्या के पास)');
    const hl = Object.keys(hs).map(Number).filter(h => hs[h] > .6).sort((a, b) => hs[b] - hs[a]);
    const pl = Object.keys(ps).filter(p => ps[p] >= 1).sort((a, b) => ps[b] - ps[a]);
    const items = [];
    hl.slice(0, 3).forEach(h => {
      const ml = ins(k, h).filter(p => MAL.includes(p)).concat(PL.filter(p => ['Saturn', 'Mars', 'Rahu'].includes(p) && aspects(k, p, h) && q[p].house !== h));
      const p0 = ml.sort((a, b) => (ps[b] || 0) - (ps[a] || 0))[0];
      items.push({ sc: hs[h], t: `${PART[h]}`, n: p0 ? NAT[p0] : 'कमज़ोरी, बार-बार की छोटी शिकायत', why: why[h].slice(0, 3).join(', '), h, sign: K.SIGN[(k.lagnaSign + h - 1) % 12] });
    });
    pl.slice(0, 3).forEach(p => { if (!items.some(i => i.p === p)) items.push({ sc: ps[p] * .9, p, t: PDIS[p], n: `${H(p)} पीड़ित`, why: pw[p].slice(0, 3).join(', ') }); });
    items.sort((a, b) => b.sc - a.sc);
    const s6 = (k.lagnaSign + 5) % 12;
    return { items: items.slice(0, 4), s6, l1: str(k, L(1)), lag: L(1) };
  }
  function rogHtml(k) {
    const R = rog(k), TL = timeline(k, 'rog', { pct: .86, ahead: 15 }), now = new Date();
    const W = TL.win, past = W.filter(w => w.when === 'past').slice(-3), fut = W.filter(w => w.when !== 'past').slice(0, 3);
    let h = `<p>🛡️ रोग-प्रतिरोधक शक्ति (लग्नेश ${BP(R.lag)}): <b>${R.l1 >= 4 ? 'अच्छी' : R.l1 >= 3 ? 'सामान्य' : 'कमज़ोर — सावधानी ज़रूरी'}</b> • रोग-भाव (छठे) में ${K.SIGN[R.s6]} राशि — ${SPART[R.s6]} से जुड़ी शिकायत का झुकाव।</p>`;
    h += R.items.length ? `<div class="ev-rg">${R.items.map((x, i) => `<div class="ev-ri"><b>${i + 1}. ${x.t}</b><span>${x.n}</span><small>कारण: ${x.why}</small></div>`).join('')}</div>` : '<p>कोई भाव या ग्रह विशेष पीड़ित नहीं — स्वास्थ्य सामान्यतः अच्छा।</p>';
    if (past.length) h += `<p class="qa-why">🔙 बीते स्वास्थ्य-कष्ट के योग: ${past.map(w => `${rng(w)} (${ageR(w)})`).join(', ')} — इन्हीं समयों में बीमारी/अस्पताल हुआ हो तो कुंडली सही।</p>`;
    if (fut.length) h += `<p>⚠️ आगे सावधानी का समय: ${fut.map(w => `<b>${rng(w)}</b> <small>(${H(w.M)}–${H(w.A)})</small>`).join(', ')}</p>`;
    h += '<p class="ev-n">यह ग्रह-संकेत है; कोई भी शिकायत हो तो डॉक्टर से जाँच अवश्य कराएँ।</p>';
    return { h, s: R.items.length ? 'ध्यान: ' + R.items.slice(0, 2).map(x => x.t.split(',')[0]).join(', ') : 'स्वास्थ्य सामान्य', R };
  }

  /* ---------- ऊपरी बाधा / प्रेत-योग ---------- */
  function pret(k) {
    const q = k.planets, r = []; let s = 0; const ad = (v, t) => { s += v; r.push(t); };
    const el = (q.Moon.lon - q.Sun.lon + 360) % 360, weakM = el < 72 || el > 288;
    if (same(k, 'Moon', 'Rahu')) ad([1, 4, 8, 12].includes(q.Moon.house) ? 2.5 : 1.6, `चंद्र-राहु युति (ग्रहण योग) ${q.Moon.house}वें भाव में`);
    if (same(k, 'Moon', 'Ketu')) ad([1, 4, 8, 12].includes(q.Moon.house) ? 1.8 : 1.1, `चंद्र-केतु युति ${q.Moon.house}वें भाव में`);
    if (same(k, 'Moon', 'Saturn')) ad(.9, 'चंद्र-शनि (विष योग)');
    if (same(k, 'Saturn', 'Rahu') && [1, 4, 8, 12].includes(q.Saturn.house)) ad(1.4, `शनि-राहु युति ${q.Saturn.house}वें भाव में`);
    if ([1, 8].includes(q.Rahu.house) || [1, 8].includes(q.Ketu.house)) ad(.7, `${[1, 8].includes(q.Rahu.house) ? 'राहु' : 'केतु'} ${[1, 8].includes(q.Rahu.house) ? q.Rahu.house : q.Ketu.house}वें भाव में`);
    if (weakM && [6, 8, 12].includes(q.Moon.house)) ad(1, `क्षीण चंद्र ${q.Moon.house}वें भाव में`);
    const l1 = lord(k, 1); if ([6, 8, 12].includes(q[l1].house) && ins(k, 1).some(p => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p))) ad(1, `लग्नेश ${H(l1)} ${q[l1].house}वें भाव में व लग्न में पाप ग्रह`);
    if (ins(k, 8).filter(p => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p)).length >= 2) ad(.9, 'अष्टम भाव में दो पाप ग्रह');
    if (same(k, 'Mars', 'Rahu') && [1, 8, 12].includes(q.Mars.house)) ad(.6, 'मंगल-राहु युति');
    const prot = [];
    if (q.Jupiter.house === 1 || aspects(k, 'Jupiter', 1)) { s -= 1.2; prot.push('गुरु की लग्न पर दृष्टि'); }
    if (q.Jupiter.house === q.Moon.house || aspects(k, 'Jupiter', q.Moon.house)) { s -= .9; prot.push('गुरु का चंद्र पर प्रभाव'); }
    if (str(k, l1) >= 4) { s -= .6; prot.push('लग्नेश बलवान'); }
    const lv = s >= 3.2 ? 'yes' : s >= 1.6 ? 'mild' : 'no';
    return { s, lv, r, prot };
  }

  return { kp, timeline, vivah, vivahHtml, career, careerHtml, jobHtml, rog, rogHtml, pret, dashaAt };
})();
