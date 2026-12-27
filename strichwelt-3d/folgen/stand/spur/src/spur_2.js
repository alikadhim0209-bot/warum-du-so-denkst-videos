// Folge "spur", Fahrten 4-7: Wiese und Kuh, Polizist, der stille Mann, Ankunft, Wuerstchenstand
import { Kamera } from './folge.js';
import { autobahn, vorstadt, stadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { effekt, requisite } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './spur_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE } from './spur_hilfe.js';
import { AB, A, B, GELB } from './spur_1.js';
const RUHIG = variante(LOOKS.ruhiger, { farbe: '#f0b428' }); RUHIG.glanz = RUHIG.haarfarbe;
const eis = (c, z) => { c.lineWidth = z.w * 0.9; c.strokeStyle = '#1c1320'; c.lineJoin = 'round'; c.fillStyle = '#d99a4e'; c.beginPath(); c.moveTo(-5, -7); c.lineTo(5, -7); c.lineTo(0, 9); c.closePath(); c.fill(); c.stroke(); for (const [x, y, f] of [[-3.4, -10, '#ff8fb8'], [3.4, -10, '#fff3d0'], [0, -15.5, '#8a5230']]) { c.fillStyle = f; c.beginPath(); c.arc(x, y, 4.8, 0, 7); c.fill(); c.stroke(); } };

// ---------- 4: Standstreifen, Wiese, Kuh. Mitfahrt ----------
const wiese = (plan) => ({ id: 'wiese', ab: plan.an('Also nimmt') - 0.06, bau(R, plan, S) {
  const st = 'tag', o = autobahn(R, { stimmung: st, ...AB, haeuser: false, bruecken: [170] }), li = licht(o, st), cam = new Kamera(50); H.weltA(o);
  const h = H.heldAuto(o, LOOKS.dale, li), ku = H.kuh(o.W), k1 = H.kolonne(o, B, { n: 14, von: -8, saat: 4 }), k0 = H.kolonne(o, A, { n: 14, von: -8, saat: 1 }); o.scene.add(ku);
  const tW = plan.an('Dann die'), tK = plan.an('Da überholt'), v = 9, X = (t) => { const s = t - S.ab, b = tK - S.ab; return -26 + v * Math.min(s, b) + (s > b ? 2.6 * (s - b) + 6.4 * (1 - Math.exp(-(s - b) * 1.6)) / 1.6 : 0); };
  // Auffahrrampe auf dem Standstreifen: 4 m lang, 1 m hoch; danach fliegt der Wagen im Bogen mit 9,81 ueber die Leitplanke
  const tA = tW - 0.2, VY = 2.25, Y0 = (1 + (4 - 1.35) / 4 + 1.35 / 4) / 2, FL = (VY + Math.sqrt(VY * VY + 2 * 9.81 * Y0)) / 9.81, RB = new H.Bau(o.W), rx = X(tA); RB.kasten('farbe', [4.12, 0.09, 2.5], [rx - 2.0, 0.455, 6.7], { c: 0xc98a4a, r: [0, 0, 0.245] }); for (const [q, hh] of [[-0.25, 0.86], [-1.3, 0.6], [-2.4, 0.33]]) for (const zz of [5.6, 7.8]) RB.kasten('farbe', [0.14, hh, 0.14], [rx + q, hh / 2, zz], { c: 0x7a4a2c }); for (let i = 0; i < 6; i++) RB.kasten('farbe', [0.42, 0.13, 0.05], [rx - 0.45 - i * 0.63, 0.88 - i * 0.157, 5.43], { c: i % 2 ? 0xffffff : 0xff5a2a, r: [0, 0, 0.245] }); for (let i = 0; i < 6; i++) RB.kasten('farbe', [0.05, 0.16, 0.42], [rx + 0.03, 0.88, 5.66 + i * 0.42], { c: i % 2 ? 0xffffff : 0xff5a2a }); o.scene.add(RB.fertig()); const erde = effekt.staub({ ort: [X(tA + FL) + 0.6, 0.05, 10.2], t0: tA + FL, dauer: 0.9, groesse: 1.6, dichte: 0.5, farbe: '#b9a06a', schatten: '#7d6a40' }); o.scene.add(erde.g);
  const e = effekt.scheine({ sorte: 'laub', ort: (t) => [X(t) - 1.6, 0.8, 11.6], breite: 2.6, hoehe: 1.6, tiefe: 1.8, n: 70, fall: 0.8, wind: [-2, 0.3, 0] }); o.scene.add(e.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = X(t), f = t - tA, u = weich(tA, tA + 0.7, t), hop = weich(FL + 0.35, FL + 0.75, f), z = f < -0.23 ? 6.6 : f < 0 ? 6.6 + 9.55 * (f + 0.23) ** 2 : f < FL ? 7.105 + 4.4 * f : 7.105 + 4.4 * FL + (12.2 - 7.105 - 4.4 * FL) * (1 - (1 - klemm((f - FL) / 0.84)) ** 2), ra = (p) => klemm((p - X(tA) + 4.0) / 4.0, 0, 1.4), vo = ra(x + 1.35), hi = ra(x - 1.35), y = f < 0 ? (vo + hi) / 2 : f < FL ? Y0 + VY * f - 4.905 * f * f : -0.09 * Math.exp(-(f - FL) * 7) * Math.sin((f - FL) * 14) + hop * 0.07 * Math.abs(Math.sin(t * 13)), kipp = f < 0 ? Math.atan((vo - hi) / 2.7) : f < FL ? 0.245 - 0.42 * f : -0.067 * Math.exp(-(f - FL) * 6) * Math.cos((f - FL) * 13);
    h.g.position.set(x, y, z); h.g.rotation.set(0, -0.3 * Math.sin(Math.PI * klemm((f + 0.23) / (FL + 1.07))), kipp + hop * 0.05 * Math.sin(t * 13)); h.a.zeige({ strecke: x, nick: hop * 0.03 * Math.sin(t * 11), fensterFL: 1, fensterFR: 1, schmutz: 0.5 * u, zittern: hop > 0.5 ? 1 : 0 }, t); k1.zeige(0.2 * t, t, 1); k0.zeige(0.1 * t, t, 1);
    const kx = x - 7 + 6.2 * (t - tK + 0.25), kz = 15.0; ku.position.set(kx, 0.05 + 0.16 * Math.abs(Math.sin(t * 9)), kz); ku.rotation.z = 0.07 * Math.sin(t * 18); ku.userData.lauf(t * 2.9); ku.visible = t > tK - 1.0;
    fliege(cam, [[S.ab, [x + 8.6, 1.9, 9.4], [x - 2, 1.4, 5.2], 50], [tW, [x + 9.0, 2.2, 11.5], [x - 2, 1.4, 7.6], 51], [tK - 0.1, [x + 8.6, 2.0, 15.0], [x - 1, 1.4, 12.4], 51], [tK + 0.8, [x + 8.6, 2.0, 16.4], [x + 0.2, 1.35, 13.2], 52], [S.bis, [x + 8.8, 2.1, 17.2], [x + 1.0, 1.35, 13.8], 53]], t, { wackeln: 0.012 });
    h.f.zeige({ gesicht: t < tK ? 'gierig' : 'staunt', schaut: t > tK + 0.2 ? ku : undefined, schweiss: 0.7 }, cam, t); e.zeige(t, cam); erde.zeige(t, cam); o.fokus = new V(x, 0, 11); o.zeige(t, cam);
  } };
} });

// ---------- 5: der Polizist klopft, dann hinueber zum gelben Auto ----------
const polizei = (plan) => ({ id: 'polizei', ab: plan.an('Ein Polizist') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nachmittag', o = autobahn(R, { stimmung: st, ...AB, bruecken: [60] }), li = licht(o, st), cam = new Kamera(48); H.weltA(o);
  const h = H.heldAuto(o, LOOKS.dale, li), cop = new Figur(LOOKS.polizist, { licht: li }), g = H.heldAuto(o, RUHIG, li, GELB), pw = new Fahrzeug('polizei', { schild: 'POL 1' }), k0 = H.kolonne(o, A, { n: 9, von: -6, saat: 1 }), k1 = H.kolonne(o, B, { n: 9, von: -6, luecke: [0], saat: 4 }), hk = H.hecke(o.W); o.scene.add(cop.g, pw.g);
  h.g.position.set(0, 0, 7.0); g.g.position.set(0.3, 0, B - 0.35); pw.g.position.set(-7.6, 0, 7.0); cop.g.position.set(0.85, 0, 8.55); hk.scale.setScalar(0.55); const D = h.a.punkt('dach'); D.add(hk);
  const t1 = plan.an('Wohin'), t2 = plan.an('In die'), t3 = plan.an('Welche'), t4 = plan.an('Immer'), tN = plan.an('Neben'), tE = plan.an('Darin');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    h.a.zeige({ fensterFL: 1, fensterFR: weich(t1 - 0.3, t1, t), schmutz: 0.6 }, t); g.a.zeige({ fensterFL: 1, fensterFR: 1 }, t); pw.zeige({ blaulicht: true, licht: 1 }, t); k0.zeige(-0.0, t, 1); k1.zeige(0, t, 1);
    fliege(cam, [[S.ab, [6.8, 1.9, 10.6], [0.4, 1.3, 7.6], 49], [t1, [5.8, 1.75, 10.8], [0.5, 1.3, 7.7], 47], [t3, [5.2, 1.7, 10.4], [0.5, 1.3, 7.6], 46], [t4 + 0.4, [5.2, 1.7, 9.6], [0.4, 1.25, 7.2], 46], [tN + 0.5, [5.6, 2.3, 6.8], [0.4, 1.25, 4.4], 47], [tE, [4.4, 1.7, 5.0], [0.4, 1.2, 3.3], 44], [S.bis, [3.7, 1.55, 4.6], [0.4, 1.15, 3.2], 42]], t, { wackeln: 0.006 });
    const kl = t < t1 - 0.25 ? 0.05 * Math.max(0, Math.sin((t - S.ab) * 22)) : 0;
    cop.zeige({ haltung: 'steht', nach: t < tN ? [4.2, 1.2, 7.4] : cam, neigung: 0.05, ...(t < t1 - 0.2 ? { hand: { r: { ziel: new V(0.5, 1.2, 8.05 - kl), form: 'faust', vor: true } } } : t > t4 ? { arme: 'schultert' } : { arme: { l: 'inhueften', r: 'inhueften' } }), gesicht: t > t3 - 0.1 ? { augen: 'offen', brauen: 'skeptisch', mund: 'schief' } : 'streng', sprechen: Math.max(redet(plan, t, t1, plan.ende('eilig')), redet(plan, t, t3, plan.ende('Welche ist das'))) }, cam, t);
    h.f.zeige({ gesicht: t > t4 ? 'panik' : 'nervoes', schweiss: 1, schaut: t < t2 || (t > t3 && t < t4) ? cop.g : undefined, sprechen: Math.max(redet(plan, t, t2, plan.ende('schnellere Spur')), redet(plan, t, t4, plan.ende('andere'))) }, cam, t);
    g.f.zeige({ haltung: 'sitztamsteuer', nach: cam, hand: { r: { ziel: [0.22, 0.82 + 0.08 * Math.sin(t * 3)], vor: true } }, haelt: { r: eis }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'laecheln' } }, cam, t);
    o.fokus = new V(1, 0, 6); o.zeige(t, cam);
  } };
} });

// ---------- 6: Ankunft: der stille Mann sitzt schon da ----------
const ankunft = (plan) => ({ id: 'ankunft', ab: plan.an('Drei Stunden') - 0.08, rein: { art: 'blende', dauer: 0.45 }, bau(R, plan, S) {
  const st = 'sonnenuntergang', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.6, sperre: [[-16, 16, -5.6, 16]] });
  const h = H.heldAuto(o, LOOKS.dale, li), held = new Figur(LOOKS.dale, { licht: li }), r = new Figur(RUHIG, { licht: li }), gb = new Fahrzeug('limo', { farbe: GELB.farbe, schild: GELB.schild }), hk = H.hecke(o.W), st1 = requisite('klappstuhl', { farbe: 0x2fb5ff }); h.a.punkt('dach').add(hk); gb.g.position.set(-3.4, 0.03, 10.4); gb.g.rotation.y = 1.5708; st1.position.set(1.4, 0.05, 9.6); st1.rotation.y = Math.PI; r.g.position.set(1.4, 0.05, 9.52); o.scene.add(held.g, r.g, gb.g, st1);
  const tD = plan.an('Der stille Mann'), t1 = plan.an('Wie haben'), t2 = plan.an('Ich bin'), tH = plan.an('klatschnass') - 0.1, X = (t) => 4.4 - 15 * (1 - klemm((t - S.ab) / (tH - S.ab))) ** 2, dampf = effekt.staub ? null : null;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = X(t), raus = t > tD - 0.9; h.g.position.set(x, 0, 2.0); h.a.zeige({ strecke: x, licht: 1, schmutz: 1, dellen: 0.5, qualm: { motor: 0.8 }, fensterFL: 1, fensterFR: 1, stossstange: 1, tuerFR: raus ? 1 : 0, zittern: t < tH ? 1 : 0 }, t); gb.zeige({}, t);
    fliege(cam, [[S.ab, [9.6, 2.0, -3.6], [-2, 1.4, 2.2], 51], [tH + 0.3, [9.8, 2.0, -3.0], [4.2, 1.4, 2.0], 49], [plan.an('Dach', 1), [8.6, 2.4, -3.0], [4.0, 1.6, 2.0], 48], [tD + 0.3, [3.4, 1.9, 3.8], [1.2, 1.35, 9.6], 49], [t1, [2.4, 1.8, 3.9], [0.65, 1.35, 9.2], 50], [t2, [1.7, 1.7, 4.4], [0.7, 1.3, 9.2], 49], [S.bis, [1.4, 1.65, 4.7], [0.7, 1.3, 9.2], 48]], t, { wackeln: 0.006 });
    const im = !raus; h.f.g.visible = im; if (im) h.f.zeige({ gesicht: 'fassungslos' && { augen: 'muede', brauen: 'traurig', mund: 'wellig' }, schweiss: 1, nass: 0.8 }, cam, t);
    held.g.position.set(0.1, 0.05, 8.7); held.g.visible = t > tD - 0.3; if (held.g.visible) held.zeige({ haltung: 'steht', nach: r.g, arme: t > t2 ? { l: 'haengt', r: 'haengt' } : 'fassungslos', schweiss: 1, nass: 0.8, gesicht: t > t2 ? 'staunt' : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, sprechen: redet(plan, t, t1, plan.ende('geschafft')) }, cam, t);
    r.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: t > t1 ? held.g : cam, haelt: { r: 'tasse' }, arme: { l: 'aufbauch' }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'laecheln' }, sprechen: redet(plan, t, t2, plan.ende('geblieben')) }, cam, t);
    o.fokus = t < tD ? new V(x, 0, 2) : new V(1, 0, 8); o.zeige(t, cam);
  } };
} });

// ---------- 7: Wuerstchenstand mit zwei Schlangen ----------
const wurst = (plan) => ({ id: 'wurst', ab: plan.an('Seitdem') - 0.08, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50), G = new V(4.0, 0.05, 13.6); fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.6, sperre: [[-14, 16, -5.6, 16]] });
  const b = H.bude(o.W); b.position.copy(G); o.scene.add(b); const L = [-1.15, 1.15], F = [0, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => { const f = new Figur(LOOKS['nachbar' + ((s * 5 + i) % 10 + 1)], { licht: li }); o.scene.add(f.g); return { f, s, i }; })), wirt = [0, 1].map((s) => { const f = new Figur(s ? LOOKS.chef : LOOKS.kuchendame, { licht: li }); f.g.position.set(G.x + L[s], 0.15, G.z + 0.2); o.scene.add(f.g); return f; });
  const held = new Figur(LOOKS.dale, { licht: li }), r = new Figur(RUHIG, { licht: li }); o.scene.add(held.g, r.g); const tN = plan.an('Nur am'), tW = plan.an('wechselt', 2), tS = plan.an('Schlange');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const spur = weich(tN + 0.1, tN + 0.6, t) - weich(tN + 1.0, tN + 1.45, t) + weich(tW - 0.05, tW + 0.4, t) - weich(tS + 0.2, tS + 0.65, t) + weich(tS + 1.05, tS + 1.5, t), dreht = weich(tN + 0.1, tN + 0.6, t) + weich(tN + 1.0, tN + 1.45, t) + weich(tW - 0.05, tW + 0.4, t) + weich(tS + 0.2, tS + 0.65, t) + weich(tS + 1.05, tS + 1.5, t), rennt = Math.abs(dreht - Math.round(dreht)) > 0.02;
    fliege(cam, [[S.ab, [5.4, 1.6, 2.6], [3.2, 1.5, 8.2], 50], [tN, [5.4, 2.0, 1.2], [3.7, 1.6, 9.0], 52], [tS, [4.4, 3.2, -1.4], [4.0, 1.6, 10], 52], [S.bis, [3.6, 6.6, -5.0], [4.0, 1.4, 10], 54]], t, { wackeln: 0.006 });
    // die Schlange, in der er gerade NICHT steht, rueckt auf
    F.forEach(({ f, s, i }) => { const vor = Math.min(0.75, 0.75 * klemm((dreht - (s ? 1 : 0)) / 4)), z = G.z - 1.5 - i * 0.95 + vor * 0.9; f.g.position.set(G.x + L[s] + 0.05 * Math.sin(i * 3), 0.05, z); f.zeige({ haltung: 'wartet', nach: i > 2 && rennt ? held.g : [G.x + L[s], 1.4, G.z], gesicht: i > 2 ? 'gleichgueltig' : 'zufrieden' }, cam, t); });
    wirt.forEach((f, s) => f.zeige({ haltung: 'steht', nach: cam, haelt: { r: 'kuchen' === 0 ? null : 'zange' }, gesicht: 'freude' }, cam, t));
    const hx = G.x + L[0] + (L[1] - L[0]) * spur, hz = G.z - 1.5 - 5 * 0.95 - 0.1; held.g.position.set(hx, 0.05, hz); held.zeige(rennt ? { haltung: 'rennt', nach: Math.round(dreht) % 2 ? 0 : 0, laufphase: dreht * 1.2, gesicht: 'gierig' } : { haltung: 'steht', nach: t < tN ? cam : [hx, 1.4, G.z], blick: [Math.sin(t * 6), 0], gesicht: t < tN ? 'zufrieden' : 'misstrauisch' }, cam, t);
    r.g.position.set(G.x + L[1] + 1.9, 0.05, G.z - 3.6); r.zeige({ haltung: 'steht', nach: cam, haelt: { r: 'tasse' }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'laecheln' } }, cam, t);
    o.fokus = new V(4, 0, 9); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [wiese(plan), polizei(plan), ankunft(plan), wurst(plan)];
