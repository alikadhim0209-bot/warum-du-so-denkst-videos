// abschnitt_N.js – Whole Cake Island bis Katakuri und Flucht (Sätze 166–174, ruffyleben01, Paket 8a). Szenen N01–N05 nach BAUPLAN Abschnitt N.
// N02 ist in zwei Szenen geteilt (168 Tritt, 169–170 Sitzen im Regen), damit der Wechsel auf der Satzgrenze liegt. Alle Zeiten hängen an wort()/satz().
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleSanjiX } from '/flach2d/figur_sanjix_plus.js';
import { erstelleKatakuri } from '/flach2d/figur_katakuri_plus.js';
import { erstelleBigMom } from '/flach2d/figur_bigmom_plus.js';
import { erstelleSunny } from '/flach2d/schiffe_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { baue as baueKI } from '../orte/kuchen_insel.js';
import { baue as baueMeer } from '../orte/meer.js';
import { sm } from '../orte/o4_bau.js';
import { satz, wort, wortEnde, weich, anteil, huegel, ease, easeAus, klemme, mische } from '../motor/zeit.js';
import { masse, ruhe, gehen, rennen, sprechen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, greifen, hinfallen, aufstehen, liegen, posenFolge, mitGewicht, schlag, sitzen, knien, jubeln, beinZu, armZu } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, traenenTropfen } from './hilf_plus.js';
import { utFest, autoUt } from './hilf_N.js';
import { funken, staub, blut, flaeche, form } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { bauen, stelle, kleineKutsche, geisterFaust, blutstropfen, nassTropfen, ringe, riesenwelle, grossSchatten, dunklerHut, schneidersitz, lockerLiegen, liegeSchatten, geistFigur, armreif } from './hilf_N.js';

const BO = 420;
const HALT = 760;

export const szenen = [
  // ------------------------------------------------------------------------------------------------ N01 (166–167): Kutsche, Sanji im Fenster
  { id: 'N01', von: 166, bis: 167, ut: 'auto', stark: ['Whole Cake Island', 'heiraten', 'Willen'], ein: { art: 'zoomBild', rechteck: [540, 760, 380] },
    baue(b) {
      const t166 = satz(166).start, t167 = satz(167).start, tG = wort(167, 'Gegen'), tW = wort(167, 'Willen'), tH = wort(167, 'heiraten');
      const kut = [t166 - 2.5, t166 + 2.0], SY = 520;
      const ort = legeOrt(b, baueKI, { teil: 'insel', kutsche: kut, wachen: 1 });
      // Sanji SITZT in der Kutsche: Hüfte und Beine hinter der Vorderwand, Kopf und Brust in der Fensteröffnung, linke Hand auf dem Fensterbrett
      const sanji = figur(b, erstelleSanjiX, { x: HALT, y: SY, massstab: 0.4, ebene: 64, fassung: 'hochzeit', name: 'sanji', schatten: false });
      const ruffy = figur(b, erstelleRuffy19, { x: 1500, y: BO, massstab: 0.2, ebene: 40, name: 'ruffy', outfit: 'jacke' });
      const kx = (t) => -1300 + (HALT + 1300) * (1 - (1 - sm(kut[0], kut[1], t)) ** 2);
      const reif = armreif(b, 65);
      const sl = ort.anker.schloss ?? [540, 1200];
      return { zeichne(t) {
        ort.zeichne(t);
        const x = kx(t);
        ruhe(sanji, t, { seed: 5, x, y: SY }); sitzen(sanji, SY + 168, 1, { haende: 'knie' });
        gefuehl(sanji, t < tG ? 'ernst' : t < tW ? 'traurig' : 'wut');
        greifen(sanji, 'L', [x + 124, 852], 1); sanji.zustand.hand.L = t > tW - 0.1 ? 'faust' : 'locker';
        schauZu(sanji, t < tG ? [x + 700, 900] : [x + 124, 820], 1);
        if (t > tG) sanji.knochen.kopf.rotation.z -= 0.08;
        ruhe(ruffy, t, { seed: 6, x: 1500 + 60 * Math.sin(t * 0.7), y: BO }); gefuehl(ruffy, 'ernst'); schauZu(ruffy, [HALT, 600], 1);
        const hp = handPunkt(sanji, 'L');
        kamera(b, t, [
          { t: t166, x: sl[0], y: Math.max(1420, sl[1] + 500), zoom: 0.7, fahrt: [-120, 0] },   // Totale: die Kuchen-Insel mit dem Schloss
          { t: t166 + 1.3, x: 900, y: 760, zoom: 0.95, fahrt: [-160, 0] },          // die Kutsche rollt ein
          { t: t167 - 0.05, x: HALT + 10, y: 900, zoom: 1.6 },                      // Sanji sitzt im Fenster
          { t: tH + 0.2, x: 700, y: 800, zoom: 0.8, fahrt: [90, 0] },               // weit: Kutsche und Wachen
          { t: tG - 0.1, punch: [hp[0], hp[1] - 16], zoom: 3.2 },                   // Detail: goldene Armreife am Handgelenk, die Manschette gleitet darüber
          { t: tW + 0.1, x: 1050, y: 760, zoom: 0.8, fahrt: [380, 60] },            // Blick zum Ufer: Ruffy klein
        ]);
        autoUt(b, [sanji, ruffy]); fertig(sanji); fertig(ruffy);
        reif.zeichne(sanji, 'L', ease(anteil(t, tG + 0.1, tG + 0.9)), true);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ N02 (168): Tritt
  { id: 'N02', von: 168, bis: 168, ut: 'auto', stark: ['tritt', 'Verschwinde', 'schützen'], ein: { art: 'reissschwenk', richtung: 'rechts' },
    baue(b) {
      const t0 = satz(168).start, tT = wort(168, 'tritt'), tV = wort(168, 'Verschwinde'), tEr = wort(168, 'Er');
      const ort = legeOrt(b, baueKI, { teil: 'feld', regen: 0 });
      const kut = kleineKutsche(b, 30);
      const SX = 600, RX = 905, FLUG = 300;
      const sch = liegeSchatten(b, 57);
      const sanji = figur(b, erstelleSanjiX, { x: 380, y: BO, massstab: 0.5, ebene: 64, fassung: 'nach2', name: 'sanji' });
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO, massstab: 0.5, ebene: 62, name: 'ruffy' });
      const stb = staub(b, { x: RX + FLUG + 380, y: BO, t0: tT + 0.6, anzahl: 9, breite: 520, groesse: 70, dauer: 1.1 });
      const tr = traenenTropfen(b, sanji, { n: 6 });
      return { zeichne(t) {
        ort.zeichne(t); kut.setze(-40, 440, 0.26, t * 60);
        // Sanji: kommt, tritt (Bein in normaler Länge, waagerecht in Ruffys Bauch), sagt „Verschwinde“, dreht ab und geht weinend weg – Gesicht bleibt frei
        if (t < tT - 0.35) gehen(sanji, t, { x0: 380, x1: SX, t0, t1: tT - 0.35, y: BO, seed: 3 });
        else if (t < tEr) ruhe(sanji, t, { seed: 3, x: SX, y: BO });
        else gehen(sanji, t, { x0: SX, x1: 250, t0: tEr, t1: tEr + 2.4, y: BO, seed: 3 });
        const kk = weich(t, tT - 0.24, tT) * (1 - weich(t, tT + 0.3, tT + 0.65));
        mitGewicht(sanji, kk, () => {
          const M = masse(sanji), K = sanji.knochen; K.bauch.rotation.z += 0.2; K.brust.rotation.z += 0.12;
          const h = sanji.punkte().oberschenkel_L.p, L = 0.97 * M.bein, a = 1.3;
          beinZu(sanji, 'L', [h[0] + L * Math.sin(a), h[1] - L * Math.cos(a)], 1.0, 1);
          armZu(sanji, 'R', [-(Math.abs(M.schulter.R[0]) + 300 * M.f), M.schulter.R[1] - 120 * M.f], null, 1, { knick: -1 });
          if (sanji.zustand.bein) sanji.zustand.bein = { ...sanji.zustand.bein, L: 1 };
        });
        gefuehl(sanji, t < tV + 0.9 ? 'wut' : 'weinen');
        if (t > tT + 0.7 && t < tEr) schauZu(sanji, kopfPunkt(ruffy), 1);
        // Ruffy: wird getroffen, knickt ein, fliegt nach rechts und bleibt locker liegen
        const tH = tT + 0.04, uF = anteil(t, tH, tH + 0.55);
        ruhe(ruffy, t, { seed: 4, x: RX + FLUG * easeAus(uF), y: BO + 120 * Math.sin(Math.PI * klemme(uF)) });
        gefuehl(ruffy, t < tH ? 'ernst' : 'traurig'); schauZu(ruffy, kopfPunkt(sanji), 1);
        mitGewicht(ruffy, weich(t, tH - 0.02, tH + 0.1) * (1 - weich(t, tH + 0.3, tH + 0.5)), () => { const K = ruffy.knochen; K.bauch.rotation.z += 0.3; K.brust.rotation.z += 0.28; K.kopf.rotation.z += 0.15; K.oberschenkel_L.rotation.z += 0.5; K.unterschenkel_L.rotation.z -= 0.8; K.oberschenkel_R.rotation.z += 0.3; K.unterschenkel_R.rotation.z -= 0.6; });
        const kf = hinfallen(ruffy, t, tH + 0.1, { richtung: 1, dauer: 0.5 }); lockerLiegen(ruffy, weich(kf, 0.55, 1), 1);
        stb.zeichne(t); tr.zeichne(t, weich(t, tV + 0.9, tV + 1.2)); sch.setze(ruffy, BO, kf > 0.8);
        kamera(b, t, [
          { t: t0, auf: [sanji, ruffy] },                                            // Sanji geht auf Ruffy zu
          { t: tT - 0.3, x: 770, y: 800, zoom: 1.2 },                                // der Tritt: beide groß
          { t: tT + 0.4, x: RX + FLUG + 330, y: 720, zoom: 1.12 },                   // Ruffy schlägt auf und bleibt liegen
          { t: wort(168, 'sagt') - 0.1, auf: [sanji, ruffy] },                       // weit: Ruffy liegt, Sanji steht über ihm
          { t: tV, punch: sanji, zoom: 1.35, tiefer: 0.3 },                          // „Verschwinde.“ – Zähne zusammengebissen
          { t: tEr, auf: [sanji], zoom: 0.95 },                                      // er geht weg, Tränen laufen
        ]);
        autoUt(b, [sanji, ruffy]); fertig(sanji); fertig(ruffy);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ N02b (169–170): Sitzen im Regen
  { id: 'N02b', von: 169, bis: 170, ut: 'auto', stark: ['Regen', 'essen', 'König'], ein: { art: 'vordergrund', sorte: 'wolke', richtung: 'links' },
    baue(b) {
      const t169 = satz(169).start, t170 = satz(170).start, tReg = wort(169, 'Regen'), tOhne = wort(169, 'Ohne'), tK = wort(170, 'König');
      const ort = legeOrt(b, baueKI, { teil: 'feld', regen: 1, zyklus: [tReg - 0.2, 5.4] });
      const ruffy = figur(b, erstelleRuffy19, { x: 640, y: BO, massstab: 0.5, ebene: 62, name: 'ruffy' });
      const sanji = figur(b, erstelleSanjiX, { x: 300, y: BO + 12, massstab: 0.36, ebene: 50, fassung: 'regen', name: 'sanji' });
      const kut = kleineKutsche(b, 30);
      const tr = traenenTropfen(b, sanji, { n: 5 }), nass = nassTropfen(b, ruffy, { n: 8 });
      const apfelPos = ort.anker.apfel ?? [260, BO];
      return { zeichne(t) {
        ort.zeichne(t); kut.setze(-260 - 700 * weich(t, t170 + 0.8, t170 + 3.6), 440, 0.26, t * 90);
        // Ruffy stützt sich auf, setzt sich in den Schneidersitz und bleibt sitzen
        ruhe(ruffy, t, { seed: 8, x: 640, y: BO });
        schneidersitz(ruffy, 1, { lehn: 1 - weich(t, t169 + 0.1, t169 + 1.0) });
        ruffy.zustand.nass = weich(t, tReg, tReg + 1.2); ruffy.zustand.regen = ruffy.zustand.nass;
        { const K = ruffy.knochen, h = t < t170 ? 1 : 0.2; K.hals.rotation.z += 0.05 * h; K.kopf.rotation.z += 0.07 * h; K.brust.rotation.z += 0.04 * h; }
        gefuehl(ruffy, t < tOhne ? 'traurig' : t < t170 ? 'weinen' : 'schrei');
        schauZu(ruffy, t < tOhne + 0.2 ? kopfPunkt(sanji) : t < t170 ? apfelPos : [-80, 620], 1);
        if (t >= t170) sprechen(ruffy, t, zitat170(), { geste: null, staerke: 1 });
        // Sanji geht weg (hinten, klein), bleibt bei „König“ stehen: Faust zittert, Tränen
        gehen(sanji, t, { x0: 300, x1: -90, t0: t169 - 0.6, t1: t169 + 2.6, y: BO + 12, seed: 9 });
        const zit = weich(t, tK - 0.3, tK);
        if (zit > 0) { sanji.zustand.hand = { L: 'faust', R: 'faust' }; sanji.knochen.unterarm_R.rotation.z += 0.05 * zit * Math.sin(t * 38); sanji.knochen.unterarm_L.rotation.z += 0.05 * zit * Math.sin(t * 41); sanji.knochen.kopf.rotation.z += 0.08 * zit; }
        gefuehl(sanji, t < tK ? 'ernst' : 'weinen'); tr.zeichne(t, weich(t, tK - 0.1, tK + 0.2));
        kamera(b, t, [
          { t: t169, auf: [ruffy, sanji] },                                          // Ruffy setzt sich auf, Sanji geht hinten weg
          { t: t169 + 1.4, punch: ruffy, zoom: 1.45, tiefer: 0.9 },                  // Ruffy sitzt im Regen
          { t: tOhne - 0.1, punch: [apfelPos[0], apfelPos[1] + 120], zoom: 2.4 },    // der Apfel, den er nicht anrührt
          { t: t170 - 0.05, punch: ruffy, zoom: 1.45, tiefer: 0.9 },                 // er ruft
          { t: wort(170, 'Ohne') + 0.5, punch: sanji, zoom: 2.3, tiefer: 0.8 },      // Sanji hinten: Faust zittert
          { t: tK - 0.4, auf: [ruffy, sanji] },                                      // beide
          { t: wort(170, 'Piraten') - 0.1, punch: ruffy, zoom: 1.6, tiefer: 0.85 },
        ]);
        autoUt(b, [ruffy, sanji]); fertig(ruffy); fertig(sanji); nass.zeichne(t, ruffy.zustand.nass);
      } };
      function zitat170() { return satz(170).woerter; }
    } },

  // ------------------------------------------------------------------------------------------------ N03 (171): Sanji mit Korb
  { id: 'N03', von: 171, bis: 171, ut: 'auto', stark: ['Klatschnass', 'Korb', 'Essen'], ein: { art: 'vordergrund', sorte: 'wolke', richtung: 'rechts' },
    baue(b) {
      const t0 = satz(171).start, tSt = wort(171, 'steht'), tKn = wort(171, 'Klatschnass'), tKo = wort(171, 'Korb'), tE = wort(171, 'Essen');
      const ort = legeOrt(b, baueKI, { teil: 'feld', regen: 0.45 });
      const RX = 520, SX = 850;
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO, massstab: 0.5, ebene: 62, name: 'ruffy' });
      const sanji = figur(b, erstelleSanjiX, { x: 1300, y: BO, massstab: 0.5, ebene: 64, fassung: 'regen', name: 'sanji' });
      const nass = nassTropfen(b, sanji, { n: 8 });
      const rg = ringe(b, 45, 3);
      const spiegel = [0, 1].map(() => flaeche(b.stil, ellipse(0, 0, 44, 13, 0, 14), 0x14141c, { ordnung: 1, alpha: 0.32 })); spiegel.forEach((o) => { b.ebene(o, 46); o.visible = false; });
      return { zeichne(t) {
        ort.zeichne(t);
        const pf = ort.anker.pfuetze ?? [900, 330]; rg.setze(pf[0], pf[1] + 8, (t * 1.1) % 1, true);
        // Ruffy sitzt noch immer im Schneidersitz
        ruhe(ruffy, t, { seed: 11, x: RX, y: BO }); schneidersitz(ruffy, 1);
        ruffy.zustand.nass = 1; ruffy.zustand.regen = 1;
        gefuehl(ruffy, t < tSt ? 'traurig' : t < tE - 0.2 ? 'schreck' : 'lachen'); if (t >= tE - 0.2) ruffy.zustand.traenen = 1;
        if (t < tSt - 0.5) { const K = ruffy.knochen; K.kopf.rotation.z += 0.08; K.hals.rotation.z += 0.05; }
        schauZu(ruffy, kopfPunkt(sanji), weich(t, tSt - 0.5, tSt - 0.1));
        // Sanji tritt von rechts mit dem Korb ins Bild, bleibt stehen, streckt den Korb hin, setzt sich dazu
        if (t < tSt) gehen(sanji, t, { x0: 1300, x1: SX, t0: t0 + 0.1, t1: tSt, y: BO, seed: 12 }); else ruhe(sanji, t, { seed: 12, x: SX, y: BO });
        const sitz = weich(t, tE - 0.05, tE + 0.75); schneidersitz(sanji, sitz, { haende: false });
        const sx = sanji.wurzel.position.x, hin = weich(t, tKo - 0.3, tKo + 0.15);
        greifen(sanji, 'R', [mische(sx - 150, sx - 215, hin), mische(BO + 345, BO + 455, hin) - 250 * sitz], 1); sanji.zustand.korb = 'R'; sanji.zustand.hand.R = 'faust';
        gefuehl(sanji, t < tE ? 'ernst' : 'froh'); schauZu(sanji, kopfPunkt(ruffy), 1);
        // Ruffy greift in den Korb und stopft sich den Mund voll
        const hs = handPunkt(sanji, 'R'), nimm = weich(t, tKo + 0.1, tKo + 0.45) * (1 - weich(t, tE - 0.15, tE + 0.1)), iss = weich(t, tE - 0.1, tE + 0.2);
        greifen(ruffy, 'L', [hs[0] - 30, hs[1] - 60], nimm);
        if (iss > 0) { const kp = kopfPunkt(ruffy); greifen(ruffy, 'L', [kp[0] + 24, kp[1] - 46 + 8 * Math.sin(t * 15)], iss); ruffy.zustand.hand.L = 'faust'; ruffy.zustand.mundAuf = 0.35 + 0.3 * Math.sin(t * 15); }
        spiegel.forEach((o, i) => { o.visible = Math.abs(sx - pf[0]) < 260; o.position.x = sx + (i ? 44 : -44); o.position.y = pf[1] + 14; });
        utFest(b, t, [[tKn, tKo, 'oben'], [tKo, satz(172).start, 'unten']]);               // Endfix: Schrift nicht an Sanjis Kinn / auf Ruffys Hals
        kamera(b, t, [
          { t: t0, x: pf[0] + 40, y: pf[1] + 150, zoom: 2.4 },                        // Pfütze: Sanjis nasse Schuhe treten ins Bild und spiegeln sich
          { t: t0 + 1.0, auf: [ruffy, sanji] },                                       // er steht vor Ruffy, Korb in der Hand
          { t: tKn - 0.1, punch: sanji, zoom: 1.6, tiefer: 0.6 },                     // klatschnass: Tropfen
          { t: tKo - 0.25, punch: [hs[0] - 40, hs[1] - 20], zoom: 1.9 },              // der Korb wird hingestreckt, Ruffys Hand greift hinein
          { t: tE - 0.15, punch: ruffy, zoom: 1.5, tiefer: 0.9 },                     // Ruffy isst, weint und lacht
          { t: tE + 0.5, auf: [ruffy, sanji] },                                       // Schluss: beide sitzen nebeneinander
        ]);
        autoUt(b, [sanji, ruffy]); fertig(sanji); fertig(ruffy); nass.zeichne(t, 1);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ N04 (172–173): Katakuri
  { id: 'N04', von: 172, bis: 173, ut: 'auto', stark: ['Zukunft', 'verlierst', 'Stehst'], ein: { art: 'zoomBild', rechteck: [540, 760, 360] },
    baue(b) {
      const t172 = satz(172).start, tZ = wort(172, 'Zukunft'), tV1 = wort(173, 'verlierst', 1), tU1 = wort(173, 'Stehst', 1), tV2 = wort(173, 'Verlierst', 2), tU2 = wort(173, 'Stehst', 2), tEnd = satz(174).start;
      const ort = legeOrt(b, baueKI, { teil: 'spiegelwelt' });
      const R0 = 260, RX = 560, KX = 1000, R1 = 430, R2 = 340;
      const sch = liegeSchatten(b, 57), geistR = geistFigur(b, 61);
      const ruffy = figur(b, erstelleRuffy19, { x: R0, y: BO, massstab: 0.38, ebene: 62, name: 'ruffy' });
      const kata = figur(b, erstelleKatakuri, { x: KX, y: BO, massstab: 0.34, ebene: 63, name: 'kata' });
      const augen = [0, 1].map(() => flaeche(b.stil, ellipse(0, 0, 9, 6, 0, 12), 0xff2a2a, { ordnung: 3 })); augen.forEach((a) => { b.ebene(a, 70); a.visible = false; });
      const bl = blutstropfen(b, 68);
      const tP = tZ + 0.55, tA = t172 + 0.95;
      const aufKnie = (k) => { knien(ruffy, k, { bein: 'R' }); if (k > 0) { const m = ruffy.wurzel.scale.x; greifen(ruffy, 'L', [ruffy.wurzel.position.x + 170 * m, BO + 30 * m], k * 0.9); ruffy.knochen.kopf.rotation.z += 0.1 * k; } };
      return { zeichne(t) {
        ort.zeichne(t);
        const kz0 = [KX, BO + 0.34 * 1900];
        // Ruffy: rennt an, erster Schlag geht ins Leere, zweiter Schlag (Vor-Bild zeigt ihn vorher), dann zweimal zu Boden und wieder hoch
        let kf = 0;
        if (t < tA - 0.3) rennen(ruffy, t, { x0: R0, x1: RX, t0: t172 + 0.1, t1: tA - 0.3, y: BO, seed: 21 });
        else if (t < tV1 + 0.02) { ruhe(ruffy, t, { seed: 21, x: RX, y: BO }); posenFolge(ruffy, t, [{ t: tA - 0.3, pose: 'stehen' }, { t: tA + 0.5, pose: 'kampf' }]); }
        else if (t < tU1 - 0.1) { const u = anteil(t, tV1 + 0.02, tV1 + 0.5); ruhe(ruffy, t, { seed: 21, x: RX - (RX - R1) * easeAus(u), y: BO + 90 * Math.sin(Math.PI * klemme(u)) }); kf = hinfallen(ruffy, t, tV1 + 0.04, { richtung: -1, dauer: 0.42 }); lockerLiegen(ruffy, weich(kf, 0.55, 1), -1); }
        else if (t < tV2 + 0.02) { ruhe(ruffy, t, { seed: 21, x: R1, y: BO }); aufKnie(1 - weich(t, tU1 + 0.15, tU1 + 0.85)); if (t > tU1 + 0.8) posenFolge(ruffy, t, [{ t: tU1 + 0.8, pose: 'stehen' }, { t: tU1 + 1.1, pose: 'kampf' }]); }
        else if (t < tU2 - 0.1) { const u = anteil(t, tV2 + 0.02, tV2 + 0.5); ruhe(ruffy, t, { seed: 21, x: R1 - (R1 - R2) * easeAus(u), y: BO }); kf = hinfallen(ruffy, t, tV2 + 0.04, { richtung: -1, dauer: 0.42 }); lockerLiegen(ruffy, weich(kf, 0.55, 1), -1); }
        else { ruhe(ruffy, t, { seed: 21, x: R2, y: BO }); aufKnie(1 - weich(t, tU2 + 0.1, tU2 + 0.8)); const kp = kopfPunkt(ruffy); greifen(ruffy, 'R', [kp[0] - 26, kp[1] - 40], weich(t, tU2 + 0.75, tU2 + 1.05) * (1 - weich(t, tEnd - 0.25, tEnd))); }
        gefuehl(ruffy, kf > 0.3 ? 'schreck' : 'wut'); schauZu(ruffy, kopfPunkt(kata), 1);
        if (t < tP - 0.5) schlag(ruffy, t, tA, { seite: 'R', ziel: [kz0[0] - 40, kz0[1] - 60], dauer: 0.5 });
        else if (t < tV1) schlag(ruffy, t, tP, { seite: 'R', ziel: [kz0[0] - 40, kz0[1] - 40], dauer: 0.5 });
        // Katakuri: weicht beiden Schlägen aus (lehnt sich weg, bevor die Faust kommt), sticht zweimal mit dem Dreizack zu
        ruhe(kata, t, { seed: 22, x: KX, y: BO });
        posenFolge(kata, t, [{ t: t172, pose: 'stehen' }, { t: tA - 0.12, pose: 'ausweichen', halte: 0.3 }, { t: tA + 0.7, pose: 'stehen' }, { t: tP - 0.35, pose: 'stehen' }, { t: tP - 0.12, pose: 'ausweichen', halte: 0.35 }, { t: tP + 0.75, pose: 'stehen' }, { t: tV1 - 0.2, pose: 'dreizack', halte: 0.35 }, { t: tU1, pose: 'stehen' }, { t: tV2 - 0.2, pose: 'dreizack', halte: 0.35 }, { t: tU2 + 0.3, pose: 'stehen' }]);
        gefuehl(kata, t < tV1 ? 'hohn' : 'ernst'); schauZu(kata, kopfPunkt(ruffy), 1);
        // Vor-Bild: blasse Ruffy-Silhouette schlägt 0,5 s vorher zu; rote Augen
        const kz = kopfPunkt(kata), g0 = tP - 0.62, gAn = t > g0 && t < tP - 0.08, m = ruffy.wurzel.scale.x;
        geistR.setze(RX + 30, BO, m * 0.98, gAn);
        const av = t > tZ - 0.55 && t < tP + 0.3;
        augen.forEach((a, i) => { a.visible = av; a.position.x = kz[0] - 13 + i * 26; a.position.y = kz[1] + 6; a.scale.setScalar(0.8 + 0.3 * Math.sin(t * 9)); });
        const mp = kopfPunkt(ruffy);
        bl.setze(mp[0] + 24, mp[1] - 52 - 90 * anteil(t, tU2 + 0.1, tU2 + 0.9) ** 2, 0.8, t > tU2 + 0.1 && t < tU2 + 0.9);
        sch.setze(ruffy, BO, kf > 0.8);
        utFest(b, t, [[wort(172, 'in'), satz(173).start, 'unten']]);                       // Endfix: „in die Zukunft sieht“ lag in der Totale auf Ruffys Kopf
        kamera(b, t, [
          { t: t172, auf: [ruffy, kata] },                                             // Ruffy rennt an und schlägt – daneben
          { t: tA + 0.45, punch: ruffy, zoom: 1.3, tiefer: 0.5 },                      // Ruffy, wütend
          { t: tZ - 0.55, punch: kata, zoom: 2.3, tiefer: 0.05 },                      // Katakuris Augen glühen rot: er sieht die Zukunft
          { t: tP - 0.66, auf: [ruffy, kata] },                                        // das Vor-Bild schlägt, Katakuri lehnt sich weg, dann der echte Schlag ins Leere
          { t: tV1 - 0.25, auf: [ruffy, kata], zoom: 0.8 },                            // der Dreizack trifft, Ruffy fliegt
          { t: tU1 - 0.1, x: R1 + 40, y: 800, zoom: 1.25 },                            // von nah: er stemmt sich auf ein Knie und steht
          { t: tV2 - 0.3, auf: [kata] },                                               // Katakuri stößt wieder zu
          { t: tV2 + 0.06, x: R2 - 250, y: 790, zoom: 1.2 },                           // Ruffy liegt wieder
          { t: tU2 - 0.1, auf: [ruffy, kata] },                                        // er steht wieder auf, wischt sich das Blut ab
        ]);
        autoUt(b, [ruffy, kata]); fertig(ruffy); fertig(kata);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ N05 (174): Sieg und Flucht
  { id: 'N05', von: 174, bis: 174, ut: 'auto', stark: ['gewinnst', 'rennst', 'Kaiserin'], ein: { art: 'klinge', richtung: 'rechts' },
    baue(b) {
      const t0 = satz(174).start, tG = wort(174, 'gewinnst'), tR = wort(174, 'rennst'), tK = wort(174, 'Kaiserin');
      const A = bauen(b, () => legeOrt(b, baueKI, { teil: 'spiegelwelt' })), B = bauen(b, () => legeOrt(b, baueMeer, { zeit: 'sturm' }));
      const ortA = A.r, ortB = B.r;
      const RX = 500, KX = 900;
      const ruffy = figur(b, erstelleRuffy19, { x: RX, y: BO, massstab: 0.38, ebene: 62, name: 'ruffy' });
      const kata = figur(b, erstelleKatakuri, { x: KX, y: BO, massstab: 0.34, ebene: 63, name: 'kata' });
      const wy = 380;
      const sunny = stelle(b, erstelleSunny, { x: 600, y: wy + 40, massstab: 0.22, ebene: 52, zustand: {} });
      const ruffy2 = figur(b, erstelleRuffy19, { x: 600, y: wy + 60, massstab: 0.17, ebene: 55, name: 'ruffy2', schatten: false });
      const crew = [figur(b, erstelleZoroX, { x: 600, y: wy + 60, massstab: 0.16, ebene: 54, name: 'zoro', fassung: 'nach2', schatten: false }),
        figur(b, erstelleNamiX, { x: 600, y: wy + 60, massstab: 0.155, ebene: 54, name: 'nami', fassung: 'nach2', schatten: false }),
        figur(b, erstelleSanjiX, { x: 600, y: wy + 60, massstab: 0.16, ebene: 54, name: 'sanjiC', fassung: 'nach2', schatten: false })], cx = [-205, 20, 120];
      const mom = figur(b, erstelleBigMom, { x: 0, y: wy, massstab: 0.11, ebene: 44, name: 'mom', schatten: false });
      const welle = riesenwelle(b, 46, { breite: 900, hoehe: 460 });
      const hut = dunklerHut(b, 68), schK = flaeche(b.stil, ellipse(0, 0, 100, 13, 0, 24), 0x000000, { ordnung: 1, alpha: 0.38 }); b.ebene(schK, 61); schK.visible = false;
      const fk = funken(b, { x: KX - 40, y: BO + 0.34 * 1850, t0: tG + 0.22, anzahl: 12, seed: 4, groesse: 22, dauer: 0.7 });
      return { zeichne(t) {
        const inB = t >= tR + 0.35;
        A.zeige(!inB); B.zeige(inB);
        (inB ? ortB : ortA).zeichne(t);
        // Teil A: Sieg – Katakuri sackt auf die Knie und kippt auf den Rücken, Ruffy wirft ihm den Hut über den Mund und sinkt selbst auf die Knie
        ruffy.wurzel.visible = kata.wurzel.visible = !inB;
        if (!inB) {
          ruhe(ruffy, t, { seed: 31, x: RX, y: BO }); posenFolge(ruffy, t, [{ t: t0, pose: 'kampf' }]); gefuehl(ruffy, t < tG + 0.6 ? 'schrei' : 'grinsen');
          const kz = [KX - 10, BO + 0.34 * 1880];
          schlag(ruffy, t, tG + 0.2, { seite: 'R', ziel: [kz[0] - 15, kz[1] - 15], dauer: 0.5 });
          ruhe(kata, t, { seed: 32, x: KX + 150 * weich(t, tG + 0.5, tG + 0.95), y: BO }); gefuehl(kata, 'schreck');
          posenFolge(kata, t, [{ t: tG + 0.22, pose: 'stehen' }, { t: tG + 0.5, pose: (f) => { f.pose('stehen'); knien(f, 1, { bein: 'beide', haende: null }); f.knochen.brust.rotation.z = -0.2; f.knochen.kopf.rotation.z = -0.2; }, halte: 0.08 }, { t: tG + 0.95, pose: (f) => { f.pose('liegen_ruecken'); f.knochen.becken.rotation.z = -1.5708; f.knochen.kopf.rotation.z = 0.08; f.knochen.hals.rotation.z = 0.1; } }]);
          fk.zeichne(t);
          const kp = kopfPunkt(kata), wx = kata.wurzel.position.x, lieg = weich(t, tG + 0.85, tG + 0.97);
          schK.visible = lieg > 0.5; schK.position.x = (kp[0] + wx) / 2; schK.position.y = BO + 2; schK.scale.set(Math.abs(kp[0] - wx) / 200 + 0.5, 1, 1);
          // der Hut: liegt schon in Ruffys linker Hand, er wirft ihn mit Schwung
          const h0 = tG + 0.98, h1 = tG + 1.36, hu = anteil(t, h0, h1);
          greifen(ruffy, 'L', [RX + 120, BO + 520], weich(t, tG + 0.5, tG + 0.75) * (1 - weich(t, h0 - 0.12, h0)));
          schlag(ruffy, t, h0, { seite: 'L', ziel: [RX + 260, BO + 520], dauer: 0.4 });
          knien(ruffy, weich(t, h1, h1 + 0.4), { bein: 'beide' });
          const ha = handPunkt(ruffy, 'L');
          const hx = mische(ha[0], kp[0] + 4, ease(hu)), hy = mische(ha[1] + 20, kp[1] + 4, ease(hu)) + 150 * Math.sin(Math.PI * hu);
          hut.setze(hx, hy, hu > 0 && hu < 1 ? hu * 5 : hu >= 1 ? -1.45 : 0.1, hu < 1 ? 0.3 : 0.36, t > tG + 0.6);
        }
        if (inB) { hut.setze(0, 0, 0, 1, false); schK.visible = false; }
        // Teil B: Flucht – die Sunny springt über die Wellen, die Crew jubelt an Deck, Big Mom reitet auf der Riesenwelle hinterher und greift nach dem Schiff
        ruffy2.wurzel.visible = mom.wurzel.visible = sunny.wurzel.visible = inB; for (const c of crew) c.wurzel.visible = inB;
        const hop = 70 * Math.abs(Math.sin((t - tR) * 3.1)) * (1 - weich(t, tK + 0.5, tK + 0.9));
        const ux = 790 + 30 * Math.sin(t * 1.3), uy = wy + 10 + 8 * Math.sin(t * 2.1) + hop;
        sunny.wurzel.position.set(ux, uy, 0); sunny.zustand.wiegen = 1; sunny.zustand.wind = 1; sunny.aktualisiere();
        ruhe(ruffy2, t, { seed: 33, x: ux - 90, y: uy + 118 }); gefuehl(ruffy2, 'lachen'); schauZu(ruffy2, [ux - 600, uy + 300], 1);
        if (inB) { jubeln(ruffy2, t, 0.8 * (1 - weich(t, tK + 0.5, tK + 0.9)), { seed: 2 }); crew.forEach((c, i) => { ruhe(c, t, { seed: 35 + i, x: ux + cx[i], y: uy + 118 }); jubeln(c, t, 1, { seed: i * 1.7 }); gefuehl(c, 'lachen'); }); }
        const wx = (t < tK + 0.9 ? 300 : 150) + 40 * Math.sin(t * 1.1);
        welle.zeichne(t, wx, wy - 120, inB);
        ruhe(mom, t, { seed: 34, x: wx - 50, y: wy + 215 + 14 * Math.sin(t * 2.6) }); gefuehl(mom, t < tK ? 'wut' : 'hohn');
        posenFolge(mom, t, [{ t: tR, pose: 'rennen_wuetend' }]);
        if (inB) greifen(mom, 'L', [wx + 260, wy + 640], weich(t, tK - 0.5, tK - 0.1));
        kamera(b, t, [
          { t: t0, auf: [ruffy, kata] },                                               // Ruffys Faust trifft, Katakuri sackt zusammen
          { t: tG + 0.8, x: (RX + KX) / 2 + 300, y: 840, zoom: 0.88 },                 // Katakuri liegt, Ruffy wirft ihm den Hut über den Mund
          { t: tR + 0.35, x: 660, y: 1010, zoom: 0.8 },                                // Meer: die Sunny springt, Big Mom auf der Welle dahinter
          { t: tK - 0.2, punch: mom, zoom: 1.2, tiefer: 0.3 },                         // Big Mom
          { t: tK + 0.9, x: ux - 60, y: wy + 520, zoom: 1.2, fahrt: [60, 0] },         // Sunny von hinten
        ]);
        autoUt(b, inB ? [ruffy2, mom, ...crew] : [ruffy, kata]); fertig(ruffy); fertig(kata); fertig(ruffy2); fertig(mom); for (const c of crew) fertig(c);
      } };
    } },
];
