// Bewegte Titelkarte (Sekunde 0 bis 2) in der Kanalschrift Abril Fatface (frei, OFL). x = 2D-Zeichenflaeche der Ueberlagerung wie bei haken()
// titelkarte(x, t, ['ZUM', 'ZELTEN?!'], [0, 2.0], y): Zeile 1 steht schon in Bild 1, jede weitere fliegt abwechselnd von rechts und links herein, am Ende wischt alles nach oben weg
const K = (v) => Math.max(0, Math.min(1, v)), feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(9 * u) * (1 - u * u * u));
export const TITELSCHRIFT = '"Abril Fatface", "Libre Franklin", serif';
export function titelkarte(x, t, zeilen, [a, b], y = 290, { mitte = 540, gross = 140, maxb = 960, farben = ['#ffd21e', '#ffffff'] } = {}) {
  if (t > b || t < a - 0.01) return; const raus = K((t - b + 0.22) / 0.22), w = raus * raus; x.save(); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  zeilen.forEach((z, i) => { const u = i ? feder(K((t - a - 0.1 - 0.16 * (i - 1)) / 0.45)) : 1, seite = i % 2 ? 1 : -1; x.save(); let g = gross; x.font = `400 ${g}px ${TITELSCHRIFT}`; const br = x.measureText(z).width; if (br > maxb) { g *= maxb / br; x.font = `400 ${g}px ${TITELSCHRIFT}`; }
    x.globalAlpha = 1 - w; x.translate(mitte + seite * (1 - u) * 1100, y + i * gross * 1.02 - w * 420 + 5 * Math.sin(t * 5 + i)); x.rotate(-0.045 + 0.012 * Math.sin(t * 3.4 + i)); const s = 1 + 0.07 * Math.exp(-5 * Math.max(0, t - a)) ; x.scale(s, s);
    x.lineWidth = 34; x.strokeStyle = '#14101c'; x.strokeText(z, 0, 0); x.fillStyle = farben[i % farben.length]; x.fillText(z, 0, 0); x.restore(); }); x.restore();
}
