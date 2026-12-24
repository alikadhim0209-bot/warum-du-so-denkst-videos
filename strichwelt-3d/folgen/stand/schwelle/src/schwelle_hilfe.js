// Gemeinsames fuer die Folge "schwelle": Besetzung, Autos, kleine Bauteile, Bildtafeln
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, zitter, stoss } from './folge.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding as Zeichnung, LOOKS, variante, SCHRITT } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { briefkasten, zwerg, tafel, Ding, Bau, tusche } from './orte_aussen.js';
export { imWagen, bewegung, Figur, Zeichnung, LOOKS, variante, SCHRITT, briefkasten, zwerg, tafel, Ding, Bau, tusche, klemm, weich, zitter, stoss, THREE };
export const V = THREE.Vector3;
// linearer Anteil a..b
export const an = (a, b, t) => klemm((t - a) / (b - a));
// federnd ueberschwingend 0 -> 1
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));

// ---------- Besetzung ----------
export const DALE = LOOKS.dale; // Tatfahrt am Anfang: ohne Krawatte
export const VERKAEUFER = variante(LOOKS.dale, { krawatte: '#c8303a', knoepfe: 0, kragen: true, gesicht: { augen: 'offen', mund: 'laecheln' } }); // Krawatte ueber dem gelben Hemd
export const BRILLE = variante(VERKAEUFER, { brillensitz: 'auf', gesicht: { mund: 'grinsen' } });
export const RUHIGER = LOOKS.ruhiger;
// hellerer Wagenboden: die dunklen Beine heben sich sonst nicht ab
export const BODEN = { boden: 0x9a6440 };

// Lichtangabe fuer Figuren passend zum Look des Ortes
const TON = { tag: '#ffffff', nachmittag: '#fff1df', sonnenuntergang: '#f0dcf2', nacht: '#d3d5f0', nebelabend: '#d6d8ee', morgen: '#fff2e4' };
const RAND = { nachmittag: '#ffc98a', sonnenuntergang: '#ffc08a', nacht: '#ff9d3c', nebelabend: '#ffc27a', morgen: '#ffcf94' };
export const licht = (o, st, extra = {}) => ({ ton: TON[st] || '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...(RAND[st] ? { rand: RAND[st] } : {}), ...extra });

// ---------- Die rote Limousine ----------
// zeige-Werte wie Fahrzeug. extra: kasten = Briefkasten im Kuehlergrill, zwerg = Gartenzwerg im Kuehlergrill, orgel = Orgelpfeifen
export function limo(o, look, li, extra = {}) {
  const a = new Fahrzeug('limo', { schild: 'BRB', glasFront: 0.35, glasSeite: 0.4, glasHeck: 0.3, ...(extra.opt || {}) }); o.scene.add(a.g);
  const f = look ? imWagen(a, look, 'fahrer', { licht: li }) : null, r = { a, f, g: a.g };
  if (extra.kasten) { const k = briefkasten(o.W, { c: 0xf6f6f2, nummer: 24 }).kasten; k.position.set(2.42, 0.52, -0.18); k.rotation.set(0.25, 0.9, 0.35); k.scale.setScalar(1.15); a.k.add(k); r.kasten = k; }
  if (extra.zwerg) { const k = zwerg(o.W); k.position.set(2.44, 0.42, 0.12); k.rotation.set(0.3, 1.5, 0.22); k.scale.setScalar(1.25); a.k.add(k); r.zwerg = k; }
  if (extra.orgel) { r.orgel = orgel(); a.k.add(r.orgel.g); }
  return r;
}
// Auspuff aus Orgelpfeifen am Heck: stelle(u) 0..1 je Pfeife herausgefahren, dampf = glueht
export function orgel() {
  const g = new THREE.Group(), P = [], blech = mat(0xe9d9a8, { roughness: 0.25, metalness: 0.55, envMapIntensity: 1.5 }), dunkel = mat(0x17131c), L = [0.95, 1.25, 1.55, 1.25, 0.95];
  L.forEach((l, i) => {
    const r = 0.085, k = new THREE.Group(), z = (i - 2) * 0.27, id = newId();
    k.add(mesh(new THREE.CylinderGeometry(r, r, l, 22, 1, true).translate(0, l / 2, 0), new THREE.MeshStandardMaterial({ color: 0xf0dfae, roughness: 0.25, metalness: 0.5, envMapIntensity: 1.5, side: THREE.DoubleSide }), { oid: id }), mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.02, 22), dunkel, { p: [0, l - 0.05, 0] }), mesh(new THREE.TorusGeometry(r, 0.014, 8, 24).rotateX(Math.PI / 2), blech, { p: [0, l, 0], oid: id }), mesh(new THREE.BoxGeometry(0.05, 0.13, 0.1), dunkel, { p: [-r * 0.82, 0.32, 0] }), mesh(new THREE.TorusGeometry(r * 1.02, 0.012, 8, 24).rotateX(Math.PI / 2), blech, { p: [0, 0.2, 0], oid: id }));
    k.position.set(-2.32, 0.34, z); k.rotation.z = 0.95; k.userData.l = l; g.add(k); P.push(k);
  });
  return { g, P, stelle(u, puls = 0) { P.forEach((k, i) => { const w = feder(klemm(u * 1.7 - i * 0.14)); k.visible = w > 0.01; k.scale.set(1 + 0.12 * puls, Math.max(0.01, w) * (1 + 0.1 * puls), 1 + 0.12 * puls); }); }, muendung(i, v = new V()) { P[i].updateWorldMatrix(true, false); return P[i].localToWorld(v.set(0, P[i].userData.l, 0)); } };
}

// ---------- Bildfeste Tafel vor der Kamera (Wischer, Schwarz, Papier) ----------
export function vorhang(farbe = 0x000000, { d = 0.12, deck = 1 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deck, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 60; m.frustumCulled = false; m.userData.kind = 'noink';
  return { g: m, zeige(u, cam) { m.visible = u > 0.002; if (!m.visible) return; m.material.opacity = u; const h = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * 1.1; m.scale.set(h * cam.aspect, h, 1); m.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new V()), d); m.quaternion.copy(cam.quaternion); } };
}
// Gegenstand vor die Kamera setzen: (x, y) in Bildanteilen -1..1, Abstand d in m
export function vorKamera(cam, x, y, d, ziel = new V()) { const h = Math.tan((cam.fov * Math.PI) / 360) * d; return cam.localToWorld(ziel.set(x * h * cam.aspect, y * h, -d)); }
// Rechteckige Zeichenflaeche mit eigenem Canvas (nur neu gemalt, wenn sich der Schluessel aendert)
export function malflaeche(b, h, male, { px = 600, durch = false, leucht = 0.1, doppel = false } = {}) {
  const w = Math.round(b * px), H = Math.round(h * px), c = document.createElement('canvas'); c.width = w; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({ map: t, transparent: durch, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: leucht, envMapIntensity: 0.4, side: doppel ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.oid = newId(); let alt; const x = c.getContext('2d');
  m.userData.male = (k) => { const s = JSON.stringify(k); if (s === alt) return; alt = s; x.save(); x.clearRect(0, 0, w, H); male(x, w, H, k); x.restore(); t.needsUpdate = true; }; return m;
}
export const SCHRIFT = '"Libre Franklin", "Liberation Sans", sans-serif';
export function schreibe(c, s, x, y, g, { f = '#181420', a = 'center', b = 900, max } = {}) { c.fillStyle = f; c.textAlign = a; c.textBaseline = 'middle'; c.font = `${b} ${g}px ${SCHRIFT}`; const m = c.measureText(s).width; if (max && m > max) c.font = `${b} ${(g * max) / m}px ${SCHRIFT}`; c.fillText(s, x, y); }
// Laufweg: Figur geht von A nach B, Fuesse rutschen nicht
export const gang = (von, bis, v, t, t0, art = 'geht', gr = 1) => { const d = new V(...bis).sub(new V(...von)), l = d.length(), s = klemm((t - t0) * v, 0, l); return { p: new V(...von).addScaledVector(d.normalize(), s), weg: s, laeuft: s > 0 && s < l, phase: s / (SCHRITT[art] * gr) }; };
export const misch2 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), misch3 = misch2;
export { mat, newId, rng, canvasTex, mesh };
// Strom weg in der ganzen Strasse (u = 1 an, 0 aus); NACH o.zeige aufrufen. Lampen mit userData.meins bleiben an
export function strom(o, u) {
  o.W.leucht.color.setScalar(0.05 + 0.95 * u); for (const k of ['lichtflecken', 'kegel', 'scheine']) if (o.punkte[k]?.isObject3D) o.punkte[k].visible = u > 0.5;
  o.scene.traverse((l) => { if (!l.isPointLight && !l.isSpotLight) return; if (l.userData.meins) return; if (l.userData.pool) l.intensity *= u; else if (l.userData.k !== undefined) l.intensity = l.userData.k * u; });
}
export { redet, IchHaende } from './figur.js';
