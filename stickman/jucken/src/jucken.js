// Folge "jucken" (Er kratzt sich im Bus): Zusammenbau. schnitte(plan) ist die einzige Liste der 26 Einstellungen, Grenzen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// fertig: true = ausgebaut (Testbilder A, B, C). Alles andere zeigt bis zum Ausbau eine Rohfassung aus jucken_test.js; beim Ausbau nur "bau" ersetzen (jucken_1.js, jucken_2.js ...).
// Figuren: jucken_figur.js (Geruest und kratze(): jucken_koerper.js), Bus und Stadt: jucken_bus.js, zustand(t, plan) und Requisiten: jucken_hilfe.js.
import { folge } from './folge.js';
import * as X from './jucken_test.js';
import { frageschild, zeiten } from './jucken_hilfe.js';

export function schnitte(plan) {
  const T = zeiten(plan), hook = (c, t) => frageschild(c, t); return [
    { id: '01_baer_an_der_stange', ab: 0, bau: X.bild0, ueber: hook, fertig: true },
    { id: '02_seliger_seufzer', ab: T.baer, bau: X.bild0 },
    { id: '03_dame_kaempft', ab: T.dame, bau: X.bild0 },
    { id: '04_fenster_entlang', ab: T.schueler, bau: X.aussen }, // Weltmoment 1
    { id: '05_ehepaar', ab: plan.ende('Das Ehepaar'), bau: X.gang },
    { id: '06_fahrer_rote_ampel', ab: T.fahrer, bau: X.totale },
    { id: '07_der_hat_floehe', ab: T.floehe, bau: X.bild0 },
    { id: '08_alle_nach_hinten', ab: T.draengt, bau: X.bild0 },
    { id: '09_neuer_fahrgast', ab: T.hinten + 0.15, bau: X.aussen },
    { id: '10_lupe_riesenauge', ab: T.haare, bau: X.bild0 }, // Weltmoment 2
    { id: '11_glatze_blitzt', ab: T.nichts, bau: X.gang },
    { id: '12_bus_wackelt', ab: T.nichts + 2.1, bau: X.aussen },
    { id: '13_dach_auf', ab: T.alle, bau: X.busvonoben, fertig: true }, // Weltmoment 3
    { id: '14_schuss_durch_den_gang', ab: T.letzte, bau: X.gang }, // Weltmoment 4
    { id: '15_brezel_und_baecker', ab: T.brezel, bau: X.gang },
    { id: '16_dame_kneift_augen', ab: T.warum, bau: X.bild0 },
    { id: '17_schleichen', ab: T.nichtsjuckt, bau: X.gang },
    { id: '18_ben_allein', ab: plan.ende('Das ist der Flohkönig'), bau: X.bild0 },
    { id: '19_im_pullover', ab: T.ratsch - 0.75, bau: X.bild0 }, // Weltmoment 5
    { id: '20_faust_hoch', ab: plan.ende('Ratsch') + 0.2, bau: X.schildbildszene },
    { id: '21_nur_das_schild', ab: T.schild, bau: X.schildbildszene, fertig: true },
    { id: '22_kratzen_trotzdem', ab: T.trotzdem, bau: X.busvonoben },
    { id: '23_baecker_hand_wandert', ab: plan.ende('Warum kratzen die anderen trotzdem') + 0.25, bau: X.gang },
    { id: '24_labor_schirm', ab: T.labor - 0.3, bau: X.laborbild }, // Weltmoment 6
    { id: '25_zwei_von_drei', ab: T.zwei - 0.2, bau: X.laborbild },
    { id: '26_und_du', ab: T.dich - 0.2, bau: X.bild0 },
  ];
}
export async function build(R, plan, q) {
  const test = q?.get?.('test'); if (test) return folge(R, plan, [{ id: test, ab: 0, bau: X[test] || X.totale }]);
  const L = schnitte(plan); if (L.length !== 26 || L[0].ab !== 0 || L.some((s, i) => typeof s.bau !== 'function' || !(s.ab < plan.dauer) || (i && !(s.ab > L[i - 1].ab + 0.5)))) throw new Error('jucken: Schnittliste fehlerhaft: ' + L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '));
  globalThis.console.log(L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' ')); return folge(R, plan, L);
}
