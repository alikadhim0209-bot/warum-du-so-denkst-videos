// shiratori01 – Three.js-Szene im Stil 3D-PLASTISCH (Baustein /look/plastik_szene.js). Nur Einstellungen hier, der Rest steht im Baustein.
import { starteSzene } from '/look/plastik_szene.js';

await starteSzene({
  orte: ['abashiri_aussen', 'zellengang'],              // welt/glb/<ort>.glb
  draussen: [],      // Aussen-Orte (Himmel, Nebel weit, Sonne stark)
  marke: { text: 'alis_clips', zahl: '22' },
  // stimmung: { <ort>: { hemi: [0xf4efe8, 0x524a44, 0.85], sonne: [0xfff2e0, 2.1], von: [-3, 9, 5.5], lampe: 0.8 } },
  // proBild: (w, t, { szene, G, B }) => { /* eigene Bewegungen je Bild */ },
});
