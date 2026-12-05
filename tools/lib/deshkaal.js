/* ===== देश-काल संकल्प — एक ही स्रोत (संकल्प टूल, षोडशोपचार/विशिष्ट/हवन सब यहीं से) =====
   मास/ऋतु/संवत AVAstro.maasOf/rituOf/vsOf से — पंचांग जैसा ही। */
(function () {
  const A = window.AVAstro, N = A.N;
  const SAMV = ['प्रभव','विभव','शुक्ल','प्रमोद','प्रजापति','अङ्गिरा','श्रीमुख','भाव','युवा','धाता','ईश्वर','बहुधान्य','प्रमाथी','विक्रम','वृष','चित्रभानु','सुभानु','तारण','पार्थिव','व्यय','सर्वजित्','सर्वधारी','विरोधी','विकृति','खर','नन्दन','विजय','जय','मन्मथ','दुर्मुख','हेमलम्ब','विलम्ब','विकारी','शार्वरी','प्लव','शुभकृत्','शोभकृत्','क्रोधी','विश्वावसु','पराभव','प्लवङ्ग','कीलक','सौम्य','साधारण','विरोधकृत्','परिधावी','प्रमादी','आनन्द','राक्षस','नल','पिङ्गल','कालयुक्त','सिद्धार्थी','रौद्र','दुर्मति','दुन्दुभि','रुधिरोद्गारी','रक्ताक्षी','क्रोधन','अक्षय'];
  const YOGA = ['विष्कुम्भ','प्रीति','आयुष्मान्','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान्','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','ऐन्द्र','वैधृति'];
  const KMOV = ['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि'];
  const RASHI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
  const karName = k => k === 1 ? 'किंस्तुघ्न' : k === 58 ? 'शकुनि' : k === 59 ? 'चतुष्पद' : k === 60 ? 'नाग' : KMOV[(k - 2) % 7];
  const UP = { 'शर्मा': 'शर्माऽहं', 'वर्मा': 'वर्माऽहं', 'गुप्त': 'गुप्तोऽहं', 'दास': 'दासोऽहं', '': 'अहं' };
  const ID = x => String(x);
  /* L = {lat, lon}, tz; hr = स्थानीय घंटे (दशमलव); ud = उदय तिथि अनुसार; sv = 'n' | 's' */
  function core(L, tz, y, m, d, hr, ud, sv) {
    const st = A.sunTimes(y, m, d, L.lat, L.lon, tz); if (ud) hr = (st.rise == null ? 6 : st.rise) + 1 / 60;
    const jd = A.jdOf(y, m, d, hr - tz);
    let w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); if (!ud && st.rise != null && hr < st.rise) w = (w + 6) % 7;   // सूर्योदय से पहले = पिछला वार
    const sm = A.sunMoon(jd), pl = A.planets(jd), lm = A.lunarMonth(jd), t = A.tithiNo(jd), yo = A.yogaNo(jd), kr = A.karanaNo(jd), nk = A.nakNo(jd);
    const vs = A.vsOf(y, m, lm.maas), sun = Math.floor(sm.sun / 30), MI = A.maasOf(lm.maas, t, lm.adhik);
    const uT = A.dayInfo(y, m, d, { lat: L.lat, lon: L.lon, tz }).tithi;
    const hm = j => { const l = A.localOf(j, tz); let H = Math.floor(l.h), M = Math.round((l.h - H) * 60); if (M === 60) { M = 0; H++; } return (l.d !== d ? l.d + '/' + l.m + ' ' : '') + String(H % 24).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };
    const tn = x => x === 30 ? 'अमावस्या' : x === 15 ? 'पूर्णिमा' : N.TITHI[(x - 1) % 15];
    return { vs, shaka: vs - 135, samv: SAMV[(vs + (sv === 's' ? 56 : 10)) % 60], ayana: sun >= 9 || sun <= 2 ? 'उत्तरायणे' : 'दक्षिणायने', ritu: A.rituOf(sm.sun).replace('वसंत', 'वसन्त').replace('हेमंत', 'हेमन्त'), maas: MI.name, msys: MI.sys,
      udT: (uT <= 15 ? 'शुक्ल ' : 'कृष्ण ') + tn(uT), paksha: t <= 15 ? 'शुक्ल' : 'कृष्ण', tithi: tn(t), vaar: N.VAAR[w].replace('वार', ''), rise: A.fmtH(st.rise), ud, nak: N.NAK[nk], nakE: hm(A.nextChange(jd, A.nakNo, 0.02)), tE: hm(A.nextChange(jd, A.tithiNo, 0.02)),
      yoga: YOGA[yo], yE: hm(A.nextChange(jd, A.yogaNo, 0.02)), karana: karName(kr), sunR: RASHI[sun], moonR: RASHI[Math.floor(sm.moon / 30)], guruR: RASHI[Math.floor(pl.Jupiter / 30)], L, y, m, d };
  }
  const fv = (f, H, k, def) => H((f[k] || '').trim() || def);
  const desh = (f, H) => fv(f, H, 'desh', 'भारत') + 'देशे, ' + fv(f, H, 'rajya', 'अमुक') + ' राज्ये, ' + fv(f, H, 'mandal', 'अमुक') + ' मण्डले, ' + fv(f, H, 'gram', 'अमुक') + ' ग्रामान्तर्गते, ' + fv(f, H, 'gram', 'अमुक') + ' क्षेत्रे, इह पुण्यभूमौ, ';
  const kaal = (K, H) => H(K.vs + ' (' + K.samv + ')') + ' नाम संवत्सरे, श्रीसूर्यनारायणभगवतः ' + H(K.ayana) + ', ' + H(K.ritu) + ' ऋतौ, ' + H(K.maas) + ' मासे, ' + H(K.paksha) + ' पक्षे, ' + H(K.tithi) + ' शुभपुण्यतिथौ, ' + H(K.vaar + 'वासरे') + ', ' + H(K.nak) + ' नक्षत्रे, ' + H(K.yoga + ' (' + K.yE + ')') + ' योगे, ' + H(K.karana) + ' करणे, '
    + H(K.sunR) + ' राशिस्थिते श्रीसूर्ये, ' + H(K.moonR) + ' राशिस्थिते श्रीचन्द्रे, ' + H(K.guruR) + ' राशिस्थिते श्रीदेवगुरौ, अन्येषु शेषेषु ग्रहेषु यथायथं राशिस्थानस्थितेषु सत्सु एवं ग्रहगुणगणविशेषणविशिष्टायां शुभपुण्यतिथौ';
  const head = (K, f, H) => 'हरिः ॐ तत्सत् तत्सत् तत्सत्। विष्णुः विष्णुः विष्णुः। स्वस्ति श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य सकलजगत्सृष्टिकारिणो ब्रह्मणोऽह्नि द्वितीयपरार्धे, एकपञ्चाशत्तमे वर्षे, रथन्तरादि द्वात्रिंशत्कल्पानां मध्ये, श्रीश्वेतवराहकल्पे, वैवस्वतमन्वन्तरे, अष्टाविंशतितमे कलियुगे, कलिप्रथमचरणे, जम्बूद्वीपे, भारतवर्षे, भरतखण्डे, आर्यावर्तैकदेशान्तर्गते '
    + desh(f, H) + 'विक्रमशके, बौद्धावतारे, षष्टिसंवत्सराणां मध्ये, ' + kaal(K, H);
  const me = (f, H) => { const u = f.up == null ? 'शर्मा' : f.up; return fv(f, H, 'name', 'अमुक') + ' ' + (UP[u] || 'अहं'); };
  /* स्थान से देश/राज्य/मंडल/ग्राम — st = "शहर, राज्य" या "ज़िला, राज्य, देश" */
  function placeF(L) {
    const parts = String(L.st || '').split(',').map(x => x.trim()).filter(Boolean);
    const nm = String(L.name || '').replace(/^मेरा स्थान \(?/, '').replace(/ के पास\)?$/, '').replace(/\)$/, '') || '';
    const CN = { India: 'भारत', Nepal: 'नेपाल', Bhutan: 'भूटान', 'Sri Lanka': 'श्रीलंका', Bangladesh: 'बांग्लादेश', Mauritius: 'मॉरीशस', Fiji: 'फिजी' };
    return { desh: parts.length >= 3 ? (CN[parts[parts.length - 1]] || parts[parts.length - 1]) : 'भारत', rajya: parts.length >= 3 ? parts[parts.length - 2] : (parts[parts.length - 1] || ''), mandal: parts.length >= 3 ? parts[0] : nm, gram: nm };
  }
  /* अभी के समय + सहेजे यजमान विवरण (संकल्प टूल वाला) से — दूसरे पेज के लिए */
  function now(opt) {
    opt = opt || {}; let S = {}; try { S = JSON.parse(localStorage.getItem('sk_s') || '{}') || {}; } catch (e) { }
    const f = Object.assign({}, S.f || {}), P = window.AVPlaces ? AVPlaces.load() : { name: 'वाराणसी', lat: 25.31, lon: 83.01, tz: 5.5 };
    const pv = placeF(P); Object.keys(pv).forEach(k => { if (!(f[k] || '').trim() || /[A-Za-z]/.test(f[k])) f[k] = pv[k]; });
    const n = opt.date || new Date(), tz = P.tz || 5.5;
    const K = core(P, tz, n.getFullYear(), n.getMonth() + 1, n.getDate(), n.getHours() + n.getMinutes() / 60, (S.md2 || 'time') === 'udaya', S.sv || 'n');
    return { K, f, P };
  }
  window.AVDK = { placeF, core, desh, kaal, head, me, now, UP, ID };
})();
