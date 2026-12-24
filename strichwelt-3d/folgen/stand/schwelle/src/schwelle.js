// Folge "schwelle": Why Streets Started Fighting Back. Einstellungen in schwelle_1.js ... schwelle_6.js
import { folge } from './folge.js';
import { teil1 } from './schwelle_1.js';
import { teil2 } from './schwelle_2.js';
import { teil3 } from './schwelle_3.js';
import { teil4 } from './schwelle_4.js';
import { teil5 } from './schwelle_5.js';
import { teil6 } from './schwelle_6.js';
const TEILE = [teil1, teil2, teil3, teil4, teil5, teil6];
export async function build(R, plan, q) {
  const S = TEILE.flatMap((f) => f(plan)); const nur = q?.get('nur'); // ?nur=id baut nur eine Einstellung (Test)
  return folge(R, plan, nur ? S.filter((s) => s.id === nur) : S);
}
