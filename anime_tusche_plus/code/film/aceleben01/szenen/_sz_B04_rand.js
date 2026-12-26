// _sz_B04_rand.js – Probe für die Ränder von B04: dieselbe Szene läuft auch davor (Satz 19) und danach (Satz 24).
// So sieht man den Übergang hinein (vordergrund bambus) und hinaus (zoomPunkt auf Ruffys Auge, wie B05 ihn nimmt) und prüft,
// dass B04 auch 0,5 s vor ihrem Anfang und nach ihrem Ende ein gültiges Bild zeichnet. Aufruf: o=test:sz_B04_rand
import { szene } from './sz_B04.js';
export const szenen = [
  { ...szene, id: 'davor', von: 19, bis: 19, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 24, bis: 24, ein: { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 900] } },
];
