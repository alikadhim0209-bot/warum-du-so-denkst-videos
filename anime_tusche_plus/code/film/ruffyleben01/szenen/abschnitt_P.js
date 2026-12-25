// abschnitt_P.js – Abschnitt P (Sätze 197–204, Paket 8b, Runde 3): P01 Hut ansehen · P02 Hut aufsetzen, Unterwasser-Gegenbild · P03 Botschaft (die Crew, Ruffy steht auf) ·
// P04 Narbe → Junge → Piratenschiff → Messer → Startbild (Loop zu A01). Alles nur aus t; Zeiten über satz()/wort(). Erzähler spricht, Münder zu.
// Ort: sunnyBug() aus hilf_O2.js (Sunny von vorn, Ruffy sitzt oben auf dem Löwenkopf, Crew hinten an Deck). Markenzeichen: in die Segelecke gestickt.
import * as THREE from 'three';
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleCrocodile } from '/flach2d/figur_crocodile_plus.js';
import { erstelleKuma } from '/flach2d/figur_kuma_plus.js';
import { erstelleKaido } from '/flach2d/figur_kaido_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { erstelleLysopX } from '/flach2d/figur_lysopx_plus.js';
import { erstelleSanjiX } from '/flach2d/figur_sanjix_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleFranky } from '/flach2d/figur_franky_plus.js';
import { erstelleBrook } from '/flach2d/figur_brook_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleZeitung } from '/flach2d/dinge_plus.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueArchipel } from '../orte/archipel.js';
import { baue as baueOni } from '../orte/onigashima.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, weich, huegel, anteil, klemme, mische, ease } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, gehenVorn, gefuehl, schauZu, greifen, halten, mitGewicht, sitzen, sitzHoehe, knien, fertig, kopfPunkt, masse, setzeBein, beinZu, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, sitzKiste } from './hilf_plus.js';
import { utFest, autoUt } from './hilf_N.js';
import { ding, hutHand, unterwasserBlick, startbild } from './hilf_faeden.js';
import { zeigeOrt } from './hilf_AB.js';
import { fange, aus, hutLos, sunnyBug } from './hilf_O2.js';

const MRB = 0.55;                                                       // Ruffy auf dem Löwenkopf
const kl = (v) => klemme(v);
const kopfOben = (fig) => punktWelt(fig, 'kopf', [0, masse(fig).kopfH * 0.88]);
/** Ruffy (19, rote Weste) für den Löwenkopf. Ohne Bodenschatten (er sitzt hoch über dem Wasser; Kontaktschatten liegt auf dem Kopf). */
const RB = (b, bug, o = {}) => figur(b, erstelleRuffy19, { x: bug.sitz[0], y: bug.sitz[1], massstab: MRB, ebene: 64, name: 'ruffy', outfit: 'jacke', hut: true, schatten: false, ...o });
const fussY = (fig, bug) => bug.sitz[1] - 1.5 * sitzHoehe(fig);
/** Sitzt oben auf dem Löwenkopf, Beine baumeln vor der Stirn des Löwen und schwingen leicht. hoch 0…1 = Füße hochgezogen. */
function sitzeBug(fig, t, bug, { seed = 2, hoch = 0, haende = 'knie' } = {}) {
  ruhe(fig, t, { seed, x: bug.sitz[0], y: fussY(fig, bug) });
  sitzen(fig, bug.sitz[1], 1, { haende, spreiz: 1.2 });
  const M = masse(fig), W = fig.punkte();
  for (const X of ['L', 'R']) {
    const s = X === 'L' ? 1 : -1, kn = W['unterschenkel_' + X].p, a = 0.16 * Math.sin(t * 2.1 + (X === 'L' ? 0 : 2.2)), h = ease(hoch);
    setzeBein(fig, X, [kn[0], kn[1] + 60 * M.f * h], [kn[0] + s * 30 * M.f * h + M.US * Math.sin(a) * (1 - h), kn[1] + 60 * M.f * h - M.US * (Math.cos(a) * (1 - h) + 0.42 * h)], a * 0.6);
  }
}
/** Kleines Schiff mit rotem Segelfleck am Horizont: k 0…1 = sinkt hinter die Kimm. */
function fernesSchiff(b, ebene = 9) {
  const g = gruppe(b, ebene), k = new THREE.Group(); g.add(k); k.renderOrder = ebene;
  k.add(form(b.stil, [[-60, 0], [60, 0], [44, -22], [-44, -22]], 0x4a3a32, { ordnung: 0, kontur: 0.8 }));
  k.add(form(b.stil, [[-4, 0], [-4, 90], [4, 90], [4, 0]], 0x4a3a32, { ordnung: 1, kontur: 0.5 }));
  k.add(form(b.stil, [[6, 12], [6, 86], [46, 40]], 0xf4efe0, { ordnung: 2, kontur: 0.6 }));
  k.add(form(b.stil, ellipse(26, 44, 11, 11, 0, 12), 0xd62b2b, { ordnung: 3, kontur: 0 }));
  const kimm = flaeche(b.stil, [[-140, -61], [140, -61], [140, -1], [-140, -1]], 0x7397a8, { ordnung: 5 }); g.add(kimm);   // Meer vor dem Rumpf: das Schiff taucht hinter die Kimm
  g.visible = false;
  return { gruppe: g, lege(x, y, q) { g.visible = true; g.position.set(x, y, 0); k.position.set(0, 22 - 84 * ease(q), 0); k.scale.setScalar(0.62 - 0.2 * q); k.visible = q < 0.97; } };
}
/** Crew im Hintergrund an Deck (P01/P02/P04): Zoro döst auf einer Kiste an der Reling, Nami steht an der Reling, Chopper läuft über den Rasen. */
function deckLeute(b, t0) {
  const zoro = figur(b, erstelleZoroX, { x: 262, y: 880, massstab: 0.28, ebene: 37, name: 'zoro', fassung: 'nach2' });
  const kiste = sitzKiste(b, { x: 262, boden: 900, breite: 120, hoehe: sitzHoehe(zoro), tiefe: 20, farbe: 0xb98a56, ebene: 35 });
  const nami = figur(b, erstelleNamiX, { x: 806, y: 872, massstab: 0.27, ebene: 38, name: 'nami', fassung: 'nach2' });
  const chop = figur(b, erstelleChopper, { x: 700, y: 1000, massstab: 0.34, ebene: 36, name: 'chopper', nach2: true });
  return { figs: [zoro, nami, chop], kiste, zeige(an) { [zoro, nami, chop].forEach((f) => aus(f, an)); kiste.gruppe.visible = !!an; },
    zeichne(t, ziel) {
      ruhe(zoro, t, { seed: 17, x: 262, y: kiste.fussY }); sitzen(zoro, kiste.sitzY, 1); gefuehl(zoro, 'neutral'); zoro.lider?.(0); zoro.zustand.nacken = -0.4;
      ruhe(nami, t, { seed: 18, x: 806, y: 872 }); gefuehl(nami, 'froh'); schauZu(nami, ziel, 0.8);
      gehen(chop, t, { x0: 720, x1: 330, t0: t0 - 1, t1: t0 + 9, seed: 19, y: 1000 }); gefuehl(chop, 'froh');
      fertig(zoro); fertig(nami); fertig(chop);
    } };
}

/** Die neun der Crew (P03/P04): xb/yb = hinten an Deck, xf/yf = vorn an der Bugreling, zwei Reihen gestaffelt links und rechts von Ruffy. v = Seite (Faust-Arm außen). */
function neun(b) {
  const BA = 0.3, mk = (fn, o, rel, name, xf, yf, xb, yb, ebene, v) => ({ f: figur(b, fn, { x: xb, y: yb, massstab: BA * rel, ebene, name, ...o }), xf, yf, xb, yb, v });
  return [
    mk(erstelleZoroX, { fassung: 'nach2' }, 1.0, 'zoro', 352, 846, 380, 1010, 39, -1),
    mk(erstelleNamiX, { fassung: 'nach2' }, 0.95, 'nami', 232, 852, 250, 1000, 39, -1),
    mk(erstelleSanjiX, { fassung: 'nach2' }, 1.0, 'sanji', 728, 846, 700, 1010, 39, 1),
    mk(erstelleChopper, { nach2: true }, 1.27, 'chopper', 848, 852, 830, 1000, 39, 1),
    mk(erstelleLysopX, { fassung: 'nach2' }, 0.95, 'lysop', 286, 986, 300, 1046, 37, -1),
    mk(erstelleRobin, { outfit: 'cowgirl' }, 1.0, 'robin', 404, 990, 420, 1050, 37, -1),
    mk(erstelleBrook, { nach2: true }, 0.82, 'brook', 672, 990, 650, 1050, 37, 1),
    mk(erstelleFranky, { nach2: true }, 0.87, 'franky', 776, 986, 770, 1046, 37, 1),
    mk(erstelleJinbe, {}, 0.73, 'jinbe', 866, 1010, 850, 1050, 36, 1),
  ];
}

export const szenen = [
  // ================================================================================================================ P01 (197–199)
  { id: 'P01', von: 197, bis: 199, ut: 'auto', stark: ['egal', 'Hut', 'Mann'], ein: { art: 'vordergrund', sorte: 'zeitung', richtung: 'rechts' },
    baue(b) {
      const t0 = satz(197).start, tEgal = wort(197, 'egal'), t198 = satz(198).start, tHut = wort(198, 'Hut'), tMann = wort(199, 'Mann'), tGesch = wort(199, 'geschenkt'), tEnd = satz(200).start;
      const bugF = fange(b, () => sunnyBug(b)), bug = bugF.r, [SX, SY] = bug.sitz;
      const ruffy = RB(b, bug, { hut: false });
      const hut = hutLos(b, ruffy, { ebene: 66, variante: 'genaeht' }), rr = 300 * hut.massstab * 0.92;
      const zeit = ding(b, erstelleZeitung, { massstab: 0.25, ebene: 67, punkt: 'griff' });
      const leute = deckLeute(b, t0);
      // Erinnerung (Hut-Hand wie B07, am selben Steg): Shanks setzt dem Kind den Hut auf. Shanks steht rechts, seine Hand liegt oben auf dem Hut.
      const hafen = legeOrt(b, baueHafen, { zeit: 'morgen' }), HB = hafen.boden, HS = hafen.anker.hut_stelle ?? [1210, 400];
      const sH = figur(b, erstelleShanks, { x: HS[0] + 175, y: HB - 10, massstab: 0.5, ebene: 68, name: 'sH', einarm: true, hut: false });
      const kH = figur(b, erstelleRuffyKind, { x: HS[0] - 95, y: HB - 20, massstab: 0.52, ebene: 64, name: 'kH', hut: false });
      const hh = hutHand(b, null, kH, { variante: 'normal', ebene: 66 });
      const tE0 = tMann - 0.05, tE1 = tMann + 1.4;
      const tG0 = t198 + 0.1, tG1 = t198 + 0.5, tL0 = tHut - 0.2, tL1 = tHut + 0.4, tLos = tEgal + 0.1;
      const lap = [SX, SY + 96], zh = [SX - 150, SY + 176];
      return {
        zeichne(t) {
          const erinn = t >= tE0 && t < tE1;
          bugF.zeige(!erinn); aus(ruffy, !erinn); leute.zeige(!erinn); zeigeOrt(hafen, erinn); [sH, kH].forEach((f) => aus(f, erinn)); hh.hut.halter.visible = erinn;
          if (erinn) {
            hafen.zeichne(t); zeit.halter.visible = false; hut.lege(0, 0, 0, false);
            const k = kl((t - tE0) / 1.05);
            ruhe(sH, t, { seed: 6, x: HS[0] + 175, y: HB - 10 }); gefuehl(sH, 'laecheln'); ruhe(kH, t, { seed: 3, x: HS[0] - 95, y: HB - 20 }); gefuehl(kH, k < 0.75 ? 'schreck' : 'froh');
            const p = hh.zeichne(k);
            greifen(sH, 'R', [p[0] + 14, p[1] + 250 * hh.hut.massstab * 0.9], 1, { handWinkel: Math.PI, hand: 'locker' }); sH.zustand.arm.R = 'vor';
            schauZu(sH, kopfPunkt(kH), 0.8); schauZu(kH, [p[0], p[1] + 160], 0.7 * (1 - k));
            fertig(sH); fertig(kH);
            kamera(b, t, [{ t: tE0, auf: [sH, kH], zoom: 0.95, fahrt: [-24, 0] }]);
            autoUt(b, [sH, kH]); return;
          }
          bug.zeichne(t); leute.zeichne(t, [540, 1600]);
          sitzeBug(ruffy, t, bug);
          // S197: Zeitung in der rechten Hand (links im Bild), er lässt sie los, der Wind trägt sie weg
          if (t < tLos) { greifen(ruffy, 'R', zh, 1, { hand: 'faust' }); ruffy.zustand.arm.R = 'vor'; zeit.halter.visible = true; halten(ruffy, 'R', zeit.halter, { winkel: 0.12 + 0.03 * Math.sin(t * 3) }); ruffy.zustand.nacken = -0.35; gefuehl(ruffy, 'ernst'); }
          else {
            const u = t - tLos; zeit.halter.visible = u < 2.6;
            zeit.halter.position.set(zh[0] - 30 - 330 * u - 90 * u * u + 30 * Math.sin(u * 7), zh[1] + 250 * u + 60 * Math.sin(u * 5), 0); zeit.halter.rotation.z = 0.12 + 2.6 * u;
            const rueck = 1 - weich(t, tLos, tLos + 0.45); if (rueck > 0 && t < tG0) { greifen(ruffy, 'R', [zh[0] - 40, zh[1] + 60], rueck, { hand: 'offen' }); ruffy.zustand.arm.R = 'vor'; }
            gefuehl(ruffy, t < t198 ? 'grinsen' : 'neutral');
          }
          // S198: die Hand greift die Krempe, nimmt den Hut ab und legt ihn in den Schoß; beide Hände drehen ihn (Naht, Band)
          const ko = kopfOben(ruffy), q = weich(t, tL0, tL1), ka = ruffy.punkte().kopf.a;
          const hx = mische(ko[0], lap[0], q) - 150 * Math.sin(Math.PI * q), hy = mische(ko[1], lap[1], q) + 40 * Math.sin(Math.PI * q);
          const dreh = t > tL1 ? 0.22 * Math.sin((t - tL1) * 1.7) : 0, hr = mische(ka, 0, q) - 0.55 * Math.sin(Math.PI * q) + dreh;
          hut.lege(hx, hy, hr, true);
          const kR = weich(t, tG0, tG1), kL = weich(t, tL1 - 0.2, tL1 + 0.15);
          if (kR > 0) { greifen(ruffy, 'R', [hx - (rr + 8) * Math.cos(hr), hy - (rr + 8) * Math.sin(hr) + 4], kR, { hand: 'locker', knick: q > 0.5 ? -1 : 'tief' }); ruffy.zustand.arm.R = 'vor'; }
          if (kL > 0) { greifen(ruffy, 'L', [hx + (rr + 8) * Math.cos(hr), hy + (rr + 8) * Math.sin(hr) + 4], kL, { hand: 'locker', knick: 1 }); ruffy.zustand.arm.L = 'vor'; }
          if (t > tL1 - 0.2) { ruffy.zustand.nacken = -0.5 * weich(t, tL1 - 0.2, tL1 + 0.2); gefuehl(ruffy, t < tE1 ? 'neutral' : t < tGesch ? 'grinsen' : 'lachen'); }
          bug.kontakt.visible = true;
          fertig(ruffy);
          kamera(b, t, [
            { t: t0 - 0.6, x: SX, y: 985, zoom: 1.15, fahrt: [0, 24] },                 // Ruffy größer im Bild, Meer und Bugwelle füllen unten
            { t: tEgal - 0.2, punch: ruffy, zoom: 1.45, tiefer: 0.75 },
            { t: tEgal + 0.5, x: SX - 70, y: 1000, zoom: 1.0, fahrt: [-30, 20] },
            { t: t198 + 0.02, x: SX, y: 1060, zoom: 1.2 },
            { t: tL1 + 0.15, punch: lap, zoom: 1.9 },
            { t: tE1, punch: ruffy, zoom: 1.4, tiefer: 0.9 },
            { t: tGesch - 0.05, x: SX + 60, y: 1000, zoom: 0.9, fahrt: [-40, 0] },
          ]);
          autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ P02 (200–202)
  { id: 'P02', von: 200, bis: 202, ut: 'auto', stark: ['Zurückgegeben', 'trägst', 'Wasser'], ein: { art: 'iris', punkt: [540, 1050] },
    baue(b) {
      const t0 = satz(200).start, t201 = satz(201).start, tTraegst = wort(201, 'trägst'), t202 = satz(202).start, tJunge = wort(202, 'Jungen'), tEnd = satz(203).start;
      const bugF = fange(b, () => sunnyBug(b)), bug = bugF.r, [SX, SY] = bug.sitz;
      const ruffy = RB(b, bug, { hut: false });
      const hut = hutLos(b, ruffy, { ebene: 66, variante: 'genaeht' }), rr = 300 * hut.massstab * 0.92, kh = 250 * hut.massstab * 0.9;
      const leute = deckLeute(b, t0);
      const schiff = fernesSchiff(b, 9), SP = [1010, bug.HZ];
      // Unterwasser-Gegenbild: Kamera unter der Oberfläche nach oben, die Sandalen baumeln hoch über dem Wasser
      const ruffy2 = figur(b, erstelleRuffy19, { x: 540, y: 900, massstab: 0.7, ebene: 60, name: 'ruffy2', outfit: 'jacke', hut: false, schatten: false });
      const uwF = fange(b, () => { const uw = unterwasserBlick(b, ruffy2, 'P02', { kamera: false }); const g = gruppe(b, 76);
        const tr = flaeche(b.stil, [[0, 22], [9, 0], [0, -11], [-9, 0]], 0xdff4fb, { alpha: 0.95 }), rg = form(b.stil, ellipse(0, 0, 60, 10, 0, 20), 0xeafaff, { kontur: 0.5, alpha: 0.7 }); g.add(tr, rg); return { uw, tr, rg }; }), uw = uwF.r.uw;
      const tUw0 = tJunge + 0.3, tUw1 = tEnd - 0.75, tAuf0 = t201 + 0.05, tAuf1 = tTraegst + 0.3, tFest = tAuf1 + 0.45, tAb = tFest + 0.3;
      const lap = [SX, SY + 96];
      return {
        zeichne(t) {
          const unter = t >= tUw0 && t < tUw1;
          bugF.zeige(!unter); aus(ruffy, !unter); leute.zeige(!unter); aus(ruffy2, unter); uwF.zeige(unter);
          if (unter) {
            hut.lege(0, 0, 0, false); schiff.gruppe.visible = false;
            uw.zeichne(t, { x: 540 }); ruffy2.wurzel.position.y += 400; fertig(ruffy2);
            const W = ruffy2.punkte(), f = punktWelt(ruffy2, 'fuss_L', [0, -30]), u = (t - tUw0) / 0.5, TOP = uw.oben;
            uwF.r.tr.visible = u < 1; uwF.r.tr.position.set(f[0], mische(f[1] - 20, TOP, u * u), 0);
            uwF.r.rg.visible = u >= 1; uwF.r.rg.position.set(f[0], TOP - 4, 0); uwF.r.rg.scale.set(0.4 + 2.2 * (u - 1), 1, 1); void W;
            b.schaue(540, 1280, 1, 0.03 * Math.sin(t * 0.5));
            autoUt(b, []); return;
          }
          bug.zeichne(t); leute.zeichne(t, [540, 1600]);
          const hoch = weich(t, tUw1 - 0.1, tUw1 + 0.3);
          sitzeBug(ruffy, t, bug, { hoch });
          // S200: Hut im Schoß, Blick zum Horizont; dort verschwindet ein Schiff mit rotem Segelfleck hinter der Kimm
          schiff.lege(SP[0] + 60 * anteil(t, t0, t201), SP[1], anteil(t, t0 + 1.05, t201 - 0.1)); schiff.gruppe.visible = t < t201;
          const blick = weich(t, t0 - 0.3, t0 + 0.2) * (1 - weich(t, t201 - 0.25, t201));
          if (blick > 0) schauZu(ruffy, [SP[0] + 200, SP[1] + 60], blick);
          // S201: die eigene Hand setzt den Hut auf (Hut-Hand), drückt ihn fest, lässt los
          const q = weich(t, tAuf0, tAuf1), ko = kopfOben(ruffy), ka = ruffy.punkte().kopf.a, sitzt = t >= tAuf1;
          const hx = mische(lap[0], ko[0], q) - 150 * Math.sin(Math.PI * q), hy = mische(lap[1], ko[1], q) + 50 * Math.sin(Math.PI * q), hr = mische(0, ka, q) - 0.5 * Math.sin(Math.PI * q);
          const druck = huegel(t, tAuf1, tFest + 0.15, 0.12);
          hut.lege(hx, hy - 7 * druck, hr, true);
          const los = weich(t, tAb, tAb + 0.4);
          if (!sitzt) { greifen(ruffy, 'R', [hx - (rr + 8) * Math.cos(hr), hy - (rr + 8) * Math.sin(hr) + 4], 1, { hand: 'locker', knick: q < 0.5 ? -1 : 'tief' }); ruffy.zustand.arm.R = 'vor'; }
          else if (los < 1) { greifen(ruffy, 'R', [ko[0] - rr * 0.95, ko[1] + kh * 0.2 - 7 * druck], 1 - los, { hand: 'offen', knick: 1 });   /* Endfix: Hand an der Krempe außen, der Arm bleibt neben dem Gesicht */ ruffy.zustand.arm.R = 'vor'; ruffy.wurzel.position.y -= 5 * druck; }
          const kL = 1 - weich(t, tAuf0, tAuf0 + 0.3);
          if (kL > 0) { greifen(ruffy, 'L', [hx + (rr + 8) * Math.cos(hr), hy + (rr + 8) * Math.sin(hr) + 4], kL, { hand: 'locker', knick: 1 }); ruffy.zustand.arm.L = 'vor'; }
          gefuehl(ruffy, t < t201 ? 'ernst' : 'grinsen');
          if (t > t202 && t < tUw1) ruffy.zustand.nacken = -0.6 * weich(t, t202, t202 + 0.3);                      // Blick nach unten aufs Wasser
          if (t >= tUw1) gefuehl(ruffy, 'lachen');
          fertig(ruffy);
          kamera(b, t, [
            { t: t0 - 0.6, x: 640, y: 1040, zoom: 0.95, fahrt: [30, 0] },
            { t: t0 + 1.0, punch: [SP[0] + 90, SP[1] + 60], zoom: 2.3 },
            { t: t201 - 0.02, punch: ruffy, zoom: 1.3, tiefer: 0.5 },
            { t: tFest + 0.1, punch: ruffy, zoom: 1.6, tiefer: 0.15 },
            { t: t202 + 0.05, x: SX, y: 760, zoom: 1.0, fahrt: [0, -50] },
            { t: tUw1, punch: ruffy, zoom: 1.15, tiefer: 1.6 },
          ]);
          autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ P03 (203)  – die Botschaft
  { id: 'P03', von: 203, bis: 203, ut: 'auto', stark: ['Stark', 'verliert', 'Freunde', 'aufsteht'], ein: { art: 'schub', richtung: 'rechts' },
    baue(b) {
      const t0 = satz(203).start, tFr = wort(203, 'Freunde'), tAuf = wort(203, 'aufsteht'), tEnd = satz(204).start;
      const bugF = fange(b, () => sunnyBug(b)), bug = bugF.r, [SX, SY] = bug.sitz;
      const ruffy = RB(b, bug);
      // drei Blitz-Erinnerungen (je 0,4 s) an alten Orten, in der Kleidung der Zeit
      const tA = t0 + 0.42, TB = [tA, tA + 0.4, tA + 0.8, tA + 1.2];
      const oW = legeOrt(b, baueWueste, {}), BW = 380;
      const rW = figur(b, erstelleRuffy17x, { x: 520, y: BW, massstab: 0.5, ebene: 62, name: 'rW' }), croc = figur(b, erstelleCrocodile, { x: 900, y: BW, massstab: 0.42, ebene: 60, name: 'croc' });
      const oH = legeOrt(b, baueArchipel, { teil: 'hain', nr: 12 }), BH = oH.boden;
      const rH = figur(b, erstelleRuffy, { x: 470, y: BH - 50, massstab: 0.52, ebene: 66, name: 'rH' }), kuma = figur(b, erstelleKuma, { x: 900, y: BH - 10, massstab: 0.28, ebene: 60, name: 'kuma' });
      const oK = legeOrt(b, baueOni, { teil: 'dach', takt: 1.2 }), BK = oK.boden;
      const rK = figur(b, erstelleRuffy19, { x: 1150, y: BK, massstab: 0.5, ebene: 64, name: 'rK', outfit: 'wano', hut: false }), kai = figur(b, erstelleKaido, { x: 1900, y: BK, massstab: 0.36, ebene: 62, name: 'kaidoE' });
      const hutK = hutLos(b, rK, { ebene: 63 });
      // die neun: hinten an Deck, treten nacheinander nach vorn an die Bugreling (links und rechts von Ruffy, in zwei Reihen gestaffelt)
      const crew = neun(b);
      const tC = TB[3], tStep = (i) => tC + 0.05 + i * 0.11, tSteh = tAuf - 0.08, tFaust = tAuf + 0.3;
      return {
        auge: () => { const k = kopfPunkt(ruffy); return b.zuBild(k[0], k[1]); },
        zeichne(t) {
          utFest(b, t, [[TB[1], wort(203, 'sondern'), 'unten']]);                            // Endfix: „wer nie verliert“ lag auf den Köpfen der hinteren Crew-Reihe
          const w = t >= TB[0] && t < TB[3] ? (t < TB[1] ? 0 : t < TB[2] ? 1 : 2) : -1, blitz = w >= 0;
          bugF.zeige(!blitz); aus(ruffy, !blitz); crew.forEach((c) => aus(c.f, !blitz));
          zeigeOrt(oW, w === 0); [rW, croc].forEach((f) => aus(f, w === 0)); zeigeOrt(oH, w === 1); [rH, kuma].forEach((f) => aus(f, w === 1)); zeigeOrt(oK, w === 2); [rK, kai].forEach((f) => aus(f, w === 2)); hutK.lege(0, 0, 0, false);
          if (w === 0) {                                                            // Wüste: am Boden vor Crocodile
            oW.zeichne(t);
            ruhe(rW, t, { seed: 5, x: 520, y: BW }); mitGewicht(rW, 1, () => rW.pose('am_boden')); gefuehl(rW, 'ernst'); rW.lider?.(0.25);
            ruhe(croc, t, { seed: 6, x: 900, y: BW }); gefuehl(croc, 'hohn'); schauZu(croc, [520, BW + 60], 0.9);
            fertig(rW); fertig(croc);
            kamera(b, t, [{ t: TB[0], x: 690, y: BW + 440, zoom: 0.95, fahrt: [24, 0] }]); autoUt(b, [croc]); return;
          }
          if (w === 1) {                                                            // Hain: auf den Knien, schlägt mit den Fäusten auf den Boden
            oH.zeichne(t);
            ruhe(rH, t, { seed: 2, x: 470, y: BH - 50 }); knien(rH, 1, { haende: false }); gefuehl(rH, 'schrei'); rH.zustand.nacken = -0.5;
            { const sl = 30 * Math.abs(Math.sin((t - TB[1]) * 16)); greifen(rH, 'L', [470 + 130, BH - 30 + sl], 1, { hand: 'faust', knick: 1 }); greifen(rH, 'R', [470 - 130, BH - 30 + sl * 0.6], 1, { hand: 'faust', knick: -1 }); rH.zustand.arm.L = 'vor'; rH.zustand.arm.R = 'vor'; }
            ruhe(kuma, t, { seed: 4, x: 900, y: BH - 10 });
            fertig(rH); fertig(kuma);
            kamera(b, t, [{ t: TB[1], auf: [rH, kuma], zoom: 0.9, fahrt: [-24, 0] }]); autoUt(b, [rH]); return;
          }
          if (w === 2) {                                                            // Krater auf dem Dach: reglos, der Hut liegt daneben, Kaido geht weg
            oK.zeichne(t);
            ruhe(rK, t, { seed: 7, x: 1150, y: BK }); mitGewicht(rK, 1, () => rK.pose('am_boden')); gefuehl(rK, 'neutral'); rK.lider?.(0);
            hutK.lege(1150 + 330, BK + 12, 0.25, true);
            gehen(kai, t, { x0: 1850, x1: 2500, t0: TB[2] - 0.5, t1: TB[2] + 2.2, seed: 1, y: BK }); gefuehl(kai, 'ernst');
            fertig(rK); fertig(kai);
            kamera(b, t, [{ t: TB[2], x: 1420, y: BK + 560, zoom: 0.62, fahrt: [30, 0] }]); autoUt(b, []); return;
          }
          bug.zeichne(t, { sonne: weich(t, tC, tEnd) });
          // Crew tritt nach vorn (einer nach dem anderen), dann alle Fäuste hoch
          crew.forEach((c, i) => {
            const ts = tStep(i), k = weich(t, ts, ts + 0.7), x = mische(c.xb, c.xf, k), y = mische(c.yb, c.yf, k);
            if (k > 0 && k < 1) gehenVorn(c.f, t, { seed: 20 + i, x, y, tempo: 2.4 }); else ruhe(c.f, t, { seed: 20 + i, x, y });
            gefuehl(c.f, 'froh'); schauZu(c.f, [540, 1650], 0.5);
            const fist = weich(t, tFaust + 0.03 * i, tFaust + 0.28 + 0.03 * i);
            if (fist > 0) { const X = c.v < 0 ? 'R' : 'L', M = masse(c.f), m = Math.abs(c.f.wurzel.scale.y), kp = kopfPunkt(c.f);
              greifen(c.f, X, [kp[0] + c.v * (M.kopfB * 0.85) * m, kp[1] + M.kopfH * 0.95 * m], fist, { hand: 'faust' }); c.f.zustand.arm[X] = 'vor'; gefuehl(c.f, 'lachen'); }
          });
          // Ruffy: sitzt, steht bei „aufsteht“ oben auf dem Löwenkopf auf, Faust hoch
          const auf = weich(t, tSteh, tSteh + 0.42), FY = fussY(ruffy, bug);
          if (auf <= 0) sitzeBug(ruffy, t, bug);
          else { ruhe(ruffy, t, { seed: 2, x: SX, y: mische(FY, bug.oben, auf) }); sitzen(ruffy, SY, 1 - auf, { haende: false, spreiz: 1.2 }); }
          gefuehl(ruffy, t < tSteh ? 'ernst' : 'lachen');
          const hoch = weich(t, tFaust - 0.1, tFaust + 0.2);
          if (hoch > 0) { const M = masse(ruffy), m = Math.abs(ruffy.wurzel.scale.y), kp = kopfPunkt(ruffy); greifen(ruffy, 'L', [kp[0] + M.kopfB * 0.95 * m, kp[1] + M.kopfH * 1.1 * m], hoch, { hand: 'faust' }); ruffy.zustand.arm.L = 'vor'; }
          bug.kontakt.visible = true;
          crew.forEach((c) => fertig(c.f)); fertig(ruffy);
          kamera(b, t, [
            { t: t0 - 0.6, punch: ruffy, zoom: 1.2, tiefer: 0.8 },
            { t: tC, x: SX, y: 1010, zoom: 0.92, fahrt: [0, 20] },
            { t: tFr - 0.05, x: SX, y: 1100, zoom: 1.32, fahrt: [0, 24] },
            { t: tSteh, x: SX, y: 1130, zoom: 1.08 },
            { t: tFaust + 0.1, x: SX, y: 1090, zoom: 0.84, fahrt: [0, 16] },
          ]);
          autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ P04 (204) – Loop: das letzte Bild = erstes Bild von A01
  // Schnittfolge: Ruffy nah (Narbe unter dem linken Auge) → Junge am Bug (weit) → Red Force im Hafen → Messer blitzt → Startbild (= A01 Bild 1), bis zum Schluss
  { id: 'P04', von: 204, bis: 204, ut: 'auto', stark: ['angefangen', 'Jungen', 'Piratenschiff', 'Messer'], ein: { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 900], dauer: 0.7 },
    baue(b) {
      const t0 = satz(204).start, tAnf = wort(204, 'angefangen'), tJung = wort(204, 'Jungen'), tSchiff = wort(204, 'Piratenschiff'), tMesser = wort(204, 'Messer'), tEnd = satz(205).start;
      const bugF = fange(b, () => sunnyBug(b)), bug = bugF.r, [SX] = bug.sitz;
      const ruffy = RB(b, bug);
      const crew = neun(b);
      const hafen = legeOrt(b, baueHafen, { zeit: 'morgen', schiff: true, leute: false });
      const sbF = fange(b, () => startbild(b)), sb = sbF.r;
      const tJ0 = tJung - 0.05, tH0 = tSchiff - 0.05, tK0 = tMesser - 0.05, tS0 = Math.min(tMesser + 0.95, tEnd - 0.9), tS1 = Math.max(tS0, Math.min(tS0 + 2.7, tEnd - 2.2));
      return {
        zeichne(t) {
          const phR = t < tJ0, phH = t >= tH0 && t < tK0, phSB = !phR && !phH;
          bugF.zeige(phR); aus(ruffy, phR); crew.forEach((c) => aus(c.f, phR)); zeigeOrt(hafen, phH); sbF.zeige(phSB);
          if (phR) {                                                                // Ruffy steht noch auf dem Löwenkopf, die Faust sinkt; dann ganz nah: die Narbe unter dem linken Auge
            bug.zeichne(t, { sonne: 1 }); 
            crew.forEach((c, i) => { ruhe(c.f, t, { seed: 20 + i, x: c.xf, y: c.yf }); gefuehl(c.f, 'froh'); schauZu(c.f, [540, 1650], 0.5); const fist = 1 - weich(t, t0 - 0.1 + 0.03 * i, t0 + 0.4 + 0.03 * i);
              if (fist > 0) { const X = c.v < 0 ? 'R' : 'L', M = masse(c.f), m = Math.abs(c.f.wurzel.scale.y), kp = kopfPunkt(c.f); greifen(c.f, X, [kp[0] + c.v * (M.kopfB * 0.85) * m, kp[1] + M.kopfH * 0.95 * m], fist, { hand: 'faust' }); c.f.zustand.arm[X] = 'vor'; } fertig(c.f); });
            ruhe(ruffy, t, { seed: 2, x: SX, y: bug.oben }); gefuehl(ruffy, 'grinsen');
            const hoch = 1 - weich(t, t0 - 0.2, t0 + 0.35);
            if (hoch > 0) { const M = masse(ruffy), m = Math.abs(ruffy.wurzel.scale.y), kp = kopfPunkt(ruffy); greifen(ruffy, 'L', [kp[0] + M.kopfB * 0.95 * m, kp[1] + M.kopfH * 1.1 * m], hoch, { hand: 'faust' }); ruffy.zustand.arm.L = 'vor'; }
            fertig(ruffy);
            kamera(b, t, [{ t: t0 - 1, x: SX, y: 1330, zoom: 1.0, fahrt: [0, 20] }, { t: tAnf + 0.3, x: SX, y: 1570, zoom: 1.45, fahrt: [0, 24] }]);
            autoUt(b, [ruffy]); return;
          }
          if (phH) {                                                                // die Red Force im Hafen von Fuschia (weit, von der Seite)
            hafen.zeichne(t);
            b.schaue(1290 + 24 * anteil(t, tH0, tK0), 1090, 0.95, 0);
            autoUt(b, []); return;
          }
          // Junge auf der Bugplanke (weit, Arm unten) → Messer nah → Startbild von A01 (erst ein Stück weiter, dann genau A01; bis zum letzten Bild)
          const jung = t < tH0, messer = t >= tK0 && t < tS0, exakt = t >= tS1;
          const u = t >= tEnd - 0.02 ? 0 : t - tEnd;
          sb.zeichne(u, { arm: jung ? 0 : 1 });
          if (jung) b.schaue(sb.kam.x + 90 - 50 * anteil(t, tJ0, tH0), sb.kam.y + 40, sb.kam.zoom * 0.66, 0);
          else if (messer) { const hp = sb.messer.halter.position; b.schaue(hp.x - 10, hp.y - 60, 2.2, 0); }
          else if (!exakt) b.schaue(sb.kam.x - 40 + 30 * anteil(t, tS0, tS1), sb.kam.y - 70, sb.kam.zoom * 1.35, 0);   // halbnah auf den Jungen (größer als im Startbild), dann harter Schnitt auf genau A01
          autoUt(b, []);
        },
      };
    } },
];
