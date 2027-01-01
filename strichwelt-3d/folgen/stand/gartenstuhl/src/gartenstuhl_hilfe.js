// Folge "gartenstuhl": Besetzung, Kaesebrot und Grillgabel in der Fingerhand, Horst im Stuhl (Flieger), Haken-Schrift
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege, umkreise, schwung } from './fahrten.js';
import { Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT } from './figur.js';
import { TUSCHE, flaeche, linie, kreis, verlauf, dunkler, heller } from './figur_mal.js';
import { Bau, tafel, tusche, werkstoffe } from './aussen_bau.js';
import { Bahn, Fahrt, Traube, stuhl, stuhlmatrix, ANZAHL, BALLONS, ANKER } from './gartenstuhl_ballon.js';
export { THREE, mergeGeometries, canvasTex, newId, mesh, mat, rng, klemm, weich, stoss, misch, Kamera, fliege, umkreise, schwung, Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT, flaeche, linie, kreis, verlauf, dunkler, heller, TUSCHE, Bau, tafel, tusche, werkstoffe, Bahn, Fahrt, Traube, stuhl, stuhlmatrix, ANZAHL, BALLONS, ANKER };
export const V = THREE.Vector3, MARKE = '@alis.clips_22', PI = Math.PI, S = Math.sin, C = Math.cos;
export const licht = (look, x = {}) => ({ ton: '#ffffff', seite: 1, stufe: { sat: look.sat, con: look.con, lift: look.lift }, ...x });
export const schnitte = (cam, L, t, o = { wackeln: 0.006 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
export const feder = (s, w = 17, d = 5.5) => (s <= 0 ? 0 : 1 - Math.exp(-d * s) * (Math.cos(w * s) + (d / w) * S(w * s)));
export const haken = (ctx, t, B, t0, t1, text, y = 0.12) => { if (t < t0 || t > t1) return; const u = klemm((t - t0) / 0.12), s = 1.07 - 0.07 * u * (2 - u), a = klemm((t1 - t) / 0.12), g = B * 0.098, H = (B * 16) / 9; ctx.save(); ctx.globalAlpha = a; ctx.translate(B / 2, H * y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; text.forEach(([z, f, k = 1], i) => { ctx.font = `900 ${g * k}px "Libre Franklin"`; ctx.lineWidth = g * 0.24; ctx.strokeStyle = '#14101c'; const yy = (i - (text.length - 1) / 2) * g * 1.12; ctx.strokeText(z, 0, yy); ctx.fillStyle = f; ctx.fillText(z, 0, yy); }); ctx.restore(); };
// ---------- Greifende Hand (aus strafzettel): vier Finger dahinter, das Ding, Daumen davor ----------
const ballen = (c) => { flaeche(c, [[-3.9, -3.6], [0.8, -6.6], [4.6, -6], [5.0, 0], [4.4, 5.0], [0.4, 6.0], [-3.9, 3.8]], TUSCHE, 0.3, { ecke: 0.9 }); linie(c, [[-2.6, -1.6], [-1.6, -3.6], [0.4, -4.9]], 0.9, '#cbb0bb', 0.7); };
const zeigeAlt = Figur.prototype.zeige; Figur.prototype.zeige = function (pose, cam, t, ...r) { const h = pose?.haelt; if (h && typeof h === 'object' && ['l', 'r'].some((k) => h[k]?.ballen)) { const alt = pose.vorne; pose = { ...pose, vorne: (c, S, L) => { alt?.(c, S, L); for (const k of ['l', 'r']) if (h[k]?.ballen) { c.save(); c.translate(S['h' + k][0], -S['h' + k][1]); c.rotate(S['w' + k] || 0); c.scale(1 / 30, 1 / 30); h[k].ballen(c); c.restore(); } } }; } return zeigeAlt.call(this, pose, cam, t, ...r); };
const strang = (c, P, w) => { linie(c, P, w + 1.15, '#cbb0bb'); linie(c, P, w, TUSCHE); };
export const griff = (male, { seite = 1, kante = 6.5, dreh = -0.35, tief = 9, gross = 1 } = {}) => { const fn = (c, z) => {
  const hand = (f) => { c.save(); c.scale(seite * gross, gross); c.rotate(dreh); f(); c.restore(); };
  hand(() => { for (let i = 0; i < 4; i++) { const y = -6.6 + i * 3.75, l = [0.93, 1.05, 1, 0.84][i] * tief; strang(c, [[0.5, y * 0.62], [5.2, y * 0.98 - 0.4], [kante + 1, y], [kante + l, y + 1.1]], 3.25); } });
  c.save(); c.translate(seite * kante * gross, 0); male(c, z); c.restore();
  hand(() => { ballen(c); strang(c, [[0.6, -1.2], [4.6, -4.6], [kante + 2.6, -5.4], [kante + 6.6, -3.6]], 3.7); linie(c, [[-0.5, 0.6], [3.2, -3.0]], 4.6, TUSCHE); linie(c, [[kante + 5.0, -4.9], [kante + 7.0, -3.9]], 1.15, '#cbb0bb', 0.75); });
}; fn.raum = 62; fn.ballen = (c) => { c.scale(seite * gross, gross); c.rotate(dreh); ballen(c); }; return fn; };
export function kopfbild(look, gesicht, hut) { const f = new Figur(look, { schatten: false }), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50), s = new THREE.Scene(); s.add(f.g); cam.position.set(0, 1.44, 1.9); cam.lookAt(0, 1.44, 0); f.zeige({ nurKopf: true, gesicht, blinzeln: false, hut, licht: { ton: '#ffffff', seite: -1, stufe: { sat: 1, con: 1, lift: [0, 0, 0] } } }, cam, 0.5); const c = f.cv, d = f.ctx.getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = -1, e = 1e9, g = -1; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 30) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); g = Math.max(g, y); } const k = document.createElement('canvas'); k.width = b - a + 4; k.height = g - e + 4; k.getContext('2d').drawImage(c, a - 2, e - 2, k.width, k.height, 0, 0, k.width, k.height); return k; }
// ---------- Besetzung ----------
const ruhe = { augen: 'offen', brauen: 'normal', mund: 'zu' };
export const HORST = variante(LOOKS.dale, { haar: 'grau', haarfarbe: '#d5d3d6', kleidung: 'hemd', farbe: '#3fa357', karo: '#2b7a40', knoepfe: 3, hose: '#c8a878', krawatte: null, fliege: null, bart: null, brille: null, brillensitz: 'weg', schuhe: 'haus', statur: { breit: 1.06, bauch: 0.16 }, saat: 1.1, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const HORST_SOCKEN = variante(HORST, { schuhe: undefined, schuhfarbe: '#f4f0e8' });
export const INGE = variante(LOOKS.kuchendame, { haar: 'lockig', haarfarbe: '#b8562e', farbe: '#4a7fc8', muster: 'punkte', schuerze: '#fff4dc', perlen: false, hut: null, brille: null, brillensitz: 'weg', wimpern: true, groesse: 0.96, saat: 0.7, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } });
// Kopfhoerer mit Mikrofon ueber der Schirmmuetze
const kopfhoerer = (c, Q) => {
  const d = S(Q.gier || 0), w = Q.lw, B = []; for (let i = 0; i <= 14; i++) { const a = PI + (i / 14) * PI; B.push([1.16 * C(a), -0.1 + 1.12 * S(a)]); } linie(c, B, 0.24, TUSCHE); linie(c, B, 0.13, '#8b93a6');
  for (const s of [-1, 1]) { const x = s * 1.08 + d * 0.05; flaeche(c, [[x - 0.17, -0.42], [x + 0.17, -0.42], [x + 0.2, 0.06], [x + 0.17, 0.42], [x - 0.17, 0.42], [x - 0.2, 0.06]], s > 0 ? '#3c4254' : '#4a5166', w, { ecke: 0.8 }); }
  linie(c, [[-1.06, 0.34], [-1.0, 0.78], [-0.52, 0.93]], 0.12, TUSCHE); linie(c, [[-1.06, 0.34], [-1.0, 0.78], [-0.52, 0.93]], 0.05, '#8b93a6'); flaeche(c, [[-0.62, 0.84], [-0.36, 0.84], [-0.33, 1.0], [-0.6, 1.02]], '#2a2c38', w * 0.7, { ecke: 0.9 });
};
export const PILOT = variante(LOOKS.chef, { haar: 'seite', haarfarbe: '#3a2a24', kleidung: 'uniform', farbe: '#fbfbff', hose: '#22305a', krawatte: '#1d2a50', schild: null, text: null, hut: { art: kopfhoerer }, bart: 'schnauzer', bartfarbe: '#3a2a24', saat: 2.3, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'staunen' } });
export const COPILOTIN = variante(LOOKS.beamtin, { haar: 'kurz', haarfarbe: '#c88a3a', kleidung: 'uniform', farbe: '#fbfbff', hose: '#22305a', krawatte: '#1d2a50', brille: null, brillensitz: 'weg', wimpern: true, hut: { art: kopfhoerer }, saat: 0.8, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'o' } });
const Alt = (o) => variante(LOOKS.toupetmann, { haar: 'grau', haarfarbe: '#e6e2e4', kleidung: 'tshirt', hut: null, karo: null, knoepfe: 0, guertel: null, statur: { breit: 1.08, bauch: 0.14 }, gesicht: ruhe, ...o });
const haube = (f) => ({ art: (c, Q) => { const w = Q.lw, P = []; for (let i = 0; i <= 14; i++) { const a = PI + (i / 14) * PI; P.push([1.07 * C(a), -0.18 + 0.96 * S(a)]); } flaeche(c, [...P, [0.95, -0.1], [0, -0.22], [-0.95, -0.1]], verlauf(c, -1, 0, 1, 0, [[0, heller(f, 0.35)], [0.45, f], [1, dunkler(f, 0.25)]]), w, { ecke: 0.9 }); for (const [x, y] of [[-0.5, -0.66], [0.1, -0.86], [0.58, -0.56], [-0.08, -0.45]]) for (let k = 0; k < 5; k++) kreis(c, x + 0.1 * C(k * 1.257), y + 0.1 * S(k * 1.257), 0.065, '#ffffff'); } });
export const SENIOREN = [
  Alt({ haar: 'dutt', hut: haube('#ff6fa0'), farbe: '#2f8ee8', wimpern: true, groesse: 0.94, saat: 0.4, statur: { breit: 1.08, bauch: 0.08 } }), Alt({ haar: 'glatze', bart: 'schnauzer', bartfarbe: '#f0eef0', farbe: '#e8482c', saat: 1.3 }),
  Alt({ haar: 'lockig', haarfarbe: '#dcd6ea', wimpern: true, farbe: '#8a55d8', brille: { art: 'rund', farbe: '#d8a63a' }, brillensitz: 'auf', groesse: 0.92, saat: 2.1 }), Alt({ haar: 'grau', hut: { art: 'stroh' }, farbe: '#ffc81f', saat: 2.9 }), Alt({ haar: 'dutt', hut: haube('#35b84c'), farbe: '#ff8a1f', wimpern: true, groesse: 0.95, saat: 3.3 }),
];
export const POLIZISTIN = variante(LOOKS.polizist, { haar: 'pferdeschwanz', haarfarbe: '#8a4a2a', wimpern: true, farbe: '#3c5a9c', hose: '#26335a', saat: 0.5, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'offen' } });
export const POLIZIST = variante(LOOKS.polizist, { farbe: '#3c5a9c', hose: '#26335a', bart: 'schnauzer', bartfarbe: '#5b4334', statur: { breit: 1.12, bauch: 0.16 }, saat: 1.7, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'offen' } });
export const REPORTERIN = variante(LOOKS.beamtin, { haar: 'lang', haarfarbe: '#2a2024', kleidung: 'anzug', farbe: '#e8385a', hose: '#a8243e', innen: '#ffffff', brille: null, brillensitz: 'weg', wimpern: true, saat: 1.5, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'offen' } });
export const KAMERAMANN = variante(LOOKS.abschlepper, { haar: 'zottel', haarfarbe: '#6a4a34', bart: 'voll', bartfarbe: '#6a4a34', kleidung: 'hoodie', farbe: '#5a6478', hose: '#3a3f55', weste: null, hut: null, text: null, saat: 2.5, gesicht: { augen: 'offen', brauen: 'normal', mund: 'offen' } });
export const AMERIKANER = variante(LOOKS.dale, { haar: 'kurz', haarfarbe: '#3a2620', bart: 'voll', bartfarbe: '#3a2620', brille: { art: 'pilot', farbe: '#2a2024' }, brillensitz: 'auf', kleidung: 'tshirt', farbe: '#e8722a', karo: null, guertel: '#3a2418', hose: '#3a5a9a', schuhe: undefined, statur: { breit: 1, bauch: 0 }, saat: 3.0, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } });
// ---------- Kaesebrot: dicke Scheibe mit Rinde, Kaese haengt ueber den Rand. biss 0..3 Happen weg, eis 0..1 Zapfen ----------
const BROT = [[0, -7.6], [3.4, -9.2], [8.6, -9.4], [14.4, -9.2], [17.6, -7.2], [17.8, -3.6], [16.6, -1.2], [17.0, 3.6], [16.4, 7.6], [9, 8.4], [1.6, 8.0], [0.6, 3.6], [1.2, -1.4], [-0.5, -4.2]];
export const brotbild = (biss = 0, eis = 0) => (c, z) => {
  const w = z?.w ?? 0.7; c.save(); c.translate(-2.5, 0);
  if (biss > 0) { c.beginPath(); c.rect(-30, -40, 80, 80); const H = [[19.6, -9.6, 5.8], [20.8, -1.4, 5.4], [12.4, -13.0, 5.0]]; for (let i = 0; i < Math.min(3, Math.ceil(biss)); i++) { const [x, y, r] = H[i]; for (const [a, b, q] of [[x, y, r], [x - r * 0.55, y + r * 0.62, r * 0.55], [x - r * 0.75, y - r * 0.4, r * 0.5]]) { c.moveTo(a + q, b); c.arc(a, b, q, 0, 2 * PI, true); } } c.clip('evenodd'); }
  const br = BROT.map(([x, y]) => [8.6 + (x - 8.6) * 1.22, -0.6 + (y + 0.6) * 1.26]); c.save(); c.translate(1.3, 1.8); flaeche(c, br, '#8a4a1c', w, { ecke: 0.9 }); c.restore();
  flaeche(c, br, '#b5682a', w, { ecke: 0.9 }); const k = (q) => br.map(([x, y]) => [8.6 + (x - 8.6) * q, -0.6 + (y + 0.6) * q]); flaeche(c, k(0.87), '#f9e3b4', 0.15, { ecke: 0.9 }); c.translate(2.0, -0.1); c.scale(0.8, 0.8);
  flaeche(c, [[1.2, -6.2], [8, -8.3], [16.4, -6.6], [17.8, 0.5], [16.6, 6.4], [15.4, 6.0], [14.5, 11.2], [12.9, 11.0], [12.2, 7.0], [7.4, 7.2], [6.5, 9.6], [5.0, 9.4], [4.2, 6.8], [0.9, 6.0]], '#ffc61a', w * 0.85, { ecke: 0.35 }); linie(c, [[2.6, -5.0], [8, -6.8], [14.6, -5.5]], 0.8, '#ffe58a');
  for (const [x, y, r] of [[5, -2.2, 1.5], [11.4, -3.2, 1.9], [8.2, 2.6, 1.7], [13.8, 2.6, 1.3], [3.9, 3.2, 1.0]]) { kreis(c, x, y, r, '#d98c0c'); kreis(c, x + 0.25, y + 0.35, r * 0.72, '#f0a816'); }
  if (eis > 0) for (const [x, y, l] of [[3.2, 7.4, 5], [5.8, 9.0, 8], [9.4, 7.4, 6], [13.6, 10.8, 9], [16.0, 6.8, 5]]) { flaeche(c, [[x - 1.0, y - 0.6], [x + 1.0, y - 0.6], [x + 0.3, y + l * eis * 0.7], [x, y + l * eis]], '#d4f1ff', 0.42, { ecke: 0.2 }); linie(c, [[x - 0.35, y], [x - 0.1, y + l * eis * 0.6]], 0.35, '#ffffff'); }
  c.restore();
};
const BC = new Map();
export const brotgriff = (seite = 1, biss = 0, eis = 0, gross = 1.25) => { const k = [seite, Math.ceil(biss), Math.round(eis * 8), gross].join(); if (!BC.has(k)) BC.set(k, griff((c, z) => { c.scale(seite * gross, gross); brotbild(biss, eis)(c, z); }, { seite, kante: 6, dreh: -0.1, gross: 1.08, raum: 90 })); return BC.get(k); };
// ---------- Grillgabel: Holzgriff zwischen Daumen und Fingern, langer Stiel, zwei Zinken. Spitze oertlich [x, -62] ----------
export const GABEL = { x: 5.6, y: -62 };
export const gabelbild = (c, z) => { const w = z?.w ?? 0.7, st = (P, d, f) => { linie(c, P, d + 1.1, TUSCHE); linie(c, P, d, f); };
  st([[0, -6], [0, -44]], 1.5, '#c9d2de'); for (const s of [-1, 1]) st([[0, -43], [s * 2.7, -47], [s * 2.9, -53], [s * 2.5, -62]], 1.25, '#c9d2de'); linie(c, [[-0.3, -8], [-0.3, -43]], 0.45, '#ffffff');
  flaeche(c, [[-2.0, -9], [2.0, -9], [2.5, 2], [2.0, 15], [-2.0, 15], [-2.5, 2]], verlauf(c, -2.5, 0, 2.5, 0, [[0, '#d8823c'], [0.5, '#a8521c'], [1, '#7a3612']]), w, { ecke: 0.5 }); kreis(c, 0, 12.4, 0.8, TUSCHE); };
const GC = {}; export const gabelgriff = (seite = 1, gross = 1.15) => (GC[seite + '/' + gross] ??= griff((c, z) => { c.scale(gross, gross); c.translate(seite * 2.2, 0); gabelbild(c, z); }, { seite, kante: 3.4, dreh: 0, tief: 7.5, raum: 110 }));
// Weltpunkt der Gabelspitze nach f.zeige()
export const spitze = (f, k, seite = 1, gross = 1.15) => { const w = f.stand['w' + k] || 0, x = (seite * 3.4 + seite * 2.2 * gross) * 0.01, y = -62 * gross * 0.01, m = f.r / 0.3; return f.punkt(f.stand['h' + k][0] * f.r + (x * C(w) - y * S(w)) * m, f.stand['h' + k][1] * f.r - (x * S(w) + y * C(w)) * m, 0.02); };
// ---------- Horst im Stuhl am Ballonbuendel ----------
export class Flieger {
  constructor(scene, { look = HORST, marke = true, groesse = 1, farben = null } = {}) { this.T = new Traube({ marke, farben }); this.st = stuhl(); this.f = new Figur(look, { groesse, bodenschatten: false }); scene.add(this.T.g, this.st, this.f.g); this.looks = [look, look === HORST ? HORST_SOCKEN : look]; }
  // pose: Felder der Figur; frei: Hand, die auf der Armlehne liegt ('l'|'r'|null)
  zeige(bahn, t, cam, pose = {}, { frei = 'l', schrift = null, licht, socken = false, fuss = true, dick = 1, sitz = true, wind = 0 } = {}) {
    const L = bahn.lage(t), M = stuhlmatrix(L); this.M = M; this.st.matrixAutoUpdate = false; this.st.matrix.copy(M); this.st.matrixWorldNeedsUpdate = true; this.T.zeige(bahn, t, cam, { schrift, dick });
    if (!sitz) { this.f.g.visible = false; return this; }
    const r = L.r || 0, d = new V().subVectors(cam.position, new V(L.x, L.y, L.z)); d.y = 0; d.normalize(); const c = d.x * S(r) + d.z * C(r), s = d.x * C(r) - d.z * S(r), vorn = Math.max(0, c), dreh = -((L.kipp || 0) * c + (L.nick || 0) * s); this.vorn = c; this.seit = s;
    const lehne = (k) => { const sx = (k === 'r' ? 1 : -1) * (c >= 0 ? 1 : -1); return new V(sx * 0.3, 0.72, 0.16).applyMatrix4(M); }, sw = 0.05 * S(t * 2.3) + (L.schwing || 0), P = { haltung: 'sitzt', sitzhoehe: 0.45, nach: r - PI / 2, dreh, tiefe: 0.3 * vorn, bodenschatten: false, wind, ...pose };
    if (fuss && !pose.fuss && vorn > 0.5) P.fuss = { r: [0.17 + sw * 0.5, 0.05 + 0.02 * S(t * 2.3)], l: [-0.17 + sw * 0.5, 0.05 + 0.02 * S(t * 2.3 + 1.4)] };
    P.hand = { ...(frei && !pose.hand?.[frei] ? { [frei]: { ziel: lehne(frei), form: 'faust', vor: true } } : {}), ...(pose.hand || {}) };
    this.f.look = this.looks[socken ? 1 : 0]; this.f.g.visible = true; this.f.g.position.set(L.x, L.y, L.z); this.f.zeige({ licht, ...P }, cam, t); return this;
  }
}
// Brot in der Hand k: Ziel in Metern der Figur; seite: wohin das Brot zeigt (+1 rechts)
export const mitBrot = (k, ziel, { seite = k === 'r' ? 1 : -1, biss = 0, eis = 0, winkel = 0, ellbogen, vor = true, gross } = {}) => ({ haelt: { [k]: brotgriff(seite, biss, eis, gross) }, hand: { [k]: { ziel, winkel, vor, ellbogen } } });
export const wind = (t, k = 1) => k * (0.75 + 0.25 * S(t * 3.1) * C(t * 1.7));

// Volle Backen beim Kauen (Pose-Feld vorne), dazu knackende Eissplitter s Sekunden nach dem Biss
export const backen = (t, s = 9) => (c, St, L) => { const w = (L?.lw ?? 0.05) * 0.8, k = 0.5 + 0.5 * S(t * 12), x = St.kopf[0], y = -St.kopf[1]; c.save(); c.translate(x, y + 0.36); if (s > 0.34) for (const q of [-1, 1]) { const r = 0.27 + 0.05 * (q > 0 ? k : 1 - k); c.fillStyle = 'rgba(255,150,140,.55)'; c.beginPath(); c.ellipse(q * 0.5, 0.02, r * 0.9, r * 0.8, 0, 0, 7); c.fill(); c.strokeStyle = TUSCHE; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.ellipse(q * 0.5, 0, r, r * 0.95, 0, q > 0 ? -0.9 : PI - 0.9 + 0.55, q > 0 ? 1.25 : PI + 0.9 + 0.55); c.stroke(); }
  if (s >= 0 && s < 0.5) for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.28, d = 0.35 + 2.6 * s * (0.6 + 0.08 * ((i * 5) % 7)), px = 1.0 + C(a) * d, py = S(a) * d + 3.2 * s * s, g = 0.13 * (1 - s); c.save(); c.translate(px, py); c.rotate(i + s * 9); c.fillStyle = '#d4f1ff'; c.strokeStyle = TUSCHE; c.lineWidth = w * 0.6; c.beginPath(); c.moveTo(-g, g * 0.5); c.lineTo(0, -g); c.lineTo(g * 0.8, g * 0.7); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); };
// Brot, das auf dem Schoss liegt
export const schossbrot = (biss = 3) => { const t = canvasTex(320, 320, (c) => { c.clearRect(0, 0, 320, 320); c.translate(80, 165); c.scale(9.2, 9.2); brotbild(biss, 0.6)(c, { w: 0.8 }); }), m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3 })); m.userData.kind = 'noink'; m.renderOrder = 5; return m; };
// Zeitungsseite in der Fingerhand: haengt rechts von der Hand
const ZG = {}; export const zeitungsgriff = (bild) => (ZG.g ??= Object.assign(griff((c) => { c.save(); c.translate(-1, -4); c.fillStyle = TUSCHE; c.fillRect(-0.8, -0.8, 48.6, 60.4); c.drawImage(bild, 0, 0, 47, 58.8); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#d3c9ba'; c.fillRect(0, 0, 47, 58.8); c.restore(); }, { seite: 1, kante: 3.2, dreh: 0, tief: 7.5 }), { raum: 120 }));
