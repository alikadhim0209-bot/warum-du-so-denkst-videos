// Folge "liveshow": Du willst nur einen Job. Ich-Sicht: die Kamera IST der Zuschauer. Zwei Orte (Gang, Studio), Schnitte nur als Blinzeln und im Vorhang
import { folge } from './folge.js';
import { studio, zeiten } from './liveshow_2.js';
import { gang, gangzeiten, streif } from './liveshow_1.js';
import { haken, lider } from './liveshow_hilfe.js';
export async function build(R, plan) {
  const Z = zeiten(plan), G = gangzeiten(plan), c1 = Z.fuenf - 0.06, c2 = Z.licht - 0.06, vh = streif(c2), li = lider([c1, G.puder, G.nase + 0.34, G.mik, Z.an + 0.12, Z.duE + 1.0, Z.rumms + 0.1]), ha = haken([['DU BIST', 118], ['DER FALSCHE', 128]], -1, 1.95);
  return folge(R, plan, [{ id: 'anfang', ab: 0, bau: studio(1), ueber: (...a) => { li(...a); ha(...a); } }, { id: 'gang', ab: c1, bau: gang, ueber: (...a) => { li(...a); vh(...a); } }, { id: 'studio', ab: c2, bau: studio(2), ueber: (...a) => { li(...a); vh(...a); } }]);
}
