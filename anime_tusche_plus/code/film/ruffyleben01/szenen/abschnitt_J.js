// abschnitt_J.js – Abschnitt J (Sätze 120–142): Gefängnis, Marineford, Aces Tod, Jinbe (BAUPLAN J01–J12).
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden. Aces Tod ohne Blut-Detail: Licht, Reaktion, brennender Zettel.
import * as THREE from 'three';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAdmiral } from '/flach2d/figur_admiral_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleMarine, mengeMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleFranky } from '/flach2d/figur_franky_plus.js';
import { erstelleBrook } from '/flach2d/figur_brook_plus.js';
import { erstelleAdelsschiff } from '/flach2d/schiffe_plus.js';
import { erstelleStrohhut } from '/flach2d/dinge_plus.js';
import { baue as baueFrauen } from '../orte/fraueninsel.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueMeer } from '../orte/meer.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, wortEnde, zitat, weich, huegel, anteil, klemme, mische, zufall, ease } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { zuWelt, zuFigur, armZu, setzeBein, ruhe, gehen, rennen, sprechen, schauZu, greifen, halten, schlag, gefuehl, erschrecken, mitGewicht, posenFolge, knien, liegen, weinen, hinfallen, aufstehen, tragen, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, vignette, hintergrundLeute, traenenTropfen, setzeEbene } from './hilf_plus.js';
import { handAufsicht, klippe, ding } from './hilf_faeden.js';
import { fallBahn } from './hilf_AB.js';
import { zeigeOrt, wolke, ring, lichtStreifen, perlen, glut, flocken, glutKranz, kam, erstelleZeitungAce, lavaFaust, abdunkeln, schattenFigur, ohneFarbe, LAVA_HELL, glutSchein, schleier, rauchWolken, kippe, geist, gleiche, erstelleAceHut, knieSitz, kette, schelle, schluessel, schweife, bogen } from './hilf_IJ.js';

/** Alle Gruppen einer Baufunktion merken (um sie ein- und auszuschalten, z. B. Merkbilder mit eigenem Hintergrund). */
function fange(b, fn) {
  const halter = () => [...(b.halter ? b.halter.values() : b.sicht0.halter.values()), b.hud];
  const kinder = () => { const s = new Set(); for (const h of halter()) for (const c of h.children) s.add(c); return s; };
  const vor = kinder(), r = fn(), neu = [...kinder()].filter((c) => !vor.has(c));
  return { r, zeige(an) { for (const g of neu) g.visible = !!an; } };
}
const RV = (b, x, y, ms, eb = 64, o = {}) => figur(b, erstelleRuffy17x, { x, y, massstab: ms, ebene: eb, name: 'ruffy', verband: true, ...o });
const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };
const MR = 0.3;                                         // Ruffy-Maßstab in Marineford (Soldaten dort sind klein)

export const szenen = [
  // ================================================================================================================ J01 (120–121)
  // Die Möwe wirft die Zeitung ab, Ruffy fängt sie, hält sie mit beiden Händen vor der Brust und liest. Nahbild der Zeitung (harte Schnitte).
  // Zurück zu Ruffy: er zerknüllt sie in den Fäusten.
  { id: 'J01', von: 120, bis: 121, ut: 'auto', stark: ['Ace', 'Piratenkönigs', 'tot'], ein: { art: 'vordergrund', sorte: 'zeitung', richtung: 'rechts' },
    baue(b) {
      const ort = legeOrt(b, baueFrauen, { teil: 'terrasse', zeit: 'abend' }), BO = ort.boden;
      const leute = hintergrundLeute(b, [{ name: 'koch_a', x0: 900, x1: 1100, y: BO + 40, massstab: 0.16, ebene: 28, phase: 0.2 }]);
      const Rx = 560, BY = BO - 30, MS = 0.5;
      const ruffy = figur(b, erstelleRuffy, { x: Rx, y: BY, massstab: MS, ebene: 64, name: 'ruffy' });
      // Zeitung (Weitbild) und Möwe
      const blatt = gruppe(b, 70); blatt.add(form(b.stil, [[-150, -200], [150, -200], [150, 200], [-150, 200]], 0xe8e0c8, { ordnung: 0, kontur: 1 }));
      blatt.add(form(b.stil, [[-130, 120], [130, 120], [130, 175], [-130, 175]], 0xa81e1e, { ordnung: 1, kontur: 0 }));
      for (let i = 0; i < 6; i++) blatt.add(form(b.stil, [[-130, 90 - i * 24 - 8], [130 - (i % 3) * 40, 90 - i * 24 - 8], [130 - (i % 3) * 40, 90 - i * 24], [-130, 90 - i * 24]], 0x8a8474, { ordnung: 2, kontur: 0 }));
      blatt.add(form(b.stil, [[-120, -190], [-10, -190], [-10, -60], [-120, -60]], 0x6a6a70, { ordnung: 3, kontur: 0.6 }));
      const knaeuel = gruppe(b, 70); knaeuel.add(form(b.stil, [[-52, -30], [-20, -50], [30, -44], [56, -10], [44, 34], [4, 50], [-40, 38], [-60, 6]], 0xe0d8c0, { ordnung: 0, kontur: 1 }));
      knaeuel.add(form(b.stil, [[-30, -10], [0, -30], [10, 0], [38, 10], [6, 22], [-16, 12]], 0xc4bca4, { ordnung: 1, kontur: 0 }));
      const moewe = gruppe(b, 72); moewe.add(form(b.stil, ellipse(0, 0, 50, 20, 0, 14), 0xf4f4f0, { ordnung: 0, kontur: 1 }));
      const fl1 = form(b.stil, [[0, 0], [-60, 70], [-110, 60], [-40, 0]], 0xdcdcd4, { ordnung: 1, kontur: 0.8 }), fl2 = form(b.stil, [[0, 0], [60, 70], [110, 60], [40, 0]], 0xdcdcd4, { ordnung: 1, kontur: 0.8 });
      moewe.add(fl1, fl2);
      // Nahbild der Zeitung weit rechts im Weltraum (Ort wird dabei ausgeblendet): sie liegt auf einem Holztisch
      const X0 = 3300, Y0 = 960;
      const nah = gruppe(b, 12);
      nah.add(form(b.stil, [[X0 - 1400, Y0 - 1500], [X0 + 1400, Y0 - 1500], [X0 + 1400, Y0 + 1500], [X0 - 1400, Y0 + 1500]], 0x6e4a2e, { ordnung: 0, kontur: 0 }));
      for (let i = 0; i < 9; i++) { const y = Y0 - 1400 + i * 330; nah.add(form(b.stil, [[X0 - 1400, y], [X0 + 1400, y + 30], [X0 + 1400, y + 44], [X0 - 1400, y + 12]], 0x55371f, { ordnung: 1, kontur: 0 })); nah.add(form(b.stil, [[X0 - 1400 + i * 290, y + 120], [X0 - 1000 + i * 290, y + 136], [X0 - 1000 + i * 290, y + 142], [X0 - 1400 + i * 290, y + 126]], 0x7c5636, { ordnung: 1, kontur: 0 })); }
      const zd = ding(b, erstelleZeitungAce, { massstab: 2.0, ebene: 13, punkt: 'griff' }); zd.halter.position.set(X0, Y0, 0); const zt = { wurzel: zd.halter };
      // Schatten des Piratenkönigs hinter Ace: Mantel mit Schulterstücken, Kopf, Kapitänshut, Schnurrbart
      const schatten = gruppe(b, 14); schatten.position.set(X0 + 150, Y0 - 470, 0);
      schatten.add(form(b.stil, [[-190, 0], [190, 0], [230, 300], [270, 430], [150, 500], [70, 520], [-70, 520], [-150, 500], [-270, 430], [-230, 300]], 0x2a2a34, { ordnung: 0, kontur: 0 }));
      schatten.add(form(b.stil, ellipse(0, 590, 82, 92, 0, 20), 0x2a2a34, { ordnung: 1, kontur: 0 }));
      schatten.add(form(b.stil, [[-200, 640], [200, 640], [170, 676], [120, 690], [140, 790], [0, 830], [-140, 790], [-120, 690], [-170, 676]], 0x2a2a34, { ordnung: 2, kontur: 0 }));
      schatten.add(form(b.stil, [[-120, 560], [-30, 548], [0, 556], [30, 548], [120, 560], [40, 574], [0, 566], [-40, 574]], 0x44444f, { ordnung: 3, kontur: 0 }));
      const ace = figur(b, erstelleAce, { x: X0 - 90, y: Y0 - 440, massstab: 0.3, ebene: 16, name: 'ace', ketten: true, hut: true, schatten: false });
      const m1 = figur(b, erstelleMarine, { nr: 0, x: X0 - 330, y: Y0 - 430, massstab: 0.28, ebene: 15, name: 'm1', schatten: false });
      const m2 = figur(b, erstelleMarine, { nr: 1, x: X0 + 160, y: Y0 - 430, massstab: 0.28, ebene: 15, name: 'm2', schatten: false });
      const nahFiguren = [ace, m1, m2];
      const t0 = satz(120).start, tLand = t0 + 0.9, tN0 = wort(120, 'Ace') + 0.05, tSohn = wort(121, 'Sohn'), tPir = wort(121, 'Piratenkönigs'), tWelt = wort(121, 'Welt'), tTot = wort(121, 'tot');
      const tN1 = tWelt - 0.1, tZerk = tN1 + 0.3;
      const nahJetzt = (t) => t >= tN0 && t < tN1;
      return {
        zeichne(t) {
          const nahT = nahJetzt(t);
          zeigeOrt(ort, !nahT); nah.visible = nahT; zt.wurzel.visible = nahT; schatten.visible = nahT && t > tPir - 0.05; aus(ruffy, !nahT); moewe.visible = !nahT;
          nahFiguren.forEach((f) => aus(f, nahT));
          ort.zeichne(t); leute.zeichne(t);
          ruhe(ruffy, t, { seed: 2, x: Rx, y: BY });
          // Möwe wirft die Zeitung ab: sie fällt rechts neben ihm herunter, er fängt sie und zieht sie vor die Brust
          const fall = weich(t, tLand - 0.6, tLand), halt = weich(t, tLand - 0.1, tLand + 0.35), zerk = weich(t, tZerk, tZerk + 0.45);
          const bx = mische(mische(Rx + 430, Rx + 215, fall), Rx, halt), by = mische(mische(BY + 1750, BY + 470, fall * fall), BY + 395, halt), sk = 0.6;
          const hw = mische(108, 34, zerk);
          greifen(ruffy, 'L', [mische(Rx + 215, bx + hw, halt), mische(BY + 500, by + 10, halt)], weich(t, tLand - 0.45, tLand - 0.1), { hand: zerk > 0.5 ? 'faust' : 'locker' });
          greifen(ruffy, 'R', [bx - hw, by + 10], halt, { hand: zerk > 0.5 ? 'faust' : 'locker' });
          blatt.visible = !nahT && zerk < 0.55; knaeuel.visible = !nahT && zerk >= 0.55;
          blatt.position.set(bx, by, 0); blatt.rotation.z = (1 - fall) * 0.9 * Math.sin(t * 7) + 0.03 * Math.sin(t * 4) + 0.3 * zerk; blatt.scale.set(sk * (1 - 0.6 * zerk), sk * (1 - 0.5 * zerk), 1);
          knaeuel.position.set(bx, by + 6, 0); knaeuel.rotation.z = 0.4 + 0.05 * Math.sin(t * 30); knaeuel.scale.setScalar(1.0 - 0.15 * weich(t, tZerk + 0.45, tZerk + 0.9));
          const mu = t < tLand - 0.5 ? anteil(t, t0 - 0.8, tLand - 0.5) : anteil(t, tLand - 0.5, tLand + 1.0);
          moewe.position.set(t < tLand - 0.5 ? mische(Rx - 700, Rx + 430, mu) : mische(Rx + 430, Rx + 1200, mu), t < tLand - 0.5 ? mische(BY + 1950, BY + 1800, mu) : mische(BY + 1800, BY + 2400, mu), 0);
          fl1.rotation.z = 0.5 * Math.sin(t * 22); fl2.rotation.z = -0.5 * Math.sin(t * 22);
          gefuehl(ruffy, t < tLand ? 'neutral' : t < tN0 ? 'schreck' : 'wut');
          schauZu(ruffy, t < tLand - 0.5 ? [moewe.position.x, moewe.position.y] : [bx, by], 0.85);
          if (zerk > 0) { const z = Math.sin(t * 34) * zerk; ruffy.knochen.brust.rotation.z += 0.012 * z; ruffy.knochen.kopf.rotation.z += 0.015 * z; }
          // Nahbild: Ace in Ketten zwischen zwei Wachen, hinter ihm wächst der Schatten seines Vaters
          if (nahT) {
            ruhe(ace, t, { seed: 5, x: X0 - 90, y: Y0 - 440 }); gefuehl(ace, 'ernst'); ace.zustand.hutAn = 1; ace.knochen.kopf.rotation.z += 0.1;
            ruhe(m1, t, { seed: 6, x: X0 - 330, y: Y0 - 430 }); ruhe(m2, t, { seed: 7, x: X0 + 160, y: Y0 - 430 });
            gefuehl(m1, 'ernst'); gefuehl(m2, 'ernst'); schauZu(m1, kopfPunkt(ace), 0.7); schauZu(m2, kopfPunkt(ace), 0.7);
            schatten.scale.set(0.8 + 0.25 * weich(t, tPir, tPir + 0.7), 0.3 + 0.75 * weich(t, tPir, tPir + 0.7), 1);
            fertig(ace); fertig(m1); fertig(m2);
          }
          const kA = [X0 - 90, Y0 - 440 + 400];
          kamera(b, t, [
            { t: t0 - 1, auf: [ruffy], zoom: 1.4 },                                                // Ruffy fängt die Zeitung, liest
            { t: tN0, x: X0, y: Y0 + 30, zoom: 0.98 },                                             // die Zeitung ganz
            { t: tN0 + 0.75, x: X0 - 40, y: Y0 - 150, zoom: 1.45 },                                // das Foto: Ace in Ketten zwischen Wachen
            { t: tSohn - 0.1, x: kA[0], y: kA[1] - 40, zoom: 2.5 },                                // Aces Gesicht
            { t: tPir - 0.05, x: X0 + 40, y: Y0 - 60, zoom: 1.25 },                                // der Schatten des Piratenkönigs wächst hinter ihm
            { t: tN1, auf: [ruffy], zoom: 1.4 },                                                   // Ruffy zerknüllt die Zeitung
            { t: tTot - 0.1, punch: ruffy, zoom: 2.0, tiefer: 0.8 },                               // Wut
          ], { treib: 0 });
          fertig(ruffy);
          autoUt(b, nahT ? [ace, m1, m2] : [ruffy]);
        },
      };
    } },

  // ================================================================================================================ J02 (122–123)
  // Tor → drei Stockwerke (Wärter stellen sich in den Weg und fliegen zur Seite) → Aces Zelle ist leer (offene Schellen an der Kette) →
  // im Schacht fährt der Aufzug mit Ace und zwei Wachen nach oben weg.
  { id: 'J02', von: 122, bis: 123, ut: 'auto', stark: ['trotzdem', 'schlimmste', 'zu spät'], ein: { art: 'zoomBild', rechteck: [540, 1000, 700] },
    baue(b) {
      const s122 = satz(122), s123 = satz(123), tA = s122.start, tB = tA + 1.15, tC = s123.start, tD = wort(123, 'rauszuholen') - 0.2;
      const dB = (tC - tB) / 3;
      const tor = legeOrt(b, baueGefaengnis, { teil: 'tor', torAuf: [tA + 0.1, tA + 1.0] });
      const gaenge = ['rot', 'gruen', 'blau'].map((s) => legeOrt(b, baueGefaengnis, { teil: 'gang', stock: s }));
      const zelle = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau' });
      const schacht = legeOrt(b, baueGefaengnis, { teil: 'schacht' });
      const BT = tor.boden, MS = 0.5;
      const ruffy = figur(b, erstelleRuffy, { x: 100, y: BT - 20, massstab: MS, ebene: 64, name: 'ruffy' });
      // Wärter in den Gängen (stehen ihm im Weg, Gewehr im Anschlag nach links)
      const wx = [640, 900], waerter = wx.map((x, i) => { const m = figur(b, erstelleMarine, { nr: i + 2, x, y: BT - 26, massstab: 0.42, ebene: 62 + i, name: 'waerter' + i }); m.wurzel.scale.x *= -1; return m; });
      // Zelle: zwei Ketten an Wandringen, offene Schellen (eine am Boden, eine hebt Ruffy auf)
      const k1 = kette(b, 52, 11), k2 = kette(b, 52, 11), sc1 = schelle(b, 53), sc2 = schelle(b, 66);
      const ringe = gruppe(b, 51); for (const x of [300, 470]) { const r = form(b.stil, bogen(14, 26, 0, Math.PI * 2, 18), 0x5a5e68, { ordnung: 0, kontur: 0.6 }); r.position.set(x, BT + 760, 0); ringe.add(r); }
      // Aufzug: Plattform mit Geländer an zwei Seilen, darauf Ace in Ketten (dunkel, kniend) und zwei Wachen
      const lift = gruppe(b, 55);
      lift.add(form(b.stil, [[-260, -26], [260, -26], [260, 6], [-260, 6]], 0x4a4e58, { ordnung: 0, kontur: 1 }));
      for (const x of [-250, 250]) { lift.add(form(b.stil, [[x - 7, 0], [x + 7, 0], [x + 7, 250], [x - 7, 250]], 0x5a5e68, { ordnung: 1, kontur: 0.6 })); lift.add(form(b.stil, [[x - 4, 250], [x + 4, 250], [x + 4, 2600], [x - 4, 2600]], 0x3a3630, { ordnung: 1, kontur: 0 })); }
      lift.add(form(b.stil, [[-250, 236], [250, 236], [250, 250], [-250, 250]], 0x5a5e68, { ordnung: 2, kontur: 0.6 }));
      const aceL = figur(b, erstelleAce, { x: 0, y: 0, massstab: 0.36, ebene: 56, name: 'ace_lift', ketten: true, hut: false, schatten: false });
      const wl = [-170, 170].map((dx, i) => figur(b, erstelleMarine, { nr: i, x: 0, y: 0, massstab: 0.32, ebene: 57, name: 'liftwache' + i, schatten: false }));
      const staub = [wolke(b, 71, 6), wolke(b, 71, 6)];
      const orte = [tor, ...gaenge, zelle, schacht];
      return {
        zeichne(t) {
          const phase = t < tB ? 0 : t < tC ? 1 + Math.min(2, Math.floor((t - tB) / dB)) : t < tD ? 4 : 5;
          orte.forEach((o, i) => zeigeOrt(o, i === phase));
          const o = orte[phase]; o.zeichne(t);
          const BO = o.boden, gang = phase >= 1 && phase <= 3;
          if (!gang) staub.forEach((w) => { w.gruppe.visible = false; });                          // Staub der Wärter gehört nur in die Gänge (blieb sonst in Zelle/Schacht stehen)
          for (const g of [k1.gruppe, k2.gruppe, sc1, sc2, ringe]) g.visible = phase === 4;
          lift.visible = phase === 5; aus(aceL, phase === 5); wl.forEach((w) => aus(w, phase === 5)); waerter.forEach((w) => aus(w, gang));
          if (phase === 0) { rennen(ruffy, t, { x0: 180, x1: 800, y: BO - 20, t0: tA - 0.4, t1: tB + 0.05, seed: 3 }); gefuehl(ruffy, 'wut'); }
          else if (gang) {
            const k = phase - 1, ta = tB + k * dB, XA = 150, XB = 1150;
            rennen(ruffy, t, { x0: XA, x1: XB, y: BO - 30, t0: ta - 0.05, t1: ta + dB + 0.05, seed: 3 + k }); gefuehl(ruffy, 'schrei');
            let stoss = false;
            waerter.forEach((w, i) => {
              const tp = ta - 0.05 + (wx[i] - 90 - XA) / (XB - XA) * (dB + 0.1), u = t - tp;
              if (u <= 0) { ruhe(w, t, { seed: 11 + i + k, x: wx[i], y: BO - 26 }); posenFolge(w, t, [{ t: ta - 1, pose: 'zielen' }, { t: tp, pose: 'zielen' }]); gefuehl(w, u > -0.25 ? 'schreck' : 'ernst'); }
              else { ruhe(w, t, { seed: 11 + i + k, x: wx[i] + (360 + 120 * i) * u, y: BO - 26 + (900 - 300 * i) * u - 1500 * u * u, staerke: 0 }); mitGewicht(w, 1, () => w.pose('umfallen'), { fuesse: false }); gefuehl(w, 'schreck'); kippe(w, (i ? 1 : -1) * 4.5 * u, [0, 700]); }
              staub[i].zeichne(t, tp, [wx[i] - 40, BO + 380], { radius: 110, dauer: 0.45 });
              if (u > -0.12 && u < 0.1) stoss = true;
            });
            if (stoss) greifen(ruffy, 'L', [ruffy.wurzel.position.x + 190, BO + 400], 1, { hand: 'faust' });
          } else if (phase === 4) {
            // Aces Zelle: leer. Ruffy kommt herein, hebt die offene Schelle auf, starrt sie an
            const rx = mische(900, 700, weich(t, tC - 0.1, tC + 0.5)), k = weich(t, tC + 0.3, tC + 0.8), HP = [rx - 150, BO + 350];
            ruhe(ruffy, t, { seed: 3, x: rx, y: BO - 25 });
            greifen(ruffy, 'R', HP, k, { hand: 'locker' }); gefuehl(ruffy, k < 0.6 ? 'schreck' : 'traurig'); schauZu(ruffy, HP, 0.9);
            ruffy.knochen.kopf.rotation.z += 0.06 * k; ruffy.knochen.brust.rotation.z += 0.03 * k;
            const hp = handPunkt(ruffy, 'R'), sp = k > 0.5 ? [hp[0] - 4, hp[1] - 34] : [560, BO + 20];
            k1.zeichne([300, BO + 740], [330, BO + 26], 20); sc1.position.set(360, BO + 24, 0); sc1.rotation.z = 1.2;
            k2.zeichne([470, BO + 740], [sp[0], sp[1] + 26], k > 0.5 ? 50 : 20); sc2.position.set(sp[0], sp[1], 0); sc2.rotation.z = k > 0.5 ? -0.4 + 0.1 * Math.sin(t * 3) : 0.3;
          } else {
            // Schacht: der Aufzug fährt mit Ace nach oben weg, Ruffy rennt hin und greift ins Leere
            const P = o.anker.plattform ?? [700, BO], u = anteil(t, tD - 0.1, s123.ende + 0.3), LX = P[0] + 170, LY = BO + 420 + 1150 * u * u;
            const rx = mische(P[0] - 420, P[0] - 250, weich(t, tD, tD + 0.4));
            ruhe(ruffy, t, { seed: 3, x: rx, y: BO - 20 }); gefuehl(ruffy, 'schrei'); schauZu(ruffy, [LX, LY + 200], 0.9);
            greifen(ruffy, 'L', [rx + 200, BO + 760], weich(t, tD + 0.1, tD + 0.45), { hand: 'offen' });
            lift.position.set(LX, LY, 0);
            ruhe(aceL, t, { seed: 5, x: LX, y: LY + 4, staerke: 0.4 }); mitGewicht(aceL, 1, () => aceL.pose('knien_ketten'), { fuesse: false }); gefuehl(aceL, 'ernst');
            wl.forEach((w, i) => { ruhe(w, t, { seed: 8 + i, x: LX + (i ? 170 : -170), y: LY + 4 }); gefuehl(w, 'ernst'); });
          }
          // Kamera je Phase
          kamera(b, t, [
            { t: tA - 1, auf: [ruffy], zoom: 1.3 },                                                // er stürmt durchs Tor
            ...[0, 1, 2].map((k) => ({ t: tB + k * dB - 0.02, x: 640 + 60 * k, y: BT + 470, zoom: 1.3 + 0.08 * k })),   // drei Stockwerke: Wärter fliegen
            { t: tC, x: 560, y: BT + 470, zoom: 1.4 },                                             // die leere Zelle
            { t: tC + 0.75, x: 520, y: BT + 420, zoom: 2.1 },                                      // die offene Schelle in seiner Hand
            { t: tD, x: 640, y: BT + 600, zoom: 1.1, fahrt: [0, 160] },                            // der Aufzug fährt mit Ace weg
          ]);
          fertig(ruffy); if (gang) waerter.forEach(fertig);
          if (phase === 5) { fertig(aceL); wl.forEach(fertig); schattenFigur(aceL, 0.5, { hell: [] }); wl.forEach((w) => schattenFigur(w, 0.5, { hell: [] })); }
          autoUt(b, [ruffy, ...(gang ? waerter : []), ...(phase === 5 ? [aceL, ...wl] : [])]);
        },
      };
    } },

  // ================================================================================================================ J03 (124–125)
  // Auf dem gekaperten Marineschiff: Morgenlicht, vorn das riesige Tor der Gerechtigkeit. Ruffy am Bug, Jinbe am Steuerrad (auf einer Steuersäule).
  { id: 'J03', von: 124, bis: 125, ut: 'auto', stark: ['Schlacht', 'Fischmensch', 'Schrank', 'Jinbe'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const ort = legeOrt(b, baueMeer, { zeit: 'tag' }), BO = ort.boden;
      const SX = 540, DY = BO + 150, MJ = 0.42, MRU = 0.42, JX = SX - 330, RX0 = SX + 470, RX1 = SX + 40;
      // Morgenlicht + Tor der Gerechtigkeit am Horizont
      const fern = gruppe(b, 11);
      fern.add(form(b.stil, [[-800, 960], [1900, 960], [1900, 1500], [-800, 1500]], 0xffd9a0, { ordnung: 0, kontur: 0, alpha: 0.32 }));
      const TX = SX + 330, TB = 960, TH = 2300;
      fern.add(form(b.stil, ellipse(TX, 1190, 330, 330, 0, 30), 0xffe6a8, { ordnung: 0.5, kontur: 0, alpha: 0.35 })); fern.add(form(b.stil, ellipse(TX, 1190, 190, 190, 0, 30), 0xfff0c4, { ordnung: 1, kontur: 0, alpha: 0.9 }));
      fern.add(form(b.stil, [[TX - 70, TB], [TX + 70, TB], [TX + 70, TB + TH], [TX - 70, TB + TH]], 0xfff4d2, { ordnung: 1.5, kontur: 0, alpha: 0.85 }));
      for (const q of [-1, 1]) {
        fern.add(form(b.stil, [[TX + q * 70, TB], [TX + q * 620, TB], [TX + q * 620, TB + TH], [TX + q * 70, TB + TH]], 0x8798ab, { ordnung: 2, kontur: 1.2 }));
        fern.add(form(b.stil, [[TX + q * 620, TB], [TX + q * 820, TB], [TX + q * 820, TB + TH + 260], [TX + q * 720, TB + TH + 380], [TX + q * 620, TB + TH + 260]], 0x6f8093, { ordnung: 3, kontur: 1.2 }));
        for (let i = 0; i < 5; i++) fern.add(form(b.stil, [[TX + q * 100, TB + 200 + i * 440], [TX + q * 590, TB + 200 + i * 440], [TX + q * 590, TB + 236 + i * 440], [TX + q * 100, TB + 236 + i * 440]], 0x73849a, { ordnung: 4, kontur: 0 }));
        fern.add(form(b.stil, bogen(120, 170, 0, Math.PI * 2, 26).map(([x, y]) => [TX + q * 350 + x, TB + 1500 + y]), 0x9fb2c6, { ordnung: 5, kontur: 0.8 }));
      }
      // Schiff: Rumpf, Deck, Mast mit Segel, Reling, Steuersäule
      const hinten = gruppe(b, 48), rumpf = gruppe(b, 50), saeule = gruppe(b, 63), reling = gruppe(b, 70), gischt = gruppe(b, 83);
      hinten.add(form(b.stil, [[-190, 0], [-140, 0], [-150, 1560], [-180, 1560]], 0x8a6a42, { ordnung: 0, kontur: 1 }));
      const segel = form(b.stil, [[-470, 520], [150, 520], [200, 760], [210, 1100], [170, 1420], [-490, 1420], [-520, 1000]], 0xf2eee2, { ordnung: 1, kontur: 1.2 }); hinten.add(segel);
      hinten.add(form(b.stil, [[-518, 900], [205, 900], [208, 1010], [-520, 1010]], 0x3f6fa8, { ordnung: 2, kontur: 0 }));
      hinten.add(form(b.stil, [[-500, 1420], [190, 1420], [190, 1450], [-500, 1450]], 0x8a6a42, { ordnung: 3, kontur: 0.8 }));
      hinten.add(form(b.stil, [[-165, 1560], [-165, 1700], [40, 1660], [-165, 1620]], 0x3f6fa8, { ordnung: 4, kontur: 0.8 }));
      rumpf.add(form(b.stil, [[-760, 26], [820, 26], [980, 110], [840, -140], [700, -330], [-640, -330], [-760, -150]], 0x5d7a94, { ordnung: 0, kontur: 1.4 }));
      rumpf.add(form(b.stil, [[-760, -60], [880, -60], [905, -20], [-760, -20]], 0xf0ece0, { ordnung: 1, kontur: 0 }));
      rumpf.add(form(b.stil, [[-760, 0], [822, 0], [822, 26], [-760, 26]], 0xb98d5a, { ordnung: 2, kontur: 1 }));
      for (let i = 0; i < 6; i++) rumpf.add(form(b.stil, ellipse(-560 + i * 240, -150, 34, 34, 0, 16), 0x34475a, { ordnung: 3, kontur: 0.8 }));
      const HUB = 1010 * MJ;
      saeule.add(form(b.stil, [[-34, 0], [34, 0], [22, HUB - 120], [-22, HUB - 120]], 0x8a6a42, { ordnung: 0, kontur: 1 })); saeule.add(form(b.stil, [[-46, 0], [46, 0], [46, 20], [-46, 20]], 0x6e5232, { ordnung: 1, kontur: 0.8 }));
      for (let x = -740; x <= 800; x += 140) reling.add(form(b.stil, [[x - 9, 0], [x + 9, 0], [x + 9, 118], [x - 9, 118]], 0xe8e4d8, { ordnung: 0, kontur: 0.8 }));
      reling.add(form(b.stil, [[-760, 108], [820, 108], [820, 130], [-760, 130]], 0xf4f0e4, { ordnung: 1, kontur: 0.8 }));
      const tropfen = []; for (let i = 0; i < 9; i++) { const m = form(b.stil, ellipse(0, 0, 60 + 50 * zufall(7, i), 34 + 20 * zufall(8, i), 0, 14), 0xf4fbff, { ordnung: i, kontur: 0, alpha: 0.85 }); gischt.add(m); tropfen.push([m, zufall(9, i) * 6, 0.6 + 0.5 * zufall(10, i)]); }
      const jinbe = figur(b, erstelleJinbe, { x: JX, y: DY + 26, massstab: MJ, ebene: 62, name: 'jinbe' });
      const ruffy = figur(b, erstelleRuffy, { x: RX0, y: DY + 26, massstab: MRU, ebene: 64, name: 'ruffy' });
      const t124 = satz(124).start, tSchl = wort(124, 'Schlacht'), t125 = satz(125).start, tFisch = wort(125, 'blauer'), tSchrank = wort(125, 'breit'), tJinbe = wort(125, 'Jinbe');
      return {
        zeichne(t) {
          ort.zeichne(t);
          const wy = 12 * Math.sin(t * 1.5), roll = 0.012 * Math.sin(t * 1.1 + 1), SY = DY + wy;
          for (const g of [hinten, rumpf, saeule, reling]) { g.position.set(SX, SY, 0); g.rotation.z = roll; }
          saeule.position.x = JX; saeule.rotation.z = 0; segel.scale.x = 1 + 0.03 * Math.sin(t * 2.3);
          tropfen.forEach(([m, ph, s], i) => { const u = (t * s + ph) % 1; m.position.set(SX + 860 + 90 * u - i * 26, BO + 30 + 200 * Math.sin(Math.PI * u) - i * 8, 0); m.scale.setScalar(0.5 + 0.8 * (1 - u)); });
          // Jinbe am Steuer: beide Fäuste an den Speichen, dreht das Rad leicht hin und her
          ruhe(jinbe, t, { seed: 6, x: JX, y: SY + 26 });
          mitGewicht(jinbe, 1, () => jinbe.pose('steuern')); jinbe.zustand.rad = 1;
          jinbe.knochen.brust.rotation.z += 0.03 * Math.sin(t * 1.3);
          gefuehl(jinbe, 'ernst');
          // Ruffy: steht am Bug, Faust geballt, Blick nach vorn; kommt dann zu Jinbe herüber und sieht zu ihm hoch
          const geht = t > t125 + 0.3 && t < tSchrank + 0.1;
          if (t <= t125 + 0.3) { ruhe(ruffy, t, { seed: 3, x: RX0, y: SY + 26 }); greifen(ruffy, 'L', [RX0 + 120, SY + 26 + 400], weich(t, tSchl - 0.3, tSchl), { hand: 'faust' }); }
          else if (geht) gehen(ruffy, t, { x0: RX0, x1: RX1, y: SY + 26, t0: t125 + 0.3, t1: tSchrank + 0.1, seed: 3 });
          else ruhe(ruffy, t, { seed: 3, x: RX1, y: SY + 26 });
          gefuehl(ruffy, t < t125 ? 'wut' : t < tSchrank ? 'ernst' : 'froh');
          schauZu(ruffy, t < t125 + 0.3 ? [RX0 + 900, SY + 700] : kopfPunkt(jinbe), 0.85);
          schauZu(jinbe, t > tSchrank ? kopfPunkt(ruffy) : [SX + 1200, SY + 800], 0.6);
          kamera(b, t, [
            { t: t124 - 1, x: SX + 110, y: BO + 760, zoom: 0.72, fahrt: [40, 0] },                 // das Schiff vor dem Tor der Gerechtigkeit
            { t: t124 + 1.2, auf: [ruffy], zoom: 1.5 },                                            // Ruffy am Bug
            { t: t125 - 0.1, auf: [jinbe], zoom: 1.0 },                                            // der Fischmensch am Steuer
            { t: tFisch + 0.5, punch: jinbe, zoom: 1.5, tiefer: 0.9 },
            { t: tSchrank - 0.25, auf: [ruffy, jinbe], zoom: 1.02 },                               // breit wie ein Schrank: Ruffy daneben
            { t: tJinbe + 0.55, x: SX + 110, y: BO + 780, zoom: 0.72, fahrt: [40, 0] },            // Kurs auf das Tor
          ]);
          fertig(ruffy); fertig(jinbe);
          autoUt(b, [ruffy, jinbe]);
        },
      };
    } },

  // ================================================================================================================ J04 (126)
  // Ace kniet auf dem Gerüst, Hände hinter dem Rücken in Ketten, Kopf gesenkt; Garp steht daneben. Dann das Gerüst, dann die Soldaten davor.
  { id: 'J04', von: 126, bis: 126, ut: 'auto', stark: ['kniet', 'Ketten', 'hunderttausend'], ein: { art: 'wirbel', farbe: 0xf4f8ff },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'geruest', kalt: [0, 999] }), BO = ort.boden;
      const P = ort.anker.pfahl ?? [1509, 800], AX = P[0] - 330, GX = AX + 370, MA = 0.46;
      const kl = kette(b, 60, 9), kr = kette(b, 60, 9);
      const ace = figur(b, erstelleAce, { x: AX, y: P[1], massstab: MA, ebene: 62, name: 'ace', ketten: true, hut: false });
      const garp = figur(b, erstelleGarp, { x: GX, y: P[1], massstab: 0.3, ebene: 61, name: 'garp' });
      const menge = mengeMarine(b.stil, { x: 900, y: BO - 230, massstab: 0.2, anzahl: 90, breite: 2600, tiefe: 6, reihenHoehe: 200 }); b.ebene(menge.wurzel, 40);   // Menge steht tiefer VOR dem Gerüst: Steinsockel und Holzkante unter Ace bleiben sichtbar
      const t1 = satz(126).start, tKetten = wort(126, 'Ketten'), tGeruest = wort(126, 'hohen'), tDavor = wort(126, 'Davor'), tHund = wort(126, 'hunderttausend');
      return {
        zeichne(t) {
          ort.zeichne(t);
          ruhe(ace, t, { seed: 5, x: AX, y: P[1], staerke: 0.5 });
          knieSitz(ace, 1, { hoch: 0.8 });
          const AK = ace.knochen; ace.zustand.arm = { L: 'hinter', R: 'hinter' }; ace.zustand.hand = { L: 'faust', R: 'faust' };
          armZu(ace, 'L', [60, 300], null, 1, { knick: -1 }); armZu(ace, 'R', [-60, 300], null, 1, { knick: 1 });
          AK.kopf.rotation.z += 0.12 + 0.02 * Math.sin(t * 1.4); AK.hals.rotation.z += 0.06; AK.brust.rotation.z += 0.03;
          gefuehl(ace, 'traurig'); ace.zustand.lid = 0.45; ace.zustand.blick = [0, 0.5];
          const ry = P[1] + 300 * MA * 1.063;
          kl.zeichne([AX + 60, ry], [AX + 250, P[1] + 8], 26); kr.zeichne([AX - 60, ry], [AX - 250, P[1] + 8], 26);
          ruhe(garp, t, { seed: 7, x: GX, y: P[1] }); gefuehl(garp, 'traurig'); schauZu(garp, kopfPunkt(ace), 0.8);
          menge.zustand.t = t; menge.zustand.marsch = 0; menge.aktualisiere();
          kamera(b, t, [
            { t: t1 - 1, auf: [ace, garp], zoom: 1.12 },                                           // Ace kniet in Ketten, Garp daneben
            { t: tKetten - 0.15, x: AX, y: P[1] + 215, zoom: 1.9 },                                // Kopf gesenkt, die Ketten
            { t: tGeruest - 0.1, x: 1050, y: BO + 760, zoom: 0.7, fahrt: [0, -160] },              // das hohe Gerüst
            { t: tDavor - 0.05, x: 420, y: BO + 40, zoom: 1.5, fahrt: [200, 0] },                 // Soldaten, Reihe um Reihe
            { t: tHund + 0.75, x: 1100, y: BO + 520, zoom: 0.85, fahrt: [60, 40] },                // der Platz vor dem Gerüst
          ]);
          fertig(ace); fertig(garp);
          autoUt(b, [ace, garp]);
        },
      };
    } },

  // ================================================================================================================ J05 (127)
  // Ruffy rennt durch die Reihen: drei Soldaten stellen sich ihm in den Weg, er steckt die Schläge ein und rennt sie über den Haufen.
  { id: 'J05', von: 127, bis: 127, ut: 'auto', stark: ['rennst', 'Schlag', 'einsteckst'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'platz' }), BO = ort.boden, MS = 0.42, XA = 150, XB = 1850;
      const menge = mengeMarine(b.stil, { x: 900, y: BO + 30, massstab: 0.2, anzahl: 70, breite: 2400, tiefe: 5 }); b.ebene(menge.wurzel, 56);
      const gx = [640, 1080, 1500], gegner = gx.map((x, i) => { const m = figur(b, erstelleMarine, { nr: i + 3, x, y: BO - 36 + 8 * i, massstab: 0.4, ebene: 62 + (i % 2) * 4, name: 'gegner' + i }); m.wurzel.scale.x *= -1; return m; });
      const ruffy = RV(b, XA, BO - 30, MS, 64);
      const w = gx.map(() => wolke(b, 71, 7));
      const t1 = satz(127).start, tE = satz(127).ende, ta = t1 - 0.3, tb = tE + 0.25;
      const tp = gx.map((x) => ta + (x - 110 - XA) / (XB - XA) * (tb - ta));
      return {
        zeichne(t) {
          ort.zeichne(t);
          rennen(ruffy, t, { x0: XA, x1: XB, y: BO - 30, t0: ta, t1: tb, seed: 4 }); gefuehl(ruffy, 'wut');
          const rx = ruffy.wurzel.position.x;
          gegner.forEach((m, i) => {
            const u = t - tp[i];
            if (u <= 0) { ruhe(m, t, { seed: 14 + i, x: gx[i], y: BO - 36 + 8 * i }); posenFolge(m, t, [{ t: t1 - 2, pose: 'zielen' }, { t: tp[i], pose: 'zielen' }]); gefuehl(m, 'wut'); }
            else { ruhe(m, t, { seed: 14 + i, x: gx[i] + (300 + 90 * i) * u, y: BO - 36 + 8 * i + (760 - 160 * i) * u - 1400 * u * u, staerke: 0 }); mitGewicht(m, 1, () => m.pose('umfallen'), { fuesse: false }); gefuehl(m, 'schreck'); kippe(m, (i % 2 ? 1 : -1) * 4 * u, [0, 700]); m.wurzel.visible = u < 1.2; if (m.schatten) m.schatten.visible = false; }
            erschrecken(ruffy, t, tp[i], { von: [gx[i], BO + 400], rest: 0.05, dauer: 0.45, staerke: 0.6 });
            if (u > -0.05 && u < 0.3) gefuehl(ruffy, 'schrei');
            w[i].zeichne(t, tp[i], [gx[i] - 70, BO + 330], { radius: 130, dauer: 0.5 });
          });
          menge.zustand.t = t; menge.zustand.marsch = 0.6; menge.zustand.tempo = 6; menge.zustand.rennen = 0.4; menge.zustand.richtung = -1; menge.zustand.umfall = klemme(anteil(t, t1, tE)); menge.zustand.umfallRichtung = 'x'; menge.aktualisiere();
          kamera(b, t, [
            { t: t1 - 1, x: rx + 260, y: BO + 420, zoom: 1.1 },                                    // er rennt auf die Reihe zu
            { t: tp[0] - 0.3, x: rx + 90, y: BO + 400, zoom: 1.45 },                               // erster Schlag, er rennt durch
            { t: tp[1] - 0.4, punch: ruffy, zoom: 2.0, tiefer: 0.8 },                              // Zähne zusammen
            { t: tp[1] - 0.08, x: rx + 90, y: BO + 400, zoom: 1.45 },                              // zweiter
            { t: tp[2] - 0.4, x: rx + 200, y: BO + 420, zoom: 1.15 },                              // dritter, weiter aufs Gerüst zu
          ]);
          fertig(ruffy); gegner.forEach(fertig);
          autoUt(b, [ruffy, ...gegner]);
        },
      };
    } },

  // ================================================================================================================ J06 (128)
  // Ruffy kniet sich neben Ace, steckt den Schlüssel in die Seestein-Schelle: Klick, die Schellen fallen. Ace steht auf, Flammen schlagen hoch, beide rennen los.
  { id: 'J06', von: 128, bis: 128, ut: 'auto', stark: ['Handschellen', 'frei', 'rennt'], ein: { art: 'zoomPunkt', punkt: [540, 960] },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'geruest' }), BO = ort.boden;
      const P = ort.anker.pfahl ?? [1509, 800], AX = P[0] - 330, MA = 0.46, RX = AX - 300, MRU = 0.44, Y = P[1];
      const kl = kette(b, 60, 9);
      const ace = figur(b, erstelleAce, { x: AX, y: Y, massstab: MA, ebene: 62, name: 'ace', ketten: true, hut: false });
      const ruffy = RV(b, RX, Y, MRU, 64);
      const sch = [schelle(b, 66), schelle(b, 66)], key = schluessel(b, 67);
      // Flammen: mehrere Zungen ohne Rand, flackern einzeln
      const feuer = gruppe(b, 61), zungen = [];
      for (let i = 0; i < 9; i++) { const w = 70 + 26 * (i % 3), h = 330 + 70 * ((i * 5) % 4), f = [0xe8501c, 0xf58a2a, 0xffc45a][i % 3];
        const m = form(b.stil, [[-w, 0], [-w * 0.95, h * 0.3], [-w * 0.45, h * 0.62], [-w * 0.1, h], [w * 0.3, h * 0.66], [w * 0.9, h * 0.34], [w, 0]], f, { ordnung: i % 3, kontur: 0, alpha: 0.85 });
        m.position.set(-190 + i * 48, i % 3 ? 40 : 0, 0); feuer.add(m); zungen.push(m); }
      const w1 = wolke(b, 71, 8), gl = glut(b, 74, 14);
      const t1 = satz(128).start, tSchl = wort(128, 'schließt') + 0.25, tKlick = wort(128, 'Handschellen') + 0.45, tFrei = wort(128, 'frei'), tRennt = wort(128, 'rennt'), tE = satz(128).ende;
      const SP = [AX - 78, Y + 200];
      return {
        zeichne(t) {
          ort.zeichne(t);
          const frei = t >= tKlick, hoch = weich(t, tKlick + 0.15, tFrei + 0.2), run = t > tRennt - 0.1;
          // Ace: kniet, Hände hinter dem Rücken; nach dem Klick steht er auf, Flammen
          if (!run) {
            ruhe(ace, t, { seed: 5, x: AX, y: Y, staerke: 0.5 });
            mitGewicht(ace, 1 - hoch, () => { ace.pose('knien_ketten'); armZu(ace, 'L', [60, 300], null, 1, { knick: -1 }); armZu(ace, 'R', [-60, 300], null, 1, { knick: 1 }); ace.knochen.kopf.rotation.z += 0.1; }, { fuesse: false });
            if (hoch < 0.5) { ace.zustand.arm = { L: 'hinter', R: 'hinter' }; ace.zustand.hand = { L: 'faust', R: 'faust' }; }
            ace.zustand.knien = 1 - hoch;
            gefuehl(ace, t > tFrei - 0.1 ? 'lachen' : frei ? 'schreck' : 'ernst'); schauZu(ace, kopfPunkt(ruffy), 0.7);
          } else { rennen(ace, t, { x0: AX, x1: AX - 950, y: Y, t0: tRennt - 0.1, t1: tE + 0.5, seed: 8 }); gefuehl(ace, 'lachen'); }
          // Ruffy: kommt heran, kniet auf ein Knie, Schlüssel in der linken Hand an die Schelle (Arm gebeugt), dreht ihn
          const kn = weich(t, t1 - 0.2, t1 + 0.3) * (1 - weich(t, tKlick + 0.3, tFrei));
          if (!run) {
            ruhe(ruffy, t, { seed: 3, x: RX, y: Y }); knien(ruffy, kn, { bein: 'R', haende: false });
            const am = weich(t, t1 + 0.05, tSchl) * (1 - weich(t, tKlick + 0.25, tKlick + 0.6));
            greifen(ruffy, 'L', [SP[0] - 62, SP[1] + 6], am, { hand: 'faust', knick: 1 }); schauZu(ruffy, t < tKlick + 0.3 ? SP : kopfPunkt(ace), 0.85);
            gefuehl(ruffy, t < tKlick ? 'ernst' : 'lachen');
          } else { rennen(ruffy, t, { x0: RX, x1: RX - 950, y: Y, t0: tRennt - 0.02, t1: tE + 0.5, seed: 4 }); gefuehl(ruffy, 'lachen'); }
          // Schlüssel, Schellen, Kette
          const hp = handPunkt(ruffy, 'L'), dreh = weich(t, tSchl, tKlick);
          key.visible = !run && t < tKlick + 0.5; key.position.set(hp[0] + 6, hp[1], 0); key.rotation.z = 0.05 + 1.4 * dreh; key.scale.setScalar(0.9);
          const f0 = fallBahn(t, tKlick + 0.02, { x0: SP[0], y0: SP[1], vx: -60, vy: 140, yB: Y + 22, roll: 20, drehung: 3 }), f1 = fallBahn(t, tKlick + 0.08, { x0: SP[0] + 110, y0: SP[1] - 6, vx: 90, vy: 170, yB: Y + 22, roll: 26, drehung: -3 });
          sch[0].position.set(frei ? f0.x : SP[0], frei ? f0.y : SP[1], 0); sch[0].rotation.z = frei ? f0.rot * 0.3 : 0.2; sch[1].position.set(frei ? f1.x : SP[0] + 110, frei ? f1.y : SP[1] - 6, 0); sch[1].rotation.z = frei ? f1.rot * 0.3 : -0.3;
          sch[1].visible = frei; kl.zeichne([sch[0].position.x - 20, sch[0].position.y - 10], [AX - 250, Y + 8], frei ? 8 : 30);
          // Feuer um Ace, wenn er frei ist
          const fk = weich(t, tFrei - 0.05, tFrei + 0.25) * (1 - 0.55 * weich(t, tFrei + 0.9, tFrei + 1.5));
          feuer.visible = fk > 0.01; feuer.position.set(ace.wurzel.position.x, Y - 6, 0);
          zungen.forEach((m, i) => { m.scale.set(0.8 + 0.25 * Math.sin(t * 13 + i * 2.1), fk * (0.75 + 0.35 * Math.sin(t * 17 + i * 1.7)), 1); m.rotation.z = 0.1 * Math.sin(t * 11 + i); });
          ace.zustand.flammen = fk;
          w1.zeichne(t, tFrei, [AX, Y + 30], { radius: 240, dauer: 1.0 });
          gl.zeichne(t, tFrei, [AX, Y + 200], { dauer: 1.6, breit: 320, hoch: 520 });
          kamera(b, t, [
            { t: t1 - 1, auf: [ruffy, ace], zoom: 1.3 },                                           // Ruffy kniet neben Ace
            { t: tSchl - 0.2, x: SP[0] + 10, y: SP[1] - 10, zoom: 3.0 },                           // Schlüssel in der Schelle, Klick, sie fällt
            { t: tKlick + 0.4, auf: [ruffy, ace], zoom: 1.2 },                                     // Ace steht auf, Flammen
            { t: tFrei + 0.55, punch: ace, zoom: 1.8, tiefer: 0.8 },                               // er grinst
            { t: tRennt - 0.08, auf: [ace, ruffy], zoom: 1.25 },                                   // sie rennen
          ]);
          fertig(ace); fertig(ruffy);
          autoUt(b, [ace, ruffy]);
        },
      };
    } },

  // ================================================================================================================ J07 (129–131)
  // Fassung 3: Akainu dunkel im Gegenlicht der Glut (von unten), Ace wirft sich mit ausgebreiteten Armen dazwischen (Blick zu Ruffy = zur Kamera),
  // Treffer nur als Glutschein hinter ihm + Ruck. Kein Blut, keine Wunde.
  { id: 'J07', von: 129, bis: 131, ut: 'auto', stark: ['Zettel', 'Lava', 'dazwischen', 'Faust'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'ruinen' }), BO = ort.boden, RM = ort.anker.ruinen_mitte ?? [1400, 400];
      const ha = fange(b, () => handAufsicht(b, { boden: 'stein' }));
      const RX = RM[0] - 420, RY = BO - 30, AX = RX + 330, AY = BO - 20, KX = RX + 620, KY = BO - 10;
      const dunkel = schleier(b, 52), schein = glutSchein(b, 55), rauchH = rauchWolken(b, 57, 10);
      const akainu = figur(b, erstelleAdmiral, { x: KX, y: KY, massstab: 0.4, ebene: 60, name: 'akainu', wer: 'akainu' });
      const lf = lavaFaust(b, 61), treffer = glutSchein(b, 62, [[360, 0x8a1c08, 0.3], [260, 0xc23c10, 0.32], [170, 0xe8701e, 0.36], [90, 0xf6a03a, 0.36]]);
      const ace = figur(b, erstelleAce, { x: RX - 760, y: AY, massstab: 0.38, ebene: 63, name: 'ace', hut: true });
      const ruffy = RV(b, RX, RY, 0.4, 64);
      const zettel = gruppe(b, 65); zettel.add(form(b.stil, [[-17, -11], [17, -12], [16, 11], [-16, 12]], 0xf2ecd8, { kontur: 0.6 }));
      const aceHut = ding(b, erstelleAceHut, { massstab: 0.4, ebene: 66, punkt: 'mitte' });
      const rauchV = rauchWolken(b, 70, 6, 0x241e20, 0.5), funken = glut(b, 72, 16), asche = flocken(b, 74, 16);
      const s129 = satz(129), s130 = satz(130), s131 = satz(131);
      const tZ0 = s129.start, tBueck = wort(129, 'bückst'), tAdm = s130.start, tLava = wort(130, 'Lava'), tAus = wort(130, 'holt'), tAuf = wort(130, 'Auf');
      const tAce = s131.start, tSpr = wort(131, 'wirft'), tDaz = wort(131, 'dazwischen'), tDie = wort(131, 'Die'), tTreff = wort(131, 'trifft'), tStatt = wort(131, 'statt');
      const ZP = [RX + 96, RY + 4], aSk = akainu.wurzel.scale.y;
      // Einstellungen (harte Schnitte)
      const c2 = tAdm - 0.05, c3 = tAus - 0.05, c4 = tAuf - 0.05, c5 = tAce + 0.08, c6 = tDaz - 0.02, c7 = tDie - 0.02, c8 = tTreff - 0.07, c9 = tStatt + 0.15;
      return {
        zeichne(t) {
          const handT = t < tBueck - 0.35;
          ha.zeige(handT); zeigeOrt(ort, !handT); ort.zeichne(t);
          [ruffy, akainu, ace].forEach((f) => aus(f, !handT)); zettel.visible = !handT; aceHut.halter.visible = false;
          if (handT) {
            for (const e of [dunkel, schein, rauchH, rauchV, treffer, funken, asche, lf]) e.gruppe.visible = false;
            ha.r.zeichne(t - tZ0, 'heil');
            { const fa = weich(t, tZ0 + 0.5, tBueck - 0.4), kh = ha.r.karte.halter; kh.position.x += 300 * fa * fa; kh.position.y -= 560 * fa * fa; kh.rotation.z = -1.5 * fa; }
            kamera(b, t, [{ t: tZ0 - 1, x: 540, y: 960, zoom: 1.0 }]); autoUt(b, []);
            return;
          }
          const pov = (t >= c6 && t < c7) || (t >= c8 && t < c9), nurAkainu = (t >= c2 && t < c3) || (t >= c7 && t < c8), nurRuffy = (t >= c4 && t < c5) || t >= c9;
          const la = weich(t, tAdm - 0.7, tAdm + 0.05), hol = weich(t, tAus, tAus + 0.4), ruck = t < tTreff ? 0 : Math.exp(-(t - tTreff) * 7), getroffen = weich(t, tTreff - 0.02, tTreff + 0.06);

          // ---- Ruffy: bleibt stehen, kniet sich hin (beide Knie), hebt den Zettel auf; dann dreht er sich zum Glutschein
          const kn = weich(t, tBueck - 0.3, tBueck + 0.25), greif = weich(t, tBueck - 0.05, tBueck + 0.3), hoch = weich(t, tBueck + 0.5, tBueck + 0.95);
          aus(ruffy, !pov && !nurAkainu);
          ruhe(ruffy, t, { seed: 3, x: RX, y: RY }); knieSitz(ruffy, kn);
          greifen(ruffy, 'L', ZP, greif * (1 - hoch), { hand: 'offen' });
          if (greif > 0.9) ruffy.zustand.hand.L = 'faust';
          const merkt = weich(t, tAuf - 0.1, tAuf + 0.12);
          gefuehl(ruffy, merkt < 0.5 ? 'ernst' : 'schreck');
          if (merkt > 0) { erschrecken(ruffy, t, tAuf - 0.05, { von: [KX, BO + 600], staerke: 0.7, dauer: 0.8, rest: 0.45 }); schauZu(ruffy, [KX - 100, BO + 800], merkt); }
          else schauZu(ruffy, ZP, kn);
          if (t >= c9) { ruffy.zustand.pupille = 0.5; ruffy.zustand.mundAuf = 0.5 + 0.06 * Math.sin(t * 31); ruffy.knochen.kopf.rotation.z += 0.012 * Math.sin(t * 37); }

          // ---- Akainu: steht im Rauch, die Lava-Faust glüht auf, holt aus, schlägt zu
          const ax = pov ? AX + 26 : KX, ay = pov ? AY : KY;
          aus(akainu, t >= c2 && !nurRuffy);
          ruhe(akainu, t, { seed: 9, x: ax, y: ay, blick: false }); akainu.wurzel.scale.setScalar(aSk);
          posenFolge(akainu, t, [{ t: tAus - 0.05, pose: 'stehen' }, { t: tAus + 0.4, pose: 'ausholen' }, { t: tTreff - 0.17, pose: 'ausholen' }, { t: tTreff, pose: 'zuschlagen' }]);
          akainu.zustand.lava = Math.max(la, hol); gefuehl(akainu, 'wut'); akainu.zustand.blick = [pov ? 0 : -0.6, -0.5];
          if (pov && t > tTreff - 0.2) { akainu.zustand.arm.R = 'vor'; armZu(akainu, 'R', zuFigur(akainu, [AX - 6, AY + 505]), null, weich(t, tTreff - 0.16, tTreff), { knick: 1 }); }
          akainu.knochen.brust.rotation.z += 0.02 * ruck;

          // ---- Ace: rennt von links heran, springt dazwischen, Arme weit ausgebreitet; beim Treffer geht ein Ruck durch ihn
          aus(ace, t > tAce - 0.3 && !nurAkainu && !nurRuffy);
          setzeEbene(ace, t < tSpr + 0.16 ? 66 : 63);                                                    // er rennt VOR Ruffy vorbei (näher an der Kamera), nicht hinter ihm durch
          if (t < tSpr + 0.1) { rennen(ace, t, { x0: RX - 760, x1: RX + 150, t0: tAce - 0.3, t1: tSpr + 0.1, y: AY - 62, seed: 5 }); gefuehl(ace, 'wut'); }
          else {
            const sp = anteil(t, tSpr + 0.1, tDaz - 0.05), se = ease(sp);
            ruhe(ace, t, { seed: 5, x: mische(RX + 150, AX, se), y: mische(AY - 62, AY, se) + 110 * Math.sin(Math.PI * sp), blick: false });
            mitGewicht(ace, weich(t, tSpr + 0.1, tDaz - 0.08), () => ace.pose('dazwischen'), { fuesse: false });
            const K = ace.knochen, Z = ace.zustand;
            gefuehl(ace, getroffen > 0.5 ? 'schreck' : 'ernst'); Z.blick = [0, getroffen > 0.5 ? 0.1 : -0.15]; Z.lid = 1;
            if (getroffen > 0.5) { Z.mundAuf = 0.35 + 0.3 * ruck; Z.pupille = 0.6; }
            // Ruck: Brust schnellt vor (zur Kamera), Kopf fliegt in den Nacken, Arme zucken hoch
            K.becken.position.y -= 26 * ruck; K.kopf.rotation.z += 0.1 * ruck; K.hals.rotation.z += 0.05 * ruck; K.brust.rotation.z -= 0.05 * ruck;
            K.oberarm_L.rotation.z += 0.22 * ruck; K.oberarm_R.rotation.z -= 0.22 * ruck; K.unterarm_L.rotation.z += 0.2 * ruck; K.unterarm_R.rotation.z -= 0.2 * ruck;
            ace.wurzel.position.y -= 10 * getroffen;
            Z.hutAn = t < tTreff + 0.04 ? 1 : 0;
          }

          // ---- Licht, Rauch, Glut
          dunkel.zeichne(la * (pov || nurAkainu ? 1 : 0.7));
          const brust = [ax - 20, ay + (akainu.hoehePx ?? 900) * 0.6];
          schein.zeichne(t, brust, la, (pov ? 0.95 : 0.85) + 0.25 * hol);
          rauchH.zeichne(t, [ax, ay - 40], { breit: 560, hoch: 1250, k: la, tempo: 0.16, groesse: 1.5 });
          rauchV.zeichne(t, [pov ? AX : (RX + KX) / 2 + 150, BO - 110], { breit: 1100, hoch: 230, k: la * 0.9, tempo: 0.12, groesse: 1.25 });
          treffer.zeichne(t, [AX - 4, AY + 430], pov || t >= c9 ? getroffen * (0.8 + 0.2 * ruck) : 0, 1 + 0.25 * ruck);
          funken.zeichne(t, tTreff, [AX, AY + 430], { dauer: 1.6, breit: 420, hoch: 520 }); funken.gruppe.visible = funken.gruppe.visible && (pov || t >= c9);
          asche.zeichne(t, tAdm - 0.5, [(RX + KX) / 2, BO + 350], { dauer: 9, weite: 900, hoch: 700 });

          // ---- Kamera
          const kp = [KX, KY + (akainu.hoehePx ?? 900) * 0.66], sh = 16 * ruck * Math.sin(t * 74);
          kamera(b, t, [
            { t: tBueck - 0.35, x: RX + 70, y: BO + 260, zoom: 1.3, fahrt: [30, 0] },                    // Ruffy kniet, hebt den Zettel auf
            { t: c2, x: kp[0] - 10, y: kp[1], zoom: 1.75, fahrt: [0, 70] },                              // Akainu von unten, dunkel vor der Glut
            { t: c3, x: RX + 250, y: BO + 420, zoom: 0.9 },                                              // weit: er holt aus, Ruffy kniet ahnungslos davor
            { t: c4, punch: ruffy, zoom: 2.1, tiefer: 0.9 },                                             // „Auf dich.“ Ruffy fährt herum
            { t: c5, x: RX + 250, y: BO + 420, zoom: 0.9 },                                              // Ace rennt und springt dazwischen
            { t: c6, x: AX, y: AY + 500, zoom: 1.4 },                                                    // aus Ruffys Sicht: Ace mit ausgebreiteten Armen, Akainu dahinter
            { t: c7, x: KX - 115, y: KY + (akainu.hoehePx ?? 900) * 0.98, zoom: 1.9, fahrt: [0, -40] },  // die glühende Faust
            { t: c8, x: AX + sh, y: AY + 560 - Math.abs(sh) * 0.5, zoom: 1.75 },                         // Treffer: Glutschein hinter Ace, Ruck
            { t: c9, punch: ruffy, zoom: 2.4, tiefer: 0.7 },                                             // Ruffy starrt
          ]);
          fertig(ruffy); fertig(akainu); fertig(ace);
          schattenFigur(akainu, 0.8 * la, { hell: LAVA_HELL });
          schattenFigur(ace, pov ? 0.22 * la : 0, { hell: [] });
          // Zettel: liegt am Boden, dann fest in Ruffys Faust
          if (greif < 0.92) { zettel.position.set(ZP[0], ZP[1], 0); zettel.rotation.z = 0.2; }
          else { const hp = handPunkt(ruffy, 'L'); zettel.position.set(hp[0] + 6, hp[1] - 4, 0); zettel.rotation.z = 0.5; }
          zettel.visible = ruffy.wurzel.visible;
          // Lava-Faust glüht
          const hP = handPunkt(akainu, 'R'); lf.zeichne(t, [hP[0], hP[1] + 20], akainu.wurzel.visible ? la * (0.45 + 0.4 * hol) * (pov && t > tTreff - 0.05 ? 0 : 1) : 0, 0.7 + 0.5 * hol);
          // Aces Hut fliegt beim Treffer hoch und weg
          if (pov && t >= tTreff + 0.04) {
            const k0 = [AX + 6, AY + 640], ho = fallBahn(t, tTreff + 0.04, { x0: k0[0], y0: k0[1], vx: -640, vy: 620, yB: BO - 40, roll: 60, drehung: 5 });
            aceHut.halter.visible = true; aceHut.halter.position.set(ho.x, ho.y, 0); aceHut.halter.rotation.z = ho.rot * 0.35;
          }
          autoUt(b, [ruffy, ace, akainu]);
        },
      };
    } },

  // ================================================================================================================ J08 (132–134)
  // Fassung 3: Ace sackt auf die Knie und fällt mit dem Oberkörper gegen Ruffy, der auf beiden Knien kniet und ihn auffängt (Kinn auf der Schulter,
  // Ruffys Arme um ihn, Aces Arme hängen). Nah: schwaches Lächeln mit Tränen. Dann gleitet er seitlich zu Boden, der Hut liegt daneben.
  { id: 'J08', von: 132, bis: 134, ut: 'auto', stark: ['Armen', 'versprochen', 'Danke', 'Bruder', 'weg'], ein: { art: 'blinzeln' },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'ruinen', kalt: [0, 999] }), BO = ort.boden, RM = ort.anker.ruinen_mitte ?? [1400, 400];
      const kl = fange(b, () => klippe(b));
      const RX = RM[0] - 250, RY = BO - 30, AXK = RX + 260, AY = BO - 22, MSR = 0.36, MSA = 0.36;
      const hutSch = gruppe(b, 58); const hs1 = form(b.stil, ellipse(0, 0, 96, 12, 0, 20), 0x000000, { kontur: 0, alpha: 0.28 }), hs2 = form(b.stil, ellipse(0, 0, 130, 13, 0, 20), 0x000000, { kontur: 0, alpha: 0.28 }); hutSch.add(hs1, hs2);
      const strohhut = ding(b, erstelleStrohhut, { massstab: 0.3, ebene: 62, punkt: 'mitte' });
      const ruffy = RV(b, RX, RY, MSR, 64), ace = figur(b, erstelleAce, { x: AXK, y: AY, massstab: MSA, ebene: 65, name: 'ace', hut: false });
      const gRuffy = geist(b, erstelleRuffy17x, { teile: 'arme', ebene: 66, x: RX, y: RY, massstab: MSR, name: 'ruffy_arme', verband: true });
      const gAce = geist(b, erstelleAce, { teile: 'kopf', ebene: 67, x: AXK, y: AY, massstab: MSA, name: 'ace_kopf', hut: false });
      // Ruffys Finger auf Aces Rücken: der Arm liegt hinter Ace (verdeckt), nur die Fingerkuppen greifen von hinten über seine Schulter
      const finger = gruppe(b, 66); for (let i = 0; i < 4; i++) { const f = form(b.stil, ellipse(0, 0, 9.5 - Math.abs(i - 1.5) * 1.1, 3.3, 0, 14), 0xf3c69c, { kontur: 0.3 }); f.position.set(-2 + 1.6 * Math.abs(i - 1.5), 9 - 6 * i, 0); f.rotation.z = 0.14 - 0.09 * i; finger.add(f); }
      const trR = traenenTropfen(b, ruffy, { ebene: 68 }), trA = traenenTropfen(b, ace, { ebene: 68, n: 4 });
      const aceHut = ding(b, erstelleAceHut, { massstab: 0.4, ebene: 69, punkt: 'mitte' });
      const asche = flocken(b, 74, 20, 0x6a6460);
      const s132 = satz(132), s133 = satz(133), s134 = satz(134);
      const t1 = s132.start, tFall = wort(132, 'fällt'), tArme = wort(132, 'Arme'), tVer = wort(132, 'versprochen'), t133 = s133.start, tIch = wort(133, 'Ich'), t134 = s134.start, tWeg = wort(134, 'weg');
      const Z133 = zitat(133), tRut = t134 - 0.1, tGegen = wortEnde(133, 'warst') + 0.05, tEuch = wort(133, 'euch'), HUT = [RX + 668, BO - 84], SH0 = [RX - 300, BO - 34];
      const sA = ace.wurzel.scale.y;
      /** Ace: d = 0 steht (getroffen, schwankt) … 1 kniet; L = 0…1 Oberkörper gegen Ruffy gelehnt; s = 0…1 gleitet zu Boden und liegt */
      const posiereAce = (t, d, L, s) => {
        const K = ace.knochen, Z = ace.zustand;
        const KNIE = [70, -34], by = d < 0.5 ? mische(744, 520, ease(d * 2)) : mische(520, KNIE[1] + 0.93 * 364 + 18, d * 2 - 1);
        K.becken.position.set(0, by - 3 * Z.atem * d, 0); K.becken.rotation.z = 0;
        const liegt = s > 0.1;
        if (!liegt) {                                                                                  // Knie geben nach und schlagen vorn auf, die Stiefel bleiben dahinter am Boden liegen
          Z.knien = 0;
          for (const [X, q] of [['L', 1], ['R', -1]]) {
            const u = klemme(d * 2 - 1), ky = d < 0.5 ? mische(376, 300, ease(d * 2)) : mische(300, KNIE[1], u), kx = q * (50 + 40 * Math.sin(Math.PI * klemme(d * 1.1)) + (KNIE[0] - 50) * u);
            setzeBein(ace, X, [kx, ky], [mische(kx + q * 8, q * 186, u), mische(70, 14, u)], q * 0.8 * u);
          }
        } else {
          Z.knien = 0;
          const g = weich(s, 0.45, 1);
          setzeBein(ace, 'R', [mische(-KNIE[0], -50, g), mische(KNIE[1], 42, g)], [mische(-186, -58, g), mische(14, -288, g)], 0);
          setzeBein(ace, 'L', [mische(KNIE[0], 138, g), mische(KNIE[1], 96, g)], [mische(186, 92, g), mische(14, -196, g)], 0);
        }
        const auf = 1 - weich(s, 0.35, 1);
        K.bauch.rotation.z = 0.19 * L * auf - 0.03 * s; K.brust.rotation.z = 0.16 * L * auf - 0.03 * s;
        K.hals.rotation.z = (0.05 * d + 0.1 * L) * auf - 0.06 * s; K.kopf.rotation.z = (0.08 * d + 0.12 * L) * auf - 0.12 * s;
        const rot = 0.14 * L * (1 - s) + 1.5 * ease(s);
        // Arme hängen schwer (senkrecht in der Welt), schwingen beim Fallen leicht nach
        const haengt = -(rot + K.bauch.rotation.z + K.brust.rotation.z), schw = 0.1 * Math.sin(t * 5.2) * Math.exp(-Math.max(0, t - tFall) * 1.6) * d;
        K.oberarm_L.rotation.z = haengt * auf + 0.16 + schw; K.unterarm_L.rotation.z = -0.3 * L - 0.1; K.hand_L.rotation.z = -0.12;   // äußerer Arm hängt locker seitlich herab
        K.oberarm_R.rotation.z = haengt * auf - 0.05 + schw; K.unterarm_R.rotation.z = -0.08; K.hand_R.rotation.z = -0.05;
        const ab = weich(t, tRut - 0.32, tRut + 0.04), seite = zuFigur(ace, [RX + 56, RY + 226 - 30 * ab]);   // naher Arm: liegt schwach an Ruffys Seite und rutscht am Ende ab
        armZu(ace, 'R', [mische(seite[0], -84, ab), mische(seite[1], 170, ab)], null, L * auf, { knick: -1 });
        Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'hinter', R: 'hinter' };
        ace.wurzel.scale.setScalar(sA);
        kippe(ace, rot, [0, KNIE[1]]);
        return rot;
      };
      return {
        zeichne(t) {
          const merk = t >= tVer - 0.1 && t < tVer + 0.7;
          kl.zeige(merk); zeigeOrt(ort, !merk); aus(ruffy, !merk); aus(ace, !merk); asche.gruppe.visible = !merk;
          for (const g of [finger, gRuffy.wurzel, gAce.wurzel, trR.gruppe, trA.gruppe, aceHut.halter, strohhut.halter, hutSch]) g.visible = !merk;
          ort.zeichne(t);
          if (merk) { kl.r.zeichne(t - tVer, { blick: weich(t, tVer + 0.2, tVer + 0.6), weint: 1, faust: 1 }); ohneFarbe(kl.r.ace, [0xa8504a]); autoUt(b, []); return; }   // Kind ohne Narbe/Kratzer in der Braue

          const d = weich(t, tFall - 0.06, tFall + 0.42), L = weich(t, tFall + 0.3, tArme + 0.05), fang = weich(t, tFall + 0.16, tArme), s = weich(t, tRut + 0.15, tRut + 1.0);
          const still = weich(t, s133.ende + 0.3, s133.ende + 0.95);                                    // Augen fallen zu, der Kopf sinkt

          // ---- Ace: erst die Haltung in Ruffys Armen (für Ruffys Griffpunkte), dann das Wegrutschen darüber
          ruhe(ace, t, { seed: 5, x: AXK, y: AY, blick: false, staerke: 0.6 });
          posiereAce(t, d, L, 0);
          const TL = punktWelt(ace, 'oberarm_L', [6, -46]), TR = (([x, y]) => [x + 16, y + 30])(handPunkt(ace, 'R')), FP = punktWelt(ace, 'oberarm_L', [34, -30]), aRot = ace.wurzel.rotation.z + ace.knochen.bauch.rotation.z + ace.knochen.brust.rotation.z, aKopf0 = kopfPunkt(ace);
          if (s > 0) {
            ruhe(ace, t, { seed: 5, x: AXK, y: AY, blick: false, staerke: 0.6 * (1 - s) });
            posiereAce(t, d, L, s);
            ace.wurzel.position.x += 300 * weich(s, 0.4, 1); ace.wurzel.position.y += 44 * s;
            ace.zustand.arm.R = 'ganz_hinten'; armZu(ace, 'R', [-205, 1240], 2.4, weich(s, 0.3, 1), { knick: 1 });
            ace.zustand.arm.L = 'vor'; armZu(ace, 'L', [-58, 770], null, weich(s, 0.2, 1), { knick: 1 });
          }
          const AK = ace.knochen, AZ = ace.zustand;
          AK.kopf.rotation.z += 0.07 * still * (1 - s); AK.hals.rotation.z += 0.04 * still * (1 - s);
          const spricht = t > t133 - 0.5;
          gefuehl(ace, t < tArme + 0.25 ? 'ernst' : 'laecheln_traenen');
          AZ.lid = t < tArme + 0.25 ? mische(0.75, 0.4, d) : mische(spricht ? 0.52 : 0.4, 0.02, still);
          AZ.traenen = t < tArme + 0.25 ? 0 : mische(0.25, 0.6, weich(t, t133 - 0.4, tIch + 0.6));
          AZ.blick = [-0.55 * L, -0.1]; AZ.mundAuf = 0;
          if (Z133) { sprechen(ace, t, Z133.woerter, { geste: false, staerke: 0.2 }); ace.mund((AZ.mundAuf ?? 0) > 0.11 ? 0.06 : 0); }                                         // kaum geöffnet: nur auf den Silbenspitzen ein kleiner Spalt, sonst das matte Lächeln

          // ---- Ruffy: kniet auf beiden Knien, fängt ihn, hält ihn; am Ende bleiben die Hände leer in der Luft
          ruhe(ruffy, t, { seed: 3, x: RX, y: RY, blick: false }); knieSitz(ruffy, 1, { hoch: mische(0.85, 0.62, weich(s, 0.3, 1)) });
          const RK = ruffy.knochen, RZ = ruffy.zustand, zit = Math.sin(t * 29) * (0.5 + 0.5 * Math.sin(t * 3.1));
          RK.brust.rotation.z += -0.03 * L + 0.006 * zit; RK.kopf.rotation.z += 0.07 * L * (1 - s) + 0.008 * zit; RK.hals.rotation.z += 0.03 * L * (1 - s);
          kippe(ruffy, -0.1 * L * (1 - s) - 0.1 * s, [0, -10]);
          const offen = weich(s, 0.25, 0.8);
          const fL = zuFigur(ruffy, TL), fR = zuFigur(ruffy, TR), zL = [mische(fL[0], 300, offen) + 9 * zit * offen, mische(fL[1], 455, offen) + 9 * zit * offen], zR = [mische(fR[0], 120, offen) - 9 * zit * offen, mische(fR[1], 370, offen) + 9 * zit * offen];   // am Ende: Arme halb gesenkt, Ellbogen gebeugt, Hände leer und zitternd in der Luft
          RZ.arm = { L: s > 0.02 ? 'vor' : 'hinter', R: 'vor' };                                           // L liegt um Aces Rücken (hinter ihm verdeckt), R stützt vorn seinen Oberarm
          armZu(ruffy, 'L', zL, 1.0 - 0.2 * offen, fang, { knick: offen > 0.5 ? 'tief' : -1 });
          armZu(ruffy, 'R', zR, 1.1 - 0.4 * offen, fang, { knick: 'tief' });
          RZ.hand = { L: offen > 0.5 ? 'offen' : 'locker', R: offen > 0.5 ? 'offen' : 'locker' };
          finger.visible = fang > 0.8 && s <= 0.02; finger.position.set(FP[0], FP[1], 0); finger.rotation.z = aRot; finger.scale.setScalar(weich(fang, 0.8, 1));
          gefuehl(ruffy, 'schreck');
          RZ.traenen = 0.95 * weich(t, tArme + 0.5, tVer + 1.4); RZ.pupille = mische(0.6, 0.45, s);
          const gefasst = weich(t, tArme + 0.3, tArme + 0.9) * (1 - weich(s, 0.4, 0.9)); if (gefasst > 0.5) RZ.mund = 'traurig';
          RZ.mundAuf = mische(0.42, 0.1, gefasst) + 0.06 * Math.abs(zit);
          const hutAb = t >= tArme - 0.1;
          RZ.hut = !hutAb;
          schauZu(ruffy, s > 0.3 ? kopfPunkt(ace) : aKopf0, 0.85);
          // Aces äußere Hand hält sich schwach an Ruffys Arm und rutscht ab
          const halt = weich(t, t133 - 0.9, t133 - 0.3) * (1 - weich(t, tRut - 0.3, tRut + 0.05));
          const g1 = [RX + 56, RY + 226];


          // ---- Hüte: Strohhut wird beim Aufprall vom Kopf gestoßen, Aces Hut liegt schon am Boden
          const kR = kopfPunkt(ruffy), ho = fallBahn(t, tArme - 0.1, { x0: kR[0] - 20, y0: kR[1] + 70, vx: -190, vy: 330, yB: SH0[1], roll: -30, drehung: 2.4 });
          strohhut.halter.visible = hutAb; strohhut.halter.position.set(ho.x, ho.y, 0); strohhut.halter.rotation.z = ho.boden ? 0 : -ho.rot * 0.22;
          aceHut.halter.position.set(HUT[0], HUT[1], 0); aceHut.halter.rotation.z = -0.05;
          hs1.position.set(HUT[0], HUT[1] - 8, 0); hs2.position.set(ho.x, SH0[1] - 26, 0); hs2.visible = hutAb; hs2.scale.setScalar(ho.boden ? 1 : 0.6);
          asche.zeichne(t, t1 - 1, [RX + 200, BO + 380], { dauer: 14, weite: 620, hoch: 620 });

          // ---- Kamera (ruhig, harte Schnitte)
          const kA = kopfPunkt(ace), mx = (kR[0] + kA[0]) / 2, my = (kR[1] + kA[1]) / 2, schutz = b.__plus; b.__plus = [];   // Kopfschutz aus: er schiebt die Köpfe sonst aus der Bildmitte; Ausschnitte sind hier von Hand gesetzt
          kamera(b, t, [
            { t: t1 - 1, x: RX + 150, y: BO + 380, zoom: 1.5 },                                          // Ace sackt auf die Knie, fällt gegen Ruffy
            { t: tArme + 0.45, x: mx, y: my - 70, zoom: 3.0 },                                           // Punch-In: beide Köpfe
            { t: tVer + 0.7, x: RX + 120, y: BO + 215, zoom: 2.0, fahrt: [0, 12] },                      // beide kniend, Ruffy hält ihn
            { t: t133 - 0.12, x: kA[0] + 62, y: kA[1] - 62, zoom: 4.0 },                                 // an Ruffys Schulter vorbei auf Ace: schwaches Lächeln, Tränen
            { t: tGegen, x: kR[0] - 44, y: kR[1] - 58, zoom: 3.8 },                                      // Gegenschuss: Ruffy fassungslos
            { t: tEuch - 0.05, x: mx + 4, y: my - 74, zoom: 3.4 },                                       // beide nah: Aces Augen fallen zu
            { t: tRut + 0.1, x: RX + 290, y: BO + 400, zoom: 1.2 },                                      // weit: er gleitet zu Boden, Ruffy bleibt mit leeren Händen
          ], { treib: 0.6 });
          b.__plus = schutz;
          fertig(ruffy); fertig(ace);
          gleiche(gRuffy, ruffy, fang > 0.05); if (gRuffy.wurzel.visible) fertig(gRuffy);
          gleiche(gAce, ace, L > 0.25 && s < 0.6); if (gAce.wurzel.visible) fertig(gAce);
          trR.zeichne(t, RZ.traenen); trA.zeichne(t, s > 0.2 ? 0 : AZ.traenen);
          autoUt(b, [ruffy, ace]);
        },
      };
    } },

  // ================================================================================================================ J09 (135–136)
  // Hand von oben: der Zettel verbrennt. Dann Ruffy auf beiden Knien (wie am Ende von J08): Schrei in den Himmel, Druckwelle, die Stimme bricht,
  // er sackt zusammen, das Bild wird dunkel (Lider schließen sich im Übergang zu J10).
  { id: 'J09', von: 135, bis: 136, ut: 'auto', stark: ['Asche', 'schreist', 'Stimme', 'schwarz'], ein: { art: 'zoomPunkt', punkt: [540, 960] },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'ruinen', kalt: [0, 999] }), BO = ort.boden, RM = ort.anker.ruinen_mitte ?? [1400, 400];
      const ha = fange(b, () => handAufsicht(b, { boden: 'stein' }));
      const RX = RM[0], RY = BO - 30, MS = 0.42;
      const rg = ring(b, 58), rg2 = ring(b, 58);
      const ruffy = RV(b, RX, RY, MS, 64), hut = ding(b, erstelleStrohhut, { massstab: 0.36, ebene: 63, punkt: 'mitte' });
      const staub = wolke(b, 71, 10), vig = vignette(b, { max: 0.93, innen: 260, aussen: 1000 }), trR = traenenTropfen(b, ruffy, { ebene: 68 });
      const s135 = satz(135), s136 = satz(136), t1 = s135.start, tAsche = wort(135, 'Asche'), t2 = s136.start, tSchrei = wort(136, 'schreist'), tStimme = wort(136, 'Stimme'), tDann = wort(136, 'Dann'), tE = s136.ende;
      const c3 = tSchrei + 0.6, c4 = Math.max(c3 + 0.7, tStimme - 0.05), c5 = Math.max(c4 + 0.6, tDann - 0.05);
      return {
        zeichne(t) {
          const handT = t < t2 - 0.05;
          ha.zeige(handT); zeigeOrt(ort, !handT); aus(ruffy, !handT); hut.halter.visible = !handT; rg.gruppe.visible = rg2.gruppe.visible = false; trR.gruppe.visible = !handT;
          ort.zeichne(t);
          if (handT) { ha.r.zeichne(t - t1, klemme(anteil(t, t1, tAsche + 0.6) * 1.0)); autoUt(b, []); kamera(b, t, [{ t: t1 - 1, x: 540, y: 960, zoom: 1.0 }]); return; }
          const schrei = weich(t, tSchrei - 0.2, tSchrei + 0.15) * (1 - weich(t, tStimme - 0.1, tStimme + 0.35)), zus = weich(t, c4 + 0.1, c5 + 0.5);
          ruhe(ruffy, t, { seed: 3, x: RX, y: RY, blick: false }); knieSitz(ruffy, 1, { hoch: mische(0.85, 0.5, zus) });
          const K = ruffy.knochen, Z = ruffy.zustand, zit = Math.sin(t * 31) * schrei;
          Z.hut = false; Z.nacken = schrei; gefuehl(ruffy, t < tStimme ? 'schrei' : 'weinen'); Z.mundAuf = t < tStimme ? 0.6 + 0.4 * schrei : mische(0.5, 0.15, zus);
          Z.traenen = 0.95; K.brust.rotation.z += 0.01 * zit; K.kopf.rotation.z += 0.012 * zit + 0.16 * zus; K.hals.rotation.z += 0.08 * zus; K.brust.rotation.z += 0.07 * zus;
          // Fäuste: erst auf den Knien, im Schrei zur Seite gerissen, am Ende fallen die Hände offen auf den Boden
          for (const [X, q] of [['L', 1], ['R', -1]]) {
            greifen(ruffy, X, [RX + q * (120 + 130 * schrei), RY + 200 + 110 * schrei + 6 * zit], 1 - zus, { hand: 'faust' });
            greifen(ruffy, X, [RX + q * 170, RY + 30], zus, { hand: 'offen' });
          }
          rg.zeichne(t, tSchrei + 0.02, [RX, BO - 10], { dauer: 1.2, weite: 1500 }); rg2.zeichne(t, tSchrei + 0.4, [RX, BO - 10], { dauer: 1.2, weite: 1300 });
          staub.zeichne(t, tSchrei, [RX, BO], { radius: 220, dauer: 1.0 });
          hut.halter.position.set(RX + 250, BO - 12, 0); hut.halter.rotation.z = 0.2;
          const kp = kopfPunkt(ruffy), hp = b.zuBild(kp[0], kp[1] - 80);
          vig.zeichne(weich(t, c5 - 0.2, tE + 0.15), { mitte: hp });
          kamera(b, t, [
            { t: t2 - 1, auf: [ruffy], zoom: 1.5 },                                                // er kniet, die Asche rieselt aus der Hand
            { t: tSchrei - 0.08, punch: ruffy, zoom: 2.1, tiefer: 0.7 },                           // Schrei in den Himmel
            { t: c3, x: RX, y: BO + 430, zoom: 1.05 },                                             // die Druckwelle fegt über den Platz
            { t: c4, punch: ruffy, zoom: 2.3, tiefer: 0.6 },                                       // die Stimme bricht
            { t: c5, auf: [ruffy], zoom: 1.4 },                                                    // er sackt zusammen, es wird dunkel
          ]);
          fertig(ruffy); trR.zeichne(t, Z.traenen);
          autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ J10 (137)
  // Jinbe rennt mit dem bewusstlosen Ruffy in den Armen über den Kai, Lavabrocken schlagen mit Schweif neben ihm ein, Sprung auf die Eisschollen.
  { id: 'J10', von: 137, bis: 137, ut: 'auto', stark: ['Jinbe', 'trägt', 'Schlacht'], ein: { art: 'blinzeln' },
    baue(b) {
      const ort = legeOrt(b, baueMarine, { teil: 'bucht' }), BO = ort.boden;
      const jinbe = figur(b, erstelleJinbe, { x: 300, y: BO - 40, massstab: 0.42, ebene: 62, name: 'jinbe' });
      const ruffy = RV(b, 300, BO - 40, 0.36, 66, { hut: false });
      const hut = ding(b, erstelleStrohhut, { massstab: 0.3, ebene: 67, punkt: 'mitte' });
      const LF = [0xff7a1e, 0xe0481c, 0xff9a2e, 0xd8401c], lava = schweife(b, 72, LF), einschlag = LF.map(() => wolke(b, 71, 7, 0xf0a060)), funken = LF.map(() => glut(b, 73, 8));
      const wk = wolke(b, 71, 8);
      const t1 = satz(137).start, tE = satz(137).ende, tSpr = tE - 0.7, CYC = 1.25;
      const LX = (i, n) => 250 + ((i * 397 + n * 613 + 4000) % 1500);
      return {
        zeichne(t) {
          ort.zeichne(t);
          const sprung = anteil(t, tSpr, tE + 0.3);
          rennen(jinbe, t, { x0: 250, x1: 1500, y: BO - 40, t0: t1 - 0.3, t1: tSpr + 0.5, seed: 6 }); gefuehl(jinbe, 'ernst');
          jinbe.wurzel.position.y = BO - 40 + (sprung > 0 ? 300 * Math.sin(Math.PI * Math.min(1, sprung)) : 0);
          const x = jinbe.wurzel.position.x;
          schauZu(jinbe, [x + 600, BO + 500], 0.6);
          // Ruffy liegt schlaff in Jinbes Armen: Kopf, Arm und Unterschenkel hängen und wippen im Lauf
          ruhe(ruffy, t, { seed: 3, staerke: 0 }); tragen(jinbe, ruffy, { art: 'liegend', seite: 'L' });
          const R = ruffy.knochen, wipp = 0.08 * Math.sin(t * 11);
          ruffy.zustand.hut = false; gefuehl(ruffy, 'neutral'); ruffy.zustand.lid = 0.05; ruffy.zustand.mundAuf = 0.15;
          R.kopf.rotation.z += 0.3 + wipp; R.hals.rotation.z += 0.12; R.unterschenkel_L.rotation.z += 0.75 + wipp; R.unterschenkel_R.rotation.z += 0.55 - wipp; R.unterarm_L.rotation.z += 0.3 + wipp;
          const hp = punktWelt(ruffy, 'brust', [0, 0]); hut.halter.position.set(hp[0], hp[1] + 26, 0); hut.halter.rotation.z = -0.3 + 0.05 * Math.sin(t * 11);
          // Lava: Brocken mit Schweif schlagen an festen Stellen ein (Staub + Glut)
          LF.forEach((_, i) => {
            const ph = (t - t1 + 2 + i * 0.31) / CYC, n = Math.floor(ph), u = ph - n, X = LX(i, n);
            lava.setze(i, [X + 460 * (1 - u), BO - 10 + 1750 * (1 - u * u)], Math.atan2(-3500 * u - 300, -460), 1.5, true);
            const tImp = t - u * CYC, XP = LX(i, n - 1);
            einschlag[i].zeichne(t, tImp, [XP, BO + 10], { radius: 150, dauer: 0.6, groesse: 1.2 }); funken[i].zeichne(t, tImp, [XP, BO + 30], { dauer: 0.8, breit: 220, hoch: 260 });
          });
          wk.zeichne(t, tSpr, [x - 60, BO - 10], { radius: 160, dauer: 0.6 });
          kamera(b, t, [
            { t: t1 - 1, auf: [jinbe], zoom: 1.0 },                                                // Jinbe rennt, Ruffy in den Armen
            { t: t1 + 0.75, punch: ruffy, zoom: 2.0, tiefer: 0.4 },                                // Ruffy bewusstlos
            { t: tSpr - 0.25, x: x + 160, y: BO + 520, zoom: 0.92 },                               // Sprung, Lava schlägt ein
          ]);
          fertig(jinbe); fertig(ruffy);
          autoUt(b, [jinbe, ruffy]);
        },
      };
    } },

  // ================================================================================================================ J11 (138–139)
  // Ruffy liegt auf dem Rücken im Gras, Jinbe kniet hinter ihm. Jinbe packt ihn an der Weste, zieht ihn hoch auf die Knie und redet ihm ins Gesicht.
  { id: 'J11', von: 138, bis: 139, ut: 'auto', stark: ['verloren', 'Zähl', 'noch hast'], ein: { art: 'wirbel', farbe: 0x7a9a5a },
    baue(b) {
      const ort = legeOrt(b, baueFrauen, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, L = ort.anker.lichtung ?? [800, 400];
      const RX = L[0] + 150, RX1 = L[0] - 60, RY = BO - 40, JX = L[0] + 290, JY = BO + 30, MS = 0.42;
      const felsen = gruppe(b, 56); for (const [dx, r] of [[-430, 60], [-330, 36], [560, 55]]) felsen.add(form(b.stil, ellipse(L[0] + dx, BO - 30, r * 1.6, r, 0, 18), 0x8a8478, { ordnung: 0, kontur: 1.2 }));
      const jinbe = figur(b, erstelleJinbe, { x: JX, y: JY, massstab: MS, ebene: 60, name: 'jinbe' });
      const ruffy = RV(b, RX, RY, MS, 64, { hut: false });
      const hut = ding(b, erstelleStrohhut, { massstab: 0.36, ebene: 62, punkt: 'mitte' }), trR = traenenTropfen(b, ruffy, { ebene: 68 });
      const s138 = satz(138), s139 = satz(139), t1 = s138.start, tVerl = wort(138, 'verloren'), t2 = s139.start, tZ = wort(139, 'Zähl', 1), tZ2 = wort(139, 'Zähl', 2), tE = s139.ende, Z = zitat(139);
      return {
        zeichne(t) {
          ort.zeichne(t);
          const hoch = weich(t, t2 + 0.1, t2 + 0.85), pack = weich(t, t2 - 0.45, t2 + 0.05);
          // Ruffy: liegt verdreht auf dem Rücken, starrt in den Himmel, Tränen; wird an der Weste hochgezogen und kniet dann
          ruhe(ruffy, t, { seed: 3, x: mische(RX, RX1, hoch), y: RY + 40 * Math.sin(Math.PI * hoch), staerke: 0.4 + 0.6 * hoch, blick: false });
          mitGewicht(ruffy, 1 - hoch, () => { ruffy.pose('am_boden'); const R = ruffy.knochen; R.unterschenkel_R.rotation.z += 0.7; R.oberschenkel_R.rotation.z += 0.25; R.unterschenkel_L.rotation.z -= 0.3; R.unterarm_L.rotation.z += 0.45; R.kopf.rotation.z += 0.08 * Math.sin(t * 1.3); }, { fuesse: false });
          knieSitz(ruffy, hoch, { hoch: 0.62 });
          const RK = ruffy.knochen, RZ = ruffy.zustand; RZ.hut = false; RZ.traenen = 0.8;
          gefuehl(ruffy, t < t2 ? 'traurig' : hoch < 1 ? 'schreck' : 'weinen'); if (hoch > 0.3) { RK.kopf.rotation.z -= 0.1 * hoch; schauZu(ruffy, kopfPunkt(jinbe), hoch); for (const [X, q] of [['L', 1], ['R', -1]]) greifen(ruffy, X, [ruffy.wurzel.position.x + q * 120, RY + 90], hoch, { hand: 'locker' }); }
          // Jinbe: kniet hinter ihm (ein Knie), beugt sich vor, packt die Weste, zieht ihn hoch, redet
          ruhe(jinbe, t, { seed: 6, x: JX, y: JY }); knien(jinbe, 1, { bein: 'L', haende: 'knie' });
          const JK = jinbe.knochen; JK.brust.rotation.z += 0.1 * pack * (1 - hoch); JK.bauch.rotation.z += 0.08 * pack * (1 - hoch);
          const bp = punktWelt(ruffy, 'brust', [0, 30]);
          greifen(jinbe, 'R', [bp[0] + 14, bp[1] + 6], pack, { hand: 'faust' }); jinbe.zustand.arm.R = 'vor';
          gefuehl(jinbe, t < t2 - 0.5 ? 'ernst' : 'wut'); schauZu(jinbe, kopfPunkt(ruffy), 0.9); if (Z) sprechen(jinbe, t, Z.woerter, { geste: false });
          const hand = weich(t, tZ2 - 0.15, tZ2 + 0.25); if (hand > 0) greifen(jinbe, 'L', [JX + 250, JY + 700], hand, { hand: 'offen' });
          hut.halter.position.set(L[0] - 300, BO - 24, 0); hut.halter.rotation.z = 0.25;
          const kR = kopfPunkt(ruffy), kJ = kopfPunkt(jinbe);
          kamera(b, t, [
            { t: t1 - 1, x: RX - 110, y: BO + 400, zoom: 1.12 },                                   // Ruffy liegt im Gras, Jinbe kniet hinter ihm
            { t: Math.max(t1 + 1.0, tVerl - 0.3), x: kR[0] + 60, y: kR[1] + 40, zoom: 2.0 },      // sein Gesicht: leerer Blick, Tränen
            { t: t2 - 0.45, x: L[0] + 110, y: BO + 430, zoom: 1.15 },                              // Jinbe packt ihn an der Weste und zieht ihn hoch
            { t: tZ + 0.35, x: (kR[0] + kJ[0]) / 2, y: (kR[1] + kJ[1]) / 2 - 40, zoom: 1.7 },      // Gesicht an Gesicht
            { t: tZ2 - 0.1, x: L[0] + 110, y: BO + 430, zoom: 1.15 },                              // „Zähl, was du noch hast!“
          ]);
          fertig(ruffy); fertig(jinbe); trR.zeichne(t, RZ.traenen);
          autoUt(b, [ruffy, jinbe]);
        },
      };
    } },

  // ================================================================================================================ J12 (140–142)
  // Ruffy kniet und zählt an den Fingern; über ihm erscheint zu jedem Namen der Freund (Erinnerungsbild, neben Jinbe, nicht auf ihm).
  // Dann greift er nach dem Hut, steht auf und setzt ihn auf. Schlussbild wie bisher.
  { id: 'J12', von: 140, bis: 142, ut: 'auto', stark: ['Zoro', 'Freunde', 'stehst', 'auf'], ein: { art: 'zoomPunkt', punkt: [540, 960] },
    baue(b) {
      const ort = legeOrt(b, baueFrauen, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, L = ort.anker.lichtung ?? [800, 400];
      const RX = L[0] - 60, RY = BO - 40, JX0 = L[0] + 290, JX1 = L[0] + 280, CX = L[0] - 430, CY = BO + 930, HUT = [L[0] - 290, BO - 24];
      const felsen = gruppe(b, 56); for (const [dx, r] of [[-430, 60], [-330, 36], [560, 55]]) felsen.add(form(b.stil, ellipse(L[0] + dx, BO - 30, r * 1.6, r, 0, 18), 0x8a8478, { ordnung: 0, kontur: 1.2 }));
      const sonne = gruppe(b, 30); sonne.add(form(b.stil, ellipse(L[0] - 60, BO + 900, 520, 520, 0, 32), 0xfff0c0, { ordnung: 0, kontur: 0, alpha: 0.35 })); sonne.add(form(b.stil, ellipse(L[0] - 60, BO + 900, 300, 300, 0, 28), 0xfff6d8, { ordnung: 1, kontur: 0, alpha: 0.45 }));
      // Erinnerungsbild: helle Wolke mit kleinen Blasen zu Ruffys Kopf
      const scheibe = gruppe(b, 57); scheibe.add(form(b.stil, ellipse(CX, CY, 330, 370, 0, 40), 0xfff6dc, { ordnung: 0, kontur: 1.2, alpha: 0.96 })); scheibe.add(form(b.stil, ellipse(CX, CY, 290, 330, 0, 40), 0xffeab8, { ordnung: 1, kontur: 0, alpha: 0.9 }));
      scheibe.add(form(b.stil, ellipse(CX + 250, CY - 400, 46, 46, 0, 20), 0xfff6dc, { ordnung: 2, kontur: 1, alpha: 0.96 })); scheibe.add(form(b.stil, ellipse(CX + 310, CY - 480, 26, 26, 0, 16), 0xfff6dc, { ordnung: 2, kontur: 1, alpha: 0.96 }));
      const mk = [erstelleZoro, erstelleNami, erstelleLysop, erstelleSanji, erstelleChopper, erstelleRobin, erstelleFranky, erstelleBrook];
      const nm = ['Zoro', 'Nami', 'Lysop', 'Sanji', 'Chopper', 'Robin', 'Franky', 'Brook'];
      const gh = mk.map((e, i) => { const g = figur(b, e, { x: CX, y: CY - 285, massstab: 0.5, ebene: 58, name: 'mem' + i, schatten: false });
        g.wurzel.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g.wurzel), h = box.max.y - box.min.y, k = h > 100 && h < 5000 ? Math.min(1.25, 540 / h) : 1; g.__k = k; g.__s = g.wurzel.scale.clone(); return g; });
      const jinbe = figur(b, erstelleJinbe, { x: JX0, y: BO + 30, massstab: 0.42, ebene: 60, name: 'jinbe' });
      const ruffy = RV(b, RX, RY, 0.42, 64);
      const hut = ding(b, erstelleStrohhut, { massstab: 0.36, ebene: 66, punkt: 'mitte' }), trR = traenenTropfen(b, ruffy, { ebene: 68 });
      const s140 = satz(140), s141 = satz(141), s142 = satz(142), Z = zitat(141);
      const tN = nm.map((n) => wort(140, n)), tIch = wort(141, 'Ich'), t142 = s142.start, tAuf = wort(142, 'stehst'), tGriff = t142 - 1.5, tSetz = tAuf + 0.3, tLos = tAuf + 0.6;
      const tZa = wort(140, 'zählst') - 0.05, tFi = wort(140, 'Fingern'), tVor = [tZa + 0.35, tFi + 0.05, tFi + 0.5];   // Nahbild der zählenden Hände, Finger tippt schon vor den Namen
      const hutEbene = (nr) => { if (hut.halter.renderOrder !== nr) { hut.halter.renderOrder = nr; hut.halter.traverse((o) => { if (o.isGroup) o.renderOrder = nr; }); } };
      return {
        zeichne(t) {
          ort.zeichne(t);
          const sitz = 1 - weich(t, tAuf - 0.15, tAuf + 0.55), auf = t >= tSetz;
          ruhe(ruffy, t, { seed: 3, x: RX, y: RY });
          knieSitz(ruffy, sitz, { hoch: 0.62 });
          const RZ = ruffy.zustand, RK = ruffy.knochen;
          // Zählen an den eigenen Fingern: linke Hand offen vor der Brust, rechter Zeigefinger tippt je Namen einen Finger an
          const zaehl = weich(t, s140.start - 0.4, s140.start + 0.1) * (1 - weich(t, tIch - 0.3, tIch + 0.1));
          if (zaehl > 0.01) {
            const tipp = [...tVor, ...tN].reduce((s, x, i) => s + Math.exp(-((t - x - 0.08) ** 2) / 0.012), 0), idx = tN.filter((x) => t >= x).length;
            greifen(ruffy, 'L', [RX + 74, RY + 262], zaehl, { hand: 'offen', handWinkel: 2.9 });
            greifen(ruffy, 'R', [RX + 14 + 22 * Math.min(1, tipp) + 3 * idx, RY + 262 + 5 * idx], zaehl, { hand: 'zeig' });
            RK.kopf.rotation.z += 0.03 * Math.min(1, tipp);
          }
          const freude = weich(t, tIch - 0.2, tIch + 0.2);
          gefuehl(ruffy, t < tN[0] ? 'traurig' : t < tIch - 0.2 ? 'weinen' : t < t142 - 0.2 ? 'lachen' : 'ernst'); RZ.traenen = 0.8 * (1 - weich(t, t142 - 0.5, t142 + 0.3)); RZ.nacken = 0;
          if (t < tIch - 0.2 && t > tN[0] - 0.3) schauZu(ruffy, [CX + 120, CY - 150], 0.8);
          if (t >= tIch - 0.2 && t < tGriff) { const g = freude * (1 - weich(t, tGriff - 0.4, tGriff)); greifen(ruffy, 'L', [RX + 150, RY + 330], g, { hand: 'faust' }); greifen(ruffy, 'R', [RX - 150, RY + 330], g, { hand: 'faust' }); }
          if (Z) sprechen(ruffy, t, Z.woerter, { geste: false });
          // Hut: die Hand fasst ihn am Kopfteil (Hut liegt hinter der Hand), hebt ihn neben die Brust; beim Aufstehen führt sie ihn
          // seitlich am Kopf vorbei nach oben, über den Kopf und drückt ihn fest. Die Hand bleibt bis tLos am Hut, dann sinkt der Arm.
          const greif = weich(t, tGriff, tGriff + 0.45), heb = weich(t, tGriff + 0.55, tGriff + 1.1);
          const hochH = weich(t, tAuf - 0.3, tAuf), ueber = weich(t, tAuf, tAuf + 0.18), runter = weich(t, tAuf + 0.18, tSetz), los = weich(t, tLos, tLos + 0.3);
          const kp = kopfPunkt(ruffy), seite = [RX - 150, ruffy.wurzel.position.y + mische(250, 430, 1 - sitz)], obenY = kp[1] + 62 + 48 * (1 - runter);
          const hx = mische(mische(mische(HUT[0], seite[0], heb), kp[0] - 130, hochH), kp[0], ueber), hy = mische(mische(HUT[1], seite[1], heb), obenY, hochH);
          if (greif > 0 && los < 1) {
            const k = greif * (1 - los), ziel = auf ? [kp[0] - 52, kp[1] + 62 + 16 - 5 * huegel(t, tSetz + 0.02, tSetz + 0.22)] : [hx + mische(4, -52, ueber), hy + mische(20, 16, ueber)];   // Hand seitlich am Kopfteil, Arm neben dem Gesicht (nicht davor)
            greifen(ruffy, 'R', ziel, k, { hand: 'offen' }); if (hochH > 0.5 && k > 0.3) RZ.arm.R = 'vor';
            if (heb < 0.3) schauZu(ruffy, HUT, 0.8 * greif * (1 - heb));
          }
          if (auf) RK.kopf.rotation.z += 0.04 * huegel(t, tSetz, tSetz + 0.25);
          hutEbene(runter > 0 ? 67 : 63);
          hut.halter.visible = !auf; hut.halter.position.set(hx, hy, 0); hut.halter.rotation.z = 0.25 * (1 - heb);
          RZ.hut = auf;
          // Jinbe: kniet neben ihm, nickt; steht mit ihm auf
          const js = 1 - weich(t, tAuf - 0.3, tAuf + 0.4);
          ruhe(jinbe, t, { seed: 6, x: mische(JX1, JX0, js), y: mische(BO - 50, BO + 30, js) }); knien(jinbe, js, { bein: 'L', haende: 'knie' });
          gefuehl(jinbe, t < tIch ? 'ernst' : 'froh'); schauZu(jinbe, kopfPunkt(ruffy), 0.8);
          jinbe.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 5) * weich(t, s141.ende, s141.ende + 0.3) * (1 - weich(t, s141.ende + 1.2, s141.ende + 1.6));
          sonne.visible = t > tAuf;
          // Erinnerungsbild: zu jedem Namen der Freund, genau ab seinem Wort
          const imF = t < tN[0] - 0.1 || t > tN[7] + 0.9 ? -1 : tN.filter((x) => t >= x - 0.1).length - 1; scheibe.visible = imF >= 0;
          if (imF >= 0) { const pop = weich(t, tN[imF] - 0.1, tN[imF] + 0.08); scheibe.scale.setScalar(1); gh.forEach((g, i) => { const an = i === imF; aus(g, an); if (an) { ruhe(g, t, { seed: 30 + i, x: CX, y: CY - 285 }); g.wurzel.scale.copy(g.__s).multiplyScalar(g.__k * (0.9 + 0.1 * pop)); gefuehl(g, i === 2 || i === 4 ? 'lachen' : 'froh'); fertig(g); } }); }
          else gh.forEach((g) => aus(g, false));
          const weitX = L[0] - 30, nahX = L[0] - 320, kJ = kopfPunkt(jinbe), nahZ = t >= tZa && t < tN[0] - 0.15;
          kamera(b, t, [
            { t: s140.start - 1, x: weitX, y: BO + 620, zoom: 0.92 },                              // Ruffy kniet, Jinbe daneben, darüber das Erinnerungsbild
            { t: tZa, x: RX + 20, y: RY + 330, zoom: 2.4 },                                        // nah: er zählt an den Fingern
            { t: tN[0] - 0.15, x: weitX, y: BO + 620, zoom: 0.92 },                                // weit: das erste Erinnerungsbild
            { t: tN[1] - 0.1, x: nahX, y: BO + 580, zoom: 1.2 },                                  // Ruffy zählt an den Fingern, darüber die Freunde
            { t: tN[3] - 0.1, x: CX, y: CY - 20, zoom: 1.9 },                                      // die Freunde nah
            { t: tN[5] - 0.1, x: nahX, y: BO + 580, zoom: 1.2 },
            { t: tN[7] - 0.1, x: CX, y: CY - 20, zoom: 1.9 },
            { t: tIch - 0.3, auf: [ruffy, jinbe], zoom: 1.3 },                                     // „Ich habe noch meine Freunde!“ – beide ganz im Bild
            { t: s141.ende + 0.3, x: kJ[0] + 110, y: kJ[1] - 170, zoom: 1.6 },                     // Jinbe nickt (Kopf bis Hüfte, ganz im Bild)
            { t: tGriff - 0.05, x: HUT[0] + 90, y: BO + 40, zoom: 2.0 },                           // die Hand greift nach dem Strohhut (Hut frei über dem Untertitel)
            { t: t142 + 0.1, x: RX - 110, y: RY + 330, zoom: 1.7 },                                // er steht auf und setzt den Hut auf (Jinbes Kopf außerhalb, nicht angeschnitten)
            { t: tAuf + 0.6, auf: [ruffy], zoom: 1.0 },
          ]);
          fertig(ruffy); fertig(jinbe); trR.zeichne(t, RZ.traenen);
          autoUt(b, imF >= 0 && t >= tN[1] - 0.1 ? [gh[imF], ruffy] : [ruffy, jinbe], nahZ ? { reihe: ['oben'] } : {});
        },
      };
    } },
];
