// Folge 14, Teil C: die Strasse vor den Busfenstern. Je Bild und je Bildpunkt gerechnet, darum stimmt die Perspektive aus jeder Kamera.
// draussen(k, { s, v, y0 })  s = gefahrene Meter (Zahl), v = Tempo in m/s (Bewegungsunschaerfe), dunst 0..1. Zuerst im Shot aufrufen, vor allen Figuren.
// Malt nur, wo die Kulisse leer ist (hinter den Scheiben). Bus faehrt nach -x, Fahrbahnmitte y -1.9, Bordstein rechts y 1.75, links y -5.6. Boden z 0.
const path = require('path'), { spawnSync } = require('child_process'), { createCanvas, ImageData } = require('@napi-rs/canvas');
const W = 1920, H = 1080, BW = 3200, BH = 500, PX = 50, B = {};
function laden() { // einmal, synchron (rund .5 s)
  if (B.nah) return B; for (const n of ['fern', 'mitte', 'nah']) {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(__dirname, '..', '..', 'build', 'plates', `e14_band_${n}.png`), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1e8 }), d = r.stdout; if (!d || d.length !== BW * BH * 4) throw new Error('e14_band fehlt: python3 sets/e14_band.py');
    const P = new Float64Array((BW + 1) * BH * 4);
    for (let y = 0; y < BH; y++) for (let i = 0; i < BW; i++) { const a = (y * BW + i) * 4, p = (y * (BW + 1) + i) * 4, al = d[a + 3] / 255; for (let q = 0; q < 3; q++) P[p + 4 + q] = P[p + q] + d[a + q] * al; P[p + 7] = P[p + 3] + al; }
    B[n] = P;
  } return B;
}
// Mittel ueber [u - b/2, u + b/2] Meter in Zeile zu Hoehe z -> out (vormultipliziert)
const O = [0, 0, 0, 0];
function lies(P, u, z, b) {
  const y = BH - 1 - z * PX; O[0] = O[1] = O[2] = O[3] = 0; if (y < 0 || y > BH - 1) return O; const y0 = Math.floor(y), fy = y - y0;
  b = Math.min(BW * .9, Math.max(1, b * PX)); let a = u * PX - b / 2; a -= Math.floor(a / BW) * BW; const e = a + b;
  for (let r = 0; r < 2; r++) { const g = r ? fy : 1 - fy; if (g < .004) continue; const R = Math.min(BH - 1, y0 + r) * (BW + 1) * 4;
    for (let q = 0; q < 4; q++) { const f = v => { const n = Math.floor(v / BW), w = v - n * BW, i = Math.floor(w); return n * P[R + BW * 4 + q] + P[R + i * 4 + q] + (P[R + Math.min(BW, i + 1) * 4 + q] - P[R + i * 4 + q]) * (w - i); }; O[q] += g * (f(e) - f(a)) / b; } }
  return O;
}
const mix = (a, b, t) => a + (b - a) * t, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const HIM = [[-.05, 255, 214, 170], [.06, 255, 205, 160], [.2, 246, 200, 190], [.45, 190, 196, 226], [1, 140, 172, 220]];
function himmel(h, o) { let i = 0; while (i < HIM.length - 2 && h > HIM[i + 1][0]) i++; const a = HIM[i], b = HIM[i + 1], t = cl((h - a[0]) / (b[0] - a[0])); for (let q = 0; q < 3; q++) o[q] = mix(a[q + 1], b[q + 1], t); }
let cv = null;
const EB = [['nah', 3.0, 1, 0], ['mitte', 6.2, 1, 9], ['fern', 13, 1, 0], ['nah', -7.0, -1, 7], ['mitte', -9.4, -1, 25], ['fern', -15, -1, 33]];
function draussen(k, o = {}) {
  const q = k.q3; if (!q || !q.tiefe) return; laden(); q.tiefe(); const K = q.kam, Z = q.z, f = 1 / K[12], s = o.s || 0, mb = Math.abs(o.v || 0) * .011, S = o.schritt || 2, w = W / S, h = H / S;
  if (!cv || cv.width !== w) cv = createCanvas(w, h); const A = new Uint8ClampedArray(w * h * 4), c = [0, 0, 0], grell = o.hell === undefined ? 1 : o.hell, Q = o.quer;
  const leer = j => Z[j] > 400;
  for (let y = 0; y < h; y++) { const Y = y * S + S / 2, vy = (Y - H / 2) * f, zy = Math.min(H - 1, Y | 0) * W;
    for (let x = 0; x < w; x++) { const X = x * S + S / 2, j = zy + (X | 0); let l = 0; for (const d of [0, -1, -W, -W - 1]) if (leer(j + d)) l++; if (!l && !(x && leer(j - 2)) && !leer(Math.min(W * H - 1, j + 1))) continue;
      const vx = (X - W / 2) * f, dx = K[3] * vx + K[6] * vy + K[9], dy = K[4] * vx + K[7] * vy + K[10], dz = K[5] * vx + K[8] * vy + K[11], n = Math.hypot(dx, dy, dz);
      let r = 0, g = 0, b = 0, a = 0; // von vorn nach hinten
      const tb = dz < -1e-4 ? -K[2] / dz : 1e9;
      for (let e = 0; e < 6 && a < .985; e++) { const E = EB[e], t = (E[1] - K[1]) / dy; if (!(t > 0) || t > tb || t > 900) continue; const z = K[2] + t * dz; if (z > 9.9) continue; const wx = K[0] + t * dx; if (Q !== undefined && Math.abs(wx - Q) < (E[1] > 0 ? 4.6 : 4.6)) continue; const fp = t * f * (1 + Math.abs(dx / dy)), v = lies(B[E[0]], wx - s + E[3], z, Math.max(fp, mb)), nb = cl(1 - Math.exp(-t / (o.weit || 190))), m = 1 - a; if (v[3] < .003) continue; himmel(.05, c); r += m * mix(v[0], c[0] * v[3], nb); g += m * mix(v[1], c[1] * v[3], nb); b += m * mix(v[2], c[2] * v[3], nb); a += m * v[3]; }
      if (a < .985) { const m = 1 - a; let R_, G_, B_;
        if (tb < 900) { const wx = K[0] + tb * dx - s, wy = K[1] + tb * dy, fp = tb * f * 2; // Boden: Fahrbahn, Bordstein, Gehweg, Rasen
          const nz = .5 + .5 * Math.sin(wx * 2.1 + Math.sin(wy * 3.3) * 2) * Math.sin(wy * 5.1 + wx * .7), str = Math.max(fp, mb) > .5 ? .5 : nz;
          if (Q !== undefined && Math.abs(wx + s - Q) < 3.9) { R_ = 116 + str * 9; G_ = 116 + str * 9; B_ = 134 + str * 9; } else if (Q !== undefined && wy > -1.9 && wy < 1.7 && Math.abs(wx + s - Q - 5.2) < .22) { R_ = 244; G_ = 238; B_ = 226; }
          else if (wy > 1.75 && wy < 1.95 || wy < -5.6 && wy > -5.8) { R_ = 214; G_ = 200; B_ = 186; } else if (wy > 1.95 && wy < 5.9 || wy < -5.8 && wy > -9) { const p = ((wx / .6) % 1 + 1) % 1 < .06 && mb < .05 ? 18 : 0; R_ = 205 - p + str * 8; G_ = 182 - p + str * 8; B_ = 160 - p + str * 8; } else if (wy >= 5.9 || wy <= -9) { R_ = 130; G_ = 156; B_ = 88; }
          else { R_ = 116 + str * 9; G_ = 116 + str * 9; B_ = 134 + str * 9; const mi = Math.abs(wy + 1.92); if (mi < .08 + fp * .3) { const p = ((wx / 6) % 1 + 1) % 1, on = Math.max(fp, mb) > 3 ? .5 : p < .5 ? 1 : 0, de = Math.min(1, .16 / (.16 + fp * .6)); R_ = mix(R_, 246, on * de); G_ = mix(G_, 238, on * de); B_ = mix(B_, 224, on * de); } }
          const nb = cl(1 - Math.exp(-tb / (o.weit || 190))); himmel(.05, c); R_ = mix(R_, c[0], nb); G_ = mix(G_, c[1], nb); B_ = mix(B_, c[2], nb); }
        else { himmel(dz / n, c); const q2 = Math.sin(dx / n * 7 + s * .002) * Math.sin(dz / n * 31 + dx / n * 3) * .5 + .5, wo = cl((q2 - .55) * 2) * cl(dz / n * 6) * .5; R_ = mix(c[0], 255, wo); G_ = mix(c[1], 236, wo); B_ = mix(c[2], 226, wo); }
        r += m * R_; g += m * G_; b += m * B_; }
      const p = (y * w + x) * 4; A[p] = r * grell; A[p + 1] = g * grell; A[p + 2] = b * grell; A[p + 3] = l === 4 ? 255 : 255 * l / 4; } }
  cv.getContext('2d').putImageData(new ImageData(A, w, h), 0, 0); const x = k.ctx; x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, W, H); x.restore();
}
module.exports = { draussen, laden };
