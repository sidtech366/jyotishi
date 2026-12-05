/* ============================================================
   🔬 वर्ग कुंडलियाँ — दशमांश (D10, करियर) और सप्तांश (D7, संतान)
   D10: राशि के 10 भाग (3° each); विषम राशि में उसी राशि से, सम राशि में 9वीं राशि से गिनती।
   D7 : राशि के 7 भाग; विषम राशि में उसी से, सम राशि में 7वीं राशि से गिनती।
   ============================================================ */
const VARGA = (() => {
  const B = NAVA.B, nm = NAVA.nm, sc = NAVA.sc, dig = NAVA.dig;
  const FIELD = { Sun: 'सरकारी सेवा, प्रशासन, राजनीति, नेतृत्व', Moon: 'सेवा-देखभाल, नर्सिंग, खाद्य-डेयरी, जल, मनोविज्ञान', Mars: 'पुलिस-सेना, इंजीनियरिंग, ज़मीन-निर्माण, सर्जरी', Mercury: 'वाणिज्य-लेखा, बैंकिंग, IT, लेखन-मीडिया, व्यापार', Jupiter: 'शिक्षण, कानून-न्याय, सलाहकार, धर्म-ज्योतिष, वित्त', Venus: 'कला-संगीत, फैशन, होटल-पर्यटन, सौंदर्य, वाहन-लग्ज़री', Saturn: 'तकनीकी-मशीनरी, निर्माण-खनन, श्रम-सेवा, न्याय, कृषि', Rahu: 'IT-डेटा, विदेशी कंपनी, रिसर्च, एविएशन', Ketu: 'शोध, कोडिंग, आयुर्वेद, आध्यात्मिक-तकनीकी कार्य' };
  const d10 = lon => { const s = Math.floor(lon / 30), part = Math.floor((lon % 30) / 3); return (s % 2 === 0 ? s + part : s + 8 + part) % 12; };
  const d7 = lon => { const s = Math.floor(lon / 30), part = Math.floor((lon % 30) / (30 / 7)); return (s % 2 === 0 ? s + part : s + 6 + part) % 12; };
  function calc(k, fn, parts) {
    const lagLon = k.lagnaSign * 30 + k.lagnaDeg, lag = fn(lagLon), pl = {};
    Astro.PLANETS.forEach(p => { const q = k.planets[p], s = fn(q.lon); pl[p] = { sign: s, house: ((s - lag + 12) % 12) + 1, deg: ((q.lon % 30) * parts) % 30, retro: q.retro, d: dig(p, s), varg: s === q.sign }; });
    return { lag, lagLon, pl };
  }
  const lordH = (D, h) => Astro.SIGN_LORD[(D.lag + h - 1) % 12];
  const inH = (D, h) => Astro.PLANETS.filter(p => D.pl[p].house === h);
  const chart = (k, D, id, parts) => { const k9 = { lagnaSign: D.lag, lagnaDeg: (k.lagnaDeg * parts) % 30, planets: {} }; Astro.PLANETS.forEach(p => k9.planets[p] = { house: D.pl[p].house, deg: D.pl[p].deg, retro: D.pl[p].retro }); return chartSVG(k9, id); };
  const tbl = D => `<div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>राशि</th><th>भाव</th><th>स्थिति</th></tr>${Astro.PLANETS.map(p => { const d = D.pl[p]; return `<tr><td>${B(p)}</td><td>${K.SIGN[d.sign]}</td><td>${ord(d.house)}</td><td>${nm(d.d)}${d.varg ? ' <span style="color:#1d7d4b;font-weight:700">★</span>' : ''}</td></tr>`; }).join('')}</table></div>`;
  const ps = (D, h) => { const a = inH(D, h); return a.length ? a.map(p => B(p) + ' (' + nm(D.pl[p].d) + ')').join(', ') : 'कोई ग्रह नहीं'; };

  function dashamsha(k) {
    const D = calc(k, d10, 10), cur = k.dasha.list.find(d => d.start <= new Date() && d.end > new Date()) || k.dasha.list[0];
    const l10 = lordH(D, 10), l1 = lordH(D, 1), l10d1 = Astro.SIGN_LORD[(k.lagnaSign + 9) % 12];
    const strong = Astro.PLANETS.slice(0, 7).filter(p => sc(D.pl[p].d) >= 4 || D.pl[p].varg).slice(0, 4), tenth = inH(D, 10);
    const pts = [];
    pts.push(`<b>दशमांश लग्न ${K.SIGN[D.lag]}</b> — स्वामी ${B(l1)} (${nm(D.pl[l1].d)}), ${ord(D.pl[l1].house)} भाव में। ${sc(D.pl[l1].d) >= 4 ? 'करियर की नींव मज़बूत; अपनी पहचान बनाने की शक्ति।' : sc(D.pl[l1].d) <= 2 ? 'करियर में पहचान बनने में समय — कौशल और धैर्य से रास्ता खुलता है।' : 'करियर सामान्य गति से, मेहनत के अनुपात में आगे।'}`);
    pts.push(`<b>दशमांश का 10वाँ भाव (${K.SIGN[(D.lag + 9) % 12]}):</b> ${ps(D, 10)}। दशमेश ${B(l10)} ${K.SIGN[D.pl[l10].sign]} में, ${ord(D.pl[l10].house)} भाव में (${nm(D.pl[l10].d)}${D.pl[l10].varg ? ', वर्गोत्तम' : ''}) — ${sc(D.pl[l10].d) >= 4 ? 'कर्म-क्षेत्र में उन्नति और सम्मान के प्रबल संकेत।' : sc(D.pl[l10].d) <= 2 ? 'कर्म-क्षेत्र में रुकावट/बदलाव की संभावना; कारक ग्रह के उपाय सहायक।' : 'कर्म-क्षेत्र में मिला-जुला पर स्थिर फल।'}`);
    pts.push(`<b>मुख्य कार्यक्षेत्र (दशमेश ${hi_(l10)} + बलवान ग्रह):</b> ${[...new Set([l10, ...tenth, ...strong])].slice(0, 4).map(p => B(p) + ' — ' + FIELD[p]).join('<br>')}`);
    pts.push(`<b>D1 का दशमेश ${B(l10d1)}</b> दशमांश में ${K.SIGN[D.pl[l10d1].sign]} (${nm(D.pl[l10d1].d)}) — ${sc(D.pl[l10d1].d) >= 4 ? 'जन्म कुंडली का करियर-वादा दशमांश से पक्का होता है।' : sc(D.pl[l10d1].d) <= 2 ? 'जन्म कुंडली का करियर-वादा पूरा करने में अतिरिक्त प्रयास चाहिए।' : 'वादा सामान्य रूप से पूरा होगा।'}`);
    pts.push(`<b>चालू महादशा ${B(cur.lord)}</b> दशमांश में ${K.SIGN[D.pl[cur.lord].sign]} (${nm(D.pl[cur.lord].d)}), ${ord(D.pl[cur.lord].house)} भाव — ${[1, 4, 7, 10].includes(D.pl[cur.lord].house) || sc(D.pl[cur.lord].d) >= 4 ? 'यह दशा करियर में उछाल/स्थिरता देने वाली।' : [6, 8, 12].includes(D.pl[cur.lord].house) ? 'करियर में संघर्ष, बदलाव या मेहनत ज़्यादा; धैर्य रखें।' : 'करियर में सामान्य प्रगति।'}`);
    const o10 = [...new Set([l10, ...tenth, ...strong])].slice(0, 5);
    const l10d1b = Astro.SIGN_LORD[(k.lagnaSign + 9) % 12], d1t = Astro.PLANETS.filter(p => k.planets[p].house === 10);
    const jobSc = ['Sun', 'Saturn', 'Jupiter', 'Moon'].filter(p => o10.includes(p)).length, bizSc = ['Mercury', 'Venus', 'Mars', 'Rahu'].filter(p => o10.includes(p)).length;
    const jb = jobSc > bizSc ? 'नौकरी/सेवा (सरकारी या संगठित क्षेत्र) अधिक अनुकूल — स्थिरता, पद और पेंशन-सुरक्षा जैसे लाभ।' : bizSc > jobSc ? 'स्वयं का कार्य/व्यवसाय या कमीशन-आधारित काम अधिक अनुकूल — अपनी पहचान बनाकर आगे बढ़ना।' : 'नौकरी व व्यवसाय दोनों संभव — पहले नौकरी का अनुभव लेकर बाद में स्वतंत्र कार्य भी कर सकते हैं।';
    const win = PHAL.windows(k, [...new Set([l10, l10d1b, ...d1t, ...tenth])], 8, 6);
    const ex = `<h5 class="ph-h">💼 कार्यक्षेत्र (क्रम से श्रेष्ठ)</h5><ul class="nv-l">${o10.map(p => `<li>${B(p)} — ${PHAL.FIELD[p]}</li>`).join('')}</ul>
      <h5 class="ph-h">⚖️ नौकरी या व्यवसाय?</h5><p>${jb}</p>
      <h5 class="ph-h">⏳ करियर में उन्नति के कालखंड (अगले 8 वर्ष)</h5>${win.length ? '<ul class="nv-l">' + win.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<p class="vg-n">आने वाले वर्षों में दशमेश की विशेष दशा नहीं; उन्नति मेहनत व अवसर के अनुसार।</p>'}`;
    const CHD = D;
    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D, 'd10', 10)}<small>दशमांश (D10) — करियर कुंडली</small></div><div class="nv-note">📖 <b>दशमांश (D10)</b> करियर, पद, यश और कर्म-क्षेत्र की बारीक कुंडली है — नौकरी/व्यवसाय, उन्नति और अधिकार का असली संकेत यहीं से परखा जाता है।</div>${tbl(D)}<h4 class="nv-h">🔎 करियर का विस्तृत फलादेश</h4>${PHAL.render({ fam: 'CAR', name: 'दशमांश', dom: 'करियर, पद और यश', intro: 'यहाँ दशम भाव (कर्म-पद), छठा (सेवा/नौकरी), सातवाँ (साझेदारी), ग्यारहवाँ (आय) तथा कारक सूर्य-शनि देखे गए हैं।', houses: [10, 6, 11, 7], kar: ['Saturn', 'Sun'], D })}${ex}</div>`;
  }
  const hi_ = p => K.P[p].hi;

  function saptamsha(k, u) {
    const D = calc(k, d7, 7), g = (u && u.g) || '';
    const l5 = lordH(D, 5), l1 = lordH(D, 1), jd = D.pl.Jupiter, pt = inH(D, 5), mal = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'];
    const l5d1 = Astro.SIGN_LORD[(k.lagnaSign + 4) % 12];
    const good = sc(jd.d) >= 4 || jd.varg, weak = sc(jd.d) <= 2;
    const pts = [];
    pts.push(`<b>सप्तांश लग्न ${K.SIGN[D.lag]}</b> — स्वामी ${B(l1)} (${nm(D.pl[l1].d)}), ${ord(D.pl[l1].house)} भाव में।`);
    pts.push(`<b>संतान-कारक ${B('Jupiter')}</b> सप्तांश में ${K.SIGN[jd.sign]} (${nm(jd.d)}${jd.varg ? ', वर्गोत्तम' : ''}), ${ord(jd.house)} भाव में — ${good ? 'संतान सुख, संतान से सहयोग और सुसंस्कारी संतान के अच्छे संकेत।' : weak ? 'संतान-सुख में देरी या अतिरिक्त प्रयास/उपाय की ज़रूरत; गुरु के उपाय (केसर तिलक, पीला दान, गुरु-सेवा) लाभकारी।' : 'संतान-सुख सामान्य से अच्छा, धैर्य के साथ।'}`);
    pts.push(`<b>सप्तांश का 5वाँ भाव (${K.SIGN[(D.lag + 4) % 12]}):</b> ${ps(D, 5)}। पंचमेश ${B(l5)} ${K.SIGN[D.pl[l5].sign]} में, ${ord(D.pl[l5].house)} भाव में (${nm(D.pl[l5].d)}) — ${sc(D.pl[l5].d) >= 4 ? 'पंचम भाव बलवान, संतान-योग पुष्ट।' : sc(D.pl[l5].d) <= 2 ? 'पंचमेश कमज़ोर — संतान विषय में चिकित्सकीय सलाह/उपाय में ढील न करें।' : 'पंचम भाव सामान्य बल में।'}${pt.some(p => mal.includes(p)) ? ' पंचम में पाप ग्रह होने से विलंब या अतिरिक्त चिंता संभव।' : ''}`);
    pts.push(`<b>D1 का पंचमेश ${B(l5d1)}</b> सप्तांश में ${K.SIGN[D.pl[l5d1].sign]} (${nm(D.pl[l5d1].d)}) — ${sc(D.pl[l5d1].d) >= 4 ? 'जन्म कुंडली का संतान-वादा सप्तांश से पुष्ट।' : sc(D.pl[l5d1].d) <= 2 ? 'वादा पूरा होने में विलंब/बाधा संभव।' : 'वादा सामान्य रूप से पूरा होगा।'}`);
    const kid = [9, 11].map(h => `${ord(h)} भाव: ${ps(D, h)}`).join(' • ');
    pts.push(`<b>संतान की वृद्धि के भाव (9वाँ व 11वाँ):</b> ${kid}। पंचम-नवम-एकादश में शुभ/बलवान ग्रह हों तो एक से अधिक संतान का योग बनता है।`);
    const MALE = ['Sun', 'Mars', 'Jupiter'], FEM = ['Moon', 'Venus'];
    const key = [...new Set([l5, ...pt, 'Jupiter'])];
    const pos = key.filter(p => sc(D.pl[p].d) >= 4 || D.pl[p].varg).length, neg = key.filter(p => sc(D.pl[p].d) <= 2).length;
    const nn = [5, 9, 11].reduce((c, h) => c + inH(D, h).filter(p => sc(D.pl[p].d) >= 3 && !['Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun'].includes(p)).length, 0);
    const cnt = (sc(jd.d) >= 4 ? 1 : 0) + (sc(D.pl[l5].d) >= 4 ? 1 : 0) + Math.min(2, nn) - (neg >= 2 ? 1 : 0);
    const count = cnt >= 3 ? '3 या उससे अधिक संतान की संभावना (संतान-योग प्रबल)' : cnt === 2 ? '2 से 3 संतान की संभावना' : cnt === 1 ? '1 से 2 संतान की संभावना' : 'संतान की संख्या कम या देर से; उपाय व चिकित्सकीय सहायता से सुधार संभव';
    const g5 = [l5, ...pt].map(p => MALE.includes(p) ? 'M' : FEM.includes(p) ? 'F' : 'N'), m = g5.filter(x => x === 'M').length, f = g5.filter(x => x === 'F').length;
    const gen = m > f ? 'पुत्र की प्रधानता' : f > m ? 'पुत्री की प्रधानता' : 'पुत्र-पुत्री का मिश्रित योग';
    const first = MALE.includes(l5) || (pt[0] && MALE.includes(pt[0])) ? 'पहली संतान पुत्र होने की संभावना अधिक' : FEM.includes(l5) ? 'पहली संतान पुत्री होने की संभावना अधिक' : 'पहली संतान पुत्र या पुत्री — दोनों संभव';
    const nat = { Sun: 'तेजस्वी, स्वाभिमानी और नेतृत्व वाला', Moon: 'भावुक, कोमल और सेवाभावी', Mars: 'साहसी, ऊर्जावान, कुछ ज़िद्दी', Mercury: 'बुद्धिमान, चतुर और बातूनी', Jupiter: 'धार्मिक, ज्ञानी और आज्ञाकारी', Venus: 'सुंदर, कलाप्रेमी और मधुर स्वभाव का', Saturn: 'गंभीर, ज़िम्मेदार और मेहनती', Rahu: 'अलग सोच वाला, आधुनिक और जिज्ञासु', Ketu: 'शांत, आध्यात्मिक और अंतर्मुखी' }[l5];
    const cf = [...new Set([l5, 'Jupiter', ...pt])].slice(0, 3);
    const win = PHAL.windows(k, [...new Set([l5, 'Jupiter', l5d1, ...pt])], 10, 6);
    const ex = `<h5 class="ph-h">👶 संतान का संपूर्ण विवरण</h5><div class="tlw"><table class="lg-t">
      <tr><td>संतान की संख्या</td><td>${count}</td></tr><tr><td>लिंग व क्रम</td><td>${gen}; ${first}।</td></tr>
      <tr><td>संतान का स्वभाव</td><td>पंचमेश ${B(l5)} के अनुसार संतान <b>${nat}</b> होगी${good ? '; गुरु बलवान होने से संस्कार और आज्ञाकारिता अच्छी।' : '; संस्कार और अनुशासन पर माता-पिता का ध्यान रंग लाएगा।'}</td></tr>
      <tr><td>संतान का करियर / शिक्षा</td><td>${cf.map(p => B(p) + ' — ' + PHAL.FIELD[p]).join('<br>')}</td></tr>
      <tr><td>संतान से सुख व सहयोग</td><td>${sc(jd.d) >= 4 ? 'संतान से सुख, बुढ़ापे में सहयोग और परिवार का नाम रोशन करने के संकेत।' : sc(jd.d) <= 2 ? 'संतान से अपेक्षा और वास्तविकता में अंतर संभव; संतान की शिक्षा व संस्कार पर विशेष ध्यान दें।' : 'संतान से सामान्य-अच्छा सुख; आपसी संवाद बनाए रखें।'}</td></tr></table></div>
      <h5 class="ph-h">⏳ संतान-प्राप्ति के अनुकूल कालखंड (अगले 10 वर्ष)</h5>${win.length ? '<ul class="nv-l">' + win.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<p class="vg-n">आगामी 10 वर्षों में पंचमेश/गुरु की विशेष दशा नहीं दिखती; गोचर में गुरु का पंचम भाव/राशि पर आना भी अनुकूल रहता है।</p>'}<p class="vg-n">उपाय: गुरुवार को पीला दान, संतान-गोपाल मंत्र ("ॐ क्लीं देवकीसुत गोविंद वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥" — 108 बार), हरिवंश/गोपाल उपासना। यह संकेत मात्र हैं; चिकित्सकीय परामर्श अवश्य लें।</p>`;
    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D, 'd7', 7)}<small>सप्तांश (D7) — संतान कुंडली</small></div><div class="nv-note">📖 <b>सप्तांश (D7)</b> संतान, संतान-सुख और संतान-प्राप्ति के समय-योग की बारीक कुंडली है। नियम संकेत देते हैं, गारंटी नहीं — चिकित्सा सलाह साथ रखें।</div>${tbl(D)}<h4 class="nv-h">🔎 संतान का विस्तृत फलादेश</h4>${PHAL.render({ fam: 'CHI', name: 'सप्तांश', dom: 'संतान और संतान-सुख', intro: 'यहाँ पंचम भाव (संतान), नवम (संतान की वृद्धि), एकादश (संतान से लाभ) व द्वितीय (परिवार-वृद्धि) तथा संतान-कारक गुरु देखे गए हैं।', houses: [5, 9, 11, 2], kar: ['Jupiter'], D })}${ex}</div>`;
  }
  const build = (k, u) => `<h3 class="nv-h" style="font-size:18px">💼 दशमांश (D10) — करियर</h3>${dashamsha(k)}<h3 class="nv-h" style="font-size:18px;margin-top:18px">👶 सप्तांश (D7) — संतान</h3>${saptamsha(k, u)}`;
  const brief = k => { const a = calc(k, d10, 10), b = calc(k, d7, 7), l10 = lordH(a, 10); return `दशमांश दशमेश ${hi_(l10)} (${nm(a.pl[l10].d)}); संतान-कारक गुरु सप्तांश में ${nm(b.pl.Jupiter.d)}`; };
  return { build, brief, d10, d7 };
})();
