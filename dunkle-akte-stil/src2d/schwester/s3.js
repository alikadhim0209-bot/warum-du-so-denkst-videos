// Akt 3 + 4a: Garten, Notruf, Polizei, Streifenwagen, unter dem Auto.
import { W, H, clamp, lerp, ease, easeOut, seg, mix, rnd, wob, poly, rrect, capsule } from '../engine.js';
import { C, lenaFront } from './scene.js';
import { k, shakeCtx, stars, dim, fig, povArm } from './s2.js';

// einfaches Gesicht fuer kleine/kriechende Wesen
function face(ctx, m = 1) {
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(0, 0.02, 0.13, 0.16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.face; ctx.beginPath(); ctx.ellipse(0, -0.02 - m * 0.05, 0.095, 0.14 + m * 0.07, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#0a0a0c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.062, 0.05, 0.02, 0.028, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#16060a'; ctx.beginPath(); ctx.ellipse(0, -0.08 - m * 0.06, 0.04, 0.03 + m * 0.09, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.moveTo(-0.13, 0.05); ctx.lineTo(-0.15, -0.4); ctx.lineTo(-0.07, -0.05); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.13, 0.05); ctx.lineTo(0.15, -0.36); ctx.lineTo(0.07, -0.05); ctx.fill();
}
// auf allen Vieren, von vorn (Meter, y nach oben)
export function crawler(ctx, t, o = {}) {
  const g = Math.sin(t * (o.speed || 14));
  for (const s of [-1, 1]) {
    capsule(ctx, s * 0.2, 0.62, s * (0.55 + g * s * 0.08), 0.5, 0.06, C.sleeve); capsule(ctx, s * (0.55 + g * s * 0.08), 0.5, s * (0.62 - g * s * 0.1), 0, 0.05, C.skin);
    capsule(ctx, s * 0.14, 0.75, s * (0.4 - g * s * 0.1), 1.0, 0.07, C.jeans); capsule(ctx, s * (0.4 - g * s * 0.1), 1.0, s * 0.46, 0.05, 0.06, C.jeans);
  }
  ctx.fillStyle = C.vest; ctx.beginPath(); ctx.ellipse(0, 0.68, 0.24, 0.2, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = C.skin; ctx.lineWidth = 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.7); ctx.quadraticCurveTo(0.12, 0.5, 0.02, 0.42 + g * 0.02); ctx.stroke();
  ctx.save(); ctx.translate(0.02, 0.36 + g * 0.02); ctx.scale(1, 1); face(ctx, 1); ctx.restore();
}
// beide auf einmal
export function fused(ctx, t, o = {}) {
  ctx.save(); ctx.rotate(0.16); lenaFront(ctx, t, { neck: 1, mouth: 1, run: o.run }); ctx.restore();
  ctx.save(); ctx.rotate(-0.2); ctx.translate(-0.12, 0); ctx.scale(-1, 1); lenaFront(ctx, t + 1.3, { neck: 0.8, mouth: 1, run: o.run }); ctx.restore();
}
// Polizist (dunkle Silhouette mit Muetze). o:{aim, back, down}
export function cop(ctx, t, o = {}) {
  const col = o.col || '#1b2333';
  ctx.fillStyle = col; ctx.fillRect(-0.13, 0, 0.11, 0.9); ctx.fillRect(0.02, 0, 0.11, 0.9);
  ctx.beginPath(); ctx.moveTo(-0.22, 1.45); ctx.lineTo(0.22, 1.45); ctx.lineTo(0.18, 0.85); ctx.lineTo(-0.18, 0.85); ctx.closePath(); ctx.fill();
  if (o.aim) { capsule(ctx, 0.18, 1.38, 0.62, 1.4, 0.09, col); capsule(ctx, -0.18, 1.38, 0.6, 1.36, 0.09, col); ctx.fillStyle = '#090b10'; ctx.fillRect(0.6, 1.36, 0.2, 0.06); }
  else { capsule(ctx, 0.22, 1.4, 0.27, 0.85, 0.09, col); capsule(ctx, -0.22, 1.4, -0.27, 0.85, 0.09, col); }
  ctx.fillStyle = o.back ? col : '#b99478'; ctx.beginPath(); ctx.ellipse(0, 1.6, 0.1, 0.12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#0e1320'; ctx.beginPath(); ctx.ellipse(0, 1.69, 0.13, 0.05, 0, 0, 7); ctx.fill(); ctx.fillRect(-0.1, 1.69, 0.2, 0.07);
  ctx.fillStyle = '#d8dde6'; for (let i = 0; i < 5; i++) if (i % 2 === 0) ctx.fillRect(-0.1 + i * 0.04, 1.69, 0.04, 0.025);
  if (!o.back) { ctx.fillStyle = '#d8dde6'; ctx.fillRect(-0.12, 1.2, 0.09, 0.03); }
}
export function flash(ctx, x, y, r) {
  ctx.fillStyle = '#ffd66b'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.fill(); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, 7); ctx.fill();
}
const flick = (t, rate, seed = 0) => rnd(Math.floor(t * rate) + seed) > 0.55;
export function blob(ctx, x, y, r, col) { ctx.fillStyle = col; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.3) * r * 0.5, y + Math.sin(i * 2.1) * r * 0.35, r * 0.7, 0, 7); ctx.fill(); } }
export function nightSky(ctx, top = '#0b1020', bot = '#141b2e') { const g = ctx.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160); }

// Hausfront von unten (vom Rasen). o:{fight, phone, call, burst, m (0..1 Naehe), drop}
function houseUp(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, (o.burst && o.burst < 1 ? 20 * (1 - o.burst) : 0));
  nightSky(ctx); stars(ctx, 40, 11, 700);
  poly(ctx, [[-60, 520], [640, 380], [1140, 470], [1140, 1500], [-60, 1500]], '#2f3a45');
  poly(ctx, [[-90, 540], [640, 330], [1180, 440], [1180, 500], [640, 400], [-90, 600]], '#1d242c');
  for (let y = 0; y < 9; y++) { ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, 640 + y * 100); ctx.lineTo(1140, 600 + y * 100); ctx.stroke(); }
  // dein Fenster oben
  poly(ctx, [[170, 640], [480, 600], [480, 900], [170, 930]], o.fight > 0 ? '#c9b26a' : '#141c26');
  if (o.fight > 0) { ctx.save(); ctx.beginPath(); ctx.rect(170, 590, 310, 350); ctx.clip(); for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#111'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(250 + Math.sin(t * 9 + i) * 90, 950); ctx.lineTo(330 + Math.cos(t * 11 + i * 2) * 120, 640 + i * 20); ctx.stroke(); } ctx.restore(); }
  ctx.strokeStyle = '#d8d8d2'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(170, 640); ctx.lineTo(480, 600); ctx.lineTo(480, 900); ctx.lineTo(170, 930); ctx.closePath(); ctx.stroke();
  poly(ctx, [[700, 640], [940, 660], [940, 900], [700, 890]], '#141c26');
  // Haustuer + Lampe
  const bx = o.burst || 0;
  poly(ctx, [[560, 1040], [800, 1050], [800, 1500], [560, 1500]], bx ? '#050607' : '#5b3f2c');
  ctx.strokeStyle = '#c9c9c2'; ctx.lineWidth = 12; ctx.strokeRect(560, 1044, 240, 460);
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(880, 1100, 14, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(880, 1100, 0, 880, 1100, 300); g.addColorStop(0, 'rgba(255,215,130,0.3)'); g.addColorStop(1, 'rgba(255,215,130,0)'); ctx.fillStyle = g; ctx.fillRect(500, 800, 700, 700);
  poly(ctx, [[-60, 1500], [1140, 1500], [1140, H + 60], [-60, H + 60]], '#16241d');
  for (let i = 0; i < 4; i++) blob(ctx, 80 + i * 330, 1500, 120, '#1c2e24');
  if (bx) {
    for (let i = 0; i < 8; i++) { const a = rnd(i) * 6.28, d = easeOut(bx) * (300 + rnd(i + 2) * 500); ctx.save(); ctx.translate(680 + Math.cos(a) * d, 1270 + Math.sin(a) * d * 0.8 + bx * bx * 300); ctx.rotate(a + bx * 5); ctx.fillStyle = '#5b3f2c'; ctx.fillRect(-40, -14, 80, 28); ctx.restore(); }
    const m = o.m || 0;
    fig(ctx, fused, lerp(680, 560, m) + Math.sin(t * 15) * 10, lerp(1500, 2500, m * m), lerp(300, 1500, m * m), t, { run: 1 });
  }
  if (o.phone > 0) {
    const y = lerp(900, 0, easeOut(o.phone)) + (o.drop ? ease(o.drop) * 1300 : 0) + wob(t, 4) * 8, r = (o.drop || 0) * 1.2;
    ctx.save(); ctx.translate(720, 1500 + y); ctx.rotate(-0.12 + r);
    ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(130, 160, 150, 190, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#0a0c12'; rrect(ctx, -150, -260, 300, 560, 40); ctx.fill();
    ctx.fillStyle = '#10182c'; rrect(ctx, -136, -246, 272, 532, 30); ctx.fill();
    ctx.font = '600 24px "Inter"'; ctx.fillStyle = '#8fa0c0'; ctx.textAlign = 'center'; ctx.fillText('NOTRUF', 0, -150);
    ctx.font = '400 110px "Anton"'; ctx.fillStyle = '#fff'; ctx.fillText('911', 0, -20);
    ctx.font = '400 26px "Inter"'; ctx.fillStyle = '#8fa0c0'; ctx.fillText(o.call ? `00:${String(Math.floor(o.call)).padStart(2, '0')}` : 'wählt …', 0, 40); ctx.textAlign = 'left';
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(0, 190, 42, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) capsule(ctx, 120, -80 + i * 70, 176, -70 + i * 70, 44, C.kidSkin);
    capsule(ctx, -190, 120, -130, 20, 48, C.kidSkin);
    ctx.restore();
  }
  ctx.restore(); dim(ctx, 0.22);
}
// Strasse mit Streifenwagen. o:{lights, m:{x,s,crawl}, cops, shoot, attack, legs}
function street(ctx, t, o) {
  nightSky(ctx); stars(ctx, 30, 21, 760);
  for (let i = 0; i < 6; i++) { const x = -80 + i * 220; poly(ctx, [[x, 900], [x + 100, 800], [x + 200, 900], [x + 200, 1060], [x, 1060]], '#151b27'); ctx.fillStyle = i % 2 ? '#d9b65a' : '#1c2433'; ctx.fillRect(x + 70, 940, 44, 54); }
  blob(ctx, 880, 820, 130, '#17261e'); ctx.fillStyle = '#231c18'; ctx.fillRect(868, 880, 24, 190);
  poly(ctx, [[-60, 1060], [W + 60, 1060], [W + 60, H + 60], [-60, H + 60]], '#1a1d24');
  poly(ctx, [[-60, 1060], [W + 60, 1060], [W + 60, 1130], [-60, 1150]], '#18261f');
  poly(ctx, [[500, 1150], [540, 1150], [700, H], [520, H]], 'rgba(220,210,150,0.25)');
  ctx.fillStyle = '#39404c'; ctx.fillRect(196, 560, 10, 520); ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(200, 560, 14, 0, 7); ctx.fill();
  poly(ctx, [[200, 570], [40, 1150], [380, 1150]], 'rgba(255,215,130,0.07)');
  // Streifenwagen
  ctx.fillStyle = '#0d1016'; rrect(ctx, 600, 1040, 420, 120, 26); ctx.fill(); rrect(ctx, 680, 970, 260, 90, 30); ctx.fill();
  ctx.fillStyle = '#e8ebf0'; ctx.fillRect(700, 1076, 180, 40); ctx.font = '700 26px "Space Mono"'; ctx.fillStyle = '#0d1016'; ctx.fillText('POLIZEI', 716, 1106);
  ctx.fillStyle = '#05070a'; ctx.beginPath(); ctx.arc(680, 1164, 34, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(950, 1164, 34, 0, 7); ctx.fill();
  const bl = Math.floor(t * 5) % 2;
  if (o.lights) { ctx.fillStyle = bl ? '#ff2d2d' : '#5a1010'; ctx.fillRect(760, 950, 50, 22); ctx.fillStyle = bl ? '#10205a' : '#2d6bff'; ctx.fillRect(812, 950, 50, 22); }
  for (let i = 0; i < (o.cops || 0); i++) fig(ctx, cop, 520 - i * 110, 1190 + i * 12, 190, t, { aim: true, flip: true });
  if (o.shoot) for (let i = 0; i < (o.cops || 0); i++) if (flick(t, 9, i * 7)) flash(ctx, 520 - i * 110 - 150, 1190 + i * 12 - 262, 34);
  if (o.m) {
    if (o.attack) { fig(ctx, cop, o.m.x + 50, 1180, 190, t, { rot: 1.2 + Math.sin(t * 20) * 0.2 }); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#5a0c10'; ctx.beginPath(); ctx.arc(o.m.x + rnd(i + Math.floor(t * 8)) * 240 - 60, 1000 + rnd(i * 3 + Math.floor(t * 8)) * 200, 10, 0, 7); ctx.fill(); } }
    fig(ctx, o.m.crawl ? crawler : fused, o.m.x + Math.sin(t * 14) * 8, 1200, o.m.s, t, { run: 1 });
  }
  if (o.lights) { ctx.fillStyle = bl ? 'rgba(255,40,40,0.13)' : 'rgba(40,90,255,0.15)'; ctx.fillRect(0, 0, W, H); }
  if (o.legs) { ctx.strokeStyle = '#20242c'; ctx.lineWidth = 140; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(420, H + 80); ctx.lineTo(440, 1560); ctx.stroke(); ctx.beginPath(); ctx.moveTo(680, H + 80); ctx.lineTo(760, 1600); ctx.stroke(); povArm(ctx, 20, H + 100, 170, 1640 + Math.sin(t * 8) * 20, 110); }
  dim(ctx, 0.22);
}
// "Ich hab dich, Junge." -> hinten in den Wagen gezogen
function grabbed(ctx, t, p) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.3 + p * 0.25); ctx.scale(1.5, 1.5); ctx.translate(-W / 2 - p * 260, -H / 2 + 200);
  street(ctx, t, { lights: true }); ctx.restore();
  poly(ctx, [[W, 0], [W - 420 * easeOut(p), 0], [W - 560 * easeOut(p), H], [W, H]], '#0b0e13');
  capsule(ctx, -100, 1500, 520, 1250 - p * 200, 190, '#1b2333'); ctx.fillStyle = '#b99478'; ctx.beginPath(); ctx.ellipse(560, 1230 - p * 200, 90, 110, 0.8, 0, 7); ctx.fill();
  dim(ctx, 0.2 + seg(p, 0.75, 1) * 0.6);
}
// Heckfenster. o:{d (Entfernung 0..1), crouch, jump}
function rearWindow(ctx, t, o) {
  ctx.fillStyle = '#07090c'; ctx.fillRect(0, 0, W, H);
  ctx.save(); shakeCtx(ctx, t, 4); rrect(ctx, 110, 420, 860, 700, 70); ctx.clip();
  nightSky(ctx); stars(ctx, 14, 31, 700);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = W / 2 + s * (150 + i * 130), h = 60 + i * 50; poly(ctx, [[x - 60, 860], [x, 860 - h], [x + 60, 860], [x + 60, 900 + i * 14], [x - 60, 900 + i * 14]], '#141a26'); ctx.fillStyle = (i + (s > 0)) % 2 ? '#d9b65a' : '#1c2433'; ctx.fillRect(x - 12, 870 - h / 3, 20, 24); }
  poly(ctx, [[W / 2 - 30, 880], [W / 2 + 30, 880], [W + 200, 1200], [-200, 1200]], '#1a1d24');
  for (let i = 0; i < 6; i++) { const z = ((i / 6 - t * 0.9) % 1 + 1) % 1, y = 880 + (1 - z) * (1 - z) * 320; ctx.fillStyle = 'rgba(230,220,160,0.5)'; ctx.fillRect(W / 2 - 3 - (1 - z) * 6, y, 6 + (1 - z) * 12, 10 + (1 - z) * 40); }
  ctx.fillStyle = 'rgba(255,60,60,0.10)'; ctx.fillRect(0, 880, W, 320);
  if (!o.gone) { const s = lerp(330, 70, o.d), y = lerp(1130, 905, o.d) - (o.jump ? ease(o.jump) * 900 : 0);
    fig(ctx, crawler, W / 2 + Math.sin(t * 13) * (1 - o.d) * 16, y, s * (o.crouch ? 1 - o.crouch * 0.25 : 1), t, { speed: o.crouch ? 0.01 : 15 }); }
  ctx.restore();
  ctx.strokeStyle = '#11151b'; ctx.lineWidth = 26; rrect(ctx, 110, 420, 860, 700, 70); ctx.stroke();
  poly(ctx, [[0, 1250], [W, 1250], [W, H], [0, H]], '#0c1016'); poly(ctx, [[60, 1250], [W - 60, 1250], [W - 20, 1330], [20, 1330]], '#151a22');
  dim(ctx, 0.15);
}
// Im Streifenwagen von der Rueckbank. Flags: shot, claws, grab, gun, fire, click
function carInside(ctx, t, p, u, f) {
  const claws = k(f.claws, t, 0.25), grab = k(f.grab, t, 0.7), gun = k(f.gun, t, 0.6), shot = f.shot && t - f.shot < 1.2;
  ctx.save(); shakeCtx(ctx, t, 4 + (f.claws ? 7 : 0)); ctx.translate(W / 2, H / 2); ctx.rotate(Math.sin(t * 1.9) * 0.035 * (f.swerve ? 2.2 : 1)); ctx.translate(-W / 2, -H / 2);
  ctx.fillStyle = '#0d1117'; ctx.fillRect(-100, -100, W + 200, H + 200);
  // Frontscheibe mit Strasse
  ctx.save(); ctx.beginPath(); ctx.rect(60, 560, 960, 330); ctx.clip(); nightSky(ctx, '#0d1426', '#1b2338');
  for (let i = 0; i < 8; i++) { const x = ((i * 170 - t * 420) % 1360 + 1360) % 1360 - 150; blob(ctx, x, 760, 90, '#121c18'); }
  poly(ctx, [[0, 800], [W, 800], [W, 900], [0, 900]], '#181b21'); ctx.restore();
  poly(ctx, [[-100, -100], [W + 100, -100], [W + 100, 560], [1020, 560], [60, 560], [-100, 560]], '#151a22');
  ctx.fillStyle = shot ? '#fff3c4' : '#d9d2b0'; poly(ctx, [[440, 420], [640, 420], [620, 470], [460, 470]], ctx.fillStyle);
  const gl = ctx.createRadialGradient(540, 450, 0, 540, 450, 500); gl.addColorStop(0, 'rgba(255,240,200,0.16)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, 1100);
  if (f.shot) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#05070a'; ctx.beginPath(); ctx.arc(700 + i * 60, 330 + (i % 2) * 50, 12, 0, 7); ctx.fill(); }
  if (shot && flick(t, 12, 3)) flash(ctx, 760, 520, 60);
  if (claws) for (let i = 0; i < 4; i++) { const x = 640 + i * 70; poly(ctx, [[x - 16, 250], [x + 16, 250], [x + 6 + i * 4, 250 + claws * (230 + i * 20)]], '#cfc7b0'); ctx.strokeStyle = '#05070a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 30, 250); ctx.lineTo(x + 34, 244); ctx.stroke(); }
  // Sitze + Polizisten
  const seat = (x, lift, gone) => {
    if (!gone) { ctx.save(); ctx.translate(x, 930 - lift); ctx.fillStyle = '#b99478'; ctx.beginPath(); ctx.ellipse(0, -120, 70, 84, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#0e1320'; ctx.beginPath(); ctx.ellipse(0, -180, 92, 40, 0, 0, 7); ctx.fill(); ctx.fillRect(-72, -190, 144, 50); ctx.fillStyle = '#d8dde6'; for (let i = 0; i < 6; i++) if (i % 2 === 0) ctx.fillRect(-72 + i * 24, -160, 24, 18); ctx.fillStyle = '#1b2333'; ctx.fillRect(-120, -50, 240, 300); ctx.restore(); }
    ctx.fillStyle = '#232a36'; rrect(ctx, x - 150, 960, 300, 700, 50); ctx.fill(); rrect(ctx, x - 80, 870, 160, 120, 30); ctx.fill();
  };
  seat(290, 0, false); seat(790, ease(grab) * 900, grab >= 1);
  if (f.grab) for (let i = 0; i < 7; i++) { ctx.fillStyle = '#6e1016'; ctx.fillRect(660 + rnd(i) * 300, 300 + rnd(i + 5) * 200, 10, 60 + grab * rnd(i + 9) * 500); }
  // Gitter
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 5; for (let x = 0; x <= W; x += 270) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 600; y < H; y += 300) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  if (gun) {
    const y = lerp(900, 0, easeOut(gun)), fire = f.fire && !f.click && flick(t, 8, 9);
    povArm(ctx, 220, H + 200, 480, 1380 + y, 130); povArm(ctx, W - 220, H + 200, 600, 1380 + y, 130);
    ctx.fillStyle = '#07090c'; ctx.save(); ctx.translate(540, 1300 + y + (fire ? 30 : 0)); ctx.rotate(-0.1); ctx.fillRect(-36, -330, 72, 360); ctx.fillRect(-46, -40, 92, 150); ctx.restore();
    if (fire) { flash(ctx, 520, 940 + y, 110); ctx.fillStyle = 'rgba(255,230,160,0.18)'; ctx.fillRect(0, 0, W, H); }
  }
  ctx.restore(); dim(ctx, 0.18);
}
// Unter dem Auto. Flags in Akt 3: cop, chase, quiet. Akt 4: m, wound, claw1, claw2, slip, walk, bend, prone, cop2, out
export function underCar(ctx, t, p, u, f) {
  ctx.save(); shakeCtx(ctx, t, 2);
  nightSky(ctx, '#0a0f1c', '#10172a'); stars(ctx, 12, 41, 760);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#0b100e'; ctx.fillRect(40 + i * 125 + rnd(i) * 40, 560, 26, 520); }
  for (let i = 0; i < 7; i++) blob(ctx, 60 + i * 170, 1010 - (i % 2) * 40, 130, i % 2 ? '#141f1b' : '#18241f');
  poly(ctx, [[-60, 1080], [W + 60, 1080], [W + 60, H + 60], [-60, H + 60]], '#2a2623');
  for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(rnd(i * 2) * W, 1100 + rnd(i * 3) * 800, 10, 5); }
  // Polizist lockt es weg (Akt 3)
  if (f.cop && !f.quiet) {
    const ch = k(f.chase, t, 2.6), cx = lerp(820, 930, ch) + Math.sin(t * 3) * 30 * (1 - ch), cs = lerp(250, 150, ch);
    if (ch < 1) { fig(ctx, cop, cx, lerp(1190, 1090, ch), cs, t, { aim: true, flip: true }); if (flick(t, 6, 5)) flash(ctx, cx - cs * 0.8, lerp(1190, 1090, ch) - cs * 1.38, 30); }
    if (f.chase && ch < 1) fig(ctx, crawler, lerp(-200, 860, ch), lerp(1260, 1100, ch), lerp(420, 170, ch), t, {});
  }
  if (f.quiet && t - f.quiet < 1.6 && flick(t, 2.2, 3)) flash(ctx, 900, 940, 16);
  // Akt 4: sie kommt aus dem Wald
  if (f.m) {
    const walk = ease(k(f.walk, t, 3.2)), bend = ease(k(f.bend, t, 1.2)), prone = ease(k(f.prone, t, 1.6)), near = ease(k(f.near, t, 3.5));
    const slip = f.slip ? Math.sin(clamp((t - f.slip) / 1.6) * Math.PI) : 0;
    const s = lerp(lerp(210, 620, walk), 760, prone), x = lerp(640, 560, walk), y = lerp(1130, 1330, walk) + Math.sin(t * 2.3) * 4;
    if (!f.prone) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.4) * 0.05 + bend * 1.25); ctx.translate(-x, -y);
      fig(ctx, lenaFront, x, y, s, t, { neck: 1 - bend * 0.3, mouth: 0.35 + Math.abs(Math.sin(t * 5)) * 0.4 });
      if (slip) { ctx.fillStyle = C.face; ctx.beginPath(); ctx.ellipse(x + s * 0.07, y - s * 2.0 + slip * s * 0.12, s * 0.09, s * 0.14, 0.3, 0, 7); ctx.fill(); }
      ctx.restore();
    } else {
      const ps = lerp(700, 1500, near), py = lerp(1420, 1560, near);
      ctx.save(); ctx.translate(W / 2 + Math.sin(t * 3) * 14, py); ctx.scale(ps, -ps);
      for (const sd of [-1, 1]) { capsule(ctx, sd * 0.2, 0.1, sd * (0.5 + Math.sin(t * 3 + sd) * 0.05), -0.12, 0.07, C.sleeve); capsule(ctx, sd * (0.5 + Math.sin(t * 3 + sd) * 0.05), -0.12, sd * 0.42, -0.3, 0.05, C.skin); }
      ctx.fillStyle = C.vest; ctx.beginPath(); ctx.ellipse(0, 0.16, 0.3, 0.14, 0, 0, 7); ctx.fill();
      ctx.translate(0, 0.02); face(ctx, 0.6 + Math.abs(Math.sin(t * 4)) * 0.4); ctx.restore();
    }
    if (f.wound) for (let i = 0; i < 5; i++) { const d = ((t * 0.5 + i * 0.2) % 1); ctx.fillStyle = '#060607'; ctx.beginPath(); ctx.ellipse(x - s * 0.1 + i * s * 0.05, y - s * 0.8 * (1 - d), 6 + s * 0.006, 12 + s * 0.012, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 60 + i * 34, y + 14, 26, 8, 0, 0, 7); ctx.fill(); }
    for (const [fl, sd] of [[f.claw1, -1], [f.claw2, 1]]) if (fl && t - fl < 1.6) { const q = (t - fl) / 1.6; ctx.save(); ctx.translate(x + sd * s * 0.3 + sd * q * 120, y - s * 1.0 - Math.sin(q * 3.14) * 200 + q * q * 700); ctx.rotate(q * 9); poly(ctx, [[-10, -40], [10, -40], [0, 50]], '#cfc7b0'); ctx.restore(); }
  }
  if (f.cop2) { const a = k(f.cop2, t, 0.5); fig(ctx, cop, 930, 1210, 300 * a + 1, t, { rot: -0.25 }); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#5a0c10'; ctx.beginPath(); ctx.arc(900 + i * 14, 900 + i * 40, 9, 0, 7); ctx.fill(); } }
  // Wagenboden + deine Haende
  const out = ease(k(f.out, t, 1.6));
  ctx.translate(0, -out * 900);
  poly(ctx, [[-60, -1000], [W + 60, -1000], [W + 60, 640], [-60, 700]], '#07090c');
  ctx.fillStyle = '#11151b'; ctx.fillRect(120, 560, 500, 60); ctx.fillRect(700, 500, 260, 80); rrect(ctx, 60, 300, 400, 150, 30); ctx.fill();
  ctx.fillStyle = '#05070a'; ctx.beginPath(); ctx.ellipse(-20, 760, 130, 330, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(W + 20, 720, 130, 330, 0, 0, 7); ctx.fill();
  ctx.restore();
  povArm(ctx, 40, H + 160, 200, 1680 + Math.sin(t * 6) * 6 - out * 120, 120); povArm(ctx, W - 40, H + 160, W - 200, 1700 - Math.sin(t * 6) * 6 - out * 60, 120);
  dim(ctx, 0.26);
}

export const SHOTS3 = {
  houseLook: (ctx, t, p, u, f) => houseUp(ctx, t, { fight: 1, phone: 0 }),
  houseCall: (ctx, t, p, u, f) => houseUp(ctx, t, { fight: f.still ? 0 : 1, phone: clamp(u / 0.5), call: f.call ? t - f.call : 0 }),
  houseBurst: (ctx, t, p, u, f) => houseUp(ctx, t, { fight: 0, phone: 1, call: 20 + u, burst: clamp(u / 0.8), m: ease(k(f.runs, t, 2.4)), drop: k(f.drop, t, 0.7) }),
  fusedClose: (ctx, t, p) => { ctx.save(); shakeCtx(ctx, t, 8); nightSky(ctx); stars(ctx, 30, 11, 900); poly(ctx, [[-60, 1400], [W + 60, 1300], [W + 60, H + 60], [-60, H + 60]], '#2f3a45'); fig(ctx, fused, W / 2, lerp(2500, 2800, p), lerp(1300, 1700, p), t, {}); ctx.restore(); dim(ctx, 0.2); },
  streetLights: (ctx, t, p, u, f) => street(ctx, t, { lights: true, cops: f.cops ? 2 : 0, shoot: !!f.shoot && !f.attack, m: { x: lerp(180, f.attack ? 430 : 300, ease(p)), s: 250 }, attack: !!f.attack, legs: true }),
  grabbed: (ctx, t, p) => grabbed(ctx, t, p),
  rearWindow: (ctx, t, p, u, f) => rearWindow(ctx, t, { d: f.small ? lerp(0.35, 1, ease(k(f.small, t, 2.6))) : lerp(0, 0.35, p), crouch: k(f.crouch, t, 0.8), jump: k(f.jump, t, 0.45), gone: f.jump && t - f.jump > 0.45 }),
  carInside: carInside,
  underCar: underCar,
};
