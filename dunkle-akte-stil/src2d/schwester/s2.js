// Akt 2: Zimmer, Schrank, zwei Wesen, Fenstersprung. Aufbau wie in der Vorlage.
import { W, H, clamp, lerp, ease, easeOut, seg, mix, rnd, wob, poly, rrect, capsule, path2d } from '../engine.js';
import { C, lenaFront, bedroomDoor } from './scene.js';

// k(flagZeit, t, dauer): 0..1 seit dem Flag
export const k = (f, t, d = 0.5) => (f ? clamp((t - f) / d) : 0);
export function shakeCtx(ctx, t, a) { ctx.translate(Math.sin(t * 83) * a, Math.cos(t * 71) * a); }
export function stars(ctx, n = 40, seed = 0, yMax = 900) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = `rgba(220,230,255,${0.25 + rnd(i + seed) * 0.5})`;
    ctx.beginPath(); ctx.arc(rnd(i * 3 + seed) * W, rnd(i * 7 + seed) * yMax, 1.5 + rnd(i * 5 + seed) * 2, 0, 7); ctx.fill();
  }
}
export function dim(ctx, a) { ctx.fillStyle = `rgba(5,7,11,${a})`; ctx.fillRect(-100, -100, W + 200, H + 200); }
// Figur in Pixeln hinstellen: (x, y) = Fuesse, s = Pixel pro Meter
export function fig(ctx, fn, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.flip ? -1 : 1), -s); fn(ctx, t, o); ctx.restore();
}
// kleine POV-Hand mit Aermel
export function povArm(ctx, x0, y0, x1, y1, w = 130) {
  ctx.strokeStyle = C.hoodie; ctx.lineWidth = w; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, 0.82), lerp(y0, y1, 0.82)); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.translate(x1, y1); ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, w * 0.5, 0, 0, 7); ctx.fill();
  for (let f = 0; f < 4; f++) capsule(ctx, -w * 0.3 + f * w * 0.2, -w * 0.3, -w * 0.36 + f * w * 0.24, -w * 0.95 + Math.abs(f - 1.5) * w * 0.1, w * 0.17, C.kidSkin);
  capsule(ctx, w * 0.36, 0, w * 0.62, -w * 0.4, w * 0.17, C.kidSkin);
  ctx.restore();
}

function roomBase(ctx) {
  ctx.fillStyle = '#232c35'; ctx.fillRect(-60, -60, W + 120, H + 120);
  poly(ctx, [[-60, 1480], [W + 60, 1480], [W + 60, H + 60], [-60, H + 60]], '#2f2c2b');
  poly(ctx, [[-60, 1480], [W + 60, 1480], [W + 60, 1500], [-60, 1500]], '#141a1f');
}
function slatDoor(ctx, x0, x1, y0, y1, open, hingeLeft, col = '#4a3b2c') {
  // Lamellentuer; open 0..1 schwingt zum Betrachter
  const a = open * 1.2, wd = (x1 - x0) * Math.cos(a), dy = (y1 - y0) * Math.sin(a) * 0.22;
  const hx = hingeLeft ? x0 : x1, fx = hingeLeft ? x0 + wd : x1 - wd;
  const P = (u, v) => [lerp(hx, fx, u), lerp(lerp(y0, y1, v), lerp(y0 - dy * 0.5, y1 + dy * 0.5, v), u)];
  poly(ctx, [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], mix(col, '#2a2119', open * 0.7));
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 7;
  for (let i = 1; i < 26; i++) { const v = 0.05 + i * 0.035; if (v > 0.95) break; ctx.beginPath(); ctx.moveTo(...P(0.1, v)); ctx.lineTo(...P(0.9, v)); ctx.stroke(); }
  ctx.lineWidth = 5; path2d(ctx, [P(0.06, 0.03), P(0.94, 0.03), P(0.94, 0.97), P(0.06, 0.97)]); ctx.stroke();
}
// Schrank von aussen. o: {open, lena:{neck,mouth}, hand}
function closet(ctx, t, o) {
  roomBase(ctx);
  ctx.fillStyle = '#10151a'; ctx.fillRect(820, 560, 190, 250);
  ctx.fillStyle = '#39505c'; ctx.beginPath(); ctx.arc(915, 685, 58, 0, 7); ctx.fill();
  const L = 190, R = 800, T = 360, B = 1480, M = (L + R) / 2;
  ctx.fillStyle = '#5a5347'; ctx.fillRect(L - 30, T - 30, R - L + 60, B - T + 30);
  ctx.fillStyle = '#06080a'; ctx.fillRect(L, T, R - L, B - T);
  if (o.open > 0.03 && o.lena) {
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
    // Maentel
    for (let i = 0; i < 5; i++) poly(ctx, [[L + 40 + i * 120, T + 40], [L + 150 + i * 120, T + 40], [L + 170 + i * 120, T + 620], [L + 20 + i * 120, T + 620]], ['#141c22', '#1b1418', '#121a16', '#1a1a20', '#15181c'][i]);
    fig(ctx, lenaFront, 430, B + 20, 600, t, o.lena);
    if (o.hand) { // winkende Hand
      const hx = 560 + Math.sin(t * 5) * 12, hy = 980 + Math.sin(t * 5) * 18;
      capsule(ctx, 480, 1010, hx, hy, 34, C.vest); ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(hx + 22, hy - 8, 24, 30, 0.3, 0, 7); ctx.fill();
    }
    dim(ctx, 0.45); ctx.restore();
  }
  slatDoor(ctx, L, M, T, B, o.open, true);
  slatDoor(ctx, M, R, T, B, (o.openR || 0), false);
  poly(ctx, [[-60, 1560], [330, 1530], [520, 1700], [-60, 1840]], 'rgba(170,190,235,0.35)');
}
// Blick aus dem Schrank durch die Lamellen
function slats(ctx, t, o) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(0.82, 0.82); ctx.translate(-W / 2, -H / 2 + 60);
  bedroomDoor(ctx, t, { open: 0, arm: 0, shake: o.shake || 0 }); ctx.restore();
  ctx.fillStyle = '#07090b';
  for (let y = -40; y < H; y += 128) ctx.fillRect(0, y, W, 86);
  ctx.fillStyle = '#0b0e11'; ctx.fillRect(0, 0, 90, H); ctx.fillRect(W - 90, 0, 90, H);
  if (o.hand) { ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(W - 40, 1180, 120, 70, -0.3, 0, 7); ctx.fill(); for (let f = 0; f < 4; f++) capsule(ctx, W - 130, 1130 + f * 34, W - 300 + f * 12, 1100 + f * 40, 26, C.skin); }
}
// Lena im Schrank, Lichtstreifen der Lamellen. o:{neck, mouth}
function closetLena(ctx, t, o) {
  ctx.fillStyle = '#0a0d10'; ctx.fillRect(0, 0, W, H);
  const up = o.neck * 600;
  ctx.save(); ctx.translate(0, up);
  for (let i = 0; i < 6; i++) poly(ctx, [[-80 + i * 220, -900], [150 + i * 220, -900], [210 + i * 220, 420 - (i % 2) * 90], [-120 + i * 220, 420 - (i % 2) * 90]], ['#151d24', '#1c1519', '#131c18', '#1b1b22', '#16191d', '#1a1416'][i]);
  fig(ctx, lenaFront, W / 2 + wob(t, 2) * 4, 1980, 1050, t, o);
  ctx.restore();
  // Streifen: dunkle Baender, dazwischen faellt Licht
  for (let y = -60; y < H; y += 150) { ctx.fillStyle = 'rgba(5,7,10,0.62)'; ctx.fillRect(0, y, W, 96); }
  dim(ctx, 0.12);
}
// Lena ganz nah: "Pst."
function lenaPsst(ctx, t, o) {
  ctx.fillStyle = '#0b0e11'; ctx.fillRect(0, 0, W, H);
  fig(ctx, lenaFront, W / 2, 3500, 1750, t, { neck: 0, mouth: 0 });
  // Finger vor den Lippen
  const y = lerp(2100, 0, easeOut(o.up));
  capsule(ctx, 640, 1500 + y, 560, 1010 + y, 150, C.vest);
  ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(556, 940 + y, 86, 100, 0, 0, 7); ctx.fill();
  capsule(ctx, 548, 900 + y, 540, 700 + y, 46, C.skin);
  dim(ctx, 0.3 + o.fade * 0.7);
}
// Du haeltst die Schranktueren zu. o:{eyes, fingers, shake}
function holdCloset(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, o.shake * 22);
  const bulge = o.shake * Math.abs(Math.sin(t * 23)) * 26;
  ctx.fillStyle = '#3d3024'; ctx.fillRect(-60, -60, W + 120, H + 120);
  for (let y = 60; y < H; y += 92) {
    ctx.fillStyle = '#050607'; ctx.fillRect(70, y, W / 2 - 96 + bulge * 0.3, 30); ctx.fillRect(W / 2 + 26, y, W / 2 - 96, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(70, y + 30, W - 140, 6);
  }
  ctx.fillStyle = '#0a0806'; ctx.fillRect(W / 2 - 10 - bulge * 0.5, -60, 20 + bulge, H + 120);
  if (o.eyes > 0) { ctx.fillStyle = `rgba(255,240,230,${o.eyes})`; ctx.beginPath(); ctx.arc(455, 535, 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(640, 535, 9, 0, 7); ctx.fill(); }
  if (o.fingers > 0) {
    const e = easeOut(o.fingers);
    for (let i = 0; i < 4; i++) { const x = 650 + i * 62, y = 628 + (i % 2) * 92; capsule(ctx, x, y + 16, x + 10 * Math.sin(t * 3 + i), y + 16 + e * (150 + i * 30), 20, C.skin); }
    for (let i = 0; i < 3; i++) { const x = 250 + i * 70, y = 904; capsule(ctx, x, y + 16, x - 8, y + 16 + e * (130 + i * 34), 20, C.skin); }
  }
  povArm(ctx, 60, H + 200, 330, 1050 - bulge); povArm(ctx, W - 60, H + 200, W - 330, 1050 - bulge * 0.4);
  ctx.restore(); dim(ctx, 0.28);
}
// Von unten: sie klettert heraus, zu gross fuer das Zimmer
function climbOut(ctx, t, p) {
  ctx.fillStyle = '#1a222a'; ctx.fillRect(0, 0, W, H);
  poly(ctx, [[0, 0], [W, 0], [860, 420], [220, 420]], '#141a20'); stars(ctx, 14, 3, 380);
  poly(ctx, [[220, 420], [860, 420], [800, H], [280, H]], '#06080a');
  poly(ctx, [[60, 300], [240, 420], [290, H], [-80, H]], '#3a2d22'); poly(ctx, [[W - 60, 300], [840, 420], [790, H], [W + 80, H]], '#33271d');
  const s = lerp(620, 1500, ease(p));
  fig(ctx, lenaFront, W / 2 + Math.sin(t * 2.2) * 20, lerp(1750, 2900, ease(p)), s, t, { neck: 1, mouth: 1 });
  povArm(ctx, 140, H + 160, 250, 1700, 110);
  dim(ctx, 0.3);
}
// Zimmer vom Fenster aus: sie kommt naeher, die zweite kommt durch die Tuer, dann springen sie
function roomFight(ctx, t, p, u, f) {
  const leap = k(f.leap, t, 0.45), stare = k(f.stare, t, 0.4), sec = k(f.second, t, 0.7);
  ctx.save(); shakeCtx(ctx, t, leap * 16 + (f.second && t - f.second < 0.4 ? 14 : 0));
  roomBase(ctx); stars(ctx, 10, 5, 300);
  // Tuer links hinten, Bett rechts
  ctx.fillStyle = '#6a6456'; ctx.fillRect(96, 640, 300, 840); ctx.fillStyle = sec ? '#07090b' : '#5b4735'; ctx.fillRect(120, 664, 252, 816);
  if (sec) poly(ctx, [[120, 664], [40, 620], [40, 1560], [120, 1480]], '#3d2f24');
  poly(ctx, [[700, 1250], [W + 40, 1230], [W + 40, 1560], [700, 1520]], '#2b3d52'); poly(ctx, [[700, 1250], [W + 40, 1230], [W + 40, 1290], [700, 1310]], '#c8ccd0');
  poly(ctx, [[-60, 1640], [380, 1570], [600, 1720], [-60, 1900]], 'rgba(170,190,235,0.4)');
  const s1 = lerp(470, 600, ease(seg(p, 0, 0.5)));
  const x1 = lerp(lerp(620, 760, ease(clamp(sec))), 600, leap), x2 = lerp(lerp(-200, 300, easeOut(sec)), 460, leap);
  if (sec) fig(ctx, lenaFront, x2, 1650, 600, t, { neck: 1, mouth: 1, run: leap || (sec < 1 ? 1 : 0), tilt: -stare * 0.35, rot: 0.04 + stare * 0.06 + leap * 0.5 });
  fig(ctx, lenaFront, x1, 1640 + (s1 - 520) * 0.3, s1, t, { neck: 1, mouth: 1, run: leap || (p < 0.25 ? 1 : 0), tilt: stare * 0.35, rot: -stare * 0.06 - leap * 0.5 });
  if (leap > 0.6) for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 3 ? '#0f0f12' : '#6e1016'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(430 + rnd(i + Math.floor(t * 14)) * 200 - 100, 700 + rnd(i * 3 + Math.floor(t * 14)) * 700); ctx.lineTo(430 + rnd(i * 5 + Math.floor(t * 14)) * 300 - 150, 700 + rnd(i * 7 + Math.floor(t * 14)) * 700); ctx.stroke(); }
  ctx.restore(); dim(ctx, 0.3);
}
// Fenster: aufreissen und springen
function windowJump(ctx, t, p) {
  const open = ease(seg(p, 0.15, 0.5)), go = ease(seg(p, 0.55, 1));
  ctx.save(); ctx.translate(W / 2, 800); const z = 1 + go * 2.2; ctx.scale(z, z); ctx.translate(-W / 2, -800 + go * -260);
  ctx.fillStyle = '#232c35'; ctx.fillRect(-900, -900, W + 1800, H + 1800);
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
  ctx.restore();
  if (go < 0.5) { povArm(ctx, 120, H + 200, 330, lerp(1400, 1000, open), 120); povArm(ctx, W - 120, H + 200, W - 330, lerp(1400, 1000, open), 120); }
  dim(ctx, 0.25 + seg(p, 0.92, 1) * 0.75);
}
// Gelandet: Blick auf die eigenen Beine im Gras
export function legsGrass(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, (o.crack || 0) * 18);
  ctx.fillStyle = '#17261e'; ctx.fillRect(-60, -60, W + 120, H + 120);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = '#1f3327'; ctx.beginPath(); ctx.arc(120 + i * 230, 360 + (i % 2) * 40, 170, 0, 7); ctx.fill(); }
  for (let i = 0; i < 12; i++) { ctx.fillStyle = '#a33'; ctx.beginPath(); ctx.arc(rnd(i) * W, 260 + rnd(i + 4) * 240, 7, 0, 7); ctx.fill(); }
  for (let i = 0; i < 60; i++) { ctx.strokeStyle = 'rgba(60,95,70,0.6)'; ctx.lineWidth = 4; const x = rnd(i * 2) * W, y = 520 + rnd(i * 3) * 1400; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 26); ctx.stroke(); }
  // Beine: links gerade, rechts falsch abgeknickt
  ctx.strokeStyle = '#20242c'; ctx.lineWidth = 150; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(400, H + 80); ctx.lineTo(420, 1100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, H + 80); ctx.lineTo(690, 1400); ctx.lineTo(820, 1120); ctx.stroke();
  ctx.fillStyle = '#d8d8d8'; ctx.beginPath(); ctx.ellipse(424, 1040, 70, 110, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(850, 1070, 70, 110, 0.9, 0, 7); ctx.fill();
  if (o.hands) { povArm(ctx, 40, H + 100, 250, 1500 + Math.sin(t * 9) * 12, 110); povArm(ctx, W - 40, H + 100, W - 200, 1560 - Math.sin(t * 9) * 12, 110); }
  ctx.restore(); dim(ctx, 0.3);
}

export const SHOTS2 = {
  bedKnock: (ctx, t, p, u) => { const kn = Math.max(0, Math.sin(u * 5.5)) ** 6; bedroomDoor(ctx, t, { open: 0, arm: 0, shake: kn * 9 }); ctx.fillStyle = '#050607'; ctx.fillRect(430, 1488, 110, 14); ctx.fillRect(620, 1488, 110, 14); },
  closetOpen: (ctx, t, p, u, f) => closet(ctx, t, { open: ease(seg(u, 0.1, 1.4)) * 0.75, lena: { neck: 0, mouth: 0 }, hand: !!f.hand }),
  lenaPsst: (ctx, t, p, u, f) => lenaPsst(ctx, t, { up: k(f.psst, t, 0.4), fade: k(f.inside, t, 0.9) }),
  slats: (ctx, t, p, u, f) => slats(ctx, t, { shake: f.quiet ? 0 : 3 + Math.max(0, Math.sin(u * 7)) * 5, hand: true }),
  closetLena: (ctx, t, p, u, f) => closetLena(ctx, t, { neck: ease(k(f.neck, t, 2.6)), mouth: ease(k(f.mouth, t, 1.4)) }),
  burstOut: (ctx, t, p) => { ctx.save(); shakeCtx(ctx, t, 16 * (1 - p)); closet(ctx, t, { open: 1 - ease(seg(p, 0.35, 0.85)), openR: (1 - ease(seg(p, 0.35, 0.85))) * 0.8, lena: { neck: 1, mouth: 1 } }); ctx.restore(); },
  holdCloset: (ctx, t, p, u, f) => holdCloset(ctx, t, { eyes: k(f.eyes, t, 0.3), fingers: k(f.fingers, t, 0.9), shake: f.strong ? 1 : f.jump ? 0.55 : f.fingers ? 0.15 : 0.04 }),
  climbOut: (ctx, t, p) => climbOut(ctx, t, p),
  roomFight: roomFight,
  windowJump: (ctx, t, p) => windowJump(ctx, t, p),
  legsGrass: (ctx, t, p, u, f) => legsGrass(ctx, t, { crack: f.crack ? 1 - k(f.crack, t, 0.5) : 0, hands: !!f.no }),
};
