// abschnitt_G.js – Water Seven und die Justizinsel (Sätze 86–101, ruffyleben01, Paket 5). Szenen G01–G09 nach BAUPLAN Abschnitt G.
// Fassung 2 (25.12.): Figuren groß (45–65 % der Bildhöhe), Schnitt alle 1–2,5 s (weit ↔ nah), Lücken zwischen den Sätzen mit Handlung gefüllt (fuell()).
// Alles aus t: Wortzeiten über wort(n, 'Text'); nie feste Sekunden. Orte: wasserstadt, justizinsel, meer. Hilfsbausteine: hilf_GH.js.
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleLysopX } from '/flach2d/figur_lysopx_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleFranky } from '/flach2d/figur_franky_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleMarine, mengeMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleFlyingLamb, erstelleSunny, erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { erstelleStrohhut } from '/flach2d/dinge_plus.js';
import { ding } from './hilf_faeden.js';
import { baue as baueWasser } from '../orte/wasserstadt.js';
import { baue as baueJustiz } from '../orte/justizinsel.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, wortEnde, zitat, weich, anteil, huegel, ease, easeAus, klemme, mische } from '../motor/zeit.js';
import { ruhe, gehen, rennen, gehenVorn, sprechen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, greifen, zeigen, halten, schlag, hinfallen, aufstehen, liegen, erschrecken, jubeln, weinen, mitGewicht, posenFolge, sitzen, knien, winken, gummiArm, tragen } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, autoUt, gruppe, traenenTropfen, stufe } from './hilf_plus.js';
import { funken, staub, flaeche, form, wackeln } from '../motor/effekte2d.js';
import { hammerDing, fackelDing, kugel, steinDing, maskierter, brocken, seezug, stelle, mengeStell, puls, A, P, fuell, schnitte, dingPunkt, wind, bootRumpf, flaggenBrand, schnee, liegeLocker } from './hilf_GH.js';

const BO = 400;
const ortAn = (ort, an) => { for (const s of ort.schichten) s.gruppe.visible = an; };
const zeig = (fig, an) => { fig.wurzel.visible = !!an; return !!an; };
const bogen = (a, b, k, h) => [mische(a[0], b[0], k), mische(a[1], b[1], k) + h * 4 * k * (1 - k)];       // Flugbahn a → b mit Bogenhöhe h
const zittern = (f, t, k = 1) => { f.wurzel.position.x += 2.2 * k * Math.sin(t * 37); };

export const szenen = [
  // ------------------------------------------------------------------------------------------------ G01 (86–87)
  { id: 'G01', von: 86, bis: 87, ut: 'auto', stark: ['Nachricht', 'retten', 'verliert', 'geht'], ein: { art: 'vordergrund', sorte: 'wolke', richtung: 'runter' },
    baue(b) {
      const dock = legeOrt(b, baueWasser, { teil: 'dock' }), kap = legeOrt(b, baueWasser, { teil: 'kap' });
      const hammer = hammerDing(b, 61); hammer.scale.setScalar(0.62);
      const werker = figur(b, erstelleHafenpirat, { x: 720, y: BO - 26, massstab: 0.42, ebene: 62, name: 'werker', nr: 1 });
      const lysW = figur(b, erstelleLysopX, { x: 0, y: BO + 6, massstab: 0.4, ebene: 61, name: 'lysopWeg', fassung: 'kampf' });
      const ruffy = figur(b, erstelleRuffy, { x: 1540, y: BO - 40, massstab: 0.42, ebene: 64, name: 'ruffy' });
      const lysop = figur(b, erstelleLysop, { x: 1270, y: BO - 20, massstab: 0.42, ebene: 63, name: 'lysop' });
      const sterne = [0, 1, 2].map(() => kugel(b, 70, 0xf08a2a, 20));
      const t86 = satz(86).start, tL = wort(86, 'Lamb'), tR = wort(86, 'retten'), t87 = satz(87).start;
      const tK = wort(87, 'kämpft'), tV = wort(87, 'verliert'), tG = wort(87, 'geht');
      // Kap (Nacht): Lysop links zielt nach rechts auf Ruffy, der mit Abstand durch die Feuersterne auf ihn zugeht; EIN Schlag; Lysop liegt; er geht allein weg
      const LXN = 680, RX0 = 1330, RX1 = 1040, TF = 0.32, DX = 1085, tWeg = tG - 0.1;
      const ruffyX = (t) => mische(RX0, RX1, weich(t, tK + 0.15, tV - 0.3));
      const wurf = [0, 1, 2].map((i) => tK + 0.2 + i * 0.33);
      const fk = wurf.map((w, i) => funken(b, { x: ruffyX(w + TF) - 60, y: 780, t0: w + TF, anzahl: 10, seed: 3 + i, farbe: 0xffb040, groesse: 26, dauer: 0.5 }));
      const rk = wurf.map((w, i) => staub(b, { x: ruffyX(w + TF) - 40, y: 700, t0: w + TF, anzahl: 5, seed: 9 + i, farbe: 0xa8aab8, groesse: 60, dauer: 0.9, breite: 140 }));
      return { zeichne(t) {
        const nacht = t >= tK - 0.05;
        ortAn(dock, !nacht); ortAn(kap, nacht); (nacht ? kap : dock).zeichne(t);
        // ---- Werftarbeiter: klopft an den Kiel, schüttelt den Kopf, lässt den Hammer sinken
        zeig(werker, !nacht); hammer.visible = !nacht;
        ruhe(werker, t, { seed: 6, x: 720, y: BO - 26 }); werker.zustand.knueppel = 0; gefuehl(werker, t > tL ? 'traurig' : 'ernst');
        const ph = ((t - t86 - 0.25) / 0.55) % 1, schlagK = t > t86 + 0.25 && t < tR ? Math.sin(Math.PI * Math.min(1, ph * 1.15)) : 0, sink = weich(t, tR, tR + 0.4);
        greifen(werker, 'L', [mische(905, 850, sink), mische(930 - 190 * schlagK, 640, sink)], 1); werker.zustand.arm.L = 'vor';
        werker.zustand.dreh = t > tL ? 0.38 * Math.sin((t - tL) * 6.5) * huegel(t, tL, tR + 0.8, 0.3) : 0;
        halten(werker, 'L', hammer, { winkel: 0 });
        // ---- Ruffy
        if (!nacht) {
          ruhe(ruffy, t, { seed: 2, x: 1540, y: BO - 40 });
          gefuehl(ruffy, t < tR - 0.2 ? 'ernst' : t < t87 ? 'schreck' : 'ernst');
          erschrecken(ruffy, t, tR - 0.2, { staerke: 0.6, von: [905, 800] });
          schauZu(ruffy, t < t87 ? kopfPunkt(werker) : kopfPunkt(lysop), 1);
        } else {
          gehen(ruffy, t, { x0: RX0, x1: RX1, t0: tK + 0.15, t1: tV - 0.3, seed: 2, y: BO });
          const still = weich(t, tV + 0.3, tV + 0.5);
          gefuehl(ruffy, t < tV + 0.3 ? 'wut' : 'ernst'); if ('traenen' in ruffy.zustand) ruffy.zustand.traenen = 0;
          schauZu(ruffy, t < tWeg ? kopfPunkt(lysop) : [RX1 - 40, BO + 300], 1);
          schlag(ruffy, t, tV, { seite: 'R', ziel: kopfPunkt(lysop), gummi: true });
          ruffy.zustand.hutHoch = -44 * still; ruffy.zustand.hutWinkel = -0.05 * still;            // Hut tief über die Augen
          wind(ruffy, t, 0.8);
        }
        // ---- Lysop: wirft sich vor das Schiff; nachts schießt er Feuersterne, wird einmal getroffen, liegt, geht
        zeig(lysop, t < tWeg); zeig(lysW, t >= tWeg);
        if (!nacht) {
          rennen(lysop, t, { x0: 1270, x1: DX, t0: t87 + 0.05, t1: t87 + 0.6, seed: 3 });
          gefuehl(lysop, t < t87 ? 'schreck' : 'schrei');
          if (t < t87) { erschrecken(lysop, t, tL + 0.1, { von: [905, 800], rest: 0.4, staerke: 0.6 }); schauZu(lysop, [905, 800], 1); }
          const k = weich(t, t87 + 0.65, t87 + 1.05);
          greifen(lysop, 'L', [DX + 185, 900], k); greifen(lysop, 'R', [DX - 185, 900], k);
          if (k > 0.3) { lysop.zustand.hand.L = 'offen'; lysop.zustand.hand.R = 'offen'; lysop.zustand.arm.L = 'vor'; lysop.zustand.arm.R = 'vor'; }
        } else {
          ruhe(lysop, t, { seed: 3, x: LXN, y: BO });
          if (t < tV + 0.05) {
            gefuehl(lysop, 'wut'); schauZu(lysop, kopfPunkt(ruffy), 1);
            mitGewicht(lysop, 1 - weich(t, tV - 0.12, tV + 0.02), () => lysop.pose('zielen'));
          } else {
            gefuehl(lysop, 'ernst');
            const kf = hinfallen(lysop, t, tV + 0.05, { richtung: -1, dauer: 0.4 }); liegeLocker(lysop, kf, 1);
            if (kf >= 1 && 'lid' in lysop.zustand) lysop.zustand.lid = 0.1;
          }
        }
        // ---- „und geht“: Lysop von hinten, Rucksack auf dem Rücken, humpelt allein nach links weg
        const ug = anteil(t, tWeg, tWeg + 1.6), hump = Math.abs(Math.sin((t - tWeg) * 5.2));
        ruhe(lysW, t, { seed: 13, x: 420 - 170 * ug, y: BO + 6 + 9 * hump });
        mitGewicht(lysW, 1, () => lysW.pose('gehen')); gefuehl(lysW, 'traurig'); lysW.wurzel.rotation.z = 0.035 * Math.sin((t - tWeg) * 5.2);
        // ---- Feuersterne (Flug von Lysops Schleuder zu Ruffy, dann Funken + Rauch am Einschlag)
        sterne.forEach((s, i) => { const u = (t - wurf[i]) / TF, ok = nacht && u > 0 && u < 1; const h = handPunkt(lysop, 'L'); const z = [ruffyX(wurf[i] + TF) - 60, 780]; const p = bogen(h, z, klemme(u), 50); s.setze(p[0], p[1], 1.3, ok); });
        fk.forEach((f) => f.zeichne(t)); rk.forEach((f) => f.zeichne(t));
        // ---- Kamera: Werker nah → Reaktion → Riss → Lysop wirft sich davor → Ruffy nah | Nacht: beide mit Abstand → Ruffy im Funkenregen → Schlag, Lysop liegt → Lysop geht, Ruffy bleibt
        kamera(b, t, schnitte([
          { t: -1, x: 830, y: 730, zoom: 1.3 },
          { t: tL - 0.4, ...A([lysop, ruffy], 1.4) },
          { t: tR - 0.55, x: 800, y: 700, zoom: 1.45 },
          { t: t87, ...A(lysop, 1.4) },
          { t: wort(87, 'nicht'), ...P(ruffy, 2.1, 0.6) },
          { t: tK - 0.05, x: 960, y: 760, zoom: 1.0 },
          { t: tK + 0.75, ...P(ruffy, 1.7, 0.8) },
          { t: tV - 0.25, x: 555, y: 740, zoom: 0.92 },
          { t: tWeg, x: 660, y: 770, zoom: 1.0 },
        ]));
        autoUt(b, [werker, ruffy, lysop, lysW].filter((f) => f.wurzel.visible));
        for (const f of [werker, ruffy, lysop, lysW]) fertig(f);
      } };
    } },
  // ------------------------------------------------------------------------------------------------ G02 (88)
  { id: 'G02', von: 88, bis: 88, ut: 'auto', stark: ['Nacht', 'verschwindet', 'ausgeliefert', 'passiert'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueWasser, { teil: 'gasse' }), DK = 640, FD = 762;
      const robin = figur(b, erstelleRobin, { x: 330, y: DK, massstab: 0.42, ebene: 64, name: 'robin', outfit: 'enies' });
      const cp = [maskierter(b, 62), maskierter(b, 63, { huete: true })];
      const ruffy = figur(b, erstelleRuffy, { x: 1700, y: FD, massstab: 0.16, ebene: 58, name: 'ruffy', schatten: false }); ruffy.wurzel.visible = false;   // Runde 3: der winzige Ruffy auf der fernen Brücke entfällt
      const tr = traenenTropfen(b, robin);
      const t0 = satz(88).start, e88 = satz(88).ende, tV = wort(88, 'verschwindet'), tR = wort(88, 'Robin'), tAus = wort(88, 'ausgeliefert'), tKlick = tAus + 0.55, tD = wort(88, 'damit'), tP = wort(88, 'passiert');
      const RX = 760, fk = funken(b, { x: RX + 150, y: DK + 395, t0: tKlick, anzahl: 6, seed: 4, farbe: 0xdfe8ff, groesse: 16, dauer: 0.35 });
      return { auge: () => b.zuBild(RX + 20, DK + 600), zeichne(t) {
        ort.zeichne(t);
        // Robin geht die Brücke hinauf, bleibt stehen, schaut zum Fenster der Crew zurück, streckt die Handgelenke hin
        gehen(robin, t, { x0: 330, x1: RX, t0: t0 + 0.1, t1: tR + 0.6, seed: 4, y: DK });
        robin.zustand.handschellen = t >= tKlick; wind(robin, t, 0.8);
        gefuehl(robin, t < tR + 0.7 ? 'neutral' : t < tD ? 'ernst' : 'traurig');
        schauZu(robin, t < tR + 0.7 ? [RX + 300, DK + 500] : t < tAus - 0.6 ? [1500, 1050] : t < e88 ? [RX + 400, DK + 360] : [RX + 120, DK + 120], weich(t, tR + 0.7, tR + 1.1));
        const hk = weich(t, tAus - 0.35, tAus + 0.15);
        greifen(robin, 'L', [RX + 175, DK + 400], hk); greifen(robin, 'R', [RX + 125, DK + 390], hk);
        if (hk > 0.3) { robin.zustand.arm.L = 'vor'; robin.zustand.arm.R = 'vor'; }
        const wein = weich(t, tD, tD + 0.7); weinen(robin, t, wein);
        // zwei Maskierte kommen aus der Dunkelheit, legen die Handschellen an und rücken dicht an sie heran
        for (let i = 0; i < 2; i++) {
          const x = mische(mische(1380 + 80 * i, 1040 + 85 * i, weich(t, tV + 0.2, tAus - 0.5)), RX + 235 + 95 * i, weich(t, tP, tP + 0.8));
          cp[i].setze(x, DK, 0.9, t + i, { arm: weich(t, tAus - 0.5, tAus - 0.1), spiegel: 1 });
        }
        fk.zeichne(t);
        // Ruffy sucht weit hinten auf der anderen Brücke
        rennen(ruffy, t, { x0: 1700, x1: 2150, t0: tD - 0.3, t1: tP + 0.9, seed: 7, y: FD });
        gefuehl(ruffy, 'schrei');
        kamera(b, t, schnitte([
          { t: -1, ...A(robin, 1.35) },
          { t: tV + 0.15, x: 1230, y: DK + 330, zoom: 1.25, fahrt: [-160, 0] },
          { t: tR + 0.5, ...P(robin, 2.0, 0.6) },
          { t: tAus - 0.4, x: RX + 170, y: DK + 330, zoom: 1.25 },
          { t: tKlick - 0.2, punch: [RX + 150, DK + 395], zoom: 2.2 },
          { t: tD - 0.05, x: RX + 190, y: DK + 350, zoom: 1.05 },
          { t: tP - 0.15, ...P(robin, 2.1, 0.5) },
          { t: e88 + 0.3, x: RX + 170, y: DK + 330, zoom: 1.3 },
        ]));
        autoUt(b, [robin]);
        fertig(robin); fertig(ruffy); ruffy.wurzel.visible = false; tr.zeichne(t, wein);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ G03 (89–90)
  { id: 'G03', von: 89, bis: 90, ut: 'auto', stark: ['Gerichtshof', 'nie', 'stürmst', 'Crew', 'Haupttür'], ein: { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 1000], dauer: 0.8 },
    baue(b) {
      const t89 = satz(89).start, t90 = satz(90).start, tFloh = wort(89, 'nie'), tGeb = wort(89, 'Gerichtshof'), tSitzt = wort(89, 'Insel'), tFl = wort(89, 'floh');
      const tSt = wort(90, 'stürmst'), tCrew = wort(90, 'Crew'), tTuer = wort(90, 'Haupttür');
      const weit = legeOrt(b, baueJustiz, { teil: 'weit' });
      const dach = legeOrt(b, baueJustiz, { teil: 'dach' });
      const torO = legeOrt(b, baueJustiz, { teil: 'tor', torAuf: [tTuer + 0.1, tTuer + 0.95] });
      const robin = figur(b, erstelleRobin, { x: 1750, y: 640, massstab: 0.42, ebene: 64, name: 'robin', outfit: 'enies', handschellen: true });
      const mWeit = mengeStell(b, mengeMarine, { x: 180, y: 410, massstab: 0.26, anzahl: 40, breite: 1500, tiefe: 4, ebene: 34 });
      const mTor = mengeStell(b, mengeMarine, { x: 560, y: 448, massstab: 0.2, anzahl: 24, breite: 700, tiefe: 3, ebene: 34 });
      // Gitter (fällt herab), Zaun (Latten), Zug
      const gitter = gruppe(b, 57), lat = [];
      for (let i = 0; i < 9; i++) gitter.add(form(b.stil, [[-9, -520], [9, -520], [9, 40], [-9, 40]], 0x3a3c46, { ordnung: i, kontur: 0.8 }));
      gitter.add(form(b.stil, [[-30, 20], [1260, 20], [1260, 50], [-30, 50]], 0x3a3c46, { ordnung: 12, kontur: 0.8 }));
      gitter.visible = false;
      const zaun = gruppe(b, 56), ZX0 = 420, ZX1 = 1020, np = 12;
      for (let i = 0; i < np; i++) { const x = ZX0 + (i + 0.5) * (ZX1 - ZX0) / np, o = form(b.stil, [[-17, 0], [17, 0], [17, 190], [0, 214], [-17, 190]], 0xe6e0d0, { ordnung: i, kontur: 0.8 }); o.position.set(x, 400, 0); zaun.add(o); lat.push({ o, x }); }
      zaun.add(form(b.stil, [[ZX0, 80], [ZX1, 80], [ZX1, 104], [ZX0, 104]], 0xd2cab6, { ordnung: 20, kontur: 0.8 }));
      zaun.add(form(b.stil, [[ZX0, 150], [ZX1, 150], [ZX1, 170], [ZX0, 170]], 0xd2cab6, { ordnung: 21, kontur: 0.8 }));
      const zug = seezug(b, 58, { wagen: 2 }), ZS = 1.6, NV = 320 * 0.95;                              // Endfix: Zug groß (Lok fast mannshoch); NV = alter Nasen-Versatz (Zeiten der Zaunlatten bleiben)
      const tZ0 = tCrew - 0.55, trainNose = (t) => { const d = Math.max(0, t - tZ0); return -1500 + 1700 * Math.min(d, 1.7) + 3400 * Math.max(0, d - 1.7); };   // Nase der Lok in Weltpunkten; nach dem Absprung fährt der Zug ganz aus dem Bild
      const brk = brocken(b, { n: 14, t0: tZ0 + (ZX0 + 100 + 1500) / 3400 * 2.0, x: ZX0 + 160, y: 440, breite: 700, hoch: 800, farbe: [0xe6e0d0, 0xd2cab6], groesse: 30, seed: 5, boden: 392, ebene: 78 });
      const ruffy = figur(b, erstelleRuffy, { x: -100, y: 360, massstab: 0.42, ebene: 66, name: 'ruffy' });
      const crew = [
        figur(b, erstelleZoro, { x: 0, y: 380, massstab: 0.42, ebene: 64, name: 'zoro' }),
        figur(b, erstelleSanji, { x: 0, y: 380, massstab: 0.42, ebene: 63, name: 'sanji' }),
        figur(b, erstelleNami, { x: 0, y: 380, massstab: 0.42, ebene: 65, name: 'nami' }),
        figur(b, erstelleChopper, { x: 0, y: 380, massstab: 0.44, ebene: 62, name: 'chopper' }),
        figur(b, erstelleFranky, { x: 0, y: 380, massstab: 0.36, ebene: 61, name: 'franky' }),
        figur(b, erstelleLysopX, { x: 0, y: 380, massstab: 0.42, ebene: 60, name: 'sogeking', fassung: 'sogeking' }),
      ];
      const off = [1250, 1000, 760, 520, 300, 100];                                                  // Plätze auf dem Zug (Abstand hinter der Nase)
      const dachH = [300, 300, 300, 392, 250, 250];                                                  // Dachhöhe am Platz (Wagen, Wagen, Wagen, Führerhaus, Kessel, Kessel)
      const tJ = tCrew + 0.55, tL = tJ + 0.55, landX = [380, 280, 480, 200, 590, 100];
      const tSprung = tSt + 0.55, tLand = tSt + 1.15, tUm = tLand - 0.05;
      const spuren = staub(b, { x: 700, y: 440, t0: tLand, anzahl: 8, seed: 3, breite: 300, groesse: 70, dauer: 1.1 });
      const bruch = staub(b, { x: 1000, y: 400, t0: tTuer + 0.3, anzahl: 10, seed: 8, breite: 400, groesse: 90, dauer: 1.4 });
      const tuerTeile = brocken(b, { n: 8, t0: tTuer + 0.35, x: 640, y: 700, breite: 500, hoch: 600, farbe: [0x4f6a8a, 0x7a6a50], groesse: 34, seed: 9, boden: 396, ebene: 78 });
      const tRob1 = tSitzt, tHof = tGeb + 0.8, tRob2 = tFl + 0.1;                               // Robin auf dem Turm | Gerichtshof mit Gitter | Robin nah
      return { auge: () => b.zuBild(0, 0), zeichne(t) {
        const p1 = t < t90, beiRobin = p1 && ((t >= tRob1 && t < tHof) || t >= tRob2), imHof = p1 && !beiRobin;
        ortAn(weit, imHof); ortAn(dach, beiRobin); ortAn(torO, !p1); (imHof ? weit : beiRobin ? dach : torO).zeichne(t);
        mWeit.wurzel.visible = imHof; mTor.wurzel.visible = !p1;
        mWeit.zeichne(t, { marsch: 0.0 });
        mTor.zeichne(t, { marsch: 0, umfall: weich(t, tUm, tUm + 0.9), umfallRichtung: 'x', umfallAnteil: 1 });
        // Robin in Ketten am Balkon (Wind im Haar, Blick nach unten)
        zeig(robin, beiRobin); ruhe(robin, t, { seed: 3, x: 1750, y: 640 }); gefuehl(robin, 'traurig'); wind(robin, t, 0.9);
        schauZu(robin, t < tHof ? [900, 300] : [1500, 200], 1);
        // Gitter fällt bei „nie“
        const g = anteil(t, tFloh, tFloh + 0.35); gitter.visible = imHof && t >= tFloh;
        gitter.position.set(300, 0, 0);
        gitter.children.forEach((c, i) => { if (i < 9) c.position.set(60 + i * 140, 400 + 760 * (1 - easeAus(g)), 0); else c.position.set(0, 400 + 760 * (1 - easeAus(g)), 0); });
        // Zaun: Latten verschwinden, sobald die Zugnase sie erreicht
        const nase = trainNose(t) + NV;
        for (const l of lat) l.o.visible = p1 || l.x > nase - 40 || t < tZ0;
        zaun.visible = !p1;
        brk.zeichne(t); spuren.zeichne(t); bruch.zeichne(t); tuerTeile.zeichne(t);
        // Ruffy: läuft herein, springt über den Zaun mitten in die Soldaten
        const uS = anteil(t, tSprung, tLand), hub = Math.sin(uS * Math.PI) * 300;
        if (t < tSprung) rennen(ruffy, t, { x0: -140, x1: 330, t0: t90 + 0.05, t1: tSprung, seed: 2, y: 360 });
        else { ruhe(ruffy, t, { seed: 2, x: mische(330, 690, easeAus(uS)), y: mische(360, 450, uS) + hub }); jubeln(ruffy, t, 1 - weich(t, tLand, tLand + 0.3)); }
        if (t >= tLand) { ruhe(ruffy, t, { seed: 2, x: 690, y: 450 }); }
        // nach der Landung: läuft mit der Crew zum Tor
        if (t >= tL) rennen(ruffy, t, { x0: 690, x1: 640, t0: tTuer - 0.2, t1: tTuer + 0.9, seed: 2, y: 450 });
        gefuehl(ruffy, t < tSprung ? 'wut' : t < tLand + 0.4 ? 'schrei' : 'grinsen');
        // Zug mit Crew
        zug.setze(nase - 330 * ZS, 400, ZS, t, 8, !p1 && t >= tZ0 && nase - 1700 * ZS < 2600);
        crew.forEach((f, i) => {
          const auf = t < tJ, flug = anteil(t, tJ + i * 0.04, tL + i * 0.04), x0 = nase - off[i] * ZS, lx = landX[i];
          const roofY = 400 + dachH[i] * ZS, hock = i === 3 ? 0 : 1;                                     // Füße genau auf dem Dach; alle knien geduckt im Fahrtwind (Chopper steht)
          zeig(f, !p1 && t >= tZ0);
          if (auf) { ruhe(f, t, { seed: 20 + i, x: x0, y: roofY + 5 * Math.abs(Math.sin(t * 9 + i)) }); if (hock) knien(f, 1, { bein: i % 2 ? 'L' : 'R', haende: 'knie' }); wind(f, t, 1); gefuehl(f, 'schrei'); }
          else if (t < tL + i * 0.04) { ruhe(f, t, { seed: 20 + i, x: mische(x0, lx, ease(flug)), y: mische(roofY, 380 + 20 * (i % 3), flug) + Math.sin(flug * Math.PI) * 260 }); if (hock) knien(f, 1 - weich(t, tJ + i * 0.04, tJ + i * 0.04 + 0.15), { bein: i % 2 ? 'L' : 'R', haende: 'knie' }); jubeln(f, t, (i === 3 ? 0.75 : 1) * Math.sin(flug * Math.PI)); gefuehl(f, 'schrei'); }
          else { rennen(f, t, { x0: lx, x1: 560 + (i - 2.5) * 60, t0: tTuer - 0.25 + 0.05 * i, t1: tTuer + 0.9 + 0.05 * i, seed: 30 + i, y: 380 + 22 * Math.abs(i - 2.5) }); gefuehl(f, 'schrei'); }
        });
        ruffy.wurzel.visible = !p1;
        // Kamera: Insel weit (kurz) → Robin am Turm → Gerichtshof, Gitter fällt → Robin nah | Ruffy rennt → Sprung nah → Landung → Zug mit Crew → Tor → Ruffy nah
        kamera(b, t, schnitte([
          { t: -1, x: 1260, y: 1250, zoom: 0.42 },
          { t: tRob1, ...A(robin, 1.4) },
          { t: tHof, x: 330, y: 700, zoom: 1.1, fahrt: [420, 0] },
          { t: tRob2, ...P(robin, 2.0, 0.6) },
          { t: t90, ...A(ruffy, 1.4) },
          { t: tSprung + 0.05, ...P(ruffy, 1.6, 0.9) },
          { t: tLand + 0.3, ...A(ruffy, 1.3) },
          { t: tCrew - 0.1, x: 330, y: 840, zoom: 1.1 },
          { t: tTuer - 0.25, x: 620, y: 720, zoom: 1.15 },
          { t: tTuer + 0.5, ...P(ruffy, 1.7, 0.8) },
        ]));
        autoUt(b, [robin, ruffy, ...crew].filter((f) => f.wurzel.visible));
        fertig(robin); fertig(ruffy); crew.forEach((f) => fertig(f));
      } };
    } },
  // ------------------------------------------------------------------------------------------------ G04 (91–93)
  { id: 'G04', von: 91, bis: 93, ut: 'auto', stark: ['Flagge', 'Sogeking', 'Feuervogel', 'abschießen', 'brennt'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const t92 = satz(92).start, tAb = wort(92, 'abschießen'), tBr = wort(92, 'brennt'), t93 = satz(93).start, e93 = satz(93).ende;
      const tKet = wort(91, 'Ketten'), tTurm = wort(91, 'Turm'), tUeb = wort(91, 'Über'), tDer = wort(91, 'der'), tWelt = wort(93, 'Welt'), tFuer = wort(93, 'Für');
      const ort = legeOrt(b, baueJustiz, { teil: 'dach', flaggeBrand: [tBr - 0.05, tBr + 0.75] });
      const FL = ort.anker?.flagge ?? [2260, 2300];
      const robin = figur(b, erstelleRobin, { x: 1750, y: 640, massstab: 0.42, ebene: 64, name: 'robin', outfit: 'enies', handschellen: true });
      const tr = traenenTropfen(b, robin);
      // Crew in einer Reihe auf der Plattform, gestaffelt in der Tiefe: Ruffy vorn
      const franky = figur(b, erstelleFranky, { x: 85, y: 412, massstab: 0.34, ebene: 60, name: 'franky' });
      const sanji = figur(b, erstelleSanji, { x: 215, y: 402, massstab: 0.38, ebene: 62, name: 'sanji' });
      const zoro = figur(b, erstelleZoro, { x: 345, y: 392, massstab: 0.38, ebene: 63, name: 'zoro' });
      const sogek = figur(b, erstelleLysopX, { x: 480, y: 384, massstab: 0.4, ebene: 65, name: 'sogeking', fassung: 'sogeking' });
      const nami = figur(b, erstelleNami, { x: 605, y: 408, massstab: 0.38, ebene: 61, name: 'nami' });
      const ruffy = figur(b, erstelleRuffy, { x: 730, y: 378, massstab: 0.42, ebene: 67, name: 'ruffy' });
      const chopper = figur(b, erstelleChopper, { x: 850, y: 396, massstab: 0.42, ebene: 64, name: 'chopper' });
      const crew = [franky, sanji, zoro, nami, chopper], alle = [robin, sogek, ruffy, ...crew];
      const platz = new Map(alle.map((f) => [f, [f.wurzel.position.x, f.wurzel.position.y]]));
      const vogel = kugel(b, 70, 0xff7a20, 40, 0xffd060), schweif = [0, 1, 2].map((i) => kugel(b, 69, 0xffa030, 30 - 7 * i, 0xffe08a));
      const fk = funken(b, { x: FL[0], y: FL[1], t0: tBr - 0.05, anzahl: 18, seed: 5, farbe: 0xffa030, groesse: 30, dauer: 1.0 });
      const tS0 = tAb + 0.1, tS1 = tBr - 0.05;
      const brand = flaggenBrand(b, 72, FL);
      return { zeichne(t) {
        ort.zeichne(t);
        // Robin am Balkon: Ketten, Wind; schaut erst nach unten, dann zur brennenden Flagge
        ruhe(robin, t, { seed: 3, x: 1750, y: 640 }); wind(robin, t, 0.9);
        gefuehl(robin, t < tBr ? 'traurig' : t < tFuer ? 'schreck' : 'traurig');
        schauZu(robin, t < tAb ? [900, 500] : t < t93 + 0.9 ? FL : [730, 900], 1);
        erschrecken(robin, t, tBr + 0.05, { von: FL, staerke: 0.7 });
        const wein = weich(t, tFuer, tFuer + 0.8); robin.zustand.traenen = wein > 0.3 ? 1 : 0;
        // sie sinkt auf die Knie, die gefesselten Hände vor dem Mund
        const kn = weich(t, tFuer + 0.1, tFuer + 0.7); knien(robin, kn, { bein: 'R', haende: false });
        if (kn > 0) { const kr = kopfPunkt(robin); greifen(robin, 'L', [kr[0] + 20, kr[1] - 74], kn); greifen(robin, 'R', [kr[0] - 20, kr[1] - 80], kn); if (kn > 0.3) { robin.zustand.arm.L = 'vor'; robin.zustand.arm.R = 'vor'; } }
        // Ruffy hebt nur den Finger zur Flagge
        ruhe(ruffy, t, { seed: 5, x: 730, y: 378 }); gefuehl(ruffy, 'ernst'); wind(ruffy, t, 0.6);
        schauZu(ruffy, t < tAb ? FL : kopfPunkt(robin), 1);
        zeigen(ruffy, 'L', FL, weich(t, t92 + 0.1, t92 + 0.5) * (1 - weich(t, tBr + 0.3, tBr + 0.8)));
        // Sogeking mit der Riesenschleuder: spannt, zielt hoch, schießt bei „abschießen“
        ruhe(sogek, t, { seed: 4, x: 480, y: 384 }); gefuehl(sogek, 'ernst');
        const zk = weich(t, t92 + 0.1, tAb - 0.3) * (1 - weich(t, tBr + 0.2, tBr + 0.7));
        if (zk > 0.02) mitGewicht(sogek, zk, () => sogek.pose('zielen_hoch'));
        if ('kabuto' in sogek.zustand) sogek.zustand.kabuto = zk > 0.3;
        if ('zug' in sogek.zustand) sogek.zustand.zug = t < tS0;
        if (t >= tS0 && t < tS0 + 0.3) sogek.wurzel.position.x -= 14 * Math.sin((t - tS0) / 0.3 * Math.PI);          // Rückstoß
        // Feuervogel mit Schweif
        const ab = handPunkt(sogek, 'L'), vp = (u) => bogen([ab[0] + 60, ab[1] + 120], FL, klemme(u), 380), u = anteil(t, tS0, tS1), fliegt = t > tS0 && t < tS1 + 0.04;
        const vogelP = vp(u); vogel.setze(vogelP[0], vogelP[1], 1.7 + 0.2 * Math.sin(t * 40), fliegt);
        schweif.forEach((s, i) => { const q = vp(u - 0.035 * (i + 1)); s.setze(q[0], q[1], 1.5, fliegt && u > 0.04 * (i + 1)); });
        fk.zeichne(t); brand.zeichne(t, tBr - 0.05);
        // Crew: schaut zur Flagge, zuckt beim Treffer, dann entschlossen
        crew.forEach((f, i) => { const p = platz.get(f); ruhe(f, t, { seed: 40 + i, x: p[0], y: p[1] }); gefuehl(f, t < tBr ? 'ernst' : t < t93 + 0.6 ? 'schreck' : 'ernst'); schauZu(f, t < t93 + 0.8 ? FL : kopfPunkt(robin), 1); erschrecken(f, t, tBr + 0.05 + 0.04 * i, { von: FL, staerke: 0.6 }); });
        posenFolge(zoro, t, [{ t: t93 + 0.9, pose: 'stehen' }, { t: t93 + 1.4, pose: 'verschraenkt', halte: 9 }]); gefuehl(zoro, 'ernst');
        // Kamera: Robin ganz → Ketten nah → Turm → Flagge (Fahrt hoch) → Robin nah | Ruffy zeigt → Sogeking zielt → Feuervogel → Flagge brennt
        //         | Robin erschrickt → Crew-Reihe (Fahrt) → Ruffy nah → Robin mit Tränen
        kamera(b, t, schnitte([
          { t: -1, ...A(robin, 1.4) },
          { t: tKet - 0.1, punch: handPunkt(robin, 'L'), zoom: 2.4 },
          { t: tTurm + 0.1, x: 1760, y: 1150, zoom: 0.8, fahrt: [0, 220] },
          { t: tUeb - 0.1, x: FL[0] - 60, y: FL[1] - 420, zoom: 1.0, fahrt: [0, 400] },
          { t: tDer, x: 480, y: 770, zoom: 1.1 },
          { t: t92, ...A(ruffy, 1.5) },
          { t: tAb - 0.45, ...A(sogek, 1.4) },
          { t: tS0 + 0.03, punch: vogelP, zoom: 1.2 },
          { t: tBr - 0.07, punch: FL, zoom: 1.4 },
          { t: t93, ...P(robin, 2.0, 0.6) },
          { t: tWelt - 0.2, x: 250, y: 720, zoom: 1.5, fahrt: [520, 0] },
          { t: tFuer, ...P(ruffy, 2.1, 0.5) },
          { t: e93 - 0.15, ...A(robin, 1.6) },
        ]));
        autoUt(b, alle);
        for (const f of alle) fertig(f);
        tr.zeichne(t, wein);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ G05 (94–95)
  { id: 'G05', von: 94, bis: 95, ut: 'auto', stark: ['leben', 'mitnehmen', 'Nimm'], ein: { art: 'iris', punkt: () => [540, 700] },
    baue(b) {
      const z94 = zitat(94), z95 = zitat(95), tSag = wort(94, 'Sag'), tLeb = wort(95, 'leben'), tNimm = wort(95, 'Nimm');
      const ort = legeOrt(b, baueJustiz, { teil: 'dach', flaggeBrand: [-10, -9] });
      const ruffy = figur(b, erstelleRuffy, { x: 620, y: 400, massstab: 0.42, ebene: 64, name: 'ruffy' });
      const robin = figur(b, erstelleRobin, { x: 1750, y: 640, massstab: 0.42, ebene: 64, name: 'robin', outfit: 'enies', handschellen: true });
      const tr = traenenTropfen(b, robin), WEIT = { x: 1185, y: 890, zoom: 0.74 };                // beide über den Abgrund hinweg
      return { zeichne(t) {
        ort.zeichne(t);
        ruhe(ruffy, t, { seed: 5, x: 620, y: 400 }); ruhe(robin, t, { seed: 6, x: 1750, y: 640 });
        wind(ruffy, t, 0.9); wind(robin, t, 1.0);
        const rs = t < z94.bis + 0.15, bs = t >= z95.von - 0.15, wein = weich(t, z94.bis - 0.3, z95.von);
        // Ruffy schreit hinüber: Fäuste geballt, Körper gespannt (keine offenen Hände, kein Schulterzucken); danach die Hand am Hut, er grinst
        gefuehl(ruffy, rs ? 'schrei' : t < tLeb + 0.3 ? 'ernst' : 'grinsen');
        mitGewicht(ruffy, rs ? 0.95 : 1 - weich(t, tLeb + 0.25, tLeb + 0.6), () => ruffy.pose('lachen'));
        if (rs) { sprechen(ruffy, t, z94.woerter, { geste: false, staerke: 1.3 }); ruffy.wurzel.position.y += 9 * Math.abs(Math.sin((t - z94.von) * 7)); }
        else mitGewicht(ruffy, weich(t, tLeb + 0.3, tLeb + 0.7), () => ruffy.pose('stolz'));
        ruffy.zustand.hand.L = 'faust'; if (t < tLeb + 0.3) ruffy.zustand.hand.R = 'faust';
        schauZu(ruffy, kopfPunkt(robin), 1);
        // Robin: kniet zitternd, Hände vor dem Mund → steht auf und schreit es heraus (Arme hoch, Ketten) → streckt sich ihm entgegen
        gefuehl(robin, bs ? 'weinen_schrei' : 'traurig'); robin.zustand.traenen = wein > 0.3 ? 1 : 0;
        zittern(robin, t, wein * (bs ? 0.5 : 1));
        const kn = 1 - weich(t, z95.von - 0.55, z95.von - 0.15), ruf = weich(t, z95.von - 0.2, z95.von + 0.1) * (1 - weich(t, tNimm - 0.35, tNimm - 0.05));
        knien(robin, kn, { bein: 'R', haende: false });
        if (kn > 0) { const kr = kopfPunkt(robin); greifen(robin, 'L', [kr[0] + 20, kr[1] - 74], kn); greifen(robin, 'R', [kr[0] - 20, kr[1] - 80], kn); if (kn > 0.3) { robin.zustand.arm.L = 'vor'; robin.zustand.arm.R = 'vor'; } }
        if (ruf > 0) mitGewicht(robin, ruf, () => robin.pose('rufen_weinen'));
        if (bs) { sprechen(robin, t, z95.woerter, { geste: false, staerke: 1.3 }); const k = weich(t, tNimm - 0.2, tNimm + 0.3); greifen(robin, 'L', [1600, 1010], k * 0.8); greifen(robin, 'R', [1570, 1000], k * 0.8); robin.wurzel.position.x -= 30 * k; }
        schauZu(robin, kopfPunkt(ruffy), 1);
        // Totale mit beiden → Ruffy nah → Robin kniet → Robin schreit nah → Ruffy grinst → Totale: sie streckt sich ihm entgegen
        kamera(b, t, schnitte([
          { t: -1, ...WEIT },
          { t: tSag - 0.06, ...P(ruffy, 2.0, 0.6) },
          { t: z94.bis + 0.06, ...A(robin, 1.5) },
          { t: z95.von - 0.1, ...P(robin, 2.0, 0.7) },
          { t: tLeb + 0.4, ...A(ruffy, 1.5) },
          { t: tNimm - 0.1, ...WEIT },
        ]));
        autoUt(b, [ruffy, robin]);
        fertig(ruffy); fertig(robin); tr.zeichne(t, wein);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ G06 (96–97)
  { id: 'G06', von: 96, bis: 97, ut: 'auto', stark: ['eingekesselt', 'Springt'], ein: { art: 'blinzeln' },
    baue(b) {
      const e96 = satz(96).ende, t97 = satz(97).start, tFi = wort(96, 'Finger'), tSt = wort(97, 'Stimme'), tSp = wort(97, 'Springt');
      const ort = legeOrt(b, baueJustiz, { teil: 'bruecke' });
      const lamb = stelle(b, erstelleFlyingLamb, { x: 700, y: -540, massstab: 0.4, ebene: 59, zustand: { geflickt: 1 } });
      const see = gruppe(b, 58); see.add(form(b.stil, [[-1500, 0], [4500, 0], [4500, -2600], [-1500, -2600]], 0x5f95b4, { kontur: 0 })); see.visible = false;   // Endfix: Meer unter und neben der Lamb (ihr eigenes Wasserband endete als schwebende Platte)
      const mL = mengeStell(b, mengeMarine, { x: 215, y: 394, massstab: 0.4, anzahl: 8, breite: 330, tiefe: 2, ebene: 58 });
      const mR = mengeStell(b, mengeMarine, { x: 2290, y: 394, massstab: 0.4, anzahl: 8, breite: 330, tiefe: 2, ebene: 58, seed: 7 });
      const zoro = figur(b, erstelleZoro, { x: 540, y: 388, massstab: 0.4, ebene: 63, name: 'zoro' });
      const sanji = figur(b, erstelleSanji, { x: 660, y: 396, massstab: 0.4, ebene: 62, name: 'sanji' });
      const nami = figur(b, erstelleNami, { x: 775, y: 402, massstab: 0.4, ebene: 61, name: 'nami' });
      const chopper = figur(b, erstelleChopper, { x: 1590, y: 384, massstab: 0.44, ebene: 66, name: 'chopper' });
      const robin = figur(b, erstelleRobin, { x: 1700, y: 402, massstab: 0.4, ebene: 61, name: 'robin', outfit: 'enies' });
      const franky = figur(b, erstelleFranky, { x: 1815, y: 398, massstab: 0.34, ebene: 62, name: 'franky' });
      const lysop = figur(b, erstelleLysopX, { x: 1940, y: 388, massstab: 0.4, ebene: 63, name: 'lysop', fassung: 'sogeking' });
      const hut = ding(b, erstelleStrohhut, { massstab: 0.42, ebene: 69, punkt: 'kopf' });
      const RL = figur(b, erstelleRuffy17x, { x: 1180, y: 372, massstab: 0.42, ebene: 70, name: 'ruffy' });
      const crew = [zoro, sanji, nami, chopper, robin, franky, lysop];
      const platz = new Map(crew.map((f) => [f, [f.wurzel.position.x, f.wurzel.position.y]]));
      // Kanonenkugel in der Pause
      const tKb = e96 + 3.75, KB = [1470, 372];
      const kug = kugel(b, 72, 0x2a2c34, 34, 0x555a66);
      const kfk = funken(b, { x: KB[0], y: KB[1] + 30, t0: tKb, anzahl: 16, seed: 6, farbe: 0xffb040, groesse: 34, dauer: 0.7 });
      const kst = staub(b, { x: KB[0], y: KB[1], t0: tKb, anzahl: 9, seed: 2, breite: 260, groesse: 90, farbe: 0xcfc8bc, dauer: 1.3 });
      const kbr = brocken(b, { n: 9, t0: tKb, x: KB[0], y: KB[1] + 20, breite: 320, hoch: 760, farbe: [0xd8d2c4, 0xb8b0a0], groesse: 26, seed: 4, boden: 362, ebene: 71 });
      return { zeichne(t) {
        ort.zeichne(t);
        const gap = klemme((t - e96) / Math.max(0.5, t97 - e96)), spr = t >= tSp;
        // Marine rückt von beiden Seiten näher und legt an
        mL.wurzel.position.x = 215; mR.wurzel.position.x = 2290;                                      // stehen fest (kein schräges Marschieren), legen nur an
        mL.zeichne(t, { marsch: 0, tempo: 2.2, richtung: 1, zeigen: weich(t, e96 + 0.8, e96 + 1.6) });
        mR.zeichne(t, { marsch: 0, tempo: 2.2, richtung: -1, zeigen: weich(t, e96 + 4.6, e96 + 5.2) });
        // Flying Lamb unten im Wasser (kommt bei „Stimme“)
        lamb.zustand.wiegen = t * 1.4; lamb.zustand.wind = t; lamb.wurzel.position.x = mische(700, 1320, easeAus(anteil(t, tSt - 0.4, tSp))); lamb.wurzel.visible = t >= tSt - 0.45; lamb.aktualisiere();
        see.visible = lamb.wurzel.visible; see.position.set(0, dingPunkt(lamb, 'wasser')[1] - 2, 0);
        // Ruffy liegt erschöpft auf dem Rücken: nur die Finger zucken, die Augen wandern
        const uW = 0, tHol = tSp - 0.55, tTrag = tSp + 0.14, trag = t >= tTrag, ZTX = 1105;          // Endfix: Ruffy gleitet nicht mehr allein – Zoro läuft zu ihm, hebt ihn auf die Arme und springt mit ihm
        ruhe(RL, t, { seed: 5, x: 1180 + 240 * uW, y: 372 + 1250 * uW - 2300 * uW * uW });
        mitGewicht(RL, 1, () => RL.pose('am_boden'));
        gefuehl(RL, spr ? 'schrei' : 'ernst'); RL.zustand.blick = [0.6 * Math.sin(t * 0.9), 0]; RL.zustand.lid = 0.55 + 0.25 * Math.sin(t * 1.3);
        RL.zustand.hand.R = Math.sin(t * 9) > 0.2 && t > tFi - 0.2 && t < e96 + 0.4 ? 'locker' : 'offen';
        RL.wurzel.rotation.z = -1.1 * uW; RL.zustand.hut = false;
        liegeLocker(RL, 0.55 + 0.45 * uW, 0);                                                        // nicht brettgerade: ein Knie angewinkelt, ein Arm über dem Bauch
        const kRL = kopfPunkt(RL); hut.halter.visible = uW <= 0; hut.halter.position.set(kRL[0] - 140, 376, 0); hut.halter.rotation.z = 0.12;
        // Crew: weicht Rücken an Rücken zurück, Zoro zieht die Schwerter, Sanji geht in Stellung; Kugel schlägt ein; Lysop horcht; alle springen
        crew.forEach((f, i) => {
          const p = platz.get(f), eng = 0, tj = tSp + 0.06 * i, uj = anteil(t, tj, tj + 0.85);
          // Sprung: Anlauf zur Kante, dann fallen sie mit rudernden Armen (kein Jubel)
          rennen(f, t, { x0: p[0] + eng, x1: p[0] + eng + 150, t0: tj - 0.05, t1: tj + 0.8, seed: 60 + i, y: p[1] });
          f.wurzel.position.y += 950 * uj - 2100 * uj * uj;
          gefuehl(f, t < e96 ? 'traurig' : spr ? 'schrei' : f === zoro || f === sanji ? 'ernst' : 'schreck');
          schauZu(f, t < e96 + 0.2 ? kopfPunkt(RL) : t < t97 ? [p[0] < 1180 ? 250 : 2330, 700] : [1300, -200], 1);
        });
        if (t < tHol) { posenFolge(zoro, t, [{ t: e96 + 1.5, pose: 'stehen' }, { t: e96 + 2.1, pose: 'griff' }, { t: e96 + 2.7, pose: 'gezogen', halte: 99 }]); gefuehl(zoro, t < e96 ? 'traurig' : 'ernst'); }
        if (!spr) { posenFolge(sanji, t, [{ t: e96 + 2.0, pose: 'stehen' }, { t: e96 + 2.6, pose: 'taschen', halte: 99 }]); gefuehl(sanji, t < e96 ? 'traurig' : 'ernst'); }
        if (t >= tHol) {
          const uz = anteil(t, tTrag + 0.15, tTrag + 1.0);
          if (!trag) rennen(zoro, t, { x0: 540, x1: ZTX, t0: tHol, t1: tSp + 0.05, seed: 60, y: 388 });
          else { rennen(zoro, t, { x0: ZTX, x1: ZTX + 230, t0: tTrag, t1: tTrag + 0.75, seed: 61, y: 384 }); zoro.wurzel.position.y += 950 * uz - 2100 * uz * uz; }
          gefuehl(zoro, 'ernst'); schauZu(zoro, trag ? [1500, -200] : kopfPunkt(RL), 1);
          if (trag) {
            ruhe(RL, t, { seed: 5, x: ZTX, y: 384 }); gefuehl(RL, 'ernst'); RL.zustand.lid = 0.5; RL.zustand.hut = true; RL.wurzel.rotation.z = 0;
            tragen(zoro, RL, { art: 'liegend' }); hut.halter.visible = false;
            for (const X of ['L', 'R']) { const u = zoro.knochen['unterarm_' + X]; u.rotation.z = Math.max(-2.55, Math.min(2.55, u.rotation.z)); }   // innerhalb der Gelenkgrenze bleiben
          }
        }
        weinen(chopper, t, (1 - weich(t, e96, e96 + 0.5)) * 0.8);
        for (const f of [chopper, franky, lysop, robin]) erschrecken(f, t, tKb, { von: KB, staerke: 1 });
        const ohr = weich(t, t97 + 0.1, t97 + 0.5) * (1 - weich(t, tSp - 0.4, tSp - 0.1)), kl = kopfPunkt(lysop);
        greifen(lysop, 'L', [kl[0] + 62, kl[1] + 6], ohr, { hand: 'offen' });
        // Kanonenkugel
        const uk = anteil(t, tKb - 0.5, tKb), kp = bogen([2700, 1300], [KB[0], KB[1] + 20], uk, 260);
        kug.setze(kp[0], kp[1], 1.2, t > tKb - 0.5 && t < tKb); kfk.zeichne(t); kst.zeichne(t); kbr.zeichne(t);
        // Kamera: Ruffy liegt (ganze Breite) → Hand nah → Gesicht | Pause: Marine links legt an → Zoro zieht → Kugel schlägt ein → Marine rechts → Ruffys Augen
        //         | Lysop horcht → Lamb unten → Crew schreit → Sprung → Ruffy fliegt
        kamera(b, t, schnitte([
          { t: -1, x: 1250, y: 690, zoom: 1.4 },
          { t: tFi - 0.07, punch: handPunkt(RL, 'R'), zoom: 3.0 },
          { t: e96 - 0.5, ...P(RL, 2.3, 0) },
        ], fuell(e96, t97, [
          { dt: 0.3, x: 420, y: 700, zoom: 1.1 },
          { dt: 1.7, ...A([zoro, sanji], 1.45) },
          { dt: 3.2, x: 1700, y: 690, zoom: 1.15 },
          { dt: 4.5, x: 2150, y: 700, zoom: 1.15 },
          { dt: 5.5, ...P(RL, 2.3, 0) },
        ]), [
          { t: t97, ...A(lysop, 1.5) },
          { t: tSt, x: 1300, y: -5, zoom: 1.3 },                                // Endfix: enger, damit Unterkante und Ende der Wasserfläche nicht im Bild liegen
          { t: tSp - 0.3, ...A([chopper, robin, franky], 1.3) },
          { t: tSp + 0.14, x: 1400, y: 430, zoom: 0.8 },
          { t: tSp + 0.62, ...P(RL, 1.7, 0) },
        ]));
        wackeln(b, t, tKb, { staerke: 22, dauer: 0.4 });
        autoUt(b, [RL, ...crew]);
        for (const f of [RL, ...crew]) fertig(f);
      } };
    } },
  // ------------------------------------------------------------------------------------------------ G07 (98–99)
  { id: 'G07', von: 98, bis: 99, ut: 'auto', stark: ['leer', 'bricht'], ein: { art: 'reissschwenk', richtung: 'runter' },
    baue(b) {
      const t98 = satz(98).start, e98 = satz(98).ende, t99 = satz(99).start, tBr = wort(99, 'bricht');
      const ort = legeOrt(b, baueMeer, { zeit: 'abend' });
      const LM = 0.5, LY = 330 + 210 * LM;
      const lamb = stelle(b, erstelleFlyingLamb, { x: 300, y: LY, massstab: LM, ebene: 40, zustand: { geflickt: 1 } });
      // Reihenfolge = Landung: Ruffy (Bug), Robin, Franky, Chopper, dann Lysop (am Mast), Nami, Sanji, Zoro
      const defs = [[erstelleRuffy, 'ruffy', null, 0.3], [erstelleRobin, 'robin', 280, 0.3], [erstelleFranky, 'franky', 185, 0.26], [erstelleChopper, 'chopper', 95, 0.32],
        [erstelleLysopX, 'lysop', 5, 0.3], [erstelleNami, 'nami', -100, 0.3], [erstelleSanji, 'sanji', -190, 0.3], [erstelleZoro, 'zoro', -280, 0.3]];
      const crew = defs.map(([e, name, , ms], i) => figur(b, e, { x: 0, y: 600, massstab: ms, ebene: 44 + (i % 3), name, schatten: false, ...(name === 'robin' ? { outfit: 'enies' } : {}), ...(name === 'lysop' ? { fassung: 'sogeking' } : {}) }));
      const [ruffy, , , , lysop] = crew, tr = traenenTropfen(b, lysop);
      const tl = (i) => t98 + 3.1 + i * 0.22 + (i > 3 ? 0.25 : 0);
      const spr = staub(b, { x: 560, y: 320, t0: tBr + 0.1, anzahl: 12, seed: 4, breite: 500, groesse: 70, farbe: 0xe8f4ff, dauer: 1.3 });
      const pl = brocken(b, { n: 10, t0: tBr + 0.1, x: 560, y: 520, breite: 360, hoch: 620, farbe: [0xb07a48, 0x8a5a34], groesse: 26, seed: 6, boden: 318, ebene: 60 });
      return { zeichne(t) {
        ort.zeichne(t);
        const fahrt = ease(anteil(t, t99 - 0.3, tBr + 0.4)), br = weich(t, tBr, tBr + 1.0);
        lamb.zustand.wiegen = t * 1.4; lamb.zustand.wind = t; lamb.zustand.bruch = 0.9 * br;
        lamb.wurzel.position.set(300 + 330 * fahrt, LY, 0); lamb.aktualisiere();
        const D = dingPunkt(lamb, 'deck'), S = dingPunkt(lamb, 'stand'), K = dingPunkt(lamb, 'kopf'), LX = lamb.wurzel.position.x;
        // acht landen nacheinander an Deck (fallen von oben), Lysop umarmt den Mast und heult
        crew.forEach((f, i) => {
          const u = anteil(t, tl(i) - 0.45, tl(i)), da = t > tl(i) - 0.45, o = defs[i][2];
          const px = o == null ? S[0] : D[0] + o, py = (o == null ? S[1] : D[1]) - 80 * br * (i % 2 ? 1 : 0.4);
          zeig(f, da); ruhe(f, t, { seed: 80 + i, x: px, y: py + 900 * (1 - u * u) });
          gefuehl(f, u < 1 ? 'schrei' : t < t99 ? 'schreck' : t < tBr ? 'traurig' : 'schreck');
          if (u < 1) jubeln(f, t, 0.7); else { schauZu(f, t < tBr ? K : [LX - 75, 400], 1); erschrecken(f, t, tBr + 0.05 * i, { von: [LX - 75, 400], staerke: 0.8 }); }
          wind(f, t, 0.8);
        });
        const heul = weich(t, tl(4) + 0.2, tl(4) + 0.7) * (1 - weich(t, tBr, tBr + 0.3));
        weinen(lysop, t, heul); const kL = kopfPunkt(lysop); greifen(lysop, 'L', [kL[0] + 60, kL[1] - 110], heul); greifen(lysop, 'R', [kL[0] - 40, kL[1] - 150], heul);
        gefuehl(ruffy, t < t99 ? 'grinsen' : t < tBr ? 'traurig' : 'schreck');
        spr.zeichne(t); pl.zeichne(t);
        // Kamera: Lamb weit (kurz) → Schafskopf nah → leeres Deck (Fahrt) → Landung rechts → Landung links → Lysop am Mast
        //         | Lamb fährt (kurz) → Ruffy am Bug nah → Riss im Rumpf → Ruffys Gesicht
        kamera(b, t, schnitte([
          { t: -1, x: 360, y: 900, zoom: 1.0, fahrt: [0, -60] },
          { t: wort(98, 'Flying') - 0.05, punch: K, zoom: 1.7 },
          { t: wort(98, 'Sie'), x: D[0] - 150, y: D[1] + 170, zoom: 1.5, fahrt: [300, 0] },
          { t: t98 + 3.05, x: D[0] + 190, y: D[1] + 280, zoom: 1.7 },
          { t: tl(4) - 0.4, x: D[0] - 140, y: D[1] + 270, zoom: 1.9 },
          { t: e98, x: kL[0] + 40, y: kL[1] - 203, zoom: 1.5 },                                             // Endfix: Köpfe über, Choppers Kopf unter dem Untertitel-Band (Mitte) – kein Gesicht verdeckt
          { t: t99, x: LX + 140, y: 760, zoom: 0.95 },                                                 // Endfix: Ruffy am Bug ganz im Bild
          { t: wort(99, 'Mal') - 0.06, x: kopfPunkt(ruffy)[0] + 90, y: kopfPunkt(ruffy)[1] - 150, zoom: 2.0 },   // Endfix: Ruffy am Bug allein im Bild (kein Kopf der Crew halb am Rand, der die Kamera von ihm wegschiebt)
          { t: tBr - 0.25, x: LX - 75, y: 500, zoom: 1.5 },
          { t: tBr + 0.9, ...P(ruffy, 2.6, 0.5) },
        ]));
        autoUt(b, crew.filter((f) => f.wurzel.visible));
        crew.forEach((f) => fertig(f)); tr.zeichne(t, heul);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ G08 (100)
  { id: 'G08', von: 100, bis: 100, ut: 'auto', stark: ['zündest', 'weint'], ein: { art: 'vordergrund', sorte: 'welle', richtung: 'rechts' },
    baue(b) {
      const tZ = wort(100, 'zündest'), tDie = wort(100, 'Die'), tW = wort(100, 'weint');
      const ort = legeOrt(b, baueMeer, { zeit: 'abend' });
      // Runde 3: Lamb und Kamera weit nach links (rechts endet die Welt bei x ≈ 1540), Fackel länger im Bild, Schnee, Lysop bleibt Sogeking
      const LM = 0.36, LX = 1010, lamb = stelle(b, erstelleFlyingLamb, { x: LX, y: 330 + 210 * LM, massstab: LM, ebene: 40, zustand: { geflickt: 1, bruch: 0.45 } });
      const fack = fackelDing(b, 66); fack.gruppe.scale.setScalar(0.62);
      const BY = 292, BX = 290, boot = bootRumpf(b, 72, 980), RX = 620;
      const defs = [[erstelleZoro, -70, 0.36], [erstelleSanji, 40, 0.36], [erstelleNami, 145, 0.36], [erstelleChopper, 245, 0.42], [erstelleFranky, 355, 0.32], [erstelleLysopX, 470, 0.36]];
      const crew = defs.map(([e, x, ms], i) => figur(b, e, { x, y: BY + (i % 2) * 8, massstab: ms, ebene: 62 + (i % 2), name: 'c' + i, schatten: false, ...(e === erstelleLysopX ? { fassung: 'sogeking' } : {}) }));
      const ruffy = figur(b, erstelleRuffy, { x: RX, y: BY, massstab: 0.42, ebene: 67, name: 'ruffy', schatten: false });
      const trs = [crew[2], crew[3], crew[5], ruffy].map((f) => traenenTropfen(b, f));
      const tWurf = wort(100, 'selbst') - 0.05, tDa = tWurf + 0.45, ZIEL = [LX - 60, 600];
      const fk = funken(b, { x: ZIEL[0], y: ZIEL[1] + 30, t0: tDa, anzahl: 24, seed: 2, farbe: 0xffa030, groesse: 28, dauer: 2.0 });
      const flocken = schnee(b, 84, { n: 80, x0: -600, x1: 1650, y0: 200, y1: 1900 });
      return { zeichne(t) {
        ort.zeichne(t);
        lamb.zustand.wiegen = t * 1.2; lamb.zustand.wind = t; lamb.zustand.feuer = weich(t, tDa, tDa + 1.0); lamb.aktualisiere();
        boot.setze(BX, BY - 60, t);
        const wipp = 7 * Math.sin(t * 1.3);
        // Ruffy vorn im Boot: hält die Fackel hoch, holt aus, wirft sie bei „selbst“
        ruhe(ruffy, t, { seed: 5, x: RX, y: BY + wipp }); gefuehl(ruffy, t < tW - 0.3 ? 'ernst' : 'traurig'); wind(ruffy, t, 0.7);
        schauZu(ruffy, ZIEL, 1);
        const s = schlag(ruffy, t, tWurf, { seite: 'L', ziel: [RX + 250, 900], dauer: 0.5 });
        if (t < tWurf) { if (t < tWurf - 0.36) greifen(ruffy, 'L', [RX + 105, BY + 640 + 14 * Math.sin(t * 3)], 1); halten(ruffy, 'L', fack.gruppe, { winkel: 0 }); fack.gruppe.visible = true; }
        else { const u = anteil(t, tWurf, tDa), p = bogen(s.hand ?? [RX + 140, 900], ZIEL, u, 200); fack.gruppe.position.set(p[0], p[1], 0); fack.gruppe.rotation.z = -u * 9; fack.gruppe.visible = u < 1; }
        fack.flamme(t);
        const wein = weich(t, tDa, tDie + 0.3);
        ruffy.zustand.traenen = t > tW - 0.3 ? 1 : 0;
        crew.forEach((f, i) => {
          ruhe(f, t, { seed: 90 + i, x: defs[i][1], y: BY + (i % 2) * 8 + wipp }); wind(f, t, 0.6);
          if (i === 0) { gefuehl(f, 'ernst'); if ('augeOffen' in f.zustand) f.zustand.augeOffen = 0.3; f.knochen.kopf.rotation.z += 0.1 * wein; }   // Zoro weint nicht offen: ernst, Kopf gesenkt
          else weinen(f, t, wein);
          schauZu(f, ZIEL, 1 - 0.5 * wein);
        });
        fk.zeichne(t); flocken.zeichne(t);
        // Kamera: Ruffy mit Fackel (Halbtotale) → Lamb fängt Feuer → Fahrt über die weinenden Gesichter → Ruffy nah, Tränen
        kamera(b, t, schnitte([
          { t: -1, x: RX + 90, y: BY + 500, zoom: 1.35 },
          { t: tWurf + 0.1, x: LX - 40, y: 720, zoom: 1.0 },
          { t: tDie + 0.2, x: 0, y: 700, zoom: 1.9, fahrt: [420, 0] },
          { t: tW - 0.02, ...P(ruffy, 2.2, 0.5) },
        ]));
        autoUt(b, [ruffy, ...crew]);
        fertig(ruffy); crew.forEach((f) => fertig(f));
        trs.forEach((x, i) => x.zeichne(t, i < 3 ? wein : (t > tW - 0.3 ? 1 : 0)));
      } };
    } },

  // ------------------------------------------------------------------------------------------------ G09 (101)
  { id: 'G09', von: 101, bis: 101, ut: 'auto', stark: ['heulend', 'Franky', 'Schiff'], ein: { art: 'schub', richtung: 'rechts' },
    baue(b) {
      const t101 = satz(101).start, e101 = satz(101).ende, tH = wort(101, 'heulend'), tZu = wort(101, 'zurück'), tF = wort(101, 'Franky'), tS = wort(101, 'Schiff'), tEin = wort(101, 'ein');
      const tTor = tEin - 0.3, tRoll = tTor + 0.55;                                                // Tor fährt auf, die Sunny rollt mit dem Bug voran heraus (Stapellauf)
      const ort = legeOrt(b, baueWasser, { teil: 'halle', zeit: 'morgen', torAuf: [tTor, tTor + 0.8] });
      const sunny = stelle(b, erstelleSunny, { x: 555, y: 540, massstab: 0.4, ebene: 30, zustand: { ansicht: 'bug', wasser: 0 } });
      const franky = figur(b, erstelleFranky, { x: 860, y: 425, massstab: 0.36, ebene: 62, name: 'franky' });
      const lysop = figur(b, erstelleLysopX, { x: 60, y: 390, massstab: 0.42, ebene: 65, name: 'lysop', fassung: 'heulen' });
      const ruffy = figur(b, erstelleRuffy, { x: 1200, y: 385, massstab: 0.42, ebene: 66, name: 'ruffy' });
      const tr = traenenTropfen(b, lysop);
      const tG0 = tZu + 0.2, tG1 = tG0 + 1.0, LX1 = 330, LZ = 1040;
      return { zeichne(t) {
        ort.zeichne(t);
        const ur = ease(anteil(t, tRoll, tRoll + 1.5)), sm = mische(0.4, 0.5, ur);
        sunny.zustand.wiegen = 0.35 * Math.sin(t * 2.2) * ur; sunny.zustand.wind = t; sunny.wurzel.visible = t >= tRoll - 0.1;
        sunny.wurzel.scale.setScalar(sm); sunny.wurzel.position.set(555, mische(425, 395, ur) + 240 * sm, 0); sunny.aktualisiere();
        // Ruffy grinst und holt Lysop mit dem Gummi-Arm
        ruhe(ruffy, t, { seed: 5, x: 1200, y: 385 }); gefuehl(ruffy, t < tG0 ? 'grinsen' : 'lachen');
        // Lysop schleicht heulend zurück, wird gepackt und hinübergerissen
        const heul = 1 - weich(t, tG1 - 0.1, tG1 + 0.5);
        const lyHand = () => handPunkt(lysop, 'L');
        if (t < tG0 + 0.2) gehen(lysop, t, { x0: 60, x1: LX1, t0: t101 + 0.05, t1: tH + 0.3, seed: 3, y: 390 }); else ruhe(lysop, t, { seed: 3, x: LX1, y: 390 });
        const g = gummiArm(ruffy, t, { seite: 'R', ziel: () => { const k = kopfPunkt(lysop); return [k[0] + 60, k[1] - 170]; }, t0: tG0, t1: tG1, halte: 0.25 });
        const tWeg = g?.tWeg ?? tG1 - 0.3, uz = anteil(t, tWeg, tWeg + 0.3);
        if (t >= tG0 + 0.2) ruhe(lysop, t, { seed: 3, x: mische(LX1, LZ, easeAus(uz)), y: 390 + 150 * Math.sin(uz * Math.PI) });
        if (heul > 0.05) { { const kl = kopfPunkt(lysop), wi = 0.5 + 0.5 * Math.sin(t * 7); greifen(lysop, 'L', [kl[0] + 36, kl[1] - 10 - 26 * wi], 0.9 * heul, { hand: 'faust' }); greifen(lysop, 'R', [kl[0] - 36, kl[1] - 36 + 26 * wi], 0.9 * heul * weich(t, tH - 0.1, tH + 0.2), { hand: 'faust' }); lysop.knochen.kopf.rotation.z += 0.1 * heul * Math.sin(t * 3); } /* reibt sich heulend die Augen, keine starr ausgebreiteten Arme */ if ('rotz' in lysop.zustand) lysop.zustand.rotz = heul; gefuehl(lysop, 'heulen'); }
        else { gefuehl(lysop, 'lachen'); jubeln(lysop, t, weich(t, e101, e101 + 0.3)); }
        if (uz > 0 && uz < 1) erschrecken(lysop, t, tWeg, { staerke: 1 });
        void lyHand;
        schauZu(ruffy, kopfPunkt(lysop), 1);
        jubeln(ruffy, t, weich(t, e101, e101 + 0.3));
        // Franky: Hammer-Pose, dann „Super!“
        ruhe(franky, t, { seed: 7, x: 860, y: 425 }); gefuehl(franky, 'grinsen');
        posenFolge(franky, t, [{ t: tF - 0.4, pose: 'stehen' }, { t: tF + 0.05, pose: 'hammer', halte: 0.35 }, { t: tF + 0.75, pose: 'super', halte: 99 }]);
        // Kamera: Lysop ganz → Gesicht nah (Tränen) → Ruffy streckt den Arm → Lysop wird gepackt und fliegt → Franky → Tor geht auf → alle drei + Sunny → Ruffy nah
        kamera(b, t, schnitte([
          { t: -1, ...A(lysop, 1.45) },
          { t: tH - 0.1, ...P(lysop, 2.2, 0.5) },
          { t: tG0 - 0.08, ...A(ruffy, 1.45) },
          { t: tG0 + 0.47, ...A(lysop, 1.3) },
          { t: tF - 0.15, ...A(franky, 1.2) },
          { t: tEin - 0.26, x: 640, y: 830, zoom: 0.85 },
          { t: e101 + 0.1, x: 640, y: 790, zoom: 1.3 },
          { t: e101 + 0.8, ...P(ruffy, 2.0, 0.6) },
        ]));
        autoUt(b, [lysop, ruffy, franky]);
        fertig(lysop); fertig(ruffy); fertig(franky); tr.zeichne(t, heul);
      } };
    } },
  // @@ENDE
];
