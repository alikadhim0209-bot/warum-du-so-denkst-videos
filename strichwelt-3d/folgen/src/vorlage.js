// STARTVORLAGE fuer eine neue Folge: kopieren als src/<kurz>.js (macht werkzeug/neue_folge.sh) und Szene fuer Szene ersetzen.
// Zeigt das Zusammenspiel in der richtigen Reihenfolge: Ort + Fernwelt + Leben, Wagen mit Fahrer, eine lange Kamerafahrt, Figur zu Fuss, Kran nach oben, Blende.
import { folge, Kamera, klemm, stoss } from './folge.js';
import { vorstadt, stadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, SCHRITT } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { anAuto, kran } from './fahrten.js';
import { effekt } from './effekte.js';

// Szene 1: Dale rast durch die Vorstadt und bremst vor einem Polizisten. EINE Fahrt fuer zwei Saetze.
function raser(R, plan, S) {
  const tHalt = plan.an('Eisen'), v = 13, brems = 1.0, z = 2;                       // Ereignisse haengen an Woertern, nie an festen Sekunden
  const x = (t) => { const u = klemm(t - tHalt, 0, brems); return -58 + v * Math.min(t, tHalt) + v * (u - (u * u) / (2 * brems)); };
  const xHalt = x(1e3), mitte = xHalt + 5.6;                                         // dort steht der Polizist
  const o = vorstadt(R, { stimmung: 'tag' });                                        // 1. Ort
  fernwelt(o, { ort: 'vorstadt' });                                                  // 2. grosse Welt bis zum Horizont
  const l = leben(o, { ort: 'vorstadt', autos: 0, sperre: [[mitte - 9, mitte + 4, 0, 5]] }); l.reaktion(tHalt, [mitte, 1, z]); // 3. Leute, die reagieren
  const a = new Fahrzeug('limo', { schild: 'DALE 1', glasFront: 0.35, glasSeite: 0.4 }), dale = imWagen(a, LOOKS.daleBrille, 'fahrer', { licht: 'tag' });
  const cop = new Figur(LOOKS.polizist, { licht: 'tag' }); cop.g.position.set(mitte, 0, z - 0.9);
  const qualm = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.4, 0, z + 0.8], (t) => [x(t) - 1.4, 0, z - 0.8]], t0: tHalt, t1: tHalt + brems, art: 'dick' });
  o.scene.add(a.g, cop.g, qualm.g);
  const cam = new Kamera(50), tDann = plan.an('Dann');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const b = bewegung(x, t);                                                        // Nicken und Bremslicht aus der Wegfunktion
    a.g.position.set(b.x, 0, z); a.zeige({ strecke: b.x, nick: b.nick, bremslicht: b.brems, lenk: 0.05 * Math.sin(t * 3) }, t);
    anAuto(cam, { p: [b.x, 0, z], r: 0 }, [                                          // Punkte in Autokoordinaten [vor, hoch, rechts]
      [0, [8.6, 1.75, 0.5], [-9, 2.3, -1.1], 46],                                    // frontal, Strasse laeuft bis zum Horizont
      [tDann - 1.6, [6.9, 1.9, -3.4], [-5, 2.2, 0.7], 49],                          // langsam herum
      [tDann + 0.1, [0.8, 2.0, -5.9], [0.2, 1.7, 1], 51],                            // neben dem Wagen her
      [tHalt, [-6.0, 2.4, -2.9], [7, 1.5, 0.1], 50],                                 // von hinten: jetzt sieht man, wer da steht
      [plan.ende('Eisen') + 0.7, [-4.6, 2.1, -2.7], [7, 1.35, -0.3], 44],
    ], t, { schlag: 0.5 * stoss(t, tHalt + brems - 0.1, 0.3) });
    dale.zeige({ gesicht: t > tHalt - 0.15 ? 'schreck' : 'dreist', lenk: 0.05 * Math.sin(t * 3) }, cam, t); // Figuren NACH der Kamera
    cop.zeige({ haltung: 'haelthoch', haelt: { was: 'kelle', text: 'HALT', gross: 1.3 }, nach: a.g, gesicht: 'streng' }, cam, t);
    qualm.zeige(t, cam); o.zeige(t, cam);                                            // der Ort immer zuletzt
  } };
}
// Szene 2: Dale zu Fuss, die Kamera steigt auf, die Stadt geht auf (grosser Weltmoment am Schluss)
function fussgaenger(R, plan, S) {
  const o = stadt(R, { stimmung: 'nachmittag', geparkt: true }); fernwelt(o, { ort: 'stadt' }); leben(o, { ort: 'stadt', sperre: [[-16, 2, 5, 9.6]] });
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }), cam = new Kamera(50), gehweg = 0.14; o.scene.add(dale.g);
  return { scene: o.scene, look: o.look, cam, zeige(tFilm) {
    const t = tFilm - S.ab, x = -9.5 + 1.25 * t;                                      // folge() gibt die FILMZEIT, t = Zeit in der Szene
    dale.g.position.set(x, gehweg, 7.7);
    kran(cam, [x, 1.1, 7.7], t, { t0: 0.6, t1: 3.2, richtung: -12, dreh: -20, nah: 5.0, weit: 27, tief: 1.7, hoch: 11, blickweit: 60 }); // von vorn auf dem Gehweg hinauf; blickweit 60 haelt den Horizont im Bild
    dale.zeige({ haltung: 'geht', nach: 0, laufphase: x / SCHRITT.geht, gesicht: 'betroffen' }, cam, t); // Weg bestimmt die Schritte: Fuesse rutschen nicht
    o.zeige(t, cam);
  } };
}
export async function build(R, plan, q) {
  return folge(R, plan, [
    { id: 'raser', ab: 0, bau: raser },
    { id: 'fuss', ab: plan.an('Seitdem') - 0.1, rein: { art: 'blende', dauer: 0.35 }, bau: fussgaenger },
  ]);
}
