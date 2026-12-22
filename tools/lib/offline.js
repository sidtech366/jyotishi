/* ऑफ़लाइन बैज — नेट न हो तो छोटा "ऑफ़लाइन" पट्टा दिखाता है; गणना फोन पर ही होती है, इसलिए कुंडली/पंचांग चलते रहते हैं */
(function (W) {
  if (W.__avOff) return; W.__avOff = 1;
  function pill() {
    let p = document.getElementById('avOffPill');
    if (!p) {
      p = document.createElement('div'); p.id = 'avOffPill'; p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite');
      p.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:#7a4b00;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:8px 14px;border-radius:20px;box-shadow:0 2px 10px rgba(0,0,0,.35);display:none;max-width:92vw;text-align:center';
      (document.body || document.documentElement).appendChild(p);
    }
    return p;
  }
  let t;
  function show(msg, ok, keep) {
    const p = pill(); p.textContent = msg; p.style.background = ok ? '#1f6b3a' : '#7a4b00'; p.style.display = 'block'; clearTimeout(t);
    if (!keep) t = setTimeout(() => { p.style.display = 'none'; }, 2600);
  }
  function upd(first) {
    if (navigator.onLine === false) show('ऑफ़लाइन — कुंडली, पंचांग, दशा चलेंगे; शहर खोज व नया राशिफल नेट से', false, true);
    else if (!first) show('इंटरनेट वापस आ गया', true, false);
  }
  W.addEventListener('offline', () => upd(false)); W.addEventListener('online', () => upd(false));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => upd(true)); else upd(true);
})(window);
