// _sz_B05_rand.js – Probe für die Ränder von B05: dieselbe Szene läuft auch davor (Satz 23) und danach (Satz 29).
// So sieht man den Übergang hinein (zoomPunkt) und hinaus (schub links wie C01) und prüft, dass B05 auch
// 0,5 s vor ihrem Anfang und nach ihrem Ende ein gültiges Bild zeichnet. Aufruf: o=test:sz_B05_rand
import { szene } from './sz_B05.js';
export const szenen = [
  { ...szene, id: 'davor', von: 23, bis: 23, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 29, bis: 29, ein: { art: 'schub', richtung: 'links' } },
];
