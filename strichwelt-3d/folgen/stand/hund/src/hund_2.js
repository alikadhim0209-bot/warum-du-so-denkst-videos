// Folge "hund", Fahrten 5-7: Aufnahme der Tuerkamera, das Handy, der Kuehlschrank
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { fliege } from './fahrten.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './hund_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE, OPT, welt } from './hund_hilfe.js';
import { VORN } from './hund_1.js';
const SCHLAF = variante(LOOKS.dale, { kleidung: 'overall', farbe: '#8fd0ff', streifen: '#ffffff', hose: '#8fd0ff', guertel: null, hut: { art: 'zipfel', farbe: '#e5432f' } });
const gabel = (c, z) => { c.lineCap = 'round'; for (const [f, b] of [['#1c1320', 5.4], ['#e6ecf4', 2.6]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -8); for (const x of [-4.5, 0, 4.5]) { c.moveTo(x, -9); c.lineTo(x, -18); } c.moveTo(-4.5, -9); c.lineTo(4.5, -9); c.stroke(); } };

// ---------- 5: Bild der Tuerkamera, nachts um drei ----------
const nacht = (plan) => ({ id: 'nacht', ab: plan.an('Nachts um') - 0.06, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(56); welt(o, undefined, 0.02);
  const m = new Figur(SCHLAF, { licht: li }), d = H.dackel(o.W), ti = H.tisch(o.W), to = H.torte(o.W); o.scene.add(m.g, d.g, ti, to); ti.position.set(3.5, 0.05, 10.6); to.position.set(3.5, 0.84, 10.6); o.licht([2.4, 3.4, 13.6], { farbe: 0xffd9a0, k: 22, weite: 11 }); d.g.position.set(1.75, 0.05, 11.5);
  const rec = effekt.rec({ tempo: 0, datum: '14.06.2026', uhr: '03:00:12 AM', einheit: '', links: 'REC', unten: ['KAMERA 1', ''] }); o.scene.add(rec.g);
  const tJ = plan.an('Jemand'), tA = plan.an('Die Augen'), tG = plan.an('In der Hand'), tE = plan.an('Gabel') + 0.15;
  return { scene: o.scene, get look() { return { ...o.look, sat: 0.42, con: 1.12 }; }, cam, zeige(t) {
    fliege(cam, [[S.ab, [1.2, 3.1, 15.3], [2.5, 0.75, 11.0], 58], [tA, [1.3, 3.0, 15.1], [2.6, 0.85, 11.0], 52], [S.bis, [1.6, 2.7, 14.6], [2.85, 1.0, 10.8], 46]], t);
    const u = klemm((t - tJ + 0.6) / (tA + 0.2 - tJ + 0.6)), x = 2.35 + 0.35 * u, z = 15.2 - 4.6 * u, geht = u > 0 && u < 1; m.g.visible = u > 0; m.g.position.set(x, 0.05, z);
    const isst = t > tE; m.zeige({ ...(geht ? { haltung: 'schleicht', nach: [3.4, 1, 9], laufphase: z / 0.8 } : { haltung: 'steht', nach: cam }), neigung: 0.05 * Math.sin(t * 3), haelt: { r: gabel }, ...(geht ? { arme: { l: 'haeltvor', r: 'haelthoch' } } : { arme: { l: 'haengt', r: isst ? (Math.sin(t * 13) > 0 ? 'isst' : 'haeltvor') : 'haelthoch' } }), gesicht: { augen: 'zu', brauen: 'normal', mund: isst ? 'offen' : 'laecheln' } }, cam, t);
    to.userData.rest(1 - weich(tE, S.bis - 0.1, t)); d.g.rotation.y = -2.4 + 0.7 * weich(tA, tA + 0.5, t); d.zeige({ liegt: 1, zu: t < tA ? 1 : 0, blick: [0, 0.5] }, t); rec.zeige(t, cam); o.fokus = new V(2.5, 0, 12); o.zeige(t, cam);
  } };
} });

// ---------- 6: dreimal das Video, dann derselbe Blick wie der Hund; Umarmung ----------
const video = (plan) => ({ id: 'video', ab: plan.an('Er schaut') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(46); welt(o);
  const m = new Figur(LOOKS.dale, { licht: li }), d = H.dackel(o.W); o.scene.add(m.g, d.g); m.g.position.set(2.5, 0.05, 10.0); const tD = plan.an('Dann guckt'), tS = plan.an('Sehr schuldig'), tV = plan.an('Der Hund verzeiht');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [1.9, 1.75, 6.4], [2.6, 1.3, 10], 46], [tD, [2.5, 1.55, 5.3], [3.0, 1.1, 10], 46], [tS, [3.0, 1.2, 5.6], [3.1, 0.9, 10], 46], [tV + 0.3, [3.2, 1.15, 5.9], [3.0, 0.85, 10], 45], [S.bis, [3.5, 1.2, 6.0], [2.9, 0.85, 10], 44]], t, { wackeln: 0.006 });
    const k = weich(tS - 0.15, tS + 0.35, t), hin = weich(tV, tV + 0.5, t), n = Math.floor(klemm((t - S.ab) / (tD - S.ab)) * 2.99);
    d.g.position.set(3.75 - 0.3 * hin, 0.05, 9.7); d.g.rotation.y = VORN + 0.9 * (1 - hin) + 1.0 * hin; d.zeige({ schuld: 0, wedel: hin, lauf: hin > 0 && hin < 1 ? hin * 2 : null, kopf: -0.6, blick: [0, 0.3] }, t);
    m.zeige({ haltung: k > 0.5 ? 'kniet' : 'steht', nach: t < tD ? cam : d.g, ...(t < tD ? { haelt: { r: 'telefon' }, arme: { l: n > 0 ? 'fassungslos' : 'inhueften', r: 'haeltvor' } } : hin > 0.6 ? { hand: { r: { ziel: d.g.position.clone().add(new V(-0.05, 0.62, -0.32)), vor: true } }, arme: { l: 'schoss' } } : { arme: { l: 'schoss', r: 'schoss' } }), blick: t < tD ? [0.5, 0.6] : undefined, gesicht: t < tD ? [{ augen: 'offen', brauen: 'skeptisch', mund: 'schief' }, 'staunt', 'schreck'][n] : hin > 0.6 ? 'freude' : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, roetung: t > tD ? 0.35 : 0 }, cam, t); o.fokus = new V(3, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 7: der Kuehlschrank im Garten, davor der Hund ----------
const wache = (plan) => ({ id: 'wache', ab: plan.an('Aber seitdem') - 0.08, rein: { art: 'blende', dauer: 0.4 }, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(48); welt(o, undefined, 0.2);
  const m = new Figur(SCHLAF, { licht: li }), d = H.dackel(o.W), k = H.kuehlschrank(o.W); o.scene.add(m.g, d.g, k); k.position.set(3.6, 0.05, 11.0); d.g.position.set(3.5, 0.05, 9.8); o.licht([3.0, 3.2, 8.0], { farbe: 0xffe0b0, k: 26, weite: 12 }); const tK = plan.an('Kühlschrank');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [3.9, 1.0, 7.2], [3.55, 0.6, 9.9], 46], [tK - 0.2, [3.5, 1.35, 5.8], [3.3, 0.95, 10.2], 48], [S.bis, [2.9, 1.7, 4.4], [2.9, 1.15, 10.4], 49]], t, { wackeln: 0.005 });
    const u = klemm((t - tK + 1.2) / 1.7), x = 0.2 + 2.0 * u; m.g.position.set(x, 0.05, 10.3); m.zeige({ haltung: u < 1 ? 'schleicht' : 'steht', nach: u < 1 ? [6, 1, 10.3] : [4.5, 1, 8.5], laufphase: x / 0.8, haelt: { r: gabel }, arme: { l: 'haeltvor', r: 'haelthoch' }, gesicht: { augen: 'zu', brauen: 'normal', mund: 'laecheln' } }, cam, t);
    const w = weich(tK + 0.35, tK + 0.6, t); d.g.rotation.y = VORN; d.zeige({ liegt: 1 - 0.7 * w, zu: 1 - w, kopf: -0.75 * w, blick: [0.8 * w, 0.4], schuld: 0 }, t); o.fokus = new V(3, 0, 10); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [nacht(plan), video(plan), wache(plan)];
