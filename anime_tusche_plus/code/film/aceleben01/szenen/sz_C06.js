// sz_C06.js – Szene C06 (Sätze 43–44): Mit siebzehn sticht Ace allein in See. Am Himmel steht wieder Rogers Wolkenschatten. Ende von Teil 1 (Nachlauf).
// BAUPLAN Abschnitt 5, Zeile C06. Ort 1: meer.js (Tag). Ort 2 (ab „Du“): Strand von Fuschia (fuschia_hafen.js), Ruffy und Dadan winken.
// Einstellungen (jede an einem Wort):  HT Ace im Boot · PI Ace grinst · W Ufer · PI Ace schaut hoch · W Boot + Wolkenschatten · PI Ace, fester Blick (Nachlauf)
// Regeln: alle Münder zu (Erzähler), Ace ohne Hut (den bekommt er erst in Teil 2), er winkt nicht.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, schauZu, gefuehl, fertig, winken } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, stelle, ohneBlessuren } from './hilf_ace.js';

export const szene = {
  id: 'C06', von: 43, bis: 44, ut: 'auto', utGruppe: { 'der deines Vaters': 'unten' }, stark: ['siebzehn', 'See', 'Namen', 'lauter', 'Vaters'], ein: { art: 'schub', richtung: 'rechts' },
  baue(b) {
    // ---------- 1. Orte
    const meer = legeOrt(b, baueMeer, { zeit: 'tag' }), WL = meer.anker.boot[1];
    const ufer = legeOrt(b, baueHafen, { zeit: 'tag', leute: false }), [UX, UY] = ufer.anker.strand;

    // ---------- 2. Figuren, Boot, Schatten
    const MS = 0.45, BM = 0.42, MF = 0.17;
    const bootN = stelle(b, erstelleRuderboot, { x: 540, y: WL + 40, massstab: BM, ebene: 61, zustand: { wasser: 0 } });
    const ace = figur(b, erstelleAce, { x: 540, y: WL + 60, massstab: MS, ebene: 60, name: 'ace', schatten: false, hut: false });
    const bootF = stelle(b, erstelleRuderboot, { x: 540, y: 670, massstab: MF * BM / MS, ebene: 31, zustand: { wasser: 0 } });
    const aceF = figur(b, erstelleAce, { x: 540, y: 670, massstab: MF, ebene: 30, name: 'ace_fern', schatten: false, hut: false });
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: UX + 130, y: UY - 20, massstab: 0.55, ebene: 62, name: 'ruffy' }));
    const dadan = figur(b, erstelleDadan, { x: UX - 170, y: UY, massstab: 0.45, ebene: 60, name: 'dadan' });
    const PW = 0.12, roger = setzeSchatten(b, { wer: 'roger', zeit: 'tag', ebene: 5, parallaxe: PW, massstab: 0.8 });
    const wolken = meer.schichten.filter((s) => s.parallaxe === PW);                       // Wolken des Orts: im Schattenbild aus, sonst scheinen sie durch die Gestalt

    // ---------- 3. Zeiten
    const t43 = satz(43).start, tSee = wort(43, 'See'), tDu = wort(44, 'Du'), tNamen = wort(44, 'Namen'), tLauter = wort(44, 'lauter'), tVater = wort(44, 'deines');
    const tEnde = satz(45).start;                                                          // Nachlauf: das Bild läuft weiter bis Satz 45

    // ---------- 4. Wege: das Boot fährt langsam nach rechts, die Kamera fährt mit
    const V = 46, bx = (t) => 420 + V * (t - t43), by = (t) => WL + 40 + 7 * Math.sin(t * 1.6);
    const bxF = (t) => 520 + 20 * (t - tLauter), byF = (t) => 672 + 3 * Math.sin(t * 1.6);

    // ---------- 5. Einstellungen
    const SX = 60 * BM;                                                                    // Ace steht in der Bootsmitte
    const E = einstellungen('C06', [
      [t43,     'boot',  { x: bx(t43) + SX + 30, y: WL + 420, zoom: 1.28, fahrt: [V * (tSee - t43), 0] }],
      [tSee,    'ace',   { punch: ace, zoom: 2.05 }],
      [tDu,     'ufer',  { x: UX + 10, y: UY + 380, zoom: 1.0, weit: true }],
      [tNamen,  'blick', { punch: ace, zoom: 1.75 }],
      [tLauter, 'roger', { x: 560, y: 1130, zoom: 0.92, fahrt: [16, 0], weit: true }],
      [tVater,  'ende',  { punch: ace, zoom: 2.05 }],
    ], tEnde);

    // Ace steht im Boot: eine Faust in der Hüfte, der andere Arm hängt locker
    const imBoot = (fig, boot, ms, bm, t, seed) => {
      const P = boot.punkte().sitz, w = boot.wurzel.position, x = w.x + (P.p[0] + 16) * bm, y = w.y + (P.p[1] - 190) * bm;
      ruhe(fig, t, { seed, x, y, staerke: 0.7 }); fig.wurzel.rotation.z = P.a * 0.6;
    };
    const setzeBoot = (boot, x, y, t) => { boot.wurzel.position.set(x, y, 0); Object.assign(boot.zustand, { wiegen: t * 1.6, rudern: 0 }); boot.aktualisiere(); };

    return { zeichne(t) {
      const e = E.bei(t).name, land = e === 'ufer', fern = e === 'roger', nah = !land && !fern;
      zeigeOrt(meer, !land); zeigeOrt(ufer, land); (land ? ufer : meer).zeichne(t);
      if (!land) for (const s of wolken) if (s.gruppe) s.gruppe.visible = !fern;

      // ---------- Boot und Ace, nah und fern
      bootN.wurzel.visible = nah; zeig(ace, nah); bootF.wurzel.visible = fern; zeig(aceF, fern);
      setzeBoot(bootN, bx(t), by(t), t); imBoot(ace, bootN, MS, BM, t, 6);
      setzeBoot(bootF, bxF(t), byF(t), t); imBoot(aceF, bootF, MF, MF * BM / MS, t, 6);
      const hoch = weich(t, tNamen - 0.02, tNamen + 0.3) * (1 - weich(t, tVater - 0.1, tVater + 0.05));
      const fest = weich(t, tLauter, tVater - 0.1), lacht = weich(t, tVater + 0.55, tVater + 0.95);
      gefuehl(ace, t < tNamen ? 'grinsen' : lacht > 0.5 ? 'grinsen' : 'ernst');
      if (hoch > 0) schauZu(ace, [bx(t) + 260, WL + 1700], hoch); else schauZu(ace, [bx(t) + 900, WL + 700], 0.45 + 0.2 * fest);
      if (t >= tVater) ace.zustand.hand.L = ace.zustand.hand.R = weich(t, tVater + 0.1, tVater + 0.3) > 0.5 ? 'faust' : 'locker';   // er ballt beide Fäuste, die Arme hängen natürlich
      ace.zustand.wind = 0.5 + 0.3 * Math.sin(t * 1.9) + 0.15 * Math.sin(t * 3.9);
      gefuehl(aceF, 'ernst'); schauZu(aceF, [bxF(t) + 60, 1700], 0.8);

      // ---------- Ufer: Ruffy winkt, Dadan steht daneben und wischt sich nicht die Augen, sie schaut nur
      zeig([ruffy, dadan], land);
      ruhe(ruffy, t, { seed: 3 }); gefuehl(ruffy, 'grinsen'); winken(ruffy, t, 'L', 1); schauZu(ruffy, [UX + 700, 900], 0.5);
      ruhe(dadan, t, { seed: 8 }); gefuehl(dadan, 'traurig'); schauZu(dadan, [UX + 700, 900], 0.6);

      // ---------- Kamera, Untertitel
      kam(b, t, E, { ort: land ? ufer : meer });
      autoUt(b, land ? [ruffy, dadan] : nah ? [ace] : [aceF], fern ? { reihe: ['unten', 'mitte', 'oben'] } : {});   // Rogers Gesicht am Himmel bleibt frei

      // ---------- Rogers Wolkenschatten (nach der Kamera: steht fest im Bild)
      roger.halter.visible = fern;
      if (fern) {
        const p = b.zuWelt(560, 1290, PW); roger.wurzel.position.set(p[0], p[1], 0); roger.wurzel.scale.setScalar(0.86);
        Object.assign(roger.zustand, { t, form: weich(t, tLauter - 0.55, tLauter + 0.4), zerfall: 0, grinsen: weich(t, tLauter + 0.7, tLauter + 1.1) }); roger.aktualisiere();
      }
      for (const f of [ace, aceF, ruffy, dadan]) fertig(f);
    } };
  },
};
