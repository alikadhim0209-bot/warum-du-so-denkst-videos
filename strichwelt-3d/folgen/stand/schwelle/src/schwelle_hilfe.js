// Gemeinsames fuer die Folge "schwelle": Besetzung, Autos, kleine Bauteile, Bildtafeln
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, zitter, stoss } from './folge.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding as Zeichnung, LOOKS, variante, SCHRITT } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { briefkasten, zwerg, tafel, birnenschild, Ding, Bau, tusche } from './orte_aussen.js';
import { schildmast } from './aussen_basis.js';
export { imWagen, bewegung, Figur, Zeichnung, LOOKS, variante, SCHRITT, briefkasten, zwerg, tafel, Ding, Bau, tusche, klemm, weich, zitter, stoss, THREE };
export const V = THREE.Vector3;
// linearer Anteil a..b
export const an = (a, b, t) => klemm((t - a) / (b - a));
// federnd ueberschwingend 0 -> 1
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));

// ---------- Besetzung ----------
export const DALE = LOOKS.dale; // Tatfahrt am Anfang: ohne Krawatte
export const VERKAEUFER = variante(LOOKS.dale, { krawatte: LOOKS.dale.schlips || '#c8303a', knoepfe: 0, kragen: true, gesicht: { augen: 'offen', mund: 'laecheln' } }); // Krawatte ueber dem gelben Hemd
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
  if (extra.orgel) pfeifen(r);
  return r;
}
// Orgelpfeifen an einen fertigen Wagen bauen; die beiden kleinen Endrohre des Baukastens verschwinden dafuer (der Topf ist ja ab)
export function pfeifen(L, hell) {
  L.orgel = orgel(hell); L.a.k.traverse((m) => { if (!m.isMesh || m === L.a.kennzeichen) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; if (b.max.x < -1.9 && b.max.x - b.min.x < 0.2 && b.max.y - b.min.y < 0.08 && b.max.z - b.min.z < 0.08 && b.max.y < 0.4 && Math.abs(Math.abs(b.min.z + b.max.z) / 2 - 0.45) < 0.03) m.visible = false; });
  L.a.k.add(L.orgel.g); return L.orgel;
}
// Auspuff aus Orgelpfeifen am Heck: stelle(u) 0..1 je Pfeife herausgefahren (oder u = Funktion der Pfeifennummer), dampf = glueht
export function orgel(hell = 0) {
  const g = new THREE.Group(), P = [], blech = mat(0xe9d9a8, { roughness: 0.25, metalness: 0.55, envMapIntensity: 1.5 }), dunkel = mat(0x17131c), L = [0.95, 1.25, 1.55, 1.25, 0.95];
  L.forEach((l, i) => {
    const r = 0.085, k = new THREE.Group(), z = (i - 2) * 0.27, id = newId();
    k.add(mesh(new THREE.CylinderGeometry(r, r, l, 22, 1, true).translate(0, l / 2, 0), new THREE.MeshStandardMaterial({ color: 0xf0dfae, emissive: 0xf0c884, emissiveIntensity: hell, roughness: 0.25, metalness: 0.5, envMapIntensity: 1.5, side: THREE.DoubleSide }), { oid: id }), mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.02, 22), dunkel, { p: [0, l - 0.05, 0] }), mesh(new THREE.TorusGeometry(r, 0.014, 8, 24).rotateX(Math.PI / 2), blech, { p: [0, l, 0], oid: id }), mesh(new THREE.BoxGeometry(0.05, 0.13, 0.1), dunkel, { p: [-r * 0.82, 0.32, 0] }), mesh(new THREE.TorusGeometry(r * 1.02, 0.012, 8, 24).rotateX(Math.PI / 2), blech, { p: [0, 0.2, 0], oid: id }));
    k.position.set(-2.32, 0.34, z); k.rotation.z = 0.95; k.userData.l = l; g.add(k); P.push(k);
  });
  return { g, P, stelle(u, puls = 0) { P.forEach((k, i) => { const w = feder(klemm(typeof u === 'function' ? u(i) : u * 1.7 - i * 0.14)); k.visible = w > 0.01; k.scale.set(1 + 0.12 * puls, Math.max(0.01, w) * (1 + 0.1 * puls), 1 + 0.12 * puls); }); }, muendung(i, v = new V()) { P[i].updateWorldMatrix(true, false); return P[i].localToWorld(v.set(0, P[i].userData.l, 0)); } };
}

// Verwischte Felgen fuer schnelle Fahrt: Drehscheibe mit fuenf weichen Speichenschatten, dreht mit dem Rad. zeige(0..1) = Deckung.
// Dazu die Raeder langsamer drehen als gefahren (rund 25-30 Grad je Bild), sonst stehen fuenf Speichen im Bildtakt scheinbar still
export function radwisch(a, hell = 1) {
  const t = canvasTex(256, 256, (c) => {
    const M = 128, R = 126; c.fillStyle = 'rgba(17,19,28,.86)'; c.beginPath(); c.arc(M, M, R, 0, 7); c.fill();
    for (let i = 0; i < 360; i += 2) { const w = (i * Math.PI) / 180, n = (Math.PI * 2) / 5, d = Math.abs(((((w + Math.PI / 2) % n) + n * 1.5) % n) - n / 2), k = Math.exp(-((d / 0.27) ** 2)), g = c.createRadialGradient(M, M, 14, M, M, R); g.addColorStop(0, `rgba(120,138,172,${0.5 * k + 0.12})`); g.addColorStop(0.75, `rgba(132,152,190,${0.42 * k + 0.05})`); g.addColorStop(1, `rgba(150,172,212,${0.3 * k + 0.05})`); c.fillStyle = g; c.beginPath(); c.moveTo(M, M); c.arc(M, M, R, w, w + 0.0365); c.closePath(); c.fill(); }
    for (const [r, b, al] of [[121, 5, 0.75], [98, 2, 0.16], [74, 3, 0.14], [50, 2, 0.18]]) { c.strokeStyle = `rgba(196,214,244,${al})`; c.lineWidth = b; c.beginPath(); c.arc(M, M, r, 0, 7); c.stroke(); }
    c.fillStyle = '#1b1d28'; c.beginPath(); c.arc(M, M, 25, 0, 7); c.fill(); c.strokeStyle = 'rgba(196,214,244,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(M, M, 17, 0, 7); c.stroke();
  }), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); m.color.setScalar(hell);
  const S = a.raeder.map((w) => { const r = w.w.userData.r, d = new THREE.Mesh(new THREE.CircleGeometry(r * 0.665, 40), m); d.position.z = w.w.userData.b * 0.5 + 0.012; d.userData.kind = 'noink'; w.w.add(d); return d; });
  return { zeige(u) { m.opacity = u; S.forEach((d) => (d.visible = u > 0.01)); } };
}

// ---------- Bildfeste Tafel vor der Kamera (Wischer, Schwarz, Papier) ----------
export function vorhang(farbe = 0x000000, { d = 0.12, deck = 1 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deck, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 60; m.frustumCulled = false; m.userData.kind = 'noink';
  return { g: m, zeige(u, cam) { m.visible = u > 0.002; if (!m.visible) return; m.material.opacity = u; const h = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * 1.1; m.scale.set(h * cam.aspect, h, 1); m.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new V()), d); m.quaternion.copy(cam.quaternion); } };
}
// Gegenstand vor die Kamera setzen: (x, y) in Bildanteilen -1..1, Abstand d in m
export function vorKamera(cam, x, y, d, ziel = new V()) { const h = Math.tan((cam.fov * Math.PI) / 360) * d; return cam.localToWorld(ziel.set(x * h * cam.aspect, y * h, -d)); }
// Blatt mit runden Ecken, UV wie PlaneGeometry; oben = Breite der Oberkante im Verhaeltnis zur Unterkante
const rundblatt = (b, h, q, oben = 1) => { const s = new THREE.Shape(), x = b / 2, y = h / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2); s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5); const G = new THREE.ShapeGeometry(s, 10), P = G.attributes.position, U = G.attributes.uv; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * (1 - (1 - oben) * (P.getY(i) / h + 0.5))), U.setXY(i, P.getX(i) / b + 0.5, P.getY(i) / h + 0.5); return G; };
// Rechteckige Zeichenflaeche mit eigenem Canvas (nur neu gemalt, wenn sich der Schluessel aendert); rund = Eckenradius in m
export function malflaeche(b, h, male, { px = 600, durch = false, leucht = 0.1, doppel = false, rund = 0, oben = 1 } = {}) {
  const w = Math.round(b * px), H = Math.round(h * px), c = document.createElement('canvas'); c.width = w; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(rund ? rundblatt(b, h, rund, oben) : new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({ map: t, transparent: durch, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: leucht, envMapIntensity: 0.4, side: doppel ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.oid = newId(); let alt; const x = c.getContext('2d');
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

// Erste Zeile der Tempolimit-Schilder: im Deutschen getrennt, also mit Bindestrich (TEMPO-/LIMIT)
export const tempo = () => (globalThis.uebersetzt?.('SPEED') === 'TEMPO' ? 'TEMPO-' : 'SPEED');
export function kleinschild(W, zahl = '20') { const T = tafel(0.62, 0.78, [[tempo(), 0.7], ['LIMIT', 0.7], [String(zahl), 1.6]], { rand: '#15161c', grund: '#fcfcf8', radius: 0.05 }); T.position.set(0, 2.05, 0.012); return schildmast(W, 2.5, T, { r: 0.032 }); }
// Hecke des Baukastens an einer Stelle wegnehmen (alle Hecken sind ein Netz): Ecken im Kasten x0..x1, z0..z1 fallen in einem Punkt zusammen
export function ohneHecke(o, x0, x1, z0, z1) {
  o.scene.traverse((m) => { if (!m.isMesh || m.material !== o.W.hecke) return; const P = m.geometry.attributes.position; m.updateWorldMatrix(true, false); const v = new V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (v.x > x0 && v.x < x1 && v.z > z0 && v.z < z1) P.setXYZ(i, 0, -3, 0); } P.needsUpdate = true; });
}
// Riesenschild mit Gluehbirnen, die Zahl bleibt mit Luft im Rahmen (das Blatt des Baukastens wird ersetzt)
export function riesenschild(W, zahl = '20', b = 6.4, h = 8.2, fuss = 1.6) {
  const g = birnenschild(W, zahl, b, h, fuss), dreh = g.children[0], alt = dreh.children.find((k) => Math.abs(k.position.z + 0.02) < 1e-4 && k.position.y > 1), T = tafel(b - 0.3, h - 0.3, (c, w, H) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, H); c.strokeStyle = '#15161c'; c.lineWidth = w * 0.022; c.beginPath(); c.roundRect(w * 0.035, w * 0.035, w * 0.93, H - w * 0.07, w * 0.05); c.stroke(); c.fillStyle = '#15161c'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; for (const [s, gr, br, y] of [[tempo(), 0.17, 0.76, 0.17], ['LIMIT', 0.17, 0.62, 0.3], [zahl, 0.7, 0.72, 0.85]]) { c.font = `900 ${w * gr}px "Libre Franklin"`; const m = c.measureText(s).width; if (m > br * w) c.font = `900 ${(w * gr * br * w) / m}px "Libre Franklin"`; c.fillText(s, w / 2, H * y); } }, { px: 150, radius: 0 });
  if (alt) dreh.remove(alt); T.position.set(0, fuss + h / 2, -0.02); dreh.add(T); return g;
}

// ---------- Kleinkram der Baustelle: Leitkegel und Eimer mit gelber Strassenfarbe ----------
export function leitkegel(gr = 1) {
  const g = new THREE.Group(), or = mat(0xff6a1a, { roughness: 0.6 }), w = mat(0xfbf6ec, { roughness: 0.6 }), id = newId();
  g.add(mesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), or, { p: [0, 0.02, 0], oid: id }), mesh(new THREE.CylinderGeometry(0.035, 0.145, 0.6, 28), or, { p: [0, 0.34, 0], oid: id }), mesh(new THREE.CylinderGeometry(0.079, 0.107, 0.15, 28), w, { p: [0, 0.35, 0], oid: id }));
  g.scale.setScalar(gr); return g;
}
export function farbeimer(farbe = 0xffc21e) {
  const g = new THREE.Group(), al = mat(0xb9c0cc, { roughness: 0.4, metalness: 0.4 }), f = mat(farbe, { roughness: 0.35 }), h = mat(0x8a4a24); g.add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.32, 30, 1, true), Object.assign(al.clone(), { side: THREE.DoubleSide }), { p: [0, 0.16, 0] }), mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.01, 30), f, { p: [0, 0.27, 0] }), mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 34).rotateX(Math.PI / 2), al, { p: [0, 0.32, 0] }), mesh(new THREE.BoxGeometry(0.1, 0.13, 0.012), f, { p: [0.06, 0.2, 0.166], r: [-0.05, 0.3, 0] }), mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.42, 14), h, { p: [0.06, 0.42, 0.02], r: [0.1, 0, -0.45] }), mesh(new THREE.CircleGeometry(0.24, 26).rotateX(-Math.PI / 2).scale(1.3, 1, 0.8), f, { p: [0.26, 0.012, 0.12], cast: false })); return g;
}
