#!/usr/bin/env node
/* दैनिक AI राशिफल — असली गोचर-तथ्यों (tools/lib/astro.js + rfacts.js) से 12 राशियों का राशिफल लिखकर
   data/rashifal/YYYY-MM-DD.json में रखता है। चाबी: GitHub Secret GEMINI_API_KEY (कोड में कभी नहीं)। बाद में Claude चाहिए तो RASHIFAL_PROVIDER=claude व ANTHROPIC_API_KEY।
   उपयोग: node scripts/rashifal_ai.js [YYYY-MM-DD ...]   (बिना तारीख = आज व कल, IST) */
const fs = require('fs'), path = require('path');
global.window = global;
global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, documentElement: {}, createElement() { return { style: {} }; }, readyState: 'complete' };
global.localStorage = { getItem() { return null; }, setItem() {} };
require('../tools/lib/astro.js');
const RF = require('../tools/lib/rfacts.js'), A = global.AVAstro;
const PROV = process.env.RASHIFAL_PROVIDER || 'gemini', MODEL = process.env.RASHIFAL_MODEL || (PROV === 'claude' ? 'claude-haiku-5-5' : 'gemini-3.5-flash-lite'), KEY = PROV === 'claude' ? process.env.ANTHROPIC_API_KEY : process.env.GEMINI_API_KEY, OUT = path.join(__dirname, '..', 'data', 'rashifal');
const ist = off => { const d = new Date(Date.now() + 5.5 * 3600e3 + off * 864e5); return d.toISOString().slice(0, 10); };
const dates = process.argv.slice(2).length ? process.argv.slice(2) : [ist(0), ist(1)];

function factsFor(ds) {
  const [y, m, d] = ds.split('-').map(Number), dt = new Date(y, m - 1, d, 12);
  return RF.SG.map((_, R) => { const F = RF.facts(A, dt, R); return { राशि: F.rashi, i: R, वार: F.vaar, चंद्र_भाव: F.mh, तिथि: F.tithi, नक्षत्र: F.nak, संकेत: RF.lines(F).map(l => l.t.replace(/<[^>]+>/g, '')), वक्री: F.retro.map(p => RF.PN[p]) }; });
}
function panFacts(ds) {
  const [y, m, d] = ds.split('-').map(Number), K = { lat: 25.3176, lon: 82.9739, tz: 5.5 }, I = A.dayInfo(y, m, d, K), lm = A.lunarMonth(I.jdRise), MI = A.maasOf(lm.maas, I.tithi, lm.adhik);
  const t = I.tithi, sp = [];
  if (t === 11 || t === 26) sp.push('एकादशी'); if (t === 15) sp.push('पूर्णिमा'); if (t === 30) sp.push('अमावस्या'); if (t === 13 || t === 28) sp.push('प्रदोष'); if (t === 4 || t === 19) sp.push('चतुर्थी'); if (t === 8 || t === 23) sp.push('अष्टमी');
  const p0 = A.planets(I.jdRise), p1 = A.planets(I.jdRise + 1); if (Math.floor(p0.Sun / 30) !== Math.floor(p1.Sun / 30)) sp.push('सूर्य का राशि-परिवर्तन (संक्रांति): ' + RF.SG[Math.floor(p1.Sun / 30)]);
  return { तारीख: ds, वार: RF.VAAR ? RF.VAAR[new Date(y, m - 1, d).getDay()] : '', मास: MI.name + ' (' + MI.sys + ')', पक्ष: MI.paksha, तिथि: A.tithiName(t), नक्षत्र: A.N.NAK[I.nak], विशेष: sp };
}
const PROMPT = ds => `तुम एक अनुभवी वैदिक ज्योतिषी व शुभ-संदेश लेखक हो। नीचे ${ds} का पंचांग व 12 राशियों के असली गोचर-तथ्य (गणना से निकले) दिए हैं।
कार्य: (क) आज के पंचांग के अनुसार पोस्टर-बैनर का शीर्षक व उप-शीर्षक, (ख) हर राशि का दैनिक राशिफल।
नियम:
- केवल दिए गए तथ्यों पर आधारित लिखो; कोई ग्रह-स्थिति अपनी ओर से मत गढ़ो। हर राशि का पाठ दूसरी राशियों से सचमुच अलग हो, शब्द बदलकर दोहराव नहीं।
- बैनर: "विशेष" सूची में कुछ हो (एकादशी, पूर्णिमा, संक्रांति आदि) तो शीर्षक उसी पर आधारित शुभकामना हो। किसी पर्व का नाम तभी लिखो जब मास+पक्ष+तिथि से वह पूरी तरह निश्चित व प्रसिद्ध हो; जरा भी शंका हो तो पर्व का नाम मत लिखो, तिथि/नक्षत्र पर शुभ संदेश दो। सामान्य दिन में शीर्षक "आज का राशिफल" ही रखो।
- भाषा सरल, सौम्य व सकारात्मक; डर/अनिष्ट की भविष्यवाणी, मृत्यु, तलाक, बीमारी की पक्की घोषणा, निवेश/दवा की सलाह नहीं।
- कोई मंत्र/श्लोक मत लिखो। किसी किताब का नाम मत लिखो।
- उत्तर केवल एक मान्य JSON-वस्तु:
{"banner":{"title":"3-6 शब्द","sub":"8-14 शब्दों का शुभ संदेश","occasion":"विशेष हो तो नाम, वरना खाली"},"signs":[12 वस्तुएँ, i=0..11 क्रम में]}
हर sign: {"i":0-11,"headline":"8-12 शब्द","summary":"3-4 वाक्य","love":"1-2 वाक्य","career":"1-2 वाक्य","money":"1-2 वाक्य","health":"1-2 वाक्य","tip":"आज का एक व्यावहारिक सुझाव","poster_career":"पोस्टर हेतु करियर/धन की एक छोटी पंक्ति (8-11 शब्द)","poster_love":"पोस्टर हेतु प्रेम/परिवार की एक छोटी पंक्ति (8-11 शब्द)","score":{"love":1-5,"career":1-5,"money":1-5,"health":1-5}}

पंचांग: ${JSON.stringify(panFacts(ds))}
राशि-तथ्य:
${JSON.stringify(factsFor(ds))}`;

let USED = MODEL;
async function gen(ds) {
  const f = path.join(OUT, ds + '.json');
  if (fs.existsSync(f)) { let ok = false; try { ok = !!JSON.parse(fs.readFileSync(f, 'utf8')).banner; } catch (e) { } if (ok) { console.log('मौजूद:', ds); return; } }
  let txt;
  if (PROV === 'claude') {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: PROMPT(ds) }] }) });
    if (!r.ok) throw new Error('API ' + r.status + ' ' + (await r.text()).slice(0, 200));
    txt = ((await r.json()).content || []).map(c => c.text || '').join('');
  } else {
    const tryM = [MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'].filter((m, i, r) => r.indexOf(m) === i); let err = '';
    for (const mdl of tryM) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: PROMPT(ds) }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.8, maxOutputTokens: 16000 } }) });
      if (r.ok) { txt = (((await r.json()).candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join(''); USED = mdl; break; }
      err = mdl + ' ' + r.status + ' ' + (await r.text()).slice(0, 200); if (r.status !== 404) break;
    }
    if (!txt) throw new Error('Gemini ' + err);
  }
  const o = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)), arr = o.signs;
  if (!Array.isArray(arr) || arr.length !== 12 || arr.some((x, i) => x.i !== i || !x.summary || !x.poster_career || !x.poster_love)) throw new Error('अमान्य JSON');
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ date: ds, model: USED, banner: o.banner || null, signs: arr }));
  console.log('बना:', ds);
}
(async () => {
  if (!KEY) { console.log('API-चाबी (GEMINI_API_KEY) नहीं मिली — छोड़ा'); return; }
  let bad = 0; for (const ds of dates) { try { await gen(ds); } catch (e) { bad++; console.error(ds, e.message); } }
  const old = Date.now() - 20 * 864e5; fs.existsSync(OUT) && fs.readdirSync(OUT).forEach(n => { const t = Date.parse(n.slice(0, 10)); if (t && t < old) fs.unlinkSync(path.join(OUT, n)); });
  if (bad) process.exit(1);
})();
