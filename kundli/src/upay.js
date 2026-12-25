/* ===== 🪔 उपाय-साधना योजना — इष्ट देवता की साधना-उपासना से दोष-शमन का मार्ग =====
   • केवल एडमिन या एडमिन से एक्सेस पाए क्लाइंट को दिखता है (मुख्य ऐप से avUP संदेश; Upay.gs)
   • दोष, शास्त्रोक्त उपाय व शान्ति-समय: doshAll() से (वही प्रमाण-सहित डेटा) — यहाँ कुछ दोहराया नहीं
   • मंत्र: केवल पहले से मौजूद ISHTA_MANTRA / K.P[..].mantra — यहाँ कोई मंत्र नया/बदला नहीं
   • कोई "पूर्ण निवारण" का दावा नहीं — शमन / कमी / सहन-शक्ति की भाषा */
const UPG = { ok: false, admin: false, asked: false, key: '' };
const UPAY = (() => {
  const E = s => (typeof esc === 'function' ? esc(String(s == null ? '' : s)) : String(s == null ? '' : s));
  const PK = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  /* दोष-नाम ➜ (मुख्य ग्रह, अतिरिक्त परंपरागत आराधना) */
  const MAP = [
    [/मांगलिक|अंगारक/, 'Mars', 'मंगलवार को हनुमान जी के दर्शन व सुंदरकांड का पाठ'],
    [/कालसर्प|सर्प/, 'Rahu', 'भगवान शिव का अभिषेक व नाग-पूजा (नाग पंचमी / श्रावण में विशेष)'],
    [/पितृ/, 'Sun', 'अमावस्या को पितरों के लिए तर्पण-श्राद्ध; पीपल को जल'],
    [/ग्रहण/, 'Sun', 'ग्रहण-काल में जप, उसके बाद स्नान-दान'],
    [/चांडाल/, 'Jupiter', 'गुरुवार को केले व पीपल की सेवा, गुरु/विद्वान का सम्मान'],
    [/विष|केमद्रुम/, 'Moon', 'सोमवार को शिव जी का जलाभिषेक'],
    [/श्रापित|शापित/, 'Saturn', 'शनिवार को शनि देव / हनुमान जी की उपासना, सेवा-कार्य'],
    [/शकट/, 'Jupiter', 'गुरुवार को विष्णु पूजन'],
    [/दरिद्र/, 'Venus', 'शुक्रवार को लक्ष्मी पूजन'],
  ];
  /* उपाय-विकल्प — केवल नाम व विधि (मंत्र-पाठ नहीं; पाठ अपनी परंपरा/गुरु से)। परंपरागत सूची — हर विकल्प का ग्रंथ-वार प्रमाण यहाँ दावा नहीं किया गया */
  const OPT = {
    Sun: ['आदित्य हृदय स्तोत्र (रविवार / रोज़ सूर्योदय पर)', 'सूर्य को जल-अर्घ्य', 'गायत्री जप'],
    Moon: ['शिव जी का जलाभिषेक (सोमवार)', 'महामृत्युंजय जप', 'नवग्रह स्तोत्र'],
    Mars: ['हनुमान चालीसा / सुंदरकांड (मंगलवार)', 'हनुमान जी को सिंदूर-चोला व दर्शन', 'मंगल स्तोत्र'],
    Mercury: ['विष्णु सहस्रनाम', 'गणेश उपासना (बुधवार)', 'गाय को हरा चारा'],
    Jupiter: ['शिव सहस्रनाम / विष्णु सहस्रनाम', 'गुरुवार को विष्णु पूजन', 'गुरु / विद्वान का सम्मान व पीले दान'],
    Venus: ['महामृत्युंजय जप', 'दुर्गा / लक्ष्मी उपासना (शुक्रवार)', 'वृद्ध स्त्रियों का आदर, सफ़ेद दान'],
    Saturn: ['हनुमान जी की उपासना (शनिवार)', 'शिवलिंग पर जलाभिषेक व तिल-तेल का दीपक', 'शनि स्तोत्र / नवग्रह स्तोत्र', 'सेवा-कार्य, श्रमिकों का सम्मान'],
    Rahu: ['महामृत्युंजय जप', 'दुर्गा उपासना', 'शिव अभिषेक'],
    Ketu: ['गणेश उपासना', 'शिव आराधना', 'नवग्रह स्तोत्र'],
  };
  const UNIV = ['विष्णु सहस्रनाम', 'महामृत्युंजय जप', 'आदित्य हृदय स्तोत्र', 'नवग्रह स्तोत्र / पीडाहर स्तोत्र'];
  const optHtml = p => (OPT[p] || []).map(x => `<li>${E(x)}</li>`).join('');
  const lvl = st => st === 'yes' ? ['प्रबल', 'नियमित साधना व शान्ति से असर में अच्छी कमी की आशा'] : ['आंशिक / शमित', 'साधना से शमन सहज संभव'];
  function planetOfName(n) { for (const p of PK) { const h = K.P[p] && K.P[p].hi; if (h && n.indexOf(h) >= 0) return p; } return null; }
  function gOf(d) { for (const [rx, g, x] of MAP) if (rx.test(d.n)) return { g, x }; const p = planetOfName(d.n); return p ? { g: p, x: '' } : null; }
  function curDasha(k) { const now = new Date(), m = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], a = (m.antar || []).find(x => x.start <= now && x.end > now) || (m.antar || [])[0]; return { m: m.lord, a: a && a.lord }; }
  function mantraOf(p) { return (typeof ISHTA_MANTRA !== 'undefined' && ISHTA_MANTRA[p]) || ''; }
  function dvOf(p) { return (typeof ISHTA_FULL !== 'undefined' && ISHTA_FULL[p]) || ''; }
  function collect(k, u) {
    const D = doshAll(k, u), out = [];
    ['J', 'G', 'L'].forEach(t => D[t].forEach(d => { if (d.st === 'yes' || d.st === 'mild') out.push(Object.assign({ t }, d)); }));
    out.sort((a, b) => (a.st === 'yes' ? 0 : 1) - (b.st === 'yes' ? 0 : 1));
    return out;
  }
  function card(d) {
    const m = gOf(d), L = lvl(d.st); let h = `<div class="up-c ${d.st}"><div class="up-h"><b>${E(d.n)}</b><span class="up-b ${d.st}">${L[0]}</span></div><p><b>स्थिति:</b> ${E(d.how)}</p>`;
    if (d.u) h += `<p class="up-u"><b>📜 शास्त्रोक्त उपाय / शान्ति:</b> ${E(d.u)}</p>`;
    if (m && d.t !== 'L') {
      const mt = mantraOf(m.g), dv = dvOf(m.g), P = K.P[m.g];
      h += `<div class="up-s"><b>🪔 साधना-उपासना</b><br>देवता: <b>${E(dv)}</b>${P && P.day ? ` • दिन: <b>${E(P.day)}</b>` : ''}${mt ? `<br>मंत्र: <b class="up-m">${E(mt)}</b>` : ''}${m.x ? `<br>साथ में: ${E(m.x)}` : ''}</div>`;
    } else if (d.t === 'J') h += `<div class="up-s"><b>🪔 साधना-उपासना</b><br>जनन-शान्ति योग्य आचार्य द्वारा विधि से कराई जाती है; साथ में नीचे की इष्ट-देवता साधना नियमित रखें।</div>`;
    if (m && OPT[m.g]) h += `<div class="up-o"><b>🧭 उपाय-विकल्प</b> <small>(श्रद्धा व सामर्थ्य से कोई एक या क्रम से)</small><ul class="up-l">${optHtml(m.g)}</ul></div>`;
    if (d.sh) h += `<p class="dim">🔸 ${E(d.sh)}</p>`;
    h += `<p class="up-w">${E(L[1])} — परिणाम की गारंटी नहीं।</p>`;
    if (d.pr && d.pr.length) h += `<p class="ds-pr">📜 ${d.pr.map(E).join(' • ')}</p>`;
    return h + '</div>';
  }
  function build(k, u) {
    const L = collect(k, u), ish = (() => { try { return ISHD.main(k).p; } catch (e) { return null; } })(), ds = curDasha(k);
    const nm = p => K.P[p].hi;
    let h = `<div class="up-in">🪔 इस योजना का आधार: आपकी कुंडली के दोष + शास्त्रोक्त उपाय + आपके इष्ट देवता की नियमित साधना। साधना से दोष का <b>असर घटता और सहन-शक्ति बढ़ती है</b>; कर्म-फल पूरी तरह मिट जाने का दावा कोई शास्त्र निश्चित नहीं करता — इसलिए साधना के साथ अच्छे कर्म, सेवा व दान भी चलते रहें।</div>`;
    if (ish) {
      const mt = mantraOf(ish);
      h += `<div class="up-main"><h4>🙏 आपकी मुख्य उपासना — इष्ट देवता (जैमिनि पद्धति)</h4><p>देवता: <b>${E(dvOf(ish))}</b> (${E(nm(ish))} से संबंधित)</p>${mt ? `<p>मंत्र: <b class="up-m">${E(mt)}</b></p>` : ''}
      <ul class="up-l"><li><b>समय:</b> सूर्योदय के आसपास / ब्रह्म मुहूर्त — शांत, शुद्ध स्थान, एक ही आसन व एक ही समय पर</li><li><b>संख्या:</b> रोज़ कम से कम 1 माला (108); सामर्थ्य हो तो 3 या 5 माला</li><li><b>अवधि:</b> परंपरा में प्रायः 40 दिन का एक मंडल; बीच में छूटे तो फिर से गिनती न तोड़ें, अगले दिन से जारी रखें</li><li><b>आरंभ:</b> शुभ मुहूर्त में — "मुहूर्त" कार्ड के <b>🪔 साधना / मंत्र जप</b> समूह से तारीख़ देखें</li></ul></div>`;
    }
    h += `<h4 class="up-h4">⚠️ आपकी कुंडली के दोष और उनकी साधना (${L.length})</h4>`;
    h += L.length ? L.map(card).join('') : '<div class="up-in">कुंडली में कोई प्रबल या आंशिक दोष नहीं दिखा — इष्ट-देवता की नियमित उपासना से ही शुभता और बढ़ती है।</div>';
    h += `<div class="up-main"><h4>🌿 सबके लिए आधार-साधना</h4><p>परंपरा में ये ग्रह-पीड़ा और दोषों में सबसे व्यापक माने गए हैं — इनमें से कोई एक नियम से अपनाएँ (पाठ अपनी परंपरा या गुरु से लें):</p><ul class="up-l">${UNIV.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>`;
    const ord = []; [ds.m, ds.a].concat(L.map(d => (gOf(d) || {}).g)).forEach(p => { if (p && ord.indexOf(p) < 0) ord.push(p); }); PK.forEach(p => { if (ord.indexOf(p) < 0) ord.push(p); });
    h += `<div class="up-main"><h4>🧭 ग्रह / समस्या के अनुसार उपाय-विकल्प</h4><p class="dim">पहले वे ग्रह जो आपकी दशा या दोषों से जुड़े हैं (★), फिर बाकी।</p>${ord.map((p, i) => `<div class="up-g"><b>${i < 4 && (p === ds.m || p === ds.a || L.some(d => (gOf(d) || {}).g === p)) ? '★ ' : ''}${E(K.P[p].hi)}</b><ul class="up-l">${optHtml(p)}</ul></div>`).join('')}</div>`;
    h += `<div class="up-main"><h4>⏳ चालू दशा की साधना</h4><p>महादशा <b>${E(nm(ds.m))}</b>${ds.a ? ` • अंतर्दशा <b>${E(nm(ds.a))}</b>` : ''} — इन ग्रहों को शांत व बलवान रखने के लिए:</p><ul class="up-l">`;
    [ds.m, ds.a].filter((p, i, a) => p && a.indexOf(p) === i).forEach(p => { const P = K.P[p]; h += `<li><b>${E(P.hi)}:</b> ${P.day ? 'दिन ' + E(P.day) + ' • ' : ''}${mantraOf(p) ? 'मंत्र ' + E(mantraOf(p)) + ' • ' : ''}${P.daan ? 'दान: ' + E(P.daan) : ''}</li>`; });
    h += `</ul></div><div class="up-main"><h4>📿 साधना के सामान्य नियम</h4><ul class="up-l"><li>साधना से पहले स्नान, स्वच्छ वस्त्र, इष्ट का स्मरण; गुरु/कुल-परंपरा हो तो उसकी आज्ञा सर्वोपरि</li><li>सात्त्विक आहार; क्रोध, निंदा और नशे से दूरी</li><li>ग्रहण, सूतक या बीमारी में नियम में ढील लेकर मन से स्मरण करें</li><li>कठिन या उग्र साधनाएँ केवल गुरु-निर्देश में; मानसिक कष्ट बढ़े तो रुककर योग्य जानकार/चिकित्सक से मिलें</li></ul></div>
    <p class="note">ज्योतिष व साधना मार्गदर्शन हैं — चिकित्सा, कानूनी या आर्थिक निर्णयों का विकल्प नहीं। शान्ति-अनुष्ठान योग्य आचार्य से कराएँ।</p>`;
    h += `<div class="actions up-act"><button class="btn" onclick="UPAY.pdf()">📄 PDF बनाएँ / 📲 WhatsApp पर भेजें</button>${UPG.admin ? '<button class="btn" onclick="UPAY.manage()">👥 क्लाइंट एक्सेस</button>' : ''}</div>`;
    return h;
  }
  function secHtml(k, u) {
    let b = ''; try { b = build(k, u); } catch (e) { console.error(e); b = '<div class="up-in">योजना अभी नहीं बन सकी — कुंडली दोबारा बनाइए।</div>'; }
    return `<section class="sec" data-k="sU" style="--h:28"><div class="sec-head"><div><div class="sec-no">✦ ASTRO VIKASS — UPAY SADHANA</div><h2>उपाय-साधना योजना</h2><p class="sub">इष्ट देवता की साधना-उपासना से दोष-शमन का मार्ग — आपकी कुंडली के अनुसार</p></div><div class="sec-ic">🪔</div></div>${b}</section>`;
  }
  /* रिपोर्ट में जोड़ें (अनुमति हो तो) — बार-बार बुलाना सुरक्षित */
  function mount() {
    const r = document.getElementById('report'); if (!r || !AVK) return;
    if (UPG.key !== AVK.key) { UPG.key = AVK.key; UPG.asked = false; }
    if (!UPG.asked && typeof toApp === 'function' && typeof INFRAME !== 'undefined' && INFRAME) { UPG.asked = true; toApp({ avUP: { q: 'state' } }); }
    if (!UPG.ok) return;
    if (!r.querySelector('section[data-k="sU"]')) {
      const last = [...r.querySelectorAll('section.sec')].pop(), tmp = document.createElement('div'); tmp.innerHTML = secHtml(AVK.k, AVK.u);
      if (last) last.after(tmp.firstChild); else r.appendChild(tmp.firstChild);
    }
    if (!TOC.some(t => t[0] === 'sU')) TOC.push(['sU', '🪔', 'उपाय-साधना योजना']);
    const g = r.querySelector('#ktoc .ktoc-g');
    if (g && !g.querySelector('button[data-k="sU"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = 'sU'; b.setAttribute('onclick', "kTab('sU')"); b.innerHTML = '<i>🪔</i><span>उपाय-साधना योजना</span>'; g.appendChild(b); }
  }
  async function pdf() { if (typeof avPdf === 'function') await avPdf('U'); }
  /* एडमिन: क्लाइंट एक्सेस */
  function manage() {
    const d = document.createElement('div'); d.className = 'avm';
    d.innerHTML = '<div class="avm-b wide"><div class="avm-ic">👥</div><h3>उपाय-साधना — क्लाइंट एक्सेस</h3><div class="avm-t"><input id="upQ" class="up-q" placeholder="नाम या मोबाइल से खोजें" autocomplete="off"><div id="upL" class="up-ul"><small>लोड हो रहा है…</small></div><div class="avm-note">चालू किए गए क्लाइंट को कुंडली में यह योजना दिखेगी और वह इसकी PDF बना व भेज सकेगा।</div></div><div class="avm-a"><button type="button" class="avm-y">बंद करें</button></div></div>';
    const close = () => { d.classList.remove('on'); setTimeout(() => d.remove(), 180); };
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.avm-y')) close(); });
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    const L = d.querySelector('#upL'), Q = d.querySelector('#upQ'); let tm = 0, seq = 0;
    const draw = a => { L.innerHTML = a.length ? a.map(x => `<div class="up-u1"><div><b>${E(x.n || 'बिना नाम')}</b><small>${E(x.m)}</small></div><button type="button" class="btn sm${x.on ? ' on' : ''}" data-id="${E(x.id)}" data-on="${x.on ? 1 : 0}">${x.on ? '✅ चालू' : 'चालू करें'}</button></div>`).join('') : '<small>कोई क्लाइंट नहीं मिला</small>'; };
    const load = () => { const my = ++seq; call('users', { q: Q.value }).then(a => { if (my === seq) draw(a); }, er => { L.innerHTML = '<small class="warn">' + E(er.message) + '</small>'; }); };
    Q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(load, 350); });
    L.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (!b || b.disabled) return; const on = b.dataset.on !== '1'; b.disabled = true;
      call('grant', { id: b.dataset.id, on }).then(() => { b.dataset.on = on ? '1' : '0'; b.className = 'btn sm' + (on ? ' on' : ''); b.textContent = on ? '✅ चालू' : 'चालू करें'; b.disabled = false; toast && toast(on ? '✅ क्लाइंट को योजना खुल गई' : 'क्लाइंट का एक्सेस बंद'); }, er => { b.disabled = false; toast && toast(er.message); });
    });
    load();
  }
  const PEND = {};
  function call(q, p) { return new Promise((res, rej) => { if (typeof INFRAME === 'undefined' || !INFRAME) { rej(new Error('यह सुविधा मुख्य ऐप में खुलती है')); return; } (PEND[q] = PEND[q] || []).push({ res, rej }); toApp({ avUP: { q, p } }); setTimeout(() => { const L = PEND[q] || [], i = L.findIndex(x => x.res === res); if (i >= 0) { L.splice(i, 1); rej(new Error('सर्वर से जवाब नहीं मिला')); } }, 30000); }); }
  window.addEventListener('message', e => {
    const r = e.data && e.data.avUPR; if (!r) return;
    if (r.q === 'state') { const was = UPG.ok; UPG.ok = !!(r.ok && r.data && r.data.ok); UPG.admin = !!(r.ok && r.data && r.data.admin); if (UPG.ok && !was) mount(); return; }
    const w = (PEND[r.q] || []).shift(); if (w) (r.ok ? w.res(r.data) : w.rej(new Error(r.error || 'त्रुटि')));
  });
  return { build, secHtml, mount, pdf, manage, collect };
})();
