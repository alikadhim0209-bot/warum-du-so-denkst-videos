// Titelbild: Mira erschrocken, Ziege mit Unterhose, dahinter die Feuerwand
import * as H from './ziegen_hilfe.js';
export async function build(R) {
  const b = H.buehne(R, { stimmung: 'ziegenfeuer', ziegen: 20, feuer: { n: 620 }, bodo: false }), hose = new H.Hose(); b.h.scene.add(hose.g);
  const o = { scene: b.scene, cam: b.cam, look: { line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...b.look }, zeige(t) {
    H.schnitte(b.cam, [[0, [[0, [-11.3, 1.32, 0.0], [-11.3, 1.5, -3], 46], [9, [-11.3, 1.32, 0.0], [-11.3, 1.5, -3], 46]]]], t);
    b.h.stand({ fress: 1, busch: 1, front: -5.5, glut: 1 }); b.F.zeige(t + 3, b.cam, { kraft: 1, hoch: 2.3, mitte: -11.3, breite: 14, wind: [0.06, 0.2], rauch: 1, funken: 1 });
    b.H.zeige([{ x: -11.95, z: -3.0, r: -1.15, s: 1.12, fell: 0, saat: 3, name: 'dieb', fein: 1, kau: 1, kopf: 0.3, dreh: -0.15, ohr: 0.3 }], b.cam, t);
    hose.zeige({ M: H.aufKopf(b.H, 'dieb'), ...H.KOPFHOSE(1) }, t);
    b.setz(b.mira, -10.97, -2.65).zeige({ haltung: 'haareraufen', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, blinzeln: false }, b.cam, t); b.h.zeige(t, b.cam);
  } };
  return { duration: 5, frames: () => [{ szene: 0, alpha: 1, dx: 0, dy: 0 }], shot: (k, t) => { o.zeige(t); return o; } };
}
