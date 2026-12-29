// Folge 20: der Zettel, wie DU ihn mit vier geschrieben hat. Blauer Wachsstift, jeder Strich einzeln, 27 Buchstaben und eine Eins, N in NICHT gespiegelt.
// Aufruf: node ep20-geschenke/zettel.js  -> ep20-geschenke/zettel.png (Textur fuer sets/e20_haus.py). Zaehlt selbst nach.
const { createCanvas } = require('@napi-rs/canvas'), fs = require('fs'), path = require('path');
let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, g = a => (R() + R() + R() - 1.5) * a;
// Striche je Buchstabe in einem Kasten 1 x 1 (y nach unten)
const bogen = (x, y, a, b, w0, w1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const w = (w0 + (w1 - w0) * i / n) * Math.PI / 180; return [x + Math.cos(w) * a, y + Math.sin(w) * b]; });
const A = {
  G: [bogen(.52, .5, .44, .48, -50, -330), [[.55, .56], [.95, .55], [.93, .86]]], U: [[[.06, .02], [.08, .6], ...bogen(.47, .62, .39, .36, 180, 0), [.88, .0]]], T: [[[.02, .06], [.98, .02]], [[.5, .05], [.52, 1]]],
  S: [[...bogen(.5, .27, .36, .25, -20, -260), ...bogen(.47, .74, .38, .25, -80, 160)]], C: [bogen(.56, .5, .46, .48, -48, -312)], H: [[[.08, .0], [.1, 1]], [[.9, .03], [.88, .98]], [[.08, .52], [.9, .47]]],
  E: [[[.1, .0], [.12, 1]], [[.1, .03], [.86, .0]], [[.12, .5], [.72, .48]], [[.12, .98], [.9, .97]]], I: [[[.5, .0], [.52, 1]]], N: [[[.08, 1], [.08, .02], [.88, .98], [.9, .0]]],
  M: [[[.04, 1], [.12, .02], [.5, .66], [.86, .0], [.98, 1]]], A: [[[.02, 1], [.5, .0], [.97, 1]], [[.2, .64], [.82, .62]]], L: [[[.12, .0], [.12, .98], [.88, .95]]], 1: [[[.12, .34], [.6, .0], [.62, 1]]]
};
const ZEILEN = [['GUTSCHEIN', 150, 138, 205], ['1 MAL NICHT', 455, 118, 215], ['ALLEIN SEIN', 770, 116, 205]]; // Text, y, Breite, Hoehe
const W = 1800, H = 1960, c = createCanvas(W, H), x = c.getContext('2d'); x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, W, H); x.translate(0, 250);
const STRICHE = []; let wo = { x: 0, y: 250 }, bst = -1, zeichen = ''; // nur fuer H.schreiben: jeder Strich in Blattkoordinaten, mit Nummer des Buchstabens (0..27, danach die zwei Leute = -1)
function strich(P, br, f = [38, 88, 190]) { STRICHE.push({ P: P.map(p => [p[0] + wo.x, p[1] + wo.y]), br, bst, zeichen }); // Wachs: viele kurze, koernige Tupfer, die auf dem Papierkorn abreissen
  for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 1.6)); for (let k = 0; k < n; k++) { const u = k / n, px = ax + (bx - ax) * u, py = ay + (by - ay) * u; for (let q = 0; q < 9; q++) { const w = R() * 6.283, r = Math.sqrt(R()) * br / 2; x.fillStyle = `rgba(${f[0] + g(26)},${f[1] + g(26)},${f[2] + g(26)},${.35 + R() * .5})`; x.beginPath(); x.arc(px + Math.cos(w) * r, py + Math.sin(w) * r, .9 + R() * 2.1, 0, 6.283); x.fill(); } } }
}
let n = 0, eins = 0;
for (const [txt, y0, b0, h0] of ZEILEN) {
  const gesamt = [...txt].reduce((a, z) => a + (z === ' ' ? .55 : z === 'I' || z === '1' ? .62 : 1.0) * (b0 + 26), 0); let X = (W - gesamt) / 2 + g(40), i = 0;
  for (const z of txt) { if (z === ' ') { X += b0 * .55 + 14; continue; } if (z === '1') eins++; else n++; bst = n + eins - 1; zeichen = z;
    const sp = txt === '1 MAL NICHT' && i === 4, k = 1 + g(.2), b = b0 * (z === 'I' || z === '1' ? .55 : 1) * k, h = h0 * (1 + g(.22)), Y = y0 + g(34) + (txt === 'GUTSCHEIN' ? i * 3 : 0), w = g(.22), d = .045;
    for (const st of A[z]) { const Q = [], T = st.map(([u, v]) => [sp ? 1 - u : u, v]).map(([u, v]) => { u += g(d); v += g(d); const dx = (u - .5) * b, dy = (v - .5) * h; return [X + b / 2 + dx * Math.cos(w) - dy * Math.sin(w), Y + h / 2 + dx * Math.sin(w) + dy * Math.cos(w)]; });
      for (let j = 0; j + 1 < T.length; j++) for (let q = 0; q < 6; q++) Q.push([T[j][0] + (T[j + 1][0] - T[j][0]) * q / 6 + g(3), T[j][1] + (T[j + 1][1] - T[j][1]) * q / 6 + g(3)]); Q.push(T[T.length - 1]); strich(Q, 29); }
    X += b + 26 + g(12); i++; }
}
if (n !== 27 || eins !== 1) throw new Error('Buchstaben ' + n + ', Einsen ' + eins); if (require.main === module) console.log('Buchstaben', n, 'Einsen', eins);
// darunter zwei Leute auf dem Boden, gross und klein
const kreis = (a, b, r) => bogen(a, b, r, r * (1 + g(.1)), -100, 268, 26).map(p => [p[0] + g(4), p[1] + g(4)]), gesicht = (a, b, r) => { strich(kreis(a, b, r), 15); strich([[a - r * .35, b - r * .2], [a - r * .33, b - r * .08]], 15); strich([[a + r * .35, b - r * .2], [a + r * .36, b - r * .08]], 15); strich(bogen(a, b + r * .12, r * .5, r * .42, 20, 160), 12); };
bst = -1; zeichen = ''; wo = { x: 200, y: 210 }; x.save(); x.translate(200, -40); gesicht(610, 1300, 92); strich([[612, 1392], [618, 1610], [840, 1628], [842, 1590]], 17); strich([[614, 1460], [760, 1540]], 17); for (let i = 0; i < 9; i++) strich([[540 + i * 17, 1222 - Math.sin(i / 8 * 3.14) * 24], [528 + i * 20 + g(8), 1180 - Math.sin(i / 8 * 3.14) * 30]], 10); gesicht(880, 1440, 66); strich([[880, 1506], [880, 1622], [1010, 1636], [1012, 1606]], 16); strich([[880, 1548], [762, 1542]], 16); strich([[330, 1668], [700, 1660], [1120, 1672]], 13); x.restore();
if (require.main === module) fs.writeFileSync(path.join(__dirname, 'zettel.png'), c.toBuffer('image/png'));
module.exports = { STRICHE, W, H, bild: c }; // require zeichnet dasselbe Bild, schreibt aber nichts
