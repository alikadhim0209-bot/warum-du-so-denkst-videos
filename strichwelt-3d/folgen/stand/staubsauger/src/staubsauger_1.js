// Abschnitt 1: Hof (Sekunde 0), Laden, Lagerhalle
import * as H from './staubsauger_hilfe.js';
import * as Q from './staubsauger_raeume.js';
const { THREE, V, PI, klemm, weich, stoss, misch, buehne, schuesse, redet, effekt, tafel, txt, F9 } = H;

function hof1(R, plan, S) {
  const o = H.hof(R), b = buehne(o), { cam } = b, van = H.vanBau(o.W), la = H.lasterBau(o.W); van.g.position.x = H.VX; la.g.position.x = H.LX; o.dazu(van.g, la.g);
  const r = b.fig(H.RUDI, [5.5, 0, 1.95]), m = b.fig(H.MECH, [0, 0, 0], { groesse: 0.84 });
  const leute = b.menge(H.LEUTE, Array.from({ length: 17 }, (_, i) => ({ x: -3.6 + (i % 9) * 1.12 + (i > 8 ? 0.55 : 0), z: 7.3 + (i > 8 ? 1.25 : 0) + (i % 3) * 0.12, y: 0, nach: [1, 1, 0], pose: (t) => ({ haltung: ['jubelt', 'klatscht', 'winkt', 'haendehoch', 'jubelt'][i % 5], versatz: [0, 0.07 * Math.abs(Math.sin(t * 6.3 + i * 1.3))], gesicht: 'freude', ...(i === 3 || i === 12 ? { haltung: 'haelthoch', haelt: { was: 'schild', text: i === 3 ? 'LOS RUDI!' : 'FLÜGE HER!', breit: 96, hoch: 46 } } : {}) }) })));
  const konf = effekt.konfetti ? effekt.konfetti({ ort: [2, 3.2, 7.6], t0: plan.an('jubelt') - 0.2, dauer: 2.6 }) : null; if (konf) o.scene.add(konf.g);
  const t1 = plan.an('Mitten in seiner'), t2 = plan.an('Und ganz England'), t3 = plan.an('Der Fahrer kann'), t4 = plan.an('Vorne das Haus'), t4b = plan.an('Hinten Rudis'), t5 = plan.an('Dabei wollte'), t6 = plan.an('Was hat er'), rep = plan.an('reparieren');
  const L = [[0, [[4.9, 1.75, 6.5], [4.2, 1.5, 0.7], 42], [[4.75, 1.7, 5.6], [4.3, 1.5, 0.7], 40]], [t1, [[1.5, 2.6, 10.5], [-0.9, 1.5, 0], 50], [[0.2, 7.6, 14.5], [-0.9, 0.8, 0], 46]], [t2, [[2.9, 2.1, 1.9], [1.0, 1.45, 8], 50], [[0.6, 1.9, 2.1], [0.7, 1.5, 8], 50]], [t3, [[5.0, 1.85, 3.5], [3.2, 1.62, 0.4], 36], [[4.5, 1.8, 3.0], [3.2, 1.64, 0.4], 36]], [t4, { weg: [[t4, [6.1, 1.5, 6.2], [5.2, 1.3, 0], 46], [misch(t4, t4b, 0.55), [5.6, 1.6, 6.3], [4.6, 1.35, 0], 46], [t5, [-2.6, 1.9, 7.0], [-3.9, 1.75, 0], 50]] }], [t5, [[4.9, 1.95, 2.9], [3.25, 1.66, 0.4], 38], [[4.4, 1.9, 2.4], [3.25, 1.68, 0.4], 38]], [t6, [[2.0, 1.6, 6.2], [0.1, 1.35, 1.8], 40], [[1.2, 1.6, 5.0], [0.05, 1.42, 1.8], 40]]];
  return b.aus((t) => {
    const k = schuesse(cam, L, t, S.bis), hup = k === 3 ? Math.max(0, Math.sin((t - t3) * 9)) : 0, rt = k <= 1 ? 1 : k === 5 ? 0.3 : 0;
    van.zeige({ zittern: 1 + rt * 2, roll: 0.02 * rt * Math.sin(t * 13), federn: 0.02 * rt * Math.sin(t * 17), lenk: k === 3 ? 0 : 0.75 * Math.sin(t * 11) * Math.max(rt, 0.15) }, t); la.zeige({}, t); o.zeige(t, cam);
    const klopf = Math.abs(Math.sin(t * 8.5)), hau = new V(4.62, 1.16 + 0.16 * klopf, 0.9);
    if (k === 6) r.p(t, { haltung: 'verschraenkt', schaut: cam, gesicht: { augen: 'halb', brauen: t > plan.an('bloß') ? 'skeptisch' : 'normal', mund: 'schief' }, kopfneig: 0.08 * Math.sin((t - t6) * 2.2) }, [0.05, 0, 1.85]);
    else if (k === 4) r.p(t, { haltung: 'inhueften', schaut: cam, gesicht: 'frech' }, t < t4b ? [5.3, 0, 2.1] : [-0.15, 0, 1.9]);
    else r.p(t, { haltung: 'inhueften', sichtbar: k < 2 || k === 6, schaut: k === 0 ? cam : m.g, gesicht: k === 0 ? { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' } : 'frech', hand: { l: { ziel: hau, form: 'offen', vor: true } } });
    const zorn = { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' };
    van.fahrer(m, k === 5 ? { nach: undefined, richtung: 0.35, schaut: cam, gesicht: t > rep ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : 'unschuld', hand: { r: { ziel: H.W3(van.k, [1.06, 1.62 + 0.03 * Math.sin(t * 7), 0.75]), form: 'faust', vor: true } }, haelt: { r: { was: 'kreuzschluessel', winkel: 1.1 } } } : k === 3 ? { gesicht: { ...zorn, mund: hup > 0.2 ? 'schrei' : 'zaehne' }, neigung: 0.08 * hup, roetung: 0.5 } : { gesicht: k === 2 ? 'ertappt' : { ...zorn, mund: Math.sin(t * 9) > 0 ? 'schrei' : 'zaehne' }, schweiss: 0.6, neigung: 0.04 * Math.sin(t * 11), roetung: 0.35 }, cam, t);
    leute.zeige(cam, t); konf?.zeige(t, cam);
  }, { ende: t1 });
}
function laden1(R, plan, S) {
  const o = Q.laden(R), b = buehne(o), { cam } = b, t0 = plan.an('Dafür'), t1 = plan.an('In einen Laden'), t2 = plan.an('die keiner'), v = b.fig(H.VERK, [-4.2, 0, -0.15]);
  const M = [['MAI', '1993'], ['FEBRUAR', '1993'], ['NOVEMBER', '1992'], ['AUGUST', '1992']], kal = new THREE.Group(); kal.position.set(4.3, 1.6, -2.93); o.scene.add(kal); const rk = tafel(0.86, 1.0, (c, w, h) => { c.fillStyle = '#7a4424'; c.fillRect(0, 0, w, h); }, { px: 200 }); kal.add(rk);
  const bl = M.map(([a, j], i) => { const g = new THREE.Group(); g.position.set(0, 0.42, 0.012 + i * 0.004); const q = tafel(0.76, 0.84, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = ['#3f9a58', '#3f78c4', '#c87a2a', '#d8452e'][i]; c.fillRect(0, 0, w, h * 0.34); txt(c, a, w / 2, h * 0.18, h * 0.17, '#ffffff', { max: w * 0.88 }); txt(c, j, w / 2, h * 0.49, h * 0.17, '#17131c'); c.strokeStyle = '#9aa0ac'; c.lineWidth = 3; for (let x = 0; x < 7; x++) for (let y = 0; y < 4; y++) c.strokeRect(w * (0.06 + x * 0.126), h * (0.62 + y * 0.085), w * 0.126, h * 0.085); }, { px: 800, leucht: 0.25, seite: THREE.DoubleSide }); q.position.y = -0.42; q.material.side !== undefined && (q.material.side = THREE.DoubleSide); g.add(q); kal.add(g); return g; });
  const fl = new H.Ding({ was: 'zettel' }); const d0 = t1 - t0;
  return b.aus((t) => {
    const L = [[t0, [[4.1, 1.62, -0.7], [4.25, 1.55, -2.9], 42], [[4.15, 1.62, -1.0], [4.25, 1.53, -2.9], 42]], [t1, [[2.6, 1.9, 3.2], [-1.2, 1.2, -1.4], 46], [[3.3, 2.1, 4.3], [-0.8, 1.15, -1.4], 52]], [t2, [[-1.2, 1.65, 1.1], [-4.0, 1.4, -0.05], 42], [[-1.6, 1.62, 0.9], [-4.05, 1.42, -0.1], 40]]], k = schuesse(cam, L, t, S.bis);
    bl.forEach((g, i) => { const a = t0 + 0.25 + i * d0 * 0.24, u = i ? weich(a - 0.16, a + 0.16, t) : 1; g.visible = u > 0.01; g.rotation.x = -(1 - u) * 2.6; });
    const g1 = weich(t2 + 0.15, t2 + 0.6, t) * (1 - weich(S.bis - 0.35, S.bis, t)); o.tuer.auf(0);
    v.p(t, { haltung: k === 2 ? 'steht' : 'denkt', richtung: 0.45, gesicht: k === 2 ? { augen: g1 > 0.3 ? 'zu' : 'muede', brauen: 'traurig', mund: g1 > 0.3 ? 'offen' : 'wellig' } : { augen: 'muede', brauen: 'traurig', mund: 'wellig' }, nick: -0.16 * g1, neigung: 0.03 * Math.sin(t * 1.3), ...(k === 2 ? { arme: { l: 'haengt', r: 'haengt' }, hand: { r: { ziel: [0.55, 1.05], form: 'offen' }, l: { ziel: [0.15, 1.05], form: 'offen' } } } : {}) });
  });
}
function lager(R, plan, S) {
  const o = Q.halle(R, { art: 'lager' }), b = buehne(o), { cam } = b, T = [], n = 7; for (let y = 0; y < n; y++) { const k = n - y; for (let i = 0; i < k * 2 - 1; i++) for (let j = 0; j < Math.min(3, k); j++) T.push({ p: [(i - k + 1) * 0.74 + 0.06 * Math.sin(i * 7 + y), y * 0.6, -2.6 - j * 0.66 + 0.05 * Math.sin(i * 3 + y)], r: [0, 0.09 * Math.sin(i * 5 + y * 3), 0] }); } for (const [x, z, h] of [[-6.6, -3.4, 4], [-7.4, -3.2, 3], [6.7, -3.4, 5], [7.5, -3.3, 3], [-6.4, 0.4, 2], [6.9, 0.2, 2]]) for (let y = 0; y < h; y++) T.push({ p: [x, y * 0.6, z], r: [0, 0.1 * Math.sin(y * 4 + x), 0] });
  o.g.add(Q.kartons(o.W, T), Q.viele(o.W, [[-2.9, -0.6], [-3.9, 0.2], [3.1, -0.5], [4.2, 0.3], [-5, -0.4], [5.3, -0.7]].map(([x, z], i) => ({ p: [x, 0, z], r: [0, i, 0], s: 1.3 })))); o.fertig(); const c = b.fig(H.CHEF, [0, 3.78, -2.2]), st = effekt.staub({ ort: [0, 4.2, -2.2], t0: S.ab, dauer: 2, groesse: 0.5 }); o.scene.add(st.g);
  return b.aus((t) => { const u = plan.an('Bergen'); schuesse(cam, [[S.ab, [[1.6, 1.3, 8.2], [0.2, 1.5, -2.6], 48], [[0.7, 5.0, 4.4], [0, 4.35, -2.4], 48]]], t, S.bis); c.p(t, { haltung: 'sitzt', sitzhoehe: 0.43, schaut: t > u ? cam : undefined, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'traurig' }, arme: 'schultert', schweiss: 0.4, nick: 0.04 * Math.sin(t * 2.4) }); st.zeige(t, cam); });
}
export default (plan) => [
  { id: 's1hof', ab: 0, bau: hof1, ueber(x, t, B, H_) { const e = plan.an('Mitten in seiner'); if (t > e) return; const u = 1, q = B / 1920; x.save(); x.scale(q, q); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `900 128px ${F9}`; const s = 1 + 0.03 * Math.sin(t * 5); x.translate(960, 152); x.scale(s, s); x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText('LÖSEGELD: ZWEI FLÜGE', 0, 0); x.fillStyle = '#ffcf33'; x.fillText('LÖSEGELD: ZWEI FLÜGE', 0, 0); x.restore(); } },
  { id: 's1laden', ab: plan.an('Dafür'), bau: laden1, rein: { art: 'reissrechts', dauer: 0.3 } },
  { id: 's1lager', ab: plan.an('Die Firma sitzt'), bau: lager },
];
