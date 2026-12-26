// _sz_C01_rand.js – Probe für sz_C01.js: lädt C01 mit je einer Nachbar-Kopie davor (Satz 28) und danach (Satz 32).
// So lassen sich die Bilder 0,3 s vor dem Anfang und 0,3 s nach dem Ende prüfen. Gehört nicht zum Film.   Aufruf: o=test:sz_C01_rand
import { szene } from './sz_C01.js';
export const szenen = [
  { ...szene, id: 'davor', von: 28, bis: 28, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 32, bis: 32, ein: { art: 'schub', richtung: 'rechts' } },
];
