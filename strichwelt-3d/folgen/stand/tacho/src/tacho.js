// Folge "tacho": Why Buyers Started Checking The Past
import { folge } from './folge.js';
import * as A from './tacho_1.js';
import * as B from './tacho_2.js';
export async function build(R, plan, q) {
  const v = 2 / 30, P = (w, n) => plan.an(w, n) - v;
  return folge(R, plan, [
    { id: 's1', ab: 0, bau: A.s1 },
    { id: 's2', ab: P('and the engine'), rein: { art: 'reiss', dauer: 0.2 }, bau: A.s2 },
    { id: 's34', ab: P('the buyer'), bau: A.s34 },
    { id: 's5', ab: P('She pays'), rein: { art: 'reissrechts', dauer: 0.24 }, bau: B.s5 },
    { id: 's6', ab: P('By Friday'), rein: { art: 'reisshoch', dauer: 0.26 }, bau: B.s6 },
  ]);
}
