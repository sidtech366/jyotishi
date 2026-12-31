/* Astro Vikass — तेज़ लोडिंग कैश (Service Worker)
   होमपेज व cards.json: पहले इंटरनेट से ताज़ा (2.5 सेकंड में न आए तो कैश से)
   टूल्स, कुंडली, फॉन्ट: तुरंत कैश से, पीछे से अपडेट (अगली बार नया) */
const V = 'av-v210';
const PRE = ["./", "app.html", "index.html", "cards.json", "tools/seva.html", "tools/prashn-uttar.html", "tools/lib/places.js", "tools/lib/astro.js", "tools/lib/ui.js", "tools/lib/palm-cv.js", "tools/lib/swapnadata.js", "tools/lib/ui.css", "tools/lib/akshar.js", "tools/lib/rfacts.js", "tools/lib/popup.js", "tools/lib/calendar.js", "tools/lib/vratinfo.js", "tools/lib/deshkaal.js", "tools/ai/siddhant-brain.js", "tools/panchang.html", "tools/pnhome.html", "tools/shivvas.html", "tools/dhyan.html", "tools/jaap.html", "tools/prem.html", "tools/rashifal.html", "tools/milan.html", "tools/muhurat.html", "tools/vrat.html", "tools/sadesati.html", "tools/gochar.html", "tools/lagna.html", "tools/hora.html", "tools/bhadra.html", "tools/grahan.html", "tools/namakshar.html", "tools/ratna.html", "tools/mulank.html", "tools/stuti.html", "tools/quotes.html", "tools/adhyatm.html", "tools/vivah.html", "tools/sankalp.html", "tools/sadhana-muhurat.html", "tools/puchhe.html", "tools/janampatri.html","tools/lib/av-logo.png", "tools/shodash.html", "tools/vratnirnay.html", "tools/mala.html", "tools/dakshina.html", "tools/vastu.html", "tools/upay.html", "tools/swapna.html", "tools/khoi.html", "tools/shprashna.html", "tools/hastrekhha.html", "tools/tantra.html", "tools/anushthan.html", "tools/course.html", "kundli/", "kundli/index.html", "manifest.json", "assets/icons/icon.svg", "css/style.css", "tools/lib/offline.js", "tools/about.html", "tools/garbh.html", "tools/hastrekha.html", "tools/lagnapatrika.html", "tools/lalkitab.html", "tools/ai/kb.json", "tools/patrika.html", "tools/prashna.html", "offline.html"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function netFirst(req) {
  return caches.open(V).then(c => new Promise(res => {
    let done = false;
    const t = setTimeout(() => c.match(req).then(r => { if (r && !done) { done = true; res(r); } }), 2500);
    fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); clearTimeout(t); if (!done) { done = true; res(r); } })
      .catch(() => c.match(req).then(r => { clearTimeout(t); if (!done) { done = true; res(r || Response.error()); } }));
  }));
}
function swr(req) {
  const nav = req.mode === 'navigate' || req.destination === 'document';
  return caches.open(V).then(c => c.match(req, nav ? { ignoreSearch: true } : undefined).then(hit => {
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit || (nav ? c.match('offline.html') : Response.error()));
    return hit || net;
  }));
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    const p = u.pathname.replace(/^.*\/jyotishi/, '');
    if (p === '/' || p === '' || p === '/app.html' || p === '/index.html' || p === '/cards.json') return e.respondWith(netFirst(req));
    return e.respondWith(swr(req));
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(swr(req));
});
