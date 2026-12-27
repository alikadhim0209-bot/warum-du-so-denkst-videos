// Finale auf der Bruecke, neu: Festhalten, Laerm, Kampf, Brand, Sprung, Sturz ins Wasser. Baut auf mama-teil4.js auf (X.br) und ersetzt dessen Einstellungen.
import { brand, koerperBrand, verkohlbar } from '/feuer-mama.js'; import { mH, mischF, umfass, auflegen, FINGER } from '/wesen-mama.js';
export default function (X) {
  const { THREE, plan, E, A, S, v, ns, cl, zug, mix, weich, zw, li, im, ich, stell, H, KAM } = X, { w, a, P, T, D, C, G0, W0, lage, halten, sitz, zu, POL, plus, HOCH, wagZ } = X.br, PI = Math.PI, G = PI / 180, { sin, cos } = Math, V3 = THREE.Vector3;
  const feu = X.feu = brand({ n: 360, rauch: 64, funken: 150 }); w.s.add(feu); verkohlbar(D);
  // Brand am Wesen: k = Ausbreitung, bo = Feuer am Boden, zug = Geschwindigkeit des Koerpers (Flammen bleiben zurueck)
  const brenne = X.brenne = (t, k, o = {}) => { feu.zeit(t, { segmente: k > 0 ? koerperBrand(D, k).map((s) => (o.dampf ? [s[0], s[1], s[2], s[3] * o.dampf] : s)) : [], kam: KAM, ...o }); };
  A.FEUER = (t, u) => { const r = lage(t, { licht: [C - .6, 2.6, 61], hell: 2, look: 'schock' }); T.feuer.visible = false; D.stell(t, { ort: [1.9, 63.4, 190], zustand: 'aufrecht', schwarz: .9, maul: .9, emo: [[0, 'schrei']] }); const k = li(t, 509.8, 513); D.kohle(li(t, 510.6, 516), 1, t); ich.kopf(t, { p: v(3, 1.3, 56.6), z: v(2, 1.5, 63.4), fov: 42 }); ich.haende(t); brenne(t, k, { boden: [[1.9, 0, 63.4, .7, k]] }); return r; };
}
