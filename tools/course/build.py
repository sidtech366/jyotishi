#!/usr/bin/env python3
"""कोर्स बिल्डर — Astro Vikass

स्रोत (मॉड्यूल फ़ाइलें m1.txt, m2.txt …) से tools/course/<id>.json बनाता है।
ट्रायल अध्याय खुले रहते हैं; बाकी हर अध्याय AES-256-GCM से बंद (एन्क्रिप्ट) होता है।
चाबी (key) GitHub में कभी नहीं रखी जाती — वह निजी Google Sheet (CourseKeys टैब) में है
और मुख्य साइट (Apps Script) केवल सक्रिय सब्सक्रिप्शन वाले यूज़र को देती है।

उपयोग:
  python3 build.py build <src_dir> <course_id> <key_b64> [--free 1,2]
  python3 build.py dump  <course_id> <key_b64> <out_dir>     # json ➜ फिर से स्रोत फ़ाइलें (संपादन के लिए)
  python3 build.py newkey

स्रोत प्रारूप:
  #M <id> | <icon> | <शीर्षक> | <विवरण>
  #C <क्रमांक> | <शीर्षक> | <मिनट>
  <html …>
  #Q प्रश्न | विकल्प | *सही विकल्प | विकल्प | विकल्प | व्याख्या
"""
import sys, os, json, base64, re, glob
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

HERE = os.path.dirname(os.path.abspath(__file__))
META = {
  'jyotish': {
    'title': 'संपूर्ण ज्योतिष कोर्स', 'icon': '📚',
    'sub': 'पंचांग, कुंडली, फलादेश, मुहूर्त, व्रत निर्णय, लाल किताब, प्रश्न, अंक, हस्तरेखा, वास्तु और उपाय — ऐप के हर नियम सहित, शास्त्र-प्रमाण के साथ',
    'by': 'Astro Vikass', 'free': [1, 2]
  }
}

def parse(src_dir):
    mods = []
    for f in sorted(glob.glob(os.path.join(src_dir, 'm*.txt')), key=lambda p: int(re.findall(r'\d+', os.path.basename(p))[0])):
        mod, ch = None, None
        for line in open(f, encoding='utf-8').read().split('\n'):
            if line.startswith('#M '):
                a = [x.strip() for x in line[3:].split('|')]
                mod = {'id': a[0], 'icon': a[1], 't': a[2], 'd': a[3] if len(a) > 3 else '', 'ch': []}; mods.append(mod)
            elif line.startswith('#C '):
                a = [x.strip() for x in line[3:].split('|')]
                ch = {'n': int(a[0]), 't': a[1], 'min': int(a[2]) if len(a) > 2 else 10, 'h': [], 'q': []}; mod['ch'].append(ch)
            elif line.startswith('#Q '):
                a = [x.strip() for x in line[3:].split('|')]
                q, opts, ex = a[0], a[1:-1], a[-1]
                ok = [i for i, o in enumerate(opts) if o.startswith('*')]
                assert len(ok) == 1, (f, q)
                ch['q'].append([q, [o.lstrip('*') for o in opts], ok[0], ex])
            elif ch is not None:
                ch['h'].append(line)
    for m in mods:
        for c in m['ch']:
            c['h'] = '\n'.join(c['h']).strip()
    return mods

def build(src_dir, cid, key_b64, free=None):
    key = base64.b64decode(key_b64); assert len(key) == 32
    aes = AESGCM(key)
    meta = dict(META[cid]); free = free or meta['free']
    mods = parse(src_dir)
    out_mods, total, mins = [], 0, 0
    for m in mods:
        om = {k: m[k] for k in ('id', 'icon', 't', 'd')}; om['ch'] = []
        for c in m['ch']:
            total += 1; mins += c['min']
            body = json.dumps({'h': c['h'], 'q': c['q']}, ensure_ascii=False, separators=(',', ':'))
            oc = {'n': c['n'], 't': c['t'], 'min': c['min'], 'nq': len(c['q'])}
            if c['n'] in free:
                oc['free'] = 1; oc['p'] = json.loads(body)
            else:
                iv = os.urandom(12)
                ct = aes.encrypt(iv, body.encode('utf-8'), ('av-course:' + cid + ':' + str(c['n'])).encode())
                oc['iv'] = base64.b64encode(iv).decode(); oc['e'] = base64.b64encode(ct).decode()
            om['ch'].append(oc)
        out_mods.append(om)
    # चाबी सही है या नहीं — बिना चाबी दिखाए जाँचने के लिए
    iv = os.urandom(12)
    chk = {'iv': base64.b64encode(iv).decode(), 'e': base64.b64encode(aes.encrypt(iv, b'ok', ('av-course:' + cid + ':chk').encode())).decode()}
    data = {'v': 1, 'id': cid, **{k: meta[k] for k in ('title', 'icon', 'sub', 'by', 'cover') if meta.get(k)}, 'chapters': total, 'minutes': mins, 'free': free, 'chk': chk, 'mods': out_mods}
    p = os.path.join(HERE, cid + '.json')
    json.dump(data, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('ok', p, total, 'chapters', mins, 'min', os.path.getsize(p), 'bytes')

def dump(cid, key_b64, out_dir):
    aes = AESGCM(base64.b64decode(key_b64)); d = json.load(open(os.path.join(HERE, cid + '.json'), encoding='utf-8'))
    os.makedirs(out_dir, exist_ok=True)
    for i, m in enumerate(d['mods'], 1):
        L = ['#M %s | %s | %s | %s' % (m['id'], m['icon'], m['t'], m['d'])]
        for c in m['ch']:
            p = c['p'] if c.get('free') else json.loads(aes.decrypt(base64.b64decode(c['iv']), base64.b64decode(c['e']), ('av-course:' + cid + ':' + str(c['n'])).encode()))
            L.append('#C %d | %s | %d' % (c['n'], c['t'], c['min'])); L.append(p['h'])
            for q in p['q']:
                L.append('#Q ' + ' | '.join([q[0]] + [('*' if j == q[2] else '') + o for j, o in enumerate(q[1])] + [q[3]]))
        open(os.path.join(out_dir, 'm%d.txt' % i), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('dumped to', out_dir)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'newkey': print(base64.b64encode(os.urandom(32)).decode())
    elif a[0] == 'build':
        fr = None
        if '--free' in a: fr = [int(x) for x in a[a.index('--free') + 1].split(',')]
        build(a[1], a[2], a[3], fr)
    elif a[0] == 'dump': dump(a[1], a[2], a[3])
