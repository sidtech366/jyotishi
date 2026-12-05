/* ============================================================
   🔭 सभी वर्ग कुंडलियाँ — D2 होरा, D3 द्रेक्काण, D4, D12, D16, D20, D24, D27, D30, D40, D45, D60
   + वर्ग-बल सार (D1, D2, D3, D7, D9, D10, D12, D16, D30, D60 में ग्रह का बल)
   हर वर्ग: चार्ट, ग्रह-स्थिति, उस विषय का भाव/स्वामी/कारक का बल और संक्षिप्त फल।
   ============================================================ */
const VARGA2 = (() => {
  const B = NAVA.B, nm = NAVA.nm, sc = NAVA.sc, dig = NAVA.dig;
  const sg = lon => Math.floor(lon / 30), dg = lon => lon % 30;
  const mov = s => s % 3 === 0, fix = s => s % 3 === 1;       /* चर / स्थिर / द्विस्वभाव */
  const odd = s => s % 2 === 0;                               /* विषम राशि (मेष, मिथुन...) */
  const eq = (parts) => lon => { const s = sg(lon), p = Math.floor(dg(lon) / (30 / parts)); return [s, p]; };
  const F = {
    d3: lon => { const [s, p] = eq(3)(lon); return (s + 4 * p) % 12; },
    d4: lon => { const [s, p] = eq(4)(lon); return (s + 3 * p) % 12; },
    d12: lon => { const [s, p] = eq(12)(lon); return (s + p) % 12; },
    d16: lon => { const [s, p] = eq(16)(lon); return ((mov(s) ? 0 : fix(s) ? 4 : 8) + p) % 12; },
    d20: lon => { const [s, p] = eq(20)(lon); return ((mov(s) ? 0 : fix(s) ? 8 : 4) + p) % 12; },
    d24: lon => { const [s, p] = eq(24)(lon); return ((odd(s) ? 4 : 3) + p) % 12; },
    d27: lon => { const [s, p] = eq(27)(lon); return ([0, 3, 6, 9][s % 4] + p) % 12; },
    d40: lon => { const [s, p] = eq(40)(lon); return ((odd(s) ? 0 : 6) + p) % 12; },
    d45: lon => { const [s, p] = eq(45)(lon); return ((mov(s) ? 0 : fix(s) ? 4 : 8) + p) % 12; },
    d60: lon => { const s = sg(lon), p = Math.floor(dg(lon) * 2); return (s + p) % 12; },
    d30: lon => { const s = sg(lon), d = dg(lon); if (odd(s)) return d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6; return d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7; },
    d2: lon => { const s = sg(lon), first = dg(lon) < 15; return (odd(s) ? first : !first) ? 4 : 3; }   /* सिंह=सूर्य होरा, कर्क=चंद्र होरा */
  };
  const V = [
    { id: 'd3', n: 'D3 द्रेक्काण', ic: '👬', dom: 'भाई-बहन, साहस, पराक्रम', h: [3], kar: ['Mars'], note: 'द्रेक्काण (D3) में छोटे भाई-बहनों से संबंध, आपका साहस, प्रयास-शक्ति और पराक्रम देखा जाता है; कारक मंगल है।', more: 'इसे देखकर बताया जाता है कि भाई-बहनों से सुख-सहयोग कितना रहेगा और अपने पुरुषार्थ से कितना आगे बढ़ेंगे।' },
    { id: 'd4', n: 'D4 चतुर्थांश', ic: '🏡', dom: 'भाग्य, घर-संपत्ति, स्थिरता', h: [4, 9], kar: ['Moon', 'Mars'], note: 'चतुर्थांश (D4) अचल संपत्ति, घर-ज़मीन, भाग्य से मिलने वाला स्थायी सुख और जीवन की स्थिरता बताता है।', more: 'यहाँ चतुर्थ (घर) और नवम (भाग्य) भाव तथा कारक चंद्र-मंगल देखे जाते हैं।' },
    { id: 'd12', n: 'D12 द्वादशांश', ic: '👨‍👩‍👦', dom: 'माता-पिता, वंश', h: [4, 9], kar: ['Moon', 'Sun'], note: 'द्वादशांश (D12) माता-पिता, उनके स्वास्थ्य-सुख, उनसे मिलने वाले सहयोग और वंश-परंपरा का वर्ग है।', more: 'चतुर्थ भाव व चंद्र से माता तथा नवम/दशम भाव व सूर्य से पिता का फल देखा जाता है।' },
    { id: 'd16', n: 'D16 षोडशांश', ic: '🚗', dom: 'वाहन, सुख-सुविधा', h: [4], kar: ['Venus'], note: 'षोडशांश (D16) वाहन-सुख, ऐश्वर्य और भौतिक सुख-सुविधाओं का वर्ग है; कारक शुक्र है।', more: 'वाहन खरीद का समय, कैसा वाहन और दुर्घटना की आशंका यहीं से परखी जाती है।' },
    { id: 'd20', n: 'D20 विंशांश', ic: '🕉️', dom: 'उपासना, साधना, आध्यात्मिक उन्नति', h: [5, 9], kar: ['Jupiter'], note: 'विंशांश (D20) उपासना, मंत्र-साधना, इष्ट-कृपा और आध्यात्मिक उन्नति का वर्ग है; कारक गुरु है।', more: 'किस देवता की साधना फलेगी और साधना में क्या बाधा होगी, यह यहाँ से समझा जाता है।' },
    { id: 'd24', n: 'D24 सिद्धांश', ic: '📚', dom: 'विद्या, शिक्षा, ज्ञान', h: [4, 5], kar: ['Mercury', 'Jupiter'], note: 'सिद्धांश (D24) उच्च शिक्षा, डिग्री, ज्ञान और विद्या में सफलता का वर्ग है; कारक बुध-गुरु हैं।', more: 'पढ़ाई में रुकावट, विषय की रुचि और शिक्षा का स्तर यहाँ से देखा जाता है।' },
    { id: 'd27', n: 'D27 भांश', ic: '💪', dom: 'शारीरिक बल, सहनशक्ति', h: [1], kar: ['Mars', 'Sun'], note: 'भांश (D27) शारीरिक बल, सहनशक्ति और रोग-प्रतिरोधक क्षमता बताता है; कारक मंगल-सूर्य हैं।', more: 'कौन-सा ग्रह शरीर में बल देता है और कौन-सा कमज़ोरी, यह इसी वर्ग से स्पष्ट होता है।' },
    { id: 'd30', n: 'D30 त्रिंशांश', ic: '⚠️', dom: 'कष्ट, रोग, अरिष्ट', h: [6, 8], kar: ['Saturn'], note: 'त्रिंशांश (D30) जीवन के कष्ट, रोग-प्रवृत्ति और अरिष्ट बताता है। यहाँ ग्रह पीड़ित हो तो उसी ग्रह से जुड़े विषयों में सावधानी रखनी होती है।', more: 'इसमें हर ग्रह किन-किन कष्टों का कारण बन सकता है, वह नीचे खोलकर लिखा गया है — ताकि पहले से जाँच व उपाय किए जा सकें।', rev: 1 },
    { id: 'd40', n: 'D40 खवेदांश', ic: '🤱', dom: 'मातृ-पक्ष, शुभ-अशुभ फल', h: [4], kar: ['Moon'], note: 'खवेदांश (D40) मातृ-पक्ष (ननिहाल), माँ की ओर से मिलने वाले शुभ-अशुभ फल और जन्म के सूक्ष्म प्रभाव बताता है।', more: 'मातृ-पक्ष से सहयोग, विरासत और उनके कारण मिलने वाले अवसर या बाधाएँ यहाँ देखी जाती हैं।' },
    { id: 'd45', n: 'D45 अक्षवेदांश', ic: '🏛️', dom: 'पितृ-पक्ष, चरित्र, आचरण', h: [9], kar: ['Sun'], note: 'अक्षवेदांश (D45) पितृ-पक्ष, आपका चरित्र, आचरण, नैतिकता और संस्कार बताता है।', more: 'पिता के परिवार से मिलने वाला सहयोग, पारिवारिक प्रतिष्ठा और आपके स्वभाव की गहराई यहाँ से परखी जाती है।' },
    { id: 'd60', n: 'D60 षष्ट्यांश', ic: '🔱', dom: 'पूर्व-कर्म और समग्र जीवन-फल', h: [1, 5, 9], kar: ['Jupiter', 'Saturn'], note: 'षष्ट्यांश (D60) सबसे सूक्ष्म वर्ग है — यह पूर्व-जन्म के कर्म और इस जन्म में उनके फल को दर्शाता है; ग्रह के अंतिम बल की पुष्टि इसी से होती है।', more: 'ऋषियों ने जन्म-समय की शुद्धता जाँचने के लिए भी इसे सबसे महत्त्वपूर्ण माना है; इसके फल जीवन के बड़े मोड़ों पर दिखते हैं।' }
  ];
  const FAM = { d3: 'SIB', d4: 'PROP', d12: 'PAR', d16: 'VEH', d20: 'WOR', d24: 'EDU', d27: 'STR', d30: 'HARD', d40: 'PAR', d45: 'PAR', d60: 'KARMA' };
  const calcF = (k, fn, parts) => {
    const lagLon = k.lagnaSign * 30 + k.lagnaDeg, lag = fn(lagLon), pl = {};
    Astro.PLANETS.forEach(p => { const q = k.planets[p], s = fn(q.lon); pl[p] = { sign: s, house: ((s - lag + 12) % 12) + 1, deg: ((q.lon % 30) * parts) % 30, retro: q.retro, d: dig(p, s), varg: s === q.sign }; });
    return { lag, pl };
  };
  const PARTS = { d3: 3, d4: 4, d12: 12, d16: 16, d20: 20, d24: 24, d27: 27, d30: 30, d40: 40, d45: 45, d60: 60 };
  const chartOf = (k, D, id, parts) => { const kk = { lagnaSign: D.lag, lagnaDeg: (k.lagnaDeg * parts) % 30, planets: {} }; Astro.PLANETS.forEach(p => kk.planets[p] = { house: D.pl[p].house, deg: D.pl[p].deg, retro: D.pl[p].retro }); return chartSVG(kk, 'w' + id); };
  const lordH = (D, h) => Astro.SIGN_LORD[(D.lag + h - 1) % 12];
  const inH = (D, h) => Astro.PLANETS.filter(p => D.pl[p].house === h);
  const bm = (rev, d) => rev ? 6 - sc(d) : sc(d);                   /* त्रिंशांश में उल्टा: निर्बल = अधिक कष्ट */

  function one(k, v) {
    const D = calcF(k, F[v.id], PARTS[v.id]), l1 = lordH(D, 1);
    const rows = Astro.PLANETS.map(p => { const d = D.pl[p]; return `<tr><td>${B(p)}</td><td>${K.SIGN[d.sign]}</td><td>${ord(d.house)}</td><td>${nm(d.d)}${d.varg ? ' <span style="color:#1d7d4b;font-weight:700">★</span>' : ''}</td></tr>`; }).join('');
    const scores = [];
    const lines = [`<b>${v.n} लग्न ${K.SIGN[D.lag]}</b> — स्वामी ${B(l1)} (${nm(D.pl[l1].d)})।`];
    v.h.forEach(h => { const L = lordH(D, h), oc = inH(D, h); scores.push(sc(D.pl[L].d));
      lines.push(`<b>${ord(h)} भाव (${K.SIGN[(D.lag + h - 1) % 12]}):</b> ${oc.length ? oc.map(p => B(p) + ' (' + nm(D.pl[p].d) + ')').join(', ') : 'कोई ग्रह नहीं'}; स्वामी ${B(L)} ${K.SIGN[D.pl[L].sign]} में (${nm(D.pl[L].d)}).`); });
    v.kar.forEach(p => { const d = D.pl[p]; scores.push(sc(d.d) + (d.varg ? 1 : 0)); lines.push(`<b>कारक ${B(p)}:</b> ${K.SIGN[d.sign]} (${nm(d.d)}${d.varg ? ', वर्गोत्तम' : ''}), ${ord(d.house)} भाव में।`); });
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length, good = v.rev ? avg <= 2.6 : avg >= 3.5, weak = v.rev ? avg >= 3.6 : avg <= 2.4;
    const ver = v.rev ? (good ? 'कारक और भाव मज़बूत/सुरक्षित — कष्ट कम, रोग-बाधा से बचाव' : weak ? 'कारक/भाव पीड़ित — इसी क्षेत्र में सावधानी, शनि-मंगल के उपाय लाभकारी' : 'मिला-जुला — सामान्य सावधानी') : (good ? `${v.dom} — शुभ फल, सहयोग और सुख के संकेत` : weak ? `${v.dom} — अतिरिक्त प्रयास/धैर्य की ज़रूरत; कारक ग्रह के उपाय सहायक` : `${v.dom} — सामान्य, मेहनत के अनुपात में फल`);
    return `<details class="vg-d"><summary><span>${v.ic} <b>${v.n}</b> — ${v.dom}</span><em class="${good ? 'g' : weak ? 'x' : 'm'}">${good ? 'शुभ' : weak ? 'सावधान' : 'सामान्य'}</em></summary>
      <div class="nv-ch" style="max-width:300px">${chartOf(k, D, v.id, PARTS[v.id])}</div>
      <p class="vg-n">📖 ${v.note}</p>${'<div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>राशि</th><th>भाव</th><th>स्थिति</th></tr>' + rows + '</table></div>'}
      ${PHAL.render({ fam: FAM[v.id], name: v.n, dom: v.dom, intro: v.note + ' ' + (v.more || ''), houses: v.h, kar: v.kar, D, rev: v.rev })}</details>`;
  }

  function hora(k) {
    const sun = [], moon = [];
    Astro.PLANETS.slice(0, 7).forEach(p => (F.d2(k.planets[p].lon) === 4 ? sun : moon).push(p));
    const sunGood = ['Sun', 'Mars', 'Jupiter'], moonGood = ['Moon', 'Venus', 'Saturn'];
    const ok = sun.filter(p => sunGood.includes(p)).length + moon.filter(p => moonGood.includes(p)).length;
    const lag = F.d2(k.lagnaSign * 30 + k.lagnaDeg) === 4 ? 'सूर्य' : 'चंद्र';
    return `<details class="vg-d"><summary><span>💰 <b>D2 होरा</b> — धन और कमाई का तरीका</span><em class="${ok >= 5 ? 'g' : ok <= 3 ? 'x' : 'm'}">${ok >= 5 ? 'शुभ' : ok <= 3 ? 'सावधान' : 'सामान्य'}</em></summary>
      <p class="vg-n">📖 D2 में हर राशि के दो भाग: सूर्य-होरा (स्वयं का पुरुषार्थ, सरकारी/अधिकार से धन) और चंद्र-होरा (परिवार, विरासत, सेवा, सहयोग व कल्पनाशील कार्य से धन)।</p>
      <ul class="nv-l"><li><b>सूर्य-होरा में:</b> ${sun.length ? sun.map(B).join(', ') : '—'}</li><li><b>चंद्र-होरा में:</b> ${moon.length ? moon.map(B).join(', ') : '—'}</li>
      <li><b>कमाई के साधन:</b> ${[...sun.slice(0, 3).map(p => B(p) + ' (सूर्य-होरा) — ' + PHAL.FIELD[p]), ...moon.slice(0, 3).map(p => B(p) + ' (चंद्र-होरा) — ' + PHAL.FIELD[p])].join('<br>')}</li>
      <li><b>धन टिकने का स्वभाव:</b> ${moon.includes('Saturn') || moon.includes('Venus') || moon.includes('Moon') ? 'चंद्र-होरा में शनि/शुक्र/चंद्र हों तो बचत, निवेश और परिवार के सहयोग से धन स्थिर होता है।' : 'सूर्य-होरा वाले ग्रह अधिक हों तो आय अच्छी पर खर्च भी तेज़ — बचत की अलग योजना बनाएँ।'}</li>
      <li><b>लग्न ${lag}-होरा में</b> — ${lag === 'सूर्य' ? 'आपका धन-स्वभाव स्वयं के प्रयास, अधिकार और नेतृत्व वाला।' : 'आपका धन-स्वभाव सहयोग, परिवार-सेवा और स्थिर बचत वाला।'}</li>
      <li><b>निष्कर्ष:</b> ${sun.length > moon.length ? 'सूर्य-होरा के ग्रह अधिक — कमाई मुख्यतः अपने पुरुषार्थ/पद से।' : moon.length > sun.length ? 'चंद्र-होरा के ग्रह अधिक — कमाई में परिवार/विरासत/सहयोग की बड़ी भूमिका; बचत की आदत से धन टिकता है।' : 'दोनों बराबर — पुरुषार्थ और सहयोग, दोनों से धन।'} शास्त्र-अनुसार अपने अनुकूल होरा में (सूर्य-मंगल-गुरु सूर्य-होरा में; चंद्र-शुक्र-शनि चंद्र-होरा में) <b>${ok}</b> ग्रह हैं — ${ok >= 5 ? 'धन-योग मज़बूत।' : ok <= 3 ? 'धन के मामले में योजना और बचत पर विशेष ध्यान।' : 'धन-स्थिति संतुलित।'}</li></ul></details>`;
  }

  /* वर्ग-बल सार */
  function strength(k) {
    const sets = [['D1', l => sg(l)], ['D2', F.d2], ['D3', F.d3], ['D7', VARGA.d7], ['D9', l => Math.floor(l * 9 / 30) % 12], ['D10', VARGA.d10], ['D12', F.d12], ['D16', F.d16], ['D30', F.d30], ['D60', F.d60]];
    const rows = Astro.PLANETS.slice(0, 7).map(p => {
      let g = 0, bad = 0; const cells = sets.map(([n, fn]) => { const d = dig(p, fn(k.planets[p].lon)); if (n === 'D2') return '·'; if (sc(d) >= 4) { g++; return '<span style="color:#1d7d4b">●</span>'; } if (sc(d) <= 1) { bad++; return '<span style="color:#b91c1c">▼</span>'; } return '<span style="opacity:.45">○</span>'; });
      const t = g >= 6 ? 'अति बलवान' : g >= 4 ? 'बलवान' : g >= 3 ? 'मध्यम' : 'निर्बल';
      return `<tr><td>${B(p)}</td><td style="letter-spacing:1px">${cells.join(' ')}</td><td><b>${g}</b>/9</td><td>${t}${bad ? ' <small>(' + bad + ' में नीच)</small>' : ''}</td></tr>`;
    }).join('');
    return `<h4 class="nv-h">📊 वर्ग-बल सार — 9 वर्गों में ग्रह का बल</h4><p class="vg-n">● उच्च/स्वराशि/मित्र राशि (शुभ) • ○ सम/शत्रु • ▼ नीच। जितने अधिक वर्गों में ग्रह शुभ, उसका फल उतना पक्का। क्रम: D1, D3, D7, D9, D10, D12, D16, D30, D60 (D2 होरा अलग देखें)।</p>
      <div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>D1 D3 D7 D9 D10 D12 D16 D30 D60</th><th>शुभ</th><th>बल</th></tr>${rows.replace(/<td style="letter-spacing:1px">(.*?)<\/td>/g, (m, c) => '<td style="letter-spacing:1px;white-space:nowrap">' + c.replace(/<span style="opacity:\.45">·<\/span>|·/, '').trim() + '</td>')}</table></div>`;
  }

  function build(k) {
    return `<div class="nv-wrap"><div class="nv-note">🔭 <b>वर्ग कुंडलियाँ</b> जन्म कुंडली के हर राशि-खंड का बारीक विभाजन हैं; हर वर्ग जीवन का एक अलग विषय बताता है। नवमांश (D9), दशमांश (D10) और सप्तांश (D7) ऊपर के खंडों में हैं। हर वर्ग खोलकर चार्ट व फल देखें।</div>
      ${strength(k)}<h4 class="nv-h">🗂️ सभी वर्ग — खोलकर देखें</h4>${hora(k)}${V.map(v => one(k, v)).join('')}</div>`;
  }
  return { build };
})();
