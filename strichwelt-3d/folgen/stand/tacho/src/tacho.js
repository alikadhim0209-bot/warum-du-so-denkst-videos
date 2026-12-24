// Folge "tacho": Why Buyers Started Checking The Past
import { folge } from './folge.js';
import * as A from './tacho_1.js';
import * as B from './tacho_2.js';
import * as C from './tacho_3.js';
import * as D from './tacho_4.js';
import * as E from './tacho_5.js';
import * as BR from './tacho_b1.js';
import * as BP from './tacho_b2.js';
import * as BE from './tacho_b3.js';
// Aussenwelten geben Strichstaerke und Sichtweite der Tuschelinien nicht vor und erben sonst die der zuletzt gezeigten Welt:
// feste Vorgaben, damit jedes Bild gleich aussieht, egal in welcher Reihenfolge oder in wie vielen Stuecken gerendert wird.
const LINIE = { line: 0.62, thick: 1.15, far: 130 };
// Und nach einem Zeitsprung (Schnitt, neues Teilstueck) wird die Welt zweimal gestellt: Figuren richten sich nach Kamera und Wagen,
// die sonst im ersten Bild noch vom vorigen Zeitpunkt stammen koennen.
const fest = (bau) => (...a) => { const x = bau(...a); let vor = NaN; return Object.create(x, { look: { get: () => ({ ...LINIE, ...x.look }) }, zeige: { value: (t) => { if (!(Math.abs(t - vor) < 0.05)) x.zeige(t); x.zeige(t); vor = t; } } }); };
export async function build(R, plan, q) {
  const v = 2 / 30, P = (w, n) => plan.an(w, n) - v;
  return folge(R, plan, [
    { id: 's1', ab: 0, bau: A.s1 },
    { id: 's2', ab: P('and the engine'), rein: { art: 'reiss', dauer: 0.2 }, bau: A.s2 },
    { id: 's34', ab: P('the buyer'), bau: A.s34 },
    { id: 's5', ab: P('She pays'), rein: { art: 'reissrechts', dauer: 0.24 }, bau: B.s5 },
    { id: 's6', ab: P('By Friday'), rein: { art: 'reisshoch', dauer: 0.26 }, bau: B.s6 },
    { id: 's78', ab: P('He loves'), rein: { art: 'blende', dauer: 0.3 }, bau: B.s78 },
    // gleiche id = gleiche gebaute Welt (Nacht auf Dales Hof)
    { id: 'nacht', ab: P('He buys'), rein: { art: 'blende', dauer: 0.26 }, bau: C.nacht },
    { id: 's10', ab: P('Then the DMV'), bau: C.s10 },
    { id: 'nacht', ab: P("She's"), bau: C.nacht },
    { id: 'regen', ab: P('On a wet'), bau: BR.regen },
    { id: 'papier', ab: P('Out comes'), rein: { art: 'reisshoch', dauer: 0.26 }, bau: BP.papier },
    { id: 'regen', ab: P('Apparently'), bau: BR.regen },
    { id: 'schluss', ab: P("And that's"), rein: { art: 'blende', dauer: 0.3 }, bau: BE.schluss },
  ].map((s) => ({ ...s, bau: fest(s.bau) })));
}
