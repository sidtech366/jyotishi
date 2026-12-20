/* ===== 🧠 स्मार्ट कुंडली — सभी पद्धतियों का एक निष्कर्ष =====
   वैदिक (पराशरी: भावेश, दृष्टि, बल, अवस्था, अस्त, वक्री), वर्ग (D9, D10, D7), अष्टकवर्ग, लाल किताब (भाव-चलित खाने),
   नाड़ी (दिशा-त्रिकोण, पीछे का बल, गोचर), शास्त्रोक्त जातक-सूत्र और एस्ट्रो विकास अनुभव-सूत्र — सबको एक साथ तौलकर
   हर ग्रह और जीवन के हर क्षेत्र का एक ही फल। एक बात एक ही जगह; विस्तृत पुरानी रिपोर्ट "📖 विस्तृत" बटन पर। */
const SMART = (() => {
  const P9 = Astro.PLANETS, P7 = P9.filter(p => p !== 'Rahu' && p !== 'Ketu');
  const NODE = p => p === 'Rahu' || p === 'Ketu';
  const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon'], MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
  const KEN = [1, 4, 7, 10], TRI = [1, 5, 9], DUS = [6, 8, 12], UPA = [3, 6, 10, 11];
  const hi = p => K.P[p].hi, em = p => K.P[p].em, B = p => `<b style="color:${K.P[p].c}">${em(p)} ${hi(p)}</b>`;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const obl = n => n + ({ 1: 'ले', 2: 'रे', 3: 'रे', 4: 'थे', 6: 'ठे' }[n] || 'वें');
  const txt = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const clean = s => String(s).replace(/^[\s\p{Extended_Pictographic}\uFE0F•:–—-]+/u, '').trim();
  const sent1 = s => { s = txt(s); const m = s.match(/^.+?[।!?](\s|$)/); return (m ? m[0] : s).trim(); };
  const T = f => { try { return f(); } catch (e) { console.error('SMART', e); return null; } };
  const on = () => typeof avOn === 'function' && avOn();
  const LORDN = ['', 'लग्नेश', 'धनेश', 'तृतीयेश', 'सुखेश', 'पंचमेश', 'षष्ठेश', 'सप्तमेश', 'अष्टमेश', 'भाग्येश', 'कर्मेश', 'लाभेश', 'व्ययेश'];
  const ELEM = ['अग्नि', 'पृथ्वी', 'वायु', 'जल'], ELF = ['जोश, साहस और तेज़ी से', 'धैर्य, स्थिरता और व्यावहारिक ढंग से', 'विचार, संवाद और मेल-जोल से', 'भावना, गहराई और अंतर्ज्ञान से'];
  const DIGW = { uchch: 'उच्च का', swa: 'स्वराशि का', mitra: 'मित्र राशि में', sam: 'सम राशि में', shatru: 'शत्रु राशि में', neech: 'नीच का' };
  const DIGS = { uchch: 'उच्च', swa: 'स्वराशि', mitra: 'मित्र', sam: 'सम', shatru: 'शत्रु', neech: 'नीच' };
  const DS = { uchch: 82, swa: 74, mitra: 62, sam: 50, shatru: 38, neech: 24 };
  const KARAKA = { 1: 'Sun', 2: 'Jupiter', 3: 'Mars', 4: 'Moon', 5: 'Jupiter', 6: 'Saturn', 7: 'Venus', 8: 'Saturn', 9: 'Jupiter', 10: 'Saturn', 11: 'Jupiter', 12: 'Saturn' };
  const NKAR = g => ({ 1: g === 'F' ? 'Venus' : 'Jupiter', 3: 'Mars', 4: 'Moon', 5: 'Jupiter', 7: g === 'F' ? 'Mars' : 'Venus', 9: 'Sun', 10: 'Saturn' });
  const asp = (p, from) => { const a = [7]; if (p === 'Mars') a.push(4, 8); if (p === 'Jupiter') a.push(5, 9); if (p === 'Saturn') a.push(3, 10); return a.map(n => ((from + n - 2) % 12) + 1); };
  const band = s => s >= 75 ? ['बहुत बलवान', 'b5'] : s >= 60 ? ['बलवान', 'b4'] : s >= 45 ? ['मध्यम', 'b3'] : s >= 30 ? ['कमज़ोर', 'b2'] : ['बहुत कमज़ोर', 'b1'];
  const STAR = s => s >= 76 ? 5 : s >= 64 ? 4 : s >= 50 ? 3 : s >= 38 ? 2 : 1;
  const STL = ['', 'चुनौतीपूर्ण', 'कमज़ोर', 'मध्यम', 'अच्छा', 'उत्तम'];
  const lordOfH = (k, h) => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12];

  /* ================= 1. ग्रह — हर पद्धति से एक बल ================= */
  function planets(k, Z) {
    const q = k.planets, O = {};
    P9.forEach(p => {
      const x = q[p], d9 = Z.D9 ? Z.D9.pl[p] : null, tg = []; let s = 50;
      if (NODE(p)) s += UPA.includes(x.house) ? 10 : [8, 12].includes(x.house) ? -8 : 0;
      else { s += { uchch: 20, swa: 14, mitra: 6, sam: 0, shatru: -8, neech: -20 }[x.dignity] || 0; tg.push(DIGS[x.dignity]); }
      if (d9) { s += { uchch: 8, swa: 6, mitra: 3, sam: 0, shatru: -3, neech: -8 }[d9.d9] || 0; if (d9.varg) { s += 8; tg.push('वर्गोत्तम'); } }
      const h = x.house;
      if (!NODE(p)) {
        if (KEN.includes(h) || TRI.includes(h)) s += 5;
        if (DUS.includes(h)) s += (MAL.includes(p) && h === 6) ? 4 : -8;
        if (MAL.includes(p) && [3, 11].includes(h)) s += 5;
        if (x.combust && p !== 'Sun') { s -= 12; tg.push('अस्त'); }
        if (x.retro) tg.push('वक्री');
        const av = { 'युवा': 6, 'कुमार': 2, 'वृद्ध': -3, 'बाल': -4, 'मृत': -8 }[x.avastha]; if (av != null) { s += av; if (av < 0 || av > 3) tg.push(x.avastha); }
      }
      let bad = []; if (!NODE(p)) { try { bad = ANB.bad(k, p, Z.HM || undefined) || []; } catch (e) { } if (bad.length) s -= 4 + (bad.some(r => /के साथ/.test(r)) ? 4 : 0); }
      const lk = Z.HM ? AVLK.lvl(Z.o, p, Z.HM[p]) : 0; s += lk * 8;
      let nd = null; try { nd = NADI.an(k, p); s += nd.st.t === 'g' ? 6 : nd.st.t === 'b' ? -6 : 0; } catch (e) { }
      const bv = Z.T && Z.T.ok && Z.T.bav[p] ? Z.T.bav[p][x.sign] : null; if (bv != null) s += bv >= 5 ? 6 : bv <= 2 ? -6 : 0;
      if (x.deg < 1 || x.deg > 29) tg.push('राशि-संधि');
      const own = NODE(p) ? [] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(hh => lordOfH(k, hh) === p);
      O[p] = { s: Math.round(cl(s, 5, 98)), tg, lk, nd, bv, d9, own, h, lkh: Z.HM ? Z.HM[p] : h, bad };
    });
    return O;
  }
  function pRow(k, p, A, Z) {
    const x = k.planets[p], bd = band(A.s), el = x.sign % 4;
    const role = A.own.length ? A.own.map(h => LORDN[h]).join(', ') : 'छाया ग्रह';
    const how = NODE(p) ? `${K.SIGN[x.sign]} में — जिस ग्रह के साथ/घर में बैठा, उसी का रूप लेकर फल देता है` : `${K.SIGN[x.sign]} (${ELEM[el]} तत्व) में ${DIGW[x.dignity]} — ${ELF[el]} फल देता है`;
    let eff = ''; if (Z.HM) eff = sent1(AVLK.PH[p][A.lkh - 1][1]); else if (K.LK && K.LK[p]) eff = sent1(K.LK[p][x.house - 1][0]);
    eff = eff.replace(/^पक्का घर\s*—\s*/, 'यह इसका पक्का (स्थायी) घर है — ').replace(/^(उच्च|उच्च स्थिति)\s*—\s*/, 'लाल किताब में यह इसका उच्च खाना है — ').replace(/^सबसे उत्तम स्थिति\s*—\s*/, 'यह इसकी सबसे उत्तम स्थिति है — ');
    const NEG = /बिगड़|गड़बड़|खराब|ख़राब|नष्ट|डगमगा|कष्ट रहता/, POS = /शुभ|उत्तम|लाभ|उन्नति|सफलता|सम्मान|विजय/;
    let exp = ''; try { const L = (ANB.card(k, p, A.lkh, Z.HM || undefined) || '').split(/<\/p>/).map(txt).filter(Boolean); exp = (NODE(p) ? L : L.slice(1)).find(l => l.length < 190 && !(A.s >= 60 && NEG.test(l) && !POS.test(l)) && !(A.s < 42 && POS.test(l) && !NEG.test(l))) || ''; } catch (e) { }
    if (exp && A.bad.length && NEG.test(exp)) exp += ` (कारण: ${A.bad.join(', ')})`;
    const lkx = Z.HM && A.lkh !== x.house ? ` <small>(लाल किताब: खाना ${A.lkh})</small>` : '';
    return `<div class="sm-pl ${bd[1]}"><div class="sm-ph">${B(p)}<span>${role} • ${obl(x.house)} भाव${lkx}</span><em>${bd[0]} ${A.s}%</em></div><p>${how}। ${eff}${exp ? ` <i class="sm-ex">✦ ${exp}</i>` : ''}</p></div>`;
  }
  function planetSec(k, Z, PL) {
    const q = k.planets, NAKN = i => (K.NAK[i] || [''])[0];
    const rows = P9.map(p => { const x = q[p], A = PL[p], bd = band(A.s); return `<tr><td>${em(p)} ${hi(p)}</td><td><div class="sm-bar ${bd[1]}"><i style="width:${A.s}%"></i><span>${A.s}%</span></div></td><td>${K.SIGN[x.sign]} ${Math.floor(x.deg)}°</td><td>${x.house}</td><td>${NAKN(x.nak)}-${x.pada}</td><td class="sm-tg">${A.tg.join(', ') || '—'}</td></tr>`; }).join('');
    let h = `<div class="tbl-wrap"><table class="tbl sm-pt"><thead><tr><th>ग्रह</th><th>कुल बल</th><th>राशि-अंश</th><th>भाव</th><th>नक्षत्र</th><th>स्थिति</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    h += `<p class="sm-note">कुल बल = राशि-बल (उच्च/स्व/मित्र/शत्रु/नीच) + नवमांश + भाव-स्थिति + अस्त/अवस्था + लाल किताब खाना + नाड़ी (पीछे का सहारा) + अष्टकवर्ग बिंदु — सब मिलाकर।</p>`;
    const ord = P9.slice().sort((a, b) => PL[b].s - PL[a].s);
    h += ord.map(p => pRow(k, p, PL[p], Z)).join('');
    // युति — दीप्तांश से तेज़/ढीली
    const ORB = { Sun: 15, Moon: 12, Mars: 8, Mercury: 7, Jupiter: 9, Venus: 7, Saturn: 9 }, orb = p => NODE(p) ? ORB[Astro.SIGN_LORD[q[p].sign]] || 8 : ORB[p];
    const Y = [];
    for (let i = 0; i < P9.length; i++) for (let j = i + 1; j < P9.length; j++) {
      const a = P9[i], b = P9[j]; if (q[a].sign !== q[b].sign) continue;
      const d = Math.abs(q[a].lon - q[b].lon), t = (NADI.J || {})[NADI.jk(a, b)]; if (!t) continue;
      Y.push(`<li>${em(a)}${em(b)} <b>${hi(a)}–${hi(b)}</b> (${obl(q[a].house)} भाव, ${d.toFixed(0)}° अंतर — ${d <= (orb(a) + orb(b)) / 2 ? 'तेज़ युति' : 'ढीली युति'}): ${t}</li>`);
    }
    if (Y.length) h += `<h4 class="sm-h4">🤝 ग्रह-युति (एक राशि में साथ)</h4><ul class="sm-ul">${Y.join('')}</ul>`;
    return h;
  }

  /* ================= 2. जीवन के 12 क्षेत्र — सभी पद्धतियाँ एक साथ ================= */
  function sarvT(k, h) {
    const L = lordOfH(k, h), lh = k.planets[L].house;
    switch (h) {
      case 1: return lh === 1 ? 'g' : lh === 8 ? 'b' : 'm';
      case 2: return KEN.includes(lh) ? 'g' : [3, 6, 8, 12].includes(lh) ? 'b' : 'm';
      case 3: return [1, 4, 6, 7, 10].includes(lh) ? 'g' : [3, 8, 12].includes(lh) ? 'b' : 'm';
      case 4: { const free = !KEN.some(hh => P9.some(p => MAL.includes(p) && k.planets[p].house === hh)); return KEN.includes(lh) && free ? 'g' : KEN.includes(lh) ? 'm' : 'b'; }
      case 5: return DUS.includes(lh) ? 'b' : 'g';
      case 6: return lh === 1 || DUS.includes(lh) ? 'g' : KEN.includes(lh) ? 'b' : 'm';
      case 7: return KEN.includes(lh) || [2, 3, 11].includes(lh) ? 'g' : 'm';
      case 8: return DUS.includes(lh) ? 'g' : 'm';
      case 9: return lh === 9 || KEN.includes(lh) ? 'g' : 'b';
      case 10: return lh === 1 || KEN.includes(lh) || TRI.includes(lh) ? 'g' : 'm';
      case 11: return lh === 1 || KEN.includes(lh) ? 'g' : DUS.includes(lh) ? 'b' : 'm';
      case 12: return DUS.includes(lh) ? 'g' : KEN.includes(lh) || [3, 11].includes(lh) ? 'b' : 'm';
    }
    return 'm';
  }
  function house(k, h, Z, PL) {
    const q = k.planets, sg = (k.lagnaSign + h - 1) % 12, L = lordOfH(k, h), lh = q[L].house, occ = P9.filter(p => q[p].house === h), R = [];
    let v = (PL[L].s - 50) * 0.35;
    if (lh === h) { v += 8; R.push({ w: 8, t: `स्वामी ${hi(L)} अपने ही भाव में` }); }
    else if (DUS.includes(lh) && !DUS.includes(h)) { v -= 9; R.push({ w: -9, t: `स्वामी ${hi(L)} ${obl(lh)} भाव (दुःस्थान) में` }); }
    else if (DUS.includes(lh) && DUS.includes(h)) { v += 5; R.push({ w: 5, t: `स्वामी ${hi(L)} ${obl(lh)} में — विपरीत राजयोग जैसा बचाव` }); }
    else if (KEN.includes(lh) || TRI.includes(lh)) { v += 6; R.push({ w: 6, t: `स्वामी ${hi(L)} ${obl(lh)} भाव (${KEN.includes(lh) ? 'केंद्र' : 'त्रिकोण'}) में` }); }
    else R.push({ w: 0.5, t: `स्वामी ${hi(L)} ${obl(lh)} भाव में` });
    if (['uchch', 'swa'].includes(q[L].dignity)) R.push({ w: 5, t: `स्वामी ${DIGS[q[L].dignity]}` });
    if (q[L].dignity === 'neech') R.push({ w: -6, t: 'स्वामी नीच' });
    if (q[L].combust && L !== 'Sun') R.push({ w: -4, t: 'स्वामी अस्त' });
    occ.forEach(p => { const good = BEN.includes(p) && !(p === 'Moon' && !Z.bright), up = UPA.includes(h); let w = (good ? 7 : up ? 4 : -7) * (0.6 + PL[p].s / 125); v += w; R.push({ w, t: `भाव में ${hi(p)}${!good && up ? ' (उपचय में शुभ)' : ''}`, p }); });
    P7.forEach(p => { if (q[p].house === h || !asp(p, q[p].house).includes(h)) return; if (p === 'Jupiter') { v += 6; R.push({ w: 6, t: 'गुरु की दृष्टि' }); } else if ((p === 'Saturn' || p === 'Mars') && !UPA.includes(h)) { v -= 3; R.push({ w: -3, t: `${hi(p)} की दृष्टि` }); } });
    const sav = Z.T && Z.T.ok ? Z.T.sav[sg] : null; if (sav != null) { v += cl((sav - 28) * 1.2, -10, 10); if (sav >= 31 || sav <= 24) R.push({ w: (sav - 28) * 0.7, t: `अष्टकवर्ग ${sav} बिंदु` }); }
    const kr = h === 7 && Z.g === 'F' ? 'Jupiter' : KARAKA[h]; v += (PL[kr].s - 50) * 0.15;
    const ved = cl(50 + v, 5, 95);
    let lk = null; if (Z.HM) { const lo = P9.filter(p => Z.HM[p] === h); lk = lo.length ? 50 + 22 * lo.reduce((a, p) => a + AVLK.lvl(Z.o, p, h), 0) / lo.length : 50 + 11 * AVLK.lvl(Z.o, L, Z.HM[L]); }
    const nk = NKAR(Z.g)[h], nd = nk && PL[nk].nd ? { g: 70, m: 50, b: 32 }[PL[nk].nd.st.t] : null;
    const sv = { g: 70, m: 50, b: 32 }[sarvT(k, h)];
    let an = null; try { const m = (ANB.house(k, h, Z.HM || undefined) || '').match(/बल (\d+)%/); if (m) an = +m[1]; } catch (e) { }
    let dv = null, dn = '';
    if (h === 7 && Z.D9) { dn = 'नवमांश'; dv = (DS[Z.D9.pl[L].d9] + DS[Z.D9.pl[kr].d9]) / 2; }
    if (h === 10 && Z.V10) { dn = 'दशमांश'; dv = DS[NAVA.dig(L, Z.V10[L])] || 50; }
    if (h === 5 && Z.V7) { dn = 'सप्तांश'; dv = DS[NAVA.dig(L, Z.V7[L])] || 50; }
    const parts = [[ved, 0.5], [an, 0.17], [lk, 0.13], [sv, 0.1], [nd, 0.05], [dv, 0.05]].filter(x => x[0] != null);
    const sc = Math.round(parts.reduce((a, x) => a + x[0] * x[1], 0) / parts.reduce((a, x) => a + x[1], 0));
    const sys = [['वैदिक', ved], ['लाल किताब', lk], ['अनुभव', an], ['शास्त्रोक्त', sv], ['नाड़ी', nd], [dn, dv], ['अष्टकवर्ग', sav == null ? null : sav >= 28 ? 68 : sav >= 25 ? 50 : 32]].filter(x => x[0] && x[1] != null);
    return { h, sg, L, lh, occ, R, sc, sys, sav, kr };
  }
  const TP = {
    1: { ic: '🧍', t: 'व्यक्तित्व, स्वभाव व शरीर', g: 'आपका व्यक्तित्व मज़बूत और प्रभावशाली है — लोग आपकी बात मानते हैं।', m: 'व्यक्तित्व संतुलित है — आत्मविश्वास उम्र के साथ बढ़ता जाता है।', b: 'आत्मविश्वास कभी-कभी डगमगाता है — अनुशासन और नियमित दिनचर्या ही आपकी असली ताकत बनेंगे।' },
    2: { ic: '💰', t: 'धन, परिवार व वाणी', lk: 'money', g: 'धन संचय की अच्छी क्षमता है — परिवार और वाणी दोनों सहायक हैं।', m: 'धन आता रहेगा, पर टिकाने के लिए बचत का अनुशासन चाहिए।', b: 'धन रुकने में कठिनाई रहती है — खर्च, उधार और ज़मानत से सावधान रहें।' },
    3: { ic: '💪', t: 'पराक्रम, भाई-बहन व संवाद', g: 'साहस और मेहनत आपकी पहचान है — भाई-बहन और मित्र साथ देते हैं।', m: 'हिम्मत है, पर उसे सही मौके पर लगाना होगा — भाई-बहन से संबंध सामान्य।', b: 'आत्मबल को बार-बार जगाना पड़ेगा — भाई-बहन से मतभेद को बढ़ने न दें।' },
    4: { ic: '🏠', t: 'घर, माता, वाहन व मन की शांति', lk: 'home', g: 'घर-परिवार का सुख अच्छा है — मकान और वाहन का योग मज़बूत है।', m: 'मकान-वाहन मिलेगा, पर कुछ संघर्ष या देरी के बाद।', b: 'मन की शांति और घर-सुख के लिए अधिक प्रयास चाहिए — माता के स्वास्थ्य का ध्यान रखें।' },
    5: { ic: '🎓', t: 'शिक्षा, बुद्धि, संतान व प्रेम', lk: 'child', g: 'बुद्धि तेज़ है और संतान-सुख का योग अच्छा है।', m: 'शिक्षा और संतान दोनों में सफलता मिलेगी, थोड़े धैर्य के साथ।', b: 'पढ़ाई और संतान के विषय में धैर्य, उपाय और सही समय का ध्यान ज़रूरी है।' },
    6: { ic: '🩺', t: 'स्वास्थ्य, शत्रु, कर्ज़ व सेवा', lk: 'health', g: 'रोग और शत्रु आप पर हावी नहीं हो पाते — प्रतियोगिता और मुकदमे में जीत का योग।', m: 'सेहत सामान्यतः ठीक रहेगी — छोटी लापरवाही को समय पर संभालें।', b: 'सेहत, कर्ज़ और विवादों में सतर्क रहें — रोकथाम ही सबसे बड़ा बचाव है।' },
    7: { ic: '💍', t: 'विवाह, जीवनसाथी व साझेदारी', lk: 'marriage', g: 'दांपत्य-सुख का योग अच्छा है — जीवनसाथी सहयोगी और भाग्यशाली रहेगा।', m: 'विवाह-सुख मिलेगा — आपसी समझ और धैर्य से रिश्ता मज़बूत होगा।', b: 'विवाह में देरी या मतभेद के योग हैं — सही मिलान और धैर्य से ही सुख मिलेगा।' },
    8: { ic: '🔮', t: 'अचानक घटनाएँ, आयु व ससुराल', g: 'आयु-बल अच्छा है — अचानक लाभ, बीमा, विरासत या शोध से फ़ायदा संभव।', m: 'जीवन में अचानक मोड़ आते हैं, पर आप संभल जाते हैं — बीमा और बचत रखें।', b: 'अचानक रुकावटों से सावधान — वाहन, सेहत और गुप्त विरोधियों पर ध्यान रखें।' },
    9: { ic: '🙏', t: 'भाग्य, धर्म, पिता व गुरु', g: 'भाग्य साथ देता है — पिता, गुरु और धर्म से बड़ा सहारा मिलता है।', m: 'भाग्य मेहनत के बाद जागता है — बड़ों का आशीर्वाद काम आएगा।', b: 'भाग्य के लिए पुरुषार्थ अधिक करना होगा — पिता और गुरुजनों से संबंध संभालकर रखें।' },
    10: { ic: '💼', t: 'करियर, कर्म व प्रतिष्ठा', lk: 'job', g: 'करियर में ऊँचा पद और प्रतिष्ठा पाने का मज़बूत योग है।', m: 'करियर में स्थिर उन्नति होगी — सही क्षेत्र चुनना ही सबसे बड़ा निर्णय है।', b: 'करियर में संघर्ष और बदलाव के योग हैं — धैर्य और कौशल से ही स्थिरता आएगी।' },
    11: { ic: '📈', t: 'आय, लाभ व इच्छा-पूर्ति', g: 'आय के कई स्रोत बनेंगे — बड़े भाई-बहन और मित्रों से लाभ।', m: 'आय स्थिर रहेगी — बड़े लाभ के लिए सही समय का इंतज़ार करें।', b: 'लाभ में रुकावटें आती हैं — साझेदारी और उधार सोच-समझकर करें।' },
    12: { ic: '✈️', t: 'खर्च, विदेश व आध्यात्म', lk: 'foreign', g: 'खर्च शुभ कामों में होगा — विदेश या दूर स्थान से लाभ का योग।', m: 'खर्च और आय में संतुलन रखना होगा — यात्राएँ लाभदायक रहेंगी।', b: 'खर्च पर नियंत्रण ज़रूरी — नींद, अस्पताल और अनावश्यक यात्रा के खर्च से बचें।' }
  };
  /* QA (सिद्धांत) इंजन से समय व निर्णय */
  const qaOf = (Z, id) => (Z.QA || []).find(x => x.id === id);
  const qaWin = (Z, id) => { const a = qaOf(Z, id); if (!a) return ''; const h = (a.a || '').replace(/<p class="qa-past">[\s\S]*?<\/p>/g, '').replace(/🔙[^<]*<b>[^<]*<\/b>/g, ''); const m = h.match(/संभावित समय:\s*<b>([^<]+)<\/b>/) || h.match(/श्रेष्ठ समय:\s*<b>([^<]+)<\/b>/) || h.match(/<b>([^<]*\d{4}[^<]*)<\/b>/); return m ? m[1].trim() : ''; };
  const winOf = (k, h, kr, age) => { try { const w = pick(winFind(k, [['L' + h, 3], ['in' + h, 2.5], [kr, 1.2]], { houses: [h], minAge: age || 0 })); return w.first ? txt(winTxt(w.first)) : ''; } catch (e) { return ''; } };
  function extras(k, H, Z, PL, u) {
    const q = k.planets, h = H.h, X = [], ls = k.lagnaSign, LG = K.LAGNA[ls] || {};
    if (h === 1) {
      X.push(`🧬 ${sent1(LG.n)} 🌙 मन: ${sent1(K.RASHI[q.Moon.sign]).replace(/^मन\s+/, '')}`);
      if (LG.body) X.push(`👤 बनावट: ${LG.body}`);
      { const nk = q.Moon.nak, gm = [0, 8, 9, 17, 18, 26].includes(nk), row = Z.SV ? (Z.SV.B.G.nak || []).find(r => r.t !== 'u' && r.t !== 'm') : null; X.push(`🌟 जन्म-नक्षत्र: <b>${(K.NAK[nk] || [''])[0]}</b> चरण ${q.Moon.pada} (स्वामी ${hi(K.NAK[nk][1])}) — ${gm ? (row ? sent1(txt(row.tx)) : 'गंडमूल — शांति आवश्यक') : 'गंडमूल नहीं, शांति की आवश्यकता नहीं'}`); }
      if (LG.plus) X.push(`✅ गुण: ${LG.plus.slice(0, 3).join(', ')} • ⚠️ ध्यान रखें: ${(LG.minus || []).slice(0, 2).join(', ')}`);
    }
    if (h === 5) {
      const c = qaOf(Z, 'child'); if (c) { const n = (c.a.match(/<p>संतान संख्या का संकेत:([\s\S]*?)<\/p>/) || [])[1], o = (c.a.match(/<p>क्रम:([\s\S]*?)<\/p>/) || [])[1]; if (n) X.push(`👶 संतान-संख्या का संकेत: ${txt(n)}${o ? ` • क्रम: ${txt(o)}` : ''}`); }
      X.push(`📚 पढ़ाई: बुध ${band(PL.Mercury.s)[0]}, गुरु ${band(PL.Jupiter.s)[0]} — ${PL.Mercury.s + PL.Jupiter.s >= 120 ? 'उच्च शिक्षा व विशेषज्ञता का योग' : 'लगन से पढ़ाई में सफलता'}।`);
    }
    if (h === 7) {
      const L7 = H.L; if (K.SPOUSE && K.SPOUSE[L7]) X.push(`💑 जीवनसाथी: ${sent1(K.SPOUSE[L7])}`);
      const d = T(() => vivahDisha(k)); if (d) X.push(`🧭 विवाह की दिशा: <b>${d.d}</b> — ${d.dist}।`);
      const occ7 = P9.filter(p => q[p].house === 7), pr = ['Moon', 'Venus', ...occ7].filter((p, i, a) => a.indexOf(p) === i && occ7.includes(p)).concat([L7]).slice(0, 2);
      if (typeof NAMAK !== 'undefined') T(() => {
        const ak = lon => { const w = 360 / 27, n = Math.floor((lon % 360) / w), pd = Math.floor(((lon % 360) % w) / (w / 4)); return NAMAK[n][pd]; };
        const kr = u.g === 'F' ? 'Jupiter' : 'Venus', l7 = (k.lagnaSign * 30 + k.lagnaDeg + 180) % 360;
        const src = [['सप्तम भाव का आरंभ-बिंदु', ak(l7)], ['सप्तमेश ' + K.P[L7].hi, ak(q[L7].lon)], [(u.g === 'F' ? 'पति' : 'पत्नी') + '-कारक ' + K.P[kr].hi, ak(q[kr].lon)]];
        occ7.slice(0, 2).forEach(p => src.push(['सप्तम में ' + K.P[p].hi, ak(q[p].lon)]));
        const cnt = {}; src.forEach(x => cnt[x[1]] = (cnt[x[1]] || 0) + 1);
        const strong = Object.keys(cnt).filter(a => cnt[a] > 1), first = src.map(x => x[1]).filter((a, i, r) => r.indexOf(a) === i);
        X.push(`🔤 जीवनसाथी के नाम का संभावित पहला अक्षर: <b>${first.slice(0, 4).join(', ')}</b> (${src.slice(0, 3).map(x => x[0] + ' → ' + x[1]).join(' • ')})${strong.length ? ` — <b>${strong.join(', ')}</b> एक से अधिक संकेतों में आया, इसलिए अधिक संभावित` : ''}। यह संकेत मात्र है, निर्णय का आधार नहीं।`);
      });
      const lv = qaOf(Z, 'love'); if (lv) { const t = clean(sent1(txt(lv.s || lv.a))); if (t) X.push('💞 ' + t); }
      const D = Z.D; if (D) { const m = [...D.G].find(d => /मांगलिक/.test(d.n)); if (m && m.st !== 'no') X.push(`${m.st === 'mild' ? '🟠' : '🔴'} मांगलिक: ${m.st === 'mild' ? 'आंशिक / शमित' : 'हाँ'} — ${sent1(txt(m.how))}`); else X.push('🟢 मांगलिक दोष नहीं।'); }
    }
    if (h === 9) X.push(`👨 पिता का कारक सूर्य ${band(PL.Sun.s)[0]} (${PL.Sun.s}%) — ${PL.Sun.s >= 55 ? 'पिता से सहयोग व मान' : 'पिता से वैचारिक दूरी संभव, सम्मान बनाए रखें'}।`);
    if (h === 10) {
      const l10 = H.L, in10 = P9.filter(p => q[p].house === 10), cand = [...new Set([l10, ...in10, ...P7.slice().sort((a, b) => PL[b].s - PL[a].s).slice(0, 2)])].slice(0, 3);
      if (PHAL && PHAL.FIELD) X.push(`🧭 उपयुक्त क्षेत्र: ${cand.map(p => `${em(p)} ${PHAL.FIELD[p]}`).join(' • ')}`);
      const PREP = { Sun: 'UPSC/PCS, प्रशासनिक पद', Moon: 'नर्सिंग/मेडिकल सहायक, होटल-खाद्य', Mars: 'पुलिस/सेना/SSC GD, सिविल-मैकेनिकल', Mercury: 'बैंक, SSC CGL, CA/कॉमर्स, IT', Jupiter: 'शिक्षक (TET/NET), कानून, बैंक PO', Venus: 'कला/मीडिया/फ़ैशन, होटल-पर्यटन, फ़ाइनेंस', Saturn: 'रेलवे (RRB), ITI/पॉलिटेक्निक, क्लर्क', Rahu: 'IT/सॉफ़्टवेयर, रिसर्च, एविएशन', Ketu: 'रिसर्च/कोडिंग, आयुर्वेद-ज्योतिष' };
      X.push(`📚 किसकी तैयारी करें: ${cand.slice(0, 2).map(p => PREP[p]).join(' • ')}`);
      const jb = qaOf(Z, 'jobbiz'); if (jb) { const m = (jb.a || '').match(/✅\s*<b>([^<]+)<\/b>/); if (m) X.push('⚖️ ' + m[1].trim()); }
      const gv = qaOf(Z, 'govt'); if (gv) { const m = (gv.a || '').match(/योग:\s*<b>([^<]+)<\/b>/); if (m) X.push(`🏛️ सरकारी नौकरी का योग: <b>${m[1]}</b>`); }
    }
    if (h === 12) { const f = qaOf(Z, 'foreign'); if (f) { const t = clean(sent1(txt(f.a))); if (t) X.push('✈️ ' + t); } }
    // स्त्री-कुंडली सूत्र (कठोर नहीं)
    if (u.g === 'F' && Z.SV && SARV.ST) H.occ.forEach(p => { const r = (SARV.ST[h] || {})[p]; if (r && r[0] !== 'a') X.push(`👩 ${hi(p)} ${obl(h)} भाव में — ${r[1]}`); });
    T(() => ANU.house(k, u, h, H, PL)) && T(() => ANU.house(k, u, h, H, PL)).forEach(x => X.push(x));
    return X;
  }
  const QID = { 2: 'money', 4: 'home', 5: 'child', 6: 'health', 7: 'marriage', 10: 'job', 12: 'foreign' };
  const TLB = { 2: 'धन-लाभ का प्रबल समय', 4: 'मकान/वाहन का समय', 5: 'संतान-प्राप्ति का समय', 6: 'सेहत में सावधानी का समय', 7: 'विवाह का संभावित समय', 10: 'नौकरी/उन्नति का समय', 12: 'विदेश-यात्रा का समय', 3: 'पराक्रम-सफलता का समय', 9: 'भाग्योदय का समय', 11: 'बड़े लाभ का समय', 1: 'व्यक्तिगत उन्नति का समय' };
  function hCard(k, H, Z, PL, u) {
    const d = TP[H.h], st = STAR(H.sc), bd = st >= 4 ? 'g' : st === 3 ? 'm' : 'b';
    let main = d[bd];
    const dom = H.occ.length ? H.occ.slice().sort((a, b) => Math.abs(PL[b].s - 50) - Math.abs(PL[a].s - 50))[0] : H.L;
    const KWL = { money: '💸 धन का रास्ता', home: '🏡 घर का स्वरूप', child: '👶 संतान का स्वभाव', health: '🩺 मुख्य ध्यान', marriage: '💞 दांपत्य का रंग', foreign: '🧳 यात्रा का स्वरूप' };
    let kwl = ''; if (d.lk && KWL[d.lk] && AVLK.TOPIC[d.lk] && AVLK.TOPIC[d.lk].kw[dom]) kwl = `${KWL[d.lk]}: ${AVLK.TOPIC[d.lk].kw[dom]} (${hi(dom)})${d.lk === 'health' && (K.LAGNA[k.lagnaSign] || {}).health ? ` • लग्न के अनुसार ${K.LAGNA[k.lagnaSign].health}` : ''}।`;
    const X = extras(k, H, Z, PL, u); if (kwl) X.unshift(kwl);
    const rs = H.R.filter(r => Math.abs(r.w) >= 2).sort((a, b) => Math.abs(b.w) - Math.abs(a.w)).slice(0, 4);
    const ok = H.sys.filter(s => s[1] >= 57).length, bad = H.sys.filter(s => s[1] < 43).length;
    const sys = H.sys.map(([n, v]) => `<span class="${v >= 57 ? 'y' : v < 43 ? 'n' : 'm'}">${n} ${v >= 57 ? '✓' : v < 43 ? '✗' : '~'}</span>`).join('');
    let tw = ''; if (H.h !== 8) { tw = QID[H.h] ? qaWin(Z, QID[H.h]) : ''; if (!tw && H.h === 9) tw = winOf(k, H.h, H.kr, 16); }
    return `<div class="sm-h sm-${bd}" id="sm-h${H.h}"><div class="sm-hh"><span class="sm-ic">${d.ic}</span><div><b>${d.t}</b><small>${obl(H.h)} भाव • ${K.SIGN[H.sg]} • स्वामी ${hi(H.L)}</small></div><em class="sm-st s${st}">${'★'.repeat(st)}${'☆'.repeat(5 - st)}<i>${STL[st]} ${H.sc}%</i></em></div>
      <p class="sm-main">${main}</p>${X.map(x => `<p class="sm-x">${x}</p>`).join('')}
      <p class="sm-why">🔍 ${rs.map(r => `<span class="${r.w > 0 ? 'y' : 'n'}">${r.w > 0 ? '✓' : '✗'} ${r.t}</span>`).join('')}</p>
      <div class="sm-sys">${sys}<small>${ok} / ${H.sys.length} पद्धतियाँ अनुकूल${bad ? `, ${bad} प्रतिकूल` : ''}</small></div>${tw ? `<p class="sm-t">⏳ ${TLB[H.h]}: <b>${tw}</b></p>` : ''}</div>`;
  }

  /* ================= 3. योग, दोष व ऋण — एक सूची ================= */
  function yogaSec(k, Z) {
    const SA = (typeof SAAR !== 'undefined' && SAAR.data && SAAR.data()) || { S: [], I: [] };
    const G = (SA.S || []).filter(s => !/^(उच्च|स्वराशि) /.test(s.t)).map(s => ({ t: s.t, d: s.d, act: s.act }));
    const seen = new Set(G.map(x => x.t));
    if (Z.SV) (Z.SV.B.G.yog || []).filter(r => r.t === 'g').forEach(r => { const m = String(r.tx).match(/<b>([^<]{3,40})<\/b>/); if (!m || !/योग|केसरी|राजा|मंत्री|नृप/.test(m[1])) return; const nm = m[1].replace(/["“”]/g, '').trim(); if ([...seen].some(s => nm.includes(s) || s.includes(nm))) return; seen.add(nm); const t = txt(r.tx); G.push({ t: nm, d: t.split('—')[0].trim(), act: false }); });
    const Bd = (SA.I || []).filter(x => !x.pl && !/साढ़ेसाती|मांगलिक/.test(x.t)).map(x => ({ t: x.t, how: x.how, eff: x.eff, act: x.act, mild: x.mild }));
    const row = (c, t, d, a, m) => `<div class="sm-y ${c}"><div><b>${t}</b>${m ? '<i class="mi">आंशिक/शमित</i>' : ''}${a ? `<i class="ac">${c === 'g' ? '✨ अभी जागा' : '🔴 अभी असर में'}</i>` : ''}</div><p>${d}</p></div>`;
    let h = `<h4 class="sm-h4">🏆 शुभ योग व ताकत (${G.length})</h4>` + (G.length ? G.slice(0, 9).map(x => row('g', x.t, x.d, x.act)).join('') : '<p class="sm-note">विशेष योग नहीं — ग्रहों के सामान्य बल से फल मिलेगा।</p>');
    const SY = Z.o ? T(() => AVLK.soye(Z.o)) : null;
    if (SY && (SY.p.length || SY.h.length)) h += `<p class="sm-note">😴 लाल किताब — ${SY.p.length ? `सोए ग्रह: <b>${SY.p.map(hi).join(', ')}</b> (इनकी वस्तु का प्रयोग/दान व इनके रिश्तेदार की सेवा से पूरा फल जागता है)` : 'कोई ग्रह सोया नहीं'}${SY.h.length ? `; सोए घर: खाना <b>${SY.h.join(', ')}</b> (इनके विषय देर से जागते हैं)` : ''}।</p>`;
    h += `<h4 class="sm-h4">⚠️ दोष व ऋण (${Bd.length})</h4>` + (Bd.length ? Bd.slice(0, 10).map(x => row('b', x.t, `${x.how ? txt(x.how) + ' → ' : ''}${txt(x.eff)}`, x.act, x.mild)).join('') : '<p class="sm-note">कोई बड़ा दोष नहीं।</p>');
    h += `<p class="sm-note">इन दोषों के उपाय नीचे "उपाय" खंड में एक साथ दिए हैं — कम उपाय, अधिक दोषों पर असर।</p>`;
    return h;
  }

  /* ================= 4. समय-चक्र ================= */
  function timeSec(k, Z, PL, X) {
    const now = new Date(), MD = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], AD = MD.antar.find(a => a.start <= now && a.end > now) || MD.antar[0];
    const y = d => d.getFullYear(), dm = d => d.toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' });
    const TS = ['', 'व्यक्तित्व', 'धन', 'पराक्रम', 'घर-सुख', 'शिक्षा-संतान', 'सेवा-प्रतियोगिता', 'विवाह-साझेदारी', 'शोध व अचानक बदलाव', 'भाग्य-धर्म', 'करियर', 'आय-लाभ', 'खर्च-विदेश'], topics = p => [...new Set([...PL[p].own, k.planets[p].house])].map(h => TS[h]).slice(0, 3);
    const nw = qaOf(Z, 'now'), nv = nw ? sent1(txt(nw.s || nw.a)).replace(/^अभी:\s*/, '') : '';
    let h = `<div class="sm-now"><b>🔮 अभी: ${B(MD.lord)} महादशा (${y(MD.start)}–${y(MD.end)}) › ${B(AD.lord)} अंतर्दशा (${dm(AD.end)} तक)</b>
      <p>${sent1(K.DASHA_PHAL[MD.lord] || '')} आपकी कुंडली में ${hi(MD.lord)} ${band(PL[MD.lord].s)[0]} (${PL[MD.lord].s}%) है, इसलिए इस दशा में <b>${topics(MD.lord).join(', ')}</b> के विषय आगे रहते हैं; अंतर्दशा-स्वामी ${hi(AD.lord)} (${band(PL[AD.lord].s)[0]}) ${topics(AD.lord).join(', ')} को सक्रिय करता है।${nv ? ` कुल मिलाकर अभी का समय: <b>${nv.replace(/।$/, '')}</b>।` : ''}</p></div>`;
    const M = T(() => MONTHW.data(k)) || [];
    const ty = p => { const s = PL[p].s; return s >= 60 ? 'g' : s >= 45 ? 'm' : 'b'; };
    h += `<h4 class="sm-h4">🔸 ${hi(MD.lord)} महादशा की अंतर्दशाएँ</h4><div class="sm-md">${MD.antar.map(a => `<span class="${ty(a.lord)}${a === AD ? ' cur' : ''}">${em(a.lord)} <b>${hi(a.lord)}</b>${a === AD ? ' ◀ अभी' : ''}<small>${dm(a.start)} – ${dm(a.end)} • ${topics(a.lord).slice(0, 2).join(', ')}</small></span>`).join('')}</div>`;
    if (M.length) h += `<h4 class="sm-h4">🗓️ अगले 12 महीने — माह-वार</h4><div class="sm-mo2">${M.map(r => `<p>${r.T[0]} <b>${r.a0.toLocaleDateString('hi-IN', { month: 'short', year: '2-digit' })}</b> <small>${hi(r.ad)}›${hi(r.pd)}</small> — ${[...new Set([...topics(r.ad).slice(0, 1), ...topics(r.pd).slice(0, 1)])].join(', ')}</p>`).join('')}</div><p class="sm-note">🌟 बहुत शुभ • 🟢 शुभ • 🟡 मिला-जुला • 🟠 सावधानी — दशा-स्वामियों के बल से; साथ में उस माह आगे रहने वाले विषय।</p>`;
    const age = d => Math.max(0, Math.floor((d - k.birth) / 31557600000));
    h += `<h4 class="sm-h4">⏳ जीवन की महादशाएँ</h4><div class="sm-md">${k.dasha.list.filter(d => age(d.start) < 100).map(d => { const s = PL[d.lord].s, c = s >= 60 ? 'g' : s >= 45 ? 'm' : 'b', cur = d === MD; return `<span class="${c}${cur ? ' cur' : ''}">${em(d.lord)} <b>${hi(d.lord)}</b><small>${y(d.start < k.birth ? k.birth : d.start)}–${y(d.end)} • आयु ${age(d.start)}–${age(d.end)}</small></span>`; }).join('')}</div>`;
    // साढ़ेसाती + गोचर + नाड़ी-सक्रियता
    const L = [];
    const ss = X.ss; if (ss && ss.ph) L.push(`🪐 <b>शनि की साढ़ेसाती — ${['', 'पहला', 'दूसरा (शिखर)', 'तीसरा'][ss.ph]} चरण</b>${ss.end ? ` (${dm(ss.end)} तक)` : ''} — मेहनत अधिक, फल देर से; हनुमान व शनि उपाय लाभ देंगे।`);
    else { const S = T(() => VEDX.satur(k)) || [], nx = S.find(x => x.start > now); if (nx) L.push(`🪐 अगली साढ़ेसाती/ढैया: ${dm(nx.start)} से।`); }
    const tr = T(() => Astro.transit(now)); if (tr) { const hj = ((tr.Jupiter - k.lagnaSign + 12) % 12) + 1, hm = ((tr.Jupiter - k.planets.Moon.sign + 12) % 12) + 1; const jb = Z.T && Z.T.ok ? Z.T.bav.Jupiter[tr.Jupiter] : null; L.push(`🟡 गुरु गोचर: ${K.SIGN[tr.Jupiter]} — लग्न से ${obl(hj)}, चंद्र से ${obl(hm)} भाव में ${[2, 5, 7, 9, 11].includes(hm) ? '(शुभ — उन्नति का सहारा)' : '(सामान्य — धैर्य रखें)'}${jb != null ? `; गुरु के अष्टकवर्ग में ${jb} बिंदु — ${jb >= 4 ? 'फल अच्छा मिलेगा' : 'फल हल्का रहेगा'}` : ''}।`); }
    const KR = { Sun: 'पिता/सरकार', Moon: 'माता/मन', Mars: X.g === 'F' ? 'पति' : 'भाई/भूमि', Mercury: 'शिक्षा/व्यापार', Jupiter: X.g === 'F' ? 'पति-सुख/धर्म' : 'स्वयं/ज्ञान', Venus: X.g === 'F' ? 'स्वयं/सुख' : 'पत्नी/सुख', Saturn: 'कर्म/नौकरी' };
    const act = P7.filter(p => { try { const g = NADI.an(k, p).gu; return g && g.now; } catch (e) { return false; } });
    if (Z.o && typeof AVK !== 'undefined' && AVK.B) { const VS = T(() => { const run = AVLK.ageOn(AVK.B, now) + 1, v = AVLK.varsh(Z.o, run); return { run, v }; }); if (VS) { const v = VS.v, lv = p => AVLK.lvl(Z.o, p, v[p]), gd = P9.filter(p => lv(p) > 0), bd = P9.filter(p => lv(p) < 0).sort((a, b) => PL[a].s - PL[b].s), f = p => `${hi(p)} (खाना ${v[p]})`; L.push(`📕 इस वर्ष (${VS.run}वाँ साल) का लाल किताब वर्षफल — शुभ: <b>${gd.map(f).join(', ') || '—'}</b> • सावधानी: <b>${bd.map(f).join(', ') || '—'}</b>${bd.length ? `। ${hi(bd[0])}: ${sent1(AVLK.PH[bd[0]][v[bd[0]] - 1][1])}` : '।'}`); } }
    const YO = T(() => VEDX.yogini(k)) || [], yc = YO.find(x => x.st <= now && x.en > now); if (yc && yc.y) L.push(`🌸 योगिनी दशा: <b>${yc.y[0]}</b> (${hi(yc.y[2])}, ${y(yc.st)}–${y(yc.en)}) — ${yc.y[3]}`);
    const CH = T(() => VEDX.chara(k)) || [], cc = CH.find(x => x.start <= now && x.end > now); if (cc) { const hh = ((cc.s - k.lagnaSign + 12) % 12) + 1; L.push(`🧿 जैमिनि चर दशा: <b>${K.SIGN[cc.s]}</b> (${y(cc.start)}–${y(cc.end)}) — लग्न से ${obl(hh)} भाव (${TS[hh]}) के विषय सक्रिय।`); }
    if (K.P[MD.lord].mantra) L.push(`📿 चालू दशा का मंत्र: <b>${K.P[MD.lord].mantra}</b> — रोज़ 108 बार, 40 दिन।`);
    if (act.length) L.push(`🧭 नाड़ी-गोचर: गुरु इस समय ${act.map(p => `<b>${KR[p]}</b>`).join(', ')} के कारक को सक्रिय कर रहा है — इस वर्ष ये विषय आगे बढ़ेंगे।`);
    if (L.length) h += `<div class="sm-tr">${L.map(x => `<p>${x}</p>`).join('')}</div>`;
    return h;
  }

  /* ================= 5. उपाय — एक जगह ================= */
  function upaySec(k, Z, PL) {
    const SA = (typeof SAAR !== 'undefined' && SAAR.data && SAAR.data()) || {}, O = on(), L = s => O ? s : (typeof lockChip === 'function' ? lockChip('उपाय-विधि') : '🔒');
    const forP = p => [...new Set([...PL[p].own, k.planets[p].house])].map(h => (TP[h] || {}).t).filter(Boolean).slice(0, 3).map(t => t.split(',')[0]).join(', ');
    let h = '';
    const pl = SA.pl || T(() => ratnaPlan(k));
    if (pl && typeof ratnaCard === 'function') h += ratnaCard(pl.main, 'मुख्य रत्न', pl) + `<p class="sm-note">🙏 इष्ट: <b>${(typeof ISHTA_FULL !== 'undefined' && ISHTA_FULL[ISTP(k, pl.main)]) || ''}</b>${pl.sup && pl.sup.length ? ` • सहायक रत्न: ${pl.sup.map(p => RATNA[p] ? RATNA[p].g.split(' (')[0] : hi(p)).join(', ')}` : ''}${pl.avoid && pl.avoid.length ? ` • ❌ न पहनें: ${pl.avoid.map(p => RATNA[p] ? RATNA[p].g.split(' (')[0] : hi(p)).join(', ')}` : ''}</p>`;
    if (SA.pickR && SA.pickR.length) h += `<h4 class="sm-h4">🛡️ मुख्य उपाय — कम उपाय, अधिक असर</h4>` + SA.pickR.map((r, i) => `<div class="sm-u"><b>${i + 1}. ${r.t}</b><p>✔ ठीक करता है: ${(SA.covN ? SA.covN(r) : []).slice(0, 6).join(', ') || '—'}</p><p>${L(r.how)}</p></div>`).join('');
    const rin = (SA.I || []).filter(x => /ऋण/.test(x.t) && x.u);
    if (rin.length) h += `<h4 class="sm-h4">📕 लाल किताब ऋण-उपाय (एक बार, परिवार सहित)</h4>` + rin.map(x => `<div class="sm-u"><b>${x.t}</b><p>${L(txt(x.u))}</p></div>`).join('');
    const lkb = Z.HM ? P9.filter(p => AVLK.lvl(Z.o, p, Z.HM[p]) < 0).sort((a, b) => PL[a].s - PL[b].s).slice(0, 3) : [];
    if (lkb.length) h += `<h4 class="sm-h4">📕 लाल किताब उपाय (अशुभ खाने के ग्रह)</h4>` + lkb.map(p => `<div class="sm-u">${B(p)} <small>खाना ${Z.HM[p]} • लाभ: ${forP(p)}</small><p>${L(AVLK.PH[p][Z.HM[p] - 1][2])}</p></div>`).join('');
    const wk = P7.slice().sort((a, b) => PL[a].s - PL[b].s)[0], UP = (typeof SARV !== 'undefined' && SARV.UP) || null;
    if (UP && wk) h += `<h4 class="sm-h4">🎁 दान व जप — सबसे कमज़ोर ग्रह ${B(wk)} (${PL[wk].s}%)</h4><div class="sm-u"><p>लाभ: ${forP(wk)}</p><p>${L(`दान: ${UP.DAAN[wk]} • समय: ${UP.DT[wk]} • जप-संख्या: ${UP.JAP[wk].toLocaleString('hi-IN')}`)}</p></div>`;
    if (Z.DO) h += `<h4 class="sm-h4">✅ क्या करें • 🚫 क्या न करें</h4>${Z.DO}`;
    h += `<p class="sm-note">एक समय में एक ग्रह का उपाय, 40–43 दिन बिना रुके; उपाय दिन में (सूर्योदय से सूर्यास्त)। रत्न विशेषज्ञ से जाँचकर ही पहनें।</p>`;
    return h;
  }

  /* ================= 6. गहन (केवल ज्योतिषी/सुप्रीम) ================= */
  function deepSec(k, Z) {
    const SV = Z.SV; if (!SV) return '';
    const AR = SV.B.AR || [], RK = SV.B.RK || [];
    if (!on()) {
      const cats = [...new Set(AR.map(a => a.c))];
      return `<div class="sm-lock"><b>${AR.length} कठोर/अरिष्ट सूत्र और ${RK.length} रक्षा-योग इस कुंडली पर लागू</b><small>${cats.slice(0, 2).map(c => c + '-विचार').join(' • ')}${cats.length > 2 ? ` • +${cats.length - 2} और` : ''}</small></div>` + (typeof lockAV === 'function' ? lockAV(`सभी ${AR.length} गहन सूत्र — कारण, सक्रिय समय व रक्षा-योग`, 'केवल सुप्रीम पैक (ज्योतिषी) में — विवेक से प्रयोग हेतु') : '');
    }
    const by = {}; AR.forEach(a => (by[a.c] = by[a.c] || []).push(a));
    let h = `<p class="sm-warn">⚠️ ज्योतिषी हेतु: ये शास्त्र के कठोर सूत्र हैं — दशा, गोचर और रक्षा-योग तौलकर ही, विवेक व करुणा से बताएँ।</p>`;
    h += Object.keys(by).map(c => `<div class="sm-ar"><b>${c}-विचार</b>${by[c].map(a => `<p>🔴 ${a.tx}</p>`).join('')}</div>`).join('');
    if (Z.SG) h += `<h4 class="sm-h4">🔴 गहन फलादेश — कष्टकारी योग व वर्ष</h4>${Z.SG}`;
    h += `<div class="sm-ar g"><b>🛡️ रक्षा-योग</b>${RK.length ? RK.map(r => `<p>🛡️ ${r.tx}</p>`).join('') : '<p>विशेष रक्षा-योग नहीं — उपाय को प्राथमिकता दें।</p>'}</div>`;
    return h;
  }

  /* ================= 7. वर्ग कुंडलियाँ व तालिकाएँ (परिशिष्ट) ================= */
  function apxSec(k, Z) {
    const mk = (lag, sg, n) => { const o = { lagnaSign: lag, lagnaDeg: ((k.lagnaSign * 30 + k.lagnaDeg) % 30 * n) % 30, planets: {} }; P9.forEach(p => o.planets[p] = { house: ((sg[p] - lag + 12) % 12) + 1, deg: ((k.planets[p].lon % 30) * n) % 30, retro: k.planets[p].retro }); return chartSVG(o, 'nv'); };
    const ch = [];
    if (Z.D9) { const s = {}; P9.forEach(p => s[p] = Z.D9.pl[p].sign); ch.push(['🌀 नवमांश D9 — विवाह, भाग्य', mk(Z.D9.lag, s, 9)]); }
    const lagL = k.lagnaSign * 30 + k.lagnaDeg;
    if (Z.V10) ch.push(['💼 दशमांश D10 — करियर', mk(VARGA.d10(lagL), Z.V10, 10)]);
    if (Z.V7) ch.push(['👶 सप्तांश D7 — संतान', mk(VARGA.d7(lagL), Z.V7, 7)]);
    let h = ch.length ? `<div class="sm-ch">${ch.map(c => `<div><small>${c[0]}</small>${c[1]}</div>`).join('')}</div>` : '';
    if (Z.T && Z.T.ok) h += `<h4 class="sm-h4">🔢 अष्टकवर्ग — भाव-वार बिंदु (28+ शुभ)</h4><div class="sm-sav">${Array.from({ length: 12 }, (_, i) => { const v = Z.T.sav[(k.lagnaSign + i) % 12]; return `<span class="${v >= 30 ? 'g' : v >= 25 ? 'm' : 'b'}"><small>${i + 1}</small><b>${v}</b></span>`; }).join('')}</div>`;
    const KA = T(() => VEDX.karakas(k)); if (KA && KA.length) h += `<p class="sm-note">🧿 जैमिनि: आत्मकारक ${B(KA[0].p)} • अमात्यकारक (करियर) ${B(KA[1].p)} • दारकारक (जीवनसाथी) ${B(KA[KA.length - 1].p)}</p>`;
    try { const PL = NADI.places(k), g = [0, 1, 2, 3].map(d => `<span><b>${['🔥 पूर्व', '🌾 दक्षिण', '🌬️ पश्चिम', '🌊 उत्तर'][d]}</b>${P9.filter(p => PL[p].some(x => NADI.dirOf(x) === d)).map(em).join(' ') || '—'}</span>`).join(''); h += `<p class="sm-note">🧭 नाड़ी दिशा-चक्र (एक दिशा = एक त्रिकोण, साथ जुड़े ग्रह):</p><div class="sm-nd">${g}</div>`; } catch (e) { }
    if (Z.SH) h += Z.SH;
    return h;
  }

  /* ================= 8. सार (पहला पन्ना) ================= */
  function saarSec(k, u, Z, PL, HS) {
    const q = k.planets, ls = k.lagnaSign, LG = K.LAGNA[ls] || {}, now = new Date();
    const MD = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], AD = MD.antar.find(a => a.start <= now && a.end > now) || MD.antar[0];
    const srt = HS.slice().sort((a, b) => b.sc - a.sc), top = srt.slice(0, 3), low = srt.slice(-2).reverse();
    const kb = Math.round(HS.reduce((a, x) => a + x.sc, 0) / 12 * 0.6 + P7.reduce((a, p) => a + PL[p].s, 0) / 7 * 0.4);
    const nw = qaOf(Z, 'now'), nv = nw ? sent1(txt(nw.s || nw.a)).replace(/^अभी:\s*/, '') : '';
    const sp = P9.slice().sort((a, b) => PL[b].s - PL[a].s);
    let h = `<div class="sm-hero"><div class="sm-kb"><b>${kb}%</b><small>कुंडली बल</small></div><p>${esc(u.name)} जी, आपकी कुंडली <b>${K.SIGN[ls]} लग्न</b> और <b>${K.SIGN[q.Moon.sign]} राशि</b> की है — यह लग्न ${sent1(LG.n).replace(/^[^ ]+ लग्न /, '')} सबसे मज़बूत पक्ष: <b>${top.map(x => TP[x.h].t.split(',')[0]).join(', ')}</b>; ध्यान देने वाले पक्ष: <b>${low.map(x => TP[x.h].t.split(',')[0]).join(', ')}</b>। सबसे बलवान ग्रह ${B(sp[0])}, सबसे कमज़ोर ${B(sp[sp.length - 1])}। अभी ${hi(MD.lord)}–${hi(AD.lord)} दशा चल रही है${nv ? `; समय का संकेत: <b>${nv.replace(/।$/, '')}</b>` : ''}।</p></div>`;
    h += `<div class="sm-tiles">${HS.map(x => { const st = STAR(x.sc); return `<button type="button" class="t${st}" onclick="var e=document.getElementById('sm-h${x.h}');if(e){try{kFull(false)}catch(_){};e.scrollIntoView({behavior:'smooth',block:'start'})}"><i>${TP[x.h].ic}</i><b>${TP[x.h].t.split(',')[0]}</b><span>${'★'.repeat(st)}${'☆'.repeat(5 - st)}</span></button>`; }).join('')}</div>`;
    h += `<p class="sm-note">यह निष्कर्ष वैदिक (पराशरी), लाल किताब, नाड़ी, शास्त्रोक्त सूत्र, अष्टकवर्ग, वर्ग कुंडलियाँ (D9, D10, D7) और एस्ट्रो विकास अनुभव-सूत्रों को एक साथ तौलकर निकाला गया है — हर विषय एक ही जगह। किसी क्षेत्र पर टैप करें।</p>`;
    return h;
  }

  /* ================= असेंबली ================= */
  function sec(key, en, title, sub, icon, body, hue) {
    return body ? `<section class="sec" data-k="${key}" style="--h:${hue}"><div class="sec-head"><div><div class="sec-no">✦ ASTRO VIKASS — ${en}</div><h2>${title}</h2><p class="sub">${sub}</p></div><div class="sec-ic">${icon}</div></div>${body}</section>` : '';
  }
  function build(k, u, X) {
    const q = k.planets, Z = { g: u.g, HM: (typeof AVK !== 'undefined' && AVK && AVK.o) ? AVK.o.cha : null, o: (typeof AVK !== 'undefined' && AVK) ? AVK.o : null, QA: (typeof AVK !== 'undefined' && AVK && AVK.qa) || [] };
    Z.T = T(() => VEDX.ashtak(k)); Z.D9 = T(() => NAVA.calc(k));
    Z.V10 = T(() => { const o = {}; P9.forEach(p => o[p] = VARGA.d10(q[p].lon)); return o; });
    Z.V7 = T(() => { const o = {}; P9.forEach(p => o[p] = VARGA.d7(q[p].lon)); return o; });
    Z.SH = T(() => SHAD.html(k, u.inp)); Z.SV = T(() => SARV.collect(k, u)); Z.D = T(() => doshAll(k, u.inp));
    const el = ((q.Moon.lon - q.Sun.lon) % 360 + 360) % 360; Z.bright = el > 72 && el < 288;
    const PL = planets(k, Z);
    const HS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => house(k, h, Z, PL));
    const tmp = document.createElement('div'); tmp.innerHTML = X.h;
    const keep = s => { const e = tmp.querySelector(s); return e ? e.outerHTML : ''; };
    const two = tmp.querySelector('section[data-k="s10"] .two'); Z.DO = two ? two.outerHTML : '';
    const sg = tmp.querySelector('section[data-k="sG"]'); if (sg && on()) { [...sg.children].forEach(c => { if (c.classList.contains('sec-head')) c.remove(); }); Z.SG = sg.innerHTML; }
    const S = [];
    const add = (key, ic, nm, html) => { if (html) S.push([key, ic, nm, html]); };
    add('info', '🪔', 'कुंडली चार्ट', keep('section[data-k="info"]'));
    add('xS', '🎯', 'सार', T(() => sec('xS', 'SMART SAAR', 'सार — पूरी कुंडली एक पन्ने में', 'सभी पद्धतियों का एक निष्कर्ष', '🎯', saarSec(k, u, Z, PL, HS), 30)));
    add('sQ', '❓', 'सिद्धांत से पूछें', keep('section[data-k="sQ"]'));
    add('xP', '🪐', 'ग्रह-बल दर्पण', T(() => sec('xP', 'GRAHA BAL', 'ग्रह-बल दर्पण — कौन बलवान, कौन कमज़ोर, क्या असर', 'राशि, अंश, भाव, नवमांश, अस्त-वक्री-अवस्था, लाल किताब खाना, नाड़ी व अष्टकवर्ग — सब मिलाकर एक बल', '🪐', (planetSec(k, Z, PL) || '') + (T(() => ANU.html(k, u, PL)) || ''), 210)));
    add('xH', '🏠', 'जीवन के 12 क्षेत्र', T(() => sec('xH', 'LIFE AREAS', 'जीवन के 12 क्षेत्र — हर विषय का एक फल', 'भाव, स्वामी, ग्रह, दृष्टि, युति, वर्ग, लाल किताब, नाड़ी, शास्त्रोक्त व अनुभव-सूत्र — एक साथ', '🏠', HS.map(H => T(() => hCard(k, H, Z, PL, u)) || '').join(''), 40)));
    add('xY', '✨', 'योग, दोष व ऋण', T(() => sec('xY', 'YOGA • DOSHA • RIN', 'योग, दोष व ऋण', 'वैदिक योग, लाल किताब ऋण, शास्त्रोक्त योग व जन्म-दोष — एक सूची', '✨', (yogaSec(k, Z) || '') + (T(() => LKY.html(k)) || ''), 280)));
    add('xT', '⏳', 'समय-चक्र', T(() => sec('xT', 'TIME', 'समय-चक्र — दशा, आने वाले महीने व गोचर', 'विंशोत्तरी दशा, माह-वार फल, साढ़ेसाती, गुरु गोचर और नाड़ी-सक्रियता', '⏳', (timeSec(k, Z, PL, Object.assign({ g: u.g }, X)) || '') + (T(() => TAJ.html(k, u.inp, u)) || ''), 330)));
    add('xU', '💎', 'उपाय', T(() => sec('xU', 'UPAY', 'उपाय एवं रत्न — एक जगह', 'रत्न-इष्ट, मुख्य उपाय, लाल किताब उपाय, दान-जप', '💎', (upaySec(k, Z, PL) || '') + (T(() => ISHD.html(k)) || ''), 160)));
    add('xD', '🔒', 'ज्योतिषी पैनल', T(() => sec('xD', 'JYOTISHI PANEL', 'ज्योतिषी पैनल — गहन व कठोर सूत्र', 'केवल सुप्रीम — विवेक से प्रयोग हेतु', '🔒', deepSec(k, Z), 350)));
    add('xA', '📊', 'वर्ग कुंडलियाँ', T(() => sec('xA', 'VARGA • ASHTAKVARGA', 'वर्ग कुंडलियाँ व तालिकाएँ', 'नवमांश, दशमांश, सप्तांश, अष्टकवर्ग, जैमिनि कारक, नाड़ी दिशा-चक्र', '📊', apxSec(k, Z), 250)));
    const toc = S.map(s => [s[0], s[1], s[2]]);
    const tocH = `<div class="ktoc" id="ktoc"><div class="ktoc-h"><b>📑 रिपोर्ट के खंड</b><small>जो देखना हो उस पर टैप करें</small></div><div class="ktoc-g">${toc.map(([kk, ic, t], i) => `<button type="button" data-k="${kk}"${i ? '' : ' class="on"'} onclick="kTab('${kk}')"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>`;
    return { html: X.heroH + tocH + S.map(s => s[3]).join(''), toc };
  }
  return { build, planets, house };
})();
