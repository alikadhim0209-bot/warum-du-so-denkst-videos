// Folge "kralle": Why Cities Started Locking Cars. Einstellungen in kralle_1.js ... kralle_6.js, Hilfen in kralle_hilfe.js
import { folge } from './folge.js';
import * as A from './kralle_1.js';
import * as B from './kralle_2.js';
import * as C from './kralle_3.js';
import * as D from './kralle_4.js';
import * as E from './kralle_5.js';
import * as F from './kralle_6.js';
export async function build(R, plan, q) {
  const L = [A, B, C, D, E, F].flatMap((M) => M.szenen(plan)).sort((a, b) => a.ab - b.ab);
  return folge(R, plan, L);
}
