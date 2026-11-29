/* Astro Vikass — अपने डिज़ाइन के पॉपअप (ब्राउज़र का confirm/alert/prompt नहीं — उसमें वेबसाइट का URL दिखता है) */
(function () {
  const css = '.avpp{position:fixed;inset:0;z-index:99999;background:rgba(30,8,10,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .18s;font-family:"Noto Sans Devanagari",sans-serif}.avpp.on{opacity:1}'
    + '.avpp-b{width:100%;max-width:350px;background:linear-gradient(180deg,#fffaf1,#fff);border-radius:24px;padding:22px 18px 16px;text-align:center;box-shadow:0 30px 60px -20px #000a,0 0 0 1px #efdcb6;transform:translateY(14px) scale(.96);transition:transform .22s cubic-bezier(.2,.9,.3,1.3);color:#2e1a12}.avpp.on .avpp-b{transform:none}'
    + '.avpp-i{width:58px;height:58px;margin:-50px auto 8px;border-radius:50%;display:grid;place-items:center;font-size:28px;background:linear-gradient(135deg,#ffb347,#ee6f16 55%,#93301f);border:4px solid #fffaf1;box-shadow:0 10px 24px -8px #93301faa}'
    + '.avpp-t{font-size:15.5px;line-height:1.6;color:#3b2418;margin:4px 0 2px}.avpp-in{width:100%;margin-top:10px;border:1.5px solid #e6cf9f;border-radius:14px;padding:11px;font-size:16px;box-sizing:border-box}'
    + '.avpp-a{display:flex;gap:10px;margin-top:16px}.avpp-a button{flex:1;border:0;border-radius:14px;padding:12px;font:700 15px "Noto Sans Devanagari",sans-serif;cursor:pointer}.avpp-y{background:linear-gradient(135deg,#ee6f16,#93301f);color:#fff}.avpp-n{background:#f5ead6;color:#6b1418}';
  function box(kind, msg, def) {
    if (!document.getElementById('avppcss')) { const s = document.createElement('style'); s.id = 'avppcss'; s.textContent = css; document.head.appendChild(s); }
    return new Promise(res => {
      const d = document.createElement('div'); d.className = 'avpp';
      const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      d.innerHTML = '<div class="avpp-b"><div class="avpp-i">' + (kind === 'alert' ? 'ℹ️' : kind === 'prompt' ? '✏️' : '❓') + '</div><div class="avpp-t">' + e(msg) + '</div>' + (kind === 'prompt' ? '<input class="avpp-in" value="' + e(def) + '">' : '') + '<div class="avpp-a">' + (kind === 'alert' ? '' : '<button class="avpp-n">रद्द करें</button>') + '<button class="avpp-y">' + (kind === 'confirm' ? 'हाँ' : 'ठीक है') + '</button></div></div>';
      const inp = d.querySelector('input'), done = v => { d.classList.remove('on'); setTimeout(() => d.remove(), 180); res(v); };
      d.querySelector('.avpp-y').onclick = () => done(kind === 'prompt' ? inp.value : true);
      const n = d.querySelector('.avpp-n'); if (n) n.onclick = () => done(kind === 'prompt' ? null : false);
      if (inp) inp.onkeydown = ev => { if (ev.key === 'Enter') done(inp.value); };
      document.body.appendChild(d); requestAnimationFrame(() => { d.classList.add('on'); if (inp) inp.focus(); });
    });
  }
  window.AVPop = { confirm: m => box('confirm', m), alert: m => box('alert', m), prompt: (m, d) => box('prompt', m, d) };
})();
