// Verbindungsstuecke zwischen den Baukastenteilen
import * as THREE from 'three';
import { Figur } from './figur.js';
const V = THREE.Vector3;
// Figur sitzt in einem Fahrzeug (fahrzeuge.js). kopf: Kopfgroesse gegenueber "passt genau unters Dach" (Vorgabe 1.18 wie im Original, Rumpf rutscht dafuer tiefer).
// const f = imWagen(a, LOOKS.dale, 'fahrer', { licht:'tag' }); f.zeige({ gesicht:'dreist', lenk:.2 }, cam, t);  Haende liegen am echten Lenkrad, ausser arme/hand/haltung/misch sind angegeben.
export function imWagen(a, look, platz = 'fahrer', o = {}) {
  const s = a.sitz(platz), h = s.userData.kopfhoehe, { kopf = 1.18, ...rest } = o, sitz0 = 0.3;
  const g = Math.min(1, (h / (3.78 * 0.3 * (look.groesse || 1))) * kopf), oben = 3.78 * 0.3 * (look.groesse || 1) * g;
  const f = new Figur(look, { schatten: false, bodenschatten: false, ...rest, groesse: g });
  f.g.position.set(0, h - 0.02 - oben - sitz0 * g, 0); s.add(f.g); f.groesseWagen = g;
  const alt = f.zeige.bind(f), rad = platz === 'fahrer' ? a.punkt('lenkrad') : null, q = new THREE.Quaternion(), e = new THREE.Euler();
  f.zeige = (p = {}, cam, t) => {
    a.g.updateWorldMatrix(true, true);
    const gier = e.setFromQuaternion(a.g.getWorldQuaternion(q), 'YXZ').y;
    if (rad && !p.haltung && !p.misch && !(p.arme && typeof p.arme === 'string')) {
      cam.updateMatrixWorld(); const rx = new V().setFromMatrixColumn(cam.matrixWorld, 0), w = p.lenk || 0;
      const c = rad.getWorldPosition(new V()), quer = new V(0, 0, 1).applyQuaternion(a.g.getWorldQuaternion(q)), hoch = new V(-0.4, 0.9, 0).normalize().applyQuaternion(q), P = [-1, 1].map((k) => c.clone().addScaledVector(quer, k * 0.16 * Math.cos(w)).addScaledVector(hoch, 0.05 + k * 0.16 * Math.sin(w)));
      P.sort((u, v) => u.dot(rx) - v.dot(rx));
      const frei = (k) => (p.hand && k in p.hand) || (p.haelt && typeof p.haelt === 'object' && k in p.haelt) || (p.arme && k in p.arme);
      p = { ...p, hand: { ...(frei('l') ? {} : { l: P[0] }), ...(frei('r') ? {} : { r: P[1] }), ...(p.hand || {}) } };
    }
    return alt({ haltung: platz === 'fahrer' ? 'sitztamsteuer' : 'sitzt', nach: gier, sitzhoehe: sitz0, ...p }, cam, t);
  };
  return f;
}
// Anfahren/Bremsen: aus einer Wegfunktion x(t) Nicken und Tempo ableiten. const b = bewegung(x, t); a.zeige({ strecke: b.x, nick: b.nick, bremslicht: b.brems }, t)
export function bewegung(x, t, d = 1 / 30) {
  const a = x(t - d), b = x(t), c = x(t + d), v = (c - a) / (2 * d), g = (c - 2 * b + a) / (d * d);
  return { x: b, v, g, nick: Math.max(-0.05, Math.min(0.04, g * 0.0035)), brems: g * Math.sign(v || 1) < -1.5 ? 1 : 0 };
}
