// abschnitt_M.js – Abschnitt M (Sätze 154–165): Dressrosa, Doflamingo, Sabo, Law, Gear 4 (BAUPLAN M01–M06).
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden. Keine verletzten Kinder; kein Blut.
// Runde 3: Spielzeug + Passanten mit Gesicht + Kolosseum (M01), Ruffy im Ring (M02), Griff am Arm + Umarmung mit Schichten-Geistern (M03),
//          Biss in die Frucht (M04), saubere Schnittliste (M05), Biss, Aufpumpen, Treffer, Flug, Krater mit jubelnden Bürgern (M06).
import * as THREE from 'three';
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleRuffyGear4 } from '/flach2d/figur_ruffygear4_plus.js';
import { erstelleDoflamingo } from '/flach2d/figur_doflamingo_plus.js';
import { erstelleLaw } from '/flach2d/figur_law_plus.js';
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleFeuerfrucht } from '/flach2d/dinge_plus.js';
import { baue as baueDressrosa } from '../orte/dressrosa.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, zitat, weich, anteil, mische, ease } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, haltFuesse, jubeln, sprechen, schauZu, greifen, armZu, zuFigur, halten, gummiArm, gefuehl, weinen, erschrecken, mitGewicht, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, hintergrundLeute, traenenTropfen } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { wolke, geist, gleiche, kippe } from './hilf_IJ.js';
import { brocken } from './hilf_GH.js';
import { aus, zeigeOrt, faeden, blitze, flamme, risse, kulisse, messe, blechsoldat, stoffbaer, kolosseum, falscherBart, baumstumpf, treffer } from './hilf_KLM.js';

/** Falschen Bart an das Kinn der Figur setzen (dreht mit dem Kopf). */
function bartAn(bart, fig, an = true) {
  bart.visible = !!an; if (!an) return;
  const sc = fig.wurzel.scale.x, M = masse(fig), k = kopfPunkt(fig);
  const bs = (M.kopfB * sc * 0.46) / 74; bart.scale.set(bs, bs * 0.62, 1); bart.position.set(k[0], k[1] - M.kopfH * sc * 0.4, 0); bart.rotation.z = fig.punkte().kopf.a + fig.wurzel.rotation.z;
}
/** Ort-Schichten einer Ebene ausblenden (z. B. grobe Ort-Passanten, die durch eigene Figuren mit Gesicht ersetzt sind). Nach ort.zeichne()/zeigeOrt() aufrufen. */
const _v = new THREE.Vector3();
/** Weltpunkt eines Knochens einer Statisten-Figur (person.js hat kein punkte()). */
function knochenWelt(fig, name) {
  const w = fig.wurzel, kn = fig.knochen?.[name]; if (!kn) return [w.position.x, w.position.y];
  w.updateMatrixWorld(true); _v.setFromMatrixPosition(kn.matrixWorld); w.worldToLocal(_v);
  const c = Math.cos(w.rotation.z), s = Math.sin(w.rotation.z), x = _v.x * w.scale.x, y = _v.y * w.scale.y;
  return [w.position.x + c * x - s * y, w.position.y + s * x + c * y];
}
const ohneSchicht = (ort, ebene) => { for (const s of ort.schichten) if (s.ebene === ebene && s.gruppe) s.gruppe.visible = false; };

export const szenen = [
  // ================================================================================================================ M01 (154–156)
  { id: 'M01', von: 154, bis: 156, ut: 'unten', stark: ['Spielzeug', 'Dressrosa', 'Marionetten', 'Doflamingo'], ein: { art: 'wirbel', farbe: 0xd04a4e },
    baue(b) {
      const t154 = satz(154).start, tIns = wort(154, 'Insel'), tSpiel = wort(154, 'Spielzeug.'), tDress = wort(154, 'Dressrosa.'), t155 = satz(155).start, tHaelt = wort(155, 'hält'), tMar = wort(155, 'Marionetten.'), t156 = satz(156).start;
      const ort = legeOrt(b, baueDressrosa, { teil: 'stadt' }), BO = ort.boden, PF = ort.anker.palastfenster;
      const kol = kolosseum(b, 27);
      const ruffy = figur(b, erstelleRuffy19, { x: 100, y: BO - 20, massstab: 0.42, ebene: 66, name: 'ruffy' });
      const dofl = figur(b, erstelleDoflamingo, { x: PF[0] + 40, y: PF[1] - 90, massstab: 0.42, ebene: 66, name: 'dofl' });
      // Passanten mit Gesicht (gehen HINTER Ruffy vorbei) statt der gesichtslosen Ort-Passanten (Ort-Schicht 52 wird ausgeblendet)
      const pass = hintergrundLeute(b, [{ name: 'dorf_b', massstab: 0.36, ebene: 56, seed: 11 }, { name: 'koch_b', massstab: 0.35, ebene: 54, seed: 12 }, { name: 'dorf_a', massstab: 0.36, ebene: 55, seed: 13 }]);
      const soldat = blechsoldat(b, 60), baer = stoffbaer(b, 61);
      // Volk unter dem Palast: drei Bürger mit Gesicht, hängen an Fäden
      const cx = [PF[0] + 300, PF[0] + 520, PF[0] + 740], MSV = 0.34;
      const volk = hintergrundLeute(b, cx.map((x, i) => ({ name: ['dorf_a', 'dorf_b', 'koch_b'][i], x0: x, y: BO + 6, massstab: MSV, ebene: 62, steht: true, seed: i + 3 })));
      const fd = faeden(b, 72, 6);
      const tToy = tIns + 0.15, tWeit = tDress - 0.15, tNah = tWeit + 1.42, tPal = t155 + 0.2;
      return {
        zeichne(t) {
          ort.zeichne(t); ohneSchicht(ort, 52);
          const palast = t >= tPal, weit = t >= tWeit && t < tNah;
          aus(ruffy, !palast); aus(dofl, palast);
          pass.leute.forEach((l) => { l.fig.wurzel.visible = !palast && t < tNah; }); volk.leute.forEach((l) => { l.fig.wurzel.visible = palast; });
          kol.zeichne(t, 700, BO + 760, 1.0, weit);
          const sicht = [];
          if (!palast) {
            const dt = t - t154;
            pass.leute[0].lauf(t, 1080 - 150 * dt, BO + 34, { richtung: -1 }); pass.leute[1].lauf(t, -260 + 165 * dt, BO + 58, { richtung: 1 }); pass.leute[2].lauf(t, 1750 - 120 * dt, BO + 46, { richtung: -1 });
            const toy = t >= tToy && t < tWeit, tt = t - tIns;
            soldat.zeichne(t, 1270 - 70 * tt, BO - 14, 0.62, { flip: true, an: t < tWeit }); baer.zeichne(t, 1560 - 60 * tt, BO - 14, 0.8, { flip: true, an: t < tWeit, wink: weich(t, tSpiel - 0.1, tSpiel + 0.2) });
            if (t < tWeit) { gehen(ruffy, t, { x0: 100, x1: 700, y: BO - 20, t0: t154 - 0.2, t1: tWeit, seed: 3 }); gefuehl(ruffy, 'grinsen'); schauZu(ruffy, [ruffy.wurzel.position.x + 700, BO + 450], 0.9); }
            else { ruhe(ruffy, t, { seed: 3, x: 700, y: BO - 20 }); gefuehl(ruffy, 'lachen'); jubeln(ruffy, t, weich(t, tWeit, tWeit + 0.3), { seed: 2 }); }
            ruffy.zustand.hut = true;
            fd.gruppe.visible = false;
            kamera(b, t, [
              { t: t154 - 0.4, auf: [ruffy], zoom: 1.45 },
              { t: tToy, x: 1290, y: BO + 330, zoom: 1.4, fahrt: [-90, 0] },                              // „Spielzeug“: Blechsoldat und Stoffbär groß
              { t: tWeit, x: 1010, y: BO + 800, zoom: 0.8, fahrt: [0, 70] },                               // „Dressrosa“: Kolosseum, rote Blumen
              { t: tNah, punch: ruffy, zoom: 1.9, tiefer: 0.6 },
            ]);
            fertig(ruffy); sicht.push(ruffy); void toy;
          } else {
            soldat.zeichne(t, 0, 0, 1, { an: false }); baer.zeichne(t, 0, 0, 1, { an: false });
            ruhe(dofl, t, { seed: 2, x: PF[0] + 40, y: PF[1] - 90 }); mitGewicht(dofl, 1, () => dofl.pose('sitzen_thron')); dofl.zustand.thron = 1;
            const fk = weich(t, tHaelt - 0.25, tHaelt + 0.15); dofl.zustand.faeden = fk; gefuehl(dofl, t < t156 ? 'standard' : 'lachen');
            // Marionetten: Bürger zucken an den Fäden (ruckartig, in Stufen)
            const ziele = [];
            volk.leute.forEach((l, i) => { const st = Math.floor(t * 3.2 + i * 0.7), zk = Math.sin(st * 2.4 + i * 1.9), u = (t * 3.2 + i * 0.7) % 1, sw = zk * (1 - 0.5 * u);
              l.steh(t, cx[i], BO + 6 + fk * 16 * Math.abs(zk) * (1 - u), { pose: 'jubeln', staerke: fk * (0.5 + 0.3 * sw), blick: [0, 0.3] });
              l.fig.wurzel.rotation.z = 0.1 * fk * sw;
              ziele.push(knochenWelt(l.fig, 'hand_L'), knochenWelt(l.fig, 'hand_R')); });
            const hp = handPunkt(dofl, 'R'), hl = handPunkt(dofl, 'L');
            fd.zeichne(t, [hp, hp, hl, hp, hl, hl], ziele, fk);
            fertig(dofl); sicht.push(dofl);
            kamera(b, t, [
              { t: tPal, auf: [dofl], zoom: 1.2 },
              { t: tHaelt - 0.1, x: cx[1] + 30, y: BO + 215, zoom: 1.45, fahrt: [20, 0] },
              { t: tMar - 0.1, x: cx[1], y: BO + 430, zoom: 2.4 },
              { t: t156 - 0.05, punch: dofl, zoom: 2.0, tiefer: 0.5 },
            ]);
          }
          messe(b, 'M01', t, sicht); autoUt(b, sicht);
        },
      };
    } },

  // ================================================================================================================ M02 (157)
  { id: 'M02', von: 157, bis: 157, ut: 'unten', stark: ['Arena', 'Frucht', 'Ace'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const t0 = satz(157).start, tArena = wort(157, 'Arena'), tFrucht = wort(157, 'Frucht.'), tDie = wort(157, 'Die'), tAce = wort(157, 'Ace.');
      const arena = legeOrt(b, baueDressrosa, { teil: 'arena' }), BO = arena.boden, PO = arena.anker.podest;
      // Zuschauer mit Gesicht auf dem untersten Rang (hinter der Mauerkante, Ebene 29 = unter der Mauer)
      const zus = hintergrundLeute(b, Array.from({ length: 9 }, (_, i) => ({ name: ['dorf_a', 'dorf_b', 'koch_b', 'koch_a'][i % 4], x0: -560 + i * 190, y: 830, massstab: 0.3, ebene: 29, steht: true, pose: 'jubeln', seed: 20 + i })));
      const ruffy = figur(b, erstelleRuffy19, { x: -210, y: BO - 20, massstab: 0.44, ebene: 66, name: 'ruffy' });
      const bart = falscherBart(b, 68);
      const frucht = ding(b, erstelleFeuerfrucht, { massstab: 0.5, ebene: 62, punkt: 'mitte' });
      const ace = flamme(b, 60);
      const FX = PO[0], FY = PO[1] + 70;
      return {
        zeichne(t) {
          arena.zeichne(t); zus.zeichne(t);
          zus.leute.forEach((l, i) => { l.fig.wurzel.position.y = 830 + 22 * Math.abs(Math.sin(t * 6.5 + i * 1.3)); });
          frucht.halter.position.set(FX, FY + 8 * Math.sin(t * 3), 0); frucht.halter.rotation.z = 0.06 * Math.sin(t * 2);
          ace.zeichne(t, FX, FY + 60, 1.5, weich(t, tAce - 0.15, tAce + 0.3));
          // Ruffy (verkleidet mit falschem Bart) steht im Ring, schaut zur Frucht hoch, ballt die Faust
          ruhe(ruffy, t, { seed: 4, x: -210, y: BO - 20 }); ruffy.zustand.hut = true; gefuehl(ruffy, t < tDie ? 'neutral' : 'wut'); ruffy.zustand.dreh = -0.35; schauZu(ruffy, [FX, FY], 0.9);
          const fa = weich(t, tFrucht + 0.4, tDie + 0.25), sp = punktWelt(ruffy, 'oberarm_L');
          if (fa > 0) { greifen(ruffy, 'L', [sp[0] + 70, sp[1] - 40 + 12 * Math.sin(t * 23) * fa * 0.3], fa, { hand: 'faust' }); ruffy.zustand.arm.L = 'vor'; ruffy.zustand.hand.L = 'faust'; }
          fertig(ruffy); bartAn(bart, ruffy);
          kamera(b, t, [
            { t: t0 - 0.4, x: 250, y: BO + 640, zoom: 0.78, fahrt: [60, 30] },                             // Arena weit: volle Ränge, Ruffy im Ring, Podest
            { t: tArena + 0.3, x: FX + 40, y: FY + 60, zoom: 1.45, fahrt: [0, -30] },                     // Podest mit Frucht
            { t: tFrucht - 0.08, x: FX, y: FY - 95, zoom: 2.5 },                                          // Punch-in Frucht (liegt über dem Untertitel-Band)
            { t: tDie + 0.05, punch: ruffy, zoom: 1.9, tiefer: 0.9 },                                     // Ruffy: geballte Faust
            { t: tAce - 0.14, x: FX, y: FY + 250, zoom: 1.15, fahrt: [0, 40] },                           // Flamme mit Aces Umriss über der Frucht
          ]);
          messe(b, 'M02', t, [ruffy]); autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ M03 (158–160)
  { id: 'M03', von: 158, bis: 160, ut: 'unten', stark: ['Zylinder', 'Brandnarbe', 'Sabo', 'Leben', 'Danke'], ein: { art: 'vordergrund', sorte: 'mantel', richtung: 'rechts' },
    baue(b) {
      const t158 = satz(158).start, tHaelt = wort(158, 'hält'), tMann = wort(158, 'Mann'), tZyl = wort(158, 'Zylinder'), tFest = wort(158, 'fest.'), tLocken = wort(158, 'Locken,'), tNarbe = wort(158, 'Brandnarbe'), t159 = satz(159).start, tBruder = wort(159, 'Bruder'), tEr = wort(159, 'Er'), tLeben = wort(159, 'Leben.'), t160 = satz(160).start, tNoch = wort(160, 'noch'), tEnd = satz(161).start;
      const ort = legeOrt(b, baueDressrosa, { teil: 'gang' }), BO = ort.boden;
      const RX = 430, SX = RX + 290, MR = 0.46, MS = 0.45;
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO - 20, massstab: MR, ebene: 66, name: 'ruffy' });
      const sabo = figur(b, erstelleSabo, { x: SX, y: BO - 20, massstab: MS, ebene: 68, name: 'sabo' });
      const gRuffy = geist(b, erstelleRuffy19, { teile: 'kopf', ebene: 70, x: RX, y: BO - 20, massstab: MR, name: 'ruffy_kopf' });
      const gSabo = geist(b, erstelleSabo, { teile: 'arme', ebene: 72, x: SX, y: BO - 20, massstab: MS, name: 'sabo_arme' });
      const Z160 = zitat(160), tr = traenenTropfen(b, ruffy, { n: 8, ebene: 73 });
      const bart = falscherBart(b, 71);
      // Erinnerung: drei Sake-Schalen auf dem Baumstumpf
      const kuB = kulisse(b, 'dunkel'), stumpf = baumstumpf(b, 39), becher = gruppe(b, 40);
      for (let i = 0; i < 3; i++) { const x = 540 + (i - 1) * 230, y = 800 + (i === 1 ? -26 : 14); const o = gruppe(b, 40); becher.add(o);
        o.add(form(b.stil, ellipse(x, y + 6, 78, 15, 0, 20), 0x5a0e0a, { kontur: 2, ordnung: 0 })); o.add(form(b.stil, [[x - 46, y], [x + 46, y], [x + 100, y + 120], [x - 100, y + 120]], 0xc8281e, { kontur: 3, ordnung: 1 })); o.add(form(b.stil, ellipse(x, y + 120, 100, 22, 0, 24), 0x8a1812, { kontur: 3, ordnung: 2 })); o.add(form(b.stil, ellipse(x, y + 120, 80, 15, 0, 24), 0xf0d8a0, { kontur: 0, ordnung: 3 })); }
      becher.visible = false;
      const tC1 = t158 + 0.36, tC2 = tZyl - 0.05, tC3 = tFest - 0.06, tC4 = tLocken - 0.1, tC5 = tNarbe - 0.1, tC6 = tNarbe + 1.2;
      const tRip = t159 + 0.22, tC7 = t159 - 0.06, tCup = tBruder + 0.2, tCup1 = tEr - 0.15, tHug = tLeben + 0.1, tC10 = tNoch - 0.3, tC11 = satz(160).ende - 0.05;
      return {
        zeichne(t) {
          const cup = t >= tCup && t < tCup1;
          zeigeOrt(ort, !cup); kuB.zeige(cup); becher.visible = cup; stumpf.visible = cup; aus(ruffy, !cup); aus(sabo, !cup);
          if (cup) { ort.zeichne(t); kuB.zeichne(t); bart.visible = false; tr.zeichne(t, 0); gleiche(gRuffy, ruffy, false); gleiche(gSabo, sabo, false);
            stumpf.position.set(540, 800, 0); stumpf.scale.setScalar(1);
            kamera(b, t, [{ t: tCup - 0.01, x: 540, y: 1000, zoom: 1.0, fahrt: [0, -50] }]); messe(b, 'M03', t, []); autoUt(b, []); return; }
          ort.zeichne(t);
          const hug = weich(t, tHug, tHug + 0.45), halt = weich(t, tHaelt - 0.12, tHaelt + 0.06) * (1 - weich(t, tC6 - 0.3, tC6 + 0.1));
          // ---------- Ruffy: wird am Arm festgehalten, dreht sich um, erkennt Sabo, reißt den Bart ab, weint, fällt ihm um den Hals
          const rx = RX + 40 * hug;
          ruhe(ruffy, t, { seed: 4, x: rx, y: BO - 20 }); ruffy.zustand.hut = true;
          gefuehl(ruffy, t < tHaelt + 0.05 ? 'neutral' : t < tC6 ? 'schreck' : t < tRip ? 'neutral' : t < tEr ? 'schreck' : 'traurig');
          erschrecken(ruffy, t, tHaelt + 0.04, { von: [SX, BO + 600], staerke: 0.8, dauer: 0.8, rest: 0.15 });
          ruffy.zustand.dreh = 0.4 * weich(t, tHaelt, tHaelt + 0.3) * (1 - hug);
          schauZu(ruffy, kopfPunkt(sabo), weich(t, tHaelt, tHaelt + 0.25));
          if (halt > 0) { const sp = punktWelt(ruffy, 'oberarm_L'); greifen(ruffy, 'L', [sp[0] + 84, sp[1] - 168], halt, { hand: 'locker' }); ruffy.zustand.arm.L = 'vor'; }
          // Bart: Hand ans Kinn, reißt ihn herunter
          const zieh = weich(t, tC7 + 0.05, tRip), ab = weich(t, tRip, tRip + 0.3);
          if (t >= tC7 && t < tCup) { const k = kopfPunkt(ruffy), M = masse(ruffy), sc = ruffy.wurzel.scale.x;
            greifen(ruffy, 'R', [k[0] - 20 - 150 * ab, k[1] - M.kopfH * sc * (0.45 + 0.9 * ab)], zieh, { hand: 'faust' }); ruffy.zustand.arm.R = 'vor'; }
          if (t >= tEr - 0.2) weinen(ruffy, t, weich(t, tEr - 0.2, tLeben));
          // ---------- Sabo
          if (t < tC1) gehen(sabo, t, { x0: SX + 190, x1: SX, y: BO - 20, t0: t158 - 0.75, t1: tHaelt - 0.02, seed: 6 }); else ruhe(sabo, t, { seed: 6, x: SX, y: BO - 20 });
          gefuehl(sabo, t < tC6 ? 'ernst' : t < tHug ? 'standard' : 'laecheln_traenen'); schauZu(sabo, kopfPunkt(ruffy), 0.9);
          sabo.knochen.kopf.rotation.z += -0.16 * (1 - weich(t, tC3, tC4 + 0.4)) + 0.12 * hug;                    // Kopf gesenkt (Zylinder), dann hebt er ihn
          if (halt > 0) { const w = punktWelt(ruffy, 'hand_L'), e = punktWelt(ruffy, 'unterarm_L'); greifen(sabo, 'R', [w[0] + 0.2 * (e[0] - w[0]), w[1] + 0.2 * (e[1] - w[1])], halt, { hand: 'faust' }); sabo.zustand.arm.R = 'vor'; sabo.zustand.hand.R = 'faust'; }
          // ---------- Umarmung: Ruffy lehnt sich an Sabos Schulter, Arme um ihn; Sabo legt die Hand auf seinen Kopf, Arm um seine Schultern
          if (hug > 0.02) {
            const zucken = Math.sin(t * 11) * (0.5 + 0.5 * Math.sin(t * 2.3)) * hug, Mr = masse(ruffy), Kr = ruffy.knochen;
            haltFuesse(ruffy, () => { Kr.becken.position.y -= (80 + 8 * zucken) * Mr.f * hug; Kr.bauch.rotation.z -= 0.1 * hug; Kr.brust.rotation.z -= 0.12 * hug; });
            kippe(ruffy, -0.07 * hug, [0, 0]);
            greifen(ruffy, 'L', [SX + 78, BO + 590 + 4 * zucken], hug, { hand: 'faust' }); greifen(ruffy, 'R', [SX - 40, BO + 470], hug, { hand: 'faust' }); ruffy.zustand.arm.L = 'vor'; ruffy.zustand.arm.R = 'vor';
            const rk0 = kopfPunkt(ruffy), sc = ruffy.wurzel.scale.x, schu = punktWelt(ruffy, 'oberarm_L');
            greifen(sabo, 'L', [rk0[0] + 10, rk0[1] + Mr.kopfH * sc * 0.5 + 5 * Math.sin(t * 2.6)], hug, { hand: 'offen' }); sabo.zustand.arm.L = 'vor'; sabo.zustand.hand.L = 'offen';
            greifen(sabo, 'R', [schu[0] - 6, schu[1] - 24], hug, { hand: 'offen' }); sabo.zustand.arm.R = 'vor'; sabo.zustand.hand.R = 'offen';
          }
          if (t >= t160 && Z160) sprechen(sabo, t, Z160.woerter, { geste: false });
          const rk = kopfPunkt(ruffy), sk = kopfPunkt(sabo);
          fertig(ruffy); fertig(sabo);
          gleiche(gRuffy, ruffy, hug > 0.3); if (gRuffy.wurzel.visible) fertig(gRuffy);
          gleiche(gSabo, sabo, hug > 0.3); if (gSabo.wurzel.visible) fertig(gSabo);
          // falscher Bart: sitzt am Kinn, wird bei „Dein“ abgerissen und bleibt in der Faust
          if (t < tRip) bartAn(bart, ruffy); else if (t < tCup) { const hp = handPunkt(ruffy, 'R'); bartAn(bart, ruffy); bart.position.set(hp[0], hp[1] + 10, 0); bart.rotation.z = -0.5 * ab; } else bart.visible = false;
          tr.zeichne(t, weich(t, tEr, tLeben + 0.3));
          const wp = punktWelt(ruffy, 'hand_L'), mx = (rk[0] + sk[0]) / 2, my = (rk[1] + sk[1]) / 2;
          kamera(b, t, [
            { t: t158 - 0.4, auf: [ruffy, sabo], zoom: 1.3 },                                              // Sabos Hand packt Ruffys Arm
            { t: tC1, x: wp[0] + 10, y: wp[1] - 120, zoom: 3.2 },                                        // Punch-in: Handschuh umschließt den Unterarm
            { t: tC2, punch: [sk[0] + 84, sk[1] + 70], zoom: 2.5 },                                             // Zylinder, Kopf gesenkt
            { t: tC3, auf: [ruffy, sabo], zoom: 1.25 },                                                    // Ruffy dreht sich um
            { t: tC4, punch: [mx, my + 10], zoom: 1.7 },                                                  // blonde Locken: beide Köpfe, Sabo hebt den Kopf
            { t: tC5, punch: [sk[0] + 84, sk[1] - 10], zoom: 2.5 },                                        // Brandnarbe über dem Auge
            { t: tC6, auf: [ruffy, sabo], zoom: 1.3, fahrt: [-20, 0] },                                    // Reaktion statt Stillstand: Sabo lässt los, lächelt
            { t: tC7, punch: [rk[0] - 80, rk[1] - 70], zoom: 2.2 },                                              // Ruffy reißt den Bart ab
            { t: tCup1, punch: [rk[0] - 80, rk[1] - 30], zoom: 2.2 },                                            // Tränen
            { t: tHug, auf: [ruffy, sabo], zoom: 1.35 },                                                   // fällt ihm um den Hals
            { t: tC10, punch: [mx + 20, my - 40], zoom: 1.9 },                                             // Sabo spricht, Gesicht frei
            { t: tC11, auf: [ruffy, sabo], zoom: 1.2, fahrt: [0, 30] },
          ]);
          messe(b, 'M03', t, [ruffy, sabo]); autoUt(b, [ruffy, sabo]);
          void tEnd; void tMann; void mx;
        },
      };
    } },

  // ================================================================================================================ M04 (161)
  { id: 'M04', von: 161, bis: 161, ut: 'unten', stark: ['Frucht', 'Feuer'], ein: { art: 'iris' },
    baue(b) {
      const t0 = satz(161).start, tFr = wort(161, 'Frucht.'), tEr2 = wort(161, 'Er', 2), tFeuer = wort(161, 'Feuer.'), tEnd = satz(162).start;
      const ort = legeOrt(b, baueDressrosa, { teil: 'arena' }), BO = ort.boden;
      const sabo = figur(b, erstelleSabo, { x: 620, y: BO - 20, massstab: 0.46, ebene: 64, name: 'sabo' });
      const frucht = ding(b, erstelleFeuerfrucht, { massstab: 0.4, ebene: 65, punkt: 'mitte' });
      const ace = flamme(b, 58), ri = risse(b, 56, 8), brk = brocken(b, { n: 16, t0: tFeuer, x: 700, y: BO + 40, breite: 380, hoch: 520, farbe: [0xe6dcc8, 0xd8cab0], groesse: 24, seed: 9, boden: BO - 10 }), staub = wolke(b, 70, 8, 0xe0d4bc);
      const zus = hintergrundLeute(b, Array.from({ length: 9 }, (_, i) => ({ name: ['dorf_b', 'koch_b', 'dorf_a', 'koch_a'][i % 4], x0: -420 + i * 190, y: 830, massstab: 0.3, ebene: 29, steht: true, pose: 'jubeln', seed: 40 + i })));
      const tBiss = tFr + 0.25, tWeg = tEr2 - 0.08;
      return {
        zeichne(t) {
          ort.zeichne(t); zus.zeichne(t); zus.leute.forEach((l, i) => { l.fig.wurzel.position.y = 830 + 22 * Math.abs(Math.sin(t * 6.5 + i * 1.3)); });
          ruhe(sabo, t, { seed: 6, x: 620, y: BO - 20 }); gefuehl(sabo, t < tWeg ? 'ernst' : 'wut');
          // hebt die Frucht vor die Brust, dann an den Mund und beißt hinein
          const k = kopfPunkt(sabo), M = masse(sabo), sc = sabo.wurzel.scale.x, mund = [k[0] + 4, k[1] - M.kopfH * sc * 0.52], hoch = weich(t, tFr - 0.25, tBiss - 0.05);
          if (t < tWeg) { greifen(sabo, 'L', [mische(620 + 70, mund[0] + 26, hoch), mische(BO + 520, mund[1] - 30, hoch)], weich(t, t0 - 0.3, t0 + 0.1), { hand: 'faust' }); sabo.zustand.arm.L = 'vor';
            sabo.zustand.mundAuf = weich(t, tBiss - 0.22, tBiss - 0.06) * (1 - 0.7 * weich(t, tBiss, tBiss + 0.08)) + 0.25 * Math.max(0, Math.sin((t - tBiss) * 16)) * (t > tBiss ? 1 : 0); }
          frucht.halter.visible = t < tWeg; halten(sabo, 'L', frucht.halter, { winkel: 0 });
          sabo.zustand.feuerHand = 'R'; sabo.zustand.feuer = weich(t, tEr2, tFeuer - 0.1); sabo.zustand.flammenT = t;
          if (t >= tWeg) { const sp = punktWelt(sabo, 'oberarm_R'), fa = weich(t, tWeg, tEr2 + 0.3) * (1 - weich(t, tFeuer - 0.3, tFeuer - 0.12)); if (fa > 0) { greifen(sabo, 'R', [sp[0] - 60, sp[1] - 30], fa, { hand: 'faust' }); sabo.zustand.arm.R = 'vor'; }
            const sl = Math.min(1, weich(t, tFeuer - 0.25, tFeuer + 0.02)); if (sl > 0) { greifen(sabo, 'R', [mische(sp[0] - 60, 800, sl), mische(sp[1] - 30, BO + 250, sl)], sl, { hand: 'faust' }); sabo.zustand.arm.R = 'vor'; sabo.knochen.brust.rotation.z -= 0.14 * sl; } }
          ace.zeichne(t, 900, BO + 20, 1.9, weich(t, tFeuer - 0.05, tFeuer + 0.4)); ri.zeichne(t, tFeuer + 0.02, 860, BO + 4, 2.3);
          brk.zeichne(t); staub.zeichne(t, tFeuer, [800, BO + 40], { radius: 240, dauer: 0.9, hoch: 40 });
          kamera(b, t, [
            { t: t0 - 0.4, auf: [sabo], zoom: 1.35 },
            { t: tFr - 0.05, punch: sabo, zoom: 1.9, tiefer: 0.75 },                                       // Biss in die Frucht (Kopf mit Zylinder ganz im Bild)
            { t: tWeg, auf: [sabo], zoom: 1.3 },                                                           // Faust brennt
            { t: tFeuer - 0.2, x: 760, y: BO + 560, zoom: 1.02, fahrt: [40, 30] },                         // Schlag in den Boden, Feuersäule mit Aces Umriss
          ]);
          fertig(sabo); messe(b, 'M04', t, [sabo]); autoUt(b, [sabo]);
          void tEnd;
        },
      };
    } },

  // ================================================================================================================ M05 (162–163)
  { id: 'M05', von: 162, bis: 163, ut: 'unten', stark: ['Doflamingo', 'kämpfst', 'Tattoos', 'Law'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const t162 = satz(162).start, tDofl = wort(162, 'Doflamingo.'), t163 = satz(163).start, tKaempf = wort(163, 'kämpfst'), tNeben = wort(163, 'Neben'), tMit = wort(163, 'mit'), tLaw = wort(163, 'Law.'), tEnd = satz(164).start;
      const ort = legeOrt(b, baueDressrosa, { teil: 'dach' }), BO = ort.boden;
      const ruffy = figur(b, erstelleRuffy19, { x: 300, y: BO - 20, massstab: 0.45, ebene: 66, name: 'ruffy' });
      const dofl = figur(b, erstelleDoflamingo, { x: 1000, y: BO - 20, massstab: 0.42, ebene: 64, name: 'dofl' });
      const law = figur(b, erstelleLaw, { x: -400, y: BO - 20, massstab: 0.42, ebene: 62, name: 'law' });
      const fd = faeden(b, 72, 4), bl = blitze(b, 76, 5), tf = treffer(b, 75);
      const tLand = t162 + 0.35, tHit = tKaempf + 0.34, LX = 130;
      return {
        zeichne(t) {
          ort.zeichne(t);
          const fall = 1 - ease(anteil(t, t162 - 0.5, tLand)), duck = Math.sin(Math.PI * anteil(t, tLand, tLand + 0.4));
          ruhe(ruffy, t, { seed: 4, x: 540 - 40 * weich(t, tKaempf, tKaempf + 0.5), y: BO - 20 + 1400 * fall }); gefuehl(ruffy, t < t163 ? 'ernst' : 'wut');
          ruffy.zustand.hut = true; void duck;
          if (t >= t163) { gummiArm(ruffy, t, { seite: 'R', ziel: [960, BO + 560], t0: tKaempf - 0.1, t1: tKaempf + 0.75, halte: 0.3 }); gummiArm(ruffy, t, { seite: 'L', ziel: [980, BO + 500], t0: tNeben - 0.1, t1: tNeben + 0.5, halte: 0.2 }); }
          schauZu(ruffy, kopfPunkt(dofl), 0.9);
          const rueck = weich(t, tHit, tHit + 0.12) * (1 - weich(t, tHit + 0.3, tHit + 0.7));
          ruhe(dofl, t, { seed: 2, x: 1000 + 20 * Math.sin(t * 1.3) + 46 * rueck, y: BO - 20 }); mitGewicht(dofl, 1, () => dofl.pose('faeden'));
          dofl.zustand.faeden = weich(t, tDofl - 0.2, tDofl + 0.4); dofl.knochen.brust.rotation.z -= 0.1 * rueck;
          const wurf = weich(t, tKaempf - 0.15, tKaempf + 0.2); gefuehl(dofl, rueck > 0.3 ? 'wut' : 'lachen'); schauZu(dofl, kopfPunkt(ruffy), 0.9);
          // Law: Schwert zuerst gesenkt, legt es auf die Schulter, dann „Room“
          const zieht = weich(t, tNeben, tNeben + 0.3), room = weich(t, tMit - 0.1, tMit + 0.35);
          if (t < tNeben - 0.3) rennen(law, t, { x0: -420, x1: LX, y: BO - 20, t0: tHit - 0.05, t1: tNeben - 0.3, seed: 5 });
          else { ruhe(law, t, { seed: 5, x: LX, y: BO - 20 }); mitGewicht(law, 1, () => law.pose(room > 0.5 ? 'room' : zieht > 0.5 ? 'schwert_schulter' : 'stehen')); }
          law.zustand.room = weich(t, tMit, tLaw + 0.3);
          gefuehl(law, 'ernst'); schauZu(law, kopfPunkt(dofl), 0.9);
          const hp = handPunkt(dofl, 'R'), rxx = ruffy.wurzel.position.x, lk = kopfPunkt(law);
          fd.zeichne(t, [hp, hp, handPunkt(dofl, 'L'), hp], [[rxx + 110, BO + 330], [rxx - 110, BO + 300], [700, BO + 40], [420, BO + 30]], Math.max(0.15, wurf) * (t > tDofl - 0.4 ? 1 : 0));
          bl.zeichne(t, tHit, [900, BO + 540], { breit: 300, hoch: 260, dauer: 0.6 }); tf.zeichne(t, tHit, 930, BO + 540, 0.55);
          kamera(b, t, [
            { t: t162 - 0.6, x: 640, y: BO + 620, zoom: 0.8 },                                             // Ruffy landet auf dem Dach, Doflamingo wartet
            { t: tDofl - 0.26, punch: dofl, zoom: 1.9, tiefer: 0.6 },                                     // Doflamingo, Fäden an den Fingern
            { t: t163 - 0.4, auf: [ruffy, dofl] },                                                        // beide stehen sich gegenüber
            { t: tKaempf + 0.3, x: 790, y: BO + 560, zoom: 1.1 },                                         // Treffer
            { t: tNeben - 0.06, auf: [law, ruffy], zoom: 1.3 },                                           // Law neben Ruffy
            { t: tMit - 0.25, punch: [lk[0] - 40, lk[1] - 190], zoom: 2.2 },                              // Tattoos an Brust, Armen und Händen
            { t: tLaw - 0.26, punch: [lk[0] - 40, lk[1] - 20], zoom: 2.25 },
          ]);
          fertig(ruffy); fertig(dofl); fertig(law); messe(b, 'M05', t, [ruffy, dofl, law]); autoUt(b, [ruffy, dofl]);
          void tEnd;
        },
      };
    } },

  // ================================================================================================================ M06 (164–165)
  { id: 'M06', von: 164, bis: 165, ut: 'unten', stark: ['beißt', 'Muskeln', 'Schlag', 'Boden'], ein: { art: 'klinge' },
    baue(b) {
      const t164 = satz(164).start, tBeisst = wort(164, 'beißt'), tPumpt = wort(164, 'pumpst'), tBall = wort(164, 'Ball.'), t165 = satz(165).start, tSchlag = wort(165, 'Schlag'), tDrueckt = wort(165, 'drückt'), tBoden = wort(165, 'Boden.');
      const tOut = satz(166).start, tImp = tBoden - 0.1;
      const dach = legeOrt(b, baueDressrosa, { teil: 'dach' }), BD = dach.boden;
      const stadt = legeOrt(b, baueDressrosa, { teil: 'stadt' }), BS = stadt.boden;
      const ruffy = figur(b, erstelleRuffy19, { x: 540, y: BD - 20, massstab: 0.46, ebene: 66, name: 'ruffy' });
      const g4 = figur(b, erstelleRuffyGear4, { x: 540, y: BD - 20, massstab: 0.4, ebene: 66, name: 'g4', dampf: true });
      const dofl = figur(b, erstelleDoflamingo, { x: 1150, y: BD - 20, massstab: 0.4, ebene: 64, name: 'dofl' });
      const doflF = figur(b, erstelleDoflamingo, { x: 0, y: 0, massstab: 0.36, ebene: 68, name: 'doflF', schatten: false });
      const VX = [1235, 1765], MV = 0.36;                                                          // Bürger stehen HINTER dem Krater (Ebene 60), Doflamingo liegt davor im Krater
      const volk = hintergrundLeute(b, [{ name: 'dorf_a', massstab: MV, ebene: 60, seed: 1 }, { name: 'dorf_b', massstab: MV, ebene: 60, seed: 2 }]);
      const krater = gruppe(b, 52); krater.add(form(b.stil, ellipse(0, 0, 470, 120, 0, 36), 0x8a7a68, { kontur: 3, ordnung: 0 })); krater.add(form(b.stil, ellipse(0, -6, 400, 92, 0, 36), 0x3a2c24, { kontur: 0, ordnung: 1 })); krater.add(form(b.stil, ellipse(0, -14, 290, 62, 0, 30), 0x1c1410, { kontur: 0, ordnung: 2 })); krater.visible = false;
      const ri = risse(b, 56, 9), brk = brocken(b, { n: 28, t0: tImp, x: 1500, y: BS + 30, breite: 520, hoch: 900, farbe: [0xe6dcc8, 0xc8bca4, 0x9a8a78], groesse: 30, seed: 5, boden: BS - 6 }), staub = wolke(b, 70, 12, 0xe0d4bc), dampf = wolke(b, 70, 10, 0xf4f0ee), tf = treffer(b, 75);
      const tNah = tBeisst + 0.3, tPu = tPumpt - 0.05, tSwap = tPu + 0.72, tGr = tBall - 0.14, tWeit = t165 + 0.1, tHitC = tSchlag + 0.25, tHit = tDrueckt + 0.06, tFlug = tHit + 0.5, tKr = tImp - 0.12;
      const flug = (tt) => { const u = anteil(tt, tFlug, tImp); return [mische(250, 1500, u), BS + 60 + 950 * (1 - u)]; };
      const KS = 0.92;
      return {
        zeichne(t) {
          const imDach = t < tFlug, gross = t >= tSwap, sicht = [];
          zeigeOrt(dach, imDach); zeigeOrt(stadt, !imDach);
          if (imDach) dach.zeichne(t); else { stadt.zeichne(t); ohneSchicht(stadt, 52); }
          aus(ruffy, !gross && imDach); aus(g4, gross && imDach); aus(dofl, imDach); aus(doflF, !imDach);
          krater.visible = !imDach && t >= tImp; volk.leute.forEach((l) => { l.fig.wurzel.visible = !imDach && t >= tKr; });
          if (imDach) {
            // ---------- Doflamingo: steht höhnisch, erschrickt vor dem Riesen, wird vom Schlag getroffen und weggedrückt
            const ge = weich(t, tHit - 0.03, tHit + 0.08), schub = ease(anteil(t, tHit, tFlug));
            ruhe(dofl, t, { seed: 2, x: 1150 + 240 * schub, y: BD - 20 + 90 * schub }); mitGewicht(dofl, 1, () => dofl.pose(ge > 0.5 ? 'getroffen' : 'stehen'));
            gefuehl(dofl, gross ? 'wut' : 'lachen'); if (ge > 0.5) { dofl.zustand.mundAuf = 1; dofl.wurzel.rotation.z = -0.25 * schub; } schauZu(dofl, [540, BD + 600], 0.8); fertig(dofl);
            if (!gross) {
              // ---------- Biss: Faust vor den Mund, Mund weit auf, Zähne schlagen zu; dann bläst er, die Hand schwillt an
              ruhe(ruffy, t, { seed: 4, x: 540, y: BD - 20 }); gefuehl(ruffy, 'wut'); ruffy.zustand.hut = true;
              const bis = weich(t, t164 - 0.1, tBeisst - 0.02), k = kopfPunkt(ruffy), M = masse(ruffy), pu = anteil(t, tPu, tSwap);
              const sc0 = 0.46 * 1.04 * (1 + 0.2 * ease(pu) + 0.05 * Math.sin(pu * 14) * pu); ruffy.wurzel.scale.setScalar(sc0);
              const k2 = kopfPunkt(ruffy), mund = [k2[0] - 6, k2[1] - M.kopfH * sc0 * 0.3];
              greifen(ruffy, 'R', [mund[0] + 12, mund[1] - 8], bis, { hand: 'faust' }); ruffy.zustand.arm.R = 'vor'; ruffy.zustand.hand.R = 'faust';
              ruffy.zustand.handGr.R = 1 + 1.7 * ease(pu); ruffy.zustand.handGr.L = 1 + 0.9 * ease(pu);
              ruffy.zustand.mundAuf = weich(t, tBeisst - 0.25, tBeisst - 0.08) * (1 - 0.65 * weich(t, tBeisst, tBeisst + 0.07));
              ruffy.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 30) * weich(t, tBeisst, tBeisst + 0.1) * (1 - pu);
              fertig(ruffy); sicht.push(ruffy); void k;
              dampf.zeichne(t, tSwap - 0.3, [540, BD + 420], { radius: 300, dauer: 0.8, hoch: 160, groesse: 2.2 });
            } else {
              // ---------- Gear 4: springt auf wie ein Ball (federt nach), holt aus, Riesenfaust trifft
              const u = t - tSwap, feder = 1 + 0.26 * Math.exp(-5.5 * u) * Math.cos(17 * u);
              ruhe(g4, t, { seed: 5, x: 540 + 220 * weich(t, tHit - 0.16, tHit), y: BD - 20 + 60 * Math.abs(Math.sin(9 * u)) * Math.exp(-3 * u) }); gefuehl(g4, t < tWeit ? 'grinsen' : 'wut');
              const hol = weich(t, tWeit, tSchlag) * (1 - weich(t, tHit - 0.14, tHit - 0.04)), zu = weich(t, tHit - 0.14, tHit);
              mitGewicht(g4, 1, () => g4.pose(zu > 0.5 ? 'schlag' : hol > 0.5 ? 'ausholen' : 'stehen'));
              if (zu > 0.5) { const dw = dofl.wurzel.position; armZu(g4, 'L', zuFigur(g4, [dw.x - 70, dw.y + 520]), null, 1, { dehnbar: true }); g4.zustand.hand.L = 'faust'; g4.zustand.handGr.L = 2.3; g4.zustand.arm.L = 'vor'; }
              g4.zustand.dampf = 0.5 + 0.5 * Math.exp(-2 * u); g4.zustand.dampfT = t; g4.wurzel.scale.set(0.416 * (2 - feder), 0.416 * feder, 1); fertig(g4); sicht.push(g4);
              dampf.zeichne(t, tSwap - 0.3, [540, BD + 420], { radius: 300, dauer: 0.8, hoch: 160, groesse: 2.2 });
            }
            const dw = dofl.wurzel.position; tf.zeichne(t, tHit, dw.x - 60, dw.y + 540, 0.8);
            kamera(b, t, [
              { t: t164 - 0.4, auf: [ruffy], zoom: 1.5 },
              { t: tNah, punch: ruffy, zoom: 2.3, tiefer: 0.35 },                                           // Biss: Faust am Mund, Hand ganz im Bild
              { t: tPu, punch: ruffy, zoom: 1.7, tiefer: 1.0 },                                             // pumpt auf: Hand und Körper schwellen an
              { t: tSwap, auf: [g4, dofl] },                                                         // Gear 4 federt wie ein Ball
              { t: tGr, punch: g4, zoom: 1.6, tiefer: 0.8 },
              { t: tWeit, auf: [g4, dofl], fahrt: [40, 0] },                                                   // holt aus
              { t: tHitC, x: 1040, y: BD + 600, zoom: 1.0, fahrt: [210, 80] },                               // Treffer: Riesenfaust drückt Doflamingo weg
            ]);
          } else {
            // ---------- Doflamingo fliegt quer durch die Stadt (Arme und Beine rudern) und schlägt in den Boden – Krater, Risse, Staub; Bürger jubeln daneben
            const [px, py] = flug(t);
            // Flug: Körpermitte liegt auf der Flugbahn (ganz im Bild); beim Einschlag sackt er im Krater zusammen und BLEIBT dort liegen (steht nicht wieder auf)
            const lieg = weich(t, tImp - 0.02, tImp + 0.14), steil = weich(t, tKr - 0.1, tImp), zuckt = 1 - 0.9 * lieg;
            ruhe(doflF, t, { seed: 2, x: px, y: py }); mitGewicht(doflF, 1, () => doflF.pose('getroffen'));
            gefuehl(doflF, lieg > 0.5 ? 'schreck' : 'wut'); doflF.zustand.mundAuf = 1 - 0.45 * weich(t, tImp + 0.2, tImp + 0.6);
            { const K = doflF.knochen, w = doflF.wurzel; K.oberarm_L.rotation.z += 0.35 * zuckt * Math.sin(t * 17); K.oberarm_R.rotation.z += 0.35 * zuckt * Math.sin(t * 15 + 1); K.unterschenkel_L.rotation.z += 0.3 * zuckt * Math.sin(t * 13); K.unterschenkel_R.rotation.z += 0.3 * zuckt * Math.sin(t * 16 + 2);
              K.kopf.rotation.z += 0.05 * lieg * Math.sin(t * 2.2);
              w.rotation.z = mische(mische(-1.0 - 0.25 * Math.sin(t * 5), -0.8, steil), -1.58, lieg);
              w.position.set(0, 0, 0); const kp = kopfPunkt(doflF), prall = 26 * Math.sin(Math.PI * anteil(t, tImp + 0.05, tImp + 0.32));
              w.position.set(mische(px, 1445, lieg) - kp[0] / 2, mische(py, BS + 75 + prall, lieg) - kp[1] / 2, 0); }
            fertig(doflF);
            const ku = weich(t, tImp, tImp + 0.18); krater.position.set(1500, BS + 4, 0); krater.scale.set(KS * (0.3 + 0.7 * ku), KS * (0.3 + 0.7 * ku), 1);
            ri.zeichne(t, tImp, 1500, BS + 8, 1.1); brk.zeichne(t); staub.zeichne(t, tImp, [1500, BS + 30], { radius: 300, dauer: 1.3, hoch: 260, groesse: 1.5 });
            if (t >= tKr) volk.leute.forEach((l, i) => { const ju = t >= tImp + 0.3; l.steh(t, VX[i], BS + 40 + (ju ? 26 * Math.abs(Math.sin(t * 8 + i * 1.4)) : 0), { pose: ju ? 'jubeln' : 'erschrocken', blick: [i ? -0.7 : 0.7, -0.2] }); });
            const [ax, ay] = flug(tFlug), [bx, by] = flug(tKr);
            kamera(b, t, [
              { t: tFlug, x: ax, y: ay, zoom: 0.85, fahrt: [bx - ax, by - ay] },               // Flug: Kamera fliegt mit
              { t: tKr, x: 1500, y: BS + 540, zoom: 1.05 },                                                // Einschlag: er bleibt im Krater liegen, Bürger jubeln dahinter
            ]);
          }
          messe(b, 'M06', t, sicht.length ? sicht : [dofl]); autoUt(b, sicht);
          void tOut; void tNah;
        },
      };
    } },
];
