/* ===== 💪 षड्बल — छह शास्त्रीय बल (स्थान, दिक्, काल, चेष्टा, नैसर्गिक, दृक्) =====
   सात ग्रहों (सूर्य…शनि) के लिए, विरूप में (60 विरूप = 1 रूप)। न्यूनतम आवश्यक रूप परंपरा के अनुसार।
   अनुमान जहाँ हैं (ब्राउज़र में बिना सर्वर के गणना):
   • चेष्टा बल — ग्रह की असली गति ÷ औसत गति के अनुपात से (वक्री = पूरा बल)
   • अयन बल — ग्रह की क्रांति (अक्षांश-रहित) से; युद्ध बल शामिल नहीं
   • वर्ष/मास बल — सौर वर्ष व सौर मास के आरंभ-दिन के स्वामी से */
const SHAD = (() => {
  const P7 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const NAT = { Sun: 60, Moon: 51.43, Venus: 42.85, Jupiter: 34.28, Mercury: 25.71, Mars: 17.14, Saturn: 8.57 };
  const REQ = { Sun: 6.5, Moon: 6, Mars: 5, Mercury: 7, Jupiter: 6.5, Venus: 5.5, Saturn: 5 };
  const DEB = { Sun: 190, Moon: 213, Mars: 118, Mercury: 345, Jupiter: 275, Venus: 177, Saturn: 20 };
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const NF = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] };
  const NE = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] };
  const MT = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 16, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };  /* मूलत्रिकोण: राशि, से, तक (अंश) */
  const MEAN = { Mars: 0.524, Mercury: 0.9856, Jupiter: 0.0831, Venus: 0.9856, Saturn: 0.0335 };
  const n360 = x => ((x % 360) + 360) % 360, adist = (a, b) => { const d = Math.abs(n360(a) - n360(b)); return d > 180 ? 360 - d : d; };
  const sg = l => Math.floor(n360(l) / 30), odd = s => s % 2 === 0;
  /* वर्ग-राशि (सप्तवर्ग) */
  const V = {
    d1: l => sg(l), d2: l => { const s = sg(l), f = (l % 30) < 15; return (odd(s) ? f : !f) ? 4 : 3; },
    d3: l => (sg(l) + 4 * Math.floor((l % 30) / 10)) % 12,
    d7: l => { const s = sg(l), p = Math.floor((l % 30) / (30 / 7)); return (odd(s) ? s + p : s + 6 + p) % 12; },
    d9: l => Math.floor(n360(l) * 9 / 30) % 12,
    d12: l => (sg(l) + Math.floor((l % 30) / 2.5)) % 12,
    d30: l => { const s = sg(l), d = l % 30; if (odd(s)) return d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6; return d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7; }
  };
  /* एक वर्ग में ग्रह-राशि का बल (विरूप): स्वराशि/मित्र... — पंचधा मैत्री */
  function vargaPts(p, sign, all, isD1, deg) {
    if (isD1 && MT[p][0] === sign && deg >= MT[p][1] && deg < MT[p][2]) return 45;
    if (LORD[sign] === p) return 30;
    const lord = LORD[sign], nat = NF[p].includes(lord) ? 1 : NE[p].includes(lord) ? -1 : 0;
    const tmp = [2, 3, 4, 10, 11, 12].includes(((all[lord] - all[p] + 12) % 12) + 1) ? 1 : -1;   /* तात्कालिक: ग्रह की राशि से स्वामी 2,3,4,10,11,12 में */
    const c = nat + tmp;
    return c === 2 ? 22.5 : c === 1 ? 15 : c === 0 ? 7.5 : c === -1 ? 3.75 : 1.875;
  }
  const dispLord = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];   /* रवि=0 … शनि=6 */
  const CHAL = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];       /* होरा-क्रम */
  /* दृष्टि-विरूप: d = दृष्टा से दृश्य की कोणीय दूरी (0–360) */
  function dvir(d, p) {
    let v = 0;
    if (d >= 30 && d < 60) v = (d - 30) / 2; else if (d >= 60 && d < 90) v = d - 45; else if (d >= 90 && d < 120) v = (120 - d) / 2 + 30;
    else if (d >= 120 && d < 150) v = 150 - d; else if (d >= 150 && d < 180) v = (d - 150) * 2; else if (d >= 180 && d < 300) v = (300 - d) / 2;
    const peak = (c, w) => Math.abs(d - c) <= w;
    if (p === 'Mars' && (peak(90, 15) || peak(210, 15))) v = 60;
    if (p === 'Jupiter' && (peak(120, 15) || peak(240, 15))) v = 60;
    if (p === 'Saturn' && (peak(60, 15) || peak(270, 15))) v = 60;
    return v;
  }
  const jdLocal = (inp) => { const ut = inp.hh + inp.mm / 60 - inp.tz; return Astro_jd(inp.y, inp.m, inp.d, ut); };
  function Astro_jd(y, m, d, h) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + h / 24; }
  const wdayOf = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();     /* रवि=0 */
  /* सौर-संक्रांति: जब सायन सूर्य − अयनांश = target (अंश) पिछली बार (jd से पहले) */
  function lastCross(k, jd, target, back) {
    const sunSid = j => n360(Astro.tropical(j).Sun - k.ayanamsa);
    let lo = jd - back, hi = jd;
    const f = j => ((sunSid(j) - target + 540) % 360) - 180;       /* ऋण से धन = पार */
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (f(mid) >= 0) hi = mid; else lo = mid; }
    return hi;
  }
  function calc(k, inp) {
    const q = k.planets, jd = k.jd, lagLon = k.lagnaSign * 30 + k.lagnaDeg, all = {}; P7.forEach(p => all[p] = q[p].sign); all.Rahu = q.Rahu.sign; all.Ketu = q.Ketu.sign;
    const res = {}, clock = inp.hh + inp.mm / 60, lmt = ((clock - inp.tz + inp.lon / 15) % 24 + 24) % 24;
    const st = AVAstro.sunTimes(inp.y, inp.m, inp.d, inp.lat, inp.lon, inp.tz), rise = st.rise == null ? 6 : st.rise, set = st.set == null ? 18 : st.set;
    const day = clock >= rise && clock < set;
    const elong = adist(q.Moon.lon, q.Sun.lon), bright = n360(q.Moon.lon - q.Sun.lon) < 180;
    const paksha = p => { const b = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p) ? elong / 3 : 60 - elong / 3; return p === 'Moon' ? b * 2 : b; };
    const eps = 23.4393, decl = p => Math.asin(Math.sin(eps * Math.PI / 180) * Math.sin(n360(q[p].lon + k.ayanamsa) * Math.PI / 180)) * 180 / Math.PI;
    const ayana = p => { const d = decl(p); let b; if (p === 'Mercury') b = (eps + Math.abs(d)) / (2 * eps) * 60; else { const sgn = (p === 'Moon' || p === 'Saturn') ? -1 : 1; b = (eps + sgn * d) / (2 * eps) * 60; } b = Math.max(0, Math.min(60, b)); return p === 'Sun' ? Math.min(120, b * 2) : b; };
    /* वार/होरा (दिन सूर्योदय से) */
    let wd = wdayOf(inp.y, inp.m, inp.d); if (clock < rise) wd = (wd + 6) % 7;
    const vaarL = dispLord[wd], hrs = (clock < rise ? clock + 24 - rise : clock - rise), horaL = CHAL[(CHAL.indexOf(vaarL) + Math.floor(hrs)) % 7];
    /* वर्ष/मास स्वामी — सौर वर्ष (मेष संक्रांति) व सौर मास (अंतिम संक्रांति) */
    let varshaL = null, masaL = null;
    try {
      const sy = lastCross(k, jd, 0, 380), sm = lastCross(k, jd, q.Sun.sign * 30, 35);
      const wdOf = j => { const t = j + inp.tz / 24 + 0.5, dn = Math.floor(t); return dispLord[((dn + 1) % 7 + 7) % 7]; };
      varshaL = wdOf(sy); masaL = wdOf(sm);
    } catch (e) { }
    P7.forEach(p => {
      const l = q[p].lon, sgn = q[p].sign;
      /* स्थान बल */
      const ucc = adist(l, DEB[p]) / 3;
      const vs = [['d1', V.d1(l)], ['d2', V.d2(l)], ['d3', V.d3(l)], ['d7', V.d7(l)], ['d9', V.d9(l)], ['d12', V.d12(l)], ['d30', V.d30(l)]];
      const allV = {}; let sapta = 0;
      vs.forEach(([n, s]) => {
        const map = {}; P7.forEach(x => map[x] = V[n](q[x].lon)); map.Rahu = V[n](q.Rahu.lon); map.Ketu = V[n](q.Ketu.lon);
        sapta += vargaPts(p, s, map, n === 'd1', l % 30);
      });
      const femP = p === 'Moon' || p === 'Venus', ojo = (V.d1(l) % 2 === (femP ? 1 : 0) ? 15 : 0) + (V.d9(l) % 2 === (femP ? 1 : 0) ? 15 : 0);
      const hs = q[p].house, kend = [1, 4, 7, 10].includes(hs) ? 60 : [2, 5, 8, 11].includes(hs) ? 30 : 15;
      const dk = Math.floor((l % 30) / 10), drek = ((p === 'Sun' || p === 'Mars' || p === 'Jupiter') && dk === 0) || ((p === 'Saturn' || p === 'Mercury') && dk === 1) || ((p === 'Moon' || p === 'Venus') && dk === 2) ? 15 : 0;
      const sthana = ucc + sapta + ojo + kend + drek;
      /* दिक् बल */
      const weak = { Jupiter: 180, Mercury: 180, Sun: 90, Mars: 90, Saturn: 0, Moon: 270, Venus: 270 }[p];
      const dig = adist(l, lagLon + weak) / 3;
      /* काल बल */
      const m = Math.min(lmt, 24 - lmt), night = 60 * (1 - m / 12);
      const nato = p === 'Mercury' ? 60 : ['Moon', 'Mars', 'Saturn'].includes(p) ? night : 60 - night;
      let tri = 0; if (p === 'Jupiter') tri = 60; else if (day) { const part = Math.min(2, Math.floor((clock - rise) / ((set - rise) / 3))); tri = ['Mercury', 'Sun', 'Saturn'][part] === p ? 60 : 0; } else { const nl = (24 - set) + rise, ns = clock >= set ? clock - set : clock + 24 - set, part = Math.min(2, Math.floor(ns / (nl / 3))); tri = ['Moon', 'Venus', 'Mars'][part] === p ? 60 : 0; }
      const kala = nato + paksha(p) + tri + (varshaL === p ? 15 : 0) + (masaL === p ? 30 : 0) + (vaarL === p ? 45 : 0) + (horaL === p ? 60 : 0) + ayana(p);
      /* चेष्टा बल */
      let ch; if (p === 'Sun') ch = ayana('Sun'); else if (p === 'Moon') ch = paksha('Moon');
      else { const r = (q[p].speed != null ? q[p].speed : (q[p].retro ? -1 : 1) * MEAN[p]) / MEAN[p]; ch = q[p].retro || r < 0 ? 60 : r < 0.1 ? 15 : r < 0.5 ? 15 : r < 0.9 ? 30 : r < 1.1 ? 7.5 : r < 1.5 ? 45 : 30; }
      res[p] = { sthana, sthanaParts: { ucc, sapta, ojo, kend, drek }, dig, kala, ch, nai: NAT[p] };
    });
    /* दृक् बल */
    const BEN = p => ['Jupiter', 'Venus', 'Mercury'].includes(p) || (p === 'Moon' && bright);
    P7.forEach(p => {
      let s = 0; P7.forEach(x => { if (x === p) return; const v = dvir(n360(q[p].lon - q[x].lon), x); s += BEN(x) ? v : -v; });
      res[p].drik = s / 4;
      const r = res[p]; r.total = r.sthana + r.dig + r.kala + r.ch + r.nai + r.drik; r.rupa = r.total / 60; r.req = REQ[p]; r.ratio = r.rupa / REQ[p];
    });
    const order = P7.slice().sort((a, b) => res[b].ratio - res[a].ratio);
    return { res, order, day, vaarL, horaL, varshaL, masaL, rise, set };
  }
  /* ---------- प्रदर्शन ---------- */
  const NM = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि' };
  const WD = { Sun: 'रवि', Moon: 'सोम', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि' };
  const f0 = v => Math.round(v);
  function html(k, inp) {
    const R = calc(k, inp), r = R.res, em = p => (typeof K !== 'undefined' && K.P && K.P[p]) ? K.P[p].em : '', col = p => (typeof K !== 'undefined' && K.P && K.P[p]) ? K.P[p].c : '#6b1418';
    const good = R.order.filter(p => r[p].ratio >= 1), low = R.order.filter(p => r[p].ratio < 1);
    const rows = R.order.map(p => { const v = r[p], w = Math.max(4, Math.min(100, v.ratio / 1.6 * 100)), c = v.ratio >= 1.15 ? '#1d7d4b' : v.ratio >= 1 ? '#5a9e2f' : v.ratio >= .85 ? '#c98a12' : '#d62828';
      return `<tr><td><b style="color:${col(p)}">${em(p)} ${NM[p]}</b></td><td>${f0(v.sthana)}</td><td>${f0(v.dig)}</td><td>${f0(v.kala)}</td><td>${f0(v.ch)}</td><td>${f0(v.nai)}</td><td>${v.drik >= 0 ? '+' : ''}${f0(v.drik)}</td><td><b>${v.rupa.toFixed(1)}</b><br><small>चाहिए ${v.req}</small></td><td style="min-width:74px"><div style="height:8px;border-radius:6px;background:#f1e3c8;overflow:hidden"><i style="display:block;height:8px;width:${w}%;background:${c}"></i></div><small style="color:${c};font-weight:700">${v.ratio.toFixed(2)}×</small></td></tr>`; }).join('');
    let h = `<h4 class="sm-h4">💪 षड्बल — ग्रहों के छह शास्त्रीय बल</h4><p class="sm-note">स्थान, दिक्, काल, चेष्टा, नैसर्गिक और दृक् — छहों बल विरूप में जोड़कर रूप (60 विरूप = 1 रूप) बनाए गए हैं। हर ग्रह की न्यूनतम आवश्यक सीमा अलग होती है; <b>अनुपात 1× या अधिक</b> हो तो ग्रह अपना फल पूरी तरह देने में समर्थ है।</p>`;
    h += `<div class="tlw"><table class="nv-t"><tr><th>ग्रह</th><th>स्थान</th><th>दिक्</th><th>काल</th><th>चेष्टा</th><th>नैसर्गिक</th><th>दृक्</th><th>कुल रूप</th><th>अनुपात</th></tr>${rows}</table></div>`;
    h += `<p class="sm-note">🏆 सबसे बलवान: <b>${NM[R.order[0]]}</b> (${r[R.order[0]].ratio.toFixed(2)}×) • सबसे कमज़ोर: <b>${NM[R.order[6]]}</b> (${r[R.order[6]].ratio.toFixed(2)}×).`
      + (good.length ? ` आवश्यक सीमा पार: ${good.map(p => NM[p]).join(', ')}.` : '')
      + (low.length ? ` सीमा से थोड़ा नीचे: ${low.map(p => NM[p]).join(', ')} — इनके फल देर से या कम मिलते हैं; इन ग्रहों के दान-जप और अनुकूल दशा का सहारा लें।` : ' सभी सात ग्रह अपनी सीमा पार करते हैं।') + `</p>`;
    h += `<p class="sm-note" style="font-size:12px">जन्म ${R.day ? 'दिन' : 'रात'} का • वार ${WD[R.vaarL]} • होरा ${NM[R.horaL]}. चेष्टा बल गति-अनुपात से और अयन बल क्रांति से अनुमानित है; युद्ध बल शामिल नहीं।</p>`;
    return h;
  }
  return { calc, html, P7, REQ, V };
})();
if (typeof module !== 'undefined') module.exports = SHAD;
