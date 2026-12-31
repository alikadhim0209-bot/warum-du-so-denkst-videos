// Folge "zahnarzt": 25 Einstellungen, Grenzen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// Nr. 1 bis 5: zahnarzt_1.js, 6 bis 9: _2, 10 bis 13: _3, 14 bis 16 und 20: _4, 17 bis 19: _5, 21 bis 25: _6. Figuren: zahnarzt_figur.js, Welt: zahnarzt_hilfe.js.
import { folge } from './folge.js';
import { einstellungen1 } from './zahnarzt_1.js';
import { einstellungen2 } from './zahnarzt_2.js';
import { einstellungen3 } from './zahnarzt_3.js';
import { winkt, klebt, warum, wielange } from './zahnarzt_4.js';
import { haeuschen, heimweg, zurueck } from './zahnarzt_5.js';
import { leer, spalt2, pinsel, klettert, papa } from './zahnarzt_6.js';

export async function build(R, plan) {
  const an = (w, n) => plan.an(w, n) - 0.06, L = [...einstellungen1, ...einstellungen2, ...einstellungen3].map((s) => ({ ...s, ab: s.ab(plan) })).concat([
    { id: 'winkt', ab: an('Drinnen'), bau: winkt },
    { id: 'klebt', ab: an('Am Bein'), bau: klebt },
    { id: 'warum', ab: an('Warum'), bau: warum },
    { id: 'haeuschen', ab: an('Forscher'), bau: haeuschen },
    { id: 'heimweg', ab: an('Und die Leute'), bau: heimweg },
    { id: 'zurueck', ab: an('Ein paar mehr'), bau: zurueck },
    { id: 'wielange', ab: an('Wie lange'), bau: wielange },
    { id: 'leer', ab: an('Er merkt'), bau: leer },
    { id: 'spalt2', ab: an('Mias'), bau: spalt2 },
    { id: 'pinsel', ab: an('Ein Kitzelpinsel'), bau: pinsel },
    { id: 'klettert', ab: plan.ende('Ein Kitzelpinsel') + 0.55, bau: klettert },
    { id: 'papa', ab: an('Und wo'), bau: papa }, // Schleife: letztes Bild = Bild 0
  ]);
  if (L.length !== 25 || new Set(L.map((s) => s.id)).size !== 25 || L.some((s, i) => typeof s.bau !== 'function' || (i && !(s.ab > L[i - 1].ab)))) throw new Error('zahnarzt: 25 Einstellungen erwartet, jede genau einmal und in Zeitfolge; gefunden ' + L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '));
  globalThis.console.log(L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' ')); return folge(R, plan, L);
}
