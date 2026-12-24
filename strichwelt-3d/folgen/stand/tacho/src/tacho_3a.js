// Fahrt E (27.4-31.7): Nacht, hoher Blick ueber die Einfahrt auf Strasse und Nachbarschaft; Sportwagen mit Schleife, Zaehler unter null, Kiste NOT BUILT YET
import { V, PI, an, sm, raus, feder, mi, Figur, LOOKS, Fahrzeug, FARBEN, LACK, kiste } from './tacho_hilfe.js';
import { grosszaehler, leben } from './tacho_a.js';
import { Kamera, stoss } from './folge.js';
import { fliege } from './fahrten.js';
import { autohof, hauslichter } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { mische } from './figur.js';

export function neuwagen(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = autohof(R, { stimmung: 'nacht', schild: false, wimpel: true }), P = o.punkte, cam = new Kamera(52), X = -3.4, Z = 2.3;
  const tS = w('sports'), tAus = w('and out'), tK = w('zero') - 0.5, tM = tK - 0.55, tNull = tM - 0.28, tW = tK - 0.3; // Kiste (steht zu, solange das Wort faellt), minus zwoelf, Null, Dale springt weg
  for (const i of Object.keys(P.haeuser)) hauslichter(o, i, { bunt: true });
  const sport = new Fahrzeug('sport', { farbe: 0x35d13c, schild: 'NEW 0 MI', glasFront: 0.35, glasSeite: 0.35, schleife: true }); sport.g.position.set(X, 0.02, Z); sport.g.rotation.y = 0; o.scene.add(sport.g); sport.g.traverse((m) => { if (!m.geometry) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, q = (k) => b.max[k] - b.min[k]; if (Math.abs(q('x') - 0.34) < 0.03 && Math.abs(q('z') - 1.5) < 0.05 && q('y') < 0.06) m.visible = false; }); /* Frontlippe wirkt von oben wie eine Platte auf dem Boden */ const gz = grosszaehler({ nacht: true }); gz.position.set(1.35, 0.72, 0); gz.rotation.y = PI / 2; sport.g.add(gz);
  P.plaetze.forEach((q, i) => { const a = new Fahrzeug('taxi', { farbe2: FARBEN[i], schild: 'GRANNY', grob: true }); a.g.position.copy(q.p); a.g.rotation.y = q.r; o.scene.add(a.g); a.zeige(LACK, 0); });
  const dale = new Figur(LOOKS.daleBrille, { licht: 'nacht' }); o.scene.add(dale.g);
  const berge = [[[-5.9, 0.02, -0.1], 0.8, 0.75, 0.95], [[-1.6, 0.05, 4.9], 0.8, 0.7, 0.8]].map(([p, rx, rz, h]) => effekt.geldberg({ ort: p, rx, rz, h, art: 'buendel' })); o.licht([X + 4.5, 4.2, Z - 0.6], { farbe: 0xffd9a0, k: 22, weite: 12 });
  const ks = kiste({ l: 5.0, b: 2.5, h: 1.75, vorn: [['NOT BUILT', 0.27, 215], ['YET', 0.6, 235]], seite: [['NOT BUILT YET', 0.5, 190]] }); ks.position.set(X, 0.02, Z); ks.rotation.y = PI; o.scene.add(ks);
  const kst = effekt.staub({ ort: [X + 2.7, 0.05, Z], t0: tK + 0.12, groesse: 0.8, n: 14 }), konf = effekt.konfetti({ ort: [X, 1.6, Z], t0: tS, n: 220 }), pg = effekt.staub({ ort: [X + 1.4, 1.0, Z], t0: tAus, groesse: 0.5, n: 8 }), FX = [...berge, kst, konf, pg]; o.scene.add(...FX.map((e) => e.g));
  const lv = leben(o, { licht: 'nacht', leute: [['passant3', -16, -7.0, 1.2], ['passant6', -9, -7.0, -1.2], ['passant8', -14, 7.0, 1.1]], spuren: [{ z: -2.3, v: -7, n: 6 }] });
  const km = (t) => (t < tNull ? 12 * (1 - sm(t, tAus + 0.1, tNull)) : -12 * sm(t, tNull + 0.05, tM));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    
fliege(cam, [[S.ab, [5.6, 6.8, -1.6], [-6, 0.9, 1.7], 56], [tS, [4.2, 4.0, -0.7], [-5, 1.25, 1.6], 54], [tAus + 0.2, [3.7, 2.2, 0.6], [-3.6, 1.45, 1.85], 53], [tK - 0.3, [3.3, 1.95, 0.8], [-3.4, 1.45, 1.92], 52], [tK + 0.2, [5.7, 2.2, 0.3], [-3.4, 1.4, 2.25], 51], [S.bis, [5.45, 2.12, 0.45], [-3.4, 1.38, 2.2], 50]], t, { schlag: 0.6 * stoss(t, tK + 0.12, 0.28, 9), wackeln: 0.01 });
    const zu = [0, 1, 2, 3, 4].map((i) => an(t, tK - 0.12, tK + [0.16, 0.12, 0.05, 0.08, 0.26][i]) ** 2), fertig = zu[4] >= 1, kd = -km(t) * 2.1, kurbelt = t > tAus + 0.05, dreht = kurbelt && t < tM;
    sport.g.visible = !fertig; sport.zeige({ fluegelL: 0, licht: t < tK - 0.1 ? 1 : 0, federn: 0.012 * Math.sin(t * 30) * (dreht ? 1 : 0) }, t);
    gz.userData.zeige({ u: feder(t, tAus - 0.12, tAus + 0.35) * (1 - sm(t, tK - 0.08, tK + 0.04)), km: km(t), rate: 0, dreh: kd, rot: t > tNull, ruck: 0.03 * Math.sin(t * 22) * (dreht ? 1 : 0) });
    ks.visible = t > tW; ks.userData.zeige(zu.map((q) => Math.max(q, 1e-4))); for (let i = 0; i < 4; i++) ks.children[i].children[0].scale.y = raus(t, tW, tK - 0.08); /* Waende schieben sich flach unter dem Wagen heraus und klappen hoch */ ks.position.y = 0.02 + 0.04 * Math.max(0, stoss(t, tK + 0.26, 0.4, 7));
    // Dale jubelt mit Geldfaecher, kurbelt aus Gewohnheit, erschrickt
    const gr = new V(), u = sm(t, tAus - 0.5, tAus - 0.02); if (kurbelt) { sport.g.updateMatrixWorld(true); gz.userData.griff.getWorldPosition(gr); }
    const h = an(t, tW, tK - 0.06); dale.g.position.set(mi(mi(-2.5, X + 1.75, u), -0.35, h), 1.3 * h * (1 - h), mi(mi(-0.55, Z - 1.6, u), 0.5, h));
    const KU = { haltung: 'breit', richtung: -0.5, gesicht: t > tNull ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : 'frech', brille: t > tNull ? 'nase' : 'auf', neigung: 0.06 * Math.sin(kd), hand: { l: { ziel: gr, form: 'faust', vor: true }, r: [0.42, 0.82] } };
    dale.zeige(u <= 0 ? { haltung: 'jubelt', richtung: -0.3, gesicht: 'freude', versatz: [0, 0.16 * Math.abs(Math.sin(t * 8))], haelt: { r: 'geldfaecher' } }
      : u < 1 ? { haltung: 'geht', richtung: -0.8, laufphase: u * 0.95, gesicht: 'frech' }
      : h <= 0 ? KU
      : mische(KU, { haltung: 'haendehoch', richtung: -0.3, gesicht: 'schreck', brille: 'hoch', stoss: 0.5 * stoss(t, tK + 0.1, 0.4, 5) }, sm(t, tW, tW + 0.16)), cam, t);
    lv.zeige(t - S.ab, cam, t, 0); for (const e of FX) e.zeige(t, cam); o.zeige(t, cam);
  } };
}
