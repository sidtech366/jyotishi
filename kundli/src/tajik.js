/* ताजिक वर्षफल — सौर-वापसी (वर्ष-प्रवेश), मुंथा, पंचाधिकारी व वर्षेश, मुद्दा दशा, सहम */
const TAJ = (() => {
  const NM = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const SG = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  /* त्रिराशिपति: तत्त्व (अग्नि, भू, वायु, जल) × [दिन, रात] */
  const TRI = [['Sun', 'Jupiter'], ['Venus', 'Moon'], ['Saturn', 'Mercury'], ['Venus', 'Mars']];
  const VIM = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
  const HM = ['', 'स्वास्थ्य व आत्मविश्वास', 'धन व परिवार', 'साहस व प्रयास', 'घर-माता व सुख', 'संतान व विद्या', 'कर्ज़-रोग-शत्रु', 'जीवनसाथी व साझेदारी', 'अचानक बदलाव व स्वास्थ्य', 'भाग्य व धर्म', 'करियर व मान', 'लाभ व इच्छा-पूर्ति', 'खर्च व विदेश'];
  const n360 = x => ((x % 360) + 360) % 360;
  const mkInp = (ms, o) => { const d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mm: d.getUTCMinutes() + d.getUTCSeconds() / 60, lat: o.lat, lon: o.lon, tz: 0 }; };
  function solarReturn(k, inp, age) {
    const nat = k.planets.Sun.lon, b = Date.UTC(inp.y, inp.m - 1, inp.d, 0, 0) + (inp.hh * 60 + inp.mm - inp.tz * 60) * 60000;
    let t = b + (age + 0) * 365.2422 * 86400000;
    for (let i = 0; i < 12; i++) {
      const kv = Astro.kundli(mkInp(t, inp)), diff = ((kv.planets.Sun.lon - nat + 540) % 360) - 180;
      if (Math.abs(diff) < 1e-5) break;
      t -= diff / 0.9856 * 86400000;
    }
    return t;
  }
  const fmt = (ms, tz) => { const d = new Date(ms + tz * 3600000), p = x => String(x).padStart(2, '0'); return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`; };
  const fd = (ms, tz) => fmt(ms, tz).slice(0, 10);
  function calc(k, inp, age) {
    const t = solarReturn(k, inp, age), vi = mkInp(t, inp), kv = Astro.kundli(vi), q = kv.planets, vl = kv.lagnaSign;
    const day = q.Sun.house >= 7;
    const muntha = (k.lagnaSign + age) % 12, mh = ((muntha - vl + 12) % 12) + 1;
    const el = vl % 4, tri = TRI[el][day ? 0 : 1];
    const dina = day ? LORD[q.Sun.sign] : LORD[q.Moon.sign];
    const five = [['मुंथेश', LORD[muntha]], ['जन्म-लग्नेश', LORD[k.lagnaSign]], ['वर्ष-लग्नेश', LORD[vl]], ['त्रिराशिपति', tri], ['दिन/रात्रि-पति', dina]];
    const S = SHAD.calc(kv, vi).res;
    const asp = p => { const h = q[p].house; return [1, 3, 4, 5, 7, 9, 10, 11].includes(h); };
    const cand = five.filter(x => asp(x[1])), pool = cand.length ? cand : [five[0]];
    const best = pool.reduce((a, b) => (S[b[1]].ratio > S[a[1]].ratio ? b : a));
    /* मुद्दा दशा: विंशोत्तरी को 360 दिन में संकुचित (1 वर्ष = 3 दिन) */
    const nk = Math.floor(q.Moon.lon / (360 / 27)), frac = 1 - ((q.Moon.lon % (360 / 27)) / (360 / 27)), st = nk % 9, md = [];
    let cur = t;
    const end = t + 360 * 86400000;
    for (let i = 0; i < 18 && cur < end - 1000; i++) { const [p, y] = VIM[(st + i) % 9], days = y * 3 * (i === 0 ? frac : 1), to = Math.min(end, cur + days * 86400000); md.push({ p, from: cur, to }); cur = to; }
    const asc = vl * 30 + kv.lagnaDeg, pos = (a, b, rev) => n360((rev ? q[b].lon - q[a].lon : q[a].lon - q[b].lon) + asc);
    const mkS = (nm, v) => ({ nm, sign: Math.floor(v / 30), h: ((Math.floor(v / 30) - vl + 12) % 12) + 1 });
    const sah = [
      mkS('पुण्य सहम', day ? n360(q.Moon.lon - q.Sun.lon + asc) : n360(q.Sun.lon - q.Moon.lon + asc)),
      mkS('विवाह सहम', day ? pos('Venus', 'Saturn') : pos('Venus', 'Saturn', 1)),
      mkS('पुत्र सहम', day ? pos('Jupiter', 'Moon') : pos('Jupiter', 'Moon', 1)),
      mkS('कर्म सहम', day ? pos('Mars', 'Mercury') : pos('Mars', 'Mercury', 1))
    ];
    return { t, vi, kv, vl, day, muntha, mh, five, best, S, md, sah, age };
  }
  function html(k, inp, u) {
    const now = Date.now(), b = Date.UTC(inp.y, inp.m - 1, inp.d, 0, 0) + (inp.hh * 60 + inp.mm - inp.tz * 60) * 60000;
    let age = Math.max(0, Math.floor((now - b) / (365.2422 * 86400000)));
    let R = calc(k, inp, age + 1); const R0 = calc(k, inp, age); /* चल रहा वर्ष: आयु 'age' पूर्ण; उसका प्रवेश R0 */
    R = (R0.t <= now && now < R.t) ? R0 : R;
    const tz = inp.tz, good = [1, 2, 3, 5, 9, 10, 11].includes(R.mh), nxt = calc(k, inp, R.age + 1);
    const bs = R.S[R.best[1]];
    let h = `<h4 class="sm-h4">🗓️ ताजिक वर्षफल — आयु ${R.age} वर्ष पूर्ण (${R.age + 1}वाँ वर्ष)</h4>`;
    h += `<p class="sm-note">वर्ष-प्रवेश (सूर्य अपनी जन्म-राशि-अंश पर लौटता है): <b>${fmt(R.t, tz)}</b> से <b>${fmt(nxt.t, tz)}</b> तक • वर्ष-लग्न: <b>${SG[R.vl]}</b> • ${R.day ? 'दिन' : 'रात्रि'} का प्रवेश।</p>`;
    h += `<div class="sm-card" style="margin:8px 0;padding:10px 12px;border:1px solid #e8d3a6;border-radius:12px;background:#fffaf0"><b>🎯 मुंथा: ${SG[R.muntha]} — वर्ष-कुंडली के ${R.mh}वें भाव में</b><div style="font-size:13.5px;line-height:1.55;margin-top:4px">इस वर्ष ध्यान का मुख्य विषय: <b>${HM[R.mh]}</b>। ${good ? 'मुंथा शुभ भाव में है — इस क्षेत्र में प्रगति व सहयोग के अवसर।' : 'मुंथा इस भाव में परिश्रम माँगता है — इस क्षेत्र में धैर्य, योजना व सावधानी रखें; उपाय व नियम-पालन से राहत मिलती है।'}</div></div>`;
    h += `<div class="sm-card" style="margin:8px 0;padding:10px 12px;border:1px solid #e8d3a6;border-radius:12px;background:#fffaf0"><b>👑 वर्षेश: ${NM[R.best[1]]}</b> (${R.best[0]}) — वर्ष-कुंडली के ${R.kv.planets[R.best[1]].house}वें भाव में, षड्बल ${bs.ratio.toFixed(2)}×<div style="font-size:13.5px;line-height:1.55;margin-top:4px">पाँच अधिकारी: ${R.five.map(x => x[0] + ' ' + NM[x[1]]).join(' • ')}। इनमें जो लग्न को देखता हो व बलवान हो, वही वर्षेश माना जाता है। ${bs.ratio >= 1 ? 'वर्षेश बलवान है — वर्ष के कार्यों में सफलता व स्थिरता के संकेत।' : 'वर्षेश अपेक्षाकृत कम बली है — फल मध्यम; इसके जप-दान से बल मिलता है।'}</div></div>`;
    h += `<table class="nv-t"><tr><th>मुद्दा दशा</th><th>से</th><th>तक</th></tr>${R.md.map(d => `<tr><td><b>${NM[d.p]}</b>${d.from <= now && now < d.to ? ' ◀ अभी' : ''}</td><td>${fd(d.from, tz)}</td><td>${fd(d.to, tz)}</td></tr>`).join('')}</table>`;
    h += `<p class="sm-note">मुद्दा दशा में वर्ष के 360 दिन विंशोत्तरी अनुपात से बँटते हैं; जिस ग्रह की दशा चल रही हो, उसके भाव-विषय सक्रिय रहते हैं।</p>`;
    h += `<table class="nv-t"><tr><th>सहम</th><th>राशि</th><th>भाव</th></tr>${R.sah.map(s => `<tr><td><b>${s.nm}</b></td><td>${SG[s.sign]}</td><td>${s.h}वाँ (${HM[s.h]})</td></tr>`).join('')}</table>`;
    h += `<p class="sm-note" style="font-size:12px">सहम (संवेदनशील बिंदु) में पुण्य, विवाह, पुत्र व कर्म दिए गए हैं; सूत्र ताजिक परंपरा के सामान्य रूप पर आधारित हैं, परंपरा भेद संभव है।</p>`;
    return h;
  }
  return { calc, html, solarReturn };
})();
if (typeof module !== 'undefined') module.exports = TAJ;
