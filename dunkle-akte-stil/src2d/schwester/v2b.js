// Ueberarbeitung Akt 5: Bruecke, Polizeilinie, Feuer und das Ende mit allen Figuren.
import { W, H, clamp, lerp, ease, easeOut, seg, rnd, poly, rrect } from '../engine.js';
import { C } from './scene.js';
import { k, shakeCtx, stars, dim, povArm } from './s2.js';
import { SHOTS4 } from './s4.js';
import { POSE, LOOK } from './rig.js';
import { sky, glow, man, shadow, pool, splat, flashAt, ground, povLegs, cruiser, beat } from './v2a.js';

const blink = (t, hz = 5) => Math.floor(t * hz) % 2;
export function flame(ctx, x, y, s, t, seed = 0) {
  for (const [c, q] of [['#c9400c', 1], ['#ff8f1a', 0.72], ['#ffd76a', 0.44], ['#fff3c2', 0.2]]) {
    const w = s * 0.36 * q, h = s * q * (0.85 + 0.28 * Math.sin(t * 11 + seed * 3 + q * 5)), sx = Math.sin(t * 7 + seed + q * 2) * s * 0.14 * q;
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 1.15, y - h * 0.5, x + sx, y - h); ctx.quadraticCurveTo(x + w * 1.15, y - h * 0.45, x + w, y); ctx.closePath(); ctx.fill();
  }
}
function fireGlow(ctx, x, y, r, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, r, '255,130,40', a); ctx.restore(); }
function sparks(ctx, x, y, s, t, n = 14) { for (let i = 0; i < n; i++) { const q = (t * (0.5 + rnd(i) * 0.6) + rnd(i * 3)) % 1; ctx.fillStyle = `rgba(255,${170 + Math.floor(rnd(i * 5) * 70)},80,${1 - q})`; ctx.fillRect(x + (rnd(i * 7) - 0.5) * s * (0.6 + q) + Math.sin(t * 3 + i) * 12, y - q * s * 2.4, 5, 5); } }

// Tankstelle am anderen Ufer
function station(ctx, x, y, s) {
  glow(ctx, x, y - 30 * s, 360 * s, '255,240,200', 0.28);
  ctx.fillStyle = '#1b2230'; ctx.fillRect(x + 60 * s, y - 70 * s, 150 * s, 70 * s); ctx.fillStyle = '#f0d98c'; ctx.fillRect(x + 76 * s, y - 52 * s, 60 * s, 36 * s); ctx.fillStyle = '#2a1a16'; ctx.fillRect(x + 150 * s, y - 50 * s, 30 * s, 50 * s);
  ctx.fillStyle = '#e9e6dc'; ctx.fillRect(x - 170 * s, y - 96 * s, 250 * s, 18 * s); ctx.fillStyle = '#b3271f'; ctx.fillRect(x - 170 * s, y - 104 * s, 250 * s, 9 * s);
  ctx.fillStyle = '#8d939c'; ctx.fillRect(x - 150 * s, y - 80 * s, 7 * s, 80 * s); ctx.fillRect(x + 54 * s, y - 80 * s, 7 * s, 80 * s);
  for (const px of [-110, -40]) { ctx.fillStyle = '#c9ccd0'; ctx.fillRect(x + px * s, y - 34 * s, 22 * s, 34 * s); ctx.fillStyle = '#b3271f'; ctx.fillRect(x + px * s, y - 34 * s, 22 * s, 8 * s); }
  ctx.fillStyle = '#12161e'; ctx.fillRect(x + 230 * s, y - 150 * s, 8 * s, 150 * s); ctx.fillStyle = '#b3271f'; ctx.fillRect(x + 212 * s, y - 170 * s, 46 * s, 40 * s); ctx.fillStyle = '#fff'; ctx.fillRect(x + 220 * s, y - 158 * s, 30 * s, 6 * s);
}
// Grundbild Bruecke. g = Boden-Projektion
const BG = () => ground(860, 1.25, 1500);
function bridgeBase(ctx, t, o = {}) {
  const g = BG(), hz = 860, fire = o.fire || 0;
  sky(ctx, '#05081a', fire ? '#2a1a26' : '#121a34', hz + 60); stars(ctx, 60, 81, hz - 80);
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.arc(850, 300, 34, 0, 7); ctx.fill(); glow(ctx, 850, 300, 190, '233,220,192', 0.22);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#f3d98a', '#ffffff', '#ff8a5a'][i % 3]; ctx.fillRect(rnd(i) * W, hz - 34 + rnd(i + 7) * 26, 5, 5); }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = '#0c1120'; const x = i * 200 - 30, h = 40 + rnd(i * 9) * 90; ctx.fillRect(x, hz - h, 150, h); for (let j = 0; j < 8; j++) if (rnd(i * 31 + j) > 0.5) { ctx.fillStyle = '#e8cf86'; ctx.fillRect(x + 14 + (j % 4) * 32, hz - h + 12 + Math.floor(j / 4) * 26, 12, 14); } }
  station(ctx, 700, hz, 0.8);
  ctx.fillStyle = '#070b16'; ctx.fillRect(-200, hz, W + 400, H);                                   // Fluss
  for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(240,215,150,0.13)'; ctx.fillRect(rnd(i * 3) * W, hz + 20 + rnd(i * 5) * 300, 60 + rnd(i) * 90, 4); }
  // Fahrbahn
  const P = (x, z) => { const q = g(x, z); return [q.x, q.y]; };
  poly(ctx, [P(-5, 60), P(5, 60), P(5, 1.2), P(-5, 1.2)], '#24272e'); poly(ctx, [P(-5, 60), P(-4, 60), P(-4, 1.2), P(-5, 1.2)], '#3b3f47'); poly(ctx, [P(4, 60), P(5, 60), P(5, 1.2), P(4, 1.2)], '#3b3f47');
  for (let z = 3; z < 50; z += 4) poly(ctx, [P(-0.07, z + 1.8), P(0.07, z + 1.8), P(0.07, z), P(-0.07, z)], 'rgba(220,205,140,0.6)');
  if (fire) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = g(o.fx || 0, o.fz || 8); glow(ctx, q.x, q.y, 900, '255,120,30', 0.3 * fire); ctx.restore(); }
  // Fachwerk: Pfosten, Diagonalen, Obergurt, Querriegel, Gelaender, Lampen
  const zs = [38, 30, 22, 14, 6], Hh = 7;
  const beam = (a, b, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
  const top = (x, z) => { const q = g(x, z); return { x: q.x, y: q.y - Hh * q.s, s: q.s }; };
  for (let i = 0; i < zs.length; i++) {
    const z = zs[i], zn = zs[i + 1];
    beam(top(-5, z), top(5, z), 0.3 * g(0, z).s, '#0f141f');
    for (const sd of [-1, 1]) {
      const b = g(sd * 5, z), tp = top(sd * 5, z);
      if (zn) { beam(tp, top(sd * 5, zn), 0.34 * b.s, '#101622'); beam(b, top(sd * 5, zn), 0.22 * b.s, '#151c2a'); }
      else { beam(tp, { x: tp.x + sd * 900, y: tp.y - 500 }, 0.34 * b.s, '#101622'); beam(b, { x: b.x + sd * 700, y: b.y - 1500 }, 0.22 * b.s, '#151c2a'); }
      beam(b, tp, 0.3 * b.s, fire ? '#2a2026' : '#1a2231');
      const lp = { x: b.x - sd * 0.5 * b.s, y: b.y - 4.6 * b.s }; ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(lp.x, lp.y, Math.max(3, 0.1 * b.s), 0, 7); ctx.fill(); glow(ctx, lp.x, lp.y, 1.6 * b.s, '255,226,160', 0.4);
    }
  }
  for (const sd of [-1, 1]) { for (let z = 2; z < 46; z += 2) { const b = g(sd * 4.1, z); ctx.fillStyle = '#4a505b'; ctx.fillRect(b.x - 0.03 * b.s, b.y - 1.05 * b.s, 0.06 * b.s, 1.05 * b.s); } const a = g(sd * 4.1, 1.2), b2 = g(sd * 4.1, 46); beam({ x: a.x, y: a.y - 1.05 * a.s }, { x: b2.x, y: b2.y - 1.05 * b2.s }, 7, '#5b616d'); beam({ x: a.x, y: a.y - 0.55 * a.s }, { x: b2.x, y: b2.y - 0.55 * b2.s }, 4, '#454b56'); }
  if (o.cars) { for (const [x, z, fl] of [[-2.6, 26, false], [2.4, 23, true]]) { const q = g(x, z); cruiser(ctx, q.x, q.y, q.s, t + x, { flip: fl }); } ctx.fillStyle = blink(t) ? 'rgba(255,40,40,0.07)' : 'rgba(60,100,255,0.09)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
  return g;
}
// Figur auf dem Boden platzieren
function put(ctx, g, x, z, P, L, flip, rot) { const q = g(x, z); if (!rot) shadow(ctx, q.x, q.y, q.s * 0.42, 0.5); man(ctx, q.x, q.y, q.s, P, L, flip, rot); return q; }
// brennendes Wesen
function burning(ctx, g, x, z, t, P, o = {}) {
  const q = g(x, z); fireGlow(ctx, q.x, q.y - q.s, q.s * 4.2, 0.55);
  shadow(ctx, q.x, q.y, q.s * 0.5); man(ctx, q.x, q.y + (o.dy || 0), q.s, { ...P, t, neck: 1, mouth: 1, burn: 1 }, LOOK.lena, false, o.rot);
  const top = o.low ? 0.5 : 1.7; for (let i = 0; i < 9; i++) flame(ctx, q.x + ((i * 0.37) % 1 - 0.5) * q.s * (o.low ? 1.6 : 0.6), q.y + (o.dy || 0) - q.s * (o.low ? 0.1 : 0.1 + (i % 4) * 0.38), q.s * (0.4 + rnd(i) * 0.4), t, i);
  sparks(ctx, q.x, q.y - q.s * top, q.s, t); return q;
}
function groundFires(ctx, g, t, n, a = 1) { for (let i = 0; i < n; i++) { const q = g((rnd(i * 3) - 0.5) * 7, 4 + rnd(i * 7) * 12); fireGlow(ctx, q.x, q.y, q.s * 1.6, 0.25 * a); flame(ctx, q.x, q.y, q.s * (0.35 + rnd(i) * 0.5) * a, t, i * 5); } }
// Polizei-Posen
const copAim = (t, fire, seed = 0) => { const kick = fire ? Math.max(0, Math.sin(t * (15 + seed * 3) + seed * 2)) ** 5 : 0; return { ...POSE.aim(t + seed, kick), t, flash: kick > 0.6, head: { brow: -0.7, open: fire ? 0.7 : 0.2 } }; };
const copBang = (t, seed = 0) => { const b = Math.max(0, Math.sin(t * 9 + seed * 2)); return { face: 's', hip: [0, 1.0], lean: 0.04 + b * 0.06, feet: [[-0.13, 0], [0.15, 0]], hands: [[0.3, 1.08], [0.36, 1.82 - b * 0.75]], baton: 1, batonAng: 0.5 - b * 1.3, t, head: { brow: 0.6, open: 0.8 } }; };
function line(ctx, g, t, o) { // Polizeilinie links und rechts
  const L = [[-3.3, 9.5], [-2.9, 6.3], [3.2, 8.6], [3.0, 5.6], [-3.5, 13], [3.5, 12]];
  for (let i = L.length - 1; i >= 0; i--) {
    if (o.skip && o.skip.includes(i)) continue;
    const [x, z] = L[i], left = x < 0, arrive = o.arrive == null ? 1 : clamp(o.arrive * 1.4 - i * 0.08);
    const zz = lerp(z + 14, z, ease(arrive));
    const P = arrive < 1 ? { ...POSE.walk(t * 10 + i, 'f', 1.5), t, head: { brow: -0.5 } } : o.mode === 'bang' ? copBang(t, i) : o.mode === 'stand' ? { ...POSE.stand(t + i, 's'), t, head: { brow: -0.4 } } : o.mode === 'fire' && o.adv > 0 && o.adv < 0.6 ? { ...copAim(t, true, i), ...(({ hip, lean, feet }) => ({ hip, lean, feet }))(POSE.aimWalk(t * 2.4 + i * 1.3)) } : copAim(t, o.mode === 'fire', i);
    put(ctx, g, x + (o.mode === 'fire' ? (left ? 1 : -1) * (o.adv || 0) : 0), zz, P, i % 2 ? LOOK.cop2 : LOOK.cop, arrive >= 1 && (o.mode === 'bang' ? left : !left));
    if (arrive >= 1 && o.mode === 'bang') { const q = g(x + (left ? -0.9 : 0.9), zz), b = Math.max(0, Math.sin(t * 9 + i * 2)); if (b < 0.25) { ctx.strokeStyle = `rgba(255,255,255,${0.5 - b * 2})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(q.x, q.y - q.s * 1.05, q.s * (0.2 + (0.25 - b) * 2), 0, 7); ctx.stroke(); } }
  }
}
function carDoor(ctx) { poly(ctx, [[-100, 1180], [330, 1260], [420, H + 100], [-100, H + 100]], '#0b0d12'); poly(ctx, [[-100, 1180], [330, 1260], [316, 1300], [-100, 1230]], '#1a1e27'); poly(ctx, [[-100, 700], [150, 880], [330, 1260], [300, 1262], [130, 930], [-100, 780]], '#0e1118'); }

function bridge(ctx, t, o) {
  ctx.save(); shakeCtx(ctx, t, o.shake || 0);
  const g = bridgeBase(ctx, t, o);
  if (o.draw) o.draw(g);
  ctx.restore();
  if (o.pov === 'legs') povLegs(ctx, t, { y: 150 }); else if (o.pov === 'door') carDoor(ctx);
  dim(ctx, o.dim == null ? 0.14 : o.dim);
}
// echte Lena, von einem Beamten zurueckgehalten
function lenaHeld(ctx, g, x, z, t, reach) {
  const q = g(x + 0.42, z + 0.25); man(ctx, q.x, q.y, q.s, { ...POSE.stand(t, 'f'), t, rawHands: true, hands: [[-0.5, 1.2], [0.1, 0.9]], head: { brow: 0.5, open: 0.5 } }, LOOK.cop);
  const q2 = g(x, z); shadow(ctx, q2.x, q2.y, q2.s * 0.4);
  man(ctx, q2.x, q2.y, q2.s, { ...POSE.stand(t, 'f'), t, lean: -0.12 + Math.sin(t * 5) * 0.03, rawHands: true, hands: [[-0.45 - reach * 0.1, 1.2 + reach * 0.25 + Math.sin(t * 6) * 0.05], [0.2, 1.0]], head: { brow: -1, open: 0.6 + Math.abs(Math.sin(t * 7)) * 0.4, tears: 1 } }, LOOK.lena);
}

export const SHOTSV2B = {
  // Blut an den Haenden und am Knie waehrend der Fahrt
  ...Object.fromEntries(['drive', 'driveCity', 'driveBridge'].map((n) => [n, (ctx, t, p, u, f) => {
    SHOTS4[n](ctx, t, p, u, f);
    const sw = (Math.sin(t * 1.3) * 0.5 + Math.sin(t * 3.1) * 0.3) * (f.slip ? 1.1 : 0.4) * 0.5;
    for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * 0.72 + sw, x = W / 2 + Math.cos(a) * 430, y = 1900 + Math.sin(a) * 430; splat(ctx, x + sd * 10, y + 10, 20, sd + 3); ctx.strokeStyle = '#7c0d12'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(W / 2, 1900, 430, a + sd * 0.16, a + sd * 0.34, sd < 0); ctx.stroke(); }
    ctx.fillStyle = '#232a36'; ctx.beginPath(); ctx.ellipse(950, 1900, 190, 150, -0.3, 0, 7); ctx.fill(); splat(ctx, 930, 1840, 60, 7, '#8f1016'); poly(ctx, [[906, 1842], [940, 1790], [954, 1804]], '#e9e3d2');
  }])),
  // "Komm mit, Lena. Steig aus dem Auto." – es steht mitten auf der Bruecke
  bridgeCall: (ctx, t, p, u, f) => { const w = f.walk ? ease(k(f.walk, t, 4)) : 0; bridge(ctx, t, { pov: w > 0.15 ? 'legs' : 'door', cars: false, shake: f.walk ? Math.abs(Math.sin(t * 4)) * 5 : 0, draw: (g) => { put(ctx, g, 0, lerp(10, 6.5, w), { ...POSE.stand(t, 'f'), t, neck: 0.75, mouth: 0.2 + Math.abs(Math.sin(t * 6)) * 0.3, rawHands: true, hands: [[-0.42, 0.45], [0.55 + Math.sin(t * 2.4) * 0.08, 1.15 + Math.sin(t * 4.8) * 0.06]] }, LOOK.lena); } }); if (f.walk) { povArm(ctx, W - 20, H + 140, W - 190, 1560 + Math.sin(t * 4) * 20, 110); } },
  // Die Polizei haemmert auf das Gelaender, es zerfaellt
  bridgeBang: (ctx, t, p, u, f) => { const fall = f.fall ? ease(k(f.fall, t, 1.2)) : 0; bridge(ctx, t, { pov: 'legs', cars: true, shake: 6 + Math.abs(Math.sin(t * 9)) * 8, draw: (g) => {
    line(ctx, g, t, { mode: 'bang', arrive: clamp(u / 2.2) });
    const P = fall > 0.4 ? { ...POSE.kneel('f'), t, neck: 1, mouth: 1, rawHands: true, hands: [[-0.16, 1.55 + Math.sin(t * 22) * 0.04], [0.2, 1.55 - Math.sin(t * 22) * 0.04]], tilt: Math.sin(t * 19) * 0.25 } : { ...POSE.stand(t, 'f'), t, neck: 1, mouth: 1, lean: Math.sin(t * 13) * 0.12, rawHands: true, hands: [[-0.2, 1.6], [0.24, 1.6]] };
    put(ctx, g, Math.sin(t * 17) * 0.08, 6.5, P, LOOK.lena);
    if (f.cops) { const e = ease(k(f.cops, t, 1.6)), q = g(lerp(6, 1.9, e), 2.6); man(ctx, q.x, q.y, q.s, { ...POSE.walk(t * 9, 's', 1.4), t, head: { brow: -0.6, open: 0.8 } }, LOOK.cop2, true); }
  } }); },
  // "Lena. Ich bin hier, Kleiner." – die echte Lena hinter der Polizeilinie
  lenaReal: (ctx, t, p, u) => { bridge(ctx, t, { pov: 'legs', cars: true, shake: 3, draw: (g) => {
    line(ctx, g, t, { mode: 'bang', skip: [3] });
    put(ctx, g, 0, 7.5, { ...POSE.kneel('f'), t, neck: 1, mouth: 1, rawHands: true, hands: [[-0.16, 1.55], [0.2, 1.55]], tilt: Math.sin(t * 19) * 0.2 }, LOOK.lena);
    lenaHeld(ctx, g, lerp(2.4, 0.75, ease(clamp(u / 1.2))), 3.3, t, clamp(u / 1.5));
  } }); },
  // Es will zum Kind. Feuer frei. Verbrennt es.
  bridgeLine: (ctx, t, p, u, f) => { const fi = f.fire ? clamp((t - f.fire) / 0.8) : 0, z = lerp(7.5, 5.2, ease(clamp(p * 1.5))); bridge(ctx, t, { pov: 'legs', cars: true, fire: fi, fz: z, shake: (f.shoot ? 5 : 2) + fi * 8, draw: (g) => {
    line(ctx, g, t, { mode: f.shoot ? 'fire' : 'aim', skip: [3], adv: f.shoot ? clamp((t - f.shoot) * 0.1, 0, 0.6) : 0 });
    lenaHeld(ctx, g, 1.0, 3.9, t, 1);
    if (fi > 0) { burning(ctx, g, 0, z, t, { ...POSE.walk(t * 9, 'f', 1.2), rawHands: true, hands: [[-0.7, 1.3 + Math.sin(t * 15) * 0.4], [0.7, 1.3 - Math.sin(t * 15) * 0.4]] }); const a = g(-2.9, 6.3), b = g(0, z); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,150,40,${0.7 * (1 - fi)})`; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x + 70, a.y - a.s * 1.35); ctx.lineTo(b.x, b.y - b.s); ctx.stroke(); ctx.restore(); }
    else { const q = put(ctx, g, Math.sin(t * 3) * 0.2, z, { ...POSE.walk(t * 4, 'f', 0.9), t, neck: 1, mouth: 1, blood: 1, rawHands: true, hands: [[-0.35, 0.6], [0.3, 1.25]] }, LOOK.lena); if (f.shoot) for (let i = 0; i < 3; i++) if (rnd(i + Math.floor(t * 12)) > 0.5) splat(ctx, q.x + (rnd(i * 7 + Math.floor(t * 12)) - 0.5) * q.s * 0.4, q.y - q.s * (0.7 + rnd(i * 9 + Math.floor(t * 12)) * 0.6), q.s * 0.035, i, '#120a0c'); }
  } }); },
  // Brennt – scheint tot – packt einen Beamten – klettert auf den Traeger – kommt zurueck
  bridgeFire: (ctx, t, p, u, f) => { bridge(ctx, t, { pov: 'legs', cars: true, fire: 1, fz: 5.4, shake: f.dead ? 2 : 7, draw: (g) => {
    groundFires(ctx, g, t, f.dead ? 3 : 7);
    const thrown = f.down ? t - f.down : -1;
    line(ctx, g, t, { mode: f.shoot ? 'fire' : 'aim', skip: f.down ? [3, 1] : [3], adv: 0.6 });
    lenaHeld(ctx, g, 1.0, 3.9, t, 1);
    if (f.down) { // Mann am Boden: fliegt, bleibt liegen, Blutlache
      const e = clamp(thrown / 0.9), q = g(lerp(-0.6, -2.3, e), lerp(5.4, 3.6, e)), air = Math.sin(e * Math.PI) * 420;
      if (e >= 1) pool(ctx, q.x + 40, q.y + 12, q.s * 0.5 * clamp((thrown - 0.9) / 3 + 0.3), q.s * 0.1);
      man(ctx, q.x, q.y - air, q.s, { ...POSE.stand(t, 'f'), t, blood: 1, rawHands: true, hands: [[-0.5, 1.5], [0.5, 1.3]], head: { open: e < 1 ? 1 : 0.2, brow: -1, blink: e >= 1 } }, LOOK.cop2, false, e < 1 ? e * 5 : 1.5);
    }
    if (f.back) { const e = easeOut(clamp((t - f.back) / 0.5)), q = g(-1.5, 6); burning(ctx, g, lerp(-4.6, -1.5, e), 6, t, { ...POSE.stand(t, 'f'), rawHands: true, hands: [[-0.7, 1.9], [0.7, 1.9]] }, { dy: lerp(-q.s * 6.5, 0, e) }); }
    else if (f.climb) { const e = ease(clamp((t - f.climb) / 3.2)), q = g(-4.9, 6); burning(ctx, g, lerp(-1, -4.9, clamp(e * 3)), 6, t, { ...POSE.walk(t * 12, 'f', 1.3), rawHands: true, hands: [[-0.3, 2.0 + Math.sin(t * 12) * 0.2], [0.3, 2.0 - Math.sin(t * 12) * 0.2]] }, { dy: -q.s * 6.5 * clamp((e - 0.2) / 0.8), rot: -0.25 }); }
    else if (f.dead) burning(ctx, g, 0, 5.4, t, { ...POSE.stand(t, 'f'), rawHands: true, hands: [[-0.5, 1.4], [0.6, 1.2]] }, { rot: 1.45, low: true });
    else burning(ctx, g, Math.sin(t * 7) * 0.5 - (thrown >= 0 ? 0.6 : 0), 5.4, t, { ...POSE.walk(t * 11, 'f', 1.4), rawHands: true, hands: [[-0.8, 1.3 + Math.sin(t * 14) * 0.5], [0.8, 1.3 - Math.sin(t * 14) * 0.5]] });
  } }); },
  // Danach: verkohlter Rest, Beamte, Lena laeuft zu dir
  embers: (ctx, t, p, u) => { bridge(ctx, t, { pov: 'legs', cars: true, fire: 0.45, fz: 6, shake: 0, draw: (g) => {
    groundFires(ctx, g, t, 5, 0.6);
    const h = g(0, 6.2); pool(ctx, h.x, h.y, h.s * 0.9, h.s * 0.16, '#060506'); ctx.fillStyle = '#0c0908'; ctx.beginPath(); ctx.ellipse(h.x, h.y - h.s * 0.14, h.s * 0.55, h.s * 0.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(h.x + h.s * 0.3, h.y - h.s * 0.3, h.s * 0.2, h.s * 0.16, 0.4, 0, 7); ctx.fill(); flame(ctx, h.x - h.s * 0.2, h.y - h.s * 0.2, h.s * 0.3, t, 3);
    for (let i = 0; i < 5; i++) { const q = (t * 0.25 + i * 0.2) % 1; ctx.fillStyle = `rgba(70,70,78,${0.35 * (1 - q)})`; ctx.beginPath(); ctx.arc(h.x + Math.sin(t + i) * 30, h.y - h.s * (0.3 + q * 2.2), h.s * (0.15 + q * 0.35), 0, 7); ctx.fill(); }
    line(ctx, g, t, { mode: 'stand', skip: [3, 1] });
    const d = g(-2.3, 3.6); pool(ctx, d.x + 40, d.y + 12, d.s * 0.5, d.s * 0.1); man(ctx, d.x, d.y, d.s, { ...POSE.stand(t, 'f'), t, blood: 1, head: { blink: 1 } }, LOOK.cop2, false, 1.5);
    put(ctx, g, -2.9, 4.4, { ...POSE.kneel('s'), t, head: { brow: -0.6 } }, LOOK.cop);
    const z = lerp(4.6, 3.0, ease(p)); put(ctx, g, lerp(2.6, 0.9, ease(p)), z, { ...POSE.walk(t * 8, 'f', 1.3), t, head: { brow: -1, open: 0.5, tears: 1 } }, LOOK.lena);
  } }); },
  // "Es ist vorbei, Kleiner." – sie kniet sich zu dir, alle sind zu sehen
  lenaEnd: (ctx, t, p, u) => { const hug = ease(seg(p, 0.5, 1)), eyes = seg(p, 0.72, 1); bridge(ctx, t, { pov: null, cars: true, fire: 0.35, fz: 6, shake: 0, dim: 0.1, draw: (g) => {
    groundFires(ctx, g, t, 4, 0.5);
    const h = g(-1.2, 7); pool(ctx, h.x, h.y, h.s * 0.9, h.s * 0.16, '#060506'); ctx.fillStyle = '#0c0908'; ctx.beginPath(); ctx.ellipse(h.x, h.y - h.s * 0.14, h.s * 0.55, h.s * 0.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(h.x + h.s * 0.3, h.y - h.s * 0.3, h.s * 0.2, h.s * 0.16, 0.4, 0, 7); ctx.fill();
    if (eyes > 0) for (const dx of [-0.04, 0.06]) { ctx.fillStyle = `rgba(255,170,60,${eyes})`; ctx.beginPath(); ctx.arc(h.x + h.s * (0.3 + dx), h.y - h.s * 0.32, h.s * 0.02, 0, 7); ctx.fill(); }
    line(ctx, g, t, { mode: 'stand', skip: [3, 1] });
    const d = g(-2.6, 4.2); pool(ctx, d.x + 40, d.y + 12, d.s * 0.5, d.s * 0.1); man(ctx, d.x, d.y, d.s, { ...POSE.stand(t, 'f'), t, blood: 1, head: { blink: 1 } }, LOOK.cop2, false, 1.5); put(ctx, g, -3.3, 5, { ...POSE.kneel('s'), t, head: { brow: -0.6 } }, LOOK.cop);
    put(ctx, g, 3.4, 4.6, { ...POSE.stand(t, 'f'), t, head: { brow: -0.3 } }, LOOK.cop);
  } });
    // Lena kniet direkt vor dir, Arme oeffnen sich zur Umarmung
    const s = lerp(820, 1250, hug), y = lerp(1700, 2150, hug);
    man(ctx, W / 2 + 40, y, s, { ...POSE.kneel('f'), t, lean: 0.03, rawHands: true, hands: [[-0.36 - hug * 0.5, lerp(0.75, 0.55, hug)], [0.36 + hug * 0.5, lerp(0.75, 0.55, hug)]], head: { brow: -0.8, open: 0.25 + Math.abs(Math.sin(t * 6)) * 0.25 * (1 - hug), tears: 1, smile: hug } }, LOOK.lena);
    if (hug < 0.6) { ctx.globalAlpha = 1 - hug / 0.6; povLegs(ctx, t, { y: 230 }); ctx.globalAlpha = 1; }
    dim(ctx, hug * 0.8);
  },
};
