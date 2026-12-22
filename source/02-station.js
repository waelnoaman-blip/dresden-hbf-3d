/* ---------- the station, in metres ----------
   Positions of platform edges, stairs, escalators, lifts, passages and shops come from OpenStreetMap.
   Heights come from the laser scan of Saxony (GeoSN, winter 2024): platforms upstairs 5.1 m above the concourse, main hall 30.9 m, side halls 23 m, dome 33.3 m. */
const RAIL0 = -.2, RAIL1 = 4.4, FLOOR1 = 4.12, CEIL0 = 3.9, PM = .35, PYU = 5.12;
const PY = { 1: PYU, 2: PYU, 3: PYU, 4: PYU, 12: PYU, 13: PYU, 14: PYU };
const table = (T, x) => { let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const a = T[i - 1], b = T[i], t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * t; };
const smooth = T => { const n = T.length, m = T.map((p, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); return x => { let i = 1; while (i < n - 1 && T[i][0] < x) i++; const a = T[i - 1], b = T[i], h = b[0] - a[0], t = clamp((x - a[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m[i - 1] + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * m[i]; }; };
/* west of the station the northern line comes down to the yard, the southern one stays up */
const YN = [[-460, .95], [-400, 1.8], [-375, 1.9], [-330, 2.4], [-310, 2.75], [-290, 2.95], [-270, 3.25], [-250, 3.95], [-238, RAIL1]];
const y1at = (u, v = 1) => v > 0 ? table(YN, u) : RAIL1;

/* lines of the steel arches and roof lights, read from the aerial photo (17 + 25 + 25 = 67, the published number) */
const LINE_M = [-219.5, -209.4, -199.4, -189.4, -179.3, -169.2, -159.2, -149.1, -139.1, -129.9, -118.9, -108.8, -98.7, -88.7, -78.6, -73.6, -59.5], LINE_S = [...LINE_M, -54.5, -45.9, -37.4, -28.9, -20.3, -11.8, -6.7, 7.3];
const RW = -230.3, RM = -53.7, RE = 13.5;   // west end of the roof, east end of the middle hall, east end of the side halls
const HALLS = { m: { vc: 0, a: 29.4, ys: .9, b: 29.4, d: 1.25, seg: 34, at: [RW + .5, ...LINE_M, RM - .4] }, n: { vc: 46, a: 15.2, ys: 6.85, b: 15.2, d: .95, seg: 20, at: [RW + .5, ...LINE_S, RE - .4] }, s: { vc: -45.8, a: 15.2, ys: 6.85, b: 15.2, d: .95, seg: 20, at: [RW + .5, ...LINE_S, RE - .4] } };
/* roof skin across the three halls: height over the arches and half-way between them (laser scan) */
const R3A = smooth([[0, 30.9], [5, 30.5], [10, 29.25], [15, 26.95], [18.5, 25.1], [22, 23.3], [27, 21.5], [30.5, 20.85], [34, 20.7], [38, 21.5], [42, 22.55], [46, 23], [50, 22.35], [55, 19.6], [58, 17], [60, 15.1], [61.3, 13.3]]), R3M = smooth([[0, 30.45], [8, 29.4], [15, 27.0], [20, 24], [25, 21.7], [27, 20.9], [30.5, 20.2], [34, 20.4], [40, 21.6], [46, 22.2], [51, 21.15], [55, 19.3], [58, 17.1], [61.3, 13.3]]);
const R1A = smooth([[30.6, 14.2], [32, 17], [34, 18.9], [38, 21.2], [42, 22.4], [46, 22.85], [50, 22.25], [55, 19.5], [58, 17], [60, 15.1], [61.3, 13.3]]), R1M = smooth([[30.6, 14.2], [32, 16.6], [34, 18.4], [38, 20.55], [42, 21.7], [46, 22.1], [50, 21.5], [55, 19.1], [58, 16.9], [60, 14.8], [61.3, 13.3]]);
const EYES = [-219, -198.8, -178.7, -158.7, -138.7, -118, -98, -78.6, -71.5, -59];
function roofY(u, v) {   // outer skin
  const w = Math.abs(v), L = [RW, ...LINE_S, RE]; let i = 1; while (i < L.length - 1 && L[i] < u) i++; const s = L[i] - L[i - 1], t = clamp((u - L[i - 1]) / s, 0, 1), k = Math.sin(Math.PI * t) ** 1.3 * Math.min(1, s / 9); const y3 = u < RM + 9 ? lerp(R3A(w), R3M(w), k) : 0, z = clamp((u - RM) / 9, 0, 1), e1 = z * z * (3 - 2 * z); let y = z <= 0 ? y3 : lerp(y3, lerp(R1A(w), R1M(w), k), e1);
  if (u < RM + 6) for (const e of EYES) { const d = (u - e) ** 2 / 9 + (w - 29.5) ** 2 / 16; if (d < 5) y -= 1.7 * Math.exp(-d); } return y;
}

/* stairs: id, axis position of foot and top, centre line, width, height reached, platform */
const RISERS = { '14a': 34, '12a': 34, '12c': 32, '12d': 32, '2b': 32, '2c': 30, g1: 30, g2: 30, '14e': 36, '2e': 36, '4e': 38 };   // counted steps from the map; others by the same rise
const ST = (id, u0, u1, v, w, y, pl, kind = 'stair', o = {}) => ({ id, u0, u1, v, w, y, y0: 0, pl, kind, n: RISERS[id] || 32, ...o });
const STAIRS = [
  ST('12a', -8.9, -20.6, 31.75, 2.5, PY[12], '12'), ST('12b', -57.5, -45.7, 31.75, 2.5, PY[12], '12'),
  ST('12c', -184.2, -196.1, 31.75, 2.5, PY[12], '12'), ST('12d', -180.2, -168.5, 31.75, 2.5, PY[12], '12'),
  ST('14a', -7.3, -21.2, 53.4, 2.9, PY[13], '13/14'), ST('14b', -74.2, -88.2, 53.6, 2.9, PY[13], '13/14'), ST('14c', -174.6, -157.4, 53.1, 2.9, PY[13], '13/14'),
  ST('eu', -58.7, -44, 52.6, 1.5, PY[13], '13/14', 'esc', { dir: 1 }), ST('ed', -58.7, -44, 54.6, 1.5, PY[13], '13/14', 'esc', { dir: -1 }),
  ST('3a', -9, -20.7, -31.95, 2.5, PY[3], '3'), ST('3b', -79.1, -89, -32.6, 2.5, PY[3], '3'), ST('3c', -181.5, -173.4, -32.6, 2.5, PY[3], '3'), ST('3d', -186.7, -195.2, -32.6, 2.5, PY[3], '3'),
  ST('2a', -7.6, -21.5, -51.45, 2.9, PY[1], '1/2'), ST('2b', -73.3, -87.2, -51.35, 2.9, PY[1], '1/2'), ST('2c', -181.3, -169.9, -51.25, 2.9, PY[1], '1/2'),
  ST('g1', -35.6, -49.3, 6.25, 2.7, 4.9, 'gallery', 'stair', { open: 1 }), ST('g2', -35.6, -49.3, -6.25, 2.7, 4.9, 'gallery', 'stair', { open: 1 }),
  ST('14e', 100, 112.5, 51.9, 2.6, PY[13], '13/14', 'stair', { y0: -.95 }), ST('2e', 102.9, 114, -47.75, 2.6, PY[1], '1/2', 'stair', { y0: -.95 }), ST('4e', 100.5, 113, 3.4, 2.6, PY[4], '4', 'stair', { y0: -1.3 }),
];
const stairRect = s => [Math.min(s.u0, s.u1), Math.max(s.u0, s.u1), s.v - s.w / 2, s.v + s.w / 2];

const LIFTS = [
  { id: 'l14', u: 8.3, v: 53.2, pl: '13/14', y: PY[13], ref: '10256014' }, { id: 'l12', u: 8.0, v: 32.1, pl: '12', y: PY[12], ref: '10256013' },
  { id: 'l2', u: 8.3, v: -51.6, pl: '1/2', y: PY[1], ref: '10352519' }, { id: 'l3', u: 8.0, v: -32.1, pl: '3/4', y: PY[3], ref: '10323643' },
];
const liftRect = l => [l.u - 1.15, l.u + 1.15, l.v - 1.2, l.v + 1.2];

/* straight parts of the platforms: [u0,u1,v0,v1] */
const PLAT = {
  '12': { r: [-240, 194, 30.6, 35.5], y: PY[12], edges: [[35.5, 1]] }, '13/14': { r: [-228.5, 147, 47.65, 56.7], y: PY[13], edges: [[47.65, -1], [56.7, 1]] },
  '1/2': { r: [-242, 13, -55.85, -47.1], y: PY[1], edges: [[-55.85, -1], [-47.1, 1]] }, '3': { r: [-240, 12, -38, -30.6], y: PY[3], edges: [[-38, -1]] },
  '5': { r: [-272, -77.5, -30.2, -24.9], y: PM, edges: [[-24.9, 1]] }, '6/7': { r: [-272, -77.5, -13.05, -5.7], y: PM, edges: [[-13.05, -1], [-5.7, 1]] },
  '8/9': { r: [-271, -77.5, 1.9, 8.25], y: PM, edges: [[1.9, -1], [8.25, 1]] }, '10/11': { r: [-437, -77.5, 15.85, 22.5], y: PM, edges: [[15.85, -1], [22.5, 1]] },
};
/* curved parts east of the halls (from the mapped platform edges) */
const P12E = [[13, -55.8], [55.1, -56], [75.1, -55.3], [98.5, -54], [115.9, -52.2], [166.9, -44.1], [204, -36.8], [245.5, -27.1], [277, -19.3], [308.6, -11.4], [307.6, -6.6], [274.8, -12.5], [239.1, -21.3], [203, -29], [165.7, -35.2], [114.8, -41.4], [97.9, -43.4], [77, -45.2], [53.8, -46.6], [13, -47.1]];
const P3E = [[12, -36.7], [23.2, -36.1], [98, -26.1], [117.7, -23.4], [117.7, -18], [98, -19], [23, -31], [12, -31]];
const P4E = [[110, -19], [118, -18.4], [135.6, -21.2], [202, -16.6], [256, -10], [302.6, -1.5], [302.4, 7.7], [201.1, -5.8], [135.6, -14.5], [110, -13.2]];
const P14E = [[147, 47.65], [278.9, 48.2], [278.7, 52], [254.6, 52.6], [147, 56.7]];
const OSTTOP = [96.5, 110, -19.3, 30.6], OSTTAB = [110, 117, -4.2, 6.2];   // cross platform and the short stub between the tracks where the street stairs end

/* ground-floor passages under the raised tracks: [u0,u1,v0,v1] */
const PASS = {
  n0: [-6.5, 6.5, 30, 62.2], s0: [-6.5, 6.5, -71, -30], n1: [-72.5, -59, 30, 62.2], s1: [-72.5, -59, -71, -30], nw: [-184.2, -180.2, 30.4, 62.2], sw: [-186.7, -181.5, -71, -31.3],
  /* short links to stairs, lifts and lockers */
  a1: [-9, -6.4, 30.5, 33], a2: [-7.4, -6.4, 51.95, 54.85], a3: [-59.1, -57.4, 30.5, 33], a4: [-59.1, -58.6, 51.8, 55.4], a5: [-74.3, -72.4, 52.15, 55.05], a6: [-180.3, -174.5, 51.65, 54.55],
  b1: [-9.1, -6.4, -33.2, -30.7], b2: [-7.7, -6.4, -52.9, -50], b3: [-73.4, -72.4, -52.8, -49.9], b4: [-79.2, -72.4, -33.85, -31.35], b5: [-93, -72.4, -49.5, -46.6],
  l1: [6.4, 7.2, 52, 54.4], l2: [6.4, 6.9, 30.9, 33.3], l3: [6.4, 7.2, -52.8, -50.4], l4: [6.4, 6.9, -33.3, -30.9],
};
const inR = (r, u, v, e = 0) => u >= r[0] - e && u <= r[1] + e && v >= r[2] - e && v <= r[3] + e;

/* shops and services. Names and opening hours: Deutsche Bahn's own list for the station (db.info), read on 22 December 2026.
   Positions: OpenStreetMap. Columns: name, kind, place, front wall position u, v, side it faces, width of the front, hours Mon-Fri / Sat / Sun, remark */
const HR = s => { if (!s) return null; const p = s.split(' '); return p.length === 7 ? p : [p[0], p[0], p[0], p[0], p[0], p[1] || p[0], p[2] || p[1] || p[0]]; };
const SHOPS = [
  ['BackWerk', 'bakery', 'wiener', -33, 62.3, 'n', 7, '3:30-20 5-20 6-20'], ['BackWerk', 'bakery', 'qs', -72.5, -65.4, 'e', 6.4, '3:30-20 3:30-20 4:30-21'], ['Wiener Feinbäckerei Heberer', 'bakery', 'narm', 8.85, 17, 'w', 6.4, '5:30-20 6-20 7-20'],
  ['Ditsch', 'bakery', 'qn', -72.5, 49.6, 'e', 4, '7-20 8-20'], ['Ditsch', 'bakery', 'sarm', 8.85, -13.1, 'w', 3, '7-20 8-20'], ['LE CROBAG', 'bakery', 'sarm', 8.85, -21.5, 'w', 4.2, '4-20 4-20 5-20'], ['LE CROBAG', 'bakery', 'concourse', -69.9, -16.7, 'n', 4, '4-21 4:30-21 5-21', 'crobag'],
  ['Haferkater', 'cafe', 'qn', -59, 39.6, 'w', 5, '6-20 7-20'], ['Eataly', 'ital', 'whall', -24.2, 7.75, 's', 8, '6-21'], ['Barbarino', 'tabak', 'qn', -59, 44.7, 'w', 3.6, '6-21 7-21'], ['Barbarino', 'tabak', 'plat', -40, 55, 'w', 0, '', 'barb'],
  ['BURGER KING', 'food', 'concourse', -52.6, 17, 'w', 8, '10-22 10-22 10-22 10-22 10-23 10-23 10-23'], ['Burrito Company', 'food', 'wiener', -41.6, 62.3, 'n', 7, '8-20'], ['dean&david', 'food', 'pn', -6.5, 58.7, 'e', 6, '8-20 12-20 8-20'], ['SUBWAY', 'food', 'sarm', 8.85, -17.2, 'w', 3.6, '8:30-21 9-21'],
  ['BABA Döner', 'food', 'ps', -6.5, -65.8, 'e', 7, '10-22'], ['Hot Dog King', 'food', 'qs', -61.7, -65.2, 'w', 3, '8-20'], ["Speckmann's", 'food', 'narm', -8.85, 14.5, 'e', 5, '10-20', 'speck'],
  ['Lidl', 'market', 'qn', -72.5, 41.8, 'e', 10, '7-21 7-21 8-21'], ['REWE to go', 'market', 'sarm', -8.85, -16.1, 'e', 8, '5-24'],
  ['ROSSMANN', 'drug', 'qs', -59, -42.2, 'w', 13, '7-21 7-21 8-21'], ['Bahnhof Apotheke', 'pharm', 'ps', 6.5, -65.2, 'w', 9, '7-22 8-22'], ['Press & Books', 'books', 'pn', 6.5, 42.6, 'w', 12, '9-19'],
  ['s.Oliver', 'fashion', 'pn', -6.5, 42, 'e', 9, '8-20'], ['PEPCO', 'fashion', 'qs', -72.5, -40.3, 'e', 10, '8-20'], ['NANU-NANA', 'gift', 'ps', 6.5, -41, 'w', 9, '9-19'], ['elbfleur', 'flower', 'qn', -72.5, 58.9, 'e', 5.6, '7-20 8-20'], ['Viba Sweets', 'sweet', 'qs', -72.5, -58.6, 'e', 5.6, '8-20'],
  ['KeXerei', 'sweet', 'qn', -72.5, 33.4, 'e', 4.8, '8-20'], ['Media Technik', 'tech', 'qn', -59, 48.9, 'w', 3.6, '8-20'], ['ORION', 'fashion', 'bay', -49.6, -70.95, 's', 7, '8-20 10-20'], ['Tiptorro', 'bet', 'ps', 6.5, -47.9, 'w', 3.6, '8-23'],
  ['Reisebank', 'bank', 'pn', -6.5, 35.1, 'e', 3.4, '8-20 8-18'],
].map(([n, k, pl, u, v, f, w, h, note], i) => ({ id: 's' + i, n, k, pl, u, v, f, w, h: HR(h), note }));
/* services and machines, positions from the map */
const SERV = [
  ['rz', 'DB Reisezentrum', 'DB travel centre', 'whall', -31, -6.8], ['lounge', 'DB Lounge', 'DB Lounge', 'gallery', -50.7, -6.9], ['wc', 'Toiletten (Sanifair, 24 h)', 'Toilets (Sanifair, 24 h)', 'wc', -90.5, -48.05], ['lock', 'Schließfächer', 'Lockers', 'wc', -82, -48.05],
  ['atm', 'Geldautomat', 'Cash machine', 'concourse', -57.1, -27.7], ['water', 'Trinkwasserbrunnen', 'Drinking water', 'concourse', -58.8, -15.7], ['pack1', 'DHL Packstation, Südwest', 'DHL parcel lockers, south-west', 'psw', -184.4, -50.4], ['pack2', 'DHL Packstation, Nordwest', 'DHL parcel lockers, north-west', 'pav', -181.8, 49.6],
  ['foto', 'Foto Fix', 'Photo booth', 'ps', -3.6, -55.5], ['model', 'Modelleisenbahn', 'Model railway', 'concourse', -58.6, -22.9], ['miss', 'Bahnhofsmission', 'Travellers’ aid (Bahnhofsmission)', 'bay', -19.4, -72.2], ['ticket', 'Fahrkartenautomaten', 'Ticket machines', 'pn', 5, 60.6],
  ['wait', 'DB Wartebereich', 'DB waiting area', 'qs', 0, 0, 0], ['vend', 'Warenautomaten', 'Vending machines', '', 0, 0, 0],
].map(([id, de, en, pl, u, v, w]) => ({ id, de, en, pl, u, v, w, k: 'service' }));   // w = 0: listed by DB, exact place not mapped

/* places you can route to */
const POI = {
  ost: { de: 'Haupteingang Ost / Straßenbahn', en: 'Main entrance east / trams' }, nord: { de: 'Wiener Platz (Nord)', en: 'Wiener Platz (north)' }, sued: { de: 'Bayrische Straße (Süd)', en: 'Bayrische Straße (south)' },
  kpav: { de: 'Königspavillon (Nordwest)', en: 'Königspavillon (north-west)' }, bus: { de: 'Fernbus, Bayrische Straße', en: 'Long-distance buses' },
};
