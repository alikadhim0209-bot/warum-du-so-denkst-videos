// Fahrt E (27.4-31.7): Nacht, hoher Blick ueber die Einfahrt auf Strasse und Nachbarschaft; Sportwagen mit Schleife, Zaehler unter null, Kiste NOT BUILT YET
import { V, PI, an, sm, raus, feder, mi, Figur, LOOKS, Fahrzeug, FARBEN, LACK, kiste } from './tacho_hilfe.js';
import { grosszaehler, leben } from './tacho_a.js';
import { Kamera, stoss } from './folge.js';
import { fliege } from './fahrten.js';
import { autohof, hauslichter } from './orte_aussen.js';
import { effekt } from './effekte.js';

export function neuwagen(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = autohof(R, { stimmung: 'nacht', schild: false, wimpel: true }), P = o.punkte, cam = new Kamera(52), X = -3.4, ZA = 5.8;
  const tS = w('sports'), tAus = w('and out'), tNull = w('rolls it back') + 0.32, tK = w('zero') - 0.02; // Null, Kiste
  hauslichter(o, 4, { bunt: true }); hauslichter(o, 3, { bunt: true }); hauslichter(o, 5, { bunt: true });
  const sport = new Fahrzeug('sport', { farbe: 0x35d13c, schild: 'NEW 0 MI', glasFront: 0.35, glasSeite: 0.35, schleife: true }); sport.g.position.set(X, 0.03, ZA); sport.g.rotation.y = -PI / 2; o.scene.add(sport.g); sport.g.traverse((m) => { if (!m.geometry) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, q = (k) => b.max[k] - b.min[k]; if (Math.abs(q('x') - 0.34) < 0.03 && Math.abs(q('z') - 1.5) < 0.05 && q('y') < 0.06) m.visible = false; }); /* Frontlippe wirkt von oben wie eine Platte auf dem Boden */ const gz = grosszaehler({ nacht: true }); gz.position.set(1.35, 0.72, 0); gz.rotation.y = PI / 2; sport.g.add(gz);
  P.plaetze.forEach((q, i) => { const a = new Fahrzeug('taxi', { farbe2: FARBEN[i], schild: 'GRANNY', grob: true }); a.g.position.copy(q.p); a.g.rotation.y = q.r; o.scene.add(a.g); a.zeige(LACK, 0); });
  const dale = new Figur(LOOKS.daleBrille, { licht: 'nacht' }); o.scene.add(dale.g);
  const berge = [[[-5.5, 0.05, 7.0], 0.7, 0.8, 0.9], [[-0.5, 0.05, 5.6], 0.8, 0.8, 0.9]].map(([p, rx, rz, h]) => effekt.geldberg({ ort: p, rx, rz, h, art: 'buendel' })); o.licht([X + 0.6, 4.2, ZA + 4.5], { farbe: 0xffd9a0, k: 22, weite: 12 });
  const ks = kiste({ l: 5.0, b: 2.5, h: 1.75, vorn: [['NOT BUILT', 0.27, 215], ['YET', 0.6, 235]], seite: [['NOT BUILT YET', 0.5, 190]] }); ks.position.set(X, 0.04, ZA); ks.rotation.y = PI / 2; o.scene.add(ks);
  const kst = effekt.staub({ ort: [X, 0.05, ZA + 2.7], t0: tK + 0.12, groesse: 0.8, n: 14 }), konf = effekt.konfetti({ ort: [X, 1.6, ZA], t0: tS, n: 220 }), pg = effekt.staub({ ort: [X, 1.0, ZA + 1.4], t0: tAus, groesse: 0.5, n: 8 }), FX = [...berge, kst, konf, pg]; o.scene.add(...FX.map((e) => e.g));
  const lv = leben(o, { licht: 'nacht', leute: [['passant3', -12, -7.0, 1.2], ['passant6', 4, -7.0, -1.2]], spuren: [{ z: 2, v: 7, n: 5 }, { z: -2, v: -7, n: 5 }] });
  const km = (t) => (t < tNull ? 12 * (1 - sm(t, tAus + 0.15, tNull)) : -12 * sm(t, tNull + 0.12, tK - 0.22));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    P.haus.tor(1);
    fliege(cam, [[S.ab, [0.8, 9.0, 15.2], [-3.0, 0.6, 0.5], 57], [tS, [-0.8, 5.6, 15.1], [-2.9, 0.8, 3.6], 55], [tAus + 0.2, [-1.9, 3.5, 14.5], [-2.9, 1.0, 6.0], 53], [S.bis, [-2.3, 2.7, 14.4], [-2.95, 1.05, 6.2], 54]], t, { schlag: 0.6 * stoss(t, tK + 0.12, 0.28, 9), wackeln: 0.01 });
    const zu = [0, 1, 2, 3, 4].map((i) => an(t, tK - 0.12, tK + [0.16, 0.12, 0.05, 0.08, 0.26][i]) ** 2), fertig = zu[4] >= 1, kd = -km(t) * 2.1, kurbelt = t > tAus + 0.05 && t < tK;
    sport.g.visible = !fertig; sport.zeige({ fluegelL: 0, licht: 1, federn: 0.012 * Math.sin(t * 30) * (kurbelt ? 1 : 0) }, t);
    gz.userData.zeige({ u: feder(t, tAus - 0.12, tAus + 0.35) * (1 - sm(t, tK - 0.08, tK + 0.04)), km: km(t), rate: 0, dreh: kd, rot: t > tNull && Math.sin((t - tNull) * 26) > -0.3, ruck: 0.03 * Math.sin(t * 22) * (kurbelt ? 1 : 0) });
    ks.visible = t > tK - 0.12; ks.userData.zeige(zu); ks.position.y = 0.04 + 0.04 * Math.max(0, stoss(t, tK + 0.26, 0.4, 7));
    // Dale jubelt mit Geldfaecher, kurbelt aus Gewohnheit, erschrickt
    const gr = new V(), u = sm(t, tAus - 0.5, tAus - 0.02); if (kurbelt) { sport.g.updateMatrixWorld(true); gz.userData.griff.getWorldPosition(gr); }
    dale.g.position.set(mi(-0.9, X + 1.72, u), 0.05, mi(7.6, ZA + 1.75, u));
    dale.zeige(u <= 0 ? { haltung: 'jubelt', richtung: -0.3, gesicht: 'freude', versatz: [0, 0.16 * Math.abs(Math.sin(t * 8))], haelt: { r: 'geldfaecher' } }
      : u < 1 ? { haltung: 'geht', richtung: -0.8, laufphase: u * 0.95, gesicht: 'frech' }
      : kurbelt ? { haltung: 'breit', richtung: -0.5, gesicht: t > tNull ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : 'frech', brille: t > tNull ? 'nase' : 'auf', neigung: 0.06 * Math.sin(kd), hand: { l: { ziel: gr, form: 'faust', vor: true }, r: [0.42, 0.82] } }
      : { haltung: t < tK ? 'steht' : 'haendehoch', richtung: -0.3, gesicht: t < tK ? 'frech' : 'schreck', brille: t < tK ? 'auf' : 'hoch', stoss: 0.5 * stoss(t, tK + 0.1, 0.4, 5) }, cam, t);
    lv.zeige(t - S.ab, cam, t, 0); for (const e of FX) e.zeige(t, cam); o.zeige(t, cam);
  } };
}
