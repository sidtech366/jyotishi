/* ===== ❓ प्रश्न-विचार — कोई भी प्रश्न, इसी कुंडली से =====
   कौन (स्वयं/भाई/पिता…) × क्या (ज़मीन, धन, नौकरी, विवाह, विदेश, संतान, मुकदमा) = भावात् भावम् से "प्रश्न-भाव" निकालकर
   पराशरी नियमों से जाँच: भावेश-बल, भाव में स्थित/दृष्ट ग्रह, लग्नेश–भावेश संबंध, कारक, प्रतिस्पर्धी (7/12), दशा, गुरु-गोचर।
   वैकल्पिक: प्रश्न के क्षण की कुंडली (अभी) पर वही जाँच + इत्थशाल। */
const QV = (() => {
  const SL = Astro.SIGN_LORD;
  const NODE = p => p === 'Rahu' || p === 'Ketu';
  const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
  const UPA = [3, 6, 10, 11], KEN = [1, 4, 7, 10], TRI = [1, 5, 9], DUS = [6, 8, 12];
  const hn = h => ((h - 1) % 12 + 12) % 12 + 1;
  const hi = p => K.P[p].hi, em = p => K.P[p].em;
  const B = p => `<b style="color:${K.P[p].c}">${em(p)} ${hi(p)}</b>`;
  const ORD = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
  const DIGW = { uchch: 'उच्च का', swa: 'स्वराशि का', mitra: 'मित्र राशि में', sam: 'सम राशि में', shatru: 'शत्रु राशि में', neech: 'नीच का' };
  const lordOf = (k, h) => SL[(k.lagnaSign + h - 1) % 12];
  const hOf = (k, p) => k.planets[p].house;
  const aspH = (p, from) => { const a = [7]; if (p === 'Mars') a.push(4, 8); if (p === 'Jupiter') a.push(5, 9); if (p === 'Saturn') a.push(3, 10); return a.map(n => hn(from + n - 1)); };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---- किसके बारे में ---- */
  const PERSON = [
    { id: 'self', nm: 'स्वयं (मैं)', ic: '🙋', h: 1, kr: 'Sun', rel: 'आप' },
    { id: 'bro_y', nm: 'छोटा भाई/बहन', ic: '🧒', h: 3, kr: 'Mars', rel: 'छोटे भाई/बहन' },
    { id: 'bro_e', nm: 'बड़ा भाई/बहन', ic: '🧑', h: 11, kr: 'Mars', rel: 'बड़े भाई/बहन' },
    { id: 'father', nm: 'पिता', ic: '👨', h: 9, kr: 'Sun', rel: 'पिता' },
    { id: 'mother', nm: 'माता', ic: '👩', h: 4, kr: 'Moon', rel: 'माता' },
    { id: 'spouse', nm: 'पति/पत्नी', ic: '💑', h: 7, kr: 'Venus', rel: 'जीवनसाथी' },
    { id: 'child', nm: 'संतान', ic: '👶', h: 5, kr: 'Jupiter', rel: 'संतान' },
    { id: 'friend', nm: 'मित्र', ic: '🤝', h: 11, kr: 'Mercury', rel: 'मित्र' }
  ];
  /* ---- क्या (व्यक्ति के भाव से दूरी) ---- */
  const MATTER = [
    { id: 'prop', nm: 'ज़मीन-मकान-संपत्ति', ic: '🏞️', off: 3, kar: 'Mars', ok: 'संपत्ति/ज़मीन', gain: 'मिलने' },
    { id: 'money', nm: 'धन-कमाई', ic: '💰', off: 1, kar: 'Jupiter', ok: 'धन', gain: 'मिलने' },
    { id: 'job', nm: 'नौकरी-काम-पद', ic: '💼', off: 9, kar: 'Saturn', ok: 'काम/पद', gain: 'बनने' },
    { id: 'marry', nm: 'विवाह / साझेदारी', ic: '💍', off: 6, kar: 'Venus', ok: 'विवाह/साझेदारी', gain: 'बनने' },
    { id: 'abroad', nm: 'विदेश / यात्रा', ic: '✈️', off: 11, kar: 'Rahu', ok: 'विदेश/यात्रा', gain: 'बनने' },
    { id: 'child', nm: 'संतान', ic: '👶', off: 4, kar: 'Jupiter', ok: 'संतान', gain: 'होने' },
    { id: 'case', nm: 'मुकदमा / विवाद में जीत', ic: '⚖️', off: 5, kar: 'Mars', ok: 'विजय', gain: 'मिलने', special: 1 }
  ];

  /* ---- ग्रह-बल: -3..+3 ---- */
  function sc(k, p) {
    const x = k.planets[p]; let s = 0, why = [];
    if (!NODE(p)) { s += { uchch: 2, swa: 1.5, mitra: .5, sam: 0, shatru: -1, neech: -2 }[x.dignity] || 0; why.push(DIGW[x.dignity]); }
    else why.push('छाया ग्रह');
    const h = x.house;
    if (KEN.includes(h) || TRI.includes(h)) { s += 1; why.push('केंद्र/त्रिकोण में'); }
    else if (DUS.includes(h)) { s -= 1; why.push(ORD[h] + ' (कठिन) भाव में'); }
    else if (h === 11 || h === 2) { s += .5; }
    if (x.combust && p !== 'Sun') { s -= 1; why.push('अस्त'); }
    return { s: cl(s, -3, 3), why };
  }
  const rank = s => s >= 2 ? 'बलवान' : s >= .5 ? 'ठीक' : s > -1 ? 'सामान्य' : 'कमज़ोर';

  /* ---- दो ग्रहों का संबंध ---- */
  function rel(k, a, b) {
    if (a === b) return { t: 'same', p: 2, tx: 'दोनों के स्वामी एक ही ग्रह हैं (बहुत अच्छा तालमेल)' };
    const A = k.planets[a], Bq = k.planets[b];
    if (A.house === Bq.house) return { t: 'conj', p: 2, tx: 'एक ही भाव में युति' };
    if (SL[A.sign] === b && SL[Bq.sign] === a) return { t: 'exch', p: 2, tx: 'राशि-परिवर्तन' };
    const ab = !NODE(a) && aspH(a, A.house).includes(Bq.house), ba = !NODE(b) && aspH(b, Bq.house).includes(A.house);
    if (ab && ba) return { t: 'mut', p: 1.5, tx: 'आपस में दृष्टि' };
    if (ab || ba) return { t: 'asp', p: 1, tx: 'एक-तरफ़ा दृष्टि' };
    const d = (Bq.house - A.house + 12) % 12 + 1;
    if (d === 6 || d === 8) return { t: 'sad', p: -1, tx: 'आपस में 6-8 का संबंध' };
    if (d === 2 || d === 12) return { t: 'dwi', p: -.5, tx: 'आपस में 2-12 का संबंध' };
    return { t: 'none', p: 0, tx: '' };
  }
  const relOK = r => ['same', 'conj', 'exch', 'mut', 'asp'].includes(r.t);

  /* ---- ताजिक इत्थशाल (प्रश्न-कुंडली) ---- */
  const FAST = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn'];
  const ORB = { Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9 };
  function itthasala(k, a, b) {
    if (a === b || NODE(a) || NODE(b)) return null;
    const f = FAST.indexOf(a) < FAST.indexOf(b) ? a : b, s = f === a ? b : a;
    const orb = (ORB[f] + ORB[s]) / 2, diff = (k.planets[s].lon - k.planets[f].lon + 360) % 360;
    for (const an of [0, 60, 90, 120, 180, 240, 270, 300]) {
      const g = diff - an;
      if (g >= 0 && g < orb) return { f, s, an, g: +g.toFixed(1) };
    }
    return null;
  }
  const ANG = { 0: 'युति', 60: 'षडष्टक-मैत्री (60°)', 90: 'केंद्र-दृष्टि (90°)', 120: 'त्रिकोण-दृष्टि (120°)', 180: 'आमने-सामने (180°)', 240: 'त्रिकोण-दृष्टि', 270: 'केंद्र-दृष्टि', 300: 'षडष्टक-मैत्री' };

  /* ---- मुख्य जाँच: किसी भी कुंडली-वस्तु पर ---- */
  function analyze(k, c, o) {
    o = o || {};
    const items = [], add = (p, tx, tag) => items.push({ p, tx, tag: tag || (p > 0.2 ? 'g' : p < -0.2 ? 'b' : 'n') });
    const LR = lordOf(k, c.ref), LT = lordOf(k, c.T), L11 = lordOf(k, hn(c.ref + 10)), L7 = lordOf(k, hn(c.ref + 6));
    const T = c.T;
    if (c.special) return analyzeCase(k, c, o);
    /* 1. प्रश्न-भाव का स्वामी */
    const sT = sc(k, LT);
    add(cl(sT.s, -2, 2), `${ORD[T]} भाव (${c.what}) के स्वामी ${B(LT)} ${sT.why.join(', ')} — ${rank(sT.s)}`);
    /* 2. भाव में स्थित/दृष्ट ग्रह */
    const occ = Object.keys(k.planets).filter(p => hOf(k, p) === T), up = UPA.includes(T);
    let po = 0; const ot = [];
    occ.forEach(p => { if (BEN.includes(p)) { po += 1; ot.push(`${hi(p)} (शुभ)`); } else { po += up ? .5 : -1; ot.push(`${hi(p)} (${up ? 'इस भाव में सहायक' : 'रुकावट'})`); } });
    const ju = Object.keys(k.planets).filter(p => !occ.includes(p) && !NODE(p) && aspH(p, hOf(k, p)).includes(T));
    ju.forEach(p => { if (p === 'Jupiter') { po += 1; ot.push('गुरु की दृष्टि (शुभ)'); } else if (['Saturn', 'Mars'].includes(p)) { po += up ? 0 : -.5; ot.push(`${hi(p)} की दृष्टि${up ? '' : ' (रुकावट)'}`); } });
    po = cl(po, -2, 2);
    add(po, ot.length ? `${ORD[T]} भाव में/पर: ${ot.join(', ')}` : `${ORD[T]} भाव खाली है, किसी की मुख्य दृष्टि नहीं — सामान्य`);
    /* 3. मेरा (लग्नेश) – प्रश्न-भाव का संबंध */
    const r3 = rel(k, LR, LT);
    add(r3.p, r3.t === 'none' ? `${c.refNm} (${B(LR)}) और ${ORD[T]} भाव के स्वामी ${B(LT)} का सीधा संबंध नहीं बन रहा` : `${c.refNm} ${B(LR)} और ${ORD[T]} भाव के स्वामी ${B(LT)}: ${r3.tx}`);
    /* 4. लाभ-भाव से संबंध */
    const r4 = rel(k, L11, LT);
    if (r4.t !== 'none' && LT !== L11) add(relOK(r4) ? 1 : -.5, `लाभ-भाव (11वें) के स्वामी ${B(L11)} से ${ORD[T]} भाव के स्वामी का ${r4.tx}`);
    /* 5. कारक */
    const sk = sc(k, c.kar);
    add(cl(sk.s, -1, 1), `कारक ${B(c.kar)} ${sk.why.join(', ')} — ${rank(sk.s)}`);
    /* 6. प्रतिस्पर्धी / बाहरी */
    let comp = 0, ct = [];
    c.comp.forEach(ch => { const Lc = lordOf(k, ch); if (Lc !== LT && relOK(rel(k, LT, Lc))) { comp -= 1; ct.push(`${ORD[ch]} भाव के स्वामी ${hi(Lc)} से जुड़ाव`); } if (hOf(k, LT) === ch) { comp -= 1; ct.push(`${ORD[T]} भाव का स्वामी ${ORD[ch]} भाव में`); } });
    if (comp < 0) add(cl(comp, -2, 0), `बाहरी/हानि पक्ष का असर: ${ct.join('; ')}`, 'b'); else add(0, 'बाहरी व्यक्ति या हानि पक्ष का सीधा दखल नहीं दिखता', 'g');
    /* 7. लग्नेश का बल */
    const sl = sc(k, LR);
    add(cl(sl.s * .5, -1, 1), `${c.refNm} ${B(LR)} ${sl.why.join(', ')} — ${rank(sl.s)}`);
    /* 8. दशा (केवल जन्म कुंडली) */
    let dasha = null;
    if (!o.prashna) {
      const SUP = new Set([LR, LT, L11, c.kar]); occ.forEach(p => SUP.add(p));
      const OBS = new Set([lordOf(k, 6), lordOf(k, 8), lordOf(k, 12)]); SUP.forEach(p => OBS.delete(p));
      const now = new Date(), md = k.dasha.list.find(d => d.start <= now && d.end > now), ad = md && md.antar.find(a => a.start <= now && a.end > now);
      if (md && ad) {
        let p = 0; const parts = [];
        if (SUP.has(md.lord)) { p += 1; parts.push(`महादशा ${hi(md.lord)} इस विषय से जुड़ी`); } else if (OBS.has(md.lord)) { p -= .5; parts.push(`महादशा ${hi(md.lord)} बाधक भावों की`); }
        if (SUP.has(ad.lord)) { p += 1; parts.push(`अंतर्दशा ${hi(ad.lord)} इस विषय से जुड़ी`); } else if (OBS.has(ad.lord)) { p -= .5; parts.push(`अंतर्दशा ${hi(ad.lord)} बाधक भावों की`); }
        add(p, parts.length ? `चल रही दशा (${hi(md.lord)}–${hi(ad.lord)}): ${parts.join(', ')}` : `चल रही दशा (${hi(md.lord)}–${hi(ad.lord)}) इस विषय से सीधी नहीं जुड़ी`);
        /* आने वाले अनुकूल समय */
        const win = []; const lim = new Date(now.getTime() + 6 * 365.25 * 86400000);
        k.dasha.list.forEach(m => m.antar.forEach(a => { if (a.end > now && a.start < lim && SUP.has(a.lord)) { const strong = SUP.has(m.lord); win.push({ a: a.start < now ? now : a.start, b: a.end, tx: `${hi(m.lord)}–${hi(a.lord)}`, st: strong }); } }));
        /* पास-पास की खिड़कियाँ जोड़ें */
        const mer = []; win.sort((x, y) => x.a - y.a).forEach(w => { const l = mer[mer.length - 1]; if (l && w.a - l.b < 40 * 86400000) { l.b = w.b; l.tx += ', ' + w.tx; l.st = l.st || w.st; } else mer.push(Object.assign({}, w)); });
        dasha = mer.sort((x, y) => (y.st - x.st) || (x.a - y.a)).slice(0, 3).sort((x, y) => x.a - y.a);
      }
    }
    /* 9. गुरु-गोचर */
    if (!o.prashna) {
      try {
        const tr = Astro.transit(new Date()), hj = hn(tr.Jupiter - k.lagnaSign + 1), hit = [hj, ...aspH('Jupiter', hj)];
        if (hit.includes(T)) add(1, `अभी गोचर में गुरु ${ORD[hj]} भाव से ${ORD[T]} भाव को बल दे रहा है`); else add(0, `गोचर में गुरु अभी ${ORD[hj]} भाव में है — ${ORD[T]} भाव पर सीधा बल नहीं`);
        c.tr = { hj };
      } catch (e) { }
    }
    /* 10. प्रश्न-कुंडली: इत्थशाल */
    let ith = null;
    if (o.prashna) {
      ith = itthasala(k, LR, LT);
      if (ith) add(2, `इत्थशाल: ${B(ith.f)} और ${B(ith.s)} ${ANG[ith.an]} की ओर बढ़ रहे हैं — काम बनने का शास्त्रीय संकेत`);
      else add(-.5, `${B(LR)} और ${B(LT)} में इत्थशाल नहीं बन रहा`);
    }
    return fin(items, dasha, c, ith);
  }

  /* मुकदमा/विवाद: लग्नेश बनाम सप्तमेश */
  function analyzeCase(k, c, o) {
    const items = [], add = (p, tx) => items.push({ p, tx, tag: p > .2 ? 'g' : p < -.2 ? 'b' : 'n' });
    const L1 = lordOf(k, 1), L7 = lordOf(k, 7), L6 = lordOf(k, 6), L11 = lordOf(k, 11), L9 = lordOf(k, 9);
    const a = sc(k, L1), b = sc(k, L7), d = a.s - b.s;
    add(cl(d * 1.2, -3, 3), `आपका पक्ष ${B(L1)} (${a.why.join(', ')}) बनाम सामने वाला ${B(L7)} (${b.why.join(', ')}) — ${d > .4 ? 'आप भारी' : d < -.4 ? 'सामने वाला भारी' : 'लगभग बराबर'}`);
    const s6 = sc(k, L6), h6 = hOf(k, L6);
    if (DUS.includes(h6)) add(1, `शत्रु-भाव का स्वामी ${B(L6)} ${ORD[h6]} भाव में — विरोधी पक्ष कमज़ोर पड़ता है`);
    else if (KEN.includes(h6) || TRI.includes(h6)) add(-1, `शत्रु-भाव का स्वामी ${B(L6)} ${ORD[h6]} भाव में बलवान — विरोधी पक्ष ज़ोर वाला`);
    else add(0, `शत्रु-भाव का स्वामी ${B(L6)} ${ORD[h6]} भाव में — सामान्य`);
    const sm = sc(k, 'Mars'); add(cl(sm.s, -1, 1), `कारक ${B('Mars')} ${sm.why.join(', ')} — ${rank(sm.s)}`);
    const r = rel(k, L1, L11); if (r.t !== 'none') add(relOK(r) ? 1 : -.5, `लग्नेश व लाभेश (11वें) का ${r.tx}`);
    const r9 = rel(k, L1, L9); if (r9.t !== 'none') add(relOK(r9) ? 1 : -.5, `लग्नेश व भाग्येश का ${r9.tx} (भाग्य/न्याय का साथ)`);
    let dasha = null;
    if (!o.prashna) {
      const now = new Date(), md = k.dasha.list.find(d => d.start <= now && d.end > now), ad = md && md.antar.find(a => a.start <= now && a.end > now);
      if (md && ad) {
        const SUP = new Set([L1, L11, L9]), OBS = new Set([L7, L6, lordOf(k, 8), lordOf(k, 12)]); SUP.forEach(p => OBS.delete(p));
        let p = 0; if (SUP.has(md.lord)) p += 1; else if (OBS.has(md.lord)) p -= 1; if (SUP.has(ad.lord)) p += 1; else if (OBS.has(ad.lord)) p -= 1;
        add(p, `चल रही दशा (${hi(md.lord)}–${hi(ad.lord)}) ${p > 0 ? 'आपके पक्ष के ग्रहों की' : p < 0 ? 'विरोधी पक्ष/बाधक भावों की' : 'न पक्ष की, न विपक्ष की'}`);
        const win = [], now2 = now, lim = new Date(now.getTime() + 6 * 365.25 * 86400000);
        k.dasha.list.forEach(m => m.antar.forEach(x => { if (x.end > now2 && x.start < lim && SUP.has(x.lord)) win.push({ a: x.start < now2 ? now2 : x.start, b: x.end, tx: `${hi(m.lord)}–${hi(x.lord)}`, st: SUP.has(m.lord) }); }));
        dasha = win.sort((x, y) => (y.st - x.st) || (x.a - y.a)).slice(0, 3).sort((x, y) => x.a - y.a);
      }
      try { const tr = Astro.transit(new Date()), hj = hn(tr.Jupiter - k.lagnaSign + 1); add([1, 5, 9, 11, 2].includes(hj) ? 1 : 0, `अभी गुरु ${ORD[hj]} भाव में गोचर कर रहा है`); } catch (e) { }
    } else {
      const ith = itthasala(k, L1, L7); add(ith ? -1 : 0, ith ? 'आपके और सामने वाले के स्वामी में इत्थशाल — सामना/समझौते की स्थिति' : 'लग्नेश–सप्तमेश में इत्थशाल नहीं');
    }
    return fin(items, dasha, c, null);
  }

  function fin(items, dasha, c, ith) {
    const tot = items.reduce((s, x) => s + x.p, 0), pct = Math.round(cl(50 + tot * 5, 5, 95));
    const lv = tot >= 3.5 ? 'g' : tot >= 1 ? 'm' : 'b';
    return { items, tot, pct, lv, dasha, ith, c };
  }

  /* ---- सामान्य: कुंडली के लिए अर्थ निकालना ---- */
  function cfgOf(pid, mid, mode, k) {
    const P = PERSON.find(x => x.id === pid) || PERSON[0], M = MATTER.find(x => x.id === mid) || MATTER[0];
    if (M.special) { return { ref: 1, T: 6, kar: M.kar, comp: [7, 12], what: 'शत्रु/विवाद', refNm: 'लग्नेश', special: 1, P: PERSON[0], M, mode: 'me' }; }
    const self = P.id === 'self', them = mode === 'them' && !self, ref = them ? P.h : 1;
    const T = hn(P.h + M.off);
    const kar = M.id === 'marry' && self ? ((AVK && AVK.u && AVK.u.g === 'F') ? 'Jupiter' : 'Venus') : M.kar;
    return { ref, T, kar, comp: [hn(ref + 6), hn(ref + 11)], what: self ? M.ok : `${P.rel} — ${M.ok}`, refNm: them ? `${P.rel} के भाव (${ORD[P.h]}) का स्वामी` : 'लग्नेश', P, M, mode: them ? 'them' : 'me' };
  }

  /* ---- उत्तर का सार ---- */
  function headline(R) {
    const c = R.c, P = c.P, M = c.M, who = P.id === 'self' || M.special ? '' : (c.mode === 'me' ? ' — आपके हाथ आने के लिए' : ' — ' + P.rel + ' के लिए');
    if (R.lv === 'g') return ['🟢', (M.special ? 'आपका पक्ष मज़बूत है, जीत के संकेत प्रबल हैं' : 'अनुकूल संकेत प्रबल हैं') + who, 'g'];
    if (R.lv === 'm') return ['🟡', (M.special ? 'संकेत मिले-जुले हैं, पक्ष मज़बूत करने व सही समय से अनुकूल हो सकता है' : 'संकेत मिले-जुले हैं, प्रयास और सही समय से संभव') + who, 'm'];
    return ['🔴', (M.special ? 'अभी सामने वाला पक्ष भारी है, समझौते/सही समय का रास्ता देखें' : 'रुकावट या देरी के संकेत ज़्यादा हैं') + who, 'b'];
  }
  const fmtD = d => d.toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' });

  function render(R, title) {
    const [ic, line, cls] = headline(R), c = R.c;
    const outsider = !c.special && R.items.some(x => /बाहरी\/हानि पक्ष का असर/.test(x.tx)) && c.P.id !== 'self' && c.mode === 'me';
    let h = `<div class="qv-v ${cls}"><div class="qv-big">${ic}</div><div><b>${line}</b><small>${title || ''} • अनुकूलता ~${R.pct}%</small></div></div>`;
    if (outsider) h += `<div class="qv-note">ग्रह दिखा रहे हैं कि इसमें किसी तीसरे व्यक्ति/बाहरी पक्ष की भूमिका बन सकती है।</div>`;
    h += '<div class="qv-l">' + R.items.map(x => `<div class="qv-i ${x.tag}"><span>${x.tag === 'g' ? '✔' : x.tag === 'b' ? '✖' : '•'}</span><div>${x.tx}</div></div>`).join('') + '</div>';
    if (R.dasha && R.dasha.length) h += `<div class="qv-t"><b>⏳ आने वाले अनुकूल समय (दशा के अनुसार)</b>${R.dasha.map(w => `<div>${w.st ? '⭐' : '▫️'} ${fmtD(w.a)} – ${fmtD(w.b)} <small>(${w.tx})</small></div>`).join('')}<small>⭐ = महादशा व अंतर्दशा दोनों विषय से जुड़ी (ज़्यादा बल)</small></div>`;
    else if (R.dasha) h += `<div class="qv-t"><b>⏳ दशा</b><div>अगले 6 वर्षों में इस विषय से जुड़ी अंतर्दशा नहीं मिली।</div></div>`;
    return h;
  }

  /* ---- UI ---- */
  const ST = { p: 'self', m: 'prop', md: 'me', pr: false };
  function html() {
    const chips = (arr, key, cur) => arr.map(x => `<button type="button" class="${x.id === cur ? 'on' : ''}" data-k="${key}" data-v="${x.id}" onclick="qvSet('${key}','${x.id}')"><i>${x.ic}</i><span>${x.nm}</span></button>`).join('');
    return `<div class="qv" id="qvBox"><div class="qv-h"><b>🔎 प्रश्न-विचार</b><small>किसी ने कोई भी प्रश्न पूछा? कौन और क्या चुनें — इसी कुंडली से भाव, भावेश, दशा और गोचर देखकर उत्तर।</small></div>
    <div class="qv-s">1️⃣ प्रश्न किसके बारे में है?</div><div class="qv-c" id="qvP">${chips(PERSON, 'p', ST.p)}</div>
    <div class="qv-s">2️⃣ क्या जानना है?</div><div class="qv-c" id="qvM">${chips(MATTER, 'm', ST.m)}</div>
    <div id="qvMd" class="qv-md"><div class="qv-s">3️⃣ उत्तर किस रूप में?</div><div class="qv-c two"><button type="button" class="on" data-k="md" data-v="me" onclick="qvSet('md','me')">🙋 मुझे मिलेगा / मेरे हाथ आएगा</button><button type="button" data-k="md" data-v="them" onclick="qvSet('md','them')">👤 उनके लिए होगा / उनकी स्थिति</button></div></div>
    <label class="qv-pr"><input type="checkbox" id="qvPr" onchange="qvSet('pr',this.checked)"> 🕘 प्रश्न के इसी क्षण की कुंडली भी देखें (अभी का समय, इसी स्थान पर)</label>
    <button type="button" class="qv-go" onclick="qvGo()">🔍 विचार करें</button><div id="qvOut" class="qv-out"></div>
    <div class="qv-d">यह ग्रह-स्थिति पर आधारित संकेत है, पक्का फ़ैसला नहीं। असली नतीजा आपके प्रयास, परिस्थितियों और दूसरे पक्ष के निर्णय पर भी निर्भर करता है।</div></div>`;
  }
  function sync() {
    const b = document.getElementById('qvBox'); if (!b) return;
    b.querySelectorAll('button[data-k]').forEach(x => x.classList.toggle('on', String(ST[x.dataset.k]) === x.dataset.v));
    const sp = MATTER.find(x => x.id === ST.m).special;
    document.getElementById('qvMd').style.display = (ST.p === 'self' || sp) ? 'none' : '';
    document.getElementById('qvP').style.opacity = sp ? .45 : 1;
  }
  window.qvSet = (key, v) => { ST[key] = v; sync(); };
  window.qvGo = () => {
    const out = document.getElementById('qvOut'); if (!out || typeof AVK === 'undefined' || !AVK) return;
    try {
      const k = AVK.k, u = AVK.u, c = cfgOf(ST.p, ST.m, ST.md, k), R = analyze(k, c, {});
      const P = c.P, M = c.M; const ttl = `${M.special ? '' : P.nm + ' • '}${M.nm}`;
      let h = render(R, ttl);
      if (ST.pr) {
        const n = new Date(), ip = (AVK.args && AVK.args[1] && AVK.args[1].inp) || u, k2 = Astro.kundli({ y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), hh: n.getHours(), mm: n.getMinutes(), lat: ip.lat, lon: ip.lon, tz: ip.tz == null ? 5.5 : ip.tz });
        const c2 = cfgOf(ST.p, ST.m, ST.md, k2), R2 = analyze(k2, c2, { prashna: 1 });
        h += `<div class="qv-sp">🕘 प्रश्न-कुंडली (${n.toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })}, लग्न ${K.SIGN[k2.lagnaSign]})</div>` + render(R2, 'प्रश्न के क्षण की कुंडली');
        const both = R.lv === 'g' && R2.lv === 'g' ? 'जन्म कुंडली व प्रश्न-कुंडली दोनों अनुकूल — उत्तर पक्का सा हाँ' : (R.lv === 'b' && R2.lv === 'b') ? 'दोनों कुंडलियों में रुकावट — अभी कठिन' : 'दोनों के संकेत अलग हैं — प्रयास व समय पर निर्भर';
        h += `<div class="qv-note"><b>दोनों मिलाकर:</b> ${both}</div>`;
      }
      out.innerHTML = h; out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { console.error('QV', e); out.innerHTML = '<div class="qv-note">विश्लेषण नहीं हो पाया — कुंडली दोबारा बनाकर देखें।</div>'; }
  };
  return { html, analyze, cfgOf, itthasala, PERSON, MATTER, sync };
})();
