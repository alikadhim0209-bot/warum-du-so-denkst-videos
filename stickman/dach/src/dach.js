// Kurzfilm "Auto auf dem Uni-Dach": Zusammenbau aus sechs Teilen, 24 Einstellungen, alle Grenzen haengen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// Nr. 1 bis 4: dach_1.js, 5 bis 8: _2, 9 bis 12: _3, 13 bis 15: _4, 16 bis 19: _5, 20 bis 24: _6. Figuren: dach_figur.js, Welt und zustand(t): dach_hilfe.js, Innenraeume: dach_innen.js.
// Pruefhilfe (Testfiguren und alte Testbilder): --q "lang=de&test=figuren"
import { folge } from './folge.js';
import { TEIL1 } from './dach_1.js';
import { TEIL2 } from './dach_2.js';
import { TEIL3 } from './dach_3.js';
import { TEIL4 } from './dach_4.js';
import { TEIL5 } from './dach_5.js';
import { TEIL6 } from './dach_6.js';

export const ALLE = [...TEIL1, ...TEIL2, ...TEIL3, ...TEIL4, ...TEIL5, ...TEIL6];
export async function build(R, plan) {
  const test = new URLSearchParams(location.search).get('test');
  if (test) { const m = await import('./dach_test.js'); return folge(R, plan, [{ id: test, ab: 0, bau: m[test] }]); }
  const L = ALLE.map((s) => ({ ...s, ab: s.ab(plan) }));
  if (L.length !== 24 || new Set(L.map((s) => s.id)).size !== 24 || new Set(L.map((s) => s.bau)).size !== 24 || L[0].ab !== 0 || L.some((s, i) => typeof s.bau !== 'function' || !(s.ab < plan.dauer) || (i && !(s.ab > L[i - 1].ab)))) throw new Error('dach: 24 Einstellungen erwartet, jede genau einmal und in Zeitfolge; gefunden ' + L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '));
  globalThis.console.log(L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '), 'Dauer', plan.dauer); return folge(R, plan, L);
}
