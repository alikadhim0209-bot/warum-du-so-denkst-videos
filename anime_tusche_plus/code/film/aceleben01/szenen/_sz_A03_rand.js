// _sz_A03_rand.js – Probe für die Ränder von A03: dieselbe Szene läuft auch davor (Satz 9) und danach (Satz 13).
// So sieht man den Übergang hinein (vordergrund welle) und prüft, dass A03 auch 0,5 s vor ihrem Anfang und nach ihrem Ende
// ein gültiges Bild zeichnet. Aufruf: o=test:sz_A03_rand
import { szene } from './sz_A03.js';
export const szenen = [
  { ...szene, id: 'davor', von: 9, bis: 9, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 13, bis: 13, ein: 'wirbel' },
];
