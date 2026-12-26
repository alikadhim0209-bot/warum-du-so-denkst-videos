// sz_B03.js – Szene B03 (Sätze 18–19): Schatzbaum. „Dein einziger Freund heißt Sabo. Zusammen stehlt ihr Geld … in einem Baum.“
// BAUPLAN Abschnitt 5, Zeile B03. Ort corvo_berg 'baumhaus' (Tag). Figuren: Ace Kind, Sabo Kind. Beide Sätze spricht der Erzähler: alle Münder zu.
// Einstellungen (jede ein harter Schnitt an einem Wort, Zeiten nur aus zeiten.json):
//   1 ace     S18 Anfang     Ace kommt unter den Ast und schaut hoch (Reaktionsbild, weil „Sabo“ erst nach 1,7 s fällt)
//   2 sabo    S18 „Sabo“     Sabo steht auf dem Ast, grinst herunter und winkt
//   3 rennen  S19 „Geld“     beide rennen zum Schatzbaum, die Taschen voll, Münzen springen heraus (Kamera fährt mit)
//   4 loch    S19 „versteckt“ beide stehen am Baumloch und lassen Münzen in die Kiste fallen
//   5 muenzen S19 „Baum“     Punch-in auf das Baumloch: Hände, Münzen, Schatzkiste (kein Kopf im Bild)
import * as THREE from 'three';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleSchatzkiste } from '/flach2d/dinge_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { satz, wort, weich, klemme, zufall } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { ruhe, gehen, rennen, greifen, winken, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, gruppe } from './hilf_plus.js';
import { einstellungen, kam, zoomFuer, stelle, ohneBlessuren } from './hilf_ace.js';

const M = 0.55;                                                     // Maßstab der Kinder in diesem Film
const GOLD = 0xf2cc4e, GOLD_S = 0xb08a1e, GOLD_G = 0xfff6b8;

// ---------------------------------------------------------------- eigene Dinge dieser Szene
/** Eine Münze (Gruppe): Rand, Fläche, Glanz. Radius r in Welt-Pixeln. */
function muenze(b, r = 11, ordnung = 0) {
  const o = form(b.stil, ellipse(0, 0, r, r, 0, 14), GOLD, { kontur: 0.42, ordnung });
  o.add(flaeche(b.stil, ellipse(0, 0, r * 0.62, r * 0.62, 0, 12), GOLD_S, { ordnung: ordnung + 0.6 }));
  o.add(flaeche(b.stil, ellipse(-r * 0.12, r * 0.14, r * 0.5, r * 0.5, 0, 12), GOLD, { ordnung: ordnung + 0.7 }));
  o.add(flaeche(b.stil, ellipse(-r * 0.3, r * 0.34, r * 0.2, r * 0.13, 0.6, 8), GOLD_G, { ordnung: ordnung + 0.8 }));
  return o;
}
/**
 * Volle Hosentasche: Beule in der Farbe der Hose, oben schauen Münzen heraus. Liegt eine halbe Ebene HINTER der Figur,
 * so ragt nur die Beule außen an der Hüfte heraus und keine Hand wird verdeckt. Je Bild: tasche.zeichne(an).
 */
function tasche(b, fig, X, farbe, schatten) {
  const g = gruppe(b, (fig.ebene ?? 62) - 0.4), s = X === 'L' ? 1 : -1;
  for (const [x, y, r] of [[s * 7, 30, 9], [-s * 9, 27, 8.5], [s * 20, 22, 8]]) { const c = muenze(b, r, 0); c.position.set(x, y, 0); g.add(c); }
  g.add(form(b.stil, [[-s * 22, 24], [s * 6, 27], [s * 27, 18], [s * 33, -6], [s * 26, -30], [s * 4, -40], [-s * 22, -34]], farbe, { kontur: 0.55, ordnung: 2 }));
  g.add(flaeche(b.stil, [[s * 14, -34], [s * 27, -27], [s * 32, -8], [s * 28, 8], [s * 21, -10]], schatten, { ordnung: 2.6 }));
  return { gruppe: g, zeichne(an) {
    g.visible = !!an && fig.wurzel.visible; if (!g.visible) return;
    const mx = Math.abs(fig.wurzel.scale.x) / M, p = punktWelt(fig, 'oberschenkel_' + X, [0, 0]);
    g.position.set(p[0] + s * 17 * mx, p[1] + 4, 0); g.scale.set(mx, 1, 1);
  } };
}
/** Kleiner Funkel-Stern (deckend weiß mit goldenem Rand). */
function stern(b, g, ordnung = 0) {
  const pts = [[0, 1], [0.26, 0.26], [1, 0], [0.26, -0.26], [0, -1], [-0.26, -0.26], [-1, 0], [-0.26, 0.26]].map(([x, y]) => [x * 14, y * 14]);
  const o = form(b.stil, pts, 0xffffff, { kontur: 0.3, konturFarbe: GOLD_S, ordnung }); g.add(o); return o;
}

/**
 * Ferne Rauchsäule vom Müllberg, hinter der fernen Baumreihe (der Müllberg des Orts liegt außerhalb jedes Bildausschnitts).
 * Deckende Ballen, steigen auf, wachsen und treiben nach rechts. Erst alle Ränder, dann alle Flächen: so verschmelzen die Ballen
 * zu einer Fahne mit einem einzigen Rand. Je Bild: r.zeichne(t).
 */
function rauchSaeule(b, x, y, { n = 13, hoehe = 520, drift = 80, dauer = 9 } = {}) {
  const g = gruppe(b, 13, { parallaxe: 0.45 }), ballen = [];
  for (let i = 0; i < n; i++) {
    const pts = []; for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2, r = 44 * (1 + 0.15 * Math.sin(3 * a + i) + 0.08 * Math.sin(5 * a + 2 * i)); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.82]); }
    const o = new THREE.Object3D();
    o.add(flaeche(b.stil, pts.map(([px, py]) => [px * 1.07, py * 1.07]), 0xa4aaa4, { ordnung: 0 }));
    o.add(flaeche(b.stil, pts, 0xd8d8d0, { ordnung: 1 }));
    g.add(o); ballen.push(o);
  }
  return { gruppe: g, zeichne(t) {
    ballen.forEach((o, i) => {
      const u0 = t / dauer + i / n, u = u0 - Math.floor(u0), gr = Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.6 * (0.5 + u * 1.0);
      o.position.set(x + drift * u * u + 12 * Math.sin(u * 7 + i * 2.4), y + hoehe * u, 0); o.scale.set(gr, gr, 1); o.rotation.z = u * 1.2 + i;
    });
  } };
}

const ARM = ['oberarm_L', 'oberarm_R', 'unterarm_L', 'unterarm_R'];
/**
 * Rennen mit ruhigen Armen: Jede Hand bleibt auf ihrer Körperseite. In der Dreiviertel-Ansicht des Motors schwingt die Hand sonst
 * vor die Körpermitte und verschwindet hinter dem Rumpf (sieht aus wie „Hand auf dem Rücken“). Darum: Armwinkel der Ruhe merken,
 * rennen() rechnen lassen, den Schwung nach vorn auf 15 % und nach hinten auf 50 % dämpfen (wie armeRuhig in sz_B04.js).
 */
function renne(fig, t, o, vor = 0.15, hinten = 0.5) {
  const K = fig.knochen, d = Math.sign(o.x1 - o.x0) || 1;
  ruhe(fig, t, { seed: o.seed });
  const r0 = ARM.map((n) => K[n].rotation.z);
  const r = rennen(fig, t, o);
  ARM.forEach((n, i) => { const dz = K[n].rotation.z - r0[i]; K[n].rotation.z = r0[i] + dz * (dz * d > 0 ? vor : hinten); });
  return r;
}

export const szene = {
  id: 'B03', von: 18, bis: 19, ut: 'auto', stark: ['Freund', 'Sabo', 'Geld', 'Baum'], ein: { art: 'reissschwenk', richtung: 'links' },
  baue(b) {
    // ---------- 1. Ort, Dinge, Figuren (einmal)
    const ort = legeOrt(b, baueBerg, { teil: 'baumhaus', zeit: 'tag', leute: false }), BO = ort.boden, loch = ort.anker.baumloch;
    const GY = BO - 12;                                              // Standlinie der Kinder (etwas vor dem Stamm)
    const KX = loch[0] + 8, KY = loch[1] - 42;                       // Mitte des Goldhaufens (Ziel der Münzen)
    gruppe(b, 39).add(flaeche(b.stil, ellipse(loch[0] + 10, loch[1] - 30, 70, 94, 0, 28), 0x120c08));   // dunkler Grund im Loch: deckt die losen Münzen des Orts, dort steht jetzt die Kiste
    stelle(b, erstelleSchatzkiste, { x: KX, y: KY - 20, massstab: 0.18, ebene: 40, zustand: { auf: 1 } });   // offene Schatzkiste im Baumloch
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: 1920, y: GY, massstab: M, ebene: 62, name: 'ace' }));
    const sabo = figur(b, erstelleSaboKind, { x: 650, y: GY, massstab: M, ebene: 64, name: 'sabo', hut: true });
    const kopfUnten = (f) => kopfPunkt(f)[1] - f.wurzel.position.y - masse(f).kopfH * 0.52 * M;   // Unterkante des Kopf-Rahmens über dem Standort
    const kinnY = GY + Math.min(kopfUnten(ace), kopfUnten(sabo));
    const taschen = [tasche(b, ace, 'L', 0x45405a, 0x2a2640), tasche(b, ace, 'R', 0x45405a, 0x2a2640), tasche(b, sabo, 'L', 0xd9d2bc, 0xa39b82), tasche(b, sabo, 'R', 0xd9d2bc, 0xa39b82)];
    // Der ferne Hang des Orts endet unten bei y = 400. Beim Blick hoch zum Ast (Einstellung 2) sähe man darunter einen hellen Streifen.
    // Darum hier dieselbe Farbe weiter nach unten (gleiche Parallaxe wie der Hang, Ebene knapp darüber). Am Boden deckt ihn die Wiese.
    gruppe(b, 10.4, { parallaxe: 0.3 }).add(flaeche(b.stil, [[-3200, -900], [6000, -900], [6000, 412], [-3200, 412]], 0x9fbfab));
    const mg = gruppe(b, 66), wurf = [], spur = [];                  // fliegende Münzen: vor beiden Figuren
    for (let i = 0; i < 6; i++) { const c = muenze(b, 11, i); mg.add(c); wurf.push(c); }
    for (let i = 0; i < 6; i++) { const c = muenze(b, 11, 10 + i); mg.add(c); spur.push(c); }
    const fg = gruppe(b, 41), funkel = [0, 1, 2, 3].map((i) => stern(b, fg, i));
    const qualm = rauchSaeule(b, 1440, 1080);                         // Rauch vom Müllberg: steht in Einstellung 1 rechts hinter dem Wald

    // ---------- 2. Zeiten: nur über satz() und wort()
    const t18 = satz(18).start, tSabo = wort(18, 'Sabo'), tZus = satz(19).start, tGeld = wort(19, 'Geld'), tVer = wort(19, 'versteckt'), tBaum = wort(19, 'Baum'), tEnde = satz(20).start;

    // ---------- 3. Plätze
    const AX1 = 1920;                                                // Ace rechts neben der Astspitze (Einstellung 1): kein Ast über dem Kopf
    const SX1 = 1440, astY = 1120 + ((SX1 - 960) / 740) * 70 - 8;     // Sabo steht auf dem rechten Ast (Oberkante des Asts an dieser Stelle)
    const rA = { x0: -1061, x1: 829, t0: tGeld - 0.5, t1: tVer + 0.3, seed: 4, y: GY, schritt: 185 };   // Ace rennt voraus (von links zum Baum), beim Schnitt schon in vollem Lauf
    const rS = { x0: -1311, x1: 579, t0: tGeld - 0.46, t1: tVer + 0.34, seed: 7, y: GY + 4, schritt: 175 };   // Sabo dicht dahinter
    const laufX = (r, t) => r.x0 + (r.x1 - r.x0) * klemme((t - r.t0) / (r.t1 - r.t0));
    const mitte = (t) => (laufX(rA, t) + laufX(rS, t)) / 2 + 30;      // Bildmitte der Mitfahrt (etwas Luft in Laufrichtung)
    const AX3 = 952, SX3 = 648;                                      // am Baumloch: Sabo links, Ace rechts vom Loch
    const zG = zoomFuer(ace, 0.5), zA = zoomFuer(ace, 0.56), zNah = 3.2;

    // ---------- 4. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const E = einstellungen('B03', [
      [t18,   'ace',     { x: AX1 - 16, y: GY + 327, zoom: zA }],                                    // GK Ace kommt und schaut hoch (Luft in Blickrichtung)
      [tSabo, 'sabo',    { x: SX1 - 20, y: astY + 400, zoom: zG }],                                  // HT Sabo auf dem Ast (Ace bleibt rechts unten draußen)
      [tGeld, 'rennen',  { x: mitte(tGeld), y: GY + 372, zoom: zG, fahrt: [mitte(tVer) - mitte(tGeld), 0] }],   // GK beide, Mitfahrt
      [tVer,  'loch',    { x: loch[0], y: GY + 272, zoom: 1.5 }],                                    // GK beide am Baumloch: die Kiste liegt über dem Schriftband
      [tBaum, 'muenzen', { x: loch[0] + 2, y: kinnY - 40 - 960 / zNah, zoom: zNah, ruhig: true }],        // PI Baumloch: Bildoberkante liegt unter den Köpfen
    ], tEnde);

    return { zeichne(t) {
      ort.zeichne(t); qualm.zeichne(t);                                                              // Wolken, Möwen, Krähen, Nebel, Laub, Strickleiter schwingt, dazu der Rauch vom Müllberg
      const ph = t < tGeld ? 1 : t < tVer ? 2 : 3;                                                   // 1 Ast · 2 Rennen · 3 Baumloch (harte Wechsel an den Schnitten)

      // ---------- 5. Grundhaltung, Posen, Zusätze
      if (ph === 1) {
        gehen(ace, t, { x0: AX1 + 150, x1: AX1, t0: t18 - 0.35, t1: t18 + 0.55, seed: 4, y: GY });      // zwei Schritte auf den Baum zu, dann steht er
        schauZu(ace, [SX1 + 40, astY + 520], weich(t, t18 + 0.35, t18 + 0.85));                        // Blick hoch zum Ast
        gefuehl(ace, t < tSabo - 0.5 ? 'ernst' : 'grinsen');
        ruhe(sabo, t, { seed: 9, x: SX1, y: astY });
        winken(sabo, t, 'R', weich(t, tSabo + 0.1, tSabo + 0.4) * (1 - weich(t, tZus + 0.3, tZus + 0.65)));   // rechte Hand (im Bild links), bleibt auf ihrer Seite
        schauZu(sabo, [AX1, GY + 520], 0.9);
        gefuehl(sabo, t >= tZus + 0.3 ? 'lachen' : 'standard');
      } else if (ph === 2) {
        renne(ace, t, rA); renne(sabo, t, rS);
        gefuehl(ace, 'grinsen'); gefuehl(sabo, 'lachen');
      } else {
        ruhe(ace, t, { seed: 4, x: AX3, y: GY }); ruhe(sabo, t, { seed: 9, x: SX3, y: GY });
        const wipp = (ph0) => 7 * Math.sin(t * 13 + ph0);                                               // die Hand schüttelt die Münzen heraus
        greifen(sabo, 'L', [loch[0] - 50, loch[1] + 62 + wipp(0)], 1, { hand: 'offen' }); sabo.zustand.arm.L = 'vor';   // Sabos linke Hand (im Bild rechts) zum Loch
        greifen(ace, 'R', [loch[0] + 56, loch[1] + 58 + wipp(1.9)], 1, { hand: 'offen' }); ace.zustand.arm.R = 'vor';   // Aces rechte Hand (im Bild links) zum Loch
        schauZu(ace, [KX, KY], 0.9); schauZu(sabo, [KX, KY], 0.9);
        gefuehl(ace, 'grinsen'); gefuehl(sabo, 'standard');
      }

      // ---------- 6. Kamera, Untertitel-Lage, zeichnen
      kam(b, t, E, { ort });
      autoUt(b, [ace, sabo]);
      fertig(ace); fertig(sabo);

      // ---------- 7. Dinge: volle Taschen, Münzen, Funkeln (alles nur aus t)
      for (const ta of taschen) ta.zeichne(ph >= 2);
      // Münzen springen beim Rennen aus den Taschen und bleiben liegen
      spur.forEach((c, i) => {
        const r = i % 2 ? rS : rA, ts = tGeld - 0.2 + i * 0.27 + 0.1 * zufall(31, i), u = t - ts;
        c.visible = ph === 2 && u > 0; if (!c.visible) return;
        const x0 = laufX(r, ts) - 20, y0 = r.y + 255, vx = 150 + 120 * zufall(32, i), vy = 420 + 160 * zufall(33, i), g = 2400, yB = r.y + 10;
        const tF = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - yB))) / g;                                    // Flugzeit bis zum Boden
        let x, y;
        if (u < tF) { x = x0 + vx * u; y = y0 + vy * u - 0.5 * g * u * u; }
        else { const v = u - tF, vy2 = 300, tH = (2 * vy2) / g; x = x0 + vx * tF + vx * 0.5 * Math.min(v, tH); y = v < tH ? yB + vy2 * v - 0.5 * g * v * v : yB; }
        const liegt = u >= tF + 0.25;
        c.position.set(x, y, 0); c.scale.set(liegt ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(u * 17 + i)), liegt ? 0.5 : 1, 1);
      });
      // am Baumloch: Münzen fallen aus beiden Händen in die Kiste
      wurf.forEach((c, i) => {
        const links = i % 2 === 0, hand = links ? handPunkt(sabo, 'L') : handPunkt(ace, 'R'), dauer = 0.36, takt = 0.42;
        const u0 = (t - tVer - 0.12 - (i >> 1) * (takt / 3) - (links ? 0 : 0.07)) / takt, u = (u0 - Math.floor(u0)) * (takt / dauer);
        c.visible = ph === 3 && u0 > 0 && u < 1; if (!c.visible) return;
        const zx = KX + (links ? -18 : 18) + 10 * (zufall(41, i) - 0.5), zy = KY + 6;
        c.position.set(hand[0] + (zx - hand[0]) * u, hand[1] - 14 + (zy - hand[1] + 14) * u * u + 16 * Math.sin(Math.PI * u), 0);
        c.scale.set(0.4 + 0.6 * Math.abs(Math.cos(u * 9 + i)), 1, 1);
      });
      funkel.forEach((s, i) => {                                                                        // Gold in der Kiste funkelt
        const p = Math.max(0, Math.sin(t * 3.1 + i * 1.7));
        s.position.set(KX + [-34, 26, -6, 40][i], KY + [10, 16, 26, 2][i], 0); s.scale.setScalar(0.25 + 0.75 * p * p); s.rotation.z = 0.3 * Math.sin(t * 2 + i);
      });
    } };
  },
};
