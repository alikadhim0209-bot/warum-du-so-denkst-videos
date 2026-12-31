// Folge "kippt" (Die Buehne kippt): Zusammenbau aus sechs Teilen, 26 Einstellungen, Grenzen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// Nr. 1 bis 4: kippt_1.js, 5 bis 9: _2, 10 bis 13: _3, 14 bis 18: _4, 19 bis 23: _5, 24 bis 26: _6. Figuren: kippt_figur.js, Welt, Physik und zustand(t): kippt_hilfe.js.
import { folge } from './folge.js';
import { TEIL1 } from './kippt_1.js';
import { TEIL2 } from './kippt_2.js';
import { TEIL3 } from './kippt_3.js';
import { TEIL4 } from './kippt_4.js';
import { TEIL5 } from './kippt_5.js';
import { TEIL6 } from './kippt_6.js';

export const ALLE = [...TEIL1, ...TEIL2, ...TEIL3, ...TEIL4, ...TEIL5, ...TEIL6];
export async function build(R, plan) {
  const L = ALLE.map((s) => ({ ...s, ab: s.ab(plan) }));
  if (L.length !== 26 || new Set(L.map((s) => s.id)).size !== 26 || new Set(L.map((s) => s.bau)).size !== 26 || L[0].ab !== 0 || L.some((s, i) => typeof s.bau !== 'function' || !(s.ab < plan.dauer) || (i && !(s.ab > L[i - 1].ab)))) throw new Error('kippt: 26 Einstellungen erwartet, jede genau einmal und in Zeitfolge; gefunden ' + L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '));
  globalThis.console.log(L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' ')); return folge(R, plan, L);
}
