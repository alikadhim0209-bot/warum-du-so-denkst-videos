// Mehr Bewegung in Ich-Perspektive: zur Tuer rennen und zuknallen, zum Fenster rennen und springen.
import { W, H, clamp, lerp, ease, easeOut, seg, poly } from '../engine.js';
import { bedroomDoor } from './scene.js';
import { SHOTS2, povArm, stars, dim, shakeCtx } from './s2.js';

// Laufwackeln der Kamera
function bob(ctx, t, a) { ctx.translate(Math.sin(t * 7) * 14 * a, Math.abs(Math.sin(t * 14)) * -26 * a); ctx.rotate(Math.sin(t * 7) * 0.012 * a); }

function bedDoor(ctx, t, p) {
  const run = ease(seg(p, 0, 0.42)), push = ease(seg(p, 0.42, 0.6)), close = ease(seg(p, 0.5, 0.68)), slam = p > 0.68 ? 1 - seg(p, 0.68, 0.9) : 0;
  const z = lerp(1.0, 1.5, run) + slam * 0.03;
  ctx.save(); bob(ctx, t, (1 - run) * (p < 0.42 ? 1 : 0));
  ctx.translate(W / 2 + 40, 1010); ctx.scale(z, z); ctx.translate(-W / 2 - 40, -1010);
  bedroomDoor(ctx, t, { open: 1 - close, near: ease(seg(p, 0, 0.62)), arm: 0, shake: slam * 22 });
  ctx.restore();
  // beide Haende druecken die Tuer zu
  if (p > 0.3) {
    const up = easeOut(seg(p, 0.3, 0.48)), fw = push * 60 - slam * 25, back = ease(seg(p, 0.9, 1));
    const y = lerp(H + 500, 1080, up) - fw + back * 700;
    povArm(ctx, 120, H + 260, lerp(300, 420, close), y + 40, 150); povArm(ctx, W - 60, H + 260, lerp(840, 700, close), y, 150);
  }
}

// Fensterwand. a: 0 = weit weg, 1 = direkt davor; open: Fenster hoch; go: hinaus
function windowWall(ctx, t, a, open, go) {
  ctx.save(); ctx.translate(W / 2, 800); const z = lerp(0.5, 1, a) * (1 + go * 2.2); ctx.scale(z, z); ctx.translate(-W / 2, -800 + go * -260);
  ctx.fillStyle = '#232c35'; ctx.fillRect(-1400, -1400, W + 2800, H + 2800);
  poly(ctx, [[-1400, 1560], [W + 1400, 1560], [W + 1400, H + 1400], [-1400, H + 1400]], '#2f2c2b'); poly(ctx, [[-1400, 1560], [W + 1400, 1560], [W + 1400, 1584], [-1400, 1584]], '#141a1f');
  poly(ctx, [[200, 1584], [880, 1584], [1180, 2500], [-100, 2500]], 'rgba(170,190,235,0.22)');
  // Bett links, Regal rechts (nur aus der Ferne zu sehen)
  poly(ctx, [[-900, 1330], [-60, 1330], [-60, 1640], [-900, 1640]], '#2b3d52'); poly(ctx, [[-900, 1330], [-60, 1330], [-60, 1390], [-900, 1390]], '#c8ccd0');
  ctx.fillStyle = '#3a2d22'; ctx.fillRect(1180, 700, 520, 884); ctx.fillStyle = '#1b1612'; for (let i = 0; i < 3; i++) ctx.fillRect(1210, 740 + i * 280, 460, 240);
  const L = 190, R = 890, T = 330, B = 1280;
  ctx.fillStyle = '#0c1422'; ctx.fillRect(L, T, R - L, B - T);
  ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
  stars(ctx, 30, 8, 800);
  for (let i = 0; i < 5; i++) { const x = L + i * 150; poly(ctx, [[x, 900], [x + 70, 830], [x + 140, 900], [x + 140, 1010], [x, 1010]], '#151c28'); ctx.fillStyle = i % 2 ? '#d9b65a' : '#151c28'; ctx.fillRect(x + 50, 930, 30, 36); }
  poly(ctx, [[L, 1010], [R, 1010], [R, B], [L, B]], '#16241d'); poly(ctx, [[L, 1090], [R, 1060], [R, 1120], [L, 1160]], '#22262c');
  ctx.restore();
  ctx.fillStyle = 'rgba(170,190,235,0.14)'; ctx.fillRect(L, lerp((T + B) / 2, T - 380, open), R - L, (B - T) / 2);
  ctx.strokeStyle = '#d8d8d2'; ctx.lineWidth = 26; ctx.strokeRect(L, T, R - L, B - T);
  ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(L, lerp((T + B) / 2, T + 20, open)); ctx.lineTo(R, lerp((T + B) / 2, T + 20, open)); ctx.stroke();
  ctx.fillStyle = '#c9c9c2'; ctx.fillRect(L - 40, B, R - L + 80, 34);
  ctx.restore();
}
// zum Fenster rennen (q 0..1)
function windowRun(ctx, t, q) {
  const turn = 1 - easeOut(clamp(q / 0.22)), a = ease(seg(q, 0.12, 1));
  ctx.save(); ctx.translate(-turn * W * 1.2, 0); bob(ctx, t, q < 0.95 ? 1 : 0);
  windowWall(ctx, t, a, 0, 0); ctx.restore();
  // Arme pumpen beim Rennen
  const s = Math.sin(t * 14);
  povArm(ctx, 60, H + 300, 230 + s * 30, 1720 + s * 130, 130); povArm(ctx, W - 60, H + 300, W - 230 + s * 30, 1720 - s * 130, 130);
  dim(ctx, 0.25);
}
function windowJump(ctx, t, p) {
  const open = ease(seg(p, 0.05, 0.36)), climb = ease(seg(p, 0.36, 0.62)), go = ease(seg(p, 0.55, 1));
  ctx.save(); shakeCtx(ctx, t, p < 0.36 ? 3 : 0); ctx.translate(0, climb * 150 * (1 - go)); windowWall(ctx, t, 1, open, go); ctx.restore();
  if (p < 0.4) { const y = lerp(1330, 760, open); povArm(ctx, 120, H + 200, 330, y, 120); povArm(ctx, W - 120, H + 200, W - 330, y, 120); }
  else if (go < 0.75) {
    // Haende auf dem Fensterbrett, Knie schwingt hoch und drueber
    const dn = go * 900;
    povArm(ctx, 60, H + 200, 250, 1420 + dn, 120); povArm(ctx, W - 60, H + 200, W - 250, 1420 + dn, 120);
    const kn = easeOut(seg(p, 0.4, 0.6)), kx = 560, ky = lerp(H + 300, 1330, kn) + dn;
    ctx.strokeStyle = '#20242c'; ctx.lineWidth = 190; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(kx + 120, H + 300); ctx.lineTo(kx, ky); ctx.stroke();
  }
  dim(ctx, 0.25 + seg(p, 0.9, 1) * 0.75);
}

export const SHOTSV3 = {
  bedDoor: (ctx, t, p) => bedDoor(ctx, t, p),
  roomFight: (ctx, t, p, u, f) => { const q = f.leap ? (t - f.leap - 1.5) / 2.4 : -1; if (q >= 0) windowRun(ctx, t, clamp(q)); else SHOTS2.roomFight(ctx, t, p, u, f); },
  windowJump: (ctx, t, p) => windowJump(ctx, t, p),
};
