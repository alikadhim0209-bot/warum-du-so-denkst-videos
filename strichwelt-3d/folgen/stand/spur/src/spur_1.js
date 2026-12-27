// Folge "spur", Fahrten 1-3: Wechsel, Kind im Bus, der Denkfehler von oben
import { Kamera } from './folge.js';
import { autobahn } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './spur_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE } from './spur_hilfe.js';
export const AB = { verkehr: 0.6, eigene: 0, werbung: [], bruecken: [95], portal: [], donut: [], hutbaum: [] };
export const A = 0, B = 3.7;
export const GELB = { typ: 'limo', farbe: 0xffd21e, schild: 'RUHE 7' };

// ---------- 1: rueber, steht, zurueck, steht, und dann die Oma. Eine Fahrt vor dem Wagen ----------
const wechsel = (plan) => ({ id: 'wechsel', ab: 0, bau(R, plan, S) {
  const st = 'tag', o = autobahn(R, { stimmung: st, ...AB }), li = licht(o, st), cam = new Kamera(50); H.weltA(o);
  const h = H.heldAuto(o, LOOKS.dale, li), k0 = H.kolonne(o, A, { n: 13, von: -9, luecke: [0, -3], saat: 3 }), k1 = H.kolonne(o, B, { n: 12, von: -8, luecke: [0], saat: 4 }), k2 = H.kolonne(o, -3.7, { n: 6, von: -5, saat: 7 }), oma = new Figur(LOOKS.oma, { licht: li }), ro = H.rollator(o.W); o.scene.add(oma.g, ro);
  const t1 = 0.35, t2 = plan.an('zieht'), tO = plan.an('Sogar'), tb = plan.an('bleibt');
  // Spur A laeuft, solange er in B steht, und umgekehrt
  const laeuft = (t, a, b) => { const u = klemm(t - a, 0, b - a); return u * u / (u + 0.35); };
  const a0 = plan.an('Drüben') - 0.5, wA = (t) => 23.3 * laeuft(t, a0, t2 + 0.25) / laeuft(t2 + 0.25, a0, t2 + 0.25), wB = (t) => 5.4 * laeuft(t, plan.an('Und wieder') - 0.3, S.bis + 1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u1 = weich(t1, t1 + 0.8, t), u2 = weich(t2, t2 + 0.85, t), z = A + (B - A) * (u1 - u2), X = -1.5 + 2.2 * weich(t1 - 0.3, t1 + 0.95, t) + 1.9 * weich(t2 - 0.25, t2 + 1.0, t), sch = u1 > 0 && u1 < 1 ? Math.sin(Math.PI * u1) : u2 > 0 && u2 < 1 ? -Math.sin(Math.PI * u2) : 0;
    h.g.position.set(X, 0, z); h.g.rotation.y = -0.8 * sch; h.g.rotation.x = -0.035 * sch; h.a.zeige({ strecke: X, lenk: -0.5 * sch, blinker: sch > 0 ? 'R' : sch < 0 ? 'L' : undefined, bremslicht: Math.abs(sch) < 0.1 ? 1 : 0, nick: -0.03 * stoss(t, tb, 0.4, 3), fensterFL: 1, fensterFR: 1 }, t);
    k0.zeige(wA(t), t, t < plan.an('Drüben') - 0.5 ? 1 : 0); k1.zeige(wB(t), t, t < plan.an('Und wieder') ? 1 : 0); k2.zeige(0.3 * t, t, 0);
    fliege(cam, [[0, [7.0, 3.4, 0.5], [0, 0.9, 0.1], 52], [t1 + 0.9, [6.6, 3.0, 3.2], [1.4, 1.0, 2.9], 50], [plan.an('Drüben'), [6.3, 2.9, 3.2], [1.4, 1.0, 3.1], 51], [t2, [6.6, 3.0, 2.8], [1.6, 1.0, 2.8], 51], [t2 + 0.95, [7.4, 3.0, 0.4], [2.5, 1.0, 0.1], 50], [tO - 0.3, [7.6, 3.1, 1.0], [2.4, 0.9, 0.5], 51], [tO + 0.9, [7.9, 3.1, 1.2], [2.4, 0.9, 0.6], 51], [S.bis, [8.3, 3.3, 1.3], [2.8, 0.9, 0.7], 52]], t, { wackeln: 0.006 });
    h.f.zeige({ gesicht: t < tb - 0.1 ? 'dreist' : t < t2 ? 'zorn' : t < plan.an('Und wieder') ? 'dreist' : 'staunt', lenk: -0.5 * sch, schaut: t > tO ? oma.g : undefined, roetung: t > tb && t < t2 ? 0.5 : 0 }, cam, t);
    const ox = -5.5 + 3.3 * (t - tO + 0.9), oz = 1.85; oma.g.position.set(ox, 0, oz); ro.position.set(ox + 0.62, 0, oz); const gr = (q) => new V(ox + 0.45, 0.95, oz + q); oma.zeige({ haltung: 'geht', nach: 0, laufphase: ox / 0.96, neigung: 0.14, hand: { l: gr(-0.26), r: gr(0.26) }, gesicht: 'freude' }, cam, t); oma.g.visible = ro.visible = t > tO - 1.4;
    o.fokus = new V(1, 0, 3); o.zeige(t, cam);
  } };
} });

// ---------- 2: das Kind im Bus ----------
const kind = (plan) => ({ id: 'kind', ab: plan.an('Beim zehnten') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nachmittag', o = autobahn(R, { stimmung: st, ...AB }), li = licht(o, st), cam = new Kamera(48); H.weltA(o);
  const h = H.heldAuto(o, LOOKS.dale, li), bus = new Fahrzeug('bus', { linie: 'STAU', glasSeite: 0.15 }), k0 = H.kolonne(o, -3.7, { n: 6, von: -4, saat: 2 }), v = H.kolonne(o, B, { n: 4, von: 1, saat: 5 }); o.scene.add(bus.g); bus.g.position.set(0, 0, A - 0.2);
  const f = imWagen(bus, LOOKS.kid, 'reihe3R', { licht: li }), g2 = imWagen(bus, LOOKS.nachbar3, 'reihe5R', { licht: li }), g3 = imWagen(bus, LOOKS.nachbar6, 'reihe1R', { licht: li }); const tZ = plan.an('Beim zwanzigsten'), tS = plan.an('Schild');
  const schild = H.tafel(0.95, 0.62, [['WECHSEL', 0.55, '#d3141f'], ['NR. 20', 1, '#1c1320']], { grund: '#ffffff', rand: '#1c1320', leucht: 0.4 }); o.scene.add(schild); schild.userData.x = 1;
  const sitz = bus.sitz('reihe3R');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    bus.zeige({ strecke: 0.2 * t, bremslicht: 1 }, t); k0.zeige(0.2 * t, t); v.zeige(6.5, t, 1); bus.g.updateMatrixWorld(true); const K = sitz.getWorldPosition(new V());
    const w5 = 3.4, sch = Math.cos((t - S.ab) * w5), X = K.x - 1.3 + 0.35 * (t - S.ab); h.g.position.set(X, 0, B + 0.75 + 0.032 * Math.sin((t - S.ab) * w5)); h.g.rotation.y = -Math.atan(0.032 * w5 / 0.35 * sch); h.a.zeige({ strecke: X, lenk: 0.5 * sch, blinker: sch > 0 ? 'R' : 'L', fensterFL: 1, fensterFR: 1, zittern: 0.6 }, t);
    fliege(cam, [[S.ab, [K.x + 2.6, 2.3, 10.4], [K.x - 0.2, 1.75, 1.6], 47], [tZ, [K.x + 1.2, 2.4, 9.4], [K.x, 1.85, 1.4], 45], [tS + 0.2, [K.x + 0.6, 2.5, 8.4], [K.x + 0.1, 2.05, 1.0], 44], [S.bis, [K.x + 0.2, 2.6, 8.0], [K.x + 0.1, 2.1, 1.0], 44]], t, { wackeln: 0.006 });
    const u = weich(tS - 0.5, tS - 0.05, t);
    f.zeige({ haltung: 'steht', nach: cam, ...(u < 0.05 ? { arme: { l: 'haengt', r: 'winkt' } } : { arme: 'haelthoch', haelt: null }), gesicht: 'freude' }, cam, t); g2.zeige({ haltung: 'steht', nach: cam, gesicht: t > tS ? 'staunt' : 'muede' }, cam, t); g3.zeige({ haltung: 'steht', nach: cam, gesicht: 'freude' }, cam, t);
    schild.position.set(K.x, 1.35 + 1.35 * u, A - 0.2 + 1.36); schild.visible = u > 0.02; schild.rotation.z = 0.05 * Math.sin(t * 6); schild.scale.setScalar(0.3 + 0.7 * u);
    h.f.zeige({ gesicht: t > tS ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : 'zorn', schweiss: 0.6, lenk: 0.5 * sch, schaut: t > tS ? schild : undefined }, cam, t); o.fokus = new V(K.x, 0, 3); o.zeige(t, cam);
  } };
} });

// ---------- 3: von oben: beide Spuren gleich schnell; dann an deine Schulter ----------
const kopf = (plan) => ({ id: 'kopf', ab: plan.an('Dabei sind') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'nachmittag', o = autobahn(R, { stimmung: st, ...AB, bruecken: [150] }), li = licht(o, st), cam = new Kamera(50); H.weltA(o);
  const h = H.heldAuto(o, LOOKS.dale, li), k0 = H.kolonne(o, A, { n: 12, von: -6, luecke: [0], saat: 1 }), k1 = H.kolonne(o, B, { n: 12, von: -6, saat: 4 });
  const tE = plan.an('Aber wen'), t1 = plan.an('eine Sekunde'), tW = plan.an('Wer dich'), tU = plan.an('Und schon');
  // Weg der Nachbarspur gegenueber ihm: gleich / er zieht schnell vorbei / sie zieht langsam vorbei
  const rel = (t) => -9 * weich(tE + 0.2, t1 + 0.5, t) + 9.6 * weich(tW, S.bis, t);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const X = 1.9 * (t - S.ab); h.g.position.set(X, 0, A); h.a.zeige({ strecke: X, fensterFL: 1, fensterFR: 1 }, t); k0.zeige(X, t); k1.zeige(X + rel(t), t);
    fliege(cam, [[S.ab, [X - 15, 17, 13.5], [X + 5, 0, 0.5], 52], [tE - 0.1, [X - 7, 13, 12.5], [X + 2.5, 0.2, 1.6], 50], [t1, [X + 6.2, 3.1, 1.6], [X + 0.2, 1.0, 0.9], 51], [tW, [X + 6.0, 2.9, 1.0], [X, 1.0, 0.4], 50], [tU, [X + 5.3, 2.7, 0.6], [X, 1.0, 0.0], 49], [S.bis, [X + 4.7, 2.45, 0.3], [X + 0.1, 1.05, -0.2], 48]], t, { wackeln: 0.006 });
    h.f.zeige({ gesicht: t < tW - 0.1 ? 'dreist' : t < tU ? 'misstrauisch' : { augen: 'weit', brauen: 'wuetend', mund: 'zaehne' }, blick: t > tW ? [t % 1 < 0.6 ? -0.9 : -0.3, 0] : undefined, roetung: weich(tU, tU + 1, t) }, cam, t);
    o.fokus = new V(X, 0, 2); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [wechsel(plan), kind(plan), kopf(plan)];
