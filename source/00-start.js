import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
window.__b = 1; // tells index.html that the 3D library has loaded

/* D: the station from OpenStreetMap; WD: terrain, buildings, trees and cars from GeoSN survey data; XD: street and neighbour names. Sources are named in the files. */
let D, WD, XD;
try {
  [D, WD, XD] = await Promise.all(['station', 'surroundings', 'names'].map(n => fetch(`data/${n}.json`).then(r => { if (!r.ok) throw r.status; return r.json(); })));
} catch (e) {
  document.getElementById('lt').textContent = 'Part of the page did not load. Check the connection and reload. · Ein Teil der Seite wurde nicht geladen. Bitte neu laden.';
  throw e;
}
