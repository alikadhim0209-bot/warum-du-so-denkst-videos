// _sz_B02_rand.js – Probe für die Ränder von B02: dieselbe Szene läuft auch davor (Satz 14) und danach (Satz 18).
// So sieht man die Iris hinein (Punkt = Sonne) und prüft, dass B02 auch 0,5 s vor ihrem Anfang und nach ihrem Ende
// ein gültiges Bild zeichnet. Aufruf: o=test:sz_B02_rand
import { szene } from './sz_B02.js';
export const szenen = [
  { ...szene, id: 'davor', von: 14, bis: 14, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 18, bis: 18, ein: { art: 'reissschwenk', richtung: 'links' } },
];
