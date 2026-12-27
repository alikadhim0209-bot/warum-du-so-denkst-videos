// t3_gefaengnis.js – Impel Down (T3): dunkler Himmel, Meer, Wachtürme mit Suchlicht, Festungswand mit Eisentor (außen, x −1200…800),
// dahinter ein Gang mit Gittern, Fackeln, Ketten und grünem Giftnebel (innen, x 900…2300). boden = 400, Breite 3600.
// Anker: tor [540,400] (Mitte Tor), davor [100,400], gang_a [1100,400], gang_b [1700,400], zelle [2150,400]. mehr: torL/torR (Schicht-Gruppen, x verschieben = Tor öffnet).
import { Ort, himmel, wolkenZug, wellen, sterne, stein, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 3600, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(23), EIS = 0x3a3e4c, EISD = 0x23262f, GR = 0x6bd16a;
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 500, 2600, [0x5a2a52, 0x482a58, 0x34224c, 0x261a3e, 0x180f2e]);
  sterne(m0, X0, 1100, X1, 2400, 80, { seed: 3 });
  m0.flach(ellipse(300, 1500, 180, 180, 0, 40), 0xe8c8c0, { alpha: 0.2 }); m0.flach(ellipse(300, 1500, 110, 110, 0, 40), 0xf4e2d8);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -300, y: 1700, b: 700, h: 120, v: 12, seed: 2 }, { x: 900, y: 1450, b: 800, h: 130, v: 16, seed: 6 }, { x: 1900, y: 1900, b: 600, h: 110, v: 10, seed: 9 }], { farbe: 0x4a3458, schattenFarbe: 0x2a1c3c, kontur: 2.5 });
  // fernes Meer + Wachttürme
  const s1 = ort.schicht(10, 0.35), m1 = s1.maler({ kontur: 2.5, dunst: [0x2a2048, 0.4] });
  m1.rechteck(X0, 380, X1 - X0, 400, 0x35356a, {});
  for (let i = 0; i < 50; i++) { const x = X0 + rz() * (X1 - X0), y = 400 + rz() * 360; m1.linie([[x, y], [x + 40 + rz() * 60, y]], 3, 0x5a5a9a); }
  const T = [[-980, 1000], [-560, 820], [1960, 900]];
  const lichter = [];
  for (const [x, h] of T) {
    m1.teil([[x - 60, 760], [x + 60, 760], [x + 46, h], [x - 46, h]], EIS, { schatten: 14 });
    m1.teil([[x - 80, h], [x + 80, h], [x + 60, h + 60], [x - 60, h + 60]], EISD, { schatten: 8 });
    m1.flach(R(x - 30, h + 6, x + 30, h + 50), 0xffd870);
    const ml = s1.maler({ kontur: 0 }); ml.flach([[0, 0], [-1100, -260], [-1100, 140]], 0xfff0b0, { alpha: 0.2 }); ml.mesh.position.set(x, h + 30, 0); lichter.push([ml.mesh, x]);
  }
  // Festungswand außen mit Tor
  const s2 = ort.schicht(20, 1), m2 = s2.maler({ kontur: 4 });
  m2.teil([[-300, -400], [-300, 2400], [1240, 2400], [1240, -400]], EIS, { schatten: 30 });
  for (let r = 0; r < 20; r++) for (let c = 0; c < 10; c++) { const x = -300 + c * 160 + (r % 2) * 80, y = 330 + r * 90; m2.linie([[x, y], [x + 150, y]], 3, EISD); m2.linie([[x, y], [x, y + 90]], 3, EISD); }
  m2.teil([[160, 400], [160, 1250], [250, 1330], [830, 1330], [920, 1250], [920, 400]], 0x14161c, { kontur: 5 });   // Torloch
  for (let i = 0; i < 6; i++) { const x = 20 + i * 190; m2.teil([[x, 2000], [x + 120, 2000], [x + 120, 2150], [x, 2150]], EISD, { schatten: 6 }); }
  const mk = s2.maler({ kontur: 0 });
  // Torflügel (eigene Schichten, damit sie auffahren)
  const dL = ort.schicht(30, 1), dR = ort.schicht(30, 1);
  for (const [s, sg] of [[dL, -1], [dR, 1]]) {
    const m = s.maler({ kontur: 4 }), x0 = sg < 0 ? 160 : 540, x1 = sg < 0 ? 540 : 920;
    m.teil([[x0, 400], [x0, sg < 0 ? 1250 : 1330], [x1, 1330], [x1, 400]].map(([x, y]) => [x, y]), 0x4a4f62, { schatten: 18 });
    for (let k = 0; k < 4; k++) m.linie([[x0 + 10, 480 + k * 210], [x1 - 10, 480 + k * 210]], 12, EISD);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) m.kreis(x0 + 40 + j * ((x1 - x0 - 80) / 3), 460 + k * 190, 9, 0x8a909c, { kontur: 1.5 });
    m.teil([[x0 + (sg < 0 ? 340 : 0), 760], [x0 + (sg < 0 ? 380 : 40), 760], [x0 + (sg < 0 ? 380 : 40), 1000], [x0 + (sg < 0 ? 340 : 0), 1000]], 0xb8bcc8, { kontur: 2 });
  }
  // Boden außen: Steg
  const s3 = ort.schicht(25, 1), m3 = s3.maler({ kontur: 4 });
  m3.teil([[-1300, -600], [-1300, 400], [1240, 400], [1240, -600]], 0x2c2e3a, { schatten: 20 });
  for (let i = 0; i < 30; i++) m3.linie([[-1300 + i * 90, 400], [-1350 + i * 90, 100]], 3, 0x1c1e28);
  // Innen: Gang
  const s4 = ort.schicht(22, 1), m4 = s4.maler({ kontur: 4 });
  m4.teil([[1240, -600], [1240, 2400], [2400, 2400], [2400, -600]], 0x2a3c44, { schatten: 24 });
  for (let r = 0; r < 20; r++) for (let c = 0; c < 8; c++) { const x = 1240 + c * 150 + (r % 2) * 75, y = 330 + r * 90; m4.linie([[x, y], [x + 140, y]], 3, 0x1a2830); }
  for (const x0 of [1300, 1700, 2100]) { m4.teil([[x0, 440], [x0 + 260, 440], [x0 + 260, 1100], [x0, 1100]], 0x0c1418, { kontur: 3 }); for (let k = 0; k < 7; k++) m4.linie([[x0 + 20 + k * 36, 440], [x0 + 20 + k * 36, 1100]], 8, 0x6a7078); m4.linie([[x0, 1100], [x0 + 260, 1100]], 14, 0x6a7078); }
  const s5 = ort.schicht(23, 1), m5 = s5.maler({ kontur: 4 });
  m5.teil([[1240, -600], [1240, 400], [2400, 400], [2400, -600]], 0x1e2a30, { schatten: 14 });
  // Fackeln innen
  const fl = [];
  for (const x of [1560, 1960, 2330]) { m5.linie([[x, 1180], [x, 1300]], 14, 0x5a3a28); const ff = s5.maler({ kontur: 2 }); ff.teil([[-26, 0], [26, 0], [30, 50], [0, 130], [-30, 50]], 0xff9a2a, { kontur: 2 }); ff.flach([[-14, 0], [14, 0], [8, 50], [0, 80], [-8, 50]], 0xffe070); ff.mesh.position.set(x, 1290, 0); fl.push([ff.mesh, x]); const gl = s5.maler({ kontur: 0 }); gl.flach(ellipse(0, 0, 150, 150, 0, 32), 0xffb060, { alpha: 0.13 }); gl.mesh.position.set(x, 1330, 0); }
  // Giftnebel (zwei Bänder, wandern)
  const s6 = ort.schicht(58, 1), nb = [];
  for (let i = 0; i < 3; i++) { const m = s6.maler({ kontur: 0 }); for (let k = 0; k < 6; k++) m.flach(ellipse(k * 380, 0, 300 + 40 * k % 3, 70, 0, 20), GR, { alpha: 0.12 }); m.mesh.position.set(1000, 480 + i * 130, 0); nb.push(m.mesh); }
  ort.jeBild((t) => {
    lichter.forEach(([m, x], i) => { m.rotation.z = 0.35 * Math.sin(t * 0.5 + i * 2); m.position.x = x; });
    fl.forEach(([m], i) => { m.scale.set(1 + 0.1 * Math.sin(t * 13 + i), 1 + 0.16 * Math.sin(t * 17 + i * 3), 1); });
    nb.forEach((m, i) => { m.position.x = 900 + 160 * Math.sin(t * 0.3 + i * 1.7); m.position.y = 480 + i * 130 + 24 * Math.sin(t * 0.5 + i); });
  });
  return ort.fertig({ tor: [540, 400], davor: [100, 400], gang_a: [1100, 400], gang_b: [1700, 400], zelle: [2150, 400] }, { torL: dL.gruppe, torR: dR.gruppe });
}
