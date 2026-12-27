// Folge "kuchen", Fahrten 8-10: Nebelabend am letzten Haus, die Liste und die zwei Kuchen, Rasenmaehen bei allen
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt, requisite } from './effekte.js';
import { fliege } from './fahrten.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './kuchen_hilfe.js';
import { V, an, weich, klemm, stoss, licht, THREE } from './kuchen_hilfe.js';
import { welt } from './kuchen_2.js';
const OMA = variante(LOOKS.oma, { hut: null, farbe: '#3f7fc4', haarfarbe: '#d9d6df' }); OMA.glanz = OMA.haarfarbe;
// Letztes Haus = P.haeuser[8] (x = 48, +z). Tuer bei x 49.55, Veranda y .34, Stufen z 16.3
const TX = 49.55, VY = 0.34;

// ---------- 8: aus der Hoehe ueber der nebligen Strasse hinab zur letzten Haustuer ----------
const nebel = (plan) => ({ id: 'nebel', ab: plan.an('An einem') - 0.08, rein: { art: 'blende', dauer: 0.45 }, bau(R, plan, S) {
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50), P = o.punkte, haus = P.haeuser[8]; welt(o, [[38, 62, 4, 18]]);
  const held = new Figur(LOOKS.dale, { licht: li }), oma = new Figur(OMA, { licht: li }), k = H.gugel(0.24); o.scene.add(held.g, oma.g, k); o.licht([TX, 2.7, 18.2], { farbe: 0xffc680, k: 14, weite: 9 });
  const tK = plan.an('klingelt'), tA = plan.an('macht auf') - 0.1, tN = plan.an('nimmt'), tD = plan.an('danke', 1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [30, 9.5, 2.0], [52, 3.2, 15], 54], [plan.an('Abend') + 0.2, [41, 5.6, 5.8], [50.5, 2.0, 17], 52], [tK + 0.7, [47.3, 2.1, 11.6], [49.4, 1.85, 18.2], 49], [tN, [48.5, 1.95, 12.2], [49.15, 1.75, 18.2], 47], [S.bis, [49.5, 1.95, 12.5], [49.05, 1.72, 18.2], 46]], t, { wackeln: 0.006 });
    const u = klemm((t - S.ab) / (tK - 0.1 - S.ab)), z = 11.5 + 5.55 * u, y = z < 16.2 ? 0.05 : 0.05 + (VY - 0.05) * weich(16.2, 16.9, z), hx = TX - 0.95; held.g.position.set(hx, y, z);
    haus.tuer(weich(tA, tA + 0.45, t)); oma.g.position.set(TX + 0.2, VY, 18.35 + 1.5 * (1 - weich(tA, tA + 0.6, t))); oma.g.visible = t > tA - 0.1;
    const gib = weich(tN - 0.1, tN + 0.4, t), T = H.beide(held, cam, { hoch: 0.95, halb: 0.28, quer: 0.12 }), M = H.beide(oma, cam, { hoch: 0.86, halb: 0.28, vor: 0.36 }); const U = H.uebergabe(T, M, cam, gib); k.position.copy(U.p); const druck = weich(tK - 0.1, tK + 0.12, t) * (1 - weich(tK + 0.4, tK + 0.6, t));
    held.zeige({ haltung: u < 1 ? 'geht' : 'steht', laufphase: z / 0.96, nach: u < 1 ? [hx, 1, 40] : gib > 0.7 ? [TX + 1.5, 1.4, 17.4] : [TX + 1.5, 1.4, 17.2], ...(U.geber ? { hand: gib > 0 ? U.geber : u < 1 ? T.hand : { l: T.hand.l, r: druck > 0.05 ? { ziel: new V(hx + 0.12, 1.45, 17.35 + 0.3 * druck), form: 'finger' } : T.hand.r } } : { arme: 'haendereiben' }), gesicht: gib > 0.5 ? 'gierig' : 'dreist' }, cam, t);
    if (oma.g.visible) oma.zeige({ haltung: 'steht', nach: t > tD + 0.1 ? held.g : cam, schaut: held.g, ...(U.nehmer ? { hand: U.nehmer } : {}), gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, sprechen: redet(plan, t, tD, plan.ende('danke')) }, cam, t);
    o.fokus = new V(TX, 0, 16); o.zeige(t, cam);
  } };
} });

// ---------- 9: Morgen, dieselbe Tuer: Liste, zwei Kuchen, "geschenkt"; dann dreht die Kamera auf die ganze Strasse ----------
const quitt = (plan) => ({ id: 'quitt', ab: plan.an('Am Morgen') - 0.08, rein: { art: 'blende', dauer: 0.4 }, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(48), P = o.punkte, haus = P.haeuser[8]; welt(o, [[-60, 62, -16, 18]], { dichte: 0.4 });
  const held = new Figur(LOOKS.dale, { licht: li }), oma = new Figur(OMA, { licht: li }), k1 = H.gugel(0.24), k2 = H.gugel(0.24); o.scene.add(held.g, oma.g, k1, k2);
  // die Liste: ein langes Blatt, das bis auf die Veranda reicht
  const F = ['WUNSCHLISTE', '1 Fenster putzen', '2 Keller streichen', '3 Klavier aufs Dach', '4 Pool graben', '5 Bart kämmen'], blatt = H.malflaeche(0.95, 1.5, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#181420'; c.lineWidth = 7; c.strokeRect(4, 4, w - 8, h - 8); F.forEach((s, i) => H.schreibe(c, s, i ? w * 0.07 : w / 2, h * (0.09 + i * 0.165), h * (i ? 0.062 : 0.07), { a: i ? 'left' : 'center', max: w * 0.88, f: i ? '#181420' : '#d3141f' })); }, { doppel: true, leucht: 0.35 }); blatt.userData.male(1); o.scene.add(blatt);
  const tL = plan.an('Sie liest'), tH = plan.an('Dann holt'), tZ = plan.an('zwei Kuchen') - 0.1, t1 = plan.an('Einer', 2), t2 = plan.an('Der andere'), tG = plan.an('geschenkt', 2), tB = plan.an('Er wird'), tT = 1e6, hx = TX - 0.95, hz = 17.0;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    haus.tuer(1);
    fliege(cam, [[S.ab, [47.4, 1.9, 12.0], [49.2, 1.65, 18.2], 47], [plan.an('Fenster') - 0.35, [47.6, 1.9, 12.1], [49.1, 1.6, 18.0], 47], [plan.an('Fenster') + 0.4, [47.75, 1.5, 13.9], [48.55, 0.88, 17.0], 44], [plan.an('Dach') + 0.35, [48.0, 1.4, 14.1], [48.6, 0.8, 17.0], 43], [tL + 0.3, [48.7, 1.75, 14.2], [49.85, 1.55, 18.35], 44], [tH - 0.1, [48.9, 1.75, 14.4], [49.85, 1.55, 18.35], 43], [tH + 0.4, [49.6, 1.85, 12.6], [49.4, 1.6, 18.2], 46], [t2, [50.9, 1.85, 12.7], [48.9, 1.55, 18.2], 46], [tB + 0.3, [51.4, 1.9, 13.2], [48.4, 1.5, 17.4], 47], [S.bis, [51.0, 1.9, 12.6], [48.6, 1.45, 17.4], 47]], t, { wackeln: 0.006 });
    held.g.position.set(hx, VY, hz);
    const weg = weich(tH, tH + 0.45, t) * (1 - weich(tZ, tZ + 0.5, t)), kommt = t > tH + 0.45; oma.g.position.set(TX + 0.22, VY, 18.35 + 1.7 * weg); 
    const gib = weich(t1 - 0.1, t1 + 0.35, t), gib2 = weich(t2 - 0.05, t2 + 0.35, t), liste = 1 - weich(t1 - 0.45, t1 - 0.15, t);
    const re = new V().setFromMatrixColumn(cam.matrixWorld, 0), her = new V().subVectors(cam.position, held.g.position).setY(0).normalize();
    // Liste in seiner Hand (Oberkante), haengt vor ihm herab
    const gr = held.g.position.clone().addScaledVector(her, 0.36).addScaledVector(re, 0.1); gr.y += 1.02; blatt.visible = liste > 0.02; blatt.position.copy(gr).add(new V(0, -0.42 * 0.62 - 0.12, 0)); blatt.quaternion.copy(cam.quaternion); blatt.scale.setScalar(0.62 * Math.max(0.02, liste)); blatt.rotateZ(0.02 * Math.sin(t * 3));
    const T = H.beide(held, cam, { hoch: 0.72, halb: 0.28 }), M = H.beide(oma, cam, { hoch: 0.8, halb: 0.28, vor: 0.38 });
    // zwei Kuchen uebereinander bei ihr; erst der eine, dann der andere wandert zu ihm
    k1.visible = k2.visible = kommt; const oben = (q) => ({ p: q.p.clone().add(new V(0, 0.25, 0)) }), U1 = H.uebergabe(oben(M), T, cam, gib), U2 = H.uebergabe(M, oben(T), cam, gib2); k1.position.copy(U1.p); k2.position.copy(U2.p); k1.position.y += 0.06 * Math.sin(Math.PI * gib); k2.position.y += 0.1 * Math.sin(Math.PI * gib2);
    const blass = weich(tB, tB + 0.5, t), dreht = weich(tT - 0.1, tT + 0.4, t);
    held.zeige({ haltung: 'steht', nach: dreht > 0.5 ? [30, 1.5, 6] : t < t1 - 0.3 ? [TX + 1.2, 1.4, 17.6] : blass > 0.3 ? cam : [TX + 1.2, 1.4, 17.6], hand: gib2 > 0 && gib2 < 1 && U2.nehmer ? U2.nehmer : gib > 0 && U1.nehmer ? (gib < 1 ? U1.nehmer : T.hand) : { l: { ziel: gr.clone().addScaledVector(re, -0.17), vor: true }, r: { ziel: gr.clone().addScaledVector(re, 0.17), vor: true } }, gesicht: blass > 0.3 ? 'schreck' : t > t1 - 0.2 ? 'staunt' : 'dreist', schweiss: 0.8 * blass, licht: li, stoss: 0.35 * stoss(t, tB, 0.35, 4) + 0.3 * stoss(t, tT, 0.35, 4) }, cam, t);
    const traegt = kommt && !!U2.geber; oma.g.visible = weg < 0.97;
    oma.zeige({ haltung: 'steht', ...(weg > 0.05 && weg < 0.95 ? { beine: 'geht' } : {}), nach: t > tH && t < tH + 0.5 ? [TX, 1, 30] : cam, schaut: t < tH ? blatt : held.g, brillensitz: t < tH ? 'nase' : 'auf', ...(traegt ? { hand: gib2 > 0 ? U2.geber : gib > 0 && gib < 1 && U1.geber ? U1.geber : M.hand } : t > t2 ? { arme: { l: 'aufbauch', r: 'aufbauch' } } : t < tH ? { hand: { l: [0.1, 0.92], r: [0.25, 0.92] } } : {}), gesicht: { augen: 'offen', brauen: t < tH ? 'skeptisch' : 'normal', mund: t > t1 ? 'laecheln' : 'klein' }, blick: t < tH ? [-0.5, 0.4 + 0.3 * Math.sin(t * 3)] : undefined, sprechen: Math.max(redet(plan, t, t1, plan.ende('zurück')), redet(plan, t, t2, plan.ende('geschenkt', 2))) }, cam, t);
    o.fokus = t > tT ? null : new V(TX, 0, 16); o.zeige(t, cam);
  } };
} });

// ---------- 9b: hinter ihm gehen alle Tueren auf ----------
const alle = (plan) => ({ id: 'alle', ab: plan.an('Hinter') - 0.06, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50), P = o.punkte; welt(o, [[-60, 62, -16, 18]], { dichte: 0.3 });
  const held = new Figur(LOOKS.dale, { licht: li }), k1 = H.gugel(0.24), k2 = H.gugel(0.24); o.scene.add(held.g, k1, k2); held.g.position.set(20, 0, 0.4);
  const N = Array.from({ length: 18 }, (_, i) => { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), f = new Figur(i === 7 ? LOOKS.polizist : LOOKS['nachbar' + (i % 10 + 1)], { licht: li }), k = H.gugel(0.24, { streusel: i < 6 }); o.scene.add(f.g, k); return { f, k, s, x: 16.2 - j * 2.5 - (i % 2) * 1.1, z0: s * (9.6 + (j % 3) * 0.9), z1: s * (0.9 + 0.75 * (j % 4)) + 0.3, i }; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = t - S.ab; P.haeuser.forEach((h, i) => h.tuer(weich(0.05 + 0.08 * (i % 5), 0.5 + 0.08 * (i % 5), s)));
    fliege(cam, [[S.ab, [25.4, 1.65, 1.5], [10, 1.55, 0.2], 48], [S.ab + 1.1, [25.9, 2.1, 1.2], [8, 1.2, 0.1], 50], [S.bis, [27.0, 3.9, 0.7], [4, 0.0, 0.0], 53]], t, { wackeln: 0.006 });
    const T = H.beide(held, cam, { hoch: 0.72, halb: 0.28 }); k1.position.copy(T.p); k2.position.copy(T.p).add(new V(0, 0.25, 0));
    held.zeige({ haltung: 'steht', nach: cam, gier: -0.9 * weich(0.5, 0.8, s) * (1 - weich(1.5, 1.8, s)), hand: T.hand, gesicht: 'schreck', schweiss: 0.9, stoss: 0.3 * stoss(s, 0.55, 0.35, 4) }, cam, t);
    N.forEach(({ f, k, x, z0, z1, i }) => { const v = 2.9, w = v * Math.max(0, s + 1.0), D = Math.abs(z0 - z1), q = Math.min(1, w / D), rest = Math.max(0, w - D), y = 0.05; f.g.position.set(x + rest * 0.45, Math.abs(z0 + (z1 - z0) * q) > 4 ? y : 0, z0 + (z1 - z0) * q); const T2 = H.beide(f, cam, { hoch: 0.95, halb: 0.28 }); k.position.copy(T2.p); f.zeige({ haltung: 'geht', nach: q < 1 ? [x, 1, z1] : held.g, laufphase: q < 1 ? w / 0.96 : (D + rest * 0.45) / 0.96, hand: T2.hand, gesicht: 'freude' }, cam, t); });
    o.fokus = new V(16, 0, 0); o.zeige(t, cam);
  } };
} });

// ---------- 10: er maeht. Bei allen. Kran ueber die Siedlung ----------
const maeht = (plan) => ({ id: 'maeht', ab: plan.an('Seitdem') - 0.08, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-34, 14, 4, 18]], { dichte: 0.5 });
  const held = new Figur(LOOKS.dale, { licht: li }), m = H.maeher(o.W), oma = new Figur(OMA, { licht: li }), stuhl = requisite('klappstuhl', { farbe: 0x2fb5ff }), k = H.gugel(0.2); o.scene.add(held.g, m, oma.g, stuhl, k);
  const G = [['nachbar4', -10.0, 11.6], ['nachbar2', -11.5, 9.4], ['nachbar1', -14.5, 12.6], ['polizist', -16.5, 10.2], ['nachbar5', -22, 12.0]].map(([l, x, z]) => { const f = new Figur(LOOKS[l], { licht: li }), s = requisite('klappstuhl', { farbe: 0xe2559a }); s.position.set(x, 0.05, z); s.rotation.y = Math.PI / 2; f.g.position.set(x + 0.08, 0.05, z); o.scene.add(f.g, s); const g = H.gugel(0.22); g.position.set(x + 0.42, 0.58, z); o.scene.add(g); return f; });
  stuhl.position.set(5.0, 0.05, 8.7); stuhl.rotation.y = Math.PI / 2; oma.g.position.set(5.08, 0.05, 8.7);
  const v = 1.35, gras = effekt.scheine({ sorte: 'laub', ort: (t) => [xw(t) - 0.2, 0.7, 11.3], breite: 1.8, hoehe: 1.3, tiefe: 1.3, n: 50, fall: 0.9, wind: [0.4, 0, -0.2] }), xw = (t) => -0.4 + v * (t - S.ab); o.scene.add(gras.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xw(t), tB = plan.an('Bei');
    fliege(cam, [[S.ab, [9.6, 1.6, 8.4], [2.0, 1.45, 10.6], 48], [tB - 0.1, [10.4, 2.3, 8.6], [0.5, 1.5, 10.4], 50], [tB + 1.1, [13.6, 6.0, 9.2], [-6, 0.8, 9.9], 55], [S.bis, [16.4, 9.0, 10.4], [-14, -1.6, 10.2], 57]], t, { wackeln: 0.006 });
    const P = H.schiebt(held, m, x, 11.3, 0, 0.05, x); held.zeige({ ...P, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'wellig' }, schweiss: 1 }, cam, t);
    oma.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: cam, ...((T) => { k.position.copy(T.p); return { hand: T.hand }; })(H.beide(oma, cam, { hoch: 0.62, halb: 0.24, vor: 0.36 })), gesicht: 'zufrieden' }, cam, t);
    G.forEach((f, i) => f.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: cam, arme: { r: 'aufbauch', l: 'winkt' }, gesicht: 'freude' }, cam, t));
    gras.zeige(t, cam); o.fokus = new V(2, 0, 10); o.zeige(t, cam);
  } };
} });
export const teil3 = (plan) => [nebel(plan), quitt(plan), alle(plan), maeht(plan)];
