// strahlen.js – Strahlen-Hintergrund (Sunburst) für Einstieg/Pause/Schluss. opt.farbe: gruen | rot | blau | gelb | orange (orange: Zusatz für aceleben01, Ausweich für I05)
// Bewegung: zwei Strahlenkränze drehen gegenläufig, Mittelglanz pulsiert, Sterne funkeln, helle Punkte steigen.
import { Ort, dunkler, heller, mische, schattenEllipse, sterne, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const FARBEN = {
  gruen: [0xa6dcae, 0x78c492, 0x448f66],
  rot: [0xf2aaa0, 0xdf7c70, 0xa84a44],
  blau: [0xa8cdee, 0x7aaede, 0x44709f],
  gelb: [0xf6e6a0, 0xeccd6a, 0xb8923e],
  orange: [0xf9cf9a, 0xf0a258, 0xb5632c],
};

export function baue(b, opt = {}) {
  const [hell, mittel, tief] = FARBEN[opt.farbe] ?? FARBEN.gruen;
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 300 });
  const cx = 540, cy = 1060, RAD = 2600;
  const s0 = ort.schicht(1, 0.15);
  s0.maler({ kontur: 0 }).flach([[-2500, -2500], [3500, -2500], [3500, 4500], [-2500, 4500]], mittel);
  const kranz = (n, anteil, hex, alpha) => {
    const m = s0.maler({ kontur: 0 });
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI * 2 / n) * anteil;
      m.flach([[0, 0], [Math.cos(a0) * RAD, Math.sin(a0) * RAD], [Math.cos(a1) * RAD, Math.sin(a1) * RAD]], hex, { alpha });
    }
    m.mesh.position.set(cx, cy, 0);
    return m.mesh;
  };
  const k1 = kranz(14, 0.5, hell, 1), k2 = kranz(14, 0.16, heller(hell, 0.45), 0.8);
  const mp = s0.maler({ kontur: 0 });
  const ring = (r, w, hex, art, alpha = 1) => mp.linie(ellipse(cx, cy, r, r, 0, 48).concat([[cx + r, cy]]), w, hex, { art, alpha });
  ring(1500, 900, tief, 4.42); ring(900, 300, tief, 4.26); ring(640, 220, tief, 4.14);
  ring(2100, 1300, tief, 0, 0.35);
  const mg = s0.maler({ kontur: 0 });
  mg.flach(ellipse(0, 0, 430, 430, 0, 48), heller(hell, 0.6), { alpha: 0.35 });
  mg.flach(ellipse(0, 0, 250, 250, 0, 40), 0xffffff, { alpha: 0.4 });
  mg.mesh.position.set(cx, cy, 0);
  sterne(mp, -300, 300, 1400, 2100, 26, { farbe: 0xffffff, seed: 8 });
  // helle Punkte steigen langsam
  const r = zufall(4), pk = [];
  for (let i = 0; i < 12; i++) {
    const m = s0.maler({ kontur: 0 });
    m.flach(ellipse(0, 0, 9, 9, 0, 10), 0xffffff, { alpha: 0.75 });
    pk.push({ mesh: m.mesh, x: -200 + r() * 1500, y: r() * 2400, v: 40 + r() * 60, ph: r() * 6.28, g: 0.6 + r() * 1.2 });
  }
  ort.jeBild((t) => {
    k1.rotation.z = t * 0.07; k2.rotation.z = 0.2 - t * 0.045;
    const p = 1 + 0.07 * Math.sin(t * 1.7); mg.mesh.scale.set(p, p, 1);
    for (const q of pk) { q.mesh.position.set(q.x + Math.sin(t * 0.8 + q.ph) * 30, -200 + ((q.y + q.v * t) % 2400), 0); const g = q.g * (0.8 + 0.2 * Math.sin(t * 3 + q.ph)); q.mesh.scale.set(g, g, 1); }
  });
  // Boden-Ellipse
  const s1 = ort.schicht(30, 1), mb = s1.maler({ kontur: 5 });
  schattenEllipse(mb, 540, 292, 560, 96, dunkler(tief, 0.25));
  mb.teil(ellipse(540, 300, 500, 80, 0, 48), mische(tief, mittel, 0.35), { schatten: 9 });
  mb.flach(ellipse(520, 312, 400, 52, 0, 40), mische(mittel, hell, 0.3));
  return ort.fertig({ mitte: [540, 300], strahlen_mitte: [cx, cy] });
}
