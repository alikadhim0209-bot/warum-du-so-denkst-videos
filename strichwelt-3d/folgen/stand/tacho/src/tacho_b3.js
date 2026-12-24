// Schluss (63.2-65.9): der Kombi faehrt davon. Kamera im Wagen bei den Gesichtern, rueckwaerts durch die Scheibe hinaus und hinauf ueber die nasse Strasse in erster Sonne.
import { V, PI, an, sm, feder, mi, THREE, Figur, LOOKS, Fahrzeug, FARBEN, ROT, kombi, tafelDyn, schrift } from './tacho_hilfe.js';
import { Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { autohof } from './orte_aussen.js';
import { requisite } from './effekte.js';
import { imWagen } from './helfer.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { flugzeug, fensterlicht, regenbogen } from './tacho_b_hilfe.js';

export function schluss(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = autohof(R, { stimmung: 'regen', schild: false, wimpel: true, schatten: 30 }), P = o.punkte, cam = new Kamera(50), t0 = S.ab, tH = w('history'), tB = w('report'), tI = w('invented'), tE = plan.dauer;
  fernwelt(o, { ort: 'autohof', flugzeug: false }); leben(o, { ort: 'vorstadt', dichte: 0.6, autos: 0, raeder: 0, sperre: [[-60, 60, -4.5, 4.5], [-4, 18, 4, 16]] });
  const warm = fensterlicht(o), C = [ROT, FARBEN[0], FARBEN[1], FARBEN[2], FARBEN[4]].map((f, i) => { const a = new Fahrzeug('taxi', { farbe2: f, schild: 'GRANNY ' + (i + 1), grob: true }); a.g.position.copy(P.plaetze[i].p); a.g.rotation.y = P.plaetze[i].r; o.scene.add(a.g); return a; });
  const wg = kombi({ nass: true, glasFront: 0.12, glasSeite: 0.3 }); o.scene.add(wg.g);
  const mann = imWagen(wg, LOOKS.regenmann, 'fahrer', { licht: 'day' }), oma = imWagen(wg, LOOKS.mietoma, 'beifahrer', { licht: 'day', kopf: 0.84 });
  oma.g.position.y -= 0.17;
  const fig = (l) => { const f = new Figur(l, { licht: 'day' }); o.scene.add(f.g); return f; }, dale = fig(LOOKS.daleHoch), r1 = fig(LOOKS.passant4), r2 = fig(LOOKS.passant7), r3 = fig(LOOKS.passant6);
  const kof = [0x2f6fd8, 0xe8344a, 0xffc21a].map((f) => { const k = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: f }); o.scene.add(k); return k; });
  // Bericht: Oma drueckt ihn von innen an die Scheibe
  const B = tafelDyn(0.62, 0.36, 900, (c, a, b) => { c.fillStyle = '#fdfbf2'; c.fillRect(0, 0, a, b); c.fillStyle = '#1f3f8f'; c.fillRect(0, 0, a, 128); schrift(c, 'VEHICLE HISTORY REPORT', a / 2, 68, 70, '#ffffff', a - 50); schrift(c, 'MILES', 40, 200, 58, '#1a1522', 285, 'left'); schrift(c, '9,000', 400, 198, 92, '#5c5870', 300, 'left'); c.strokeStyle = '#c4152a'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(384, 218); c.lineTo(662, 178); c.stroke(); schrift(c, '312,000', a / 2, 374, 226, '#c4152a', a - 70); c.strokeStyle = '#1a1522'; c.lineWidth = 12; c.strokeRect(6, 6, a - 12, b - 12); }, { leucht: 0.5, beide: true }); B.male(1); wg.g.add(B); B.rotation.order = 'YXZ';
  const jet = flugzeug(); o.scene.add(jet); const bogen = regenbogen({ z: 1, r: 46, y: -8 }); o.scene.add(bogen); o.staerke = 0;
  const X0 = 6.5, vx = 5.2, xw = (t) => X0 - vx * (t - t0), ZW = -1.2;
  return { scene: o.scene, look: { ...o.look, sat: 1.14, expo: 1.02 }, cam, zeige(t) {
    const x = xw(t); o.mische('morgen', 1); o.staerke = 0; warm.zeige(0.25); o.fokus = new V(mi(x, x + 5, sm(t, tB, tE)), 0, 1);
    wg.g.position.set(x, 0, ZW); wg.g.rotation.y = PI; wg.zeige({ strecke: -x, licht: 0.4, wischer: 0 }, t);
    // Kamera wagenfest: k = Meter vor der Wagenmitte (Fahrtrichtung -x)
    const K = (k, y, z) => [x - k, y, ZW + z];
    fliege(cam, [[t0 - 0.1, K(1.95, 1.4, 0.02), K(-0.6, 1.05, 0), 58], [tH, K(2.6, 1.5, 0.02), K(-0.6, 0.85, 0), 55], [tB + 0.06, K(3.9, 1.95, 0.05), K(-0.6, 0.85, 0.1), 51], [mi(tB, tE, 0.5), K(8.6, 6.0, 0.6), K(-4, 1.8, 1.6), 50], [tE + 0.1, K(16.5, 13.8, 0.2), K(-14, 6.0, 2.2), 56]], t);
    const h = feder(t, w('vehicle') - 0.3, w('vehicle') + 0.15); B.scale.setScalar(0.84); B.position.set(0.95, mi(0.6, 1.085, Math.min(1.02, h)), 0); B.rotation.set(-0.42, PI / 2, 0.04 * Math.sin(t * 5)); B.visible = h > 0.02;
    mann.zeige({ gesicht: 'zufrieden', blick: [0.1, 0], nick: 0.03 * Math.sin(t * 6) }, cam, t); oma.zeige({ gesicht: t > w('vehicle') ? 'freude' : 'frech', schaut: cam, kopfneig: 0.06 * Math.sin(t * 5) }, cam, t);
    C.forEach((a, i) => a.zeige({ neulack: 0, dachschild: 1, schildlicht: 1, licht: 0.6, wackel: i }, t));
    // Dale rennt hinterher, Fahrgaeste mit Rollkoffern stroemen zum Hof
    dale.g.position.set(x + 7.2 - 0.5 * (t - t0) + 6 * sm(t, tB, tE), 0.05, ZW + 1.5); dale.zeige({ haltung: 'rennt', richtung: -0.5, laufphase: (t - t0) * 2.9, gesicht: 'schreck', schweiss: 1, haelt: { r: 'geldfaecher' } }, cam, t);
    [[r1, 11.5, 6.7, -1.1], [r2, 14.8, 7.3, -1.1], [r3, -6, 7, 1.1]].forEach(([f, a, z, v], i) => { const q = a + v * (t - t0); f.g.position.set(q, 0.06, z); f.zeige({ haltung: 'geht', richtung: 0.6 * Math.sign(v), laufphase: t * 1.1, gesicht: 'freude', hand: { r: [0.36, 0.62] } }, cam, t); kof[i].position.set(q - 0.6 * Math.sign(v), 0.05, z - 0.25); kof[i].rotation.y = PI / 2; });
    { const u = an(t, tB - 0.4, tE + 0.3); jet.position.set(mi(75, 40, u), mi(22, 28, u), mi(-26, 16, u)); jet.rotation.set(0, -PI / 2 - 0.5, 0); jet.rotateZ(0.14); }
    bogen.material.uniforms.k.value = 0.75 * sm(t, t0 - 0.2, tB); o.zeige(t, cam);
  } };
}
