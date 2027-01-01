// Folge "hydrant": roter Sportwagen mit weissem Leder (eigener Typ auf Grundlage des Baukasten-Sportwagens)
import { TYPEN } from './fahrzeuge.js';
TYPEN.flitzer = { ...TYPEN.sport, farbe: 0xe30b17, innen: 0xf6f2ea, innen2: 0x1b1a20, grill: { ...TYPEN.sport.grill, stern: false }, fluegel: false, roof: 1.4, tw: 0.6, RF: 0.14, RR: -0.62, R: -1.72, sitze: [0.02], sx: 0.02, kopfstuetze: true,
  fenster: [{ tuer: 'F', b: [-0.68, -0.5], r: 0.04 }], zusatz: undefined, folien: undefined, fensterRand: 0.04,
  tueren: { F: { vorn: [[0.25, 0.86], [0.8, 0.98], [1.25, 0.9]], hinten: [[0.25, -0.5], [0.8, -0.6], [1.3, -0.5]], unten: 0.27 } } };
