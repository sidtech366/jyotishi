/* ============================================================================
   SIDDHANT AI BRAIN — Astro Vikass Intelligence Module
   Upgrades Siddhant AI with:
   • Live, isolated Kundli context loader (v2 & v3 compatible, zero cross-user leak)
   • Multi-factor Vedic & Lal Kitab reasoning context builder (strict <= 18,800 char budget)
   • Domain-aware, Kundli-matched RAG retrieval over kb.json
   • Fixed & verified quick-question routing (zero false short-circuits or substring bugs)
   • Multi-turn follow-up context retention scoped per horoscope
   • Live 9-planet transits & Pratyantar Dasha support without modifying Kundli formulas
   ============================================================================ */
(function (global) {
  'use strict';

  const SIGN_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const SIGN_LORD_HI = ['मंगल', 'शुक्र', 'बुध', 'चंद्र', 'सूर्य', 'बुध', 'शुक्र', 'मंगल', 'गुरु', 'शनि', 'शनि', 'गुरु'];
  const PL_EN_TO_HI = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
  const PL_KEYS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const NAK_LORD_HI = ['केतु', 'शुक्र', 'सूर्य', 'चंद्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'];
  const GAN_HI = 'देव मनुष्य राक्षस मनुष्य देव मनुष्य देव देव राक्षस राक्षस मनुष्य मनुष्य देव राक्षस देव राक्षस देव राक्षस राक्षस मनुष्य मनुष्य देव राक्षस राक्षस मनुष्य मनुष्य देव'.split(' ');
  const NADI_HI = 'आदि मध्य अंत्य अंत्य मध्य आदि आदि मध्य अंत्य अंत्य मध्य आदि आदि मध्य अंत्य अंत्य मध्य आदि आदि मध्य अंत्य अंत्य मध्य आदि आदि मध्य अंत्य'.split(' ');
  const YONI_HI = 'अश्व गज मेष सर्प सर्प श्वान मार्जार मेष मार्जार मूषक मूषक गौ महिष व्याघ्र महिष व्याघ्र मृग मृग श्वान वानर नकुल वानर सिंह अश्व सिंह गौ गज'.split(' ');
  const AKS_HI = 'चू चे चो ला|ली लू ले लो|अ इ उ ए|ओ वा वी वू|वे वो का की|कू घ ङ छ|के को हा ही|हू हे हो डा|डी डू डे डो|मा मी मू मे|मो टा टी टू|टे टो पा पी|पू ष ण ठ|पे पो रा री|रू रे रो ता|ती तू ते तो|ना नी नू ने|नो या यी यू|ये यो भा भी|भू धा फा ढा|भे भो जा जी|खी खू खे खो|गा गी गू गे|गो सा सी सू|से सो दा दी|दू थ झ ञ|दे दो चा ची'.split('|').map(x => x.split(' '));
  const VARNA_HI = ['क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण'];
  const VASHYA_HI = ['चतुष्पद', 'चतुष्पद', 'मानव (द्विपद)', 'जलचर', 'वनचर', 'मानव (द्विपद)', 'मानव (द्विपद)', 'कीट', 'मानव / चतुष्पद', 'चतुष्पद / जलचर', 'मानव (द्विपद)', 'जलचर'];
  const TATVA_HI = ['अग्नि', 'पृथ्वी', 'वायु', 'जल'];
  const PL_RX = {
    सूर्य: /सूर्य|सूरज|surya|suraj|\bsun\b|ravi|रवि/i,
    चंद्र: /चंद्र|चन्द्र|चांद|chandra|chand\b|moon/i,
    मंगल: /मंगल|mangal|\bmars\b|bhaum|भौम/i,
    बुध: /बुध|budh|mercury/i,
    गुरु: /गुरु|बृहस्पति|guru|brihaspati|jupiter/i,
    शुक्र: /शुक्र|shukra|shukr|venus/i,
    शनि: /शनि|shani|saturn/i,
    राहु: /राहु|rahu/i,
    केतु: /केतु|ketu/i
  };

  const ord = n => n + (n === 1 ? 'ले' : n === 2 ? 'रे' : n === 3 ? 'रे' : n === 4 ? 'थे' : n === 6 ? 'ठे' : 'वें');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtIso = iso => {
    if (!iso || typeof iso !== 'string') return '';
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return iso;
    const mn = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    return `${+m[3]} ${mn[+m[2] - 1]} ${m[1]}`;
  };

  // Word-safe Hindi/Latin check (prevents 'द्वादशांश' from matching 'दशा'!)
  const hasWord = (text, wordRegexBody) => {
    const re = new RegExp(`(?:^|[\\s,।?!()\\[\\]/\\-—•"'’‘:])(?:${wordRegexBody})(?=$|[\\s,।?!()\\[\\]/\\-—•"'’‘:])`, 'i');
    return re.test(text);
  };

  /* ===================== 1. LIVE KUNDLI LOADER & USER ISOLATION ===================== */
  function loadKD() {
    try {
      const raw = localStorage.getItem('av_kundli_last');
      if (!raw) return null;
      const kd = JSON.parse(raw);
      return kd && (kd.n || kd.s) ? kd : null;
    } catch (e) { return null; }
  }

  function kundliKey(KD) {
    if (!KD) return 'anon';
    const s = KD.s || {};
    if (s.owner) return 'k_' + s.owner;
    return 'k_' + [KD.n || '', KD.d || '', KD.t || '', KD.p || ''].join('|').replace(/\s+/g, '_').slice(0, 80);
  }

  function clearUserData() {
    try { localStorage.removeItem('av_kundli_last'); } catch (e) { }
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith('av_sid_h_')) sessionStorage.removeItem(k);
      }
    } catch (e) { }
  }

  function loadHistory(key) {
    try {
      const raw = sessionStorage.getItem('av_sid_h_' + key);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(-6) : [];
    } catch (e) { return []; }
  }

  function saveHistory(key, hist) {
    try {
      sessionStorage.setItem('av_sid_h_' + key, JSON.stringify((hist || []).slice(-6)));
    } catch (e) { }
  }

  function listMissing(KD) {
    const miss = [];
    if (!KD) return ['जन्म विवरण (तिथि, समय, स्थान) — कुंडली अभी नहीं बनी है'];
    const S = KD.s || {};
    if (!KD.d) miss.push('जन्म तिथि');
    if (!KD.t) miss.push('जन्म समय');
    if (!KD.p) miss.push('जन्म स्थान');
    if (!S.pl || !S.pl.length) miss.push('ग्रहों की विस्तृत स्थिति (कुंडली दोबारा बनाकर अपडेट करें)');
    if (!S.vargas || !S.vargas.d9) miss.push('नवमांश (D9) वर्ग डेटा (कुंडली एक बार दोबारा बनाएं)');
    if (!S.vargas || !S.vargas.d10) miss.push('दशमांश (D10) वर्ग डेटा');
    if (!S.lk) miss.push('लाल किताब चलित/वर्षफल डेटा');
    if (!S.praty) miss.push('प्रत्यंतर दशा (यदि उपलब्ध न हो)');
    return miss;
  }

  /* ===================== 2. LIVE 9-PLANET TRANSITS ===================== */
  function liveTransits(KD, A) {
    try {
      const astro = A || global.AVAstro;
      if (!astro || !astro.planets || !astro.jdFromDate) return null;
      const now = new Date();
      const jd = astro.jdFromDate(now);
      const pls = astro.planets(jd);
      const S = (KD && KD.s) || {};
      const li = S.lagnaIdx != null ? S.lagnaIdx : SIGN_HI.indexOf(S.lagna);
      const mi = S.moonIdx != null ? S.moonIdx : SIGN_HI.indexOf(S.rashi);
      const out = { date: now.toISOString().slice(0, 10), planets: {} };
      PL_KEYS.forEach(p => {
        if (typeof pls[p] !== 'number') return;
        const si = Math.floor(((pls[p] % 360) + 360) % 360 / 30);
        const deg = +((((pls[p] % 360) + 360) % 360) % 30).toFixed(1);
        out.planets[PL_EN_TO_HI[p]] = {
          sign: SIGN_HI[si],
          si,
          deg,
          fromLagna: li >= 0 ? ((si - li + 12) % 12) + 1 : null,
          fromMoon: mi >= 0 ? ((si - mi + 12) % 12) + 1 : null
        };
      });
      return out;
    } catch (e) { return null; }
  }

  /* ===================== 3. INTENT & SYSTEM CLASSIFIER ===================== */
  const PURE_NON_KUNDLI = /^(आज|कल|aaj|kal|today|tomorrow)\b|(अगली|आने वाली|next).{0,15}(एकादशी|पूर्णिमा|अमावस्या|प्रदोष|व्रत|त्योहार|संकष्टी|चतुर्थी|नवरात्रि|शिवरात्रि)|राहुकाल|चौघड़िया|अभिजित मुहूर्त|दिशा शूल|सूर्योदय|सूर्यास्त|भद्रा कब|करवा चौथ|पूजा विधि|कथा सुना|आरती लिख|भजन लिख|सपने में|swapna|हस्तरेखा|वास्तु|vastu|पूजा घर किस दिशा/i;
  const KUNDLI_SIGNALS = /मेरी|मेरा|मेरे|मुझे|मैं|हमारी|हमारा|meri|mera|mere|mujhe|main\b|hamari|hamara|\bmy\b|mine|कुंडली|kundli|kundali|लग्न|lagna|राशि|rashi|नक्षत्र|nakshatra|महादशा|अंतर्दशा|प्रत्यंतर|विंशोत्तरी|दशा|dasha|रत्न|ratna|ratn|gemstone|इष्ट|isht|दोष|dosh|मांगलिक|manglik|कालसर्प|kalsarp|साढ़ेसाती|साढ़े साती|sadesati|ढैय्या|ढैया|dhaiya|लाल किताब|lal kitab|वर्षफल|varshphal|ऋण|rin|नौकरी|job|naukri|करियर|career|सरकारी|govt|sarkari|व्यापार|business|vyapar|विवाह|शादी|marriage|shadi|vivah|प्रेम|love|जीवनसाथी|spouse|संतान|child|santan|भाई|बहन|siblings?|brother|sister|धन|पैसा|wealth|money|आर्थिक|कर्ज|स्वास्थ्य|health|रोग|शिक्षा|पढ़ाई|education|विदेश|foreign|abroad|मकान|प्रॉपर्टी|वाहन|property|भाग्योदय|अच्छा समय|अनुकूल समय|उपाय|upay|remedy|नवमांश|दशमांश|सप्तांश|द्वादशांश|होरा|वर्ग|अष्टकवर्ग|जैमिनी|\bD[1-9]\d?\b|भाव|bhav|house|ग्रह|planet|योग|yog|yoga/i;
  const FOLLOWUP_RX = /^(नहीं|नही|nahi|nahin|nhi|और|aur|तो|toh|फिर|fir|phir|कब|kab|क्यों|kyu|kyon|कैसे|kaise|कौन[- ]?सा|kaun ?sa|क्या उपाय|kya upay|उपाय बता|इसका|उसका|इसमें|उसमें|इस समय|अगला|आगे|सरकारी|प्राइवेट|विदेश|प्रेम|व्यापार|धन|समय|what about|when|which|how|why|remedy|remedies|and\b)/i;

  function analyzeIntent(q, KD, hist, lastUsedKundli) {
    const ql = String(q || '').toLowerCase();
    const isLalKitab = /लाल ?किताब|lal ?kitab|वर्षफल|varshphal|पक्का ?घर|pakka ?ghar|सोए ?ग्रह|soye ?grah|नाबालिग ?टेवा|35 ?साला|खाना ?\d|पितृ ?ऋण|मातृ ?ऋण|स्त्री ?ऋण|स्वयं ?ऋण|दैविक ?ऋण|अजन्मा ?ऋण|संबंधी ?ऋण|बहन.?बेटी ?ऋण|जुल्म ?ऋण|ज़ुल्म ?ऋण|lal ?kitab ?rin|लाल ?किताब ?ऋण/i.test(q);
    const isPureNonK = PURE_NON_KUNDLI.test(q) && !/मेरी कुंडली|मेरा लग्न|मेरी राशि|मेरा नक्षत्र|मेरी दशा|मेरे दोष|मेरा रत्न/i.test(q);
    const isFollowUp = !!(hist && hist.length > 0 && (FOLLOWUP_RX.test(q) || (q.split(/\s+/).length <= 10 && !isPureNonK)));
    const asksForKundli = !!(!isPureNonK && (KUNDLI_SIGNALS.test(q) || (isFollowUp && lastUsedKundli)));
    const wantsKundli = !!(KD && asksForKundli);

    const topics = [];
    if (/सरकारी|sarkari|government|govt|upsc|bpsc|ias|ips|प्रशासनिक|प्रतियोगी ?परीक्षा/i.test(q)) topics.push('govt_job');
    if (/करियर|नौकरी|job|naukri|career|व्यापार|व्यवसाय|business|vyapar|पदोन्नति|प्रमोशन|ट्रांसफर|10वें?|दशम|कर्म|दशमांश|\bD10\b/i.test(q)) topics.push('career');
    if (/विवाह|शादी|marriage|shadi|vivah|जीवनसाथी|पति|पत्नी|spouse|तलाक|दांपत्य|7वें?|सप्तम|नवमांश|\bD9\b|नाड़ी दोष|भकूट|गण दोष/i.test(q)) topics.push('marriage');
    if (/प्रेम|लव|love|prem|रिलेशनशिप|relationship/i.test(q)) topics.push('love');
    if (/धन|पैसा|आर्थिक|wealth|money|finance|कर्ज|debt|लक्ष्मी|आय|बचत|निवेश|2रे|द्वितीय|11वें?|लाभ|होरा|\bD2\b/i.test(q)) topics.push('wealth');
    if (/संतान|बच्च|पुत्र|पुत्री|child|santan|गर्भ|सप्तांश|\bD7\b|5वें?|पंचम/i.test(q)) topics.push('children');
    if (/भाई|बहन|siblings?|brothers?|sisters?|तृतीय भाव|त्रितीय भाव/i.test(q)) topics.push('siblings');
    if (/स्वास्थ्य|सेहत|बीमार|रोग|health|disease|ऑपरेशन|दुर्घटना|आयु|मानसिक/i.test(q)) topics.push('health');
    if (/शिक्षा|पढ़ाई|education|study|विदेश|foreign|abroad|\bPR\b|वीज़ा|visa|12वें?/i.test(q)) topics.push('education_foreign');
    if (/मकान|घर कब|ज़मीन|जमीन|प्रॉपर्टी|property|वाहन|गाड़ी|vehicle|4थे|चतुर्थ/i.test(q)) topics.push('property');
    if (/मांगलिक|मंगली|manglik|मंगल दोष/i.test(q)) topics.push('manglik');
    if (/कालसर्प|kalsarp|kaalsarp/i.test(q)) topics.push('kalsarp');
    if (/दोष|dosh|पितृ|गंडमूल|केमद्रुम|ग्रहण|चांडाल|अंगारक|विष ?योग|ऋण|rin/i.test(q)) topics.push('dosha');
    if (/साढ़े ?साती|साढ़ेसाती|sadesati|ढैय्या|ढैया|dhaiya|गोचर|gochar|transit/i.test(q)) topics.push('transit');
    if (hasWord(q, 'दशा|महादशा|अंतर्दशा|प्रत्यंतर|विंशोत्तरी|dasha|mahadasha|antardasha|pratyantar') || /महादशा|अंतर्दशा|प्रत्यंतर|विंशोत्तरी|दशा क्रम|दशा विश्लेषण/i.test(q)) topics.push('dasha');
    if (/रत्न|ratna|ratn|gemstone|नीलम|पुखराज|माणिक्य|मोती|मूंगा|पन्ना|हीरा|गोमेद|लहसुनिया|अंगूठी/i.test(q)) topics.push('ratna');
    if (/उपाय|upay|remedy|remedies|टोटक|शांति|शान्ति|मंत्र|इष्ट/i.test(q)) topics.push('remedy');
    if (/नवमांश|दशमांश|सप्तांश|द्वादशांश|होरा|वर्ग|अष्टकवर्ग|जैमिनी|\bD(?:2|3|4|7|9|10|12|16|24|30|60)\b/i.test(q)) topics.push('varga');
    if (/संपूर्ण|सारांश|व्यक्तित्व|स्वभाव|भाग्योदय|अच्छा समय|अनुकूल समय|परेशान|चुनौत|अवसर|मजबूत ग्रह|कमजोर ग्रह/i.test(q)) topics.push('overview');

    const system = isLalKitab ? 'lalkitab' : 'vedic';
    // Check if query asks for an unavailable divisional chart (e.g., D12, D16, D24, D30, D60)
    const uvMap = [
      [/द्वादशांश|\bD12\b/i, 'द्वादशांश (D12)'],
      [/षोडशांश|\bD16\b/i, 'षोडशांश (D16)'],
      [/चतुर्थांश|\bD4\b/i, 'चतुर्थांश (D4)'],
      [/द्रेष्काण|\bD3\b/i, 'द्रेष्काण (D3)'],
      [/विंशांश|\bD20\b/i, 'विंशांश (D20)'],
      [/चतुर्विंशांश|\bD24\b/i, 'चतुर्विंशांश (D24)'],
      [/सप्तविंशांश|\bD27\b/i, 'सप्तविंशांश (D27)'],
      [/त्रिंशांश|\bD30\b/i, 'त्रिंशांश (D30)'],
      [/खवेदांश|\bD40\b/i, 'खवेदांश (D40)'],
      [/अक्षवेदांश|\bD45\b/i, 'अक्षवेदांश (D45)'],
      [/षष्ट्यांश|\bD60\b/i, 'षष्ट्यांश (D60)']
    ];
    const uvHit = uvMap.find(([re]) => re.test(q));

    return {
      system,
      isLalKitab,
      isPureNonK,
      isFollowUp,
      asksForKundli,
      wantsKundli,
      topics,
      unavailableVarga: uvHit ? uvHit[1] : null,
      isDetailedAnalysis: topics.some(t => ['career', 'govt_job', 'marriage', 'love', 'wealth', 'children', 'health', 'education_foreign', 'property', 'overview', 'varga'].includes(t))
        || /विश्लेषण|संपूर्ण|कब होगा|कब होगी|कब लगेगी|क्यों|कैसे|अनुकूल|संभावित समय|भविष्य|योग हैं|संभावना|कारण|सारांश/i.test(q)
    };
  }

  /* ===================== 4. VERIFIED QUICK-BUTTON & FACTUAL HANDLERS ===================== */
  function kIdx(arr, name) {
    if (!name) return -1;
    const i = arr.indexOf(name);
    if (i >= 0) return i;
    if (global.AVQ && global.AVQ.sk) {
      const sk = global.AVQ.sk(name);
      return arr.findIndex(x => global.AVQ.sk(x) === sk);
    }
    return -1;
  }

  // Exact factual lookup ONLY for pure factual quick-questions (never hijacks analytical buttons!)
  function exactFactAnswer(q, KD, A) {
    if (!KD) return null;
    const S = KD.s || {};
    const qClean = q.trim();
    const ni = S.nakIdx != null ? S.nakIdx : kIdx((A && A.N && A.N.NAK) || [], S.nak);
    const mi = S.moonIdx != null ? S.moonIdx : kIdx(SIGN_HI, S.rashi);
    const li = S.lagnaIdx != null ? S.lagnaIdx : kIdx(SIGN_HI, S.lagna);
    const needRe = '— पूरी जानकारी के लिए कृपया एक बार अपनी कुंडली दोबारा बनाएं।';

    // भाई-बहन की निश्चित संख्या जन्म कुंडली से विश्वसनीय रूप से तय नहीं की जा सकती।
    // भाव/भावेश के संकेत दिखाएँ, पर संख्या या लिंग की गारंटी न दें।
    if (/कितने भाई|भाइयों की संख्या|भाई बहन|भाई-बहन|siblings?|brothers?|sisters?|भाई कितने|बहन कितनी/i.test(qClean)) {
      const thirdSignIdx = li >= 0 ? (li + 2) % 12 : -1;
      const thirdLord = thirdSignIdx >= 0 ? SIGN_LORD_HI[thirdSignIdx] : '—';
      const thirdPlanets = (S.pl || []).filter(x => x.h === 3).map(x => x.hi);
      const mars = (S.pl || []).find(x => x.hi === 'मंगल');
      return `👥 <b>भाई-बहनों की निश्चित संख्या</b>\nजन्म कुंडली से भाई या बहन की exact संख्या, लिंग और जीवित/मृत अवस्था का विश्वसनीय निर्धारण नहीं किया जा सकता। कारक स्थितियाँ संकेत देती हैं, प्रमाण नहीं।`
        + `\n• <b>तृतीय भाव:</b> ${li >= 0 ? ord(3) : '—'} भाव से भाई-बहन और छोटे परिवार-संबंध देखें`
        + `\n• <b>तृतीय भावेश:</b> ${thirdLord}${thirdPlanets.length ? ` • तीसरे भाव में ग्रह: ${thirdPlanets.join(', ')}` : ''}`
        + (mars ? `\n• <b>मंगल स्थिति:</b> ${mars.s} राशि, ${ord(mars.h)} भाव${mars.r ? ' • वक्री' : ''}${mars.dg ? ' • ' + mars.dg : ''}` : '')
        + `\n• <b>निष्कर्ष:</b> संबंधों की प्रकृति, सहयोग या तनाव के संभावित संकेत मिल सकते हैं, लेकिन “कितने भाई/बहन हैं” इसका दावा वास्तविक परिवार विवरण/अनुभवी ज्योतिषी से मिलान पर ही सुरक्षित है।`;
    }

    // Guard: NEVER short-circuit analytical questions (D12, कर्ज, नाड़ी/भकूट मिलान, संपूर्ण विश्लेषण, भाव-विश्लेषण, कब/क्यों/कैसे, धन/नौकरी/विवाह/संतान के योग)
    const isAnalytical = /विश्लेषण|संपूर्ण|सारांश|कारण|संभावित समय|कब होगा|कब होगी|कब लगेगी|क्यों|कैसे बढ़ेगी|प्रभाव|भविष्य|संभावना|अनुकूल|चुनौत|अवसर|सफलता|उन्नति|पदोन्नति|प्रमोशन|ट्रांसफर|व्यापार|व्यवसाय|सरकारी|प्राइवेट|विदेश|प्रेम|जीवनसाथी|संतान|स्वास्थ्य|बीमार|शिक्षा|मकान|प्रॉपर्टी|वाहन|कर्ज|ऋण मुक्ति|नाड़ी दोष|भकूट|द्वादशांश|दशमांश|नवमांश|सप्तांश|\bD\d+\b|अष्टकवर्ग|जैमिनी|लाल किताब|वर्षफल/i.test(qClean);

    // 1a. लग्न और राशि (combined factual)
    if (!isAnalytical && /^मेरा लग्न (और|व) (चंद्र )?राशि( क्या है)?\??$|^lagna (and|aur) rashi\??$/i.test(qClean)) {
      const lLord = li >= 0 ? SIGN_LORD_HI[li] : '';
      const lp = (S.pl || []).find(x => x.hi === lLord);
      const mPl = (S.pl || []).find(x => x.p === 'Moon' || x.hi === 'चंद्र');
      return `🌅 <b>आपका लग्न:</b> ${esc(S.lagna || '—')}${S.lagnaDeg != null ? ` (${S.lagnaDeg.toFixed(1)}°, ${esc(S.lagnaNak || '')} नक्षत्र)` : ''}`
        + (lLord ? ` • लग्नेश: ${lLord}` + (lp ? ` (${lp.s}, ${ord(lp.h)} भाव)` : '') : '')
        + `\n🌙 <b>आपकी चंद्र राशि:</b> ${esc(S.rashi || '—')}${mi >= 0 ? ` • राशि स्वामी: ${SIGN_LORD_HI[mi]}` : ''}`
        + (mPl ? ` (चंद्र ${ord(mPl.h)} भाव में, ${mPl.d.toFixed(1)}°)` : '')
        + (S.sunSign ? `\n☀️ <b>सूर्य राशि (वैदिक):</b> ${esc(S.sunSign)}` : '');
    }

    // 1a. लग्न और राशि (combined factual)
    if (!isAnalytical && /^मेरा लग्न (और|व) (चंद्र )?राशि( क्या है)?\??$|^lagna (and|aur) rashi\??$/i.test(qClean)) {
      const lLord = li >= 0 ? SIGN_LORD_HI[li] : '';
      const lp = (S.pl || []).find(x => x.hi === lLord);
      const mPl = (S.pl || []).find(x => x.p === 'Moon' || x.hi === 'चंद्र');
      return `🌅 <b>आपका लग्न:</b> ${esc(S.lagna || '—')}${S.lagnaDeg != null ? ` (${S.lagnaDeg.toFixed(1)}°, ${esc(S.lagnaNak || '')} नक्षत्र)` : ''}`
        + (lLord ? ` • लग्नेश: ${lLord}` + (lp ? ` (${lp.s}, ${ord(lp.h)} भाव)` : '') : '')
        + `\n🌙 <b>आपकी चंद्र राशि:</b> ${esc(S.rashi || '—')}${mi >= 0 ? ` • राशि स्वामी: ${SIGN_LORD_HI[mi]}` : ''}`
        + (mPl ? ` (चंद्र ${ord(mPl.h)} भाव में, ${mPl.d.toFixed(1)}°)` : '')
        + (S.sunSign ? `\n☀️ <b>सूर्य राशि (वैदिक):</b> ${esc(S.sunSign)}` : '');
    }

    // 1. मेरा लग्न (pure)
    if (!isAnalytical && /^मेरा लग्न( क्या है)?\??$|^my ascendant$|^lagna kya hai\??$/i.test(qClean)) {
      const lLord = li >= 0 ? SIGN_LORD_HI[li] : '';
      const lp = (S.pl || []).find(x => x.hi === lLord);
      return `🌅 <b>आपका लग्न:</b> ${esc(S.lagna || '—')}${S.lagnaDeg != null ? ` (${S.lagnaDeg.toFixed(1)}°, ${esc(S.lagnaNak || '')} नक्षत्र)` : ''}`
        + (lLord ? `\n• <b>लग्नेश:</b> ${lLord}` + (lp ? ` — ${lp.s} राशि (${lp.d.toFixed(1)}°), ${ord(lp.h)} भाव${lp.dg ? ' • ' + lp.dg : ''}${lp.r ? ' • वक्री' : ''}${lp.c ? ' • अस्त' : ''}` : '') : '')
        + (li >= 0 ? `\n• <b>लग्न तत्व:</b> ${TATVA_HI[li % 4]}` : '');
    }

    // 2. मेरी राशि (pure)
    if (!isAnalytical && /^मेरी राशि( क्या है)?\??$|^my moon sign$|^meri rashi kya hai\??$/i.test(qClean)) {
      const mPl = (S.pl || []).find(x => x.p === 'Moon' || x.hi === 'चंद्र');
      return `🌙 <b>आपकी चंद्र राशि:</b> ${esc(S.rashi || '—')}${mi >= 0 ? ` • राशि स्वामी: ${SIGN_LORD_HI[mi]}` : ''}`
        + (mPl ? `\n• <b>चंद्र स्थिति:</b> ${mPl.s} राशि में ${mPl.d.toFixed(1)}°, ${ord(mPl.h)} भाव (${mPl.nk} नक्षत्र, ${mPl.pd} चरण)` : '')
        + (S.sunSign ? `\n• <b>सूर्य राशि (वैदिक):</b> ${esc(S.sunSign)}` : '');
    }

    // 3. मेरा नक्षत्र (pure)
    if (!isAnalytical && /^मेरा (जन्म )?नक्षत्र( कौन सा है)?\??$|^my nakshatra$/i.test(qClean)) {
      return `⭐ <b>आपका जन्म नक्षत्र:</b> ${esc(S.nak || '—')}${S.pada ? `, <b>${S.pada} चरण</b>` : ''}`
        + (ni >= 0 ? `\n• <b>नक्षत्र स्वामी:</b> ${NAK_LORD_HI[ni % 9]}` : '')
        + (ni >= 0 && S.pada ? `\n• <b>नामाक्षर (इस चरण का):</b> <b>${AKS_HI[ni][S.pada - 1]}</b> (सभी चरण: ${AKS_HI[ni].join(', ')})` : '')
        + (ni >= 0 ? `\n• <b>गण / नाड़ी / योनि:</b> ${GAN_HI[ni]} गण • ${NADI_HI[ni]} नाड़ी • ${YONI_HI[ni]} योनि` : '');
    }

    // 4. नाम का अक्षर
    if (!isAnalytical && /नाम ?(का|के)? ?अक्षर|नामाक्षर|name letter|naam ka akshar/i.test(qClean)) {
      if (ni < 0) return '🔤 नाम अक्षर ' + needRe;
      return `🔤 <b>नाम का अक्षर:</b> ${S.pada ? `<b>${AKS_HI[ni][S.pada - 1]}</b> (${esc(S.nak)} नक्षत्र, ${S.pada} चरण)` : esc(S.nak)}\n• <b>नक्षत्र के चारों अक्षर:</b> ${AKS_HI[ni].join(', ')}`;
    }

    // 5. जन्म विवरण
    if (!isAnalytical && /जन्म ?तिथि.*जन्म ?समय|जन्म ?विवरण|birth details|मेरी जन्म तिथि/i.test(qClean)) {
      return `🎂 <b>जन्म विवरण (${esc(KD.n || '—')}):</b>\n• <b>जन्म तिथि:</b> ${esc(KD.d || 'उपलब्ध नहीं')}\n• <b>जन्म समय:</b> ${esc(KD.t || 'उपलब्ध नहीं')}\n• <b>जन्म स्थान:</b> ${esc(KD.p || 'उपलब्ध नहीं')}`
        + (S.g ? `\n• <b>लिंग:</b> ${S.g === 'F' ? 'स्त्री' : S.g === 'M' ? 'पुरुष' : esc(S.g)}` : '')
        + `\n• <b>लग्न / चंद्र राशि / नक्षत्र:</b> ${esc(S.lagna || '—')} लग्न • ${esc(S.rashi || '—')} राशि • ${esc(S.nak || '—')}${S.pada ? ' (' + S.pada + ' चरण)' : ''}`;
    }

    // 6. अवकहड़ा चक्र
    if (!isAnalytical && /अवकहड़ा|अवकहडा|avakhada/i.test(qClean)) {
      if (ni < 0 || mi < 0) return '📋 अवकहड़ा चक्र ' + needRe;
      return `📋 <b>अवकहड़ा चक्र (${esc(KD.n)}):</b>\n• <b>चंद्र राशि:</b> ${esc(S.rashi)} (स्वामी: ${SIGN_LORD_HI[mi]})\n• <b>जन्म नक्षत्र:</b> ${esc(S.nak)}${S.pada ? ' • ' + S.pada + ' चरण' : ''} (स्वामी: ${NAK_LORD_HI[ni % 9]})\n• <b>नामाक्षर:</b> ${S.pada ? AKS_HI[ni][S.pada - 1] : AKS_HI[ni].join(', ')}\n• <b>वर्ण:</b> ${VARNA_HI[mi % 4]} • <b>वश्य:</b> ${VASHYA_HI[mi]}\n• <b>योनि:</b> ${YONI_HI[ni]} • <b>गण:</b> ${GAN_HI[ni]} • <b>नाड़ी:</b> ${NADI_HI[ni]}\n• <b>तत्व:</b> ${TATVA_HI[mi % 4]} (लग्न तत्व: ${li >= 0 ? TATVA_HI[li % 4] : '—'})`;
    }

    // 7. गण • नाड़ी • योनि
    if (!isAnalytical && /गण.{0,8}नाड़ी|गण.{0,8}योनि|gan.*nadi/i.test(qClean)) {
      if (ni < 0) return '🔱 गण-नाड़ी-योनि ' + needRe;
      return `🔱 <b>गण, नाड़ी व योनि (${esc(S.nak)} नक्षत्र):</b>\n• <b>गण:</b> ${GAN_HI[ni]} गण\n• <b>नाड़ी:</b> ${NADI_HI[ni]} नाड़ी\n• <b>योनि:</b> ${YONI_HI[ni]} योनि`;
    }

    // 8. सभी ग्रह स्थिति (exact)
    if (!isAnalytical && /(सभी|सारे|सब)\s*ग्रहों?\s*(की|का)?\s*स्थिति|all planet|planet position/i.test(qClean)) {
      if (!S.pl || !S.pl.length) return '🪐 ग्रहों की स्थिति ' + needRe;
      let txt = `🪐 <b>लग्न कुंडली (D1) — सभी ग्रहों की स्थिति (${esc(S.lagna)} लग्न):</b>\n`
        + S.pl.map(x => `• <b>${x.hi}</b>: ${x.s} राशि (${x.d.toFixed(1)}°), ${ord(x.h)} भाव • ${x.nk} (${x.pd} चरण)${x.dg ? ' • ' + x.dg : ''}${x.r && !/राहु|केतु/.test(x.hi) ? ' • वक्री' : ''}${x.c ? ' • अस्त' : ''}`).join('\n');
      if (S.conj && S.conj.length) {
        txt += '\n\n🔗 <b>प्रमुख युतियाँ:</b> ' + S.conj.map(c => `${ord(c.h)} भाव (${c.s}): ${c.ps.join(' + ')}`).join(' • ');
      }
      if (S.lk && S.lk.cha) {
        const diff = S.pl.filter(x => S.lk.cha[x.hi] && S.lk.cha[x.hi] !== x.h).map(x => `${x.hi}: D1 ${x.h}वाँ → लाल किताब खाना ${S.lk.cha[x.hi]}`);
        if (diff.length) txt += '\n\n📕 <b>लाल किताब (KP भाव-चलित) में भिन्न खाने:</b> ' + diff.join(' • ');
      }
      return txt;
    }

    // 9. मेरे योग (ONLY pure "मेरी कुंडली में कौन से योग हैं", NEVER "धन/सरकारी नौकरी/संतान के योग"!)
    if (!isAnalytical && /^(मेरी कुंडली में कौन से योग हैं|मेरे योग|मेरी कुंडली के योग|my yogas)\??$/i.test(qClean)) {
      if (!S.yog) return '✨ योग ' + needRe;
      if (!S.yog.length) return '✨ गणना इंजन के अनुसार कुंडली में प्रमुख राजयोग/पंचमहापुरुष योग चिह्नित नहीं हुए हैं। हालांकि सामान्य शुभ फल लग्न, भाव-स्वामियों और दशा से भी मिलते हैं।';
      return `✨ <b>आपकी कुंडली के सत्यापित योग (${S.yog.length}):</b>\n\n`
        + S.yog.map((y, i) => `${i + 1}. <b>${esc(y.n)}</b> — ${esc(y.how)}\n   • फल: ${esc(y.f)}`).join('\n\n')
        + '\n\n<small>नोट: किसी भी योग का पूर्ण फल संबंधित ग्रहों के बल (D9/दृष्टि/अस्त अवस्था) और उनकी महादशा-अंतर्दशा में सक्रिय होने पर मिलता है।</small>';
    }

    // 10. अभी की दशा (exact)
    if (!isAnalytical && /^मेरी अभी कौन सी महादशा चल रही है\??$|^अभी की दशा$|^वर्तमान (महादशा|दशा)$/i.test(qClean)) {
      let txt = `⏳ <b>वर्तमान विंशोत्तरी दशा (वैदिक पद्धति):</b>\n`
        + `• <b>महादशा:</b> ${esc(S.maha)} (${S.mahaStart ? fmtIso(S.mahaStart) + ' से ' : ''}${S.mahaEndIso ? fmtIso(S.mahaEndIso) : S.mahaEnd} तक)\n`
        + `• <b>अंतर्दशा:</b> ${esc(S.antar)} (${S.antarStart ? fmtIso(S.antarStart) + ' से ' : ''}${S.antarEndIso ? fmtIso(S.antarEndIso) : esc(S.antarEnd)} तक)`;
      if (S.praty) txt += `\n• <b>प्रत्यंतर दशा:</b> ${esc(S.praty.hi)} (${fmtIso(S.praty.s)} से ${fmtIso(S.praty.e)} तक)`;
      else txt += '\n• <b>प्रत्यंतर दशा:</b> वर्तमान डेटा में उपलब्ध नहीं (कुंडली दोबारा बनाकर अपडेट करें)।';
      if (S.antars && S.antars.length) {
        const todayIso = new Date().toISOString().slice(0, 10);
        const upcoming = S.antars.filter(a => a.s > todayIso).slice(0, 2);
        if (upcoming.length) txt += '\n• <b>आगामी अंतर्दशाएँ:</b> ' + upcoming.map(a => `${a.l} (${fmtIso(a.s)} – ${fmtIso(a.e)})`).join(' • ');
      }
      if (S.lk && S.lk.d35Cur) {
        txt += `\n\n📕 <b>लाल किताब 35-साला चक्र (अलग पद्धति):</b> वर्तमान में <b>${esc(S.lk.d35Cur.p)}</b> की अवधि (${S.lk.d35Cur.y1}–${S.lk.d35Cur.y2})।`;
      }
      if (S.mahaMantra) txt += `\n\n🕉️ <b>महादशा मंत्र:</b> ${esc(S.mahaMantra)} (प्रतिदिन 108 बार)`;
      return txt;
    }

    // 11. दशा क्रम (exact)
    if (!isAnalytical && /^मेरी सभी दशा का क्रम$|^दशा क्रम$|^विंशोत्तरी महादशा क्रम$/i.test(qClean)) {
      if (!S.dl || !S.dl.length) return '📜 दशा क्रम ' + needRe;
      const todayIso = new Date().toISOString().slice(0, 10);
      const yr = new Date().getFullYear();
      let txt = '📜 <b>विंशोत्तरी महादशा क्रम (वैदिक):</b>\n' + S.dl.map(d => {
        const cur = (d.s && d.e) ? (todayIso >= d.s && todayIso < d.e) : (yr >= d.a && yr < d.b);
        const span = (d.s && d.e) ? `${fmtIso(d.s)} – ${fmtIso(d.e)}` : `${d.a} – ${d.b}`;
        return `• <b>${esc(d.l)}</b>: ${span}${cur ? ' ⬅ <b>अभी चल रही है</b>' : ''}`;
      }).join('\n');
      if (S.antars && S.antars.length) {
        txt += `\n\n🔹 <b>वर्तमान ${esc(S.maha)} महादशा के अंतर्गत अंतर्दशाएँ:</b>\n` + S.antars.map(a => {
          const cur = todayIso >= a.s && todayIso < a.e;
          return `• ${esc(a.l)}: ${fmtIso(a.s)} – ${fmtIso(a.e)}${cur ? ' ⬅ अभी' : ''}`;
        }).join('\n');
      }
      return txt;
    }

    // 12. क्या मैं मांगलिक हूँ (complete reference points + cancellation rules, NEVER dumps unrelated doshas!)
    if (!isAnalytical && /^(क्या मैं मांगलिक हूँ|क्या मैं मंगली हूँ|am i manglik)\??$/i.test(qClean)) {
      const M = S.manglik;
      const d = (S.dosh || []).find(x => /मांगलिक|मंगल दोष/.test(x.n));
      if (M) {
        const statusHead = M.st === 'yes'
          ? '🔴 <b>हाँ, कुंडली में मांगलिक दोष (मंगल दोष) बन रहा है।</b>'
          : M.st === 'mild'
            ? '🟡 <b>आंशिक / शमित मांगलिक स्थिति है (परिहार/भंग के योग उपस्थित हैं)।</b>'
            : '✅ <b>नहीं, मौजूदा गणना नियमों के अनुसार आप मांगलिक नहीं हैं।</b>';
        let txt = statusHead + '\n\n'
          + `<b>कुंडली में मंगल की वास्तविक स्थिति:</b>\n`
          + `• मंगल <b>${esc(M.marsSign)}</b> राशि में <b>${ord(M.marsH)} भाव</b> में स्थित हैं${M.marsDig ? ' (' + esc(M.marsDig) + ')' : ''}।\n`
          + `• <b>तीन संदर्भ बिंदुओं से जाँच (1, 4, 7, 8, 12 भाव नियम):</b>\n`
          + `  – लग्न से: ${ord(M.marsH)} भाव (${M.mL ? 'मांगलिक स्थान' : 'दोष नहीं'})\n`
          + `  – चंद्र से: ${ord(M.marsFromMoon)} स्थान (${M.mM ? 'मांगलिक स्थान' : 'दोष नहीं'})\n`
          + `  – शुक्र से: ${ord(M.marsFromVenus)} स्थान (${M.mV ? 'मांगलिक स्थान — गौण संदर्भ' : 'दोष नहीं'})`;
        if (M.how) txt += `\n• <b>गणना निष्कर्ष व परिहार (भंग):</b> ${esc(M.how)}`;
        if (M.st !== 'no') {
          txt += `\n\n<b>परंपरागत नियम व संतुलित विचार:</b>\n• ${esc(M.f || 'मांगलिक विचार में लग्न, चंद्र, गुरु की दृष्टि, स्वराशि/उच्च स्थिति और वर-वधू की कुंडली मिलान (दोनों मांगलिक होने पर परिहार) साथ देखा जाता है।')}`;
          if (M.u) txt += `\n\n<b>पारंपरिक उपाय:</b>\n• ${esc(M.u)}`;
        } else if (M.mV) {
          txt += '\n\n<small>नोट: लग्न व चंद्र से मांगलिक दोष नहीं है; केवल शुक्र से मंगल 1/4/7/8/12 में है जिसे परंपरा में गौण माना जाता है।</small>';
        }
        return txt;
      }
      if (d) return `🔴 <b>${d.st === 'mild' ? 'आंशिक/शमित मांगलिक दोष है' : 'हाँ, मांगलिक दोष है'}</b>\n• <b>स्थिति व परिहार:</b> ${esc(d.how)}\n• <b>उपाय:</b> ${esc(d.u)}`;
      const mars = (S.pl || []).find(x => x.p === 'Mars' || x.hi === 'मंगल');
      return `✅ <b>नहीं, मौजूदा गणना के अनुसार आप मांगलिक नहीं हैं।</b>` + (mars ? `\n• आपकी कुंडली में मंगल ${mars.s} राशि में ${ord(mars.h)} भाव में स्थित हैं।` : '');
    }

    // 12b. क्या मेरी कुंडली में कालसर्प दोष है? (pure factual check)
    if (!isAnalytical && /^(क्या (मेरी कुंडली में )?कालसर्प( दोष)? है|कालसर्प दोष है क्या|do i have kaal sarp)\??$/i.test(qClean)) {
      const KS = S.kalsarp;
      if (KS) {
        const head = KS.st === 'yes'
          ? '🔴 <b>हाँ, मौजूदा गणना के अनुसार कुंडली में कालसर्प दोष बन रहा है।</b>'
          : KS.st === 'mild'
            ? '🟡 <b>आंशिक कालसर्प योग की स्थिति बन रही है।</b>'
            : '✅ <b>नहीं, मौजूदा गणना के अनुसार आपकी कुंडली में कालसर्प दोष नहीं है।</b>';
        let txt = head + `\n• <b>राहु-केतु अक्ष:</b> राहु ${ord(KS.rahuH)} भाव में, केतु ${ord(KS.ketuH)} भाव में।`;
        if (KS.how) txt += `\n• <b>गणना विवरण:</b> ${esc(KS.how)}`;
        if (KS.st !== 'no') {
          if (KS.f) txt += `\n• <b>संभावित प्रभाव:</b> ${esc(KS.f)}`;
          if (KS.u) txt += `\n• <b>पारंपरिक उपाय:</b> ${esc(KS.u)}`;
        }
        return txt;
      }
      const d = (S.dosh || []).find(x => /कालसर्प/.test(x.n));
      return d
        ? `🔴 <b>${esc(d.n)}</b> (${d.st === 'mild' ? 'आंशिक' : 'सक्रिय'})\n• <b>स्थिति:</b> ${esc(d.how)}${d.u ? '\n• <b>उपाय:</b> ' + esc(d.u) : ''}`
        : '✅ <b>नहीं, मौजूदा गणना के अनुसार आपकी कुंडली में कालसर्प दोष नहीं है।</b>';
    }

    // 12b. क्या मेरी कुंडली में कालसर्प दोष है? (pure factual check)
    if (!isAnalytical && /^(क्या (मेरी कुंडली में )?कालसर्प( दोष)? है|कालसर्प दोष है क्या|do i have kaal sarp)\??$/i.test(qClean)) {
      const KS = S.kalsarp;
      if (KS) {
        const head = KS.st === 'yes'
          ? '🔴 <b>हाँ, मौजूदा गणना के अनुसार कुंडली में कालसर्प दोष बन रहा है।</b>'
          : KS.st === 'mild'
            ? '🟡 <b>आंशिक कालसर्प योग की स्थिति बन रही है।</b>'
            : '✅ <b>नहीं, मौजूदा गणना के अनुसार आपकी कुंडली में कालसर्प दोष नहीं है।</b>';
        let txt = head + `\n• <b>राहु-केतु अक्ष:</b> राहु ${ord(KS.rahuH)} भाव में, केतु ${ord(KS.ketuH)} भाव में।`;
        if (KS.how) txt += `\n• <b>गणना विवरण:</b> ${esc(KS.how)}`;
        if (KS.st !== 'no') {
          if (KS.f) txt += `\n• <b>संभावित प्रभाव:</b> ${esc(KS.f)}`;
          if (KS.u) txt += `\n• <b>पारंपरिक उपाय:</b> ${esc(KS.u)}`;
        }
        return txt;
      }
      const d = (S.dosh || []).find(x => /कालसर्प/.test(x.n));
      return d
        ? `🔴 <b>${esc(d.n)}</b> (${d.st === 'mild' ? 'आंशिक' : 'सक्रिय'})\n• <b>स्थिति:</b> ${esc(d.how)}${d.u ? '\n• <b>उपाय:</b> ' + esc(d.u) : ''}`
        : '✅ <b>नहीं, मौजूदा गणना के अनुसार आपकी कुंडली में कालसर्प दोष नहीं है।</b>';
    }

    // 13. मेरे दोष (strictly verified engine doshas, clearly separated by system: Vedic vs Lal Kitab!)
    if (!isAnalytical && /^(मेरी कुंडली के दोष|मेरे दोष|my doshas)\??$/i.test(qClean)) {
      const list = S.dosh || [];
      if (!list.length) return '✅ <b>गणना इंजन के अनुसार आपकी कुंडली में कोई प्रमुख दोष (मांगलिक, कालसर्प, पितृ, गंडमूल या लाल किताब ऋण) नहीं बन रहा है।</b>';
      const janan = list.filter(d => d.sys === 'janan');
      const grah = list.filter(d => d.sys === 'grah' || !d.sys);
      const lkRin = list.filter(d => d.sys === 'lalkitab');
      const fmtD = arr => arr.map((d, i) => `${i + 1}. <b>${esc(d.n)}</b>${d.st === 'mild' ? ' <i>(आंशिक / परिहार सहित)</i>' : ''}\n   • <b>कारण/स्थिति:</b> ${esc(d.how)}${d.f ? '\n   • <b>संभावित प्रभाव:</b> ' + esc(d.f) : ''}${d.u ? '\n   • <b>पारंपरिक उपाय:</b> ' + esc(d.u) : ''}${d.sh ? '\n   • <b>शान्ति समय:</b> ' + esc(d.sh) : ''}`).join('\n\n');
      const sec = [`🛡️ <b>आपकी कुंडली के सत्यापित दोष (${list.length}) — पद्धति के अनुसार:</b>`];
      if (janan.length) sec.push('<b>① जन्मकालीन (जनन) दोष — वैदिक पंचांग पद्धति:</b>\n' + fmtD(janan));
      if (grah.length) sec.push('<b>② वैदिक ग्रह दोष — पाराशरी पद्धति:</b>\n' + fmtD(grah));
      if (lkRin.length) sec.push('<b>③ लाल किताब ऋण (कर्ज़) — लाल किताब पद्धति:</b>\n' + fmtD(lkRin));
      sec.push('<small>नोट: केवल वही दोष दिखाए गए हैं जो आपकी कुंडली की वास्तविक गणना से सत्यापित हैं।</small>');
      return sec.join('\n\n');
    }

    // 14. साढ़ेसाती / ढैय्या (with exact start & end dates from sadeSati(k)!)
    if (!isAnalytical && /साढ़े ?साती|साढ़ेसाती|sadesati|ढैय्या|ढैया|dhaiya/i.test(qClean) && !/कब|प्रभाव|उपाय|विश्लेषण/i.test(qClean)) {
      const ss = S.ss;
      const tr = liveTransits(KD, A);
      const satTr = tr && tr.planets['शनि'];
      if (ss) {
        const phTxt = ss.ph === 1 ? 'साढ़ेसाती का <b>पहला चरण (उदय)</b> चल रहा है'
          : ss.ph === 2 ? 'साढ़ेसाती का <b>दूसरा चरण (शिखर)</b> चल रहा है'
            : ss.ph === 3 ? 'साढ़ेसाती का <b>तीसरा चरण (अस्त)</b> चल रहा है'
              : ss.dhaiya ? `<b>${esc(ss.dhaiya)}</b>`
                : 'अभी <b>न साढ़ेसाती है, न ढैय्या</b>';
        let txt = `🪐 <b>शनि की साढ़ेसाती / ढैय्या (${esc(S.rashi)} चंद्र राशि):</b>\n`
          + `• <b>वर्तमान शनि गोचर:</b> ${esc(satTr ? satTr.sign : ss.cur)} राशि${satTr && satTr.fromMoon ? ` (चंद्र राशि से ${ord(satTr.fromMoon)} स्थान)` : ''}\n`
          + `• <b>स्थिति:</b> ${phTxt}।`;
        if (ss.ph && (ss.start || ss.end)) txt += `\n• <b>इस साढ़ेसाती की अवधि:</b> ${esc(ss.start || '—')} से ${esc(ss.end || '—')} तक`;
        else if (!ss.ph && ss.start) txt += `\n• <b>आगामी साढ़ेसाती अवधि:</b> ${esc(ss.start)} से ${esc(ss.end || '—')} तक`;
        if (ss.ph || ss.dhaiya) txt += '\n• <b>पारंपरिक उपाय:</b> शनिवार को पीपल पर सरसों तेल का दीपक, “ॐ शं शनैश्चराय नमः” 108 बार, हनुमान चालीसा व सेवा-दान।';
        txt += '\n<a href="../tools/sadesati.html" style="color:#a8321e;font-weight:700">🪐 पूरी साढ़ेसाती अवधि देखें</a>';
        return txt;
      }
    }

    // 15. मेरा रत्न (classical methodology + risks, dual-lordship exceptions, placement warnings, enemy pairs!)
    if (!isAnalytical && /^(मेरे लिए कौन सा रत्न|मेरा रत्न|my gemstone)\??$/i.test(qClean)) {
      if (!S.main) return '💎 रत्न परामर्श ' + needRe;
      const fmtG = (g, tag) => {
        const warns = [];
        if (g.dualD && g.dualD.length) warns.push(`⚠️ विशेष अपवाद: यह ग्रह ${g.dualD.map(ord).join(', ')} (त्रिक) भाव का भी स्वामी है — बिना 3–7 दिन के परीक्षण (ट्रायल) के धारण न करें।`);
        if (g.h && [6, 8, 12].includes(g.h)) warns.push(`⚠️ स्थान सावधानी: यह ग्रह कुंडली के ${ord(g.h)} भाव में बैठा है — रत्न से पहले मंत्र/दान या योग्य परीक्षण आवश्यक है।`);
        if (g.test) warns.push(`⚠️ ${g.test}`);
        return `<b>💎 ${esc(g.g)}</b> — ${tag} (${esc(g.p)}${g.role ? ', ' + esc(g.role) : ''})\n`
          + `• <b>ज्योतिषीय आधार:</b> ${esc(g.why || 'त्रिकोण भाव का स्वामी')}${g.h ? ` (${ord(g.h)} भाव${g.dg ? ', ' + g.dg : ''}${g.c ? ', अस्त' : ''})` : ''}\n`
          + `• <b>वज़न:</b> ${g.unit === 'रत्ती' ? `${g.min}–${g.max} रत्ती (शरीर के वज़न का ~1/10)` : `${g.min}–${g.max} ${g.unit}`}\n`
          + `• <b>धातु व उंगली:</b> ${esc(g.dh)} • ${esc(g.f)}, ${esc(g.hand)}\n`
          + `• <b>दिन व समय:</b> ${esc(g.day)}, ${esc(g.paksh)} • ${esc(g.time)}\n`
          + `• <b>मंत्र:</b> ${esc(g.bij)} (108 बार) • <b>दान:</b> ${esc(g.daan)}\n`
          + `• <b>उपरत्न (विकल्प):</b> ${esc(g.ur)}`
          + (warns.length ? '\n' + warns.join('\n') : '');
      };
      let txt = `<b>💎 रत्न परामर्श — पाराशरी त्रिकोण सिद्धांत (${esc(S.lagna)} लग्न):</b>\n`
        + `<small>नियम: केवल ग्रह कमजोर होने से रत्न नहीं पहना जाता; रत्न केवल शुभ भाव (लग्न, पंचम, नवम) के स्वामी का ही विचारनीय होता है।</small>\n\n`
        + fmtG(S.main, 'मुख्य रत्न (लग्नेश)');
      (S.sup || []).forEach(g => { txt += '\n\n' + fmtG(g, 'सहायक त्रिकोण रत्न'); });
      if (S.avoid && S.avoid.length) {
        txt += `\n\n🚫 <b>वर्जित रत्न (न पहनें):</b> ${esc(S.avoid.join(', '))} — ये आपकी कुंडली के 6/8/12 भाव के स्वामी हैं; इनके लिए केवल मंत्र-जाप व दान सुरक्षित है।`;
      }
      txt += '\n\n⚠️ <b>रत्न धारण सावधानियाँ व विरोधी युग्म:</b>\n• एक साथ अधिकतम दो मित्र रत्न (पहले मुख्य, 40 दिन बाद आवश्यक हो तो सहायक)।\n• <b>एक साथ वर्जित:</b> माणिक्य-नीलम, मोती-गोमेद, पुखराज-हीरा, मूंगा-पन्ना।';
      return txt;
    }

    // 16. मेरे इष्ट देव
    if (!isAnalytical && /^(मेरे इष्ट देव कौन हैं|मेरे इष्ट देव|my ishta dev)\??$/i.test(qClean)) {
      if (!S.ishta) return '🙏 इष्ट देव ' + needRe;
      return `🙏 <b>आपके इष्ट देव (${esc(S.lagna)} लग्न):</b>\n• <b>इष्ट देव (लग्नेश आधारित):</b> ${esc(S.ishta)}\n  मंत्र: ${esc(S.ishtaM)}\n• <b>आराध्य देव (पंचमेश — पूर्व पुण्य):</b> ${esc(S.ishta5)}\n  मंत्र: ${esc(S.ishta5M)}\n• <b>विशेष दिन:</b> ${esc(S.day)} • <b>शुभ रंग:</b> ${esc(S.color)}`;
    }

    // 17. मेरे उपाय (clean separation between Vedic and Lal Kitab remedies!)
    if (!isAnalytical && /^(मेरे लिए उपाय|मेरे उपाय|my remedies)\??$/i.test(qClean)) {
      if (!S.ishta) return '🪔 उपाय ' + needRe;
      const vedicD = (S.dosh || []).filter(d => d.sys !== 'lalkitab');
      const lkD = (S.dosh || []).filter(d => d.sys === 'lalkitab');
      let txt = `🪔 <b>आपकी कुंडली के सत्यापित पारंपरिक उपाय (${esc(KD.n)}):</b>\n\n`
        + `<b>① वैदिक / पाराशरी उपाय:</b>\n`
        + `• <b>इष्ट उपासना:</b> ${esc(S.ishta)} — ${esc(S.ishtaM)}\n`
        + `• <b>वर्तमान ${esc(S.maha)} महादशा मंत्र:</b> ${esc(S.mahaMantra)} (प्रतिदिन 108 बार)`;
      vedicD.slice(0, 4).forEach(d => { txt += `\n• <b>${esc(d.n.split(' / ')[0])}:</b> ${esc(d.u)}`; });
      if (lkD.length) {
        txt += '\n\n<b>② लाल किताब ऋण उपाय (अलग पद्धति — केवल दिन के समय करें):</b>\n'
          + lkD.slice(0, 3).map(d => `• <b>${esc(d.n)}:</b> ${esc(d.u)}`).join('\n')
          + '\n<small>⚠️ लाल किताब नियम: एक समय में एक ही उपाय सूर्योदय से सूर्यास्त के बीच प्रारंभ करें और 40–43 दिन नियम न तोड़ें।</small>';
      }
      return txt;
    }

    // Single planet direct position question (only if asking purely "मेरा शनि कहाँ है" / "शनि किस भाव में है", NOT analysis!)
    if (!isAnalytical) {
      const pls = Object.keys(PL_RX).filter(k => PL_RX[k].test(qClean));
      const posQ = /कहाँ|कहां|किस भाव|किस राशि|किस घर|स्थिति|अंश|वक्री|अस्त|where is|which house/i.test(qClean);
      if (pls.length === 1 && posQ && qClean.split(/\s+/).length <= 10 && S.pl) {
        const x = S.pl.find(p => p.hi === pls[0]);
        if (x) {
          const aspInfo = S.asp && S.asp[x.hi];
          const lkH = S.lk && S.lk.cha && S.lk.cha[x.hi];
          return `🪐 <b>${x.hi} की स्थिति (${esc(KD.n)}):</b>\n`
            + `• <b>लग्न कुंडली (D1):</b> ${x.s} राशि (${x.d.toFixed(1)}°), ${ord(x.h)} भाव • ${x.nk} नक्षत्र (${x.pd} चरण)${x.dg ? ' • ' + x.dg : ''}${x.r && !/राहु|केतु/.test(x.hi) ? ' • वक्री' : ''}${x.c ? ' • अस्त' : ''}`
            + (aspInfo ? `\n• <b>दृष्टि (पाराशरी):</b> ${aspInfo.to.map(ord).join(', ')} भाव पर` + (aspInfo.on.length ? ` (${aspInfo.on.join(', ')} पर दृष्टि)` : '') : '')
            + (lkH && lkH !== x.h ? `\n• <b>लाल किताब (KP चलित):</b> खाना ${lkH}` : '');
        }
      }
    }

    return null;
  }

  // Deterministic fallback for analytical house/topic questions ONLY when AI API is offline/limit reached
  function analyticalFallback(q, KD, intent, A) {
    if (!KD || !KD.s) return null;
    const S = KD.s;
    const tr = liveTransits(KD, A);
    const hm = q.match(/(\d{1,2})\s*(वें|वे|वा|वाँ|रे|रा|थे|ले|th|st|nd|rd)?\s*(भाव|घर|bhav|house)/i);
    if (hm && S.hl && +hm[1] >= 1 && +hm[1] <= 12) {
      const h = +hm[1], info = S.hl[h - 1];
      const lordPl = (S.pl || []).find(x => x.hi === info.l);
      const aspecting = Object.keys(S.asp || {}).filter(p => (S.asp[p].to || []).includes(h));
      let txt = `🏠 <b>${ord(h)} भाव का संरचित विवरण (${esc(KD.n)}):</b>\n`
        + `• <b>राशि व स्वामी:</b> ${info.s} राशि, भावेश <b>${info.l}</b>`
        + (lordPl ? ` (भावेश ${ord(lordPl.h)} भाव में ${lordPl.s} राशि, ${lordPl.d.toFixed(1)}°${lordPl.dg ? ', ' + lordPl.dg : ''}${lordPl.c ? ', अस्त' : ''})` : '')
        + `\n• <b>बैठे ग्रह:</b> ${info.ps.length ? info.ps.join(', ') : 'कोई ग्रह नहीं (खाली भाव)'}`
        + `\n• <b>दृष्टि डालने वाले ग्रह (पाराशरी):</b> ${aspecting.length ? aspecting.join(', ') : 'कोई सीधा ग्रह दृष्टि नहीं'}`
        + `\n• <b>वर्तमान दशा:</b> ${esc(S.maha)} महादशा → ${esc(S.antar)} अंतर्दशा`
        + (S.vargas && S.vargas.d9 && h === 7 ? `\n• <b>नवमांश (D9):</b> ${S.vargas.d9.lag} लग्न` : '')
        + (S.vargas && S.vargas.d10 && h === 10 ? `\n• <b>दशमांश (D10):</b> ${S.vargas.d10.lag} लग्न, दशमेश ${S.vargas.d10.l10}` : '');
      if (tr && tr.planets['गुरु'] && tr.planets['शनि']) {
        txt += `\n• <b>प्रमुख गोचर:</b> गुरु ${tr.planets['गुरु'].sign} (${ord(tr.planets['गुरु'].fromLagna)} भाव), शनि ${tr.planets['शनि'].sign} (${ord(tr.planets['शनि'].fromLagna)} भाव)`;
      }
      return txt;
    }
    if (intent && (intent.topics || []).includes('dasha') && /फल|असर|प्रभाव|लाभ|हानि|शुभ|अशुभ|क्या होगा|घटित|परिणाम|कैसा|कैसी/i.test(q)) { const dp = dashaPhal(KD); if (dp) return dp; }
    if (intent && intent.unavailableVarga) {
      return `🔭 <b>${esc(intent.unavailableVarga)} के संबंध में सूचना:</b>\nवर्तमान कुंडली सारांश में केवल D1 (लग्न), D9 (नवमांश), D10 (दशमांश), D7 (सप्तांश) और D2 (होरा) का संरचित डेटा उपलब्ध है। ${esc(intent.unavailableVarga)} चार्ट देखने के लिए कृपया <a href="../kundli/?embed=1" style="color:#a8321e;font-weight:700">कुंडली रिपोर्ट के "सभी वर्ग कुंडलियाँ" खंड</a> को खोलें।`;
    }
    return null;
  }

  /* ===================== 5. DOMAIN-AWARE, KUNDLI-MATCHED RAG ===================== */
  function retrieveSmart(q, KB, KD, intent, tokFn, hasWFn, synMap, maxN) {
    if (!KB || !KB.length) return [];
    const n = maxN || 6;
    const S = (KD && KD.s) || {};
    const wantCats = new Set();

    if (intent && intent.wantsKundli) {
      if (intent.system === 'lalkitab') {
        wantCats.add('lalkitab'); wantCats.add('dosh');
      } else {
        wantCats.add('vedic'); wantCats.add('dosh'); wantCats.add('ratna');
        if (intent.topics.includes('remedy') || intent.topics.includes('dosha')) wantCats.add('lalkitab');
      }
    } else {
      if (/सपने|सपना|स्वप्न|swapna|शकुन/i.test(q)) wantCats.add('swapna');
      else if (/वास्तु|vastu|दिशा|रसोई|पूजा घर|बेडरूम/i.test(q)) wantCats.add('vastu');
      else if (/हस्तरेखा|हथेली|पर्वत|palm/i.test(q)) wantCats.add('hastrekha');
      else if (/गर्भ|संस्कार|garbh/i.test(q)) wantCats.add('garbh');
      else if (/मूलांक|भाग्यांक|अंक|mulank|numerology/i.test(q)) wantCats.add('ank');
      else if (/खोई|खोया|नष्ट वस्तु|lost/i.test(q)) wantCats.add('khoi');
      else if (/व्रत|एकादशी|पूर्णिमा|अमावस्या|प्रदोष|त्योहार/i.test(q)) wantCats.add('vrat');
      else if (/मुहूर्त|muhurat/i.test(q)) wantCats.add('muhurat');
      else if (/लाल किताब|टोटक|उपाय/i.test(q)) wantCats.add('lalkitab');
    }

    // Exclude Dream/Palmistry pollution on Kundli questions!
    const pool = wantCats.size
      ? KB.filter(k => wantCats.has(k.c || ''))
      : (intent && intent.wantsKundli ? KB.filter(k => k.c !== 'swapna' && k.c !== 'hastrekha') : KB);
    const searchPool = pool.length ? pool : KB;

    // Augment query tokens with active Kundli factors (planet-house / lagna / rashi / maha / dosha / LK khana)
    const extraTerms = [];
    if (intent && intent.wantsKundli && S) {
      if (S.lagna && (intent.topics.includes('overview') || /लग्न/.test(q))) extraTerms.push(S.lagna + ' लग्न');
      if (S.maha && (intent.topics.includes('dasha') || intent.isDetailedAnalysis)) extraTerms.push(S.maha + ' महादशा');
      if (intent.topics.includes('career') && S.hl && S.hl[9]) extraTerms.push('दशम भाव ' + S.hl[9].l);
      if (intent.topics.includes('marriage') && S.hl && S.hl[6]) extraTerms.push('सप्तम भाव ' + S.hl[6].l);
      if (intent.topics.includes('wealth') && S.hl && S.hl[1]) extraTerms.push('धन ' + S.hl[1].l);
      if (intent.topics.includes('ratna')) extraTerms.push('रत्न शास्त्रीय नियम विरोधी युग्म');
      if (intent.system === 'lalkitab' && S.lk) {
        extraTerms.push('लाल किताब पक्का घर वर्षफल उपाय सावधानियाँ');
        if (S.lk.rin && S.lk.rin.length) extraTerms.push(S.lk.rin.map(r => r.nm).join(' '));
      }
    }

    const combinedQ = q + ' ' + extraTerms.join(' ');
    const baseT = tokFn(combinedQ);
    const T = [...new Set(baseT.flatMap(w => [w, synMap[w]].filter(Boolean)))];
    if (!T.length) return [];

    const df = {};
    T.forEach(w => { df[w] = searchPool.filter(k => hasWFn(k.x || '', k.l || String(k.x || '').toLowerCase(), w, k)).length || 1; });

    const scored = searchPool.map(k => {
      let s = 0;
      const kx = k.x || '', kl = k.l || kx.toLowerCase();
      T.forEach(w => {
        if (hasWFn(kx, kl, w, k)) {
          s += Math.log(1 + searchPool.length / df[w]) * (hasWFn(kx.slice(0, 90), kl.slice(0, 90), w) ? 2 : 1);
        }
      });
      // Domain system boost
      if (intent && intent.system === 'lalkitab' && k.c === 'lalkitab') s *= 1.45;
      if (intent && intent.system === 'vedic' && (k.c === 'vedic' || k.c === 'dosh' || k.c === 'ratna')) s *= 1.25;
      return { k, s };
    }).filter(o => o.s > 0).sort((a, b) => b.s - a.s);

    // Direct Kundli-matched rule injection (exact Lal Kitab planet-in-khana or active Dosha rules!)
    const pinned = [];
    if (intent && intent.wantsKundli && S) {
      if (intent.system === 'lalkitab' && S.lk && S.lk.cha) {
        const keyPl = intent.topics.includes('career') ? ['शनि', 'सूर्य', 'बुध']
          : intent.topics.includes('marriage') ? ['शुक्र', 'गुरु', 'मंगल']
            : intent.topics.includes('wealth') ? ['गुरु', 'शुक्र', 'चंद्र']
              : [S.lk.kismat || 'गुरु', S.maha || 'शनि'];
        keyPl.forEach(pHi => {
          const kh = S.lk.cha[pHi];
          if (!kh) return;
          const hit = KB.find(k => k.c === 'lalkitab' && k.x.includes(`लाल किताब — ${pHi} ${kh}वें भाव`));
          if (hit && !pinned.some(x => x.k === hit)) pinned.push({ k: hit, s: 999 });
        });
      }
      if (intent.topics.includes('ratna')) {
        KB.filter(k => k.c === 'ratna' && k.t === 'रत्न शास्त्र नियम').forEach(hit => {
          if (!pinned.some(x => x.k === hit)) pinned.push({ k: hit, s: 999 });
        });
      }
      if (intent.topics.includes('manglik')) {
        const hit = KB.find(k => k.c === 'dosh' && /मांगलिक/.test(k.x));
        if (hit && !pinned.some(x => x.k === hit)) pinned.push({ k: hit, s: 999 });
      }
      if (intent.topics.includes('kalsarp')) {
        const hit = KB.find(k => k.c === 'dosh' && /कालसर्प/.test(k.x));
        if (hit && !pinned.some(x => x.k === hit)) pinned.push({ k: hit, s: 999 });
      }
    }

    const merged = [...pinned];
    for (const o of scored) {
      if (merged.length >= n) break;
      if (!merged.some(m => m.k === o.k)) merged.push(o);
    }
    return merged.slice(0, n);
  }

  /* ===================== 6. STRUCTURED KUNDLI CONTEXT & PROMPT BUILDER ===================== */
  function formatKundliPacket(KD, intent, transits) {
    if (!KD) return '';
    const S = KD.s || {};
    const L = [];
    L.push(`नाम: ${KD.n || '—'} | लिंग: ${S.g === 'F' ? 'स्त्री' : S.g === 'M' ? 'पुरुष' : 'अनिर्दिष्ट'} | जन्म: ${KD.d || '—'} ${KD.t || '—'} | स्थान: ${KD.p || '—'}`);
    L.push(`लग्न: ${S.lagna || '—'}${S.lagnaDeg != null ? ` (${S.lagnaDeg}° • ${S.lagnaNak || ''} नक्षत्र)` : ''} | चंद्र राशि: ${S.rashi || '—'} | सूर्य राशि: ${S.sunSign || '—'} | नक्षत्र: ${S.nak || '—'}${S.pada ? ` (${S.pada} चरण)` : ''}`);

    if (S.pl && S.pl.length) {
      L.push('\n[लग्न कुंडली (D1) — 9 ग्रह]:');
      S.pl.forEach(x => {
        L.push(`- ${x.hi}: ${x.s} (${x.d}°), भाव ${x.h}, ${x.nk} प.${x.pd}${x.dg ? ', ' + x.dg : ''}${x.av ? ', ' + x.av : ''}${x.r && !/राहु|केतु/.test(x.hi) ? ', वक्री' : ''}${x.c ? ', अस्त' : ''}`);
      });
    }
    if (S.hl && S.hl.length) {
      L.push('\n[12 भाव व स्वामी]: ' + S.hl.map(x => `H${x.h}:${x.s}(${x.l})${x.ps.length ? '[' + x.ps.join('+') + ']' : ''}`).join(' | '));
    }
    if (S.asp && Object.keys(S.asp).length) {
      L.push('[ग्रह दृष्टि (पाराशरी)]: ' + Object.keys(S.asp).map(p => `${p}→H${S.asp[p].to.join(',')}${S.asp[p].on.length ? '(' + S.asp[p].on.join('+') + ')' : ''}`).join(' | '));
    }
    if (S.conj && S.conj.length) {
      L.push('[युतियाँ]: ' + S.conj.map(c => `H${c.h}(${c.s}): ${c.ps.join('+')}`).join(' | '));
    }

    // Dasha (Mahadasha + Antardasha + Pratyantar + Upcoming)
    L.push(`\n[विंशोत्तरी दशा]: महादशा ${S.maha || '—'} (${S.mahaStart || '—'} से ${S.mahaEndIso || S.mahaEnd || '—'}) | अंतर्दशा ${S.antar || '—'} (${S.antarStart || '—'} से ${S.antarEndIso || S.antarEnd || '—'})`
      + (S.praty ? ` | प्रत्यंतर ${S.praty.hi} (${S.praty.s} से ${S.praty.e})` : ' | प्रत्यंतर: उपलब्ध नहीं'));
    if (S.antars && S.antars.length) {
      const todayIso = new Date().toISOString().slice(0, 10);
      const upA = S.antars.filter(a => a.e >= todayIso).slice(0, 5);
      if (upA.length) L.push('[वर्तमान/आगामी अंतर्दशा]: ' + upA.map(a => `${a.l}(${a.s}..${a.e})`).join(' | '));
    }
    if (S.dl && S.dl.length) {
      L.push('[महादशा क्रम]: ' + S.dl.map(d => `${d.l}(${d.a}-${d.b})`).join(', '));
    }

    // Live Transits & Sade Sati
    if (transits && transits.planets) {
      L.push(`\n[वर्तमान गोचर (${transits.date})]: ` + Object.keys(transits.planets).map(p => {
        const t = transits.planets[p];
        return `${p}:${t.sign}(लग्न से H${t.fromLagna}, चंद्र से H${t.fromMoon})`;
      }).join(' | '));
    }
    if (S.ss) {
      L.push(`[साढ़ेसाती/ढैय्या]: चरण=${S.ss.ph || 'नहीं'}${S.ss.dhaiya ? ', ' + S.ss.dhaiya : ''}, अवधि=${S.ss.start || '—'} से ${S.ss.end || '—'}`);
    }

    // Divisional Charts (D9, D10, D7, D2, Jaimini, SAV) — selectively prioritize by topic
    const V = S.vargas || {};
    if (V.d9) {
      const d9p = Object.keys(V.d9.pl || {}).map(p => `${p}:${V.d9.pl[p].s}(H${V.d9.pl[p].h},${V.d9.pl[p].dg}${V.d9.pl[p].vg ? ',वर्गोत्तम' : ''})`).join(' | ');
      L.push(`\n[नवमांश D9]: लग्न ${V.d9.lag}${V.d9.varg && V.d9.varg.length ? ' | वर्गोत्तम: ' + V.d9.varg.join(',') : ''} | ${d9p}`);
    }
    if (V.d10 && (intent.topics.includes('career') || intent.topics.includes('govt_job') || intent.topics.includes('varga') || intent.topics.includes('overview'))) {
      const d10p = Object.keys(V.d10.pl || {}).map(p => `${p}:${V.d10.pl[p].s}(H${V.d10.pl[p].h})`).join(' | ');
      L.push(`[दशमांश D10 (करियर)]: लग्न ${V.d10.lag}, दशमेश ${V.d10.l10} | ${d10p}`);
    }
    if (V.d7 && (intent.topics.includes('children') || intent.topics.includes('varga') || intent.topics.includes('overview'))) {
      const d7p = Object.keys(V.d7.pl || {}).map(p => `${p}:${V.d7.pl[p].s}(H${V.d7.pl[p].h})`).join(' | ');
      L.push(`[सप्तांश D7 (संतान)]: लग्न ${V.d7.lag} | ${d7p}`);
    }
    if (V.d2 && (intent.topics.includes('wealth') || intent.topics.includes('varga'))) {
      L.push(`[होरा D2 (धन)]: सूर्य होरा=[${(V.d2.sunHora || []).join(',')}] | चंद्र होरा=[${(V.d2.moonHora || []).join(',')}]`);
    }
    if (V.jaimini && V.jaimini.length) {
      L.push('[जैमिनी कारक]: ' + V.jaimini.slice(0, 7).map(r => `${r.c}=${r.p}`).join(', '));
    }
    if (V.sav && V.sav.length === 12) {
      L.push('[सर्वाष्टकवर्ग (H1..H12 बिंदु)]: ' + V.sav.map((v, i) => `H${i + 1}:${v}`).join(' '));
    }

    // Yogas, Manglik, Kaal Sarp, Doshas
    if (S.yog && S.yog.length) {
      L.push('\n[सत्यापित योग]: ' + S.yog.map(y => `${y.n} (${y.how})`).join(' | '));
    }
    if (S.manglik) {
      L.push(`[मांगलिक स्थिति]: status=${S.manglik.st}, मंगल H${S.manglik.marsH} (${S.manglik.marsSign}, ${S.manglik.marsDig}), लग्न=${S.manglik.mL}, चंद्र से H${S.manglik.marsFromMoon}(${S.manglik.mM}), शुक्र से H${S.manglik.marsFromVenus}(${S.manglik.mV}) | ${S.manglik.how}`);
    }
    if (S.kalsarp) {
      L.push(`[कालसर्प स्थिति]: status=${S.kalsarp.st} (राहु H${S.kalsarp.rahuH}, केतु H${S.kalsarp.ketuH}) | ${S.kalsarp.how}`);
    }
    if (S.dosh && S.dosh.length) {
      L.push('[सत्यापित दोष/ऋण]: ' + S.dosh.map(d => `[${d.sys || 'vedic'}] ${d.n}(${d.st}): ${d.how}`).join(' | '));
    }

    // Ratna & Ishta
    if (S.main && (intent.topics.includes('ratna') || intent.topics.includes('remedy') || intent.topics.includes('overview'))) {
      L.push(`[रत्न व इष्ट]: मुख्य=${S.main.g}(${S.main.p}, ${S.main.role}, H${S.main.h || '?'}, ${S.main.dg || ''}, dual6812=${(S.main.dualD || []).join(',') || 'नहीं'}) | सहायक=${(S.sup || []).map(g => `${g.g}(${g.p},H${g.h || '?'},dual6812=${(g.dualD || []).join(',') || 'नहीं'})`).join('; ')} | वर्जित=${(S.avoid || []).join(', ')} | इष्ट=${S.ishta}`);
    }

    // Lal Kitab structured packet
    if (S.lk) {
      const chaStr = Object.keys(S.lk.cha || {}).map(p => `${p}:खाना${S.lk.cha[p]}`).join(', ');
      const vfStr = Object.keys(S.lk.varsh || {}).map(p => `${p}:खाना${S.lk.varsh[p]}`).join(', ');
      L.push(`\n[लाल किताब पद्धति — उम्र ${S.lk.age}वाँ वर्ष]:`);
      L.push(`- KP भाव-चलित खाने: ${chaStr}`);
      L.push(`- वर्तमान वर्षफल (${S.lk.age}वाँ साल): ${vfStr}`);
      L.push(`- किस्मत का ग्रह: ${S.lk.kismat} | शुभ: ${(S.lk.shubh || []).join(',')} | अशुभ: ${(S.lk.ashubh || []).join(',')}${S.lk.nabalig ? ' | नाबालिग टेवा (उपाय खाना ' + S.lk.upKhana + ')' : ''}`);
      if (S.lk.d35Cur) L.push(`- 35-साला दशा: ${S.lk.d35Cur.p} (${S.lk.d35Cur.y1}-${S.lk.d35Cur.y2})`);
      if (S.lk.soyeP && S.lk.soyeP.length) L.push(`- सोए ग्रह: ${S.lk.soyeP.join(', ')} | सोए खाने: ${(S.lk.soyeH || []).join(', ')}`);
      if (S.lk.rin && S.lk.rin.length) L.push(`- लाल किताब ऋण: ` + S.lk.rin.map(r => `${r.nm} (${r.by.join('+')}) — उपाय: ${r.u}`).join(' | '));
      else L.push('- लाल किताब ऋण: कोई प्रमुख ऋण नहीं');
    }

    // Engine reference QA note (only as supplementary hint, NEVER as sole answer)
    if (S.qa && S.qa.length) {
      const mapId = intent.topics.includes('govt_job') ? 'govt'
        : intent.topics.includes('career') ? 'job'
          : intent.topics.includes('marriage') ? 'marriage'
            : intent.topics.includes('wealth') ? 'money'
              : intent.topics.includes('children') ? 'child'
                : intent.topics.includes('health') ? 'health'
                  : intent.topics.includes('property') ? 'home'
                    : null;
      const hint = mapId ? S.qa.find(x => x.id === mapId) : null;
      if (hint) L.push(`\n[इंजन संदर्भ नोट (${hint.q})]: ${hint.a.slice(0, 400)}`);
    }

    // Explicit missing data disclosure
    const miss = listMissing(KD);
    if (intent.unavailableVarga) miss.unshift(`${intent.unavailableVarga} वर्ग कुंडली डेटा उपलब्ध नहीं है`);
    if (miss.length) L.push(`\n[अनुपलब्ध डेटा — इन्हें अपनी ओर से न गढ़ें]: ${miss.join('; ')}`);

    return L.join('\n');
  }

  function buildSystemInstruction(intent) {
    const sysRule = intent.system === 'lalkitab'
      ? 'पद्धति प्राथमिकता: यूज़र ने लाल किताब के बारे में पूछा है — मुख्य विश्लेषण लाल किताब के खानों, वर्षफल, सोए ग्रह, 35-साला चक्र व ऋण नियमों से करें। यदि वैदिक तथ्य जोड़ें तो स्पष्ट नाम लेकर अलग लिखें।'
      : 'पद्धति प्राथमिकता: मुख्य विश्लेषण वैदिक (पाराशरी) ज्योतिष के भाव, भावेश, कारक, दृष्टि, युति, वर्ग कुंडली (D9/D10/D7/D2), विंशोत्तरी दशा व गोचर से करें। यदि लाल किताब की बात जोड़ें तो स्पष्ट "लाल किताब के अनुसार" लिखकर अलग रखें — दोनों पद्धतियों को मिलाएँ नहीं।';

    const topicGuide = intent.topics.includes('career') || intent.topics.includes('govt_job')
      ? 'करियर/नौकरी विश्लेषण: 10वाँ भाव व दशमेश, 6वाँ भाव, 2रा व 11वाँ भाव, शनि-सूर्य-बुध (सरकारी नौकरी में सूर्य-गुरु-शनि-दशम संबंध), D10 दशमांश, वर्तमान महादशा-अंतर्दशा व गोचर सबको मिलाकर संतुलित निष्कर्ष दें।'
      : intent.topics.includes('siblings')
        ? 'भाई-बहन विश्लेषण: 3रा भाव, तृतीयेश, तीसरे भाव में ग्रह, मंगल और दशा-गोचर देखें। भाई/बहन की exact संख्या, लिंग या जीवित स्थिति को कुंडली से निश्चित न बताएँ; केवल संबंध और संभावित सहयोग/विवाद के संकेत दें और परिवार विवरण को प्रमाण मानें।'
      : intent.topics.includes('marriage') || intent.topics.includes('love')
        ? 'विवाह/प्रेम विश्लेषण: 7वाँ भाव व सप्तमेश, 2रा, 11वाँ व 5वाँ भाव (प्रेम हेतु), शुक्र व गुरु (लिंग के अनुसार कारक), D9 नवमांश, मांगलिक स्थिति व परिहार, तथा दशा-गोचर सबको मिलाकर निष्कर्ष दें।'
        : intent.topics.includes('wealth')
          ? 'धन/आर्थिक विश्लेषण: 2रा, 11वाँ, 5वाँ, 9वाँ व 10वाँ भाव, उनके स्वामी, धन योग, D2 होरा, गुरु-शुक्र, और दशा-गोचर को मिलाकर विश्लेषण दें।'
          : intent.topics.includes('ratna')
            ? 'रत्न विश्लेषण: केवल ग्रह कमजोर होने पर रत्न न सुझाएँ। त्रिकोण (1/5/9) स्वामित्व, 6/8/12 स्वामित्व या स्थान के अपवाद, विरोधी रत्न युग्म और ट्रायल सावधानियाँ अवश्य समझाएँ।'
            : '';

    const structureRule = intent.wantsKundli && intent.isDetailedAnalysis
      ? 'विस्तृत उत्तर संरचना (जहाँ डेटा उपलब्ध हो):\n1. **प्रश्न का सीधा उत्तर**\n2. **कुंडली में संबंधित ग्रह और भाव**\n3. **संबंधित ज्योतिषीय नियम**\n4. **दशा और गोचर का प्रभाव**\n5. **सकारात्मक संकेत**\n6. **बाधाएं और विरोधी संकेत**\n7. **संभावित समय** (केवल उपलब्ध दशा/गोचर से)\n8. **पारंपरिक उपाय** (केवल सत्यापित/उपयुक्त)\n9. **निष्कर्ष**'
      : 'उत्तर स्पष्ट, संक्षिप्त और सीधे बिंदु पर रखें।';

    return [
      '### निर्देश: आप Astro Vikass के अनुभवी वैदिक ज्योतिष एवं लाल किताब विशेषज्ञ “सिद्धांत” हैं।',
      '1. वैदिक ज्योतिष, लाल किताब, कर्मकांड, पंचांग, मुहूर्त, तिथि, वार, नक्षत्र, योग, करण, व्रत-त्योहार, मंत्र, वास्तु, कुंडली, दशा, विवाह, संतान, भाई-बहन और अन्य ज्योतिष-संबंधी प्रश्नों का सीधा उत्तर दें। कुंडली उपलब्ध हो तो सत्यापित कुंडली तथ्यों का उपयोग करें। कुंडली उपलब्ध न हो तो लग्न, राशि, नक्षत्र, दशा या ग्रह-संख्या अपनी ओर से न गढ़ें; जन्म विवरण माँगें या स्पष्ट पारंपरिक सामान्य सिद्धांत से उत्तर दें।',
      '2. पहले "पिछली बातचीत" पढ़ें। यदि प्रश्न पिछली चर्चा का अगला सवाल (follow-up) है, तो उसी कुंडली और संदर्भ को आगे बढ़ाते हुए उत्तर दें — जन्म विवरण दोबारा न माँगें और पिछला उत्तर न दोहराएँ।',
      '3. ' + sysRule,
      topicGuide ? '4. ' + topicGuide : '4. केवल ग्रहों की सूची न दोहराएँ; अनेक ज्योतिषीय कारकों और विरोधी संकेतों की तुलना करके संतुलित कारण-सहित निष्कर्ष दें।',
      '5. गणना के तथ्यों (ग्रह/भाव/दशा) को पारंपरिक व्याख्या और संभावित संकेतों से अलग स्पष्ट करें। 100% गारंटी या डराने वाली भविष्यवाणी कभी न करें।',
      '6. ' + structureRule,
      '7. सरल, आत्मीय हिंदी में उत्तर दें (हिंदी/English/Hinglish प्रश्न समझकर)। अनावश्यक संस्कृत शब्दों से बचें या उनका सरल अर्थ लिखें। किसी किताब का नाम/पृष्ठ संख्या न लिखें और किसी दूसरे ज्योतिषी से मिलने को न कहें। गंभीर स्वास्थ्य, कानूनी या बड़े आर्थिक निर्णय में विशेषज्ञ की सलाह भी जोड़ें।',
      '8. यदि प्रश्न सामान्य धर्म/भजन/आरती/पूजा-परंपरा का हो (और कुंडली से जुड़ा न हो), तो अपनी जानकारी से पूरा, भावपूर्ण हिंदी उत्तर दें।'
    ].join('\n');
  }

  function buildContext(q, opts) {
    const { KD, hist, a, panchangFn, R, intent, A } = opts;
    const MAX_CTX = 18800; // Safe margin under appscript/Index.html.txt's 20,000-char limit!
    const parts = [];
    parts.push(buildSystemInstruction(intent));

    if (hist && hist.length) {
      const hTxt = hist.slice(-5).map(h => `यूज़र: ${h[0]}\nसिद्धांत: ${String(h[1] || '').slice(0, 500)}`).join('\n');
      parts.push('### पिछली बातचीत (पुरानी से नई):\n' + hTxt);
    }

    if (intent.wantsKundli && KD) {
      const tr = liveTransits(KD, A);
      const pkt = formatKundliPacket(KD, intent, tr);
      parts.push(`### यजमान की सत्यापित कुंडली (${KD.n || '—'}):\n` + pkt);
    } else if (intent.asksForKundli && !KD) {
      parts.push('### कुंडली डेटा स्थिति: अभी यजमान का कुंडली डेटा उपलब्ध नहीं है। जन्म तिथि, जन्म समय और जन्म स्थान के बिना कोई ग्रह स्थिति, भाव, दशा या दोष अपनी ओर से न गढ़ें — पहले कुंडली बनाने या जन्म विवरण देने को कहें।');
    } else if (!intent.wantsKundli && panchangFn) {
      const P = panchangFn();
      if (P) parts.push('### ' + P);
    }

    if (a && a.h) {
      const cleanA = String(a.h).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').slice(0, 2600);
      parts.push('### सिस्टम की गणना से सीधे तथ्य:\n' + cleanA);
    }

    let ctx = parts.join('\n\n') + '\n\n';
    // Append RAG chunks within remaining strict budget
    if (R && R.length) {
      const kbHead = '### ज्ञान भंडार (संबंधित नियम व संदर्भ):\n';
      let rem = MAX_CTX - ctx.length - kbHead.length;
      if (rem > 250) {
        const kbLines = [];
        for (const o of R) {
          const line = `[${o.k.t}] ${String(o.k.x || '').slice(0, 750)}`;
          if (line.length + 2 > rem) break;
          kbLines.push(line);
          rem -= (line.length + 2);
        }
        if (kbLines.length) ctx += kbHead + kbLines.join('\n\n');
      }
    }
    return ctx.slice(0, MAX_CTX);
  }

  /* ===================== EXPORT ===================== */

  /* ===================== दशा-अंतर्दशा फलादेश (सत्यापित कुंडली-तथ्यों से, AI के बिना भी) ===================== */
  const HTH = ['', 'स्वयं, स्वास्थ्य और व्यक्तित्व', 'धन, परिवार और वाणी', 'पराक्रम, भाई-बहन, प्रयास और छोटी यात्राएँ', 'घर, माता, वाहन और मानसिक सुख', 'संतान, शिक्षा और बुद्धि', 'नौकरी-सेवा, ऋण, प्रतिस्पर्धा और स्वास्थ्य', 'विवाह, जीवनसाथी और साझेदारी', 'अचानक बदलाव, गूढ़ विषय और पैतृक/ससुराल पक्ष', 'भाग्य, धर्म, पिता-गुरु और लंबी यात्राएँ', 'करियर, कर्म और मान-प्रतिष्ठा', 'आय-लाभ, मित्र और इच्छा-पूर्ति', 'खर्च, विदेश, एकांत और नींद'];
  const DHL = { सूर्य: 'आत्मविश्वास, मान-सम्मान और अधिकार का समय; सरकारी/प्रशासनिक कार्य और पिता-पक्ष के विषय सक्रिय रहते हैं।', चंद्र: 'मन, परिवार, माता और घर-संपत्ति पर केंद्रित समय; भावनाएँ संवेदनशील रहती हैं, यात्रा और जन-संपर्क से लाभ।', मंगल: 'ऊर्जा, साहस और पुरुषार्थ का समय; ज़मीन-जायदाद, तकनीकी और प्रतियोगी कार्यों में गति।', राहु: 'तेज़ बदलाव, महत्वाकांक्षा और विदेश/नई तकनीक के अवसरों का समय; बीच-बीच में भ्रम या अनिश्चितता भी।', गुरु: 'ज्ञान, शिक्षा, धर्म, संतान और सम्मान का समय; आर्थिक व पारिवारिक विस्तार।', शनि: 'परिश्रम, अनुशासन और ज़िम्मेदारी का समय; सफलता देर से पर ठोस मिलती है।', बुध: 'बुद्धि, व्यापार, संवाद, शिक्षा और कौशल का समय; लेखन, लेखा और तकनीक में लाभ।', केतु: 'आध्यात्मिकता, अंतर्मुखता और वैराग्य की ओर झुकाव का समय; पुरानी उलझनों से मुक्ति।', शुक्र: 'सुख, सुविधा, कला, वाहन, दांपत्य और आर्थिक उन्नति का समय।' };
  const DHC = { सूर्य: 'अहंकार, जल्दबाज़ी, पिता/अधिकारियों से मतभेद और नेत्र-हृदय-पित्त संबंधी ध्यान', चंद्र: 'मन की अस्थिरता, अति-भावुकता और नींद/कफ संबंधी ध्यान', मंगल: 'क्रोध, जोखिम, वाहन-चोट और भूमि/भाइयों से विवाद का ध्यान', राहु: 'भ्रम, अधूरी जानकारी पर भरोसा, जल्दबाज़ी के निर्णय और धोखे से सावधानी', गुरु: 'अति-आत्मविश्वास, आलस्य, वज़न/मधुमेह जैसी जीवनशैली पर ध्यान', शनि: 'थकान, देरी, अकेलापन और जोड़ों/वात संबंधी ध्यान', बुध: 'अधिक चिंता, बातों में उलझाव और त्वचा-नसों संबंधी ध्यान', केतु: 'अनमनापन, अकारण भय और अचानक रुकावटों का ध्यान', शुक्र: 'भोग-विलास में अति, खर्च और संबंधों में अहंकार का ध्यान' };
  const FR = { सूर्य: { f: ['चंद्र', 'मंगल', 'गुरु'], e: ['शुक्र', 'शनि', 'राहु'] }, चंद्र: { f: ['सूर्य', 'बुध'], e: [] }, मंगल: { f: ['सूर्य', 'चंद्र', 'गुरु'], e: ['बुध'] }, बुध: { f: ['सूर्य', 'शुक्र'], e: ['चंद्र'] }, गुरु: { f: ['सूर्य', 'चंद्र', 'मंगल'], e: ['बुध', 'शुक्र'] }, शुक्र: { f: ['बुध', 'शनि'], e: ['सूर्य', 'चंद्र'] }, शनि: { f: ['बुध', 'शुक्र'], e: ['सूर्य', 'चंद्र', 'मंगल'] }, राहु: { f: ['शनि', 'बुध', 'शुक्र'], e: ['सूर्य', 'चंद्र', 'मंगल'] }, केतु: { f: ['मंगल', 'शनि'], e: ['सूर्य', 'चंद्र'] } };
  function pStat(S, name) {
    const x = (S.pl || []).find(y => y.hi === name); if (!x) return null;
    const lords = (S.hl || []).filter(z => z.l === name).map(z => z.h);
    let sc = 0;
    lords.forEach(h => { sc += [1, 5, 9].includes(h) ? 2 : [4, 7, 10].includes(h) ? 1 : [2, 11].includes(h) ? 0.5 : h === 3 ? -0.5 : h === 8 ? -2 : -1.5; });
    sc += [1, 2, 4, 5, 7, 9, 10, 11].includes(x.h) ? 1 : x.h === 3 ? 0 : -1;
    const dg = x.dg || ''; sc += /उच्च|स्वराशि/.test(dg) ? 1.5 : /मित्र/.test(dg) ? 0.5 : /नीच/.test(dg) ? -1.5 : /शत्रु/.test(dg) ? -0.5 : 0;
    if (x.c) sc -= 1;
    return { x, lords, sc, g: sc >= 3 ? 'अनुकूल' : sc >= 1 ? 'मिश्रित, शुभ की ओर' : sc > -1 ? 'मिश्रित' : 'सावधानी वाला' };
  }
  function dEntry(S, name, lab) {
    const st = pStat(S, name); if (!st) return `<b>${lab} — ${esc(name)}:</b> ${esc(DHL[name] || '')}`;
    const x = st.x, good = [], care = [];
    st.lords.forEach(h => { if ([1, 2, 4, 5, 7, 9, 10, 11].includes(h)) good.push(HTH[h]); if ([6, 8, 12].includes(h)) care.push(HTH[h]); });
    if ([1, 2, 4, 5, 7, 9, 10, 11].includes(x.h) && !good.includes(HTH[x.h])) good.push(HTH[x.h]);
    if ([6, 8, 12].includes(x.h) && !care.includes(HTH[x.h])) care.push(HTH[x.h]);
    let t = `<b>${lab} — ${esc(name)}</b> (${esc(st.g)})\n• ${esc(name)} आपकी कुंडली में <b>${x.h} भाव</b> (${esc(x.s)} राशि${x.dg ? ', ' + esc(x.dg) : ''}${x.c ? ', अस्त' : ''}${x.r ? ', वक्री' : ''})`
      + (st.lords.length ? ` में हैं और ${st.lords.map(h => h + 'वें').join(', ')} भाव के स्वामी हैं।` : ' में हैं; ये छाया-ग्रह हैं, भाव के स्वामी नहीं — फल बैठे भाव और संबंधी ग्रह से तय होता है।')
      + `\n• <b>स्वभाव:</b> ${esc(DHL[name] || '')}`
      + `\n• <b>${x.h} भाव में होने से:</b> ${esc(HTH[x.h])} से जुड़े विषय विशेष सक्रिय रहेंगे।`;
    if (good.length) t += `\n• <b>लाभ/अनुकूल पक्ष:</b> ${esc(good.slice(0, 3).join('; '))}`;
    if (care.length || DHC[name]) t += `\n• <b>सावधानी/हानि का पक्ष:</b> ${esc(care.length ? care.slice(0, 2).join('; ') + ' से जुड़े विषयों में उतार-चढ़ाव, रुकावट या अधिक खर्च संभव। ' : '')}${esc(DHC[name] || '')}।`;
    return t;
  }
  function dashaPhal(KD) {
    const S = KD && KD.s; if (!S || !S.maha) return null;
    const mS = pStat(S, S.maha), aS = pStat(S, S.antar);
    let t = `⏳ <b>${esc(KD.n || 'आपकी')} — वर्तमान दशा-अंतर्दशा का फलादेश</b>\n`
      + `<b>${esc(S.maha)} महादशा</b> (${S.mahaStart ? fmtIso(S.mahaStart) + ' से ' : ''}${S.mahaEndIso ? fmtIso(S.mahaEndIso) : ''}) → <b>${esc(S.antar)} अंतर्दशा</b> (${S.antarStart ? fmtIso(S.antarStart) + ' से ' : ''}${S.antarEndIso ? fmtIso(S.antarEndIso) : ''})`
      + (S.praty ? ` → ${esc(S.praty.hi)} प्रत्यंतर (${fmtIso(S.praty.s)} से ${fmtIso(S.praty.e)})` : '') + '\n\n';
    t += '🔸 ' + dEntry(S, S.maha, 'महादशा') + '\n\n🔸 ' + dEntry(S, S.antar, 'अंतर्दशा');
    const f = FR[S.maha] || { f: [], e: [] }, rel = f.f.includes(S.antar) ? 'मित्र' : f.e.includes(S.antar) ? 'शत्रु' : S.maha === S.antar ? 'एक ही' : 'सम';
    let mix = `\n\n🔹 <b>दोनों का मेल:</b> ${esc(S.maha)} और ${esc(S.antar)} परस्पर <b>${rel}</b> भाव के ग्रह हैं`;
    if (mS && aS) { const d = (aS.x.h - mS.x.h + 12) % 12 + 1, tot = mS.sc + aS.sc; mix += [6, 8, 12].includes(d) ? `, और दोनों एक-दूसरे से ${d}वें स्थान पर हैं — इसलिए तालमेल में थोड़ी खींचतान/देरी संभव।` : `, और दोनों एक-दूसरे से ${d}वें स्थान पर हैं — तालमेल सहज रहता है।`; mix += ` कुल मिलाकर यह समय <b>${tot >= 3.5 ? 'अनुकूल' : tot >= 0 ? 'मिश्रित (मेहनत से अच्छा)' : 'सावधानी से चलने वाला'}</b> दिखता है।`; } else mix += '।';
    t += mix;
    const up = (S.antars || []).filter(a => a.s > (S.antarStart || '')).slice(0, 2);
    if (up.length) t += '\n\n📅 <b>आगे की अंतर्दशाएँ:</b>\n' + up.map(a => `• <b>${esc(a.l)}</b> (${fmtIso(a.s)} से ${fmtIso(a.e)}): ${esc(DHL[a.l] || '')}`).join('\n');
    t += '\n\n<small>यह परंपरागत नियमों (भावेश, बैठा भाव, राशि-बल, मित्रता) से आपकी कुंडली देखकर बना सामान्य मार्गदर्शन है। असल फल गोचर, कर्म और पूरी कुंडली पर निर्भर है; महत्वपूर्ण निर्णय अनुभवी ज्योतिषी से मिलाकर लें।</small>';
    return t;
  }
  function overview(KD) {
    const S = KD && KD.s; if (!S) return null;
    let t = `🪔 <b>${esc(KD.n || 'आपकी')} की कुंडली — संक्षिप्त सार</b>\n• <b>लग्न:</b> ${esc(S.lagna)} • <b>चंद्र राशि:</b> ${esc(S.rashi)} • <b>नक्षत्र:</b> ${esc(S.nak)}\n• <b>वर्तमान दशा:</b> ${esc(S.maha)} महादशा → ${esc(S.antar)} अंतर्दशा`;
    if (S.yog && S.yog.length) t += '\n• <b>प्रमुख योग:</b> ' + S.yog.slice(0, 4).map(y => esc(y.n)).join(', ');
    if (S.dosh && S.dosh.length) t += '\n• <b>दोष-संकेत:</b> ' + S.dosh.slice(0, 5).map(d => esc(d.n)).join(', ');
    if (S.ss && S.ss.ph) t += '\n• <b>साढ़ेसाती/ढैया:</b> ' + esc(S.ss.ph);
    t += '\n\nआप ऐसे पूछ सकते हैं: “मेरी दशा-अंतर्दशा का फलादेश”, “मेरा करियर कैसा रहेगा”, “मेरा विवाह कब होगा”, “मेरे दोष और उपाय”।';
    return t;
  }

  global.SiddhantBrain = {
    loadKD,
    kundliKey,
    clearUserData,
    loadHistory,
    saveHistory,
    listMissing,
    liveTransits,
    analyzeIntent,
    exactFactAnswer,
    analyticalFallback,
    dashaPhal,
    overview,
    retrieveSmart,
    formatKundliPacket,
    buildContext,
    hasWord
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.SiddhantBrain;
  }
})(typeof window !== 'undefined' ? window : globalThis);
