// Wasserzeichen auf Dingen in der Szene (Regel: marke/LIES.md). const MK = require('./_marke')
//   MK.dunkel / MK.hell    Bild (nach dem Laden)      MK.deckung(u, v, d)  Deckkraft 0..1 der dunklen Fassung, u v 0..1 ueber den Schriftkasten, d = Punktgroesse in u
const path = require('path'), { loadImage, createCanvas } = require('@napi-rs/canvas'), KA = [40, 50, 730, 296], M = { kasten: KA, dunkel: null, hell: null }; let A = null;
const lade = async n => { M[n] = await loadImage(path.join(__dirname, '../../marke/ali-clips-' + n + '.png')); if (n === 'dunkel') { const c = createCanvas(KA[2], KA[3]), x = c.getContext('2d'); x.drawImage(M[n], -KA[0], -KA[1]); const d = x.getImageData(0, 0, KA[2], KA[3]).data; A = new Uint8Array(KA[2] * KA[3]); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3]; } };
lade('dunkel'); lade('hell');
M.deckung = (u, v, d) => { if (!A) return 0; const n = 4; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = Math.floor((u + d * ((i + .5) / n - .5)) * KA[2]), y = Math.floor((v * KA[3]) + d * KA[2] * ((j + .5) / n - .5)); if (x >= 0 && y >= 0 && x < KA[2] && y < KA[3]) s += A[y * KA[2] + x]; } return s / (255 * n * n); };
module.exports = M;
