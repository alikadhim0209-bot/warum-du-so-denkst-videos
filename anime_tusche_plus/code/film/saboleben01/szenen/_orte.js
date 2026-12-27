// _orte.js – Probebilder der neuen Orte (o=test:orte), je Sekunde eine Ansicht
import { baue } from '../orte/sabo_orte.js';
import { legeOrt } from './hilf_plus.js';
import { zeigeOrt } from './hilf_ace.js';
const L = [{ teil: 'zimmer', zeit: 'tag' }, { teil: 'zimmer', zeit: 'nacht' }, { teil: 'tor' }, { teil: 'lager', zeit: 'tag' }, { teil: 'lager', zeit: 'nacht' }, { teil: 'zelt', zeit: 'tag', tisch: true }, { teil: 'zelt', zeit: 'nacht', bett: true }];
export const szenen = [{ id: 'orte', von: 1, bis: 114, ut: 'aus', baue(b) { const o = L.map((x) => legeOrt(b, baue, x)); return { zeichne(t) { const i = Math.floor(t) % L.length; o.forEach((q, j) => { zeigeOrt(q, j === i); if (j === i) q.zeichne(t); }); b.schaue(540, 1000, 0.95, 0); } }; } }];
