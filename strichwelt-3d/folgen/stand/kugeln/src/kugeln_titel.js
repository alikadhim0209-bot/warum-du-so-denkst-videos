// Titelbild der Folge "kugeln" (eigene Szene, kein Teil des Films): bild.py . kugeln_titel 1
import { folge, Kamera } from './folge.js';
import * as H from './kugeln_hilfe.js';
import { V, NILS, KAI, SZ, licht, Figur, schnitte } from './kugeln_hilfe.js';
const titel = () => ({ id: 'titel', ab: 0, ueber: (c, t, B, Ho) => { for (const [s, y, g, f] of [['SCHIFF GEHOBEN.', 235, 100, '#ffffff'], ['DAMIT?!', 415, 210, '#ffd23a']]) { c.save(); c.translate(B / 2, y); c.rotate(-0.03); c.font = `900 ${g}px "Libre Franklin"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#14141c'; c.lineWidth = g * 0.2; c.strokeText(s, 0, 0); c.fillStyle = f; c.fillText(s, 0, 0); c.restore(); } }, bau(R) {
  const h = new H.Hafen(R, { stimmung: 'morgen', schiff: {}, kran: false, grund: false, schatten: 30 }), li = licht(h.o), cam = new Kamera(46), n = new Figur(NILS, { licht: li }), E = new H.Kugeln(1, { r: 0.13, fein: 6, linie: 'ja' }), F = new H.Kugeln(300, { r: 0.13, fein: 2, linie: 'ja' }), ba = new H.Baeche(h.schiff.g, h.schiff.kanten); h.scene.add(n.g, E.g, F.g); const N = new V(26.3, KAI, -1.55);
  return { scene: h.scene, look: { ...h.look, line: 0.66, far: 130, bloom: 0.4, thick: 1.3 }, cam, zeige(t) {
    schnitte(cam, [[0, [[0, [27.2, 2.75, -3.6], [23.6, 3.45, 4], 50], [3, [27.2, 2.75, -3.6], [23.6, 3.45, 4], 50]]]], t); h.schiff.lage([2, -3.3, SZ], { roll: 0.05, kipp: 0.03 }); h.schiff.zeige(t, { unter: 0, nass: 1 }); ba.zeige(t, 1); h.welle = { stark: 0.9, schaum: { x: 2, z: SZ, hx: 23.5, hz: 3.6, a: 1, w: 3.4 } }; n.g.position.copy(N);
    const r = new V(1, 0, 0).applyQuaternion(cam.quaternion), p = N.clone().addScaledVector(r, 0.47).add(new V(0, 0.98, 0)); p.addScaledVector(new V().subVectors(cam.position, p).normalize(), 0.5);
    E.zeige(t, (k, q) => { q.x = p.x; q.y = p.y + 0.15; q.z = p.z; }); F.zeige(t, (k, q, z) => { q.x = 2 + (z[0] - 0.5) * 50; q.z = SZ - 4 - 8 * z[1]; q.y = h.hoehe(q.x, q.z, t) + 0.05; });
    n.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'grinsen' }, hand: { r: { ziel: p, form: 'offen', vor: true, zeig: 1.5 } }, arme: { l: 'inhueften' } }, cam, t); h.zeige(t, cam, { fokus: [25, 0, 2] }); } };
} });
export async function build(R, plan) { return folge(R, plan, [titel()]); }
