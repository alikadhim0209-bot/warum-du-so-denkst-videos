// _sz_C05_rand.js – Probe für sz_C05.js: lädt C05 mit je einer Nachbar-Kopie davor (Satz 38) und danach (Satz 43).
// So lassen sich die Bilder 0,3 s vor dem Anfang und 0,3 s nach dem Ende prüfen. Gehört nicht zum Film.   Aufruf: o=test:sz_C05_rand
import { szene } from './sz_C05.js';
export const szenen = [
  { ...szene, id: 'davor', von: 38, bis: 38, ein: undefined },
  szene,
  { ...szene, id: 'danach', von: 43, bis: 43, ein: { art: 'schub', richtung: 'rechts' } },
];
