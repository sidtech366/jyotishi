/* ============================================================
   🧭 जीवन-मार्गदर्शन तालिका — शुभ तत्व, आयु के मोड़ (ग्रह परिपक्वता), मुंथा वर्षफल, आहार-आयुर्वेद
   ============================================================ */
const LIFEG = (() => {
  const hi = p => K.P[p].hi, B = p => `<b style="color:${K.P[p].c}">${K.P[p].em} ${K.P[p].hi}</b>`;
  const MAT = { Jupiter: 16, Sun: 22, Moon: 24, Venus: 25, Mars: 28, Mercury: 32, Saturn: 36, Rahu: 42, Ketu: 48 };
  const DIRP = { Sun: 'पूर्व', Moon: 'उत्तर-पश्चिम', Mars: 'दक्षिण', Mercury: 'उत्तर', Jupiter: 'उत्तर-पूर्व', Venus: 'दक्षिण-पूर्व', Saturn: 'पश्चिम', Rahu: 'दक्षिण-पश्चिम', Ketu: 'दक्षिण-पश्चिम' };
  const MET = { Sun: 'सोना / तांबा', Moon: 'चाँदी', Mars: 'तांबा', Mercury: 'काँसा', Jupiter: 'सोना', Venus: 'चाँदी / प्लैटिनम', Saturn: 'लोहा', Rahu: 'मिश्र धातु / सीसा', Ketu: 'मिश्र धातु' };
  const COL = { Sun: 'लाल, सुनहरा, केसरिया', Moon: 'सफ़ेद, क्रीम', Mars: 'लाल, मूँगिया', Mercury: 'हरा', Jupiter: 'पीला, सुनहरा', Venus: 'सफ़ेद, गुलाबी, चमकीले', Saturn: 'नीला, काला', Rahu: 'गहरा नीला, धूसर', Ketu: 'चितकबरा, भूरा' };
  const DAY = { Sun: 'रविवार', Moon: 'सोमवार', Mars: 'मंगलवार', Mercury: 'बुधवार', Jupiter: 'गुरुवार', Venus: 'शुक्रवार', Saturn: 'शनिवार', Rahu: 'शनिवार', Ketu: 'मंगलवार/गुरुवार' };
  const FOOD = { Sun: 'गेहूँ, गाय का घी, गुड़, अनार — आयुर्वेदिक: अश्वगंधा, आँवला', Moon: 'दूध, चावल, दही, मखाना — आयुर्वेदिक: शतावरी, ब्राह्मी', Mars: 'मसूर, गुड़, चुकंदर, तुलसी — आयुर्वेदिक: मंजिष्ठा, नीम (रक्त शुद्धि)', Mercury: 'हरी सब्ज़ियाँ, मूँग, तुलसी — आयुर्वेदिक: ब्राह्मी, शंखपुष्पी', Jupiter: 'पीले फल, चना, हल्दी वाला दूध, केसर — आयुर्वेदिक: हल्दी, मुलेठी', Venus: 'दूध-मिश्री, मक्खन, खीर — आयुर्वेदिक: शतावरी, गोखरू', Saturn: 'काले तिल, उड़द, सरसों का तेल (सीमित) — आयुर्वेदिक: हरीतकी, महायोगराज (वैद्य की सलाह से)', Rahu: 'तुलसी, पुदीना, हल्का सादा भोजन — आयुर्वेदिक: गिलोय, तुलसी', Ketu: 'सादा सात्विक भोजन, मूँग — आयुर्वेदिक: हरीतकी, गिलोय' };
  const MUN = [null, 'शरीर-सुख, आत्मविश्वास, नई शुरुआत — शुभ', 'धन-संचय, परिवार, वाणी — शुभ', 'पराक्रम, भाई-बहन का साथ, छोटी यात्राएँ — मध्यम शुभ', 'घर-वाहन-माता का सुख, मन की शांति — शुभ', 'संतान, विद्या, प्रतिष्ठा — शुभ', 'शत्रु, कर्ज़, रोग की संभावना — सावधानी (प्रतियोगिता में जीत भी)', 'विवाह, साझेदारी — मिश्रित, रिश्तों में धैर्य', 'अचानक बदलाव, स्वास्थ्य-सावधानी, खर्च — अशुभ/सावधानी', 'भाग्योदय, धर्म, लंबी यात्रा — शुभ', 'कर्म-पद-सम्मान, काम में उन्नति — शुभ', 'इच्छापूर्ति, आय-लाभ, मित्र सहयोग — अत्यंत शुभ', 'व्यय, विदेश, एकांत — सावधानी'];
  const lordOf = (k, h) => Astro.SIGN_LORD[(k.lagnaSign + h - 1) % 12];

  function build(k, u) {
    const pw = NAVA.power(k), q = k.planets, by = k.birth.getFullYear(), now = new Date();
    let age = now.getFullYear() - by; const bd = new Date(now.getFullYear(), k.birth.getMonth(), k.birth.getDate()); if (now < bd) age--;
    const ll = lordOf(k, 1), l5 = lordOf(k, 5), l9 = lordOf(k, 9);
    const top = Astro.PLANETS.slice(0, 7).slice().sort((a, b) => pw[b] - pw[a])[0];
    const good = [...new Set([ll, l9, l5, top])].slice(0, 4);
    const weak = Astro.PLANETS.filter(p => (pw[p] <= 2) || q[p].dignity === 'neech' || q[p].combust).slice(0, 3);
    /* 1. शुभ तत्व तालिका */
    const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    const lucky = `<table class="lg-t">${row('शुभ ग्रह (लग्नेश • 5वें • 9वें स्वामी • सबसे बलवान)', good.map(B).join(', '))}
      ${row('शुभ रत्न', good.slice(0, 2).map(p => K.P[p].gem).join(' / ') + ' <small>(परीक्षण व सलाह के बाद)</small>')}
      ${row('शुभ रंग', [...new Set(good.slice(0, 3).map(p => COL[p]))].join(' • '))}
      ${row('शुभ दिन', [...new Set(good.map(p => DAY[p]))].join(', '))}
      ${row('शुभ दिशा', [...new Set(good.slice(0, 3).map(p => DIRP[p]))].join(', '))}
      ${row('शुभ धातु', [...new Set(good.slice(0, 3).map(p => MET[p]))].join(' • '))}
      ${row('शुभ आयु-वर्ष', [...new Set(good.map(p => MAT[p]))].sort((a, b) => a - b).map(a => `${a} वर्ष (${by + a})`).join(', '))}</table>`;
    /* 2. आयु के मोड़ */
    const turns = Object.entries(MAT).sort((a, b) => a[1] - b[1]).map(([p, a]) => { const st = (p === 'Rahu' || p === 'Ketu') ? ['छाया ग्रह — इस उम्र के आसपास अचानक मोड़, विदेश/अलग रास्ते या वैराग्य; उपाय व संयम', '#6b21a8'] : pw[p] >= 4 ? ['बलवान — इस वर्ष से इसके फल खुलते हैं', '#1d7d4b'] : pw[p] <= 2 ? ['कमज़ोर — इस उम्र के आसपास इसके विषयों में संघर्ष; उपाय करें', '#b91c1c'] : ['सामान्य', '#9a6b00'];
      return `<tr${age >= a && age < a + 4 ? ' style="background:rgba(255,196,0,.18)"' : ''}><td>${a}</td><td>${by + a}</td><td>${B(p)}</td><td style="color:${st[1]}">${st[0]}</td></tr>`; }).join('');
    const nxt = Object.entries(MAT).sort((a, b) => a[1] - b[1]).find(([p, a]) => a > age);
    const T = `<p style="margin:6px 0">आपकी आयु अभी <b>${age} वर्ष</b>${nxt ? ` — अगला मोड़ <b>${nxt[1]} वर्ष (${by + nxt[1]})</b> पर ${B(nxt[0])} का` : ''}। परंपरा में हर ग्रह एक निश्चित उम्र पर "परिपक्व" होकर अपने फल खुलकर देता है।</p><div class="tlw"><table class="nv-t"><tr><th>आयु</th><th>वर्ष</th><th>ग्रह</th><th>असर</th></tr>${turns}</table></div>`;
    /* 3. मुंथा */
    const mr = []; for (let i = 0; i < 6; i++) { const a = age + i, h = (a % 12) + 1, sg = (k.lagnaSign + a) % 12; mr.push(`<tr${i === 0 ? ' style="background:rgba(255,196,0,.18)"' : ''}><td>${by + a}–${String(by + a + 1).slice(2)}<br><small>आयु ${a}→${a + 1}</small></td><td>${K.SIGN[sg]}<br><small>${h}वां भाव</small></td><td>${MUN[h]}</td></tr>`); }
    const M = `<p style="margin:6px 0">मुंथा (ताजिक वर्षफल) हर जन्मदिन पर लग्न से एक राशि आगे बढ़ता है; जिस भाव में आए, उस वर्ष उसी विषय का फल प्रमुख रहता है।</p><div class="tlw"><table class="nv-t"><tr><th>वर्ष</th><th>मुंथा</th><th>फल</th></tr>${mr.join('')}</table></div>`;
    /* 4. आहार-आयुर्वेद */
    const food = [...new Set([ll, ...weak])].slice(0, 4).map(p => `<li>${B(p)} ${p === ll ? '(लग्नेश — मूल जीवन-शक्ति)' : '(कमज़ोर/पीड़ित)'}: ${FOOD[p]}</li>`).join('');
    const A = `<ul class="nv-l">${food}</ul><p style="font-size:13px;opacity:.85">जीवनशैली: सूर्योदय के समय जगें, नियमित योग-प्राणायाम, 7–8 घंटे नींद, तला-भुना कम। औषधि केवल वैद्य/चिकित्सक की सलाह से; यह पारंपरिक ज्योतिषीय सुझाव है, चिकित्सा नहीं।</p>`;
    return `<div class="nv-wrap"><h4 class="nv-h">🌟 शुभ तत्व तालिका</h4>${lucky}<h4 class="nv-h">⏳ आयु के मोड़ — ग्रह परिपक्वता वर्ष</h4>${T}<h4 class="nv-h">🎯 मुंथा — अगले 6 वर्ष</h4>${M}<h4 class="nv-h">🍎 आहार व आयुर्वेद (ग्रह अनुसार)</h4>${A}</div>`;
  }
  return { build };
})();
