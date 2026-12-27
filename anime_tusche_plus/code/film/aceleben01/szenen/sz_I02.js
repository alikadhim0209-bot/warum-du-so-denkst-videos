// sz_I02.js – Szene I02 (Sätze 120–122): Akainu ruft Ace hinterher, Ace bleibt stehen. BAUPLAN Abschnitt 5.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAdmiral } from '/flach2d/figur_admiral_plus.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { satz, wort, weich, anteil } from '../motor/zeit.js';
import { ruhe, rennen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, rede } from './hilf_ace.js';
import { glut, flocken, schattenFigur, LAVA_HELL, glutSchein, schleier, rauchWolken, lavaFaust } from './hilf_IJ_ace.js';
import { direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'I02', von: 120, bis: 122, ut: 'auto', stark: ['Akainu', 'Versager', 'stehen'], ein: { art: 'vordergrund', sorte: 'flamme', richtung: 'links' },
  baue(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'ruinen' }), BO = ort.boden, KX = 1600, KY = BO - 10, AY = BO - 24;
    const dunkel = schleier(b, 52), schein = glutSchein(b, 55), rauchH = rauchWolken(b, 57, 10), lf = lavaFaust(b, 61);
    const akainu = figur(b, erstelleAdmiral, { x: KX, y: KY, massstab: 0.4, ebene: 60, name: 'akainu', wer: 'akainu' });
    const ruffy = figur(b, erstelleRuffy17x, { massstab: 0.4, ebene: 62, name: 'ruffy', verband: true }), ace = figur(b, erstelleAce, { massstab: 0.4, ebene: 63, name: 'ace', hut: false });
    const funken = glut(b, 72, 12), asche = flocken(b, 74, 16);
    const t1 = satz(120).start, tEtw = wort(120, 'etwas'), tZ = satz(121).start, tVer = wort(121, 'Versager'), tAus = wort(121, 'aus'), tDu = satz(122).start, tSt = wort(122, 'stehen'), tE = satz(123).start;
    const E = einstellungen('I02', [[t1, 'akainu'], [tEtw, 'lauf'], [tZ, 'ruft'], [tVer, 'nah'], [tAus, 'ruft2'], [tDu, 'fuesse'], [tSt, 'steht']], tE);
    // Ace rennt nach links weg und kommt bei tStop zum Stehen
    const tStop = tDu + 0.3, X0 = 1050, X1 = 330, hAk = akainu.hoehePx ?? 900;
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, ak = ['akainu', 'ruft', 'ruft2'].includes(n);
      ort.zeichne(t); zeig(akainu, ak); zeig(ace, !ak); zeig(ruffy, !ak);
      const la = 1, wut = weich(t, tVer - 0.05, tVer + 0.5);
      ruhe(akainu, t, { seed: 9, x: KX, y: KY, blick: false }); gefuehl(akainu, 'wut'); akainu.zustand.lava = 0.6; akainu.zustand.blick = [-0.4, -0.1]; if (n !== 'akainu') rede(akainu, t, 121, { geste: false });
      if (t < tStop) { rennen(ace, t, { x0: X0, x1: X1, y: AY, t0: t1 + 0.2, t1: tStop, seed: 6 }); gefuehl(ace, wut < 0.5 ? 'ernst' : 'wut'); if (n === 'nah') { ace.zustand.lid = 1 - 0.45 * wut; ace.zustand.mundAuf = 0; } }
      else { ruhe(ace, t, { seed: 6, x: X1, y: AY }); gefuehl(ace, 'wut'); ace.zustand.lid = 0.65; const s = weich(t, tSt, tSt + 0.45); schauZu(ace, [KX, BO + 700], s); ace.knochen.kopf.rotation.z -= 0.06 * s; }
      rennen(ruffy, t, { x0: X0 - 260, x1: X1 - 700, y: AY - 10, t0: t1 + 0.2, t1: tDu + 1.2, seed: 3 }); gefuehl(ruffy, 'ernst');
      dunkel.zeichne(ak ? 0.75 : 0.2); schein.zeichne(t, [KX - 20, KY + hAk * 0.6], ak ? la : 0, 0.95); rauchH.zeichne(t, [ak ? KX : ace.wurzel.position.x, KY - 40], { breit: ak ? 560 : 1100, hoch: ak ? 1250 : 260, k: ak ? 1 : 0.7, tempo: 0.16, groesse: 1.3 });
      funken.zeichne(t, t1 - 1, [ak ? KX : ace.wurzel.position.x + 120, BO + 200], { dauer: 1.8, breit: 700, hoch: 900, dauerhaft: true }); asche.zeichne(t, t1 - 2, [ak ? KX : ace.wurzel.position.x, BO + 350], { fall: true, dauer: 12, weite: 900, hoch: 700 });
      fertig(akainu); fertig(ace); fertig(ruffy); schattenFigur(akainu, 0.4, { hell: LAVA_HELL });
      const hP = handPunkt(akainu, 'R'); lf.zeichne(t, [hP[0], hP[1] + 20], ak ? 0.6 : 0, 0.65);
      const kA = kopfPunkt(ace), kK = kopfPunkt(akainu), ax = ace.wurzel.position.x; void anteil;
      direkt(b, { akainu: [KX - 20, KY + hAk * 0.58, 1.45], lauf: [ax - 60, BO + 380, 1.4], ruft: [kK[0], kK[1] - 110, 2.5], nah: [kA[0] - 20, kA[1] - 80, 2.7], ruft2: [KX - 20, KY + hAk * 0.72, 1.95], fuesse: [ax, AY + 120, 3.3], steht: [kA[0], kA[1] - 100, 2.3] }[n], u);
      autoUt(b, [akainu, ace, ruffy].filter((f) => f.wurzel.visible));
    } };
  },
};
