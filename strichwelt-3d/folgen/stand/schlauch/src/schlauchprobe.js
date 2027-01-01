// Probe der neuen Teile: je Sekunde ein Blick
import { folge, Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { Figur } from './figur.js';
import { Fahrzeug } from './fahrzeuge.js';
import * as H from './schlauch_hilfe.js';
const { V, THREE } = H;
export async function build(R, plan, q) {
  const st = q.get?.('st') || 'morgen', B = JSON.parse(q.get?.('b') || '[[[-3,1.3,1.5],[1,0.6,9],50]]'), h = +(q.get?.('h') || 0.73), f = q.get?.('f'), d = +(q.get?.('d') || 0);
  const o = H.strasse(R, st, {}), cam = new Kamera(50), P = new H.Pumpe(o), tom = new Figur(H.TOM, { licht: H.licht(o, st) }), kal = new Figur(H.KALLE, { licht: H.licht(o, st) }), F = o.flut, T = H.TONNFARB.map((c) => H.rolltonne(o, c)), gr = H.grill(o), sm = H.stamm(o), rr = H.rettungsring(o), wa = H.wanne(o), hz = H.treibholz(o), a = new Fahrzeug('kombi', { farbe: 0xffc21c, schild: 'KALLE 1', glasFront: .5, glasSeite: .5 }); o.scene.add(tom.g, kal.g, ...T, gr, sm, rr, wa, a.g);
  P.g.position.set(3.2, H.RASEN, 10.9);
  const S = { id: 'p', ab: 0, bau: () => ({ scene: o.scene, look: { ...o.look, line: .66, thick: 1.2 }, cam, zeige(t) {
    const k = B[Math.min(B.length - 1, Math.floor(t))]; fliege(cam, [[0, ...k], [99, ...k]], t, { boden: 0.1 });
    F.zeige(h, t, { ringe: [[5, 3, .3, .8], [-3.5, 5.5, .35, .8], [-1, 4, .35, .7]] }); o.ring.zeige({ fuell: f ? (s) => H.klemm((+f - s) / 2.4) : 1, dellen: d ? [{ s: 4, tief: d, breit: 1.1 }] : [] }, t);
    const [A, C] = P.zeige(H.hub(t)); tom.g.position.set(4.6, H.RASEN, 11.0); tom.zeige({ haltung: 'steht', beine: 'breit', nach: Math.PI, schaut: cam, neigung: -.1 * H.hub(t), hand: { l: { ziel: A, vor: true, form: 'faust' }, r: { ziel: C, vor: true, form: 'faust' } }, gesicht: 'frech' }, cam, t);
    T.forEach((g, i) => H.treibe(g, F, -5 + i * 1.5, 5.5 - i * .8, t, { tief: .34, dreh: i, kipp: [.12 * (i - 1), .1] })); H.treibe(gr, F, 5, 3, t, { tief: .55, dreh: t * .4, kipp: [.15, .1] }); H.treibe(sm, F, -1, 6.6, t, { tief: .05, dreh: 1.2, l: 1.5 }); H.treibe(rr, F, 2.2, 6.6, t, { tief: -.02, dreh: 0 }); rr.rotation.x = -1.25; H.treibe(wa, F, 1.5, 1.5, t, { tief: .3, dreh: Math.PI, l: .7 }); H.treibe(a.g, F, 9, 0, t, { tief: .42, dreh: .5, l: 2, b: .8, kipp: [-.06, 0] }); a.zeige({ licht: 1, blinker: 'warn' }, t); hz(F, t);
    kal.g.position.set(wa.position.x - .25, wa.position.y - .25, wa.position.z); kal.zeige({ haltung: 'sitzt', sitzhoehe: .35, schaut: cam, gesicht: 'betroffen' }, cam, t);
    o.zeige(t, cam); } }) };
  return { ...folge(R, { ...plan, dauer: 99, w: [], s: [] }, [S]), duration: 99 };
}
