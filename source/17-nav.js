/* ---------- where you can walk ----------
   A region is a rectangle or polygon with a floor height; stairs are sloping rectangles. */
const REG = [];
const addR = (r, y, name, o = {}) => REG.push({ r, y0: y, y1: y, name, ...o });
{
  const S0 = 'entrance';
  addR([-10, 10, -10, 10], 0, 'dome'); addR([-35.6, -10, -7.4, 7.4], 0, 'whall'); addR([-49.4, -35.4, -4.6, 4.6], 0, 'whall'); addR([-52.8, -49.3, -4.5, 4.5], 0, 'whall');
  addR([-8.5, 8.5, 9.8, 30.2], 0, 'narm'); addR([-8.5, 8.5, -30.2, -9.8], 0, 'sarm'); addR([9.8, 18.6, -9.6, 9.6], 0, 'vest'); addR([18.4, 21.4, -4.8, 4.8], 0, 'vest');
  addR([-77.4, -52.5, -30.1, 30.1], 0, 'concourse');
  for (const [k, n] of [['n0', 'pn'], ['s0', 'ps'], ['n1', 'qn'], ['s1', 'qs'], ['nw', 'pav'], ['sw', 'psw'], ['a1', 'pn'], ['a2', 'pn'], ['a3', 'qn'], ['a4', 'qn'], ['a5', 'qn'], ['a6', 'pav'], ['b1', 'ps'], ['b2', 'ps'], ['b3', 'qs'], ['b4', 'qs'], ['b5', 'wc'], ['l1', 'pn'], ['l2', 'pn'], ['l3', 'ps'], ['l4', 'ps']]) addR([PASS[k][0], PASS[k][1], PASS[k][2] - (k[0] === 's' ? .5 : k === 'b5' ? -.6 : 0), PASS[k][3] + (k === 'n0' || k === 'n1' || k === 'nw' ? 1.2 : 0)], 0, n);
  addR([-184.4, -180, 60, 75.9], 0, 'pav');
  /* outside: everywhere on the terrain except in buildings, on the railway and under the solid east building */
  REG.push({ city: 1, name: 'city' });
  /* ground floor of the east building, at street level */
  const sy = id => STAIRS.find(q => q.id === id).y0; addR([96, 102.95, -49.3, -46.2], sy('2e'), 'ostb'); addR([96, 100.05, 50.4, 53.4], sy('14e'), 'ostb'); addR([96, 100.55, 1.9, 4.9], sy('4e'), 'ostb');
  /* terminal platforms with their short ramps */
  for (const k of ['5', '6/7', '8/9', '10/11']) { const r = PLAT[k].r; REG.push({ r: [-87, -77.3, r[2], r[3]], ax: 1, a: -87, b: -77.5, y0: PM, y1: 0, name: 'p' + k }); addR([r[0], -86.9, r[2], r[3]], PM, 'p' + k); }
  /* raised platforms, with holes where stairs come up */
  for (const k of ['12', '13/14', '1/2', '3']) { const q = PLAT[k]; addR(q.r, q.y, 'p' + k, { bad: holesU.filter(h => inR([q.r[0], q.r[1], q.r[2] - 1, q.r[3] + 1], (h[0] + h[1]) / 2, (h[2] + h[3]) / 2) && !LIFTS.some(l => liftRect(l)[0] === h[0])).map(h => [h[0], h[1], h[2] - .12, h[3] + .12]), lifts: 1 }); }
  REG.push({ poly: P12E, y0: PY[1], y1: PY[1], name: 'p1a', bad: [stairRect(STAIRS.find(s => s.id === '2e'))] }, { poly: P3E, y0: PY[3], y1: PY[3], name: 'p3' }, { poly: P4E, y0: PY[4], y1: PY[4], name: 'p4' }, { poly: P14E, y0: PY[13], y1: PY[13], name: 'p13/14' });
  for (const r of [[97, 110, -19.3, 30.8], [109.9, 116.7, -3.9, 5.9]]) addR(r, PY[4], 'ost1', { bad: [stairRect(STAIRS.find(s => s.id === '4e'))] });
  addR([-52.1, -49.2, -7.4, 7.4], 4.9, 'gallery');
  for (const s of STAIRS) { const r = stairRect(s), e = .35; REG.push({ r: [r[0] - e, r[1] + e, r[2] + .1, r[3] - .1], ax: 1, a: s.u0, b: s.u1, y0: s.y0, y1: s.y, name: s.kind === 'esc' ? 'esc' : 'stairs', st: s }); }
}
const inPoly = (p, u, v) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const regY = (q, u) => q.ax ? lerp(q.y0, q.y1, clamp((u - q.a) / (q.b - q.a), 0, 1)) : q.y0;
const RAILWAY = [[[-560, 100], [-470, 80], [-400, 70], [-352, 67], [-300, 66], [-229.6, 66], [-229.6, -74], [-300, -75], [-340, -68], [-400, -56], [-470, -46], [-560, -24]], [[97.4, -71], [206, -68], [260, -60], [345, -32], [480, 14], [620, 60], [620, 138], [480, 102], [345, 72], [260, 64], [206, 64], [97.4, 62.6]]];
const SOLID = [[-194, -184.5, 62, 76], [-179.9, -170.5, 62, 76], ...[31.5, 42.5, 58.5, 79.5].flatMap(u => [32.5, 40, 47.5, 55, 60.5, -33.5, -41, -48.5, -56, -63, -69].filter(v => !(v > -36 && v < 0 && u > 40)).map(v => [u - .8, u + .8, v - .8, v + .8])), ...[-28.8, -78, -138.2, -197.9, -214].map(u => [u - 2.8, u + 2.8, -72.6, -70]), [13, 19.4, 24.5, 30.4], [13, 19.4, -30.4, -24.5]];
const outside = (u, v) => { if (Math.abs(u) < 20 && Math.abs(v) < 60) return false; const [e, n] = toEN(u, v); if (e < 12 || n < 12 || e > WD.size[0] - 12 || n > WD.size[1] - 12) return false; if (u > -229.8 && v > -71 && v < 62.7 && (u < 13.4 || (u < 20.7 && Math.abs(v) < 30.6))) return false; return !RAILWAY.some(p => inPoly(p, u, v)) && !SOLID.some(r => inR(r, u, v)) && !inBld(u, v, .3); };
/* the floor under (u,v) that is closest to height y, or null */
function floorAt(u, v, y, tol = .62) {
  let best = null, bd = tol;
  for (const q of REG) { if (q.city) { if (y > 2.6 + G(u, v)) continue; const h = GA(u, v), d = Math.abs(h - y); if (d < bd && outside(u, v)) { bd = d; best = { y: h, q }; } continue; } if (q.r ? !inR(q.r, u, v) : !inPoly(q.poly, u, v)) continue; if (q.bad && q.bad.some(b => inR(b, u, v))) continue; const h = regY(q, u), d = Math.abs(h - y); if (d < bd && !OBS.some(o => Math.abs(o[4] - h) < .5 && inR(o, u, v, .18))) { bd = d; best = { y: h, q }; } }
  return best;
}

/* ---------- routes ---------- */
const N = {}, E = [];
const nd = (id, u, v, y, place) => { N[id] = { id, u, v, y, place }; return id; };
const ed = (a, b, kind = 'walk', o = {}) => { const A = N[a], B = N[b], L = Math.hypot(A.u - B.u, A.v - B.v); const c = kind === 'walk' ? L / 1.25 : kind === 'stair' ? L / .55 : kind === 'esc' ? L / .5 + 4 : 55; E.push({ a, b, kind, L, c, ...o }); if (!o.oneway) E.push({ a: b, b: a, kind, L, c, ...o, rev: 1 }); };
{
  nd('dome', 0, 0, 0, 'dome'); nd('w1', -30, 0, 0, 'whall'); nd('w2', -52.6, 0, 0, 'whall'); nd('q0', -66, 0, 0, 'concourse'); nd('vest', 14, 0, 0, 'vest'); const og = (id, u, v, pl) => nd(id, u, v, GA(u, v) + .02, pl); nd('ostd', 20.6, 0, 0, 'vest'); og('ost', 31, 0, 'fore');
  nd('na', 0, 24, 0, 'narm'); nd('n12', 0, 31.75, 0, 'pn'); nd('n14', 0, 53.3, 0, 'pn'); nd('nordd', 0, 62.7, 0, 'pn'); og('nord', 0, 70, 'wiener'); nd('sa', 0, -24, 0, 'sarm'); nd('s3', 0, -32, 0, 'ps'); nd('s2', 0, -51.5, 0, 'ps'); nd('suedd', 0, -70.9, 0, 'ps'); og('sued', 0, -76, 'bay');
  nd('qn', -66, 31.75, 0, 'qn'); nd('qn2', -66, 53.6, 0, 'qn'); nd('qnordd', -66, 62.7, 0, 'qn'); og('qnord', -66, 70, 'wiener'); nd('qs', -66, -32.6, 0, 'qs'); nd('qs2', -66, -51.35, 0, 'qs'); nd('qsuedd', -66, -70.9, 0, 'qs'); og('qsued', -66, -76, 'bay'); nd('qs1', -66, -48.05, 0, 'qs'); nd('wc', -90.5, -48.05, 0, 'wc');
  nd('kpavd', -182.2, 75.3, 0, 'pav'); og('kpav', -182.2, 82, 'wiener'); nd('nw2', -182.2, 53.1, 0, 'pav'); nd('nw1', -182.2, 31.9, 0, 'pav'); nd('swxd', -184.1, -70.9, 0, 'psw'); og('swx', -184.1, -76, 'bay'); nd('sw2', -184.1, -51.25, 0, 'psw'); nd('sw3', -184.1, -32.6, 0, 'psw'); og('bus', -120, -76.5, 'bay');
  nd('g0', -34.2, -6.2, 0, 'whall'); nd('g0n', -34.2, 6.2, 0, 'whall'); nd('gal', -50.7, -4, 4.9, 'gallery'); nd('galn', -50.7, 4, 4.9, 'gallery'); nd('lounge', -50.7, -6.9, 4.9, 'gallery');
  for (const [a, b] of [['dome', 'w1'], ['w1', 'w2'], ['w2', 'q0'], ['dome', 'vest'], ['vest', 'ostd'], ['ostd', 'ost'], ['dome', 'na'], ['na', 'n12'], ['n12', 'n14'], ['n14', 'nordd'], ['nordd', 'nord'], ['dome', 'sa'], ['sa', 's3'], ['s3', 's2'], ['s2', 'suedd'], ['suedd', 'sued'], ['q0', 'qn'], ['qn', 'qn2'], ['qn2', 'qnordd'], ['qnordd', 'qnord'], ['q0', 'qs'], ['qs', 'qs1'], ['qs1', 'qs2'], ['qs2', 'qsuedd'], ['qsuedd', 'qsued'], ['qs1', 'wc'], ['kpav', 'kpavd'], ['kpavd', 'nw2'], ['nw2', 'nw1'], ['swx', 'swxd'], ['swxd', 'sw2'], ['sw2', 'sw3'], ['nord', 'qnord'], ['qnord', 'kpav'], ['sued', 'qsued'], ['qsued', 'bus'], ['bus', 'swx'], ['w1', 'g0'], ['w1', 'g0n'], ['gal', 'galn'], ['gal', 'lounge']]) ed(a, b);
  /* terminal platforms */
  for (const [k, v, t] of [['5', -27.5, [5]], ['67', -9.4, [6, 7]], ['89', 5.1, [8, 9]], ['1011', 19.2, [10, 11]]]) { nd('h' + k, -72, v, 0, 'concourse'); nd('r' + k, -87, v, PM, 'plat'); ed('h' + k, 'r' + k); ed('q0', 'h' + k); for (const x of t) { const e = { 5: -26, 6: -12, 7: -6.8, 8: 3, 9: 7.2, 10: 16.9, 11: 21.4 }[x]; nd('t' + x, -118, e, PM, 'plat'); ed('r' + k, 't' + x); } }
  ed('h5', 'qs'); ed('h1011', 'qn');
  /* raised platforms: a line along each platform, joined to the stairs and lifts that end on it */
  const spine = (pl, v, y, us) => { let prev = null; for (const u of us) { const id = pl + '@' + u; nd(id, u, v, y, 'plat'); if (prev) ed(prev, id); prev = id; } };
  spine('12', 34.2, PY[12], [-198, -166, -100, -43.5, -23, -10, 11.5, 60, 100]); spine('13', 49.8, PY[13], [-155.4, -100, -90.5, -42, -23.5, 11.5, 60, 114.5]); spine('2', -48.5, PY[1], [-168, -110, -89.4, -40, -23.7, 11.5, 45]); spine('3', -36.4, PY[3], [-197, -171.5, -110, -91, -49.9, -40, -22.8, 11.5]); nd('lgd', -49.9, -32.2, PY[3], 'plat'); nd('lgs', -49.9, -29.4, 4.95, 'lounge'); ed('3@-49.9', 'lgd'); ed('lgd', 'lgs');
  nd('2@99', 99, -45, PY[1], 'plat'); nd('2@115.5', 115.8, -44.8, PY[1], 'plat'); ed('2@45', '2@99'); ed('2@99', '2@115.5');
  nd('3@60', 60, -27.6, PY[3], 'plat'); nd('3@100', 100, -20.6, PY[3], 'plat'); ed('3@11.5', '3@60'); ed('3@60', '3@100'); nd('os', 98.2, -14, PY[4], 'ost1'); nd('on', 98.4, 26, PY[4], 'ost1'); nd('oe', 114, -16.2, PY[4], 'ost1'); nd('ot', 109, -15.6, PY[4], 'ost1'); ed('3@100', 'os'); ed('os', 'on'); ed('on', '12@100'); ed('os', 'ot'); ed('ot', 'oe');
  nd('t4', 160, -13.4, PY[4], 'plat'); ed('oe', 't4');
  nd('t12', -43, 34.8, PY[12], 'plat'); ed('12@-43.5', 't12'); nd('t13', -40, 48.7, PY[13], 'plat'); ed('13@-42', 't13'); nd('t14', -40, 55.9, PY[13], 'plat'); nd('x14', -40, 52.5, PY[13], 'plat'); ed('13@-42', 'x14'); ed('x14', 't14'); nd('t2', -40, -47.9, PY[1], 'plat'); ed('2@-40', 't2'); nd('t1', -40, -55, PY[1], 'plat'); ed('2@-40', 't1'); nd('t3', -40, -37.2, PY[3], 'plat'); ed('3@-40', 't3');
  /* stairs and escalators */
  const foot = { '12a': 'n12', '12b': 'qn', '12c': 'nw1', '12d': 'nw1', '14a': 'n14', '14b': 'qn2', '14c': 'nw2', eu: 'qn2', ed: 'qn2', '3a': 's3', '3b': 'qs', '3c': 'sw3', '3d': 'sw3', '2a': 's2', '2b': 'qs2', '2c': 'sw2', g1: 'g0n', g2: 'g0' };
  const top = { '12a': '12@-23', '12b': '12@-43.5', '12c': '12@-198', '12d': '12@-166', '14a': '13@-23.5', '14b': '13@-90.5', '14c': '13@-155.4', eu: '13@-42', ed: '13@-42', '3a': '3@-22.8', '3b': '3@-91', '3c': '3@-171.5', '3d': '3@-197', '2a': '2@-23.7', '2b': '2@-89.4', '2c': '2@-168', g1: 'galn', g2: 'gal' };
  for (const s of STAIRS) { if (!foot[s.id]) continue; const a = nd('f' + s.id, s.u0, s.v, s.y0, 'st'), b = nd('s' + s.id, s.u1, s.v, s.y, 'st'); ed(foot[s.id], a); ed(b, top[s.id]); if (s.kind === 'esc') s.dir > 0 ? ed(a, b, 'esc', { oneway: 1, st: s }) : ed(b, a, 'esc', { oneway: 1, st: s }); else ed(a, b, 'stair', { st: s }); }
  /* lifts */
  for (const [l, f, t] of [[LIFTS[0], 'n14', '13@11.5'], [LIFTS[1], 'n12', '12@11.5'], [LIFTS[2], 's2', '2@11.5'], [LIFTS[3], 's3', '3@11.5']]) { const a = nd(l.id + 'd', l.u - 1.9, l.v, 0, 'lift'), c = nd(l.id + 'c', l.u, l.v, 0, 'lift'), d = nd(l.id + 'u', l.u, l.v, l.y, 'lift'), e = nd(l.id + 'e', l.u - 1.9, l.v, l.y, 'lift'); ed(f, a); ed(a, c); ed(c, d, 'lift', { lift: l }); ed(d, e); const T = N[t]; nd(l.id + 'x', l.u - 1.9, T.v, T.y, 'plat'); ed(e, l.id + 'x'); ed(l.id + 'x', t); const prev = { '13@11.5': '13@-23.5', '12@11.5': '12@-10', '2@11.5': '2@-23.7', '3@11.5': '3@-22.8' }[t]; ed(l.id + 'x', prev); }
  /* street stairs of the east building */
  for (const [id, v, t] of [['14e', 51.9, '13@114.5'], ['2e', -47.75, '2@115.5'], ['4e', 3.4, 'oe']]) { const s = STAIRS.find(q => q.id === id), a = nd('f' + id, s.u0, s.v, s.y0, 'st'), b = nd('s' + id, s.u1, s.v, s.y, 'st'), o = og('o' + id, 95.5, v, 'fore'); ed(o, a); ed(a, b, 'stair', { st: s }); if (id === '4e') { nd('o4', 114.4, 3.4, PY[4], 'ost1'); nd('o4b', 114.4, .3, PY[4], 'ost1'); nd('o4c', 108.6, .3, PY[4], 'ost1'); ed(b, 'o4'); ed('o4', 'o4b'); ed('o4b', 'o4c'); ed('o4c', 'ot'); /* round the opening */ } else ed(b, t); og('b' + id, 45, clamp(v, -28, 28), 'fore'); ed('ost', 'b' + id); if (id === '2e') { og('c2e', 88, -36, 'fore'); ed('b2e', 'c2e'); ed('c2e', o); } else ed('b' + id, o); }
}
const NEXT = { pn: ['pn', 'narm'], ps: ['ps', 'sarm'], qn: ['qn', 'concourse'], qs: ['qs', 'concourse'], narm: ['narm', 'dome', 'pn'], sarm: ['sarm', 'dome', 'ps'], whall: ['whall', 'dome'], concourse: ['concourse', 'whall'], wiener: ['wiener'], bay: ['bay'], psw: ['psw', 'bay'], pav: ['pav', 'wiener'], wc: ['wc', 'qs'], gallery: ['gallery'] };
function attach(id, u, v, pl) {   // split the nearest path at the foot of the perpendicular and add a link to the place
  const y = pl === 'gallery' ? 4.9 : ['wiener', 'bay'].includes(pl) ? GA(u, v) + .02 : 0; nd(id, u, v, y, pl); let b = null; for (const e of E) { if (e.rev || e.kind !== 'walk') continue; const A = N[e.a], B = N[e.b]; if (!NEXT[pl].includes(A.place) || !NEXT[pl].includes(B.place) || Math.abs(A.y - y) > 1 || Math.abs(B.y - y) > 1) continue; const dx = B.u - A.u, dy = B.v - A.v, t = clamp(((u - A.u) * dx + (v - A.v) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(A.u + dx * t - u, A.v + dy * t - v); if (!b || d < b.d - .01) b = { d, t, e, A, B }; }
  if (!b) return; const { t, e, A, B } = b; if (t < .02 || t > .98) { ed(id, t < .5 ? A.id : B.id); return; } const p = nd(id + 'p', lerp(A.u, B.u, t), lerp(A.v, B.v, t), lerp(A.y, B.y, t), A.place === pl ? A.place : B.place); for (let i = E.length - 1; i >= 0; i--) if (E[i].kind === 'walk' && ((E[i].a === e.a && E[i].b === e.b) || (E[i].a === e.b && E[i].b === e.a))) E.splice(i, 1); ed(A.id, p); ed(p, B.id); ed(p, id);
}
for (const q of SHOPS) if (q.w) { const [x, y] = DIR[q.f]; attach('x' + q.id, q.u + x * 1.5, q.v + y * 1.5, q.pl); } for (const q of SERV) if (q.w !== 0 && !['lounge', 'wc'].includes(q.id)) attach('x' + q.id, q.u, q.v, q.pl);
const DEST = Object.fromEntries([...Array(14)].map((_, i) => [String(i + 1), 't' + (i + 1)]).concat(['ost', 'nord', 'sued', 'kpav', 'bus', 'wc', 'lounge'].map(k => [k, k]), SHOPS.filter(q => q.w).map(q => [q.id, 'x' + q.id]), SERV.filter(q => q.w !== 0 && !['lounge', 'wc'].includes(q.id)).map(q => [q.id, 'x' + q.id])));
/* lift works announced by DB: platform 12 and 13/14, from 4 January 2027 until about May 2027 */
const WORKS = { from: Date.UTC(2027, 0, 4), to: Date.UTC(2027, 5, 1), lifts: ['l12', 'l14'] }, worksOn = d => d >= WORKS.from && d < WORKS.to;
function route(from, to, free, works) {   // Dijkstra
  const lg = z => free && z === 'lounge' ? 'lgs' : DEST[z], s = lg(from), t = lg(to), D0 = { [s]: 0 }, prev = {}, done = new Set(), adj = {}; for (const e of E) if ((!free || (e.kind !== 'stair' && e.kind !== 'esc')) && !(works && e.kind === 'lift' && WORKS.lifts.includes(e.lift.id))) (adj[e.a] ??= []).push(e);
  for (;;) { let b = null; for (const k in D0) if (!done.has(k) && (b === null || D0[k] < D0[b])) b = k; if (b === null) return null; if (b === t) break; done.add(b); for (const e of adj[b] || []) { const c = D0[b] + e.c; if (c < (D0[e.b] ?? 1e9)) { D0[e.b] = c; prev[e.b] = e; } } }
  const es = []; for (let k = t; k !== s; k = prev[k].a) es.unshift(prev[k]);
  const pts = [N[s], ...es.map(e => N[e.b])].map(n => new THREE.Vector3(n.u, n.y, -n.v)); return { es, pts, time: D0[t], len: es.reduce((a, e) => a + (e.kind === 'lift' ? 0 : e.L), 0) };
}
