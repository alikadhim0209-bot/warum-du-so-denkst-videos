// _sz_C04_rand.js – Prüfstand für die Ränder von C04: dieselbe Szene läuft auch davor (Satz 35) und danach (Satz 39).
// So sieht man die Übergänge (segel herein, blinzeln hinaus) und prüft, dass C04 auch 0,5 s vor ihrem Anfang und nach ihrem Ende ein gültiges Bild zeichnet.
// Aufruf: o=test:sz_C04_rand;ohneut:1;q:PREVIEW
import { szene } from './sz_C04.js';
export const szenen = [
  { ...szene, id: 'davor', von: 35, bis: 35, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 39, bis: 39, ein: { art: 'blinzeln' } },
];
