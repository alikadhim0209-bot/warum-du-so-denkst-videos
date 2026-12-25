// _test_plus.js – Testszenen für das Gerüst mit Plus-Figuren (nur mit o=test:1). Zugleich Muster für die Abschnitts-Dateien.
// Szene 1 (Sätze 1–3): Deck. Ruffy und Zoro gehen aufeinander zu, Ruffys Gummi-Arm holt die Keule vom Fass, Ruffy spricht (Satz 3), Punch-in.
// Szene 2 (Sätze 4–6): Strand. Ruffy als Kind sitzt weinend auf einer Kiste, Shanks kommt, kniet sich hin und setzt ihm den Hut auf.
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { baue as baueDeck } from '../orte/schiff_deck.js';
import { baue as baueFuschia } from '../orte/fuschia.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, zitat, wort, weich, huegel, anteil } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { ruhe, gehen, sprechen, schauZu, greifen, halten, gummiArm, erschrecken, gefuehl, sitzen, knien, weinen, haltFuesse, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, traenenTropfen, hintergrundLeute, stufe } from './hilf_plus.js';

export const szenen = [
  // ------------------------------------------------------------------------------------------------ 1: Deck
  { id: 'plus1', von: 1, bis: 3, ut: 'oben', stark: ['Messer', 'schreien', 'überhaupt'],
    baue(b) {
      const ort = legeOrt(b, baueDeck), BO = ort.boden;
      const leute = hintergrundLeute(b, [{ name: 'koch_a', x0: 520, x1: 690, y: BO + 66, massstab: 0.2, ebene: 40, phase: 0.2 }]);
      const zoro = figur(b, erstelleZoro, { x: -260, y: BO - 30, massstab: 0.42, ebene: 60, name: 'zoro' });
      const ruffy = figur(b, erstelleRuffy, { x: 1330, y: BO - 50, massstab: 0.42, ebene: 64, name: 'ruffy' });
      // Fleischkeule liegt auf dem rechten Fass (Deckel bei y = 640). Griff (Knochen) im Ursprung, Fleisch entlang −y (in Handrichtung).
      const keule = gruppe(b, 63); keule.scale.setScalar(0.8);                                         // eine Ebene unter Ruffy: seine Finger liegen über dem Knochen
      keule.add(form(b.stil, [[-9, 46], [9, 46], [8, -34], [-8, -34]], 0xf4ecd8, { ordnung: 0, kontur: 0.7 }));
      for (const s of [-1, 1]) keule.add(form(b.stil, ellipse(s * 9, 50, 11, 10, 0, 14), 0xf4ecd8, { ordnung: 1, kontur: 0.7 }));
      keule.add(form(b.stil, ellipse(0, -74, 46, 58, 0, 24), 0xb4623a, { ordnung: 2, kontur: 0.9 }));
      keule.add(form(b.stil, ellipse(-12, -90, 16, 24, 0.3, 16), 0xd88a5a, { ordnung: 3, kontur: 0 }));
      const FASS = [470, 654];                                             // hier liegt die Keule
      const tGeh0 = 0.15, tGeh1 = 2.5, tArm0 = wort(2, 'Piratenschiff') - 0.3, tArm1 = tArm0 + 1.7, tRede = satz(3).start;
      return {
        zeichne(t) {
          ort.zeichne(t); leute.zeichne(t);
          // --- Zoro: geht ins Bild, schaut zu Ruffy, erschrickt über den Gummi-Arm
          gehen(zoro, t, { x0: -260, x1: 260, t0: tGeh0 + 0.2, t1: tGeh1 + 0.2, seed: 5 });
          gefuehl(zoro, t > tRede + 0.5 ? 'froh' : 'ernst');
          // --- Ruffy: geht ins Bild
          gehen(ruffy, t, { x0: 1330, x1: 740, t0: tGeh0, t1: tGeh1, seed: 2 });
          gefuehl(ruffy, 'froh');
          // Gummi-Arm: rechte Faust (im Bild links) schießt zur Keule auf dem Fass, packt sie und schnappt zurück
          const g = gummiArm(ruffy, t, { seite: 'R', ziel: FASS, t0: tArm0, t1: tArm1, halte: 0.25 });
          const hat = t >= g.tDa;                                          // ab jetzt ist die Keule in der Faust
          if (hat) {
            const hoch = weich(t, tArm1 + 0.1, tArm1 + 0.6);               // danach hebt er die Keule stolz hoch
            greifen(ruffy, 'R', [ruffy.wurzel.position.x - 150, ruffy.wurzel.position.y + 560], hoch, { handWinkel: 2.9, knick: 1 });
            halten(ruffy, 'R', keule, { winkel: 0 });
            if (hoch > 0.5) ruffy.zustand.arm.R = 'vor';
          } else { keule.position.set(FASS[0], FASS[1], 0); keule.rotation.z = -Math.PI / 2; }
          schauZu(ruffy, t < tArm0 - 0.3 || t > tArm1 ? kopfPunkt(zoro) : FASS, weich(t, tGeh1 - 0.6, tGeh1));
          sprechen(ruffy, t, zitat(3).woerter, { geste: 'L', seed: 3 });
          if (t > tRede) gefuehl(ruffy, 'lachen');
          schauZu(zoro, g.s > 0.05 ? g.hand : kopfPunkt(ruffy), weich(t, tGeh1 - 0.6, tGeh1));
          erschrecken(zoro, t, tArm0 + 0.2, { von: [FASS[0] + 200, FASS[1]], rest: 0.15, dauer: 1.4 });
          // --- Kamera: weit (fest) → Punch-in auf Ruffy beim Sprechen → zurück
          kamera(b, t, [
            { t: -1, x: 500, y: 861, zoom: 1.35, fahrt: [24, 0] },
            { t: tArm0 - 0.05, x: 500, y: 850, zoom: 1.42 },
            { t: tRede, punch: ruffy, zoom: 1.75, tiefer: 0.9 },
            { t: tRede + 1.15, x: 500, y: 861, zoom: 1.35 },
          ]);
          fertig(zoro); fertig(ruffy);
        },
      };
    } },

  // ------------------------------------------------------------------------------------------------ 2: Strand
  { id: 'plus2', von: 4, bis: 6, ut: 'oben', stark: ['brüllt', 'Shanks'], ein: { art: 'wirbel' },
    baue(b) {
      const ort = legeOrt(b, baueFuschia, { zeit: 'abend' }), BO = ort.boden - 40;
      // Kiste als Sitz (hinter dem Kind): Sitzfläche bei SITZ. Markenzeichen ins Holz geschnitzt.
      const KX = 400, KB = 300, KH = 128, SITZ = BO + KH;
      const kiste = gruppe(b, 55);
      kiste.add(form(b.stil, [[KX - KB / 2, BO - 6], [KX + KB / 2, BO - 6], [KX + KB / 2, SITZ], [KX - KB / 2, SITZ]], 0xb98a56, { ordnung: 0 }));
      kiste.add(form(b.stil, [[KX - KB / 2 - 8, SITZ - 16], [KX + KB / 2 + 8, SITZ - 16], [KX + KB / 2 + 8, SITZ + 6], [KX - KB / 2 - 8, SITZ + 6]], 0xcfa26c, { ordnung: 1 }));
      for (const s of [-1, 1]) kiste.add(form(b.stil, [[KX + s * 135 - 9, BO - 6], [KX + s * 135 + 9, BO - 6], [KX + s * 135 + 9, SITZ - 16], [KX + s * 135 - 9, SITZ - 16]], 0xa67846, { ordnung: 2, kontur: 0.6 }));
      kiste.add(zeichen(b, { art: 'geschnitzt', x: KX + 98, y: BO + 54, breite: 84, ordnung: 5, farbe: 0x6e4a26, licht: 0xe9c995 }));
      const kind = figur(b, erstelleRuffyKind, { x: KX, y: BO - 14, massstab: 0.6, ebene: 60, name: 'ruffykind' });
      const shanks = figur(b, erstelleShanks, { x: 1300, y: BO - 30, massstab: 0.42, ebene: 64, name: 'shanks' });
      const tropfen = traenenTropfen(b, kind);
      const t0 = satz(4).start, tDa = t0 + 2.3, tHut0 = satz(5).start + 0.2, tAb = tHut0 + 0.7, tAuf = tAb + 1.1, tWeg = tAuf + 0.5, tKnie = tAuf + 0.45;
      return {
        zeichne(t) {
          ort.zeichne(t);
          // --- Kind sitzt auf der Kiste und weint; hört auf, wenn der Hut kommt
          const trost = weich(t, tAb, tAuf), wein = 1 - trost;
          ruhe(kind, t, { seed: 4, blick: false });
          sitzen(kind, SITZ);
          kind.zustand.hut = t >= tAuf;
          weinen(kind, t, wein);
          schauZu(kind, kopfPunkt(shanks), weich(t, tDa - 0.4, tDa + 0.2) * (0.4 + 0.6 * trost));
          if (t >= tAuf + 0.25) gefuehl(kind, 'froh');
          // --- Shanks: kommt, nimmt den Hut ab, setzt ihn dem Kind auf und kniet sich danach zu ihm (ein Knie am Boden)
          gehen(shanks, t, { x0: 1300, x1: 625, t0: t0 + 0.2, t1: tDa, seed: 7 });
          gefuehl(shanks, 'froh');
          const M = masse(shanks), ms = shanks.wurzel.scale.x, eigen = kopfPunkt(shanks), ueberKind = kopfPunkt(kind);
          const zumHut = weich(t, tHut0, tHut0 + 0.5) * (1 - weich(t, tAuf + 0.05, tWeg)), zumKind = weich(t, tAb + 0.1, tAuf) * (1 - weich(t, tAuf + 0.05, tWeg));
          haltFuesse(shanks, () => { shanks.knochen.becken.position.x -= 34 * zumKind; shanks.knochen.brust.rotation.z += 0.13 * zumKind; });   // beugt sich zum Kind
          knien(shanks, weich(t, tKnie, tKnie + 0.7), { bein: 'L' });
          shanks.zustand.hut = t < tAb ? 1 : 0;
          shanks.zustand.hutHand = t >= tAb && t < tAuf ? 1 : 0;                     // der Hut hängt 236 Figur-px unter dem Handgelenk
          schauZu(shanks, kopfPunkt(kind), weich(t, tDa - 0.5, tDa));
          greifen(shanks, 'R', [eigen[0] - 30 * ms, eigen[1] + (M.kopfH * 0.5 + 215) * ms], zumHut, { handWinkel: 3.0, knick: 1 });
          greifen(shanks, 'R', [ueberKind[0] + 4, ueberKind[1] + 70 + 236 * ms], zumKind);
          if (zumHut > 0.3) shanks.zustand.arm.R = 'vor';
          kamera(b, t, [
            { t: -1, x: 560, y: 877, zoom: 1.3, fahrt: [-30, 0] },
            { t: tAuf + 0.06, punch: kind, zoom: 1.6, tiefer: 0.7 },
            { t: tAuf + 0.9, auf: [kind, shanks], zoom: 1.45 },
          ]);
          fertig(kind); fertig(shanks); tropfen.zeichne(t, wein);
        },
      };
    } },
];
