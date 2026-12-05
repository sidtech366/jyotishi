/* ===== सर्व संग्रह सूत्र — कुंडली से स्वतः मिलान =====
   "ज्योतिष सर्व संग्रह" (जातक प्रकरण) के सूत्रों का संक्षिप्त भावार्थ (अपने शब्दों में) — कुंडली के
   लग्न/भाव/ग्रह देखकर जो सूत्र लागू होते हैं वही दिखते हैं। पारंपरिक संकेत हैं, अंतिम निर्णय नहीं। */
const SARV = (() => {
  const HI = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const SL = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const BEN = ['Moon', 'Mercury', 'Jupiter', 'Venus'], MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
  const KEN = [1, 4, 7, 10], TRI = [1, 5, 9], DUS = [6, 8, 12];
  const nm = p => HI[p];
  const hs = (k, p) => k.planets[p].house;
  const inH = (k, h) => ALL.filter(p => hs(k, p) === h);
  const ordn = n => ({ 1: 'लग्न', 2: 'दूसरे', 3: 'तीसरे', 4: 'चौथे', 5: 'पाँचवें', 6: 'छठे', 7: 'सातवें', 8: 'आठवें', 9: 'नौवें', 10: 'दसवें', 11: 'ग्यारहवें', 12: 'बारहवें' })[n];
  const lordOf = (k, h) => SL[(k.lagnaSign + h - 1) % 12];

  /* कारक-भाव: कौन ग्रह किस रिश्ते का कारक, और उससे गिनकर वह भाव */
  const KAR = [['Sun', 9, 'पिता'], ['Moon', 4, 'माता'], ['Mars', 3, 'भाई-बहन'], ['Mercury', 6, 'रोग, मामा व शत्रु'], ['Jupiter', 5, 'संतान'], ['Venus', 7, 'जीवनसाथी'], ['Saturn', 8, 'आयु (मृत्यु-भाव)']];
  function karak(k) {
    return KAR.map(([p, n, who]) => {
      const h = ((hs(k, p) - 1 + n - 1) % 12) + 1, at = ALL.filter(q => q !== p && hs(k, q) === h);
      const b = at.filter(q => BEN.includes(q)), m = at.filter(q => MAL.includes(q));
      const t = at.length === 0 ? 'वह स्थान खाली — सामान्य फल' : (b.length >= m.length && b.length ? 'शुभ ग्रह पड़ने से ' + who + ' संबंधी फल अच्छा' : m.length > b.length ? 'पाप ग्रह पड़ने से ' + who + ' संबंधी फल कमज़ोर / सावधानी' : 'मिश्रित');
      return { p, n, who, h, at, t, tone: m.length > b.length ? 'bad' : b.length ? 'good' : '' };
    });
  }

  /* भाव-फल: भावेश की स्थिति */
  const BH = {
    1: 'व्यक्तित्व व शरीर', 2: 'धन', 3: 'भाई-बहन', 4: 'माता व सुख', 5: 'संतान', 6: 'शत्रु-रोग', 7: 'जीवनसाथी', 8: 'आयु-रुकावटें', 9: 'धर्म-भाग्य', 10: 'कर्म-पिता-मान', 11: 'लाभ', 12: 'व्यय'
  };
  function bhesh(k) {
    const o = [], L = lordOf(k, 1), lh = hs(k, L);
    const add = (h, tone, tx) => o.push({ h, tone, tx });
    const g = n => { const p = lordOf(k, n); return { p, h: hs(k, p) }; };
    let x = g(2); add(2, KEN.includes(x.h) ? 'good' : [3, 6, 8, 12].includes(x.h) ? 'bad' : '', `धनेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (KEN.includes(x.h) ? 'केंद्र में होने से धन-सुख मज़बूत' : [3, 6, 8, 12].includes(x.h) ? 'यहाँ धन-लाभ में रुकावट/देरी का संकेत' : 'मध्यम फल'));
    x = g(3); add(3, [1, 4, 6, 7, 10].includes(x.h) ? 'good' : [3, 8, 12].includes(x.h) ? 'bad' : '', `तृतीयेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + ([1, 4, 6, 7, 10].includes(x.h) ? 'भाई-बहन का सुख' : [3, 8, 12].includes(x.h) ? 'भाई-बहन के सुख में कमी' : 'सामान्य'));
    x = g(4); { const ken = KEN.includes(x.h), free = KEN.every(h => !inH(k, h).some(q => MAL.includes(q) && q !== x.p)); add(4, ken && free ? 'good' : '', `सुखेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (ken && free ? 'केंद्र में और केंद्र पाप-ग्रह से मुक्त: माता व गृह-सुख उत्तम' : ken ? 'केंद्र में, पर केंद्र में पाप ग्रह होने से सुख मिश्रित' : 'सामान्य')); }
    x = g(5); add(5, DUS.includes(x.h) ? 'bad' : 'good', `पंचमेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (DUS.includes(x.h) ? 'संतान-सुख में बाधा/देरी का संकेत' : 'संतान-सुख प्राप्त होने का संकेत') + (x.h === 7 ? '; सप्तम में होने से गर्भ संबंधी विशेष सावधानी' : ''));
    x = g(6); add(6, x.h === 1 || DUS.includes(x.h) ? 'good' : KEN.includes(x.h) ? '' : '', `षष्ठेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (x.h === 1 ? 'शत्रुओं को जीतने वाला' : DUS.includes(x.h) ? 'शत्रु स्वयं कमज़ोर पड़ते हैं' : KEN.includes(x.h) ? 'शत्रु-भय बना रह सकता है' : 'सामान्य'));
    x = g(7); add(7, KEN.includes(x.h) || [2, 3].includes(x.h) ? 'good' : '', `सप्तमेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (KEN.includes(x.h) ? 'केंद्र में: जीवनसाथी का सुख, धन व भाई का सहयोग' : [2, 3].includes(x.h) ? 'धन/पराक्रम भाव में: दांपत्य-सुख अच्छा' : 'दांपत्य में कुछ देरी/परिश्रम'));
    x = g(9); add(9, x.h === 9 || KEN.includes(x.h) ? 'good' : 'bad', `भाग्येश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (x.h === 9 || KEN.includes(x.h) ? 'धर्म-भाग्य बलवान' : 'भाग्य में अतिरिक्त परिश्रम'));
    x = g(10); add(10, x.h === 1 ? 'good' : '', `कर्मेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (x.h === 1 ? 'राज-समान आचरण, पिता का सुख, धन-लक्ष्मी' : 'कर्म-क्षेत्र का सामान्य फल'));
    x = g(11); add(11, x.h === 1 || KEN.includes(x.h) ? 'good' : DUS.includes(x.h) ? 'bad' : '', `लाभेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (x.h === 1 || KEN.includes(x.h) ? 'प्रतिदिन लाभ बढ़ने वाला' : DUS.includes(x.h) ? 'लाभ में कमी/हानि का संकेत' : 'सामान्य लाभ'));
    x = g(12); add(12, DUS.includes(x.h) ? 'good' : KEN.includes(x.h) || [3, 11].includes(x.h) ? 'bad' : '', `व्ययेश ${nm(x.p)} ${ordn(x.h)} भाव में — ` + (DUS.includes(x.h) ? 'खर्च सार्थक, सुख पूर्ण' : KEN.includes(x.h) || [3, 11].includes(x.h) ? 'आर्थिक तंगी/खर्च का दबाव' : 'सामान्य'));
    const mo = hs(k, 'Moon'), emp = !ALL.filter(q => !['Sun', 'Moon', 'Rahu', 'Ketu'].includes(q)).some(q => [2, 12].includes(((hs(k, q) - mo + 12) % 12) + 1));
    if (emp) { const jp = [1, 5, 7, 9].includes(((hs(k, 'Jupiter') - mo + 12) % 12) + 1); o.push({ h: 0, tone: jp ? '' : 'bad', tx: 'चंद्रमा से 2रे व 12वें में कोई ग्रह नहीं (अकेला चंद्र)' + (jp ? ' — पर गुरु की दृष्टि/युति से यह दरिद्र-योग भंग होता है' : ' — सूत्र के अनुसार आर्थिक संघर्ष का योग; गुरु-दृष्टि हो तो भंग') }); }
    if (lh === 8 || false) o.push({ h: 1, tone: 'bad', tx: `लग्नेश ${nm(L)} अष्टम में — स्वास्थ्य/जीवन-ऊर्जा की सावधानी` });
    return o;
  }

  /* विशेष योग */
  function yogas(k) {
    const o = [], P = k.planets, c = (fn) => ALL.filter(fn);
    const ex = c(p => P[p].dignity === 'uchch'), ow = c(p => P[p].dignity === 'swa'), ne = c(p => P[p].dignity === 'neech'), cb = c(p => P[p].combust);
    if (ex.length >= 3) o.push(['good', `तीन ग्रह उच्च के (${ex.map(nm).join(', ')}) — सूत्र: राजा के समान प्रभाव`]);
    if (ow.length >= 3) o.push(['good', `तीन ग्रह स्वराशि में (${ow.map(nm).join(', ')}) — सूत्र: मंत्री-समान पद/सामर्थ्य`]);
    if (ne.length >= 3) o.push(['bad', `तीन ग्रह नीच के — सूत्र: दूसरों की सेवा/अधीनता का योग; उपाय व परिश्रम से बदलाव संभव`]);
    if (cb.length >= 3) o.push(['bad', `तीन ग्रह अस्त — सूत्र: निर्णय-क्षमता पर असर; सलाह लेकर चलें`]);
    const v = hs(k, 'Venus') === 1 || hs(k, 'Mercury') === 1;
    if (v && KEN.includes(hs(k, 'Jupiter')) && hs(k, 'Mars') === 10) o.push(['good', 'लग्न में शुक्र/बुध, केंद्र में गुरु और दसवें में मंगल — सूत्र: कुल-दीपक योग']);
    if (!v && !KEN.includes(hs(k, 'Jupiter')) && hs(k, 'Mars') !== 10 && false) o.push(['', '']);
    const j = hs(k, 'Jupiter');
    if (KEN.includes(j) && inH(k, j).length === 1) o.push(['good', `गुरु ${ordn(j)} (केंद्र) भाव में अकेले — सूत्र: सिंह अकेले ही सैकड़ों हाथियों को हरा देता है, गुरु अनेक दोष शांत कर देते हैं`]);
    const mo = hs(k, 'Moon');
    if (mo === 5 || ((mo - 1 - ((hs(k, 'Moon') - 5 + 12) % 12) + 12) % 12) === 0) { }
    if (hs(k, 'Moon') === 5 && TRI.includes(j) && [5, 6, 10].includes(hs(k, 'Mars'))) o.push(['good', 'चंद्र पाँचवें, गुरु त्रिकोण में और मंगल 5/6/10 में — सूत्र: पूर्ण (दीर्घ) आयु का योग']);
    const ar = k.lagnaSign;
    if (hs(k, 'Mars') === 12) o.push(['bad', 'मंगल बारहवें — सूत्र: बाएँ नेत्र की सावधानी']);
    if (hs(k, 'Sun') === 12 || hs(k, 'Rahu') === 12) o.push(['bad', 'सूर्य/राहु बारहवें — सूत्र: दाएँ नेत्र की सावधानी']);
    const bad7 = ['Sun', 'Mars', 'Rahu', 'Saturn'].filter(p => [2, 4, 5, 7, 8, 9, 12].includes(hs(k, p)));
    if (bad7.length >= 2) o.push(['bad', `${bad7.map(nm).join(', ')} — धन/अन्न-संचय वाले भावों (2,4,5,7,8,9,12) में एक से अधिक पाप ग्रह: सूत्र के अनुसार धन-हानि की प्रवृत्ति; बचत व बीमा से संतुलन करें`]);
    const upa = ['Mars', 'Rahu', 'Ketu', 'Saturn'].filter(p => [3, 6, 10, 11].includes(hs(k, p)));
    if (upa.length) o.push(['good', `${upa.map(nm).join(', ')} उपचय भाव (3/6/10/11) में — सूत्र: पाप ग्रह यहाँ शुभ फल देते हैं; समय के साथ उन्नति`]);
    if (ow.length === 0 && ex.length === 0 && false) o.push(['', '']);
    return o;
  }

  /* स्त्री-कुंडली फल: ग्रह × भाव (सर्व संग्रह) */
  const ST = {
    1: { Sun: ['bad', 'लग्न में सूर्य+मंगल साथ हों तो वैवाहिक जीवन पर कठिन योग (पारंपरिक: वैधव्य-संकेत)'], Mars: ['bad', 'लग्न में मंगल (सूर्य के साथ हो तो कठिन योग) — वैवाहिक जीवन में सावधानी'], Rahu: ['bad', 'संतान-सुख में बाधा का संकेत'], Ketu: ['bad', 'संतान-सुख में बाधा का संकेत'], Saturn: ['bad', 'आर्थिक संघर्ष / तंगी का संकेत'], Venus: ['good', 'सदाचारिणी, सौम्य स्वभाव'], Mercury: ['good', 'सदाचारिणी, सौम्य स्वभाव'], Jupiter: ['good', 'सदाचारिणी; केंद्र/त्रिकोण में शुभ दृष्टि हो तो दुष्ट ग्रहों का असर घटता है'], Moon: ['', 'आयु-ऊर्जा/स्वास्थ्य पर ध्यान रखें'] },
    2: { Sun: ['bad', 'धन की तंगी व मन की चिंता'], Saturn: ['bad', 'धन की तंगी व मन की चिंता'], Rahu: ['bad', 'धन की तंगी व मन की चिंता'], Ketu: ['bad', 'धन की तंगी व मन की चिंता'], Mars: ['bad', 'धन की तंगी व मन की चिंता'], Jupiter: ['good', 'सौभाग्यवती व धनवती'], Mercury: ['good', 'सौभाग्यवती व धनवती'], Venus: ['good', 'सौभाग्यवती व धनवती'], Moon: ['good', 'संतान-सुख (पुत्रवती)'] },
    3: { Venus: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Moon: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Mars: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Jupiter: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Sun: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Mercury: ['good', 'पतिव्रता, संतानवती व धन-संपन्न'], Saturn: ['good', 'विशेष धन-लाभ'], Rahu: ['good', 'शरीर पुष्ट'], Ketu: ['good', 'शरीर पुष्ट'] },
    4: { Mars: ['bad', 'दुग्ध/पोषण-शक्ति में कमी'], Sun: ['bad', 'दुग्ध/पोषण-शक्ति में कमी'], Moon: ['bad', 'सौभाग्य-शील पर असर; सोच-समझकर चलें'], Rahu: ['', 'कन्या-संतान अधिक व भूमि-धन का लाभ'], Ketu: ['', 'कन्या-संतान अधिक व भूमि-धन का लाभ'], Mercury: ['good', 'अनेक प्रकार के सुख'], Jupiter: ['good', 'अनेक प्रकार के सुख'], Venus: ['good', 'अनेक प्रकार के सुख'] },
    5: { Sun: ['bad', 'संतान से संबंधित कष्ट'], Mars: ['bad', 'संतान से संबंधित कष्ट'], Mercury: ['good', 'अनेक संतान'], Jupiter: ['good', 'अनेक संतान'], Venus: ['good', 'अनेक संतान'], Rahu: ['bad', 'संतान-हानि/चिंता का संकेत'], Ketu: ['bad', 'संतान-हानि/चिंता का संकेत'], Saturn: ['bad', 'गंभीर रोग की संभावना — स्वास्थ्य जाँच रखें'], Moon: ['', 'कन्या-संतान अधिक'] },
    6: { Saturn: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Sun: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Rahu: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Ketu: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Jupiter: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Mars: ['good', 'सदाचारिणी, पति की सेवा करने वाली'], Moon: ['bad', 'पति-सुख में कठिनाई का संकेत'], Venus: ['bad', 'आर्थिक तंगी का संकेत'], Mercury: ['bad', 'कलह-प्रवृत्ति — वाणी पर संयम'] },
    7: { Sun: ['bad', 'पति से मनमुटाव/वियोग का संकेत'], Mars: ['bad', 'मंगल-दोष: वैवाहिक जीवन में कठिनाई (पारंपरिक: बाल-वैधव्य योग)'], Saturn: ['', 'विवाह बड़ी उम्र में / देर से'], Moon: ['good', 'सुंदर स्वरूप'], Mercury: ['good', 'सौभाग्यवती'], Jupiter: ['good', 'सर्व सुख'], Venus: ['good', 'भोग-सुख वाली भाग्यवती'], Rahu: ['bad', 'सप्तम में राहु — वैवाहिक जीवन में परीक्षा'] },
    8: { Jupiter: ['bad', 'पति से कभी-कभी दूरी/वियोग'], Mercury: ['bad', 'पति से कभी-कभी दूरी/वियोग'], Sun: ['bad', 'वैवाहिक जीवन में कठिन योग'], Saturn: ['good', 'पुत्र अधिक व पति की प्रिय'] },
    9: { Mercury: ['good', 'बुद्धि धर्म-आचरण में'], Sun: ['good', 'बुद्धि धर्म-आचरण में'], Jupiter: ['good', 'बुद्धि धर्म-आचरण में'], Venus: ['good', 'बुद्धि धर्म-आचरण में'], Mars: ['bad', 'रोग की संभावना'], Saturn: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'], Moon: ['good', 'संतान-सुख'] },
    10: { Rahu: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'], Mars: ['bad', 'धन-हानि व कठिनाई'], Sun: ['', 'पाप-कर्मों में रुचि न बढ़े — संयम'], Saturn: ['', 'पाप-कर्मों में रुचि न बढ़े — संयम'], Moon: ['', 'चंचल प्रवृत्ति — मर्यादा का ध्यान'] },
    11: { Sun: ['good', 'सुपुत्रवती'], Mars: ['good', 'पुत्र की सदा अभिलाषा'], Moon: ['good', 'धनवती'], Jupiter: ['good', 'आयु-वृद्धि'], Venus: ['good', 'अनेक प्रकार से धन-लाभ'], Mercury: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'], Rahu: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'], Ketu: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'] },
    12: { Jupiter: ['bad', 'वैवाहिक जीवन में कठिनाई का संकेत'], Sun: ['bad', 'धन-हीनता'], Moon: ['', 'धन का खर्च अधिक'], Rahu: ['bad', 'मर्यादा-संबंधी सावधानी'], Ketu: ['bad', 'मर्यादा-संबंधी सावधानी'], Venus: ['good', 'साध्वी / पतिव्रता'], Mercury: ['good', 'साध्वी / पतिव्रता'], Mars: ['good', 'पुत्र-पौत्र व मित्रों का सुख'] }
  };
  function stri(k) {
    const o = [];
    for (let h = 1; h <= 12; h++) for (const p of inH(k, h)) { const r = (ST[h] || {})[p]; if (r) o.push({ h, p, tone: r[0], tx: r[1] }); }
    if (hs(k, 'Mars') === 6 && hs(k, 'Rahu') === 7 && hs(k, 'Saturn') === 8) o.push({ h: 7, p: 'Mars', tone: 'bad', tx: 'मंगल 6, राहु 7 और शनि 8 में एक साथ — पति-सुख/स्वास्थ्य के लिए कठिन संयोग (विशेष जाँच)' });
    return o;
  }

  const css = 'display:flex;gap:8px;padding:8px 10px;border-radius:10px;margin:5px 0;font-size:13.5px;line-height:1.55';
  const bg = t => t === 'good' ? '#ecfdf3;border:1px solid #bbf7d0' : t === 'bad' ? '#fff1f2;border:1px solid #fecdd3' : '#f8fafc;border:1px solid #e2e8f0';
  const ic = t => t === 'good' ? '🟢' : t === 'bad' ? '🟠' : '🔹';
  const row = (t, tx) => `<div style="${css};background:${bg(t)}"><span>${ic(t)}</span><div>${tx}</div></div>`;

  function build(k, u) {
    let h = `<div class="note" style="font-size:12.5px;margin-bottom:8px">📖 <b>ज्योतिष सर्व संग्रह</b> (जातक प्रकरण) के सूत्रों का भावार्थ — आपकी कुंडली के ग्रह-भाव देखकर जो सूत्र लागू हुए वही नीचे हैं। ये पारंपरिक संकेत हैं; दशा, दृष्टि व अन्य बलों के साथ मिलाकर ही अंतिम फल समझें। 🟢 शुभ • 🟠 सावधानी • 🔹 सामान्य</div>`;
    try {
      h += `<h4>👪 कारक-भाव (रिश्तों का फल)</h4>` + karak(k).map(r => row(r.tone, `<b>${nm(r.p)}</b> से ${r.n === 1 ? 'स्वयं का' : r.n + 'वाँ'} भाव (कुंडली का ${r.h}वाँ भाव) → ${r.who}: ${r.at.length ? r.at.map(nm).join(', ') + ' स्थित — ' : ''}${r.t}`)).join('');
    } catch (e) { console.error('SARV karak', e); }
    try { h += `<h4>🏛 भावेश की स्थिति से फल</h4>` + bhesh(k).map(r => row(r.tone, r.tx)).join(''); } catch (e) { console.error('SARV bhesh', e); }
    try { const y = yogas(k); if (y.length) h += `<h4>✨ विशेष सूत्र-योग</h4>` + y.map(r => row(r[0], r[1])).join(''); } catch (e) { console.error('SARV yoga', e); }
    if (u && u.g === 'F') {
      try { const s = stri(k); h += `<h4>👩 स्त्री-कुंडली फल (सर्व संग्रह)</h4>` + (s.length ? s.map(r => row(r.tone, `<b>${nm(r.p)}</b> ${ordn(r.h)} भाव में — ${r.tx}`)).join('') : row('', 'सूत्रों में दिए गए स्थानों पर कोई विशेष ग्रह नहीं')); } catch (e) { console.error('SARV stri', e); }
    }
    return h;
  }
  return { build, karak, bhesh, yogas, stri };
})();
