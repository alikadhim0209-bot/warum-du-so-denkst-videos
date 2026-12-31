// Folge "zahnarzt": 24 Einstellungen, Grenzen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// Fertig: ring, strasse, pinsel (zahnarzt_test.js). Alle anderen sind ROHBAU: richtige Kulisse, richtige Figuren, einfache Haltung, damit Schnitt und Ton schon passen.
// Weiterbau: je Einstellung eine Baufunktion (R, plan, S) -> { scene, look, cam, zeige(t) } schreiben und in der Tabelle eintragen; S.ab / S.bis = Filmzeit.
import { folge, Kamera } from './folge.js';
import { Koerper, LOOKS3, mantel, steht3, sitzt3, v3, innenort, zimmer, flur, strasse } from './zahnarzt_hilfe.js';
import { aufstellung, lampenring, hookschild, strassenbild, kitzelbild } from './zahnarzt_test.js';

const steht = (o, look, x, z, blick = 0, licht = 'praxis') => { const k = new Koerper(look, { licht }), s = k.s, a = 0.33 * (look.breit || 1); o.scene.add(k.g); return (cam, t) => { const p = v3(x, 0, z), d = v3(Math.sin(blick), 0, Math.cos(blick)), l = v3(d.z, 0, -d.x), h = (q) => p.clone().addScaledVector(l, q * a * s).setY(0.68 * s); k.zeige({ ...steht3(s, p, d, { hand: { l: h(1), r: h(-1) } }), gesicht: {} }, cam, t); }; };
const sitzt = (o, look, Z, latz) => { const k = new Koerper(look, { latz }); o.scene.add(k.g); return (cam, t) => k.zeige({ ...sitzt3(k.s, Z.stuhl, {}), gesicht: {} }, cam, t); };
// Kulissen: liefern Ort und Zeichner der Figuren
const ORTE = {
  zimmer1: (R) => { const o = innenort(R), Z = zimmer(o, 1, { lampe: false }); return [o, [sitzt(o, LOOKS3.ole, Z, 'zeichen')]]; },
  zimmer2: (R) => { const o = innenort(R), Z = zimmer(o, 2, { lampe: false }); return [o, [sitzt(o, LOOKS3.mia, Z, 'leer'), steht(o, LOOKS3.aerztin, 0.75, -0.6, -0.4)]]; },
  haus: (R) => { const o = innenort(R, { schatten: 8 }), A = zimmer(o, 1, { x: -2.36, lampe: false, decke: true }), B = zimmer(o, 2, { x: 2.36, lampe: false, decke: true }); return [o, [sitzt(o, LOOKS3.ole, A, 'zeichen'), sitzt(o, LOOKS3.mia, B, 'leer')]]; },
  flur: (R) => { const o = innenort(R), F = flur(o, { auf1: 0.7 }); return [o, [steht(o, LOOKS3.papa, 0.2, 1.1), steht(o, LOOKS3.ole, -0.95, 1.4, 0.2)]]; },
  strasse: (R) => { const o = strasse(R); return [o, [steht(o, LOOKS3.papa, 0.1, -4.4, 0, 'strasse'), steht(o, mantel('ole'), -0.7, -3.4, 0.4, 'strasse'), steht(o, mantel('mia'), 0.8, -4.6, -0.3, 'strasse')]]; },
};
// Rohbau mit einer weichen Bewegung: von K0 nach K1 ([Ort, Ziel, Winkel])
const roh = (ort, K0, K1) => (R, plan, S) => { const [o, L] = ORTE[ort](R), cam = new Kamera(K0[2]); return { scene: o.scene, look: o.look, cam, zeige(t) { cam.stelle([[S.ab, ...K0], [S.bis, ...K1]], t); for (const f of L) f(cam, t); o.zeige(t, cam); } }; };

export async function build(R, plan, q) {
  if (q?.get?.('test') === 'figuren') return folge(R, plan, [{ id: 'figuren', ab: 0, bau: aufstellung }]);
  const an = (w, n) => plan.an(w, n) - 0.06, sitz = plan.ende('Sitzt') + 0.1, komm = plan.ende('Komm Mia') + 0.15, pi = plan.ende('Ein Kitzelpinsel') + 0.55;
  return folge(R, plan, [
    { id: 'ring', ab: 0, bau: lampenring, ueber: hookschild },
    { id: 'puppenhaus', ab: an('Nebenan'), bau: roh('haus', [[-2.3, 1.5, 4.2], [-2.3, 1.1, 0], 50], [[0, 1.6, 9.6], [0, 1.35, 0], 50]) },
    { id: 'zahn', ab: an('Derselbe'), bau: roh('zimmer1', [[0.6, 1.5, 1.2], [0, 1.1, -0.5], 44], [[0.3, 1.4, 0.8], [0, 1.15, -0.5], 44]) },
    { id: 'zack', ab: an('Ole', 2), bau: roh('flur', [[0.4, 1.3, 4.6], [-0.4, 1.1, 0], 50], [[-0.6, 1.2, 3.9], [-0.2, 1.1, 0], 50]) },
    { id: 'uhr', ab: an('Und Mia'), bau: roh('flur', [[0, 2.3, 1.7], [0, 2.3, 0], 46], [[0, 1.5, 4.4], [0, 1.35, 0], 50]) },
    { id: 'spalt', ab: sitz, bau: roh('zimmer2', [[-0.9, 0.9, 3.0], [0, 0.8, 0], 34], [[-0.8, 0.9, 2.5], [0, 0.8, 0], 34]) },
    { id: 'auge', ab: sitz + 1.75, bau: roh('flur', [[1.0, 1.7, 2.4], [0.2, 1.72, 1.1], 34], [[0.8, 1.7, 2.1], [0.2, 1.74, 1.1], 32]) },
    { id: 'niewieder', ab: an('Die will'), bau: roh('flur', [[0.3, 1.5, 3.6], [0.1, 1.4, 1], 48], [[0.1, 1.6, 2.9], [0.1, 1.45, 1], 48]) },
    { id: 'strasse', ab: an('Ein halbes Jahr'), bau: strassenbild },
    { id: 'komm', ab: an('Komm'), bau: roh('strasse', [[-0.9, 1.2, -1.6], [0.1, 1.5, -4.4], 44], [[-0.5, 1.4, -2.0], [0.1, 1.6, -4.4], 42]) },
    { id: 'plumps', ab: komm, bau: roh('strasse', [[1.2, 0.8, -0.6], [-0.2, 0.9, -4], 50], [[0.8, 0.6, -0.9], [-0.1, 0.8, -4], 50]) },
    { id: 'zahnbuerste', ab: komm + 2.75, bau: roh('strasse', [[0, 0.6, 1.2], [0.2, 1.4, -5], 56], [[0.1, 2.4, 0.6], [0.3, 1.2, -5], 56]) },
    { id: 'stapf', ab: komm + 5.4, bau: roh('flur', [[1.6, 0.7, 3.4], [0.1, 1.0, 0.8], 50], [[1.0, 0.8, 3.4], [0, 1.05, 0.8], 50]) },
    { id: 'winkt', ab: an('Drinnen'), bau: roh('zimmer1', [[0, 1.6, 2.9], [0, 1.1, -0.3], 50], [[0, 1.5, 2.1], [0, 1.15, -0.4], 48]) },
    { id: 'klebt', ab: an('Am Bein'), bau: roh('flur', [[1.6, 0.9, 2.6], [0, 0.9, 1.2], 50], [[-1.5, 0.8, 3.4], [0, 0.9, 1.2], 48]) },
    { id: 'warum', ab: an('Warum'), bau: roh('flur', [[0.1, 1.9, 2.4], [0.2, 1.72, 1.1], 40], [[0.2, 1.9, 3.8], [0.1, 1.4, 1], 46]) },
    { id: 'haeuschen', ab: an('Forscher'), bau: roh('zimmer1', [[0.4, 1.3, 0.2], [-0.3, 1.1, -2.2], 40], [[-0.4, 1.25, 0.0], [-0.4, 1.05, -2.2], 40]) },
    { id: 'heimweg', ab: an('Und die Leute'), bau: roh('zimmer1', [[-1.2, 1.1, -0.6], [-0.3, 1.0, -2.2], 40], [[-0.2, 1.1, -0.8], [-0.3, 1.0, -2.2], 40]) },
    { id: 'zurueck', ab: an('Ein paar mehr'), bau: roh('zimmer1', [[-0.3, 2.3, -1.0], [-0.3, 0.9, -2.0], 46], [[-0.3, 2.0, -0.9], [-0.3, 0.9, -2.0], 46]) },
    { id: 'wielange', ab: an('Wie lange'), bau: roh('flur', [[0.2, 1.6, 3.2], [0.1, 1.9, 0], 48], [[0.1, 1.2, 3.8], [0.1, 1.3, 0], 48]) },
    { id: 'leer', ab: an('Er merkt'), bau: roh('haus', [[0, 1.6, 9.8], [0, 1.35, 0], 50], [[1.9, 1.5, 5.0], [2.2, 1.1, 0], 50]) },
    { id: 'spalt2', ab: an('Mias'), bau: roh('zimmer2', [[-0.9, 0.9, 3.0], [0, 0.8, 0], 34], [[-0.5, 1.0, 2.3], [0, 0.95, 0], 38]) },
    { id: 'pinsel', ab: an('Ein Kitzelpinsel'), bau: kitzelbild },
    { id: 'klettert', ab: pi, bau: roh('zimmer1', [[1.4, 1.2, 2.6], [0, 1.0, 0], 50], [[0.5, 1.4, 2.9], [0, 1.1, 0], 50]) },
    { id: 'papa', ab: an('Und wo'), bau: lampenring }, // Schleife: gleiche Kamera wie Bild 0; hier sitzt spaeter Papa, brauner Halbschuh fliegt
  ]);
}
