/* ===== वैदिक गहन विश्लेषण =====
   अष्टकवर्ग (BPHS), जैमिनि (चर कारक, कारकांश, आरूढ़/उपपद, चर दशा), योगिनी दशा, साढ़ेसाती-ढैय्या, गुलिक।
   सभी गणनाएँ निरयन (लाहिरी) ग्रह-स्थिति से; नियम-आधारित संकेत — गारंटी नहीं। */
const VEDX = (() => {
  const P7 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const HI = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const SG = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const SL = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const B = p => `<b style="color:${(K.P[p] || {}).c || '#333'}">${(K.P[p] || {}).em || ''} ${HI[p]}</b>`;
  const o = n => `${n}वाँ`;
  const HF = { 1: 'स्वास्थ्य, व्यक्तित्व व आत्मबल', 2: 'धन, परिवार व वाणी', 3: 'साहस, प्रयास, भाई-बहन', 4: 'घर, माता, वाहन, सुख', 5: 'विद्या, संतान, बुद्धि, प्रेम', 6: 'रोग, कर्ज़, शत्रु, सेवा', 7: 'विवाह, साझेदारी, व्यापार', 8: 'आयु, अचानक घटनाएँ, गुप्त धन', 9: 'भाग्य, धर्म, गुरु, पिता', 10: 'कर्म, पद, प्रतिष्ठा', 11: 'आय, लाभ, इच्छा-पूर्ति', 12: 'व्यय, विदेश, मोक्ष, शयन' };
  const FRO = k => (typeof PHAL !== 'undefined' && PHAL.FIELD && PHAL.FIELD[k]) || '';

  /* ---------- 1. अष्टकवर्ग (BPHS) ---------- */
  // योगदाता क्रम: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna — अपने स्थान से इन भावों में बिंदु
  const BAV = {
    Sun: [[1, 2, 4, 7, 8, 9, 10, 11], [3, 6, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [3, 5, 6, 9, 10, 11, 12], [5, 6, 9, 11], [6, 7, 12], [1, 2, 4, 7, 8, 9, 10, 11], [3, 4, 6, 10, 11, 12]],
    Moon: [[3, 6, 7, 8, 10, 11], [1, 3, 6, 7, 10, 11], [2, 3, 5, 6, 9, 10, 11], [1, 3, 4, 5, 7, 8, 10, 11], [1, 4, 7, 8, 10, 11, 12], [3, 4, 5, 7, 9, 10, 11], [3, 5, 6, 11], [3, 6, 10, 11]],
    Mars: [[3, 5, 6, 10, 11], [3, 6, 11], [1, 2, 4, 7, 8, 10, 11], [3, 5, 6, 11], [6, 10, 11, 12], [6, 8, 11, 12], [1, 4, 7, 8, 9, 10, 11], [1, 3, 6, 10, 11]],
    Mercury: [[5, 6, 9, 11, 12], [2, 4, 6, 8, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 3, 5, 6, 9, 10, 11, 12], [6, 8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 2, 4, 6, 8, 10, 11]],
    Jupiter: [[1, 2, 3, 4, 7, 8, 9, 10, 11], [2, 5, 7, 9, 11], [1, 2, 4, 7, 8, 10, 11], [1, 2, 4, 5, 6, 9, 10, 11], [1, 2, 3, 4, 7, 8, 10, 11], [2, 5, 6, 9, 10, 11], [3, 5, 6, 12], [1, 2, 4, 5, 6, 7, 9, 10, 11]],
    Venus: [[8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11, 12], [3, 5, 6, 9, 11, 12], [3, 5, 6, 9, 11], [5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 10, 11], [3, 4, 5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 11]],
    Saturn: [[1, 2, 4, 7, 8, 10, 11], [3, 6, 11], [3, 5, 6, 10, 11, 12], [6, 8, 9, 10, 11, 12], [5, 6, 11, 12], [6, 11, 12], [3, 5, 6, 11], [1, 3, 4, 6, 10, 11]]
  };
  const BAV_TOT = { Sun: 48, Moon: 49, Mars: 39, Mercury: 54, Jupiter: 56, Venus: 52, Saturn: 39 };
  function ashtak(k) {
    const src = [...P7.map(p => k.planets[p].sign), k.lagnaSign], bav = {}, sav = new Array(12).fill(0);
    P7.forEach(p => {
      const a = new Array(12).fill(0);
      BAV[p].forEach((hs, i) => hs.forEach(h => { a[(src[i] + h - 1) % 12]++; }));
      bav[p] = a; a.forEach((v, s) => sav[s] += v);
    });
    const ok = P7.every(p => bav[p].reduce((x, y) => x + y, 0) === BAV_TOT[p]) && sav.reduce((x, y) => x + y, 0) === 337;
    return { bav, sav, ok };
  }
  function ashtakHtml(k) {
    const T = ashtak(k); if (!T.ok) return '';
    const lag = k.lagnaSign, hs = s => ((s - lag + 12) % 12) + 1;
    const rows = Array.from({ length: 12 }, (_, h) => { const s = (lag + h) % 12; return { h: h + 1, s, v: T.sav[s] }; });
    const cls = v => v >= 30 ? 'vx-g' : v <= 25 ? 'vx-b' : '';
    const tbl = `<div class="tlw"><table class="lg-t vx-t"><thead><tr><th>भाव</th><th>राशि</th>${P7.map(p => `<th>${HI[p].slice(0, 2)}</th>`).join('')}<th>कुल</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.h}</td><td>${SG[r.s]}</td>${P7.map(p => `<td>${T.bav[p][r.s]}</td>`).join('')}<td class="${cls(r.v)}"><b>${r.v}</b></td></tr>`).join('')}</tbody></table></div><p class="vg-n">औसत 28 बिंदु प्रति राशि (कुल 337)। ≥30 = बलवान (हरा), ≤25 = कमज़ोर (लाल)।</p>`;
    const sorted = [...rows].sort((a, b) => b.v - a.v), top = sorted.slice(0, 3), low = sorted.slice(-3).reverse();
    const v = h => rows[h - 1].v;
    const L = [];
    L.push(`<li>🏆 <b>सबसे बलवान भाव:</b> ${top.map(r => `${o(r.h)} (${r.v}) — ${HF[r.h]}`).join('; ')}। इन विषयों में परिश्रम का फल जल्दी और अच्छा मिलता है।</li>`);
    L.push(`<li>⚠️ <b>अपेक्षाकृत कमज़ोर भाव:</b> ${low.map(r => `${o(r.h)} (${r.v}) — ${HF[r.h]}`).join('; ')}। इन विषयों में अतिरिक्त प्रयास व उपाय आवश्यक।</li>`);
    L.push(`<li>${v(11) >= v(10) && v(10) >= v(9) ? '📈 <b>11वें ≥ 10वें ≥ 9वें भाव के बिंदु:</b> आय कर्म से अधिक व कर्म भाग्य से अधिक — जीवन में क्रमशः उन्नति का उत्तम लक्षण।' : v(11) < v(10) ? '📊 11वें भाव (' + v(11) + ') के बिंदु 10वें (' + v(10) + ') से कम — मेहनत के अनुपात में आय देर से या कम मिल सकती है; बचत व निवेश में अनुशासन रखें।' : '📊 आय-भाव (' + v(11) + ') कर्म-भाव (' + v(10) + ') से अधिक है — मेहनत से अधिक कमाई के संकेत।'}</li>`);
    const bad = v(6) + v(8) + v(12), good = v(1) + v(2) + v(4) + v(5) + v(7) + v(9) + v(10) + v(11);
    L.push(`<li>${bad < 3 * 28 - 6 ? '🛡️' : '⚠️'} <b>6-8-12 भावों का योग ${bad}</b> (औसत 84): ${bad <= 78 ? 'कम है — रोग, कर्ज़ व हानि के भाव दुर्बल होने से यह शुभ है।' : bad >= 92 ? 'अधिक है — स्वास्थ्य, कर्ज़ व खर्च पर निगरानी रखें।' : 'सामान्य।'}</li>`);
    const tot = T.sav[lag];
    L.push(`<li>🧍 <b>लग्न राशि के बिंदु ${tot}</b>${tot >= 30 ? ' — स्वास्थ्य, आत्मबल व जीवन-शक्ति मज़बूत।' : tot <= 25 ? ' — जीवन-शक्ति में उतार-चढ़ाव; दिनचर्या व स्वास्थ्य पर ध्यान।' : ' — सामान्य जीवन-शक्ति।'}</li>`);
    // ग्रह अपने स्थान पर
    const pl = P7.map(p => { const s = k.planets[p].sign, b = T.bav[p][s]; return `${B(p)} ${SG[s]} में <b>${b}</b> बिंदु — ${b >= 5 ? 'अत्यंत बलवान' : b === 4 ? 'बलवान' : b === 3 ? 'मध्यम' : 'कमज़ोर'}`; });
    // गोचर
    let gch = '';
    try {
      const tr = Astro.transit(new Date()), now = new Date();
      gch = ['Jupiter', 'Saturn'].map(p => { const s = tr[p], b = T.bav[p][s], sv = T.sav[s], h = hs(s);
        return `<li>${B(p)} गोचर में अभी ${SG[s]} (आपका ${o(h)} भाव — ${HF[h]}) में है; ${HI[p]}-अष्टकवर्ग के <b>${b}</b> बिंदु, सर्व-अष्टकवर्ग <b>${sv}</b>। ${b >= 4 ? '✅ इस गोचर का फल अच्छा — ' + HF[h] + ' में प्रगति।' : b === 3 ? '🟡 मिला-जुला फल।' : '⚠️ सामान्य से कम फल; ' + HF[h] + ' में धैर्य रखें।'}</li>`; }).join('');
    } catch (e) { }
    return `<h4>🔢 अष्टकवर्ग — सर्व व भिन्न अष्टकवर्ग (BPHS)</h4>${tbl}<ul class="nv-l">${L.join('')}</ul><h5 class="ph-h">🪐 ग्रह अपनी राशि में (भिन्नाष्टकवर्ग-बल)</h5><ul class="nv-l">${pl.map(x => '<li>' + x + '</li>').join('')}</ul>${gch ? `<h5 class="ph-h">🌌 गुरु-शनि का वर्तमान गोचर (अष्टकवर्ग से)</h5><ul class="nv-l">${gch}</ul>` : ''}`;
  }

  /* ---------- 2. जैमिनि ---------- */
  const KAR = [['AK', 'आत्मकारक', 'आत्मा, मूल स्वभाव व जीवन का उद्देश्य'], ['AmK', 'अमात्यकारक', 'करियर, पद व सहयोगी'], ['BK', 'भ्रातृकारक', 'भाई-बहन, साहस व गुरु-तुल्य सहायक'], ['MK', 'मातृकारक', 'माता, घर, सुख व शिक्षा'], ['PK', 'पुत्रकारक', 'संतान, बुद्धि व पूर्व-पुण्य'], ['GK', 'ज्ञातिकारक', 'रोग, कर्ज़, शत्रु व ज्ञाति'], ['DK', 'दारकारक', 'जीवनसाथी व साझेदारी']];
  const AKT = { Sun: 'आत्मविश्वासी, स्वाभिमानी, नेतृत्व-प्रधान; मान-सम्मान और स्वतंत्रता जीवन का केंद्र', Moon: 'भावुक, संवेदनशील, लोक-प्रिय; मन की शांति व लोगों की सेवा जीवन का केंद्र', Mars: 'साहसी, कर्मठ, संघर्षशील; पराक्रम व अधिकार जीवन का केंद्र', Mercury: 'बुद्धिमान, वाक्पटु, जिज्ञासु; ज्ञान, संवाद व व्यापार जीवन का केंद्र', Jupiter: 'ज्ञानी, धार्मिक, आदर्शवादी; शिक्षा, मार्गदर्शन व धर्म जीवन का केंद्र', Venus: 'कलाप्रेमी, सौंदर्य व सुख-प्रिय; संबंध, कला व वैभव जीवन का केंद्र', Saturn: 'गंभीर, परिश्रमी, अनुशासित; कर्म, धैर्य व दीर्घकालीन निर्माण जीवन का केंद्र' };
  const DKT = { Sun: 'तेजस्वी, स्वाभिमानी, प्रभावशाली; कभी अहं का टकराव', Moon: 'कोमल, भावुक, सेवाभावी; मनोदशा बदलती रहती है', Mars: 'ऊर्जावान, साहसी, तेज़ स्वभाव; कभी क्रोध', Mercury: 'चतुर, पढ़ा-लिखा, हँसमुख, बातूनी', Jupiter: 'ज्ञानी, उदार, संस्कारी; विवाह में सौभाग्य', Venus: 'सुंदर, आकर्षक, प्रेमपूर्ण, कलाप्रेमी', Saturn: 'गंभीर, ज़िम्मेदार, परिपक्व या कुछ अधिक उम्र का; विवाह में देरी संभव' };
  const PKT = { Sun: 'तेजस्वी, स्वाभिमानी संतान', Moon: 'भावुक, कोमल, माता-प्रिय संतान', Mars: 'साहसी, ऊर्जावान संतान', Mercury: 'बुद्धिमान, चतुर संतान', Jupiter: 'धार्मिक, ज्ञानी, आज्ञाकारी संतान', Venus: 'सुंदर, कलाप्रेमी संतान', Saturn: 'गंभीर, परिश्रमी संतान; संतान-प्राप्ति में कुछ देरी' };
  const nav = lon => Math.floor(lon * 9 / 30) % 12;
  function karakas(k) {
    const a = P7.map(p => ({ p, d: k.planets[p].lon % 30 })).sort((x, y) => y.d - x.d);
    return KAR.map((r, i) => ({ code: r[0], nm: r[1], mean: r[2], p: a[i].p, d: a[i].d }));
  }
  const dig = s => (s >= 0 ? s : 0);
  function arudha(k, h) {
    const H = (k.lagnaSign + h - 1) % 12, L = SL[H], Ls = k.planets[L].sign, c = (Ls - H + 12) % 12 + 1;
    let ar = (Ls + c - 1) % 12;
    if (ar === H || ar === (H + 6) % 12) ar = (ar + 9) % 12;
    return ar;
  }
  const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon'], MAL = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'];
  function jaiminiHtml(k) {
    const kr = karakas(k), ak = kr[0], amk = kr[1], dk = kr[6], pk = kr[4];
    const kt = `<div class="tlw"><table class="lg-t"><thead><tr><th>कारक</th><th>ग्रह</th><th>अंश</th><th>राशि / भाव</th><th>विषय</th></tr></thead><tbody>${kr.map(r => `<tr><td><b>${r.nm}</b> (${r.code})</td><td>${B(r.p)}</td><td>${r.d.toFixed(2)}°</td><td>${SG[k.planets[r.p].sign]} / ${k.planets[r.p].house}</td><td>${r.mean}</td></tr>`).join('')}</tbody></table></div>`;
    const nL = [];
    nL.push(`<li>🧿 <b>आत्मकारक ${HI[ak.p]}:</b> ${AKT[ak.p]}। ${HI[ak.p]} ${SG[k.planets[ak.p].sign]} राशि व ${o(k.planets[ak.p].house)} भाव में है, इसलिए ${HF[k.planets[ak.p].house]} से जुड़े विषय जीवन के केंद्र में रहेंगे।</li>`);
    nL.push(`<li>💼 <b>अमात्यकारक ${HI[amk.p]}:</b> करियर-सूचक। संभावित क्षेत्र — ${FRO(amk.p)}। ${o(k.planets[amk.p].house)} भाव में होने से ${HF[k.planets[amk.p].house]} का करियर में विशेष योगदान।</li>`);
    nL.push(`<li>💑 <b>दारकारक ${HI[dk.p]}:</b> जीवनसाथी — ${DKT[dk.p]}। ${SG[k.planets[dk.p].sign]} राशि, ${o(k.planets[dk.p].house)} भाव${[6, 8, 12].includes(k.planets[dk.p].house) ? ' (दुःस्थान: संबंधों में सतर्कता, धैर्य व संवाद आवश्यक)' : ' (शुभ स्थान: संबंध में सहयोग)'}।</li>`);
    nL.push(`<li>👶 <b>पुत्रकारक ${HI[pk.p]}:</b> ${PKT[pk.p]}। ${o(k.planets[pk.p].house)} भाव${[6, 8, 12].includes(k.planets[pk.p].house) ? ' — संतान-पक्ष में विशेष ध्यान व उपाय' : ''}।</li>`);
    // कारकांश
    const kam = nav(k.planets[ak.p].lon), kamH = ((kam - k.lagnaSign + 12) % 12) + 1;
    const occ = P7.concat(['Rahu', 'Ketu']).filter(p => nav(k.planets[p].lon) === kam), occ10 = P7.concat(['Rahu', 'Ketu']).filter(p => nav(k.planets[p].lon) === (kam + 9) % 12);
    const kms = `<li>🔱 <b>कारकांश लग्न: ${SG[kam]}</b> (आत्मकारक ${HI[ak.p]} का नवमांश; लग्न से ${o(kamH)})। ${occ.length ? 'कारकांश में स्थित ग्रह: ' + occ.map(B).join(', ') + ' — ' + occ.map(p => HI[p] + ': ' + (FRO(p) || '')).join('; ') + '।' : 'कारकांश में कोई ग्रह नहीं — प्रभाव आत्मकारक की स्थिति से ही मुख्य रूप से।'} ${occ10.length ? 'कारकांश से 10वें (कर्म) में ' + occ10.map(B).join(', ') + ' — व्यवसाय का स्पष्ट संकेत।' : ''}</li>`;
    // आरूढ़
    const AL = arudha(k, 1), UL = arudha(k, 12), alH = ((AL - k.lagnaSign + 12) % 12) + 1, ulH = ((UL - k.lagnaSign + 12) % 12) + 1;
    const ul2 = (UL + 1) % 12, ul2o = P7.concat(['Rahu', 'Ketu']).filter(p => k.planets[p].sign === ul2);
    const ulBen = ul2o.filter(p => BEN.includes(p)).length, ulMal = ul2o.filter(p => MAL.includes(p)).length;
    const al = `<li>🪞 <b>आरूढ़ लग्न (AL): ${SG[AL]}</b> — लग्न से ${o(alH)}। समाज में आपकी छवि इसी से बनती है; ${[1, 4, 5, 7, 9, 10, 11].includes(alH) ? 'यह शुभ स्थान है — प्रतिष्ठा व सार्वजनिक छवि अच्छी रहेगी।' : 'यह 2/3/6/8/12 में है — जैसा आप हैं उससे भिन्न छवि बन सकती है; पारदर्शिता व संवाद से सुधार।'}</li>
      <li>💍 <b>उपपद लग्न (UL): ${SG[UL]}</b> — लग्न से ${o(ulH)}; UL से दूसरा (${SG[ul2]}) विवाह की स्थिरता दर्शाता है: ${ul2o.length ? ul2o.map(B).join(', ') + ' स्थित — ' + (ulBen > ulMal ? 'शुभ ग्रह होने से वैवाहिक जीवन में स्थिरता व सहयोग।' : ulMal > ulBen ? 'पाप ग्रह होने से वैवाहिक जीवन में परीक्षा; आपसी समझ व उपाय आवश्यक।' : 'मिश्रित फल।') : 'कोई ग्रह नहीं — फल UL स्वामी ' + HI[SL[ul2]] + ' की स्थिति (' + o(k.planets[SL[ul2]].house) + ' भाव) से देखें।'}</li>`;
    return `<h4>🧭 जैमिनि पद्धति — चर कारक, कारकांश, आरूढ़</h4><p class="vg-n">जैमिनि सूत्र में ग्रह अपने अंश के क्रम से कारक बनते हैं (सर्वाधिक अंश = आत्मकारक)।</p>${kt}<ul class="nv-l">${nL.join('')}${kms}${al}</ul>`;
  }

  /* चर दशा (के.एन. राव पद्धति) */
  const SAVYA = [0, 1, 2, 6, 7, 8];
  function chara(k) {
    const sv = SAVYA.includes(k.lagnaSign), order = [];
    for (let i = 0; i < 12; i++) order.push(sv ? (k.lagnaSign + i) % 12 : (k.lagnaSign - i + 12) % 12);
    const yrs = s => { const L = SL[s], Ls = k.planets[L].sign; let c = SAVYA.includes(s) ? (Ls - s + 12) % 12 : (s - Ls + 12) % 12; return c === 0 ? 12 : c; };
    const seq = [...order.map(s => ({ s, y: yrs(s) })), ...order.map(s => ({ s, y: 12 - yrs(s) })).filter(x => x.y > 0)];
    let t = +k.birth, out = [];
    seq.forEach(x => { const st = new Date(t); t += x.y * 365.25 * 86400000; out.push({ s: x.s, y: x.y, start: st, end: new Date(t) }); });
    return out;
  }
  function charaHtml(k) {
    const list = chara(k), now = new Date(), cur = list.find(d => d.start <= now && d.end > now);
    const yy = d => d.getFullYear() + (d.getMonth() >= 6 ? 0.5 : 0);
    const HFd = h => HF[h];
    const row = d => { const h = ((d.s - k.lagnaSign + 12) % 12) + 1, L = SL[d.s], occ = P7.concat(['Rahu', 'Ketu']).filter(p => k.planets[p].sign === d.s), lh = k.planets[L].house;
      const dg = k.planets[L].dignity, sc = (occ.filter(p => BEN.includes(p)).length - occ.filter(p => MAL.includes(p)).length) + ([1, 4, 5, 7, 9, 10, 11].includes(lh) ? 1 : [6, 8, 12].includes(lh) ? -1 : 0) + (dg === 'uchch' || dg === 'swa' ? 1 : dg === 'neech' ? -1 : 0);
      const T = sc >= 1 ? '🟢 शुभ' : sc < 0 ? '🟠 सावधानी' : '🟡 मिला-जुला';
      return `<tr${d === cur ? ' class="vx-now"' : ''}><td><b>${SG[d.s]}</b>${d === cur ? ' ◀ अभी' : ''}</td><td>${d.start.getFullYear()}–${d.end.getFullYear()}</td><td>${d.y.toFixed(d.y % 1 ? 1 : 0)}</td><td>${o(h)} — ${HFd(h)}</td><td>${T}</td></tr>`; };
    const t = `<div class="tlw"><table class="lg-t"><thead><tr><th>राशि-दशा</th><th>वर्ष</th><th>अवधि</th><th>सक्रिय भाव</th><th>फल</th></tr></thead><tbody>${list.filter(d => d.end > new Date(k.birth.getTime() + 0) && d.start.getFullYear() < k.birth.getFullYear() + 100).map(row).join('')}</tbody></table></div>`;
    let c = '';
    if (cur) { const h = ((cur.s - k.lagnaSign + 12) % 12) + 1, L = SL[cur.s], occ = P7.concat(['Rahu', 'Ketu']).filter(p => k.planets[p].sign === cur.s);
      c = `<div class="finding big"><b>🔮 वर्तमान जैमिनि चर दशा: ${SG[cur.s]} (${cur.start.getFullYear()}–${cur.end.getFullYear()})</b><p>यह दशा लग्न से ${o(h)} भाव की है, इसलिए इस काल में <b>${HF[h]}</b> के विषय प्रमुख रहेंगे। राशि-स्वामी ${B(L)} ${o(k.planets[L].house)} भाव में है${occ.length ? '; दशा-राशि में ' + occ.map(B).join(', ') + ' स्थित' : ''}। ${[1, 4, 5, 7, 9, 10, 11].includes(k.planets[L].house) ? 'स्वामी शुभ भाव में होने से यह काल सहयोगी रहेगा।' : 'स्वामी 2/3/6/8/12 में है — प्रयास व धैर्य से ही फल मिलेगा।'}</p></div>`; }
    return `<h4>⏳ जैमिनि चर दशा (के.एन. राव पद्धति)</h4><p class="vg-n">विंशोत्तरी के साथ मिलाकर देखने पर घटनाओं के समय की पुष्टि होती है — जब दोनों दशाएँ एक ही विषय का संकेत दें तो उस घटना की संभावना अधिक।</p>${c}${t}`;
  }

  /* ---------- 3. योगिनी दशा ---------- */
  const YG = [['मंगला', 1, 'Moon', 'शुभ — मंगल कार्य, सुख, मान-सम्मान व पारिवारिक उन्नति'], ['पिंगला', 2, 'Sun', 'कठिन — क्रोध, विवाद, अपमान व धन-हानि का भय; संयम रखें'], ['धान्या', 3, 'Jupiter', 'अति शुभ — धन-धान्य, सुख, संतान व उन्नति'], ['भ्रामरी', 4, 'Mars', 'मिश्रित — भाग-दौड़, यात्राएँ, चिंता व स्थान-परिवर्तन'], ['भद्रिका', 5, 'Mercury', 'शुभ — कार्य-सिद्धि, लाभ, बुद्धि व व्यापार में सफलता'], ['उल्का', 6, 'Saturn', 'कठिन — परिश्रम अधिक, हानि, रोग व मानसिक चिंता; उपाय आवश्यक'], ['सिद्धा', 7, 'Venus', 'अति शुभ — सिद्धि, भाग्योदय, सुख-वैभव व मनोकामना-पूर्ति'], ['संकटा', 8, 'Rahu', 'कठिन — संकट, बाधाएँ, भय व अचानक उलटफेर; धैर्य व दान']];
  function yogini(k) {
    const nk = Math.floor(k.planets.Moon.lon / (360 / 27)), frac = (k.planets.Moon.lon % (360 / 27)) / (360 / 27);
    let i = (nk + 1 + 3) % 8; if (i === 0) i = 8; i -= 1;
    const out = []; let t = +k.birth, first = true;
    for (let c = 0; c < 4; c++) for (let j = 0; j < 8; j++) {
      const y = YG[(i + j) % 8], len = first ? y[1] * (1 - frac) : y[1]; first = false;
      const st = new Date(t); t += len * 365.25 * 86400000; out.push({ y, st, en: new Date(t), len });
      if (t - +k.birth > 100 * 365.25 * 86400000) return out;
    }
    return out;
  }
  function yoginiHtml(k) {
    const L = yogini(k), now = new Date(), ci = L.findIndex(d => d.st <= now && d.en > now), cur = L[ci];
    const row = (d, now_) => `<tr${now_ ? ' class="vx-now"' : ''}><td><b>${d.y[0]}</b> (${HI[d.y[2]]})${now_ ? ' ◀ अभी' : ''}</td><td>${d.st.getFullYear()}–${d.en.getFullYear()}</td><td>${d.y[3]}</td></tr>`;
    const show = L.slice(Math.max(0, ci - 1), ci + 5);
    const c = cur ? `<div class="finding big"><b>🔮 वर्तमान योगिनी दशा: ${cur.y[0]} (${HI[cur.y[2]]}) — ${cur.st.getFullYear()} से ${cur.en.getFullYear()}</b><p>${cur.y[3]}।</p></div>` : '';
    return `<h4>🌸 योगिनी दशा (36 वर्ष का चक्र)</h4><p class="vg-n">चंद्र नक्षत्र पर आधारित; घटनाओं के समय की पुष्टि के लिए विंशोत्तरी के साथ देखें।</p>${c}<div class="tlw"><table class="lg-t"><thead><tr><th>योगिनी (स्वामी)</th><th>वर्ष</th><th>फल</th></tr></thead><tbody>${show.map((d, i) => row(d, d === cur)).join('')}</tbody></table></div>`;
  }

  /* ---------- 4. साढ़ेसाती / ढैय्या ---------- */
  function satur(k) {
    const sM = k.planets.Moon.sign, b = +k.birth, out = [];
    const step = 5 * 86400000, end = b + 100 * 365.25 * 86400000;
    let prev = null, cur = null;
    for (let t = b; t < end; t += step) {
      const s = Astro.transitSaturnSign(new Date(t)), d = (s - sM + 12) % 12; // 11=12वाँ,0=चंद्र,1=2रा ; 3=4था , 7=8वाँ
      const kind = (d === 11 || d === 0 || d === 1) ? 'S' : (d === 3 || d === 7) ? 'D' : null;
      const ph = kind === 'S' ? d : kind === 'D' ? (d === 3 ? 'D4' : 'D8') : null;
      if (kind !== (cur && cur.kind) || (cur && ph !== cur.ph && kind === 'S' && false)) { if (cur) { cur.end = new Date(t); out.push(cur); } cur = kind ? { kind, start: new Date(t), ph } : null; }
      else if (cur && kind === 'S' && ph !== cur.ph) { cur.ph = ph; }
    }
    if (cur) { cur.end = new Date(end); out.push(cur); }
    const mg = []; out.forEach(x => { const l = mg[mg.length - 1]; if (l && l.kind === x.kind && (x.kind === 'S' || l.ph === x.ph) && x.start - l.end < 1.6 * 365.25 * 86400000) l.end = x.end; else mg.push({ ...x }); });
    return mg;
  }
  function saturHtml(k) {
    let L; try { L = satur(k); } catch (e) { return ''; }
    const now = new Date(), cur = L.find(x => x.start <= now && x.end > now), fut = L.filter(x => x.start > now).slice(0, 3), past = L.filter(x => x.end <= now).slice(-2);
    const sM = k.planets.Moon.sign, ts = Astro.transitSaturnSign(now), d = (ts - sM + 12) % 12;
    const PH = { 11: ['पहला चरण (चंद्र से 12वें शनि)', 'खर्च बढ़ना, नींद व मानसिक दबाव, विदेश/घर से दूरी, छिपे शत्रु। धन-बचत पर नियंत्रण रखें।'], 0: ['दूसरा चरण (चंद्र राशि पर शनि)', 'सबसे परीक्षा का काल — मन, स्वास्थ्य, करियर व संबंधों में दबाव; किंतु धैर्य व परिश्रम से बड़ी सीख व स्थायी नींव।'], 1: ['तीसरा चरण (चंद्र से 2रे शनि)', 'धन, परिवार व वाणी पर प्रभाव; पुराने बोझ उतरने लगते हैं — संयमित वाणी व बचत से राहत।'] };
    const f = x => `${x.start.getFullYear()} से ${x.end.getFullYear()}`, nm = x => x.kind === 'S' ? 'साढ़ेसाती' : 'ढैय्या (' + (x.ph === 'D4' ? 'चंद्र से 4थे' : 'चंद्र से 8वें') + ' शनि)';
    let h = '';
    if (cur) { h += `<div class="finding big"><b>🪨 अभी ${nm(cur)} चल रही है (${f(cur)})</b><p>${cur.kind === 'S' ? '<b>' + PH[d][0] + ':</b> ' + PH[d][1] : (d === 3 ? 'चंद्र से 4थे शनि — घर, माता, वाहन व मन की शांति में उतार-चढ़ाव; घरेलू सुख पर ध्यान दें।' : 'चंद्र से 8वें शनि — स्वास्थ्य, अचानक खर्च/बदलाव व संबंधों में सावधानी; जोखिम वाले निर्णय टालें।')}</p></div>`; }
    else h += `<div class="finding big"><b>🪨 अभी साढ़ेसाती/ढैय्या नहीं है</b><p>शनि का वर्तमान गोचर आपकी चंद्र राशि (${SG[sM]}) से अनुकूल दूरी पर है।</p></div>`;
    h += `<div class="tlw"><table class="lg-t"><thead><tr><th>काल</th><th>प्रकार</th></tr></thead><tbody>${[...past, ...(cur ? [cur] : []), ...fut].map(x => `<tr${x === cur ? ' class="vx-now"' : ''}><td>${f(x)}</td><td>${nm(x)}${x === cur ? ' ◀ अभी' : ''}</td></tr>`).join('')}</tbody></table></div>`;
    h += `<p class="vg-n">उपाय: शनिवार को हनुमान चालीसा, पीपल के नीचे सरसों के तेल का दीया, काले तिल-उड़द का दान, वृद्ध-असहाय की सेवा। मंत्र — "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः" (शनिवार को 108 बार)। साढ़ेसाती सदा बुरी नहीं होती — शनि बलवान/शुभ हो तो यह उन्नति भी देती है।</p>`;
    return `<h4>🪨 साढ़ेसाती व ढैय्या (चंद्र राशि ${SG[sM]} से)</h4>${h}`;
  }

  /* ---------- 5. गुलिक ---------- */
  const GD = [7, 6, 5, 4, 3, 2, 1], GN = [3, 2, 1, 7, 6, 5, 4];   // रवि…शनि — दिन/रात में शनि का भाग
  const GH = ['लग्न में: स्वास्थ्य व स्वभाव में उतार-चढ़ाव, आत्मबल की परीक्षा', '2रे में: धन व वाणी में बाधा, परिवार में तनाव', '3रे में: साहस पर रोक/भाई-बहन से तनाव (उपचय भाव में सामान्यतः सहनीय)', '4थे में: घरेलू सुख, माता व वाहन में बाधा', '5वें में: संतान व शिक्षा में विलंब/बाधा', '6ठे में: शत्रु-नाश में सहायक — सामान्यतः शुभ', '7वें में: विवाह/साझेदारी में विलंब या मतभेद', '8वें में: स्वास्थ्य/अचानक संकट — सावधानी', '9वें में: भाग्य में रुकावट, पिता से मतभेद', '10वें में: कर्म-क्षेत्र में संघर्ष; श्रम से सफलता', '11वें में: आय में बाधा, पर पाप-ग्रह की भाँति उपचय — मिश्रित', '12वें में: व्यय/नींद में बाधा, विदेश-योग'];
  function gulikaHtml(k, u) {
    try {
      const I = u && u.inp; if (!I || !window.AVAstro) return '';
      const L = { lat: I.lat, lon: I.lon, tz: I.tz }, bh = I.hh + I.mm / 60, dI = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return AVAstro.dayInfo(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), L); };
      const info = dI(I.y, I.m, I.d), rise = info.rise, set = info.set; let D0 = [I.y, I.m, I.d], wd = info.vaar, len, st;
      if (bh < rise) { const t = new Date(Date.UTC(I.y, I.m - 1, I.d - 1)); D0 = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; const pi = dI(...D0); wd = pi.vaar; len = (24 - pi.set + rise) / 8; st = pi.set + (GN[wd] - 1) * len; }
      else if (bh >= set) { const nr = dI(I.y, I.m, I.d + 1).rise; len = (24 - set + nr) / 8; st = set + (GN[wd] - 1) * len; }
      else { len = (set - rise) / 8; st = rise + (GD[wd] - 1) * len; }
      const jd0 = Astro.kundli({ y: D0[0], m: D0[1], d: D0[2], hh: 0, mm: 0, lat: I.lat, lon: I.lon, tz: I.tz }).jd, jdG = jd0 + st / 24;
      const asc = ((Astro.ascendant(jdG, I.lat, I.lon) - k.ayanamsa) % 360 + 360) % 360, gs = Math.floor(asc / 30), gh = ((gs - k.lagnaSign + 12) % 12) + 1;
      return `<h4>⚫ गुलिक (मांदि) — शनि-पुत्र उपग्रह</h4><ul class="nv-l"><li>गुलिक लग्न से ${o(gh)} भाव में (${SG[gs]} राशि, ${(asc % 30).toFixed(1)}°) — <b>${GH[gh - 1]}</b>।</li><li class="vg-n">गुलिक शनि के भाग के आरंभ-बिंदु से निकाला गया है। यह जिस भाव में हो उस भाव के कारकत्व में बाधा/देरी देता है; उस भाव-स्वामी व गुरु की दृष्टि से प्रभाव घटता है। उपाय: शनिवार को काले तिल व तेल का दान, हनुमान उपासना।</li></ul>`;
    } catch (e) { console.error('gulika', e); return ''; }
  }

  function build(k, u) {
    const parts = [];
    [ashtakHtml, jaiminiHtml, charaHtml, yoginiHtml, saturHtml, gulikaHtml].forEach(f => { try { const x = f(k, u); if (x) parts.push(x); } catch (e) { console.error('VEDX', f.name, e); } });
    return parts.join('');
  }
  return { build, ashtak, karakas, chara, yogini, satur, arudha };
})();
