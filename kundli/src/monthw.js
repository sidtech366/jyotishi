/* चालू महादशा — अगले 12 महीने, माह-वार (महादशा–अंतर्दशा–प्रत्यंतर) */
const MONTHW = (() => {
  const YRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const SEQ = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const HF = { 1: 'स्वास्थ्य, छवि व नई शुरुआत', 2: 'धन, परिवार व वाणी', 3: 'साहस, प्रयास, यात्रा व भाई-बहन', 4: 'घर, माता, वाहन व मन की शांति', 5: 'शिक्षा, संतान, प्रेम व बुद्धि', 6: 'रोग, कर्ज़, शत्रु व सेवा/नौकरी', 7: 'विवाह, साझेदारी व जनसंपर्क', 8: 'अचानक बदलाव, गुप्त बातें व स्वास्थ्य-सावधानी', 9: 'भाग्य, धर्म, गुरु व लंबी यात्रा', 10: 'करियर, पद व सम्मान', 11: 'आय, लाभ, मित्र व इच्छा-पूर्ति', 12: 'खर्च, विदेश, नींद व एकांत' };
  const GOODH = [1, 2, 4, 5, 7, 9, 10, 11], HARDH = [6, 8, 12];
  const mon = d => d.toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' });
  const hi = p => K.P[p].hi, B = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;
  function prat(a) { const tot = a.end - a.start, i0 = SEQ.indexOf(a.lord); let t = +a.start, out = []; for (let i = 0; i < 9; i++) { const l = SEQ[(i0 + i) % 9], d = tot * YRS[l] / 120; out.push({ lord: l, start: new Date(t), end: new Date(t + d) }); t += d; } return out; }
  function score(k, p) {
    const x = k.planets[p], lordsGood = [1, 5, 9, 10].map(h => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12]), lordsBad = [6, 8, 12].map(h => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12]);
    let s = 0;
    s += GOODH.includes(x.house) ? 1 : HARDH.includes(x.house) ? -1 : 0;
    s += x.dignity === 'uchch' || x.dignity === 'swa' ? 2 : x.dignity === 'neech' ? -2 : x.dignity === 'mitra' ? 1 : x.dignity === 'shatru' ? -1 : 0;
    s += lordsGood.includes(p) ? 1 : 0; s -= lordsBad.includes(p) && !lordsGood.includes(p) ? 1 : 0;
    s -= x.combust ? 1 : 0; return s;
  }
  const tone = s => s >= 3 ? ['🌟', 'बहुत शुभ'] : s >= 1 ? ['🟢', 'शुभ'] : s >= 0 ? ['🟡', 'मिला-जुला'] : ['🟠', 'सावधानी'];
  function build(k) {
    const now = new Date(), m = k.dasha.list.find(d => d.start <= now && d.end > now); if (!m) return '';
    const rows = []; let anyP = true;
    for (let i = 0; i < 12; i++) {
      const a0 = new Date(now.getFullYear(), now.getMonth() + i, 1), mid = new Date(a0.getFullYear(), a0.getMonth(), 15), e0 = new Date(a0.getFullYear(), a0.getMonth() + 1, 1);
      const mh = k.dasha.list.find(d => d.start <= mid && d.end > mid); if (!mh) continue;
      const an = mh.antar.find(a => a.start <= mid && a.end > mid); if (!an) continue;
      const pr = prat(an).find(p => p.start <= mid && p.end > mid) || { lord: an.lord };
      const sM = score(k, mh.lord), sA = score(k, an.lord), sP = score(k, pr.lord), tot = sM * 0.3 + sA * 0.45 + sP * 0.25, T = tone(Math.round(tot));
      const hA = k.planets[an.lord].house, hP = k.planets[pr.lord].house;
      const REM = PHAL.REM[pr.lord] || '';
      rows.push({ a0, T, text: `<b>${a0.toLocaleDateString('hi-IN', { month: 'long', year: 'numeric' })}</b> — ${T[0]} <b>${T[1]}</b><br><small>${hi(mh.lord)} महादशा › ${B(an.lord)} अंतर › ${B(pr.lord)} प्रत्यंतर</small><br>ध्यान का क्षेत्र: <b>${HF[hA]}</b> (अंतर्दशा का ${hA}वाँ भाव)${hP !== hA ? ' तथा ' + HF[hP] : ''}। ${tot >= 1 ? 'इस माह नए काम, निर्णय और बातचीत के लिए अच्छा समय।' : tot >= 0 ? 'सामान्य माह — योजना बनाकर चलें, बड़े जोखिम से बचें।' : 'धैर्य और सावधानी रखें; बड़े आर्थिक/कानूनी निर्णय टालें।'}${tot < 1 && REM ? '<br>🪔 उपाय: ' + REM : ''}` });
    }
    if (!rows.length) return '';
    return `<h4>🗓️ चालू दशा — अगले 12 महीने, माह-वार</h4><p class="dim">महादशा ${B(m.lord)} (${mon(m.start)} – ${mon(m.end)}) के भीतर हर माह की अंतर्दशा व प्रत्यंतर का फल। रंग-संकेत: 🌟 बहुत शुभ • 🟢 शुभ • 🟡 मिला-जुला • 🟠 सावधानी।</p><div class="mw">${rows.map(r => `<div class="mw-r">${r.text}</div>`).join('')}</div>`;
  }
  function data(k) {
    const now = new Date(), out = [];
    for (let i = 0; i < 12; i++) {
      const a0 = new Date(now.getFullYear(), now.getMonth() + i, 1), mid = new Date(a0.getFullYear(), a0.getMonth(), 15);
      const mh = k.dasha.list.find(d => d.start <= mid && d.end > mid); if (!mh) continue;
      const an = mh.antar.find(a => a.start <= mid && a.end > mid); if (!an) continue;
      const pr = prat(an).find(p => p.start <= mid && p.end > mid) || { lord: an.lord };
      const tot = score(k, mh.lord) * 0.3 + score(k, an.lord) * 0.45 + score(k, pr.lord) * 0.25;
      out.push({ a0, T: tone(Math.round(tot)), md: mh.lord, ad: an.lord, pd: pr.lord });
    }
    return out;
  }
  return { data: (...a) => { try { return data(...a); } catch (e) { console.error('MONTHW', e); return []; } }, build: (...a) => { try { return build(...a); } catch (e) { console.error('MONTHW', e); return ''; } } };
})();
