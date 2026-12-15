/* तारीख़ हर जगह DD/MM/YYYY — फ़ोन की भाषा/क्षेत्र से MM/DD/YYYY न दिखे। मान (value) पहले की तरह YYYY-MM-DD ही लौटता है, इसलिए किसी टूल का कोड नहीं बदलता। */
(function () {
  if (window.__avDM) return; window.__avDM = 1;
  var proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function ok(y, m, d) { var t = new Date(y, m - 1, d); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d; }
  function fix(el) {
    if (!el || el.tagName !== 'INPUT' || el.type !== 'date' || el.dataset.dm) return;
    var iso = el.value; el.dataset.dm = '1';
    el.type = 'text'; el.inputMode = 'numeric'; el.placeholder = 'DD/MM/YYYY'; el.maxLength = 10; el.autocomplete = 'off';
    Object.defineProperty(el, 'value', {
      configurable: true,
      get: function () { var m = String(proto.get.call(el)).match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m && ok(+m[3], +m[2], +m[1]) ? m[3] + '-' + m[2] + '-' + m[1] : ''; },
      set: function (v) { var m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/); proto.set.call(el, m ? m[3] + '/' + m[2] + '/' + m[1] : ''); }
    });
    el.value = iso;
    el.addEventListener('input', function () {
      var d = String(proto.get.call(el)).replace(/\D/g, '').slice(0, 8), o = d;
      if (d.length > 4) o = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4); else if (d.length > 2) o = d.slice(0, 2) + '/' + d.slice(2);
      if (o !== proto.get.call(el)) proto.set.call(el, o);
    });
  }
  function scan(r) { (r.querySelectorAll ? r.querySelectorAll('input[type=date]') : []).forEach(fix); if (r.tagName === 'INPUT') fix(r); }
  function start() { scan(document); new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); }); }); }).observe(document.documentElement, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
