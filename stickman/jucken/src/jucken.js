// Folge "jucken" (Er kratzt sich im Bus): Zusammenbau der 26 Einstellungen aus jucken_1.js bis jucken_6.js, Grenzen an gesprochenen Woertern (siehe ../KAMERAPLAN.md).
// Figuren: jucken_figur.js (Geruest und kratze(): jucken_koerper.js), Bus und Stadt: jucken_bus.js, zustand(t, plan) und Requisiten: jucken_hilfe.js, Schild, Pullover, Krone, Labor: jucken_teile.js.
import { folge } from './folge.js';
import { TEIL1 } from './jucken_1.js';
import { TEIL2 } from './jucken_2.js';
import { TEIL3 } from './jucken_3.js';
import { TEIL4 } from './jucken_4.js';
import { TEIL5 } from './jucken_5.js';
import { TEIL6 } from './jucken_6.js';

export function schnitte(plan) {
  return [...TEIL1, ...TEIL2, ...TEIL3, ...TEIL4, ...TEIL5, ...TEIL6].map((s) => ({ ...s, ab: typeof s.ab === 'function' ? s.ab(plan) : s.ab }));
}
export async function build(R, plan) {
  const L = schnitte(plan); if (L.length !== 26 || L[0].ab !== 0 || L.some((s, i) => typeof s.bau !== 'function' || !(s.ab < plan.dauer) || (i && !(s.ab > L[i - 1].ab + 0.5)))) throw new Error('jucken: Schnittliste fehlerhaft: ' + L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' '));
  globalThis.console.log(L.map((s) => s.id + '@' + s.ab.toFixed(2)).join(' ')); return folge(R, plan, L);
}
