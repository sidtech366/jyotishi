/* जैमिनि इष्ट-देवता: आत्मकारक → नवांश राशि (कारकांश) → उससे 12वाँ भाव */
const ISHD = (() => {
  const NM = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const DV = { Sun: 'भगवान शिव / सूर्य देव (श्री राम)', Moon: 'माँ पार्वती-गौरी / श्री कृष्ण', Mars: 'हनुमान जी / कार्तिकेय / नृसिंह', Mercury: 'भगवान विष्णु', Jupiter: 'भगवान सदाशिव / विष्णु', Venus: 'माँ लक्ष्मी / माँ दुर्गा', Saturn: 'हनुमान जी / भैरव', Rahu: 'माँ दुर्गा', Ketu: 'श्री गणेश जी' };
  const SG = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  function calc(k) {
    const D = NAVA.calc(k), ak = VEDX.karakas(k)[0], aks = D.pl[ak.p].sign, h12 = (aks + 11) % 12;
    const occ = Object.keys(D.pl).filter(p => D.pl[p].sign === h12 && p !== ak.p);
    const lord = Astro.SIGN_LORD[h12];
    return { ak: ak.p, akd: ak.d, aks, h12, occ, lord, pick: occ.length ? occ : [lord] };
  }
  function main(k) { const R = calc(k), p = R.occ.length ? R.occ.slice().sort((a, b) => ((k.planets[b].lon % 30) - (k.planets[a].lon % 30)))[0] : R.lord; return { p, R }; }
  function html(k) {
    const R = calc(k);
    let h = `<h4 class="sm-h4">🙏 इष्ट देवता — जैमिनि पद्धति</h4>`;
    h += `<p class="sm-note">आत्मकारक (सबसे अधिक अंश वाला ग्रह): <b>${NM[R.ak]}</b> (${R.akd.toFixed(1)}°) • नवांश में उसकी राशि: <b>${SG[R.aks]}</b> • उससे 12वाँ भाव: <b>${SG[R.h12]}</b>।</p>`;
    h += R.occ.length ? `<p class="sm-note">इस 12वें भाव में ग्रह हैं: <b>${R.occ.map(p => NM[p]).join(', ')}</b> — इन्हीं से जुड़े देवता का विचार होता है।</p>` : `<p class="sm-note">12वें भाव में कोई ग्रह नहीं है, इसलिए उसके स्वामी <b>${NM[R.lord]}</b> के अनुसार देवता देखे जाते हैं।</p>`;
    h += `<div class="sm-card" style="margin:8px 0;padding:10px 12px;border:1px solid #e8d3a6;border-radius:12px;background:#fffaf0">${R.pick.map(p => `<div style="margin:4px 0;line-height:1.55">🕉️ <b>${NM[p]}</b> → <b>${DV[p]}</b>${typeof ISHTA_MANTRA !== 'undefined' && ISHTA_MANTRA[p] ? `<br><small>मंत्र: ${ISHTA_MANTRA[p]}</small>` : ''}</div>`).join('')}</div>`;
    h += `<p class="sm-note" style="font-size:12px">देवता-ग्रह संबंध परंपरा के अनुसार थोड़ा भिन्न हो सकता है; सटीकता के लिए जन्म-समय सही होना आवश्यक है (नवांश बदल सकता है)। राहु-केतु को आत्मकारक में नहीं गिना गया है।</p>`;
    return h;
  }
  return { calc, html, main };
})();
const ISTP = (k, fb) => { try { const p = ISHD.main(k).p; return ISHTA_FULL[p] ? p : fb; } catch (e) { return fb; } };
