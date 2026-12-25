// abschnitt_O1.js – Wano bis Rückkehr (Sätze 175–182, ruffyleben01, Paket 8a): O01 Wano + Kaido-Drache · O02 Keulenschlag, Ketten · O03 Jinbe an Bord ·
// O04 Dach, Sturz · O05 Meer, unter Wasser, Rückkehr. Abschnitt_O.js hängt O1 und O2 zusammen. Alle Zeiten über satz()/wort().
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleKaido } from '/flach2d/figur_kaido_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleWano } from '/flach2d/figur_wanovolk_plus.js';
import { erstelleKaidoDrache } from '/flach2d/wesen_plus.js';
import { baue as baueWano } from '../orte/wano.js';
import { baue as baueSunny } from '../orte/sunny_deck.js';
import { baue as baueOni } from '../orte/onigashima.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich, anteil, ease, easeAus, klemme, mische } from '../motor/zeit.js';
import { masse, ruhe, gehen, rennen, sprechen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, greifen, hinfallen, aufstehen, liegen, posenFolge, mitGewicht, haltFuesse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, hintergrundLeute } from './hilf_plus.js';
import { utFest, autoUt } from './hilf_N.js';
import { schlag } from '../motor/bewegung_plus.js';
import { staub, funken } from '../motor/effekte2d.js';
import { unterwasserBlick } from './hilf_faeden.js';
import { bauen, stelle, uBoot, grossSchatten, peitsche, rosaDrache, strohHut, riss, lockerLiegen, hocke, flattern, liegeSchatten, ohneStatisten, krater, steinblock, kettenZug, platsch, schaedelInsel, blasenWisch, nassTropfen } from './hilf_N.js';

const BO = 420;

export const szenen = [
  // ------------------------------------------------------------------------------------------------ O01 (175–176): Wano, Kaido-Drache am Himmel
  { id: 'O01', von: 175, bis: 176, ut: 'auto', stark: ['Samurai', 'Wano', 'Drachenkörper', 'Kaido'], ein: { art: 'vordergrund', sorte: 'bambus', richtung: 'rechts' },
    baue(b) {
      const t175 = satz(175).start, t176 = satz(176).start, tSam = wort(175, 'Samurai'), tWa = wort(175, 'Wano'), tKai = wort(176, 'Kaido');
      const ort = ohneStatisten(legeOrt(b, baueWano, { teil: 'dorf', zeit: 'tag' }), 52);            // Klotz-Statisten des Ortes aus, dafür Wano-Volk mit Gesicht
      const RX = 300, DM = 0.42;
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO - 36, massstab: 0.54, ebene: 63, name: 'ruffy', outfit: 'wano' });
      const sam = figur(b, erstelleWano, { x: 860, y: BO - 28, massstab: 0.5, ebene: 61, name: 'samurai', nr: 0 });
      const bauer = figur(b, erstelleWano, { x: 1170, y: BO + 8, massstab: 0.36, ebene: 56, name: 'bauer', nr: 3 });
      const frau = figur(b, erstelleWano, { x: 640, y: BO + 14, massstab: 0.32, ebene: 55, name: 'frau', nr: 4 });
      const dr = stelle(b, erstelleKaidoDrache, { x: 0, y: 0, massstab: DM, ebene: 20, zustand: { wolke: 1 } });
      const schatten = grossSchatten(b, 49, { rx: 620, ry: 96, alpha: 0.3 });
      return { zeichne(t) {
        ort.zeichne(t);
        // Drache: erst nur sein Schatten, dann kommt der Kopf hoch über den Dächern von links, senkt sich bei „Kaido“ und steigt wieder
        const yh = (tt) => 1950 - 430 * weich(tt, tKai - 1.6, tKai - 0.2) + 500 * weich(tt, tKai + 1.2, tKai + 3.2), xh = (tt) => 560 + 300 * (tt - tKai);
        const pts = []; for (let i = 0; i <= 40; i++) { const tt = t - i * 0.19, q = i / 40; pts.push([xh(tt) / DM, (yh(tt) + 90 * Math.sin(i * 0.55 - t * 2) * q) / DM]); }
        dr.wurzel.visible = t > t176 - 0.05;
        dr.wurzel.position.set(0, 0, 0); dr.zustand.kurve = pts; dr.zustand.maul = weich(t, tKai - 0.1, tKai + 0.4) * (0.6 + 0.4 * Math.sin(t * 9)); dr.aktualisiere();
        const kopf = [xh(t), yh(t)];
        schatten.zeichne(mische(-700, kopf[0] - 100, weich(t, t176 - 0.5, t176 + 0.5)), BO + 10, t > t176 - 0.5);
        ruhe(ruffy, t, { seed: 41, x: RX, y: BO - 36 }); gefuehl(ruffy, t < t176 - 0.1 ? 'lachen' : t < tKai + 0.7 ? 'schreck' : 'ernst');
        schauZu(ruffy, t < tWa - 0.3 ? [930, 760] : t < t176 ? [ort.anker.noren[0] + 40, 1150] : kopf, 1);
        ruffy.zustand.wind = t > t176 ? 0.9 + 0.3 * Math.sin(t * 6) : ruffy.zustand.wind;
        ruhe(sam, t, { seed: 42, x: 860, y: BO - 28 }); posenFolge(sam, t, [{ t: tSam - 0.2, pose: 'stehen' }, { t: tSam + 0.1, pose: 'katana', halte: 0.8 }, { t: tWa, pose: 'stehen' }, { t: tKai - 0.4, pose: 'stehen' }, { t: tKai, pose: 'katana' }]);
        gefuehl(sam, t < t176 ? 'ernst' : 'wut');
        // Leute fliehen, sobald der Drache da ist
        const tFl = t176 + 0.7;
        if (t < tFl) { ruhe(bauer, t, { seed: 43, x: 1170, y: BO + 8 }); ruhe(frau, t, { seed: 44, x: 640, y: BO + 14 }); }
        else { rennen(bauer, t, { x0: 1170, x1: 2300, t0: tFl, t1: tFl + 2.4, y: BO + 8, seed: 43 }); rennen(frau, t, { x0: 640, x1: 1900, t0: tFl + 0.15, t1: tFl + 2.8, y: BO + 14, seed: 44 }); }
        gefuehl(bauer, t < t176 ? 'froh' : 'schreck'); gefuehl(frau, t < t176 ? 'froh' : 'schreck');
        if (t > t176) { for (const f of [sam, bauer, frau]) schauZu(f, kopf, t < tFl || f === sam ? 1 : 0.4); }
        utFest(b, t, [[tSam, t176, 'oben']]);                                              // Endfix: „Wano“ lag auf Ruffys Hut und Stirn
        kamera(b, t, [
          { t: t175, x: 640, y: 780, zoom: 0.75 },
          { t: tSam - 0.15, punch: sam, zoom: 1.5, tiefer: 0.7 },                     // der Samurai
          { t: tWa - 0.1, x: 130, y: 930, zoom: 1.12 },                                  // Wano: Ruffy im Kimono schaut zum Noren mit dem Zeichen hoch
          { t: t176, x: 620, y: 1420, zoom: 0.7 },                                      // Schatten zieht über das Dorf, alle schauen hoch, der Drache kommt
          { t: tKai - 0.9, x: kopf[0] - 40, y: kopf[1] - 330, zoom: 0.86 },             // von unten: der Kopf riesig über den Dächern
          { t: tKai + 0.9, auf: [ruffy, sam] },                                         // unten: Ruffy und der Samurai schauen hoch
        ]);
        autoUt(b, [ruffy, sam, bauer, frau]); for (const f of [ruffy, sam, bauer, frau]) fertig(f);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ O02 (177): Keulenschlag, Ketten
  { id: 'O02', von: 177, bis: 177, ut: 'auto', stark: ['Schlag', 'Keule', 'Ketten'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const t0 = satz(177).start, tS = wort(177, 'Schlag'), tW = wort(177, 'wachst'), tKe = wort(177, 'Ketten'), tEnd = satz(178).start;
      const ort = ohneStatisten(legeOrt(b, baueWano, { teil: 'steinbruch', zeit: 'tag' }), 52);
      const RX = 330, KX = 950, FLUG = 420, LX = RX - FLUG;
      const kr = krater(b, 47), sch = liegeSchatten(b, 57);
      const kaido = figur(b, erstelleKaido, { x: KX, y: BO, massstab: 0.36, ebene: 63, name: 'kaido' });
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO, massstab: 0.45, ebene: 66, name: 'ruffy', outfit: 'wano' });
      const stb = staub(b, { x: LX - 330, y: BO, t0: tS + 0.5, anzahl: 11, breite: 520, groesse: 90, dauer: 1.3 });
      // Teil 2: in Ketten, zieht einen Steinblock; Wärter mit Peitsche, ein Gefangener (Wano-Volk) hinten
      const block = steinblock(b, 58), zug = kettenZug(b, 59);
      const kette = figur(b, erstelleRuffy19, { x: 480, y: BO, massstab: 0.45, ebene: 62, name: 'ruffyK', outfit: 'wano', ketten: true });
      const wache = figur(b, erstelleWano, { x: 1080, y: BO, massstab: 0.5, ebene: 61, name: 'wache', nr: 1 });
      const gef = figur(b, erstelleWano, { x: 820, y: BO + 40, massstab: 0.3, ebene: 50, name: 'gefangener', nr: 3 });
      const peit = peitsche(b, 68);
      return { zeichne(t) {
        ort.zeichne(t);
        const vor = t < tW - 0.15;
        ruffy.wurzel.visible = kaido.wurzel.visible = vor; kette.wurzel.visible = wache.wurzel.visible = gef.wurzel.visible = !vor;
        if (vor) {
          block.setze(0, 0, false); zug.setze([0, 0], [1, 1], false);
          const tH = tS + 0.06, uF = anteil(t, tH, tH + 0.5);
          ruhe(ruffy, t, { seed: 51, x: RX - FLUG * easeAus(uF), y: BO + 150 * Math.sin(Math.PI * klemme(uF)) }); gefuehl(ruffy, 'ernst'); schauZu(ruffy, kopfPunkt(kaido), 1);
          const kf = hinfallen(ruffy, t, tH, { richtung: -1, dauer: 0.5 }); lockerLiegen(ruffy, weich(kf, 0.55, 1), -1);
          ruhe(kaido, t, { seed: 52, x: KX, y: BO }); gefuehl(kaido, t < tS ? 'ernst' : 'hohn'); schauZu(kaido, kopfPunkt(ruffy), 1);
          posenFolge(kaido, t, [{ t: t0, pose: 'stehen' }, { t: tS - 0.4, pose: 'keule_ausholen', halte: 0.2 }, { t: tS + 0.04, pose: 'keule_schlag', halte: 0.9 }, { t: tW - 0.2, pose: 'stehen' }]);
          kr.zeichne(LX - 330, BO - 4, weich(t, tH + 0.42, tH + 0.6)); stb.zeichne(t); sch.setze(ruffy, BO, kf > 0.8);
        } else {
          kr.zeichne(0, 0, 0); sch.setze(ruffy, BO, false);
          // Ruffy stemmt sich nach rechts, die Kette zum Block hinter ihm ist straff
          gehen(kette, t, { x0: 470, x1: 610, t0: tW - 0.3, t1: tEnd + 0.6, y: BO, seed: 53 });
          { const K = kette.knochen; K.bauch.rotation.z -= 0.1; K.brust.rotation.z -= 0.14; K.kopf.rotation.z += 0.06; }
          const kx = kette.wurzel.position.x; block.setze(kx - 330, BO, true);
          greifen(kette, 'R', [kx - 120, BO + 300], 1); greifen(kette, 'L', [kx - 70, BO + 320], 1); kette.zustand.hand = { L: 'faust', R: 'faust' };
          gefuehl(kette, 'wut'); kette.zustand.traenen = 0; kette.zustand.nass = 0; schauZu(kette, [kx + 500, BO + 500], 1);
          ruhe(wache, t, { seed: 54, x: 1080, y: BO }); gefuehl(wache, 'wut'); schauZu(wache, kopfPunkt(kette), 1);
          const ho = weich(t, tKe - 0.25, tKe + 0.1) * (1 - weich(t, tKe + 1.0, tKe + 1.4));
          greifen(wache, 'R', [1010, BO + 900], ho); wache.zustand.hand.R = 'faust';
          gehen(gef, t, { x0: 800, x1: 900, t0: tW - 0.3, t1: tEnd + 0.6, y: BO + 40, seed: 55 }); gefuehl(gef, 'traurig');
        }
        kamera(b, t, [
          { t: t0, auf: [ruffy, kaido] },                                              // beide ganz: Kaido holt aus und schlägt, Ruffy fliegt
          { t: tS + 0.3, x: LX - 350, y: 700, zoom: 1.2 },                              // Einschlag: Krater, Ruffy liegt mittig
          { t: tW - 0.15, punch: kette, zoom: 1.2, tiefer: 0.5 },                       // Ruffy in Ketten, trotzig
          { t: tKe - 0.15, x: 610, y: 1200, zoom: 0.85 },                               // weit: Steinblock, Ruffy, Wärter mit Peitsche
        ]);
        if (!vor) { const hw = handPunkt(wache, 'R'), hk = handPunkt(kette, 'R'); peit.zeichne(hw[0], hw[1] + 20, anteil(t, tKe + 0.15, tKe + 0.95), -1); zug.setze(block.ring(), hk, true); }
        else peit.zeichne(0, 0, 0, -1);
        autoUt(b, vor ? [ruffy, kaido] : [kette, wache]); fertig(ruffy); fertig(kaido); fertig(kette); fertig(wache); fertig(gef);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ O03 (178): Jinbe kommt an Bord
  { id: 'O03', von: 178, bis: 178, ut: 'auto', stark: ['Jinbe', 'Bord', 'Steuermann'], ein: { art: 'vordergrund', sorte: 'segel', richtung: 'links' },
    baue(b) {
      const t0 = satz(178).start, tJ = wort(178, 'Jinbe'), tB = wort(178, 'Bord'), tSt = wort(178, 'Steuermann');
      const ort = ohneStatisten(legeOrt(b, baueSunny, { zeit: 'nacht' }), 40);
      const bo = ort.boden ?? 400, RX = 620, JX = 990, stX = (ort.anker.steuer ?? [1250, bo])[0];
      const insel = schaedelInsel(b, 22, { x: 1060, y: 900, s: 0.7 });
      const pl = platsch(b, 28);
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: bo, massstab: 0.46, ebene: 62, name: 'ruffy', outfit: 'wano' });
      const jinbe = figur(b, erstelleJinbe, { x: JX, y: bo, massstab: 0.46, ebene: 63, name: 'jinbe' });
      const stb = staub(b, { x: JX, y: bo, t0: tJ + 0.22, anzahl: 7, breite: 300, groesse: 60, dauer: 0.8 });
      const tSp = tJ - 0.4, tLa = tJ + 0.2, tCut = tSt - 0.15;
      return { zeichne(t) {
        ort.zeichne(t); insel.zeichne(t, { y: 900 }); insel.gruppe.visible = t < tSp + 0.2;
        const amRad = t >= tCut;
        ruhe(ruffy, t, { seed: 61, x: RX, y: bo }); gefuehl(ruffy, t < tJ ? 'ernst' : 'lachen');
        schauZu(ruffy, t < tSp ? [1060, 1100] : kopfPunkt(jinbe), 1);
        // Jinbe springt aus dem Wasser über die Reling aufs Deck, landet in der Hocke, steht auf, Handschlag; Schnitt: am Steuerrad
        const uj = anteil(t, tSp, tLa);
        jinbe.wurzel.visible = t > tSp;
        if (!amRad) {
          ruhe(jinbe, t, { seed: 62, x: mische(1560, JX, uj), y: bo + mische(-520, 0, uj) + 760 * Math.sin(Math.PI * uj) });
          if (uj < 1) { const K = jinbe.knochen; K.oberarm_L.rotation.z += 1.2; K.oberarm_R.rotation.z -= 1.2; K.oberschenkel_L.rotation.z += 0.35; K.unterschenkel_L.rotation.z -= 0.6; K.oberschenkel_R.rotation.z -= 0.3; K.unterschenkel_R.rotation.z += 0.5; }
          hocke(jinbe, weich(t, tLa - 0.06, tLa + 0.08) * (1 - weich(t, tLa + 0.2, tLa + 0.65)), 0.34);
          const hs = weich(t, tB - 0.1, tB + 0.3);
          if (hs > 0) { const m = [(RX + JX) / 2 - 20, bo + 470 + 14 * Math.sin(t * 13) * hs]; greifen(ruffy, 'L', m, hs); greifen(jinbe, 'R', m, hs); }
          gefuehl(jinbe, t < tB ? 'ernst' : 'lachen'); schauZu(jinbe, kopfPunkt(ruffy), 1);
        } else {
          ruhe(jinbe, t, { seed: 63, x: stX, y: bo }); jinbe.pose('steuern'); jinbe.zustand.rad = 1 + 1.8 * Math.sin((t - tCut) * 2.3);
          gefuehl(jinbe, 'ernst');
        }
        pl.zeichne(1560, 470, anteil(t, tSp - 0.05, tSp + 1.1), 0.8); stb.zeichne(t);
        kamera(b, t, [
          { t: t0, x: 860, y: 1060, zoom: 1.0, fahrt: [60, 0] },                         // Totale: Boote mit Fackeln fahren zur Schädel-Insel, Ruffy schaut hin
          { t: tSp - 0.05, x: 1060, y: 900, zoom: 0.82 },                                // Jinbe springt mit Fontäne an Bord und landet
          { t: tB - 0.3, x: (RX + JX) / 2 + 10, y: bo + 900, zoom: 1.08 },                         // Handschlag: beide Kopf bis Hüfte, Hände in der Mitte
          { t: tCut, auf: [jinbe], bisHuefte: true },                                    // Schnitt: Jinbes Hände am Steuerrad, das Rad dreht
        ]);
        autoUt(b, amRad ? [jinbe] : [ruffy, jinbe]); fertig(ruffy); fertig(jinbe);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ O04 (179–180): Dach, Schlag, Sturz
  { id: 'O04', von: 179, bis: 180, ut: 'auto', stark: ['Dach', 'schlägt', 'Tiefe'], ein: { art: 'reissschwenk', richtung: 'hoch' },
    baue(b) {
      const t179 = satz(179).start, t180 = satz(180).start, tFe = wort(179, 'Festung'), tSl = wort(180, 'schlägt'), tSt = wort(180, 'stürzt');
      const A = bauen(b, () => legeOrt(b, baueOni, { teil: 'dach' })), B = bauen(b, () => legeOrt(b, baueOni, { teil: 'himmel' }));
      const ortA = A.r, ortB = B.r;
      const RX = 260, KX = 990, RUTSCH = 110;
      const rs = riss(b, 46), sch = liegeSchatten(b, 57);
      const kaido = figur(b, erstelleKaido, { x: KX, y: 400, massstab: 0.36, ebene: 63, name: 'kaido' });
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: 400, massstab: 0.42, ebene: 66, name: 'ruffy', outfit: 'wano' });
      const fall = figur(b, erstelleRuffy19, { x: 560, y: 1200, massstab: 0.42, ebene: 62, name: 'ruffyF', outfit: 'wano', schatten: false });
      const stb = staub(b, { x: RX, y: 400, t0: tSl + 0.05, anzahl: 12, breite: 320, groesse: 80, dauer: 1.2 });
      const fk = funken(b, { x: RX, y: 400 + 760, t0: tSl + 0.02, anzahl: 14, seed: 7, groesse: 22, dauer: 0.6 });
      return { zeichne(t) {
        const imHimmel = t >= tSt - 0.1; stb.gruppe.visible = fk.gruppe.visible = !imHimmel;
        A.zeige(!imHimmel); B.zeige(imHimmel);
        (imHimmel ? ortB : ortA).zeichne(t);
        ruffy.wurzel.visible = kaido.wurzel.visible = !imHimmel; fall.wurzel.visible = imHimmel;
        if (!imHimmel) {
          const tH = tSl + 0.22;
          ruhe(ruffy, t, { seed: 71, x: RX - RUTSCH * easeAus(anteil(t, tSl + 0.02, tH + 0.5)), y: 400 }); gefuehl(ruffy, t < t180 ? 'ernst' : t < tSl ? 'wut' : 'schreck'); schauZu(ruffy, kopfPunkt(kaido), 1);
          ruffy.zustand.wind = 0.8 + 0.35 * Math.sin(t * 5.3);
          // Block: beide Arme gekreuzt über dem Kopf, die Knie geben unter dem Schlag nach
          const bl = weich(t, tSl - 0.3, tSl - 0.08) * (1 - weich(t, tH, tH + 0.2));
          if (bl > 0) { const kp = kopfPunkt(ruffy), m = ruffy.wurzel.scale.x; greifen(ruffy, 'L', [kp[0] - 35 * m, kp[1] + 250 * m], bl); greifen(ruffy, 'R', [kp[0] + 35 * m, kp[1] + 265 * m], bl); ruffy.zustand.hand = { L: 'faust', R: 'faust' }; }
          hocke(ruffy, weich(t, tSl - 0.02, tSl + 0.08) * (1 - weich(t, tH, tH + 0.2)), 0.26);
          const kf = hinfallen(ruffy, t, tH, { richtung: -1, dauer: 0.45 }); lockerLiegen(ruffy, weich(kf, 0.55, 1), -1);
          ruhe(kaido, t, { seed: 72, x: KX, y: 400 }); gefuehl(kaido, t < tSl ? 'hohn' : 'wut'); schauZu(kaido, kopfPunkt(ruffy), 1);
          posenFolge(kaido, t, [{ t: t179, pose: 'stehen' }, { t: tSl - 0.42, pose: 'keule_ausholen', halte: 0.18 }, { t: tSl + 0.02, pose: 'keule_schlag', halte: 0.9 }]);
          stb.zeichne(t); fk.zeichne(t); rs.zeichne(RX + 150, 398, weich(t, tSl + 0.02, tSl + 0.2), -1); sch.setze(ruffy, 400, kf > 0.8);
        } else {
          rs.zeichne(0, 0, 0); sch.setze(ruffy, 400, false);
          const u = t - tSt;
          ruhe(fall, t, { seed: 73, x: 560 + 40 * Math.sin(u * 2), y: 1650 - 620 * u - 140 * u * u, blick: false }); gefuehl(fall, 'schrei'); flattern(fall, t, 1);
          fall.wurzel.rotation.z = 0.4 + 1.4 * Math.sin(u * 2.2);
        }
        utFest(b, t, [[wort(179, 'du'), t180, 'mitte']]);                                  // Endfix: „du ihm wieder gegenüber“ lag im Cut-in auf Ruffys Gesicht
        kamera(b, t, [
          { t: t179, auf: [ruffy, kaido] },                                            // beide ganz auf dem Dach, Ruffy seitlich vor Kaido
          { t: tFe + 0.1, auf: [kaido] },                                              // Kaido, riesig
          { t: wort(179, 'wieder') - 0.1, punch: ruffy, zoom: 1.25, tiefer: 0.5 },     // Gegenschuss: Ruffy, der Mantel weht
          { t: t180, auf: [ruffy, kaido] },                                            // die Keule fährt herab, Ruffy blockt mit gekreuzten Armen, das Dach reißt
          { t: tSl + 0.5, x: RX - RUTSCH - 330, y: 830, zoom: 1.2 },                    // Ruffy liegt an der Dachkante
          { t: tSt - 0.1, x: 540, y: 960, zoom: 0.9 },                                  // Sturz in die Tiefe
        ]);
        autoUt(b, imHimmel ? [fall] : [ruffy, kaido]); fertig(ruffy); fertig(kaido); fertig(fall);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ O05 (181–182): Meer, unter Wasser, zurück aufs Dach
  { id: 'O05', von: 181, bis: 182, ut: 'auto', stark: ['Meer', 'schwimmen', 'zurück'], ein: { art: 'zoomPunkt', punkt: [540, 700] },
    baue(b) {
      const t181 = satz(181).start, tM = wort(181, 'Meer'), tSw = wort(181, 'schwimmen'), tZ = wort(182, 'zurück');
      const M = bauen(b, () => legeOrt(b, baueMeer, { zeit: 'nacht' }));
      const ortM = M.r;
      const pl = platsch(b, 61);
      const ruffy = figur(b, erstelleRuffy19, { x: 540, y: 330, massstab: 0.4, ebene: 60, name: 'ruffy', outfit: 'wano', schatten: false, hut: false });
      let uwR = null;
      const UW = bauen(b, () => { uwR = unterwasserBlick(b, ruffy, 'O05'); return uwR; });
      const uw = UW.r;
      const boot = uBoot(b, 30), drache = rosaDrache(b, 30, { n: 20, groesse: 0.55 }), hutF = strohHut(b, 61);
      const kopfHut = (rot, m) => { const kp = kopfPunkt(ruffy), v = masse(ruffy).kopfH * m * 0.42; return [kp[0] - Math.sin(rot) * v, kp[1] + Math.cos(rot) * v]; };
      const D = bauen(b, () => legeOrt(b, baueOni, { teil: 'dach' }));
      const ruffy2 = figur(b, erstelleRuffy19, { x: 540, y: 400, massstab: 0.45, ebene: 62, name: 'ruffy2', outfit: 'wano' });
      const tU = tSw - 0.9, tD = tZ - 0.45, tLa = tD + 0.6;
      const wisch = blasenWisch(b, 86), tropf = nassTropfen(b, ruffy2, { n: 10 });   // Zeitsprung: Blasenwand steigt durchs Bild; danach landet er klatschnass
      const stb = staub(b, { x: 540, y: 400, t0: tLa, anzahl: 8, breite: 300, groesse: 60, dauer: 0.8 });
      return { zeichne(t) {
        const phase = t < tU ? 0 : t < tD ? 1 : 2;
        M.zeige(phase === 0); UW.zeige(phase === 1); D.zeige(phase === 2);
        ruffy.wurzel.visible = phase < 2; ruffy2.wurzel.visible = phase === 2; stb.gruppe.visible = phase === 2;
        pl.zeichne(540, 400, phase === 0 ? anteil(t, tM - 0.04, tM + 1.3) : 0, 1);
        wisch.zeichne(t, tD, 0.7); tropf.gruppe.visible = phase === 2;
        if (phase === 0) {
          ortM.zeichne(t);
          const u = anteil(t, t181, tM), y = mische(2500, 430, u * (0.4 + 0.6 * u));
          ruhe(ruffy, t, { seed: 81, x: 540 + 30 * Math.sin(u * 3), y, blick: false }); flattern(ruffy, t, 1);
          ruffy.wurzel.rotation.z = Math.PI * (0.25 + 0.7 * easeAus(u)); gefuehl(ruffy, 'schrei');
          ruffy.wurzel.visible = t < tM - 0.02;
          { const rr = ruffy.wurzel.rotation.z, hp = kopfHut(rr, ruffy.wurzel.scale.x); hutF.setze(hp[0], hp[1], rr, 0.34, ruffy.wurzel.visible); }
          drache.setze(() => [0, 0], false);
          kamera(b, t, [
            { t: t181, x: 540, y: Math.max(1000, y + 260), zoom: 0.85 },               // Mitfahrt: Ruffy fällt mit rudernden Armen
            { t: tM - 0.3, x: 540, y: 1000, zoom: 0.8 },                                 // Aufschlag mit Fontäne
          ]);
        } else if (phase === 1) {
          // Der Hut löst sich im Wasser kurz vom Kopf, Ruffys rechte Hand greift ihn und drückt ihn wieder auf den Kopf (er geht nie verloren)
          const tr = tU + 0.45, tG = tr + 0.6, los = weich(t, tr, tr + 0.4) * (1 - weich(t, tG, tG + 0.35)), gr = weich(t, tr + 0.25, tG);
          uw.zeichne(t, { sink: mische(0.1, 1, anteil(t, tU, tD)), arm: 0.5 * weich(t, tU + 0.3, tr + 0.3) });
          const rr = ruffy.wurzel.rotation.z, m = ruffy.wurzel.scale.x, hk = kopfHut(rr, m);
          const hp = [hk[0] - los * (60 + 10 * Math.sin(t * 5)), hk[1] + los * 120];
          hutF.setze(hp[0], hp[1], rr + 0.35 * los * Math.sin(t * 4), 0.34, true);
          if (gr > 0) { greifen(ruffy, 'R', [hp[0] - mische(54, 34, los), hp[1] + mische(-6, 12, los)], gr); ruffy.zustand.hand.R = gr > 0.9 ? 'faust' : 'offen'; if (ruffy.zustand.arm) ruffy.zustand.arm.R = 'vor'; }
          const dh = mische(260, 1850, anteil(t, tU + 0.05, tD - 0.2)), dy = 1180 + 70 * Math.sin(t * 1.2);
          drache.setze((i) => [dh - i * 62, dy + 46 * Math.sin(i * 0.7 - t * 3) * (i / 20 + 0.2)], true);
          const ub = ease(anteil(t, tD - 1.2, tD)); boot.setze(mische(1500, 540, ub), 330, 0.6, t > tD - 1.2);
          gefuehl(ruffy, 'ernst');
        } else {
          boot.setze(0, 0, 1, false); drache.setze(() => [0, 0], false); hutF.setze(0, 0, 0, 1, false);
          D.r.zeichne(t);
          // Ruffy springt von oben zurück aufs Dach, landet in der Hocke und richtet sich auf (kein Hochdrehen aus dem Liegen)
          const uj = anteil(t, tD, tLa);
          ruhe(ruffy2, t, { seed: 82, x: 540, y: 400 + 1500 * (1 - uj) * (1 - uj) });
          posenFolge(ruffy2, t, [{ t: tD + 0.9, pose: 'stolz' }]);
          if (uj < 1) { const K = ruffy2.knochen, q = 1 - uj; K.oberarm_L.rotation.z += 1.9 * q; K.oberarm_R.rotation.z -= 1.9 * q; K.oberschenkel_L.rotation.z += 0.3 * q; K.unterschenkel_L.rotation.z -= 0.5 * q; K.oberschenkel_R.rotation.z -= 0.3 * q; K.unterschenkel_R.rotation.z += 0.5 * q; }
          hocke(ruffy2, weich(t, tLa - 0.05, tLa + 0.06) * (1 - weich(t, tLa + 0.1, tD + 0.9)), 0.36);
          gefuehl(ruffy2, 'grinsen'); stb.zeichne(t); ruffy2.zustand.nass = 1;
          if (ruffy2.zustand.arm && t < tD + 0.84) ruffy2.zustand.arm.R = 'hinter';                  // Arm auf dem Weg zum Hut nicht quer übers Gesicht
          kamera(b, t, [{ t: tD, x: 540, y: 1040, zoom: 0.8 }, { t: tZ + 0.2, auf: [ruffy2], zoom: 0.7 }]);
        }
        autoUt(b, phase === 2 ? [ruffy2] : [ruffy]); fertig(ruffy); fertig(ruffy2);
        if (phase === 2) tropf.zeichne(t, 1);
      } };
    } },
];
