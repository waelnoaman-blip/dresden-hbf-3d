/* ---------- colours and materials ---------- */
const K = { sand: col('#cbc4b3'), sandLt: col('#dad4c6'), sandDk: col('#9d9584'), sandE: col('#9a9282'), steel: col('#5c5f5f'), green: col('#5d6765'), greenLt: col('#76817f'), plaster: col('#f0e6cf'), plasterLt: col('#f8f1e0'),
  roof: col('#8f979a'), roofDk: col('#6f777b'), white: col('#f4f4f1'), zinc: col('#a9b0b2'), granite: col('#c6c1b8'), platform: col('#b7b3ac'), concrete: col('#b9b3a8'), dark: col('#3a3d3f'), black: col('#26292b'), tactile: col('#6c6a66'), line: col('#f7f6f1'),
  plaza: col('#cbc5ba'), asphalt: col('#74777b'), ballast: col('#a19a90'), base: col('#c6c1b5'), grass: col('#93a56c'), mass: col('#e7e1d4'), glass: col('#8fb0bd'), glassDk: col('#52707f'), rail: col('#8b8a88'), clay: col('#dcd6ca'), blue: col('#1b4d9b'), wood: col('#a9713e'), room: col('#7f9ccb'), one: [1, 1, 1] };
const M = {}, cut = { uCut: { value: 0 } };
function materials() {
  const L = (o = {}) => { const { noCap, ...q } = o, m = new THREE.MeshLambertMaterial({ vertexColors: true, ...q });
    if (!o.transparent && !noCap) m.userData.cap = true, m.onBeforeCompile = s => { s.uniforms.uCut = cut.uCut; s.fragmentShader = 'uniform float uCut;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if(uCut>.5&&!gl_FrontFacing) gl_FragColor=vColor.b>vColor.r*1.3&&vColor.r>.12?vec4(.56,.66,.80,1.):vec4(.115,.19,.30,1.);'); };
    return m; };
  const off = (m, n) => { m.polygonOffset = true; m.polygonOffsetFactor = -n; m.polygonOffsetUnits = -n * 2; return m; };
  M.solid = L(); M.ashlar = L({ map: TX.ashlar() }); M.base = L({ map: TX.gravel() }); M.paver = off(L({ map: TX.paver() }), 1); M.plat = L({ map: TX.plat() }); M.tile = off(L({ map: TX.tile() }), 1);
  M.road = off(L({ map: TX.asphalt() }), 2); M.mark = off(L(), 4); M.track = off(L({ map: TX.track() }), 2); M.gravel = L({ map: TX.gravel() });
  M.glass = L({ transparent: true, opacity: .46, side: THREE.DoubleSide, depthWrite: false }); M.pane = L({ map: TX.mullion(), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  M.win = L({ map: TX.win(), noCap: 1 }); M.frost = L({ map: TX.frost(), noCap: 1 }); 
  M.diamond = L({ map: TX.diamond(), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  M.membrane = new THREE.MeshLambertMaterial({ vertexColors: true, map: TX.membrane(), side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: .3 });
  M.lace = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: .3, map: canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 15; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.moveTo(0, 0); x.lineTo(w, 0); x.stroke(); }, 1, 1) });
  M.thin = L({}); M.thin.userData.key = 'det';
  M.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); 
  for (const [k, r] of [['win', .5], ['pane', .3], ['glass', .24], ['diamond', .16]]) { M[k].combine = THREE.MixOperation; M[k].userData.env = r; M[k].reflectivity = r; }
  worldMaterials();
}

/* ---------- calculated light ----------
   light.json holds two values per point (field b, packed): daylight (sky and reflections) and lamp light; floors take theirs from two pictures. Made with bake/trace.c. */
const FLOORM = new Set(['tile', 'paver', 'plat', 'gravel', 'photo', 'track', 'mark', 'road', 'w_ground', 'w_mark']), SPLIT = { inner: 2.1037, low: 2.3041, deck: 4.8053, shell: 3.9071, upper: 4.6087, roof: 7.0311, city: 9.0131, ground: 12.0137 }, LIT = { v: null, bad: [] }, BL = [];
async function loadLight() {
  const j = await fetch('data/light.json').then(r => { if (!r.ok) throw r.status; return r.json(); }), a = unb64(j.b), h = new Uint8Array(a, 0, 2), b = h[0] === 31 && h[1] === 139 ? await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : a;
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/light.webp'; }); const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; LIT.tex = t; LIT.j = j; LIT.v = new Uint8Array(b); { const k = 4, c = document.createElement('canvas'); c.width = j.W / k; c.height = j.H / k; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); LIT.cpu = { k, w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; }
}
function lit(g1, name) { const n = g1.attributes.position.count, r = LIT.v && LIT.j.m[name]; if (r && r[1] === n) { g1.setAttribute('aE', new THREE.BufferAttribute(LIT.v.slice(r[0], r[0] + n * 2), 2, true)); } else { if (LIT.v) LIT.bad.push(name + ' ' + n + (r ? '/' + r[1] : '')); const q = new Uint8Array(n * 2); for (let i = 0; i < n; i++) q[i * 2] = 200; g1.setAttribute('aE', new THREE.BufferAttribute(q, 2, true)); } return g1; }
/* a lamp: visible glowing face plus the light it gives in the calculation */
function lampAt(layer, u, v, y, dir, I, w = .16, l = .16, k = 1) { BL.push([u, y, -v, ...dir, I, k]); const [x, h, z] = dir; if (Math.abs(h) > .8) g(layer, 'glow').flat(u - w / 2, u + w / 2, v - l / 2, v + l / 2, y, [1, .95, .86], h < 0 ? -1 : 1); }

/* ---------- layers: every layer collects geometry per material and becomes a few meshes ---------- */
const LAYERS = {}, ROOT = new THREE.Group(), atlas = new Atlas(2048, 4096);
function g(layer, mat) { const l = LAYERS[layer] ??= { geo: {}, group: new THREE.Group() }; if (!l.geo[mat]) { l.geo[mat] = mat === 'pic' ? new Goods() : new Geo(); l.geo[mat].L = layer; } return l.geo[mat]; }
const thinOf = s => g(s.L, /^(city|ground|cars|trees)$/.test(s.L) ? 'w_det' : 'thin');   // thin parts of the same layer, without calculated light of their own
function flush() {
  flushFac('shell', 'sfac'); flushFac('inner', 'sfac');
  const noCast = new Set(['glass', 'pane', 'win', 'frost', 'sglass', 'pic', 'diamond', 'mark', 'road', 'paver', 'tile', 'track', 'sign', 'signl', 'base', 'glow', 'w_ground', 'w_plain', 'w_mark', 'w_lamp', 'w_glass']);
  M.sign = new THREE.MeshBasicMaterial({ map: atlas.texture() }); M.f_sign = M.sign.clone(); M.signl = new THREE.MeshLambertMaterial({ map: M.sign.map, vertexColors: true, transparent: true }); M.signl.userData.key = 'detsig'; M.signl.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'if(vColor.r>1.5){ vec3 b_=vColor-2.; float c_=clamp(length(diffuseColor.rgb-b_)/1.4,0.,1.); diffuseColor=vec4(b_+(diffuseColor.rgb-b_)/max(c_,.2),smoothstep(.03,.92,c_)); } else diffuseColor.rgb*=vColor;'); };
  /* everything outside the station uses materials of its own (w_, f_), so that the cutaway only slices the station */
  for (const [n, l] of Object.entries(LAYERS)) { l.group.name = n; ROOT.add(l.group);
    for (const [m, q] of Object.entries(l.geo)) { if (!q.i.length) continue; const raw = m === 'thin' || m === 'w_det' || m === 'sglass' || m === 'glow' || m === 'sign' || m === 'signl' || m === 'pic' || m === 'w_lamp'; if (!FLOORM.has(m) && !raw) q.tess(SPLIT[n] || 3.0173); const s = new THREE.Mesh(raw ? q.geometry() : lit(q.geometry(), n + '.' + m), m === 'sign' && n === 'city' ? M.f_sign : M[m]); s.name = n + '.' + m; s.castShadow = !noCast.has(m); s.receiveShadow = m !== 'glow' && m !== 'sign' && m !== 'pic' && m !== 'w_lamp'; if (['glass', 'pane', 'diamond', 'w_glass', 'sglass'].includes(m)) s.renderOrder = 5; l.group.add(s); }
    l.geo = {}; }
  for (const l of Object.values(LAYERS)) for (const m of [...l.group.children]) chunks(m);
}
/* large meshes are drawn in pieces, so that what is behind the viewer can be left out; the pieces share the points */
function chunks(m) {
  const g0 = m.geometry; if (m.isInstancedMesh || !g0.index || g0.index.count < 9000) return; const I = g0.index.array, X = g0.attributes.position.array, C = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = Math.floor((X[a] + X[b] + X[c]) / 3 / 85 + .3) * 100 + Math.floor((X[a + 2] + X[b + 2] + X[c + 2]) / 3 / 75 + .5); let q = C.get(k); if (!q) C.set(k, q = []); q.push(I[i], I[i + 1], I[i + 2]); }
  if (C.size < 2) return; const par = m.parent; par.remove(m); for (const q of C.values()) { const g1 = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g0.attributes)) g1.setAttribute(n, a); g1.setIndex(new THREE.BufferAttribute(new Uint32Array(q), 1)); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of q) for (let j = 0; j < 3; j++) { const x = X[i * 3 + j]; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } const c = lo.map((x, j) => (x + hi[j]) / 2); g1.boundingSphere = new THREE.Sphere(new THREE.Vector3(...c), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2); g1.boundingBox = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)); const n = new THREE.Mesh(g1, m.material); n.name = m.name; n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; n.renderOrder = m.renderOrder; par.add(n); }
}
function instanced(layer, geo, mat, list, o = {}) {   // list of Matrix4 (or [matrix,colour]); large sets are split into areas, so that those out of sight are left out
  const l = LAYERS[layer] ??= { geo: {}, group: new THREE.Group() }, G1 = geo instanceof Geo ? geo.geometry() : geo, nt = (G1.index ? G1.index.count : G1.attributes.position.count) / 3, sets = new Map(), mx = q => Array.isArray(q) ? q[0] : q; l.group.name ||= layer; if (!l.group.parent) ROOT.add(l.group);
  const split = nt * list.length > 5000; for (const q of list) { const e = mx(q).elements, k = split ? Math.round(e[12] / 110) * 1000 + Math.round(e[14] / 110) : 0; sets.has(k) ? sets.get(k).push(q) : sets.set(k, [q]); } let m = null;
  for (const L of sets.values()) { m = new THREE.InstancedMesh(G1, mat, L.length); L.forEach((q, i) => { m.setMatrixAt(i, mx(q)); if (Array.isArray(q)) m.setColorAt(i, q[1]); }); m.castShadow = o.cast ?? true; m.receiveShadow = true; m.computeBoundingSphere(); l.group.add(m); } return m;
}
const mat4 = (u, v, y, rot = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(u, y, -v), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(s, s, s));

/* ---------- raised tracks: decks, bridges, east building, embankments ---------- */
const holesU = STAIRS.filter(s => !s.open).map(stairRect).concat(LIFTS.map(liftRect));
function buildDecks() {
  const so = g('deck', 'solid'), gv = g('deck', 'gravel'), as = g('shell', 'ashlar'), ph = g('deck', 'photo'), one = K.one;
  /* inside the side halls */
  for (const r of [[-229.6, 13.9, 30.3, 61.6], [-229.6, 12.9, -70.4, -30.3]]) for (const q of cutRects(r, holesU)) { gv.flat(...q, FLOOR1, K.ballast); so.flat(...q, CEIL0, mul(K.white, .93), -1); }
  g('low', 'gravel').flat(-229.6, -77.5, -30.3, 30.3, -.42, K.ballast);
  /* ground-floor blocks between the passages */
  const mass = g('low', 'solid'), open = Object.values(PASS).concat(holesU.map(h => [h[0], h[1], h[2], h[3]]), ROOMS.map(z => z.rect));
  for (const r of [[-229.6, 13.9, 30.3, 61.5], [-229.6, 12.9, -70.3, -30.3]]) { const R = cutRects(r, open); for (const q of R) { mass.flat(...q, .02, K.room, -1);
    /* only the faces that do not touch a neighbouring block */
    const free = (s, e, ax, at, sg) => { let I = [[s, e]]; for (const z of R) { const f = ax ? (sg > 0 ? z[2] : z[3]) : (sg > 0 ? z[0] : z[1]); if (z === q || Math.abs(f - at) > .01) continue; const a = ax ? z[0] : z[2], b = ax ? z[1] : z[3]; I = I.flatMap(([m, n]) => b <= m || a >= n ? [[m, n]] : [[m, a], [b, n]].filter(k => k[1] - k[0] > .02)); } return I; }, k = K.mass;
    for (const [a, b] of free(q[0], q[1], 1, q[2], -1)) mass.wall(a, q[2], b, q[2], 0, CEIL0, k, .88, a); for (const [a, b] of free(q[0], q[1], 1, q[3], 1)) mass.wall(b, q[3], a, q[3], 0, CEIL0, k, .88, -b); for (const [a, b] of free(q[2], q[3], 0, q[1], 1)) mass.wall(q[1], a, q[1], b, 0, CEIL0, k, .88, a); for (const [a, b] of free(q[2], q[3], 0, q[0], -1)) mass.wall(q[0], b, q[0], a, 0, CEIL0, k, .88, -b); } }
  /* bridges over the forecourt and the B 170; their tops show the aerial photo */
  const deck = (pts, y0 = 3.35) => { so.prism(pts, y0, FLOOR1, K.concrete, { capGeo: ph, top: one, base: 1, ao: .9 }); };
  deck([[13.9, 30.2], [98, 30.2], [98, 62.4], [13.9, 62.4]]); deck([[12.9, -70.6], [98, -70.6], [98, -19.4], [60, -25], [23, -30.4], [12.9, -30.4]]);
  /* girders and railings */
  for (const [a, b, v0, v1] of [[13.9, 98, 62.4, 62.4], [13.9, 98, 30.1, 30.1], [12.9, 98, -70.7, -70.7]]) { so.bar(P(a, v0, 3.75), P(b, v1, 3.75), .18, col('#b59a72'), .75); rail(so, a, b, v0, v1, 4.5); }
  so.bar(P(12.9, -30.3, 3.75), P(23, -30.3, 3.75), .18, col('#b59a72'), .75); so.bar(P(23, -30.3, 3.75), P(98, -19.3, 3.75), .18, col('#b59a72'), .75);
  for (const u of [31.5, 42.5, 58.5, 79.5]) { for (const v of [32.5, 40, 47.5, 55, 60.5, -33.5, -41, -48.5, -56, -63, -69]) { if (v > -36 && v < 0 && u > 40) continue; so.box(u - .7, u + .7, v - .7, v + .7, -1.7, 3.4, K.concrete, { skip: 'tb' }); } so.box(u - .8, u + .8, 31, 61.6, 2.9, 3.4, K.concrete); so.box(u - .8, u + .8, -69.8, u > 40 ? -36 : -32.5, 2.9, 3.4, K.concrete); }
  /* east building: sandstone front to the street, tracks on top */
  const E = [[98, -70.3], [201, -70.4], [206, -64], [206, 60.6], [131, 61.6], [98, 61.6]]; as.prism(E, -1.8, FLOOR1, K.sandE, { cap: false });
  const hol = holesU.filter(h => h[0] > 95).map(h => [[h[0], h[2]], [h[1], h[2]], [h[1], h[3]], [h[0], h[3]]]); ph.poly(E, FLOOR1, one, hol);
  so.box(97.6, 98.6, -70.6, 61.6, FLOOR1, FLOOR1 + .35, K.sandLt); rail(so, 98.1, 98.1, -70, -57, 4.5); rail(so, 98.1, 98.1, 36, 47, 4.5);
  /* round-arched bays along the street front; the ground there is 1 to 1.4 m lower than the concourse */
  const pn = g('shell', 'pane'); for (let v = -66; v < 60; v += 7.4) { const w = Math.abs(v - 3.4) < 3 || Math.abs(v - 52) < 3 || Math.abs(v + 47.6) < 3; as.arcade([97.7, v + 3.7], [97.7, v - 3.7], -1.8, FLOOR1, .6, [{ c: 3.7, w: 3.6, y0: w ? -1.35 : -.3, y1: 1.7, arch: 1, rise: 1.5 }], K.sandE).forEach(q => { if (!w) pn.pane(q, mul(K.glassDk, 1.1)); }); }
  /* embankments: a top strip along the tracks with sloping sides down to the ground */
  const lineAt = T => u => table(T, u), bank = (us, n, s, yt, fn, fs) => { const Y = u => yt(u); for (let i = 0; i < us.length - 1; i++) { const a = us[i], b = us[i + 1], q = (u, v, y) => [P(u, v, y), [u, v]], put = (...z) => ph.quad(...z.map(x => x[0]), z.map(x => x[1]).flat(), one); put(q(a, s(a), Y(a)), q(b, s(b), Y(b)), q(b, n(b), Y(b)), q(a, n(a), Y(a)));
      const g1 = (u, v) => G(u, v) - .25; put(q(b, n(b), Y(b)), q(b, n(b) + fn, g1(b, n(b) + fn)), q(a, n(a) + fn, g1(a, n(a) + fn)), q(a, n(a), Y(a))); put(q(a, s(a), Y(a)), q(a, s(a) - fs, g1(a, s(a) - fs)), q(b, s(b) - fs, g1(b, s(b) - fs)), q(b, s(b), Y(b))); } };
  const UW = [-560, -515, -470, -435, -400, -375, -352, -330, -310, -290, -270, -250, -238, -229.6];
  bank(UW, lineAt([[-560, 96], [-470, 76], [-400, 66], [-352, 63], [-300, 62.4], [-229.6, 62.4]]), lineAt([[-560, 60], [-470, 38], [-400, 34.4], [-229.6, 34.4]]), u => u < -460 ? .67 : y1at(u, 1) - .28, 4, .6);
  bank(UW, lineAt([[-560, 19], [-470, -11], [-400, -25], [-350, -31], [-300, -32], [-229.6, -30.4]]), lineAt([[-560, -20], [-470, -42], [-400, -52], [-340, -64], [-300, -71], [-229.6, -70.4]]), () => RAIL1 - .28, .6, 4);
  bank([206, 232, 260, 300, 345, 400, 440, 480, 550, 620], lineAt([[206, 60.6], [260, 60], [345, 68], [480, 98], [620, 134]]), lineAt([[206, -64], [260, -56], [345, -28], [480, 18], [620, 64]]), () => FLOOR1, 4, 4);
}
function rail(s, u0, u1, v0, v1, y, h = 1.05) { s = thinOf(s);   // simple railing
  const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 2.4)); s.bar(P(u0, v0, y + h), P(u1, v1, y + h), .035, K.dark); s.bar(P(u0, v0, y + h * .55), P(u1, v1, y + h * .55), .018, K.dark);
  for (let i = 0; i <= n; i++) s.bar(P(lerp(u0, u1, i / n), lerp(v0, v1, i / n), y - .1), P(lerp(u0, u1, i / n), lerp(v0, v1, i / n), y + h), .028, K.dark);
}

/* ---------- tracks ---------- */
function buildTracks() {
  const run = (p, Y, layer) => { const t = g(layer, 'track'), m = g(layer, 'mark'); t.strip(p, 3.2, (u, v) => Y(u, v) - .16, K.one); for (const o of [-.75, .75]) { m.strip(p, .12, Y, K.rail, { off: o }); } };
  const dense = p => { const r = [p[0]]; for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = p[i][0] < -240 ? Math.ceil(L / 25) : 1; for (let j = 1; j <= n; j++) r.push([lerp(p[i - 1][0], p[i][0], j / n), lerp(p[i - 1][1], p[i][1], j / n)]); } return r; };
  const y0at = (u, v) => u > -395 ? RAIL0 : Math.max(RAIL0, G(u, v) + .22); for (const f of D.r1) run(dense(pairs(f)), (u, v) => y1at(u, v), 'deck');
  for (const f of D.r0) { const p = dense(pairs(f)), up = p.every(q => q[1] > 34.6 || (q[0] < -240 && q[1] > 33 && f[1] > 40)); run(p, up ? (u, v) => y1at(u, v) : y0at, up ? 'deck' : 'low'); }
  /* buffer stops at the end of the terminal tracks */
  const s = g('low', 'solid'), t = g('low', 'thin'), RD = col('#b3281f'), W1 = [.82, .82, .8]; for (const v of [-23.2, -14.45, -3.95, .3, 9.95, 14.1, 24.1]) { for (const e of [-.82, .82]) { s.box(-76.35, -76.1, v + e - .1, v + e + .1, -.3, 1.22, K.dark); t.bar(P(-76.1, v + e, 1.05), P(-74.9, v + e, .02), .07, K.dark, .09); t.rod(P(-76.35, v + e, .98), P(-76.72, v + e, .98), .1, .1, 10, K.steel); t.rod(P(-76.72, v + e, .98), P(-76.8, v + e, .98), .23, .23, 14, K.dark); t.rod(P(-76.8, v + e, .98), P(-76.805, v + e, .98), .23, .01, 14, K.steel); } s.box(-76.42, -76.2, v - 1.3, v + 1.3, .84, 1.12, RD); for (let i = 0; i < 4; i++) t.box(-76.43, -76.19, v - 1.12 + i * .64, v - .86 + i * .64, .835, 1.125, W1); s.box(-76.3, -76.14, v - .42, v + .42, 1.16, 1.62, K.dark); t.cyl(-76.32, v, 1.3, 1.48, .09, .09, 10, [1.6, .12, .08]); }
}

/* ---------- platforms, stairs, lifts ---------- */
function buildPlatforms() {
  const edge = (m, p, y, side) => { m.strip(p, .16, y + .012, K.line, { off: side * .12 }); m.strip(p, .34, y + .012, K.tactile, { off: side * .95 }); };
  for (const [n, pl] of Object.entries(PLAT)) {
    const up = pl.y > 2, layer = up ? 'deck' : 'low', t = g(layer, 'plat'), m = g(layer, 'mark'), r = pl.r, base = up ? FLOOR1 : -.45;
    const holes = holesU.filter(h => up && inR([r[0], r[1], r[2] - 1, r[3] + 1], (h[0] + h[1]) / 2, (h[2] + h[3]) / 2));
    if (up) for (const q of cutRects(r, holes)) t.flat(...q, pl.y, K.platform);
    else { t.flat(r[0], -87, r[2], r[3], PM, K.platform); t.quad(P(-87, r[2], PM), P(-77.5, r[2], .0), P(-77.5, r[3], .0), P(-87, r[3], PM), [-87, r[2], -77.5, r[2], -77.5, r[3], -87, r[3]], K.platform); }
    const f = K.concrete; t.wall(r[0], r[2], r[1], r[2], base, pl.y, f); t.wall(r[1], r[3], r[0], r[3], base, pl.y, f); t.wall(r[0], r[3], r[0], r[2], base, pl.y, f); t.wall(r[1], r[2], r[1], r[3], base, up ? pl.y : 0, f);
    for (const [v, s] of pl.edges) { const a = up ? r[1] : -87; edge(m, [[r[0], v], [a, v]], pl.y, -s); }
  }
  const t = g('deck', 'plat'), m = g('deck', 'mark'), rectP = h => [[h[0], h[2]], [h[1], h[2]], [h[1], h[3]], [h[0], h[3]]];
  const outer = (q, y, holes = []) => { t.poly(q, y, K.platform, holes); t.prism(q, FLOOR1, y, K.concrete, { cap: false }); };
  outer(P12E, PY[1], [rectP(stairRect(STAIRS.find(s => s.id === '2e')))]); outer(P3E, PY[3]); outer(P4E, PY[4]); outer(P14E, PY[13]);
  const o4 = stairRect(STAIRS.find(s => s.id === '4e')); for (const r of [OSTTOP, OSTTAB]) for (const q of cutRects(r, [o4])) t.flat(...q, PY[4], K.platform); { const [a, b, c, d] = OSTTAB; t.wall(110, -19.3, 110, c, FLOOR1, PY[4], K.concrete); t.wall(110, d, 110, 30.6, FLOOR1, PY[4], K.concrete); t.wall(a, c, b, c, FLOOR1, PY[4], K.concrete); t.wall(b, c, b, d, FLOOR1, PY[4], K.concrete); t.wall(b, d, a, d, FLOOR1, PY[4], K.concrete); } t.wall(96.5, 30.6, 96.5, -19.3, FLOOR1, PY[4], K.concrete);
  edge(m, P12E.slice(0, 10), PY[1], 1); edge(m, P12E.slice(10).reverse(), PY[2], -1); edge(m, [[23.2, -36.1], [98, -26.1], [117.7, -23.4]], PY[3], 1); edge(m, [[135.6, -14.5], [201.1, -5.8], [302.4, 7.7]], PY[4], -1); edge(m, [[147, 47.65], [278.9, 48.2]], PY[13], 1); edge(m, [[147, 56.7], [254.6, 52.6]], PY[14], -1);
}
function buildStairs() {
  const s = g('deck', 'solid'), p = g('deck', 'plat'), gl = g('deck', 'glass');
  for (const q of STAIRS) {
    const layer = q.open ? 'inner' : 'deck', S = g(layer, 'solid'), T = g(layer, 'plat'), GL = g(layer, 'glass'), n = q.n, H = f => lerp(q.y0, q.y, f), v0 = q.v - q.w / 2, v1 = q.v + q.w / 2, d = Math.sign(q.u1 - q.u0), run = Math.abs(q.u1 - q.u0);
    const face = (a, b, y0, y1, k) => d > 0 ? T.wall(a, v1, a, v0, y0, y1, k, 1) : T.wall(a, v0, a, v1, y0, y1, k, 1), at = f => q.u0 + d * run * f;
    if (q.kind === 'stair') { for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, y = H(f1), a = at(f0), b = at(f1); T.flat(Math.min(a, b), Math.max(a, b), v0, v1, y, i === 0 || i === n - 1 ? K.line : mul(K.granite, .96)); face(a, 0, H(f0), y, mul(K.granite, .62)); } }
    else { const a = at(.1), b = at(.9), dk = col('#5b6064'), sl = (x, y, v) => P(x, v, y);
      const Q = [[q.u0, 0], [a, 0], [b, q.y], [q.u1, q.y]]; for (let i = 0; i < 3; i++) { const [x0, h0] = Q[i], [x1, h1] = Q[i + 1]; d > 0 ? S.quad(sl(x0, h0 + .03, v0 + .22), sl(x1, h1 + .03, v0 + .22), sl(x1, h1 + .03, v1 - .22), sl(x0, h0 + .03, v1 - .22), null, dk) : S.quad(sl(x1, h1 + .03, v0 + .22), sl(x0, h0 + .03, v0 + .22), sl(x0, h0 + .03, v1 - .22), sl(x1, h1 + .03, v1 - .22), null, dk);
        for (const v of [v0 + .1, v1 - .1]) { GL.quad(sl(x0, h0, v), sl(x1, h1, v), sl(x1, h1 + .95, v), sl(x0, h0 + .95, v), null, K.glass); S.bar(sl(x0, h0 + 1, v), sl(x1, h1 + 1, v), .05, K.black); S.bar(sl(x0, h0 + .05, v), sl(x1, h1 + .05, v), .12, K.zinc); } }
      for (let i = 1; i < 26; i++) { const f = lerp(.1, .9, i / 26), x = at(f), y = q.y * i / 26 + .045; S.bar(sl(x, y, v0 + .25), sl(x, y, v1 - .25), .03, K.zinc); } }
    /* handrails, shaft walls and a railing round the opening upstairs */
    if (q.kind === 'stair') for (const v of [v0 + .08, v1 - .08]) { S.bar(P(q.u0, v, q.y0 + .95), P(q.u1, v, q.y + .95), .035, K.steel); if (q.open) { const sd = [P(q.u0, v, 0), P(q.u1, v, 0), P(q.u1, v, q.y), P(q.u0, v, .2)]; const inn = v < q.v === q.v > 0; if (inn) { const m = q.v > 0; S.quad(...(m === d > 0 ? sd : [sd[1], sd[0], sd[3], sd[2]]), null, K.plasterLt); GL.quad(P(q.u0, v, .1), P(q.u1, v, q.y), P(q.u1, v, q.y + .95), P(q.u0, v, .95), null, K.glass); } } }
    if (!q.open) { const r = stairRect(q), k = mul(K.white, .92), y0 = CEIL0, y1 = q.y; s.wall(r[1], r[3], r[0], r[3], y0, y1, k, 1); s.wall(r[0], r[2], r[1], r[2], y0, y1, k, 1); /* seen from inside the shaft */ s.wall(r[0], r[3], r[1], r[3], y0, y1, k, 1); s.wall(r[1], r[2], r[0], r[2], y0, y1, k, 1); const e = d > 0 ? r[0] : r[1]; s.wall(e, r[2], e, r[3], y0, y1, k, 1); s.wall(e, r[3], e, r[2], y0, y1, k, 1);
      const y = q.y; for (const [a, b, c, f] of [[r[0], r[1], r[2] - .06, r[2] - .06], [r[0], r[1], r[3] + .06, r[3] + .06], [e, e, r[2] - .06, r[3] + .06]]) { rail(s, a, b, c, f, y + .1, 1); gl.quad(P(a, c, y + .1), P(b, f, y + .1), P(b, f, y + 1), P(a, c, y + 1), null, K.glass); } }
  }
  /* lifts: glass shafts with a cabin */
  for (const l of LIFTS) { const [a, b, c, e] = liftRect(l), k = K.steel, top = l.y + 3.1; for (const [u, v] of [[a, c], [b, c], [b, e], [a, e]]) s.box(u - .07, u + .07, v - .07, v + .07, 0, top, k, { skip: 'tb' });
    for (const y of [2.6, CEIL0 + .2, l.y + 2.5]) { s.bar(P(a, c, y), P(b, c, y), .06, k); s.bar(P(a, e, y), P(b, e, y), .06, k); s.bar(P(b, c, y), P(b, e, y), .06, k); s.bar(P(a, c, y), P(a, e, y), .06, k); }
    s.box(a - .1, b + .1, c - .1, e + .1, top, top + .14, K.zinc); gl.quad(P(a, c, 0), P(b, c, 0), P(b, c, top), P(a, c, top), null, K.glass); gl.quad(P(b, e, 0), P(a, e, 0), P(a, e, top), P(b, e, top), null, K.glass); gl.quad(P(b, c, 0), P(b, e, 0), P(b, e, top), P(b, c, top), null, K.glass);
    s.box(a + .12, b - .12, c + .12, e - .12, .02, .1, K.dark); s.box(a + .12, b - .12, c + .12, e - .12, 2.3, 2.42, K.zinc); g('deck', 'glow').flat(a + .4, b - .4, c + .4, e - .4, 2.28, [1, .98, .92], -1); s.flat(a, b, c, e, l.y, K.platform); for (const y of [0, l.y]) { s.box(a - .05, a + .02, l.v - 1.05, l.v - .5, y, y + 2.25, K.zinc, { skip: 'b' }); s.box(a - .05, a + .02, l.v + .5, l.v + 1.05, y, y + 2.25, K.zinc, { skip: 'b' }); } }
}

/* ---------- the three train halls ---------- */
const archPt = (h, th, d = 0) => [h.vc + (h.a + d) * Math.cos(th), h.ys + (h.b + d) * Math.sin(th)];
function buildHalls() {
  const mb = g('roof', 'membrane'), rs = g('roof', 'solid'), dm = g('roof', 'diamond'), sh = g('shell', 'solid'), W = K.white, slit = col('#5d6d77');
  /* one skin of glass-fibre fabric across all three halls, pulled up over the arches */
  const VS = [0, 4, 8, 12, 15, 18, 20.5, 23, 25.5, 27.5, 29.5, 31.5, 33.5, 36, 39, 42.5, 46, 49.5, 52.5, 55.5, 58, 60, 61.3], all = [...VS.slice(1).reverse().map(v => -v), ...VS], sd = [30.6, ...VS.slice(11)];
  const skin = (u0, u1, vs, n) => { const b = mb.p.length / 3, m = vs.length, e = .25; for (let i = 0; i <= n; i++) for (const v of vs) { const u = lerp(u0, u1, i / n), c = clamp(u, u0 + .001, u1 - .001), y = roofY(c, v), fu = (roofY(Math.min(c + e, u1 - .001), v) - roofY(Math.max(c - e, u0 + .001), v)) / (2 * e), fv = (roofY(c, v + e) - roofY(c, v - e)) / (2 * e), l = Math.hypot(fu, 1, fv); mb.vert(P(u, v, y), [-fu / l, 1 / l, fv / l], [u * .22, v * .22], mul(W, .93 + .07 * clamp((y - 14) / 14, 0, 1))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const x = b + i * m + j, y = x + m; mb.i.push(x, y, x + 1, y, y + 1, x + 1); } };
  const L = [RW, ...LINE_S, RE]; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], n = b - a > 7 ? 6 : 4; if (b <= RM + .1) skin(a, b, all, n); else if (a < RM) { skin(a, RM, all, 4); skin(RM, b, sd, 2); skin(RM, b, sd.map(v => -v).reverse(), 2); } else { skin(a, b, sd, n); skin(a, b, sd.map(v => -v).reverse(), n); } }
  /* roof lights: long lens-shaped slits over the arches */
  const lens = (u, va, vb, wm, h) => { const n = 14, q = j => { const v = lerp(va, vb, j / n); return [v, roofY(u, v), .05 + wm * Math.sin(j / n * Math.PI), h * Math.sin(j / n * Math.PI)]; }; for (let j = 0; j < n; j++) { const [a, y, w, z] = q(j), [b, t, x, s] = q(j + 1); rs.quad(P(u - w, a, y + z + .1), P(u + w, a, y + z + .1), P(u + x, b, t + s + .1), P(u - x, b, t + s + .1), null, slit); for (const e of [-1, 1]) { const Q = [P(u + e * (w + .12), a, y - .12), P(u + e * (x + .12), b, t - .12), P(u + e * x, b, t + s + .16), P(u + e * w, a, y + z + .16)]; e > 0 ? rs.quad(Q[0], Q[1], Q[2], Q[3], null, W) : rs.quad(Q[1], Q[0], Q[3], Q[2], null, W); } } };
  for (const u of LINE_M) lens(u, -15, 19.5, .72, .62); for (const u of LINE_S) { lens(u, 39, 54, .55, .5); lens(u, -51.5, -37.5, .55, .5); }
  /* the round eyes over the funnels between the halls */
  EYES.forEach((u, i) => { for (const s of [1, -1]) { const a = i < 5 ? 1.15 : 2, b = i < 5 ? 2.1 : 3.1, v = s * 29.5, n = 20, y = roofY(u, v) + .34, e = (j, k = 1) => [u + a * k * Math.cos(j / n * 6.2832), v + b * k * Math.sin(j / n * 6.2832)]; rs.poly([...Array(n).keys()].map(j => e(j)), y, col('#8d989c')); for (let j = 0; j < n; j++) { const p = e(j), q = e(j + 1); rs.quad(P(...e(j, 1.12), y - .5), P(...e(j + 1, 1.12), y - .5), P(...q, y + .04), P(...p, y + .04), null, W); } } });
  /* rims at the open ends and along the eaves */
  const rim = (u, vs, k, r) => { const m = vs.flatMap((v, i) => i < vs.length - 1 ? [v, (v + vs[i + 1]) / 2] : [v]); for (let i = 0; i < m.length - 1; i++) { const a = [m[i], roofY(u, m[i]) - .15], b = [m[i + 1], roofY(u, m[i + 1]) - .15], d = [(b[0] - a[0]) * .06, (b[1] - a[1]) * .06]; rs.bar(P(u, a[0] - d[0], a[1] - d[1]), P(u, b[0] + d[0], b[1] + d[1]), r, k, r * 1.5); } }; rim(RW + .01, all, K.zinc, .34); rim(RM, all.filter(v => Math.abs(v) < 35), K.zinc, .4); for (const s of [1, -1]) { rim(RE - .01, sd.map(v => v * s), K.zinc, .42); rs.box(RW, RE, Math.min(s * 61.1, s * 61.9), Math.max(s * 61.1, s * 61.9), 12.95, 13.3, K.zinc); }
  /* stone feet of the large arches */
  for (const u of HALLS.m.at) for (const s of [1, -1]) { const y0 = u > -77.5 ? 0 : s < 0 ? PM : -.42, v = s * 28.78; sh.box(u - .64, u + .64, v - .78, v + .78, y0 - .02, .96, K.granite); if (u > -77.5) OBS.push([u - .64, u + .64, v - .78, v + .78, 0]); }
  /* lattice arches: one shape per hall, repeated on every line */
  for (const h of Object.values(HALLS)) { const A = new Geo(), Lc = new Geo(), hw = .46, dd = h.d, n = h.seg; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI; for (const s of [-hw, hw]) for (const d of [0, -dd]) A.bar(P(s, ...archPt(h, a, d)), P(s, ...archPt(h, b, d)), .075, K.steel, .09);
      const q = (s, d, t) => P(s, ...archPt(h, t, d)); Lc.quad(q(-hw, -dd, a), q(hw, -dd, a), q(hw, -dd, b), q(-hw, -dd, b), null, K.steel); for (const s of [-hw, hw]) Lc.quad(q(s, -dd, a), q(s, 0, a), q(s, 0, b), q(s, -dd, b), null, K.steel); }
    const at = h.at.map(u => mat4(u, 0, 0)); instanced('roof', A, M.solid, at); instanced('roof', Lc, M.lace, at);
    /* legs of the side halls in front of the old station building */
    if (h !== HALLS.m) { const sg = Math.sign(h.vc), vi = h.vc - sg * h.a, sth = g('shell', 'thin'), vo = vi + sg * h.d, y0 = PYU, y1 = h.ys + .1; for (const u of h.at) { if (u < RM - 1) continue; sh.box(u - .72, u + .72, Math.min(vi, vo) - .15, Math.max(vi, vo) + .15, y0 - .05, y0 + .42, K.granite); for (const o of [-.46, .46]) { for (const v of [vi, vo]) sth.bar(P(u + o, v, y0 + .4), P(u + o, v, y1), .08, K.steel); sth.bar(P(u + o, vi, y0 + .45), P(u + o, vo, y1 - .1), .035, K.steel); sth.bar(P(u + o, vo, y0 + .45), P(u + o, vi, y1 - .1), .035, K.steel); } for (const v of [vi, vo]) { sth.bar(P(u - .46, v, y0 + .45), P(u + .46, v, y1 - .1), .035, K.steel); sth.bar(P(u + .46, v, y0 + .45), P(u - .46, v, y1 - .1), .035, K.steel); } } }
    /* purlins between the arches */
    for (let k = 0; k < h.at.length - 1; k++) { const u0 = h.at[k], u1 = h.at[k + 1]; if (u1 - u0 < 6) continue; for (let i = 1; i < 8; i++) { const a = archPt(h, i / 8 * Math.PI, -.55); if (a[1] > 9.5) rs.bar(P(u0, ...a), P(u1, ...a), .055, K.steel, .09); } } }
  /* glazing with the diamond lattice at the open ends */
  const apron = (u, vs, bot, dir) => { for (let i = 0; i < vs.length - 1; i++) { const a = vs[i], b = vs[i + 1], y0 = roofY(u, a) - .3, y1 = roofY(u, b) - .3, c = bot(a), d = bot(b); if (y0 <= c && y1 <= d) continue; const Q = [P(u, a, c), P(u, b, d), P(u, b, Math.max(d, y1)), P(u, a, Math.max(c, y0))], uv = [a, c, b, d, b, y1, a, y0]; dir > 0 ? dm.quad(...Q, uv, K.one) : dm.quad(Q[1], Q[0], Q[3], Q[2], [b, d, a, c, a, y0, b, y1], K.one); rs.bar(P(u, a, c), P(u, b, d), .14, K.steel, .26); if (i) rs.bar(P(u, a, c), P(u, a, Math.max(c, y0)), .05, K.steel, .08); } };
  const wb = v => { const w = Math.abs(v); return w < 24 ? 16.2 : w < 33 ? lerp(16.2, 12.2, (w - 24) / 9) : 12.2; }; apron(RW + .4, all, wb, -1); apron(RM - .3, all.filter(v => Math.abs(v) < 35), v => Math.abs(v) < 30.7 ? 12.6 : R1A(Math.abs(v)) - .5, 1); for (const s of [1, -1]) apron(RE - .3, s > 0 ? sd : sd.map(v => -v).reverse(), () => 11.7, 1);
  /* lattice columns between the halls; the funnels above them collect the rain */
  const X = LINE_S.filter(u => u < RM); for (const s of [1, -1]) { const v = s * 30.2, sth = g('shell', 'thin'); X.forEach(u => { const yb = u > -77 ? 0 : FLOOR1; if (!yb) sh.box(u - .75, u + .75, v - .65, v + .65, 0, .5, K.granite); for (const o of [-.5, .5]) for (const q of [-.42, .42]) sth.bar(P(u + o, v + q, yb), P(u + o, v + q, 13.6), .085, K.steel); for (let y = yb; y < 13; y += 1.18) { for (const q of [-.42, .42]) { sth.bar(P(u - .5, v + q, y), P(u + .5, v + q, y + 1.18), .03, K.steel); sth.bar(P(u + .5, v + q, y), P(u - .5, v + q, y + 1.18), .03, K.steel); } for (const o of [-.5, .5]) sth.bar(P(u + o, v - .42, y), P(u + o, v + .42, y + 1.18), .03, K.steel); }
      sth.bar(P(u, v, 13.4), P(u, s * 24, 17.8), .11, K.steel); sth.bar(P(u, v, 13.4), P(u, s * 35.2, 17.4), .11, K.steel); sth.bar(P(u, s * 24, 18.2), P(u, s * 35.2, 18.2), .08, K.steel); sth.bar(P(u, v, 13.4), P(u, v, 18.2), .1, K.steel); });
    for (const u of EYES) { sh.cyl(u, v, 15.2, 18.4, .3, 1.7, 14, K.greenLt, false); sh.cyl(u, v, 13.4, 15.2, .3, .3, 10, K.greenLt, false); }
    sh.box(-229.4, -52.6, v - .22, v + .22, 11.6, 12.6, K.steel); for (let i = 0; i < X.length - 1; i++) if (X[i + 1] - X[i] > 6) { const m = (X[i] + X[i + 1]) / 2; sh.bar(P(X[i], v, 9.4), P(m, v, 11.6), .08, K.steel); sh.bar(P(X[i + 1], v, 9.4), P(m, v, 11.6), .08, K.steel); } }
  /* edge of the raised side platforms as seen from the middle hall */
  for (const v of [30.25, -30.25]) for (const [a, b] of [[-229.4, -72.5], [-72.5, -52.6]]) sh.box(a, b, v - .18, v + .18, CEIL0 - .15, 5.15, K.sandLt);
}
