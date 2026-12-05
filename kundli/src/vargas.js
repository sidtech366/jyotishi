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
    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D, 'd10', 10)}<small>दशमांश (D10) — करियर कुंडली</small></div><div class="nv-note">📖 <b>दशमांश (D10)</b> करियर, पद, यश और कर्म-क्षेत्र की बारीक कुंडली है — नौकरी/व्यवसाय, उन्नति और अधिकार का असली संकेत यहीं से परखा जाता है।</div>${tbl(D)}<h4 class="nv-h">🔎 करियर का दशमांश फलादेश</h4><ul class="nv-l">${pts.map(x => '<li>' + x + '</li>').join('')}</ul></div>`;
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
    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D, 'd7', 7)}<small>सप्तांश (D7) — संतान कुंडली</small></div><div class="nv-note">📖 <b>सप्तांश (D7)</b> संतान, संतान-सुख और संतान-प्राप्ति के समय-योग की बारीक कुंडली है। नियम संकेत देते हैं, गारंटी नहीं — चिकित्सा सलाह साथ रखें।</div>${tbl(D)}<h4 class="nv-h">🔎 संतान का सप्तांश फलादेश</h4><ul class="nv-l">${pts.map(x => '<li>' + x + '</li>').join('')}</ul></div>`;
  }
  const build = (k, u) => `<h3 class="nv-h" style="font-size:18px">💼 दशमांश (D10) — करियर</h3>${dashamsha(k)}<h3 class="nv-h" style="font-size:18px;margin-top:18px">👶 सप्तांश (D7) — संतान</h3>${saptamsha(k, u)}`;
  const brief = k => { const a = calc(k, d10, 10), b = calc(k, d7, 7), l10 = lordH(a, 10); return `दशमांश दशमेश ${hi_(l10)} (${nm(a.pl[l10].d)}); संतान-कारक गुरु सप्तांश में ${nm(b.pl.Jupiter.d)}`; };
  return { build, brief, d10, d7 };
})();
