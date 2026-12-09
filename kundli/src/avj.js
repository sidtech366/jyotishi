/* =====================================================================
   📕 एस्ट्रो विकास ज्योतिष — कुंडली टूल में एकीकरण
   • एस्ट्रो विकास कुंडली (KP भाव-चलित) • 120 साला वर्षफल • 35 साला दशा • ऋण • सोए ग्रह
   • सिद्धांत प्रश्नोत्तर (नौकरी / विवाह / संतान… कब) • विवाह की दिशा • संतान विचार (D7)
   • गहन फलादेश (केवल सुप्रीम / ज्योतिषी पैनल) • कुंडली सूची (केवल इसी फ़ोन में) • ब्रांड PDF
   • सब पॉपअप अपने डिज़ाइन में — ब्राउज़र का confirm/alert (URL वाला) कहीं नहीं
   ===================================================================== */
const LKX = window.AVLK;
const AVS = { bdn: 0, bdMax: 3, inApp: false, sup: false, unl: false, credits: null, unlocked: false, own: false, key: '', bd: null, asked: 0 };
let AVK = null;            // { k, u, o: LK चार्ट, B, key }
let AVD = { dsel: null, vy: null, ask: null };
const HM = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const mY = d => HM[d.getMonth()] + ' ' + d.getFullYear();
const dMY = d => d.getDate() + ' ' + HM[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
const PHN = p => K.P[p].hi;
function avKey(name, dob, tob, lat, lon) { const s = [String(name || '').trim().toLowerCase(), dob, tob, (+lat).toFixed(2), (+lon).toFixed(2)].join('|'); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'lk' + (h >>> 0).toString(36); }

/* ---------- अपना सुंदर पॉपअप (कोई URL नहीं) ---------- */
function kModal(o) {   // o: {ic, t, html, ok, okTxt, cancel, wide}
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'avm';
    d.innerHTML = `<div class="avm-b${o.wide ? ' wide' : ''}"><div class="avm-ic">${o.ic || '✦'}</div><h3>${o.t || ''}</h3><div class="avm-t">${o.html || ''}</div><div class="avm-a">${o.cancel === false ? '' : `<button type="button" class="avm-n">${o.cancel || 'रद्द करें'}</button>`}${o.ok === false ? '' : `<button type="button" class="avm-y">${o.okTxt || 'ठीक है'}</button>`}</div></div>`;
    const done = v => { d.classList.remove('on'); setTimeout(() => d.remove(), 180); res(v); };
    d.addEventListener('click', e => { if (e.target === d) done(false); if (e.target.closest('.avm-y')) done(true); if (e.target.closest('.avm-n')) done(false); const x = e.target.closest('[data-v]'); if (x) done(x.dataset.v); });
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
  });
}
window.kModal = kModal;

/* ---------- मुख्य ऐप से संपर्क (लॉगिन, सुप्रीम, क्रेडिट, अपनी जन्म-कुंडली) ---------- */
const INFRAME = window.parent !== window;
function toApp(m) { if (INFRAME) try { window.parent.postMessage(m, '*'); } catch (e) { } }
window.addEventListener('message', e => {
  const d = e.data || {};
  if (d.avWhoR) { AVS.inApp = true; AVS.bdn = Number(d.avWhoR.bdn) || 0; AVS.bdMax = Number(d.avWhoR.bdMax) || 3; const bd = d.avWhoR.bd; if (bd && bd.d) { AVS.bd = bd; try { localStorage.setItem('av_kown', JSON.stringify(bd)); } catch (x) { } } klDraw(); return; }
  const r = d.avLKR; if (!r) return;
  AVS.inApp = true; if (r.bdn !== undefined) AVS.bdn = Number(r.bdn) || 0; if (r.bdMax) AVS.bdMax = Number(r.bdMax) || 3;
  if (r.bd !== undefined) { AVS.bd = r.bd && r.bd.d ? r.bd : null; try { if (AVS.bd) localStorage.setItem('av_kown', JSON.stringify(AVS.bd)); else localStorage.removeItem('av_kown'); } catch (x) { } klDraw(); }
  if (r.bdErr && AVS.pend) { klSave(AVS.pend); } AVS.pend = null;
  if (r.editErr) { kModal({ ic: '✏️', t: 'बिना क्रेडिट नहीं खुली', html: esc(r.editErr), okTxt: 'ठीक है', cancel: false }); avBar(); return; }
  if (r.bdErr) { kModal({ ic: '🚫', t: 'अपनी कुंडली नहीं बदली', html: esc(r.bdErr), okTxt: 'ठीक है', cancel: false }); return; }
  if (r.key && AVK && r.key !== AVK.key) return;
  const was = AVS.unlocked;
  AVS.sup = !!r.sup; document.documentElement.classList.toggle('av-sup', AVS.sup); AVS.unl = !!r.unl; AVS.credits = r.credits == null ? null : r.credits; AVS.own = !!r.own; AVS.unlocked = !!r.unlocked;
  if (r.edited) toast('✏️ एडिट की गई कुंडली पूरी खुली — कोई क्रेडिट नहीं लगा'); else if (r.used) toast(AVS.own ? '👑 आपकी अपनी कुंडली — सुप्रीम में खुली' : '👑 पूरी कुंडली खुल गई' + (AVS.credits != null ? ' • शेष क्रेडिट ' + AVS.credits : ''));
  if (r.saved) toast('⭐ आपकी जन्म-कुंडली खाते में सेव हो गई');
  if (was !== AVS.unlocked || r.used) avRerender(); else avBar();
});
function askState() { if (AVK) toApp({ avLK: { q: 'state', key: AVK.key } }); }
async function avUnlock() {
  if (AVS.unlocked) return;
  if (!INFRAME || !AVS.inApp) {
    const v = await kModal({ ic: '💜', t: 'सुप्रीम पैक', html: 'एस्ट्रो विकास ज्योतिष का पूरा फलादेश, सभी दशा-वर्ष, उपाय और गहन विश्लेषण <b>Astro Vikass ऐप</b> में सुप्रीम पैक से खुलता है।<br><br>☎ <b>7069492135</b> (WhatsApp)', okTxt: '💬 WhatsApp करें', cancel: 'बाद में' });
    if (v) window.open('https://api.whatsapp.com/send?phone=917069492135&text=' + encodeURIComponent('🙏 मुझे एस्ट्रो विकास ज्योतिष सुप्रीम पैक चाहिए'), '_blank');
    return;
  }
  if (!AVS.sup) { toApp({ avLK: { q: 'buy' } }); return; }
  const lb = (AVK.u.name || '') + ' • ' + AVK.u.dob.split('-').reverse().join('-') + ' ' + AVK.u.tob;
  if (AVS.credits != null) {
    const ok = await kModal({ ic: '👑', t: 'पूरी कुंडली खोलें?', html: `<b>${esc(lb)}</b><br><br>इसमें <b>1 कुंडली-क्रेडिट</b> लगेगा • शेष: <b>${AVS.credits}</b><div class="avm-note">यही कुंडली दोबारा खोलने पर क्रेडिट नहीं कटेगा।</div>`, okTxt: '🔓 खोलें' });
    if (!ok) return;
  }
  toApp({ avLK: { q: 'use', key: AVK.key, label: lb } });
}
window.avUnlock = avUnlock;
/* छोटा लॉक — हर बंद उपाय/कठोर फल/रत्न-विधि पर; दबाते ही सब्सक्रिप्शन पेज */
const lockChip = (t, cls) => `<button type="button" class="avlm${cls ? ' ' + cls : ''}" onclick="avUnlock()">🔒 ${t ? t + ' ' : ''}<b>सुप्रीम ›</b></button>`;
window.lockChip = lockChip;
const lockAV = (t, s) => `<div class="avlock" onclick="avUnlock()"><div class="al-i">💜</div><div class="al-t"><b>${t}</b><small>${s || 'सुप्रीम पैक में पूरा खुलेगा'}</small></div><span class="al-b">${AVS.sup && AVS.inApp ? 'खोलें' : 'सुप्रीम लें'}</span></div>`;
function avBar() {
  const el = document.getElementById('avbar'); if (!el || !AVK) return;
  el.innerHTML = AVS.unlocked ? `<div class="avb on">👑 <b>${AVS.own ? 'आपकी अपनी कुंडली' : 'पूरी कुंडली खुली है'}</b> — एस्ट्रो विकास ज्योतिष का संपूर्ण फलादेश${AVS.credits != null && !AVS.own ? ` • शेष क्रेडिट ${AVS.credits}` : ''}</div>`
    : `<div class="avb" onclick="avUnlock()">💜 <b>सुप्रीम</b> — एस्ट्रो विकास का पूरा फलादेश, सभी दशा-वर्ष, उपाय व गहन विश्लेषण <span>${AVS.sup ? '🔓 खोलें' : 'देखें ›'}</span></div>`;
}

/* ---------- कुंडली सूची — केवल इसी फ़ोन में (हमारे सर्वर पर नहीं) ---------- */
const KL_KEY = 'av_klist';
const klGet = () => { try { return JSON.parse(localStorage.getItem(KL_KEY) || '[]'); } catch (e) { return []; } };
const klSet = L => { try { localStorage.setItem(KL_KEY, JSON.stringify(L.slice(0, 500))); } catch (e) { } };
function klOwn() { if (AVS.bd && AVS.bd.d) return AVS.bd; try { const o = JSON.parse(localStorage.getItem('av_kown') || 'null'); return o && o.d ? o : null; } catch (e) { return null; } }
function klSave(s) {
  const id = avKey(s.name, s.dob, s.tob, s.lat, s.lon), own = klOwn();
  if (own && avKey(own.n, own.d, own.t, own.la, own.lo) === id) return;
  const all = klGet(), ex = all.find(x => x.id === id), L = all.filter(x => x.id !== id), o = Object.assign({}, s);
  const cds = [o._cd, ex && entCd(ex)].filter(Boolean).sort(), ed = o._ed != null ? o._ed : (ex ? Number(ex.ed) || 0 : 0);
  ['_cd', '_ed', '_from', '_fromK'].forEach(k => delete o[k]);
  L.unshift(Object.assign({ id, at: Date.now() }, o, { cd: cds[0] || dayIST(), ed })); klSet(L); klDraw();
}
/* ✏️ कुंडली एडिट — केवल उसी दिन जिस दिन बनी, अधिकतम 3 बार */
const ED_MAX = 3;
function dayIST(t) { return new Date((t || Date.now()) + 5.5 * 36e5).toISOString().slice(0, 10); }
function entCd(e) { return e && (e.cd || (e.at ? dayIST(+e.at) : '')) || ''; }
function kpK(x) { return [x.name, x.dob, x.tob, x.place].map(v => String(v || '').trim().toLowerCase()).join('|'); }
function avEditCur() {
  if (!AVK) return showForm();
  const own = klOwn();
  if (own && avKey(own.n, own.d, own.t, own.la, own.lo) === AVK.key) {
    if (!INFRAME) return showForm(); if (!ownCanChange()) return ownBlocked();
    OWNSET = true; showForm(); toast('✏️ अपनी कुंडली का विवरण सुधारें — बदलाव शेष: ' + ownLeft()); return;
  }
  const e = klGet().find(x => x.id === AVK.key), cd = e ? entCd(e) : dayIST(), ed = e ? Number(e.ed) || 0 : 0;
  const newK = async (t, h) => { if (await kModal({ ic: '✏️', t, html: h + '<div class="avm-note">सही विवरण से नई कुंडली बनाई जा सकती है।</div>', okTxt: '＋ नई कुंडली बनाएँ', cancel: 'ठीक है' })) { avClearForm(); showForm(); setTimeout(() => $('#name') && $('#name').focus(), 300); } };
  if (cd !== dayIST()) { const [y, m, d] = cd.split('-'); return newK('अब एडिट नहीं हो सकती', `यह कुंडली <b>${+d} ${HM[+m - 1]} ${y}</b> को बनी थी — कुंडली केवल <b>उसी दिन</b> एडिट हो सकती है जिस दिन बनी।`); }
  if (ed >= ED_MAX) return newK('एडिट सीमा पूरी', `यह कुंडली <b>${ED_MAX} बार</b> एडिट हो चुकी है — अब और बदलाव नहीं हो सकता।`);
  AVS.edit = { id: AVK.key, cd, ed, wasU: !!AVS.unlocked, k: e ? kpK(e) : '' };
  showForm(); toast('✏️ एडिट — बदलाव शेष: ' + (ED_MAX - ed) + ' • केवल आज');
}
window.avEditCur = avEditCur;
function klDraw() {
  const n = document.getElementById('klN'); if (n) n.textContent = klGet().length + (klOwn() ? 1 : 0);
  const b = document.getElementById('klBody'); if (!b) return;
  const q = (document.getElementById('klQ') || {}).value || '', qq = q.trim().toLowerCase(), own = klOwn();
  const row = (x, isOwn) => `<div class="kl-r${isOwn ? ' own' : ''}" data-id="${isOwn ? 'own' : x.id}"><div class="kl-a">${esc((x.name || x.n || '?').trim().charAt(0).toUpperCase())}</div><div class="kl-t"><b>${{ M: '👨 ', F: '👩 ', O: '⚧️ ' }[x.gender || x.g] || ''}${esc(x.name || x.n)}${isOwn ? ' <i>⭐ मेरी कुंडली</i>' : ''}</b><small>${esc((x.dob || x.d).split('-').reverse().join('-'))} • ${esc(x.tob || x.t)} • ${esc((x.place || x.p || '').split(',')[0])}</small></div>${isOwn ? (INFRAME ? `<button type="button" class="kl-ed" data-ownedit="1" aria-label="बदलें">✏️<small>${ownMax() >= 99 ? '∞' : ownLeft() + '/' + ownMax()}</small></button>` : '<span class="kl-pin">📌</span>') : `<button type="button" class="kl-del" data-del="${x.id}" aria-label="हटाएँ">🗑️</button>`}</div>`;
  let h = own ? row(own, 1) : (INFRAME ? `<div class="kl-r own add" data-id="setown"><div class="kl-a">⭐</div><div class="kl-t"><b>अपनी जन्म-कुंडली जोड़ें</b><small>एक बार सेव करें — हमेशा सबसे ऊपर रहेगी</small></div></div>` : '');
  const L = klGet().filter(x => !qq || (x.name || '').toLowerCase().includes(qq) || (x.ename || '').toLowerCase().includes(qq) || (x.place || '').toLowerCase().includes(qq));
  h += L.length ? L.map(x => row(x)).join('') : `<div class="kl-e">${qq ? '🔍 “' + esc(q) + '” नाम की कोई कुंडली नहीं' : 'अभी कोई कुंडली सेव नहीं — कुंडली बनाते ही यहाँ आ जाएगी'}</div>`;
  b.innerHTML = h;
}
function klOpen() { document.getElementById('kl').classList.add('on'); klDraw(); }
function klClose() { document.getElementById('kl').classList.remove('on'); }
window.klOpen = klOpen; window.klClose = klClose;
function klFill(x) {
  const m = { name: x.name || x.n, gender: x.gender || x.g || '', ename: x.ename || '', mobile: x.mobile || '', dob: x.dob || x.d, tob: x.tob || x.t, place: x.place || x.p || '', lat: x.lat != null ? x.lat : x.la, lon: x.lon != null ? x.lon : x.lo, tz: x.tz != null ? x.tz : 5.5 };
  for (const k in m) if ($('#' + k)) $('#' + k).value = m[k];
  $('#placeHint').textContent = m.lat ? '✓ ' + (m.place || '') : ''; gPaint();
}
function klPick(id) {
  klClose(); OWNSET = false; AVS.edit = null;
  if (id === 'setown') { if (!ownCanChange()) return ownBlocked(); avClearForm(); OWNSET = true; showForm(); toast('⭐ अपना सही जन्म विवरण भरें — यह खाते में हमेशा के लिए सेव होगा'); return; }
  const x = id === 'own' ? klOwn() : klGet().find(y => y.id === id); if (!x) return;
  klFill(x); $('#kForm').requestSubmit ? $('#kForm').requestSubmit() : onSubmit({ preventDefault() { } });
}
let OWNSET = false;
/* ⭐ अपनी कुंडली — पहली बार सेव के बाद केवल 3 बदलाव (ऐप में सर्वर तय करता है, बाहर इस फ़ोन पर गिनती) */
function ownN() { if (AVS.inApp) return AVS.bdn; try { return Number(localStorage.getItem('av_kown_n')) || 0; } catch (e) { return 0; } }
function ownMax() { return AVS.inApp ? AVS.bdMax : 3; }
function ownCanChange() { return !klOwn() || ownN() < ownMax(); }
function ownLeft() { return Math.max(0, ownMax() - ownN()); }
function ownBlocked() { kModal({ ic: '🚫', t: 'अपनी कुंडली अब नहीं बदल सकती', html: `अपनी जन्म-कुंडली <b>${ownMax()} बार</b> बदली जा चुकी है — आगे बदलाव के लिए एडमिन से संपर्क करें।`, okTxt: 'ठीक है', cancel: false }); }
function avClearForm() {
  AVS.edit = null;
  ['name', 'ename', 'gender', 'mobile', 'dob', 'tob', 'place', 'lat', 'lon'].forEach(k => { if ($('#' + k)) $('#' + k).value = ''; }); gPaint();
  if ($('#tz')) $('#tz').value = '5.5'; $('#placeHint').textContent = ''; OWNSET = false;
  try { localStorage.removeItem('astrovikass_last'); } catch (e) { }
}
window.avClear = () => { avClearForm(); showForm(); setTimeout(() => $('#name') && $('#name').focus(), 300); toast('🧹 फ़ॉर्म साफ़ — नई कुंडली के लिए विवरण भरें'); };
function klInit() {
  const d = document.createElement('div'); d.id = 'kl';
  d.innerHTML = `<div class="kl-bg" onclick="klClose()"></div><aside class="kl-p"><div class="kl-h"><b>📚 मेरी कुंडलियाँ</b><button type="button" onclick="klClose()" aria-label="बंद">✕</button></div>
  <div class="kl-s"><input id="klQ" placeholder="🔍 नाम से खोजें…" autocomplete="off"></div><button type="button" class="kl-new" onclick="klClose();avClearForm();showForm();setTimeout(()=>$('#name').focus(),300)">＋ नई कुंडली बनाएँ</button>
  <div id="klBody"></div><div class="kl-f">🔒 ये कुंडलियाँ केवल इसी फ़ोन में सेव हैं — किसी सर्वर पर नहीं।</div></aside>`;
  document.body.appendChild(d);
  d.querySelector('#klQ').addEventListener('input', klDraw);
  d.addEventListener('click', async e => {
    if (e.target.closest('[data-ownedit]')) { e.stopPropagation(); if (!ownCanChange()) return ownBlocked(); const o = klOwn(); klClose(); if (o) klFill(o); OWNSET = true; showForm();
      toast('✏️ अपनी कुंडली का विवरण सुधारें — बदलाव शेष: ' + ownLeft()); return; }
    const del = e.target.closest('[data-del]');
    if (del) { e.stopPropagation(); const x = klGet().find(y => y.id === del.dataset.del); if (!x) return;
      if (await kModal({ ic: '🗑️', t: 'कुंडली हटाएँ?', html: `<b>${esc(x.name)}</b> (${esc(x.dob.split('-').reverse().join('-'))}) की कुंडली इस फ़ोन से हट जाएगी।`, okTxt: 'हाँ, हटाएँ' })) { klSet(klGet().filter(y => y.id !== x.id)); klDraw(); toast('कुंडली हटा दी'); } return; }
    const r = e.target.closest('.kl-r'); if (r) klPick(r.dataset.id);
  });
  const fb = document.createElement('button'); fb.type = 'button'; fb.className = 'kl-fab'; fb.onclick = klOpen; fb.innerHTML = '📚 <span>कुंडलियाँ</span> <b id="klN">0</b>';
  document.body.appendChild(fb);
  /* फ़ॉर्म में "साफ़ करें" */
  const go = document.querySelector('#kForm .go');
  if (go) { const c = document.createElement('button'); c.type = 'button'; c.className = 'fclr'; c.innerHTML = '🧹 फ़ॉर्म साफ़ करें'; c.onclick = () => window.avClear(); go.insertAdjacentElement('afterend', c); }
  klDraw(); toApp({ avWho: 1 });
}
document.addEventListener('DOMContentLoaded', klInit);

/* =====================================================================
   विश्लेषण इंजन — दशा (विंशोत्तरी) + दोहरा गोचर (गुरु-शनि) + लाल किताब वर्षफल
   ===================================================================== */
const ASPO = { Mars: [3, 6, 7], Jupiter: [4, 6, 8], Saturn: [2, 6, 9], Rahu: [4, 6, 8], Ketu: [4, 6, 8] };
const aspects = (k, p, h) => { const hp = k.planets[p].house, o = (h - hp + 12) % 12; return (ASPO[p] || [6]).includes(o); };
const infl = (k, p, h) => k.planets[p].house === h || aspects(k, p, h);
const conj = (k, a, b) => k.planets[a].sign === k.planets[b].sign;
const STR = (k, p) => stars(p, k.planets[p]);
const MALE = ['Sun', 'Mars', 'Jupiter'], FEMALE = ['Moon', 'Venus'];
let TR = null;   // अगले 30 वर्ष — हर महीने गुरु/शनि की राशि
function trInit() {
  if (TR) return TR; TR = []; const n = new Date(); let d = new Date(n.getFullYear() - 8, n.getMonth(), 15);   // 8 वर्ष पीछे से (बीते योग मिलान हेतु)
  for (let i = 0; i < 456; i++) { const t = Astro.transit(d); TR.push({ d: new Date(d), J: t.Jupiter, S: t.Saturn, R: t.Rahu }); d = new Date(d.getFullYear(), d.getMonth() + 1, 15); }
  return TR;
}
function dtOf(k, t, houses) {   // 0/1/2 — गुरु व शनि का उस भाव (राशि) पर प्रभाव
  let best = 0; houses.forEach(h => { const S = (k.lagnaSign + h - 1) % 12, j = [0, 4, 6, 8].includes((S - t.J + 12) % 12), s = [0, 2, 6, 9].includes((S - t.S + 12) % 12); best = Math.max(best, (j ? 1 : 0) + (s ? 1 : 0)); }); return best;
}
function tblOf(k, spec) {   // spec: [[ 'L7', 3 ], [ 'in7', 2.5 ], [ 'Venus', 2.5 ] …]
  const T = {}; const add = (p, w) => { T[p] = (T[p] || 0) + w; };
  spec.forEach(([x, w]) => { if (/^L\d+$/.test(x)) add(lordOf(k, +x.slice(1)), w); else if (/^in\d+$/.test(x)) inHouse(k, +x.slice(2)).forEach(p => add(p, w)); else add(x, w); });
  return T;
}
function winFind(k, spec, opt) {
  const T = tblOf(k, spec), N = opt.neg ? tblOf(k, opt.neg) : {}, tr = trInit(), now = new Date();
  const minD = new Date(Math.max(k.birth.getTime() + (opt.minAge || 0) * 365.25 * 864e5, opt.after ? +opt.after : 0)), from = new Date(Math.max(now.getTime() - (opt.past == null ? 5 : opt.past) * 365.25 * 864e5, minD)), to = new Date(from.getTime() + (opt.span || 20) * 365.25 * 864e5);
  const out = [];
  k.dasha.list.forEach(M => M.antar.forEach(a => {
    if (a.end <= from || a.start >= to) return;
    const s = new Date(Math.max(a.start, from)), e = new Date(Math.min(a.end, to));
    let sc = (T[a.lord] || 0) + 0.6 * (T[M.lord] || 0) - (N[a.lord] || 0) - 0.4 * (N[M.lord] || 0);
    const ms = tr.filter(t => t.d >= s && t.d < e).map(t => ({ d: t.d, v: dtOf(k, t, opt.houses) }));
    const best = blk(ms, 2) || blk(ms, 1);
    const tf = ms.length ? ms.reduce((x, m) => x + m.v, 0) / ms.length : 0;
    out.push({ M: M.lord, A: a.lord, s, e, sc, tot: sc + tf * 1.6, blk: best });
  }));
  return out;
}
function blk(ms, need) { let b = null, cur = null; ms.forEach(m => { if (m.v >= need) { if (!cur) cur = { s: m.d, e: m.d, n: 0 }; cur.e = m.d; cur.n++; if (!b || cur.n > b.n) b = Object.assign({}, cur); } else cur = null; }); return b && b.n >= 2 ? b : null; }
function pick(ws) {   // बीता प्रबल योग (मिलान हेतु) + आगे का सबसे पहला प्रबल समय + दूसरा अवसर
  const now = new Date(), eE = w => w.blk ? w.blk.e : w.e, P0 = ws.filter(w => w.sc > 0.4 && eE(w) <= now), pm = P0.length ? Math.max(...P0.map(w => w.tot)) : 0;
  const past = P0.filter(w => w.tot >= pm * 0.72).sort((a, b) => b.s - a.s)[0];
  const r = pickF(ws.filter(w => eE(w) > now)); r.past = past; return r;
}
function pickF(ws) {
  const pos = ws.filter(w => w.sc > 0.4); if (!pos.length) return {};
  const mx = Math.max(...pos.map(w => w.tot)), strong = pos.filter(w => w.tot >= mx * 0.72).sort((a, b) => a.s - b.s);
  const first = strong[0], second = strong.find(w => w.s >= first.e) || pos.filter(w => w !== first && w.s >= first.e).sort((a, b) => b.tot - a.tot)[0];
  return { first, second };
}
const winTxt = w => w ? (w.blk ? `<b>${mY(w.blk.s)} – ${mY(w.blk.e)}</b>` : `<b>${mY(w.s)} – ${mY(w.e)}</b>`) : '';
const winWhy = (w, hs) => w ? `${PHN(w.M)} महादशा में ${PHN(w.A)} अंतर्दशा (${mY(w.s)} – ${mY(w.e)})${w.blk ? `; इसी बीच गोचर में गुरु${w.blk.n ? ' व शनि' : ''} ${hs} पर प्रभाव डालेंगे` : ''}` : '';
const ageAt = (k, d) => Math.floor((d - k.birth) / (365.25 * 864e5));
/* लाल किताब वर्षफल — आने वाले सालों में ग्रह किसी खाने में */
function lkYears(p, hs, n) {
  if (!AVK) return []; const o = AVK.o, run = LKX.ageOn(AVK.B, new Date()) + 1, out = [];
  for (let r = run; r < run + (n || 12) && r <= 120; r++) { const v = LKX.varsh(o, r); if (hs.includes(v[p])) out.push(LKX.bday(AVK.B, r - 1).getFullYear()); }
  return out;
}
const yrsTxt = a => a.length ? a.slice(0, 5).map(y => y + '–' + String(y + 1).slice(2)).join(', ') : '';

/* ---------- विवाह की दिशा (सप्तम भाव की राशि) ---------- */
const DISHA = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];
function vivahDisha(k) {
  const s7 = (k.lagnaSign + 6) % 12, l7 = lordOf(k, 7), h7 = k.planets[l7].house;
  const dist = [12, 9, 3].includes(h7) ? 'दूर (दूसरे शहर/प्रदेश में) होने के संकेत' : [1, 2, 4, 7].includes(h7) ? 'पास ही (आसपास के क्षेत्र/जान-पहचान में) होने के संकेत' : 'मध्यम दूरी पर होने के संकेत';
  return { d: DISHA[s7 % 4], s7, l7, dist, sd: DISHA[k.planets[l7].sign % 4] };
}
/* ---------- संतान विचार — पंचम भाव, पंचमेश, गुरु, सप्तांश (D7) ---------- */
function d7Sign(lon) { const s = Math.floor(lon / 30), part = Math.floor((lon % 30) / (30 / 7)), st = s % 2 === 0 ? s : (s + 6) % 12; return (st + part) % 12; }
function santan(k) {
  const q = k.planets, s5 = (k.lagnaSign + 4) % 12, L5 = lordOf(k, 5), in5 = inHouse(k, 5), why = [];
  let sc = 0;
  if ([3, 7, 11].includes(s5)) { sc += 1.5; why.push(K.SIGN[s5] + ' (जल/बहु-संतति राशि) पंचम में'); }
  else if ([2, 4, 5].includes(s5)) { sc -= 1; why.push(K.SIGN[s5] + ' (अल्प-संतति राशि) पंचम में'); }
  else if ([1, 6, 9].includes(s5)) { sc += 0.5; why.push(K.SIGN[s5] + ' (मध्यम संतति राशि) पंचम में'); }
  in5.forEach(p => { const w = { Jupiter: 1.5, Moon: 1, Venus: 1, Mercury: 0.3, Mars: 0, Sun: -0.7, Saturn: -1, Rahu: -1, Ketu: -0.8 }[p]; sc += w; why.push(PHN(p) + ' पंचम भाव में' + (w > 0 ? ' — शुभ' : w < 0 ? ' — संतति कम/देर' : '')); });
  const l5s = STR(k, L5), l5h = q[L5].house;
  if (l5s >= 4 || [1, 4, 5, 7, 9, 10, 11].includes(l5h)) { sc += 1; why.push('पंचमेश ' + PHN(L5) + ' ' + l5h + 'वें भाव में बलवान'); }
  if ([6, 8, 12].includes(l5h) || l5s <= 2) { sc -= 1.2; why.push('पंचमेश ' + PHN(L5) + ' ' + l5h + 'वें भाव में / कमज़ोर'); }
  const js = STR(k, 'Jupiter'); if (js >= 4) { sc += 1; why.push('संतान कारक गुरु बलवान'); } if (js <= 2 || [6, 8, 12].includes(q.Jupiter.house)) { sc -= 1; why.push('संतान कारक गुरु कमज़ोर/' + q.Jupiter.house + 'वें भाव में'); }
  if (aspects(k, 'Jupiter', 5)) { sc += 0.8; why.push('गुरु की पंचम पर दृष्टि'); }
  /* सप्तांश */
  const d7L = d7Sign(k.asc), d75 = (d7L + 4) % 12, d7lord = Astro.SIGN_LORD[d75], d7 = {}; P.forEach(p => d7[p] = d7Sign(q[p].lon));
  const d7in5 = P.filter(p => d7[p] === d75), d7lh = (d7[d7lord] - d7L + 12) % 12 + 1;
  if ([1, 4, 5, 7, 9, 10].includes(d7lh)) { sc += 0.7; why.push('सप्तांश (D7) में पंचमेश ' + PHN(d7lord) + ' शुभ भाव में'); } else if ([6, 8, 12].includes(d7lh)) { sc -= 0.7; why.push('सप्तांश (D7) में पंचमेश ' + PHN(d7lord) + ' ' + d7lh + 'वें भाव में'); }
  d7in5.forEach(p => { if (['Jupiter', 'Venus', 'Moon'].includes(p)) sc += 0.4; if (['Saturn', 'Rahu', 'Ketu'].includes(p)) sc -= 0.4; });
  const n = sc <= -2 ? '1 (देर से, उपाय सहित)' : sc < 0 ? '1' : sc < 1.5 ? '1–2' : sc < 3 ? '2' : sc < 4.5 ? '2–3' : '3 या अधिक';
  const nNum = sc < 0 ? 1 : sc < 3 ? 2 : 3;
  /* पुत्र-पुत्री: क्रम से पंचम, सप्तम, नवम (पंचम से 1, 3, 5) */
  const g = h => { const s = (k.lagnaSign + h - 1) % 12, lo = Astro.SIGN_LORD[s], occ = inHouse(k, h); let m = (s % 2 === 0 ? 1 : -1) + (MALE.includes(lo) ? 1 : FEMALE.includes(lo) ? -1 : 0);
    occ.forEach(p => { if (MALE.includes(p)) m += 0.8; if (FEMALE.includes(p)) m -= 0.8; }); if (h === 5) d7in5.forEach(p => { if (MALE.includes(p)) m += 0.5; if (FEMALE.includes(p)) m -= 0.5; }); return m; };
  const seq = [5, 7, 9].slice(0, nNum).map((h, i) => { const m = g(h); return { i: i + 1, h, g: m > 0.3 ? 'पुत्र' : m < -0.3 ? 'पुत्री' : 'पुत्र/पुत्री (बराबर)', m }; });
  const sons = seq.filter(x => x.g === 'पुत्र').length, dau = seq.filter(x => x.g === 'पुत्री').length;
  const twins = [2, 5, 8, 11].includes(s5) && sc >= 1.5;
  return { sc, n, seq, sons, dau, twins, why, L5, s5, d7L, d75, d7lord, d7in5 };
}

/* ---------- सिद्धांत — प्रश्नोत्तर ---------- */
const ordH = s => String(s).replace(/(^|[^\d])1वें/g, '$1पहले').replace(/(^|[^\d])2वें/g, '$1दूसरे').replace(/(^|[^\d])3वें/g, '$1तीसरे').replace(/(^|[^\d])4वें/g, '$1चौथे').replace(/(^|[^\d])6वें/g, '$1छठे');
function avQA(k) {
  const q = k.planets, Q = [], now = new Date(), age = ageAt(k, now), GN = (AVK && AVK.u.g) || '', SP = GN === 'M' ? 'पत्नी' : GN === 'F' ? 'पति' : 'जीवनसाथी', KAR = GN === 'M' ? 'Venus' : GN === 'F' ? 'Jupiter' : '';
  const add = (id, ic, t, a, s) => Q.push({ id, ic, t, a: ordH(a), s: s || '' });
  const pastL = w => w.past ? `<p class="qa-past">🔙 बीते वर्षों का प्रबल योग: ${winTxt(w.past)} <small>(${PHN(w.past.M)}–${PHN(w.past.A)})</small> — यदि इसी अवधि में यह घटना हो चुकी है, तो कुंडली व जन्म समय सही है।</p>` : '';
  const ans = (w, hs) => pastL(w) + (w.first ? `📌 ${w.past ? 'आगे का' : 'सबसे'} संभावित समय: ${winTxt(w.first)}<div class="qa-why">कारण: ${winWhy(w.first, hs)}</div>${w.second ? `<p>🔁 दूसरा प्रबल अवसर: ${winTxt(w.second)} <small>(${PHN(w.second.M)}–${PHN(w.second.A)})</small></p>` : ''}` : '<p>अगले 20 वर्षों में कोई विशेष प्रबल समय नहीं बन रहा — दशा सामान्य है।</p>');
  /* 1 नौकरी कब */
  const job = pick(winFind(k, [['L10', 3], ['in10', 2.5], ['L6', 2], ['Sun', 1.2], ['Saturn', 1.5], ['L11', 1.2], ['L2', 0.8]], { houses: [10, 6], minAge: 18, neg: [['L8', 1], ['L12', 0.8]] }));
  add('job', '💼', 'नौकरी कब लगेगी?', (age >= 30 ? '<p class="qa-why">यदि नौकरी लग चुकी है, तो यही समय पदोन्नति / नई व बेहतर नौकरी का है।</p>' : '') + ans(job, 'दशम (कर्म) भाव') + (lkYears('Saturn', [10, 11, 2]).length ? `<p>📕 लाल किताब वर्षफल: ${yrsTxt(lkYears('Saturn', [10, 11, 2]))} में शनि कर्म/लाभ खाने में — रोज़गार के लिए शुभ।</p>` : ''), job.first ? 'नौकरी: ' + mY(job.first.blk ? job.first.blk.s : job.first.s) + ' – ' + mY(job.first.blk ? job.first.blk.e : job.first.e) : '');
  /* 2 नौकरी या व्यवसाय */
  let J = 0, Bz = 0; const jr = [], br = []; const l10 = lordOf(k, 10), h10 = q[l10].house, l7 = lordOf(k, 7);
  if ([6, 10, 2].includes(h10)) { J += 2; jr.push('दशमेश ' + PHN(l10) + ' ' + h10 + 'वें (सेवा/कर्म) भाव में'); }
  if ([7, 11, 3].includes(h10)) { Bz += 2; br.push('दशमेश ' + PHN(l10) + ' ' + h10 + 'वें (व्यापार/लाभ) भाव में'); }
  if ([1, 5, 9].includes(h10)) { J += 0.8; Bz += 0.8; }
  inHouse(k, 7).forEach(p => { if (['Mercury', 'Venus', 'Jupiter', 'Rahu', 'Moon'].includes(p)) { Bz += 1.3; br.push(PHN(p) + ' सप्तम (साझेदारी) भाव में'); } });
  if ([10, 11].includes(q[l7].house)) { Bz += 1.8; br.push('सप्तमेश ' + PHN(l7) + ' ' + q[l7].house + 'वें भाव में'); }
  inHouse(k, 6).forEach(p => { if (['Sun', 'Saturn', 'Mars', 'Jupiter'].includes(p)) { J += 1.2; jr.push(PHN(p) + ' छठे (सेवा) भाव में'); } });
  if (STR(k, 'Mercury') >= 4) { Bz += 1.4; br.push('व्यापार कारक बुध बलवान'); }
  if (STR(k, 'Saturn') >= 4) { J += 1.4; jr.push('सेवा कारक शनि बलवान'); }
  if ([10, 1, 11, 9].includes(q.Sun.house) && STR(k, 'Sun') >= 3) { J += 1.5; jr.push('सूर्य ' + q.Sun.house + 'वें भाव में — सरकारी/प्रशासनिक झुकाव'); }
  if ([10, 11].includes(q.Rahu.house)) { Bz += 1; br.push('राहु ' + q.Rahu.house + 'वें भाव में — जोखिम वाला व्यापार'); }
  if (q.Jupiter.house === 10) { J += 1; jr.push('गुरु दशम में — प्रतिष्ठित सेवा/शिक्षण'); }
  if (AVK && AVK.o.cha.Mercury === 7) { Bz += 1; br.push('लाल किताब: बुध पक्के घर (7) में'); }
  if (AVK && AVK.o.cha.Saturn === 10) { J += 1; jr.push('लाल किताब: शनि पक्के घर (10) में'); }
  const jp = Math.round(100 * (J + 0.5) / (J + Bz + 1)), bz = 100 - jp;
  const vj = jp >= 60 ? 'नौकरी अधिक अनुकूल' : bz >= 60 ? 'व्यवसाय अधिक अनुकूल' : 'दोनों संभव — नौकरी के साथ साइड-बिज़नेस सबसे उत्तम';
  add('jobbiz', '🏪', 'नौकरी करें या व्यवसाय?', `<div class="qa-meter"><span style="width:${jp}%">नौकरी ${jp}%</span><i style="width:${bz}%">व्यवसाय ${bz}%</i></div><p>✅ <b>${vj}</b></p>${jr.length ? `<p class="qa-why">नौकरी के पक्ष में: ${jr.join('; ')}</p>` : ''}${br.length ? `<p class="qa-why">व्यवसाय के पक्ष में: ${br.join('; ')}</p>` : ''}<p>सबसे उपयुक्त क्षेत्र: <b>${K.CAREER[l10].slice(0, 4).join(', ')}</b></p>`, vj + ` (नौकरी ${jp}%, व्यवसाय ${bz}%)`);
  /* 3 सरकारी नौकरी */
  let G = 0; const gr = [];
  if ([10, 11, 1, 9].includes(q.Sun.house)) { G += 1.5; gr.push('सूर्य ' + q.Sun.house + 'वें भाव में'); } if (['uchch', 'swa'].includes(q.Sun.dignity)) { G += 1.5; gr.push('सूर्य ' + K.DIG[q.Sun.dignity] + ' में'); }
  if (l10 === 'Sun' || conj(k, 'Sun', l10)) { G += 1.2; gr.push('सूर्य का दशम भाव से संबंध'); } if (q.Jupiter.house === 10 || aspects(k, 'Jupiter', 10)) { G += 0.8; gr.push('गुरु का दशम पर प्रभाव'); }
  if (q.Mars.house === 10 || q.Mars.dignity === 'uchch') { G += 0.8; gr.push('मंगल बलवान — पुलिस/सेना/तकनीकी सेवा'); } if (STR(k, 'Sun') <= 2) { G -= 1; gr.push('सूर्य कमज़ोर'); }
  const gv = G >= 3 ? 'प्रबल' : G >= 1.5 ? 'मध्यम' : 'कमज़ोर';
  const gw = pick(winFind(k, [['Sun', 3], ['L10', 2], ['in10', 1.5], ['Jupiter', 1], ['Mars', 0.8]], { houses: [10], minAge: 18 }));
  add('govt', '🏛️', 'सरकारी नौकरी के योग?', `<p>सरकारी नौकरी का योग: <b>${gv}</b></p>${gr.length ? `<p class="qa-why">${gr.join('; ')}</p>` : ''}${G >= 1.5 && gw.first ? `<p>📌 प्रयास का सर्वश्रेष्ठ समय: ${winTxt(gw.first)}</p>` : ''}${G < 1.5 ? '<p>निजी क्षेत्र/अपने काम में सफलता अधिक; सरकारी प्रयास हेतु रविवार को सूर्य को जल दें।</p>' : ''}`, 'सरकारी नौकरी योग: ' + gv);
  /* 4 विवाह कब */
  const mar = pick(winFind(k, [['L7', 3], ['in7', 2.5], ['Venus', GN === 'F' ? 1.5 : 2.5], ['Jupiter', GN === 'F' ? 2.8 : GN === 'M' ? 1 : 1.8], ['L2', 1.3], ['L11', 1.3], ['L1', 0.5]].concat(GN === 'F' ? [['Mars', 0.8]] : []), { houses: [7, 1], minAge: 21, neg: [['L6', 0.6], ['L8', 0.8]] }));
  const late = inHouse(k, 7).some(p => ['Saturn', 'Rahu', 'Ketu', 'Sun'].includes(p)) || (GN !== 'F' && (q.Venus.dignity === 'neech' || q.Venus.combust)) || (GN === 'F' && (q.Jupiter.dignity === 'neech' || q.Jupiter.combust || [6, 8, 12].includes(q.Jupiter.house))) || q.Saturn.house === 1 || aspects(k, 'Saturn', 7);
  const vy = lkYears('Venus', [7, 2, 1], 15);
  add('marriage', '💍', 'विवाह कब होगा?', (KAR ? `<p class="qa-why">${SP}-कारक ${PHN(KAR)} ${q[KAR].house}वें भाव में, ${K.DIG[q[KAR].dignity] || ''} — ${STR(k, KAR) >= 4 ? 'विवाह-सुख का योग अच्छा' : STR(k, KAR) <= 2 ? 'कारक कमज़ोर, उपाय लाभकारी' : 'सामान्य'}।</p>` : '') + (age >= 35 ? '<p class="qa-why">यदि विवाह हो चुका है, तो नीचे का समय दांपत्य में शुभ घटनाओं (उन्नति, सुख, संतान-समाचार) का है।</p>' : '') + ans(mar, 'सप्तम भाव') + (late ? '<p>⏳ ग्रह स्थिति से विवाह में कुछ देरी का योग है — उपरोक्त समय में प्रयास तेज़ करें।</p>' : '') + (vy.length ? `<p>📕 लाल किताब वर्षफल: ${yrsTxt(vy)} में शुक्र विवाह-योग वाले खाने में।</p>` : ''), mar.first ? 'विवाह: ' + mY(mar.first.blk ? mar.first.blk.s : mar.first.s) + ' – ' + mY(mar.first.blk ? mar.first.blk.e : mar.first.e) : '');
  /* 5 विवाह की दिशा */
  const vd = vivahDisha(k);
  add('disha', '🧭', 'विवाह किस दिशा में होगा?', `<p>सप्तम भाव में <b>${K.SIGN[vd.s7]} (${vd.s7 + 1})</b> राशि है — अतः विवाह <b>${vd.d} दिशा</b> में होने का योग है।</p><p class="qa-why">सप्तमेश ${PHN(vd.l7)} ${q[vd.l7].house}वें भाव में — ${vd.dist}। सहायक दिशा (सप्तमेश की राशि से): ${vd.sd}।</p>`, 'विवाह की दिशा: ' + vd.d);
  /* 6 प्रेम या अरेंज */
  let LV = 0; const lr = []; const L5 = lordOf(k, 5);
  if (q[L5].house === 7 || q[l7].house === 5) { LV += 2; lr.push('पंचम-सप्तम भाव के स्वामियों का परिवर्तन/संबंध'); } if (conj(k, L5, l7)) { LV += 1.5; lr.push('पंचमेश-सप्तमेश युति'); }
  if ([5, 7].includes(q.Venus.house) && (conj(k, 'Venus', 'Mars') || conj(k, 'Venus', 'Rahu'))) { LV += 1.5; lr.push('शुक्र के साथ मंगल/राहु'); } if ([5, 7].includes(q.Rahu.house)) { LV += 1; lr.push('राहु ' + q.Rahu.house + 'वें भाव में'); }
  if (q.Moon.house === 5 || q.Venus.house === 5) { LV += 0.8; lr.push('पंचम में चंद्र/शुक्र — भावुक प्रेम'); }
  if (GN === 'F' && [5, 7].includes(q.Mars.house) && conj(k, 'Mars', 'Venus')) { LV += 1; lr.push('स्त्री कुंडली में मंगल-शुक्र युति'); } if (q.Jupiter.house === 7 || aspects(k, 'Jupiter', 7)) { LV -= 1; lr.push('सप्तम पर गुरु — परिवार की सहमति/अरेंज'); }
  const lv = LV >= 2.5 ? 'प्रेम विवाह के योग प्रबल' : LV >= 1.2 ? 'प्रेम संबंध होगा, विवाह परिवार की सहमति से (लव-कम-अरेंज)' : 'अरेंज (परिवार द्वारा तय) विवाह के योग अधिक';
  add('love', '💞', 'प्रेम विवाह या अरेंज?', `<p>✅ <b>${lv}</b></p>${lr.length ? `<p class="qa-why">${lr.join('; ')}</p>` : ''}`, lv);
  /* 7 संतान */
  const mW = mar.past || (age < 26 ? mar.first : null), mAt = mW ? new Date((mW.blk ? mW.blk.s : mW.s).getTime() + 300 * 864e5) : 0;   // विवाह (बीता, या कम आयु में आगे का) के बाद
  const st = santan(k), cw = pick(winFind(k, [['L5', 3], ['in5', 2], ['Jupiter', 2.5], ['L9', 1.3], ['Moon', 0.5]], { houses: [5, 9], minAge: 23, after: mAt }));
  add('child', '👶', 'संतान कब और कितनी?', (age >= 45 ? '<p class="qa-why">आयु अनुसार — यदि संतान हो चुकी है तो बताया गया समय संतान से शुभ समाचार का है।</p>' : '') + `<p>संतान संख्या का संकेत: <b>${st.n}</b>${st.sons || st.dau ? ` — <b>${st.sons} पुत्र, ${st.dau} पुत्री</b> की प्रबलता` : ''}${st.twins ? ' • जुड़वाँ संतान का भी योग' : ''}</p><p>क्रम: ${st.seq.map(x => `${['पहली', 'दूसरी', 'तीसरी'][x.i - 1]} संतान — <b>${x.g}</b>`).join(' • ')}</p>${pastL(cw)}${cw.first ? `<p>📌 संतान-प्राप्ति का ${cw.past ? 'आगे का ' : ''}प्रबल समय${mAt ? ' (विवाह के बाद)' : ''}: ${winTxt(cw.first)}</p>${cw.second ? `<p>🔁 दूसरा अवसर: ${winTxt(cw.second)}</p>` : ''}` : ''}<p class="qa-why">पति-पत्नी दोनों की कुंडली देखकर पुष्टि करें — दोनों में योग हो तो फल पक्का।</p>`, 'संतान: ' + st.n + ' (' + st.sons + ' पुत्र, ' + st.dau + ' पुत्री)');
  /* 8 धन */
  const dh = pick(winFind(k, [['L2', 2.5], ['L11', 2.5], ['in2', 1.3], ['in11', 1.3], ['Jupiter', 2], ['Venus', 1.3], ['L9', 1]], { houses: [2, 11], minAge: 18, neg: [['L12', 0.8], ['L8', 0.8]] }));
  const l2 = lordOf(k, 2), l11 = lordOf(k, 11);
  add('money', '💰', 'धन लाभ / उन्नति कब?', ans(dh, 'धन व लाभ भाव') + `<p class="qa-why">आय के मुख्य स्रोत: धनेश ${PHN(l2)} (${q[l2].house}वाँ भाव — ${K.HOUSE[q[l2].house]}), लाभेश ${PHN(l11)} (${q[l11].house}वाँ भाव — ${K.HOUSE[q[l11].house]})</p>`, dh.first ? 'धन लाभ: ' + mY(dh.first.s) : '');
  /* 9 मकान */
  const mk = pick(winFind(k, [['L4', 3], ['in4', 2], ['Mars', 1.5], ['Venus', 1.3], ['Saturn', 1], ['Moon', 1], ['L11', 1]], { houses: [4], minAge: 22 }));
  add('home', '🏠', 'अपना मकान / वाहन कब?', ans(mk, 'चतुर्थ (भवन) भाव') + (q.Saturn.house === 4 || inHouse(k, 4).includes('Rahu') ? '<p>⚠️ मकान के कागज़ात व सौदे में धोखे से सावधान।</p>' : ''), mk.first ? 'मकान: ' + mY(mk.first.s) : '');
  /* 10 विदेश */
  let F = 0; const fr = []; const l12 = lordOf(k, 12), l9 = lordOf(k, 9);
  if ([12, 9, 7, 10, 1].includes(q.Rahu.house)) { F += 1.5; fr.push('राहु ' + q.Rahu.house + 'वें भाव में'); } if ([9, 12, 3].includes(q[l12].house)) { F += 1.3; fr.push('व्ययेश ' + PHN(l12) + ' ' + q[l12].house + 'वें भाव में'); }
  if (q.Moon.house === 12 || q.Moon.house === 9) { F += 1; fr.push('चंद्र ' + q.Moon.house + 'वें भाव में'); } if (inHouse(k, 12).length >= 2) { F += 1; fr.push('द्वादश भाव में ' + inHouse(k, 12).map(PHN).join(', ')); }
  if ([12, 3].includes(q[l9].house)) { F += 0.8; fr.push('भाग्येश ' + PHN(l9) + ' ' + q[l9].house + 'वें भाव में'); }
  const fv = F >= 3 ? 'विदेश जाने/बसने के योग प्रबल' : F >= 1.5 ? 'विदेश यात्रा के योग (बसना कम)' : 'विदेश योग कमज़ोर — देश में ही उन्नति अधिक';
  const fw = pick(winFind(k, [['L12', 2.5], ['in12', 2], ['Rahu', 2.5], ['L9', 1.5], ['L3', 1], ['Ketu', 1]], { houses: [12, 9], minAge: 18 }));
  add('foreign', '✈️', 'विदेश जाने के योग?', `<p>✅ <b>${fv}</b></p>${fr.length ? `<p class="qa-why">${fr.join('; ')}</p>` : ''}${F >= 1.5 && fw.first ? `<p>📌 सबसे प्रबल समय: ${winTxt(fw.first)}</p>` : ''}`, fv);
  /* 11 स्वास्थ्य */
  const hw = winFind(k, [['L6', 2], ['L8', 3], ['L12', 1.2], ['in8', 2], ['in6', 1], ['Saturn', 0.8], ['Rahu', 0.8], ['Mars', 0.6]], { houses: [8, 1], span: 12 }).filter(w => w.sc >= 2).sort((a, b) => b.tot - a.tot).slice(0, 2).sort((a, b) => a.s - b.s);
  const L = K.LAGNA[k.lagnaSign];
  add('health', '❤️', 'स्वास्थ्य — कब सावधानी रखें?', `<p>ध्यान देने वाले अंग: <b>${L.health}</b></p>${hw.length ? `<p>⚠️ अगले 12 वर्षों में सावधानी का समय: ${hw.map(w => `<b>${mY(w.s)} – ${mY(w.e)}</b> (${PHN(w.M)}–${PHN(w.A)})`).join(', ')}</p>` : '<p>✅ अगले 12 वर्षों में कोई बड़ा स्वास्थ्य संकट-काल नहीं।</p>'}`, hw.length ? 'सावधानी: ' + hw.map(w => mY(w.s)).join(', ') : 'स्वास्थ्य सामान्य');
  /* 12 अभी का समय */
  const cm = k.dasha.list.find(d => d.start <= now && d.end > now) || k.dasha.list[0], ca = cm.antar.find(a => a.start <= now && a.end > now) || cm.antar[0], na = cm.antar[cm.antar.indexOf(ca) + 1];
  const sM = STR(k, cm.lord), sA = STR(k, ca.lord), tv = sM + sA >= 8 ? 'बहुत अच्छा — उन्नति, नए अवसर' : sM + sA >= 6 ? 'सामान्य से अच्छा — मेहनत का पूरा फल' : sM + sA >= 4 ? 'मिश्रित — धैर्य व सावधानी से' : 'संघर्ष का समय — उपाय अवश्य करें';
  add('now', '📈', 'अभी का समय कैसा है?', `<p><b>${tv}</b></p><p class="qa-why">${PHN(cm.lord)} महादशा (${yr(cm.end)} तक) • ${PHN(ca.lord)} अंतर्दशा (${dMY(ca.end)} तक) — सक्रिय विषय: ${K.HOUSE[q[cm.lord].house]}, ${K.HOUSE[q[ca.lord].house]}</p>${na ? `<p>अगला बदलाव: <b>${dMY(ca.end)}</b> से ${PHN(na.lord)} अंतर्दशा — ${STR(k, na.lord) >= 4 ? 'बेहतर समय' : STR(k, na.lord) <= 2 ? 'सावधानी का समय' : 'सामान्य'}</p>` : ''}`, 'अभी: ' + tv);
  return Q;
}

/* =====================================================================
   🔴 गहन फलादेश — केवल सुप्रीम (ज्योतिषी पैनल)। बिना नरमी के, समय-सहित।
   ===================================================================== */
function periodsOf(k, pls, yrs) {   // अगले yrs वर्षों में जिन अंतर्दशाओं में ये ग्रह सक्रिय
  const now = new Date(), to = new Date(now.getTime() + (yrs || 12) * 365.25 * 864e5), out = [];
  k.dasha.list.forEach(M => M.antar.forEach(a => { if (a.end <= now || a.start >= to) return; const hitA = pls.includes(a.lord), hitM = pls.includes(M.lord); if (!hitA) return;
    out.push({ s: new Date(Math.max(a.start, now)), e: new Date(Math.min(a.end, to)), w: hitM ? 2 : 1, t: PHN(M.lord) + '–' + PHN(a.lord) }); }));
  out.sort((a, b) => b.w - a.w || a.s - b.s); return out.slice(0, 3).sort((a, b) => a.s - b.s);
}
function lk35(pls) { if (!AVK) return ''; const run = LKX.ageOn(AVK.B, new Date()), ds = LKX.dashas(AVK.o, 110).filter(x => x.to > run && x.from < run + 15 && pls.includes(x.p)); return ds.map(x => `${PHN(x.p)} (${LKX.bday(AVK.B, x.from).getFullYear()}–${LKX.bday(AVK.B, x.to).getFullYear()})`).join(', '); }
function deepFlags(k) {
  const q = k.planets, F = [], L = h => lordOf(k, h), IN = h => inHouse(k, h), age = ageAt(k, new Date()), ch = AVK ? AVK.o.cha : {};
  const SPW = (AVK && AVK.u.g) === 'M' ? 'पत्नी' : (AVK && AVK.u.g) === 'F' ? 'पति' : 'जीवनसाथी';
  const f = (sev, ic, t, txt, pls, u) => F.push({ sev, ic, t, txt: ordH(txt).replace(/जीवनसाथी/g, SPW), pls: [...new Set(pls.filter(Boolean))], u });
  /* दुर्घटना / हथियार / ऑपरेशन */
  let a = 0; const ar = [];
  if ([1, 4, 8].includes(q.Mars.house)) { a++; ar.push('मंगल ' + q.Mars.house + 'वें भाव में'); } if (conj(k, 'Mars', 'Saturn')) { a += 1.5; ar.push('मंगल-शनि युति'); } if (conj(k, 'Mars', 'Rahu')) { a += 1.5; ar.push('मंगल-राहु युति (अंगारक)'); }
  if (conj(k, 'Mars', 'Ketu')) { a++; ar.push('मंगल-केतु युति'); } if (q.Ketu.house === 8 || q.Rahu.house === 8) { a++; ar.push((q.Ketu.house === 8 ? 'केतु' : 'राहु') + ' अष्टम में'); } if (aspects(k, 'Saturn', q.Mars.house) || aspects(k, 'Mars', q.Saturn.house)) { a += 0.7; ar.push('शनि-मंगल दृष्टि संबंध'); }
  if (ch.Mars === 8 || ch.Saturn === 1) { a += 0.7; ar.push('लाल किताब: ' + (ch.Mars === 8 ? 'मंगल खाना 8' : 'शनि खाना 1')); }
  if (a >= 1) f(a >= 2.5 ? 3 : 2, '⚔️', 'दुर्घटना, चोट, हथियार व ऑपरेशन का भय', `${ar.join('; ')} — वाहन दुर्घटना, धारदार हथियार/धातु, मशीन, ऊँचाई से गिरने या आग से चोट और ऑपरेशन (सर्जरी) का योग है। ${a >= 2.5 ? 'यह योग प्रबल है — दशा-काल में अत्यधिक सावधानी ज़रूरी।' : ''}`, ['Mars', 'Saturn', 'Rahu', 'Ketu', L(8)], 'मंगलवार को हनुमान चालीसा व सुंदरकांड; मीठी तंदूरी रोटी कुत्तों को; बहते पानी में रेवड़ी; वाहन तेज़ न चलाएँ; लाल रूमाल पास रखें।');
  /* आयु / मारक */
  const m8 = IN(8).some(p => ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun'].includes(p)) || STR(k, L(8)) <= 2 || [6, 8, 12].includes(q[L(1)].house);
  if (m8 || age >= 55) f(age >= 60 || (m8 && STR(k, L(1)) <= 2) ? 3 : 2, '🕯️', age >= 55 ? 'मारक काल — आयु व गंभीर रोग' : 'गंभीर बीमारी / अस्पताल का भय', `${m8 ? 'अष्टम भाव/अष्टमेश पीड़ित' + (STR(k, L(1)) <= 2 ? ', लग्नेश भी कमज़ोर' : '') + ' — ' : ''}मारक ग्रह (द्वितीयेश ${PHN(L(2))}, सप्तमेश ${PHN(L(7))}) व अष्टमेश ${PHN(L(8))} की दशा में ${age >= 55 ? 'जीवन के लिए कठिन काल — गंभीर रोग, अस्पताल व आयु-संकट का भय।' : 'अचानक गंभीर बीमारी, अस्पताल में भर्ती या जान-जोखिम वाली स्थिति का भय।'}`, [L(2), L(7), L(8)], 'महामृत्युंजय मंत्र (रोज़ 108); शिवलिंग पर जल-दूध; दान: कंबल, तिल, औषधि; नियमित स्वास्थ्य जाँच।');
  /* तलाक / अलगाव */
  const in7 = IN(7), bad7 = in7.filter(p => ['Saturn', 'Rahu', 'Ketu', 'Sun', 'Mars'].includes(p));
  if (bad7.length && (STR(k, 'Venus') <= 3 || [6, 8, 12].includes(q[L(7)].house)) || bad7.length >= 2 || (q.Venus.combust && [6, 8, 12].includes(q.Venus.house)))
    f(bad7.length >= 2 ? 3 : 2, '💔', 'विवाह-विच्छेद / अलगाव का योग', `सप्तम भाव में ${bad7.map(PHN).join(' + ') || 'पीड़ा'}${[6, 8, 12].includes(q[L(7)].house) ? ', सप्तमेश ' + q[L(7)].house + 'वें भाव में' : ''}${STR(k, 'Venus') <= 2 ? ', शुक्र कमज़ोर' : ''} — दांपत्य में गहरा कलह, जीवनसाथी से दूरी, अलग रहना या तलाक तक की स्थिति बन सकती है। ससुराल पक्ष से विवाद व कोर्ट तक मामला जाने का भय।`, [L(7), 'Venus', ...bad7], 'जीवनसाथी के साथ मिलकर शिव-पार्वती पूजा; शुक्रवार को सफ़ेद वस्तु दान; घर में चाँदी की ठोस गोली; विवाह के बाद ससुराल से चाँदी लें।');
  /* कोर्ट / जेल */
  const cj = ([12].includes(q.Rahu.house) || q.Saturn.house === 12) && ([12, 6, 8].includes(q[L(6)].house) || conj(k, 'Saturn', 'Rahu') || conj(k, 'Mars', 'Saturn')) || (q.Rahu.house === 6 && conj(k, 'Rahu', 'Saturn')) || ch.Rahu === 12 && ch.Saturn === 12;
  if (cj || (q.Saturn.house === 12 && q.Rahu.house === 6)) f(2, '⚖️', 'मुकदमा, पुलिस-कचहरी, झूठे आरोप', 'राहु/शनि का द्वादश-षष्ठ से संबंध — मुकदमे, पुलिस केस, झूठे आरोप, कारावास/बंधन जैसी स्थिति या लंबे समय तक अस्पताल में रहने का भय। किसी की ज़मानत न लें, गैर-कानूनी काम से पूरी दूरी रखें।', ['Rahu', 'Saturn', L(6), L(12)], 'सिरहाने सौंफ-खांड रखें; रसोई में बैठकर भोजन; शनिवार को सरसों तेल दान; झूठ व वादाखिलाफ़ी से बचें।');
  /* कर्ज */
  if ([2, 11, 1].includes(q[L(6)].house) || (IN(2).some(p => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p)) && STR(k, L(2)) <= 3) || [6, 8, 12].includes(q[L(2)].house) && [6, 8, 12].includes(q[L(11)].house))
    f(2, '💸', 'कर्ज़ और धन-फँसाव', `ऋण भाव (षष्ठ) का धन/लाभ भाव से संबंध या धन भाव पीड़ित — कर्ज़ बढ़ने, उधार दिया पैसा डूबने, EMI/लोन में फँसने और धन रुकने का योग।`, [L(6), L(2), 'Rahu', 'Saturn'], 'मंगलवार को ऋणमोचन मंगल स्तोत्र; किसी को उधार न दें; बहते पानी में मसूर दाल; पहली किस्त मंगलवार को चुकाएँ।');
  /* अवसाद */
  if (conj(k, 'Moon', 'Saturn') || conj(k, 'Moon', 'Rahu') || conj(k, 'Moon', 'Ketu') || ([8, 12].includes(q.Moon.house) && STR(k, 'Moon') <= 2) || q.Moon.dignity === 'neech')
    f(conj(k, 'Moon', 'Rahu') || conj(k, 'Moon', 'Saturn') ? 3 : 2, '🌑', 'मानसिक दबाव, अवसाद, भय', `चंद्र ${conj(k, 'Moon', 'Saturn') ? 'शनि (विष योग)' : conj(k, 'Moon', 'Rahu') ? 'राहु (ग्रहण योग)' : conj(k, 'Moon', 'Ketu') ? 'केतु' : 'पीड़ित'} — मन में डर, अवसाद (डिप्रेशन), अनिद्रा, घबराहट, नकारात्मक विचार और अकेलेपन की प्रवृत्ति। संकट-काल में व्यक्ति टूट सकता है — परिवार का साथ ज़रूरी।`, ['Moon', 'Saturn', 'Rahu', 'Ketu'], 'सोमवार शिवलिंग पर दूध; माता के पैर छुएँ; चाँदी पहनें; रात को दूध न पिएँ; प्रातः प्राणायाम।');
  /* नशा */
  if (conj(k, 'Rahu', 'Moon') || conj(k, 'Rahu', 'Venus') || ([2, 12].includes(q.Rahu.house) && [2, 12].includes(q.Venus.house)) || (q.Rahu.house === 1 && STR(k, 'Moon') <= 2))
    f(2, '🍷', 'नशा, व्यसन, गलत संगति', 'राहु का चंद्र/शुक्र से संबंध — शराब, तंबाकू, जुए या अन्य नशे की लत, गलत संगति और उसी कारण धन व स्वास्थ्य की हानि का योग।', ['Rahu', 'Venus', 'Moon'], 'नशे से पूर्ण दूरी; जौ दूध से धोकर बहते पानी में; गले में चाँदी।');
  /* बदनामी / चरित्र */
  if ((conj(k, 'Venus', 'Rahu') || conj(k, 'Venus', 'Mars')) && [5, 7, 8, 12, 1].includes(q.Venus.house) || (conj(k, 'Moon', 'Venus') && q.Venus.house === 7))
    f(2, '🎭', 'प्रेम-संबंधों से बदनामी', 'शुक्र के साथ राहु/मंगल — विवाहेतर या गुप्त संबंध, चरित्र पर आरोप, प्रेम में धोखा और उससे बदनामी का योग।', ['Venus', 'Rahu', 'Mars'], 'चरित्र शुद्ध रखें; गाय को घी लगी रोटी; शुक्रवार को सफ़ेद वस्त्र दान; जीवनसाथी का सम्मान।');
  /* संतान कष्ट */
  const b5 = IN(5).filter(p => ['Saturn', 'Rahu', 'Ketu'].includes(p));
  if (b5.length || [6, 8, 12].includes(q[L(5)].house) || STR(k, 'Jupiter') <= 2)
    f(b5.length && [6, 8, 12].includes(q[L(5)].house) ? 3 : 2, '🍼', 'संतान में बाधा / कष्ट', `${b5.length ? b5.map(PHN).join(' + ') + ' पंचम में; ' : ''}${[6, 8, 12].includes(q[L(5)].house) ? 'पंचमेश ' + q[L(5)].house + 'वें भाव में; ' : ''}${STR(k, 'Jupiter') <= 2 ? 'गुरु कमज़ोर; ' : ''}— संतान में देरी, गर्भपात/गर्भ-हानि, संतान का स्वास्थ्य कमज़ोर या संतान से दुःख का योग।`, [L(5), 'Jupiter', ...b5], 'संतान गोपाल मंत्र; गुरुवार को पीली दाल दान; घर में चाँदी का हाथी; साधु-संतों की सेवा।');
  /* पिता */
  if (conj(k, 'Sun', 'Saturn') || conj(k, 'Sun', 'Rahu') || conj(k, 'Sun', 'Ketu') || [8, 12].includes(q.Sun.house) || q.Saturn.house === 9 || q.Rahu.house === 9)
    f(2, '👴', 'पिता को कष्ट', `सूर्य ${conj(k, 'Sun', 'Saturn') ? 'शनि' : conj(k, 'Sun', 'Rahu') ? 'राहु' : conj(k, 'Sun', 'Ketu') ? 'केतु' : 'पीड़ित'} से — पिता का स्वास्थ्य, उनसे मतभेद, पैतृक संपत्ति का विवाद या पिता के सुख में कमी। दशा-काल में पिता के लिए संकट।`, ['Sun', 'Saturn', 'Rahu', L(9)], 'रोज़ सूर्य को जल; पिता के पैर छूकर काम शुरू; गुड़-गेहूँ दान।');
  /* माता */
  if (conj(k, 'Moon', 'Saturn') || conj(k, 'Moon', 'Rahu') || q.Moon.house === 8 || IN(4).some(p => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(p)))
    f(2, '👵', 'माता को कष्ट / घर में अशांति', 'चतुर्थ भाव/चंद्र पीड़ित — माता का स्वास्थ्य, माता से दूरी, घर में कलह और मानसिक अशांति।', ['Moon', L(4)], 'माता की सेवा; बरगद में मीठा दूध; चाँदी की थाली/गिलास का प्रयोग।');
  /* भाई */
  if (IN(3).some(p => ['Saturn', 'Rahu', 'Ketu'].includes(p)) || ch.Mercury === 3 || ch.Ketu === 3 || [6, 8, 12].includes(q[L(3)].house))
    f(1, '🤝', 'भाई-बहन व मित्रों से कष्ट', 'तृतीय भाव पीड़ित — भाई-बहनों से विवाद, उनकी परेशानी, मित्रों से धोखा।', [L(3), 'Mars', 'Mercury'], 'बहन-बुआ-बेटी का सम्मान; फिटकरी से दाँत साफ़; भाइयों की सहायता।');
  /* आग / पानी */
  if (conj(k, 'Mars', 'Rahu') || (q.Mars.house === 8 && aspects(k, 'Rahu', 8))) f(2, '🔥', 'आग, बिजली, गैस से हानि', 'मंगल-राहु संबंध — आग, बिजली का करंट, गैस-सिलेंडर, विस्फोटक या तेज़ाब से हानि/चोट का भय।', ['Mars', 'Rahu'], 'घर में बिजली-गैस की नियमित जाँच; मंगलवार को मसूर दान; हनुमान पूजा।');
  if ((conj(k, 'Moon', 'Rahu') && [4, 8, 12].includes(q.Moon.house)) || (q.Moon.house === 8 && STR(k, 'Moon') <= 2)) f(2, '🌊', 'पानी व यात्रा में भय', 'चंद्र अष्टम/राहु से पीड़ित — पानी, नदी, समुद्र या लंबी यात्रा में दुर्घटना का भय।', ['Moon', 'Rahu'], 'गहरे पानी व रात की यात्रा से बचें; शिवलिंग पर जल।');
  /* गुप्त रोग */
  if ([6, 8, 12].includes(q.Venus.house) && (conj(k, 'Venus', 'Mars') || conj(k, 'Venus', 'Rahu') || conj(k, 'Venus', 'Saturn'))) f(2, '🩺', 'गुप्त रोग / शुगर-किडनी', 'शुक्र 6/8/12 भाव में पाप ग्रह के साथ — गुप्त/यौन रोग, मूत्र-किडनी, शुगर व प्रजनन संबंधी परेशानी।', ['Venus', 'Mars', 'Rahu'], 'चरित्र शुद्ध; गाय की सेवा; शुक्रवार दही-कपूर दान।');
  /* संपत्ति विवाद */
  if (IN(4).some(p => ['Mars', 'Rahu', 'Saturn'].includes(p)) && [6, 8, 12].includes(q[L(4)].house)) f(2, '🏚️', 'ज़मीन-मकान का विवाद', 'चतुर्थ भाव पीड़ित व चतुर्थेश दुःस्थान में — ज़मीन-मकान पर कब्ज़ा, कागज़ी धोखा, संपत्ति बिकने या कोर्ट-केस का भय।', [L(4), 'Mars', 'Rahu'], 'पैतृक संपत्ति न बेचें; कागज़ात की पूरी जाँच; मंगलवार हनुमान पूजा।');
  /* शत्रु / षड्यंत्र */
  if ([1, 10, 7].includes(q[L(6)].house) && STR(k, L(6)) >= 3) f(1, '🗡️', 'छुपे शत्रु व षड्यंत्र', 'षष्ठेश लग्न/कर्म/सप्तम में बली — कार्यक्षेत्र में राजनीति, पीठ पीछे षड्यंत्र, साथी द्वारा धोखा।', [L(6)], 'काले कुत्ते को रोटी; कन्याओं को मिठाई; भेद किसी को न बताएँ।');
  /* परदेस */
  if ([12].includes(q.Rahu.house) && (conj(k, 'Rahu', 'Moon') || STR(k, L(12)) <= 2)) f(1, '🌍', 'परदेस में संकट', 'राहु द्वादश में पीड़ित — परदेस में धन-हानि, धोखा, कानूनी अड़चन या अकेलापन।', ['Rahu', L(12)], 'विदेश जाने से पहले कागज़ात पक्के; गले में चाँदी।');
  return F.sort((a, b) => b.sev - a.sev);
}
/* लाल किताब — कष्ट वाले खानों का बिना नरमी का फल (केवल सुप्रीम) */
const DEEP_LK = {
  Sun: { 4: 'पिता के सुख में भारी कमी, सरकारी उलझन; सोने-चाँदी के काम में धोखा।', 6: 'ननिहाल पक्ष बर्बाद होने का भय; अपनी सेहत (हृदय-आँख) बिगड़ सकती है; संतान को कष्ट।', 7: 'जीवनसाथी/ससुराल से गंभीर तनाव, पाचन-रोग; 24 के बाद सरकार से दंड या नौकरी में अपमान।', 8: 'अचानक बड़ी हानि, ज़हर/दवाई से भय; पैतृक घर छूट सकता है।', 12: 'नींद-आँख की बीमारी, सरकारी जुर्माना/दंड, खर्च बेहिसाब; भाई-बंधुओं से धोखा।' },
  Moon: { 6: 'मन हमेशा अशांत; माता के स्वास्थ्य को खतरा; पानी से भय।', 7: 'माता और जीवनसाथी में भारी अनबन; दूध-पानी का काम विनाशक।', 8: 'माता का सुख कम, माता की मृत्यु का दुःख जल्दी; पढ़ाई टूटे; मन में डर।', 10: 'रात में दूध पीना ज़हर समान; माता-पिता से दूरी।', 11: 'माता की आयु व स्वास्थ्य पर संकट।', 12: 'अनिद्रा, अकेलापन, खर्च से कंगाली का भय; परदेस में कष्ट।' },
  Mars: { 4: 'स्वभाव का क्रोध घर जला दे; माता, ससुराल और जीवनसाथी से भारी कलह; अग्नि-दुर्घटना का भय।', 7: 'विवाह में झगड़े, जीवनसाथी को चोट/ऑपरेशन; साझेदार से धोखा।', 8: 'दुर्घटना, ऑपरेशन, खून बहने का गंभीर भय; भाइयों से कष्ट; आयु के मध्य में बड़ा संकट।', 12: 'खर्च, कर्ज़, कोर्ट-केस; नींद में भय।' },
  Mercury: { 3: 'भाई-मित्रों से धोखा, ज़बान के कारण मुकदमा; दाँत-नस का रोग।', 6: 'ज़्यादा बोलने से नौकरी व रिश्ते टूटें; बहन-बेटी को कष्ट।', 8: 'स्वास्थ्य बार-बार बिगड़े; बहन-बुआ-बेटी पर संकट; वाणी से बदनामी।', 9: 'भाग्य बार-बार पलटे; धर्म के नाम पर धोखा खाएँ।', 11: 'धन आता है पर हाथ नहीं रुकता; मित्र ही शत्रु बनें।', 12: 'नींद की कमी, दिमागी परेशानी, ज़मानत में बर्बादी; बेटी/बहन से दुःख।' },
  Jupiter: { 6: 'पुजारी/गुरु से धोखा; गुप्त शत्रु; पिता के सुख में कमी।', 7: 'विवाह में धन की तंगी; भाई-बंधु विरोधी।', 8: 'परिवार में मृत्यु-शोक, विरासत के झगड़े।', 10: 'मेहनत बहुत, फल शून्य; पिता को कष्ट; सोना रखना हानिकारक; बड़े सपने टूटें।' },
  Venus: { 1: 'बहुत जल्दी विवाह हो तो जीवनसाथी को कष्ट; शारीरिक कमज़ोरी।', 4: 'चरित्र-दोष, घर में दो स्त्री-पुरुष के झगड़े; मन चंचल।', 6: 'जीवनसाथी की सेहत लगातार खराब; गुप्त रोग; दांपत्य में ठंडापन।', 8: 'जीवनसाथी का स्वास्थ्य गंभीर, कड़वी वाणी से घर बिखरे; ससुराल से धोखा।', 9: 'धन आए पर संतोष नहीं; मेहनत के बाद भी कमी।', 11: 'ससुराल से विवाद; धन फँसे।' },
  Saturn: { 1: 'जवानी में गरीबी-संघर्ष, आलस्य; स्वास्थ्य कमज़ोर; शराब-मांस से विनाश; सफलता बहुत देर से।', 4: 'मकान में कष्ट, माता को रोग; रात में दूध हानिकारक; घर में अंधेरा कोना दुर्भाग्य।', 5: 'संतान के कष्ट; 48 से पहले मकान बनाना संतान के लिए घातक।', 6: 'काले कुत्ते का अपमान हानि लाए; कोर्ट-केस का भय।', 8: 'दुर्घटना, लंबी बीमारी; आयु पर संकट-काल; पैतृक घर में बाधा।', 12: 'झूठ बोलने पर भारी नुकसान; अंधेरे में धन-हानि।' },
  Rahu: { 1: 'भ्रम, जल्दबाज़ी, अचानक बदनामी; सिर का रोग।', 2: 'धन आता-जाता, ससुराल से झगड़े; परिवार में कलह।', 4: 'माता पर संकट, घर में अशांति, मकान में बाधा।', 5: 'संतान में बाधा/गर्भ-हानि; पढ़ाई टूटे; प्रेम में धोखा।', 7: 'विवाह टूटने का भय, साझेदार से धोखा; जीवनसाथी के रोग।', 8: 'अचानक हानि, कोर्ट-कचहरी, ज़हर/संक्रमण, दुर्घटना; आयु के बीच गंभीर संकट।', 9: 'भाग्य रुका, पिता या संतान की चिंता; धर्म से विमुख।', 10: 'करियर में उतार-चढ़ाव, सिर दर्द, बदनामी।', 12: 'खर्च, अनिद्रा, झूठे आरोप, कारावास/अस्पताल का भय; चोरी।' },
  Ketu: { 1: 'संतान या पिता की चिंता; जगह-जगह भटकना।', 2: 'परिवार से दूरी, धन का अभाव।', 3: 'भाई या मुकदमे से भारी कष्ट; यात्रा में हानि।', 4: 'माता को कष्ट, घर में अस्थिरता; मूत्र-रोग।', 7: 'जीवनसाथी से उदासीनता, साझेदारी में घाटा।', 8: 'स्वास्थ्य (मूत्र-रीढ़-जोड़) का गंभीर रोग, संतान-सुख में देरी; दुर्घटना का भय।' }
};

/* =====================================================================
   रिपोर्ट के नए खंड
   ===================================================================== */
function avPrep(k, u) {
  const [y, m, d] = u.dob.split('-').map(Number), B = { jd: k.jd, L: { lat: +u.lat, lon: +u.lon }, y, m, d };
  const o = LKX.chart(B), key = avKey(u.name, u.dob, u.tob, u.lat, u.lon);
  if (!AVK || AVK.key !== key) { AVS.unlocked = false; AVS.own = false; AVD = { dsel: null, vy: null, ask: null }; }
  AVK = { k, u, o, B, key }; AVK.qa = avQA(k);
  return AVK;
}
const avOn = () => AVS.unlocked;
function avChart(H, k, deg, note) {
  let txt = '';
  for (let h = 1; h <= 12; h++) {
    const [x, y] = HPOS[h], [sx, sy] = SPOS[h], sn = ((k.lagnaSign + h - 1) % 12) + 1; txt += `<text x="${sx}" y="${sy + 4}" class="sn">${sn}</text>`;
    const ps = P.filter(p => H[p] === h), lines = ps.map(p => ({ t: K.P[p].short + (deg ? ' ' + Math.floor(k.planets[p].deg) + '°' : ''), c: K.P[p].c }));
    const big = [1, 4, 7, 10].includes(h), lh = big ? 17 : 13, y0 = y - (lines.length - 1) * lh / 2 - (big ? 6 : 0);
    lines.forEach((l, i) => txt += `<text x="${x}" y="${y0 + i * lh + 5}" class="pl${big ? '' : ' sm'}" style="fill:${l.c}">${l.t}</text>`);
  }
  const id = 'ag' + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 400 400" class="chart"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b2fd3"/><stop offset="1" stop-color="#6b1418"/></linearGradient></defs><rect x="2" y="2" width="396" height="396" rx="14" fill="rgba(255,255,255,.03)" stroke="url(#${id})" stroke-width="3"/><path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z" fill="none" stroke="url(#${id})" stroke-width="2"/>${txt}</svg>${note ? `<p class="note">${note}</p>` : ''}`;
}
function gaugeSv(t) { const a = t > 0 ? -150 : t < 0 ? -30 : -90; return `<svg class="gau" viewBox="0 0 46 26"><path d="M4 24A19 19 0 0 1 11 9" stroke="#22c55e" stroke-width="6" fill="none"/><path d="M12 8A19 19 0 0 1 34 8" stroke="#facc15" stroke-width="6" fill="none"/><path d="M35 9A19 19 0 0 1 42 24" stroke="#ef4444" stroke-width="6" fill="none"/><line x1="23" y1="24" x2="${(23 + 15 * Math.cos(a * Math.PI / 180)).toFixed(1)}" y2="${(24 + 15 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#111" stroke-width="2.5" stroke-linecap="round"/></svg>`; }
function phCard(p, h, opt) {
  opt = opt || {}; const [t, ph, up] = LKX.PH[p][h - 1], dp = DEEP_LK[p] && DEEP_LK[p][h], on = avOn();
  return `<div class="avp" style="--c:${K.P[p].c}"><div class="avp-h"><b>${K.P[p].em} ${PHN(p)}</b><small>खाना ${h} • ${LKX.HOUSE[h - 1]}${opt.lg ? ' • ' + opt.lg : ''}</small><span>${t > 0 ? 'शुभ' : t < 0 ? 'कष्ट' : 'मिश्रित'} ${gaugeSv(t)}</span></div>
  <p>${opt.pre ? opt.pre + ' ' : ''}${esc(ph)}</p>${opt.x || ''}${dp && !opt.noDeep ? (on ? `<p class="avdeep">🔴 <b>गहन:</b> ${esc(dp)}</p>` : `<p class="avdeep avdl">🔴 <b>गहन फल:</b> ${lockChip('कठोर व गहन फल')}</p>`) : ''}${(on || (opt.free && !opt.noUp)) ? `<div class="avu">🪔 <b>उपाय:</b> ${esc(up)}</div>` : `<div class="avu avul">🪔 <b>उपाय:</b> ${lockChip('यह उपाय')}</div>`}</div>`;
}
/* 📋 जन्म विवरण (चार्ट के नीचे) — एस्ट्रो विकास कुंडली विवरण उसी ग्रिड में मिला हुआ */
function avInfoCells(cell, vNak) {
  const { o } = AVK, sa = LKX.shubh(o), dz = LKX.doshas(o), rn = LKX.rin(o), lk = LKX.nabalig(o), pr = rn.some(r => r.nm === 'पितृ ऋण');
  const mid = cell('एस्ट्रो विकास जन्म राशि', LKX.RASHI[o.chMr], '#8b2fd3')
    + (LKX.NAK[o.nk] && LKX.NAK[o.nk] !== vNak ? cell('नक्षत्र (एस्ट्रो विकास)', LKX.NAK[o.nk], '#a855f7') : '')
    + cell('गण', LKX.GAN[o.nk], '#e11d48') + cell('योनि', LKX.YONI[o.nk], '#f97316') + cell('वर्ण', LKX.VARNA[o.mr], '#0ea5e9');
  const end = cell('शुभ ग्रह', sa.s.map(PHN).join(', ') || '—', '#16a34a', 'g') + cell('अशुभ ग्रह', sa.a.map(PHN).join(', ') || '—', '#dc2626', 'r')
    + cell('किस्मत का ग्रह', '⭐ ' + PHN(o.kismat.p), '#eab308') + cell('कुंडली की ताकत', PHN(o.kismat.p), '#ca8a04')
    + cell('मांगलिक दोष', dz.manglik ? 'हाँ' : 'नहीं', '#b91c1c', dz.manglik ? 'r' : 'g') + cell('कालसर्प दोष', dz.kalsarp ? 'हाँ' : 'नहीं', '#7c3aed', dz.kalsarp ? 'r' : 'g')
    + cell('पितृ ऋण', pr ? 'हाँ' : 'नहीं', '#92400e', pr ? 'r' : 'g') + cell('टेवा (कुंडली)', lk ? 'नाबालिग' : 'बालिग', '#6b1418');
  return { mid, end, note: `<p class="dim jv-n">टेवा = लाल किताब में जन्म-कुंडली। <b>बालिग</b> — खाना 1, 4, 7, 10 में कोई ग्रह; <b>नाबालिग</b> — ये चारों खाली (ग्रह फल देर से देते हैं)।</p>` };
}
/* 📕 भाव-वार फलादेश + लाल किताब उपाय — एक ही खंड (पहले तीन जगह था) */
function avLKSec(k) {
  const { o } = AVK, H = o.cha, on = avOn(), sy = LKX.soye(o), q = k.planets;
  let b = `<div id="avbar"></div><p>आपकी <b>एस्ट्रो विकास (KP भाव-चलित)</b> कुंडली के खाना 1 से 12 — हर खाने का बल, उसमें बैठे ग्रह का फल (लाल किताब, वैदिक व एस्ट्रो विकास अनुभव सूत्र एक साथ) और अचूक उपाय। उपाय 40–43 दिन तक बिना रुके करें।</p>`;
  let n = 0;
  for (let h = 1; h <= 12; h++) {
    const ps = P.filter(p => H[p] === h);
    b += `<div class="bhw">${ANB.house(k, h, H)}${ps.map(p => phCard(p, h, { lg: q[p].house !== h ? 'लग्न कुंडली में ' + q[p].house + 'वाँ भाव' : '', free: n++ < 1, x: ANB.card(k, p, h, H) })).join('')}</div>`;
  }
  if (!on) b += lockAV('बाकी 8 ग्रहों के उपाय व गहन फलादेश', 'पहले ग्रह का 1 उपाय मुफ़्त • सभी उपाय सुप्रीम में');
  b += `<h4>😴 सोए ग्रह / सोए घर</h4><p>${sy.p.length ? 'सोए ग्रह: <b>' + sy.p.map(PHN).join(', ') + '</b> — इनका पूरा फल तब मिलता है जब इन्हें जगाया जाए (इनसे जुड़ी वस्तु का प्रयोग/दान, इनके कारक संबंधी की सेवा)।' : 'कोई ग्रह सोया नहीं — सब ग्रह जागृत।'}</p><p>${sy.h.length ? 'सोए घर: खाना <b>' + sy.h.join(', ') + '</b> — इन खानों पर किसी ग्रह की दृष्टि नहीं।' : ''}</p>`;
  b += `<div class="finding"><b>📕 लाल किताब उपाय के नियम</b><p>उपाय दिन में (सूर्योदय से सूर्यास्त) करें, एक समय में एक ही ग्रह का, 40–43 दिन लगातार; बीच में टूटे तो फिर से शुरू करें। उपाय स्वयं या खून के रिश्ते वाला करे। ऋण के उपाय “🛡️ सम्पूर्ण दोष” खंड में।</p></div>`;
  return b;
}
/* 🔁 वर्ष-दर-वर्ष — पिछले 5 (मिलान हेतु) + अगले 5 वर्ष: विंशोत्तरी + एस्ट्रो विकास दशा + वर्षफल */
function avYearTbl(k) {
  const { o, B } = AVK, run = LKX.ageOn(B, new Date()) + 1, ds = LKX.dashas(o, 130), rows = [];
  for (let r = Math.max(1, run - 5); r <= Math.min(120, run + 4); r++) {
    const st = LKX.bday(B, r - 1), en = new Date(LKX.bday(B, r).getTime() - 864e5), mid = new Date((st.getTime() + en.getTime()) / 2);
    const md = k.dasha.list.find(d => d.start <= mid && d.end > mid), ad = md && md.antar.find(a => a.start <= mid && a.end > mid), lk = ds.find(x => r - 1 >= x.from && r - 1 < x.to);
    const vh = lk ? LKX.varsh(o, r)[lk.p] : 0, t = lk ? LKX.PH[lk.p][vh - 1] : [0, ''];
    rows.push(`<tr class="${r < run ? 'past' : r === run ? 'now' : ''}"><td><b>${st.getFullYear()}–${String(en.getFullYear()).slice(2)}</b><br><small>${r}वाँ साल${r < run ? ' • बीता' : r === run ? ' • चालू' : ''}</small></td><td>${md ? PHN(md.lord) + '–' + (ad ? PHN(ad.lord) : '') : '—'}</td><td>${lk ? PHN(lk.p) + ' • खाना ' + vh + ' ' + gaugeSv(t[0]) : '—'}</td><td>${esc(String(t[1] || '').split('।')[0])}।</td></tr>`);
  }
  return `<h4>🔁 वर्ष-दर-वर्ष — पिछले 5 और अगले 5 वर्ष</h4><p class="dim">🔙 बीते वर्षों की घटनाओं (नौकरी, विवाह, संतान, लाभ-हानि) से मिलान करें — वे सही बैठें तो कुंडली व जन्म समय सही है।</p><div class="tbl-wrap"><table class="tbl vf yy"><thead><tr><th>वर्ष</th><th>विंशोत्तरी</th><th>एस्ट्रो विकास दशा • वर्षफल</th><th>मुख्य फल</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function avVHtml() { return `<div id="avV">${avVBody()}</div>`; }
function avSecA() {
  const { k, o } = AVK, H = o.cha, dz = LKX.doshas(o), sa = LKX.shubh(o), rn = LKX.rin(o), sy = LKX.soye(o), on = avOn();
  const c = (t, v, cl) => `<div class="avg-c ${cl || ''}"><small>${t}</small><b>${v}</b></div>`;
  let b = `<div id="avbar"></div><p class="dim">📕 एस्ट्रो विकास कुंडली (KP भाव-चलित) व लग्न कुंडली — “🪔 कुंडली चार्ट” खंड में साथ-साथ।</p>`;
  b += `<h4>📋 कुंडली विवरण (एस्ट्रो विकास)</h4><p class="dim">जन्म राशि: लग्न कुंडली से <b>${LKX.RASHI[o.mr]}</b>, एस्ट्रो विकास कुंडली से <b>${LKX.RASHI[o.chMr]}</b></p><div class="avg">
   ${c('शुभ ग्रह', sa.s.map(PHN).join(', ') || '—', 'g')}${c('अशुभ ग्रह', sa.a.map(PHN).join(', ') || '—', 'r')}
   ${c('किस्मत का ग्रह', '⭐ ' + PHN(o.kismat.p))}${c('कुंडली की ताकत', PHN(o.kismat.p))}
   ${c('मांगलिक दोष', dz.manglik ? 'हाँ' : 'नहीं', dz.manglik ? 'r' : 'g')}${c('कालसर्प दोष', dz.kalsarp ? 'हाँ' : 'नहीं', dz.kalsarp ? 'r' : 'g')}
   ${c('पितृ ऋण', rn.some(r => r.nm === 'पितृ ऋण') ? 'हाँ' : 'नहीं')}${c('टेवा (कुंडली)', LKX.nabalig(o) ? 'नाबालिग' : 'बालिग')}
   ${c('गण', LKX.GAN[o.nk])}${c('योनि', LKX.YONI[o.nk])}${c('वर्ण', LKX.VARNA[o.mr])}${c('नक्षत्र', LKX.NAK[o.nk])}</div>
   <p class="dim">टेवा = लाल किताब में जन्म-कुंडली। <b>बालिग</b> — खाना 1, 4, 7, 10 में कोई ग्रह; <b>नाबालिग</b> — ये चारों खाली (ग्रह फल देर से देते हैं)।</p>`;
  b += `<h4>🪐 ग्रहों का फल — एस्ट्रो विकास भाव अनुसार</h4>` + P.map((p, i) => on || i < 3 ? phCard(p, H[p], { noUp: !on }) : '').join('') + (on ? '' : lockAV('बाकी 6 ग्रहों का फल, सभी उपाय व गहन फल'));
  if (on) {
    b += `<h4>📜 ऋण (पिछले जन्मों का कर्ज़)</h4>` + (rn.length ? rn.map(r => `<div class="avp" style="--c:#b5451b"><div class="avp-h"><b>${r.nm}</b><small>${r.by.map(p => PHN(p) + ' खाना ' + H[p]).join(', ')}</small></div><div class="avu">🪔 ${esc(r.u)}</div></div>`).join('') : '<p class="ok">✅ कोई ऋण नहीं</p>');
    b += `<h4>😴 सोए ग्रह / सोए घर</h4><p>${sy.p.length ? 'सोए ग्रह: <b>' + sy.p.map(PHN).join(', ') + '</b> — इनका पूरा फल तब मिलता है जब इन्हें जगाया जाए (इनसे जुड़ी वस्तु का प्रयोग/दान, इनके कारक संबंधी की सेवा)।' : 'कोई ग्रह सोया नहीं — सब ग्रह जागृत।'}</p><p>${sy.h.length ? 'सोए घर: खाना <b>' + sy.h.join(', ') + '</b> — इनसे जुड़े काम (' + sy.h.map(h => LKX.HOUSE[h - 1].split(',')[0]).join(', ') + ') देर से फलते हैं।' : ''}</p>`;
    b += `<div class="finding"><b>📕 लाल किताब उपाय के नियम</b><p>उपाय दिन में (सूर्योदय से सूर्यास्त) करें, एक समय में एक ही ग्रह का, 40–43 दिन लगातार; बीच में टूटे तो फिर से शुरू करें। उपाय स्वयं या खून के रिश्ते वाला करे।</p></div>`;
  }
  return sec('A', 'ASTRO VIKAS JYOTISH', 'एस्ट्रो विकास ज्योतिष', 'लाल किताब — एस्ट्रो विकास भाव, कुंडली विवरण, ग्रह-फल, ऋण व उपाय', '📕', b, 345);
}
function avVBody() {
  const { o, B } = AVK, run = LKX.ageOn(B, new Date()) + 1, ds = LKX.dashas(o, 110), cur = ds.find(x => run - 1 >= x.from && run - 1 < x.to), on = avOn();
  const sel = AVD.dsel != null ? ds[AVD.dsel] : cur, curI = ds.indexOf(cur), H = o.cha;
  const end = a => dMY(new Date(LKX.bday(B, a).getTime() - 864e5));
  let b = `<h4>⏳ एस्ट्रो विकास दशा (35 साला चक्र — किस्मत के ग्रह ${PHN(o.kismat.p)} से)</h4><div class="avds">${ds.map((x, i) => `<button type="button" onclick="avDs(${i})" class="${x === cur ? 'cur' : ''}${x === sel ? ' on' : ''}${i < curI ? ' pa' : ''}">${x === cur || on ? '' : '🔒 '}${PHN(x.p)}<small>${dMY(LKX.bday(B, x.from))} – ${end(x.to)}</small></button>`).join('')}</div>`;
  if (sel !== cur && !on) b += lockAV(PHN(sel.p) + ' दशा का पूरा फलादेश', 'मुफ़्त में चालू दशा देखें • सभी दशाएँ सुप्रीम में');
  else { b += `<div class="finding"><b>${PHN(sel.p)} दशा (आयु ${sel.from}–${sel.to})</b><p>${PHN(sel.p)} खाना ${H[sel.p]} में — ${esc(LKX.PH[sel.p][H[sel.p] - 1][1])}</p></div>`;
    for (let a = sel.from; a < sel.to; a++) { const vh = LKX.varsh(o, a + 1)[sel.p], t = LKX.PH[sel.p][vh - 1]; b += `<div class="avp" style="--c:${K.P[sel.p].c}"><div class="avp-h"><b>${dMY(LKX.bday(B, a))} – ${end(a + 1)}</b><small>${a + 1}वाँ साल • वर्षफल में खाना ${vh}</small><span>${gaugeSv(t[0])}</span></div><p>${esc(t[1])}</p>${on && DEEP_LK[sel.p] && DEEP_LK[sel.p][vh] ? `<p class="avdeep">🔴 ${esc(DEEP_LK[sel.p][vh])}</p>` : ''}${on ? `<div class="avu">🪔 ${esc(t[2])}</div>` : ''}</div>`; } }
  const vy = AVD.vy || run, v = LKX.varsh(o, vy), uk = LKX.upKhana(o, vy), inUk = P.filter(p => v[p] === uk);
  b += `<h4>🔄 लाल किताब वर्षफल (120 साला तालिका)</h4><div class="avyr"><button type="button" onclick="avVy(-1)">‹</button><b>${vy}वाँ साल<small>${dMY(LKX.bday(B, vy - 1))} – ${end(vy)}</small></b><button type="button" onclick="avVy(1)">›</button></div>`;
  if (vy !== run && !on) return b + lockAV(vy + 'वें साल का वर्षफल', 'चालू साल मुफ़्त • सभी 120 साल सुप्रीम में');
  b += `<div class="charts one">${avChart(v, AVK.k, false, 'वर्षफल कुंडली — ' + vy + 'वाँ साल')}</div>`;
  b += `<div class="finding"><b>🎯 इस साल उपाय योग्य खाना: ${uk}</b><p>${inUk.length ? 'इस खाने में ' + inUk.map(p => '<b>' + PHN(p) + '</b>').join(', ') + ' — इस साल इन्हीं के उपाय सबसे असरदार।' : 'यह खाना खाली — इसके स्वामी ' + PHN(LKX.HLORD[uk - 1]) + ' का उपाय करें।'}</p>${on ? (inUk.length ? inUk : [LKX.HLORD[uk - 1]]).map(p => `<div class="avu">🪔 <b>${PHN(p)}:</b> ${esc(LKX.PH[p][(v[p] || uk) - 1][2])}</div>`).join('') : ''}</div>`;
  b += P.map((p, i) => on || i < 3 ? phCard(p, v[p], { pre: 'इस साल', noUp: !on }) : '').join('') + (on ? '' : lockAV('इस साल के बाकी ग्रहों का फल व उपाय'));
  return b;
}
function avSecV() { return sec('V', 'VARSHPHAL & DASHA', 'वर्षफल एवं एस्ट्रो विकास दशा', 'लाल किताब 120 साला वर्षफल • 35 साला दशा — साल-दर-साल', '🔄', `<div id="avV">${avVBody()}</div>`, 275); }
window.avDs = i => { AVD.dsel = i; const e = document.getElementById('avV'); if (e) e.innerHTML = avVBody(); };
window.avVy = d => { const run = LKX.ageOn(AVK.B, new Date()) + 1; AVD.vy = Math.max(1, Math.min(120, (AVD.vy || run) + d)); const e = document.getElementById('avV'); if (e) e.innerHTML = avVBody(); };
function avSecQ() {
  const Q = AVK.qa, sel = AVD.ask || Q[0].id;
  const b = `<p class="dim">प्रश्न पर टैप करें — इसी कुंडली की दशा, गोचर (गुरु-शनि) और लाल किताब वर्षफल से तुरंत सटीक उत्तर।</p><div class="qa-g">${Q.map(x => `<button type="button" class="${x.id === sel ? 'on' : ''}" onclick="avAsk('${x.id}')"><i>${x.ic}</i><span>${x.t}</span></button>`).join('')}</div><div id="qaA">${qaHtml(Q.find(x => x.id === sel))}</div><div class="qa-all">${Q.filter(x => x.id !== sel).map(qaHtml).join('')}</div>${typeof QV !== 'undefined' ? QV.html() : ''}`;
  return sec('Q', 'ASK SIDDHANT', 'सिद्धांत से पूछें', 'नौकरी, व्यवसाय, विवाह, संतान, धन, मकान, विदेश — कब और कैसे', '❓', b, 25);
}
const qaHtml = x => `<div class="qa-a"><div class="qa-q">${x.ic} ${x.t}</div>${x.a}</div>`;
window.avAsk = id => { AVD.ask = id; const x = AVK.qa.find(y => y.id === id); document.querySelectorAll('.qa-g button').forEach(b => b.classList.toggle('on', b.getAttribute('onclick').includes("'" + id + "'"))); const e = document.getElementById('qaA'); if (e) { e.innerHTML = qaHtml(x); e.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } };
function avSecG() {
  const k = AVK.k, F = deepFlags(k), on = avOn();
  if (!on) return sec('G', 'DEEP ANALYSIS', 'गहन फलादेश', 'केवल ज्योतिषी (सुप्रीम) हेतु — बिना नरमी, समय सहित', '🔴', `<div class="deept"><b>इस कुंडली में ${F.length} गंभीर योग मिले${F.filter(f => f.sev >= 3).length ? ' (' + F.filter(f => f.sev >= 3).length + ' अति गंभीर)' : ''}</b><p>दुर्घटना, आयु-संकट, तलाक, कोर्ट-केस, कर्ज़, संतान-कष्ट जैसे योग — कब से कब तक, और उपाय। यह खंड ज्योतिषी के विश्लेषण हेतु है।</p></div>${lockAV('गहन फलादेश देखें')}`, 0);
  const run = LKX.ageOn(AVK.B, new Date()) + 1;
  let b = `<p class="dim">⚠️ यह खंड ज्योतिषी के विश्लेषण हेतु है — जातक को कैसे बताना है, यह ज्योतिषी तय करें। योग "संभावना" दर्शाते हैं; बताए गए समय में उपाय से तीव्रता घटती है।</p>`;
  b += F.length ? F.map(f => { const pr = periodsOf(k, f.pls, 12), l35 = lk35(f.pls);
    return `<div class="dflag s${f.sev}"><div class="df-h"><i>${f.ic}</i><b>${f.t}</b><span>${f.sev >= 3 ? 'अति गंभीर' : f.sev === 2 ? 'गंभीर' : 'सामान्य'}</span></div><p>${f.txt}</p>${pr.length ? `<p class="df-t">⏰ <b>सक्रिय काल:</b> ${pr.map(x => `${mY(x.s)} – ${mY(x.e)} <small>(${x.t})</small>`).join(' • ')}</p>` : '<p class="df-t">⏰ अगले 12 वर्षों में इसकी दशा नहीं — योग सुप्त रहेगा।</p>'}${l35 ? `<p class="df-t">📕 एस्ट्रो विकास दशा: ${l35}</p>` : ''}<div class="avu">🪔 <b>उपाय:</b> ${f.u}</div></div>`; }).join('') : '<p class="ok">✅ कोई गंभीर योग नहीं मिला।</p>';
  const rows = []; for (let r = run; r < run + 8 && r <= 120; r++) { const v = LKX.varsh(AVK.o, r), bad = P.filter(p => DEEP_LK[p] && DEEP_LK[p][v[p]] && LKX.PH[p][v[p] - 1][0] < 0); if (bad.length) rows.push(`<tr><td><b>${LKX.bday(AVK.B, r - 1).getFullYear()}–${String(LKX.bday(AVK.B, r).getFullYear()).slice(2)}</b><br><small>${r}वाँ साल</small></td><td>${bad.map(p => `<b style="color:${K.P[p].c}">${PHN(p)} खाना ${v[p]}</b> — ${esc(DEEP_LK[p][v[p]])}`).join('<br>')}</td></tr>`); }
  if (rows.length) b += `<h4>🔄 आने वाले वर्षों के कष्ट-योग (लाल किताब वर्षफल)</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>वर्ष</th><th>कष्टकारी ग्रह-स्थिति</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  return sec('G', 'DEEP ANALYSIS', 'गहन फलादेश', 'केवल ज्योतिषी (सुप्रीम) हेतु — बिना नरमी, समय सहित', '🔴', b, 0);
}
/* विवाह-संतान खंड में जोड़ — विवाह की दिशा, समय, संतान विचार */
function avS5(k) {
  const vd = vivahDisha(k), st = santan(k), qm = (AVK.qa.find(x => x.id === 'marriage') || {}).a || '', qc = (AVK.qa.find(x => x.id === 'child') || {});
  return `<h4>🧭 विवाह की दिशा</h4><div class="finding"><b>${vd.d} दिशा</b><p>सप्तम भाव में ${K.SIGN[vd.s7]} (${vd.s7 + 1}) राशि — ${vd.d} दिशा में विवाह का योग। सप्तमेश ${PHN(vd.l7)} ${k.planets[vd.l7].house}वें भाव में — ${vd.dist}।</p><p class="dim">नियम: मेष-सिंह-धनु = पूर्व • वृषभ-कन्या-मकर = दक्षिण • मिथुन-तुला-कुंभ = पश्चिम • कर्क-वृश्चिक-मीन = उत्तर</p></div>
  <h4>⏳ विवाह का समय</h4><div class="qa-a">${qm}</div>
  <h4>👶 संतान विचार (पंचम भाव, गुरु एवं सप्तांश D7)</h4><div class="avg">
   <div class="avg-c"><small>संतान संख्या (संकेत)</small><b>${st.n}</b></div><div class="avg-c"><small>पुत्र / पुत्री</small><b>${st.sons} पुत्र • ${st.dau} पुत्री</b></div>
   <div class="avg-c"><small>पंचम भाव राशि</small><b>${K.SIGN[st.s5]}</b></div><div class="avg-c"><small>पंचमेश</small><b>${PHN(st.L5)} (${k.planets[st.L5].house}वाँ भाव)</b></div>
   <div class="avg-c"><small>सप्तांश लग्न</small><b>${K.SIGN[st.d7L]}</b></div><div class="avg-c"><small>D7 पंचम / स्वामी</small><b>${K.SIGN[st.d75]} / ${PHN(st.d7lord)}</b></div></div>
  <p><b>कौन बड़ा, कौन छोटा:</b> ${st.seq.map(x => `${x.i === 1 ? 'पहली' : x.i === 2 ? 'दूसरी' : 'तीसरी'} संतान (${x.h}वाँ भाव) — <b>${x.g}</b>`).join(' • ')}${st.twins ? ' • द्विस्वभाव राशि से जुड़वाँ संतान का भी योग' : ''}</p>
  <p class="dim">आधार: ${st.why.join('; ')}। संख्या व पुत्र-पुत्री प्रतीकात्मक संकेत हैं — पति-पत्नी दोनों की कुंडली में योग समान हो तो फल पक्का।</p>${qc.a ? `<div class="qa-a">${qc.a.split('<p class="qa-why">पति')[0]}</div>` : ''}`;
}

/* =====================================================================
   ब्रांड PDF — हर पन्ने पर Astro Vikass हेडर-फ़ुटर (स्क्रीन पर फ़ुटर नहीं)
   ===================================================================== */
function loadJs(src, test) { return test() ? Promise.resolve() : new Promise(ok => { const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = ok; document.head.appendChild(x); }); }
let APPTOP = 0; if (INFRAME) { window.addEventListener('message', e => { if (e.data && e.data.avAppPong) APPTOP = 1; }); try { window.top.postMessage({ avAppPing: 1 }, '*'); } catch (e) { } }
const appDirect = () => { try { return !!(window.AVApp && typeof window.AVApp.shareFile === 'function'); } catch (e) { return false; } };
const b64Of = f => new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1] || ''); fr.onerror = j; fr.readAsDataURL(f); });
async function appFile(f, how) {
  const b = await b64Of(f);
  if (appDirect()) { if (how === 'save') window.AVApp.saveFile(f.name, f.type, b); else window.AVApp.shareFile(f.name, f.type, b, '', ''); return true; }
  if (!APPTOP) return false; const id = Math.random().toString(36).slice(2);
  const ok = new Promise(r => { const h = e => { if (e.data && e.data.avAppFileOk === id) { window.removeEventListener('message', h); r(true); } }; window.addEventListener('message', h); setTimeout(() => { window.removeEventListener('message', h); r(false); }, 6000); });
  window.top.postMessage({ avAppFile: id, how, name: f.name, type: f.type, b64: b, phone: '', text: '' }, '*'); return ok;
}
async function deliverPdf(f) {
  const url = URL.createObjectURL(f);
  if (INFRAME) { let ack = 0; const h = e => { if (e.data && e.data.avFilesOk) ack = 1; }; window.addEventListener('message', h);
    const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
    window.parent.postMessage({ avFiles: 1, title: 'कुंडली रिपोर्ट', files: [{ name: f.name, type: f.type, data }], phone: '' }, '*');
    await new Promise(z => setTimeout(z, 2500)); window.removeEventListener('message', h); if (ack) return; }
  const v = await kModal({ ic: '📄', t: 'PDF तैयार है', html: `<b>${esc(f.name)}</b> • ${Math.round(f.size / 1024)} KB`, okTxt: '⬇️ डाउनलोड', cancel: '📤 शेयर' });
  if (v) { const a = document.createElement('a'); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
  else { try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'कुंडली रिपोर्ट' }); } catch (e) { } }
}
async function avPdf() {
  const r = document.getElementById('report'); if (!r || !AVK) return;
  if (!AVS.sup) { kModal({ ic: '👑', t: 'PDF केवल सुप्रीम में', html: 'कुंडली की PDF डाउनलोड व शेयर सुविधा सुप्रीम पैक में मिलती है।', okTxt: 'ठीक है', cancel: false }); return; }
  const prog = document.createElement('div'); prog.className = 'avm on'; prog.innerHTML = '<div class="avm-b"><div class="avm-ic spinr">✦</div><h3>PDF बन रही है…</h3><div class="avm-t" id="pdfP">तैयारी</div></div>'; document.body.appendChild(prog);
  const set = t => { const e = document.getElementById('pdfP'); if (e) e.textContent = t; };
  try {
    await loadJs('../tools/lib/html2canvas.min.js', () => window.html2canvas);
    if (!window.html2canvas) await loadJs('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', () => window.html2canvas);
    if (!window.html2canvas) throw new Error('PDF टूल लोड नहीं हुआ — इंटरनेट जाँचें');
    try { await document.fonts.ready; } catch (e) { }
    const tabbed = r.classList.contains('tabbed'), cur = (r.querySelector('#ktoc button.on') || {}).dataset;
    r.classList.remove('tabbed'); r.classList.add('pdfmode'); const ow = r.style.width; r.style.width = '860px';
    const els = [r.querySelector('.r-hero'), ...r.querySelectorAll('.sec')].filter(e => e && e.dataset.k !== 'sQ'),   /* सिद्धांत (प्रश्न-उत्तर) PDF में नहीं */ cv = [];
    /* SVG (चार्ट/मीटर) को पक्का आकार — वरना PDF में चार्ट कटकर बाहर निकलता है */
    const svgs = [...r.querySelectorAll('svg')].filter(s => parseFloat(getComputedStyle(s).marginLeft) > 0.5); svgs.forEach(s => { s.style.margin = '0'; s.style.maxWidth = 'none'; if (s.classList.contains('chart')) { s.style.width = '100%'; s.style.height = 'auto'; } });   /* html2canvas margin:auto वाले SVG को खिसका कर काट देता है — margin हटाएँ */
    try { for (let i = 0; i < els.length; i++) { set(`खंड ${i + 1} / ${els.length}`); const c = await html2canvas(els[i], { scale: 1.6, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: 860, width: els[i].offsetWidth }); c._br = brkOf(els[i], c.height / els[i].getBoundingClientRect().height); cv.push(c); } }
    finally { svgs.forEach(s => { s.style.margin = s.style.maxWidth = s.style.width = s.style.height = ''; }); r.style.width = ow; r.classList.remove('pdfmode'); if (tabbed) { r.classList.add('tabbed'); if (cur && cur.k) kTab(cur.k, false); } }
    set('पन्ने सजाए जा रहे हैं…');
    const CW = Math.max(...cv.map(c => c.width)), Z = (CW + 68) / 1208, M = Math.round(34 * Z), PW = CW + 2 * M, PH = Math.round(PW * 1.41421), HH = Math.round(104 * Z), FH = Math.round(64 * Z), top = HH + 18, bot = PH - FH - 12, pages = [];
    let pg = null, cy = 0;
    const np = () => { pg = document.createElement('canvas'); pg.width = PW; pg.height = PH; const x = pg.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, PW, PH); pages.push(pg); cy = top; };
    np();
    cv.forEach(c => { let y0 = 0; if (c.height <= bot - top && c.height > bot - cy && cy > top && (bot - cy) < (bot - top) * 0.28) np();
      while (y0 < c.height) { let av = bot - cy; if (av < 90) { np(); av = bot - cy; } if (c.height - y0 < 40) break;   /* खंड का केवल खाली निचला किनारा बचा — नया पन्ना नहीं */
        let take = Math.min(c.height - y0, av);
        if (take < c.height - y0) { const cut = safeCut(c, y0, av); if (cut > 0) take = cut - y0; else if (cy > top) { np(); continue; } }   /* अक्षर/कार्ड के बीच से कभी नहीं — खाली पट्टी पर ही पन्ना बदले */
        pg.getContext('2d').drawImage(c, 0, y0, c.width, take, M + (CW - c.width) / 2, cy, c.width, take); y0 += take; cy += take + 16; if (c.height - y0 >= 40) np(); } });
    if (pages.length > 1 && cy <= top) pages.pop();
    const u = AVK.u, N = pages.length, rid = 'AV-' + AVK.key.slice(2, 9).toUpperCase();
    pages.forEach((p, i) => { const x = p.getContext('2d'), g = x.createLinearGradient(0, 0, PW, HH); g.addColorStop(0, '#5b0f12'); g.addColorStop(0.6, '#93301f'); g.addColorStop(1, '#ee6f16');
      x.fillStyle = g; x.fillRect(0, 0, PW, HH); x.fillStyle = '#f3d27a'; x.fillRect(0, HH, PW, Math.max(2, Math.round(4 * Z)));
      x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(40 * Z) + 'px Cinzel, "Noto Sans Devanagari", serif'; x.textBaseline = 'middle'; x.fillText('✦ ASTRO VIKASS', M, Math.round(38 * Z));
      x.font = '600 ' + Math.round(22 * Z) + 'px "Noto Sans Devanagari", sans-serif'; x.fillStyle = '#fde7c8'; x.fillText('एस्ट्रो विकास ज्योतिष • लाल किताब • वैदिक ज्योतिष', M, Math.round(74 * Z));
      x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(24 * Z) + 'px "Noto Sans Devanagari", sans-serif'; x.fillText(u.name || '', PW - M, Math.round(38 * Z));
      x.font = '500 ' + Math.round(17 * Z) + 'px "Noto Sans Devanagari", sans-serif'; x.fillStyle = '#fde7c8'; x.fillText(u.dob.split('-').reverse().join('-') + ' • ' + u.tob + ' • ' + rid, PW - M, Math.round(74 * Z)); x.textAlign = 'left';
      x.fillStyle = '#efdcb6'; x.fillRect(M, PH - FH, PW - 2 * M, 2); x.fillStyle = '#6b1418'; x.font = 'bold ' + Math.round(19 * Z) + 'px "Noto Sans Devanagari", sans-serif'; x.fillText('Astro Vikass • ☎ 7069492135 • WhatsApp 7069492135', M, PH - FH + Math.round(26 * Z));
      x.fillStyle = '#86664f'; x.font = '' + Math.round(15 * Z) + 'px "Noto Sans Devanagari", sans-serif'; x.fillText('ज्योतिषीय गणना शास्त्रीय नियमों (पराशर, लाल किताब) पर आधारित मार्गदर्शन है।', M, PH - FH + Math.round(50 * Z));
      x.textAlign = 'right'; x.fillStyle = '#6b1418'; x.font = 'bold ' + Math.round(18 * Z) + 'px Poppins, sans-serif'; x.fillText('पृष्ठ ' + (i + 1) + ' / ' + N, PW - M, PH - FH + Math.round(26 * Z)); x.textAlign = 'left'; });
    set('PDF फ़ाइल बन रही है…');
    /* 1 MB से कम: पन्ने को सीमित रंगों (पैलेट) में — अक्षर साफ़, फ़ाइल छोटी; फिर भी बड़ी हो तो रंग/आकार घटाएँ */
    const LIM = 1950 * 1024;   /* साफ़ अक्षरों हेतु 2 MB तक */ let blob = null;
    const tries = window.CompressionStream ? [[64, 1], [40, 1], [24, 1], [16, 1], [16, 0.88], [16, 0.78], [12, 0.7]] : [];
    for (const [nc, sc] of tries) { set('PDF छोटी की जा रही है…'); const pg2 = sc < 1 ? pages.map(p => shrink(p, sc)) : pages; blob = await pdfOf(await Promise.all(pg2.map(p => palEnc(p, nc)))); if (blob.size <= LIM) break; }
    if (!blob || blob.size > LIM) for (const [q, sc] of [[0.7, 0.8], [0.6, 0.7], [0.5, 0.6]]) { const pg2 = pages.map(p => shrink(p, sc)); blob = await pdfOf(await Promise.all(pg2.map(p => jpgEnc(p, q)))); if (blob.size <= LIM) break; }
    const f = new File([blob], ('कुंडली-' + (u.name || '')).replace(/[\\/:*?"<>|\s]+/g, '-') + '.pdf', { type: 'application/pdf' });
    prog.remove();
    if (appDirect() || APPTOP) { const v = await kModal({ ic: '📄', t: 'PDF तैयार — ' + N + ' पृष्ठ', html: `<b>${esc(f.name)}</b> • ${Math.round(f.size / 1024)} KB`, okTxt: '📤 शेयर', cancel: '⬇️ फ़ोन में सेव' }); await appFile(f, v ? 'share' : 'save'); return; }
    await deliverPdf(f);
  } catch (e) { prog.remove(); kModal({ ic: '⚠️', t: 'PDF नहीं बन सकी', html: esc(e.message || 'दोबारा प्रयास करें'), cancel: false }); }
}
window.doPrint = avPdf;
/* सुरक्षित पन्ना-विराम: किसी अनुच्छेद, पंक्ति, कार्ड या चार्ट के बीच से न कटे */
/* पिक्सेल से जाँच: जिस पंक्ति (row) पर काटें, उसके ऊपर-नीचे 4px तक कुछ भी (अक्षर/रेखा) न बदले — html2canvas की थोड़ी खिसकन से भी अक्षर नहीं कटेगा */
function safeCut(c, y0, av) {
  const lo = Math.round(y0 + av * 0.18), hi = Math.round(y0 + av), R = 4, f = Math.max(0, lo - R), h = Math.min(c.height, hi + R + 1) - f; if (h <= 2 * R) return 0;
  const W = c.width, d = c.getContext('2d').getImageData(0, f, W, h).data, same = (r1, r2) => { let n = 0; const a = r1 * W * 4, b = r2 * W * 4; for (let x = 0; x < W * 4; x += 4) { if (Math.abs(d[a + x] - d[b + x]) + Math.abs(d[a + x + 1] - d[b + x + 1]) + Math.abs(d[a + x + 2] - d[b + x + 2]) > 30 && ++n > 3) return false; } return true; };
  const ok = r => { const i = r - f; if (i - R < 0 || i + R >= h) return false; for (let k = 1; k <= R; k++) if (!same(i, i - k) || !same(i, i + k)) return false; return true; };
  const dom = (c._br || []).filter(y => y >= lo && y <= hi).reverse();
  for (const y of dom) for (let t = 0; t <= 6; t++) { if (ok(y - t)) return y - t; if (ok(y + t) && y + t <= hi) return y + t; }   /* पहले: तत्वों के बीच की जगह */
  for (let y = hi; y >= lo; y--) if (ok(y)) return y;   /* फिर: कोई भी पूरी खाली पट्टी */
  return 0;
}
function brkOf(el, k) {
  const T = el.getBoundingClientRect().top, ATOM = 'p,li,tr,h1,h2,h3,h4,svg,img,blockquote,small,b,span,i,td,th,label,button,.avg-c,.info,.num,.mantra,.qa-meter,.avp-h,.df-h,.chip,.tl,.an,.qa-q,.sec-head,.avyr,.avds,.r-name,.r-meta,.pills,.gau';
  const CARD = '.ds-c,.dc,.rf-c,.yc,.tl,.quote,.hc,.pc,.yc,.dc,.lkc,.avp,.dflag,.qa-a,.finding,.an,.tl,.mantra,.num,.avg-c,.info,.cards>div,.two>div,.charts>div,.rt-c,.quote,.tbl tr';
  const at = [...el.querySelectorAll(ATOM), ...[...el.querySelectorAll(CARD)].filter(e => e.getBoundingClientRect().height < 520)].map(e => { const b = e.getBoundingClientRect(); return [b.top - T, b.bottom - T]; }).filter(a => a[1] - a[0] > 1).sort((a, b) => a[0] - b[0]);
  el.querySelectorAll('h3,h4,.ct,.sech,.avyr,.qa-q').forEach(h => { const n = h.nextElementSibling; if (!n) return; const a = h.getBoundingClientRect(), b = n.getBoundingClientRect(); at.push([a.top - T, Math.min(b.bottom, b.top + 140) - T]); });   /* शीर्षक पन्ने के नीचे अकेला न रहे */
  const cand = new Set(); el.querySelectorAll('*').forEach(e => { const b = e.getBoundingClientRect(); if (b.height > 0) { cand.add(Math.round(b.bottom - T + 3)); cand.add(Math.round(b.top - T - 3)); } });
  return [...cand].filter(y => y > 6 && !at.some(([a, b]) => y > a && y < b)).sort((a, b) => a - b).map(y => Math.round(y * k));
}
function shrink(p, f) { const c = document.createElement('canvas'); c.width = Math.round(p.width * f); c.height = Math.round(p.height * f); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(p, 0, 0, c.width, c.height); return c; }
async function jpgEnc(c, q) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); return { w: c.width, h: c.height, d: new Uint8Array(await b.arrayBuffer()), t: 'jpg' }; }
async function deflate(u8) { const cs = new CompressionStream('deflate'), w = cs.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
async function palEnc(c, N) {   // पन्ना ➜ N रंगों का पैलेट (4-बिट) + Flate — टेक्स्ट वाले पन्नों के लिए JPEG से बहुत छोटा व साफ़
  const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data, n = W * H, key = new Uint16Array(n), cnt = new Uint32Array(32768);
  for (let i = 0, j = 0; i < n; i++, j += 4) { const k = ((d[j] >> 3) << 10) | ((d[j + 1] >> 3) << 5) | (d[j + 2] >> 3); key[i] = k; cnt[k]++; }
  const ord = []; for (let k = 0; k < 32768; k++) if (cnt[k]) ord.push(k); ord.sort((a, b) => cnt[b] - cnt[a]);
  const rgb = k => [((k >> 10) & 31) * 8 + 4, ((k >> 5) & 31) * 8 + 4, (k & 31) * 8 + 4], pal = [];
  for (const minD of [900, 300, 0]) { for (const k of ord) { if (pal.length >= N) break; const c3 = rgb(k); if (pal.every(p => (p[0] - c3[0]) ** 2 + (p[1] - c3[1]) ** 2 + (p[2] - c3[2]) ** 2 > minD)) pal.push(c3); } if (pal.length >= N) break; }
  /* k-means सुधार — हल्के-धूसर अक्षर भी अपना रंग रखें (वज़न: पिक्सेल संख्या का वर्गमूल, ताकि कम पिक्सेल वाले अक्षर-रंग भी गिने जाएँ) */
  const bins = ord.map(k => ({ c: rgb(k), w: Math.sqrt(cnt[k]) }));
  for (let it = 0; it < 7; it++) { const s = pal.map(() => [0, 0, 0, 0]);
    bins.forEach(b => { let m = 0, bd = 1e9; for (let j = 0; j < pal.length; j++) { const p = pal[j], dd = (p[0] - b.c[0]) ** 2 + (p[1] - b.c[1]) ** 2 + (p[2] - b.c[2]) ** 2; if (dd < bd) { bd = dd; m = j; } } const t = s[m]; t[0] += b.c[0] * b.w; t[1] += b.c[1] * b.w; t[2] += b.c[2] * b.w; t[3] += b.w; });
    s.forEach((t, j) => { if (t[3]) pal[j] = [Math.round(t[0] / t[3]), Math.round(t[1] / t[3]), Math.round(t[2] / t[3])]; }); }
  { let wi = 0, wb = -1; pal.forEach((p, j) => { const l = p[0] + p[1] + p[2]; if (l > wb) { wb = l; wi = j; } }); if (wb > 720) pal[wi] = [255, 255, 255]; }
  const B8 = pal.length > 16, map = new Int16Array(32768).fill(-1), rb = B8 ? W : Math.ceil(W / 2), out = new Uint8Array(rb * H);
  for (let i = 0; i < n; i++) { const k = key[i]; let m = map[k]; if (m < 0) { const c3 = rgb(k); let bd = 1e9; for (let j = 0; j < pal.length; j++) { const p = pal[j], dd = (p[0] - c3[0]) ** 2 + (p[1] - c3[1]) ** 2 + (p[2] - c3[2]) ** 2; if (dd < bd) { bd = dd; m = j; } } map[k] = m; }
    if (B8) out[i] = m; else { const x = i % W, y = (i / W) | 0; out[y * rb + (x >> 1)] |= (x & 1) ? m : (m << 4); } }
  return { w: W, h: H, d: await deflate(out), t: 'pal', pal, bpc: B8 ? 8 : 4 };
}
async function pdfOf(imgs) {
  const W = 595.28, H = 841.89, enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const put = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
  const obj = (n, body) => { offs[n] = len; put(n + ' 0 obj\n'); body(); put('\nendobj\n'); };
  const hx = v => v.toString(16).padStart(2, '0');
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); const n = imgs.length, kids = imgs.map((_, i) => (3 + i * 3) + ' 0 R').join(' ');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>')); obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
  imgs.forEach((p, i) => { const po = 3 + i * 3, cs = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(po, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${po + 2} 0 R >> >> /Contents ${po + 1} 0 R >>`));
    obj(po + 1, () => put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(po + 2, () => { put(p.t === 'pal' ? `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace [/Indexed /DeviceRGB ${p.pal.length - 1} <${p.pal.map(c => c.map(hx).join('')).join('')}>] /BitsPerComponent ${p.bpc || 4} /Filter /FlateDecode /Length ${p.d.length} >>\nstream\n`
      : `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.d.length} >>\nstream\n`); put(p.d); put('\nendstream'); }); });
  const tot = 3 + n * 3, xo = len; put(`xref\n0 ${tot}\n0000000000 65535 f \n`); for (let i = 1; i < tot; i++) put(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* ---------- onSubmit के बाद ---------- */
async function avAfter(save) {
  if (window.AV_CD) { save._cd = window.AV_CD; window.AV_CD = null; }
  if (AVS.edit) { const E = AVS.edit; AVS.edit = null;
    if (E.id !== AVK.key) {
      klSet(klGet().filter(x => x.id !== E.id)); save._cd = E.cd; save._ed = E.ed + 1; save._fromK = E.k;
      const left = ED_MAX - E.ed - 1;
      if (E.wasU && INFRAME && AVS.inApp) toApp({ avLK: { q: 'edit', key: AVK.key, from: E.id, label: (save.name || '') + ' • ' + save.dob.split('-').reverse().join('-') + ' ' + save.tob } });
      toast('✏️ कुंडली एडिट हुई — ' + (left > 0 ? 'बदलाव शेष: ' + left : 'अब और एडिट नहीं होगा'));
    } else { save._cd = E.cd; save._ed = E.ed; }
  }
  if (OWNSET) { OWNSET = false;
    const ok = await kModal({ ic: '⭐', t: 'इसे अपनी जन्म-कुंडली बनाएँ?', html: `<b>${esc(save.name)}</b> • ${esc(save.dob.split('-').reverse().join('-'))} • ${esc(save.tob)} • ${esc(save.place)}<div class="avm-note">यह खाते में हमेशा सबसे ऊपर रहेगी और हटेगी नहीं। सुप्रीम पैक में आपकी अपनी कुंडली बिना क्रेडिट के पूरी खुलेगी। बाद में बदलाव सीमित है — विवरण सही हो तभी सेव करें।${klOwn() ? `<br><b>बदलाव शेष: ${ownLeft()}</b> (कुल ${ownMax() >= 99 ? 'असीमित' : ownMax()})` : ''}</div>`, okTxt: '⭐ हाँ, सेव करें' });
    if (ok) { const bd = { n: save.name, g: save.gender, d: save.dob, t: save.tob, p: save.place, la: +save.lat, lo: +save.lon, tz: +save.tz || 5.5 };
      const prev = klOwn(), chg = prev && (prev.n !== bd.n || prev.d !== bd.d || prev.t !== bd.t || Math.abs((+prev.la || 0) - bd.la) > 0.001 || Math.abs((+prev.lo || 0) - bd.lo) > 0.001);
      if (chg && !ownCanChange()) { ownBlocked(); klSave(save); askState(); avBar(); return; }
      if (INFRAME && AVS.inApp) { toApp({ avLK: { q: 'setBirth', bd, key: AVK.key } }); toast('⏳ अपनी कुंडली सेव हो रही है…'); AVS.pend = save; return; }   // ऐप जवाब देगा ➜ तभी बदलेगी
      if (chg) { try { localStorage.setItem('av_kown_n', String(ownN() + 1)); } catch (e) { } }
      AVS.bd = bd; try { localStorage.setItem('av_kown', JSON.stringify(bd)); } catch (e) { } klDraw(); askState(); return; } }
  klSave(save); askState(); avBar();
}
function avRerender() {
  if (!AVK || !AVK.args) return; const r = document.getElementById('report'), cur = (r.querySelector('#ktoc button.on') || {}).dataset, sy = window.scrollY;
  r.innerHTML = buildReport(...AVK.args); try { KPZ.apply(r); } catch (e) { console.error(e); } if (r.classList.contains('tabbed')) kTab(cur && cur.k ? cur.k : 'info', false); else kFull(false); avBar(); window.scrollTo(0, sy);
}
