/* ===== 🤖 AI के लिए कॉपी — कुंडली के सारे तथ्य + निर्देश एक पाठ में (Gemini / Claude में चिपकाने हेतु) =====
   केवल सुप्रीम (बटन .sup-only)। पाठ: निर्देश + जन्म-विवरण + ग्रह-तालिका + दशा + रिपोर्ट के सभी खंड (जैसे बने हैं)। */
const AIX = (() => {
  const SKIP = 'SVG,SCRIPT,STYLE,BUTTON,CANVAS,INPUT,SELECT,TEXTAREA,NOSCRIPT';
  const SKIPC = ['actions', 'ktoc', 'kpager', 'r-foot', 'r-consult', 'avlock', 'kpz', 'qa-g', 'sv-idx', 'chart', 'charts', 'om', 'r-lh', 'r-rule', 'r-kicker'];
  const BLK = new Set(['DIV', 'P', 'SECTION', 'UL', 'OL', 'TABLE', 'DETAILS', 'ARTICLE', 'HEADER', 'FOOTER', 'BLOCKQUOTE', 'DL']);
  function ser(n, o) {
    if (n.nodeType === 3) { o.push(n.nodeValue.replace(/\s+/g, ' ')); return; }
    if (n.nodeType !== 1) return;
    if (SKIP.indexOf(n.tagName) >= 0) return;
    if (n.classList && SKIPC.some(c => n.classList.contains(c))) return;
    const t = n.tagName;
    if (/^H[1-6]$/.test(t)) { o.push('\n\n## '); n.childNodes.forEach(c => ser(c, o)); o.push('\n'); return; }
    if (t === 'SUMMARY') { o.push('\n### '); n.childNodes.forEach(c => ser(c, o)); o.push('\n'); return; }
    if (n.classList && n.classList.contains('info')) { const s = n.querySelector('small'), b = n.querySelector('b'); o.push('\n- ' + (s ? s.textContent.trim() : '') + ': ' + (b ? b.textContent.trim() : '')); return; }
    if (t === 'BR') { o.push('\n'); return; }
    if (t === 'TR') { o.push('\n'); let f = 1; n.childNodes.forEach(c => { if (c.nodeType === 1) { if (!f) o.push(' | '); f = 0; ser(c, o); } }); return; }
    if (t === 'LI') { o.push('\n- '); n.childNodes.forEach(c => ser(c, o)); return; }
    const b = BLK.has(t) || (n.classList && (n.classList.contains('finding') || n.classList.contains('sec') || n.classList.contains('ph')));
    if (b) o.push('\n');
    n.childNodes.forEach(c => ser(c, o));
    if (b) o.push('\n');
  }
  const clean = s => s.replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const DG = { uchch: 'उच्च', neech: 'नीच', swa: 'स्वराशि', mitra: 'मित्र राशि', sam: 'सम राशि', shatru: 'शत्रु राशि', mool: 'मूलत्रिकोण' };
  function facts() {
    const A = (typeof AVK !== 'undefined') ? AVK : null; if (!A || !A.k) return '';
    const k = A.k, u = A.u || {}, q = k.planets || {}, L = [];
    const hi = p => (K.P[p] && K.P[p].hi) || p, sg = i => K.SIGN[i] || i;
    L.push('नाम: ' + (u.name || '') + ' • लिंग: ' + (u.g === 'F' ? 'स्त्री' : u.g === 'M' ? 'पुरुष' : ''));
    L.push('जन्म: ' + String(u.dob || '').split('-').reverse().join('-') + ' • समय: ' + (u.tob || '') + ' • अक्षांश/देशांतर: ' + u.lat + ', ' + u.lon);
    L.push('लग्न: ' + sg(k.lagnaSign) + ' (' + Math.floor(k.lagnaDeg) + '°)');
    L.push('\nग्रह | राशि (अंश) | भाव | नक्षत्र (पद) | स्थिति');
    Object.keys(q).forEach(p => { const x = q[p] || {}, nk = K.NAK[x.nak] || [];
      L.push([hi(p), sg(x.sign) + ' (' + (Math.round(x.deg * 10) / 10) + '°)', x.house, (nk[0] || '') + (x.pada ? ' (' + x.pada + ')' : ''), [DG[x.dignity] || x.dignity, x.retro ? 'वक्री' : '', x.combust ? 'अस्त' : '', x.avastha].filter(Boolean).join(', ')].join(' | ')); });
    try { const now = new Date(), d = k.dasha.list.find(z => z.start <= now && z.end > now) || k.dasha.list[0], a = d.antar.find(z => z.start <= now && z.end > now) || d.antar[0];
      const f = z => z.start.toISOString().slice(0, 10) + ' से ' + z.end.toISOString().slice(0, 10);
      L.push('\nवर्तमान विंशोत्तरी दशा: ' + hi(d.lord) + ' महादशा (' + f(d) + ') • अंतर्दशा: ' + hi(a.lord) + ' (' + f(a) + ')');
      L.push('\nसभी महादशाएँ: ' + k.dasha.list.map(z => hi(z.lord) + ' ' + z.start.getFullYear() + '–' + z.end.getFullYear()).join(', ')); } catch (e) { }
    return L.join('\n');
  }
  function build(q) {
    const r = document.getElementById('report'); if (!r) return '';
    const c = r.cloneNode(true);
    c.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
    const o = []; ser(c, o);
    const body = clean(o.join(''));
    const head = [
      'तुम एक अनुभवी वैदिक ज्योतिषी और लाल किताब विशेषज्ञ हो। नीचे एक व्यक्ति की जन्म-कुंडली के सत्यापित तथ्य और हमारे ज्योतिष-सिस्टम की पूरी रिपोर्ट है।',
      '',
      'नियम (सख़्ती से मानना):',
      '1. केवल नीचे दिए तथ्यों और नियमों के आधार पर विश्लेषण करो। जो जानकारी नीचे नहीं है, उसे अपने मन से मत गढ़ो; वैसी जगह लिखो "यह जानकारी रिपोर्ट में नहीं है"।',
      '2. ग्रह, राशि, भाव, नक्षत्र और दशा की तारीखें जैसी दी हैं वैसी ही लो; उन्हें खुद दोबारा मत निकालो और बदलो मत।',
      '3. दो बातें टकराएँ (जैसे एक नियम शुभ, दूसरा अशुभ) तो दोनों बताकर संतुलित निष्कर्ष दो।',
      '4. मंत्र, श्लोक और उपाय वैसे ही लिखो जैसे रिपोर्ट में हैं; अधूरा या अपने मन का मंत्र मत लिखना।',
      '5. जवाब सरल हिंदी में दो: पहले सार (3–5 पंक्तियाँ), फिर विषयवार विस्तार, फिर समय (कौन-सी दशा/वर्ष में क्या), फिर उपाय। डराने वाली भाषा मत रखो, पर सच्चाई छिपाओ भी मत।',
      '6. जाँच: अपने निष्कर्ष के साथ कोष्ठक में लिखो कि वह रिपोर्ट के किस ग्रह/भाव/नियम पर टिका है।',
      '',
      'मेरा प्रश्न: ' + (q || '________  (यहाँ अपना प्रश्न लिखो; खाली छोड़ो तो पूरी कुंडली का समग्र विश्लेषण करो)'),
      '',
      '==================== कुंडली के तथ्य ====================',
      facts(),
      '',
      '==================== पूरी रिपोर्ट ====================',
      body,
      '',
      '==================== समाप्त ===================='
    ];
    return head.join('\n');
  }
  async function copy() {
    const t = build(); if (!t) return;
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {
      try { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (e2) { }
    }
    const kb = Math.round(t.length / 1000);
    if (typeof kModal === 'function') kModal({ ic: ok ? '🤖' : '⚠️', t: ok ? 'AI के लिए कॉपी हो गया' : 'कॉपी नहीं हो पाया', html: ok ? 'अब <b>Gemini या Claude</b> खोलकर चिपका (paste) दें और भेज दें। अपना प्रश्न "मेरा प्रश्न:" के सामने लिख दें। (' + kb + ' हज़ार अक्षर)' : 'फ़ोन ने कॉपी की अनुमति नहीं दी। पेज को एक बार फिर खोलकर दोबारा दबाएँ।', okTxt: 'ठीक है' });
  }
  return { build, copy, facts };
})();
window.AIX = AIX;
