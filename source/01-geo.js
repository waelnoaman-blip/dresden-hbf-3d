/* packed numbers travel as text inside the json files */
const unb64 = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; };
/* ---------- geometry helpers ----------
   Station coordinates: u = metres along the platforms (east +), v = metres across (north +), y = height.
   u=0, v=0 is the centre of the dome hall. three.js world: x=u, y=y, z=-v. */
const P = (u, v, y) => [u, y, -v];
const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pairs = f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([f[i], f[i + 1]]); return r; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

class Geo {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; }
  vert(q, n, uv, c) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.t.push(uv[0], uv[1]); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
  /* four corners, counter-clockwise seen from the front */
  quad(a, b, c, d, uv, k, k2) {
    const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
    let n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; const l = Math.hypot(...n) || 1; n = n.map(e => e / l);
    uv = uv || [0, 0, 1, 0, 1, 1, 0, 1]; k2 = k2 || k;
    const i = this.vert(a, n, [uv[0], uv[1]], k); this.vert(b, n, [uv[2], uv[3]], k); this.vert(c, n, [uv[4], uv[5]], k2); this.vert(d, n, [uv[6], uv[7]], k2);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  tri(a, b, c, k) { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; let n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; const l = Math.hypot(...n) || 1; n = n.map(e => e / l); const i = this.vert(a, n, [0, 0], k); this.vert(b, n, [0, 0], k); this.vert(c, n, [0, 0], k); this.i.push(i, i + 1, i + 2); }
  /* wall panel from (u0,v0) to (u1,v1); front is on the right-hand side when walking from 0 to 1 */
  wall(u0, v0, u1, v1, y0, y1, k, ao = .86, d0 = 0) {
    const L = Math.hypot(u1 - u0, v1 - v0);
    this.quad(P(u0, v0, y0), P(u1, v1, y0), P(u1, v1, y1), P(u0, v0, y1), [d0, y0, d0 + L, y0, d0 + L, y1, d0, y1], mul(k, ao), k);
  }
  flat(u0, u1, v0, v1, y, k, up = 1) {
    const uv = [u0, v0, u1, v0, u1, v1, u0, v1];
    if (up > 0) this.quad(P(u0, v0, y), P(u1, v0, y), P(u1, v1, y), P(u0, v1, y), uv, k);
    else this.quad(P(u0, v1, y), P(u1, v1, y), P(u1, v0, y), P(u0, v0, y), [u0, v1, u1, v1, u1, v0, u0, v0], k);
  }
  box(u0, u1, v0, v1, y0, y1, k, o = {}) {
    const ao = o.ao ?? .88, s = o.skip || '';
    if (!s.includes('t')) this.flat(u0, u1, v0, v1, y1, o.top || k);
    if (!s.includes('b')) this.flat(u0, u1, v0, v1, y0, mul(k, .7), -1);
    if (!s.includes('s')) this.wall(u0, v0, u1, v0, y0, y1, k, ao, u0);
    if (!s.includes('e')) this.wall(u1, v0, u1, v1, y0, y1, k, ao, v0);
    if (!s.includes('n')) this.wall(u1, v1, u0, v1, y0, y1, k, ao, -u1);
    if (!s.includes('w')) this.wall(u0, v1, u0, v0, y0, y1, k, ao, -v1);
  }
  /* filled polygon with optional holes; pts = [[u,v],...] */
  poly(pts, y, k, holes = [], up = 1) {
    const V = a => a.map(p => new THREE.Vector2(p[0], p[1])); let q = V(pts);
    if (THREE.ShapeUtils.area(q) < 0) q = q.reverse();
    const hs = holes.map(h => { let a = V(h); return THREE.ShapeUtils.area(a) > 0 ? a.reverse() : a; });
    const f = THREE.ShapeUtils.triangulateShape(q, hs), all = q.concat(...hs), Y = typeof y === 'function' ? y : () => y, b = this.p.length / 3;
    for (const p of all) this.vert(P(p.x, p.y, Y(p.x, p.y)), [0, up, 0], [p.x, p.y], k);
    for (const t of f) up > 0 ? this.i.push(b + t[0], b + t[1], b + t[2]) : this.i.push(b + t[2], b + t[1], b + t[0]);
  }
  prism(pts, y0, y1, k, o = {}) {
    let q = pts.slice(); let A = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; A += a[0] * b[1] - b[0] * a[1]; }
    if (A < 0) q.reverse();
    const Y1 = typeof y1 === 'function' ? y1 : () => y1; let d = 0;
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .01) return;
      const ya = Y1(...a), yb = Y1(...b);
      (o.side || this).quad(P(a[0], a[1], y0), P(b[0], b[1], y0), P(b[0], b[1], yb), P(a[0], a[1], ya), [d, y0, d + L, y0, d + L, yb, d, ya], mul(k, o.ao ?? .85), k); d += L; });
    if (o.cap !== false) (o.capGeo || this).poly(q, y1, o.top || k);
    if (o.base) this.poly(q, y0, mul(k, .7), [], -1);
  }
  /* flat band along a polyline */
  strip(pts, w, y, k, o = {}) {
    const Y = typeof y === 'function' ? y : () => y, n = pts.length; let d = o.d0 || 0; const L = [], R = [], D = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      if (i) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const off = o.off || 0, m = w / 2; L.push([pts[i][0] - dy * (off + m), pts[i][1] + dx * (off + m)]); R.push([pts[i][0] - dy * (off - m), pts[i][1] + dx * (off - m)]); D.push(d);
    }
    for (let i = 0; i < n - 1; i++) {
      const y0 = Y(...pts[i]), y1 = Y(...pts[i + 1]);
      this.quad(P(...R[i], y0), P(...R[i + 1], y1), P(...L[i + 1], y1), P(...L[i], y0), [0, D[i], 0, D[i + 1], w, D[i + 1], w, D[i]], k);
    }
    return { L, R };
  }
  /* curved surface from a function f(s,t) -> world point */
  grid(a, b, f, uv, k, flip) {
    const base = this.p.length / 3, e = 1e-3, K = typeof k === 'function' ? k : () => k;
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) {
      const s = i / a, t = j / b, q = f(s, t), s1 = f(Math.min(1, s + e), t), s0 = f(Math.max(0, s - e), t), t1 = f(s, Math.min(1, t + e)), t0 = f(s, Math.max(0, t - e));
      const A = [s1[0] - s0[0], s1[1] - s0[1], s1[2] - s0[2]], B = [t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]];
      let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = (Math.hypot(...n) || 1) * (flip ? -1 : 1);
      this.vert(q, n.map(x => x / l), uv ? uv(s, t) : [s, t], K(s, t));
    }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) {
      const x = base + j * (a + 1) + i, y = x + 1, z = x + a + 1, w = z + 1;
      flip ? this.i.push(x, z, y, y, z, w) : this.i.push(x, y, z, y, w, z);
    }
  }
  /* square bar between two world points */
  bar(a, b, r, k, h) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); if (l < 1e-4) return; const D = d.map(x => x / l), up = Math.abs(D[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let s = [D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(x => x / sl * r);
    const H = h ?? r; let t = [s[1] * D[2] - s[2] * D[1], s[2] * D[0] - s[0] * D[2], s[0] * D[1] - s[1] * D[0]]; const tl = Math.hypot(...t); t = t.map(x => x / tl * H);
    const c = (q, i, j) => [q[0] + s[0] * i + t[0] * j, q[1] + s[1] * i + t[1] * j, q[2] + s[2] * i + t[2] * j], S = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const m = S[i], n = S[(i + 1) % 4]; this.quad(c(a, ...n), c(a, ...m), c(b, ...m), c(b, ...n), [0, 0, 1, 0, 1, l, 0, l], k); }
  }
  /* round tapered rod between two world points */
  rod(a, b, r0, r1, n, k) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); if (l < 1e-4) return; const D = d.map(x => x / l), up = Math.abs(D[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let s = [D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]]; const m = Math.hypot(...s); s = s.map(x => x / m); const t = [s[1] * D[2] - s[2] * D[1], s[2] * D[0] - s[0] * D[2], s[0] * D[1] - s[1] * D[0]], base = this.p.length / 3; for (const [q, r] of [[a, r0], [b, r1]]) for (let i = 0; i <= n; i++) { const z = i / n * 6.2832, N = s.map((x, j) => x * Math.cos(z) + t[j] * Math.sin(z)); this.vert(q.map((x, j) => x + N[j] * r), N, [i / n, 0], k); } for (let i = 0; i < n; i++) { const x = base + i, y = x + n + 1; this.i.push(x, y, x + 1, x + 1, y, y + 1); } }
  cyl(u, v, y0, y1, r0, r1, n, k, cap = true) {
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832;
      this.quad(P(u + r0 * Math.cos(a), v + r0 * Math.sin(a), y0), P(u + r0 * Math.cos(b), v + r0 * Math.sin(b), y0), P(u + r1 * Math.cos(b), v + r1 * Math.sin(b), y1), P(u + r1 * Math.cos(a), v + r1 * Math.sin(a), y1), [a * r0, y0, b * r0, y0, b * r0, y1, a * r0, y1], mul(k, .92), k);
      if (cap && r1 > .02) { const q = P(u, v, y1); this.quad(q, P(u + r1 * Math.cos(a), v + r1 * Math.sin(a), y1), P(u + r1 * Math.cos(b), v + r1 * Math.sin(b), y1), q, null, k); } }
  }
  /* wall with arched or square openings, both faces plus reveals.
     A->B along the wall; front on the right-hand side. o = {c: centre, w, y0, y1 (spring or lintel), arch} */
  arcade(A, B, y0, y1, th, open, k, o = {}) {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ex = dx / L, ey = dy / L, nx = ey, ny = -ex, kr = o.reveal || mul(k, .8), kb = o.back || k;
    const at = (s, d) => [A[0] + ex * s + nx * d, A[1] + ey * s + ny * d], ring = h => {
      const r = [], w = h.w / 2; r.push([h.c - w, h.y0], [h.c + w, h.y0], [h.c + w, h.y1]);
      if (h.arch) { const N = o.seg || 10, rise = h.rise ?? w; for (let i = 1; i < N; i++) { const a = i / N * Math.PI; r.push([h.c + w * Math.cos(a), h.y1 + rise * Math.sin(a)]); } }
      r.push([h.c - w, h.y1]); return r; };
    const con = [[0, y0], [L, y0], [L, y1], ...(o.topPts || []), [0, y1]], hs = open.map(ring), V = a => a.map(p => new THREE.Vector2(p[0], p[1]));
    /* the faces are built from upright strips with points at even heights, so that the calculated light looks smooth on them */
    const Eg = o.E || (this.L === 'inner' ? 1.5 : 2.9), top = o.topPts && o.topPts.length ? x => { const t = [[L, y1], ...o.topPts, [0, y1]]; for (let i = 1; i < t.length; i++) if (x >= t[i][0] - 1e-6) { const p = t[i], q = t[i - 1]; return lerp(p[1], q[1], clamp((x - p[0]) / (q[0] - p[0] || 1), 0, 1)); } return y1; } : () => y1;
    const xs = new Set([0, L]); for (const h of hs) for (const q of h) xs.add(q[0]); if (o.topPts) for (const q of o.topPts) xs.add(q[0]); let X = [...xs].map(x => +x.toFixed(5)).sort((p, q) => p - q).filter((x, i, r) => !i || x - r[i - 1] > 1e-4); for (let i = X.length - 1; i > 0; i--) { const d = X[i] - X[i - 1], n = Math.ceil(d / Eg - .05); for (let k = n - 1; k > 0; k--) X.splice(i, 0, X[i - 1] + d * k / n); }
    const ey_ = h => { const w = h.w / 2, r = h.rise ?? w; return x => h.arch ? h.y1 + r * Math.sqrt(Math.max(0, 1 - ((x - h.c) / w) ** 2)) : h.y1; }, arcY = h => { const f = ey_(h), pts = hs[open.indexOf(h)].slice(2, -1).concat([[h.c - h.w / 2, h.y1]]).sort((p, q) => p[0] - q[0]); return x => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0] + 1e-6) return lerp(pts[i - 1][1], pts[i][1], clamp((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1), 0, 1)); return h.y1; }; }, AY = open.map(arcY);
    const lev = (ya, yb) => { const r = [ya]; for (let k = Math.ceil((ya + .12) / Eg); k * Eg < yb - .12; k++) r.push(k * Eg); r.push(yb); return r; };
    for (const [d, s, kk] of [[th / 2, 1, k], [-th / 2, -1, kb]]) { if (o.oneSide && s < 0) continue; const n = [nx * s, 0, -ny * s], memo = new Map(), vtx = (x, y) => { const key = Math.round(x * 2000) * 1e6 + Math.round((y + 50) * 2000); let i = memo.get(key); if (i === undefined) { const q = at(x, d); i = this.vert(P(q[0], q[1], y), n, [x * s, y], mul(kk, 1)); memo.set(key, i); } return i; };
      const zip = (xa, A1, xb, B1) => { let i = 0, j = 0; const tri = (a, b, c) => { if (a === b || b === c || a === c) return; s > 0 ? this.i.push(a, b, c) : this.i.push(c, b, a); }; while (i < A1.length - 1 || j < B1.length - 1) { const up = j === B1.length - 1 || (i < A1.length - 1 && A1[i + 1] <= B1[j + 1]); if (up) { tri(vtx(xa, A1[i]), vtx(xb, B1[j]), vtx(xa, A1[i + 1])); i++; } else { tri(vtx(xa, A1[i]), vtx(xb, B1[j]), vtx(xb, B1[j + 1])); j++; } } };
      for (let i = 1; i < X.length; i++) { const xa = X[i - 1], xb = X[i], m = (xa + xb) / 2, hh = open.map((h, q) => [h, AY[q]]).filter(([h]) => Math.abs(m - h.c) < h.w / 2).sort((p, q) => p[0].y0 - q[0].y0); let la = y0, lb = y0; for (const [h, f] of hh) { if (h.y0 > la + .001) zip(xa, lev(la, h.y0), xb, lev(lb, h.y0)); la = f(xa); lb = f(xb); } if (top(m) > Math.min(la, lb) + .001) zip(xa, lev(la, top(xa)), xb, lev(lb, top(xb))); }
    }
    for (const h of hs) h.forEach((p, i) => { const q = h[(i + 1) % h.length], a = at(p[0], th / 2), b = at(q[0], th / 2), c = at(q[0], -th / 2), e = at(p[0], -th / 2);
      const l_ = Math.hypot(q[0] - p[0], q[1] - p[1]), m_ = Math.max(1, Math.ceil(l_ / Eg - .05)), W_ = (z, d_) => { const r = at(lerp(p[0], q[0], z), d_); return P(...r, lerp(p[1], q[1], z)); }; for (let z = 0; z < m_; z++) this.quad(W_(z / m_, th / 2), W_((z + 1) / m_, th / 2), W_((z + 1) / m_, -th / 2), W_(z / m_, -th / 2), [0, 0, 1, 0, 1, th, 0, th], kr); });
    if (!o.noTop) for (let i = 2; i < con.length; i++) { const p = con[(i + 1) % con.length], q = con[i]; if (i === con.length - 1) break; const a = at(p[0], th / 2), b = at(q[0], th / 2), c = at(q[0], -th / 2), e = at(p[0], -th / 2); this.quad(P(...a, p[1]), P(...b, q[1]), P(...c, q[1]), P(...e, p[1]), [p[0], 0, q[0], 0, q[0], th, p[0], th], k); }
    if (o.ends) { let a = at(0, th / 2), e = at(0, -th / 2); this.quad(P(...e, y0), P(...a, y0), P(...a, y1), P(...e, y1), null, k); a = at(L, th / 2); e = at(L, -th / 2); this.quad(P(...a, y0), P(...e, y0), P(...e, y1), P(...a, y1), null, k); }
    return hs.map(h => h.map(p => [...at(p[0], 0), p[1]]));
  }
  /* fill an opening outline (from arcade) with one pane */
  pane(ring, k, uvs = 1) {
    const cx = ring.reduce((a, r) => a + r[0], 0) / ring.length, cv = ring.reduce((a, r) => a + r[1], 0) / ring.length, d = r => Math.hypot(r[0] - ring[0][0], r[1] - ring[0][1]);
    const b = this.p.length / 3, a = ring[0], c = ring[1], ux = c[0] - a[0], uy = c[1] - a[1], l = Math.hypot(ux, uy) || 1, n = [uy / l, 0, ux / l];
    for (const r of ring) this.vert(P(r[0], r[1], r[2]), n, [d(r) * uvs, r[2] * uvs], k);
    for (let i = 1; i < ring.length - 1; i++) this.i.push(b, b + i, b + i + 1);
  }
  /* split long edges, so that the calculated light can vary along large faces; neighbours share the new points */
  tess(E) {
    const { p, n, t, c } = this, E2 = E * E, key = new Map(), out = [], st = this.i.slice(), d2 = (a, b) => { const x = p[a * 3] - p[b * 3], y = p[a * 3 + 1] - p[b * 3 + 1], z = p[a * 3 + 2] - p[b * 3 + 2]; return x * x + y * y + z * z; };
    /* cut at multiples of E along the main axis of the edge, so that neighbouring faces are cut at the same places */
    const mid = (a, b) => { if (a > b) { const z = a; a = b; b = z; } const k = a * 4194304 + b; let m = key.get(k); if (m === undefined) { m = p.length / 3; const D = [0, 1, 2].map(i => p[b * 3 + i] - p[a * 3 + i]), x = Math.abs(D[0]) > Math.abs(D[1]) ? (Math.abs(D[0]) > Math.abs(D[2]) ? 0 : 2) : (Math.abs(D[1]) > Math.abs(D[2]) ? 1 : 2), P0 = p[a * 3 + x], g0 = Math.round((P0 + D[x] / 2) / E) * E, f0 = (g0 - P0) / D[x], f = f0 > .22 && f0 < .78 ? f0 : .5, h = 1 - f; let q = []; for (let i = 0; i < 3; i++) { p.push(i === x && f === f0 ? g0 : D[i] === 0 ? p[a * 3 + i] : p[a * 3 + i] * h + p[b * 3 + i] * f); q.push(n[a * 3 + i] * h + n[b * 3 + i] * f); c.push(c[a * 3 + i] * h + c[b * 3 + i] * f); } const l = Math.hypot(...q) || 1; n.push(q[0] / l, q[1] / l, q[2] / l); t.push(t[a * 2] * h + t[b * 2] * f, t[a * 2 + 1] * h + t[b * 2 + 1] * f); key.set(k, m); } return m; };
    while (st.length) { const z = st.pop(), y = st.pop(), x = st.pop(), a = d2(x, y), b = d2(y, z), e = d2(z, x); if (Math.max(a, b, e) <= E2 * 1.0201) { out.push(x, y, z); continue; } if (a >= b && a >= e) { const m = mid(x, y); st.push(x, m, z, m, y, z); } else if (b >= e) { const m = mid(y, z); st.push(x, y, m, x, m, z); } else { const m = mid(z, x); st.push(x, y, m, m, y, z); } }
    this.i = out; return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); return g;
  }
}

/* subtract rectangles [u0,u1,v0,v1] from a rectangle, return what is left as rectangles */
function cutRects(r, holes) {
  let out = [r];
  for (const h of holes) { const nx = [];
    for (const a of out) {
      if (h[1] <= a[0] || h[0] >= a[1] || h[3] <= a[2] || h[2] >= a[3]) { nx.push(a); continue; }
      const u0 = Math.max(a[0], h[0]), u1 = Math.min(a[1], h[1]);
      if (h[0] > a[0]) nx.push([a[0], h[0], a[2], a[3]]); if (h[1] < a[1]) nx.push([h[1], a[1], a[2], a[3]]);
      if (h[2] > a[2]) nx.push([u0, u1, a[2], h[2]]); if (h[3] < a[3]) nx.push([u0, u1, h[3], a[3]]);
    } out = nx.filter(a => a[1] - a[0] > .02 && a[3] - a[2] > .02); }
  return out;
}

/* ---------- drawn textures (no image files) ---------- */
function canvasTex(w, h, draw, mx, my, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / mx, 1 / my); t.anisotropy = o.aniso ?? 8; return t;
}
const speckle = (x, w, h, n, a, dark = 0, light = 255) => { for (let i = 0; i < n; i++) { const g = rnd() < .5 ? dark : light; x.fillStyle = `rgba(${g},${g},${g},${a * rnd()})`; const s = 1 + rnd() * 2; x.fillRect(rnd() * w, rnd() * h, s, s); } };
/* broken stone, lit from one side */
function stones(x, w, h, n, r, C) { x.fillStyle = '#6a6156'; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const a = rnd() * w, b = rnd() * h, k = r * (.6 + rnd() * .8), t = rnd() * 6.28, c = C[rnd() * C.length | 0]; for (const [o, p] of [[0, 0], [w, 0], [0, h], [-w, 0], [0, -h]]) { if (o && (o > 0 ? a > 12 : a < w - 12) || p && (p > 0 ? b > 12 : b < h - 12)) continue; x.beginPath(); for (let j = 0; j < 6; j++) { const z = t + j * 1.047, q = k * (.75 + .4 * hash1(i * 7 + j)); x.lineTo(a + o + Math.cos(z) * q, b + p + Math.sin(z) * q * .85); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = 'rgba(30,24,18,.28)'; x.lineWidth = 1; x.stroke(); x.fillStyle = 'rgba(255,250,240,.16)'; x.beginPath(); x.arc(a + o - k * .25, b + p - k * .3, k * .42, 0, 7); x.fill(); } } }
const hash1 = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
const TX = {
  ashlar: () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows; for (let r = 0; r < rows; r++) for (let i = -1; i < 4; i++) { const bw = w / 4, ox = (r % 2) * bw / 2, g = 226 + rnd() * 29; x.fillStyle = `rgb(${g},${g - 2 - rnd() * 4},${g - 6 - rnd() * 7})`; x.fillRect(i * bw + ox, r * rh, bw, rh); x.fillStyle = 'rgba(70,55,35,.42)'; x.fillRect(i * bw + ox, r * rh, 2.5, rh); x.fillRect(i * bw + ox, r * rh, bw, 2.5); }
    speckle(x, w, h, 2600, .12); }, 4, 4),
  paver: () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#eee'; x.fillRect(0, 0, w, h); const n = 8, m = 5;
    for (let r = 0; r < n; r++) for (let i = -1; i < m; i++) { const g = 226 + rnd() * 26; x.fillStyle = `rgb(${g},${g},${g - 3})`; const bw = w / m, bh = h / n, ox = (r % 2) * bw / 2; x.fillRect(i * bw + ox + 1, r * bh + 1, bw - 2, bh - 2); }
    speckle(x, w, h, 3000, .13); }, 4, 4),
  tile: () => canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#d9d4cb'; x.fillRect(0, 0, w, h); const n = 4;
    for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) { const g = 238 + rnd() * 14; x.fillStyle = `rgb(${g},${g - 2},${g - 6})`; x.fillRect(i * w / n + 1, r * h / n + 1, w / n - 2, h / n - 2); } speckle(x, w, h, 2400, .08); }, 3.2, 3.2),
  asphalt: () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, w, h); speckle(x, w, h, 5000, .22); }, 6, 6),
  plat: () => canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d5cfc4'; x.fillRect(0, 0, w, h); const n = 8, m = 4; for (let r = 0; r < n; r++) for (let i = -1; i < m; i++) { const g = 238 + rnd() * 13, bw = w / m, bh = h / n, ox = (r % 2) * bw / 2; x.fillStyle = `rgb(${g},${g - 3},${g - 9})`; x.fillRect(i * bw + ox + 1.5, r * bh + 1.5, bw - 3, bh - 3); } speckle(x, w, h, 14000, .10); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(70,62,50,${.03 + rnd() * .05})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 26, 4 + rnd() * 14, rnd() * 3, 0, 7); x.fill(); } }, 4.8, 4.8),
  track: () => canvasTex(512, 512, (x, w, h) => { stones(x, w, h, 5200, 5.2, ['#7d7468', '#8f8578', '#6b6258', '#a0968a', '#857662', '#5f574e']); for (let i = 0; i < 2; i++) { const y = (i + .27) * h / 2, q = x.createLinearGradient(0, y, 0, y + h * .22); q.addColorStop(0, '#978f83'); q.addColorStop(.5, '#8f8779'); q.addColorStop(1, '#80776b'); x.fillStyle = 'rgba(25,20,15,.35)'; x.fillRect(w * .13 - 2, y - 3, w * .74 + 4, h * .22 + 9); x.fillStyle = q; x.fillRect(w * .13, y, w * .74, h * .22); for (const u of [.29, .71]) { x.fillStyle = '#4b4038'; x.fillRect(w * u - 20, y + h * .05, 40, h * .12); x.fillStyle = '#6d5a48'; x.fillRect(w * u - 14, y + h * .075, 7, 12); x.fillRect(w * u + 8, y + h * .075, 7, 12); } } speckle(x, w, h, 3000, .2); }, 3.4, 1.26),
  gravel: () => canvasTex(512, 512, (x, w, h) => { stones(x, w, h, 5600, 5.4, ['#d8d2c8', '#e9e4da', '#c4bcae', '#f3efe6', '#cfc3b0', '#b3a999']); }, 2.6, 2.6),
  diamond: () => canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(120,146,156,.42)'; x.fillRect(0, 0, w, h); x.strokeStyle = '#66716f'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); x.lineWidth = 6; x.strokeRect(0, 0, w, h); }, 2.4, 2.4),
  mullion: () => canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(98,126,140,.62)'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,220,228,.25)'; x.fillRect(0, 0, w, h * .4); x.strokeStyle = '#4e5a59'; x.lineWidth = 7; x.strokeRect(0, 0, w, h); }, 1.15, 1.15),
  win: () => canvasTex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fb0c4'); g.addColorStop(.45, '#4c6779'); g.addColorStop(1, '#2c3d49'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(0, h * .7); x.lineTo(w, h * .35); x.lineTo(w, h * .5); x.lineTo(0, h * .85); x.fill(); x.strokeStyle = '#3f4a4a'; x.lineWidth = 6; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); }, 1.05, 2.1),
  frost: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c3d3da'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, w, h * .5); x.strokeStyle = '#5b6768'; x.lineWidth = 7; x.strokeRect(0, 0, w, h); }, .95, 1.1),
  shop: () => canvasTex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff3d6'); g.addColorStop(.3, '#e9d2a8'); g.addColorStop(1, '#a98d68'); x.fillStyle = g; x.fillRect(0, 0, w, h); const c = ['#b5533c', '#d9a441', '#5d7f66', '#4c6a8a', '#e6d8bd', '#8a4a3a', '#c9c3b4', '#6b5a4a'];
    for (let r = 0; r < 4; r++) { const y = 74 + r * 40; x.fillStyle = 'rgba(70,50,30,.55)'; x.fillRect(0, y + 30, w, 4); for (let i = 0; i < 40; i++) { x.fillStyle = c[Math.floor(rnd() * 8)]; const hh = 12 + rnd() * 17; x.globalAlpha = .75; x.fillRect(i * 13 + rnd() * 3, y + 30 - hh, 9, hh); x.globalAlpha = 1; } } for (let i = 0; i < 6; i++) { x.fillStyle = '#fffdf2'; x.fillRect(20 + i * 86, 16, 44, 8); } x.strokeStyle = '#3d4648'; x.lineWidth = 7; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); } }, 5.6, 2.8),
  membrane: () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#fbfbf9'; x.fillRect(0, 0, w, h); speckle(x, w, h, 900, .05); x.fillStyle = 'rgba(90,100,105,.16)'; for (let i = 0; i < 4; i++) x.fillRect(0, i * h / 4, w, 2); }, 1, 1),
};
/* coach sides, drawn once */

/* one shared canvas for every sign and shop name */
class Atlas {
  constructor(s = 2048, h = s) { this.s = s; this.h = h; this.c = document.createElement('canvas'); this.c.width = s; this.c.height = h; this.x = this.c.getContext('2d'); this.X = 0; this.Y = 0; this.H = 0; this.m = new Map(); }
  slot(key, w, h, draw) {
    if (this.m.has(key)) return this.m.get(key);
    if (this.X + w + 4 > this.s) { this.X = 0; this.Y += this.H + 4; this.H = 0; }
    const x = this.X, y = this.Y, g = this.x; this.X += w + 4; this.H = Math.max(this.H, h); g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(g, w, h); g.restore();
    const e = .5, r = { u0: (x + e) / this.s, u1: (x + w - e) / this.s, v0: 1 - (y + h - e) / this.h, v1: 1 - (y + e) / this.h, ar: w / h }; this.m.set(key, r); return r;
  }
  texture() { const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
}
