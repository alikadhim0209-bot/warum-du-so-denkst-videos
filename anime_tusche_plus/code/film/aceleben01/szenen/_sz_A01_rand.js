// _sz_A01_rand.js – Probe für den Rand von A01: dieselbe Szene läuft auch danach (Satz 6) weiter.
// So prüft man, dass A01 auch nach ihrem Ende (Übergang zu A02: Wirbel) ein gültiges Bild zeichnet. Aufruf: o=test:sz_A01_rand
import { szene } from './sz_A01.js';
export const szenen = [
  szene,
  { ...szene, id: 'danach', von: 6, bis: 6, ein: 'wirbel' },
];
