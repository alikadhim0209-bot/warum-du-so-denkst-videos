// sz_C01.js – Szene C01 „Sake auf dem Stumpf“ (aceleben01, Abschnitt C). Sätze 29 bis 31, Lichtung am Corvo-Berg, Tag.
// S29 Ace zeigt Flasche und Schalen, stellt sie auf den Stumpf. S30 Ace spricht und gießt ein. S31 drei Schalen klacken (Faden „Drei Schalen“).
// Neun Einstellungen, jede an einem Wort. Kein Bild steht länger als 3 s, die Totale höchstens 1,5 s.
// Aufbau: Ace steht HINTER dem Stumpf (Ebene 29, der Stumpf des Orts liegt auf 30), Sabo links und Ruffy rechts davor (Ebene 62).
// Schalen, Flasche und Gießstrahl sind eigene Dinge aus den Helfern schale/flasche/strahl (nicht erstelleSake: das brächte einen zweiten Stumpf mit).
// Alles hängt nur an t: kein Zufall, keine Uhr, keine feste Sekunde (nur satz/wort und kleine Abstände dazu).
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { huelle } from '/flach2d/wesen_plus.js';
import { schale, flasche, strahl } from '/flach2d/hilf_brueder_plus.js';
import { Object3D } from 'three';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { satz, wort, weich, huegel, mische, klemme } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { ruhe, greifen, schauZu, gefuehl, fertig, kopfPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, rede, zeig, stelle, ohneBlessuren } from './hilf_ace.js';

const M = 0.55;                                   // Maßstab der Kinder in diesem Film
const MD = M * 1.15;                              // Maßstab der Dinge: so groß wie die Schale in Aces Hand (Ace Kind zeichnet mit 1,15)
const SR = 56;                                    // Halbbreite der Schale (Figur-Maß), in der Welt 35 px
const FL_MUND = 112 * MD, FL_BODEN = 80 * MD, FL_HALS = 75 * MD;   // Flasche: Griffpunkt → Mündung, → Boden, → Faust am Hals

// eigene Dinge im Tusche-Plus-Strich (gleicher Zeichner wie die Figuren)
const baueSchale = (stil, o) => huelle(stil, 'schale', o, { fuell: 0, w: 0 }, (T, Z) => { schale(T, [0, 0], SR, Z.fuell, Z.w); });
const baueFlasche = (stil, o) => huelle(stil, 'flasche', o, { w: 0 }, (T, Z) => { flasche(T, [0, 0], Z.w); });
const baueStrahl = (stil, o) => huelle(stil, 'strahl', o, { a: [0, 0], b: [0, -10], dick: 6 }, (T, Z) => { strahl(T, Z.a, Z.b, Z.dick); });

const plus = (p, d) => [p[0] + d[0], p[1] + d[1]];
const zw = (a, c, k) => [mische(a[0], c[0], k), mische(a[1], c[1], k)];
/** Weg durch Punkte: P = [[u, [x, y]], …], weich von Punkt zu Punkt */
const weg = (u, P) => {
  if (u <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (u <= P[i][0]) return zw(P[i - 1][1], P[i][1], weich(u, P[i - 1][0], P[i][0]));
  return P[P.length - 1][1];
};
const mod = (a, n) => ((a % n) + n) % n;
/** kleines Nachwackeln nach dem Abstellen (dt = Zeit seit dem Aufsetzen) */
const wackel = (dt, a = 0.09) => (dt > 0 ? a * Math.sin(dt * 38) * Math.exp(-dt * 10) : 0);

export const szene = {
  id: 'C01', von: 29, bis: 31, ut: 'auto', stark: ['Sake', 'Brüdern', 'drei'], ein: { art: 'schub', richtung: 'links' },
  baue(b) {
    // ---------- 1. Ort und Figuren
    const ort = legeOrt(b, baueBerg, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, [SX, ST] = ort.anker.stumpf_oben;
    const AY = BO + 10, KY = BO - 10;                                              // Ace steht hinter dem Stumpf, die Brüder davor
    const SABO_X = { weit: SX - 240, eng: SX - 240, nah: SX - 200, stoss: SX - 250 }, RUFFY_X = { weit: SX + 235, eng: SX + 228, nah: SX + 205, stoss: SX + 245 };   // kleine Platzwechsel nur im Schnitt
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: SX, y: AY, massstab: M, ebene: 29, name: 'ace', schatten: false }));
    const sabo = figur(b, erstelleSaboKind, { x: SABO_X.weit, y: KY, massstab: M, ebene: 62, name: 'sabo', hut: true });
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: RUFFY_X.weit, y: KY, massstab: M, ebene: 62, name: 'ruffy' }));
    const alle = [ace, sabo, ruffy];
    const kinnAce = kopfPunkt(ace)[1] - masse(ace).kopfH * 0.52 * ace.wurzel.scale.x;   // Unterkante von Aces Kopf im Stand

    // ---------- 2. Dinge: drei Schalen (0 = Sabos, 1 = Aces, 2 = Ruffys), Flasche, Gießstrahl
    const SCHX = [SX - 115, SX - 40, SX + 35], RY = ST + 40;                        // Platz auf dem Stumpf (Mitte der Oberkante)
    const FLX = SX + 125, FLB = ST + 25, FLY = FLB + FL_BODEN;                      // Flasche steht hinten rechts (Boden, Griffpunkt)
    const schalen = [66, 68, 67].map((eb, i) => stelle(b, baueSchale, { x: SCHX[i], y: RY, massstab: MD, ebene: eb }));
    const fl = stelle(b, baueFlasche, { x: FLX, y: FLY, massstab: MD, ebene: 40 });
    const st = stelle(b, baueStrahl, { x: 0, y: 0, massstab: 1, ebene: 69 });
    const lege = (s, p, w = 0, fuell = null) => { s.wurzel.visible = true; s.wurzel.position.set(p[0], p[1], 0); s.zustand.w = w; if (fuell != null) s.zustand.fuell = fuell; s.aktualisiere(); };

    // ---------- 3. Hintergrund lebt auch im Punch-in: Lichtflecken auf dem Stumpf, eine Libelle, treibende Blätter (alles deckend, nur aus t)
    const gLicht = gruppe(b, 31), licht = [[-92, 548, 40, 8, 0.0], [38, 566, 34, 7, 2.1], [108, 552, 28, 6, 4.0]].map(([dx, y, rx, ry, ph]) => {
      const m = flaeche(b.stil, ellipse(0, 0, rx, ry, 0, 18), 0xecd7a4); gLicht.add(m); return { m, dx, y, ph };
    });
    const gLib = gruppe(b, 48), lib = new Object3D(); lib.scale.setScalar(0.62); gLib.add(lib);
    lib.add(form(b.stil, [[-19, 0], [-16, -2.4], [17, -2], [20, 0], [17, 2], [-16, 2.4]], 0x3a8ac8, { kontur: 0.3, ordnung: 1 }));
    lib.add(form(b.stil, ellipse(-19, 0, 4.4, 4.4, 0, 10), 0x2c5f96, { kontur: 0.3, ordnung: 2 }));
    const fluegel = [-1, 1].map((s) => { const o = new Object3D(); o.position.set(-6, 2, 0); o.add(form(b.stil, ellipse(s * 4, 9, 5, 15, s * 0.5, 12), 0xe2f5ff, { kontur: 0.25, ordnung: 0 })); lib.add(o); return o; });
    const gBlatt = gruppe(b, 70), BLATT = [[0x86b86a, 0.07, 0.13, 0.0], [0xd8b45a, 0.31, 0.52, 1.7], [0xa9c86a, 0.55, 0.86, 3.1], [0x86b86a, 0.78, 0.34, 4.4], [0xd8b45a, 0.93, 0.68, 5.6]].map(([f, x0, y0, ph], i) => {
      const o = form(b.stil, [[-12, 0], [-5, 5], [6, 4], [13, 0], [6, -4], [-5, -5]], f, { kontur: 0.3, ordnung: i }); gBlatt.add(o); return { o, x0, y0, ph, i };
    });
    // Klack beim Anstoßen: kurze Strahlen
    const gKlack = gruppe(b, 71), zacken = [-1.25, -0.62, 0, 0.62, 1.25].map((a, i) => { const o = form(b.stil, [[-3.4, 0], [0, 26], [3.4, 0], [0, -5]], 0xfff3b4, { kontur: 0.3, ordnung: i }); gKlack.add(o); return { o, a }; });

    // ---------- 4. Zeiten: nur über satz() und wort()
    const t29 = satz(29).start, tFlasche = wort(29, 'Flasche'), tSake = wort(29, 'Sake'), tDrei29 = wort(29, 'drei');
    const tWer = wort(30, 'Wer'), tZus = wort(30, 'zusammen'), tTrinkt = wort(30, 'trinkt'), tWird = wort(30, 'wird'), tBrue = wort(30, 'Brüdern');
    const tStosst = wort(31, 'stoßt'), tUnd = wort(31, 'und'), tJetzt = wort(31, 'jetzt'), tDrei31 = wort(31, 'drei');
    const tEnde = satz(32).start, tKlack = tStosst + 0.2;

    // ---------- 5. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    // Die drei Punch-ins auf den Stumpf sind Bilder ohne Kopf: Der Bildrand liegt knapp unter Aces Kinn (sonst zieht der Kopf-Schutz den Kopf ins Bild).
    const HOCK_FL = -12, HOCK = -60, HOCH = 20;                                     // Ace beugt sich zum Stumpf (Punch-in 2 und 3) / streckt sich (Anstoßen)
    const obenBei = (zoom, heb) => kinnAce + heb - 9 - 960 / zoom;                  // Bildmitte y, wenn die Oberkante 9 px unter dem Kinn liegt
    const E = einstellungen('C01', [
      [t29,     'zeigen',  { auf: alle, anteil: 0.47, x: SX, weit: true }],          // GK drei: Ace zeigt die Beute (Totale, höchstens 1,5 s)
      [tSake,   'flasche', { punch: [FLX - 12, obenBei(3.6, HOCK_FL)], zoom: 3.6 }], // PI → Flasche kommt auf den Stumpf
      [tDrei29, 'schalen', { punch: [SX - 7, obenBei(3.25, HOCK)], zoom: 3.25 }],    // PI → drei Schalen, eine nach der anderen
      [tWer,    'giessen', { auf: alle, anteil: 0.5, x: SX, oben: 600 }],            // HT Ace: spricht und gießt ein, die Brüder schauen zu
      [tTrinkt, 'strahl',  { punch: [SX + 5, obenBei(3.0, 0)], zoom: 3.0 }],         // PI → der Strahl läuft in die Schalen
      [tBrue,   'ruffy',   { punch: [RUFFY_X.weit + 20, KY + 390], zoom: 1.95 }],    // Reaktion: Ruffy freut sich (ganz im Bild)
      [tStosst, 'stoss',   { punch: [SX + 8, obenBei(3.5, HOCH)], zoom: 3.5 }],          // PI → drei Schalen klacken (Faden)
      [tJetzt,  'trinken', { auf: alle, anteil: 0.47, x: SX }],                      // GK drei: sie trinken
      [tDrei31, 'bund',    { auf: alle, anteil: 0.55, x: SX, bisHuefte: true, oben: 520 }],   // näher: drei Schalen zusammen, ab jetzt drei
    ], tEnde);

    const mundPunkt = (f, dy) => { const k = kopfPunkt(f); return [k[0], k[1] - dy]; };
    // Hand an einen Punkt. Ellbogen-Seite immer fest (kein Umklappen im Lauf): Standard = Ellbogen unten am Körper.
    const halte = (fig, X, p, k = 1, opt = {}) => { greifen(fig, X, p, k, { hand: 'locker', knick: X === 'L' ? -1 : 1, ...opt }); if (k > 0.5) fig.zustand.arm[X] = 'vor'; };
    // Fäuste hoch neben den Schultern (Jubel, Ellbogen unten): Hand zeigt nach oben
    const faeusteHoch = (fig, x, y, k, wip = 0) => {
      const m = fig.wurzel.scale.x, sch = masse(fig).schulter, dx = 86 * m, sy = y + sch.L[1] * m;
      halte(fig, 'R', [x + sch.R[0] * m - dx, sy + 22 * m + wip], k, { hand: 'faust', handWinkel: Math.PI });
      halte(fig, 'L', [x + sch.L[0] * m + dx, sy + 22 * m - wip], k, { hand: 'faust', handWinkel: Math.PI });
    };

    return { zeichne(t) {
      ort.zeichne(t);
      const e = E.bei(t), n = e.name, u = e.u;
      const insert = n === 'flasche' || n === 'schalen' || n === 'strahl';

      // ---------- Standorte je Einstellung (wechseln nur im harten Schnitt)
      const gs = weich(t, tZus + 0.12, tTrinkt - 0.2) + weich(t, tTrinkt + 0.22, tWird - 0.08);     // 0 → 2: Ace gießt von links nach rechts (Schale 0, 1, 2)
      const ax = n === 'giessen' || n === 'strahl' ? SX - 45 + 28 * gs : n === 'ruffy' ? SX - 150 : SX;   // im Ruffy-Bild steht Ace links außerhalb
      const ay = AY + (n === 'flasche' ? HOCK_FL : n === 'schalen' ? HOCK : n === 'stoss' ? HOCH : 0);
      const sx = SABO_X[n === 'stoss' ? 'stoss' : n === 'giessen' ? 'eng' : n === 'bund' ? 'nah' : 'weit'];
      const rx = RUFFY_X[n === 'stoss' ? 'stoss' : n === 'giessen' ? 'eng' : n === 'bund' ? 'nah' : 'weit'];
      const hupf = n === 'ruffy' ? 20 * Math.abs(Math.sin((t - tBrue) * 6.5)) * huegel(t, tBrue - 0.05, tStosst + 0.1, 0.25)
        : n === 'bund' ? 10 * Math.abs(Math.sin((t - tDrei31) * 6.5)) * weich(t, tDrei31 - 0.1, tDrei31 + 0.15)
        : n === 'zeigen' ? 7 * Math.abs(Math.sin((t - t29) * 5)) * weich(t, tFlasche - 0.15, tFlasche + 0.1) : 0;

      // ---------- Grundhaltung (setzt jede Figur ganz zurück)
      ruhe(ace, t, { seed: 6, x: ax, y: ay });
      ruhe(sabo, t, { seed: 9, x: sx, y: KY });
      ruhe(ruffy, t, { seed: 4, x: rx, y: KY + hupf });
      zeig([sabo, ruffy], !insert);                                                // in drei Punch-ins auf den Stumpf sind nur Aces Hände da

      // ---------- Dinge: Lage je Bild (wird unten gesetzt)
      const sp = SCHX.map((x) => [x, RY]), sw = [0, 0, 0], sf = [0, 0, 0];
      let fp = [FLX, FLY], fw = 0, flAn = true, strA = null, strB = null;

      if (n === 'zeigen' || n === 'flasche') {
        // Ace hält die Schalen als Stapel in der rechten Hand (im Bild links), die Flasche in der linken. Jede Hand bleibt auf ihrer Seite.
        const heb = huegel(t, tFlasche - 0.12, tSake + 0.1, 0.22);
        const pr = [ax - 105, ay + 290 + 8 * heb];
        halte(ace, 'R', pr, 1, { knick: -1 });                                     // Arme hängen leicht angewinkelt, Ellbogen außen
        for (let i = 0; i < 3; i++) { sp[i] = plus(pr, [6, 30 + 9 * [0, 2, 1][i]]); sw[i] = -0.06; }
        if (n === 'zeigen') {
          halte(ace, 'L', [ax + 105, ay + 290 + 30 * heb], 1, { hand: 'faust', knick: 1 });
          ace.zustand.halt.L = 'flasche'; ace.zustand.haltW.L = 0.14 - 0.2 * heb; flAn = false;
          gefuehl(ace, 'grinsen'); schauZu(ace, kopfPunkt(ruffy), 0.45);
          schauZu(sabo, [ax + 105, ay + 300], 0.9); schauZu(ruffy, [ax + 105, ay + 300], 0.9);
        } else {
          // Punch-in: die Hand setzt die Flasche am Hals auf den Stumpf, dann lässt sie los
          const ab = 0.34, hals = FLB + FL_BODEN + FL_HALS;
          const faust = weg(u, [[0, [FLX + 50, hals + 107]], [ab, [FLX, hals]], [0.58, [FLX, hals]], [0.9, [FLX + 40, hals + 66]]]);
          halte(ace, 'L', faust, 1, { hand: u < 0.6 ? 'faust' : 'locker' });
          if (u < ab) { fw = 0.1 * (1 - u / ab); fp = [faust[0] - FL_HALS * Math.sin(fw), faust[1] - FL_HALS * Math.cos(fw)]; }
          else fw = wackel((u - ab) * (e.t1 - e.t0), 0.05);
        }
      } else if (n === 'schalen') {
        // rechte Hand: Schale 0, holt links außerhalb des Bilds die nächste, dann Schale 1. Linke Hand: Schale 2, dann greift sie die Flasche.
        const HG = 26, a0 = 0.2, w0 = 0.44, w1 = 0.5, a1 = 0.7, a2 = 0.36, dauer = e.t1 - e.t0, hals = FLB + FL_BODEN + FL_HALS;
        const hR = weg(u, [[0, [SX - 172, RY + 96]], [a0, [SCHX[0] + 2, RY + HG]], [0.26, [SCHX[0] + 2, RY + HG]], [w0, [SX - 190, RY + 100]], [w1, [SX - 190, RY + 100]], [a1, [SCHX[1] + 2, RY + HG]], [0.76, [SCHX[1] + 2, RY + HG]], [0.94, [SX - 90, RY + 46]]]);
        const hL = weg(u, [[0.08, [SX + 180, RY + 100]], [a2, [SCHX[2] + 2, RY + HG]], [0.42, [SCHX[2] + 2, RY + HG]], [0.74, [FLX, hals]], [0.82, [FLX, hals]], [1, [FLX - 2, hals + 22]]]);
        halte(ace, 'R', hR, 1, { knick: -1, handWinkel: 0 }); halte(ace, 'L', hL, 1, { knick: 1, handWinkel: u < 0.5 ? 0 : null, hand: u > 0.7 ? 'faust' : 'locker' });   // Ellbogen außen
        const inHand = (h, k) => [plus(h, [-2, -HG]), 0.12 * (1 - klemme(k))];
        if (u < a0) [sp[0], sw[0]] = inHand(hR, u / a0); else sw[0] = wackel((u - a0) * dauer);
        if (u < w0) sp[1] = [SX - 192, RY + 66]; else if (u < a1) [sp[1], sw[1]] = inHand(hR, (u - w1) / (a1 - w1)); else sw[1] = wackel((u - a1) * dauer);
        if (u < a2) [sp[2], sw[2]] = inHand(hL, (u - 0.08) / (a2 - 0.08)); else sw[2] = wackel((u - a2) * dauer);
        if (u > 0.82) fp = [hL[0], hL[1] - FL_HALS];
      } else if (n === 'giessen' || n === 'strahl') {
        // Ace gießt mit der linken Hand: Schale 0, dann 1, dann 2. Er rückt dabei mit, die Hand bleibt auf ihrer Seite (rechts von seiner Körpermitte).
        const p1 = huegel(t, tWer - 0.3, tZus + 0.14, 0.12), p2 = huegel(t, tTrinkt - 0.22, tTrinkt + 0.24, 0.12), p3 = huegel(t, tWird - 0.1, tBrue - 0.06, 0.12);
        const gi = Math.max(p1, p2, p3);
        const zx = mische(mische(SCHX[0], SCHX[1], klemme(gs)), SCHX[2], klemme(gs - 1));
        const w = -(0.95 + 1.0 * gi);
        halte(ace, 'L', [zx + 94, ST + 158], 1, { hand: 'faust', knick: 1 });         // Ellbogen außen und oben: so gießt man
        ace.zustand.halt.L = 'flasche'; ace.zustand.haltW.L = w; flAn = false;
        sf[0] = 0.8 * weich(t, tWer - 0.25, tZus + 0.1); sf[1] = 0.8 * weich(t, tTrinkt - 0.12, tTrinkt + 0.22); sf[2] = 0.8 * weich(t, tWird, tBrue - 0.08);
        if (gi > 0.55) {
          const g = punktWelt(ace, 'hand_L', [0, -25.2]);
          strA = [g[0] + FL_MUND * Math.sin(w), g[1] + FL_MUND * Math.cos(w)]; strB = [zx + 14, RY - 3];
        }
        const spr = rede(ace, t, 30, { geste: false, seed: 3 });                    // nur Ace bewegt den Mund, nur in seinem Satz
        gefuehl(ace, spr ? 'standard' : 'grinsen');
        schauZu(ace, [zx, RY], 0.7);
        schauZu(sabo, [zx, RY + 40], 0.9); schauZu(ruffy, [zx, RY + 40], 0.9);
        faeusteHoch(ruffy, rx, KY + hupf, weich(t, tZus - 0.1, tZus + 0.25), 5 * Math.sin(t * 9));
        gefuehl(ruffy, 'grinsen');
      } else if (n === 'ruffy') {
        // Reaktion: Ruffy freut sich (Mund zu, es spricht Ace). Ace steht links außerhalb des Bilds, die Flasche steht wieder auf dem Stumpf.
        sf[0] = sf[1] = sf[2] = 0.8;
        rede(ace, t, 30, { geste: false, seed: 3 });
        faeusteHoch(ruffy, rx, KY + hupf, 1, 5 * Math.sin(t * 9));
        gefuehl(ruffy, 'grinsen'); schauZu(ruffy, kopfPunkt(ace), 0.9);
      } else {
        // 'stoss', 'trinken', 'bund': jeder hält seine Schale. Sabo links (linke Hand), Ace Mitte, Ruffy rechts (rechte Hand).
        // Die Wege zwischen Stumpf und Mund liegen im harten Schnitt: so bleibt jeder Arm in einer ruhigen, natürlichen Lage.
        sf[0] = sf[1] = sf[2] = 0.8;
        const Q = Math.PI / 2;
        if (n === 'trinken') {
          // GK: die Schalen kommen am Mund an und kippen, die Augen gehen zu
          const an = 14 * (1 - weich(t, tJetzt - 0.02, tJetzt + 0.16)), kMund = weich(t, tJetzt + 0.04, tJetzt + 0.34);
          sp[0] = plus(mundPunkt(sabo, 50), [4, 10 - an]); sp[1] = plus(mundPunkt(ace, 50), [4, 10 - an]); sp[2] = plus(mundPunkt(ruffy, 42), [-4, 10 - an]);
          sw[0] = 0.1 - 0.36 * kMund; sw[1] = -0.3 * kMund; sw[2] = -0.1 + 0.36 * kMund;
          halte(sabo, 'L', plus(sp[0], [38, -2]), 1, { handWinkel: -Q });
          halte(ace, 'L', plus(sp[1], [38, -2]), 1, { handWinkel: -Q });
          halte(ruffy, 'R', plus(sp[2], [-38, -2]), 1, { handWinkel: Q });
          if (kMund > 0.5) for (const f of alle) f.lider(0.1);
        } else {
          // 'stoss' (Punch-in) und 'bund' (alle drei): die Schalen treffen sich über der Stumpfmitte
          const bund = n === 'bund';
          const kIn = bund ? 1 : weich(t, tStosst - 0.12, tKlack), dt = bund ? -1 : t - tKlack, d2 = t - tDrei31 - 0.16;
          const prall = dt > 0 ? 9 * Math.sin(dt * 20) * Math.exp(-dt * 7) : 0;
          const aus = (1 - kIn) * 52 + Math.max(0, prall);
          const heb = bund ? 10 * weich(t, tDrei31 - 0.02, tDrei31 + 0.16) + (d2 > 0 ? 4 * Math.sin(d2 * 18) * Math.exp(-d2 * 6) : 0) : 24 * weich(t, tUnd - 0.05, tUnd + 0.3);
          const yS = bund ? ST + 128 : ST + 158;
          const S0 = [SX - 62 - aus, yS + heb - 0.4 * aus], S1 = [SX, yS + 12 + heb + 0.9 * aus], S2 = [SX + 62 + aus, yS + heb - 0.4 * aus];
          const kipp = dt > 0 ? 0.07 * Math.sin(dt * 24) * Math.exp(-dt * 6) : 0;
          sp[0] = S0; sp[1] = S1; sp[2] = S2;
          sw[0] = 0.1 + kipp; sw[1] = -kipp * 0.6; sw[2] = -0.1 - kipp;
          if (dt > 0) sf[0] = sf[1] = sf[2] = 0.8 + 0.18 * Math.sin(dt * 26) * Math.exp(-dt * 5);
          // Hände: Sabo und Ruffy fassen ihre Schale von außen, Ace hält seine mit beiden Händen (Ellbogen außen). Jede Hand bleibt auf ihrer Seite.
          halte(sabo, 'L', plus(S0, [-32, -4])); halte(ruffy, 'R', plus(S2, [32, -4]));
          halte(ace, 'L', plus(S1, [24, 30]), 1, { knick: 1 }); halte(ace, 'R', plus(S1, [-24, 30]), 1, { knick: -1 });
          if (bund) { schauZu(ace, kopfPunkt(ruffy), 0.5); schauZu(sabo, kopfPunkt(ace), 0.7); schauZu(ruffy, kopfPunkt(ace), 0.7); }
          // Klack: kurze Strahlen über den Schalen
          const kl = dt > 0 && dt < 0.5; gKlack.visible = kl;
          if (kl) {
            const c = [SX, yS + 34 + heb], r = dt / 0.2;
            for (const z of zacken) { z.o.visible = dt < 0.2; z.o.position.set(c[0] + Math.sin(z.a) * (30 + 44 * r), c[1] + Math.cos(z.a) * (22 + 44 * r), 0); z.o.rotation.z = -z.a; z.o.scale.setScalar(1.25 - 0.8 * r); }
          }
        }
        // Gesichter: der Erzähler spricht, alle Münder bleiben zu
        gefuehl(ace, 'grinsen'); gefuehl(ruffy, 'grinsen');
      }
      if (n !== 'stoss') gKlack.visible = false;

      // ---------- Kamera, Untertitel-Lage, zeichnen
      kam(b, t, E, { ort });
      autoUt(b, alle, { reihe: n === 'giessen' || n === 'bund' ? ['oben', 'unten', 'mitte'] : ['unten', 'oben', 'mitte'] });   // beim Gießen und am Schluss oben: unten stünde der Text auf den Schalen
      fertig(ace); fertig(sabo); fertig(ruffy);

      // ---------- Dinge setzen
      schalen.forEach((s, i) => lege(s, sp[i], sw[i], sf[i]));
      fl.wurzel.visible = flAn; if (flAn) lege(fl, fp, fw);
      st.wurzel.visible = !!strA; if (strA) { st.zustand.a = strA; st.zustand.b = strB; st.aktualisiere(); }

      // ---------- lebender Hintergrund nah am Stumpf
      for (const l of licht) { l.m.position.set(SX + l.dx + 16 * Math.sin(t * 0.7 + l.ph), l.y + 3 * Math.sin(t * 1.1 + l.ph), 0); l.m.scale.setScalar(0.82 + 0.22 * Math.sin(t * 1.6 + l.ph)); }
      const la = t * 0.9;
      lib.position.set(SX + 215 + 45 * Math.sin(la) + 12 * Math.sin(la * 2.3), ST + 95 + 30 * Math.sin(la * 1.7), 0); lib.rotation.z = 0.3 * Math.cos(la);
      fluegel[0].rotation.z = 0.55 * Math.sin(t * 34); fluegel[1].rotation.z = -0.55 * Math.sin(t * 34);
      for (const bl of BLATT) {
        bl.o.position.set(SX - 230 + mod(bl.x0 * 460 + (24 + 7 * bl.i) * t, 460), ST + 360 - mod(bl.y0 * 540 + (44 + 6 * bl.i) * t, 540) + 14 * Math.sin(t * 1.5 + bl.ph), 0);
        bl.o.rotation.z = t * (1.1 + 0.3 * bl.i) + bl.ph; bl.o.scale.set(1, 0.55 + 0.45 * Math.sin(t * 2.3 + bl.ph), 1);
      }
    } };
  },
};
