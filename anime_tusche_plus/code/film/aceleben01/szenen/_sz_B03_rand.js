// _sz_B03_rand.js – Probe für die Ränder von B03 (nur zum Prüfen, gehört nicht zum Film).
// Dieselbe Szene läuft hier auch im Satz davor (17) und im Satz danach (20). So sieht man, dass B03 auch 0,5 s vor ihrem
// Anfang und 0,5 s nach ihrem Ende ein gültiges Bild zeichnet. Aufruf: --param "o=test:sz_B03_rand;ohneut:1;q:PREVIEW"
import { szene } from './sz_B03.js';
export const szenen = [
  { ...szene, id: 'davor', von: 17, bis: 17, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 20, bis: 20, ein: undefined },
];
