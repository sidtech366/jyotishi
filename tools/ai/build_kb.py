"""ज्ञान भंडार (kb.json) — टूल्स और कुंडली इंजन के सार्वजनिक डेटा से सीधे।
चलाएं:
  • पूरा बिल्ड (Playwright + 8765 सर्वर): python3 tools/ai/build_kb.py
  • केवल वैदिक/लाल किताब नियम जोड़ना व श्रेणी-टैग अपडेट: python3 tools/ai/build_kb.py --enrich-astro
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

CAT_MAP = {
    'स्वप्न फल': 'swapna', 'शकुन शास्त्र': 'swapna',
    'लाल किताब ग्रह-भाव फल': 'lalkitab', 'लाल किताब टोटके': 'lalkitab', 'लाल किताब सिद्धांत': 'lalkitab',
    'सम्पूर्ण दोष विचार': 'dosh',
    'रत्न सुझाव': 'ratna', 'रत्न शास्त्र नियम': 'ratna',
    'वैदिक ज्योतिष नियम': 'vedic',
    'वास्तु दिशा कंपास': 'vastu', 'व्रत निर्णय': 'vrat', 'शुभ मुहूर्त': 'muhurat',
    'हस्त रेखा / हस्तरेखा स्कैन': 'hastrekha', 'सर्वदेव ध्यानमन्त्र': 'puja',
    'षोडशोपचार पूजन एवं हवन': 'puja', 'आरती संग्रह': 'puja',
    'गर्भ संस्कार': 'garbh', 'अंक ज्योतिष': 'ank', 'खोई वस्तु विचार': 'khoi'
}

def cat_of(title, path=''):
    if title in CAT_MAP:
        return CAT_MAP[title]
    if 'lalkitab' in path or 'लाल किताब' in title: return 'lalkitab'
    if 'dosh' in path or 'दोष' in title: return 'dosh'
    if 'ratna' in path or 'रत्न' in title: return 'ratna'
    if 'vastu' in path or 'वास्तु' in title: return 'vastu'
    if 'vrat' in path or 'व्रत' in title: return 'vrat'
    if 'muhurat' in path or 'मुहूर्त' in title: return 'muhurat'
    if 'swapna' in path or 'स्वप्न' in title or 'शकुन' in title: return 'swapna'
    if 'hastrekha' in path or 'हस्त' in title: return 'hastrekha'
    if 'kundli' in path or 'वैदिक' in title: return 'vedic'
    return 'puja'

def extract_repo_astro_rules():
    """Extract verified public Vedic & Lal Kitab rules directly from repo JS modules via Node (never touches encrypted course files)."""
    node_script = r"""
const fs = require('fs'), path = require('path');
const root = process.argv[1];
const sandbox = { window: {}, document: { addEventListener: () => {} }, console };
const astroSrc = fs.readFileSync(path.join(root, 'tools/lib/astro.js'), 'utf8');
const lkSrc = fs.readFileSync(path.join(root, 'tools/lib/lalkitab.js'), 'utf8');
const data1Src = fs.readFileSync(path.join(root, 'kundli/src/data1.js'), 'utf8');
const fn = new Function('window', 'document', astroSrc + '\n' + lkSrc + '\n' + data1Src + '\nreturn { K, AVLK: window.AVLK };');
const { K, AVLK } = fn(sandbox.window, sandbox.document);
const out = [];
const push = (t, p, c, x) => out.push({ t, p, c, x: String(x).replace(/\s+/g, ' ').trim() });

// 1. Vedic Houses (12)
if (K.HOUSE) {
  Object.keys(K.HOUSE).forEach(h => {
    const x = K.HOUSE[h];
    const txt = Array.isArray(x) ? x.join(' — ') : (typeof x === 'object' ? Object.values(x).join(' — ') : x);
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक भाव विचार — ${h}वाँ भाव: ${txt}`);
  });
}
// 2. Vedic Lagna profiles (12)
if (Array.isArray(K.LAGNA)) {
  K.LAGNA.forEach((v, i) => {
    const txt = typeof v === 'object' ? Object.values(v).join(' • ') : v;
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक लग्न फल — ${K.SIGN[i]} लग्न: ${txt}`);
  });
}
// 3. Vedic Rashi profiles (12)
if (Array.isArray(K.RASHI)) {
  K.RASHI.forEach((v, i) => {
    const txt = typeof v === 'object' ? Object.values(v).join(' • ') : v;
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक चंद्र राशि फल — ${K.SIGN[i]} राशि: ${txt}`);
  });
}
// 4. Vedic Nakshatra profiles (27)
if (Array.isArray(K.NAK)) {
  K.NAK.forEach((v, i) => {
    const txt = Array.isArray(v) ? v.join(' • ') : (typeof v === 'object' ? Object.values(v).join(' • ') : v);
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक जन्म नक्षत्र — ${txt}`);
  });
}
// 5. Vedic Career, Spouse, Mahadasha rules
if (K.CAREER) {
  Object.keys(K.CAREER).forEach(p => {
    const hi = (K.P[p] && K.P[p].hi) || p;
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक करियर व दशम भाव नियम — ${hi}: ${Array.isArray(K.CAREER[p]) ? K.CAREER[p].join(' • ') : K.CAREER[p]}`);
  });
}
if (K.SPOUSE) {
  Object.keys(K.SPOUSE).forEach(p => {
    const hi = (K.P[p] && K.P[p].hi) || p;
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `वैदिक विवाह व सप्तम भाव नियम — ${hi}: ${Array.isArray(K.SPOUSE[p]) ? K.SPOUSE[p].join(' • ') : K.SPOUSE[p]}`);
  });
}
if (K.DASHA_PHAL) {
  Object.keys(K.DASHA_PHAL).forEach(p => {
    const hi = (K.P[p] && K.P[p].hi) || p;
    push('वैदिक ज्योतिष नियम', 'kundli/', 'vedic', `विंशोत्तरी महादशा फल — ${hi} महादशा: ${Array.isArray(K.DASHA_PHAL[p]) ? K.DASHA_PHAL[p].join(' • ') : K.DASHA_PHAL[p]}`);
  });
}
// 6. Lal Kitab Pakka Ghar, Uchch/Neech Khana, House Significations & Traditional Rules
if (AVLK) {
  AVLK.PL.forEach(p => {
    const hi = AVLK.HN[p] || p;
    const pak = (AVLK.PAK[p] || []).join(', ');
    const uch = (AVLK.UCH[p] || []).join(', ');
    const nee = (AVLK.NEE[p] || []).join(', ');
    push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab',
      `लाल किताब ग्रह बल व पक्का घर — ${hi}: पक्का घर खाना ${pak || '—'}, उच्च खाना ${uch || '—'}, नीच खाना ${nee || '—'}। लाल किताब में ग्रह का फल उसके खाने (भाव), वर्षफल खाने और दृष्टि से तय होता है।`);
  });
  if (Array.isArray(AVLK.HOUSE)) {
    AVLK.HOUSE.forEach((h, i) => {
      if (!h) return;
      const txt = Array.isArray(h) ? h.join(' — ') : String(h);
      push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab', `लाल किताब खाना (भाव) विचार — खाना ${i + 1}: ${txt}`);
    });
  }
  // Lal Kitab core system principles & remedy cautions (sourced from lalkitab.js engine rules)
  push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab',
    'लाल किताब दृष्टि व सोए ग्रह नियम — लाल किताब में दृष्टि पाराशरी से भिन्न होती है: खाना 1→7, 2→6, 3→9 व 11, 4→10, 5→9, 6→12, 8→2। जिस ग्रह की दृष्टि वाले खाने में कोई ग्रह न हो वह "सोया ग्रह" कहलाता है; वर्षफल या संबंधित ग्रह के उपाय से जागता है।');
  push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab',
    'लाल किताब ऋण (कर्ज़) नियम — कुल 9 प्रमुख ऋण (पितृ, स्वयं, मातृ, स्त्री, संबंधी, बहन-बेटी, ज़ुल्म, अजन्मा, दैविक) चलित खानों में विशेष ग्रहों (जैसे 2/5/9/12 में शुक्र/बुध/राहु = पितृ ऋण) से बनते हैं। ऋण उपाय में परिवार के सभी सदस्यों से बराबर योगदान लेकर एक ही दिन दान/प्रवाह की परंपरा है।');
  push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab',
    'लाल किताब उपाय सावधानियाँ — एक दिन में एक ही उपाय प्रारंभ करें, सूर्योदय से सूर्यास्त के बीच करें (रात्रि में नहीं), 40–43 दिन तक नियम न तोड़ें; शुभ/पक्के घर के ग्रह की वस्तु का दान करने से बचें और पहले वर्षफल व ऋण की जाँच करें।');
  push('लाल किताब सिद्धांत', 'tools/lalkitab.html', 'lalkitab',
    'लाल किताब 35-साला चक्र व नाबालिग टेवा — 35-साला दशा चक्र (गुरु 6, सूर्य 2, चंद्र 1, शुक्र 3, मंगल 6, बुध 2, शनि 6, राहु 6, केतु 3 वर्ष) जन्म के किस्मत के ग्रह से चलता है। यदि खाना 1, 4, 7, 10 चारों खाली हों तो कुंडली "नाबालिग टेवा" कहलाती है और उम्र 36 तक उपाय-खाना अलग क्रम से चलता है।');
}
// 7. Ratna Classical Rules & Exceptions (from kundli/src/ratna.js)
push('रत्न शास्त्र नियम', 'kundli/', 'ratna',
  'रत्न धारण शास्त्रीय नियम व अपवाद — शास्त्रीय नियमानुसार मुख्यतः लग्नेश, पंचमेश व नवमेश (त्रिकोण स्वामी) के रत्न शुभ माने जाते हैं। 6, 8, 12 भाव (त्रिक भाव) के स्वामी के रत्न सामान्यतः वर्जित हैं — उनके लिए मंत्र-जाप व दान सुरक्षित माना जाता है। यदि त्रिकोण स्वामी 6/8/12 का भी स्वामी हो या 6/8/12 में बैठा/नीच हो, तो बिना सावधानी व परीक्षण (ट्रायल) के रत्न नहीं पहनना चाहिए।');
push('रत्न शास्त्र नियम', 'kundli/', 'ratna',
  'रत्न विरोधी युग्म (एक साथ वर्जित) — माणिक्य के साथ नीलम/गोमेद, मोती के साथ गोमेद/लहसुनिया, पुखराज के साथ हीरा/पन्ना, और मूंगा के साथ पन्ना/नीलम एक साथ नहीं पहनना चाहिए। एक समय में अधिकतम दो मित्र रत्न (पहले मुख्य, 40 दिन बाद सहायक) ही धारण करें।');

process.stdout.write(JSON.stringify(out));
"""
    raw = subprocess.check_output(['node', '-e', node_script, ROOT], text=True)
    return json.loads(raw)

def enrich_existing_kb():
    kb_path = os.path.join(ROOT, 'tools/ai/kb.json')
    cur = json.load(open(kb_path))['kb']
    # Strip any prior auto-enriched Vedic/Lal Kitab/Ratna principle chunks so re-runs are idempotent
    auto_titles = {'वैदिक ज्योतिष नियम', 'लाल किताब सिद्धांत', 'रत्न शास्त्र नियम'}
    base = []
    for item in cur:
        if item.get('t') in auto_titles:
            continue
        item['c'] = cat_of(item.get('t', ''), item.get('p', ''))
        base.append(item)
    extra = extract_repo_astro_rules()
    KB = base + extra
    out = json.dumps({'v': len(KB), 'kb': KB}, ensure_ascii=False, separators=(',', ':'))
    open(kb_path, 'w').write(out)
    print(f'✓ Enriched kb.json: {len(base)} base + {len(extra)} astro rules = {len(KB)} chunks ({len(out.encode()) // 1024} KB)')

if __name__ == '__main__' and '--enrich-astro' in sys.argv:
    enrich_existing_kb()
    sys.exit(0)

from playwright.sync_api import sync_playwright
X = {
 'tools/vratnirnay.html': """() => V.map(v => `व्रत: ${v.n}। तिथि: ${v.tithi}। कर्मकाल: ${v.kaal}। नियम: ${v.ni.join(' ')} दो दिन तिथि हो तो: ${v.dvi}' — ' + p.s).join(' | ')}`)
   .concat(RULES.map(r => `व्रत-निर्णय सिद्धांत — ${r[0]}: ${r[1]}`), BOOKS.map(b => `निर्णय ग्रंथ — ${b[0]}: ${b[1]}`))""",
 'tools/dhyan.html': """() => ALL.map(d => `${d.n} के ध्यान/स्तुति मंत्र (${d.sec}): ` + d.m.filter(m => !m.pend).map(m => `${m.l}: ${m.t}${m.s ? ' [' + m.s + ']' : ''}`).join(' || '))""",
 'tools/vastu.html': """() => D.map(d => `वास्तु — ${d.n} दिशा: देवता ${d.dev}, तत्व ${d.tat}, ग्रह ${d.gr}, शुभ रंग ${d.rang}। यह दिशा देती है: ${d.gives}। यहाँ रखें: ${d.keep}। न रखें: ${d.avoid}। दोष: ${d.dosh} उपाय: ${d.upay} मुख्य द्वार: ${d.door}`)
   .concat(R.map(r => `वास्तु — ${r[0]}: सर्वश्रेष्ठ दिशा ${r[1]}; दूसरा विकल्प ${r[2]}; न बनाएं ${r[3]}। ${r[4]}`), Z.map(z => `वास्तु दोष — ${z[0]}: प्रभाव: ${z[1]} उपाय: ${z[2]}`), SH.map(s => `दुकान/ऑफिस वास्तु — ${s[0]}: ${s[1]}`), FQ.map(f => `वास्तु प्रश्न: ${f[0]} उत्तर: ${f[1]}`))""",
 'tools/upay.html': """() => U.map(u => `लाल किताब टोटके/उपाय — ${u[1]}: ` + u[2].join(' • '))""",
 'tools/swapna.html': """() => S.map(s => `स्वप्न फल — सपने में ${s[0]}: ${s[1]==='g'?'शुभ':s[1]==='b'?'अशुभ':'मिश्रित'} — ${s[2]}`).concat(K.map(k => `शकुन शास्त्र — ${k[0]}: ${k[1]==='g'?'शुभ':k[1]==='b'?'अशुभ':'मिश्रित'} — ${k[2]}`))""",
 'tools/stuti.html': """() => [].concat(...Object.keys(D).map(k => D[k].map(a => `${({aarti:'आरती',chalisa:'चालीसा',naam:'नामावली'})[k]||k} — ${a[0]} (${a[1]}): ${String(a[2]).replace(/\\s+/g,' ')}`)))""",
 'tools/shodash.html': """() => PRE.map((s,i) => `पूजा आरंभ ${i+1}. ${s[0]}: ${s[1]} ${s[2].map(m=>m[0]+': '+m[1]).join(' | ')}`).concat(SH.map((s,i) => `षोडशोपचार उपचार ${i+1} — ${s[0]}: ${s[1]} वैदिक मंत्र: ${s[2]} पौराणिक मंत्र: ${s[3]}`), HV.map((s,i) => `हवन पद्धति चरण ${i+1} — ${s[0]}: ${s[1]} ${s[2].map(m=>m[0]+': '+m[1]).join(' | ')}`))""",
 'tools/ratna.html': """() => Object.keys(GEM).map(p => { const g = GEM[p]; return `रत्न — ${({Sun:'सूर्य',Moon:'चंद्र',Mars:'मंगल',Mercury:'बुध',Jupiter:'गुरु (बृहस्पति)',Venus:'शुक्र',Saturn:'शनि',Rahu:'राहु',Ketu:'केतु'})[p]||p} ग्रह का रत्न ${g[0]}, उंगली ${g[2]}, धातु ${g[3]}, धारण समय ${g[4]}, मंत्र ${g[5]}, वजन ${g[6]}${UP[p]?', उपरत्न '+UP[p]:''}`; })""",
 'tools/muhurat.html': """() => Object.values(EV).map(e => e.info ? `मुहूर्त — ${e.t} (${e.al}): ${e.info}'; ')}` : `मुहूर्त — ${e.t} (अन्य नाम: ${e.al}): नक्षत्र: ${e.nak === ALL ? 'कोई भी' : e.nakI.map(i => N.NAK[i]).join(', ')}। तिथि: ${e.tt.map(t => t === 15 ? 'पूर्णिमा' : N.TITHI[t - 1]).join(', ')}${e.k === 0 ? ' (केवल शुक्ल पक्ष)' : ''}। वार: ${e.vrI.map(v => N.VAAR[v]).join(', ')}।${e.maasI ? ' मास: ' + e.maasI.map(m => N.MAAS[m]).join(', ') + '।' : ''}${e.sun ? ' सूर्य: ' + e.sun.map(x => N.SIGN[x]).join(', ') + ' राशि में।' : ''}${e.age ? ' समय/आयु: ' + e.age + '।' : ''} ${(e.nt || []).join(' ')}'; ')}`)""",
 'tools/garbh.html': """() => MO.map((m, i) => `गर्भ संस्कार — गर्भ का ${i + 1}वाँ मास (${m.bn}), मासाधिपति ग्रह ${m.g}: विकास: ${m.dev} आहार: ${m.ahar} दिनचर्या: ${m.vihar} पाठ: ${m.path} मंत्र: ${m.mantra} दान: ${m.daan}`).concat(N.MAAS.map((mm, i) => `जन्म मास फल — ${mm} मास में जन्म: ${JM[i]}`)).concat([...document.querySelectorAll('.kt,.av-card ul')].map(e => 'गर्भ संस्कार — ' + e.textContent))""",
 'tools/mulank.html': """() => M.slice(1).map((m,i) => `अंक ज्योतिष — मूलांक ${i+1} (स्वामी ${m[0]}): ${m[1]} मित्र अंक ${m[2]}, शत्रु अंक ${m[3]}, शुभ रंग ${m[4]}, शुभ दिन ${m[5]}`)""",
 'tools/hastrekha.html': """() => LINES.map(L => `हस्त रेखा — ${L.n} (${L.en}): ${L.wh} ` + L.o.map(o => `${o[1]}: ${o[3]}`).join(' || '))
   .concat(MOUNTS.map(M => `हस्त रेखा पर्वत — ${M.n} (${GR[M.g]}), स्थान ${M.wh}: उभरा: ${M.u[0]} दबा: ${M.d[0]} उपाय: ${UPAY[M.g][0]} — ${UPAY[M.g][1]}`),
     SIGNS.map(s => `हस्त रेखा चिह्न — ${s[1]} (${s[2]}): ${s[3]}`), Object.values(EL).map(e => `हस्त प्रकार — ${e[2]}: ${e[3]}`),
     Q.filter(q => q.o[0][2]).map(q => `हस्त रेखा — ${q.t}: ` + q.o.map(o => `${o[1]}: ${o[2]}`).join(' || ')))""",
 'tools/khoi.html': """() => L4.map((l, j) => `खोई वस्तु / नष्ट वस्तु विचार — ${l.n} (${l.a}) नक्षत्र: ${N28.filter((n, i) => LOC(i) === j).join(', ')}। इनमें वस्तु खोए तो फल: ${l.v}। दिशा: ${l.dir}। ${l.d}`).concat([`खोई वस्तु — प्रश्न लग्न से विचार: चर लग्न (मेष, कर्क, तुला, मकर): ${LAG[0][0]} स्थिर लग्न (वृषभ, सिंह, वृश्चिक, कुंभ): ${LAG[1][0]} द्विस्वभाव लग्न (मिथुन, कन्या, धनु, मीन): ${LAG[2][0]}`, 'खोई वस्तु हेतु परंपरागत स्मरण: ॐ कार्तवीर्यार्जुनो नाम राजा बाहुसहस्रवान्। तस्य स्मरणमात्रेण हृतं नष्टं च लभ्यते॥।'])""",
}
TITLES = {}
for c in json.load(open(os.path.join(ROOT, 'cards.json')))['cards']: TITLES.setdefault(c['path'].split('#')[0], c['title'])
KB = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]) if os.path.exists("/usr/bin/google-chrome") else p.chromium.launch(); pg = b.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    for path, js in X.items():
        pg.goto('http://localhost:8765/' + path); pg.wait_for_timeout(900)
        try: rows = pg.evaluate(js)
        except Exception as e: print('✗', path, str(e)[:150]); continue
        for r in rows:
            r = ' '.join(str(r).split()); t, pp = TITLES.get(path, path), path
            if r.startswith('शकुन शास्त्र'): t, pp = 'शकुन शास्त्र', 'tools/swapna.html#shakun'
            KB.append({'t': t, 'p': pp, 'c': cat_of(t, pp), 'x': r})
        print('✓', path, len(rows))
    pg.goto('http://localhost:8765/kundli/'); pg.wait_for_timeout(1200)
    lk = pg.evaluate("() => { const o = []; for (const p in K.LK) K.LK[p].forEach((r, i) => o.push(`लाल किताब — ${K.P[p].hi} ${i + 1}वें भाव (खाना ${i + 1}) में: फल: ${r[0]} उपाय: ${r[1]}`)); return o; }")
    for t in lk: KB.append({'t': 'लाल किताब ग्रह-भाव फल', 'p': 'kundli/', 'c': 'lalkitab', 'x': t})
    ds = pg.evaluate("""() => { const seen = {}, S = [[1996,1,22,20,0],[2024,1,11,17,30],[1995,8,15,10,30],[2026,12,8,2,10],[1990,5,5,6,15],[2001,3,9,23,40],[1985,10,25,14,5],[2010,7,7,4,50]];
      S.forEach(([y,m,d,hh,mm]) => { const inp = {y,m,d,hh,mm,lat:27.1,lon:84.09,tz:5.5}, k = Astro.kundli(inp), D = doshAll(k, inp); [...D.J, ...D.G, ...D.L, ...D.F].forEach(x => { if (x.f && !seen[x.n]) seen[x.n] = `दोष — ${x.n}: लक्षण/कारण: ${x.st === 'ask' ? x.how : ''} ${x.f} उपाय/शान्ति: ${x.u || ''} ${x.sh ? 'समय: ' + x.sh : ''}'; ')}`; }); });
      return Object.values(seen); }""")
    for t in ds: KB.append({'t': 'सम्पूर्ण दोष विचार', 'p': 'kundli/', 'c': 'dosh', 'x': t})
    print('✓ दोष', len(ds))
    b.close()
KB.extend(extract_repo_astro_rules())
out = json.dumps({'v': len(KB), 'kb': KB}, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(ROOT, 'tools/ai/kb.json'), 'w').write(out)
print(len(KB), 'खंड', len(out.encode()) // 1024, 'KB')

