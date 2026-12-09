// Akt 4b + 5: Fahrt, Funk, Bruecke, Feuer, Ende.
import { W, H, clamp, lerp, ease, easeOut, seg, mix, rnd, wob, poly, rrect, capsule } from '../engine.js';
import { C, lenaFront } from './scene.js';
import { k, shakeCtx, stars, dim, fig, povArm } from './s2.js';
import { cop, crawler, flash, blob, nightSky } from './s3.js';

const flick = (t, rate, seed = 0) => rnd(Math.floor(t * rate) + seed) > 0.55;
// Tankstelle am Fluss (kleines Leuchtbild in der Ferne), s = Groesse
function station(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#e9e4d2'; ctx.fillRect(-150, -80, 300, 26); ctx.fillStyle = '#b3271f'; ctx.fillRect(-150, -58, 300, 12);
  ctx.fillStyle = '#39404c'; ctx.fillRect(-130, -46, 10, 70); ctx.fillRect(120, -46, 10, 70);
  ctx.fillStyle = '#f3e7b0'; ctx.fillRect(-70, -30, 140, 54);
  ctx.fillStyle = '#b3271f'; ctx.fillRect(170, -150, 54, 70); ctx.fillStyle = '#fff'; ctx.fillRect(180, -138, 34, 16); ctx.fillStyle = '#39404c'; ctx.fillRect(194, -80, 6, 104);
  const g = ctx.createRadialGradient(0, -20, 0, 0, -20, 320); g.addColorStop(0, 'rgba(255,235,170,0.35)'); g.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = g; ctx.fillRect(-340, -340, 680, 680);
  ctx.restore();
}
function truss(ctx, s = 1, yTop = 420, yBot = 1150) {
  ctx.strokeStyle = '#171c26'; ctx.lineCap = 'butt';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 34 * s; ctx.beginPath(); ctx.moveTo(W / 2 + sd * 620, yTop - 200); ctx.lineTo(W / 2 + sd * 190, yTop + 330); ctx.stroke();
    for (let i = 0; i < 4; i++) { const u = i / 4, x0 = W / 2 + sd * lerp(620, 190, u), x1 = W / 2 + sd * lerp(620, 190, u + 0.25), ya = lerp(yTop - 200, yTop + 330, u), yb = lerp(yBot + 260, yBot - 130, u + 0.25); ctx.lineWidth = lerp(26, 8, u) * s; ctx.beginPath(); ctx.moveTo(x0, ya); ctx.lineTo(x1, yb); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0, ya); ctx.lineTo(x0, lerp(yBot + 260, yBot - 130, u)); ctx.stroke(); }
  }
}
// Fahrt aus der Ich-Sicht. o:{speed, swerve, runner, city (0..1), bridge (0..1), m (0..1 Naehe), radio}
function drive(ctx, t, o) {
  const sw = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 3.1) * 0.3, swerve = (o.swerve || 0.3) * sw;
  ctx.save(); shakeCtx(ctx, t, 2 + (o.speed || 1) * 1.5);
  ctx.save(); ctx.translate(swerve * 90, 0);
  nightSky(ctx, '#0a1022', '#1a2440'); stars(ctx, 26, 51, 700);
  const city = o.city || 0, br = o.bridge || 0, hz = 980;
  if (city > 0) { ctx.globalAlpha = city; for (let i = 0; i < 26; i++) { ctx.fillStyle = ['#f3d98a', '#ffffff', '#ff8a5a'][i % 3]; ctx.fillRect(40 + rnd(i) * 1000, hz - 30 + rnd(i + 7) * 24, 6, 6); } station(ctx, W / 2 + 150, hz - 6, lerp(0.35, 0.9, br)); poly(ctx, [[-100, hz], [W + 100, hz], [W + 100, hz + 14], [-100, hz + 14]], '#16223a'); ctx.globalAlpha = 1; }
  if (city < 1) { ctx.globalAlpha = 1 - city; for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const z = ((i / 7 - t * 0.35 * (o.speed || 1)) % 1 + 1) % 1, q = (1 - z) * (1 - z); const x = W / 2 + sd * (90 + q * 760), y = hz - 40 - q * 120, r = 50 + q * 260; ctx.fillStyle = '#0c120f'; ctx.fillRect(x - 6 - q * 10, y, 12 + q * 20, 200 + q * 300); blob(ctx, x, y, r, i % 2 ? '#111a16' : '#0e1613'); }
    if (o.runner) { const rx = W / 2 - 330 + Math.sin(t * 2.2) * 30; if (flick(t, 7, 2)) { ctx.fillStyle = 'rgba(217,214,200,0.85)'; ctx.beginPath(); ctx.ellipse(rx, hz - 150, 15, 24, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#0a0a0c'; ctx.fillRect(rx - 22, hz - 126, 44, 110); } }
    ctx.globalAlpha = 1; }
  // Strasse + Scheinwerfer
  poly(ctx, [[W / 2 - 40, hz], [W / 2 + 40, hz], [W + 500, 1500], [-500, 1500]], '#191c22');
  poly(ctx, [[W / 2 - 30, hz + 10], [W / 2 + 30, hz + 10], [W / 2 + 330, 1500], [W / 2 - 330, 1500]], 'rgba(240,230,190,0.10)');
  for (let i = 0; i < 7; i++) { const z = ((i / 7 - t * 1.1 * (o.speed || 1)) % 1 + 1) % 1, q = (1 - z) * (1 - z), y = hz + q * 500; ctx.fillStyle = 'rgba(235,225,170,0.6)'; ctx.fillRect(W / 2 - 3 - q * 10, y, 6 + q * 20, 8 + q * 70); }
  if (br > 0) { ctx.globalAlpha = br; truss(ctx, 1, 520, 1100); ctx.globalAlpha = 1; }
  if (o.m > 0) fig(ctx, lenaFront, W / 2, hz + 10 + o.m * 150, lerp(60, 330, o.m), t, { neck: 1, mouth: 0.3 });
  ctx.restore();
  // Armaturenbrett, Tacho, Lenkrad, Haende
  poly(ctx, [[-100, 1250], [200, 1180], [880, 1180], [W + 100, 1250], [W + 100, H + 100], [-100, H + 100]], '#0b0e13');
  poly(ctx, [[-100, 0], [60, 0], [150, 1200], [-100, 1300]], '#0d1117'); poly(ctx, [[W + 100, 0], [W - 60, 0], [W - 150, 1200], [W + 100, 1300]], '#0d1117'); poly(ctx, [[-100, -100], [W + 100, -100], [W + 100, 330], [-100, 330]], '#0d1117');
  ctx.fillStyle = '#12161d'; rrect(ctx, 250, 1220, 580, 230, 90); ctx.fill();
  for (const [gx, v] of [[420, 0.55 + (o.speed || 1) * 0.12], [660, 0.3 + (o.speed || 1) * 0.2]]) { ctx.strokeStyle = '#2b3340'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(gx, 1350, 82, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke(); const a = Math.PI * (0.8 + 1.4 * v) + Math.sin(t * 9) * 0.02; ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx, 1350); ctx.lineTo(gx + Math.cos(a) * 70, 1350 + Math.sin(a) * 70); ctx.stroke(); }
  ctx.fillStyle = o.radio ? '#6dff9a' : '#2c7a48'; ctx.fillRect(910, 1300, 70, 26); ctx.font = '700 18px "Space Mono"'; ctx.fillStyle = '#0b0e13'; ctx.fillText('E-12', 920, 1320);
  ctx.save(); ctx.translate(W / 2, 1900); ctx.rotate(swerve * 0.5);
  ctx.strokeStyle = '#05070a'; ctx.lineWidth = 70; ctx.beginPath(); ctx.arc(0, 0, 430, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * 0.72, hx = Math.cos(a) * 430, hy = Math.sin(a) * 430; ctx.strokeStyle = C.hoodie; ctx.lineWidth = 120; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(sd * 520, 260); ctx.lineTo(hx + sd * 30, hy + 110); ctx.stroke(); ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(hx, hy, 76, 92, sd * 0.5, 0, 7); ctx.fill(); for (let i = 0; i < 4; i++) capsule(ctx, hx - 54 + i * 36, hy - 50, hx - 54 + i * 36, hy - 10, 30, mix('#cfa884', '#000000', 0.08)); }
  ctx.restore();
  ctx.restore(); dim(ctx, 0.2);
}
// Funkgeraet
function radio(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, 3);
  ctx.fillStyle = '#0b0e13'; ctx.fillRect(-60, -60, W + 120, H + 120);
  poly(ctx, [[-60, 300], [W + 60, 200], [W + 60, 560], [-60, 700]], '#131b2c');
  ctx.fillStyle = '#161b24'; rrect(ctx, 170, 760, 740, 520, 40); ctx.fill();
  ctx.fillStyle = '#0a2a18'; rrect(ctx, 230, 820, 430, 170, 16); ctx.fill();
  ctx.font = '700 54px "Space Mono"'; ctx.fillStyle = '#6dff9a'; ctx.fillText(o.label || 'EINHEIT 12', 258, 900);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = '#6dff9a'; const h = o.talk ? 8 + Math.abs(Math.sin(t * (9 + i) + i)) * 44 : 6; ctx.fillRect(258 + i * 26, 968 - h, 14, h); }
  ctx.fillStyle = flick(t, 4, 1) ? '#ff3b30' : '#5a1512'; ctx.beginPath(); ctx.arc(780, 860, 22, 0, 7); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#232a36'; ctx.beginPath(); ctx.arc(270 + i * 120, 1140, 40, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#05070a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(820, 1250); ctx.bezierCurveTo(900, 1500, 700, 1500, 720, 1700); ctx.stroke();
  if (o.hand) povArm(ctx, W + 60, H + 100, 740, 1560 + Math.sin(t * 5) * 10, 130);
  ctx.restore(); dim(ctx, 0.25);
}
function flames(ctx, x, y, w, h, t, seed) {
  for (let i = 0; i < 5; i++) { const fx = x + (i - 2) * w * 0.22, fh = h * (0.5 + rnd(Math.floor(t * 11) + seed + i * 3) * 0.6); poly(ctx, [[fx - w * 0.16, y], [fx + w * 0.16, y], [fx + Math.sin(t * 9 + i) * w * 0.08, y - fh]], i % 2 ? '#ff7a1a' : '#ffb02e'); }
  poly(ctx, [[x - w * 0.2, y], [x + w * 0.2, y], [x, y - h * 0.4]], '#ffe07a');
}
// Auf der Bruecke zu Fuss. o:{m:{x,s,arm,crumple,gone}, cops, bang, fire, burn, climb, embers, car}
function bridge(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, (o.bang || 0) * 12 + (o.fire ? 3 : 0));
  nightSky(ctx, '#090e1e', '#162038'); stars(ctx, 30, 61, 800);
  for (let i = 0; i < 22; i++) { ctx.fillStyle = ['#f3d98a', '#ffffff', '#ff8a5a'][i % 3]; ctx.fillRect(rnd(i) * W, 960 + rnd(i + 3) * 60, 6, 6); }
  station(ctx, 700, 1010, 0.8);
  poly(ctx, [[W / 2 - 120, 1040], [W / 2 + 120, 1040], [W + 400, H + 60], [-400, H + 60]], '#1c1f26');
  poly(ctx, [[W / 2 - 8, 1060], [W / 2 + 8, 1060], [W / 2 + 60, H], [W / 2 - 60, H]], 'rgba(235,225,170,0.35)');
  truss(ctx, 1, 420, 1150);
  for (const sd of [-1, 1]) { ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(W / 2 + sd * 260, 700, 12, 0, 7); ctx.fill(); }
  if (o.car) { ctx.fillStyle = '#e8ebf0'; poly(ctx, [[-60, 1250], [240, 1230], [300, 1560], [-60, 1640]], '#e8ebf0'); ctx.fillStyle = '#0d1016'; ctx.font = '700 44px "Space Mono"'; ctx.fillText('POLIZEI', 0, 1440); const bl = Math.floor(t * 5) % 2; ctx.fillStyle = bl ? 'rgba(255,40,40,0.10)' : 'rgba(40,90,255,0.12)'; ctx.fillRect(0, 0, W, H); }
  const F = o.fire || 0;
  if (F) for (let i = 0; i < 7; i++) flames(ctx, 150 + i * 135 + rnd(i) * 40, 1340 + (i % 3) * 90, 150, 230 * F, t, i * 11);
  const m = o.m;
  if (m && !m.gone) {
    const cr = m.crumple || 0;
    ctx.save(); ctx.translate(m.x + Math.sin(t * 30) * cr * 10, 1300); ctx.scale(1, 1 - cr * 0.62); ctx.rotate(cr * 0.5); ctx.translate(-m.x, -1300);
    if (o.burn) { ctx.save(); fig(ctx, lenaFront, m.x, 1300, m.s, t, { neck: 1, mouth: 1, run: 1 }); ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); flames(ctx, m.x, 1300 - m.s * 0.6, m.s * 0.9, m.s * 1.4, t, 77); }
    else fig(ctx, lenaFront, m.x, 1300, m.s, t, { neck: 1, mouth: m.mouth == null ? 0.4 : m.mouth });
    if (m.arm) { capsule(ctx, m.x + m.s * 0.2, 1300 - m.s * 1.36, m.x + m.s * 0.75, 1300 - m.s * 1.3 + Math.sin(t * 2) * 10, m.s * 0.05, C.skin); for (let i = -1; i <= 1; i++) capsule(ctx, m.x + m.s * 0.75, 1300 - m.s * 1.3, m.x + m.s * 0.9, 1300 - m.s * 1.3 + i * m.s * 0.06, m.s * 0.016, C.skin); }
    ctx.restore();
  }
  if (o.climb != null) { const c = o.climb, x = lerp(700, 900, c), y = lerp(1000, 380, c); fig(ctx, crawler, x, y, lerp(230, 120, c), t, { rot: -0.9, speed: 12 }); flames(ctx, x - 20, y - 60, 90, 130, t, 5); }
  const n = o.cops || 0;
  for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, x = W / 2 + sd * (230 + Math.floor(i / 2) * 150), y = 1420 + Math.floor(i / 2) * 110; fig(ctx, cop, x, y, 300 + Math.floor(i / 2) * 60, t, { aim: true, flip: sd > 0, back: false, col: F ? '#0b0d12' : '#1b2333' }); if (o.shoot && flick(t, 8, i * 5)) flash(ctx, x - sd * 250, y - 410, 34); }
  if (o.down) fig(ctx, cop, 400, 1560, 300, t, { rot: 1.5, col: '#0b0d12' });
  if (F) { const g = ctx.createRadialGradient(W / 2, 1350, 0, W / 2, 1350, 1100); g.addColorStop(0, `rgba(255,140,40,${0.34 * F})`); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (o.embers) for (let i = 0; i < 40; i++) { const q = ((t * 0.12 + rnd(i)) % 1); ctx.fillStyle = `rgba(255,150,50,${(1 - q) * 0.8})`; ctx.fillRect(rnd(i * 3) * W + Math.sin(t + i) * 30, 1500 - q * 1100, 6, 6); }
  if (o.pov) { povArm(ctx, W + 80, H + 100, 760, 1620 + Math.sin(t * 4) * 14, 120); }
  ctx.restore(); dim(ctx, F ? 0.08 : 0.22);
}
// die echte Lena ganz nah. o:{glow, odd, hug}
function lenaClose(ctx, t, o) {
  nightSky(ctx, '#090e1e', '#162038'); stars(ctx, 20, 71, 700);
  truss(ctx, 1.2, 300, 1300);
  if (o.glow) { for (let i = 0; i < 5; i++) flames(ctx, 100 + i * 220, 1500, 170, 240, t, i * 9); const g = ctx.createRadialGradient(W / 2, 1500, 0, W / 2, 1500, 1200); g.addColorStop(0, 'rgba(255,140,40,0.4)'); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  fig(ctx, lenaFront, W / 2 + wob(t, 3) * 5, 3150, 1600, t, { neck: o.odd || 0, mouth: 0 });
  if (o.hug) for (const sd of [-1, 1]) { ctx.strokeStyle = C.sleeve; ctx.lineWidth = 150; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(W / 2 + sd * 330, 1250); ctx.quadraticCurveTo(W / 2 + sd * 560, 1600, W / 2 + sd * lerp(700, 380, ease(o.hug)), H + 40); ctx.stroke(); }
  dim(ctx, 0.22);
}

export const SHOTS4 = {
  seat: (ctx, t, p) => { ctx.save(); ctx.translate(lerp(-420, 0, ease(p)), lerp(260, 0, ease(p))); ctx.rotate(lerp(-0.22, 0, ease(p))); drive(ctx, t, { speed: 0.01, swerve: 0.1 }); ctx.restore(); },
  drive: (ctx, t, p, u, f) => drive(ctx, t, { speed: f.gas ? 1.6 : 1, swerve: f.slip ? 1.1 : 0.4, runner: !!f.runner }),
  radio: (ctx, t, p, u, f) => radio(ctx, t, { talk: !f.silent, hand: !!f.hand, label: f.unit4 ? 'EINHEIT 4' : 'EINHEIT 12' }),
  driveCity: (ctx, t, p, u, f) => drive(ctx, t, { speed: 1.7, swerve: 0.4, city: ease(k(f.ends, t, 2.5)), bridge: ease(k(f.bridge, t, 2.0)) * 0.6 }),
  driveBridge: (ctx, t, p, u, f) => drive(ctx, t, { speed: lerp(1.5, 0.15, ease(p)), swerve: 0.3, city: 1, bridge: 1, m: lerp(0.12, 1, ease(p)), radio: true }),
  bridgeCall: (ctx, t, p, u, f) => bridge(ctx, t, { m: { x: 540, s: lerp(330, 420, p), arm: true, mouth: 0.25 + Math.abs(Math.sin(t * 6)) * 0.3 }, pov: !!f.walk }),
  bridgeBang: (ctx, t, p, u, f) => bridge(ctx, t, { m: { x: 540, s: 430, crumple: ease(k(f.fall, t, 1.2)), mouth: 1 }, bang: 0.4 + Math.abs(Math.sin(t * 17)) * 0.6, cops: f.cops ? 4 : 0, car: true }),
  lenaReal: (ctx, t, p, u, f) => { lenaClose(ctx, t, { hug: clamp(u / 1.2) }); const fl = 1 - clamp(u / 0.5); if (fl > 0) { ctx.fillStyle = `rgba(255,252,240,${fl})`; ctx.fillRect(0, 0, W, H); } },
  bridgeLine: (ctx, t, p, u, f) => bridge(ctx, t, { m: { x: lerp(540, 600, p), s: lerp(430, 520, ease(p)), mouth: 1, crumple: 0 }, cops: 4, shoot: !!f.shoot, car: true, fire: ease(k(f.fire, t, 0.8)), burn: !!f.fire }),
  bridgeFire: (ctx, t, p, u, f) => bridge(ctx, t, { m: (f.gone || f.climb || f.back) ? null : { x: 540 + Math.sin(t * 8) * (f.dead ? 0 : 60), s: 430, crumple: f.dead ? 0.8 : 0, mouth: 1 }, burn: true, fire: 1, cops: 4, shoot: !!f.shoot, down: !!f.down, climb: f.climb ? ease(k(f.climb, t, 3)) : (f.back ? 1 - ease(k(f.back, t, 1.5)) : null) }),
  embers: (ctx, t, p) => bridge(ctx, t, { fire: lerp(0.5, 0.15, p), cops: 2, embers: true }),
  lenaEnd: (ctx, t, p, u, f) => lenaClose(ctx, t, { glow: true, hug: 1, odd: ease(seg(p, 0.45, 1)) * 0.16 }),
  theEnd: (ctx, t, p, u) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = clamp(u / 0.4); ctx.font = '400 150px "Anton"'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('THE', W / 2 - 150, H / 2); ctx.fillStyle = '#ff3b2a'; ctx.fillText('END', W / 2 + 130, H / 2); ctx.textAlign = 'left'; ctx.globalAlpha = 1; },
};
