/* ===== 🎯 प्रिसाइज रिपोर्ट — मुख्य फल सामने, विस्तार एक टैप पर =====
   रिपोर्ट बनने के बाद हर खंड की सहायक सामग्री (लंबी व्याख्या, पूरी सारणियाँ, पुरानी समय-रेखा, प्रमाण-पंक्तियाँ)
   "विस्तार" में मुड़ जाती है — कोई जानकारी हटती नहीं। ऊपर के बटन से पूरी (विस्तृत) रिपोर्ट। */
const KPZ = (() => {
  const on = () => { try { return localStorage.getItem('av_precise') !== '0'; } catch (e) { return true; } };
  /* खंड-कुंजी (s/a उपसर्ग के बिना) → [चयनकर्ता, पहले कितने खुले रहें] ; n = 0 → पूरा मोड़ें */
  const R = {
    P: [['.sp-u', 2], ['.sp-l > .sp-i', 4]],
    Q: [['.qa-all > .qa-a', 3]],
    '1': [['.tbl-wrap', 0]],
    '2': [['.yd-ssw', -1], ['.ds-g', 1]],
    ratna: [['.rt-c', 1], ['p.dim', 0]],
    N: [['.tlw', 1], ['ul.nv-l', -1, /\((गुरु|शनि|बुध|केतु|शुक्र|सूर्य|चंद्र|मंगल|राहु)–/, 1], ['.nv-note', 0], ['.ph', 0]],
    L: [['.tlw', 1]],
    V: [['.ph', 0], ['.tlw', 0]],
    J: [['.tlw', 1], ['ul.nv-l', 3]],
    '3': [['.finding', 1], ['.two', 0]],
    W: [['.nv-note', 0], ['p.vg-n', 0]],
    K: [['#sv-mng', -1], ['#sv-goc', -1], ['#sv-kar', 0], ['#sv-bhv', 0], ['#sv-lin .sv-m', 0], ['#sv-yog .sv-m', 0], ['#sv-jan', 0], ['#sv-goc', 0], ['#sv-swr', 0], ['#sv-upy .sv-uc', 1], ['#sv-kar .sv-m', 0], ['#sv-bhv .sv-m', 0]],
    '5': [['.finding', -1, /दिशा/], ['.avg', -1], ['ul.avl', -1], ['p.dim', -1]],
    '4': [['.pills', -1]],
    '7': [['.finding', 0], ['.bhw .avp', 1]],
    '8': [['.antar', 0], ['.timeline', 0], ['.mw > .mw-r', 4], ['.tbl-wrap', 0], ['.avp', 3], ['.avds', 0]],
    G: [['.dflag', 3], ['.tbl-wrap', 0]],
    '10': [['.finding', -1]]
  };
  function fold(els, label) {
    if (!els.length) return;
    const d = document.createElement('details'); d.className = 'pz';
    const n = els.reduce((a, e) => a + (e.innerText || '').length, 0);
    d.innerHTML = `<summary>▸ ${label} <small>(${n > 999 ? Math.round(n / 100) / 10 + 'k' : n} अक्षर)</small></summary>`;
    els[0].parentNode.insertBefore(d, els[0]);
    els.forEach(e => d.appendChild(e));
  }
  function apply(r) {
    r = r || document.getElementById('report'); if (!r) return;
    bar(r);
    r.classList.toggle('pzon', on());
    if (!on()) return;
    r.querySelectorAll('section.sec').forEach(sec => {
      const k = (sec.dataset.k || '').replace(/^[sa]/, ''), rules = R[k] || R[sec.dataset.k] || [];
      rules.forEach(([sel, keep, rx, hd]) => {
        const all = [...sec.querySelectorAll(sel)].filter(e => !e.closest('details.pz') && (!rx || rx.test(e.textContent || '')));
        if (keep === -1) {   // दोहराव — यही बात रिपोर्ट में दूसरी जगह है
          all.forEach(e => { const pv = e.previousElementSibling; if (hd && pv && /^H[3-5]$/.test(pv.tagName)) pv.remove(); e.remove(); }); return;
        }
        if (keep === 0) {   // लगातार भाई-तत्वों को एक साथ मोड़ें
          let grp = [];
          all.forEach((e, i) => { grp.push(e); const nx = all[i + 1]; if (!nx || e.nextElementSibling !== nx) { fold(grp, grp.length > 1 ? `विस्तार देखें (${grp.length})` : 'विस्तार देखें'); grp = []; } });
        } else {
          const by = new Map(); all.forEach(e => { const p = e.parentNode; by.set(p, [...(by.get(p) || []), e]); });
          by.forEach(list => { const rest = list.slice(keep); if (rest.length) fold(rest, `और ${rest.length} देखें`); });
        }
      });
      // प्रमाण / आधार पंक्तियाँ (📜) — हर खंड में
      const src = [...sec.querySelectorAll('p, div.src, small')].filter(e => /^\s*📜/.test(e.textContent || '') && !e.closest('details.pz') && (e.textContent || '').length < 400);
      src.forEach(e => fold([e], 'शास्त्र-प्रमाण'));
    });
  }
  function bar(r) {
    let b = r.querySelector('#kpz'); if (b) b.remove();
    b = document.createElement('div'); b.id = 'kpz'; b.className = 'kpz';
    const p = on();
    b.innerHTML = `<button type="button" class="${p ? 'on' : ''}" data-v="1">🎯 प्रिसाइज</button><button type="button" class="${p ? '' : 'on'}" data-v="0">📖 विस्तृत</button><span>${p ? 'मुख्य फल सामने — विस्तार "▸" पर' : 'पूरी विस्तृत रिपोर्ट'}</span>`;
    b.onclick = e => { const t = e.target.closest('button'); if (!t) return; try { localStorage.setItem('av_precise', t.dataset.v); } catch (x) { } if (typeof avRerender === 'function') avRerender(); };
    const toc = r.querySelector('#ktoc'); if (toc) toc.parentNode.insertBefore(b, toc); else r.prepend(b);
  }
  return { apply, on };
})();
