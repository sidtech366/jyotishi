/* ============================================================
   🌀 नवमांश (D9) — जन्म कुंडली का "आत्मा/सार" वर्ग
   नवमांश = राशि का 9वां भाग (3°20′). यह बताता है कि ग्रह का वादा (D1) कितना निभेगा:
   विवाह, जीवनसाथी, धर्म-भाग्य, ग्रह का असली बल। वर्गोत्तम = D1 और D9 में एक ही राशि।
   ============================================================ */
const NAVA = (() => {
  const FR = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'], Rahu: ['Mercury', 'Venus', 'Saturn'], Ketu: ['Mars', 'Jupiter'] };
  const EN = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'], Rahu: ['Sun', 'Moon', 'Mars'], Ketu: ['Moon', 'Venus'] };
  const DIR = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];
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

    return `<div class="nv-wrap"><div class="nv-ch">${chart(k, D)}<small>नवमांश (D9) कुंडली — उत्तर भारतीय शैली</small></div>
    <div class="nv-note">📖 <b>नवमांश क्यों देखें?</b> D1 (लग्न कुंडली) बताती है "क्या मिलेगा", और नवमांश बताता है "कितना टिकेगा/निभेगा"। विवाह, जीवनसाथी और ग्रहों का वास्तविक बल नवमांश से परखा जाता है; वर्गोत्तम ग्रह सबसे पक्के माने जाते हैं।</div>
    ${tbl}<h4 class="nv-h">🔎 नवमांश से फलादेश</h4><ul class="nv-l">${pts.map(x => '<li>' + x + '</li>').join('')}</ul></div>`;
  }
  /* सार के लिए एक पंक्ति */
  function brief(k, u) {
    const D = calc(k), vl = Astro.PLANETS.filter(p => D.pl[p].varg), kar = (u && u.g === 'F') ? 'Jupiter' : 'Venus', kd = D.pl[kar];
    return { lag: D.lag, varg: vl, kar, kd: kd.d9, line: `नवमांश लग्न ${K.SIGN[D.lag]}${vl.length ? '; वर्गोत्तम: ' + vl.map(hi).join(', ') : ''}; विवाह-कारक ${hi(kar)} नवमांश में ${nm(kd.d9)}` };
  }
  const power = (k) => { const D = calc(k), o = {}; Astro.PLANETS.forEach(p => o[p] = pw(p, D, k)); return o; };
  return { calc, build, brief, power, dig, nm, sc, B, FR };
})();
