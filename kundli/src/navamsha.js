/* ============================================================
   🌀 नवमांश (D9) — जन्म कुंडली का "आत्मा/सार" वर्ग
   नवमांश = राशि का 9वां भाग (3°20′). यह बताता है कि ग्रह का वादा (D1) कितना निभेगा:
   विवाह, जीवनसाथी, धर्म-भाग्य, ग्रह का असली बल। वर्गोत्तम = D1 और D9 में एक ही राशि।
   ============================================================ */
const NAVA = (() => {
  const FR = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'], Rahu: ['Mercury', 'Venus', 'Saturn'], Ketu: ['Mars', 'Jupiter'] };
  const EN = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'], Rahu: ['Sun', 'Moon', 'Mars'], Ketu: ['Moon', 'Venus'] };
  const DIR = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];
  const DN0 = 0;
  const DN = { uchch: ['उच्च', 5], swa: ['स्वराशि', 5], mitra: ['मित्र राशि', 4], sam: ['सम', 3], shatru: ['शत्रु राशि', 2], neech: ['नीच', 1] };
  const hi = p => K.P[p].hi, B = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;
  const dig = (p, s) => { const L = Astro.SIGN_LORD[s]; if (Astro.EXALT[p] === s) return 'uchch'; if ((Astro.EXALT[p] + 6) % 12 === s) return 'neech'; if (Astro.OWN[p].includes(s) || L === p) return 'swa'; if (FR[p].includes(L)) return 'mitra'; if (EN[p].includes(L)) return 'shatru'; return 'sam'; };
  const navSign = lon => Math.floor(lon * 9 / 30) % 12;

  function calc(k) {
    const lagLon = k.lagnaSign * 30 + k.lagnaDeg, lag = navSign(lagLon), pl = {};
    Astro.PLANETS.forEach(p => { const q = k.planets[p], s = navSign(q.lon); pl[p] = { sign: s, house: ((s - lag + 12) % 12) + 1, deg: (q.lon * 9) % 30, retro: q.retro, d1: q.dignity, d9: dig(p, s), varg: s === q.sign }; });
    return { lag, lagLon, pl };
  }
  const inH = (D, h) => Astro.PLANETS.filter(p => D.pl[p].house === h);
  const lordH = (D, h) => Astro.SIGN_LORD[(D.lag + h - 1) % 12];
  const sc = d => DN[d][1], nm = d => DN[d][0];
  /* D1 + D9 मिलाकर बल: औसत 1–5 */
  const pw = (p, D, k) => { const a = (sc(k.planets[p].dignity) + sc(D.pl[p].d9)) / 2 + (D.pl[p].varg ? 0.5 : 0); return Math.max(1, Math.min(5, Math.round(a))); };
  const star = n => '⭐'.repeat(n) + '<span class="dim">' + '☆'.repeat(5 - n) + '</span>';

  function chart(k, D) {
    const k9 = { lagnaSign: D.lag, lagnaDeg: D.lagLon % 30 * 9 % 30, planets: {} };
    Astro.PLANETS.forEach(p => k9.planets[p] = { house: D.pl[p].house, deg: D.pl[p].deg, retro: D.pl[p].retro });
    return chartSVG(k9, 'nv');
  }

  function build(k, u) {
    const D = calc(k), g = (u && u.g) || '', q = k.planets;
    const vl = Astro.PLANETS.filter(p => D.pl[p].varg);
    const lagL = lordH(D, 1), sL = lordH(D, 7), s7 = (D.lag + 6) % 12;
    const kar = g === 'F' ? 'Jupiter' : 'Venus';          /* स्त्री-कुंडली में पति कारक गुरु, पुरुष में पत्नी कारक शुक्र */
    const mah = k.dasha.list.find(d => d.start <= new Date() && d.end > new Date()) || k.dasha.list[0];
    /* जीवनसाथी: नामाक्षर (D1 सप्तम-भाव का नक्षत्र-चरण + D9 सप्तम राशि) */
    const l7 = (k.lagnaSign * 30 + k.lagnaDeg + 180) % 360, nk7 = Math.floor(l7 / (360 / 27)), pd7 = Math.floor((l7 % (360 / 27)) / (360 / 108));
    const letters = [...new Set([NAMAK[nk7][pd7], ...rashiAk(s7)])].slice(0, 8);
    const sd1 = (k.lagnaSign + 6) % 12;

    /* --- तालिका --- */
    const rows = Astro.PLANETS.map(p => { const d = D.pl[p], n = pw(p, D, k);
      return `<tr><td>${B(p)}</td><td>${K.SIGN[q[p].sign]}<br><small>${nm(q[p].dignity)}</small></td><td>${K.SIGN[d.sign]}${d.varg ? ' <span style="color:#1d7d4b;font-weight:700">★वर्गोत्तम</span>' : ''}<br><small>${ord(d.house)} भाव • ${nm(d.d9)}</small></td><td>${star(n)}</td></tr>`; }).join('');
    const tbl = `<div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>D1 राशि</th><th>नवमांश (D9)</th><th>कुल बल</th></tr>${rows}</table></div>`;

    /* --- विश्लेषण बिंदु --- */
    const pts = [];
    pts.push(`<b>नवमांश लग्न ${K.SIGN[D.lag]}</b> — स्वामी ${B(lagL)} नवमांश में ${K.SIGN[D.pl[lagL].sign]} (${nm(D.pl[lagL].d9)}) में, ${ord(D.pl[lagL].house)} भाव में। ${sc(D.pl[lagL].d9) >= 4 ? 'लग्नेश बलवान है — जीवन का दूसरा भाग (विवाह के बाद) अधिक स्थिर और भाग्यशाली रहता है।' : sc(D.pl[lagL].d9) <= 2 ? 'लग्नेश कमज़ोर है — भीतर की शक्ति जगाने में समय लगेगा; उपाय और संयम से बल बढ़ता है।' : 'लग्नेश सामान्य बल में है — प्रयास से फल मिलता है।'}`);
    if (vl.length) pts.push(`<b>वर्गोत्तम ग्रह:</b> ${vl.map(B).join(', ')} — D1 और D9 दोनों में एक ही राशि, इसलिए इनके फल पक्के, अधिक बलवान और टिकाऊ होते हैं${vl.some(p => D.pl[p].d9 === 'neech') ? ' (नीच वर्गोत्तम में संघर्ष के बाद ही फल)' : ''}।`);
    const up = Astro.PLANETS.filter(p => q[p].dignity === 'neech' && ['uchch', 'swa'].includes(D.pl[p].d9)), dn = Astro.PLANETS.filter(p => ['uchch', 'swa'].includes(q[p].dignity) && D.pl[p].d9 === 'neech');
    if (up.length) pts.push(`<b>नीच से उबरने वाले:</b> ${up.map(B).join(', ')} — D1 में नीच पर नवमांश में ${up.map(p => nm(D.pl[p].d9)).join('/')} — नीचभंग जैसा बल; शुरू में रुकावट, बाद में बड़ी सफलता।`);
    if (dn.length) pts.push(`<b>सावधान:</b> ${dn.map(B).join(', ')} — D1 में बलवान दिखता है पर नवमांश में नीच; वादा भारी दिखता है पर निभाने में अड़चन — इसके उपाय ज़रूर करें।`);
    /* विवाह */
    const in7 = inH(D, 7), ps7 = in7.map(p => B(p) + ' (' + nm(D.pl[p].d9) + ')').join(', ');
    const kd = D.pl[kar], good = sc(kd.d9) >= 4, weak = sc(kd.d9) <= 2;
    pts.push(`<b>विवाह व जीवनसाथी (D9 सप्तम भाव ${K.SIGN[s7]}):</b> सप्तमेश ${B(sL)} नवमांश में ${K.SIGN[D.pl[sL].sign]} (${nm(D.pl[sL].d9)}) में${in7.length ? '; सप्तम भाव में ' + ps7 : '; सप्तम भाव खाली'}। विवाह-कारक ${B(kar)} नवमांश में ${K.SIGN[kd.sign]} (${nm(kd.d9)})${kd.varg ? ', वर्गोत्तम' : ''} — ${good ? 'वैवाहिक सुख व साथी का सहयोग अच्छा रहने का संकेत।' : weak ? 'वैवाहिक जीवन में समझ-बूझ और धैर्य की अधिक ज़रूरत; कारक ग्रह के उपाय लाभकारी।' : 'वैवाहिक जीवन सामान्य, आपसी सम्मान से मधुर।'}${in7.some(p => ['Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun'].includes(p)) ? ' सप्तम में पाप/क्रूर ग्रह होने से विवाह में देरी, मतभेद या गंभीर स्वभाव का साथी संभव — धैर्य व उपाय से संतुलन।' : ''}`);
    pts.push(`<b>जीवनसाथी का स्वरूप (संकेत):</b> स्वभाव ${B(sL)} जैसा — ${{ Sun: 'तेजस्वी, स्वाभिमानी, नेतृत्व वाला', Moon: 'कोमल, भावुक, देखभाल करने वाला', Mars: 'साहसी, ऊर्जावान, कुछ जिद्दी', Mercury: 'चतुर, बातूनी, पढ़ा-लिखा', Jupiter: 'ज्ञानी, धार्मिक, संतुलित', Venus: 'सुंदर, कलाप्रेमी, सुखप्रिय', Saturn: 'गंभीर, ज़िम्मेदार, मेहनती', Rahu: 'अलग सोच वाला, आधुनिक', Ketu: 'शांत, आध्यात्मिक, अंतर्मुखी' }[sL]}। ससुराल/साथी की दिशा: <b>${DIR[sd1]}</b> (D1 सप्तम ${K.SIGN[sd1]})। नाम का संभावित पहला अक्षर: <b>${letters.join(', ')}</b> <small>(संभावना — पक्का नहीं)</small>`);
    /* चालू दशा */
    const ml = mah.lord, dm = D.pl[ml];
    pts.push(`<b>चालू महादशा ${B(ml)} का नवमांश बल:</b> ${K.SIGN[dm.sign]} (${nm(dm.d9)})${dm.varg ? ', वर्गोत्तम' : ''} — ${sc(dm.d9) >= 4 || dm.varg ? 'दशा के वादे पूरे होंगे; यह समय बनाने वाला है।' : sc(dm.d9) <= 2 ? 'दशा का फल मेहनत और उपाय के बाद; जल्दबाज़ी न करें।' : 'दशा मिला-जुला पर स्थिर फल देगी।'}`);
    /* सबसे बलवान/कमज़ोर */
    const rk = Astro.PLANETS.slice(0, 7).map(p => [p, pw(p, D, k)]).sort((a, b) => b[1] - a[1] || sc(D.pl[b[0]].d9) - sc(D.pl[a[0]].d9));
    pts.push(`<b>D1+D9 मिलाकर सबसे बलवान:</b> ${rk.filter(x => x[1] === rk[0][1]).slice(0, 3).map(x => B(x[0])).join(', ')} • <b>सबसे कमज़ोर:</b> ${rk.filter(x => x[1] === rk[rk.length - 1][1]).slice(0, 3).map(x => B(x[0])).join(', ')} — कमज़ोर ग्रह के उपाय पहले, बलवान ग्रह के क्षेत्र में पुरुषार्थ।`);

    /* ---- जीवनसाथी का संपूर्ण विवरण ---- */
    const Dm = { lag: D.lag, pl: {} }; Astro.PLANETS.forEach(p => Dm.pl[p] = { sign: D.pl[p].sign, house: D.pl[p].house, d: D.pl[p].d9, varg: D.pl[p].varg });
    const L7 = Astro.SIGN_LORD[sd1], occ7 = Astro.PLANETS.filter(p => q[p].house === 7);
    const SP7 = { Sun: 'तेजस्वी, स्वाभिमानी, नेतृत्व वाला; अहं का टकराव संभव', Moon: 'भावुक, कोमल, देखभाल करने वाला; मूड बदलता रहता है', Mars: 'ऊर्जावान, साहसी, तेज़ स्वभाव का', Mercury: 'चतुर, बातूनी, पढ़ा-लिखा, हँसमुख', Jupiter: 'ज्ञानी, धार्मिक, उदार और संस्कारी', Venus: 'सुंदर, आकर्षक, प्रेमपूर्ण और कलाप्रेमी', Saturn: 'गंभीर, ज़िम्मेदार, अनुशासित और मेहनती', Rahu: 'अलग सोच वाला, आधुनिक, रहस्यमय', Ketu: 'शांत, आध्यात्मिक, कुछ विरक्त' };
    const LOOK = ['तेजस्वी चेहरा, फुर्तीला व साहसी शरीर, मध्यम कद', 'सुंदर-आकर्षक चेहरा, भरी-भरी बनावट, मधुर वाणी', 'दुबला-लचकदार शरीर, मुस्कुराता चेहरा, ऊँचा या सीधा कद', 'कोमल चेहरा, गोल मुख, भावुक आँखें', 'प्रभावशाली व्यक्तित्व, चौड़ा माथा, गरिमामय चाल', 'सुगठित शरीर, साफ-सुथरा, सौम्य चेहरा', 'आकर्षक व संतुलित चेहरा, मनमोहक मुस्कान', 'गहरी आँखें, तीखा आकर्षण, मजबूत शरीर', 'लंबा-छरहरा शरीर, खुला व्यवहार, चमकदार चेहरा', 'दुबला-पतला शरीर, गंभीर चेहरा, मध्यम कद', 'ऊँचा कद, आकर्षक आँखें, बौद्धिक चेहरा', 'कोमल, बड़ी आँखें, सरल चेहरा'];
    const kp = g === 'F' ? 'Jupiter' : 'Venus';
    const sset = [...new Set([L7, ...occ7, sL, kp])];
    const fields = sset.filter(p => PHAL.FIELD[p]).slice(0, 3);
    const edu = (sset.includes('Jupiter') && sc(D.pl.Jupiter.d9) >= 3) || (sset.includes('Mercury') && sc(D.pl.Mercury.d9) >= 3) ? 'उच्च शिक्षित (स्नातक या उससे अधिक) होने की संभावना' : 'सामान्य से अच्छी शिक्षा; व्यावहारिक समझ अधिक';
    const hasM = occ7.includes('Moon'), hasV = occ7.includes('Venus'), hasS = occ7.includes('Saturn');
    const love = (hasM || hasV || hasS) ? `${[hasS ? 'शनि' : '', hasV ? 'शुक्र' : '', hasM ? 'चंद्र' : ''].filter(Boolean).join(' + ')} के सप्तम में होने से प्रेम ${hasS ? 'धीरे शुरू होता है पर जड़ें बहुत गहरी होती हैं' : 'कोमल व भावनात्मक होता है'}${hasM && hasV ? '; जीवनसाथी का स्नेह और सुंदरता दोनों मिलती हैं' : ''}। जीवनसाथी आपके उद्देश्यों में सहयोगी बनेगा/बनेगी।` : (sc(D.pl[kp].d9) >= 4 ? 'प्रेम संबंध में स्थिरता और सम्मान; आपसी समझ से रिश्ता मज़बूत रहेगा।' : 'प्रेम में धैर्य व संवाद आवश्यक; छोटी बातों को बड़ा न बनने दें।');
    const moonFr = Astro.PLANETS.includes(L7) && (FR.Moon || []).includes(L7);
    const mother = hasM ? 'चंद्र सप्तम में होने से माता और जीवनसाथी के बीच भावनात्मक/आर्थिक मतभेद संभव; माता की बात का सम्मान करने और बीच का रास्ता रखने से तनाव घटेगा।' : (L7 === 'Moon' || moonFr) ? 'जीवनसाथी और परिवार (विशेषकर माता) के बीच प्रायः अच्छा तालमेल रहेगा।' : 'माता-परिवार और जीवनसाथी के बीच शुरू में छोटे-मोटे मतभेद संभव; संवाद और समय के साथ संतुलन बनेगा।';
    const mwin = PHAL.windows(k, [...new Set([L7, kp, ...occ7, sL])], 10, 6);
    const pr = ['Moon', 'Venus', ...occ7.filter(p => !['Moon', 'Venus'].includes(p)), L7].filter((p, i, a) => a.indexOf(p) === i && (occ7.includes(p) || p === L7)).slice(0, 2), nkS = pr.map(p => q[p].nak), nkL = (nkS.length ? [...new Set(nkS)].map(n => NAMAK[n].join(', ')).join(' / ') : NAMAK[nk7].join(', ')), nkN = (nkS.length ? [...new Set(nkS)] : [nk7]).map(n => K.NAK[n][0]).join(' / ');
    const sp = `<h5 class="ph-h">💑 जीवनसाथी का संपूर्ण विवरण</h5><div class="tlw"><table class="lg-t">
      <tr><td>नाम का संभावित पहला अक्षर</td><td><b>${nkL}</b> <small>(सप्तम भाव के ग्रहों/स्वामी का नक्षत्र ${nkN})</small><br>अन्य संभावना: ${[...new Set([...rashiAk(sd1), ...rashiAk(s7)])].slice(0, 9).join(', ')}</td></tr>
      <tr><td>शारीरिक रूप</td><td>${LOOK[sd1]}${hasV ? '; शुक्र के प्रभाव से सुंदर, आकर्षक और सुडौल शरीर' : ''}${hasM ? '; चंद्र के प्रभाव से आकर्षक आँखें व मनमोहक मुस्कान' : ''}।</td></tr>
      <tr><td>स्वभाव व व्यक्तित्व</td><td>${[...new Set([...occ7, L7])].slice(0, 3).map(p => B(p) + ': ' + SP7[p]).join('<br>')}</td></tr>
      <tr><td>शिक्षा व करियर</td><td>${edu}। संभावित क्षेत्र:<br>${fields.map(p => B(p) + ' — ' + PHAL.FIELD[p]).join('<br>')}</td></tr>
      <tr><td>प्रेम की गहराई</td><td>${love}</td></tr>
      <tr><td>जीवनसाथी व माता</td><td>${mother}</td></tr>
      <tr><td>जीवनसाथी की दिशा</td><td>${DIR[sd1]} (सप्तम भाव ${K.SIGN[sd1]})</td></tr>
      <tr><td>विवाह का स्वरूप</td><td>${hasS ? 'शनि का प्रभाव पारंपरिक/व्यवस्थित (अरेंज) विवाह की ओर ले जाता है' : hasV || hasM ? 'प्रेम-विवाह की संभावना भी; परिवार की सहमति से सुंदर रूप' : 'अरेंज या परिचय से विवाह — दोनों संभव'}।</td></tr></table></div>
      <h5 class="ph-h">⏳ विवाह के अनुकूल कालखंड (अगले 10 वर्ष)</h5>${mwin.length ? '<ul class="nv-l">' + mwin.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<p class="vg-n">आगामी 10 वर्षों में सप्तमेश/शुक्र की विशेष दशा नहीं दिखती; विवाह परिस्थितियों व प्रयास के अनुसार।</p>'}`;
    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D)}<small>नवमांश (D9) कुंडली — उत्तर भारतीय शैली</small></div>
    <div class="nv-note">📖 <b>नवमांश क्यों देखें?</b> D1 (लग्न कुंडली) बताती है "क्या मिलेगा", और नवमांश बताता है "कितना टिकेगा/निभेगा"। विवाह, जीवनसाथी और ग्रहों का वास्तविक बल नवमांश से परखा जाता है; वर्गोत्तम ग्रह सबसे पक्के माने जाते हैं।</div>
    ${tbl}<h4 class="nv-h">🔎 नवमांश से फलादेश</h4><ul class="nv-l">${pts.map(x => '<li>' + x + '</li>').join('')}</ul>
    <h4 class="nv-h">📖 विवाह व धर्म-भाग्य का विस्तृत विश्लेषण</h4>${PHAL.render({ fam: 'MAR', name: 'नवमांश', dom: 'विवाह व जीवनसाथी', intro: 'नवमांश में लग्न, सप्तम (जीवनसाथी), द्वितीय (परिवार) तथा विवाह-कारक ग्रह का बल देखा गया है।', houses: [7, 2], kar: [kar], D: Dm })}${sp}</div>`;
  }
  /* सार के लिए एक पंक्ति */
  function brief(k, u) {
    const D = calc(k), vl = Astro.PLANETS.filter(p => D.pl[p].varg), kar = (u && u.g === 'F') ? 'Jupiter' : 'Venus', kd = D.pl[kar];
    return { lag: D.lag, varg: vl, kar, kd: kd.d9, line: `नवमांश लग्न ${K.SIGN[D.lag]}${vl.length ? '; वर्गोत्तम: ' + vl.map(hi).join(', ') : ''}; विवाह-कारक ${hi(kar)} नवमांश में ${nm(kd.d9)}` };
  }
  const power = (k) => { const D = calc(k), o = {}; Astro.PLANETS.forEach(p => o[p] = pw(p, D, k)); return o; };
  return { calc, build, brief, power, dig, nm, sc, B, FR };
})();
