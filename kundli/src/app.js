/* ===== वेबसाइट लॉजिक ===== */
const CONFIG = {
  SITE_NAME: 'Astro Vikass',
  MOBILE: '7069492135',
  // Supabase (वैकल्पिक): अपना URL और anon key डालें तो हर कुंडली का विवरण आपकी टेबल में सेव होगा
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = n => { while (n > 9) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
const digitSum = s => String(s).replace(/\D/g, '').split('').reduce((a, b) => a + +b, 0);
const fmt = d => d.toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const yr = d => d.getFullYear();
const ord = n => n + (n === 2 ? 'रा' : n === 3 ? 'रा' : n === 4 ? 'था' : n === 1 ? 'ला' : n === 6 ? 'ठा' : 'वां');
const P = Astro.PLANETS;
const ISHTA = { Sun: 'सूर्य देव / श्री राम', Moon: 'भगवान शिव', Mars: 'हनुमान जी', Mercury: 'गणेश जी', Jupiter: 'भगवान विष्णु', Venus: 'माँ लक्ष्मी', Saturn: 'शनि देव / हनुमान जी' };
const AVOID = { Sun: 'अहंकार और पिता का अपमान', Moon: 'माता का अपमान और देर रात जागना', Mars: 'क्रोध और भाइयों से झगड़ा', Mercury: 'झूठ बोलना और बहन/बेटी का अपमान', Jupiter: 'गुरु और बुजुर्गों का अपमान', Venus: 'स्त्रियों का अपमान और अधिक विलासिता', Saturn: 'मजदूरों का शोषण और शराब', Rahu: 'नशा और गलत संगत', Ketu: 'कुत्तों को सताना और झूठे वचन' };
const PY = [null, 'नई शुरुआत, नए अवसर और आत्मनिर्भरता का वर्ष', 'साझेदारी, धैर्य और संबंधों को मजबूत करने का वर्ष', 'रचनात्मकता, यश और सामाजिक विस्तार का वर्ष', 'कड़ी मेहनत और मजबूत नींव बनाने का वर्ष', 'बदलाव, यात्रा और नए अनुभवों का वर्ष', 'परिवार, विवाह और जिम्मेदारियों का वर्ष', 'आत्मचिंतन, अध्ययन और आध्यात्म का वर्ष', 'धन, करियर और अधिकार में वृद्धि का वर्ष', 'पुराने काम पूरे करने, दान और समापन का वर्ष'];
const CHALDEAN = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };


/* embed मोड में हल्की पृष्ठभूमि के लिए गहरे ग्रह रंग */
const EMBED = document.documentElement.classList.contains('embed');
if (EMBED) Object.entries({ Sun: '#c25e00', Moon: '#2f6fc9', Mars: '#c8102e', Mercury: '#138a52', Jupiter: '#9a6b00', Venus: '#b8378f', Saturn: '#3d4bbf', Rahu: '#5b4bb7', Ketu: '#7f4bb7' }).forEach(([p, c]) => K.P[p].c = c);
/* ---------- फॉर्म + जन्म स्थान खोज ---------- */
const norm = s => s.toLowerCase().replace(/[^a-zऀ-ॿ]/g, '');
let sugItems = [], sugIdx = -1, geoTimer = null, geoSeq = 0;
function gPaint() { const v = $('#gender').value; document.querySelectorAll('#gsel [data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === v)); }
function gInit() { const w = $('#gsel'); if (!w || w.dataset.ok) return; w.dataset.ok = 1; w.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; $('#gender').value = b.dataset.g; w.classList.remove('err'); gPaint(); }); gPaint(); }
function initForm() {
  if (AVMODE) try {   // 📕 एस्ट्रो विकास ज्योतिष कार्ड से खुला
    document.title = 'एस्ट्रो विकास ज्योतिष — लाल किताब एवं अनुभव सूत्र | Astro Vikass';
    const hh = document.querySelector('.hero h1'), ey = document.querySelector('.hero .eyebrow'), ld = document.querySelector('.hero .lead');
    if (hh) hh.innerHTML = '📕 एस्ट्रो विकास ज्योतिष,<br><span class="goldtxt">लाल किताब एवं अनुभव सूत्र</span>';
    if (ey) ey.textContent = '✦ लाल किताब • एस्ट्रो विकास अनुभव सूत्र';
    if (ld) ld.textContent = 'जन्म विवरण डालिए — एस्ट्रो विकास (भाव-चलित) कुंडली, ग्रहों की युति और भाव के अनुसार फल, ऋण, सोए ग्रह, 35 साला दशा, वर्षफल और लाल किताब उपाय।';
  } catch (e) { }
  const inp = $('#place');
  inp.addEventListener('input', () => {
    if (!$('#manualBox').classList.contains('open')) { $('#lat').value = ''; $('#lon').value = ''; }
    $('#placeHint').textContent = '';
    showSug(inp.value);
  });
  inp.addEventListener('focus', () => inp.value && showSug(inp.value));
  inp.addEventListener('keydown', e => {
    if (!sugItems.length) return;
    if (e.key === 'ArrowDown') { sugIdx = (sugIdx + 1) % sugItems.length; paintSug(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sugIdx = (sugIdx - 1 + sugItems.length) % sugItems.length; paintSug(); e.preventDefault(); }
    else if (e.key === 'Enter' && sugIdx >= 0) { pickSug(sugIdx); e.preventDefault(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.place-wrap')) hideSug(); });
  $('#manualToggle').addEventListener('click', () => $('#manualBox').classList.toggle('open'));
  /* कार्ड से खोलने पर फ़ॉर्म हमेशा खाली — पुरानी कुंडलियाँ 📚 सूची में हैं */
  gInit();
  $('#kForm').addEventListener('submit', onSubmit);
  /* मुख्य ऐप की "मेरी कुंडलियाँ" से खुलने पर: #kd=<विवरण> ➜ वही कुंडली फिर से बनाकर दिखाएँ */
  try {
    const m = location.hash.match(/kd=([^&]+)/);
    if (m) {
      const s = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      for (const k in s) if ($('#' + k)) $('#' + k).value = s[k];
      if (s.lat) $('#placeHint').textContent = `✓ ${s.place}`; gPaint();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s._cd || '')) window.AV_CD = s._cd;
      history.replaceState(null, '', location.pathname + location.search);
      REPLAY = true; setTimeout(() => $('#kForm').requestSubmit ? $('#kForm').requestSubmit() : onSubmit({ preventDefault() { } }), 200);
    }
  } catch (e) { }
}
/* 📊 मुख्य ऐप के अंदर खुला हो तो बनी कुंडली का विवरण एडमिन लॉग + क्लाइंट की "मेरी कुंडलियाँ" में भेजें */
let REPLAY = false;
function avTrk(t, d, x) { try { if (window.parent !== window) window.parent.postMessage({ avTrk: 1, t, d: String(d || '').slice(0, 400), x: x || null }, '*'); } catch (e) { } }
function localMatches(q) {
  const n = norm(q); if (!n) return [];
  const scored = [];
  for (const c of CITIES) {
    const hi = norm(c[0]), en = c[1].toLowerCase().split(' ').map(norm);
    let s = -1;
    if (hi.startsWith(n) || en.some(e => e.startsWith(n))) s = 0;
    else if (hi.includes(n) || en.some(e => e.includes(n))) s = 1;
    if (s >= 0) scored.push([s, c]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, 8).map(([, c]) => ({ label: c[0], en: c[1].split(' ')[0], st: c[2], lat: c[3], lon: c[4], tz: c[5] }));
}
function showSug(q) {
  sugItems = localMatches(q); sugIdx = sugItems.length ? 0 : -1; paintSug();
  clearTimeout(geoTimer);
  if (q.trim().length >= 3) geoTimer = setTimeout(() => onlineSug(q.trim()), 450);
}
async function onlineSug(q) {
  const my = ++geoSeq;
  try {
    const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&name=' + encodeURIComponent(q));
    const j = await r.json(); if (my !== geoSeq || !j.results) return;
    const dt = new Date(($('#dob').value || '2000-01-01') + 'T12:00:00Z');
    const extra = j.results.filter(g => !sugItems.some(s => Math.abs(s.lat - g.latitude) < 0.08 && Math.abs(s.lon - g.longitude) < 0.08)).map(g => {
      let tz = 5.5;
      if (g.country_code !== 'IN') { try { const loc = new Date(dt.toLocaleString('en-US', { timeZone: g.timezone })), utc = new Date(dt.toLocaleString('en-US', { timeZone: 'UTC' })); tz = Math.round((loc - utc) / 900000) / 4; } catch (e) { } }
      return { label: g.name, en: '', st: [g.admin2, g.admin1, g.country].filter(Boolean).join(', '), lat: +g.latitude.toFixed(2), lon: +g.longitude.toFixed(2), tz, online: true };
    });
    sugItems = sugItems.concat(extra).slice(0, 10); if (sugIdx < 0 && sugItems.length) sugIdx = 0; paintSug();
  } catch (e) { }
}
function paintSug() {
  const box = $('#placeSug');
  if (!sugItems.length) { box.innerHTML = $('#place').value.trim().length >= 2 ? '<div class="sug-empty">खोज रहे हैं… न मिले तो नीचे "अक्षांश/देशांतर" विकल्प चुनें</div>' : ''; box.classList.toggle('open', !!box.innerHTML); return; }
  box.innerHTML = sugItems.map((s, i) => `<div class="sug ${i === sugIdx ? 'act' : ''}" data-i="${i}"><span class="sug-ic">${s.online ? '🌐' : '📍'}</span><span><b>${esc(s.label)}</b>${s.en ? ` <i>${esc(s.en)}</i>` : ''}<small>${esc(s.st)}</small></span></div>`).join('');
  box.classList.add('open');
  box.querySelectorAll('.sug').forEach(el => el.addEventListener('mousedown', e => { e.preventDefault(); pickSug(+el.dataset.i); }));
}
function pickSug(i) {
  const s = sugItems[i]; if (!s) return;
  $('#place').value = `${s.label}, ${s.st.split(',').pop().trim()}`;
  $('#lat').value = s.lat; $('#lon').value = s.lon; $('#tz').value = s.tz;
  $('#placeHint').textContent = `✓ ${s.label} • ${Math.abs(s.lat)}°${s.lat >= 0 ? 'N' : 'S'}, ${Math.abs(s.lon)}°${s.lon >= 0 ? 'E' : 'W'}`;
  hideSug();
}
function hideSug() { $('#placeSug').classList.remove('open'); sugItems = []; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3500); }

async function onSubmit(e) {
  e.preventDefault();
  const name = $('#name').value.trim(), dob = $('#dob').value, tob = $('#tob').value;
  if (!name || !dob || !tob) return toast('कृपया नाम, जन्म तिथि और जन्म समय भरें');
  if (!$('#gender').value) { $('#gsel').classList.add('err'); $('#gsel').scrollIntoView({ behavior: 'smooth', block: 'center' }); return toast('कृपया लिंग चुनें — पुरुष, स्त्री या ट्रांसजेंडर'); }
  if (!$('#lat').value) {
    const m = localMatches($('#place').value);
    if (m.length) { sugItems = m; pickSug(0); }
    else { $('#manualBox').classList.add('open'); $('#place').focus(); return toast('कृपया सूची से जन्म स्थान चुनें, या अक्षांश/देशांतर भरें'); }
  }
  const save = {}; ['name', 'ename', 'gender', 'dob', 'tob', 'place', 'lat', 'lon', 'tz', 'mobile'].forEach(k => save[k] = $('#' + k).value);
  try { localStorage.setItem('astrovikass_last', JSON.stringify(save)); } catch (e) { }
  const [y, m, d] = dob.split('-').map(Number), [hh, mm] = tob.split(':').map(Number);
  const inp = { y, m, d, hh, mm, lat: +$('#lat').value, lon: +$('#lon').value, tz: +$('#tz').value };
  $('#loader').classList.add('show');
  setTimeout(() => {
    const k = Astro.kundli(inp);
    const uu = { name, g: $('#gender').value, ename: $('#ename').value.trim(), dob, tob, place: $('#place').value || `${inp.lat}, ${inp.lon}`, inp };
    avPrep(k, { name, g: $('#gender').value, dob, tob, lat: inp.lat, lon: inp.lon }); AVK.args = [k, uu];
    const html = buildReport(k, uu);
    $('#report').innerHTML = html; try { KPZ.apply($('#report')); } catch (e) { console.error(e); } $('#report').classList.add('show'); kFull(false);
    $('#loader').classList.remove('show');
    hideForm(name, dob, tob, $('#place').value); try { UPAY.mount(); } catch (e) { console.error(e); }
    try {   // "पूछें" (AI सहायक) के लिए — इसी ब्राउज़र में आख़िरी कुंडली
      const rp = $('#report').cloneNode(true); rp.querySelectorAll('.ktoc,.kpager,.actions,.r-foot,.r-consult,button,script').forEach(e => e.remove());
      localStorage.setItem('av_kundli_last', JSON.stringify({ n: name, d: dob.split('-').reverse().join('/'), t: tob, p: $('#place').value, x: rp.textContent.replace(/\s+/g, ' ').trim().slice(0, 30000), s: kSummary(k, inp), at: Date.now() }));
    } catch (e) { }
    $('#editbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
    saveLead(save); avAfter(save);
    if (!REPLAY) avTrk('kundli', name + ' • ' + dob.split('-').reverse().join('/') + ' ' + tob + ' • ' + ($('#place').value || ''), save);
    REPLAY = false;
  }, 700);
}
/* बिना AI व सिद्धांत AI के सटीक विश्लेषण हेतु संरचित सार (v3 — केवल मौजूदा गणना इंजन के तथ्य) */
function kSummary(k, inp) {
  const q = k.planets, now = new Date(), cm = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], ca = cm.antar.find(a => a.start <= now && a.end > now) || cm.antar[0];
  const pl = ratnaPlan(k), D = (() => { try { return doshAll(k, inp); } catch (e) { return null; } })();
  const iso = dt => { try { return dt ? dt.toISOString().slice(0, 10) : ''; } catch (e) { return ''; } };
  const hiP = p => (K.P[p] && K.P[p].hi) || p;
  const gem = p => Object.assign({ p: hiP(p), pk: p }, RATNA[p], { daan: K.P[p].daan, role: pl.role(p), why: pl.why(p), h: q[p].house, dg: K.DIG[q[p].dignity] || '', c: !!q[p].combust, r: !!q[p].retro, dualD: [6, 8, 12].filter(hx => Astro.SIGN_LORD[(k.lagnaSign + hx - 1) % 12] === p) });
  const L5 = Astro.SIGN_LORD[(k.lagnaSign + 4) % 12];
  // 12 भाव, स्वामी और बैठे ग्रह
  const hl = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1, si = (k.lagnaSign + i) % 12, lp = Astro.SIGN_LORD[si];
    return { h, si, s: K.SIGN[si], lp, l: hiP(lp), ps: Object.keys(q).filter(p => q[p].house === h).map(hiP) };
  });
  // पाराशरी ग्रह दृष्टि (aspects) व युति (conjunctions)
  const ASP_OFF = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  const asp = {};
  Object.keys(q).forEach(p => {
    const offs = ASP_OFF[p] || [7], hs = offs.map(o => ((q[p].house + o - 2) % 12) + 1);
    const on = Object.keys(q).filter(x => x !== p && hs.includes(q[x].house)).map(hiP);
    asp[hiP(p)] = { h: q[p].house, to: hs, on };
  });
  const conj = hl.filter(x => x.ps.length >= 2).map(x => ({ h: x.h, s: x.s, ps: x.ps }));
  // प्रत्यंतर दशा (मौजूदा विंशोत्तरी अंतर्दशा अनुपात से)
  const praty = (() => {
    try {
      const spanMs = ca.end.getTime() - ca.start.getTime(), idx0 = Astro.DASHA.findIndex(x => x[0] === ca.lord);
      if (idx0 < 0 || spanMs <= 0) return null;
      let cur = ca.start.getTime();
      for (let j = 0; j < 9; j++) {
        const [pld, py] = Astro.DASHA[(idx0 + j) % 9], nxt = cur + spanMs * (py / 120);
        if (now.getTime() >= cur && now.getTime() < nxt) return { l: pld, hi: hiP(pld), s: iso(new Date(cur)), e: iso(new Date(nxt)) };
        cur = nxt;
      }
      return null;
    } catch (e) { return null; }
  })();
  // दोष — पद्धति के अनुसार अलग-अलग (जनन / ग्रह / लाल किताब ऋण) + मांगलिक व कालसर्प का पूर्ण विवरण
  const tagD = (arr, sys) => (arr || []).filter(d => d.st === 'yes' || d.st === 'mild').map(d => ({ n: d.n, st: d.st, sys, how: d.how, f: d.f || '', u: d.u || '', sh: d.sh || '', pr: (d.pr || []).join('; ') }));
  const doshList = D ? [...tagD(D.J, 'janan'), ...tagD(D.G, 'grah'), ...tagD(D.L, 'lalkitab')] : [];
  const rawMg = D ? (D.G || []).find(d => /मांगलिक|मंगल दोष/.test(d.n)) : null;
  const rawKs = D ? (D.G || []).find(d => /कालसर्प/.test(d.n)) : null;
  const fromMoon = p => ((q[p].sign - q.Moon.sign + 12) % 12) + 1;
  const fromVenus = p => ((q[p].sign - q.Venus.sign + 12) % 12) + 1;
  const mgH = [1, 4, 7, 8, 12];
  const manglik = {
    st: rawMg ? rawMg.st : 'no',
    how: rawMg ? rawMg.how : '',
    f: rawMg ? rawMg.f : '',
    u: rawMg ? rawMg.u : '',
    mL: mgH.includes(q.Mars.house),
    mM: mgH.includes(fromMoon('Mars')),
    mV: mgH.includes(fromVenus('Mars')),
    marsH: q.Mars.house,
    marsFromMoon: fromMoon('Mars'),
    marsFromVenus: fromVenus('Mars'),
    marsSign: K.SIGN[q.Mars.sign],
    marsDig: K.DIG[q.Mars.dignity] || ''
  };
  const kalsarp = {
    st: rawKs ? rawKs.st : 'no',
    how: rawKs ? rawKs.how : '',
    f: rawKs ? rawKs.f : '',
    u: rawKs ? rawKs.u : '',
    rahuH: q.Rahu.house,
    ketuH: q.Ketu.house
  };
  // साढ़ेसाती / ढैय्या (मौजूदा sadeSati से सटीक अवधि)
  const ss = (() => {
    try {
      const s0 = sadeSati(k);
      const ym = dt => dt ? dt.toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' }) : '';
      return { ph: s0.ph, cur: K.SIGN[s0.cur], curIdx: s0.cur, start: ym(s0.start), end: ym(s0.end), dhaiya: s0.dhaiya || '' };
    } catch (e) { return null; }
  })();
  // वर्ग कुंडलियाँ: D9 नवमांश, D10 दशमांश, D7 सप्तांश, D2 होरा + जैमिनी व अष्टकवर्ग
  const vargas = (() => {
    const out = {};
    try {
      if (typeof NAVA !== 'undefined' && NAVA.calc) {
        const d9 = NAVA.calc(k), pl9 = {};
        Astro.PLANETS.forEach(p => { const x = d9.pl[p]; pl9[hiP(p)] = { s: K.SIGN[x.sign], h: x.house, dg: NAVA.nm(x.d9), vg: !!x.varg }; });
        out.d9 = { lag: K.SIGN[d9.lag], lagIdx: d9.lag, varg: Astro.PLANETS.filter(p => d9.pl[p].varg).map(hiP), pl: pl9 };
      }
    } catch (e) { }
    try {
      if (typeof VARGA !== 'undefined' && VARGA.d10) {
        const lagLon = k.lagnaSign * 30 + k.lagnaDeg;
        const buildV = fn => {
          const lg = fn(lagLon), plv = {};
          Astro.PLANETS.forEach(p => { const sg = fn(q[p].lon); plv[hiP(p)] = { s: K.SIGN[sg], h: ((sg - lg + 12) % 12) + 1 }; });
          return { lag: K.SIGN[lg], l10: hiP(Astro.SIGN_LORD[(lg + 9) % 12]), pl: plv };
        };
        out.d10 = buildV(VARGA.d10);
        out.d7 = buildV(VARGA.d7);
      }
    } catch (e) { }
    try {
      const d2s = lon => { const s = Math.floor(lon / 30), h2 = (lon % 30) < 15; return s % 2 === 0 ? (h2 ? 4 : 3) : (h2 ? 3 : 4); };
      const sunH = [], moonH = [];
      Astro.PLANETS.forEach(p => (d2s(q[p].lon) === 4 ? sunH : moonH).push(hiP(p)));
      out.d2 = { sunHora: sunH, moonHora: moonH };
    } catch (e) { }
    try {
      if (typeof VEDX !== 'undefined') {
        if (VEDX.karakas) {
          const kr = VEDX.karakas(k);
          out.jaimini = kr.map(r => ({ c: r.code, nm: r.nm, p: hiP(r.p) }));
        }
        if (VEDX.ashtak) {
          const ak = VEDX.ashtak(k);
          if (ak && ak.ok) out.sav = Array.from({ length: 12 }, (_, i) => ak.sav[(k.lagnaSign + i) % 12]);
        }
      }
    } catch (e) { }
    return out;
  })();
  // लाल किताब (मौजूदा AVK.o व AVLK इंजन से — KP भाव-चलित, वर्षफल, ऋण, सोए ग्रह, 35-साला दशा)
  const lk = (() => {
    try {
      if (!AVK || !AVK.o || typeof AVLK === 'undefined') return null;
      const o = AVK.o, B = AVK.B, run = AVLK.ageOn(B, now) + 1;
      const v = AVLK.varsh(o, run), rn = AVLK.rin(o), sy = AVLK.soye(o), sb = AVLK.shubh(o), d35 = AVLK.dashas(o, 110);
      const cur35 = d35.find(x => (run - 1) >= x.from && (run - 1) < x.to) || d35[0];
      const cha = {}, varsh = {};
      AVLK.PL.forEach(p => { cha[hiP(p)] = o.cha[p]; varsh[hiP(p)] = v[p]; });
      return {
        age: run,
        cha,
        varsh,
        kismat: hiP(o.kismat.p),
        shubh: sb.s.map(hiP),
        ashubh: sb.a.map(hiP),
        rin: rn.map(r => ({ nm: r.nm, by: r.by.map(hiP), u: r.u })),
        soyeP: sy.p.map(hiP),
        soyeH: sy.h,
        nabalig: AVLK.nabalig(o),
        upKhana: AVLK.upKhana(o, run),
        d35Cur: cur35 ? { p: hiP(cur35.p), from: cur35.from, to: cur35.to, y1: AVLK.bday(B, cur35.from).getFullYear(), y2: AVLK.bday(B, cur35.to).getFullYear() } : null,
        d35Next: d35.filter(x => x.from >= (run - 1)).slice(0, 4).map(x => ({ p: hiP(x.p), y1: AVLK.bday(B, x.from).getFullYear(), y2: AVLK.bday(B, x.to).getFullYear() }))
      };
    } catch (e) { return null; }
  })();
  return {
    lagna: K.SIGN[k.lagnaSign], rashi: K.SIGN[q.Moon.sign], sunSign: K.SIGN[q.Sun.sign], sunIdx: q.Sun.sign,
    nak: K.NAK[q.Moon.nak][0], maha: hiP(cm.lord), mahaStart: iso(cm.start), mahaEnd: cm.end.getFullYear(), mahaEndIso: iso(cm.end),
    antar: hiP(ca.lord), antarStart: iso(ca.start), antarEnd: ca.end.toLocaleDateString('hi-IN'), antarEndIso: iso(ca.end),
    praty, antars: cm.antar.map(a => ({ l: hiP(a.lord), s: iso(a.start), e: iso(a.end) })), mahaMantra: K.P[cm.lord].mantra,
    main: gem(pl.main), sup: pl.sup.map(gem), avoid: pl.avoid.map(p => RATNA[p].g + ' (' + hiP(p) + ')'),
    ishta: ISHTA_FULL[ISTP(k, pl.main)], ishtaM: ISHTA_MANTRA[ISTP(k, pl.main)], ishta5: ISHTA_FULL[L5], ishta5M: ISHTA_MANTRA[L5], day: K.P[pl.main].day, color: K.P[pl.main].color,
    dosh: doshList, manglik, kalsarp, ss,
    /* सिद्धांत v3 — संपूर्ण संरचित कुंडली तथ्य */
    v: 3, owner: AVK ? AVK.key : '', ay: +k.ayanamsa.toFixed(2),
    lagnaIdx: k.lagnaSign, lagnaDeg: +k.lagnaDeg.toFixed(2), lagnaNak: K.NAK[k.lagnaNak][0], moonIdx: q.Moon.sign, nakIdx: q.Moon.nak, pada: q.Moon.pada,
    pl: Object.keys(q).map(p => ({ p, hi: hiP(p), s: K.SIGN[q[p].sign], si: q[p].sign, h: q[p].house, d: +q[p].deg.toFixed(2), lon: +q[p].lon.toFixed(2), nk: K.NAK[q[p].nak][0], pd: q[p].pada, dg: K.DIG[q[p].dignity] || '', av: q[p].avastha || '', r: !!q[p].retro, c: !!q[p].combust })),
    hl, asp, conj, vargas, lk,
    yog: (() => { try { return findYogas(k).Y.map(y => ({ n: y.n, how: y.how, f: y.f })); } catch (e) { return []; } })(),
    dl: k.dasha.list.map(d => ({ l: hiP(d.lord), a: d.start.getFullYear(), b: d.end.getFullYear(), s: iso(d.start), e: iso(d.end) })),
    /* एस्ट्रो विकास — संदर्भ सारांश */
    g: AVK ? AVK.u.g : '', qa: AVK ? AVK.qa.map(x => ({ id: x.id, q: x.t, s: x.s, a: x.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() })) : [], kismat: AVK ? hiP(AVK.o.kismat.p) : ''
  };
}
async function saveLead(s) {
  if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) return;
  try {
    await fetch(CONFIG.SUPABASE_URL + '/rest/v1/kundli_leads', {
      method: 'POST', headers: { apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CONFIG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ name: s.name, mobile: s.mobile || null, dob: s.dob, tob: s.tob, place: s.place, lat: +s.lat, lon: +s.lon })
    });
  } catch (e) { }
}

/* ---------- विश्लेषण सहायक ---------- */
function stars(p, q) {
  let s = { uchch: 5, swa: 5, mitra: 4, sam: 3, shatru: 2, neech: 1 }[q.dignity];
  if (p === 'Rahu' || p === 'Ketu') s = [3, 6, 10, 11].includes(q.house) ? 4 : 3;
  if (q.combust) s--; if (q.avastha === 'मृत' && s > 2) s--;
  if (['Sun', 'Mars', 'Saturn'].includes(p) && [3, 6, 11].includes(q.house)) s++;
  return Math.max(1, Math.min(5, s));
}
const starStr = n => '⭐'.repeat(n) + '<span class="dim">' + '☆'.repeat(5 - n) + '</span>';
const lordOf = (k, h) => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12];
const inHouse = (k, h) => P.filter(p => k.planets[p].house === h);
const pn = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;

function findYogas(k) {
  const q = k.planets, Y = [], Dsh = [];
  const kendra = [1, 4, 7, 10];
  const MP = { Mars: ['रुचक योग', 'साहस, भूमि, सेना/पुलिस/खेल में ऊंचा पद, शारीरिक बल'], Mercury: ['भद्र योग', 'तेज बुद्धि, वाणी, व्यापार और लेखन में असाधारण सफलता'], Jupiter: ['हंस योग', 'ज्ञान, धर्म, सम्मान, संतान सुख और आध्यात्मिक ऊंचाई'], Venus: ['मालव्य योग', 'सुंदरता, कला, वाहन, वैभव और सुखी वैवाहिक जीवन'], Saturn: ['शश योग', 'दीर्घायु, न्याय, बड़ी संस्था में अधिकार और जनसमर्थन'] };
  for (const p in MP) if (kendra.includes(q[p].house) && ['uchch', 'swa'].includes(q[p].dignity))
    Y.push({ n: MP[p][0], how: `${K.P[p].hi} ${ord(q[p].house)} भाव (केंद्र) में ${K.DIG[q[p].dignity]} में`, f: MP[p][1], tag: 'पंचमहापुरुष योग — अत्यंत दुर्लभ और शक्तिशाली', id: 'mp', ps: [p], h: q[p].house });
  const fromMoon = p => ((q[p].sign - q.Moon.sign + 12) % 12) + 1;
  if (kendra.includes(fromMoon('Jupiter'))) Y.push({ n: 'गजकेसरी योग', how: `गुरु चंद्रमा से ${ord(fromMoon('Jupiter'))} स्थान (केंद्र) में`, f: 'यश, बुद्धिमत्ता, धन और समाज में प्रतिष्ठा; शत्रुओं पर विजय', id: 'gaj', ps: ['Jupiter', 'Moon'], h: q.Jupiter.house });
  if (q.Sun.sign === q.Mercury.sign) Y.push({ n: 'बुधादित्य योग', how: `सूर्य + बुध ${ord(q.Sun.house)} भाव में साथ`, f: 'तीव्र बुद्धि, शिक्षा, गणना-लेखन और प्रशासन में सफलता', id: 'budh', ps: ['Sun', 'Mercury'], h: q.Sun.house });
  if (q.Moon.sign === q.Mars.sign) Y.push({ n: 'चंद्र-मंगल (लक्ष्मी) योग', how: `चंद्र + मंगल ${ord(q.Moon.house)} भाव में`, f: 'धन कमाने की प्रबल क्षमता, साहसी निर्णय से लाभ', id: 'lak', ps: ['Moon', 'Mars'], h: q.Moon.house });
  // केंद्र-त्रिकोण राजयोग
  const kl = new Set([1, 4, 7, 10].map(h => lordOf(k, h))), tl = new Set([5, 9].map(h => lordOf(k, h)));
  const done = new Set();
  for (const a of kl) for (const b of tl) if (a !== b && q[a].sign === q[b].sign) {
    const key = [a, b].sort().join(); if (done.has(key)) continue; done.add(key);
    Y.push({ n: 'केंद्र-त्रिकोण राजयोग', how: `केंद्रेश ${K.P[a].hi} + त्रिकोणेश ${K.P[b].hi} ${ord(q[a].house)} भाव में साथ`, f: 'पद, अधिकार, मान-सम्मान और जीवन में ऊंचा उठने का योग', id: 'raj', ps: [a, b], h: q[a].house });
  }
  for (const h of [6, 8, 12]) { const l = lordOf(k, h); if ([6, 8, 12].includes(q[l].house) && q[l].house !== h) { Y.push({ n: 'विपरीत राजयोग', how: `${ord(h)} भाव के स्वामी ${K.P[l].hi} ${ord(q[l].house)} भाव में`, f: 'संकट के बाद अचानक उन्नति; विरोधी स्वयं हारते हैं', id: 'vip', ps: [l], h: q[l].house }); break; } }
  const l2 = lordOf(k, 2), l11 = lordOf(k, 11);
  if (l2 !== l11 && q[l2].sign === q[l11].sign) Y.push({ n: 'धन योग', how: `धनेश ${K.P[l2].hi} + लाभेश ${K.P[l11].hi} साथ`, f: 'धन संचय, आय के कई स्रोत, आर्थिक स्थिरता', id: 'dhan', ps: [l2, l11], h: q[l2].house });
  for (const p of ['Mars', 'Jupiter', 'Saturn', 'Venus', 'Mercury', 'Sun']) if (q[p].dignity === 'uchch' && !Y.some(y => y.how.startsWith(K.P[p].hi + ' ')))
    Y.push({ n: `उच्च ${K.P[p].hi}`, how: `${K.P[p].hi} ${K.SIGN[q[p].sign]} (उच्च राशि) में, ${ord(q[p].house)} भाव`, f: `${K.P[p].key} के क्षेत्र में विशेष बल और सफलता`, id: 'uch', ps: [p], h: q[p].house });

  // दोष
  const mg = [1, 4, 7, 8, 12], mL = mg.includes(q.Mars.house), mM = mg.includes(fromMoon('Mars'));
  if (mL || mM) Dsh.push({ n: 'मांगलिक दोष', how: (mL ? `लग्न कुंडली में मंगल ${ord(q.Mars.house)} भाव में` : 'लग्न कुंडली से मांगलिक नहीं') + (mM ? ` • चंद्र कुंडली से मंगल ${ord(fromMoon('Mars'))} स्थान में` : ''), f: (mL ? 'वैवाहिक जीवन में ऊर्जा का टकराव, विवाह में देरी संभव। ' : 'हल्का (आंशिक) मांगलिक प्रभाव। ') + (['uchch', 'swa'].includes(q.Mars.dignity) ? 'मंगल स्वराशि/उच्च होने से दोष का प्रभाव काफी कम है। ' : '') + 'मांगलिक जीवनसाथी से मिलान उत्तम।', u: 'हनुमान चालीसा 40 दिन • मंगलवार को लाल मसूर दान • मीठी रोटी गाय को' });
  const r = q.Rahu.lon, inArc = l => ((l - r + 360) % 360) < 180;
  const side = P.slice(0, 7).map(p => inArc(q[p].lon));
  if (side.every(x => x) || side.every(x => !x)) Dsh.push({ n: 'कालसर्प योग', how: 'सभी सात ग्रह राहु-केतु के एक ही ओर', f: 'जीवन में संघर्ष और अचानक रुकावटें, किंतु मेहनत से बड़ी सफलता भी मिलती है।', u: 'नाग पंचमी पर शिव अभिषेक • "ॐ नमः शिवाय" 108 बार रोज • चांदी का नाग-नागिन जोड़ा बहते जल में' });
  if (q.Jupiter.sign === q.Rahu.sign) Dsh.push({ n: 'गुरु-चांडाल योग', how: `गुरु + राहु ${ord(q.Jupiter.house)} भाव में`, f: 'गुरुजनों से मतभेद, धर्म में भ्रम; निर्णय सोच-समझकर लें।', u: 'गुरुवार को पीली वस्तुएं दान • माथे पर केसर तिलक • बड़ों का आशीर्वाद' });
  for (const L of ['Sun', 'Moon']) for (const N of ['Rahu', 'Ketu']) if (q[L].sign === q[N].sign)
    Dsh.push({ n: `ग्रहण दोष (${K.P[L].hi}-${K.P[N].hi})`, how: `${K.P[L].hi} + ${K.P[N].hi} ${ord(q[L].house)} भाव में`, f: L === 'Sun' ? 'पिता, सरकारी कार्य और आत्मविश्वास में कभी-कभी बाधा।' : 'मानसिक बेचैनी और माता के स्वास्थ्य पर ध्यान दें।', u: L === 'Sun' ? 'रोज सूर्य को जल • गेहूं-गुड़ दान रविवार' : 'सोमवार को शिवलिंग पर दूध • चांदी धारण' });
  const near = P.filter(p => !['Sun', 'Rahu', 'Ketu', 'Moon'].includes(p)).some(p => [2, 12].includes(fromMoon(p)) || q[p].sign === q.Moon.sign);
  if (!near) Dsh.push({ n: 'केमद्रुम योग', how: 'चंद्रमा के आगे-पीछे कोई ग्रह नहीं', f: 'मन में अकेलापन और आर्थिक उतार-चढ़ाव; मेहनत से स्थिरता आती है।', u: 'सोमवार व्रत • माता की सेवा • चांदी का कड़ा' });
  Y.push(...ANB.extraY(k));
  return { Y, Dsh };
}

function sadeSati(k) {
  const moon = k.planets.Moon.sign, now = new Date();
  const phase = s => { const d = (s - moon + 12) % 12; return d === 11 ? 1 : d === 0 ? 2 : d === 1 ? 3 : 0; };
  const cur = Astro.transitSaturnSign(now), ph = phase(cur);
  let start = null, end = null;
  const t = new Date(now);
  if (ph) { // पीछे जाकर शुरुआत खोजें
    const b = new Date(now); for (let i = 0; i < 120; i++) { b.setMonth(b.getMonth() - 1); if (!phase(Astro.transitSaturnSign(b))) { start = new Date(b); start.setMonth(start.getMonth() + 1); break; } }
    for (let i = 0; i < 120; i++) { t.setMonth(t.getMonth() + 1); if (!phase(Astro.transitSaturnSign(t))) { end = new Date(t); break; } }
  } else {
    for (let i = 0; i < 400; i++) { t.setMonth(t.getMonth() + 1); if (phase(Astro.transitSaturnSign(t))) { start = new Date(t); break; } }
    if (start) { const e = new Date(start); for (let i = 0; i < 120; i++) { e.setMonth(e.getMonth() + 1); if (!phase(Astro.transitSaturnSign(e))) { end = new Date(e); break; } } }
  }
  const d = (cur - moon + 12) % 12;
  const dhaiya = d === 3 ? 'चतुर्थ ढैय्या (कंटक शनि) चल रही है' : d === 7 ? 'अष्टम ढैय्या चल रही है' : '';
  return { ph, cur, start, end, dhaiya };
}

/* ---------- कुंडली चार्ट (उत्तर भारतीय शैली) ---------- */
const HPOS = [null, [200, 100], [100, 36], [36, 100], [100, 200], [36, 300], [100, 364], [200, 300], [300, 364], [364, 300], [300, 200], [364, 100], [300, 36]];
const SPOS = [null, [200, 182], [100, 90], [88, 104], [182, 204], [88, 304], [100, 322], [200, 230], [300, 322], [314, 304], [220, 204], [314, 104], [300, 90]];
function chartSVG(k, mode) {
  const g = []; let txt = '';
  for (let h = 1; h <= 12; h++) {
    const [x, y] = HPOS[h];
    const signNo = mode === 'lk' ? h : ((k.lagnaSign + h - 1) % 12) + 1;
    const [sx, sy] = SPOS[h];
    txt += `<text x="${sx}" y="${sy + 4}" class="sn">${signNo}</text>`;
    const ps = inHouse(k, h);
    const lines = ps.map(p => ({ t: K.P[p].short + (k.planets[p].retro && p !== 'Rahu' && p !== 'Ketu' ? '(व)' : '') + ' ' + Math.floor(k.planets[p].deg) + '°', c: K.P[p].c }));
    if (h === 1 && mode !== 'lk') lines.unshift({ t: 'लग्न ' + Math.floor(k.lagnaDeg) + '°', c: EMBED ? '#93301f' : '#ffd76a' });
    const big = [1, 4, 7, 10].includes(h), lh = big ? 17 : 13, y0 = y - (lines.length - 1) * lh / 2 - (big ? 10 : 0);
    lines.forEach((l, i) => txt += `<text x="${x}" y="${y0 + i * lh + 5}" class="pl${big ? '' : ' sm'}" style="fill:${l.c}">${l.t}</text>`);
  }
  return `<svg viewBox="0 0 400 400" class="chart"><defs><linearGradient id="cg${mode}" x1="0" y1="0" x2="1" y2="1">${EMBED ? '<stop offset="0" stop-color="#ee6f16"/><stop offset="1" stop-color="#6b1418"/>' : '<stop offset="0" stop-color="#ff9a3c"/><stop offset=".5" stop-color="#ff4fa3"/><stop offset="1" stop-color="#7b6cff"/>'}</linearGradient></defs>
  <rect x="2" y="2" width="396" height="396" rx="14" fill="rgba(255,255,255,.03)" stroke="url(#cg${mode})" stroke-width="3"/>
  <path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z" fill="none" stroke="url(#cg${mode})" stroke-width="2"/>${txt}</svg>`;
}

/* ---------- रिपोर्ट ---------- */
function sec(no, en, title, sub, icon, body, hue) {
  return `<section class="sec" data-k="s${no}" style="--h:${hue}"><div class="sec-head"><div><div class="sec-no">${isNaN(no) ? '✦ ASTRO VIKASS' : 'SECTION ' + String(no).padStart(2, '0')} — ${en}</div><h2>${title}</h2><p class="sub">${sub}</p></div><div class="sec-ic">${icon}</div></div>${body}</section>`;
}
/* अवकहड़ा चक्र — नक्षत्र-चरण के नामाक्षर; हर राशि में 9 चरण */
const NAMAK = [['चू','चे','चो','ला'],['ली','लू','ले','लो'],['अ','ई','उ','ए'],['ओ','वा','वी','वू'],['वे','वो','का','की'],['कू','घ','ङ','छ'],['के','को','हा','ही'],['हू','हे','हो','डा'],['डी','डू','डे','डो'],['मा','मी','मू','मे'],['मो','टा','टी','टू'],['टे','टो','पा','पी'],['पू','ष','ण','ठ'],['पे','पो','रा','री'],['रू','रे','रो','ता'],['ती','तू','ते','तो'],['ना','नी','नू','ने'],['नो','या','यी','यू'],['ये','यो','भा','भी'],['भू','धा','फा','ढा'],['भे','भो','जा','जी'],['खी','खू','खे','खो'],['गा','गी','गू','गे'],['गो','सा','सी','सू'],['से','सो','दा','दी'],['दू','थ','झ','ञ'],['दे','दो','चा','ची']];
const rashiAk = s => { const o = []; for (let i = s * 9; i < s * 9 + 9; i++) o.push(NAMAK[Math.floor(i / 4)][i % 4]); return o; };
/* 📕 एस्ट्रो विकास ज्योतिष रिपोर्ट — वही गणना, पर केवल लाल किताब (एस्ट्रो विकास/भाव-चलित कुंडली) और
   एस्ट्रो विकास अनुभव सूत्र (40 पेज) वाले खंड: ग्रह बल, युति, भाव-फल, योग-दोष-ऋण, दशा-वर्षफल, उपाय */
function avModeReport(h, heroH, k, u) {
  const tmp = document.createElement('div'); tmp.innerHTML = h;
  const T = f => { try { return f() || ''; } catch (e) { console.error(e); return ''; } };
  const pick = (key, nk, en) => { const e = tmp.querySelector(`section[data-k="${key}"]`); if (!e) return ''; if (nk) e.dataset.k = nk; const no = e.querySelector('.sec-no'); if (no && en) no.textContent = '📕 एस्ट्रो विकास ज्योतिष — ' + en; return e.outerHTML; };
  const S = (key, en, title, sub, icon, body, hue) => (body && body.replace(/<[^>]+>/g, '').trim().length > 20) ? `<section class="sec" data-k="${key}" style="--h:${hue}"><div class="sec-head"><div><div class="sec-no">📕 एस्ट्रो विकास ज्योतिष — ${en}</div><h2>${title}</h2><p class="sub">${sub}</p></div><div class="sec-ic">${icon}</div></div>${body}</section>` : '';
  let a = pick('info') + pick('sP') + pick('sQ');
  a += pick('s1', 'a1', 'GRAHA BAL');
  a += pick('s2', 'a2', 'YOGA, DOSHA & RIN');
  a += pick('sN', 'aN', 'NAVAMSHA D9');
  a += pick('sV', 'aV', 'VARGA D10 D7');
  a += pick('sW', 'aW', 'ALL VARGAS');
  a += pick('sJ', 'aJ', 'VEDIC DEEP');
  a += pick('sK', 'aK', 'SHASTRA SUTRA');
  a += pick('sT', 'aT', 'NADI');
  a += pick('sL', 'aL', 'LIFE GUIDE');
  a += pick('s3', 'a3', 'SWABHAV');
  a += pick('s4', 'a4', 'CAREER & DHAN');
  a += pick('s5', 'a5', 'VIVAH & SANTAN');
  a += pick('s6', 'a6', 'SWASTHYA');
  a += pick('s7', '', 'BHAVA & LAL KITAB');
  a += pick('s8', 'a8', 'DASHA & VARSHPHAL');
  a += pick('sG');
  a += pick('s10', 'a10', 'UPAY & MARGDARSHAN');
  const have = new Set([...a.matchAll(/<section class="sec" data-k="([^"]+)"/g)].map(m => m[1]));
  TOC = TOC_AV.filter(t => have.has(t[0]));
  const hero = heroH.replace('लाल किताब • वैदिक ज्योतिष • अंक ज्योतिष', 'एस्ट्रो विकास ज्योतिष • लाल किताब').replace('लाल किताब संपूर्ण विश्लेषण', '📕 एस्ट्रो विकास ज्योतिष — लाल किताब एवं अनुभव सूत्र');
  const toc = `<div class="ktoc" id="ktoc"><div class="ktoc-h"><b>📑 रिपोर्ट के खंड</b><small>जो देखना हो उस पर टैप करें</small></div><div class="ktoc-g">${TOC.map(([kk, ic, t], i) => `<button type="button" data-k="${kk}"${i ? '' : ' class="on"'} onclick="kTab('${kk}')"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>`;
  const intro = `<div class="av-intro"><b>📕 एस्ट्रो विकास ज्योतिष क्या है?</b><p>लाल किताब के नियम (भाव-चलित एस्ट्रो विकास कुंडली, खाने के अनुसार ग्रह-फल, ऋण, सोए ग्रह, 35 साला दशा व 120 साला वर्षफल) और एस्ट्रो विकास के वर्षों के अनुभव से बने सूत्र — दोनों को मिलाकर, इसी कुंडली के ग्रहों के अनुसार फलादेश। जो नियम इस कुंडली पर लागू होता है, वही दिखाया गया है।</p></div>`;
  return hero + toc + intro + a;
}
function buildReport(k, u) {
  if (!AVMODE && typeof TOC_FULL0 !== 'undefined') TOC = TOC_FULL0.slice();
  const q = k.planets, ln = k.lagnaSign, ms = q.Moon.sign, now = new Date();
  const lagnaLord = Astro.SIGN_LORD[ln], rashiLord = Astro.SIGN_LORD[ms];
  const nak = K.NAK[q.Moon.nak];
  const curMaha = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0];
  const curAntar = curMaha.antar.find(a => a.start <= now && a.end > now) || curMaha.antar[0];
  const [dy, dm, dd] = u.dob.split('-').map(Number);
  const mulank = root(dd), bhagyank = root(digitSum(u.dob));
  const latin = (u.ename || (/[a-z]/i.test(u.name) ? u.name : '')).toUpperCase().replace(/[^A-Z]/g, '');
  const nameComp = latin ? latin.split('').reduce((a, c) => a + (CHALDEAN[c] || 0), 0) : 0;
  const nameNo = nameComp ? root(nameComp) : null;
  const paya = [null, 'सोना', 'चांदी', 'तांबा', 'लोहा', 'चांदी', 'सोना', 'तांबा', 'लोहा', 'चांदी', 'तांबा', 'सोना', 'लोहा'][q.Moon.house];
  const days = [...new Set([lagnaLord, lordOf(k, 5), lordOf(k, 9)].map(p => K.P[p].day))].join(', ');
  const ML = K.MULANK[mulank];
  const { Y, Dsh } = findYogas(k);
  const ss = sadeSati(k);
  const strong = P.filter(p => ['uchch', 'swa'].includes(q[p].dignity) && p !== 'Rahu' && p !== 'Ketu');
  const weak = P.filter(p => stars(p, q[p]) <= 2);
  const hn = u.name + ' जी';

  /* हीरो */
  const rid = 'AV-' + (Math.abs([...(u.name + u.dob + u.tob)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)) % 2176782336).toString(36).toUpperCase().padStart(6, '0');
  const today = fmt(now);
  let h = `<div class="r-hero"><div class="om">ॐ</div><div class="r-lh"><div class="r-logo"><div class="mark"><span>✦</span></div><div><b>ASTRO VIKASS</b><small>लाल किताब • वैदिक ज्योतिष • अंक ज्योतिष</small></div></div><div class="r-id"><span>रिपोर्ट नं. <b>${rid}</b></span><span>दिनांक: ${today}</span><span>☎ 7069492135</span></div></div><div class="r-rule"><i></i><span>✦ ॐ ✦</span><i></i></div><div class="r-kicker">लाल किताब संपूर्ण विश्लेषण</div><h1 class="r-name">${esc(u.name)}</h1>
  <div class="r-meta">${{ M: '👨 पुरुष', F: '👩 स्त्री', O: '⚧️ ट्रांसजेंडर' }[u.g] || ''}${u.g ? ' | ' : ''}जन्म: ${fmt(new Date(dy, dm - 1, dd))} | समय: ${u.tob} | ${esc(u.place)}</div>
  <div class="chips"><span class="chip c1">${K.SIGN_ICON[ln]} ${K.SIGN[ln]} लग्न</span><span class="chip c2">🌙 ${K.SIGN[ms]} राशि</span><span class="chip c3">✨ ${nak[0]} नक्षत्र</span><span class="chip c4">🪐 ${K.P[curMaha.lord].hi} महादशा</span></div></div>`;
  const heroH = h;
  h += `<div class="ktoc" id="ktoc"><div class="ktoc-h"><b>📑 रिपोर्ट के खंड</b><small>जो देखना हो उस पर टैप करें</small></div><div class="ktoc-g">${TOC.map(([kk, ic, t], i) => `<button type="button" data-k="${kk}"${i ? '' : ' class="on"'} onclick="kTab('${kk}')"><i>${ic}</i><span>${t}</span></button>`).join('')}</div></div>`;

  /* 🪔 कुंडली चार्ट + 📋 जन्म विवरण (एक ही खंड — पहला) */
  const cell = (a, b, c, cl) => `<div class="info" style="--c:${c}"><small>${a}</small><b${cl ? ` class="${cl}"` : ''}>${b}</b></div>`;
  let av = { mid: '', end: '', note: '' }; try { av = avInfoCells(cell, nak[0]); } catch (e) { console.error(e); }
  h += `<section class="sec" data-k="info" style="--h:300"><div class="charts"><div><h3 class="ct">🪔 लग्न कुंडली</h3>${chartSVG(k, 'lagna')}</div><div><h3 class="ct">📕 एस्ट्रो विकास कुंडली</h3>${avChart(AVK.o.cha, k, true, 'ग्रह = KP भाव-चलित (एस्ट्रो विकास भाव) • खानों के अंक = राशि')}</div></div>
  <h3 class="ct jv-h">📋 जन्म विवरण</h3><div class="grid-info">
  ${cell('लग्न', `${K.SIGN[ln]} (${K.SIGN_EN[ln]}) ${Math.floor(k.lagnaDeg)}°`, '#ff9a3c')}${cell('लग्न स्वामी', K.P[lagnaLord].em + ' ' + K.P[lagnaLord].hi, '#ff6a3c')}
  ${cell('जन्म राशि • नामाक्षर', `${K.SIGN[ms]} (${K.SIGN_EN[ms]})<span class="nmak">${rashiAk(ms).join(', ')}</span><span class="nmak j">जन्म अक्षर: <b>${NAMAK[q.Moon.nak][q.Moon.pada - 1]}</b></span>`, '#4fc3ff')}${cell('राशि स्वामी', K.P[rashiLord].em + ' ' + K.P[rashiLord].hi, '#4f8bff')}
  ${cell('जन्म नक्षत्र', `${nak[0]} – चरण ${q.Moon.pada}`, '#c06bff')}${cell('नक्षत्र स्वामी', K.P[nak[1]].em + ' ' + K.P[nak[1]].hi, '#9b6bff')}
  ${av.mid}
  ${cell('वर्तमान महादशा', `${K.P[curMaha.lord].hi} (${yr(curMaha.start)}–${yr(curMaha.end)})`, '#ff4fa3')}${cell('अंतर्दशा', `${K.P[curAntar.lord].hi} (${fmt(curAntar.end)} तक)`, '#ff4f78')}
  ${cell('मूलांक / भाग्यांक', `${mulank} / ${bhagyank}`, '#ffc400')}${cell('शुभ अंक', ML.lucky, '#ffb000')}
  ${cell('भाग्यशाली दिन', days, '#1fd17a')}${cell('शुभ रत्न', K.P[lagnaLord].gem, '#17c3a5')}
  ${cell('इष्ट देव', ISHTA_FULL[ISTP(k, lagnaLord)], '#ff8a00')}${cell('पाया', paya, '#c08b5c')}
  ${av.end}
  </div>${av.note}</section>`;

  try { const sp = SAAR.build(k, u, Y, ss); if (sp) h += sec('P', 'PRECISE — EK NAZAR MEIN', 'सार — पूरी कुंडली एक नज़र में', 'वैदिक + लाल किताब + एस्ट्रो विकास अनुभव का निचोड़: ताकत, दोष व चालू असर, जीवन के प्रश्न और कुछ ही मुख्य उपाय', '🎯', sp, 15); } catch (e) { console.error(e); }
  try { h += avSecQ(); } catch (e) { console.error(e); }

  /* ग्रह तालिका */
  h += `<section class="sec" data-k="graha" style="--h:200"><h3 class="ct">🪐 ग्रह स्पष्ट</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>भाव</th><th>नक्षत्र</th><th>स्थिति</th></tr></thead><tbody>
  ${P.map(p => { const x = q[p]; const st = (p === 'Rahu' || p === 'Ketu') ? 'छाया ग्रह' : K.DIG[x.dignity] + (['uchch', 'swa'].includes(x.dignity) ? ' ⭐' : ''); return `<tr><td>${pn(p)}${x.retro && p !== 'Rahu' && p !== 'Ketu' ? ' <span class="tag r">वक्री</span>' : ''}${x.combust ? ' <span class="tag a">अस्त</span>' : ''}</td><td>${K.SIGN[x.sign]}</td><td>${Math.floor(x.deg)}°${String(Math.floor((x.deg % 1) * 60)).padStart(2, '0')}'</td><td>${ord(x.house)}</td><td>${K.NAK[x.nak][0]} – ${x.pada}</td><td class="st-${x.dignity}">${st}</td></tr>`; }).join('')}
  </tbody></table></div></section>`;

  /* SECTION 1 */
  const keyLine = `${K.SIGN[ln]} लग्न` + strong.map(p => ` + ${K.DIG[q[p].dignity].replace(' राशि', '')} ${K.P[p].hi} (${ord(q[p].house)})`).join('');
  let s1 = `<blockquote class="quote">"${keyLine} — ${strong.length >= 2 ? 'यह ग्रह संयोग अत्यंत शुभ और शक्तिशाली है।' : 'यही आपकी कुंडली की मूल शक्ति है।'}"</blockquote>
`;
  if (strong.length) s1 += `<h4>⭐ प्रमुख बलवान ग्रह</h4><div class="cards">${strong.map(p => `<div class="pc" style="--c:${K.P[p].c}"><div class="pc-h">${K.P[p].em} ${K.DIG[q[p].dignity]} ${K.P[p].hi}</div><p>${K.SIGN[q[p].sign]} राशि में ${K.P[p].hi} (${Math.floor(q[p].deg)}°), ${ord(q[p].house)} भाव में। ${K.P[p].key} के क्षेत्र में विशेष बल। ${K.LK[p][q[p].house - 1][0]}</p></div>`).join('')}</div>`;
  s1 += `<h4>📊 ग्रह शक्ति तालिका</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>ग्रह</th><th>भाव</th><th>स्थिति</th><th>अवस्था</th><th>शक्ति</th></tr></thead><tbody>${P.map(p => `<tr><td>${pn(p)}</td><td>${ord(q[p].house)}${[3, 6, 10, 11].includes(q[p].house) ? ' (उपचय)' : ''}</td><td>${p === 'Rahu' || p === 'Ketu' ? 'वक्री' : K.DIG[q[p].dignity]}${q[p].combust ? ', अस्त' : ''}</td><td>${p === 'Rahu' || p === 'Ketu' ? '--' : q[p].avastha}</td><td>${starStr(stars(p, q[p]))}</td></tr>`).join('')}</tbody></table></div>`;
  const crowded = [...Array(12)].map((_, i) => i + 1).filter(hh => inHouse(k, hh).length >= 3);
  crowded.forEach(hh => {
    const ps = inHouse(k, hh), bv = BHAV_EVT[hh], dd = k.dasha.list.filter(d => ps.includes(d.lord) && d.end > now && d.start.getFullYear() < +String(u.dob).slice(0, 4) + 85).slice(0, 3);
    s1 += `<div class="finding"><b>⭐ CRITICAL FINDING — ${ord(hh)} भाव (${K.HOUSE[hh]})</b><p>इस भाव में ${ps.length} ग्रह (${ps.map(p => K.P[p].hi).join(' + ')}) — यह भाव आपके जीवन का केंद्र है।</p>
    <p><b>📌 इस भाव के विषय:</b> ${bv[0]}</p><p><b>🏆 जीवन की बड़ी घटनाएँ व उपलब्धियाँ इन्हीं क्षेत्रों में:</b> ${bv[1]}</p>
    <p><b>🪐 ग्रहों का योगदान:</b> ${ps.map(p => `${K.P[p].em} ${K.P[p].hi} (${K.DIG[q[p].dignity]}) — ${K.P[p].key}`).join(' • ')}</p>${dd.length ? `<p><b>⏳ विशेष समय:</b> ${dd.map(d => `${K.P[d.lord].hi} महादशा (${yr(d.start)}–${yr(d.end)})`).join(', ')} — इन दशाओं में इस भाव के फल सबसे अधिक मिलेंगे।</p>` : ''}</div>`;
  });
  h += sec(1, 'TECHNICAL FOUNDATION', 'खगोलीय एवं तकनीकी आधार', 'ग्रह शक्ति, अवस्था एवं सूक्ष्म विश्लेषण', '🔭', s1, 30);

  /* SECTION 2 — योग एवं दोष (योग-दोष + सम्पूर्ण दोष एक ही खंड: ऊपर सभी योग, नीचे सभी दोष) */
  const ssHtml = `<div class="ds-c ${ss.ph ? 'yes' : 'no'} yd-ss"><div class="ds-h"><b>🪐 साढ़े साती — वर्तमान स्थिति</b>${ss.ph ? '<span class="ds-b y">चल रही है</span>' : '<span class="ds-b n">नहीं</span>'}</div><p>${ss.ph ? `इस समय शनि ${K.SIGN[ss.cur]} राशि में हैं — साढ़े साती का <b>${['', 'पहला (उदय)', 'दूसरा (चरम)', 'तीसरा (अस्त)'][ss.ph]} चरण</b> चल रहा है${ss.start ? ` (${fmt(ss.start)} से` : ''}${ss.end ? ` ${fmt(ss.end)} तक)` : ')'}। प्रभाव: व्यय वृद्धि, मानसिक दबाव, संबंधों में धैर्य की परीक्षा।` : `इस समय साढ़े साती नहीं चल रही (शनि ${K.SIGN[ss.cur]} में)। ${ss.dhaiya ? '⚠️ ' + ss.dhaiya + '। ' : ''}${ss.start ? `अगली साढ़े साती लगभग ${fmt(ss.start)} से ${ss.end ? fmt(ss.end) : ''} तक रहेगी।` : ''}`}</p>`;
  Y.forEach(y => { y.av = ANB.yogNote(k, y); });
  let s2 = ''; try { s2 = yogDoshSec(k, u.inp, Y, ssHtml, !!ss.ph); } catch (e) { console.error(e); }
  h += sec(2, 'YOGA & DOSHA', 'योग एवं दोष विश्लेषण', 'सभी शुभ योग व राजयोग, फिर सभी दोष, लाल किताब ऋण और साढ़ेसाती', '⚡', s2, 330);
  try { h += sec('R', 'RATNA & ISHTA', 'रत्न परामर्श एवं इष्ट देव', 'कौन सा रत्न, कितनी रत्ती, किस धातु व उंगली में, कब और कैसे धारण करें', '💎', ratnaSection(k), 160).replace('data-k="sR"', 'data-k="ratna"').replace('SECTION 0R', 'SECTION ✦'); } catch (e) { console.error(e); }

  /* SECTION 3 */
  const L = K.LAGNA[ln];
  let s3 = `<blockquote class="quote">"${K.SIGN[ln]} लग्न + ${nak[0]} नक्षत्र + ${K.P[nak[1]].hi} नक्षत्र स्वामी — ${nak[2]}"</blockquote>
  <h4>${K.SIGN_ICON[ln]} ${K.SIGN[ln]} लग्न — व्यक्तित्व का आधार</h4><p>${hn} का लग्न ${K.SIGN[ln]} है जिसके स्वामी ${K.P[lagnaLord].hi} हैं। ${L.n} चंद्रमा ${K.SIGN[ms]} राशि में होने से ${K.RASHI[ms]} ${nak[0]} नक्षत्र के प्रभाव से आप ${nak[2]}</p>
  <p>लग्नेश ${K.P[lagnaLord].hi} ${ord(q[lagnaLord].house)} भाव (${K.HOUSE[q[lagnaLord].house]}) में ${K.SIGN[q[lagnaLord].sign]} राशि में ${K.DIG[q[lagnaLord].dignity]} है — इसलिए जीवन की ऊर्जा ${K.HOUSE[q[lagnaLord].house]} के क्षेत्र में सबसे अधिक लगेगी।</p>
  <div class="two"><div class="good"><b>सकारात्मक गुण</b><ul>${L.plus.map(x => `<li>🔱 ${x}</li>`).join('')}<li>🔱 ${K.P[q.Moon.sign === ms ? nak[1] : nak[1]].key} में स्वाभाविक रुचि</li></ul></div><div class="bad"><b>चुनौतियां</b><ul>${L.minus.map(x => `<li>🔱 ${x}</li>`).join('')}${weak.slice(0, 2).map(p => `<li>🔱 ${K.P[p].hi} कमजोर — ${AVOID[p]} से बचें</li>`).join('')}</ul></div></div>
  <h4>🧍 शारीरिक बनावट</h4><p>${L.body} ${inHouse(k, 1).length ? 'लग्न में ' + inHouse(k, 1).map(p => K.P[p].hi).join(', ') + ' होने से व्यक्तित्व पर इनका गहरा प्रभाव।' : ''}</p>`;
  s3 += ANB.swabhav(k);
  try { h += sec('N', 'NAVAMSHA D9', 'नवमांश कुंडली (D9) — ग्रहों का असली बल व विवाह', 'वर्गोत्तम ग्रह, D1+D9 कुल बल, सप्तम भाव, जीवनसाथी का स्वरूप-दिशा-नामाक्षर, चालू दशा का नवमांश बल', '🌀', NAVA.build(k, u), 275); } catch (e) { console.error(e); }
  try { h += sec('L', 'LIFE GUIDE', 'जीवन-मार्गदर्शन — शुभ तत्व, आयु के मोड़, मुंथा, आहार', 'शुभ रत्न-रंग-दिन-दिशा-धातु-वर्ष, ग्रह परिपक्वता की उम्र, मुंथा वर्षफल और आहार-आयुर्वेद', '🧭', LIFEG.build(k, u), 150); } catch (e) { console.error(e); }
  try { h += sec('V', 'VARGA D10 • D7', 'दशमांश (करियर) एवं सप्तांश (संतान) कुंडली', 'करियर का बारीक विश्लेषण (D10) और संतान का बारीक विश्लेषण (D7) — चार्ट, ग्रह स्थिति, फलादेश', '🔬', VARGA.build(k, u), 200); } catch (e) { console.error(e); }
  try { h += sec('J', 'VEDIC DEEP', 'वैदिक गहन विश्लेषण — अष्टकवर्ग, जैमिनि, योगिनी दशा, साढ़ेसाती', 'अष्टकवर्ग (सर्व/भिन्न), जैमिनि चर कारक-कारकांश-आरूढ़-चर दशा, योगिनी दशा, साढ़ेसाती-ढैय्या व गुलिक', '🔢', VEDX.build(k, u), 275); } catch (e) { console.error(e); }
  try { h += sec('T', 'NADI', 'नाड़ी दर्पण — भृगु-नंदी नाड़ी पद्धति', 'दिशा-त्रिकोण, ग्रह-संगति, पीछे के भावों से बल और गुरु-शनि गोचर से समय — हर रिश्ते व विषय का कारक', '🧭', NADI.build(k, u), 190); } catch (e) { console.error(e); }
  try { h += sec('K', 'SHASTRA SUTRA', 'शास्त्र-सूत्र दर्पण — ऋषि-परंपरा के सूत्र', 'जन्म-नक्षत्र, जन्म-संकेत, कारक, द्वादश भाव, योग, ' + (u && u.g === 'F' ? 'स्त्री' : 'पुरुष') + '-कुंडली फल, मंगली, अरिष्ट, गोचर व उपाय — आपकी कुंडली से मिलान', '📖', SARV.build(k, u), 35); } catch (e) { console.error(e); }
  try { h += sec('W', 'ALL VARGAS', 'सभी वर्ग कुंडलियाँ (D2 से D60) एवं वर्ग-बल', 'होरा, द्रेक्काण, चतुर्थांश, द्वादशांश, षोडशांश, विंशांश, सिद्धांश, भांश, त्रिंशांश, खवेदांश, अक्षवेदांश, षष्ट्यांश — हर वर्ग का चार्ट व फल', '🔭', VARGA2.build(k), 320); } catch (e) { console.error(e); }
  h += sec(3, 'PERSONAL DNA', 'व्यक्तिगत DNA एवं स्वरूप', 'व्यक्तित्व, शारीरिक बनावट, आंतरिक ऊर्जा', '🧬', s3, 260);

  /* SECTION 4 */
  const l10 = lordOf(k, 10), in10 = inHouse(k, 10), l2 = lordOf(k, 2), l11 = lordOf(k, 11);
  const car = [...new Set([...K.CAREER[l10], ...in10.flatMap(p => K.CAREER[p].slice(0, 2)), ...strong.flatMap(p => K.CAREER[p].slice(0, 2)), ...K.CAREER[lagnaLord].slice(0, 2)])].slice(0, 10);
  let s4 = `<p>दशम भाव (कर्म) में ${K.SIGN[(ln + 9) % 12]} राशि है, जिसके स्वामी ${pn(l10)} ${ord(q[l10].house)} भाव में ${K.DIG[q[l10].dignity]} में हैं। ${in10.length ? 'दशम भाव में ' + in10.map(p => K.P[p].hi).join(', ') + ' स्थित है — ' + in10.map(p => K.LK[p][9][0]).join(' ') : 'दशम भाव खाली है, इसलिए करियर दशम-स्वामी और दशा के अनुसार फल देगा।'}</p>
  <h4>💼 सर्वोत्तम करियर क्षेत्र</h4><div class="pills">${car.map(c => `<span>${c}</span>`).join('')}</div>
  <h4>💰 धनार्जन के स्रोत</h4><div class="cards">
  <div class="pc" style="--c:#ffc400"><div class="pc-h">प्राथमिक (धन भाव)</div><p>धनेश ${K.P[l2].hi} ${ord(q[l2].house)} भाव में — ${K.HOUSE[q[l2].house]} से जुड़े कार्यों से धन संचय। ${stars(l2, q[l2]) >= 4 ? 'धन की स्थिति मजबूत।' : 'बचत पर ध्यान देने से स्थिरता।'}</p></div>
  <div class="pc" style="--c:#1fd17a"><div class="pc-h">लाभ (11वां भाव)</div><p>लाभेश ${K.P[l11].hi} ${ord(q[l11].house)} भाव में — ${K.HOUSE[q[l11].house]} से आय के अवसर। ${inHouse(k, 11).length ? '11वें में ' + inHouse(k, 11).map(p => K.P[p].hi).join(', ') + ' — आय के कई स्रोत।' : ''}</p></div>
  <div class="pc" style="--c:#4fc3ff"><div class="pc-h">निवेश सलाह</div><p>${q.Saturn.dignity === 'swa' || q.Saturn.dignity === 'uchch' || q.Jupiter.house === 2 || q.Jupiter.house === 11 ? 'दीर्घकालिक निवेश — FD, सोना, जमीन — धीमे पर स्थिर लाभ देंगे।' : 'सोच-समझकर निवेश करें; सट्टे और जल्दबाजी से बचें।'}</p></div></div>`;
  s4 += ANB.career(k, Y);
  h += sec(4, 'CAREER & WEALTH', 'करियर, धन एवं प्रतिष्ठा', 'कर्म, धनार्जन और सामाजिक ऊंचाई', '💼', s4, 45);

  /* SECTION 5 */
  const l7 = lordOf(k, 7), in7 = inHouse(k, 7), l5 = lordOf(k, 5);
  const delay = in7.some(p => ['Saturn', 'Rahu', 'Ketu', 'Sun'].includes(p)) || q.Venus.dignity === 'neech' || q.Venus.combust || q.Saturn.house === 1;
  let s5 = `<h4>💍 विवाह एवं जीवनसाथी</h4><p>सप्तम भाव में ${K.SIGN[(ln + 6) % 12]} राशि है; स्वामी ${pn(l7)} ${ord(q[l7].house)} भाव में। ${K.SPOUSE[l7]}</p>
  ${in7.length ? `<p>सप्तम भाव में ${in7.map(p => pn(p)).join(' + ')}: ${in7.filter(p => p !== l7).map(p => K.SPOUSE[p]).join(' ') || 'सप्तमेश स्वयं यहाँ — ऊपर का फल दोगुना पक्का।'}</p>` : ''}
  <p>प्रेम कारक शुक्र ${K.SIGN[q.Venus.sign]} में ${K.DIG[q.Venus.dignity]} (${ord(q.Venus.house)} भाव) — ${stars('Venus', q.Venus) >= 4 ? 'वैवाहिक सुख और आकर्षण उत्तम।' : 'संबंधों में धैर्य और सम्मान से सुख बढ़ेगा।'}</p>
  <div class="finding"><b>⏳ विवाह का समय</b><p>${delay ? 'ग्रह स्थिति के अनुसार विवाह में कुछ देरी संभव है — किंतु देर से हुआ विवाह अधिक स्थिर और सुखद रहेगा।' : 'ग्रह स्थिति सामान्य आयु में विवाह का संकेत देती है।'} शुक्र, गुरु या सप्तमेश ${K.P[l7].hi} की दशा-अंतर्दशा विवाह के लिए सबसे अनुकूल समय है।</p></div>
  <h4>👶 संतान</h4><p>पंचम भाव के स्वामी ${pn(l5)} ${ord(q[l5].house)} भाव में; संतान कारक गुरु ${K.DIG[q.Jupiter.dignity]} में ${ord(q.Jupiter.house)} भाव में। ${stars('Jupiter', q.Jupiter) >= 4 ? 'संतान सुख उत्तम, संतान बुद्धिमान और भाग्यशाली होगी।' : 'संतान सुख मिलेगा; गुरुवार को पीली वस्तुओं का दान शुभ रहेगा।'} ${inHouse(k, 5).length ? '5वें भाव में ' + inHouse(k, 5).map(p => K.P[p].hi).join(', ') + ' — ' + inHouse(k, 5).map(p => K.LK[p][4][0]).join(' ') : ''}</p>`;
  try { s5 += avS5(k); } catch (e) { console.error(e); }
  s5 += ANB.marriage(k, u);
  h += sec(5, 'MARRIAGE & CHILDREN', 'विवाह एवं संतान', 'जीवनसाथी, वैवाहिक सुख और संतान योग', '💞', s5, 320);

  /* SECTION 6 */
  const l6 = inHouse(k, 6), l8 = inHouse(k, 8);
  let s6 = `<p>${K.SIGN[ln]} लग्न के अनुसार इन अंगों का विशेष ध्यान रखें: <b>${L.health}</b>।</p>
  <div class="cards"><div class="pc" style="--c:#1fd17a"><div class="pc-h">रोग भाव (6वां)</div><p>${l6.length ? l6.map(p => K.P[p].hi).join(', ') + ' — ' + (l6.some(p => ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'].includes(p)) ? 'रोग प्रतिरोधक क्षमता अच्छी, बीमारी पर जल्दी विजय।' : 'खान-पान में संयम से स्वास्थ्य अच्छा रहेगा।') : 'खाली — सामान्यतः स्वास्थ्य स्थिर।'}</p></div>
  <div class="pc" style="--c:#ff4f78"><div class="pc-h">आयु भाव (8वां)</div><p>${l8.length ? l8.map(p => K.P[p].hi).join(', ') + ' — ' + l8.map(p => K.LK[p][7][0]).join(' ') : 'खाली — दीर्घायु के लिए शुभ।'}</p></div>
  <div class="pc" style="--c:#7fb3ff"><div class="pc-h">मानसिक स्वास्थ्य (चंद्र)</div><p>चंद्र ${K.DIG[q.Moon.dignity]} में, ${ord(q.Moon.house)} भाव — ${stars('Moon', q.Moon) >= 4 ? 'मन स्थिर और सकारात्मक।' : 'ध्यान-प्राणायाम से मानसिक शांति बढ़ेगी।'}</p></div></div>`;
  h += sec(6, 'HEALTH & LONGEVITY', 'स्वास्थ्य एवं आयु', 'शरीर, रोग प्रतिरोध और दीर्घायु', '🌿', s6, 150);

  /* SECTION 7 — लाल किताब */
  let s7 = ''; try { s7 = avLKSec(k); } catch (e) { console.error(e); s7 = `<div class="lk">${P.map((p, i) => `<div class="lkc" style="--c:${K.P[p].c}"><div class="lk-no">${i + 1}</div><div><div class="lk-h">${K.P[p].em} ${K.P[p].hi} — ${ord(q[p].house)} भाव</div><p>${K.LK[p][q[p].house - 1][0]}</p></div></div>`).join('')}</div>`; }
  h += sec(7, 'BHAVA & LAL KITAB', 'भाव-वार फलादेश एवं लाल किताब उपाय', 'एस्ट्रो विकास (भाव-चलित) कुंडली के हर खाने का फल, सोए ग्रह और अचूक उपाय', '📕', s7, 0);

  /* SECTION 8 — दशा */
  const antarTxt = a => { const x = q[a.lord], s = stars(a.lord, x); return `${K.P[a.lord].key} — ${ord(x.house)} भाव (${K.HOUSE[x.house]}) के विषय सक्रिय। ${s >= 4 ? '✅ शुभ परिणाम, प्रगति।' : s <= 2 ? '⚠️ सावधानी, उपाय करें।' : 'मिश्रित फल, मेहनत से लाभ।'}`; };
  let s8 = `<div class="finding big"><b>🔮 वर्तमान ${K.P[curMaha.lord].hi} महादशा (${yr(curMaha.start)}–${yr(curMaha.end)})</b><p>${K.P[curMaha.lord].hi} ${K.SIGN[q[curMaha.lord].sign]} राशि, ${ord(q[curMaha.lord].house)} भाव में ${K.DIG[q[curMaha.lord].dignity]}। ${K.DASHA_PHAL[curMaha.lord]}</p></div>
  <h4>🔸 अंतर्दशा फल (${K.P[curMaha.lord].hi} महादशा)</h4><div class="antar">${curMaha.antar.map(a => `<div class="an ${a === curAntar ? 'now' : ''} ${a.end < now ? 'past' : ''}"><div class="an-d">${fmt(a.start)} – ${fmt(a.end)}${a === curAntar ? ' <span class="tag n">अभी</span>' : ''}</div><b>${K.P[a.lord].em} ${K.P[a.lord].hi}</b><p>${antarTxt(a)}</p></div>`).join('')}</div>
  <h4>🔸 जीवन की महादशा टाइमलाइन</h4><div class="timeline">${k.dasha.list.filter(d => yr(d.end) > dy && yr(d.start) < dy + 100).map(d => `<div class="tl ${d === curMaha ? 'now' : ''}" style="--c:${K.P[d.lord].c}"><div class="tl-y">${yr(d.start) < dy ? yr(k.birth) : yr(d.start)}–${yr(d.end)}<small>आयु ${Math.max(0, yr(d.start) - dy)}–${yr(d.end) - dy}</small></div><div class="tl-b"><b>${K.P[d.lord].em} ${K.P[d.lord].hi} महादशा ${d === curMaha ? '🌟' : ''}</b><p>${K.DASHA_PHAL[d.lord]}</p></div></div>`).join('')}</div>
  ${MONTHW.build(k)}
  ${(() => { try { return avYearTbl(k) + avVHtml(); } catch (e) { console.error(e); return ''; } })()}`;
  { const [dI, dA] = ANB.dasha(k, u); s8 = s8.replace(/^(<div class="finding big">[\s\S]*?)(<\/div>)/, (m, x, y) => x + dI + y + dA); }
  h += sec(8, 'TIMELINE & DASHA', 'समय चक्र — दशा एवं वर्षफल', 'विंशोत्तरी महादशा-अंतर्दशा, एस्ट्रो विकास 35 साला दशा, 120 साला वर्षफल', '⏳', s8, 210);

  try { h += avSecG(); } catch (e) { console.error(e); }
  /* SECTION 9 — अंक ज्योतिष */
  const py = root(dd + dm + digitSum(yr(now)));
  let s9 = `<div class="nums"><div class="num" style="--c:#ff9a3c"><small>मूलांक</small><b>${mulank}</b><span>${ML.g}</span></div><div class="num" style="--c:#ff4fa3"><small>भाग्यांक</small><b>${bhagyank}</b><span>${K.MULANK[bhagyank].g}</span></div>${nameNo ? `<div class="num" style="--c:#7b6cff"><small>नामांक (${latin})</small><b>${nameComp}/${nameNo}</b><span>${K.MULANK[nameNo].g}</span></div>` : ''}<div class="num" style="--c:#1fd17a"><small>व्यक्तिगत वर्ष ${yr(now)}</small><b>${py}</b><span>${K.MULANK[py].g}</span></div></div>
  <p><b>मूलांक ${mulank} (${ML.g}):</b> ${ML.t}</p><p><b>भाग्यांक ${bhagyank}:</b> ${K.MULANK[bhagyank].t}</p>${nameNo ? `<p><b>नामांक ${nameNo}:</b> ${K.MULANK[nameNo].t} ${[mulank, bhagyank].includes(nameNo) || ML.lucky.includes(String(nameNo)) ? '✅ नामांक आपके मूलांक/भाग्यांक से मेल खाता है — शुभ।' : '⚠️ नामांक मूलांक से मेल नहीं खाता; चाहें तो नाम की स्पेलिंग में बदलाव पर विचार करें।'}</p>` : '<p class="dim">नामांक जानने के लिए फॉर्म में नाम अंग्रेज़ी में भी लिखें।</p>'}
  <p><b>वर्ष ${yr(now)}:</b> ${PY[py]}।</p><div class="pills"><span>🔢 शुभ अंक: ${ML.lucky}</span><span>🎨 शुभ रंग: ${ML.col}</span><span>🔸 शुभ दिन: ${ML.day}</span></div>`;
  h += sec(9, 'NUMEROLOGY', 'अंक ज्योतिष', 'मूलांक, भाग्यांक, नामांक और वर्ष अंक', '🔢', s9, 50);

  /* SECTION 10 */
  const dos = [`${ISHTA_FULL[ISTP(k, lagnaLord)]} की नियमित पूजा करें`, `${K.P[lagnaLord].day} को ${K.P[lagnaLord].daan} का दान करें`, `${K.P[curMaha.lord].hi} महादशा में "${K.P[curMaha.lord].mantra}" का जाप करें`, `${K.P[lagnaLord].color} रंग का अधिक प्रयोग करें`, ...weak.slice(0, 2).map(p => `${K.P[p].day} को ${K.P[p].daan} दान करें (${K.P[p].hi} को बल देने हेतु)`), 'माता-पिता और गुरुजनों का आशीर्वाद लेकर हर नया काम शुरू करें'];
  const donts = [...new Set([...weak, lagnaLord === 'Sun' ? 'Sun' : null, 'Rahu'].filter(Boolean))].slice(0, 5).map(p => AVOID[p] + ' से बचें');
  const mantras = [...new Set([curMaha.lord, lagnaLord, ...weak.slice(0, 1)])];
  let s10 = `<blockquote class="quote">"${hn} की कुंडली में ${Y.length ? Y.slice(0, 3).map(y => y.n).join(' + ') : keyLine} — सही दिशा में किया गया परिश्रम आपको असाधारण ऊंचाई तक ले जाएगा।"</blockquote>
  <div class="two"><div class="good"><b>✅ क्या करें (Do's)</b><ol>${dos.map(x => `<li>${x}</li>`).join('')}</ol></div><div class="bad"><b>❌ क्या न करें (Don'ts)</b><ol>${donts.map(x => `<li>${x}</li>`).join('')}</ol></div></div>
  <h4>🕉️ मंत्र जाप (108 बार प्रतिदिन)</h4>${mantras.map(p => `<div class="mantra" style="--c:${K.P[p].c}"><b>${K.P[p].mantra}</b><small>${K.P[p].hi} ${p === curMaha.lord ? '— वर्तमान महादशा में सर्वाधिक प्रभावी' : p === lagnaLord ? '— लग्नेश, आत्मबल के लिए' : '— कमजोर ग्रह को बल देने हेतु'} • 40 दिन नियमित</small></div>`).join('')}
  <h4>💎 शुभ तत्व</h4><div class="pills"><span>💎 रत्न: ${K.P[lagnaLord].gem} (लग्नेश)</span><span>💠 सहायक रत्न: ${K.P[lordOf(k, 5)].gem}, ${K.P[lordOf(k, 9)].gem}</span><span>🎨 रंग: ${K.P[lagnaLord].color}</span><span>🔸 दिन: ${days}</span><span>🙏 इष्ट: ${ISHTA[lagnaLord]}</span></div>
  <p class="dim">रत्न की पूरी विधि (रत्ती, धातु, उंगली, दिन, समय) "💎 रत्न-इष्ट" खंड में देखें।</p>`;
  s10 += ANB.upay(k);
  h += sec(10, 'GUIDANCE & CONCLUSION', 'मार्गदर्शिका एवं अंतिम निष्कर्ष', "Do's & Don'ts, मंत्र, शुभ तत्व", '🎓', s10, 280);

  let smartOn = false;
  try { if (typeof KPZ !== 'undefined' && KPZ.on() && typeof SMART !== 'undefined') { const hH = AVMODE ? heroH.replace('लाल किताब • वैदिक ज्योतिष • अंक ज्योतिष', 'एस्ट्रो विकास ज्योतिष • लाल किताब • वैदिक').replace('लाल किताब संपूर्ण विश्लेषण', '📕 एस्ट्रो विकास ज्योतिष — संपूर्ण विश्लेषण') : heroH; const r = SMART.build(k, u, { h, heroH: hH, Y, Dsh, ss }); if (r && r.html) { h = r.html; TOC = r.toc; smartOn = true; } } } catch (e) { console.error('SMART', e); }
  if (!smartOn && AVMODE) h = avModeReport(h, heroH, k, u);
  const share = `${u.name} की कुंडली: ${K.SIGN[ln]} लग्न, ${K.SIGN[ms]} राशि, ${nak[0]} नक्षत्र, ${K.P[curMaha.lord].hi} महादशा। Astro Vikass • ☎ 7069492135`;  /* वेबसाइट URL अभी नहीं दिखाना (डोमेन तय होने पर जोड़ें) */
  h += `<div class="kpager" id="kpager"></div>`;
  h += `<div class="actions"><button class="btn sup-only" onclick="doPrint()">📄 PDF डाउनलोड</button><button class="btn sup-only" onclick="AIX.copy()">🤖 AI के लिए कॉपी</button><a class="btn wa sup-only" href="https://api.whatsapp.com/send?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">💬 WhatsApp पर शेयर</a><a class="btn ask" href="../tools/puchhe.html?k=1">🙏 सिद्धांत से पूछें</a><button class="btn ghost" onclick="showForm()">🔄 नई कुंडली</button></div>
  <div class="r-consult"><b>अपनी कुंडली पर विस्तृत परामर्श चाहिए?</b><p>विवाह मिलान, करियर, व्यापार या किसी समस्या के समाधान के लिए Astro Vikass से संपर्क करें — ☎ 7069492135</p><div class="btns"><a class="cta" href="tel:+917069492135" target="_blank">☎ कॉल करें</a><a class="cta wa" href="https://api.whatsapp.com/send?phone=917069492135&text=${encodeURIComponent(`नमस्ते, मेरी कुंडली (${u.name}, ${u.dob}, ${u.tob}, ${u.place}) पर परामर्श चाहिए`)}" target="_blank" rel="noopener">WhatsApp करें</a></div></div>
  <div class="r-foot"><div class="r-rule"><i></i><span>✦</span><i></i></div><div class="rf-g">
    <div class="rf-b"><div class="r-logo"><div class="mark"><span>✦</span></div><div><b>ASTRO VIKASS</b><small>लाल किताब • वैदिक ज्योतिष</small></div></div><p>ग्रहों की सटीक गणना और लाल किताब के अनुभव पर आधारित व्यक्तिगत रिपोर्ट।</p></div>
    <div class="rf-c"><b>संपर्क</b><span>☎ 7069492135</span><span>💬 WhatsApp: 7069492135</span></div>
    <div class="rf-s"><b>रिपोर्ट विवरण</b><span>नं. ${rid} • ${today}</span><span>लाहिरी अयनांश ${k.ayanamsa.toFixed(3)}°</span><span>${u.inp.lat}°, ${u.inp.lon}° • UTC${u.inp.tz >= 0 ? '+' : ''}${u.inp.tz}</span></div>
  </div><p class="rf-d">यह रिपोर्ट शास्त्रीय ज्योतिषीय गणना (पराशर, लाल किताब) पर आधारित Astro Vikass का मार्गदर्शन है। © ${now.getFullYear()} Astro Vikass</p></div>`;
  return h;
}
/* कुंडली बनने के बाद फॉर्म छिपाएं — सिर्फ़ "एडिट" बटन */
function hideForm(name, dob, tob, place) {
  const [y, m, d] = dob.split('-');
  $('#editbar').innerHTML = `<div class="eb-t"><b>🪔 ${esc(name)}</b><small>${d}/${m}/${y} • ${tob} • ${esc(place || '')}</small></div><button type="button" onclick="(window.avEditCur||showForm)()">✏️ कुंडली एडिट करें</button>`;
  $('#editbar').classList.add('show');
  document.querySelector('.hero').classList.add('formhidden');
}
function showForm() {
  document.querySelector('.hero').classList.remove('formhidden');
  $('#editbar').classList.remove('show');
  $('#form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
document.addEventListener('click', e => { const a = e.target.closest('a[href="#form"]'); if (a && document.querySelector('.hero.formhidden')) { e.preventDefault(); showForm(); } });
/* भाव के विषय + उस भाव से जुड़ी बड़ी घटनाएँ (CRITICAL FINDING में) */
const BHAV_EVT = [null,
  ['स्वास्थ्य, रूप-रंग, आत्मविश्वास, स्वभाव और समाज में पहचान', 'अपने दम पर बनी पहचान, नेतृत्व के अवसर, व्यक्तित्व में बड़ा निखार और जीवन की दिशा बदलने वाले निर्णय'],
  ['धन-संचय, वाणी, कुटुंब-परिवार, खान-पान, बैंक-बचत', 'धन-संपत्ति का बड़ा संचय, परिवार में शुभ कार्य, वाणी से कमाई (शिक्षण, परामर्श, वक्ता) और पैतृक धन'],
  ['साहस, भाई-बहन, छोटी यात्राएँ, लेखन, मीडिया-संचार', 'अपने पराक्रम से बड़ी सफलता, भाई-बहनों से जुड़ी घटनाएँ, लेखन/मीडिया/मार्केटिंग में नाम और साहसिक फैसलों से लाभ'],
  ['माता, घर, वाहन, ज़मीन-जायदाद, मन की शांति', 'मकान-भूमि-वाहन की प्राप्ति, नया घर या स्थान-परिवर्तन, माता से जुड़ी बड़ी घटनाएँ और शिक्षा की डिग्री'],
  ['संतान, विद्या, प्रेम, बुद्धि, मंत्र-साधना', 'संतान सुख, उच्च शिक्षा, प्रेम-संबंध, रचनात्मक कार्यों में पहचान और शेयर-निवेश से लाभ-हानि'],
  ['रोग, शत्रु, ऋण, नौकरी, प्रतियोगिता, मुकदमे', 'प्रतियोगी परीक्षा व मुकदमे में जीत, संघर्ष से नौकरी में उन्नति, शत्रुओं पर विजय, ऋण लेना-चुकाना और स्वास्थ्य संबंधी घटनाएँ'],
  ['विवाह, जीवनसाथी, साझेदारी, व्यापार, जनसंपर्क', 'विवाह व जीवनसाथी से जुड़ी बड़ी घटनाएँ, साझेदारी में व्यापार और जनता से जुड़े कार्यों में सफलता'],
  ['आयु, अचानक घटनाएँ, गुप्त विद्या, ससुराल, बीमा-विरासत', 'अचानक लाभ या हानि, विरासत/बीमा का धन, जीवन में आकस्मिक मोड़ और ज्योतिष-तंत्र जैसी गुप्त विद्या में रुचि'],
  ['भाग्य, धर्म, पिता, गुरु, लंबी यात्राएँ, उच्च शिक्षा', 'भाग्योदय, तीर्थ व विदेश यात्रा, गुरु-पिता से बड़ा सहयोग और धर्म-कार्य व उच्च शिक्षा में यश'],
  ['करियर, नौकरी-व्यवसाय, पद-प्रतिष्ठा, पिता, सरकार', 'नौकरी में ऊँचा पद/प्रमोशन, अपना व्यवसाय, सरकार या बड़े संस्थान से जुड़ाव और कार्यक्षेत्र में मान-सम्मान'],
  ['आय, लाभ, मित्र, बड़े भाई-बहन, इच्छापूर्ति', 'आय के कई स्रोत, बड़ा आर्थिक लाभ, प्रभावशाली मित्र-मंडली और लंबे समय की इच्छाएँ पूरी होना'],
  ['व्यय, विदेश, शयन-सुख, मोक्ष, अस्पताल, दान', 'विदेश यात्रा या विदेश में बसना, बड़े खर्च/निवेश, आध्यात्मिक साधना और दूर स्थान से लाभ']];
/* 📕 एस्ट्रो विकास ज्योतिष मोड (कार्ड: kundli/?av=1) — लाल किताब + एस्ट्रो विकास अनुभव सूत्र पर केंद्रित रिपोर्ट */
const AVMODE = /[?&]av=1\b/.test(location.search);
const TOC_AV = [['info', '🪔', 'कुंडली व विवरण'], ['sP', '🎯', 'सार (एक नज़र में)'], ['sQ', '❓', 'सिद्धांत से पूछें'], ['a1', '🪐', 'ग्रह बल-फल'], ['a2', '⚡', 'योग-दोष-ऋण'], ['aN', '🌀', 'नवमांश (D9)'], ['aV', '🔬', 'दशमांश • सप्तांश'], ['aW', '🔭', 'सभी वर्ग (D2–D60)'], ['aJ', '🔢', 'अष्टकवर्ग • जैमिनि • योगिनी'], ['aK', '📖', 'शास्त्र-सूत्र दर्पण'], ['aT', '🧭', 'नाड़ी दर्पण'], ['aL', '🧭', 'मार्गदर्शन तालिका'], ['a3', '🧬', 'स्वभाव'], ['a4', '💼', 'करियर-धन'], ['a5', '💞', 'विवाह-संतान'], ['a6', '🌿', 'स्वास्थ्य'], ['s7', '🏠', 'भाव-फल व उपाय'], ['a8', '⏳', 'दशा व वर्षफल'], ['sG', '🔴', 'गहन फलादेश'], ['a10', '🎓', 'उपाय-मार्गदर्शन']];
let TOC = [['info', '🪔', 'कुंडली चार्ट'], ['sP', '🎯', 'सार (एक नज़र में)'], ['sQ', '❓', 'सिद्धांत से पूछें'], ['graha', '🪐', 'ग्रह स्पष्ट'], ['s1', '🔭', 'ग्रह शक्ति'], ['s2', '⚡', 'योग एवं दोष'], ['sN', '🌀', 'नवमांश (D9)'], ['sV', '🔬', 'दशमांश • सप्तांश'], ['sW', '🔭', 'सभी वर्ग (D2–D60)'], ['sJ', '🔢', 'अष्टकवर्ग • जैमिनि • योगिनी'], ['sK', '📖', 'शास्त्र-सूत्र दर्पण'], ['sT', '🧭', 'नाड़ी दर्पण'], ['sL', '🧭', 'मार्गदर्शन तालिका'], ['ratna', '💎', 'रत्न-इष्ट'], ['s3', '🧬', 'व्यक्तित्व'], ['s4', '💼', 'करियर-धन'], ['s5', '💞', 'विवाह-संतान'], ['s6', '🌿', 'स्वास्थ्य'], ['s7', '📕', 'भाव-फल व उपाय'], ['s8', '⏳', 'दशा व वर्षफल'], ['sG', '🔴', 'गहन फलादेश'], ['s9', '🔢', 'अंक ज्योतिष'], ['s10', '🎓', 'मार्गदर्शन']];
const TOC_FULL0 = TOC.slice();
function kTab(key, scroll) {
  const r = document.getElementById('report'); if (!r) return;
  r.classList.add('tabbed');
  r.querySelectorAll('.sec').forEach(s => s.classList.toggle('on', s.dataset.k === key));
  r.querySelectorAll('#ktoc button').forEach(b => b.classList.toggle('on', b.dataset.k === key));
  const i = TOC.findIndex(t => t[0] === key), pv = TOC[i - 1], nx = TOC[i + 1];
  const pg = document.getElementById('kpager');
  if (pg) pg.innerHTML = `${pv ? `<button type="button" onclick="kTab('${pv[0]}',1)">‹ ${pv[1]} ${pv[2]}</button>` : `<button type="button" class="full" onclick="kFull()">📖 पूरी रिपोर्ट</button>`}<button type="button" class="mid" onclick="kTab('${key}',1)">${i + 1}/${TOC.length}</button>${nx ? `<button type="button" onclick="kTab('${nx[0]}',1)">${nx[1]} ${nx[2]} ›</button>` : '<span></span>'}`;
  if (scroll !== false) { const t = document.getElementById('ktoc'); if (t && scroll) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
function kFull(scroll) {   // सभी खंड एक साथ (डिफ़ॉल्ट — PDF जैसी पूरी रिपोर्ट) — पहले जैसी लगातार रिपोर्ट
  const r = document.getElementById('report'); if (!r) return;
  r.classList.remove('tabbed'); r.querySelectorAll('#ktoc button').forEach(b => b.classList.remove('on'));
  const pg = document.getElementById('kpager');
  if (pg) { pg.innerHTML = `<button type="button" class="full" onclick="kTab('${TOC[0][0]}',1)">📑 पेज-वार देखें</button><span></span>`; }
  const t = document.getElementById('ktoc'); if (t && scroll !== false) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function doPrint() { avPdf(); }
document.addEventListener('DOMContentLoaded', initForm);
