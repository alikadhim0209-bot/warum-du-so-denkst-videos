// Nur das Titelbild: Mo mit dem Ball hinter dem Ruecken, drei offene Tueren mit den Umrissen der drei Vaeter
import { THREE, mach, V, h, F, ball, schreibe, TITELSCHRIFT, CAST } from './dreimal_hilfe.js';
import * as O from './dreimal_orte.js';
import { folge } from './folge.js';
const schwarz = (f) => f.g.traverse((m) => { if (m.material?.uniforms) { const U = m.material.uniforms; for (const k in U) if (U[k].value?.isColor) U[k].value.set(0x0c0814); } if (m.material?.color) m.material.color.set(0x0c0814); });
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.25, thick: 1.2 };
  const sz = mach({ an: () => 0 }, 'titel', 0, (R) => O.strasse3(R), (o, { z }) => { const b = ball(o, 0.15, 0); for (const [x, c] of [[-3, '#ff3b2e'], [0, '#2f8cff'], [3, '#3ddc5a']]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, 1.075, -2.72); m.userData.kind = 'noink'; o.add(m); } const K = [[-0.15, 1.25, 2.75], [-0.15, 1.56, -2.6], 44]; return [[0, K, K, (t) => {
    for (const k of ['rot', 'blau', 'gruen']) { o.tu[k].auf(1); o.tu[k].hell(0.55); }
    schwarz(z('prot', [-3.1, 0, -2.2], { hand: { l: h([-0.36, 0.84], 'faust', { ellbogen: -1 }), r: h([0.36, 0.84], 'faust', { ellbogen: 1 }) } })); schwarz(z('pblau', [-0.08, 0, -2.2], { haelt: { r: 'telefonrueck' }, hand: { l: h([-0.27, 0.85]), r: h([0.4, 1.3], 'faust', { ellbogen: 1 }) } })); schwarz(z('pgruen', [2.8, 0, -2.2], { hand: { l: h([-0.5, 1.05], 'offen', { ellbogen: -1 }), r: h([0.5, 1.05], 'offen', { ellbogen: 1 }) } }));
    const X = -0.62, Z = 1.0; b.scale.setScalar(1.25); b.position.set(X + 0.27, 0.68, Z - 0.16); b.rotation.set(0.1, -0.3, 0);
    z('mo6gelb', [X, 0.3, Z], { gesicht: { augen: 'gross', brauen: 'traurig', mund: 'grinsen' }, blick: [0.5, -0.4], schweiss: 1, hand: { l: h(new V(X - 0.16, 0.68, Z - 0.03)), r: h(new V(X + 0.3, 0.76, Z - 0.1), 'faust', { ellbogen: 1 }) } }); }]]; },
    { ueber: (x) => { x.save(); x.translate(960, 190); x.rotate(-0.02); x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 250px ${TITELSCHRIFT}`; x.lineWidth = 50; x.strokeStyle = '#14101c'; const L = [['WELCHE', -330, '#ffffff'], ['TÜR?', 600, '#ffd21e']]; for (const [s, q] of L) x.strokeText(s, q, 0); for (const [s, q, f] of L) { x.fillStyle = f; x.fillText(s, q, 0); } x.restore(); } });
  return folge(R, { dauer: 5 }, [{ ...sz, bau: (...a) => { const o = sz.bau(...a), l = o.look; Object.defineProperty(o, 'look', { value: { ...T, ...l }, configurable: true }); return o; } }]);
}
