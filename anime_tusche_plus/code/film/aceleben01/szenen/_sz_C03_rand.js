// _sz_C03_rand.js – Prüfstand für die Ränder von C03: dieselbe Szene läuft auch davor (Satz 32) und danach (Satz 36).
// So sieht man die Übergänge (flamme herein, segel hinaus) und prüft, dass C03 auch 0,5 s vor ihrem Anfang und nach ihrem Ende ein gültiges Bild zeichnet.
// Aufruf: o=test:sz_C03_rand;ohneut:1;q:PREVIEW
import { szene } from './sz_C03.js';
export const szenen = [
  { ...szene, id: 'davor', von: 32, bis: 32, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 36, bis: 36, ein: { art: 'vordergrund', sorte: 'segel' } },
];
