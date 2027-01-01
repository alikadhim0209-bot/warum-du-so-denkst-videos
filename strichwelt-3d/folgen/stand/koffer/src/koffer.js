// Folge "koffer": Ein Fremder gibt dir seinen Koffer. Ein einziges Stueck aus der Ich-Sicht: die Kamera IST der Zuschauer
import { folge } from './folge.js';
import { film } from './koffer_regie.js';
import { haken } from './koffer_hilfe.js';
export async function build(R, plan) { return folge(R, plan, [{ id: 'fahrt', ab: 0, bau: film, ueber: haken(['LASS IHN', 'NICHT LOS'], 0.02, 1.95) }]); }
