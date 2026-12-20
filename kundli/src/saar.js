/* ============================================================
   🎯 सार — पूरी कुंडली एक नज़र में (Precise)
   वैदिक + लाल किताब + एस्ट्रो विकास अनुभव — तीनों का निचोड़ एक खंड में:
   30 सेकंड का सार, शुभ योग/ताकत, दोष व उनका चालू असर, जीवन के मुख्य प्रश्न,
   और "एंटीबायोटिक" उपाय — कम से कम उपाय जो अधिक से अधिक दोष ढकें।
   फ़ेसबुक लाइव / जल्दी परामर्श में केवल यही खंड देखकर पूरा विश्लेषण बताया जा सके।
   ============================================================ */
const SAAR = (() => {
  let LAST = null;
  const hi = p => K.P[p].hi;
  const B = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;
  const txt = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const first = s => { s = txt(s); const m = s.match(/^.+?[।;](\s|$)/); return (m ? m[0] : s).replace(/[;]\s*$/, '').trim(); };
  const plOf = s => P.filter(p => String(s).includes(K.P[p].hi));

  /* मुख्य (मास्टर) उपाय — हर उपाय किन ग्रहों को एक साथ शांत/मज़बूत करता है (1 = पूर्ण, 0.5 = आंशिक) */
  const RM = [
    { id: 'hanuman', t: 'हनुमान उपासना', src: 'वैदिक + लाल किताब', pl: { Mars: 1, Saturn: 1, Rahu: 0.8, Ketu: 0.8 }, ds: /मांगलिक|अंगारक|श्रापित|साढ़ेसाती|ढैया|भगिनी/,
      how: 'रोज़ हनुमान चालीसा का पाठ; मंगलवार को हनुमान जी को सिंदूर-चमेली का तेल और गुड़-चना अर्पित करें।' },
    { id: 'shiv', t: 'शिव उपासना', src: 'वैदिक', pl: { Moon: 1, Rahu: 1, Ketu: 0.8, Saturn: 0.6 }, ds: /कालसर्प|विष|ग्रहण|केमद्रुम|प्रेत|अमावस्या|शकट/,
      how: 'सोमवार को शिवलिंग पर जल व कच्चा दूध चढ़ाएँ; रोज़ 108 बार "ॐ नमः शिवाय" या महामृत्युंजय मंत्र।' },
    { id: 'surya', t: 'सूर्य अर्घ्य व पिता का सम्मान', src: 'वैदिक + लाल किताब', pl: { Sun: 1 }, ds: /सूर्य|संक्रांति|स्त्री ऋण/,
      how: 'रोज़ सूर्योदय के बाद तांबे के लोटे से जल (थोड़ा गुड़/लाल फूल डालकर) अर्पित करें; पिता के पैर छूकर दिन शुरू करें।' },
    { id: 'pitra', t: 'पितृ शांति', src: 'वैदिक + लाल किताब', pl: { Sun: 0.6, Jupiter: 0.6, Rahu: 0.6, Saturn: 0.4 }, ds: /पितृ|स्वयं|अजन्मा/,
      how: 'हर अमावस्या को पितरों के नाम भोजन-दान और पीपल पर जल; श्राद्ध पक्ष में तर्पण। घर के बड़ों का आशीर्वाद रोज़ लें।' },
    { id: 'guru', t: 'गुरु बल — केसर तिलक व गौ सेवा', src: 'वैदिक + अनुभव', pl: { Jupiter: 1, Venus: 0.6 }, ds: /गुरु|चांडाल|शकट|दरिद्र/,
      how: 'गुरुवार को माथे पर केसर या हल्दी का तिलक; गाय को गुड़-आटे की रोटी; गुरु, शिक्षक और बड़ों का सम्मान।' },
    { id: 'jeev', t: 'जीव सेवा (लाल किताब)', src: 'लाल किताब + अनुभव', pl: { Ketu: 1, Mercury: 0.8, Saturn: 0.6, Rahu: 0.5 }, ds: /दैविक|गंडमूल|संबंधी|मूल/,
      how: 'कुत्ते को रोटी, पक्षियों को सतनाजा (सात अनाज) और चींटियों को आटा-शक्कर — रोज़ या कम से कम सप्ताह में 3 दिन।' },
    { id: 'shani', t: 'शनि शांति', src: 'वैदिक + लाल किताब', pl: { Saturn: 1, Rahu: 0.6 }, ds: /शनि|श्रापित|साढ़ेसाती|ढैया|निर्दयी/,
      how: 'शनिवार शाम पीपल के नीचे सरसों के तेल का दीपक; मज़दूर/ज़रूरतमंद को भोजन; शराब-मांस और झूठ से दूरी।' },
    { id: 'maa', t: 'माता की सेवा व चंद्र बल', src: 'लाल किताब + अनुभव', pl: { Moon: 1 }, ds: /मातृ|केमद्रुम|चंद्र/,
      how: 'रोज़ माँ के पैर छुएँ; सोमवार को चावल-दूध का दान; चाँदी के गिलास में पानी पिएँ।' },
    { id: 'ganesh', t: 'गणेश उपासना', src: 'वैदिक', pl: { Mercury: 1, Ketu: 1 }, ds: /गंडमूल|बुध|मूल|भगिनी/,
      how: 'बुधवार को गणेश जी को दूर्वा चढ़ाएँ, 108 बार "ॐ गं गणपतये नमः"; बहन-बेटी-बुआ का सम्मान व उपहार।' },
    { id: 'durga', t: 'दुर्गा उपासना', src: 'वैदिक', pl: { Rahu: 1, Venus: 0.5, Mars: 0.4 }, ds: /राहु|प्रेत|कालसर्प/,
      how: 'रोज़ दुर्गा चालीसा; नवरात्रि में कन्या पूजन; घर की स्त्रियों का सम्मान।' },
    { id: 'lakshmi', t: 'लक्ष्मी-शुक्र बल', src: 'वैदिक + अनुभव', pl: { Venus: 1, Moon: 0.3 }, ds: /शुक्र|दरिद्र/,
      how: 'शुक्रवार को लक्ष्मी जी को सफ़ेद मिठाई का भोग, श्री सूक्त पाठ; पत्नी/स्त्रियों का सम्मान, साफ़-सुथरे कपड़े व इत्र।' }
  ];
  /* लाल किताब ऋण — जीवन पर असर */
  const RINF = { 'पितृ': 'मेहनत का पूरा फल नहीं मिलता, बनते काम आखिरी समय पर अटकते हैं, पिता/बड़ों से कष्ट।', 'स्वयं': 'सरकारी काम, मुकदमे व अपनों से विवाद; मान-सम्मान में उतार-चढ़ाव।', 'मातृ': 'धन टिकता नहीं, कर्ज़ का भय, माता की सेहत व घर के सुख में कमी।', 'स्त्री': 'घर में कलह, बीमारी व शुभ कार्यों में रुकावट; वैवाहिक सुख में कमी।', 'संबंधी': 'अपनों से धोखा, आर्थिक नुकसान और समाज में मान-हानि।', 'भगिनी': 'बहन-बेटी को कष्ट; धन और रिश्तों में बार-बार बाधा।', 'निर्दयी': 'घर-ज़मीन के मामलों में अड़चन, अचानक नुकसान, मेहनत बेकार जाती है।', 'अजन्मा': 'अचानक चोट/दुर्घटना, धोखा और कोर्ट-कचहरी का भय।', 'दैविक': 'संतान व परिवार पर अचानक कष्ट, बिना कारण हानि।' };
  /* तैयारी किसकी करें — ग्रह से प्रतियोगी परीक्षा / कोर्स */
  const PREP = {
    Sun: 'UPSC / राज्य PCS, प्रशासनिक व सरकारी अधिकारी पद',
    Moon: 'नर्सिंग / मेडिकल सहायक, होटल मैनेजमेंट, डेयरी-खाद्य क्षेत्र',
    Mars: 'पुलिस / सेना / अग्निवीर / SSC GD, इंजीनियरिंग (सिविल-मैकेनिकल)',
    Mercury: 'बैंक (IBPS / SBI), SSC CGL, CA / कॉमर्स, IT / कंप्यूटर, लेखा-गणना',
    Jupiter: 'शिक्षक (TET / NET), कानून (LLB / न्यायिक), बैंक PO, प्रोफ़ेसर',
    Venus: 'कला / मीडिया / फ़ैशन डिज़ाइन, होटल-पर्यटन, बैंकिंग-फ़ाइनेंस',
    Saturn: 'रेलवे (RRB), तकनीकी (ITI / पॉलिटेक्निक), सरकारी क्लर्क, खनन-निर्माण',
    Rahu: 'IT / सॉफ़्टवेयर, रिसर्च, विदेशी कंपनी, एविएशन, डेटा-साइबर',
    Ketu: 'रिसर्च / कोडिंग, आयुर्वेद-ज्योतिष, आध्यात्मिक व तकनीकी गहन विषय'
  };

  function build(k, u, Y, ss) {
    const q = k.planets, now = new Date(), on = typeof avOn === 'function' && avOn();
    const cm = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], ca = cm.antar.find(a => a.start <= now && a.end > now) || cm.antar[0];
    const act = new Set([cm.lord, ca.lord]); if (ss && ss.ph) act.add('Saturn');
    const HM = (typeof AVK !== 'undefined' && AVK && AVK.o) ? AVK.o.cha : null;
    const lkT = p => HM ? LKX.PH[p][HM[p] - 1][0] : 0, sa = { s: HM ? P.filter(p => lkT(p) > 0) : [], a: HM ? P.filter(p => lkT(p) < 0) : [] };
    const QA = (typeof AVK !== 'undefined' && AVK && AVK.qa) ? AVK.qa : [], qa = id => QA.find(x => x.id === id);
    const L1 = Astro.SIGN_LORD[k.lagnaSign], nm = esc(u.name) + ' जी';
    let D = null; try { D = doshAll(k, u.inp); } catch (e) { console.error(e); }

    /* ---------- 1. ताकत (शुभ) ---------- */
    const S = [];
    (Y || []).forEach(y => { if (y.id === 'sanyas') return; S.push({ t: y.n, d: first(y.f), act: (y.ps || []).some(p => act.has(p)), ps: y.ps || [] }); });
    P.filter(p => !['Rahu', 'Ketu'].includes(p) && ['uchch', 'swa'].includes(q[p].dignity) && !S.some(s => s.ps.length === 1 && s.ps[0] === p))
      .forEach(p => S.push({ t: `${K.DIG[q[p].dignity]} ${hi(p)}`, d: `${K.P[p].key} में विशेष बल (${q[p].house}वाँ भाव)`, act: act.has(p), ps: [p] }));
    if (HM) { const kp = AVK.o.kismat.p; S.push({ t: `किस्मत का ग्रह ${hi(kp)} (लाल किताब)`, d: `${K.P[kp].key} — इसी ग्रह से भाग्य जागता है`, act: act.has(kp), ps: [kp], lk: 1 }); }

    /* ---------- 2. दोष / अशुभ — हर एक के ग्रह, असर और "अभी सक्रिय?" ---------- */
    const I = [], seen = new Set();
    const addI = o => { if (seen.has(o.t)) return; seen.add(o.t); o.act = !o.jn && o.ps.some(p => act.has(p)); if (o.act) o.w += 1; I.push(o); };
    if (D) [...D.G, ...D.J, ...D.L].filter(d => d.st === 'yes' || d.st === 'mild').forEach(d => {
      let ps = plOf(d.n + ' ' + d.how); if (/गंडमूल|मूल/.test(d.n)) ps = [...new Set(ps.concat(['Ketu', 'Mercury']))]; if (/मांगलिक/.test(d.n)) ps = ['Mars']; if (/^अस्त/.test(d.n)) ps = ps.filter(p => p !== 'Sun'); if (!ps.length) ps = ['Moon'];
      const rn = D.L.includes(d), nm0 = d.n.split(' / ')[0], rk = Object.keys(RINF).find(x => nm0.startsWith(x));
      const jn = D.J.includes(d), hw = txt(d.how), cut = jn ? hw.split(' — ') : null;
      if (jn && cut.length > 1) { addI({ t: nm0, how: cut[0] + ' (जन्मकालीन दोष)', eff: cut.slice(1).join(' — '), u: d.u || '', ps, w: d.st === 'yes' ? 1.5 : 0.8, mild: d.st === 'mild', jn: 1 }); return; }
      if (jn) { addI({ t: nm0, how: hw + ' (जन्मकालीन दोष)', eff: first(d.f), u: d.u || '', ps, w: d.st === 'yes' ? 1.5 : 0.8, mild: d.st === 'mild', jn: 1 }); return; }
      addI({ t: nm0, how: txt(d.how) + (rn && d.f ? ' • ' + first(d.f).replace(/^पूर्व कर्म का संकेत:\s*/, 'पूर्व कर्म: ') : ''), eff: rn && rk ? RINF[rk] : first(d.f), u: d.u || '', ps, w: d.st === 'yes' ? 2 : 1, mild: d.st === 'mild', rin: rn });
    });
    if (ss && ss.ph) addI({ t: 'शनि की साढ़ेसाती', how: `इस समय ${['', 'पहला', 'दूसरा (शिखर)', 'तीसरा'][ss.ph] || ''} चरण`, eff: 'मेहनत अधिक, फल देर से; मानसिक दबाव व खर्च — पर धैर्य रखने वाले को स्थायी सफलता देती है।', ps: ['Saturn'], w: 2 });
    P.forEach(p => {
      const w = ANB.bad(k, p, HM || undefined), lkBad = sa.a.includes(p), weak = stars(p, q[p]) <= 2;
      if (!w.length && !(lkBad && weak)) return;
      const why = [...w, lkBad ? 'लाल किताब में अशुभ खाने में' : ''].filter(Boolean).join(', ');
      addI({ t: `${hi(p)} कमज़ोर / पीड़ित`, how: why, eff: `${K.P[p].key} — इन विषयों में बाधा व देरी`, ps: [p], w: lkBad ? 1.5 : 1, pl: 1 });
    });
    for (let i = I.length - 1; i >= 0; i--) if (/^(अस्त|नीच) ग्रह दोष/.test(I[i].t) && I[i].ps.every(p => I.some(x => x.pl && x.ps[0] === p))) I.splice(i, 1);   // दोहराव नहीं
    sa.s = sa.s.filter(p => !I.some(x => x.pl && x.ps[0] === p));
    if (sa.s.length) S.push({ t: 'लाल किताब में शुभ ग्रह', d: sa.s.map(hi).join(', ') + ' — इनकी वस्तुएँ व रिश्ते लाभ देते हैं', act: sa.s.some(p => act.has(p)), ps: sa.s, lk: 1 });
    S.sort((a, b) => b.act - a.act);
    I.sort((a, b) => b.act - a.act || b.w - a.w);

    /* ---------- 3. एंटीबायोटिक उपाय — कम से कम उपाय, अधिक से अधिक दोष (greedy set-cover) ---------- */
    const covers = (r, it) => it.ps.some(p => (r.pl[p] || 0) >= 0.8) || r.ds.test(it.t);
    const left = new Set(I.map((_, i) => i)), pickR = [];
    while (left.size && pickR.length < 3) {
      let best = null, bs = 0;
      RM.forEach(r => { if (pickR.includes(r)) return; let s = 0; left.forEach(i => { if (covers(r, I[i])) s += I[i].w + (r.ds.test(I[i].t) ? 0.5 : 0); }); if (s > bs) { bs = s; best = r; } });
      if (!best) break; pickR.push(best); [...left].forEach(i => { if (covers(best, I[i])) left.delete(i); });
    }
    const covN = r => I.filter(it => covers(r, it)).map(it => it.t);
    // लाल किताब का एक अचूक उपाय — सबसे पीड़ित ग्रह का (एस्ट्रो विकास कुंडली के खाने से)
    let lkU = null;
    if (HM) {
      const sc = p => I.filter(it => it.ps.includes(p)).reduce((a, it) => a + it.w, 0) + (LKX.PH[p][HM[p] - 1][0] < 0 ? 1 : 0) + (act.has(p) ? 1 : 0);
      const wp = P.filter(p => sc(p) > 0).sort((a, b) => sc(b) - sc(a))[0];
      if (wp) lkU = { p: wp, h: HM[wp], u: LKX.PH[wp][HM[wp] - 1][2] };
    }
    let pl = null; try { pl = ratnaPlan(k); } catch (e) { }
    LAST = { S, I, pickR, covN, lkU, pl, act: [...act] };

    /* ---------- 4. जीवन के मुख्य प्रश्न ---------- */
    const l10 = Astro.SIGN_LORD[(k.lagnaSign + 9) % 12], in10 = P.filter(p => q[p].house === 10), strong = P.filter(p => ['uchch', 'swa'].includes(q[p].dignity) && !['Rahu', 'Ketu'].includes(p));
    const car = [...new Set([...K.CAREER[l10], ...in10.flatMap(p => K.CAREER[p].slice(0, 2)), ...strong.flatMap(p => K.CAREER[p].slice(0, 1)), ...K.CAREER[L1].slice(0, 1)])].slice(0, 5);
    const prepP = [...new Set([l10, ...in10.filter(p => stars(p, q[p]) >= 3), ...strong, L1])].slice(0, 2);
    const sv = id => { const x = qa(id); if (!x) return ''; return (x.s ? txt(x.s) : first(x.a)).replace(/^[^:]{1,28}:\s*/, ''); };
    const LG = K.LAGNA[k.lagnaSign];

    /* ---------- HTML ---------- */
    const tag = (a, g) => a ? (g ? '<span class="sp-act g">✨ अभी जागा हुआ</span>' : '<span class="sp-act">🔴 अभी असर में</span>') : '';
    const score = Math.round(P.reduce((a, p) => a + stars(p, q[p]), 0) / P.length * 20);
    const nowV = sv('now');
    // 30 सेकंड का सार (लाइव में बोलने हेतु)
    const sumL = [
      `<b>${nm}</b> — ${K.SIGN[k.lagnaSign]} लग्न, ${K.SIGN[q.Moon.sign]} राशि, ${K.NAK[q.Moon.nak][0]} नक्षत्र।`,
      S.length ? `सबसे बड़ी ताकत: <b>${S.slice(0, 2).map(s => s.t).join(' और ')}</b>।` : '',
      I.length ? `मुख्य दोष: <b>${I.slice(0, 3).map(i => i.t).join(', ')}</b>${I.some(i => i.act) ? ' — इनमें से कुछ अभी असर में हैं' : ''}।` : 'कोई बड़ा दोष नहीं।',
      `अभी <b>${hi(cm.lord)} महादशा – ${hi(ca.lord)} अंतर्दशा</b>${nowV ? ': ' + esc(nowV) : ''}।`,
      `करियर: <b>${car.slice(0, 3).map(c => c.replace(/^\S+\s/, '')).join(', ')}</b>।`,
      sv('marriage') ? `विवाह: ${esc(sv('marriage'))}।` : '',
      (() => { try { return 'नवमांश: ' + NAVA.brief(k, u).line + '; ' + VARGA.brief(k) + '।'; } catch (e) { return ''; } })(),
      pickR.length ? `मुख्य उपाय: <b>${pickR.map(r => r.t).join(' + ')}</b>${lkU ? ` और लाल किताब का ${hi(lkU.p)} उपाय` : ''}।` : ''
    ].filter(Boolean);
    let h = `<div class="sp-sum"><div class="sp-sh"><b>⚡ 30 सेकंड में पूरी कुंडली</b><span class="sp-sc" style="--v:${score}">कुंडली बल ${score}%</span></div><p>${sumL.join(' ')}</p></div>`;

    h += `<h4>✅ शुभ योग व ताकत <small>(${S.length})</small></h4><div class="sp-l">${S.slice(0, 7).map(s => `<div class="sp-i g"><b>${s.t}</b>${tag(s.act, 1)}<p>${esc(s.d)}</p></div>`).join('') || '<p class="dim">कोई विशेष राजयोग नहीं — मेहनत से उन्नति।</p>'}</div>`;

    h += `<h4>⚠️ दोष, अशुभ योग और उनका असर <small>(${I.length})</small></h4><div class="sp-l">${I.slice(0, 9).map(it => `<div class="sp-i r${it.mild ? ' m' : ''}"><b>${it.t}</b>${it.mild ? '<span class="sp-m">आंशिक / शमित</span>' : ''}${tag(it.act)}<p><small>कारण:</small> ${esc(it.how)}</p><p><small>असर:</small> ${esc(it.eff)}</p></div>`).join('') || '<p class="dim">कोई बड़ा दोष नहीं मिला।</p>'}</div>${I.length > 9 ? `<p class="dim">…और ${I.length - 9} छोटे दोष — पूरी जानकारी "योग एवं दोष" खंड में।</p>` : ''}`;

    // जीवन — संक्षेप में
    const row = (ic, t, v) => v ? `<div class="sp-q"><i>${ic}</i><div><b>${t}</b><p>${v}</p></div></div>` : '';
    const jb = sv('jobbiz'), gv = sv('govt');
    h += `<h4>🎯 जीवन — संक्षेप में</h4><div class="sp-g">
      ${row('🧬', 'स्वभाव', esc(`${LG.plus.slice(0, 3).join(', ')}; ध्यान रखें — ${LG.minus.slice(0, 2).join(', ')}`))}
      ${row('📈', 'अभी का समय', esc(`${hi(cm.lord)}–${hi(ca.lord)} दशा (${ca.end.toLocaleDateString('hi-IN')} तक)${nowV ? ' — ' + nowV : ''}`))}
      ${row('🌀', 'नवमांश (D9)', (() => { try { return esc(NAVA.brief(k, u).line); } catch (e) { return ''; } })())}
      ${row('💼', 'करियर क्षेत्र', car.map(esc).join(' • '))}
      ${row('📚', 'किसकी तैयारी करें', esc(prepP.map(p => PREP[p]).join(' • ')) + (gv ? `<br><small>सरकारी नौकरी: ${esc(gv)}</small>` : ''))}
      ${row('🏪', 'नौकरी या व्यवसाय', esc(jb))}
      ${row('⏳', 'नौकरी / उन्नति कब', esc(sv('job')))}
      ${row('💰', 'धन लाभ कब', esc(sv('money')))}
      ${row('💍', 'विवाह', esc([sv('marriage'), sv('love')].filter(Boolean).join(' • ')))}
      ${row('👶', 'संतान', esc(sv('child')))}
      ${row('🏠', 'मकान / वाहन', esc(sv('home')))}
      ${row('✈️', 'विदेश', esc(sv('foreign')))}
      ${row('❤️', 'स्वास्थ्य', esc(LG.health))}
    </div>`;

    // एंटीबायोटिक उपाय
    const LK = t => (typeof lockChip === 'function' ? lockChip(t) : '🔒 सुप्रीम में'), U = [];
    pickR.forEach(r => { const c = covN(r); U.push(`<div class="sp-u"><div class="sp-uh"><b>💊 ${r.t}</b><small>${r.src}</small></div><p>${on ? r.how : LK('उपाय की विधि')}</p>${c.length ? `<p class="sp-cv">✔ यह एक उपाय ठीक करता है: <b>${c.join(', ')}</b></p>` : ''}</div>`); });
    if (lkU) U.push(`<div class="sp-u lk"><div class="sp-uh"><b>📕 लाल किताब का अचूक उपाय — ${hi(lkU.p)} (खाना ${lkU.h})</b><small>40–43 दिन लगातार</small></div><p>${on ? esc(lkU.u) : LK('लाल किताब उपाय')}</p><p class="sp-cv">✔ कुंडली का सबसे पीड़ित ग्रह ${hi(lkU.p)} — इससे जुड़े सभी दोषों की जड़ पर असर</p></div>`);
    if (pl) U.push(`<div class="sp-u rt"><div class="sp-uh"><b>💎 धारण व इष्ट — ${RATNA[pl.main] ? RATNA[pl.main].g : K.P[pl.main].gem} (${hi(pl.main)})</b><small>लग्नेश — पूरी कुंडली का बल</small></div><p>${on ? '' : LK('रत्न-विधि व मंत्र') + '<br>'}इष्ट देव: <b>${ISHTA_FULL[ISTP(k, pl.main)]}</b> • ${on ? 'मंत्र: ' + ISHTA_MANTRA[ISTP(k, pl.main)] + ' • ' : ''}शुभ दिन: ${K.P[pl.main].day}${pl.avoid.length ? ` • <b>न पहनें:</b> ${pl.avoid.map(p => RATNA[p].g).join(', ')}` : ''}</p>${pl.main === 'Saturn' ? '<p class="dim">नीलम पहले 3 दिन परखकर ही स्थायी रूप से पहनें।</p>' : ''}<p class="sp-cv">✔ लग्नेश मज़बूत होने से हर दोष का असर अपने-आप घटता है</p></div>`);
    const allC = new Set(pickR.flatMap(covN));
    h += `<h4>💊 मुख्य उपाय — एंटीबायोटिक की तरह <small>(${U.length} उपाय, ${allC.size}/${I.length} दोष ढके)</small></h4><p class="dim">वैदिक, लाल किताब और एस्ट्रो विकास अनुभव में अनेक उपाय हैं — यहाँ केवल वे चुने गए हैं जो एक साथ अधिक से अधिक दोष ठीक करें। 10-20 उपाय की जगह केवल ये करें।${I.some(i => i.rin) ? ' लाल किताब ऋण का एक बार वाला पारिवारिक उपाय "योग एवं दोष" खंड में दिया है — उसे एक बार अवश्य कर लें।' : ''}</p>`;
    h += U.join('');

    // क्या न करें (चालू दशा व सबसे पीड़ित ग्रह)
    const dn = [...new Set([cm.lord, ...(lkU ? [lkU.p] : []), ...I.filter(i => i.act).flatMap(i => i.ps)])].slice(0, 3).map(p => `${AVOID[p]} से बचें`);
    if (dn.length) h += `<div class="sp-dn"><b>🚫 क्या न करें</b><p>${dn.join(' • ')}</p></div>`;
    h += `<p class="dim">उपाय दिन में (सूर्योदय से सूर्यास्त), एक समय में एक ही ग्रह का, 40–43 दिन बिना रुके करें। पूरी जानकारी — योग-दोष, भाव-फल व दशा — आगे के खंडों में।</p>`;
    return h;
  }
  return { data: () => LAST, build: (...a) => { try { return build(...a); } catch (e) { console.error('SAAR', e); return ''; } } };
})();
