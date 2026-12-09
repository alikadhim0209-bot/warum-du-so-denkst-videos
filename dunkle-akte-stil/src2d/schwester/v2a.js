// Ueberarbeitung Akt 2 (Ende) bis Akt 4: Garten, Haus, Strasse, Streifenwagen, unter dem Auto.
// Nah an der Vorlage: sichtbare Verletzung (Bein), Blut, Figuren mit Gelenk-Rig.
import { W, H, clamp, lerp, ease, easeOut, seg, rnd, poly, rrect, capsule } from '../engine.js';
import { C } from './scene.js';
import { k, shakeCtx, stars, dim, povArm } from './s2.js';
import { figure, crawl, monsterHead, POSE, LOOK, dk } from './rig.js';

// ---------- Bausteine ----------
export function sky(ctx, a = '#070b18', b = '#16203a', y1 = 1100) { const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400); }
export function glow(ctx, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
export function man(ctx, x, y, s, P, L, flip, rot) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * (flip ? -1 : 1), -s); figure(ctx, P, L); ctx.restore(); }
export function crawler(ctx, x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s, -s); crawl(ctx, t, o); ctx.restore(); }
export function shadow(ctx, x, y, w, a = 0.45) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, 7); ctx.fill(); }
export function bush(ctx, x, y, r, c = '#1b2c22', fl = 0) { for (let i = 0; i < 6; i++) { ctx.fillStyle = dk(c, i % 2 ? 0.12 : 0); ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.05) * r * 0.5, y - Math.abs(Math.sin(i * 1.05)) * r * 0.45, r * 0.62, 0, 7); ctx.fill(); } if (fl) for (let i = 0; i < 7; i++) { ctx.fillStyle = '#b9545c'; ctx.beginPath(); ctx.arc(x + (rnd(i + x) - 0.5) * r * 1.5, y - rnd(i * 3 + x) * r * 0.8, r * 0.055, 0, 7); ctx.fill(); } }
export function tree(ctx, x, y, s, c = '#18261e') { ctx.fillStyle = '#15110e'; ctx.fillRect(x - 0.12 * s, y - 2.6 * s, 0.24 * s, 2.6 * s); bush(ctx, x, y - 2.9 * s, 1.5 * s, c); bush(ctx, x + 0.6 * s, y - 3.7 * s, 1.1 * s, c); }
export function grass(ctx, x0, x1, y0, y1, n, seed = 0, c = 'rgba(70,105,80,0.55)') { ctx.strokeStyle = c; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd(i * 2 + seed)), y = lerp(y0, y1, rnd(i * 3 + seed)), q = (y - y0) / (y1 - y0 || 1), l = 10 + q * 26; ctx.lineWidth = 2 + q * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd(i) - 0.5) * l * 0.6, y - l); ctx.stroke(); } }
export function pool(ctx, x, y, rx, ry, col = '#5d0a0f') { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + rx * 0.7, y + ry * 0.3, rx * 0.5, ry * 0.6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - rx * 0.8, y - ry * 0.1, rx * 0.4, ry * 0.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,120,120,0.12)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.2, y - ry * 0.25, rx * 0.4, ry * 0.25, 0, 0, 7); ctx.fill(); }
export function splat(ctx, x, y, r, seed = 0, col = '#7c0d12') { ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); for (let i = 0; i < 9; i++) { const a = rnd(i + seed) * 6.3, d = r * (1.1 + rnd(i * 3 + seed) * 1.8), rr = r * (0.12 + rnd(i * 5 + seed) * 0.3); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, rr, 0, 7); ctx.fill(); } for (let i = 0; i < 3; i++) { ctx.lineWidth = r * 0.22; const dx = (rnd(i * 7 + seed) - 0.5) * r * 1.4; ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx, y + r * (1.5 + rnd(i * 9 + seed) * 2.5)); ctx.stroke(); } }
export function flashAt(ctx, x, y, r) { glow(ctx, x, y, r * 3, '255,225,150', 0.6); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, d = i % 2 ? r : r * 0.4; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.fill(); }
// Perspektive: Boden-Koordinaten (x seitlich, z Tiefe in Metern) -> Bildschirm
export const ground = (hz, camH, F) => (x, z) => ({ x: W / 2 + x * F / z, y: hz + camH * F / z, s: F / z });
export const beat = (t, f, d = 0.12) => (f && t - f >= 0 && t - f < d ? 1 - (t - f) / d : 0);
const blink = (t, hz = 3) => Math.floor(t * hz) % 2;

// Deine Beine in Ich-Perspektive: links gerade, rechts gebrochen, Blut am Knie (wie in der Vorlage)
export function povLegs(ctx, t, o = {}) {
  const b = o.blood == null ? 1 : o.blood, j = Math.sin(t * 9) * 2.5 * (o.shiver == null ? 1 : o.shiver);
  ctx.save(); ctx.translate(o.x || 0, (o.y || 0) + j);
  const jean = '#2b3240', jd = '#1e232e';
  poly(ctx, [[230, H + 80], [520, H + 80], [492, 1400], [372, 1400]], jean); poly(ctx, [[372, 1400], [492, 1400], [476, 1215], [392, 1215]], jd);
  poly(ctx, [[440, H + 80], [520, H + 80], [492, 1400], [460, 1400]], dk('#2b3240', 0.18));
  ctx.fillStyle = '#d9dad6'; rrect(ctx, 384, 1085, 100, 150, 38); ctx.fill(); ctx.fillStyle = '#aeb0ad'; rrect(ctx, 384, 1195, 100, 40, 14); ctx.fill();
  // rechtes Bein: Oberschenkel, dann am Knie falsch zur Seite geknickt
  poly(ctx, [[610, H + 80], [900, H + 80], [800, 1440], [662, 1440]], jean); poly(ctx, [[760, H + 80], [900, H + 80], [800, 1440], [760, 1440]], dk('#2b3240', 0.18));
  poly(ctx, [[690, 1395], [760, 1490], [980, 1385], [955, 1300]], jd);
  ctx.save(); ctx.translate(1000, 1335); ctx.rotate(-0.42); ctx.fillStyle = '#d9dad6'; rrect(ctx, -30, -52, 150, 100, 38); ctx.fill(); ctx.fillStyle = '#aeb0ad'; rrect(ctx, 80, -52, 40, 100, 14); ctx.fill(); ctx.restore();
  if (b > 0) {
    ctx.globalAlpha = clamp(b * 2);
    pool(ctx, 760, 1500, 120 * b, 40 * b, '#4c080c');
    splat(ctx, 728, 1432, 62 * (0.6 + 0.4 * b), 3, '#8f1016'); ctx.fillStyle = '#b3181f'; ctx.beginPath(); ctx.ellipse(718, 1420, 34, 26, 0.4, 0, 7); ctx.fill();
    poly(ctx, [[706, 1432], [742, 1378], [756, 1392]], '#e9e3d2'); // Knochensplitter
    ctx.strokeStyle = '#7c0d12'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(700, 1470); ctx.lineTo(690, 1470 + 190 * b); ctx.stroke(); ctx.beginPath(); ctx.moveTo(770, 1480); ctx.lineTo(786, 1480 + 120 * b); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// Handy mit Notruf in der rechten Hand
function phone(ctx, t, o) {
  const y = (o.y || 0) + Math.sin(t * 2.1) * 8;
  ctx.save(); ctx.translate(790 + (o.x || 0), 1560 + y); ctx.rotate(-0.16 + (o.rot || 0));
  ctx.strokeStyle = C.hoodie; ctx.lineWidth = 150; ctx.beginPath(); ctx.moveTo(120, 520); ctx.lineTo(60, 250); ctx.stroke();
  ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(40, 150, 150, 130, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#0a0c12'; rrect(ctx, -150, -300, 300, 560, 40); ctx.fill(); ctx.fillStyle = '#101a33'; rrect(ctx, -134, -282, 268, 524, 28); ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#9fb0d0'; ctx.font = '700 24px "Space Mono"'; ctx.fillText('NOTRUF', 0, -200);
  ctx.fillStyle = '#fff'; ctx.font = '400 120px "Anton"'; ctx.fillText('911', 0, -70);
  ctx.fillStyle = '#7fe0a0'; ctx.font = '700 28px "Space Mono"';
  const c = o.call || 0; ctx.fillText(c > 0 ? `00:${String(Math.floor(c) % 60).padStart(2, '0')}` : 'wählt' + '.'.repeat(1 + Math.floor(t * 2) % 3), 0, 0);
  ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(0, 150, 46, 0, 7); ctx.fill(); ctx.textAlign = 'left';
  for (let i = 0; i < 4; i++) capsule(ctx, 150, -120 + i * 74, 196, -110 + i * 74, 54, C.kidSkin);
  capsule(ctx, -150, 60, -190, -40, 58, C.kidSkin);
  ctx.restore();
}

// ---------- Garten: gelandet ----------
function yard(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, (o.crack || 0) * 20);
  ctx.fillStyle = '#39414e'; ctx.fillRect(-60, -60, W + 120, 560);                     // Hauswand
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3; for (let y = 20; y < 500; y += 46) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(W + 60, y); ctx.stroke(); }
  ctx.fillStyle = '#10151f'; ctx.fillRect(330, -60, 430, 330); ctx.strokeStyle = '#c9ccd0'; ctx.lineWidth = 18; ctx.strokeRect(330, -60, 430, 330); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(545, -60); ctx.lineTo(545, 270); ctx.moveTo(330, 110); ctx.lineTo(760, 110); ctx.stroke();
  ctx.fillStyle = '#1a2030'; ctx.fillRect(210, -60, 100, 340); ctx.fillRect(780, -60, 100, 340);
  ctx.fillStyle = '#2b2622'; ctx.fillRect(-60, 500, W + 120, 150);                     // Beet
  for (let i = 0; i < 4; i++) bush(ctx, 90 + i * 300, 590, 150, '#22382b', 1);
  const g = ctx.createLinearGradient(0, 640, 0, H); g.addColorStop(0, '#1c2e23'); g.addColorStop(1, '#101a14'); ctx.fillStyle = g; ctx.fillRect(-60, 640, W + 120, H);
  grass(ctx, -40, W + 40, 680, H, 140, 5);
  poly(ctx, [[330, 1050], [760, 1050], [1000, H + 60], [80, H + 60]], '#565b63'); poly(ctx, [[330, 1050], [760, 1050], [775, 1090], [315, 1090]], '#474c54');
  povLegs(ctx, t, { blood: o.blood, shiver: 1 });
  if (o.hands) { povArm(ctx, 20, H + 100, 190, 1560 + Math.sin(t * 9) * 12, 110); povArm(ctx, W - 20, H + 100, W - 120, 1620 - Math.sin(t * 9) * 12, 110); }
  ctx.restore(); dim(ctx, 0.22);
}

// ---------- Haus von vorn ----------
function win(ctx, x, y, w, h, lit, sh = 1) {
  ctx.fillStyle = lit ? '#d9bf7a' : '#141b29'; ctx.fillRect(x, y, w, h); if (lit) glow(ctx, x + w / 2, y + h / 2, w, '230,200,120', 0.25);
  ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 9; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  if (sh) { ctx.fillStyle = '#161c2a'; ctx.fillRect(x - 40, y - 6, 32, h + 12); ctx.fillRect(x + w + 8, y - 6, 32, h + 12); }
}
function house(ctx, t, o) {
  sky(ctx, '#060a17', '#131c33', 900); stars(ctx, 45, 21, 620);
  for (let i = 0; i < 3; i++) tree(ctx, [-20, 1010, 1100][i], 1130, [70, 60, 80][i], '#121d18');
  poly(ctx, [[40, 520], [560, 330], [1060, 520]], '#1c2230'); poly(ctx, [[20, 520], [1080, 520], [1080, 552], [20, 552]], '#2a3142');
  ctx.fillStyle = '#4a5364'; ctx.fillRect(70, 552, 960, 640);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; for (let y = 580; y < 1190; y += 34) { ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(1030, y); ctx.stroke(); }
  // oben: dein Zimmer (links), Fenster mit kaempfenden Schatten
  win(ctx, 190, 610, 200, 190, true);
  if (o.fight) { ctx.save(); ctx.beginPath(); ctx.rect(194, 614, 192, 182); ctx.clip(); for (let i = 0; i < 2; i++) { const x = 250 + i * 80 + Math.sin(t * 9 + i * 2) * 26; man(ctx, x, 830, 150, { ...POSE.walk(t * 11 + i * 2, 'f', 1.5), t, burn: 1, neck: 1, mouth: 1 }, LOOK.lena); } ctx.restore(); }
  win(ctx, 700, 610, 200, 190, false);
  // Vordach
  poly(ctx, [[300, 850], [800, 850], [840, 905], [260, 905]], '#232a3a'); ctx.fillStyle = '#d5d8dc'; ctx.fillRect(292, 905, 22, 290); ctx.fillRect(786, 905, 22, 290);
  win(ctx, 110, 950, 150, 180, false); win(ctx, 850, 950, 150, 180, false);
  // Tuer
  const b = o.burst || 0;
  ctx.fillStyle = b ? '#e3c684' : '#3a2a20'; ctx.fillRect(470, 930, 160, 262); if (b) { glow(ctx, 550, 1060, 380, '235,200,120', 0.35 * b); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#a98f58'; ctx.fillRect(480, 1180 - i * 40, 140 - i * 16, 8); } }
  else { ctx.fillStyle = '#2c2019'; ctx.fillRect(486, 946, 128, 100); ctx.fillRect(486, 1062, 128, 114); ctx.fillStyle = '#c9a94a'; ctx.beginPath(); ctx.arc(610, 1066, 7, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#d5d8dc'; ctx.lineWidth = 12; ctx.strokeRect(470, 930, 160, 262);
  ctx.fillStyle = '#f4dc9a'; ctx.beginPath(); ctx.arc(676, 990, 11, 0, 7); ctx.fill(); glow(ctx, 676, 990, 170, '244,220,154', 0.35);
  if (b) { // Tuerblatt fliegt weg, Splitter
    const e = easeOut(b); ctx.save(); ctx.translate(lerp(550, 210, e), lerp(1060, 1290, e)); ctx.rotate(e * 2.2); ctx.fillStyle = '#3a2a20'; ctx.fillRect(-80, -131, 160, 262); ctx.restore();
    for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.3, d = e * (150 + rnd(i * 3) * 420); ctx.save(); ctx.translate(550 + Math.cos(a) * d, 1060 + Math.sin(a) * d * 0.7 + e * e * 160); ctx.rotate(a + e * 5); ctx.fillStyle = '#5a4030'; ctx.fillRect(-18, -5, 36, 10); ctx.restore(); }
  }
  ctx.fillStyle = '#6a6f78'; ctx.fillRect(430, 1192, 240, 26); ctx.fillStyle = '#5a5f68'; ctx.fillRect(410, 1218, 280, 28);
  // Garten
  const g = ctx.createLinearGradient(0, 1240, 0, H); g.addColorStop(0, '#16261d'); g.addColorStop(1, '#0d1611'); ctx.fillStyle = g; ctx.fillRect(-60, 1240, W + 120, H);
  for (const x of [130, 300, 800, 960]) bush(ctx, x, 1262, 80, '#1d3025', 1);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#c3c6ca'; ctx.fillRect(860 + i * 30, 1180, 14, 80); } ctx.fillRect(850, 1200, 290, 10);
  poly(ctx, [[440, 1246], [660, 1246], [900, H + 60], [200, H + 60]], '#4c5159'); grass(ctx, -40, W + 40, 1280, H, 90, 9);
}
// zwei Wesen, an der Huefte verwachsen
export function fused(ctx, x, y, s, t, o = {}) {
  const ph = t * (o.speed || 13), run = o.run == null ? 1 : o.run;
  for (const sd of [-1, 1]) {
    const P = run ? POSE.walk(ph + (sd > 0 ? 1.6 : 0), 'f', 1.6) : POSE.stand(t, 'f');
    ctx.save(); ctx.translate(x + sd * 0.16 * s, y); ctx.rotate(sd * (0.2 + Math.sin(ph * 0.5 + sd) * 0.05)); ctx.scale(s, -s);
    figure(ctx, { ...P, t: t + sd, neck: 1, mouth: 1, blood: o.blood, rawHands: true, hands: sd < 0 ? [[-0.8, 0.9 + Math.cos(ph) * 0.2], [0.34, 0.42]] : [[-0.34, 0.42], [0.8, 0.9 - Math.cos(ph) * 0.2]] }, LOOK.lena); ctx.restore();
  }
}
function houseUp(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, (o.burst && o.burst < 1 ? 14 : 0) + (o.m || 0) * 6);
  house(ctx, t, o);
  if (o.m != null && o.burst) { const m = o.m, s = lerp(150, 760, m * m), y = lerp(1215, 1880, m); shadow(ctx, 550, y, s * 0.5); fused(ctx, 550 + Math.sin(t * 6) * 20 * m, y, s, t, {}); }
  povLegs(ctx, t, { x: -330, y: 110 });
  if (o.phone) phone(ctx, t, { call: o.call, y: (1 - o.phone) * 700 + (o.drop || 0) * 900, rot: (o.drop || 0) * 1.4, x: (o.drop || 0) * 120 });
  ctx.restore(); dim(ctx, 0.2);
}

// ---------- Strasse, Polizei ----------
function houseFar(ctx, x, y, s, seed) {
  ctx.fillStyle = '#2c3444'; ctx.fillRect(x - 3 * s, y - 3.2 * s, 6 * s, 3.2 * s); poly(ctx, [[x - 3.3 * s, y - 3.2 * s], [x, y - 5 * s], [x + 3.3 * s, y - 3.2 * s]], '#1a2030');
  for (let i = 0; i < 3; i++) { const lit = rnd(seed + i) > 0.45; ctx.fillStyle = lit ? '#d9bf7a' : '#151b28'; ctx.fillRect(x - 2.3 * s + i * 1.8 * s, y - 2.5 * s, 1.0 * s, 1.2 * s); if (lit) glow(ctx, x - 1.8 * s + i * 1.8 * s, y - 1.9 * s, 2 * s, '230,200,120', 0.18); }
  ctx.fillStyle = '#231a16'; ctx.fillRect(x - 0.4 * s, y - 1.5 * s, 0.8 * s, 1.5 * s);
}
export function cruiser(ctx, x, y, s, t, o = {}) { // Seitenansicht, Front nach rechts; s = Pixel pro Meter
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(0, 0.02, 2.5, 0.16, 0, 0, 7); ctx.fill();
  poly(ctx, [[-2.3, -0.3], [-2.25, -0.85], [-1.5, -0.95], [-0.95, -1.45], [0.55, -1.45], [1.15, -0.95], [2.2, -0.82], [2.35, -0.3]], '#0c0e13');
  poly(ctx, [[-0.95, -0.92], [1.0, -0.92], [1.0, -0.32], [-0.95, -0.32]], '#e3e6ea');
  poly(ctx, [[-0.86, -0.98], [-0.55, -1.38], [-0.02, -1.38], [-0.02, -0.98]], '#1b2638'); poly(ctx, [[0.06, -0.98], [0.06, -1.38], [0.5, -1.38], [0.98, -0.98]], '#1b2638');
  ctx.fillStyle = '#1b2a55'; ctx.fillRect(-0.95, -0.7, 1.95, 0.1);
  for (const wx of [-1.45, 1.5]) { ctx.fillStyle = '#050608'; ctx.beginPath(); ctx.arc(wx, -0.3, 0.36, 0, 7); ctx.fill(); ctx.fillStyle = '#5c6068'; ctx.beginPath(); ctx.arc(wx, -0.3, 0.17, 0, 7); ctx.fill(); }
  const bl = blink(t, 5); ctx.fillStyle = bl ? '#ff2a2a' : '#5a1010'; ctx.fillRect(-0.5, -1.56, 0.32, 0.12); ctx.fillStyle = bl ? '#13225c' : '#3c6bff'; ctx.fillRect(-0.14, -1.56, 0.32, 0.12);
  ctx.fillStyle = '#fff3c4'; ctx.fillRect(2.2, -0.72, 0.12, 0.14); ctx.fillStyle = '#ff3b30'; ctx.fillRect(-2.3, -0.75, 0.08, 0.14);
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.font = `700 ${0.2 * s}px "Space Mono"`; ctx.fillStyle = '#1b2a55'; ctx.textAlign = 'center'; ctx.fillText('POLIZEI', 0.02 * s, -0.4 * s); ctx.textAlign = 'left'; ctx.restore();
  if (!o.noGlow) { glow(ctx, x - 0.3 * s, y - 1.5 * s, 3.2 * s, blink(t, 5) ? '255,50,50' : '70,110,255', 0.4); if (!o.flip) glow(ctx, x + 2.6 * s, y - 0.65 * s, 1.6 * s, '255,240,190', 0.35); }
}
function streetBase(ctx, t, g, o = {}) {
  sky(ctx, '#060a17', '#141d36', 900); stars(ctx, 50, 31, 700);
  const hz = g(0, 1e6).y;
  for (let i = 0; i < 5; i++) { const p = g(-26 + i * 13, 30); houseFar(ctx, p.x, p.y, p.s, i * 3); }
  for (let i = 0; i < 4; i++) { const p = g(-20 + i * 14, 24); tree(ctx, p.x, p.y, p.s, '#141f19'); }
  ctx.fillStyle = '#17241c'; ctx.fillRect(-200, g(0, 22).y, W + 400, H);                // Rasen gegenueber
  ctx.fillStyle = '#50545c'; ctx.fillRect(-200, g(0, 16.5).y, W + 400, g(0, 14.5).y - g(0, 16.5).y);
  ctx.fillStyle = '#1d2026'; ctx.fillRect(-200, g(0, 14.5).y, W + 400, g(0, 7).y - g(0, 14.5).y); // Fahrbahn
  for (let i = 0; i < 9; i++) { const a = g(-16 + i * 4, 10.5), b2 = g(-14.3 + i * 4, 10.5); ctx.fillStyle = 'rgba(215,205,150,0.55)'; ctx.fillRect(a.x, a.y, b2.x - a.x, 7); }
  ctx.fillStyle = '#5a5e66'; ctx.fillRect(-200, g(0, 7).y, W + 400, g(0, 5.2).y - g(0, 7).y); ctx.fillStyle = '#3f434a'; ctx.fillRect(-200, g(0, 7).y, W + 400, 10);
  const gr = ctx.createLinearGradient(0, g(0, 5.2).y, 0, H); gr.addColorStop(0, '#16261d'); gr.addColorStop(1, '#0c1510'); ctx.fillStyle = gr; ctx.fillRect(-200, g(0, 5.2).y, W + 400, H);
  for (const lx of [-9, 7]) { const p = g(lx, 15.5); ctx.fillStyle = '#0c0e12'; ctx.fillRect(p.x - 4, p.y - 6.5 * p.s, 8, 6.5 * p.s); ctx.fillRect(p.x - 4, p.y - 6.5 * p.s, 1.2 * p.s, 6); const lx2 = p.x + 1.2 * p.s, ly = p.y - 6.4 * p.s; poly(ctx, [[lx2, ly], [lx2 - 3 * p.s, p.y + 0.6 * p.s], [lx2 + 3 * p.s, p.y + 0.6 * p.s]], 'rgba(240,215,150,0.07)'); ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(lx2, ly, 9, 0, 7); ctx.fill(); glow(ctx, lx2, ly, 150, '255,226,160', 0.5); }
  if (o.mail) { const p = g(2.6, 5.6); ctx.fillStyle = '#2a211b'; ctx.fillRect(p.x - 5, p.y - 1.1 * p.s, 10, 1.1 * p.s); ctx.fillStyle = '#1b1f27'; rrect(ctx, p.x - 0.28 * p.s, p.y - 1.45 * p.s, 0.56 * p.s, 0.36 * p.s, 10); ctx.fill(); ctx.fillStyle = '#b3271f'; ctx.fillRect(p.x + 0.2 * p.s, p.y - 1.6 * p.s, 6, 0.3 * p.s); }
  return hz;
}
function street(ctx, t, f, p) {
  const g = ground(880, 1.0, 2000), att = f.attack ? t - f.attack : -1, sh = f.shoot && att < 0;
  ctx.save(); shakeCtx(ctx, t, (sh ? 4 : 0) + (att >= 0 && att < 0.6 ? 16 : 0));
  streetBase(ctx, t, g, { mail: 1 });
  const car = g(-1.9, 10); cruiser(ctx, car.x, car.y, car.s, t, {});
  // Wesen kommt von links ueber den Rasen auf die Strasse
  const mx0 = lerp(-5, -0.9, ease(clamp(p * 1.35))), mz = 8.6;
  const adv = f.cops ? clamp((t - f.cops - 1.4) * 0.12, 0, 0.7) : 0, c1x = 1.0 - adv, c2x = 1.9 - adv, mv = adv > 0 && adv < 0.7;
  const kick = sh ? Math.max(0, Math.sin(t * 21)) ** 4 : 0, kick2 = sh ? Math.max(0, Math.sin(t * 17 + 1)) ** 4 : 0;
  if (f.cops) {
    const out = k(f.cops, t, 1.4);
    // Beamtin 1 (vorn): wird ab "attack" zu Boden gerissen
    const a1 = g(lerp(-2.2, c1x, out), 9.2), a2 = g(lerp(-1.4, c2x, out), 8.4);
    if (att < 0) {
      shadow(ctx, a1.x, a1.y, a1.s * 0.4); man(ctx, a1.x, a1.y, a1.s, out < 1 ? { ...POSE.walk(t * 10, 's', 1.5), t } : { ...(mv ? POSE.aimWalk(t * 2.4, t, kick) : POSE.aim(t, kick)), t, flash: kick > 0.6, head: { brow: -0.8, open: sh ? 0.8 : 0.2 } }, LOOK.cop, out >= 1);
      shadow(ctx, a2.x, a2.y, a2.s * 0.4); man(ctx, a2.x, a2.y, a2.s, out < 1 ? { ...POSE.walk(t * 10 + 1, 's', 1.5), t } : { ...(mv ? POSE.aimWalk(t * 2.4 + 2, t, kick2) : POSE.aim(t + 1, kick2)), t, flash: kick2 > 0.6, head: { brow: -0.8, open: sh ? 0.6 : 0 } }, LOOK.cop2, out >= 1);
      if (kick > 0.6) glow(ctx, a1.x - a1.s * 0.7, a1.y - a1.s * 1.4, 220, '255,225,150', 0.5);
    } else {
      const e = ease(clamp(att / 0.5));
      pool(ctx, a1.x - 30, a1.y + 14, 150 * clamp(att / 3 + 0.25), 30 * clamp(att / 3 + 0.25));
      man(ctx, a1.x + 40, a1.y - 10, a1.s, { ...POSE.stand(t, 'f'), t, blood: 1, hands: [[-0.5, 1.5 + Math.sin(t * 20) * 0.08 * (att < 2 ? 1 : 0)], [0.45, 1.2]], head: { open: att < 2 ? 1 : 0.3, brow: -1, blink: att > 2 } }, LOOK.cop, false, lerp(0, 1.45, e));
      // Beamter 2 rennt zu dir
      const r = ease(clamp((att - 0.3) / 2.2)), b2 = g(lerp(c2x, 1.2, r), lerp(8.4, 3.2, r)); shadow(ctx, b2.x, b2.y, b2.s * 0.4);
      man(ctx, b2.x, b2.y, b2.s, { ...POSE.walk(t * 11, 'f', 1.6), t, head: { brow: -1, open: 0.7 } }, LOOK.cop2);
    }
  }
  const mp = g(att >= 0 ? lerp(mx0, c1x - 0.2, ease(clamp(att / 0.4))) : mx0, mz + (att >= 0 ? 0.5 : 0));
  shadow(ctx, mp.x, mp.y, mp.s * 0.7);
  if (att >= 0.4) { ctx.save(); ctx.translate(mp.x, mp.y); fused(ctx, 0, 0, mp.s, t, { blood: 1, speed: 20 }); ctx.restore(); for (let i = 0; i < 4; i++) if (rnd(i + Math.floor(t * 9)) > 0.4) splat(ctx, mp.x + (rnd(i * 3 + Math.floor(t * 9)) - 0.3) * 260, mp.y - rnd(i * 5 + Math.floor(t * 9)) * 200, 12, i + Math.floor(t * 9)); }
  else fused(ctx, mp.x, mp.y - (att >= 0 ? Math.sin(att / 0.4 * Math.PI) * 120 : 0), mp.s, t, { blood: sh });
  if (sh) for (let i = 0; i < 3; i++) if (rnd(i + Math.floor(t * 12)) > 0.5) splat(ctx, mp.x + (rnd(i * 7 + Math.floor(t * 12)) - 0.5) * 120, mp.y - mp.s * (0.6 + rnd(i * 9 + Math.floor(t * 12)) * 0.8), 9, i, '#120a0c');
  // Blaulicht flutet alles
  ctx.fillStyle = blink(t, 5) ? 'rgba(255,40,40,0.13)' : 'rgba(60,100,255,0.15)'; ctx.fillRect(-100, -100, W + 200, H + 200);
  povLegs(ctx, t, { y: 150 + (att >= 0 ? Math.sin(t * 5) * 30 : 0) }); grass(ctx, -40, W + 40, 1500, H, 40, 12);
  if (att >= 0) { povArm(ctx, 10, H + 100, 170 + Math.sin(t * 5) * 40, 1650, 110); }
  ctx.restore(); dim(ctx, 0.16);
}
// "Ich hab dich, Junge." – der Beamte beugt sich ueber dich
function grabbed(ctx, t, p) {
  ctx.save(); shakeCtx(ctx, t, 6);
  sky(ctx, '#060a17', '#141d36', 1400); stars(ctx, 30, 41, 900);
  for (let i = 0; i < 3; i++) houseFar(ctx, 120 + i * 430, 1500, 36, i);
  ctx.fillStyle = '#17241c'; ctx.fillRect(-100, 1500, W + 200, 500);
  const s = lerp(1050, 1350, ease(p));
  man(ctx, W / 2 + 30, 1500 + s * 0.95, s, { ...POSE.stand(t, 'f'), t, lean: 0.06, blood: 1, rawHands: true, hands: [[-0.42, 1.02 - ease(p) * 0.2], [0.44, 1.0 - ease(p) * 0.2]], head: { brow: -0.9, open: 0.4 + Math.abs(Math.sin(t * 9)) * 0.5, look: 0 } }, LOOK.cop2);
  ctx.fillStyle = blink(t, 5) ? 'rgba(255,40,40,0.18)' : 'rgba(60,100,255,0.2)'; ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.restore(); dim(ctx, 0.15 + seg(p, 0.85, 1) * 0.7);
}
// Blick durchs Heckfenster
function rearWindow(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, 5);
  ctx.save(); ctx.beginPath(); rrect(ctx, 90, 430, 900, 700, 70); ctx.clip();
  sky(ctx, '#060a17', '#161f38', 900); stars(ctx, 30, 51, 760);
  const hz = 780, sp = t * 1.2;
  poly(ctx, [[W / 2 - 16, hz], [W / 2 + 16, hz], [W + 300, 1140], [-300, 1140]], '#1d2026');
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const z = ((i / 6 + sp * 0.12) % 1), q = (1 - z) * (1 - z), x = W / 2 + sd * (70 + q * 640), y = hz + q * 150, s = 5 + q * 46; houseFar(ctx, x, y, s, i + (sd > 0 ? 9 : 0)); if (i % 2) { ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(x - sd * s * 3, y - s * 5, 2 + q * 7, 0, 7); ctx.fill(); glow(ctx, x - sd * s * 3, y - s * 5, 30 + q * 110, '255,226,160', 0.4); } }
  for (let i = 0; i < 6; i++) { const z = ((i / 6 + sp * 0.5) % 1), q = (1 - z) * (1 - z), y = hz + q * 360; ctx.fillStyle = 'rgba(215,205,150,0.6)'; ctx.fillRect(W / 2 - 2 - q * 8, y, 4 + q * 16, 6 + q * 50); }
  ctx.fillStyle = 'rgba(255,40,40,0.10)'; ctx.fillRect(0, 0, W, H);
  if (!o.gone) { const d = o.d, s = lerp(520, 70, d), y = lerp(1120, hz + 40, d) - o.crouch * s * 0.06 - easeOut(o.jump) * 560; shadow(ctx, W / 2, lerp(1120, hz + 40, d), s * 0.5); if (o.jump > 0) man(ctx, W / 2, y, s, { ...POSE.stand(t, 'f'), t, neck: 1, mouth: 1, blood: 1, rawHands: true, hands: [[-0.5, 2.2], [0.5, 2.2]], hip: [0, 0.8] }, LOOK.lena); else crawler(ctx, W / 2 + Math.sin(t * 12) * s * 0.04, y, s * (1 - o.crouch * 0.18), t, { speed: o.crouch ? 0 : 18, blood: 1 }); }
  ctx.restore();
  // Rahmen: Heckscheibe, Hutablage, Gitter
  ctx.fillStyle = '#0a0c11'; ctx.beginPath(); ctx.rect(-100, -100, W + 200, H + 200); ctx.roundRect(90, 430, 900, 700, 70); ctx.fill('evenodd');
  ctx.strokeStyle = '#1b2029'; ctx.lineWidth = 22; rrect(ctx, 90, 430, 900, 700, 70); ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(190,80,60,0.25)'; ctx.fillRect(120, 470 + i * 78, 840, 3); }
  poly(ctx, [[-100, 1150], [W + 100, 1150], [W + 100, 1330], [-100, 1330]], '#12161e'); poly(ctx, [[-100, 1330], [W + 100, 1330], [W + 100, H + 100], [-100, H + 100]], '#0d1016');
  for (const x of [200, 760]) { ctx.fillStyle = '#171c26'; rrect(ctx, x, 1230, 130, 150, 30); ctx.fill(); }
  ctx.restore(); dim(ctx, 0.18);
}

// ---------- Im Streifenwagen (Rueckbank) ----------
function carInside(ctx, t, p, u, f) {
  const sw = f.swerve ? Math.sin((t - f.swerve) * 5) * Math.exp(-(t - f.swerve) * 0.5) : 0;
  const claws = k(f.claws, t, 0.5), grab = f.grab ? t - f.grab : -1, shot = beat(t, f.shot, 0.15), fire = f.fire && !f.click;
  const tear = f.claws ? ease(k(f.claws, t, 1.6)) : 0;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(sw * 0.09); ctx.translate(-W / 2 + sw * 40, -H / 2); shakeCtx(ctx, t, 4 + claws * 8 + (fire ? 8 : 0));
  // Windschutzscheibe: Strasse voraus
  ctx.fillStyle = '#0a0f1d'; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save(); ctx.beginPath(); ctx.rect(60, 560, 960, 420); ctx.clip(); sky(ctx, '#070b18', '#18223c', 980); stars(ctx, 20, 61, 800);
  poly(ctx, [[W / 2 - 20, 800], [W / 2 + 20, 800], [W + 100, 980], [-100, 980]], '#20242b'); poly(ctx, [[W / 2 - 14, 806], [W / 2 + 14, 806], [W / 2 + 260, 980], [W / 2 - 260, 980]], 'rgba(240,230,190,0.12)');
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const z = ((i / 5 - t * 0.5) % 1 + 1) % 1, q = (1 - z) * (1 - z); bush(ctx, W / 2 + sd * (80 + q * 560), 800 + q * 60, 20 + q * 140, '#111a15'); }
  ctx.fillStyle = blink(t, 5) ? 'rgba(255,40,40,0.1)' : 'rgba(60,100,255,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  // Dach, Saeulen, Armaturenbrett
  poly(ctx, [[-200, -200], [W + 200, -200], [W + 200, 600], [1010, 560], [70, 560], [-200, 600]], '#232830'); poly(ctx, [[-200, 400], [70, 560], [110, 990], [-200, 1100]], '#1a1e26'); poly(ctx, [[W + 200, 400], [1010, 560], [970, 990], [W + 200, 1100]], '#1a1e26');
  ctx.fillStyle = '#12151b'; ctx.fillRect(-200, 960, W + 400, 80); ctx.fillStyle = '#0b0d12'; ctx.fillRect(500, 560, 80, 44);
  ctx.fillStyle = '#f2ead0'; poly(ctx, [[450, 420], [640, 420], [610, 462], [480, 462]], '#f2ead0'); glow(ctx, 545, 440, 420, '242,234,208', 0.22);
  // Sitze + Beamte
  const seat = (x) => { ctx.fillStyle = '#39404c'; rrect(ctx, x - 190, 1000, 380, 700, 50); ctx.fill(); ctx.fillStyle = '#434b58'; rrect(ctx, x - 110, 830, 220, 190, 50); ctx.fill(); ctx.fillStyle = '#2d333d'; ctx.fillRect(x - 60, 1010, 14, 60); ctx.fillRect(x + 46, 1010, 14, 60); };
  // Fahrer links (von hinten), Beifahrer rechts (dreht sich ins Profil)
  const drawCop = (x, y, L, face, o = {}) => {
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * 700, -700);
    figure(ctx, { face, hip: [0, -0.5], lean: 0, feet: [[-0.1, -1.4], [0.1, -1.4]], hands: o.hands || [[-0.2, -0.3], [0.2, -0.3]], rawHands: true, gun: o.gun, gunAng: o.gunAng, flash: o.flash, blood: o.blood, head: o.head || {}, t }, L);
    ctx.restore();
  };
  if (grab < 0) { // Beifahrer noch da
    const up = f.shot ? 1 : 0;
    drawCop(790, 885, LOOK.cop2, f.shot || f.claws ? 's' : 'b', { flip: true, hands: up ? [[0.1, 0.42], [0.12, 0.5 - shot * 0.05]] : null, gun: up, gunAng: 1.5, flash: shot > 0.4, head: { brow: -1, open: f.claws ? 1 : 0.4 } });
  } else { // wird durchs Dach gerissen
    const e = easeOut(clamp(grab / 0.7)); drawCop(790 - e * 60, 885 - e * 760, LOOK.cop2, 'f', { rot: e * 0.3, blood: 1, hands: [[-0.5, 0.2 + Math.sin(t * 25) * 0.1], [0.5, 0.3 - Math.sin(t * 25) * 0.1]], head: { brow: -1, open: 1 } });
  }
  seat(790);
  drawCop(290, 885, LOOK.cop, f.gun && !f.fire ? 's' : 'b', { hands: f.gun && !f.fire ? [[0.5, 0.1], [0.55, 0.12]] : [[-0.1, -0.1], [0.12, -0.08]], gun: f.gun && !f.fire, gunAng: 0, head: { brow: -1, open: 0.8 } });
  seat(290);
  // Dach: Einschussloecher, Krallen, Riss
  if (f.shot) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(760 + i * 46, 330 + (i % 2) * 36, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#3a404a'; ctx.lineWidth = 4; ctx.stroke(); }
  if (shot > 0.4) flashAt(ctx, 800, 500, 70);
  if (tear > 0) {
    const tw = 330 * tear; ctx.fillStyle = '#0a1022'; ctx.beginPath();
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([790 - tw + (2 * tw) * i / 8, 300 - (i % 2 ? 70 : 20) * tear - 40]); for (let i = 8; i >= 0; i--) pts.push([790 - tw + (2 * tw) * i / 8, 330 + (i % 2 ? 30 : 110) * tear]);
    poly(ctx, pts, '#0a1022'); ctx.strokeStyle = '#3d444f'; ctx.lineWidth = 8; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.stroke();
    if (tear > 0.5 && grab < 1.2) { ctx.save(); ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.clip(); ctx.translate(790, 250); ctx.scale(900, -900); monsterHead(ctx, t, 1, 1, { blood: 1 }); ctx.restore(); }
  }
  if (f.claws && grab < 1.0) for (let i = 0; i < 4; i++) { const x = 690 + i * 62, l = 60 + claws * (250 + i * 30) + (grab >= 0 ? 80 : 0); poly(ctx, [[x - 20, 250], [x + 20, 250], [x + 4 + Math.sin(t * 9 + i) * 8, 250 + l]], '#cfc8b4'); poly(ctx, [[x + 2, 250], [x + 20, 250], [x + 4 + Math.sin(t * 9 + i) * 8, 250 + l]], '#9c957f'); }
  // Blut
  if (grab >= 0) { const b = clamp(grab / 1.2); splat(ctx, 800, 700, 90 * b, 2); splat(ctx, 640, 900, 60 * b, 5); splat(ctx, 900, 1080, 70 * b, 8); splat(ctx, 760, 420, 50 * b, 11); ctx.fillStyle = 'rgba(124,13,18,0.85)'; for (let i = 0; i < 12; i++) { const y = ((rnd(i) + (t - f.grab) * (0.8 + rnd(i * 3))) % 1) * 900 + 380; ctx.fillRect(640 + rnd(i * 5) * 330, y, 7, 34); } }
  // Trenngitter
  ctx.strokeStyle = 'rgba(10,12,16,0.85)'; ctx.lineWidth = 5; for (let x = 60; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, 1250); ctx.stroke(); } for (let y = 560; y < 1250; y += 170) { ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(W + 50, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(140,160,190,0.06)'; ctx.fillRect(-50, 520, W + 100, 730);
  // deine Haende mit der Pistole
  if (f.fire) {
    const kick = fire ? Math.max(0, Math.sin(t * 19)) ** 3 : 0;
    ctx.save(); ctx.translate(W / 2 + 60, 1500 + kick * 50);
    ctx.strokeStyle = C.hoodie; ctx.lineWidth = 140; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-320, 600); ctx.lineTo(-60, 120); ctx.moveTo(360, 600); ctx.lineTo(90, 120); ctx.stroke();
    poly(ctx, [[-45, 60], [45, 60], [36, -330], [-36, -330]], '#2a2e36'); ctx.fillStyle = '#3a404a'; ctx.fillRect(-36, -330, 72, 60);
    ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(-30, 90, 120, 110, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(60, 110, 110, 100, 0, 0, 7); ctx.fill();
    splat(ctx, -40, 70, 26, 4);
    if (kick > 0.55) flashAt(ctx, 0, -380, 110);
    ctx.restore();
    for (let i = 0; i < Math.min(7, Math.floor((t - f.fire) * 3.2)); i++) { ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(380 + rnd(i * 3) * 420, 150 + rnd(i * 7) * 280, 12, 0, 7); ctx.fill(); }
  }
  ctx.restore(); dim(ctx, 0.2);
}

// ---------- Unter dem Auto ----------
function forest(ctx, hz, t) {
  sky(ctx, '#060a17', '#111a30', hz + 100); stars(ctx, 30, 71, hz - 200);
  for (let i = 0; i < 26; i++) { const x = -40 + i * 46 + rnd(i) * 30, w = 10 + rnd(i * 3) * 18; ctx.fillStyle = i % 3 ? '#0a0f0d' : '#0e1512'; ctx.fillRect(x, hz - 760, w, 780); }
  for (let i = 0; i < 9; i++) bush(ctx, -40 + i * 150, hz + 14, 110 + rnd(i) * 50, i % 2 ? '#132019' : '#17261d');
}
function underCar(ctx, t, p, u, f) {
  const g = ground(980, 0.3, 1700), hz = 980, B = !!f.m || f.wound !== undefined || 'out' in f || 'm' in f;
  const out = f.out ? ease(k(f.out, t, 1.6)) : 0;
  ctx.save(); ctx.translate(-out * 900, 0); shakeCtx(ctx, t, 2 + beat(t, f.cop2, 0.4) * 12);
  forest(ctx, hz, t);
  const gr = ctx.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, '#22251f'); gr.addColorStop(1, '#3a3833'); ctx.fillStyle = gr; ctx.fillRect(-300, hz + 10, W + 2400, H);
  grass(ctx, -40, W + 40, hz + 4, hz + 60, 70, 15, 'rgba(60,95,70,0.8)');
  for (let i = 0; i < 80; i++) { const z = 1 + rnd(i) * 7, q = g((rnd(i * 3) - 0.5) * 9, z); ctx.fillStyle = i % 2 ? '#4a4841' : '#2a2925'; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.s * 0.03, q.s * 0.014, 0, 0, 7); ctx.fill(); }
  // --- Teil A: Beamter lockt es weg ---
  if (!('m' in f) && !f.m && !f.wound && !f.claw1 && !f.walk) {
    const tc = f.cop ? t - f.cop : -1, ch = f.chase ? t - f.chase : -1;
    if (tc >= 0 && !f.quiet) {
      const z = ch >= 0 ? lerp(7, 15, ease(clamp(ch / 2.4))) : lerp(4.5, 7, ease(clamp(tc / 2))), x = 1.6 + Math.sin(t * 3) * (ch >= 0 ? 0.2 : 0.7), q = g(x, z), kick = Math.max(0, Math.sin(t * 13)) ** 5;
      shadow(ctx, q.x, q.y, q.s * 0.4);
      man(ctx, q.x, q.y, q.s, ch >= 0 ? { ...POSE.walk(t * 12, 'f', 1.6), t, face: 'b' } : { ...POSE.aim(t, kick, 0.15), t, flash: kick > 0.6, head: { open: 0.9, brow: -0.6 } }, LOOK.cop, true);
    }
    if (tc >= 0 && !f.quiet) { // es springt vom Dach und jagt hinterher
      const d = ch >= 0 ? ease(clamp(ch / 2.6)) : 0, q = g(lerp(-1.2, 1.4, d), ch >= 0 ? lerp(4, 15.5, d) : 4);
      if (ch >= 0 || tc > 1.2) { const drop = ch < 0 ? (1 - easeOut(clamp((tc - 1.2) / 0.3))) * 900 : 0; shadow(ctx, q.x, q.y, q.s * 0.6); crawler(ctx, q.x, q.y - drop, q.s, t, { speed: ch >= 0 ? 20 : 4, blood: 1 }); }
    }
    if (f.chase && !f.quiet) { const n = Math.floor(t * 4); if (rnd(n) > 0.45) glow(ctx, 760 + rnd(n * 3) * 200, hz - 60, 160, '255,225,150', 0.55); }
  } else {
    // --- Teil B: sie kommt zurueck ---
    const walk = f.walk ? ease(k(f.walk, t, 3.5)) : 0, prone = f.prone ? ease(k(f.prone, t, 1.0)) : 0, near = f.near ? ease(k(f.near, t, 2.6)) : 0;
    const come = ease(k(f.m, t, 3.2)), z = lerp(lerp(14, 7.5, come), 3.2, walk) - near * 1.6, q = g(lerp(1.2, 0.1, come), z);
    const limp = Math.sin(t * 3.2), c1 = f.claw1 ? clamp((t - f.claw1) / 1.6) : 0, c2 = f.claw2 ? clamp((t - f.claw2) / 1.4) : 0, slip = f.slip ? Math.sin(clamp((t - f.slip) / 2.2) * Math.PI) : 0;
    const hit = f.cop2 ? t - f.cop2 : -1;
    if (f.wound) pool(ctx, q.x + 10, q.y + 6, q.s * 0.45 * clamp((t - f.wound) / 5 + 0.2), q.s * 0.09, '#07070a');
    shadow(ctx, q.x, q.y, q.s * 0.5);
    if (prone > 0.5) crawler(ctx, q.x, q.y + q.s * 0.3 * prone, q.s * 1.05, t, { speed: f.near ? 5 : 0, blood: 1, mouth: 0.5 + Math.abs(Math.sin(t * 5)) * 0.5, rot: hit >= 0 ? Math.sin(t * 30) * 0.08 : 0 });
    else {
      const pull = (c) => Math.sin(clamp(c) * Math.PI);
      const hands = [f.claw2 ? [lerp(-0.3, -0.05, pull(c2)) - (c2 > 0.5 ? (c2 - 0.5) * 1.2 : 0), lerp(0.5, 1.15, pull(c2))] : [-0.32 + limp * 0.03, 0.42], f.claw1 ? [lerp(0.3, 0.08, pull(c1)) + (c1 > 0.5 ? (c1 - 0.5) * 1.2 : 0), lerp(0.5, 1.1, pull(c1))] : (slip > 0 ? [0.12, 1.5 + slip * 0.5] : [0.32 - limp * 0.03, 0.42])];
      const moving = (come < 1 && come > 0) || (walk > 0 && walk < 1);
      const P = moving ? POSE.walk(t * 3.2, 'f', 0.8) : POSE.stand(t, 'f');
      man(ctx, q.x, q.y, q.s, { ...P, t, neck: 1, mouth: 0.25 + Math.abs(Math.sin(t * 6)) * 0.4, blood: 1, lean: (f.bend ? ease(k(f.bend, t, 1.2)) * 1.3 : 0) + limp * 0.04, hip: [limp * 0.03 - (f.bend ? ease(k(f.bend, t, 1.2)) * 0.3 : 0), 0.86 - (f.bend ? ease(k(f.bend, t, 1.2)) * 0.22 : 0)], rawHands: true, hands, tilt: -slip * 0.5 }, LOOK.lena);
      // schwarzes Zeug laeuft die Beine herunter, herausgezogene Krallen fliegen weg
      if (f.wound) { ctx.strokeStyle = '#07070a'; ctx.lineCap = 'round'; ctx.lineWidth = q.s * 0.035; for (let i = 0; i < 3; i++) { const dx = (i - 1) * q.s * 0.09, l = clamp((t - f.wound) / (2 + i)) * q.s * 0.75; ctx.beginPath(); ctx.moveTo(q.x + dx, q.y - q.s * 0.85); ctx.lineTo(q.x + dx + 4, q.y - q.s * 0.85 + l); ctx.stroke(); } }
      for (const [c, sd] of [[c1, 1], [c2, -1]]) if (c > 0.5 && c < 1) { const e = (c - 0.5) * 2; ctx.save(); ctx.translate(q.x + sd * q.s * (0.2 + e * 0.9), q.y - q.s * (1.1 - e * e * 1.1)); ctx.rotate(e * 9 * sd); poly(ctx, [[-q.s * 0.1, -4], [q.s * 0.1, 0], [-q.s * 0.1, 4]], '#cfc8b4'); ctx.restore(); splat(ctx, q.x + sd * q.s * 0.1, q.y - q.s * 1.1, q.s * 0.04 * (1 - e), 3, '#07070a'); }
    }
    if (hit >= 0 && hit < 2.5) { const n = Math.floor(t * 7); if (rnd(n) > 0.4) { glow(ctx, W + 40, hz - 120, 520, '255,225,150', 0.5); splat(ctx, q.x + (rnd(n) - 0.5) * q.s * 0.4, q.y - q.s * 0.5, q.s * 0.05, n, '#07070a'); } }
    if (f.cop2) { const c = g(3.4, 7), kick = Math.max(0, Math.sin(t * 15)) ** 5; shadow(ctx, c.x, c.y, c.s * 0.4); man(ctx, c.x, c.y, c.s, { ...POSE.aim(t, kick), t, flash: kick > 0.6, blood: 1, head: { open: 1, brow: -1 } }, LOOK.cop, true); }
  }
  ctx.restore();
  // Unterboden, Reifen (bleiben beim Rauskriechen zurueck)
  ctx.save(); ctx.translate(-out * 1300, -out * 300 - 80);
  poly(ctx, [[-200, -200], [W + 200, -200], [W + 200, 560], [W - 40, 640], [40, 640], [-200, 560]], '#0b0d11'); poly(ctx, [[40, 640], [W - 40, 640], [W - 120, 700], [120, 700]], '#15181e');
  ctx.strokeStyle = '#1c2028'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(200, 420); ctx.lineTo(900, 470); ctx.stroke(); ctx.lineWidth = 60; ctx.beginPath(); ctx.moveTo(-60, 250); ctx.lineTo(W + 60, 250); ctx.stroke();
  ctx.fillStyle = '#1a1d24'; rrect(ctx, 420, 520, 260, 110, 30); ctx.fill();
  for (const x of [-190, W - 110]) { ctx.fillStyle = '#07080a'; rrect(ctx, x, 380, 300, 760, 70); ctx.fill(); ctx.strokeStyle = '#191c22'; ctx.lineWidth = 10; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + 10, 430 + i * 80); ctx.lineTo(x + 290, 460 + i * 80); ctx.stroke(); } }
  for (let i = 0; i < 3; i++) { const y = ((t * 0.7 + i * 0.37) % 1); ctx.fillStyle = 'rgba(8,8,10,0.9)'; ctx.beginPath(); ctx.ellipse(520 + i * 60, 640 + y * y * 700, 7, 14, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // deine Haende im Kies, Blutspur
  const cr = f.out ? Math.sin(t * 7) * 60 : Math.sin(t * 1.3) * 6;
  pool(ctx, 640, 1870, 210, 50, '#4c080c');
  povArm(ctx, 60, H + 160, 250, 1640 + cr, 120); povArm(ctx, W - 60, H + 160, W - 250, 1640 - cr, 120);
  splat(ctx, 250, 1640 + cr, 22, 6); splat(ctx, W - 250, 1640 - cr, 26, 9);
  dim(ctx, 0.2);
}

export const SHOTSV2A = {
  legsGrass: (ctx, t, p, u, f) => yard(ctx, t, { crack: f.crack ? 1 - k(f.crack, t, 0.5) : 0, blood: f.crack ? clamp(0.35 + (t - f.crack) / 4) : clamp(u / 2) * 0.35, hands: !!f.no }),
  houseLook: (ctx, t) => houseUp(ctx, t, { fight: 1, phone: 0 }),
  houseCall: (ctx, t, p, u, f) => houseUp(ctx, t, { fight: f.still ? 0 : 1, phone: clamp(u / 0.5), call: f.call ? t - f.call : 0 }),
  houseBurst: (ctx, t, p, u, f) => houseUp(ctx, t, { fight: 0, phone: 1, call: 20 + u, burst: clamp(u / 0.8), m: ease(k(f.runs, t, 2.6)) * 0.9, drop: k(f.drop, t, 0.7) }),
  fusedClose: (ctx, t, p) => { ctx.save(); shakeCtx(ctx, t, 9); sky(ctx, '#060a17', '#141d36', 1500); stars(ctx, 30, 11, 900); ctx.fillStyle = '#17241c'; ctx.fillRect(-60, 1500, W + 120, 500); fused(ctx, W / 2, lerp(1740, 1800, p), lerp(440, 540, p), t, { blood: 0 }); ctx.restore(); dim(ctx, 0.18); },
  streetLights: (ctx, t, p, u, f) => street(ctx, t, f, p),
  grabbed: (ctx, t, p) => grabbed(ctx, t, p),
  rearWindow: (ctx, t, p, u, f) => rearWindow(ctx, t, { d: f.small ? lerp(0.3, 1, ease(k(f.small, t, 2.6))) : lerp(0, 0.3, p), crouch: k(f.crouch, t, 0.8), jump: k(f.jump, t, 0.45), gone: f.jump && t - f.jump > 0.45 }),
  carInside,
  underCar,
};
