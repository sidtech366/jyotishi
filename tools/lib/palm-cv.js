/* palm-cv.js — हथेली की रेखाओं की स्वचालित पहचान (Astro Vikass)
   पूरी गणना फ़ोन के ब्राउज़र में होती है — फोटो कहीं नहीं जाती।
   1) MediaPipe के 21 बिंदुओं से हथेली को एक मानक (canonical) फ्रेम में सीधा करना
   2) रोशनी का असर हटाकर, बहु-स्तरीय Hessian फ़िल्टर से गहरी सिलवटें (crease) निकालना
   3) हर रेखा के संभावित क्षेत्र में Dynamic Programming से सबसे गहरा रास्ता खोजना
   4) रास्ते पर गहराई की प्रोफ़ाइल से — लंबाई, टूट, आरंभ-अंत, झुकाव, आयु
   मानक फ्रेम (u,v): कनिष्ठा MCP (0.15,0.10), तर्जनी MCP (0.85,0.10), कलाई (0.50,0.95) — अंगूठा हमेशा दाईं ओर */
(function (G) {
  'use strict';
  const CW = 400, CH = 355, U0 = -0.12, V0 = -0.06, SC = 1.24 / CW; // एक पिक्सेल = SC इकाई (दोनों दिशाओं में समान)
  const px = u => (u - U0) / SC, py = v => (v - V0) / SC, un = x => U0 + (x + 0.5) * SC, vn = y => V0 + (y + 0.5) * SC;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  /* इकाई (u,v) → चित्र पिक्सेल — तीन बिंदुओं से affine */
  function affine(lm, W, H) {
    const A = [[0.15, 0.10, lm[17]], [0.85, 0.10, lm[5]], [0.50, 0.95, lm[0]]], p = A[0], q = A[1], r = A[2];
    const du1 = q[0] - p[0], dv1 = q[1] - p[1], du2 = r[0] - p[0], dv2 = r[1] - p[1], det = du1 * dv2 - du2 * dv1;
    const sol = k => {
      const S = k ? H : W, fp = p[2][k ? 'y' : 'x'] * S, fq = q[2][k ? 'y' : 'x'] * S, fr = r[2][k ? 'y' : 'x'] * S;
      const a = ((fq - fp) * dv2 - (fr - fp) * dv1) / det, b = (du1 * (fr - fp) - du2 * (fq - fp)) / det;
      return [a, b, fp - a * p[0] - b * p[1]];
    };
    const X = sol(0), Y = sol(1), dd = X[0] * Y[1] - X[1] * Y[0];
    const fwd = (u, v) => [X[0] * u + X[1] * v + X[2], Y[0] * u + Y[1] * v + Y[2]];
    const inv = (x, y) => { x -= X[2]; y -= Y[2]; return [(Y[1] * x - X[1] * y) / dd, (-Y[0] * x + X[0] * y) / dd]; };
    return { fwd, inv, scale: Math.sqrt(Math.abs(dd)) * SC };   // scale = स्रोत पिक्सेल प्रति मानक पिक्सेल
  }

  /* --- धुंधलापन (blur) --- */
  function boxH(a, o, w, h, r) { const n = 2 * r + 1; for (let y = 0; y < h; y++) { const b = y * w; let s = 0; for (let x = -r; x <= r; x++) s += a[b + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { o[b + x] = s / n; s += a[b + clamp(x + r + 1, 0, w - 1)] - a[b + clamp(x - r, 0, w - 1)]; } } }
  function boxV(a, o, w, h, r) { const n = 2 * r + 1; for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += a[clamp(y + r + 1, 0, h - 1) * w + x] - a[clamp(y - r, 0, h - 1) * w + x]; } } }
  function boxBlur(a, w, h, r, passes) { let s = Float32Array.from(a), t = new Float32Array(a.length); for (let i = 0; i < (passes || 3); i++) { boxH(s, t, w, h, r); boxV(t, s, w, h, r); } return s; }
  function gauss(a, w, h, sg) {
    const r = Math.ceil(sg * 3), k = new Float32Array(2 * r + 1); let z = 0;
    for (let i = -r; i <= r; i++) z += k[i + r] = Math.exp(-i * i / (2 * sg * sg)); for (let i = 0; i < k.length; i++) k[i] /= z;
    const t = new Float32Array(a.length), o = new Float32Array(a.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * a[y * w + clamp(x + i, 0, w - 1)]; t[y * w + x] = s; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * t[clamp(y + i, 0, h - 1) * w + x]; o[y * w + x] = s; }
    return o;
  }

  /* --- बहुभुज (हथेली का क्षेत्र) --- */
  function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  function segDist(x, y, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }

  /* --- DP अनुरेखण: n कदम, हर कदम पर cross-निर्देशांक s चुनें --- */
  function trace(n, get, lo, hi, prior, half, w, maxStep) {
    maxStep = maxStep || 2; const back = [], sc0 = new Map(); let prev = null, plo = 0;
    for (let i = 0; i < n; i++) {
      const l = Math.round(lo(i)), h = Math.round(hi(i)), pr = prior(i), cur = new Float32Array(Math.max(1, h - l + 1)), bp = new Int16Array(cur.length);
      for (let s = l; s <= h; s++) {
        const d = (s - pr) / half, base = get(i, s) - w * d * d; let best = prev ? -1e9 : 0, bi = 0;
        if (prev) for (let k = -maxStep; k <= maxStep; k++) { const ps = s + k - plo; if (ps < 0 || ps >= prev.length) continue; const v = prev[ps] - 0.06 * Math.abs(k); if (v > best) { best = v; bi = k; } }
        cur[s - l] = base + (best < -1e8 ? -50 : best); bp[s - l] = bi;
      }
      back.push([l, bp]); prev = cur; plo = l;
    }
    let bs = 0; for (let s = 1; s < prev.length; s++) if (prev[s] > prev[bs]) bs = s;
    const out = new Array(n); let s = bs + plo;
    for (let i = n - 1; i >= 0; i--) { out[i] = s; const [l, bp] = back[i]; s = s + bp[clamp(s - l, 0, bp.length - 1)]; }
    void sc0; return out;
  }
  /* --- प्रोफ़ाइल से गहरे खंड (runs), टूट --- */
  function runs(prof, T, minRun, mergeGap) {
    const n = prof.length, sm = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j < n) { s += prof[j]; c++; } } sm[i] = s / c; }
    let R = []; for (let i = 0; i < n;) { if (sm[i] > T) { let j = i; while (j < n && sm[j] > T) j++; R.push([i, j - 1]); i = j; } else i++; }
    const M = []; R.forEach(r => { const l = M[M.length - 1]; if (l && r[0] - l[1] <= mergeGap) l[1] = r[1]; else M.push(r.slice()); });
    R = M.filter(r => r[1] - r[0] + 1 >= minRun);
    const cov = R.reduce((a, r) => a + r[1] - r[0] + 1, 0) / n; let st = 0, c = 0; R.forEach(r => { for (let i = r[0]; i <= r[1]; i++) { st += sm[i]; c++; } });
    return { R, cov, str: c ? st / c : 0, sm };
  }
  const thirds = (f, a) => f < 1 / 3 ? a[0] + f * 3 * (a[1] - a[0]) : f < 2 / 3 ? a[1] + (f - 1 / 3) * 3 * (a[2] - a[1]) : a[2] + (f - 2 / 3) * 3 * (a[3] - a[2]);

  /* ================= मुख्य विश्लेषण ================= */
  function analyze(img, lm) {      // img: {data, width, height} (RGBA), lm: 21 सामान्यीकृत बिंदु
    const W = img.width, H = img.height, D = img.data, A = affine(lm, W, H), N = CW * CH;
    const gray = new Float32Array(N), mask = new Float32Array(N), rgb = new Uint8ClampedArray(N * 4);
    // हथेली का बहुभुज (मानक इकाई में)
    const t2 = A.inv(lm[2].x * W, lm[2].y * H), t1 = A.inv(lm[1].x * W, lm[1].y * H);
    const poly = [[0.03, 0.14], [0.15, 0.10], [0.38, 0.09], [0.62, 0.085], [0.85, 0.10], [Math.min(1.06, Math.max(0.95, t2[0] - 0.02)), clamp(t2[1] + 0.06, 0.25, 0.6)],
      [Math.min(1.02, Math.max(0.90, t1[0] - 0.04)), clamp(t1[1], 0.6, 0.9)], [0.72, 0.97], [0.30, 0.97], [0.04, 0.72]];
    const P = poly.map(p => [px(p[0]), py(p[1])]);
    const ss = A.scale > 3.2 ? 3 : A.scale > 1.6 ? 2 : 1;
    let lum = 0, nlum = 0, clip = 0;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      let r = 0, g = 0, b = 0, c = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const u = U0 + (x + (sx + 0.5) / ss) * SC, v = V0 + (y + (sy + 0.5) / ss) * SC, q = A.fwd(u, v), X = q[0] - 0.5, Y = q[1] - 0.5;
        if (X < 0 || Y < 0 || X >= W - 1 || Y >= H - 1) continue;
        const x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
        const L = (k) => (D[i00 + k] * (1 - fx) + D[i10 + k] * fx) * (1 - fy) + (D[i01 + k] * (1 - fx) + D[i11 + k] * fx) * fy;
        r += L(0); g += L(1); b += L(2); c++;
      }
      const i = y * CW + x; if (!c) { gray[i] = 128; continue; }
      r /= c; g /= c; b /= c; rgb[i * 4] = r; rgb[i * 4 + 1] = g; rgb[i * 4 + 2] = b; rgb[i * 4 + 3] = 255;
      gray[i] = 0.25 * r + 0.6 * g + 0.15 * b;
      if (inPoly(x, y, P)) {
        let d = 1e9; for (let k = 0; k < P.length; k++) d = Math.min(d, segDist(x, y, P[k], P[(k + 1) % P.length]));
        mask[i] = clamp((d - 4) / 14, 0, 1); lum += gray[i]; nlum++; if (gray[i] > 248 || gray[i] < 10) clip++;
      }
    }
    // रोशनी सामान्यीकरण
    const m = boxBlur(gray, CW, CH, 7), dv = new Float32Array(N); for (let i = 0; i < N; i++) dv[i] = (gray[i] - m[i]) ** 2;
    const sd = boxBlur(dv, CW, CH, 7), nm = new Float32Array(N); for (let i = 0; i < N; i++) nm[i] = (gray[i] - m[i]) / (Math.sqrt(sd[i]) + 3);
    // बहु-स्तरीय Hessian — गहरी (अंधेरी) रेखा पर बड़ा धनात्मक eigen-value
    const R = new Float32Array(N), PHI = new Float32Array(N);   // PHI = रेखा की दिशा (along-line कोण)
    [1.5, 2.3, 3.3].forEach(sg => {
      const b = gauss(nm, CW, CH, sg), s2 = sg * sg;
      for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) {
        const i = y * CW + x; if (mask[i] <= 0) continue;
        const dxx = b[i + 1] - 2 * b[i] + b[i - 1], dyy = b[i + CW] - 2 * b[i] + b[i - CW], dxy = (b[i + CW + 1] - b[i + CW - 1] - b[i - CW + 1] + b[i - CW - 1]) / 4;
        const tr = (dxx + dyy) / 2, q = Math.sqrt(((dxx - dyy) / 2) ** 2 + dxy * dxy), l1 = tr + q, l2 = tr - q;
        if (l1 <= 0) continue; const v = s2 * l1 * Math.exp(-(l2 * l2) / (2 * (0.5 * l1) ** 2)); if (v > R[i]) { R[i] = v; PHI[i] = 0.5 * Math.atan2(2 * dxy, dxx - dyy) + Math.PI / 2; }
      }
    });
    // सामान्यीकरण (हथेली के अंदर के मानों से)
    const smp = []; for (let i = 0; i < N; i += 2) if (mask[i] > 0.5) smp.push(R[i]); smp.sort((a, b) => a - b);
    const q50 = smp[(smp.length * 0.5) | 0] || 0, q97 = smp[(smp.length * 0.97) | 0] || 1, q995 = smp[(smp.length * 0.995) | 0] || 1;
    let Rn = new Float32Array(N); for (let i = 0; i < N; i++) Rn[i] = clamp((R[i] - q50) / (q97 - q50 + 1e-6), 0, 1.6) * mask[i];
    Rn = gauss(Rn, CW, CH, 1.0);
    const at = (x, y) => (x < 0 || y < 0 || x >= CW || y >= CH) ? 0 : Rn[(y | 0) * CW + (x | 0)];
    const T = 0.42, L = {};
    // दिशा-अनुकूल मान: अपेक्षित दिशा (ex, रेडियन) से lim तक का अंतर स्वीकार्य
    const atD = (x, y, ex, lim) => { if (x < 0 || y < 0 || x >= CW || y >= CH) return 0; const i = (y | 0) * CW + (x | 0), r = Rn[i]; if (r <= 0) return 0;
      let d = Math.abs(PHI[i] - ex) % Math.PI; if (d > Math.PI / 2) d = Math.PI - d; const c = (Math.cos(d) - Math.cos(lim)) / (1 - Math.cos(lim)); return c > 0 ? r * Math.sqrt(c) : 0; };

    /* ---------- क्षैतिज/ऊर्ध्व अनुरेखण सहायक ---------- */
    const DEG = Math.PI / 180;
    function H_(u0, u1, lo, hi, prior, half, w, ex, lim) {   // u से u तक (दिशा सहित), state = v
      ex = ex || 0; lim = lim || 50 * DEG;
      const x0 = Math.round(px(u0)), x1 = Math.round(px(u1)), dir = x1 > x0 ? 1 : -1, n = Math.abs(x1 - x0) + 1, X = i => x0 + dir * i, g = (x, y) => atD(x, y, ex, lim);
      const s = trace(n, (i, y) => g(X(i), y), i => py(lo(un(X(i)))), i => py(hi(un(X(i)))), i => py(prior(un(X(i)))), half / SC, w);
      const prof = s.map((y, i) => Math.max(g(X(i), y - 1), g(X(i), y), g(X(i), y + 1)));
      return { pts: s.map((y, i) => [un(X(i)), vn(y)]), prof, cross: 1 };
    }
    function V_(v0, v1, lo, hi, prior, half, w, ex, lim, step) {   // state = u
      ex = ex == null ? Math.PI / 2 : ex; lim = lim || 35 * DEG;
      const y0 = Math.round(py(v0)), y1 = Math.round(py(v1)), dir = y1 > y0 ? 1 : -1, n = Math.abs(y1 - y0) + 1, Y = i => y0 + dir * i, g = (x, y) => atD(x, y, ex, lim);
      const s = trace(n, (i, x) => g(x, Y(i)), i => px(lo(vn(Y(i)))), i => px(hi(vn(Y(i)))), i => px(prior(vn(Y(i)))), half / SC, w, step);
      const prof = s.map((x, i) => Math.max(g(x - 1, Y(i)), g(x, Y(i)), g(x + 1, Y(i))));
      return { pts: s.map((x, i) => [un(x), vn(Y(i))]), prof, cross: 0 };
    }
    /* लगातार-पन: सबसे लंबे खंड से आगे-पीछे वही खंड जोड़ें जो उसी सीध में हों (दूसरी रेखा पर भटका भाग हटे) */
    function chain(t) {
      if (t.R.length < 2) return; const c = t.cross, P = t.pts; let a = 0;
      t.R.forEach((r, k) => { if (r[1] - r[0] > t.R[a][1] - t.R[a][0]) a = k; });
      const ok = (r1, r2) => { const gap = (r2[0] - r1[1]) * SC, slope = (P[r1[1]][c] - P[Math.max(r1[0], r1[1] - 15)][c]) / Math.max(1, Math.min(15, r1[1] - r1[0])); const pred = P[r1[1]][c] + slope * (r2[0] - r1[1]); return Math.abs(P[r2[0]][c] - pred) < 0.025 + 0.22 * gap; };
      const okB = (r1, r2) => { const gap = (r2[0] - r1[1]) * SC, slope = (P[Math.min(r2[1], r2[0] + 15)][c] - P[r2[0]][c]) / Math.max(1, Math.min(15, r2[1] - r2[0])); const pred = P[r2[0]][c] - slope * (r2[0] - r1[1]); return Math.abs(P[r1[1]][c] - pred) < 0.025 + 0.22 * gap; };
      let lo = a, hi = a; while (hi + 1 < t.R.length && ok(t.R[hi], t.R[hi + 1])) hi++; while (lo - 1 >= 0 && okB(t.R[lo - 1], t.R[lo])) lo--;
      t.R = t.R.slice(lo, hi + 1); t.cov = t.R.reduce((s2, r) => s2 + r[1] - r[0] + 1, 0) / t.prof.length;
      let st = 0, cn = 0; t.R.forEach(r => { for (let i = r[0]; i <= r[1]; i++) { st += t.sm[i]; cn++; } }); t.str = cn ? st / cn : 0;
    }
    const fin = (t, minF, gapF) => { const n = t.prof.length, r = runs(t.prof, T, Math.max(6, n * minF), Math.max(3, n * gapF)); Object.assign(t, r, { n }); chain(t); return t; };
    const interp = (pts, k, val, axis) => { // pts में axis-मान val पर दूसरा निर्देशांक
      let best = null, bd = 1e9; for (const p of pts) { const d = Math.abs(p[axis] - val); if (d < bd) { bd = d; best = p; } } return best ? best[1 - axis] : null;
    };
    const span = t => t.R.length ? [t.R[0][0], t.R[t.R.length - 1][1]] : null;
    const gaps = t => { const g = []; for (let k = 1; k < t.R.length; k++) g.push([t.R[k - 1][1], t.R[k][0]]); return g; };

    /* ---------- हृदय रेखा ---------- */
    const ht = fin(H_(0.03, 0.95, () => 0.12, u => 0.42 - 0.08 * u, u => 0.27 - 0.06 * u, 0.13, 0.15, 0, 45 * DEG), 0.06, 0.03);
    const heartV = u => interp(ht.pts, 0, u, 0) || 0.25;
    /* ---------- मस्तिष्क रेखा (अंगूठे की ओर से कनिष्ठा की ओर) ---------- */
    const hd = fin(H_(0.95, 0.03, u => Math.max(0.20, heartV(u) + 0.05), () => 0.84, u => 0.34 + (0.95 - u) * 0.20, 0.16, 0.12, 0, 55 * DEG), 0.06, 0.03);
    const headV = u => interp(hd.pts, 0, u, 0) || 0.42;
    /* ---------- जीवन रेखा (ऊपर से कलाई की ओर) ---------- */
    const lp = v => { const a = [0.30, 0.90], b = [0.64, 0.61], c = [0.97, 0.66]; return a[1] * (v - b[0]) * (v - c[0]) / ((a[0] - b[0]) * (a[0] - c[0])) + b[1] * (v - a[0]) * (v - c[0]) / ((b[0] - a[0]) * (b[0] - c[0])) + c[1] * (v - a[0]) * (v - b[0]) / ((c[0] - a[0]) * (c[0] - b[0])); };
    const lf = fin(V_(0.30, 0.97, v => lp(v) - 0.20, v => Math.min(1.06, lp(v) + 0.14), lp, 0.16, 0.12, Math.PI / 2, 62 * DEG, 3), 0.06, 0.03);
    const lifeU = v => interp(lf.pts, 1, v, 1) || lp(v);
    // सहायक (मंगल) रेखा — जीवन रेखा के अंदर की ओर
    const sis = fin(V_(0.34, 0.92, v => lifeU(v) + 0.03, v => Math.min(1.06, lifeU(v) + 0.11), v => lifeU(v) + 0.06, 0.05, 0.3, Math.PI / 2, 62 * DEG, 3), 0.08, 0.03);
    /* ---------- भाग्य रेखा (कलाई से ऊपर) ---------- */
    const ft = fin(V_(0.95, 0.08, () => 0.30, v => Math.max(0.36, Math.min(0.78, lifeU(v) - 0.05)), () => 0.55, 0.16, 0.10, Math.PI / 2, 28 * DEG, 1), 0.08, 0.03);
    /* ---------- सूर्य रेखा ---------- */
    const su = fin(V_(0.85, 0.08, () => 0.22, () => 0.50, () => 0.37, 0.10, 0.15, Math.PI / 2, 25 * DEG, 1), 0.08, 0.03);
    /* ---------- बुध/स्वास्थ्य रेखा ---------- */
    const hp = v => 0.10 + (v - 0.30) * 0.75;
    const he = fin(V_(0.30, 0.94, v => hp(v) - 0.10, v => Math.max(hp(v) - 0.06, Math.min(hp(v) + 0.10, lifeU(v) - 0.06)), hp, 0.10, 0.15, Math.atan2(1, 0.75), 28 * DEG, 2), 0.08, 0.03);

    /* ---------- वर्गीकरण ---------- */
    const conf = t => clamp(0.35 + t.str * 0.35 + t.cov * 0.5, 0, 0.98);
    const pct = x => Math.round(clamp(x, 0, 1) * 100);
    // हृदय
    {
      const sp = span(ht), g = gaps(ht).filter(x => (x[1] - x[0]) / ht.n > 0.05);
      let opt = 'beech', uEnd = sp ? ht.pts[sp[1]][0] : 0, uS = sp ? ht.pts[sp[0]][0] : 0;
      const endRise = sp ? ht.pts[Math.max(sp[0], sp[1] - 25)][1] - ht.pts[sp[1]][1] : 0;
      if (!sp || ht.cov < 0.15) opt = null;
      else if (g.length) opt = 'tooti';
      else if (uEnd >= 0.90) opt = 'seedhi';
      else if (uEnd >= 0.79) opt = endRise > 0.015 ? 'guru' : 'beech';
      else if (uEnd >= 0.67) opt = 'beech';
      else opt = 'shani';
      const bk = g.length ? un(px(ht.pts[Math.round((g[0][0] + g[0][1]) / 2)][0])) : null;
      L.hriday = { t: ht, opt, conf: conf(ht), m: { len: pct((uEnd - uS) / 0.9), depth: pct(ht.str / 1.1), end: uEnd, endRise }, breakAge: bk == null ? null : Math.round(thirds(clamp((bk - 0.03) / 0.92, 0, 1), [1, 25, 45, 65])) };
    }
    // मस्तिष्क
    {
      const sp = span(hd), g = gaps(hd).filter(x => (x[1] - x[0]) / hd.n > 0.05);
      const s0 = sp ? hd.pts[sp[0]] : [0, 0], s1 = sp ? hd.pts[sp[1]] : [0, 0], ang = Math.atan2(s1[1] - s0[1], s0[0] - s1[0]) * 180 / Math.PI;
      let opt = null;
      // एक रेखा (सिमियन): हृदय और मस्तिष्क लगभग एक ही मार्ग पर
      let ov = 0, oc = 0; hd.pts.forEach(p => { if (p[0] > 0.15 && p[0] < 0.8) { ov += Math.abs(p[1] - heartV(p[0])); oc++; } });
      const simian = oc && ov / oc < 0.045 && ht.cov > 0.5 && hd.cov > 0.5;
      if (simian) opt = null;
      else if (!sp || hd.cov < 0.15) opt = null;
      else if (g.length) opt = 'tooti';
      else if (s1[0] > 0.45) opt = 'chhoti';
      else if (ang > 20 || s1[1] - s0[1] > 0.26) opt = 'jhuki';
      else opt = 'seedhi';
      const bk = g.length ? hd.pts[Math.round((g[0][0] + g[0][1]) / 2)][0] : null;
      L.mastishk = { t: hd, opt, conf: conf(hd), simian, m: { len: pct((s0[0] - s1[0]) / 0.88), depth: pct(hd.str / 1.1), ang: Math.round(ang), end: s1[0] }, breakAge: bk == null ? null : Math.round(thirds(clamp((s0[0] - bk) / (s0[0] - 0.05), 0, 1), [1, 20, 40, 65])) };
      if (simian) { L.hriday.opt = 'ek'; L.hriday.conf = Math.min(L.hriday.conf, 0.8); }
    }
    // जीवन
    {
      const sp = span(lf), g = gaps(lf).filter(x => (x[1] - x[0]) / lf.n > 0.05), lifeAge = v => Math.round(thirds(clamp((v - 0.30) / 0.67, 0, 1), [1, 20, 45, 75]));
      const vEnd = sp ? lf.pts[sp[1]][1] : 0, f = (vEnd - 0.30) / 0.67;
      let minU = 9; if (sp) for (let i = sp[0]; i <= sp[1]; i++) minU = Math.min(minU, lf.pts[i][0]);
      const dbl = sis.cov > 0.45 && sis.str > 0.75 && lf.cov > 0.45;
      let opt = null;
      if (!sp || lf.cov < 0.15) opt = null;
      else if (g.length) opt = 'tooti';
      else if (f < 0.62) opt = 'chhoti';
      else if (dbl) opt = 'dohri';
      else if (minU < 0.55) opt = 'chauda';
      else if (minU > 0.71) opt = 'sankra';
      else opt = 'lambi';
      L.jeevan = { t: lf, sis: dbl ? sis : null, opt, conf: conf(lf), m: { len: pct(f), depth: pct(lf.str / 1.1), arc: pct((0.98 - minU) / 0.45) }, breakAge: g.length ? lifeAge(lf.pts[Math.round((g[0][0] + g[0][1]) / 2)][1]) : null, endAge: sp ? lifeAge(vEnd) : null };
    }
    // भाग्य — आयु: कलाई 0, मस्तिष्क रेखा ~35, हृदय रेखा ~50, ऊपर 75
    const fateAge = (u, v) => { const hv = headV(u), tv = heartV(u); let a = v >= hv ? (0.97 - v) / Math.max(0.05, 0.97 - hv) * 35 : v >= tv ? 35 + (hv - v) / Math.max(0.03, hv - tv) * 15 : 50 + (tv - v) / Math.max(0.05, tv - 0.06) * 25; return Math.round(clamp(a, 1, 80)); };
    {
      const sp = span(ft), g = gaps(ft).filter(x => (x[1] - x[0]) / ft.n > 0.05);
      let opt = null; const b = sp ? ft.pts[sp[0]] : null, tp = sp ? ft.pts[sp[1]] : null;   // b = नीचे का आरंभ, tp = ऊपर का अंत
      if (!sp || ft.cov < 0.22 || ft.str < 0.5) opt = 'nahi';
      else if (g.length) opt = 'tooti';
      else if (tp[0] > 0.70) opt = 'guru';
      else if (tp[1] > heartV(tp[0]) - 0.03 && tp[1] < heartV(tp[0]) + 0.06 && b[1] > 0.75) opt = 'hriday';
      else if (b[1] < 0.72) opt = 'madhya';
      else if (b[0] < 0.42) opt = 'chandra';
      else if (b[0] > lifeU(b[1]) - 0.10) opt = 'jeevan';
      else opt = 'spasht';
      L.bhagya = { t: ft, opt, conf: opt === 'nahi' ? clamp(0.9 - ft.cov, 0.4, 0.9) : conf(ft), m: { len: sp ? pct((b[1] - tp[1]) / 0.87) : 0, depth: pct(ft.str / 1.1) },
        startAge: b ? fateAge(b[0], b[1]) : null, endAge: tp ? fateAge(tp[0], tp[1]) : null, breakAge: g.length ? (p => fateAge(p[0], p[1]))(ft.pts[Math.round((g[0][0] + g[0][1]) / 2)]) : null };
    }
    // सूर्य
    {
      const sp = span(su), b = sp ? su.pts[sp[0]] : null, tp = sp ? su.pts[sp[1]] : null, len = sp ? b[1] - tp[1] : 0;
      let opt = 'nahi';
      if (sp && su.str > 0.5) { if (len > 0.30) opt = 'spasht'; else if (len > 0.06 && b[1] < heartV(b[0]) + 0.04) opt = 'chhoti'; else if (su.R.length >= 3) opt = 'kai'; }
      L.surya = { t: su, opt, conf: opt === 'nahi' ? clamp(0.85 - su.cov, 0.4, 0.85) : conf(su), m: { len: pct(len / 0.7), depth: pct(su.str / 1.1) }, startAge: b ? fateAge(b[0], b[1]) : null };
    }
    // बुध / स्वास्थ्य
    {
      const g = gaps(he); let opt = 'nahi';
      if (he.cov > 0.25 && he.str > 0.5) opt = g.length >= 2 ? 'tooti' : 'seedhi';
      L.budh = { t: he, opt, conf: opt === 'nahi' ? clamp(0.85 - he.cov, 0.4, 0.85) : conf(he), m: { len: pct(he.cov), depth: pct(he.str / 1.1) } };
    }

    /* ---------- स्पष्टता (गुणवत्ता) ---------- */
    const clarity = q995 / (q50 + 1e-6), bright = nlum ? lum / nlum : 0, clipF = nlum ? clip / nlum : 0, srcPx = Math.hypot((lm[5].x - lm[17].x) * W, (lm[5].y - lm[17].y) * H);
    const found = ['hriday', 'mastishk', 'jeevan'].filter(k => L[k].t.cov > 0.35).length;
    const issues = [];
    if (srcPx < 170) issues.push('हाथ फोटो में छोटा है — कैमरा पास लाएँ');
    if (bright < 70) issues.push('रोशनी कम है — उजाले में फोटो लें');
    if (bright > 225 || clipF > 0.08) issues.push('रोशनी बहुत तेज़/चमक है — सीधी धूप या फ़्लैश से बचें');
    if (found < 2) issues.push('मुख्य रेखाएं साफ़ नहीं दिखीं — फोटो धुंधली हो सकती है या हथेली का पिछला भाग हो सकता है');
    const score = Math.round(clamp(30 + found * 18 + Math.min(16, srcPx / 25) - issues.length * 8, 5, 99));

    /* ---------- एक्स-रे चित्र (मानक फ्रेम) ---------- */
    const xr = new Uint8ClampedArray(N * 4);
    for (let i = 0; i < N; i++) {
      const v = clamp(Rn[i] / 1.1, 0, 1), mk = mask[i] > 0 ? 1 : 0.35, j = i * 4;
      xr[j] = (253 - v * 160) * mk; xr[j + 1] = (243 - v * 215) * mk; xr[j + 2] = (226 - v * 205) * mk; xr[j + 3] = 255;
    }
    const pub = {};
    for (const k in L) { const t = L[k].t; pub[k] = Object.assign({}, L[k], { pts: t.pts, runs: t.R, cov: t.cov, str: t.str }); delete pub[k].t; if (L[k].sis) pub[k].sisPts = L[k].sis.pts, pub[k].sisRuns = L[k].sis.R; delete pub[k].sis; }
    return { lines: pub, quality: { score, clarity: +clarity.toFixed(1), bright: Math.round(bright), srcPx: Math.round(srcPx), issues }, xray: { w: CW, h: CH, data: xr }, canon: { w: CW, h: CH, data: rgb }, fwd: A.fwd, toCanon: (u, v) => [px(u), py(v)], poly };
  }

  /* ================= हस्त-आकार माप (सीधे फोटो से, हस्त-शास्त्र की विधि) =================
     हथेली लंबाई = कलाई की पहली रेखा → मध्यमा की जड़ की रेखा;  चौड़ाई = त्वचा का एक किनारा → दूसरा किनारा;
     मध्यमा = जड़ की रेखा → उंगली का सिरा।  (MediaPipe बिंदु हड्डी के जोड़ों पर होते हैं, इसलिए सीधे उनसे नहीं) */
  function shape(img, lm) {
    const W = img.width, H = img.height, D = img.data, P = lm.map(p => [p.x * W, p.y * H]);
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const pix = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return null; const i = (y * W + x) * 4; return [D[i], D[i + 1], D[i + 2]]; };
    const d09 = dist(P[0], P[9]), kw = dist(P[5], P[17]);
    // त्वचा का संदर्भ रंग: हथेली के बीच से
    const C = [(P[0][0] + P[5][0] + P[9][0] + P[17][0]) / 4, (P[0][1] + P[5][1] + P[9][1] + P[17][1]) / 4], rs = [], gs = [], bs = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const c = pix(C[0] + i * kw * 0.05, C[1] + j * kw * 0.05); if (c) { const t = c[0] + c[1] + c[2] + 1; rs.push(c[0] / t); gs.push(c[1] / t); bs.push(t / 3); } }
    const med = a => a.sort((x, y) => x - y)[a.length >> 1] || 0, r0 = med(rs), g0 = med(gs), b0 = med(bs) || 1;
    const skin = c => { if (!c) return 0; const t = c[0] + c[1] + c[2] + 1, dr = (c[0] / t - r0) / 0.05, dg = (c[1] / t - g0) / 0.04, db = t / 3 / b0; return dr * dr + dg * dg < 1 && db > 0.4 && db < 1.8 ? 1 : 0; };
    const gray = c => c ? 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] : null;
    // धुरी: कलाई के नीचे → कलाई → मध्यमा MCP → PIP → DIP → सिरा → सिरे के आगे
    const poly = [lerp(P[0], P[9], -0.32), P[0], P[9], P[10], P[11], P[12], lerp(P[11], P[12], 1.9)], cum = [0];
    for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + dist(poly[i - 1], poly[i]));
    const step = Math.max(1, d09 / 260), n = Math.floor(cum[cum.length - 1] / step), G = new Float32Array(n), SK = new Float32Array(n);
    const at = s => { let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const a = poly[k - 1], b = poly[k], t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1); return { q: lerp(a, b, t), dx: (b[0] - a[0]) / (cum[k] - cum[k - 1] || 1), dy: (b[1] - a[1]) / (cum[k] - cum[k - 1] || 1) }; };
    for (let i = 0; i < n; i++) {
      const { q, dx, dy } = at(i * step), inFinger = i * step > cum[2], hw = (inFinger ? 0.07 : 0.12) * kw; let gsum = 0, gc = 0;
      for (let k = -4; k <= 4; k++) { const c = pix(q[0] - dy * hw * k / 4, q[1] + dx * hw * k / 4), v = gray(c); if (v != null) { gsum += v; gc++; } }
      G[i] = gc ? gsum / gc : 0; SK[i] = skin(pix(q[0], q[1]));
    }
    const idx = s => Math.round(s / step), s0 = cum[1], s9 = cum[2], s10 = cum[3], s11 = cum[4], s12 = cum[5];
    // घाटी (crease) — स्थानीय आधार से गहराई
    const win = Math.max(3, Math.round(0.05 * d09 / step)), V = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -win; k <= win; k++) { const j = i + k; if (j >= 0 && j < n && Math.abs(k) > 2) { s += G[j]; c++; } } let g = 0, gc = 0; for (let k = -1; k <= 1; k++) { const j = i + k; if (j >= 0 && j < n) { g += G[j]; gc++; } } V[i] = c ? s / c - g / gc : 0; }
    const absV = Array.from(V).map(Math.abs).sort((a, b) => a - b), noise = absV[absV.length >> 1] + 0.5;
    const peak = (a, b) => { a = Math.max(0, idx(a)); b = Math.min(n - 1, idx(b)); let bi = -1, bv = -1e9; for (let i = a; i <= b; i++) if (V[i] > bv && SK[i]) { bv = V[i]; bi = i; } return { i: bi, z: bv / noise }; };
    const base = peak(s9 - 0.04 * d09, s9 + 0.6 * (s10 - s9));          // मध्यमा की जड़ की रेखा
    const wr = peak(s0 - 0.24 * d09, s0 + 0.12 * d09);                  // कलाई की पहली रेखा
    let tip = -1; for (let i = idx(s12 - 0.25 * (s12 - s11)); i < n - 3; i++) if (!SK[i] && !SK[i + 1] && !SK[i + 2]) { tip = i; break; }
    const seg = s12 - s11, tq = tip > 0 ? at(tip * step).q : null, edge = tq && (tq[0] < 3 || tq[1] < 3 || tq[0] > W - 4 || tq[1] > H - 4);
    const tipOk = tip > 0 && !edge && tip * step < s12 + 0.7 * seg && tip * step > s12 - 0.3 * seg;
    const sBase = base.i >= 0 && base.z > 2.2 ? base.i * step : s9 + 0.30 * (s10 - s9);
    const sWr = wr.i >= 0 && wr.z > 2.0 ? wr.i * step : s0 - 0.04 * d09;
    const sTip = tipOk ? tip * step : s12 + 0.10 * seg;
    // चौड़ाई: जड़ की रेखा से 20% नीचे, धुरी के लंबवत त्वचा के किनारे
    const L = sBase - sWr, aw = at(sBase - 0.20 * L), side = sg => { let miss = 0; for (let k = 1; k < 1.5 * kw; k++) { if (!skin(pix(aw.q[0] - aw.dy * k * sg, aw.q[1] + aw.dx * k * sg))) { if (++miss >= 4) return k - 4; } else miss = 0; } return -1; };
    const a1 = side(1), a2 = side(-1), wOk = a1 > 0 && a2 > 0 && a1 + a2 > 0.95 * kw && a1 + a2 < 2.0 * kw, Wd = wOk ? a1 + a2 : kw * 1.30;
    const F = sTip - sBase, ok = { base: base.z > 2.2, wrist: wr.z > 2.0, tip: tipOk, width: wOk, cut: !!edge };
    const score = (ok.base ? 0.35 : 0) + (ok.wrist ? 0.2 : 0) + (ok.tip ? 0.2 : 0) + (ok.width ? 0.25 : 0);
    const toN = q => ({ x: q[0] / W, y: q[1] / H });
    return { L, W: Wd, F, LW: L / Wd, FL: F / L, ok, conf: +score.toFixed(2), marks: { wrist: toN(at(sWr).q), base: toN(at(sBase).q), tip: toN(at(sTip).q), w1: toN([aw.q[0] - aw.dy * a1, aw.q[1] + aw.dx * a1]), w2: toN([aw.q[0] + aw.dy * a2, aw.q[1] - aw.dx * a2]) } };
  }
  G.PalmCV = { analyze, shape, CW, CH };
})(typeof window !== 'undefined' ? window : globalThis);
