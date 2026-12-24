// Belebung der Vorstadt fuer die erste Haelfte: parkende Wagen, Nachbarn, kleine Rechenhelfer
import { Fahrzeug } from './fahrzeuge.js';
import { menge, LOOKS } from './figur.js';
import { V, klemm, weich } from './schwelle_hilfe.js';

const FARBEN = [0x3f7fc0, 0xe8e6e2, 0x4f9a5a, 0xd9a23a, 0x6b7280, 0x8a4fa0, 0x2f8f8a], TYPEN = ['kombi', 'stufe', 'gelaende', 'lieferwagen'];
// Parkende Wagen (grob = schnell gebaut) in den Einfahrten der Haeuser: liste [[hausnummer 0..8, typ?, farbe?], ...]
export function einfahrten(o, liste) {
  return liste.map(([h, typ, farbe], i) => {
    const H = o.punkte.haeuser[h], p = H.punkte.einfahrt, a = new Fahrzeug(typ || TYPEN[i % TYPEN.length], { grob: true, farbe: farbe ?? FARBEN[(h * 3 + i) % FARBEN.length] });
    a.g.position.set(p.x, 0.04, p.z - H.seite * 0.4); a.g.rotation.y = H.seite > 0 ? -Math.PI / 2 : Math.PI / 2; a.zeige({}, 0); o.scene.add(a.g); return a;
  });
}
// Wagen am Strassenrand
export function amRand(o, liste) { return liste.map(([x, z, r = 0, typ, farbe], i) => { const a = new Fahrzeug(typ || TYPEN[(i + 1) % TYPEN.length], { grob: true, farbe: farbe ?? FARBEN[(i * 2 + 1) % FARBEN.length] }); a.g.position.set(x, 0, z); a.g.rotation.y = r; a.zeige({}, 0); o.scene.add(a.g); return a; }); }
// Nachbarn als Gruppe: [[x, z, pose, look], ...]
export function leute(o, li, liste, extra = {}) { const m = menge([LOOKS.nachbar1], liste.map(([x, z, pose, look, q = {}]) => ({ x, z, y: Math.abs(z) > 4.05 ? 0.05 : 0, pose, look: LOOKS[look], ...q })), { licht: li, ...extra }); o.scene.add(m.g); return m; }
// Alle vorhandenen Briefkaesten samt Pfosten weg (oder nur die Kaesten: nackte Pfosten bleiben)
export function kahl(o, pfosten = false) { for (const k of o.punkte.briefkaesten) { k.zeige(false); k.pfosten.visible = pfosten; } }
export const lauf = (K, t) => { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * klemm((t - a) / (b - a)); };
export { V, weich, klemm };
