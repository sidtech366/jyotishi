/* ===== 🧭 नाड़ी दर्पण — भृगु-नंदी नाड़ी पद्धति =====
   दिशा-समूह (1-5-9 पूर्व, 2-6-10 दक्षिण, 3-7-11 पश्चिम, 4-8-12 उत्तर) = एक ही त्रिकोण ("विष्णु भाव") के ग्रह साथ माने जाते हैं।
   किसी ग्रह के 2-12 (कर्तरी), 7 व 3-11 (विपरीत दिशा) के ग्रह उस पर पूर्ण प्रभाव रखते हैं।
   बल: पीछे के 4 भाव खाली = निर्बल ("रेगिस्तान"); पीछे मित्र = बलवान, शत्रु = क्षीण।
   वक्री ग्रह अपनी व पिछली राशि — दोनों की दिशा में गिना जाता है। समय-निर्धारण दशा से नहीं, गुरु-शनि के गोचर से। */
const NADI = (() => {
  const HI = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const EM = { Sun: '☀️', Moon: '🌙', Mars: '🔴', Mercury: '🟢', Jupiter: '🟡', Venus: '💎', Saturn: '🪐', Rahu: '🐍', Ketu: '☄️' };
  const SG = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const DIR = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'], DIC = ['🔥', '🌾', '🌬️', '🌊'];
  const ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const FR = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'], Rahu: ['Mercury', 'Venus', 'Saturn'], Ketu: ['Mars', 'Jupiter'] };
  const EN = { Sun: ['Venus', 'Saturn', 'Rahu', 'Ketu'], Moon: ['Rahu', 'Ketu'], Mars: ['Mercury', 'Rahu'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus', 'Rahu'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'], Rahu: ['Sun', 'Moon', 'Mars', 'Jupiter'], Ketu: ['Moon', 'Venus'] };
  const MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
  const FEM = [1, 2, 3, 5, 6];   // नाड़ी में स्त्री राशियाँ: वृषभ, मिथुन, कर्क, कन्या, तुला ("पंच कन्या")
  /* ग्रह-युति का नाड़ी-फल — संक्षिप्त भावार्थ (क्रम-निरपेक्ष कुंजी) */
  const J = {
    'Moon+Sun': 'मन व आत्मा का मेल — माता-पिता का संयुक्त प्रभाव, सरकारी/सार्वजनिक काम', 'Mars+Sun': 'तेज, साहस, नेतृत्व; पिता उग्र-कर्मठ', 'Mercury+Sun': 'बुद्धि-कौशल, लेखा-प्रशासन; पिता व्यवहार-कुशल', 'Jupiter+Sun': 'प्रतिष्ठा, धर्म, सरकारी सम्मान; पिता ज्ञानी', 'Sun+Venus': 'कला व वैभव, पर दांपत्य में अहं का टकराव', 'Saturn+Sun': 'पिता-पुत्र में मतभेद, संघर्ष से पद; देर से सम्मान', 'Rahu+Sun': 'पिता या सरकार से बाधा, मान-हानि का भय', 'Ketu+Sun': 'पिता से दूरी/वैराग्य, हड्डी-नेत्र का ध्यान',
    'Mars+Moon': 'भूमि-संपत्ति व धन-योग (खेती/ज़मीन), तेज़ मन', 'Mercury+Moon': 'तेज़ बुद्धि, संवाद, व्यापार', 'Jupiter+Moon': 'गजकेसरी — सम्मान, धर्म, शुभ मन', 'Moon+Venus': 'सौंदर्य, कला, सुख-सुविधा', 'Moon+Saturn': 'मन पर भार, माता का संघर्ष; धैर्य से सफलता', 'Moon+Rahu': 'चिंता, भ्रम, विदेशी संपर्क', 'Ketu+Moon': 'मन में वैराग्य, अंतर्मुखता',
    'Mars+Mercury': 'पढ़ाई में रुकावट, तर्क में अहं; तकनीकी बुद्धि', 'Jupiter+Mars': 'ऊर्जावान, भूमि-भवन, धर्म-रक्षक', 'Mars+Venus': 'आकर्षण-जुनून, वाहन-मशीन; दांपत्य में तीव्रता', 'Mars+Saturn': 'मशीन-निर्माण-तकनीकी कर्म, पर संघर्ष व दुर्घटना-भय', 'Mars+Rahu': 'अचानक जोखिम, दुर्घटना से सावधानी; साहसी', 'Ketu+Mars': 'चोट-शल्य का भय, भाई से दूरी; तकनीकी कौशल',
    'Jupiter+Mercury': 'शिक्षित, सलाहकार, लेखन', 'Mercury+Venus': 'कला, डिज़ाइन, व्यापार-बुद्धि; उच्च शिक्षा', 'Mercury+Saturn': 'लेखा, व्यापार, गंभीर बुद्धि', 'Mercury+Rahu': 'चतुराई, विदेशी भाषा-तकनीक, IT', 'Ketu+Mercury': 'शिक्षा में विराम, गूढ़ विषय-ज्योतिष',
    'Jupiter+Venus': 'सुखी दांपत्य, धन, ज्ञान-कला', 'Jupiter+Saturn': 'कर्मनिष्ठ, उच्च पद, संस्था-प्रमुख', 'Jupiter+Rahu': 'गुरु-चांडाल — भ्रम, गलत सलाह से बचें; विदेश-लाभ', 'Jupiter+Ketu': 'आध्यात्म, मंत्र-शक्ति, मोक्ष-मार्ग',
    'Saturn+Venus': 'स्थिर पर देर से विवाह, विलासिता से धन', 'Rahu+Venus': 'अंतरजातीय/विदेशी संबंध, भोग-विलास', 'Ketu+Venus': 'दांपत्य में उदासीनता, कला में गहराई',
    'Rahu+Saturn': 'कर्म में बाधा-विलंब, विदेश/बड़ी संस्था में नौकरी', 'Ketu+Saturn': 'नौकरी में बदलाव, तकनीकी-शोध कार्य'
  };
  const jk = (a, b) => [a, b].sort().join('+');
  const sgnOf = (k, p) => k.planets[p].sign;
  const dirOf = s => s % 4;

  function places(k) {   // हर ग्रह की गिनती की राशियाँ (वक्री = दो राशियाँ)
    const o = {};
    ALL.forEach(p => { const s = sgnOf(k, p); o[p] = [s]; if (k.planets[p].retro && !['Rahu', 'Ketu'].includes(p)) o[p].push((s + 11) % 12); });
    return o;
  }
  function links(k, P, PL) {
    const s = sgnOf(k, P), d = dirOf(s), L = { tri: [], k212: [], opp: [] };
    ALL.forEach(q => {
      if (q === P) return;
      const qs = PL[q];
      if (qs.some(x => dirOf(x) === d)) L.tri.push(q);
      else if (qs.some(x => x === (s + 1) % 12 || x === (s + 11) % 12)) L.k212.push(q);
      else if (qs.some(x => dirOf(x) === (d + 2) % 4)) L.opp.push(q);
    });
    return L;
  }
  function strength(k, P, PL) {
    const s = sgnOf(k, P), back = [];
    for (let i = 1; i <= 4; i++) ALL.forEach(q => { if (q !== P && !back.includes(q) && PL[q].includes((s - i + 12) % 12)) back.push(q); });
    if (!back.length) return { t: 'b', s: 'निर्बल', w: 'पीछे की 4 राशियाँ खाली — "रेगिस्तान पार कर आया" ग्रह; उच्च/स्वराशि होकर भी फल कम' };
    const f = back.filter(q => FR[P].includes(q)).length, e = back.filter(q => EN[P].includes(q)).length;
    if (f > e) return { t: 'g', s: 'बलवान', w: `पीछे मित्र ${back.filter(q => FR[P].includes(q)).map(q => HI[q]).join(', ')} — सहारा लेकर आया ग्रह` };
    if (e > f) return { t: 'b', s: 'क्षीण', w: `पीछे शत्रु ${back.filter(q => EN[P].includes(q)).map(q => HI[q]).join(', ')} से जूझकर आया ग्रह` };
    return { t: 'm', s: 'मध्यम', w: `पीछे ${back.map(q => HI[q]).join(', ')} — मिश्रित सहारा` };
  }
  function kartari(k, P, PL) {
    const s = sgnOf(k, P), a = ALL.filter(q => q !== P && PL[q].includes((s + 1) % 12)), b = ALL.filter(q => q !== P && PL[q].includes((s + 11) % 12));
    if (!a.length || !b.length) return '';
    const am = a.every(q => MAL.includes(q)), bm = b.every(q => MAL.includes(q)), ag = a.every(q => !MAL.includes(q)), bg = b.every(q => !MAL.includes(q));
    if (am && bm) return 'पाप-कर्तरी — दोनों ओर क्रूर ग्रह: पूरे फल में अवरोध';
    if (ag && bg) return 'शुभ-कर्तरी — दोनों ओर शुभ ग्रह: फल सुरक्षित';
    return '';
  }
  /* अगला गोचर: गुरु कब इस ग्रह की दिशा (त्रिकोण) में आएगा; शनि कब इसकी राशि पर */
  function nextT(k, P, who) {
    const s = sgnOf(k, P), d = dirOf(s), now = new Date();
    let cur; try { cur = Astro.transit(now)[who]; } catch (e) { return null; }
    const hit = x => who === 'Jupiter' ? dirOf(x) === d : x === s;
    if (hit(cur)) return { now: true, d: now };
    for (let m = 1; m <= (who === 'Jupiter' ? 60 : 360); m++) { const t = new Date(now.getFullYear(), now.getMonth() + m, 1); if (hit(Astro.transit(t)[who])) return { now: false, d: t }; }
    return null;
  }
  const MON = ['जन॰', 'फ़र॰', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुल॰', 'अग॰', 'सित॰', 'अक्टू॰', 'नव॰', 'दिस॰'];
  const fd = d => MON[d.getMonth()] + ' ' + d.getFullYear();

  function build(k, u) {
    const F = u && u.g === 'F', PL = places(k);
    const KAR = [
      ['Jupiter', F ? '🧑 पति-सुख व धर्म' : '🧍 स्वयं (जीव-कारक)', F ? 'पति का भाग्य, गुरु-कृपा' : 'स्वभाव, ज्ञान, जीवन की दिशा'],
      ['Venus', F ? '🧍 स्वयं (जीव-कारक)' : '💍 पत्नी', F ? 'स्वभाव, सुख-वैभव' : 'पत्नी का स्वभाव व दांपत्य'],
      ['Mars', F ? '💍 पति' : '🤝 छोटा भाई', F ? 'पति का स्वभाव व दांपत्य' : 'साहस, भूमि, भाई'],
      ['Sun', '👨 पिता', 'पिता, सरकार, प्रतिष्ठा'], ['Moon', '👩 माता', 'माता, मन, धन-प्रवाह'],
      ['Mercury', '📚 बुद्धि व शिक्षा', 'पढ़ाई, व्यापार, छोटे भाई-बहन'], ['Saturn', '💼 कर्म (आजीविका)', 'नौकरी-व्यवसाय, बड़े भाई']];
    // दिशा-चक्र
    const grid = [0, 1, 2, 3].map(d => { const ps = ALL.filter(p => PL[p].some(x => dirOf(x) === d)).sort((a, b) => k.planets[a].lon % 30 - k.planets[b].lon % 30); return `<div class="nd-d"><b>${DIC[d]} ${DIR[d]}</b><small>${[0, 4, 8].map(i => SG[i + d]).join(' • ')}</small><div>${ps.length ? ps.map(p => `<span>${EM[p]} ${HI[p]}${k.planets[p].retro && !['Rahu', 'Ketu'].includes(p) ? '℞' : ''}</span>`).join('') : '<i>खाली</i>'}</div></div>`; }).join('');
    let h = `<div class="nd-grid">${grid}</div><p class="nd-tip">एक दिशा के ग्रह एक-दूसरे से जुड़े (त्रिकोण-युति) माने गए हैं; ℞ = वक्री, पिछली राशि की दिशा में भी।</p>`;
    // कारक-पंक्तियाँ
    h += KAR.map(([P, who, about]) => {
      const L = links(k, P, PL), st = strength(k, P, PL), kt = kartari(k, P, PL);
      const pr = [...L.tri, ...L.opp].map(q => J[jk(P, q)] ? `<b>${HI[q]}</b>: ${J[jk(P, q)]}` : '').filter(Boolean).slice(0, 2);
      const lk = [L.tri.length ? 'साथ: ' + L.tri.map(q => HI[q]).join(', ') : '', L.k212.length ? '2/12: ' + L.k212.map(q => HI[q]).join(', ') : '', L.opp.length ? 'सामने (3/7/11): ' + L.opp.map(q => HI[q]).join(', ') : ''].filter(Boolean).join(' • ') || 'कोई ग्रह नहीं जुड़ा — फल स्वतंत्र';
      const g = nextT(k, P, 'Jupiter'), s = nextT(k, P, 'Saturn');
      const tm = [g ? (g.now ? '🟡 गुरु अभी इसी त्रिकोण में — यह विषय <b>सक्रिय</b>' : `🟡 गुरु-स्पर्श: <b>${fd(g.d)}</b> से`) : '', s ? (s.now ? '🪐 शनि अभी इस ग्रह पर — कर्म-परीक्षा' : s.d.getFullYear() - new Date().getFullYear() <= 12 ? `🪐 शनि-स्पर्श: ${fd(s.d)}` : '') : ''].filter(Boolean).join(' • ');
      return `<div class="nd-r nd-${st.t}"><div class="nd-h">${EM[P]} <b>${who}</b><span>${HI[P]} • ${SG[sgnOf(k, P)]} • ${DIR[dirOf(sgnOf(k, P))]}</span><em>${st.s}</em></div>
        <p class="nd-l">${lk}</p>${pr.length ? `<p>${pr.join('<br>')}</p>` : ''}<p class="nd-s">${st.w}${kt ? ' • ' + kt : ''}</p>${tm ? `<p class="nd-t">${tm}</p>` : ''}</div>`;
    }).join('');
    // विशेष
    const sp = [];
    if (ALL.filter(p => !['Rahu', 'Ketu'].includes(p)).every(p => FEM.includes(sgnOf(k, p)))) sp.push('👧 <b>पंच-कन्या योग</b> — सभी ग्रह स्त्री-राशियों में: घर में कन्याओं/स्त्रियों की प्रधानता।');
    const ms = sgnOf(k, 'Mars'), vs = sgnOf(k, 'Venus'), rs = sgnOf(k, 'Rahu');
    const land = [dirOf(ms) === dirOf(sgnOf(k, 'Moon')) && 'खेती/खुली ज़मीन (मंगल-चंद्र)', dirOf(sgnOf(k, 'Mercury')) === dirOf(vs) && 'दुकान वाला मकान (बुध-शुक्र)', dirOf(ms) === dirOf(vs) && dirOf(vs) === dirOf(rs) && 'बहुमंज़िला भवन / बड़ा वाहन (मंगल-शुक्र-राहु)', dirOf(sgnOf(k, 'Saturn')) === dirOf(ms) && 'उद्योग/कारखाने की भूमि (शनि-मंगल)'].filter(Boolean);
    if (land.length) sp.push('🏠 <b>संपत्ति-संकेत:</b> ' + land.join('; ') + '।');
    if (sp.length) h += `<div class="nd-sp">${sp.map(x => `<p>${x}</p>`).join('')}</div>`;
    h += `<p class="nd-tip">नाड़ी में समय दशा से नहीं, गुरु-शनि के गोचर से देखा जाता है — गुरु जिस कारक के त्रिकोण में आता है, वही विषय उस वर्ष फलता है।</p>`;
    return h;
  }
  const an = (k, P) => { const PL = places(k); return { st: strength(k, P, PL), ln: links(k, P, PL), kt: kartari(k, P, PL), gu: nextT(k, P, 'Jupiter') }; };
  return { build, an, J, jk, places, dirOf, DIR };
})();
