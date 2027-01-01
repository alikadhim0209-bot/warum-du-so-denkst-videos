// Requisiten im Tuschelinien-Stil: requisite(name, {..}) -> THREE.Group
// Regeln: Meter, y oben, Vorderseite zeigt nach +z, Ursprung unten in der Mitte (steht auf y=0).
// Bewegliche Teile: q.stelle({offen:0..1, ...}) setzt den Zustand direkt (kein Aufsummieren).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, glow, mesh, newId, canvasTex, rng } from './engine.js';

const V = THREE.Vector3, PI = Math.PI;
export const SCHRIFT = '"Libre Franklin", "Liberation Sans", sans-serif';
// ---------- Bausteine ----------
const kasten = (w, h, d, r = 0.012, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const walze = (ro, ru, h, n = 28, offen = false) => new THREE.CylinderGeometry(ro, ru, h, n, 1, offen);
const kugel = (r, n = 24) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
const drehteil = (P, n = 32) => new THREE.LatheGeometry(P.map((p) => new THREE.Vector2(...p)), n);
export const rohr = (P, r, n = 40, zu = false, k = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new V(...p)), zu, 'catmullrom', 0.5), n, r, k, zu);
const platte = (P, dicke, fase = 0.006, seg = 2) => {
  const s = P instanceof THREE.Shape ? P : new THREE.Shape(P.map((p) => new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, dicke - 2 * fase), bevelEnabled: fase > 0, bevelSize: fase, bevelThickness: fase, bevelSegments: seg, curveSegments: 20 }).translate(0, 0, fase);
};
const glanz = (c, o = {}) => mat(c, { roughness: 0.28, envMapIntensity: 1.1, ...o });
const metall = (c = 0xc9ced8, o = {}) => mat(c, { roughness: 0.32, metalness: 0.55, envMapIntensity: 1.6, ...o });
const GOLD = () => metall(0xffbe2e, { roughness: 0.24, metalness: 0.45, emissive: 0x5a3200, emissiveIntensity: 0.55 });
const auf = (g, geo, m, p = [0, 0, 0], r, o = {}) => { const x = mesh(geo, m, { p, r, ...o }); g.add(x); return x; };
const gruppe = (p = [0, 0, 0], r) => { const g = new THREE.Group(); g.position.set(...p); if (r) g.rotation.set(...r); return g; };
// Text auf durchsichtigem oder farbigem Grund
export function textTafel(zeilen, { w = 512, h = 256, grund = null, farbe = '#181420', gewicht = 900, rand, groesse, luft = 0.08, sperr = 0, mal } = {}) {
  const Z = Array.isArray(zeilen) ? zeilen : [zeilen];
  return canvasTex(w, h, (c) => {
    if (grund) { c.fillStyle = grund; c.fillRect(0, 0, w, h); }
    if (rand) { c.strokeStyle = rand; c.lineWidth = h * 0.035; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = farbe;
    const zh = (h * (1 - 2 * luft)) / Z.length;
    Z.forEach((z, i) => {
      const [t, k = 1] = Array.isArray(z) ? z : [z];
      let g = (groesse ?? zh * 0.86) * k; c.letterSpacing = sperr + 'px';
      c.font = `${gewicht} ${g}px ${SCHRIFT}`; const m = c.measureText(t).width, mx = w * (1 - 2 * luft); if (m > mx) { g *= mx / m; c.font = `${gewicht} ${g}px ${SCHRIFT}`; }
      c.fillText(t, w / 2, h * luft + zh * (i + 0.54));
    });
    mal?.(c, w, h);
  });
}
const flach = (w, h, tex, o = {}) => { const m = mesh(new THREE.PlaneGeometry(w, h), o.leucht ? new THREE.MeshBasicMaterial({ map: tex }) : mat(0xffffff, { map: tex, transparent: !!o.durch, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1 }), { cast: false, kind: o.durch ? undefined : 'noink' }); return m; };
const holzTex = (hell = '#c58a4a', dunkel = '#8c5a28', seed = 5) => canvasTex(512, 256, (c) => { const R = rng(seed); c.fillStyle = hell; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 46; i++) { c.strokeStyle = dunkel; c.globalAlpha = 0.12 + R() * 0.3; c.lineWidth = 1 + R() * 3; const y = R() * 256; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(170, y + (R() - 0.5) * 24, 340, y + (R() - 0.5) * 24, 512, y); c.stroke(); } });

// ---------- Geldscheine und Zettel (auch fuer die Schwaerme in effekte.js) ----------
const merk = new Map();
const einmal = (k, f) => { if (!merk.has(k)) merk.set(k, f()); return merk.get(k); };
export function scheinBild(c, x, y, w, h, { grund = '#55b955', dunkel = '#1c6a36', hell = '#a9e58f' } = {}) {
  c.save(); c.translate(x, y); c.scale(w / 256, h / 112);
  c.fillStyle = grund; c.fillRect(0, 0, 256, 112);
  c.strokeStyle = dunkel; c.lineWidth = 5; c.strokeRect(7, 7, 242, 98); c.lineWidth = 2; c.strokeRect(15, 15, 226, 82);
  c.globalAlpha = 0.55; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(20, 24 + i * 8); c.bezierCurveTo(60, 14 + i * 9, 80, 38 + i * 6, 96, 24 + i * 8); c.moveTo(236, 24 + i * 8); c.bezierCurveTo(196, 14 + i * 9, 176, 38 + i * 6, 160, 24 + i * 8); c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = hell; c.beginPath(); c.ellipse(128, 56, 34, 38, 0, 0, 7); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = dunkel; c.font = `900 56px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 128, 59);
  c.font = `900 25px ${SCHRIFT}`; for (const [a, b] of [[40, 27], [216, 27], [40, 87], [216, 87]]) { c.fillStyle = hell; c.fillRect(a - 25, b - 13, 50, 25); c.fillStyle = dunkel; c.fillText('100', a, b + 1); }
  c.restore();
}
export const scheinTex = () => einmal('schein', () => canvasTex(256, 112, (c) => scheinBild(c, 0, 0, 256, 112)));
// Buendel-Atlas: oben Deckblatt mit Banderole, Mitte lange Seite, unten kurze Seite
export const buendelTex = () => einmal('buendel', () => canvasTex(512, 512, (c) => {
  scheinBild(c, 0, 0, 512, 256, { grund: '#4fb464', dunkel: '#14603a', hell: '#9be08e' });
  const band = (y, h) => { c.fillStyle = '#f3f1ea'; c.fillRect(196, y, 120, h); c.fillStyle = 'rgba(140,140,170,.5)'; c.fillRect(196, y, 5, h); c.fillRect(311, y, 5, h); c.fillStyle = 'rgba(150,150,185,.28)'; c.fillRect(222, y, 6, h); c.fillRect(284, y, 6, h); };
  band(0, 256);
  c.fillStyle = '#1c7a5e'; c.fillRect(0, 256, 512, 256);
  const R = rng(9); for (let i = 0; i < 26; i++) { c.fillStyle = R() < 0.5 ? 'rgba(150,235,190,.34)' : 'rgba(4,40,48,.4)'; c.fillRect(0, 258 + i * 5 + R() * 3, 512, 1.6 + R()); c.fillRect(0, 390 + i * 5 + R() * 3, 512, 1.6 + R()); }
  c.fillStyle = '#0d4a44'; c.fillRect(0, 256, 512, 5); c.fillRect(0, 379, 512, 10); c.fillRect(0, 507, 512, 5);
  band(256, 128); c.fillStyle = 'rgba(120,130,190,.35)'; c.fillRect(196, 256, 120, 128);
}));
export function buendelGeo(l = 0.26, h = 0.055, b = 0.125, lagen = 1) {
  const g = new THREE.BoxGeometry(l, h * lagen, b), u = g.attributes.uv;
  // Seitenfolge: +x -x (kurz) +y -y (deck) +z -z (lang)
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, x = u.getX(k), y = u.getY(k); if (f < 2) u.setXY(k, x * 0.36, y * 0.25 * 0.98 + 0.002); else if (f < 4) u.setXY(k, x, 0.5 + y * 0.5); else u.setXY(k, x, 0.252 + y * 0.246); }
  return g;
}
export function zettelBild(c, w, h, { grund = '#fff2a8', kopf = '#c62f3a', titel = 'PARKING VIOLATION', betrag = '$ 45.00', seed = 1 } = {}) {
  const R = rng(seed); c.fillStyle = grund; c.fillRect(0, 0, w, h); c.fillStyle = kopf; c.fillRect(0, 0, w, h * 0.17);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let g = h * 0.095; c.font = `900 ${g}px ${SCHRIFT}`; const m = c.measureText(titel).width; if (m > w * 0.9) c.font = `900 ${(g * w * 0.9) / m}px ${SCHRIFT}`; c.fillText(titel, w / 2, h * 0.09);
  c.fillStyle = '#2a2536'; c.strokeStyle = '#2a2536'; c.lineWidth = w * 0.008;
  for (let i = 0; i < 6; i++) { const y = h * (0.25 + i * 0.085); c.globalAlpha = 0.75; c.fillRect(w * 0.08, y, w * (0.16 + R() * 0.1), h * 0.02); c.globalAlpha = 0.5; c.fillRect(w * 0.36, y + h * 0.018, w * 0.56, h * 0.006); c.globalAlpha = 0.9; c.beginPath(); let x = w * 0.38; c.moveTo(x, y + h * 0.008); while (x < w * (0.6 + R() * 0.28)) { x += w * 0.03; c.quadraticCurveTo(x - w * 0.02, y - h * 0.03 * R(), x, y + h * 0.01 * R()); } c.stroke(); } c.globalAlpha = 1;
  c.font = `900 ${h * 0.12}px ${SCHRIFT}`; c.fillStyle = kopf; c.fillText(betrag, w / 2, h * 0.84); c.lineWidth = w * 0.014; c.strokeStyle = kopf; c.strokeRect(w * 0.1, h * 0.765, w * 0.8, h * 0.155);
  for (let x = w * 0.08; x < w * 0.92; ) { const b = w * (0.006 + R() * 0.016); c.fillStyle = '#2a2536'; c.fillRect(x, h * 0.945, b, h * 0.035); x += b + w * (0.006 + R() * 0.012); }
}
export const zettelTex = (o = {}) => einmal('zettel' + JSON.stringify(o), () => canvasTex(256, 400, (c) => zettelBild(c, 256, 400, o)));

// Unregelmaessiges, leicht gebogenes Blatt (Breite entlang x, Hoehe entlang y)
export function blattGeo(w, h, bieg = 0.12, nx = 6, ny = 2) {
  const g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w; p.setZ(i, bieg * w * (Math.sin(x * PI * 1.6 + 0.5) * 0.5 + x * x)); }
  g.computeBoundingBox(); g.translate(0, 0, -g.boundingBox.min.z); g.computeVertexNormals(); return g;
}

// ---------- Die Modelle ----------
const M = {
  strafzettel({ farbe = '#fff2a8', kopf = '#c62f3a', titel = 'PARKING VIOLATION', betrag = '$ 45.00', bieg = 0.1, w = 0.16 }) {
    const g = gruppe(); auf(g, blattGeo(w, w * 1.56, bieg, 6, 8), mat(0xffffff, { map: zettelTex({ grund: farbe, kopf, titel, betrag }), side: THREE.DoubleSide, roughness: 0.9 }), [0, w * 0.78, 0]); return g;
  },
  geldschein({ bieg = 0.12, w = 0.3 }) { const g = gruppe(); auf(g, blattGeo(w, w * 0.44, bieg, 10, 2), mat(0xffffff, { map: scheinTex(), side: THREE.DoubleSide }), [0, w * 0.22, 0]); return g; },
  geldbuendel({ lagen = 1 }) { const g = gruppe(), o = newId(); for (let i = 0; i < lagen; i++) auf(g, buendelGeo(), mat(0xffffff, { map: buendelTex(), roughness: 0.8 }), [((i * 7) % 3) * 0.004 - 0.004, 0.0275 + i * 0.055, 0], [0, ((i * 5) % 3) * 0.03 - 0.03, 0]); return g; },
  // Schilder: form rechteck | tempo | stop | raute | holz | rund ; text = Zeile oder Liste, [zeile, groessenfaktor]
  schild({ text = 'SIGN', form = 'rechteck', w, h, farbe, schrift, rand, hoehe = 1.9, pfosten = true, klapp = 0 }) {
    const g = gruppe(), k = gruppe([0, pfosten ? hoehe : 0, 0]); g.add(k);
    const F = { rechteck: [0.75, 0.5, '#ffffff', '#1b1726', '#1b1726'], tempo: [0.61, 0.76, '#ffffff', '#15131c', '#15131c'], stop: [0.75, 0.75, '#d81e2c', '#ffffff', '#ffffff'], raute: [0.62, 0.62, '#ffc81f', '#15131c', '#15131c'], rund: [0.62, 0.62, '#ffffff', '#15131c', '#d81e2c'], holz: [1.3, 0.62, '#c58a4a', '#2c1a10', null] }[form];
    w ??= F[0]; h ??= F[1]; farbe ??= F[2]; schrift ??= F[3]; rand ??= F[4];
    const px = 512, py = Math.round((512 * h) / w), T = form === 'tempo' ? [['SPEED', 0.62], ['LIMIT', 0.62], [String(text), 1.7]] : text;
    const t = canvasTex(px, py, (c) => {
      if (form === 'holz') { const R = rng(7), n = Math.max(2, Math.round(py / 90)); for (let i = 0; i < n; i++) { const y = (i * py) / n; c.fillStyle = ['#c98f50', '#bd8142', '#c48a4c'][i % 3]; c.fillRect(0, y, px, py / n); for (let j = 0; j < 14; j++) { c.strokeStyle = `rgba(110,62,22,${0.12 + R() * 0.25})`; c.lineWidth = 1 + R() * 2.5; const a = y + (R() * py) / n; c.beginPath(); c.moveTo(0, a); c.bezierCurveTo(150, a + R() * 10 - 5, 350, a + R() * 10 - 5, px, a); c.stroke(); } c.fillStyle = 'rgba(50,24,10,.75)'; c.fillRect(0, y - 2, px, 4); } }
      else { c.fillStyle = farbe; c.fillRect(0, 0, px, py); }
      const cx = px / 2, cy = py / 2; c.lineWidth = px * 0.024; c.strokeStyle = rand || 'transparent';
      const eck = (r, n, a0) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * 2 * PI; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); };
      if (rand && (form === 'rechteck' || form === 'tempo')) { c.beginPath(); c.roundRect(px * 0.035, px * 0.035, px * 0.93, py - px * 0.07, px * 0.05); c.stroke(); }
      if (form === 'stop') { eck(px * 0.49, 8, PI / 8); c.stroke(); } if (form === 'raute') { eck(px * 0.46, 4, 0); c.stroke(); } if (form === 'rund') { c.lineWidth = px * 0.1; c.beginPath(); c.arc(cx, cy, px * 0.44, 0, 7); c.stroke(); }
      const Z = (Array.isArray(T) ? T : [T]).map((z) => (Array.isArray(z) ? z : [z, 1])), S = Z.reduce((a, z) => a + z[1], 0), eng = { stop: 0.78, raute: 0.62, rund: 0.6 }[form] ?? 0.86, inn = form === 'raute' ? 0.46 : form === 'stop' || form === 'rund' ? 0.55 : 0.84; let y = cy - (py * inn) / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = schrift;
      for (const [s, f] of Z) { const zh = (py * inn * f) / S; let q = zh * 0.98; c.font = `900 ${q}px ${SCHRIFT}`; const m = c.measureText(s).width; if (m > px * eng) { q *= (px * eng) / m; c.font = `900 ${q}px ${SCHRIFT}`; } c.fillText(s, cx, y + zh * 0.54); y += zh; }
    });
    const vorn = mat(0xffffff, { map: t, roughness: 0.6 }), hint = form === 'holz' ? mat(0x9a6430) : metall(0xaeb4c2);
    let s; const d = form === 'holz' ? 0.05 : 0.02;
    if (form === 'stop' || form === 'raute' || form === 'rund') {
      const n = { stop: 8, raute: 4, rund: 40 }[form], r = (form === 'stop' ? 0.541 : form === 'raute' ? 0.7071 : 0.5) * w, c0 = new THREE.CylinderGeometry(r, r, d, n);
      c0.rotateX(PI / 2); if (form === 'stop') c0.rotateZ(PI / 8); if (form === 'raute') c0.rotateZ(PI / 4); if (form === 'raute') c0.rotateZ(PI / 4);
      const sc = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (form === 'stop' ? PI / 8 : 0) + (i / n) * 2 * PI; sc[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      const f = new THREE.ShapeGeometry(sc); const p = f.attributes.position, u = f.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (form === 'raute' ? w * 1.42 : w) + 0.5, p.getY(i) / (form === 'raute' ? w * 1.42 : w) + 0.5);
      s = platteZu(sc, d, hint); const v = mesh(f, vorn, { p: [0, 0, d / 2 + 0.002], cast: false, kind: 'noink' }); s.add(v); s.position.y = pfosten ? 0 : r;
    } else { s = mesh(kasten(w, h, d, form === 'holz' ? 0.012 : 0.006), hint); const v = flach(w * 0.992, h * 0.985, t); v.material = vorn; v.position.z = d / 2 + 0.002; s.add(v); s.position.y = pfosten ? 0 : h / 2; }
    k.add(s);
    if (pfosten) { const m = form === 'holz' ? mat(0x8a5a2c) : metall(0x9aa2b2); if (form === 'holz') for (const x of [-0.38, 0.38]) auf(g, kasten(0.08, hoehe + h * 0.42, 0.06), m, [x * w, (hoehe + h * 0.42) / 2, -0.055]); else auf(g, kasten(0.05, hoehe + h * 0.4, 0.03, 0.005), m, [0, (hoehe + h * 0.4) / 2, -0.028]); }
    if (form !== 'holz') for (const y of [-0.36, 0.36]) auf(s, walze(0.012, 0.012, 0.012, 10), metall(0x777f90), [0, y * h, d / 2 + 0.005], [PI / 2, 0, 0]);
    g.stelle = ({ klapp = 0, wackel = 0 }) => { k.rotation.set(0, 0, wackel); k.rotation.x = klapp * PI * 0.5; }; g.stelle({ klapp }); return g;
  },
  klappstuhl({ farbe = 0x2f7f5c, streifen = 0xf4f0e2, geklappt = 0 }) {
    const g = gruppe(), al = metall(0xd4d9e4), st = canvasTex(256, 256, (c) => { c.fillStyle = '#' + new THREE.Color(farbe).getHexString(); c.fillRect(0, 0, 256, 256); c.fillStyle = '#' + new THREE.Color(streifen).getHexString(); for (let i = 0; i < 4; i++) c.fillRect(22 + i * 64, 0, 20, 256); c.fillStyle = 'rgba(20,20,50,.22)'; for (let i = 0; i < 6; i++) c.fillRect(0, 34 + i * 43, 256, 5); }), tuch = mat(0xffffff, { map: st, side: THREE.DoubleSide });
    const a = gruppe([0, 0.24, 0]), b = gruppe([0, 0.24, 0]); g.add(a, b);
    const buegel = (G, P) => auf(G, rohr(P, 0.0125, 60), al), B = 0.25;
    // Rahmen A: hintere Fuesse -> Sitzvorderkante; Rahmen B: vordere Fuesse -> Lehne oben (z nach vorn)
    buegel(a, [[-B, -0.24, 0], [-B, 0, 0], [-B, 0.24, 0], [-B * 0.9, 0.27, 0], [B * 0.9, 0.27, 0], [B, 0.24, 0], [B, 0, 0], [B, -0.24, 0]]);
    buegel(b, [[-B - 0.03, -0.24, 0], [-B - 0.03, 0, 0], [-B - 0.03, 0.62, 0], [-B * 0.9, 0.66, 0], [B * 0.9, 0.66, 0], [B + 0.03, 0.62, 0], [B + 0.03, 0, 0], [B + 0.03, -0.24, 0]]);
    const sitz = auf(g, kasten(2 * B - 0.02, 0.018, 0.44, 0.008), tuch, [0, 0.44, 0.02]), lehne = auf(b, kasten(2 * B + 0.02, 0.3, 0.018, 0.008), tuch, [0, 0.47, 0.004]);
    for (const x of [-1, 1]) { auf(g, kugel(0.018, 12), metall(0x8b93a5), [x * (B + 0.015), 0.24, 0]); auf(b, kasten(0.045, 0.022, 0.32, 0.008), mat(0x2b2a33), [x * (B + 0.03), 0.38, 0.16]); }
    g.stelle = ({ geklappt = 0 }) => { const w = 0.62 * (1 - geklappt) + 0.03; a.rotation.x = w; b.rotation.x = -w * 0.62; sitz.rotation.x = -geklappt * 1.45; sitz.position.set(0, 0.44 - geklappt * 0.1, 0.02 + geklappt * 0.02); for (const c of b.children) if (c.geometry.parameters === undefined || c.position.z > 0.1) c.rotation.x = c.position.z > 0.1 ? (w * 0.62) : c.rotation.x; };
    g.stelle({ geklappt }); return g;
  },
  // art: kasten (Blitzer im Metallkasten) | foto (alte Balgenkamera)
  stativkamera({ art = 'kasten', farbe = 0x596273, hoehe = 1.25, blitz = 0 }) {
    const g = gruppe(), bein = metall(0x3c414e), K = gruppe([0, hoehe, 0]); g.add(K);
    for (let i = 0; i < 3; i++) { const w = (i / 3) * 2 * PI + PI / 6, u = new V(Math.cos(w) * 0.42, 0, Math.sin(w) * 0.42), o = new V(Math.cos(w) * 0.05, hoehe - 0.06, Math.sin(w) * 0.05), m = u.clone().lerp(o, 0.52); auf(g, rohr([u.toArray(), m.toArray()], 0.012, 2), metall(0xb9bfcc)); auf(g, rohr([m.toArray(), o.toArray()], 0.02, 2), bein); auf(g, kugel(0.026, 12), mat(0x1d1c24), m.toArray()); auf(g, kugel(0.024, 12), mat(0x1d1c24), u.toArray()); }
    auf(g, walze(0.075, 0.06, 0.07), bein, [0, hoehe - 0.05, 0]); auf(g, walze(0.018, 0.018, 0.4), metall(0xb9bfcc), [0, hoehe - 0.25, 0]);
    let scheibe; const linse = (z, y, r) => { auf(K, walze(r * 1.25, r * 1.3, 0.07), mat(0x20202a, { roughness: 0.4 }), [0, y, z], [PI / 2, 0, 0]); auf(K, new THREE.TorusGeometry(r * 1.12, r * 0.13, 10, 32), metall(0xcfd5e2), [0, y, z + 0.036]); auf(K, kugel(r, 24), glanz(0x16263f, { roughness: 0.08, envMapIntensity: 2.4 }), [0, y, z - r * 0.35]); auf(K, kugel(r * 0.16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-r * 0.38, y + r * 0.4, z + r * 0.36], null, { kind: 'noink', cast: false }); };
    if (art === 'kasten') {
      auf(K, kasten(0.44, 0.52, 0.34, 0.025), mat(farbe, { roughness: 0.55, metalness: 0.2 }), [0, 0.26, 0]); auf(K, kasten(0.5, 0.045, 0.42, 0.014), mat(farbe, { roughness: 0.55 }), [0, 0.54, 0.015]);
      auf(K, kasten(0.37, 0.2, 0.02, 0.012), mat(0x23232c), [0, 0.15, 0.172]); linse(0.2, 0.15, 0.062);
      auf(K, kasten(0.36, 0.17, 0.05, 0.016), metall(0xc5cbd8), [0, 0.39, 0.175]); scheibe = auf(K, kasten(0.31, 0.12, 0.012, 0.008), mat(0xe9eef6, { roughness: 0.2 }), [0, 0.39, 0.202]);
      auf(K, kugel(0.012, 10), glow(0xff2818, 2.6), [0.15, 0.225, 0.186]); for (const x of [-1, 1]) for (const y of [0.05, 0.47]) auf(K, walze(0.009, 0.009, 0.01, 8), metall(), [x * 0.195, y, 0.172], [PI / 2, 0, 0]);
      auf(K, kasten(0.03, 0.1, 0.09, 0.008), metall(0x8d95a6), [0.235, 0.3, 0]); for (let i = 0; i < 4; i++) auf(K, kasten(0.008, 0.01, 0.16, 0.003), mat(0x20202a), [-0.222, 0.32 + i * 0.03, 0]);
    } else {
      const holz = mat(0xffffff, { map: holzTex('#a4612c', '#5d2f10') }); auf(K, kasten(0.3, 0.3, 0.1, 0.012), holz, [0, 0.16, -0.1]); for (let i = 0; i < 6; i++) auf(K, kasten(0.27 - i * 0.022, 0.27 - i * 0.022, 0.03, 0.01), mat(i % 2 ? 0x1c1b24 : 0x2e2c38), [0, 0.16, -0.045 + i * 0.03]);
      auf(K, kasten(0.2, 0.2, 0.03, 0.01), holz, [0, 0.16, 0.13]); linse(0.17, 0.16, 0.05); auf(K, kasten(0.05, 0.03, 0.36, 0.008), GOLD(), [0, 0.012, 0.03]);
      auf(K, rohr([[0.13, 0.28, -0.1], [0.2, 0.36, -0.08], [0.22, 0.46, -0.04]], 0.012, 12), metall()); auf(K, drehteil([[0.012, 0], [0.05, 0.012], [0.105, 0.05], [0.125, 0.085]], 32), metall(0xe4e8f0, { side: THREE.DoubleSide }), [0.22, 0.5, -0.04], [PI / 2, 0, 0]); scheibe = auf(K, kugel(0.045, 20), mat(0xf4f6ff, { roughness: 0.2 }), [0.22, 0.5, 0.0]);
    }
    const licht = new THREE.PointLight(0xeaf2ff, 0, 12, 1.4); licht.position.copy(scheibe.position).add(new V(0, 0, 0.3)); K.add(licht); scheibe.material.emissive = new THREE.Color(0xf2f6ff);
    g.stelle = ({ blitz = 0 }) => { scheibe.material.emissiveIntensity = blitz * 9; licht.intensity = blitz * 60; }; g.stelle({ blitz }); g.blitzOrt = scheibe; return g;
  },
  schlauch({ punkte = [[-1, 0.03, 0], [0, 0.03, 0.05], [1, 0.03, 0]], radius = 0.03, farbe = 0x17161d, kupplung = false }) {
    const g = gruppe(), n = Math.max(24, punkte.length * 14); auf(g, rohr(punkte, radius, n, false, 10), mat(farbe, { roughness: 0.55 }));
    if (kupplung) for (const [p, q] of [[punkte[0], punkte[1]], [punkte.at(-1), punkte.at(-2)]]) { const a = new V(...p), d = new V(...q).sub(a).normalize(), m = auf(g, walze(radius * 1.45, radius * 1.45, radius * 3), GOLD(), p); m.quaternion.setFromUnitVectors(new V(0, 1, 0), d); }
    return g;
  },
  verkaufstisch({ text = null, w = 1.7, h = 0.78, t = 0.7, farbe = 0xf4f1ea, tuch = null, dach = false, streifen = 0xe2323a }) {
    const g = gruppe(), al = metall(0x9da5b5);
    auf(g, kasten(w, 0.045, t, 0.014), mat(farbe, { roughness: 0.5 }), [0, h - 0.022, 0]);
    for (const x of [-1, 1]) { auf(g, rohr([[x * w * 0.42, h - 0.05, -t * 0.38], [x * w * 0.36, 0, -t * 0.42]], 0.014, 2), al); auf(g, rohr([[x * w * 0.42, h - 0.05, t * 0.38], [x * w * 0.36, 0, t * 0.42]], 0.014, 2), al); auf(g, rohr([[x * w * 0.385, 0.3, -t * 0.4], [x * w * 0.385, 0.3, t * 0.4]], 0.011, 2), al); }
    if (tuch != null || text) { const T = textTafel(text || '', { w: 1024, h: Math.round((1024 * 0.42) / w), grund: '#' + new THREE.Color(tuch ?? 0xffd21f).getHexString(), farbe: '#1a1522', rand: '#1a1522' }); auf(g, kasten(w + 0.02, 0.44, 0.012, 0.005), mat(tuch ?? 0xffd21f), [0, h - 0.22, t / 2 + 0.012]); const f = flach(w - 0.01, 0.42, T); f.position.set(0, h - 0.22, t / 2 + 0.02); g.add(f); auf(g, kasten(w + 0.02, 0.012, t + 0.03, 0.005), mat(tuch ?? 0xffd21f), [0, h + 0.004, 0]); }
    if (dach) { const c1 = '#' + new THREE.Color(streifen).getHexString(), s = canvasTex(512, 128, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fdfaf2' : c1; c.fillRect(i * 64, 0, 64, 128); } }), m = mat(0xffffff, { map: s, side: THREE.DoubleSide }); for (const x of [-1, 1]) { auf(g, walze(0.018, 0.018, 1.25, 10), al, [x * w * 0.47, h + 0.6, t * 0.3]); auf(g, walze(0.018, 0.018, 1.5, 10), al, [x * w * 0.47, h + 0.72, -t * 0.4]); } auf(g, kasten(w * 1.12, 0.02, t * 1.35, 0.006), m, [0, h + 1.36, 0.02], [0.24, 0, 0]); for (let i = 0; i < 8; i++) auf(g, new THREE.CircleGeometry((w * 1.12) / 16, 14, PI, PI), mat(i % 2 ? 0xfdfaf2 : streifen, { side: THREE.DoubleSide }), [(-3.5 + i) * (w * 1.12) / 8, h + 1.25, t * 0.68]); }
    return g;
  },
  blumentopf({ blume = 0xff4d7e, art = 'blume' }) {
    const g = gruppe(), ton = mat(0xcf6a3c, { roughness: 0.75 }); auf(g, drehteil([[0, 0], [0.095, 0], [0.13, 0.19], [0.15, 0.19], [0.155, 0.245], [0.135, 0.248], [0.13, 0.215], [0, 0.215]], 36), ton); auf(g, walze(0.13, 0.13, 0.02), mat(0x4a2c1c), [0, 0.21, 0]);
    const gr = mat(0x2f9a3a, { side: THREE.DoubleSide }), R = rng(4);
    if (art === 'busch') { for (let i = 0; i < 16; i++) { const a = R() * 7, r = 0.06 + R() * 0.12; auf(g, new THREE.IcosahedronGeometry(0.07 + R() * 0.05, 1), mat(i % 3 ? 0x2f9a3a : 0x57bf45), [Math.cos(a) * r, 0.3 + R() * 0.2, Math.sin(a) * r]); } return g; }
    for (const [x, z, h, c] of [[0, 0, 0.42, blume], [-0.07, 0.03, 0.3, 0xffd12e], [0.075, -0.02, 0.33, 0xffffff]]) {
      auf(g, rohr([[x * 0.3, 0.2, z * 0.3], [x * 0.7, 0.2 + h * 0.5, z], [x * 1.4, 0.2 + h, z * 1.5]], 0.009, 14), gr); const K = gruppe([x * 1.4, 0.2 + h, z * 1.5 + 0.01], [0.25, x * 2, 0]); g.add(K); const o = newId();
      for (let i = 0; i < 7; i++) { const w = (i / 7) * 2 * PI, b = auf(K, kugel(0.04, 14), mat(c), [Math.cos(w) * 0.052, Math.sin(w) * 0.052, 0]); b.scale.set(1.05, 0.72, 0.3); b.rotation.z = w; } auf(K, kugel(0.034, 16), mat(c === 0xffd12e ? 0x7a4316 : 0xffc21a), [0, 0, 0.012]).scale.z = 0.6;
      for (const s of [-1, 1]) { const b = auf(g, kugel(0.07, 14), gr, [x * 0.8 + s * 0.055, 0.24 + h * 0.4, z], [0, 0, s * 0.7]); b.scale.set(1, 0.36, 0.12); } }
    return g;
  },
  // art: pie | torte ; text aus Teig bzw. Zuckerguss
  kuchen({ art = 'pie', text = null, r = 0.19, biss = 0 }) {
    const g = gruppe(), kr = mat(0xe0953a, { roughness: 0.7 }), hell = mat(0xf3b65a, { roughness: 0.7 });
    if (art === 'torte') { for (const [y, q, c] of [[0.05, 1, 0xfff4e4], [0.15, 0.72, 0xffb3c7]]) { auf(g, walze(r * q, r * q, 0.1, 44), mat(c), [0, y + 0.012, 0]); for (let i = 0; i < 18 * q; i++) { const w = (i / Math.floor(18 * q)) * 2 * PI; auf(g, kugel(0.02, 12), mat(0xffffff), [Math.cos(w) * r * q * 0.94, y + 0.066, Math.sin(w) * r * q * 0.94]); } } auf(g, walze(r * 1.25, r * 1.2, 0.012, 44), mat(0xf2f4fa), [0, 0.006, 0]); auf(g, kugel(0.03, 16), glanz(0xe0202c), [0, 0.235, 0]); return g; }
    auf(g, drehteil([[0, 0], [r * 0.8, 0], [r * 1.02, r * 0.3], [r * 1.12, r * 0.31], [r * 1.12, r * 0.34], [r * 0.98, r * 0.34], [r * 0.78, 0.012], [0, 0.012]], 44), metall(0xc3cbdb)); auf(g, walze(r * 0.98, r * 0.9, r * 0.1, 44), mat(0xb0202e, { roughness: 0.35 }), [0, r * 0.3, 0]);
    for (let i = 0; i < 26; i++) { const w = (i / 26) * 2 * PI, k = auf(g, kugel(r * 0.13, 12), i % 2 ? kr : hell, [Math.cos(w) * r, r * 0.37, Math.sin(w) * r], [0, -w, 0]); k.scale.set(1, 0.75, 1.1); }
    if (text) { const d = mesh(drehteil([[0, r * 0.52], [r * 0.5, r * 0.48], [r * 0.95, r * 0.36]], 44), hell); d.geometry.scale(1, 1, 1); g.add(d); const T = textTafel(text, { w: 512, h: 512, farbe: '#8a4a12', groesse: 512 * (Array.isArray(text) ? 0.27 : 0.3), luft: 0.14 }); const f = flach(r * 1.5, r * 1.5, T, { durch: true }); f.rotation.x = -PI / 2; f.position.y = r * 0.53; g.add(f); }
    else for (const q of [0, 1]) for (let i = -2; i <= 2; i++) { const x = i * r * 0.36, l = 2 * Math.sqrt(Math.max(0.01, r * r * 0.95 - x * x)), b = auf(g, kasten(r * 0.17, r * 0.06, l, r * 0.025), q ? hell : kr, q ? [0, r * 0.4, x] : [x, r * 0.37, 0], q ? [0, PI / 2, 0] : null); }
    return g;
  },
  kaffeetasse({ farbe = 0xf6f3ec, streifen = 0xd8323c, voll = 0.86, text = null, neig = 0 }) {
    const g = gruppe(), k = mat(farbe, { roughness: 0.35, side: THREE.DoubleSide }), o = newId(); auf(g, drehteil([[0, 0.004], [0.034, 0], [0.041, 0.008], [0.043, 0.1], [0.0405, 0.102], [0.038, 0.1], [0.036, 0.012], [0, 0.01]], 36), k, null ?? [0, 0, 0]);
    auf(g, drehteil([[0.0426, 0.052], [0.0436, 0.052], [0.0438, 0.066], [0.0428, 0.066]], 36), mat(streifen)); auf(g, new THREE.TorusGeometry(0.026, 0.0065, 10, 24, PI * 1.15), k, [0.043, 0.052, 0], [0, 0, -PI * 0.575]);
    const s = auf(g, new THREE.CircleGeometry(0.0375, 32), mat(0x4a2410, { roughness: 0.15, envMapIntensity: 1.4 }), [0, 0.1 * voll, 0], [-PI / 2, 0, 0]); if (text) { const f = flach(0.05, 0.028, textTafel(text, { w: 256, h: 144 }), { durch: true }); f.position.set(0, 0.032, 0.0437); g.add(f); }
    g.stelle = ({ neig = 0, voll = 0.86 }) => { s.rotation.set(-PI / 2, neig, 0); s.position.y = 0.1 * voll; s.scale.x = 1 / Math.cos(neig); }; g.stelle({ neig, voll }); return g;
  },
  // art: flach | roehre ; bild: Textur, 'test', 'aus' ; schleife: true
  fernseher({ art = 'flach', w = 1.1, bild = 'test', schleife = false }) {
    const g = gruppe(), T = bild?.isTexture ? bild : bild === 'aus' ? null : canvasTex(512, 288, (c) => { const F = ['#e8e8ee', '#f0d21c', '#22c4cf', '#2fb53a', '#c93cc0', '#d7282f', '#2747c9']; F.forEach((f, i) => { c.fillStyle = f; c.fillRect((i * 512) / 7, 0, 74, 200); c.fillStyle = F[6 - i]; c.fillRect((i * 512) / 7, 200, 74, 22); c.fillStyle = `hsl(0 0% ${i * 14}%)`; c.fillRect((i * 512) / 7, 222, 74, 66); }); }), sm = T ? new THREE.MeshBasicMaterial({ map: T, color: new THREE.Color(1.25, 1.25, 1.25) }) : glanz(0x10131c, { roughness: 0.1 });
    if (art === 'flach') { const h = w * 0.58; auf(g, kasten(w, h, 0.05, 0.014), mat(0x17161d, { roughness: 0.4 }), [0, h / 2 + 0.09, 0]); auf(g, new THREE.PlaneGeometry(w * 0.955, h * 0.91), sm, [0, h / 2 + 0.096, 0.0262], null, { cast: false, kind: 'noink' }); auf(g, kasten(w * 0.42, 0.018, 0.22, 0.008), mat(0x24232c, { roughness: 0.4 }), [0, 0.009, 0]); auf(g, kasten(0.09, 0.12, 0.03, 0.01), mat(0x24232c), [0, 0.06, -0.01]); auf(g, kasten(w * 0.6, h * 0.5, 0.05, 0.02), mat(0x24232c), [0, h * 0.42, -0.045]); if (schleife) g.add(schleifeBau(w * 0.34, [0, h + 0.09, 0.02], w, h)); }
    else { const h = w * 0.78, hz = mat(0xffffff, { map: holzTex('#a05a2a', '#5b2d10') }); auf(g, kasten(w, h, w * 0.55, 0.03), hz, [0, h / 2 + 0.1, 0]); auf(g, kasten(w * 0.72, h * 0.78, 0.03, 0.05, 4), mat(0x24222b), [-w * 0.1, h / 2 + 0.1, w * 0.275]); const s = kasten(w * 0.63, h * 0.66, 0.05, 0.06, 5), u = s.attributes.uv, p = s.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (w * 0.63) + 0.5, p.getY(i) / (h * 0.66) + 0.5); auf(g, s, sm, [-w * 0.1, h / 2 + 0.1, w * 0.282], null, { kind: 'noink' }); for (let i = 0; i < 2; i++) auf(g, walze(0.045 * w, 0.05 * w, 0.03), GOLD(), [w * 0.375, h * (0.78 - i * 0.18) + 0.1, w * 0.285], [PI / 2, 0, 0]); for (let i = 0; i < 6; i++) auf(g, kasten(w * 0.13, 0.012, 0.012, 0.004), mat(0x2a1a10), [w * 0.375, 0.1 + h * (0.16 + i * 0.06), w * 0.277]); for (const x of [-1, 1]) { auf(g, rohr([[0, h + 0.1, 0], [x * w * 0.36, h + 0.1 + w * 0.45, 0]], 0.007, 2), metall()); auf(g, kugel(0.016, 10), metall(), [x * w * 0.36, h + 0.1 + w * 0.45, 0]); for (const z of [-1, 1]) auf(g, walze(0.022, 0.014, 0.12, 12), mat(0x5b2d10), [x * w * 0.4, 0.055, z * w * 0.2], [z * 0.12, 0, -x * -0.12]); } auf(g, kugel(0.05 * w, 16), mat(0x24222b), [0, h + 0.1, 0]).scale.y = 0.5; if (schleife) g.add(schleifeBau(w * 0.34, [0, h + 0.12, 0.1], w, h)); }
    return g;
  },
  // Konzertfluegel, Tasten vorn (+z). mass:0.12 ergibt den Spielzeugfluegel
  klavierfluegel({ farbe = 0x15141c, deckel = 1 }) {
    const g = gruppe(), lack = glanz(farbe, { roughness: 0.14, envMapIntensity: 1.8 }), B = 0.75, L = 1.75, s = new THREE.Shape();
    // Umriss von oben: x = Breite, y = Laenge nach hinten
    s.moveTo(-B, 0); s.lineTo(B, 0); s.lineTo(B, 0.55); s.bezierCurveTo(B, 1.0, 0.28, 0.9, 0.22, 1.35); s.bezierCurveTo(0.18, 1.75, -0.2, L, -0.42, L); s.bezierCurveTo(-0.7, L, -B, 1.55, -B, 1.3); s.lineTo(-B, 0);
    const lieg = (geo) => geo.rotateX(-PI / 2); // Umriss-y zeigt danach nach -z
    auf(g, lieg(platte(s, 0.3, 0.012)), lack, [0, 0.62, 0.45]); const innen = new THREE.ShapeGeometry(s, 24); innen.scale(0.93, 0.93, 1); auf(g, lieg(innen), GOLD(), [0, 0.923, 0.42], null, { cast: false });
    for (let i = 0; i < 11; i++) auf(g, kasten(0.006, 0.006, 1.25 - Math.abs(i - 3) * 0.09, 0.002), metall(0xf0e0b0), [-0.6 + i * 0.075, 0.932, -0.32 + Math.abs(i - 3) * 0.03], null, { kind: 'noink', cast: false });
    const D = gruppe([-B, 0.93, 0.45]); g.add(D); const dg = lieg(platte(s, 0.024, 0.006)).translate(B, 0, 0); auf(D, dg, lack); const st = auf(g, rohr([[B * 0.86, 0.93, -0.05], [B * 0.86 - 0.02, 1.62, -0.08]], 0.011, 2), lack);
    auf(g, kasten(2 * B, 0.12, 0.26, 0.012), lack, [0, 0.68, 0.56]); auf(g, kasten(2 * B - 0.18, 0.13, 0.03, 0.008), lack, [0, 0.86, 0.46]); for (const x of [-1, 1]) auf(g, kasten(0.09, 0.16, 0.26, 0.02), lack, [x * (B - 0.045), 0.8, 0.56]);
    const t = canvasTex(1024, 96, (c) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 1024, 96); for (let i = 0; i < 36; i++) { c.fillStyle = '#4b4658'; c.fillRect(i * 28.44, 0, 2.4, 96); if (![2, 6].includes(i % 7)) { c.fillStyle = '#121018'; c.fillRect(i * 28.44 + 20, 0, 17, 58); } } }); auf(g, kasten(2 * B - 0.2, 0.03, 0.17, 0.006), mat(0xfffdf4), [0, 0.755, 0.585]); const f = flach(2 * B - 0.2, 0.17, t); f.rotation.x = -PI / 2; f.position.set(0, 0.772, 0.585); g.add(f);
    const N = auf(g, kasten(0.75, 0.32, 0.015, 0.006), lack, [0, 1.06, 0.3], [-0.28, 0, 0]);
    for (const [x, z] of [[-B + 0.12, 0.42], [B - 0.12, 0.42], [-0.42, -0.95]]) { auf(g, walze(0.06, 0.035, 0.56, 20), lack, [x, 0.34, z]); auf(g, walze(0.05, 0.05, 0.03), GOLD(), [x, 0.07, z]); auf(g, kugel(0.035, 14), GOLD(), [x, 0.035, z]); }
    auf(g, kasten(0.2, 0.5, 0.05, 0.015), lack, [0, 0.36, 0.3]); for (const x of [-0.06, 0, 0.06]) auf(g, kasten(0.03, 0.012, 0.13, 0.005), GOLD(), [x, 0.1, 0.37]);
    g.stelle = ({ deckel = 1 }) => { D.rotation.z = deckel * 0.62; st.visible = deckel > 0.6; N.visible = deckel > 0.2; }; g.stelle({ deckel }); return g;
  },
  golduhr({ zeit = 10.17 }) { const g = gruppe([0, 0, 0]); uhrBau(g, zeit); return g; },
  uhrschachtel({ offen = 1, zeit = 10.17 }) {
    const g = gruppe(), l = mat(0x7a1626, { roughness: 0.5 }), W = 0.17; auf(g, kasten(W, 0.07, W, 0.01), l, [0, 0.035, 0]); auf(g, kasten(W * 0.9, 0.012, W * 0.9, 0.004), mat(0xf5ecd8), [0, 0.068, 0]); auf(g, kasten(W * 0.66, 0.05, W * 0.5, 0.022, 4), mat(0xfdf6e6), [0, 0.085, 0]);
    const u = gruppe([0, 0.118, 0.0], [-PI / 2 + 0.25, 0, 0]); u.scale.setScalar(0.82); uhrBau(u, zeit, true); g.add(u); const D = gruppe([0, 0.07, -W / 2]); g.add(D); auf(D, kasten(W, 0.035, W, 0.01), l, [0, 0.0175, W / 2]); auf(D, kasten(W * 0.9, 0.004, W * 0.9, 0.001), mat(0xf5ecd8), [0, 0, W / 2]); auf(D, kasten(0.03, 0.02, 0.008, 0.003), GOLD(), [0, 0.012, W + 0.003]); const k = flach(W * 0.5, W * 0.2, textTafel('GOLD', { w: 256, h: 100, farbe: '#d9a02a' }), { durch: true }); k.rotation.set(PI / 2, 0, 0); k.position.set(0, -0.0035, W / 2); D.add(k);
    g.stelle = ({ offen = 1 }) => { D.rotation.x = -offen * 1.85; u.visible = offen > 0.02; }; g.stelle({ offen }); return g;
  },
  // Geigenkasten: liegt, Griffseite vorn (+z), Hals nach +x. inhalt: 'kralle' | 'geige' | null
  geigenkasten({ offen = 0, inhalt = 'kralle', farbe = 0x2a2230 }) {
    const g = gruppe(), L = 0.8, s = new THREE.Shape(), aussen = mat(farbe, { roughness: 0.62 }), samt = mat(0xb01226, { roughness: 1, side: THREE.DoubleSide });
    s.moveTo(-0.4, 0); s.bezierCurveTo(-0.4, 0.15, -0.3, 0.155, -0.2, 0.15); s.bezierCurveTo(-0.08, 0.145, -0.06, 0.1, 0.02, 0.105); s.bezierCurveTo(0.12, 0.11, 0.18, 0.075, 0.36, 0.07); s.bezierCurveTo(0.4, 0.068, 0.41, 0.04, 0.41, 0); s.bezierCurveTo(0.41, -0.04, 0.4, -0.068, 0.36, -0.07); s.bezierCurveTo(0.18, -0.075, 0.12, -0.11, 0.02, -0.105); s.bezierCurveTo(-0.06, -0.1, -0.08, -0.145, -0.2, -0.15); s.bezierCurveTo(-0.3, -0.155, -0.4, -0.15, -0.4, 0);
    const P = s.getPoints(14), klein = P.map((p) => [p.x * 0.95, p.y * 0.9]), ring = () => { const q = new THREE.Shape(P); q.holes.push(new THREE.Path(klein.map((p) => new THREE.Vector2(...p)).reverse())); return q; }, lieg = (geo) => geo.rotateX(-PI / 2);
    auf(g, lieg(platte(new THREE.Shape(P), 0.02, 0.006)), aussen, [0, 0, 0]); auf(g, lieg(platte(ring(), 0.07, 0.004)), aussen, [0, 0.012, 0]); auf(g, lieg(new THREE.ShapeGeometry(new THREE.Shape(klein.map((p) => new THREE.Vector2(...p))), 1)), samt, [0, 0.04, 0], null, { cast: false });
    // Samtwulst
    auf(g, rohr(klein.filter((_, i) => i % 5 === 0).map((p) => [p[0] * 0.985, 0.076, -p[1] * 0.97]), 0.011, 90, true, 7), samt);
    const D = gruppe([0, 0.083, -0.15]); g.add(D); auf(D, lieg(platte(ring(), 0.045, 0.004)), aussen, [0, 0, 0.15]); auf(D, lieg(platte(new THREE.Shape(P), 0.02, 0.008)), aussen, [0, 0.04, 0.15]); auf(D, lieg(new THREE.ShapeGeometry(new THREE.Shape(klein.map((p) => new THREE.Vector2(...p))), 1)), samt, [0, 0.036, 0.15], null, { cast: false }); auf(D, rohr(klein.filter((_, i) => i % 5 === 0).map((p) => [p[0] * 0.985, 0.006, -p[1] * 0.97 + 0.15]), 0.009, 90, true, 7), samt);
    const V1 = []; for (const x of [-0.24, 0.27]) { const z = x < 0 ? 0.152 : 0.079; auf(g, kasten(0.045, 0.03, 0.012, 0.004), GOLD(), [x, 0.05, z]); const v = gruppe([x, 0.066, z + 0.004]); g.add(v); auf(v, kasten(0.032, 0.045, 0.008, 0.003), GOLD(), [0, 0.022, 0.003]); V1.push(v); }
    auf(g, rohr([[-0.07, 0.05, 0.12], [-0.06, 0.055, 0.17], [0.06, 0.055, 0.165], [0.07, 0.05, 0.115]], 0.011, 24), mat(0x17131c)); for (const x of [-0.24, 0.2]) auf(g, kasten(0.05, 0.02, 0.012, 0.004), GOLD(), [x, 0.083, x < 0 ? -0.152 : -0.085]);
    let I = null; if (inhalt === 'kralle') { I = requisite('parkkralle', { schloss: false }); I.scale.setScalar(0.5); I.rotation.set(-PI / 2, 0, PI / 2); I.position.set(-0.02, 0.085, 0.0); } else if (inhalt === 'geige') { I = requisite('geige'); I.rotation.set(-PI / 2, 0, -PI / 2); I.position.set(-0.33, 0.07, 0); } if (I) g.add(I);
    g.inhalt = I; g.stelle = ({ offen = 0, klick1 = offen > 0 ? 1 : 0, klick2 = offen > 0 ? 1 : 0 }) => { D.rotation.x = -offen * 1.8; V1[0].rotation.x = klick1 * 2.2; V1[1].rotation.x = klick2 * 2.2; if (I) I.visible = offen > 0.01; }; g.stelle({ offen }); return g;
  },
  geige() {
    const g = gruppe(), h = mat(0xb4571c, { roughness: 0.3, envMapIntensity: 1 }), s = new THREE.Shape(), dk = mat(0x1d1418, { roughness: 0.4 });
    s.moveTo(0, 0); s.bezierCurveTo(0.09, 0, 0.115, 0.06, 0.1, 0.1); s.bezierCurveTo(0.09, 0.13, 0.055, 0.13, 0.056, 0.17); s.bezierCurveTo(0.056, 0.2, 0.085, 0.21, 0.085, 0.26); s.bezierCurveTo(0.085, 0.31, 0.05, 0.34, 0, 0.34); s.bezierCurveTo(-0.05, 0.34, -0.085, 0.31, -0.085, 0.26); s.bezierCurveTo(-0.085, 0.21, -0.056, 0.2, -0.056, 0.17); s.bezierCurveTo(-0.055, 0.13, -0.09, 0.13, -0.1, 0.1); s.bezierCurveTo(-0.115, 0.06, -0.09, 0, 0, 0);
    auf(g, platte(s, 0.036, 0.007), h); auf(g, kasten(0.026, 0.36, 0.012, 0.005), dk, [0, 0.35, 0.046]); auf(g, kasten(0.022, 0.18, 0.02, 0.006), h, [0, 0.42, 0.028]); auf(g, walze(0.018, 0.018, 0.034), h, [0, 0.57, 0.03], [0, 0, PI / 2]); auf(g, kasten(0.03, 0.1, 0.006, 0.003), dk, [0, 0.06, 0.044]); auf(g, kasten(0.05, 0.022, 0.004, 0.002), mat(0xe9c98a), [0, 0.15, 0.05], [PI / 2, 0, 0]);
    for (const x of [-1, 1]) { auf(g, rohr([[x * 0.032, 0.12, 0.037], [x * 0.04, 0.15, 0.037], [x * 0.032, 0.18, 0.037]], 0.0032, 10), dk); for (const y of [0.53, 0.55]) auf(g, walze(0.004, 0.006, 0.04, 8), dk, [x * 0.024, y, 0.03], [0, 0, PI / 2]); } for (let i = 0; i < 4; i++) auf(g, kasten(0.0014, 0.44, 0.0014, 0.0004), metall(0xf2f2f2), [-0.009 + i * 0.006, 0.32, 0.055], null, { kind: 'noink', cast: false }); return g;
  },
  // Gelbe Parkkralle fuer Raeder mit ca. 0.33 m Halbmesser. Ursprung = Radnabe, Scheibe zeigt nach +z. zu: 0 offen .. 1 um den Reifen geschlossen
  parkkralle({ r = 0.34, breite = 0.24, zu = 1, schloss = true, farbe = 0xffc414 }) {
    const g = gruppe(), y = mat(farbe, { roughness: 0.42, envMapIntensity: 0.9 }), ro = mat(0xd9222c, { roughness: 0.45 }), st = metall(0x8e96a6); const S = gruppe([0, 0, breite / 2 + 0.05]); g.add(S);
    const t = canvasTex(512, 512, (c) => { c.fillStyle = '#ffc414'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#17141f'; c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 214, 0, 7); c.stroke(); c.fillStyle = '#d9222c'; c.beginPath(); c.arc(256, 256, 150, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(150, 226, 212, 60); });
    auf(S, walze(r * 0.62, r * 0.62, 0.022, 40), y, [0, 0, 0.03], [PI / 2, 0, 0]); auf(S, new THREE.CircleGeometry(r * 0.58, 40), mat(0xffffff, { map: t, roughness: 0.45 }), [0, 0, 0.0425], null, { kind: 'noink', cast: false });
    auf(S, kasten(r * 2.36, 0.085, 0.05, 0.012), y, [0, 0, -0.005]); auf(S, kasten(0.085, r * 1.3, 0.05, 0.012), y, [0, -r * 0.62, -0.012]);
    const A = [-1, 1].map((x) => { const a = gruppe([x * r * 1.1, 0, 0]); S.add(a); auf(a, kasten(0.075, 0.12, 0.09, 0.014), ro, [0, 0, 0]); auf(a, kasten(0.05, 0.1, breite + 0.13, 0.014), y, [x * 0.012, 0, -breite / 2 - 0.04]); auf(a, kasten(r * 0.62, 0.1, 0.045, 0.014), y, [-x * r * 0.24, 0, -breite - 0.1]); auf(a, kugel(0.03, 14), ro, [-x * r * 0.54, 0, -breite - 0.085]); return a; });
    const u = gruppe([0, -r * 1.16, 0]); S.add(u); auf(u, kasten(0.11, 0.045, breite + 0.12, 0.012), y, [0, 0.02, -breite / 2 - 0.03]); auf(u, kasten(0.1, r * 0.4, 0.04, 0.012), y, [0, r * 0.18, -breite - 0.08]);
    for (const x of [-0.7, 0.7]) auf(S, walze(0.017, 0.017, 0.014, 6), st, [x * r, 0, 0.026], [PI / 2, 0, 0]);
    const Sch = gruppe([r * 0.86, -0.075, 0.03]); S.add(Sch); auf(Sch, kasten(0.085, 0.075, 0.035, 0.01), GOLD(), [0, -0.05, 0]); const Bg = gruppe(); Sch.add(Bg); auf(Bg, new THREE.TorusGeometry(0.028, 0.0085, 10, 20, PI), st, [0, -0.012, 0]); auf(Sch, walze(0.009, 0.009, 0.005, 12), mat(0x1a1620), [0, -0.05, 0.0185], [PI / 2, 0, 0]);
    g.stelle = ({ zu = 1, schloss: s = zu > 0.98 ? 1 : 0 }) => { A.forEach((a, i) => { a.position.x = (i ? 1 : -1) * r * (1.1 + (1 - zu) * 0.22); a.rotation.y = (i ? 1 : -1) * (1 - zu) * 0.9; }); Bg.position.y = (1 - s) * 0.022; Sch.visible = schloss; }; g.stelle({ zu }); return g;
  },
  faxgeraet({ farbe = 0xe6dcc4, papier = 0, text = null }) {
    const g = gruppe(), b = mat(farbe, { roughness: 0.6 }), d = mat(0x3a3640, { roughness: 0.6 }); const s = new THREE.Shape([[-0.2, 0], [0.2, 0], [0.2, 0.07], [0.12, 0.1], [0.02, 0.16], [-0.2, 0.17]].map((p) => new THREE.Vector2(...p)));
    auf(g, platte(s, 0.46, 0.012).rotateY(-PI / 2).translate(0.23, 0, 0), b); // Profil: x -> z
    const pult = gruppe([0.075, 0.117, 0.09], [0.54, 0, 0]); g.add(pult); auf(pult, kasten(0.25, 0.012, 0.12, 0.004), d); for (let i = 0; i < 12; i++) auf(pult, kasten(0.026, 0.012, 0.018, 0.004), mat(0xfaf6ea), [-0.085 + (i % 3) * 0.034, 0.01, -0.038 + Math.floor(i / 3) * 0.025]);
    auf(pult, kasten(0.085, 0.006, 0.034, 0.002), glow(0x7dffa0, 1.15), [0.065, 0.007, -0.03], null, { kind: 'noink' }); auf(pult, kugel(0.007, 10), glow(0x3dff5a, 3), [0.036, 0.01, 0.012]); auf(pult, kugel(0.007, 10), glow(0xff4030, 1.4), [0.06, 0.01, 0.012]); auf(pult, kasten(0.05, 0.012, 0.026, 0.005), mat(0x36b552), [0.085, 0.01, 0.036]);
    const H = gruppe([-0.165, 0.165, 0.0]); g.add(H); auf(H, kasten(0.075, 0.02, 0.33, 0.008), d, [0, -0.01, 0]); auf(H, rohr([[0, 0.02, -0.13], [0, 0.045, -0.08], [0, 0.05, 0], [0, 0.045, 0.08], [0, 0.02, 0.13]], 0.02, 24, false, 12), b); for (const z of [-1, 1]) auf(H, walze(0.034, 0.03, 0.04, 20), b, [0, 0.018, z * 0.135]);
    const K = []; for (let i = 0; i <= 90; i++) K.push([-0.235 - 0.02 * Math.sin(i / 90 * PI) + Math.cos(i * 0.9) * 0.011, 0.14 - Math.sin((i / 90) * PI) * 0.1 + Math.sin(i * 0.9) * 0.011, 0.14 - (i / 90) * 0.2]); auf(g, rohr(K, 0.004, 260, false, 5), d);
    auf(g, kasten(0.27, 0.012, 0.02, 0.004), mat(0x17151c), [0.07, 0.165, -0.09]); auf(g, kasten(0.27, 0.01, 0.03, 0.003), mat(0x17151c), [0.07, 0.03, 0.197]);
    const T = canvasTex(256, 1024, (c) => { const R = rng(3); c.fillStyle = '#fdfbf2'; c.fillRect(0, 0, 256, 1024); c.fillStyle = '#37323f'; for (let i = 0; i < 40; i++) { c.fillRect(22, 24 + i * 25, 60 + R() * 50, 8); c.fillRect(160, 24 + i * 25, 40 + R() * 34, 8); } if (text && !text.isTexture) { const Z = [].concat(text); for (let k = 0; k < 2; k++) { const y = 200 + k * 512; c.fillStyle = '#fdfbf2'; c.fillRect(0, y - 70, 256, 90 + Z.length * 62); c.fillStyle = '#c0141f'; c.textAlign = 'center'; Z.forEach((z, j) => { let q = 60; do { c.font = `900 ${q}px ${SCHRIFT}`; q -= 2; } while (c.measureText(z).width > 228 && q > 12); c.fillText(z, 128, y + j * 62); }); } } }), bt = text?.isTexture ? text : T, pm = mat(0xffffff, { map: ((bt.wrapT = THREE.RepeatWrapping), bt), side: THREE.DoubleSide }), ein = auf(g, blattGeo(0.22, 0.26, 0, 2, 6), pm, [0.07, 0.27, -0.12], [-0.25, 0, 0]);
    // Papierbahn: kommt vorn heraus, faellt ueber die Kante und liegt auf dem Boden
    const pg = new THREE.PlaneGeometry(0.22, 1, 1, 60), bahn = auf(g, pg, pm, [0.07, 0, 0]); bahn.frustumCulled = false; g.stelle = ({ papier = 0, tiefe = 0.02, einzug = 0 }) => { bahn.visible = papier > 0.01; ein.position.y = 0.27 - einzug * 0.24; const p = pg.attributes.position, u = pg.attributes.uv; for (let i = 0; i <= 60; i++) { let s2 = (i / 60) * papier, y = 0.032, z = 0.2; const r0 = 0.05, fall = Math.max(0, 0.03 + tiefe - r0); if (s2 < 0.06) z += s2; else if (s2 < 0.06 + r0 * PI / 2) { const w = (s2 - 0.06) / r0; z += 0.06 + Math.sin(w) * r0; y -= (1 - Math.cos(w)) * r0; } else { s2 -= 0.06 + r0 * PI / 2; z += 0.06 + r0; y -= r0; if (tiefe > 0.03 && s2 < fall) y -= s2; else if (tiefe <= 0.03) { z += s2; y = 0.004; } else { s2 -= fall; y -= fall - 0.012 - Math.sin(s2 * 9) * 0.01 * Math.min(1, s2 * 3); z += s2; } } for (const j of [0, 1]) { p.setXYZ(i * 2 + j, j ? 0.11 : -0.11, y, z); u.setXY(i * 2 + j, j, papier - (i / 60) * papier); } } p.needsUpdate = u.needsUpdate = true; pg.computeVertexNormals(); };
    g.stelle({ papier }); return g;
  },
  megafon({ farbe = 0xffffff, rand = 0xe0282f }) {
    const g = gruppe(), K = gruppe([0, 0.2, 0], [PI / 2, 0, 0]), w = mat(farbe, { roughness: 0.4, side: THREE.DoubleSide }), r = mat(rand, { roughness: 0.4, side: THREE.DoubleSide }), d = mat(0x26242e); g.add(K);
    auf(K, drehteil([[0.035, -0.17], [0.04, -0.05], [0.065, 0.05], [0.105, 0.15], [0.118, 0.17]], 40), w); auf(K, drehteil([[0.116, 0.165], [0.126, 0.168], [0.128, 0.185], [0.112, 0.183], [0.06, 0.05]], 40), r); auf(K, drehteil([[0, -0.21], [0.04, -0.21], [0.045, -0.2], [0.045, -0.165], [0.03, -0.16]], 32), r); auf(K, drehteil([[0, 0.05], [0.02, 0.05], [0.03, 0.09], [0.034, 0.1], [0, 0.105]], 24), d);
    auf(g, kasten(0.034, 0.13, 0.045, 0.012), d, [0, 0.1, -0.04], [0.18, 0, 0]); auf(g, kasten(0.016, 0.03, 0.02, 0.005), r, [0, 0.13, -0.008]); return g;
  },
  // art: akten (orange-braun wie im Original) | muster (aufgeklappt mit Einsatz) | roll (Rollkoffer mit Anhaenger)
  koffer({ art = 'akten', farbe, offen = 0, griff = 1, anhaenger = null }) {
    const g = gruppe();
    if (art === 'roll') {
      const c = mat(farbe ?? 0x2c7fd0, { roughness: 0.4 }), W = 0.4, H = 0.56, T = 0.23, f = 0.05; auf(g, kasten(W, H, T, 0.04, 4), c, [0, H / 2 + f, 0]); for (let i = -2; i <= 2; i++) auf(g, kasten(0.03, H * 0.86, 0.016, 0.008), c, [i * 0.07, H / 2 + f, T / 2]); auf(g, kasten(W + 0.004, 0.012, T + 0.004, 0.004), mat(0x1c1b24), [0, H / 2 + f, 0]).rotation.x = 0; auf(g, kasten(W * 0.985, H * 0.985, 0.014, 0.03), mat(0x1c1b24), [0, H / 2 + f, 0]).scale.set(1.012, 1.01, 1);
      const G = gruppe([0, H + f, -T / 2 + 0.03]); g.add(G); const al = metall(0xb8bfcd); for (const x of [-1, 1]) { auf(G, walze(0.009, 0.009, 0.42, 8), al, [x * 0.09, 0.0, 0]); for (const z of [-1, 1]) auf(g, walze(0.028, 0.028, 0.03, 18), mat(0x1c1b24), [x * W * 0.4, 0.028, z * T * 0.34], [0, 0, PI / 2]); } auf(G, kasten(0.21, 0.032, 0.03, 0.01), mat(0x1c1b24), [0, 0.215, 0]); auf(g, rohr([[-0.07, H + f, 0.03], [-0.06, H + f + 0.03, 0.03], [0.06, H + f + 0.03, 0.03], [0.07, H + f, 0.03]], 0.011, 18), mat(0x1c1b24));
      if (anhaenger) { const a = gruppe([0.1, H + f + 0.015, 0.05], [0, 0, 0]); g.add(a); auf(a, rohr([[-0.04, 0.01, -0.02], [0, 0.0, 0.05], [0, -0.05, 0.08]], 0.004, 12), mat(0x1c1b24)); auf(a, kasten(0.075, 0.16, 0.006, 0.003), mat(0xffffff), [0, -0.13, 0.082]); const t = flach(0.072, 0.156, textTafel([[anhaenger, 1.4], ['AIRPORT', 0.6], ['|||| ||| ||', 0.8]], { w: 160, h: 340, grund: '#fff6d8' })); t.position.set(0, -0.13, 0.0862); a.add(t); }
      g.stelle = ({ griff = 1 }) => { G.position.y = H + f - 0.2 + griff * 0.2; }; g.stelle({ griff }); return g;
    }
    const W = art === 'muster' ? 0.6 : 0.44, H = art === 'muster' ? 0.42 : 0.3, T = art === 'muster' ? 0.16 : 0.11, le = mat(farbe ?? 0xd87322, { roughness: 0.5 }), dk = mat(new THREE.Color(farbe ?? 0xd87322).multiplyScalar(0.42), { roughness: 0.6 });
    // stehend gebaut: Rueckteil fest, Vorderteil klappt um die Unterkante nach vorn
    const B = gruppe(), D = gruppe(); g.add(B, D); auf(B, kasten(W, H, T * 0.48, 0.018, 3), le, [0, H / 2, -T * 0.25]); auf(D, kasten(W, H, T * 0.48, 0.018, 3), le, [0, H / 2, T * 0.25]); const fu = mat(0xf0dcb8); auf(B, kasten(W * 0.92, H * 0.88, 0.004, 0.002), fu, [0, H / 2, -0.004]); auf(D, kasten(W * 0.92, H * 0.88, 0.004, 0.002), fu, [0, H / 2, 0.004]);
    for (const x of [-1, 1]) for (const y of [0, 1]) { auf(B, kasten(0.055, 0.055, T * 0.52, 0.01), dk, [x * (W / 2 - 0.024), y ? H - 0.024 : 0.024, -T * 0.25]); auf(D, kasten(0.055, 0.055, T * 0.52, 0.01), dk, [x * (W / 2 - 0.024), y ? H - 0.024 : 0.024, T * 0.25]); }
    for (const x of [-1, 1]) { auf(D, kasten(0.05, 0.036, 0.012, 0.004), GOLD(), [x * W * 0.29, H - 0.05, T * 0.5]); auf(D, kasten(0.026, 0.03, 0.016, 0.004), GOLD(), [x * W * 0.29, H - 0.02, T * 0.5]); } auf(B, rohr([[-W * 0.14, H, -0.004], [-W * 0.12, H + 0.045, -0.004], [W * 0.12, H + 0.045, -0.004], [W * 0.14, H, -0.004]], 0.013, 24), dk);
    g.stelle = ({ offen = 0 }) => { D.rotation.x = offen * PI * 0.5; }; g.stelle({ offen }); g.innen = B; return g;
  },
  // ---- fliegende Gegenstaende ----
  briefkasten({ farbe = 0xeef1f6, pfosten = true, flagge = 0, klappe = 0, nummer = null, holz = 0xffffff, hoehe = 1.02 }) {
    const g = gruppe(), K = gruppe([0, pfosten ? hoehe : 0, 0]), al = mat(farbe, { roughness: 0.42, metalness: 0.15, envMapIntensity: 0.9 }), s = new THREE.Shape(), w = 0.115, h = 0.13, L = 0.5; g.add(K);
    s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, PI, 0, true); s.lineTo(w, 0); s.lineTo(-w, 0); auf(K, platte(s, L, 0.006), al, [0, 0, -L / 2]);
    const T = gruppe([0, 0.004, L / 2]); K.add(T); const s2 = new THREE.Shape(s.getPoints(12).map((p) => p.clone().multiplyScalar(1.045))); auf(T, platte(s2, 0.022, 0.006), al, [0, -0.004, -0.004]); auf(T, kasten(0.034, 0.018, 0.022, 0.005), metall(0x9099aa), [0, h + w * 0.86, 0.022]); auf(K, new THREE.ShapeGeometry(s, 14), mat(0x1a1822), [0, 0.002, L / 2 + 0.002], null, { cast: false });
    for (const z of [-0.12, 0.12]) auf(K, rohr([[-w - 0.002, 0.01, z], [-w - 0.002, h, z], [-w * 0.72, h + w * 0.72, z], [0, h + w + 0.002, z], [w * 0.72, h + w * 0.72, z], [w + 0.002, h, z], [w + 0.002, 0.01, z]], 0.0045, 40, false, 6), al);
    const F = gruppe([w + 0.012, h * 0.75, 0.05]); K.add(F); const ro = mat(0xe3242e, { roughness: 0.45 }); auf(F, kasten(0.01, 0.024, 0.19, 0.003), ro, [0, 0, -0.085]); auf(F, kasten(0.01, 0.075, 0.075, 0.004), ro, [0, 0.026, -0.17]); auf(K, walze(0.012, 0.012, 0.02, 12), metall(), [w + 0.01, h * 0.75, 0.05], [0, 0, PI / 2]);
    if (nummer != null) { const t = flach(0.15, 0.1, textTafel(String(nummer), { w: 256, h: 170 }), { durch: true }); t.rotation.y = -PI / 2; t.position.set(-w - 0.0025, 0.08, 0.02); K.add(t); const t2 = t.clone(); t2.rotation.y = 0; t2.scale.setScalar(0.95); t2.position.set(0, 0.1, 0.022); T.add(t2); }
    if (pfosten) { const hz = mat(holz, { roughness: 0.8 }); auf(g, kasten(0.09, hoehe, 0.09, 0.01), hz, [0, hoehe / 2, -0.04]); auf(g, kasten(0.12, 0.035, 0.44, 0.008), hz, [0, hoehe - 0.018, 0]); auf(g, rohr([[0, hoehe - 0.24, -0.02], [0, hoehe - 0.04, 0.17]], 0.024, 2, false, 4), hz); }
    g.stelle = ({ flagge = 0, klappe = 0 }) => { F.rotation.x = (PI / 2) * flagge; T.rotation.x = klappe * 1.6; }; g.stelle({ flagge, klappe }); g.kasten = K; return g;
  },
  // art: blech (Zinkeimer mit Rillen) | rollen (Kunststofftonne)
  muelltonne({ art = 'blech', farbe, deckel = 0 }) {
    const g = gruppe(), D = gruppe();
    if (art === 'blech') { const m = metall(farbe ?? 0xaeb8c8, { roughness: 0.42, side: THREE.DoubleSide }), P = [[0, 0.02], [0.2, 0.02], [0.215, 0]]; for (let i = 0; i <= 12; i++) { const y = 0.03 + i * 0.055; P.push([0.215 + y * 0.075 + (i % 2 ? 0.009 : 0), y]); } P.push([0.29, 0.7], [0.27, 0.71]); auf(g, drehteil(P, 40), m); auf(g, walze(0.255, 0.255, 0.01), mat(0x1c1b24), [0, 0.64, 0]); D.position.set(-0.29, 0.71, 0); g.add(D); auf(D, drehteil([[0.3, 0], [0.305, 0.025], [0.26, 0.05], [0.24, 0.045], [0.12, 0.085], [0, 0.095]], 40), m, [0.29, 0, 0]); auf(D, rohr([[0.22, 0.085, 0], [0.24, 0.13, 0], [0.34, 0.13, 0], [0.36, 0.085, 0]], 0.012, 20), m); for (const x of [-1, 1]) auf(g, rohr([[x * 0.255, 0.5, -0.07], [x * 0.33, 0.47, -0.06], [x * 0.33, 0.47, 0.06], [x * 0.255, 0.5, 0.07]], 0.011, 20), m); g.stelle = ({ deckel = 0 }) => { D.rotation.z = deckel * 1.3; }; }
    else { const m = mat(farbe ?? 0x2c6e48, { roughness: 0.6 }), k = kasten(0.5, 0.9, 0.52, 0.03, 3), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.8 + 0.2 * (p.getY(i) / 0.9 + 0.5); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f + (1 - f) * -0.2); } k.computeVertexNormals(); auf(g, k, m, [0, 0.5, 0]); auf(g, kasten(0.55, 0.05, 0.57, 0.015), m, [0, 0.94, 0]); D.position.set(0, 0.965, -0.28); g.add(D); auf(D, kasten(0.56, 0.05, 0.62, 0.02), m, [0, 0.025, 0.29]); auf(D, kasten(0.42, 0.02, 0.4, 0.01), m, [0, 0.055, 0.3]); auf(g, walze(0.018, 0.018, 0.46, 12), m, [0, 0.93, -0.34], [0, 0, PI / 2]); for (const x of [-1, 1]) { auf(g, walze(0.1, 0.1, 0.06, 26), mat(0x1c1b24), [x * 0.23, 0.1, -0.2], [0, 0, PI / 2]); auf(g, walze(0.04, 0.04, 0.066, 16), metall(), [x * 0.23, 0.1, -0.2], [0, 0, PI / 2]); } for (let i = -1; i <= 1; i++) auf(g, kasten(0.03, 0.55, 0.02, 0.008), m, [i * 0.12, 0.5, 0.235]); g.stelle = ({ deckel = 0 }) => { D.rotation.x = -deckel * 1.9; }; }
    g.stelle({ deckel }); return g;
  },
  gartenzwerg({ jacke = 0x2d62c4, muetze = 0xe0262e, gesicht = 'froh' }) {
    const g = gruppe(), haut = mat(0xf6b98c, { roughness: 0.6 }), bart = mat(0xfaf7ef, { roughness: 0.7 }), j = mat(jacke, { roughness: 0.5 }), sw = mat(0x1d1a24, { roughness: 0.5 }), o = newId();
    for (const x of [-1, 1]) { const s = auf(g, kugel(0.062, 18), sw, [x * 0.06, 0.035, 0.03]); s.scale.set(0.8, 0.62, 1.25); }
    auf(g, drehteil([[0, 0.04], [0.115, 0.045], [0.135, 0.1], [0.128, 0.19], [0.098, 0.27], [0, 0.29]], 32), j); auf(g, drehteil([[0.134, 0.135], [0.142, 0.137], [0.14, 0.162], [0.131, 0.163]], 32), sw); auf(g, kasten(0.045, 0.036, 0.012, 0.004), GOLD(), [0, 0.149, 0.14]);
    const K = kugel(0.092, 24); auf(g, K, haut, [0, 0.325, 0.008]); const B = auf(g, drehteil([[0, 0], [0.03, 0.02], [0.07, 0.08], [0.088, 0.14], [0.06, 0.17], [0, 0.175]], 28), bart, [0, 0.165, 0.05]); B.scale.z = 0.72; for (const x of [-1, 1]) { const s = auf(g, kugel(0.034, 14), bart, [x * 0.032, 0.302, 0.096], [0, 0, x * -0.35]); s.scale.set(1.25, 0.62, 0.7); auf(g, kugel(0.02, 12), haut, [x * 0.09, 0.325, 0.0]); auf(g, rohr([[x * 0.1, 0.25, 0.0], [x * 0.15, 0.2, 0.03], [x * 0.1, 0.165, 0.11]], 0.031, 12, false, 12), j); auf(g, kugel(0.03, 14), haut, [x * 0.085, 0.16, 0.125]); auf(g, kugel(gesicht === 'schreck' ? 0.022 : 0.0135, 14), gesicht === 'schreck' ? mat(0xffffff) : sw, [x * 0.032, 0.35, 0.088]); if (gesicht === 'schreck') auf(g, kugel(0.008, 8), sw, [x * 0.032, 0.35, 0.108]); }
    auf(g, kugel(0.027, 16), mat(0xef8f6c, { roughness: 0.5 }), [0, 0.325, 0.102]); if (gesicht === 'schreck') auf(g, kugel(0.02, 14), sw, [0, 0.278, 0.112]).scale.set(1, 1.3, 0.4);
    auf(g, drehteil([[0.075, 0.375], [0.105, 0.37], [0.108, 0.385], [0.09, 0.41], [0.055, 0.5], [0.022, 0.585], [0, 0.6]], 30), mat(muetze, { roughness: 0.55 }), [0, 0, -0.004]); return g;
  },
  // art: polizei (breite Krempe wie im Original) | zylinder | cap
  hut({ art = 'polizei', farbe }) {
    const g = gruppe();
    if (art === 'zylinder') { const m = mat(farbe ?? 0x1d1b25, { roughness: 0.4 }); auf(g, drehteil([[0, 0.24], [0.115, 0.24], [0.12, 0.235], [0.105, 0.02], [0.185, 0.014], [0.19, 0.004], [0.1, 0.0]], 40), m); auf(g, drehteil([[0.107, 0.02], [0.112, 0.02], [0.114, 0.06], [0.109, 0.06]], 40), mat(0xb01226)); return g; }
    if (art === 'cap') { const m = mat(farbe ?? 0x2456b8, { roughness: 0.6 }); auf(g, new THREE.SphereGeometry(0.13, 28, 14, 0, 2 * PI, 0, PI / 2), m); const s = auf(g, walze(0.12, 0.12, 0.012, 32), m, [0, 0.008, 0.1]); s.scale.set(0.95, 1, 1.15); auf(g, kugel(0.014, 10), m, [0, 0.13, 0]); return g; }
    const m = mat(farbe ?? 0x9a6a30, { roughness: 0.72, side: THREE.DoubleSide }), k = drehteil([[0.115, 0.012], [0.118, 0.05], [0.112, 0.115], [0.085, 0.152], [0.04, 0.166], [0, 0.17]], 40), p = k.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.atan2(z, x), e = Math.max(0, (y - 0.06) / 0.11); const d = 1 - 0.24 * e * Math.pow(Math.abs(Math.cos(2 * (w - PI / 4))), 6); p.setX(i, x * d); p.setZ(i, z * d * 1.1); } k.computeVertexNormals(); auf(g, k, m);
    const kr = drehteil([[0.105, 0.014], [0.17, 0.004], [0.235, 0.008], [0.243, 0.014], [0.235, 0.019], [0.17, 0.015], [0.105, 0.024]], 48); kr.scale(1, 1, 1.06); auf(g, kr, m); auf(g, drehteil([[0.117, 0.02], [0.1235, 0.02], [0.123, 0.05], [0.1175, 0.05]], 40), mat(0x4a2c12)).scale.z = 1.08; for (const x of [-0.02, 0.02]) auf(g, kugel(0.011, 10), GOLD(), [x, 0.036, 0.133]); return g;
  },
  toupet({ farbe = 0x7a4422 }) {
    const g = gruppe(), k = new THREE.SphereGeometry(0.13, 40, 18, 0, 2 * PI, 0, PI * 0.56), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.atan2(z, x), u = 1 - y / 0.13; const f = 1 + 0.06 * Math.sin(w * 9 + y * 30) * u; p.setXYZ(i, x * f, y * 0.72 + (y < 0.02 ? 0.018 * Math.sin(w * 11) : 0), z * f * 1.1); } k.computeVertexNormals();
    const t = canvasTex(256, 256, (c) => { const b = new THREE.Color(farbe); c.fillStyle = '#' + b.getHexString(); c.fillRect(0, 0, 256, 256); const R = rng(2); for (let i = 0; i < 90; i++) { c.strokeStyle = R() < 0.6 ? 'rgba(20,8,6,.55)' : 'rgba(255,200,140,.35)'; c.lineWidth = 1 + R() * 2.5; const x = R() * 256; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 14 * (R() - 0.5), 120, x + 26 * (R() - 0.5), 256); c.stroke(); } });
    auf(g, k, mat(0xffffff, { map: t, side: THREE.DoubleSide, roughness: 0.6 }), [0, 0.02, 0]); for (let i = 0; i < 5; i++) auf(g, rohr([[-0.02 + i * 0.012, 0.11, 0.06], [0.02 + i * 0.02, 0.13 - i * 0.008, 0.12], [0.07 + i * 0.012, 0.07 - i * 0.004, 0.155]], 0.014, 12, false, 8), mat(farbe)); return g;
  },
  // ---- Zugaben, die in den Drehbuechern vorkommen ----
  hydrant({ farbe = 0xe0262e }) {
    const g = gruppe(), m = mat(farbe, { roughness: 0.42, envMapIntensity: 0.9 }); auf(g, drehteil([[0, 0], [0.17, 0], [0.17, 0.05], [0.12, 0.06], [0.115, 0.09], [0.11, 0.5], [0.135, 0.51], [0.135, 0.55], [0.12, 0.56], [0.11, 0.62], [0.07, 0.68], [0, 0.7]], 36), m); auf(g, walze(0.03, 0.034, 0.05, 6), m, [0, 0.71, 0]); for (const x of [-1, 1]) { auf(g, walze(0.055, 0.055, 0.1), m, [x * 0.14, 0.4, 0], [0, 0, PI / 2]); auf(g, walze(0.07, 0.07, 0.035, 8), m, [x * 0.2, 0.4, 0], [0, 0, PI / 2]); } auf(g, walze(0.075, 0.075, 0.1), m, [0, 0.36, 0.12], [PI / 2, 0, 0]); auf(g, walze(0.09, 0.09, 0.04, 8), m, [0, 0.36, 0.19], [PI / 2, 0, 0]); auf(g, walze(0.02, 0.022, 0.03, 5), m, [0, 0.36, 0.22], [PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const w = (i / 8) * 2 * PI; auf(g, walze(0.013, 0.013, 0.02, 6), metall(), [Math.cos(w) * 0.145, 0.058, Math.sin(w) * 0.145]); } return g;
  },
  kasse({ farbe = 0x8e2a2a, lade = 0, anzeige = '$ 45.00' }) {
    const g = gruppe(), m = mat(farbe, { roughness: 0.38, envMapIntensity: 1 }); auf(g, kasten(0.46, 0.13, 0.42, 0.014), m, [0, 0.065, 0]); const s = new THREE.Shape([[-0.19, 0], [0.19, 0], [0.17, 0.05], [0.0, 0.2], [-0.06, 0.24], [-0.19, 0.24]].map((p) => new THREE.Vector2(...p))); auf(g, platte(s, 0.42, 0.01).rotateY(-PI / 2).translate(0.21, 0.13, 0), m);
    const P = gruppe([0, 0.253, 0.09], [0.723, 0, 0]); g.add(P); for (let i = 0; i < 20; i++) { const x = -0.13 + (i % 5) * 0.065, z = -0.075 + Math.floor(i / 5) * 0.05; auf(P, walze(0.019, 0.019, 0.02, 16), mat(i % 5 === 4 ? 0xffc21a : 0xfdf8ea), [x, 0.012, z]); }
    auf(g, kasten(0.36, 0.12, 0.07, 0.012), GOLD(), [0, 0.43, -0.1]); const t = flach(0.31, 0.08, textTafel(anzeige, { w: 512, h: 132, grund: '#fffbe8' })); t.position.set(0, 0.43, -0.0635); g.add(t); const L = gruppe(); g.add(L); auf(L, kasten(0.42, 0.085, 0.4, 0.01), m, [0, 0.062, 0.012]); auf(L, kasten(0.09, 0.022, 0.02, 0.006), GOLD(), [0, 0.066, 0.22]); auf(L, kasten(0.37, 0.004, 0.32, 0.001), mat(0x1c1b24), [0, 0.1045, 0]); for (let i = 0; i < 4; i++) auf(L, buendelGeo(0.13, 0.02, 0.075), mat(0xffffff, { map: buendelTex() }), [-0.13 + i * 0.087, 0.11, 0.03], [0, PI / 2, 0]); auf(g, rohr([[0.215, 0.2, 0], [0.27, 0.2, 0], [0.275, 0.33, 0.06]], 0.011, 14), metall()); auf(g, kugel(0.024, 14), mat(0x1c1b24), [0.275, 0.34, 0.065]);
    g.stelle = ({ lade = 0 }) => { L.position.z = lade * 0.26; }; g.stelle({ lade }); return g;
  },
  stoppuhr({ sek = 0, r = 0.06 }) {
    const g = gruppe(), t = canvasTex(512, 512, (c) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.fillStyle = '#1b1726'; c.strokeStyle = '#1b1726'; for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * 2 * PI); c.fillRect(-(i % 5 ? 2 : 5), -236, i % 5 ? 4 : 10, i % 5 ? 20 : 38); c.restore(); } c.font = `900 60px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const w = (i / 12) * 2 * PI; c.fillText(String(i * 5), Math.sin(w) * 162, -Math.cos(w) * 162 + 4); } });
    const K = gruppe([0, r * 1.05, 0]); g.add(K); auf(K, walze(r, r, r * 0.4, 40), metall(0xd6dbe6), [0, 0, 0], [PI / 2, 0, 0]); auf(K, new THREE.TorusGeometry(r * 0.96, r * 0.1, 12, 44), metall(0xe4e8f0), [0, 0, r * 0.2]); auf(K, new THREE.CircleGeometry(r * 0.88, 40), mat(0xffffff, { map: t }), [0, 0, r * 0.215], null, { kind: 'noink', cast: false }); const Z = gruppe([0, 0, r * 0.24]); K.add(Z); auf(Z, kasten(r * 0.05, r * 0.86, r * 0.03, 0.0005), mat(0xe0262e), [0, r * 0.3, 0]); auf(Z, walze(r * 0.08, r * 0.08, r * 0.05, 16), mat(0xe0262e), [0, 0, 0], [PI / 2, 0, 0]); auf(K, walze(r * 0.13, r * 0.13, r * 0.26, 16), metall(), [0, r * 1.1, 0]); auf(K, walze(r * 0.21, r * 0.21, r * 0.17, 20), metall(0xe4e8f0), [0, r * 1.28, 0]); auf(K, walze(r * 0.1, r * 0.1, r * 0.24, 12), metall(), [r * 0.78, r * 0.86, 0], [0, 0, -PI / 4]); auf(K, new THREE.TorusGeometry(r * 0.26, r * 0.05, 8, 24), metall(), [0, r * 1.5, 0]);
    g.stelle = ({ sek = 0 }) => { Z.rotation.z = (-sek / 60) * 2 * PI; }; g.stelle({ sek }); return g;
  },
  // Richterhammer: Ursprung am Stielende, Kopf bei +x; klotz: Unterlage dazu
  hammer({ klotz = false }) {
    const g = gruppe(), h = mat(0xffffff, { map: holzTex('#8f4a20', '#4a2008'), roughness: 0.35, envMapIntensity: 1 }); if (klotz) { auf(g, drehteil([[0, 0], [0.1, 0], [0.105, 0.012], [0.09, 0.03], [0.085, 0.045], [0, 0.047]], 36), h); return g; }
    auf(g, drehteil([[0, 0], [0.014, 0.002], [0.018, 0.02], [0.011, 0.05], [0.013, 0.16], [0.011, 0.24], [0, 0.245]], 20).rotateZ(-PI / 2), h); auf(g, drehteil([[0, -0.085], [0.046, -0.082], [0.05, -0.06], [0.04, -0.05], [0.043, 0], [0.04, 0.05], [0.05, 0.06], [0.046, 0.082], [0, 0.085]], 32), h, [0.265, 0, 0]); for (const y of [-0.045, 0.045]) auf(g, new THREE.TorusGeometry(0.042, 0.005, 8, 30), GOLD(), [0.265, y, 0], [PI / 2, 0, 0]); return g;
  },
  medaille({ text = ['SAFEST', 'DRIVER'], band = 0x2456c4, r = 0.075 }) {
    const g = gruppe(), t = textTafel(text, { w: 512, h: 512, farbe: '#7c4200', luft: 0.24 }), K = gruppe([0, r, 0]); g.add(K); auf(K, walze(r, r, r * 0.17, 44), GOLD(), [0, 0, 0], [PI / 2, 0, 0]); auf(K, new THREE.TorusGeometry(r * 0.93, r * 0.07, 10, 44), GOLD(), [0, 0, r * 0.085]); const f = flach(r * 1.8, r * 1.8, t, { durch: true }); f.position.z = r * 0.095; K.add(f); auf(K, new THREE.TorusGeometry(r * 0.13, r * 0.04, 8, 20), GOLD(), [0, r * 1.1, 0]); for (const x of [-1, 1]) auf(K, kasten(r * 0.38, r * 3.1, 0.004, 0.001), mat(x < 0 ? band : 0xe0262e), [x * r * 0.62, r * 2.6, x * 0.002], [0, 0, -x * 0.42]); return g;
  },
  pokal({ r = 0.09 }) { const g = gruppe(), o = GOLD(); auf(g, kasten(r * 1.5, r * 0.7, r * 1.5, 0.008), mat(0x2b1d18, { roughness: 0.4 }), [0, r * 0.35, 0]); auf(g, drehteil([[r * 0.55, r * 0.7], [r * 0.2, r * 0.95], [r * 0.16, r * 1.4], [r * 0.6, r * 1.75], [r * 0.95, r * 2.3], [r * 1.05, r * 3], [r * 0.97, r * 3], [r * 0.85, r * 2.3], [0, r * 1.9]], 36), metall(0xffbe2e, { side: THREE.DoubleSide, emissive: 0x5a3200, emissiveIntensity: 0.55 })); for (const x of [-1, 1]) auf(g, rohr([[x * r * 0.98, r * 2.75, 0], [x * r * 1.6, r * 2.7, 0], [x * r * 1.5, r * 2.15, 0], [x * r * 0.75, r * 2, 0]], r * 0.09, 20), o); return g; },
  // Stempel wie im Original (11.8): dunkelroter Block, helles Feld mit roter Schrift, roter Kugelgriff
  stempel({ text = 'PAID', farbe = '#d3141f', w = 0.62 }) {
    const g = gruppe(), rot = mat(0x86131f, { roughness: 0.45, envMapIntensity: 0.9 }), kn = glanz(0xc01722), h = w * 0.42, t = w * 0.46; auf(g, kasten(w * 1.02, h * 0.16, t * 1.04, 0.008), mat(0x4a0d18), [0, h * 0.08, 0]); auf(g, kasten(w, h * 0.92, t, 0.016), rot, [0, h * 0.6, 0]);
    const T = canvasTex(512, 230, (c) => { c.fillStyle = '#5b0c16'; c.fillRect(0, 0, 512, 230); c.fillStyle = '#fbeee0'; c.fillRect(26, 22, 460, 186); c.strokeStyle = '#a8222c'; c.lineWidth = 5; c.strokeRect(42, 38, 428, 154); c.fillStyle = farbe; c.textAlign = 'center'; c.textBaseline = 'middle'; let q = 150; c.font = `900 ${q}px ${SCHRIFT}`; c.save(); c.translate(256, 120); const m = c.measureText(text).width; c.scale(Math.min(0.8, 400 / m), 1); c.fillText(text, 0, 0); c.restore(); });
    for (const s of [1, -1]) { const f = flach(w * 0.93, h * 0.78, T); f.position.set(0, h * 0.6, s * (t / 2 + 0.002)); if (s < 0) f.rotation.y = PI; g.add(f); } auf(g, drehteil([[w * 0.1, 0], [w * 0.075, w * 0.03], [w * 0.055, w * 0.09], [w * 0.075, w * 0.13]], 24), kn, [0, h * 1.05, 0]); auf(g, kugel(w * 0.115, 26), kn, [0, h * 1.05 + w * 0.2, 0]); return g;
  },
};
function platteZu(sc, d, m) { const x = mesh(new THREE.ExtrudeGeometry(sc, { depth: d, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -d / 2), m); return x; }
function schleifeBau(s, p, w, h) { const g = gruppe(p), r = mat(0xe0162a, { roughness: 0.35, envMapIntensity: 0.9 }); for (const x of [-1, 1]) { auf(g, rohr([[0, 0, 0], [x * s * 0.45, s * 0.42, 0], [x * s * 0.85, s * 0.3, 0.02], [x * s * 0.7, s * 0.02, 0], [0, 0, 0.01]], s * 0.085, 36, false, 8), r).scale.z = 1.6; auf(g, rohr([[0, 0, 0.03], [x * s * 0.3, -s * 0.1, 0.05], [x * s * 0.5, -s * 0.55, 0.05]], s * 0.06, 20, false, 6), r); } auf(g, kugel(s * 0.15, 18), r, [0, 0.01, 0.02]); auf(g, kasten(s * 0.16, h, 0.012, 0.004), r, [0, -h / 2, 0.012]); return g; }
function uhrBau(g, zeit, halb = false) {
  const go = GOLD(), t = canvasTex(256, 256, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#1b1726'; for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * 2 * PI); c.fillRect(-4, -112, 8, i % 3 ? 18 : 32); c.restore(); } }); const r = 0.034;
  const K = gruppe([0, halb ? 0 : 0.036, 0.036]); g.add(K); auf(K, walze(r, r, 0.014, 36), go, [0, 0, 0], [PI / 2, 0, 0]); auf(K, new THREE.TorusGeometry(r * 0.95, r * 0.12, 10, 40), go, [0, 0, 0.007]); auf(K, new THREE.CircleGeometry(r * 0.88, 36), mat(0xffffff, { map: t }), [0, 0, 0.0085], null, { kind: 'noink', cast: false }); for (const [l, w, b] of [[0.62, (zeit % 12) / 12, 0.1], [0.82, zeit % 1, 0.07]]) { const Z = gruppe([0, 0, 0.0098], [0, 0, -w * 2 * PI]); K.add(Z); auf(Z, kasten(r * b, r * l, 0.0012, 0.0003), mat(0x1b1726), [0, r * l * 0.42, 0]); } auf(K, walze(0.005, 0.005, 0.008, 12), go, [r * 1.12, 0, 0], [0, 0, PI / 2]);
  // Gliederband als Ring um das Handgelenk (Achse x) bzw. flach aufgelegt
  for (let i = 0; i < (halb ? 10 : 15); i++) { if (halb) { const s = i < 5 ? 1 : -1, k = i % 5; auf(g, kasten(0.03 - k * 0.0014, 0.0135, 0.007, 0.0025), go, [0, s * (r + 0.008 + k * 0.0135), -0.002 - k * k * 0.0012], [s * k * 0.12, 0, 0]); } else { const w = 0.95 + (i / 14) * (2 * PI - 1.9); auf(g, kasten(0.028, 0.0145, 0.007, 0.0025), go, [0, 0.036 + Math.sin(w) * 0.038, Math.cos(w) * 0.038 - 0.004], [-w, 0, 0]); } }
}
export const REQUISITEN = Object.keys(M);
export function requisite(name, o = {}) {
  if (!M[name]) throw new Error(`Requisite unbekannt: ${name}. Es gibt: ${REQUISITEN.join(', ')}`);
  const g = M[name](o); if (o.mass) { const a = new THREE.Group(); a.add(g); g.scale.multiplyScalar(o.mass); for (const k of ['stelle', 'inhalt', 'blitzOrt', 'kasten', 'innen']) if (g[k]) a[k] = g[k]; a.name = name; return a; }
  g.name = name; return g;
}
