// _dinge_ace.js – Probebilder für die Dinge aus flach2d/dinge_ace_plus.js und die Strichliste aus orte/ace_teile.js. Nur mit  o=test:dinge_ace;ohneut:1 .
// Aufruf:  node render/render.mjs film/aceleben01 --bild 45 --param "o=test:dinge_ace;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/dinge/<name>.png
// Ansichten (a:)
//   Blätter (Dinge allein):  blatt1 (Frucht, Kuchen, Teller, Suppenschale) · blatt2 (Brief, Rucksack, Hut, Blüte) · blatt3 (Tuchbündel, Sprech-Schnecke,
//                            Trinkschale, Decke, Zeitung, Steckbrief) · netz (Netz allein: voll, leer, schwingend) · strich (Strichliste: Kreide, Rille, Stein)
//   In der Hand:             frucht (Thatch hebt die dunkle Frucht, eine zweite rollt am Boden) · kuchen (Teach: Stück in der einen, Teller in der anderen Hand)
//                            suppe (E02: Ace sitzt mit Decke, Marco reicht die Schale) · netz_hand (E01: Marco hält das Tau, Ace sitzt zwischen den zwei Schichten)
//                            brief (Marine reicht den Brief mit Siegel, Ace hält den brennenden Brief, der kleine Ace hält Sabos Brief)
//                            rucksack (Ace trägt ihn an der Schlaufe · Ace hält ihn auf der Kiste offen) · hut (Hut am Boden, Hut in Aces Hand, Hut fällt)
//                            buendel (Garp trägt das Tuchbündel, Rouge hält die Blüte, eine Blüte liegt am Boden) · schnecke (Marine spricht in den Hörer)
//                            schale (Whitebeard hält die Trinkschale, eine zweite steht auf dem Fass) · zeitung (Zeitung groß im Bild)
//                            zeitung_hand (Marine hält die Zeitung mit beiden Händen, Ace hält den Steckbrief)
//   ;k:0…1 stellt den Zustand fest ein, der sich sonst mit der Zeit ändert (brand, biss, faust, staub, schein …).
// Alle Zeiten zählen ab satz(1).start. Bild = Sekunde × 30. Heller Boden mit Strichen alle 100 px.
import * as THREE from 'three';
import {
  erstelleDunkleFrucht, erstelleKuchen, erstelleSuppenschale, erstelleNetz, erstelleBrief, erstelleRucksack, erstelleAceHut, erstelleBluete,
  erstelleTuchbuendel, erstelleSprechSchnecke, erstelleTrinkschale, erstelleDecke, erstelleAceZeitung,
} from '/flach2d/dinge_ace_plus.js';
import { erstelleFass } from '/flach2d/schiffe_plus.js';
import { erstelleAce, SK as ACE_SK } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleThatch, FILM_MASSSTAB as TH_FM } from '/flach2d/figur_thatch_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BB_FM } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WB_FM } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { satz, weich } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { ruhe, sitzen, gefuehl, armZu, greifen, halten, fertig, masse, punktWelt, handPunkt, sitzHoehe, mitGewicht, schauZu } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, sitzKiste } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { Ort, R as RE } from '../orte/bau_ort.js';
import { strichliste } from '../orte/ace_teile.js';

const BO = 400, MS = 0.45;                                                       // Boden, Maßstab von Ace (rund 707 px bis zum Scheitel). Dinge in wahrer Größe: massstab = MS
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const sg = (X) => (X === 'L' ? 1 : -1);
/** Hand X neben oder vor den Körper. aus, hoch = Anteile der Armlänge ab der Schulter (aus > 0 = von der Körpermitte weg). hw = Richtung der Hand. */
function handBei(fig, X, aus, hoch, hw = null) {
  const M = masse(fig), s = fig.punkte()['oberarm_' + X].p, L = M.OA + M.UA;
  armZu(fig, X, [s[0] + sg(X) * aus * L, s[1] + hoch * L], hw); fig.zustand.arm[X] = 'vor';
  return fig;
}
/** Winkel für halten(), damit das Ding aufrecht bleibt (plus extra) */
const aufrecht = (fig, X, extra = 0) => -fig.punkte()['hand_' + X].a - fig.wurzel.rotation.z + extra;
/** Ding an einen Punkt der Figur hängen (NACH fertig(fig) aufrufen). lokal = Versatz in Figur-Pixeln, drehen = Ding dreht mit dem Knochen. */
function haenge(fig, name, d, lokal = [0, 0], drehen = false) {
  const p = punktWelt(fig, name, lokal); d.halter.position.set(p[0], p[1], 0); d.halter.rotation.z = drehen ? fig.punkte()[name].a + fig.wurzel.rotation.z : 0;
}
/** Weltpunkt eines Ding-Punkts (halter ohne Drehung) */
const dingPunkt = (d, name, von = 'griff') => { const P = d.d.punkte(), a = P[name].p, g = P[von].p; return [d.halter.position.x + (a[0] - g[0]) * d.massstab, d.halter.position.y + (a[1] - g[1]) * d.massstab]; };

function boden(b, farbe = 0xcfe3ee) {
  b.hintergrund = new THREE.Color(farbe);
  const hg = gruppe(b, 10);
  hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), farbe, { ordnung: 0 }));
  hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
  for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
  return hg;
}
/** Blatt: Liste aus [Name, Erzeuger, x, y, Maßstab, Zustand, Optionen, Abstand des Namens nach unten] */
function blatt(b, liste) {
  b.hintergrund = new THREE.Color(0xe6e9e2);
  gruppe(b, 5).add(flaeche(b.stil, R(-200, -200, 1300, 2200), 0xe6e9e2, { ordnung: 0 }));
  const hud = new THREE.Group(); b.hudEbene(hud, 97);
  for (const [name, e, x, y, ms, z = {}, o = {}, ly = 150] of liste) {
    const d = ding(b, e, { massstab: ms, ebene: 60, punkt: 'mitte', ...o }); Object.assign(d.zustand, z); d.neu(); d.halter.position.set(x, y, 0);
    const m = schriftMesh(name, { groesse: 25, farbe: '#2a2630', kontur: null }); m.position.set(x, y - ly, 0); hud.add(m);
  }
  return () => { kameraFest(b, 540, 960, 1); };
}
const kameraFest = (b, x, y, zoom) => kamera(b, 0, [{ t: -1, x, y, zoom }]);
const K = (b, t, t0, a = 0.3, e = 2.3) => (b.o.k != null ? +b.o.k : weich(t, t0 + a, t0 + e));

const ANSICHT = {
  // ------------------------------------------------------------------------------------------------ Blätter
  blatt1: (b) => blatt(b, [
    ['Frucht', erstelleDunkleFrucht, 190, 1690, 1.2, {}, {}, 170], ['schein 1', erstelleDunkleFrucht, 540, 1690, 1.2, { schein: 1, scheinT: 0.7 }, {}, 215], ['roll 1.1', erstelleDunkleFrucht, 890, 1690, 1.2, { roll: 1.1 }, {}, 170],
    ['Kuchen biss 0', erstelleKuchen, 150, 1270, 1.1, {}, {}, 110], ['biss 1 kruemel 0.4', erstelleKuchen, 410, 1270, 1.1, { biss: 1, kruemel: 0.4 }, {}, 110], ['biss 2', erstelleKuchen, 640, 1270, 1.1, { biss: 2 }, {}, 110], ['biss 3, seite -1', erstelleKuchen, 950, 1270, 1.1, { biss: 3, seite: -1 }, {}, 110],
    ['Teller biss 0', erstelleKuchen, 280, 900, 1.1, {}, { variante: 'teller' }, 130], ['Teller biss 2', erstelleKuchen, 800, 900, 1.1, { biss: 2 }, { variante: 'teller' }, 130],
    ['Suppenschale loeffel', erstelleSuppenschale, 280, 330, 1.5, { dampfT: 1.3 }, { loeffel: true }, 130], ['fuell 0.3 dampf 0 neigen 0.2', erstelleSuppenschale, 800, 330, 1.5, { fuell: 0.3, dampf: 0, neigen: 0.2 }, {}, 130],
  ]),
  blatt2: (b) => blatt(b, [
    ['Brief siegel', erstelleBrief, 180, 1740, 1, {}, {}, 120], ['offen 1', erstelleBrief, 540, 1700, 1, { offen: 1 }, {}, 120], ['schlicht', erstelleBrief, 900, 1740, 1, {}, { variante: 'schlicht' }, 120],
    ['brand 0.35', erstelleBrief, 180, 1440, 1, { brand: 0.35 }, {}, 120], ['brand 0.7', erstelleBrief, 540, 1440, 1, { brand: 0.7 }, {}, 110], ['schlicht brand 0.95', erstelleBrief, 900, 1440, 1, { brand: 0.95 }, { variante: 'schlicht' }, 110],
    ['Rucksack', erstelleRucksack, 180, 980, 0.6, {}, {}, 205], ['offen 1 fuell 1', erstelleRucksack, 540, 980, 0.6, { offen: 1, fuell: 1 }, {}, 205], ['offen 0.3 fuell 0.1', erstelleRucksack, 900, 980, 0.6, { offen: 0.3, fuell: 0.1 }, {}, 205],
    ['Ace-Hut', erstelleAceHut, 220, 420, 0.8, {}, {}, 175], ['staub 1 kipp 0.15', erstelleAceHut, 640, 420, 0.8, { staub: 1, kipp: 0.15 }, {}, 175],
    ['Bluete', erstelleBluete, 950, 520, 0.9, {}, {}, 130], ['welk 1 flach 1', erstelleBluete, 950, 250, 0.9, { welk: 1, flach: 1, dreh: 0.6 }, {}, 90],
  ]),
  blatt3: (b) => blatt(b, [
    ['Tuchbuendel', erstelleTuchbuendel, 270, 1680, 0.85, {}, {}, 150], ['faust 1', erstelleTuchbuendel, 800, 1680, 0.85, { faust: 1 }, {}, 150],
    ['Sprech-Schnecke', erstelleSprechSchnecke, 240, 1240, 0.85, {}, {}, 150], ['hoerer ab, mund 1, lid 0.2', erstelleSprechSchnecke, 740, 1240, 0.85, { mund: 1, lid: 0.2, hoerer: [270, 190], hoererW: 1.1, blick: [0.6, 0.2] }, {}, 150],
    ['Trinkschale', erstelleTrinkschale, 270, 840, 0.7, {}, {}, 130], ['Zeitung', erstelleAceZeitung, 800, 760, 0.62, {}, {}, 240],
    ['Decke (beide Schichten) nass 1', erstelleDecke, 250, 400, 0.5, { nass: 1, zeit: 0.3, zu: 0.5 }, {}, 195], ['Steckbrief', erstelleAceZeitung, 800, 280, 0.62, {}, { variante: 'steckbrief' }, 180],
  ]),
  netz: (b) => blatt(b, [
    ['Netz last 1 tropfen 1', erstelleNetz, 290, 900, 0.55, { tropfen: 1, zeit: 0.4, tauL: 500 }, {}, 290], ['last 0 schwing 0.2', erstelleNetz, 800, 900, 0.55, { last: 0, schwing: 0.2, tauL: 500 }, {}, 290],
    ['schicht hinten', erstelleNetz, 290, 1560, 0.3, { tauL: 300 }, { schicht: 'hinten' }, 160], ['schicht vorn', erstelleNetz, 800, 1560, 0.3, { tauL: 300 }, { schicht: 'vorn' }, 160],
  ]),
  strich(b) {
    b.hintergrund = new THREE.Color(0x3d2c22);
    const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: BO }), m = ort.schicht(10, 1).maler({ kontur: 0 });
    m.flach(RE(-460, 1100, 1540, 2300), 0x4a3528); for (let y = 1100; y <= 2300; y += 150) m.linie([[-460, y], [1540, y]], 6, 0x2c1e16);            // dunkles Deck: Kreide
    m.flach(RE(-460, 520, 1540, 1100), 0xb98a56); for (let y = 520; y <= 1100; y += 145) m.linie([[-460, y], [1540, y]], 5, 0x8a6236);              // helle Holzwand: Rille
    m.flach(RE(-460, -300, 1540, 520), 0x4e4a72);                                                                                                // Stein
    const a = strichliste(m, 540, 1500, 103, { art: 'kreide', jeZeile: 5 }), c = strichliste(m, 540, 810, 20, { art: 'rille', jeZeile: 4 }), d = strichliste(m, 540, 250, 33, { art: 'stein' });
    console.log('strichliste Masse', JSON.stringify([a, c, d]));
    const o = ort.fertig({}); for (const s of o.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
    const hud = new THREE.Group(); b.hudEbene(hud, 97);
    for (const [tx, y] of [['103 Striche, art kreide, jeZeile 5', 1250], ['20 Striche, art rille, jeZeile 4', 700], ['33 Striche, art stein, jeZeile 10', 150]]) { const s = schriftMesh(tx, { groesse: 30 }); s.position.set(540, y, 0); hud.add(s); }
    return () => kameraFest(b, 540, 960, 1);
  },
  // ------------------------------------------------------------------------------------------------ in der Hand
  frucht(b, t0) {
    boden(b);
    const thatch = figur(b, erstelleThatch, { x: 400, y: BO, massstab: MS * TH_FM, ebene: 62, name: 'thatch' });
    const fr = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 61 }), rollt = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 64, punkt: 'boden' });
    return (t) => {
      ruhe(thatch, t, { seed: 5, x: 400, y: BO, staerke: 0.5 }); gefuehl(thatch, 'froh'); thatch.hebeFrucht(1); thatch.zustand.hand.R = 'halten';
      fr.zustand.schein = K(b, t, t0); fr.zustand.scheinT = t; fr.neu();
      halten(thatch, 'R', fr.halter, { faust: false, versatz: [0, 50], winkel: aufrecht(thatch, 'R') });       // Frucht steht auf den Fingern, bleibt aufrecht
      const x = 980 - 260 * K(b, t, t0, 0.2, 2.6); rollt.zustand.roll = (980 - x) / (95 * MS); rollt.neu(); rollt.halter.position.set(x, BO - 20, 0);   // rollt nach links
      kameraFest(b, 540, 800, 1.35); fertig(thatch);
    };
  },
  kuchen(b, t0) {
    boden(b);
    const teach = figur(b, erstelleBlackbeard, { x: 540, y: BO, massstab: MS * BB_FM, ebene: 62, name: 'teach', outfit: 'bord' });
    const st = ding(b, erstelleKuchen, { massstab: MS * 1.15, ebene: 63 }), te = ding(b, erstelleKuchen, { massstab: MS * 1.25, ebene: 63, variante: 'teller' });
    return (t) => {
      ruhe(teach, t, { seed: 4, x: 540, y: BO, staerke: 0.5 }); mitGewicht(teach, 1, () => teach.pose('essen')); gefuehl(teach, 'froh');
      const Z = teach.zustand; Z.halt.L = null; Z.halt.R = null; Z.hand.R = 'faust'; Z.hand.L = 'offen';
      const k = K(b, t, t0); st.zustand.biss = Math.floor(k * 3.99); st.zustand.seite = -1; st.zustand.kruemel = (k * 4) % 1; st.neu(); te.zustand.biss = 1; te.neu();
      halten(teach, 'R', st.halter, { faust: false, winkel: aufrecht(teach, 'R', -0.42), versatz: [0, 34] });   // Spitze zeigt zum Mund
      halten(teach, 'L', te.halter, { faust: false, winkel: aufrecht(teach, 'L'), versatz: [0, 6] });            // Teller liegt auf der offenen Hand
      kameraFest(b, 540, 880, 1.25); fertig(teach);
    };
  },
  suppe(b, t0) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 330, y: BO, massstab: MS, ebene: 60, name: 'ace', hut: false });
    const kiste = sitzKiste(b, { x: 330, boden: BO, breite: 380, hoehe: sitzHoehe(ace), ebene: 55 });
    const marco = figur(b, erstelleMarco, { x: 800, y: BO, massstab: MS, ebene: 64, name: 'marco' });
    const sc = ace.wurzel.scale.x, dh = ding(b, erstelleDecke, { massstab: sc, ebene: 59, schicht: 'hinten' }), dv = ding(b, erstelleDecke, { massstab: sc, ebene: 61, schicht: 'vorn' });
    const schale = ding(b, erstelleSuppenschale, { massstab: MS, ebene: 65, loeffel: true });
    return (t) => {
      ruhe(ace, t, { seed: 7, x: 330, y: kiste.fussY, staerke: 0.5 }); sitzen(ace, kiste.sitzY, 1); gefuehl(ace, 'ernst'); ace.knochen.kopf.rotation.z += 0.08;
      ruhe(marco, t, { seed: 3, x: 800, y: BO, staerke: 0.5 }); mitGewicht(marco, 1, () => marco.pose('reichen')); gefuehl(marco, 'neutral');
      marco.zustand.hand.R = 'offen'; schale.zustand.dampfT = t; schale.neu();
      halten(marco, 'R', schale.halter, { faust: false, winkel: aufrecht(marco, 'R'), versatz: [0, 0] });
      kameraFest(b, 540, 760, 1.35); fertig(ace); fertig(marco);
      const W = ace.punkte(), S = (W.oberarm_L.p[0] - W.oberarm_R.p[0]) / 2 + 40;
      for (const d of [dh, dv]) { Object.assign(d.zustand, { schulter: S, laenge: 600, zu: 0.75, nass: 1, zeit: t }); d.neu(); haenge(ace, 'hals', d, [0, 0]); }
    };
  },
  netz_hand(b, t0) {
    b.hintergrund = new THREE.Color(0xcfe3ee);
    const hg = gruppe(b, 10), DECK = 1120;
    hg.add(flaeche(b.stil, R(-1500, DECK, 2600, 3200), 0xcfe3ee, { ordnung: 0 }));
    hg.add(flaeche(b.stil, R(-1500, 220, 2600, DECK), 0x7a5636, { ordnung: 1 })); for (let y = 340; y < DECK; y += 130) hg.add(flaeche(b.stil, R(-1500, y - 3, 2600, y + 3), 0x4e3620, { ordnung: 2 }));   // Bordwand
    hg.add(flaeche(b.stil, R(-1500, DECK - 14, 2600, DECK + 26), 0xc9a57c, { ordnung: 3 }));                                                                                                            // Deckkante
    hg.add(flaeche(b.stil, R(-1500, -600, 2600, 220), 0x3a7fb0, { ordnung: 4 }));                                                                                                                        // Wasser
    const NM = 0.8;
    const marco = figur(b, erstelleMarco, { x: 690, y: DECK + 6, massstab: MS, ebene: 62, name: 'marco', schatten: false });
    const nh = ding(b, erstelleNetz, { massstab: NM, ebene: 57, punkt: 'haken', schicht: 'hinten' }), nv = ding(b, erstelleNetz, { massstab: NM, ebene: 59, punkt: 'haken', schicht: 'vorn' });
    const ace = figur(b, erstelleAce, { x: 540, y: 500, massstab: MS, ebene: 58, name: 'ace', hut: false, schatten: false });
    return (t) => {
      ruhe(marco, t, { seed: 3, x: 690, y: DECK + 6, staerke: 0.4 }); mitGewicht(marco, 1, () => marco.pose('netz_ziehen'));
      const sw = 0.05 * Math.sin((t - t0) * 1.6);
      for (const n of [nh, nv]) { Object.assign(n.zustand, { last: 1, schwing: sw, tropfen: 1, zeit: t, tauL: 760 }); n.neu(); halten(marco, 'R', n.halter, { winkel: aufrecht(marco, 'R') }); }
      fertig(marco);
      const sitz = dingPunkt(nv, 'sitz', 'haken'), bod = dingPunkt(nv, 'boden', 'haken');
      ruhe(ace, t, { seed: 7, x: sitz[0], y: bod[1] + 34, staerke: 0.3 }); sitzen(ace, sitz[1] - 20, 1); gefuehl(ace, 'ernst'); ace.knochen.kopf.rotation.z += 0.12;
      kameraFest(b, 540, 1010, 0.92); fertig(ace);
    };
  },
  brief(b, t0) {
    boden(b);
    const marine = figur(b, erstelleMarine, { x: 200, y: BO, massstab: MS, ebene: 60, name: 'marine', nr: 0 });
    const ace = figur(b, erstelleAce, { x: 600, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const kind = figur(b, erstelleAceKind, { x: 900, y: BO, massstab: MS, ebene: 64, name: 'acekind' });
    const b1 = ding(b, erstelleBrief, { massstab: MS, ebene: 59 }), b2 = ding(b, erstelleBrief, { massstab: MS, ebene: 61 }), b3 = ding(b, erstelleBrief, { massstab: MS, ebene: 63, variante: 'schlicht' });
    return (t) => {
      ruhe(marine, t, { seed: 2, x: 200, y: BO, staerke: 0.5 }); marine.zustand.waffe = null; handBei(marine, 'L', 0.5, -0.42, 1.2);
      halten(marine, 'L', b1.halter, { winkel: aufrecht(marine, 'L') });
      ruhe(ace, t, { seed: 7, x: 600, y: BO, staerke: 0.5 }); handBei(ace, 'R', 0.3, -0.52, -0.9); gefuehl(ace, 'ernst'); schauZu(ace, [470, 700]);
      b2.zustand.brand = b.o.k != null ? +b.o.k : 0.15 + 0.7 * weich(t, t0 + 0.3, t0 + 2.6); b2.neu(); halten(ace, 'R', b2.halter, { winkel: aufrecht(ace, 'R') });
      ruhe(kind, t, { seed: 9, x: 900, y: BO, staerke: 0.5 }); handBei(kind, 'R', 0.4, -0.5, -1.0); gefuehl(kind, 'ernst');
      halten(kind, 'R', b3.halter, { winkel: aufrecht(kind, 'R', 0.1) });
      kameraFest(b, 540, 880, 1.1); fertig(marine); fertig(ace); fertig(kind);
    };
  },
  rucksack(b, t0) {
    boden(b);
    const a1 = figur(b, erstelleAce, { x: 200, y: BO, massstab: MS, ebene: 62, name: 'ace1' }), a2 = figur(b, erstelleAce, { x: 560, y: BO, massstab: MS, ebene: 62, name: 'ace2' });
    const kiste = sitzKiste(b, { x: 830, boden: BO, breite: 330, hoehe: 150, ebene: 55 });
    const r1 = ding(b, erstelleRucksack, { massstab: MS, ebene: 61 }), r2 = ding(b, erstelleRucksack, { massstab: MS, ebene: 60, punkt: 'boden' });
    return (t) => {
      ruhe(a1, t, { seed: 7, x: 200, y: BO, staerke: 0.5 }); handBei(a1, 'L', 0.2, -0.86, 0); halten(a1, 'L', r1.halter, { winkel: aufrecht(a1, 'L') });
      Object.assign(r2.zustand, { offen: 1, fuell: 0.35 + 0.6 * K(b, t, t0) }); r2.neu(); r2.halter.position.set(830, kiste.sitzY + 14, 0);
      const rand = dingPunkt(r2, 'oeffnung', 'boden');
      ruhe(a2, t, { seed: 8, x: 560, y: BO, staerke: 0.5 }); greifen(a2, 'L', [rand[0] - 62, rand[1] + 4], 1, { hand: 'faust' }); schauZu(a2, rand);   // linke Hand hält den Rand der Öffnung
      kameraFest(b, 540, 880, 1.1); fertig(a1); fertig(a2);
    };
  },
  hut(b, t0) {
    boden(b);
    const HM = MS * ACE_SK;                                                      // so groß wie der Hut auf Aces Kopf
    const ace = figur(b, erstelleAce, { x: 520, y: BO, massstab: MS, ebene: 62, name: 'ace', hut: false });
    const h1 = ding(b, erstelleAceHut, { massstab: HM, ebene: 64, punkt: 'boden' }), h2 = ding(b, erstelleAceHut, { massstab: HM, ebene: 61 }), h3 = ding(b, erstelleAceHut, { massstab: HM, ebene: 64, punkt: 'mitte' });
    return (t) => {
      h1.zustand.staub = K(b, t, t0); h1.neu(); h1.halter.position.set(200, BO - 30, 0);
      ruhe(ace, t, { seed: 7, x: 520, y: BO, staerke: 0.5 }); handBei(ace, 'L', 0.26, -0.74, 0.5); gefuehl(ace, 'neutral');
      h2.zustand.riemen = 0; h2.neu(); halten(ace, 'L', h2.halter, { winkel: aufrecht(ace, 'L', -0.12) });
      const f = K(b, t, t0, 0.1, 2.6); h3.zustand.kipp = -0.5 + 0.9 * f; h3.zustand.riemen = 0; h3.neu(); h3.halter.position.set(870, 1500 - 600 * f * f, 0);   // fällt
      kameraFest(b, 540, 880, 1.1); fertig(ace);
    };
  },
  buendel(b, t0) {
    boden(b);
    const rouge = figur(b, erstelleRouge, { x: 250, y: BO, massstab: MS, ebene: 60, name: 'rouge', gesicht: 1 });
    const garp = figur(b, erstelleGarp, { x: 760, y: BO, massstab: MS * 0.62, ebene: 62, name: 'garp' });   // Garp im Film: 0,62 × Maßstab
    const BM = MS * 0.79;                                                        // so groß wie die Blüte in Rouges Haar
    const bl1 = ding(b, erstelleBluete, { massstab: BM, ebene: 61, blatt: false }), bl2 = ding(b, erstelleBluete, { massstab: BM, ebene: 64, punkt: 'boden' });
    const tuch = ding(b, erstelleTuchbuendel, { massstab: MS * 0.8, ebene: 63 });
    return (t) => {
      ruhe(rouge, t, { seed: 4, x: 250, y: BO, staerke: 0.5 }); rouge.zustand.blueteAus = 1; handBei(rouge, 'L', 0.3, -0.5, 1.9); rouge.zustand.hand.L = 'faust';
      bl1.zustand.dreh = 0.3; bl1.neu(); halten(rouge, 'L', bl1.halter, { winkel: aufrecht(rouge, 'L'), versatz: [0, 34] });
      bl2.zustand.flach = 1; bl2.zustand.dreh = -0.5; bl2.zustand.welk = b.o.k != null ? +b.o.k : 0; bl2.neu(); bl2.halter.position.set(520, BO - 34, 0);
      ruhe(garp, t, { seed: 6, x: 760, y: BO, staerke: 0.5 }); handBei(garp, 'L', -0.1, -0.56, 2.0); garp.zustand.hand.L = 'offen';
      tuch.zustand.faust = K(b, t, t0); tuch.zustand.wackel = (t - t0) * 5; tuch.neu();
      halten(garp, 'L', tuch.halter, { faust: false, winkel: aufrecht(garp, 'L', 0.18), versatz: [0, -10] });
      kameraFest(b, 540, 880, 1.1); fertig(rouge); fertig(garp);
    };
  },
  schnecke(b, t0) {
    boden(b);
    const tisch = sitzKiste(b, { x: 330, boden: BO, breite: 300, hoehe: 300, ebene: 55, farbe: 0x8a6a4a });
    const marine = figur(b, erstelleMarine, { x: 720, y: BO, massstab: MS, ebene: 62, name: 'marine', nr: 0 });
    const SM = MS * 0.9, sn = ding(b, erstelleSprechSchnecke, { massstab: SM, ebene: 61, punkt: 'boden' });
    return (t) => {
      ruhe(marine, t, { seed: 2, x: 720, y: BO, staerke: 0.5 }); marine.zustand.waffe = null; handBei(marine, 'R', 0.34, 0.1, -2.9); marine.zustand.hand.R = 'faust';
      sn.halter.position.set(330, tisch.sitzY + 16, 0);
      kameraFest(b, 540, 800, 1.35); fertig(marine);
      const h = handPunkt(marine, 'R'), bd = sn.d.punkte().boden.p;
      Object.assign(sn.zustand, { hoerer: [(h[0] - 330) / SM + bd[0], (h[1] - tisch.sitzY - 16) / SM + bd[1]], hoererW: 1.35, mund: 0.5 + 0.5 * Math.sin((t - t0) * 9), lid: 0.35, blick: [0.7, 0.1], wippen: (t - t0) * 3 }); sn.neu();
    };
  },
  schale(b, t0) {
    boden(b);
    const WM = MS * WB_FM, wb = figur(b, erstelleWhitebeard, { x: 430, y: BO, massstab: WM, ebene: 60, name: 'whitebeard' });
    const fass = ding(b, erstelleFass, { massstab: MS * 0.95, ebene: 62, punkt: 'wasser' });
    const s1 = ding(b, erstelleTrinkschale, { massstab: WM, ebene: 61 }), s2 = ding(b, erstelleTrinkschale, { massstab: WM, ebene: 63 });
    return (t) => {
      ruhe(wb, t, { seed: 3, x: 430, y: BO, staerke: 0.4 }); handBei(wb, 'L', 0.36, -0.42, 1.5); wb.zustand.hand.L = 'offen';
      halten(wb, 'L', s1.halter, { faust: false, winkel: aufrecht(wb, 'L'), versatz: [0, 0] });
      fass.halter.position.set(900, BO - 26, 0);
      const ob = dingPunkt(fass, 'oeffnung', 'wasser'); s2.zustand.fuell = K(b, t, t0); s2.neu(); s2.halter.position.set(ob[0], ob[1] - 4, 0);
      kameraFest(b, 560, 1010, 0.9); fertig(wb);
    };
  },
  zeitung(b) {
    b.hintergrund = new THREE.Color(0x7a5636);
    const hg = gruppe(b, 10); hg.add(flaeche(b.stil, R(-300, -300, 1400, 2300), 0x7a5636, { ordnung: 0 })); for (let y = 0; y < 2000; y += 260) hg.add(flaeche(b.stil, R(-300, y - 4, 1400, y + 4), 0x52381f, { ordnung: 1 }));
    const z = ding(b, erstelleAceZeitung, { massstab: 1.82, ebene: 60, punkt: 'mitte' });
    return () => { z.zustand.rot = -0.04; z.neu(); z.halter.position.set(540, 960, 0); kameraFest(b, 540, 960, 1); };
  },
  zeitung_hand(b, t0) {
    boden(b);
    const marine = figur(b, erstelleMarine, { x: 300, y: BO, massstab: MS, ebene: 60, name: 'marine', nr: 1 });
    const ace = figur(b, erstelleAce, { x: 700, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const ZM = MS * 0.86, z = ding(b, erstelleAceZeitung, { massstab: ZM, ebene: 61, punkt: 'mitte' }), st = ding(b, erstelleAceZeitung, { massstab: MS, ebene: 61, variante: 'steckbrief' });
    return (t) => {
      ruhe(marine, t, { seed: 2, x: 300, y: BO, staerke: 0.4 }); marine.zustand.waffe = null;
      const c = punktWelt(marine, 'brust', [0, 0]), y = c[1] - 40, w = 262 * ZM;
      z.neu(); z.halter.position.set(c[0], y, 0);
      greifen(marine, 'R', [c[0] - w, y], 1, { hand: 'faust', handWinkel: -2.2 }); greifen(marine, 'L', [c[0] + w, y], 1, { hand: 'faust', handWinkel: 2.2 });
      marine.zustand.arm.R = 'vor'; marine.zustand.arm.L = 'vor';
      ruhe(ace, t, { seed: 7, x: 700, y: BO, staerke: 0.5 }); handBei(ace, 'L', 0.3, -0.5, 1.3); gefuehl(ace, 'froh');
      halten(ace, 'L', st.halter, { winkel: aufrecht(ace, 'L', -0.06) });
      kameraFest(b, 540, 880, 1.1); fertig(marine); fertig(ace);
    };
  },
};

export const szenen = [
  { id: 'dinge_ace', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'blatt1', bau = ANSICHT[a], t0 = satz(1).start;
      if (!bau) throw new Error('Ansicht fehlt: ' + a + ' (es gibt: ' + Object.keys(ANSICHT).join(', ') + ')');
      const zeichne = bau(b, t0);
      return { zeichne(t) { zeichne(t); } };
    } },
];
