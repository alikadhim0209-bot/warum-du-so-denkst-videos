// _test.js – drei kurze Testszenen für den Motor (nur mit o=test:1). Zeigt zugleich, wie eine Szene aufgebaut ist.
// Übergänge umschalten: o=test:1;ue:klinge  (alle Arten siehe motor/uebergang.js)
import * as THREE from 'three';
import { erstelleSchwertkaempfer, poseStehenGriff } from '../flach2d/figur_schwertkaempfer.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, woerterVon, weich, mische, huegel } from '../motor/zeit.js';
import { merkeRuhe, haltung, mischePosen, lesePose, atmen, blinzeln, sprechen, gehenVorn, gehenSeite } from '../motor/bewegung2d.js';
import { form, flaeche, strahlen, banner, schriftKnall, funken, schnittlinie, tempolinien, wackeln, staub, blaetter, regen, nebel, blasen, blut, zahlZaehler } from '../motor/effekte2d.js';
import { rahmen, schild, aufdruck } from '../motor/markenzeichen2d.js';

const rechteck = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function bodenSchatten(b, x, y, breite = 190) {
  const m = flaeche(b.stil, ellipse(x, y, breite, breite * 0.11), 0x000000, { alpha: 0.22 });
  return m;
}

export const szenen = [
  // ---------- 1: Zoro spricht vor Strahlen, Kamera fährt heran, Effekte ----------
  { id: 'test1', von: 1, bis: 3, ut: 'unten', stark: ['Zoro', 'beste', 'zweitausendundein'],
    baue(b) {
      const hg = strahlen(b, { x: 540, y: 1100 });
      const boden = new THREE.Group();
      boden.add(flaeche(b.stil, rechteck(-800, -600, 1900, 250), 0x2c6a38), bodenSchatten(b, 540, 228));
      b.ebene(boden, 30);
      const fig = erstelleSchwertkaempfer(b.stil, { x: 540, y: 230, variante: 'zoro' });
      poseStehenGriff(fig); merkeRuhe(fig);
      b.ebene(fig.wurzel, 60);
      const t1 = satz(1).start, t2 = satz(2).start, t3 = satz(3).start;
      const bn = banner(b, 'RORONOA ZORO', { von: t1 + 0.4, bis: t2 });
      const linien = tempolinien(b, { punkt: [540, 1250], von: t2 + 0.2, bis: t2 + 1.3 });
      const tK = wort(2, 'verlierst');
      const knall = schriftKnall(b, 'SCHING!', 520, 620, tK, { dreh: -0.12, fest: true, groesse: 130 })   // fest am Bild, unter dem Gesicht;
      const fu = funken(b, { x: 520, y: 620, t0: tK, fest: true, ebene: 94 });
      const schnitt = schnittlinie(b, { x1: 60, y1: 500, x2: 1000, y2: 1500, t0: tK - 0.12, fest: true });
      return {
        auge: () => b.bildVon(fig.knochen.lid_R, 0, -8),               // rechtes (offenes) Auge im Bild → für Zoom-Übergang
        zeichne(t, tl) {
          haltung(fig, 'ruhe');
          atmen(fig, t); sprechen(fig, t, woerterVon(1, 3)); blinzeln(fig, t, 11);
          fig.aktualisiere();
          const nah = weich(t, t1 + 0.2, t2), ganz = weich(t, t3 - 0.3, t3 + 0.8);
          b.schaue(540, mische(mische(1060, 1560, nah), 1500, ganz), mische(mische(0.86, 1.5, nah), 1.7, ganz), 0.03 * Math.sin(t * 0.7));   // Kopf bleibt unter dem Banner
          wackeln(b, t, tK, { staerke: 22 });
          hg.zeichne(t); bn.zeichne(t); linien.zeichne(t); knall.zeichne(t); fu.zeichne(t); schnitt.zeichne(t);
        },
      };
    } },

  // ---------- 2: Landschaft mit Parallaxe, eine Figur geht seitlich vor der anderen vorbei ----------
  { id: 'test2', von: 4, bis: 6, ut: 'unten', ein: { art: 'zoomPunkt', punkt: (alt) => alt.auge() },
    baue(b) {
      const st = b.stil;
      b.hintergrund = new THREE.Color(0x9fd4f0);
      const himmel = new THREE.Group();
      himmel.add(flaeche(st, rechteck(-600, -400, 1700, 2500), 0x9fd4f0), form(st, ellipse(800, 1560, 110, 110), 0xffe98a, { ordnung: 1 }));
      b.ebene(himmel, 2, { parallaxe: 0.08 });
      const berge = new THREE.Group();
      berge.add(form(st, [[-700, 500], [-200, 1150], [150, 820], [520, 1280], [900, 860], [1300, 1180], [1900, 500]], 0x7fae8a, { ordnung: 0 }));
      b.ebene(berge, 15, { parallaxe: 0.35 });
      const wiese = new THREE.Group();
      wiese.add(form(st, rechteck(-900, -700, 2200, 330), 0x6fb04e, { ordnung: 0 }), flaeche(st, rechteck(-900, 150, 2200, 210), 0xd9c08a, { ordnung: 1 }));
      wiese.add(schild(b, { x: 180, y: 560, breite: 250, pfosten: 250, ordnung: 10 }));
      wiese.add(bodenSchatten(b, 700, 268));
      b.ebene(wiese, 35);
      const steht = erstelleSchwertkaempfer(st, { x: 700, y: 270, variante: 'zoro', massstab: 0.8 });
      poseStehenGriff(steht); merkeRuhe(steht);
      b.ebene(steht.wurzel, 58);
      const geht = erstelleSchwertkaempfer(st, { x: 150, y: 200, variante: 'zoro_alt', massstab: 0.86 });
      poseStehenGriff(geht); merkeRuhe(geht);
      b.ebene(geht.wurzel, 62);
      const t4 = satz(4).start, t6 = satz(6).start, tEnde = satz(7).start;
      const lauf = { x0: 150, x1: 960, t0: t4 + 0.6, t1: t6 + 0.6 };
      const st1 = staub(b, { x: 150, y: 205, t0: lauf.t0 + 0.1, breite: 120 });
      const bl = blaetter(b, { anzahl: 9, seed: 5 });
      return {
        zeichne(t) {
          haltung(steht, 'ruhe'); atmen(steht, t, { phase: 0.3 }); blinzeln(steht, t, 21); steht.aktualisiere();
          haltung(geht, 'ruhe'); atmen(geht, t); gehenSeite(geht, t, lauf); blinzeln(geht, t, 22); geht.aktualisiere();
          b.schaue(mische(430, 760, weich(t, lauf.t0, lauf.t1)), 900 + 30 * Math.sin(t * 0.5), mische(1.0, 1.12, weich(t, t4, tEnde)), 0);
          st1.zeichne(t); bl.zeichne(t);
        },
      };
    } },

  // ---------- 3: Raum mit Bilderrahmen, Gehen von vorn, Posen mischen, Zähler, Wetter-Effekte ----------
  { id: 'test3', von: 7, bis: 9, ut: { std: 'mitte', 9: 'unten' }, ein: { art: 'klinge', punkt: [540, 1000], winkel: 0.6, rechteck: [180 + 540 - 760, 560 + 960 - 900, 220] },
    baue(b) {
      const st = b.stil;
      const wand = new THREE.Group();
      wand.add(flaeche(st, rechteck(-700, 300, 1800, 2600), 0xe6d3ad), flaeche(st, rechteck(-700, 300, 1800, 372), 0x8a5a33, { ordnung: 1 }));
      for (let x = -600; x < 1800; x += 300) wand.add(flaeche(st, rechteck(x, 372, x + 8, 2600), 0xcdb98f, { ordnung: 1 }));
      wand.add(rahmen(b, { x: 250, y: 1500, breite: 300, ordnung: 10 }));
      b.ebene(wand, 12, { parallaxe: 0.85 });
      const boden = new THREE.Group();
      boden.add(form(st, rechteck(-900, -700, 2200, 300), 0xb98a54, { ordnung: 0 }), bodenSchatten(b, 560, 216));
      const kiste = form(st, rechteck(820, 250, 1060, 470), 0xa8733f, { ordnung: 2 });
      boden.add(kiste, aufdruck(b, { x: 940, y: 360, breite: 150, ordnung: 5 }));
      b.ebene(boden, 34);
      const fig = erstelleSchwertkaempfer(st, { x: 560, y: 218, variante: 'zoro_alt', massstab: 0.92 });
      poseStehenGriff(fig); merkeRuhe(fig);
      b.ebene(fig.wurzel, 60);
      // Pose „Arm hoch“: aus der Ruhe ableiten (nur der rechte Arm ändert sich)
      const ruhe = lesePose(fig);
      const armHoch = { ...ruhe, oberarm_R: ruhe.oberarm_R - 2.3, unterarm_R: ruhe.unterarm_R - 0.5, hand_R: ruhe.hand_R - 0.2, brust: 0.03 };
      const t7 = satz(7).start, t8 = satz(8).start, t9 = satz(9).start, tEnde = satz(10).start;
      const zaehler = zahlZaehler(b, { von: 2000, bis: 2001, t0: t8 + 0.5, dauer: 0.6, x: 250, y: 1130, groesse: 130 });
      const nb = nebel(b, { y: 380, hoehe: 260 }), bs = blasen(b, { anzahl: 8, seed: 4 }), rg = regen(b, { anzahl: 50 });
      const bt = blut(b, { x: 640, y: 1100, t0: t9 + 0.5, winkel: 0.5 });
      return {
        zeichne(t) {
          mischePosen(fig, ruhe, armHoch, huegel(t, t8 + 0.2, t9 + 0.3, 0.5), false);
          atmen(fig, t);
          gehenVorn(fig, t, { staerke: huegel(t, t7 + 0.2, t8, 0.4), arme: false });
          sprechen(fig, t, woerterVon(9, 9)); blinzeln(fig, t, 31);
          fig.aktualisiere();
          b.schaue(540 + 40 * Math.sin(t * 0.6), mische(960, 1040, weich(t, t7, t9)), mische(1.0, 1.18, weich(t, t8, tEnde)), 0.05 * Math.sin(t * 0.9));
          rg.gruppe.visible = t < t8; bs.gruppe.visible = t >= t9;
          zaehler.gruppe.visible = t >= t8 + 0.3 && t < t9;
          zaehler.zeichne(t); nb.zeichne(t); bs.zeichne(t); rg.zeichne(t); bt.zeichne(t);
        },
      };
    } },
];
