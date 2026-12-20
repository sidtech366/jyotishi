/* अनुभव-सूत्र: जीवनसाथी, संतान-उपचार, विलंब-विवाह, ग्रह-स्वभाव, राहु-केतु युति, ग्रह-कर्म, भाव-स्वामी — सौम्य भाषा */
const ANU = (() => {
  const NM = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const P9 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const HD = ['', 'स्वभाव व शरीर', 'धन व परिवार', 'साहस व भाई-बहन', 'घर, माता व सुख', 'संतान व विद्या', 'कर्ज़-रोग-शत्रु', 'जीवनसाथी व साझेदारी', 'आयु व गुप्त विषय', 'भाग्य व पिता', 'कर्म व करियर', 'लाभ व मित्र', 'खर्च व विदेश'];
  const lordOf = (k, h) => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12];
  const hs = (k, p) => k.planets[p].house;
  const WEAK = { Sun: 'सुबह उठना व दिनचर्या में ढिलाई, आत्मबल में उतार-चढ़ाव', Moon: 'भावुकता अधिक, छोटी बातों में मन भर आना', Mars: 'गुस्सा भीतर दबता है, साहस दिखाने में झिझक', Mercury: 'बात मन में रह जाती है, खुलकर कह नहीं पाते', Jupiter: 'सलाह कम मानना या दूसरों की सलाह कम मिलना', Venus: 'सुख-साधन होते हुए भी संतोष कम, सजावट फीकी लगना', Saturn: 'ईमानदारी के बाद भी न्याय/फल देर से मिलना', Rahu: 'शॉर्टकट व उलझनों में फँस जाना', Ketu: 'मन में बिना कारण विरक्ति का भाव' };
  const STRONG = { Sun: 'लोग आपके निर्णय व समय का इंतज़ार करते हैं', Moon: 'मन शांत, तनाव में भी नींद आ जाती है', Mars: 'क्रोध को शक्ति बनाकर काम निकाल लेते हैं', Mercury: 'आपकी बात आसानी से मान ली जाती है', Jupiter: 'बिना बोले भी लोग आपका मान करते हैं', Venus: 'साधारण वेश में भी आकर्षण व चमक', Saturn: 'फल देर से, पर न्याय अवश्य मिलता है', Rahu: 'नए रास्तों/शॉर्टकट से आगे बढ़ने की क्षमता', Ketu: 'मोह से स्वयं ऊपर उठ जाते हैं' };
  const ROLE = [['Saturn', 'बिना फल की चिंता कर्म करने वाला', [10]], ['Jupiter', 'ज्ञान बाँटने वाला', [9, 5]], ['Mars', 'मेहनत से न डरने वाला', [3, 6]], ['Mercury', 'चतुराई से जीतने वाला', [2, 10]], ['Venus', 'सुख-मोह में रमने वाला', [7, 12]], ['Moon', 'कल्पना में जीने वाला', [4, 12]], ['Sun', 'स्वाभिमान/अहं वाला', [1, 10]], ['Rahu', 'धोखा या भ्रम से गुज़रने वाला', [6, 8, 12]], ['Ketu', 'मोक्ष खोजने वाला', [8, 12]]];
  const RAHU_H = { 1: 'खुद से असंतोष — "जैसा हूँ वैसा नहीं, और बनना है"', 4: 'घर, वाहन व माता का सुख होते हुए भी मन अशांत', 7: 'साथी में कमी दिखती है, दूसरों में अधिक आकर्षण — तुलना से बचें', 10: 'काम है पर संतुष्टि नहीं, हमेशा बड़ा पद चाहिए', 12: 'जो है वह नहीं चाहिए, जो चाहिए वह नहीं है' };
  const RAHU_C = { Saturn: 'मेहनत का नशा (कार्य-व्यसन)', Venus: 'ऐश-आराम व दिखावे का नशा', Mars: 'गुस्से व जोश का नशा', Sun: 'मान-पद की तीव्र भूख', Moon: 'मन में बेचैनी व कल्पनाओं की उलझन', Mercury: 'अति-चतुराई व अति-सोच', Jupiter: 'लीक से हटकर सोच, ज्ञान का अहंकार संभव' };
  const KETU_C = { Moon: 'रिश्तों व भावनाओं से मोह कम', Jupiter: 'धर्म का दिखावा नहीं, सीधा वैराग्य', Venus: 'सुख-भोग से विरक्ति या गहरा त्याग', Sun: 'मान-सम्मान की चाह कम', Mars: 'क्रोध अचानक व तीव्र, पर टिकता नहीं', Mercury: 'कम बोलना, भीतर की समझ गहरी', Saturn: 'वैराग्य व कठोर साधना की प्रवृत्ति' };
  const VCL = { Rahu: 'कपड़े जल्दी घिसते/फटते हैं, दिखावटीपन या अलग हटकर वेश', Jupiter: 'वेश-भूषा उत्तम, सबको अच्छी लगने वाली; पीला रंग शुभ', Saturn: 'कपड़े जल्दी मैले, सादा लुक; काले/गहरे रंग प्रिय', Mars: 'स्पोर्टी, जोशीला व दबंग पहनावा', Moon: 'आरामदायक वस्त्र, बार-बार बदलना; कभी-कभी कपड़े खो जाना', Mercury: 'नक्काशीदार, कलात्मक व छपाई वाले कपड़े पसंद' };

  function house(k, u, h, H, PL) {
    const q = k.planets, X = [], occ = P9.filter(p => q[p].house === h);
    if (h === 7) {
      const L7 = lordOf(k, 7), has = (...a) => a.every(p => q[p].house === 7), t = [];
      if (has('Jupiter')) t.push('गुरु 7वें में — जीवनसाथी लक्ष्मी-स्वरूप, भाग्य सँवारने वाला');
      if (hs(k, L7) === 4) t.push('सप्तमेश 4थे में — जीवनसाथी सुंदर, संस्कारी व घर सँभालने वाला');
      if (has('Venus', 'Mercury')) t.push('शुक्र-बुध 7वें में — जीवनसाथी पढ़ा-लिखा व अच्छे परिवार से');
      if (has('Moon')) t.push('चंद्र 7वें में — जीवनसाथी सुंदर, शांत व देखभाल करने वाला');
      if (has('Saturn', 'Rahu')) t.push('शनि-राहु 7वें में — विचारों में टकराव की संभावना; संयम व खुला संवाद ज़रूरी');
      if (has('Mars', 'Ketu')) t.push('मंगल-केतु 7वें में — जीवनसाथी में ज़िद/तेज़ मिज़ाज; धैर्य से निभता है');
      if ([6, 8, 12].includes(hs(k, L7))) t.push(`सप्तमेश ${hs(k, L7)}वें में — जीवनसाथी के स्वास्थ्य व खर्च पर ध्यान रखें`);
      if (has('Sun', 'Mars')) t.push('सूर्य-मंगल 7वें में — अहं व अविश्वास से बचें, पारदर्शिता रखें');
      if (t.length) X.push('💑 <b>जीवनसाथी योग</b>: ' + t.join(' • '));
      if (!occ.length) X.push(`🔎 7वाँ भाव खाली है — जीवनसाथी का स्वरूप सप्तमेश ${NM[L7]} के भाव (${hs(k, L7)}वाँ: ${HD[hs(k, L7)]}) से देखा जाता है।`);
      X.push(`🔎 शुक्र ${hs(k, 'Venus')}वें भाव (${HD[hs(k, 'Venus')]}) में है — जीवनसाथी की रुचि/परिवेश इसी विषय से जुड़ा मिलता है।`);
      /* विवाह में देरी */
      const sat = hs(k, 'Saturn'), late = [];
      if (sat === 7) late.push('शनि 7वें में'); else if ([1, 5, 10].includes(sat)) late.push('शनि की दृष्टि 7वें पर');
      if (sat === hs(k, L7) && L7 !== 'Saturn') late.push('सप्तमेश के साथ शनि');
      if (q.Saturn.retro) late.push('शनि वक्री');
      if (late.length >= 2) X.push(`⏳ <b>विवाह में देरी का संकेत</b> (${late.join(', ')}) — प्रायः 28–34 की आयु के आसपास; ऐसा विवाह परिपक्व व टिकाऊ होता है। जल्दबाज़ी में निर्णय न लें।`);
      else if (late.length === 1) X.push(`⏳ ${late[0]} — विवाह में थोड़ा विलंब संभव, पर रिश्ता स्थिर रहता है।`);
      /* संबंधों में आकर्षण — सौम्य */
      const ind = [];
      if (q.Venus.house === q.Mars.house) ind.push('शुक्र-मंगल युति'); if (q.Venus.house === q.Rahu.house) ind.push('शुक्र-राहु युति');
      if ([5, 8, 12].includes(hs(k, L7))) ind.push(`सप्तमेश ${hs(k, L7)}वें में`); if ([2, 7, 8, 12].includes(hs(k, 'Rahu'))) ind.push('राहु का 2/7/8/12 से संबंध');
      if ([2, 5, 8, 11].includes((k.lagnaSign + 6) % 12)) ind.push('सप्तम द्विस्वभाव राशि');
      if (ind.length >= 2) X.push(`💗 संबंधों में आकर्षण तीव्र रहता है (${ind.join(', ')}) — मर्यादा, स्पष्टता व ईमानदारी रखने से जीवन सुखी रहता है।`);
    }
    if (h === 5) {
      const ind = [], L5 = lordOf(k, 5), jh = hs(k, 'Jupiter'), jasp = jh === 5 || [5, 7, 9].includes(((5 - jh + 12) % 12) + 1);
      if (H.sc >= 60) ind.push('5वाँ भाव मजबूत'); if (jasp) ind.push('गुरु का 5वें से संबंध/दृष्टि'); if (hs(k, L5) === 11) ind.push('पंचमेश 11वें में');
      if (PL.Moon.s >= 55 && H.sc >= 50) ind.push('चंद्र बलवान व 5वाँ शुभ');
      const now = new Date(), MD = k.dasha.list.find(d => d.start <= now && d.end > now); if (MD && MD.lord === 'Jupiter') ind.push('अभी गुरु की महादशा');
      const dl = [hs(k, 'Saturn') === 5 && 'शनि', hs(k, 'Rahu') === 5 && 'राहु'].filter(Boolean);
      if (ind.length || dl.length) X.push(`🍼 <b>संतान-सुख व चिकित्सा-सहायता (जैसे IVF) के संकेत</b>: ${ind.length ? '✅ ' + ind.join(' • ') + ' — सफलता के योग मज़बूत।' : ''} ${dl.length ? `⏳ 5वें में ${dl.join('/')} — देरी संभव, 1–2 प्रयास के बाद सफलता के संकेत; धैर्य रखें।` : ''} शुभ समय: गुरु/चंद्र की दशा-अंतर्दशा, गुरुवार, जब गोचर में गुरु 5वें को देखे। <i>चिकित्सक की सलाह सर्वोपरि है; ज्योतिष केवल समय-संकेत देता है।</i>`);
    }
    return X;
  }

  function html(k, u, PL) {
    const q = k.planets; let h = '';
    /* 1) ग्रह कमज़ोर/मजबूत हो तो */
    const rows = P9.filter(p => PL[p] && (PL[p].s >= 62 || PL[p].s <= 40)).map(p => { const s = PL[p].s >= 62; return `<tr><td><b>${NM[p]}</b> ${PL[p].s}%</td><td>${s ? '💪 मजबूत' : '⚠️ कमज़ोर'}</td><td>${s ? STRONG[p] : WEAK[p]}</td></tr>`; }).join('');
    if (rows) h += `<h4 class="sm-h4">🔬 ग्रह-स्वभाव — बल का रोज़मर्रा का असर</h4><div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>बल</th><th>व्यवहार में</th></tr>${rows}</table></div>`;
    /* 2) कर्म और ग्रह */
    const rl = ROLE.map(([p, t, hh]) => { const act = hh.filter(x => q[p].house === x || lordOf(k, x) === p); return `<tr><td>${t}</td><td><b>${NM[p]}</b></td><td>${act.length ? '✅ ' + act.map(x => x + 'वाँ').join(', ') : '—'}</td></tr>`; }).join('');
    h += `<h4 class="sm-h4">🧭 कर्म और ग्रह — आपका स्वभाव किस ग्रह से</h4><div class="tlw"><table class="nv-t"><tr><th>स्वभाव</th><th>ग्रह</th><th>आपकी कुंडली में सक्रिय भाव</th></tr>${rl}</table></div><p class="sm-note">✅ वाले ग्रह के भाव में बैठने या उसके स्वामी होने पर वह स्वभाव आपमें अधिक उभरता है।</p>`;
    /* 3) राहु–केतु */
    const L = [];
    if (RAHU_H[q.Rahu.house]) L.push(`🌀 <b>राहु ${q.Rahu.house}वें भाव में</b>: ${RAHU_H[q.Rahu.house]}। उपाय: संतोष का अभ्यास, शिव-उपासना; केतु का वैराग्य सहारा देता है।`);
    P9.filter(p => p !== 'Rahu' && p !== 'Ketu' && q[p].house === q.Rahu.house).forEach(p => RAHU_C[p] && L.push(`🌀 राहु + ${NM[p]}: ${RAHU_C[p]}`));
    P9.filter(p => p !== 'Rahu' && p !== 'Ketu' && q[p].house === q.Ketu.house).forEach(p => KETU_C[p] && L.push(`🌑 केतु + ${NM[p]}: ${KETU_C[p]}`));
    if (q.Mars.house === q.Venus.house) L.push(`🔥 शुक्र + मंगल युति (${q.Venus.house}वाँ भाव): आकर्षण व जोश प्रबल; 7वें में हो तो प्रेम-विवाह की संभावना बढ़ती है।`);
    if ([2, 5, 9, 11].includes(q.Jupiter.house)) L.push(`🟡 गुरु ${q.Jupiter.house}वें में: धन-संबंधी ज़िम्मेदारियाँ स्वयं निभ जाती हैं, कृपा बनी रहती है।`);
    if (q.Mars.house === 4) L.push('🏠 मंगल 4थे में: घर में बेचैनी/गर्मी, बाहर प्रभाव व नाम — घर में शांति के लिए वाणी पर संयम रखें।');
    if (q.Mercury.retro) L.push('🧠 बुध वक्री: निर्णय से पहले दो बार सोचते हैं, बोलने से पहले एक बार; धोखा कम खाते हैं, पुरानी बातें बार-बार लौटती हैं।');
    const by = {}; P9.forEach(p => (by[q[p].house] = by[q[p].house] || []).push(p));
    Object.keys(by).filter(x => by[x].length >= 3).forEach(x => L.push(`🔱 ${x}वें भाव में ${by[x].length} ग्रह (${by[x].map(p => NM[p]).join(', ')}): ${HD[x]} में ऊर्जा तिगुनी — बड़ा योग बन सकता है, पर इस क्षेत्र में खींचतान भी रहती है; संतुलन रखें।`));
    const v = P9.filter(p => ['Rahu', 'Jupiter', 'Saturn', 'Mars', 'Moon', 'Mercury'].includes(p) && q[p].house === q.Venus.house);
    if (v.length) L.push(`👗 शुक्र के साथ ${v.map(p => NM[p]).join(', ')}: ${v.map(p => VCL[p]).join('; ')}।`);
    /* भाव-स्वामी 6/8/12 में */
    const bad = []; for (let x = 1; x <= 12; x++) { if ([6, 8, 12].includes(x)) continue; const l = lordOf(k, x), hh = q[l].house; if ([6, 8, 12].includes(hh) && q[l].dignity !== 'Exalted' && q[l].dignity !== 'Own') bad.push(`${x}वाँ (${HD[x]}) — स्वामी ${NM[l]} ${hh}वें में`); }
    if (bad.length) L.push(`🧩 जिस भाव का स्वामी 6/8/12 में हो, उस विषय में अतिरिक्त प्रयास व सावधानी चाहिए: ${bad.join('; ')}।`);
    const now = new Date(), MD = k.dasha.list.find(d => d.start <= now && d.end > now);
    if (MD && PL[MD.lord]) L.push(`👑 चल रही महादशा के स्वामी ${NM[MD.lord]} ${PL[MD.lord].s >= 60 ? 'बलवान हैं — दशा अच्छा फल देगी' : PL[MD.lord].s <= 40 ? 'कमज़ोर हैं — दशा में उपाय, जप-दान का सहारा लें' : 'मध्यम बली हैं — दशा मिश्रित फल देगी'}।`);
    if (L.length) h += `<h4 class="sm-h4">📌 अनुभव-सूत्र — आपकी कुंडली पर लागू</h4>${L.map(x => `<p class="sm-note" style="font-size:13.5px;line-height:1.6">${x}</p>`).join('')}`;
    h += deepHtml(k, u, PL);
    return h;
  }

  /* ---------- सुप्रीम (प्रीमियम) — गहन पारंपरिक सूत्र ---------- */
  const REL = { Sun: 'पिता', Moon: 'माता', Mars: 'भाई', Mercury: 'मामा/बहन', Jupiter: 'दादा/गुरु', Venus: 'जीवनसाथी', Saturn: 'चाचा/ताऊ' };
  const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
  function deep(k, u, PL) {
    const q = k.planets, L = [];
    [['Sun', 9, 'पिता'], ['Moon', 4, 'माता'], ['Mars', 3, 'भाई'], ['Mercury', 3, 'मामा']].forEach(([p, n, r]) => {
      const sg = (q[p].sign + n - 1) % 12, oc = P9.filter(x => x !== p && q[x].sign === sg);
      if (!oc.length) return;
      const bad = oc.filter(x => !BEN.includes(x)), good = oc.filter(x => BEN.includes(x));
      L.push(`🔱 ${NM[p]} से ${n}वें स्थान (${r} का कारक-स्थान) में ${oc.map(x => NM[x]).join(', ')} — ${bad.length && !good.length ? r + '-पक्ष से सहयोग में कमी या कष्ट के क्षण संभव; उस पक्ष की सेवा/सम्मान बढ़ाएँ' : good.length && !bad.length ? r + '-पक्ष से शुभ फल व सहयोग' : r + '-पक्ष का फल मिश्रित'}।`);
    });
    if (q.Saturn.house === 1 && q.Moon.house === 6 && q.Mars.house === 10) L.push('🔱 शनि लग्न में, चंद्र 6वें में, मंगल 10वें में — पिता के स्वास्थ्य या संघर्ष का परंपरागत संकेत; पिता की सेवा, शनिवार दान व नियमित जाँच लाभकारी।');
    if (q.Mercury.house === 3) L.push('💳 बुध 3रे में — कमाई के बाद भी देनदारी/उधार का दबाव रह सकता है; आय का निश्चित हिस्सा पहले बचत व ऋण-चुकौती में रखें।');
    if (q.Rahu.house === 9) L.push('🔇 राहु 9वें में — गुरु/पिता से मार्गदर्शन मौन या कम मिलता है; अपने विवेक व किसी योग्य गुरु का सहारा लें।');
    if (u && u.g === 'F' && u.inp) {
      const d = new Date(Date.UTC(u.inp.y, u.inp.m - 1, u.inp.d)).getUTCDay(), td = (Math.floor(((q.Moon.lon - q.Sun.lon + 360) % 360) / 12) % 15) + 1;
      if ([0, 2, 6].includes(d) && [1, 2, 8].includes(q.Moon.nak) && [6, 8, 14].includes(td)) L.push('🔱 कन्या-जन्म का विशेष परंपरागत योग (रवि/मंगल/शनिवार + भरणी/कृत्तिका/आश्लेषा + षष्ठी/अष्टमी/चतुर्दशी) — माता या कुल-पक्ष में असहजता का संकेत माना गया है; शांति-पूजा व दान से शमन।');
    }
    P9.filter(p => REL[p] && PL[p] && PL[p].s <= 40).sort((a, b) => PL[a].s - PL[b].s).slice(0, 2).forEach(p => L.push(`🕯️ कमज़ोर ग्रह ${NM[p]} (${PL[p].s}%) — ${REL[p]} से जुड़े स्वास्थ्य/कष्ट का प्रसंग जीवन में आ सकता है। परंपरा के अनुसार ऐसे समय में अंतिम संस्कार या शोक-सभा से लौटकर स्नान करें, ${NM[p]} का जप-दान करें और ${REL[p]}-पक्ष की देखभाल व मेल-जोल समय रहते बढ़ाएँ।`));
    return L;
  }
  function deepHtml(k, u, PL) {
    const hd = '<h4 class="sm-h4">🔐 सुप्रीम — गहन पारंपरिक सूत्र</h4>';
    const lock = `<div class="sup-lock">${hd}<p class="sm-note">पिता-माता-भाई-मामा के कारक स्थान, पिता/माता-पक्ष के कष्ट-संकेत, कमज़ोर ग्रह के संबंधी व उपाय जैसे गहन सूत्र।</p><p>${typeof lockChip === 'function' ? lockChip('गहन पारंपरिक सूत्र') : '🔒 सुप्रीम'}</p></div>`;
    const L = deep(k, u, PL);
    const full = `<div class="sup-only">${hd}${L.length ? L.map(x => `<p class="sm-note" style="font-size:13.5px;line-height:1.6">${x}</p>`).join('') : '<p class="sm-note">इस कुंडली में कोई विशेष गहन सूत्र सक्रिय नहीं है।</p>'}<p class="sm-note" style="font-size:12px">ये परंपरागत सूत्र भय के लिए नहीं, सावधानी व उपाय के लिए हैं। फल ग्रह-बल, दशा व दृष्टि से बदलता है; किसी निर्णय या आरोप का आधार न बनाएँ।</p></div>`;
    return lock + full;
  }
  return { house, html, deepHtml };
})();
