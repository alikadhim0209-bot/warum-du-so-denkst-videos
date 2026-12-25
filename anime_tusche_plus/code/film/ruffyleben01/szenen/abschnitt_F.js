// abschnitt_F.js – Grandline (Sätze 69–85, ruffyleben01, Paket 4). Szenen F01–F08 nach BAUPLAN Abschnitt F.
// Alles aus t: Wortzeiten über wort(n, 'Text'); nie feste Sekunden. Figuren groß (45–65 % der Bildhöhe), Schnitt alle 1–2,5 s, Lücken mit Handlung gefüllt.
// Orte: meer, trommel_schnee, wueste, lamb_deck, wolkeninsel. Hilfsbausteine: hilf_F.js (Blitz, Fass-Füße, Mörser, Blütenhände …), hilf_GH.js, hilf_faeden.js.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleCrocodile } from '/flach2d/figur_crocodile_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleEnel } from '/flach2d/figur_enel_plus.js';
import { erstelleFlyingLamb } from '/flach2d/schiffe_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueTrommel } from '../orte/trommel_schnee.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueLamb } from '../orte/lamb_deck.js';
import { baue as baueWolke } from '../orte/wolkeninsel.js';
import { ellipse, strich } from '../flach2d/form2d.js';
import { satz, wort, wortEnde, zitat, weich, anteil, huegel, ease, easeAus, easeEin, klemme, mische } from '../motor/zeit.js';
import { ruhe, gehen, rennen, gehenVorn, sprechen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, greifen, zeigen, halten, schlag, hinfallen, erschrecken, jubeln, weinen, mitGewicht, posenFolge, sitzen, winken, lesePose, armZu, masse, setzeBein, liegen, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, autoUt, gruppe, traenenTropfen, sitzKiste } from './hilf_plus.js';
import { funken, staub, form, blut } from '../motor/effekte2d.js';
import { stelle, mengeStell, kugel, A, P, fuell, schnitte, wind, dingPunkt, brocken } from './hilf_GH.js';
import { handAufsicht, wangenZug, ding } from './hilf_faeden.js';
import { blitzStrich, fassFuesse, schlittenTeile, blueteHand, funkel, mauerBlock, ohneLeute, ortAn, heerArt, roterBerg, sandHandBild, flammenKette, buchDing, wolkenBall, sandGrube, papierBlatt, aufstiegBild, faustBlut, bodenFlick } from './hilf_F.js';
import { erstelleMenge } from '/flach2d/hilf_menge_plus.js';
import { erstelleStrohhut, erstelleVivreCard } from '/flach2d/dinge_plus.js';

const BO = 400;
const zeig = (fig, an) => { fig.wurzel.visible = !!an; return !!an; };
const bogen = (a, b, k, h) => [mische(a[0], b[0], k), mische(a[1], b[1], k) + h * 4 * k * (1 - k)];
const sg = (X) => (X === 'L' ? 1 : -1);
/** Punkt eines Dings (Schiff) samt Drehung der Wurzel. */
const dingPunktRot = (s, name) => { const p = s.punkte()[name]?.p ?? [0, 0], w = s.wurzel, c = Math.cos(w.rotation.z), n = Math.sin(w.rotation.z), x = p[0] * w.scale.x, y = p[1] * w.scale.y; return [w.position.x + x * c - y * n, w.position.y + x * n + y * c]; };
/** Arm X angewinkelt hoch: Faust neben dem Kopf, Ellbogen gebeugt (nie T-Arm). k = 0…1, t für leichtes Schütteln. */
function armHoch(fig, X, k = 1, t = 0, hand = 'faust', hoch = 0.56) {
  if (k <= 0) return;
  const M = masse(fig), s = sg(X), sch = M.schulter[X];
  armZu(fig, X, [sch[0] + s * (0.78 * M.UA + 14 * M.f * Math.sin(t * 9 + s)), sch[1] + hoch * (M.OA + M.UA)], s * 2.9, k, { knick: -s });
  if (k > 0.4) { fig.zustand.hand[X] = hand; fig.zustand.arm[X] = 'vor'; }
}
/** Beide Fäuste vor der Brust (Kampfhaltung). */
function faeusteVorBrust(fig, k = 1) {
  if (k <= 0) return;
  const M = masse(fig);
  for (const X of ['L', 'R']) { const s = sg(X), sch = M.schulter[X]; armZu(fig, X, [s * 86 * M.f, sch[1] - 0.16 * M.OA], s * 2.75, k, { knick: 'tief' }); if (k > 0.4) { fig.zustand.hand[X] = 'faust'; fig.zustand.arm[X] = 'vor'; } }
}
const heer = (b, sorte, o) => mengeStell(b, (st, oo) => erstelleMenge(st, oo, heerArt(sorte)), o);

export const szenen = [
  // ------------------------------------------------------------------------------------------------ F01 (69)
  { id: 'F01', von: 69, bis: 69, ut: 'auto', stark: ['Grandline'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const ort = legeOrt(b, baueMeer, { zeit: 'sturm' });
      const UX = 0.489, UY = 0.872, berg = roterBerg(b, { x0: 271, y0: 330, x1: 271 + UX * 2600, y1: 330 + UY * 2600, ebene: 14 });
      const LM = 0.5, lamb = stelle(b, erstelleFlyingLamb, { x: 400, y: 330 + 210 * LM, massstab: LM, ebene: 40, zustand: { geflickt: 0 } });
      const fass = fassFuesse(b, [4200, 700]);
      const ruffy = figur(b, erstelleRuffy17x, { x: 400, y: 500, massstab: 0.3, ebene: 44, name: 'ruffy', schatten: false });
      const t0 = satz(69).start, tAuf = wort(69, 'auf'), tFahrt = wort(69, 'fahrt'), tE = satz(70).start;
      const gisch = [0, 1, 2, 3].map((i) => staub(b, { x: 0, y: 0, t0: -9, anzahl: 5, seed: 7 + i, farbe: 0xe9f2f8, groesse: 52, dauer: 0.7, breite: 150 }));
      return { zeichne(t) {
        ort.zeichne(t); berg.zeichne(t);
        // Lamb fährt den Strom am roten Berg hinauf (Bug nach oben), Ruffy klammert sich am Widderkopf fest
        const u = anteil(t, t0 - 0.6, tE + 0.3), r = mische(120, 1205, u), px = 271 + UX * r, py = 330 + UY * r + 105 * (1 - u);
        lamb.zustand.wiegen = t * 1.9; lamb.zustand.wind = t; lamb.wurzel.position.set(px, py, 0); lamb.wurzel.rotation.z = mische(0.5, 0.92, weich(t, t0 - 0.3, t0 + 0.5)) + 0.03 * Math.sin(t * 3); lamb.aktualisiere();
        const st = dingPunktRot(lamb, 'stand'), kw = dingPunktRot(lamb, 'kopf');
        ruhe(ruffy, t, { seed: 3, x: st[0], y: st[1] }); gefuehl(ruffy, 'schrei'); wind(ruffy, t, 1); ruffy.wurzel.rotation.z = lamb.wurzel.rotation.z * 0.72;
        greifen(ruffy, 'L', [mische(st[0], kw[0], 0.55), mische(st[1], kw[1], 0.55) + 40], 1, { hand: 'faust' }); armHoch(ruffy, 'R', 0.8, t);
        gisch.forEach((g) => g.zeichne(t));
        fass.zeichne(t, tAuf - 0.1, t >= tAuf - 0.15);
        kamera(b, t, schnitte([
          { t: -1, x: 520, y: 760, zoom: 1.25, fahrt: [190, 340] },
          { t: tFahrt - 0.1, punch: kopfPunkt(ruffy), zoom: 1.9 },
          { t: tAuf - 0.12, x: 4200, y: 700, zoom: 0.9, ruhig: true },
        ]));
        autoUt(b, [ruffy]); fertig(ruffy);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ F02 (70–72)
  { id: 'F02', von: 70, bis: 72, ut: 'auto', stark: ['Schnee', 'Chopper', 'Monster', 'Klappe', 'mit'], ein: { art: 'vordergrund', sorte: 'schnee', richtung: 'runter' },
    baue(b) {
      const berge = legeOrt(b, baueTrommel, { teil: 'berge' }), tuer = legeOrt(b, baueTrommel, { teil: 'tuer' }), hof = ohneLeute(legeOrt(b, baueTrommel, { teil: 'hof' }), [36, 37]);
      const tSchn = wort(70, 'Schnee'), tRen = wort(70, 'Rentier'), tNase = wort(70, 'blauer'), tHeil = wort(70, 'Menschen'), tCh = wort(70, 'Chopper.');
      const t71 = satz(71).start, tMon = wort(71, 'Monster.'), tKann = wort(71, 'kann'), tKein = wort(71, 'kein'), tPir = wort(71, 'Pirat');
      const t72 = satz(72).start, tKl = wort(72, 'Klappe!'), tKomm = wort(72, 'Komm'), tMit = wort(72, 'mit!');
      const WX = 500, CX0 = 960, CX1 = 800, NX = 1650, NY = BO + 122, GR = BO - 14;
      const chopT = figur(b, erstelleChopper, { x: 880, y: BO - 4, massstab: 0.6, ebene: 64, name: 'chopperT' });
      const chop = figur(b, erstelleChopper, { x: CX0, y: BO - 20, massstab: 0.5, ebene: 64, name: 'chopper' });
      const ruffy = figur(b, erstelleRuffy17x, { x: WX, y: GR, massstab: 0.42, ebene: 60, name: 'ruffy' });
      const nami = figur(b, erstelleNami, { x: NX, y: NY, massstab: 0.36, ebene: 55, name: 'nami', schatten: false });
      const mauer = mauerBlock(b, { x: WX, boden: GR, breite: 440, hoehe: 236, ebene: 56 });
      const sled = schlittenTeile(b, 53);
      const tr = traenenTropfen(b, chop);
      // Decke über Nami (Brust bis Füße) und Kompresse für die Stirn
      const dg = gruppe(b, 57); dg.add(form(b.stil, [[1205, NY - 30], [1235, NY + 96], [1420, NY + 118], [1640, NY + 104], [1690, NY + 40], [1680, NY - 34]], 0xb85a4a, { kontur: 1, ordnung: 0 }));
      for (let i = 0; i < 4; i++) dg.add(form(b.stil, strich([[1270 + i * 110, NY - 26], [1290 + i * 110, NY + 98]], 7, 3), 0x8a3c34, { kontur: 0, ordnung: 1 }));
      dg.add(form(b.stil, [[1205, NY - 30], [1235, NY + 96], [1262, NY + 100], [1232, NY - 30]], 0xf0e6d6, { kontur: 0.8, ordnung: 2 }));
      const kg = gruppe(b, 65); kg.add(form(b.stil, [[-34, -15], [34, -15], [38, 15], [-36, 17]], 0xf6f8fa, { kontur: 0.9, ordnung: 0 })); kg.add(form(b.stil, strich([[-24, 0], [26, 1]], 4, 2), 0xbcd6ea, { kontur: 0, ordnung: 1 }));
      return { zeichne(t) {
        const am = t < tSchn + 0.1 ? 0 : t < tHeil - 0.05 ? 1 : 2;           // 0 Berge, 1 Tür, 2 Hof
        ortAn(berge, am === 0); ortAn(tuer, am === 1); ortAn(hof, am === 2);
        (am === 0 ? berge : am === 1 ? tuer : hof).zeichne(t);
        // ---- Tür: Chopper lugt verkehrt herum hinter der Tür hervor (Pose verstecken)
        zeig(chopT, am === 1);
        ruhe(chopT, t, { seed: 4, x: tuer.anker.tuer[0] + 40, y: BO - 4 }); gefuehl(chopT, 'neutral');
        mitGewicht(chopT, weich(t, tSchn, tSchn + 0.2), () => chopT.pose('verstecken'));
        chopT.zustand.hutWinkel = 0.25 * Math.sin(t * 6) * huegel(t, tRen, tNase + 0.5, 0.2);
        // ---- Hof: Nami liegt fiebrig auf dem Schlitten, Chopper legt ihr die Kompresse auf die Stirn
        const hof_ = am === 2;
        for (const f of [chop, nami, ruffy]) zeig(f, hof_);
        mauer.gruppe.visible = sled.gruppe.visible = dg.visible = hof_;
        sled.setze(1420, BO + 6, 1.55);
        ruhe(nami, t, { seed: 8, x: NX, y: NY }); gefuehl(nami, 'traurig'); liegen(nami, 1, { richtung: -1 });
        nami.zustand.lid = 0.12; nami.zustand.dreh = 0.1 * Math.sin(t * 2.2); nami.wurzel.position.y += 3 * Math.sin(t * 2.6);
        const stirn = kopfPunkt(nami); stirn[1] += 34;
        if (t < t71 - 0.1) ruhe(chop, t, { seed: 6, x: CX0, y: BO - 20 }); else gehen(chop, t, { x0: CX0, x1: CX1, t0: t71 - 0.1, t1: t71 + 0.5, seed: 6, y: BO - 20 });
        gefuehl(chop, t < t71 ? 'normal' : t < tMon + 0.3 ? 'traurig' : t < tPir ? 'wut' : t < t72 + 0.3 ? 'traurig' : t < tKomm ? 'schreck' : 'gluecklich_traenen');
        const leg = weich(t, tHeil - 0.02, tHeil + 0.3), weg = weich(t, t71 - 0.35, t71 - 0.1);
        if (t < t71) { greifen(chop, 'L', [stirn[0] - 8, stirn[1] + 6 + 5 * Math.sin(t * 7) * leg * (1 - weg)], leg * (1 - weg), { hand: 'offen' }); schauZu(chop, stirn, 0.8); }
        const hl = handPunkt(chop, 'L'), auf = t >= tHeil + 0.3;
        kg.visible = hof_; kg.position.set(auf ? stirn[0] : hl[0], auf ? stirn[1] : hl[1] + 6, 0); kg.rotation.z = auf ? 0.05 : -0.3;
        // „Ich bin ein Monster.“: zeigt auf Geweih und Hufe, dreht sich weg, weint
        if (t >= t71 && t < t72) {
          const kp = kopfPunkt(chop), z1 = weich(t, tMon - 0.55, tMon - 0.3), z2 = weich(t, tMon - 0.25, tMon);
          greifen(chop, 'R', [kp[0] - 70, kp[1] + 100], z1 * (1 - z2)); greifen(chop, 'L', [kp[0] + 70, kp[1] - 70], z2 * 0.8 * (1 - weich(t, tKann - 0.1, tKann + 0.2)));
          chop.zustand.dreh = 0.5 * weich(t, tKein, tKein + 0.3) * (1 - weich(t, t72 - 0.2, t72 + 0.2));
          weinen(chop, t, weich(t, tKein, tKein + 0.4) * (1 - weich(t, t72 + 0.2, t72 + 0.5)));
          schauZu(chop, kopfPunkt(ruffy), 0.7 * (1 - weich(t, tKein, tKein + 0.3)));
        }
        if (t >= t72) { chop.zustand.dreh = mische(0.5, 0, weich(t, tKomm - 0.1, tKomm + 0.2)); weinen(chop, t, 0.9 * weich(t, tKomm, tKomm + 0.3)); chop.zustand.hutWinkel = 0.5 * weich(t, tKomm + 0.1, tKomm + 0.5); schauZu(chop, kopfPunkt(ruffy), 0.8); }
        // ---- Ruffy sitzt auf der Mauer (Beine baumeln), hört zu, kratzt sich am Kopf, springt herunter und brüllt
        const sk = 1 - weich(t, t72 - 0.3, t72 - 0.02);
        ruhe(ruffy, t, { seed: 2, x: WX, y: GR }); wind(ruffy, t, 0.7);
        gefuehl(ruffy, t < tMon - 0.2 ? 'grinsen' : t < t72 - 0.3 ? 'neutral' : t < tKl - 0.15 ? 'ernst' : t < tKomm ? 'schrei' : 'lachen');
        sitzen(ruffy, mauer.standY - 4, sk, { haende: 'knie' });
        if (sk > 0.5) for (const X of ['L', 'R']) ruffy.knochen['unterschenkel_' + X].rotation.z += 0.16 * Math.sin(t * 3.4 + (X === 'L' ? 0 : 1.9));
        schauZu(ruffy, kopfPunkt(chop), 0.9);
        const kr = weich(t, tKann - 0.15, tKann + 0.15) * (1 - weich(t, t72 - 0.5, t72 - 0.3)), rk = kopfPunkt(ruffy);
        greifen(ruffy, 'R', [rk[0] - 50, rk[1] + 78 + 10 * Math.sin(t * 15)], kr, { hand: 'offen' });
        ruffy.knochen.kopf.rotation.z += 0.1 * kr + 0.07 * huegel(t, tMon - 0.1, tMon + 0.7, 0.2);
        const hoch = weich(t, tKl - 0.2, tKl) * (1 - weich(t, tKomm - 0.2, tKomm));
        armHoch(ruffy, 'L', hoch, t); armHoch(ruffy, 'R', hoch, t + 1);
        ruffy.wurzel.position.y += 26 * huegel(t, tKl - 0.1, tKl + 0.25, 0.12);
        if (t >= tKomm - 0.1) { const ck = kopfPunkt(chop); greifen(ruffy, 'L', [ck[0] - 120, ck[1] + 40], weich(t, tKomm - 0.1, tKomm + 0.2), { hand: 'offen' }); }
        // ---- Kamera
        kamera(b, t, schnitte([
          { t: -1, x: 900, y: 1050, zoom: 1.0, fahrt: [-120, 0] },
          { t: tSchn + 0.15, ...A(chopT) },
          { t: tNase - 0.05, punch: kopfPunkt(chopT), zoom: 2.2, tiefer: 0.1 },
          { t: tHeil - 0.1, ...A([chop, nami]) },
          { t: tHeil + 0.5, punch: [stirn[0] + 40, stirn[1]], zoom: 2.0 },
          { t: tCh - 0.05, ...A(chop) },
          { t: t71 - 0.1, ...A([chop, ruffy]) },
          { t: tMon - 0.5, ...A(chop) },
          { t: tKann - 0.1, ...A(ruffy) },
          { t: tKein + 0.45, ...A([chop, ruffy]) },
          { t: tPir, ...A(chop) },
          { t: wortEnde(71, 'sein') + 0.1, ...A([nami, chop]) },
          { t: t72 - 0.12, ...A([chop, ruffy]) },
          { t: tKl - 0.05, ...A(ruffy) },
          { t: tKomm - 0.1, ...A([chop, ruffy]) },
          { t: tMit + 0.2, ...A([chop, ruffy]) },
        ]));
        autoUt(b, [chop, chopT, ruffy, nami].filter((f) => f.wurzel.visible));
        sprechen(ruffy, t, zitat(72)?.woerter ?? [], { geste: false });
        for (const f of [chopT, chop, ruffy, nami]) fertig(f);
        tr.zeichne(t, hof_ ? 1 : 0);
        void tCh;
      } };
    } },

  // ------------------------------------------------------------------------------------------------ F03 (73–74)
  { id: 'F03', von: 73, bis: 74, ut: 'auto', stark: ['Hakenhand', 'Crocodile', 'stürzen', 'verlierst', 'Zweimal'], ein: { art: 'iris' },
    baue(b) {
      const duene = ohneLeute(legeOrt(b, baueWueste, {})), stadt = ohneLeute(legeOrt(b, baueWueste, { teil: 'stadt' })), sturm = ohneLeute(legeOrt(b, baueWueste, { teil: 'sturm' }));
      const BD = 380, t74 = satz(74).start, TE = satz(75).start;
      const tMann = wort(73, 'Mann'), tHaken = wort(73, 'Hakenhand'), tCro = wort(73, 'Crocodile.'), tKoe = wort(74, 'Königreich'), tSt = wort(74, 'stürzen'), tDu = wort(74, 'Du'), tIhn = wort(74, 'ihn.'), tZwei = wort(74, 'Zweimal.');
      const CS = 1050, RS = 1390, TS = sturm.anker.treibsand ?? [1900, 180], tLos = tIhn + 0.02, RH = 668;
      const croc = figur(b, erstelleCrocodile, { x: 640, y: BD, massstab: 0.4, ebene: 64, name: 'croc' });
      const croc2 = figur(b, erstelleCrocodile, { x: 0, y: BD + 60, massstab: 0.4, ebene: 58, name: 'croc2' });
      const ruffy = figur(b, erstelleRuffy17x, { x: RS, y: 404, massstab: 0.42, ebene: 62, name: 'ruffy' });
      const hut = stelle(b, erstelleStrohhut, { x: 0, y: 0, massstab: 0.42, ebene: 63 });
      const blink = funkel(b, 80), grube = sandGrube(b, 66);
      const heerA = heer(b, 'garde', { x: 150, y: 400, massstab: 0.4, anzahl: 34, breite: 760, tiefe: 4, ebene: 36, seed: 3 }), heerB = heer(b, 'rebell', { x: 1650, y: 400, massstab: 0.4, anzahl: 34, breite: 760, tiefe: 4, ebene: 36, seed: 8 });
      const prall = [tSt - 0.2, tSt + 0.05, tSt + 0.3, tSt + 0.6].map((h, i) => staub(b, { x: 900 + (i % 2 ? 90 : -90), y: 470 + (i % 3) * 50, t0: h, anzahl: 9, seed: 40 + i, farbe: i % 2 ? 0xe0c488 : 0xd0b070, groesse: 150, dauer: 1.1, breite: 520 }));
      const sandBurst = [0, 0.35].map((d, i) => staub(b, { x: TS[0], y: TS[1] + 60, t0: tLos + 0.42 + d, anzahl: 8, seed: 5 + i, farbe: 0xe0c488, groesse: 80, dauer: 1.0, breite: 300 }));
      const wehen = [0, 0.45, 0.9].map((d, i) => staub(b, { x: 620 + i * 90, y: BD + 30, t0: tZwei - 0.05 + d, anzahl: 6, seed: 60 + i, farbe: 0xe8d0a0, groesse: 46, dauer: 1.2, breite: 760 }));
      const HK = [1350 + 330, 1010];
      return { auge: () => b.zuBild(HK[0], HK[1]), zeichne(t) {
        const am = t < tKoe - 0.05 ? 0 : t < tDu - 0.1 ? 1 : t < tZwei - 0.05 ? 2 : 0;       // 0 Dünen, 1 Stadt, 2 Sturm (Dünen wieder bei „Zweimal.“)
        ortAn(duene, am === 0); ortAn(stadt, am === 1); ortAn(sturm, am === 2);
        (am === 0 ? duene : am === 1 ? stadt : sturm).zeichne(t);
        const bodenZ = t >= tZwei - 0.05;
        // ---- Crocodile (Dünenkamm / Sturm), Haken blinkt
        zeig(croc, am !== 1 && !bodenZ);
        ruhe(croc, t, { seed: 6, x: am === 2 ? CS : 640, y: am === 2 ? 404 : BD }); wind(croc, t, 0.9);
        gefuehl(croc, t < tDu - 0.1 ? 'standard' : 'hohn');
        mitGewicht(croc, weich(t, tHaken - 0.35, tHaken - 0.05) * (am === 2 ? 0 : 1), () => croc.pose('haken_heben'));
        // ---- Ruffy: Haken packt die Weste, hebt ihn hoch, lässt los → fällt in den Treibsand, versinkt bis zur Brust
        const lift = ease(anteil(t, tDu + 0.02, tDu + 0.42)), fall = anteil(t, tLos, tLos + 0.42), sink = easeAus(anteil(t, tLos + 0.42, tZwei + 0.1));
        const hx = RS - 34 * lift, hy = 404 + 240 * lift;
        zeig(ruffy, am === 2 || bodenZ); ruffy.zustand.hut = true; hut.wurzel.visible = false;
        grube.setze(TS[0], TS[1] + 78, 1, am === 2, t, fall >= 1 ? 1 : 0);
        if (am === 2) {
          if (t < tLos) {
            ruhe(ruffy, t, { seed: 4, x: hx + 5 * Math.sin(t * 17) * lift, y: hy }); gefuehl(ruffy, lift < 0.4 ? 'schreck' : 'wut');
            const br = [hx - 6, hy + 0.66 * RH];
            greifen(croc, 'L', [br[0] - 30, br[1] + 4], weich(t, tDu - 0.1, tDu + 0.06), { hand: 'faust' }); croc.zustand.arm.L = 'vor';
            greifen(ruffy, 'R', [br[0] - 96, br[1] + 34], lift, { hand: 'faust' }); greifen(ruffy, 'L', [br[0] - 40, br[1] + 70], lift * 0.9, { hand: 'faust' });
            const K = ruffy.knochen; for (const X of ['L', 'R']) { const ph = t * 13 + (X === 'L' ? 0 : 3.1); K['oberschenkel_' + X].rotation.z += 0.34 * Math.sin(ph) * lift; K['unterschenkel_' + X].rotation.z += sg(X) * -0.3 * (0.5 + 0.5 * Math.sin(ph + 1)) * lift; }
            schauZu(ruffy, kopfPunkt(croc), 0.8); schauZu(croc, kopfPunkt(ruffy), 0.7);
          } else {
            const p = fall < 1 ? bogen([hx, hy], [TS[0], TS[1] + 40], fall, 26) : [TS[0], TS[1] + 40 - 0.5 * RH * sink];
            ruhe(ruffy, t, { seed: 4, x: p[0] + (fall >= 1 ? 6 * Math.sin(t * 9) : 0), y: p[1] }); gefuehl(ruffy, fall < 1 ? 'schrei' : 'schreck');
            ruffy.wurzel.rotation.z = fall < 1 ? -0.5 * Math.sin(fall * Math.PI) : 0.08 * Math.sin(t * 6);
            armHoch(ruffy, 'L', 1, t * 1.3, 'offen', 0.66); armHoch(ruffy, 'R', 1, t * 1.3 + 2, 'offen', 0.66);
            greifen(croc, 'L', [CS + 330, 1060], 1 - weich(t, tLos, tLos + 0.3), { hand: 'faust' });
            mitGewicht(croc, weich(t, tLos + 0.25, tLos + 0.55), () => croc.pose('lachen')); schauZu(croc, [TS[0], TS[1] + 300], 0.8);
          }
        }
        const hp = handPunkt(croc, 'L');
        blink.zeichne(t, hp[0] + 10, hp[1] + 20, huegel(t, tHaken + 0.05, tHaken + 0.95, 0.15), 0.9);
        // ---- „Zweimal.“: Ruffy liegt ausgetrocknet im Sand (Knie angewinkelt, Arm ausgestreckt, Augen zu), Hut daneben, Sand weht
        if (bodenZ) {
          ruhe(ruffy, t, { seed: 4, x: 1010, y: BD - 6 }); gefuehl(ruffy, 'neutral'); liegen(ruffy, 1, { richtung: -1 });
          const K = ruffy.knochen, M = masse(ruffy), Z = ruffy.zustand;
          K.oberschenkel_L.rotation.z += 0.62; K.unterschenkel_L.rotation.z -= 1.15; K.oberschenkel_R.rotation.z += 0.2; K.unterschenkel_R.rotation.z -= 0.36;
          armZu(ruffy, 'R', [M.schulter.R[0] - 0.5 * M.UA, M.schulter.R[1] + 0.9 * (M.OA + M.UA)], -3.0, 1, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
          K.kopf.rotation.z += 0.3; Z.dreh = -0.45; Z.lid = 0.02; Z.traenen = 0; Z.mundAuf = 0.12 + 0.05 * Math.sin(t * 2.4); Z.hut = false; Z.blick = [0, 0];
          K.brust.rotation.z += 0.02 * Math.sin(t * 2.4);
          hut.wurzel.visible = true; hut.wurzel.position.set(470, BD + 6, 0); hut.zustand.rot = -0.3 + 0.04 * Math.sin(t * 3); hut.aktualisiere();
        }
        wehen.forEach((s) => s.zeichne(t));
        // ---- zwei Heere prallen in der Stadt zusammen (Königsgarde gegen Rebellen), Staub
        const ha = anteil(t, tKoe - 0.3, tSt + 0.25);
        heerA.wurzel.visible = heerB.wurzel.visible = am === 1;
        heerA.wurzel.position.x = mische(150, 560, ha); heerB.wurzel.position.x = mische(1650, 1240, ha);
        heerA.zeichne(t, { marsch: 1, tempo: 8, richtung: 1, zeigen: 1 }); heerB.zeichne(t, { marsch: 1, tempo: 8, richtung: -1 });
        prall.forEach((s) => s.zeichne(am === 1 ? t : -9));
        sandBurst.forEach((s) => s.zeichne(am === 2 ? t : -9));
        // ---- Crocodile geht hinter Ruffy davon, ohne hinzusehen
        zeig(croc2, bodenZ); gehen(croc2, t, { x0: 760, x1: 1500, t0: tZwei - 0.2, t1: TE + 0.5, seed: 8, y: BD + 60 }); gefuehl(croc2, 'neutral'); wind(croc2, t, 0.9);
        // ---- Kamera
        kamera(b, t, schnitte([
          { t: -1, x: 700, y: BD + 520, zoom: 1.0, fahrt: [40, 0] },
          { t: tMann - 0.5, ...A(croc) },
          { t: tHaken - 0.05, punch: hp, zoom: 2.6 },
          { t: tHaken + 0.95, ...P(croc, 1.6, 0.5) },
          { t: tCro - 0.2, x: 640, y: BD + 520, zoom: 1.2, fahrt: [-60, 0] },
          { t: tCro + 0.45, ...A(croc) },
          { t: t74 - 0.05, ...P(croc, 1.9, 0.5) },
          { t: tKoe - 0.05, x: 900, y: 560, zoom: 1.2, fahrt: [0, -30] },
          { t: tSt - 0.1, x: 900, y: 520, zoom: 1.6 },
          { t: tDu - 0.1, ...A([croc, ruffy]) },
          { t: tLos + 0.4, x: TS[0] - 60, y: TS[1] + 330, zoom: 1.35, fahrt: [0, -30] },
          { t: tZwei - 0.05, x: 720, y: BD + 170, zoom: 1.2, fahrt: [40, 0] },
        ]));
        autoUt(b, [croc, ruffy, croc2].filter((f) => f.wurzel.visible));
        for (const f of [croc, croc2, ruffy]) fertig(f);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ F04 (75–77)
  { id: 'F04', von: 75, bis: 77, ut: 'auto', stark: ['Sand', 'fest', 'Blut', 'dritten', 'besiegst'], ein: { art: 'wirbel' },
    baue(b) {
      const T0 = satz(75).start;
      const tSand = wort(75, 'Sand,'), tGeh = wort(75, 'gehen'), tAber = wort(75, 'Aber'), tNass = wort(75, 'nasser');
      const t76 = satz(76).start, tBlut = wort(76, 'Blut.'), tVoller = wort(76, 'voller');
      const t77 = satz(77).start, tDrit = wort(77, 'dritten'), tBes = wort(77, 'besiegst');
      const tReg = tBes + 0.4, tIns0 = tNass - 0.1, tIns1 = Math.min(tNass + 1.15, t76 - 0.45);
      const gruft = ohneLeute(legeOrt(b, baueWueste, { teil: 'gruft', sandStart: T0 + 0.5 })), stadt = ohneLeute(legeOrt(b, baueWueste, { teil: 'stadt', regen: tReg - 0.05 }));
      const BG = 404, RX = 560, CX = 1180, RN = CX - 330, DY = 1500;
      const ruffy = figur(b, erstelleRuffy17x, { x: RX, y: BG - 20, massstab: 0.45, ebene: 62, name: 'ruffy', verband: true });
      const croc = figur(b, erstelleCrocodile, { x: CX, y: BG - 20, massstab: 0.4, ebene: 64, name: 'croc' });
      const fleck = sandHandBild(b, [4200, 700]), fBlut = faustBlut(b, 63);
      const hits = [[tGeh, 'R'], [tDrit - 0.02, 'R'], [tDrit + 0.2, 'L'], [Math.max(tDrit + 0.4, tBes - 0.2), 'R'], [tBes, 'L']], hz = hits.map((h) => h[0]);
      const stb = hz.map((h, i) => staub(b, { x: CX - 40, y: BG + 280, t0: h, anzahl: 5, seed: 30 + i, farbe: 0xe0c488, groesse: 50, dauer: 0.7, breite: 150 }));
      const bl = hz.slice(1).map((h, i) => blut(b, { x: CX - 70, y: BG + 320, t0: h, anzahl: 3, seed: 20 + i, winkel: 2.6, groesse: 8, dauer: 0.45 }));
      const fk = hz.map((h, i) => funken(b, { x: CX - 60, y: BG + 330, t0: h, anzahl: 6, seed: 50 + i, farbe: 0xffe9a0, groesse: 20, dauer: 0.4 }));
      const tropf = [tVoller - 0.3, tVoller, tVoller + 0.25, tBlut - 0.05, tBlut + 0.25].map((h, i) => blut(b, { x: RN + (i % 2 ? 44 : -44), y: BG + 458, t0: h, anzahl: 2, seed: 70 + i, winkel: -1.57, groesse: 9, dauer: 0.7 }));
      const stein = brocken(b, { n: 12, t0: tBes + 0.27, x: CX + 60, y: DY, breite: 360, hoch: 300, farbe: 0x8a8478, groesse: 46, seed: 9, boden: BG - 20, ebene: 78 });
      const lg = gruppe(b, 59); lg.add(form(b.stil, [[-190, 0], [-150, -70], [-60, -40], [10, -100], [90, -50], [170, -80], [200, 0], [150, 60], [40, 40], [-60, 80], [-150, 50]], 0x18141a, { kontur: 1.2, ordnung: 0 }));
      lg.add(form(b.stil, [[-110, 0], [110, 0], [240, -1300], [-240, -1300]], 0xdfe8f4, { kontur: 0, ordnung: 1, alpha: 0.16 })); lg.position.set(CX + 60, DY, 0);
      return { zeichne(t) {
        const am = t >= tReg ? 2 : 1;                                                           // 1 Gruft, 2 Stadt (Regen)
        const insert = t >= tIns0 && t < tIns1;
        ortAn(gruft, am === 1); ortAn(stadt, am === 2); (am === 1 ? gruft : stadt).zeichne(t);
        zeig(ruffy, am === 1 && !insert); zeig(croc, am === 1 && !insert);
        // Crocodile: aus Sand (Loch bei der Faust), grinst; wird getroffen; fliegt mit rudernden Armen durch die Decke
        const treff = Math.max(0, ...hz.slice(1).filter((h) => h <= t).map((h) => 1 - anteil(t, h, h + 0.3)));
        const fl = anteil(t, tBes + 0.03, tBes + 0.36);
        ruhe(croc, t, { seed: 6, x: CX + 70 * fl + 14 * treff, y: BG - 20 + (DY - BG - 200) * fl * fl }); gefuehl(croc, t < tVoller ? 'hohn' : t < tDrit ? 'standard' : 'schreck');
        croc.zustand.sand = t < tSand + 0.6 ? 0 : t < tGeh + 0.6 ? 0.9 * huegel(t, tGeh - 0.15, tGeh + 0.6, 0.12) : 0;
        if (t > tDrit - 0.1) mitGewicht(croc, t >= tBes ? 1 : treff, () => croc.pose('getroffen'));
        if (fl > 0) { croc.wurzel.rotation.z = -0.4 * fl; armHoch(croc, 'L', 1, t * 2.4, 'offen', 0.5 + 0.2 * Math.sin(t * 22)); armHoch(croc, 'R', 1, t * 2.4 + 2, 'offen', 0.5 + 0.2 * Math.sin(t * 22 + 2)); }
        lg.visible = am === 1 && !insert && t >= tBes + 0.27; stein.zeichne(t);
        // Ruffy: geht heran, Faust geht durch den Sand; sieht auf seine nasse Faust; geht nah heran; Fäuste voller Blut; Schlagfolge
        if (t < t76) gehen(ruffy, t, { x0: RX - 160, x1: RX + 20, t0: T0 + 0.1, t1: tSand + 0.1, seed: 2, y: BG - 20 });
        else gehen(ruffy, t, { x0: RX + 20, x1: RN, t0: t76 + 0.02, t1: tVoller - 0.5, seed: 2, y: BG - 20 });
        gefuehl(ruffy, t < tGeh + 0.3 ? 'grinsen' : t < tAber ? 'schreck' : t < tIns1 ? 'neutral' : t < t76 ? 'ernst' : 'wut');
        const ziel = [CX - 50, BG + 330];
        for (const [h, s] of hits) schlag(ruffy, t, h, { seite: s, ziel: [ziel[0], ziel[1] + (s === 'L' ? 40 : -20)], dauer: h === tGeh ? 0.6 : 0.26, gummi: true });
        const schau = weich(t, tAber - 0.1, tAber + 0.15) * (1 - weich(t, t76 - 0.2, t76));
        if (schau > 0) { const rp = ruffy.wurzel.position; greifen(ruffy, 'R', [rp.x - 120, rp.y + 500 + 8 * Math.sin(t * 5)], schau, { hand: 'faust' }); schauZu(ruffy, [rp.x - 130, rp.y + 480], schau); ruffy.zustand.arm.R = 'vor'; }
        else if (t < tGeh - 0.4 || (t > tGeh + 0.7 && t < tDrit - 0.3)) schauZu(ruffy, kopfPunkt(croc), 0.7);
        faeusteVorBrust(ruffy, weich(t, tVoller - 0.5, tVoller - 0.25) * (1 - weich(t, tDrit - 0.32, tDrit - 0.12)));
        if (!insert && am === 1) { bl.forEach((f) => f.zeichne(t)); tropf.forEach((f) => f.zeichne(t)); stb.forEach((s) => s.zeichne(t)); fk.forEach((f) => f.zeichne(t)); }
        fleck.zeichne(t, tNass + 0.1, insert);
        const fm = [RN, BG + 500];
        kamera(b, t, schnitte([
          { t: -1, ...A([ruffy, croc]) },
          { t: tSand + 0.35, punch: [CX - 40, BG + 330], zoom: 2.0 },
          { t: tGeh + 0.4, ...A([ruffy, croc]) },
          { t: tAber - 0.05, ...A(ruffy) },
          { t: tIns0, x: 4200, y: 700, zoom: 0.9, ruhig: true },
          { t: tIns1, ...P(ruffy, 1.9, 0.5) },
          { t: t76 - 0.02, ...A([ruffy, croc]) },
          { t: tVoller - 0.45, ...A(ruffy) },
          { t: tBlut - 0.3, punch: fm, zoom: 2.6 },
          { t: t77 - 0.1, ...A([ruffy, croc]) },
          { t: tBes - 0.06, x: CX - 60, y: BG + 640, zoom: 0.78 },
          { t: tReg, x: 900, y: 900, zoom: 0.85, fahrt: [0, -100] },
        ]));
        autoUt(b, [ruffy, croc].filter((f) => f.wurzel.visible));
        fertig(ruffy); fertig(croc);
        for (const X of ['L', 'R']) fBlut.setze(ruffy, X, t >= tVoller - 0.42 && ruffy.zustand.hand[X] === 'faust');   // Endfix: Fäuste voller Blut (nach fertig: Hand steht dann endgültig)
      } };
    } },


  // ------------------------------------------------------------------------------------------------ F05 (78–79)
  { id: 'F05', von: 78, bis: 79, ut: 'auto', stark: ['Ace', 'Feuer', 'Papier', 'Hand'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const oase = ohneLeute(legeOrt(b, baueWueste, { teil: 'oase' }), [34]);
      const t78 = satz(78).start, tAce = wort(78, 'Ace'), tSein = wort(78, 'Sein'), tFeuer = wort(78, 'Feuer'), eFeuer = wortEnde(78, 'Feuer'), t79 = satz(79).start, tPap = wort(79, 'Papier'), tHand = wort(79, 'Hand');
      const BG = 404, RX = 500, AX = 920, tPA = t79 - 0.8, tGib = tHand + 0.2, tB0 = tFeuer + 0.05, tB1 = tB0 + 0.2, tB2 = tB1 + 0.2, LAND = [660, BG + 24];
      const ruffy = figur(b, erstelleRuffy17x, { x: RX, y: BG, massstab: 0.46, ebene: 62, name: 'ruffy' });
      const ace = figur(b, erstelleAce, { x: AX, y: BG, massstab: 0.46, ebene: 64, name: 'ace', hut: true });
      const kug = kugel(b, 70, 0x2a2a32, 30, 0x6a6a78), feuer = flammenKette(b, 66, 9), blatt = papierBlatt(b, 65);
      const card = ding(b, erstelleVivreCard, { massstab: 0.3, ebene: 63 });
      const loch = gruppe(b, 66); loch.add(form(b.stil, ellipse(0, 0, 62, 56, 0, 20), 0xff7a1a, { kontur: 0.8, ordnung: 0 }), form(b.stil, ellipse(0, 0, 42, 38, 0, 18), 0x4a1808, { kontur: 0, ordnung: 1 }));
      const ff = funken(b, { x: AX, y: BG + 515, t0: tB1, anzahl: 14, seed: 3, farbe: 0xff9a2a, groesse: 26, dauer: 0.9 });
      const land = staub(b, { x: LAND[0], y: LAND[1], t0: tB2, anzahl: 6, seed: 9, farbe: 0xe8c898, groesse: 60, dauer: 0.9, breite: 160 });
      const schnip = staub(b, { x: AX - 60, y: BG + 560, t0: tPap, anzahl: 4, seed: 21, farbe: 0xf8f4e8, groesse: 14, dauer: 0.6, breite: 60 });
      return { zeichne(t) {
        oase.zeichne(t);
        const MA = masse(ace), sA = ace.wurzel.scale.y, mid = [(RX + AX) / 2, BG + 560], G = [(RX + AX) / 2 + 6, BG + 520];
        // ---- Ace kommt von rechts, schiebt mit einem Finger den Hut hoch (Gesicht frei), Faustgruß
        gehen(ace, t, { x0: 1400, x1: AX, t0: t78 - 0.1, t1: tAce + 0.02, seed: 2, y: BG });
        gefuehl(ace, t < tSein - 0.2 ? 'grinsen' : t < eFeuer + 0.3 ? 'lachen' : 'standard'); wind(ace, t, 0.6); ace.zustand.flammenT = t;
        ruhe(ruffy, t, { seed: 4, x: RX, y: BG });
        gefuehl(ruffy, t < tAce - 0.3 ? 'staunen' : t < tSein ? 'lachen' : t < eFeuer + 0.5 ? 'staunen' : t < t79 ? 'grinsen' : 'neutral');
        const hk = weich(t, tAce - 0.12, tAce + 0.1) * (1 - weich(t, tAce + 0.45, tAce + 0.7));
        greifen(ace, 'L', punktWelt(ace, 'kopf', [MA.kopfB * 0.36, MA.kopfH * 0.8]), hk, { hand: 'offen' }); ace.zustand.hutHoch = weich(t, tAce - 0.02, tAce + 0.2);
        const fk = weich(t, tAce + 0.6, tAce + 0.85) * (1 - weich(t, tSein - 0.4, tSein - 0.15)), st = 6 * huegel(t, tAce + 0.82, tAce + 1.0, 0.06);
        greifen(ruffy, 'L', [mid[0] - 24 + st, mid[1]], fk, { hand: 'faust' }); greifen(ace, 'R', [mid[0] + 24 - st, mid[1]], fk, { hand: 'faust' });
        if (fk > 0.3) { ruffy.zustand.arm.L = 'vor'; ace.zustand.arm.R = 'vor'; }
        // ---- „aus Feuer“: Ace hebt den Arm, der Arm wird Flamme; eine Kugel fliegt durch seine Brust, das Loch schließt sich
        const fa = weich(t, tSein - 0.05, tSein + 0.25) * (1 - weich(t, eFeuer + 0.3, eFeuer + 0.7)), sch = MA.schulter.L;
        armZu(ace, 'L', [sch[0] + 0.8 * (MA.OA + MA.UA), sch[1] + 0.4 * (MA.OA + MA.UA)], 2.1, fa, { knick: -1 }); if (fa > 0.3) { ace.zustand.hand.L = 'offen'; ace.zustand.arm.L = 'vor'; }
        ace.zustand.flammen = fa;
        const sL = punktWelt(ace, 'oberarm_L', [0, 0]), hL0 = handPunkt(ace, 'L');
        feuer.setze(sL, [hL0[0] + 0.2 * (hL0[0] - sL[0]), hL0[1] + 0.2 * (hL0[1] - sL[1])], fa, t, 1.05);
        const sR = punktWelt(ace, 'oberarm_R', [0, 0]), C = [(sL[0] + sR[0]) / 2, (sL[1] + sR[1]) / 2 - 0.7 * MA.OA * sA], BR = [AX, BG + 515];
        const kp = t < tB1 ? bogen([1260, 1720], BR, anteil(t, tB0, tB1), 0) : t < tB2 ? bogen(BR, LAND, anteil(t, tB1, tB2), 0) : LAND;
        kug.setze(kp[0], kp[1], 1, t >= tB0);
        const lz = 1 - anteil(t, tB1 + 0.12, tB1 + 0.75); loch.visible = t >= tB1 - 0.03 && lz > 0.04; loch.position.set(BR[0], BR[1], 0); loch.scale.setScalar(lz * (1 + 0.08 * Math.sin(t * 20)));
        ff.zeichne(t); land.zeichne(t);
        erschrecken(ruffy, t, tB1, { von: BR, staerke: 0.7 });
        schauZu(ruffy, t < tPap ? kopfPunkt(ace) : G, 0.8); schauZu(ace, kopfPunkt(ruffy), 0.7);
        // ---- Papier: Ace holt ein Blatt hervor, reißt bei „Papier“ ein Stück ab, legt es in Ruffys Hand und schließt dessen Finger
        const pk = weich(t, tPA, tPA + 0.3), riss = easeAus(anteil(t, tPap - 0.05, tPap + 0.12)), ab = t >= tPap - 0.02;
        const gk = ease(anteil(t, tHand - 0.3, tHand - 0.05)), runter = weich(t, tPap + 0.35, tPap + 0.7), zurueck = weich(t, tGib + 0.5, tGib + 0.8);
        const rT = [mische(C[0] - 58 - 120 * riss, G[0] + 24, gk * (1 - 0.5 * zurueck)), mische(C[1] - 30 * riss, G[1] + 22 + 30 * zurueck, gk)];
        const lT = [mische(C[0] + 58, AX + 150, runter), mische(C[1], BG + 380, runter)];
        if (pk > 0) { greifen(ace, 'R', rT, pk, { hand: 'faust' }); greifen(ace, 'L', lT, pk, { hand: 'faust' }); ace.zustand.arm.R = ace.zustand.arm.L = 'vor'; }
        const hL = handPunkt(ace, 'L'), hR = handPunkt(ace, 'R');
        blatt.setze(ab ? hL[0] - 44 : (hL[0] + hR[0]) / 2, (ab ? hL[1] : (hL[1] + hR[1]) / 2) + 14, 0.42, pk > 0.5, ab ? 0.12 * runter : 0, ab ? 1 : 0);
        schnip.zeichne(t);
        const rk = weich(t, tHand - 0.35, tHand - 0.1), zu = t > tGib + 0.25;
        greifen(ruffy, 'L', [G[0] - 26, G[1] - 14], rk, { hand: zu ? 'faust' : 'offen' }); if (rk > 0.3) ruffy.zustand.arm.L = 'vor';
        card.halter.visible = ab;
        if (ab) { if (t < tGib) halten(ace, 'R', card.halter); else halten(ruffy, 'L', card.halter, { faust: zu }); }
        if (t >= tGib) ace.zustand.hand.R = 'offen';
        kamera(b, t, schnitte([
          { t: -1, ...A([ruffy, ace]) },
          { t: tAce - 0.15, ...A(ace) },
          { t: tAce + 0.55, ...A([ruffy, ace]) },
          { t: tSein - 0.1, ...A(ace) },
          { t: tFeuer + 0.02, ...A([ruffy, ace]) },
          { t: eFeuer + 0.15, ...P(ruffy, 1.7, 0.4) },
          { t: t79 + 0.4, ...A([ruffy, ace]) },
          { t: tPap - 0.15, punch: [C[0] - 40, C[1]], zoom: 2.0 },
          { t: tPap + 0.55, ...A([ruffy, ace]) },
          { t: tHand - 0.12, punch: G, zoom: 2.5 },
        ]));
        autoUt(b, [ace, ruffy]); fertig(ace); fertig(ruffy);
      } };
    } },

  // F05b (80): Hand-Aufsicht
  { id: 'F05b', von: 80, bis: 80, ut: 'auto', stark: ['Zettel'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const ha = handAufsicht(b, { boden: 'sand' });
      return { zeichne(t) { ha.zeichne(t, 'heil'); autoUt(b, []); } };
    } },

  // ------------------------------------------------------------------------------------------------ F06 (81)
  { id: 'F06', von: 81, bis: 81, ut: 'auto', stark: ['sitzt', 'Crocodile', 'Robin.'], ein: { art: 'vordergrund', sorte: 'flamme' },
    baue(b) {
      const deck = legeOrt(b, baueLamb, { teil: 'seite' });
      const tSitzt = wort(81, 'sitzt'), tCro = wort(81, 'Crocodile'), tRob = wort(81, 'Robin.');
      const BG = 410, LX = 900, ZX = 540, UX = 1570, mastX = deck.anker.mast?.[0] ?? 1217;
      const robin = figur(b, erstelleRobin, { x: LX - 20, y: BG, massstab: 0.46, ebene: 64, name: 'robin', outfit: 'cowgirl' });
      const ruffy = figur(b, erstelleRuffy17x, { x: UX, y: BG, massstab: 0.44, ebene: 62, name: 'ruffy' });
      const zoro = figur(b, erstelleZoro, { x: ZX, y: BG, massstab: 0.44, ebene: 63, name: 'zoro' });
      const lysop = figur(b, erstelleLysop, { x: mastX - 170, y: BG, massstab: 0.4, ebene: 28, name: 'lysop' });
      const buch = buchDing(b, 65), bh = [blueteHand(b, 70), blueteHand(b, 70)];
      const flick = bodenFlick(b, 29, [[-1400, -1700, 2500, -395], [1785, -400, 2500, 468]], 0xe6c89a);   // Endfix: Deck reicht in der Totale bis über den Bildrand
      return { zeichne(t) {
        deck.zeichne(t); flick.visible = t < tSitzt - 0.25;
        // Robin sitzt im Liegestuhl und liest; bei „Robin.“ klappt sie das Buch zu und sieht auf
        const zu = weich(t, tRob - 0.08, tRob + 0.1), bx = LX - 20, by = BG + 235;
        ruhe(robin, t, { seed: 1, x: LX - 20, y: BG }); gefuehl(robin, 'kuehl_laecheln');
        sitzen(robin, BG + 92, 1, { haende: false });
        greifen(robin, 'L', [bx + 70 - 50 * zu, by], 1, { hand: 'offen' }); greifen(robin, 'R', [bx - 70 + 12 * zu, by], 1 - 0.7 * zu, { hand: 'offen' });
        robin.zustand.arm.L = 'vor'; if (zu < 0.5) robin.zustand.arm.R = 'vor';
        schauZu(robin, zu > 0.5 ? kopfPunkt(ruffy) : [bx, by + 30], 0.8);
        const rl = handPunkt(robin, 'L'), rr = handPunkt(robin, 'R');
        buch.setze(mische((rl[0] + rr[0]) / 2, rl[0] - 20, zu), Math.min(rl[1], rr[1]) - 20, 0.42, 1 - zu, true, 0.06 * Math.sin(t * 1.4));
        // Zoro fährt herum, Hand ans Schwert – Blütenhände packen sein Handgelenk und seine Schulter
        const bk = weich(t, tCro - 0.3, tCro), bk2 = weich(t, tCro - 0.1, tCro + 0.2);
        ruhe(zoro, t, { seed: 5, x: ZX + 4 * Math.sin(t * 23) * bk, y: BG }); gefuehl(zoro, t < tSitzt ? 'neutral' : t < tCro - 0.2 ? 'schreck' : 'wut');
        mitGewicht(zoro, weich(t, tSitzt - 0.05, tSitzt + 0.25), () => zoro.pose('griff'));
        erschrecken(zoro, t, tSitzt - 0.05, { von: [LX, BG + 300], staerke: 0.7 }); schauZu(zoro, kopfPunkt(robin), 0.9 * weich(t, tSitzt - 0.1, tSitzt + 0.1));
        zoro.knochen.brust.rotation.z += 0.03 * Math.sin(t * 21) * bk;
        const hz = handPunkt(zoro, 'R'), sp = punktWelt(zoro, 'oberarm_L', [0, 0]);
        bh[0].setze(hz[0] - 4, hz[1] - 62, 1.0 * bk, bk > 0.03, 0.05, bk); bh[1].setze(sp[0] + 16, sp[1] + 108, 1.0 * bk2, bk2 > 0.03, Math.PI - 0.1, bk2);
        // Lysop rennt hinter den Mast und lugt hervor
        if (t < tSitzt + 0.05) ruhe(lysop, t, { seed: 6, x: mastX - 170, y: BG }); else rennen(lysop, t, { x0: mastX - 170, x1: mastX + 84, t0: tSitzt + 0.05, t1: tSitzt + 0.5, seed: 6, y: BG });
        gefuehl(lysop, t < tSitzt ? 'neutral' : 'schreck'); mitGewicht(lysop, weich(t, tSitzt + 0.5, tSitzt + 0.75), () => lysop.pose('angst'));
        if (t > tSitzt + 0.5) schauZu(lysop, kopfPunkt(robin), 0.8);
        // Ruffy fährt herum, staunt, lacht und reißt die Arme hoch
        ruhe(ruffy, t, { seed: 4, x: UX, y: BG }); gefuehl(ruffy, t < tSitzt - 0.1 ? 'grinsen' : t < tCro ? 'schreck' : t < tRob ? 'staunen' : 'lachen');
        erschrecken(ruffy, t, tSitzt, { von: [LX, BG + 300], staerke: 0.8 }); schauZu(ruffy, kopfPunkt(robin), 0.8 * weich(t, tSitzt - 0.1, tSitzt + 0.1));
        const ho = weich(t, tRob + 0.05, tRob + 0.25); armHoch(ruffy, 'L', ho, t); armHoch(ruffy, 'R', ho, t + 1);
        kamera(b, t, schnitte([
          { t: -1, ...A([zoro, robin, ruffy]) },
          { t: tSitzt - 0.25, ...A(robin) },
          { t: tSitzt + 0.7, ...A([zoro, robin]) },
          { t: tCro - 0.35, punch: [hz[0], hz[1] + 40], zoom: 2.0 },
          { t: tCro + 0.55, punch: [mastX + 70, BG + 400], zoom: 1.6 },
          { t: tCro + 1.3, ...A(ruffy) },
          { t: tRob - 0.35, ...A(robin) },
          { t: tRob + 0.3, ...A([robin, ruffy]) },
        ]));
        autoUt(b, [robin, ruffy, zoro]); for (const f of [robin, ruffy, zoro, lysop]) fertig(f);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ F07 (82–83)
  { id: 'F07', von: 82, bis: 83, ut: 'auto', stark: ['Himmel', 'Wolken.', 'Gott', 'Blitze'], ein: { art: 'reissschwenk', richtung: 'hoch' },
    baue(b) {
      const t82 = satz(82).start, tHim = wort(82, 'Himmel'), tWol = wort(82, 'Wolken.'), t83 = satz(83).start, tGott = wort(83, 'Gott'), tBli = wort(83, 'Blitze');
      const wolke = ohneLeute(legeOrt(b, baueWolke, { teil: 'meer', baumAsche: tBli + 0.25 })), enelOrt = legeOrt(b, baueWolke, { teil: 'enel' });
      const OX = 6000, OY = 3000, tDurch = tHim + 0.85, auf = aufstiegBild(b, [OX, OY], 30, { kopf: [-52, -190] });
      const BG = 404, EX = 1050, EY = 1380, ES = 0.5, WXR = 1150;
      const enel = figur(b, erstelleEnel, { x: EX, y: EY, massstab: ES, ebene: 62, name: 'enel', schatten: false });
      const wk = wolkenBall(b, 60), wkV = wolkenBall(b, 64, { vorn: true });
      const wkS = [wolkenBall(b, 41, { vorn: true }), wolkenBall(b, 41, { vorn: true })], flick = bodenFlick(b, 29, [[-1700, -1900, 3000, -415], [2435, -420, 3000, 398]], 0xfbfcff);   // Endfix: Wolkenbank vor dem Rumpf, Wolkenboden bis über den Bildrand
      const ruffyW = figur(b, erstelleRuffy17x, { x: WXR, y: BG, massstab: 0.5, ebene: 62, name: 'ruffyW' });
      const ruffyL = figur(b, erstelleRuffy17x, { x: 0, y: 0, massstab: 0.105, ebene: 44, name: 'ruffyL', schatten: false });
      const bz = blitzStrich(b, 74, 4);
      const lamb = stelle(b, erstelleFlyingLamb, { x: OX, y: OY, massstab: 0.42, ebene: 40, zustand: { geflickt: 0 } });
      const baum = wolke.anker.baum ?? [800, 400];
      const asche = staub(b, { x: baum[0], y: baum[1] + 250, t0: tBli + 0.25, anzahl: 8, seed: 14, farbe: 0x8a8a90, groesse: 50, dauer: 1.2, breite: 200 });
      const gisch = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => staub(b, { x: OX - 150 + (i % 3) * 40, y: OY - 300, t0: t82 - 0.3 + i * 0.4, anzahl: 6, seed: 30 + i, farbe: 0xe9f2f8, groesse: 90, dauer: 0.8, breite: 500 }));
      return { zeichne(t) {
        const am = t < tWol - 0.3 ? 0 : t < tGott - 0.45 ? 1 : t < tBli - 0.2 ? 2 : 1;       // 0 Aufstieg, 1 Wolkeninsel, 2 Enel
        ortAn(wolke, am === 1); ortAn(enelOrt, am === 2);
        if (am === 1) wolke.zeichne(t); else if (am === 2) enelOrt.zeichne(t);
        auf.zeichne(t, t82, tDurch, am === 0);
        // ---- Aufstieg: Lamb steht senkrecht auf der Wassersäule, die Welt rauscht nach unten, Ruffy klammert sich am Widderkopf fest
        lamb.wurzel.visible = am !== 2;
        if (am === 0) { lamb.wurzel.scale.setScalar(0.42); lamb.wurzel.position.set(OX + 6 * Math.sin(t * 7), OY + 30 + 10 * Math.sin(t * 5.3), 0); lamb.wurzel.rotation.z = 1.3 + 0.05 * Math.sin(t * 3.1); lamb.zustand.wasser = 0; }
        else { lamb.wurzel.scale.setScalar(0.45); lamb.wurzel.position.set(mische(1880, 2060, anteil(t, tWol - 0.3, tGott)), 410 + 210 * 0.45, 0); lamb.wurzel.rotation.z = 0.02 * Math.sin(t * 1.6); lamb.zustand.wasser = 0; }
        flick.visible = am === 1; wkS.forEach((w, i) => w.setze(lamb.wurzel.position.x - 300 + i * 600, 456, 0.7, am === 1, t + i * 2));
        lamb.zustand.wiegen = t * 2; lamb.zustand.wind = t; lamb.aktualisiere();
        zeig(ruffyL, am === 0);
        if (am === 0) {
          const st = dingPunktRot(lamb, 'stand'), kw = dingPunktRot(lamb, 'kopf');
          ruhe(ruffyL, t, { seed: 3, x: st[0], y: st[1] }); gefuehl(ruffyL, t < tDurch ? 'schrei' : 'lachen'); wind(ruffyL, t, 1); ruffyL.wurzel.rotation.z = lamb.wurzel.rotation.z * 0.7;
          greifen(ruffyL, 'L', [mische(st[0], kw[0], 0.55), mische(st[1], kw[1], 0.55)], 1, { hand: 'faust' }); armHoch(ruffyL, 'R', 0.9, t);
          gisch.forEach((g) => g.zeichne(t));
        }
        // ---- Wolkeninsel: erst die Totale (Lamb gleitet übers Wolkenmeer), dann reißt Ruffy die Arme hoch; später schlägt der Blitz in den Baum
        const spaet = t >= tBli - 0.2;
        zeig(ruffyW, am === 1 && t >= tWol + 0.55);
        ruhe(ruffyW, t, { seed: 4, x: WXR, y: BG });
        gefuehl(ruffyW, t < t83 ? 'lachen' : spaet && t >= tBli + 0.05 ? 'schreck' : 'staunen');
        const ju = weich(t, tWol + 0.5, tWol + 0.7) * (1 - weich(t, t83 - 0.1, t83 + 0.2));
        armHoch(ruffyW, 'L', ju, t, 'offen', 0.62); armHoch(ruffyW, 'R', ju, t + 1, 'offen', 0.62); ruffyW.wurzel.position.y += 34 * Math.abs(Math.sin(t * 7)) * ju;
        if (t >= t83) schauZu(ruffyW, spaet ? [baum[0], baum[1] + 500] : [1700, 1500], 0.8);
        if (spaet) erschrecken(ruffyW, t, tBli + 0.05, { von: [baum[0], baum[1] + 400], staerke: 1 });
        // ---- Enel sitzt gelangweilt auf seiner Wolke (ein Bein angezogen, Finger im Ohr), tippt eine Trommel an seinem Ring an
        const ME = masse(enel), sitzY = EY + (ME.knoechel + 0.92 * ME.US) * ES;
        zeig(enel, am === 2); wk.setze(EX + 20, sitzY + 6, 1.2, am === 2, t); wkV.setze(EX + 20, sitzY - 40, 1.2, am === 2, t);
        if (am === 2) {
          ruhe(enel, t, { seed: 7, x: EX, y: EY }); gefuehl(enel, 'neutral'); if ('stab' in enel.zustand) enel.zustand.stab = 0;
          sitzen(enel, sitzY, 1, { haende: false });
          const W = enel.punkte(), h = W.oberschenkel_L.p;
          setzeBein(enel, 'L', [h[0] + 170 * ME.f, h[1] + 0.66 * ME.OS], [h[0] + 150 * ME.f, h[1] - 0.2 * ME.OS], 0);
          const ohr = punktWelt(enel, 'kopf', [-ME.kopfB * 0.47, ME.kopfH * 0.42]);
          greifen(enel, 'R', [ohr[0] - 4 + 5 * Math.sin(t * 11), ohr[1] + 3 * Math.sin(t * 7)], 1, { hand: 'offen' }); enel.zustand.arm.R = 'vor';
          enel.knochen.kopf.rotation.z += 0.12 + 0.03 * Math.sin(t * 2); enel.zustand.lid = 0.55;
          const sl = punktWelt(enel, 'oberarm_L', [0, 0]), sr = punktWelt(enel, 'oberarm_R', [0, 0]), dy = (1560 - ME.schulter.L[1]) * ES;
          const tr = [(sl[0] + sr[0]) / 2 + 262 * ES * Math.cos(0.42), (sl[1] + sr[1]) / 2 + dy + 262 * ES * Math.sin(0.42)];
          const tk = weich(t, tGott + 0.1, tGott + 0.3), knie = punktWelt(enel, 'unterschenkel_L', [0, 0]);
          greifen(enel, 'L', [mische(knie[0] + 70, tr[0] + 8, tk), mische(knie[1] - 30, tr[1] - 26 + 22 * Math.abs(Math.sin(t * 10)), tk)], 1, { hand: 'offen' }); enel.zustand.arm.L = 'vor';
          enel.__tr = tr;
        }
        const trifft = t >= tBli + 0.05 && t < tBli + 0.4;
        bz.setze(baum[0] + 120, 2200, baum[0], baum[1] + 330, am === 1 && trifft, Math.floor(t * 14));
        if (am === 1) asche.zeichne(t);
        kamera(b, t, schnitte([
          { t: -1, x: OX, y: OY + 60, zoom: 0.72, fahrt: [0, 160] },
          { t: t82 + 0.55, punch: kopfPunkt(ruffyL), zoom: 2.4 },
          { t: tHim - 0.2, x: OX + 120, y: OY - 260, zoom: 0.62, fahrt: [0, 260] },
          { t: tHim + 0.6, x: OX, y: OY + 240, zoom: 0.85, fahrt: [0, 120] },
          { t: tHim + 1.2, punch: kopfPunkt(ruffyL), zoom: 2.2 },
          { t: tWol - 0.3, x: 1500, y: 860, zoom: 0.6, fahrt: [80, 0] },
          { t: tWol + 0.55, ...A(ruffyW) },
          { t: t83 + 0.1, ...P(ruffyW, 1.6, 0.4) },
          { t: tGott - 0.45, ...A(enel) },
          { t: tGott + 0.45, punch: enel.__tr ?? [EX + 140, EY + 700], zoom: 1.9 },
          { t: tBli - 0.2, x: baum[0] + 120, y: 1000, zoom: 0.95 },
          { t: tBli + 0.45, x: (baum[0] + WXR) / 2 + 20, y: 900, zoom: 1.3 },
        ]));
        autoUt(b, am === 2 ? [enel] : am === 0 ? [ruffyL] : [ruffyW].filter((f) => f.wurzel.visible)); for (const f of [enel, ruffyW, ruffyL]) fertig(f);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ F08 (84–85)
  { id: 'F08', von: 84, bis: 85, ut: 'auto', stark: ['lachst', 'Blitz.', 'Gummi', 'Strom.', 'Gott', 'Kinnlade', 'Bauch.'], ein: { art: 'klinge' },
    baue(b) {
      const arche = ohneLeute(legeOrt(b, baueWolke, { teil: 'arche' }));
      const tLach = wort(84, 'lachst'), tBl = wort(84, 'Blitz.'), tGum = wort(85, 'Gummi'), tStr = wort(85, 'Strom.'), tGott = wort(85, 'Gott'), tKin = wort(85, 'Kinnlade'), tBau = wort(85, 'Bauch.');
      const BG = 404, RX = 640, EX0 = 1200, EX1 = 1330, tSn = tStr - 0.05, bT = [tLach + 0.1, tLach + 0.6, tLach + 1.1];
      const ruffy = figur(b, erstelleRuffy17x, { x: RX, y: BG, massstab: 0.48, ebene: 62, name: 'ruffy' });
      const enel = figur(b, erstelleEnel, { x: EX0, y: BG, massstab: 0.5, ebene: 62, name: 'enel' });
      const wz = wangenZug(b, ruffy, { seite: 'L', zug: 1.5 });
      const bz = [blitzStrich(b, 74, 4), blitzStrich(b, 74, 4), blitzStrich(b, 74, 4)];
      const fkB = bT.map((h, i) => funken(b, { x: RX + 16, y: BG + 470 - i * 30, t0: h + 0.02, anzahl: 8, seed: 80 + i, farbe: 0xfff2a0, groesse: 22, dauer: 0.35 }));
      const rauch = [bT[0] + 0.15, bT[1] + 0.15, bT[2] + 0.15, tBl - 0.1, tBl + 0.4, tSn + 0.1].map((h, i) => staub(b, { x: RX + (i % 2 ? 40 : -40), y: BG + 800, t0: h, anzahl: 4, seed: 11 + i, farbe: 0xc4c4cc, groesse: 34, dauer: 1.3, breite: 130 }));
      return { zeichne(t) {
        arche.zeichne(t);
        ruhe(ruffy, t, { seed: 4, x: RX, y: BG });
        gehen(enel, t, { x0: EX0, x1: EX1, t0: tKin - 0.1, t1: tKin + 0.5, seed: 7, y: BG });
        gefuehl(ruffy, t < tLach - 0.2 ? 'grinsen' : t < tGum - 0.2 ? 'lachen' : t < tSn ? 'grinsen' : 'lachen');
        gefuehl(enel, t < tBl ? 'neutral' : t < tGott - 0.2 ? 'wut' : 'schock');
        // Enel stößt den Stab vor, dünne Blitze fahren in Ruffy – der zuckt nur kurz und lacht, es qualmt
        const stoss = Math.max(0, ...bT.map((h) => huegel(t, h - 0.14, h + 0.3, 0.1)));
        greifen(enel, 'R', [enel.wurzel.position.x - 300, BG + 640], stoss, { hand: 'faust' }); if (stoss > 0.3) enel.zustand.arm.R = 'vor';
        const hs = handPunkt(enel, 'R');
        bT.forEach((h, i) => bz[i].setze(hs[0] - 40, hs[1] + 30, RX + 24, BG + 470 - i * 30, t >= h && t < h + 0.26, i + Math.floor(t * 12)));
        const zuck = Math.max(0, ...bT.map((h) => (t >= h ? Math.exp(-(t - h) * 9) : 0)));
        ruffy.wurzel.position.x += 5 * zuck * Math.sin(t * 60);
        const pull = t > tGum - 0.3 && t < tSn + 0.4;
        schauZu(enel, kopfPunkt(ruffy), 0.8); schauZu(ruffy, kopfPunkt(enel), pull ? 0.2 : 0.7);
        fkB.forEach((f) => f.zeichne(t)); rauch.forEach((r) => r.zeichne(t));
        // Wange: zieht sie weich heraus, sie federt, er lässt los, sie schnalzt zurück (Kopf wackelt nach)
        const zieh = ease(anteil(t, tGum - 0.12, tGum + 0.2)), ab = anteil(t, tSn, tSn + 0.09), k = zieh * (1 + 0.07 * Math.sin(t * 17)) * (1 - ab);
        const kArm = weich(t, tGum - 0.3, tGum - 0.1);
        if (kArm > 0) mitGewicht(ruffy, kArm, () => wz.zeichne(k));
        
        const d = t - tSn - 0.09; if (d > 0) ruffy.knochen.kopf.rotation.z += 0.14 * Math.exp(-d * 6) * Math.sin(d * 38);
        // Enel: Kinnlade fällt, er weicht entsetzt zurück
        mitGewicht(enel, weich(t, tKin - 0.15, tKin + 0.15), () => enel.pose('staunen'));
        enel.zustand.kinnlade = weich(t, tKin - 0.1, tBau + 0.1);
        kamera(b, t, schnitte([
          { t: -1, ...A([ruffy, enel]) },
          { t: tLach - 0.15, punch: enel, zoom: 1.4 },
          { t: tLach + 0.45, ...A(ruffy) },
          { t: tLach + 1.0, ...A([ruffy, enel]) },
          { t: tBl - 0.3, ...P(ruffy, 1.6, 0.4) },
          { t: tGum - 0.15, x: RX + 20, y: BG + 470, zoom: 1.45 },
          { t: tGott - 0.15, punch: enel, zoom: 1.4 },
          { t: tKin + 0.35, ...A([ruffy, enel]) },
          { t: tBau - 0.1, ...A([ruffy, enel], 0.95) },
        ]));
        autoUt(b, [ruffy, enel]); fertig(ruffy); fertig(enel);
      } };
    } },

];
