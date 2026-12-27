// hilf_marine_ace.js – gemeinsame Bausteine der Szenen D bis I (aceleben01): Schiffe stellen, Ace in Ketten am Pfahl, direkte Kamera ohne Kopfschutz.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { punktWelt as schiffPunkt } from '/flach2d/schiffe_ace_plus.js';
import { ruhe, armZu, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { form } from '../motor/effekte2d.js';
import { figur, gruppe, setzeEbene } from './hilf_plus.js';
import { zeig, knieSitz } from './hilf_ace.js';

/** Schiff auf die Bühne stellen. Weitere Optionen (variante, schicht, strich) gehen an den Erzeuger. */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene); Object.assign(s.zustand, zustand); s.aktualisiere(); s.ebene = ebene; return s;
}
/** Schiff in zwei Schichten [hinten, vorn]; Figuren an Bord liegen auf Ebenen dazwischen. */
export function stellePaar(b, erstelle, { ebeneHinten = 50, ebeneVorn = 70, ...o } = {}) {
  return [stelle(b, erstelle, { ...o, schicht: 'hinten', ebene: ebeneHinten }), stelle(b, erstelle, { ...o, schicht: 'vorn', ebene: ebeneVorn })];
}
/** Figur auf einen Punkt des Schiffs stellen (Grundhaltung ruhe, Neigung = Schaukelwinkel). */
export function anBord(fig, schiff, name, t, { seed = 1, dx = 0, dy = 0 } = {}) {
  const q = schiffPunkt(schiff, name); ruhe(fig, t, { seed, x: q.p[0] + dx, y: q.p[1] + dy }); fig.wurzel.rotation.z = q.a; return q;
}
/** Kamera direkt auf [x, y, zoom], ohne Kopfschutz und Rahmen-Korrektur; u = 0…1 der Einstellung gibt eine kleine Fahrt [dx, dy]. */
export function direkt(b, K, u = 0, fahrt = [0, 8]) {
  const schutz = b.__plus; b.__plus = []; b.schaue(K[0] + fahrt[0] * u, K[1] + fahrt[1] * u, K[2], 0); b.__plus = schutz;
}
/**
 * Ace kniet in Seestein-Ketten auf dem Gerüst, Arme seitlich nach außen gezogen (Pose knien_ketten; Schellen und Ketten zeichnet die Figur).
 *   const am = aceKniet(b, { x, y });   je Bild: am.stelle(t, { kopf, zug, gesicht, lid, blick }); … am.fertig();
 * kopf 0…1 = gesenkt, zug 0…1 = er zerrt an den Ketten (Fäuste rucken nach innen).
 */
export function aceKniet(b, { x, y, massstab = 0.46, ebene = 62, pfosten = true }) {
  const g = gruppe(b, ebene - 3), f = massstab / 0.46;                                                // zwei Pfosten mit Ring: dort enden die Ketten
  if (pfosten) for (const s of [-1, 1]) { const px = x + s * 268 * f, h = 452 * f; g.add(form(b.stil, [[px - 17, y], [px + 17, y], [px + 14, y + h], [px - 14, y + h]], 0x6a5040, { ordnung: 0 })); g.add(form(b.stil, [[px - 22, y + h - 4], [px + 22, y + h - 4], [px + 22, y + h + 16], [px - 22, y + h + 16]], 0x4a4a54, { ordnung: 1 })); }
  const ace = figur(b, erstelleAce, { x, y, massstab, ebene, name: 'ace', ketten: true, hut: false });
  return {
    ace, zeig(an) { zeig(ace, an); g.visible = !!an; },
    stelle(t, { kopf = 1, zug = 0, gesicht = 'traurig', lid = null, blick = null } = {}) {
      const bebt = zug * 5 * Math.sin(t * 31), K = ace.knochen;
      ruhe(ace, t, { seed: 5, x: x + bebt, y, staerke: 0.5 });
      knieSitz(ace, 1, { hoch: 0.8 + 0.1 * zug });                            // Arme seitlich nach außen gezogen, nie über Kreuz
      ace.zustand.arm = { L: 'vor', R: 'vor' }; ace.zustand.hand = { L: 'faust', R: 'faust' };
      const dy = 60 * zug + 6 * Math.sin(t * 1.9); armZu(ace, 'L', [330 - 40 * zug, 520 + dy], 0.5, 1); armZu(ace, 'R', [-330 + 40 * zug, 520 + dy * 0.8], -0.5, 1);
      K.kopf.rotation.z = 0.05 + kopf * (0.15 + 0.02 * Math.sin(t * 1.4)); K.hals.rotation.z = 0.12 * kopf; K.brust.rotation.z = 0.04 * kopf - 0.03 * zug;
      gefuehl(ace, gesicht); if (lid != null) ace.zustand.lid = lid; if (blick) ace.zustand.blick = blick;
    },
    fertig() { fertig(ace); },
  };
}
