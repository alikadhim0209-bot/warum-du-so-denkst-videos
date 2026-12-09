// Gelenk-Rig fuer alle Figuren: Mensch (Polizei, Lena, Kind) und Monster.
// Einheiten: Meter, y nach oben (Aufruf ueber fig() mit scale(s,-s)). Fuesse stehen bei y = 0.
import { clamp, lerp } from '../engine.js';

const PI = Math.PI;
function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function dk(h, a) { const c = rgb(h); return `rgb(${Math.round(c[0] * (1 - a))},${Math.round(c[1] * (1 - a))},${Math.round(c[2] * (1 - a))})`; }
export function mx(a, b, t) { const A = rgb(a), B = rgb(b); return '#' + [0, 1, 2].map((i) => Math.round(lerp(A[i], B[i], clamp(t))).toString(16).padStart(2, '0')).join(''); }

// Zwei-Knochen-IK: liefert Gelenk (j) und erreichbares Ende (e)
export function ik(ax, ay, bx, by, l1, l2, s) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-4;
  const mxl = l1 + l2 - 1e-3, mnl = Math.abs(l1 - l2) + 1e-3;
  const d2 = clamp(d, mnl, mxl); dx *= d2 / d; dy *= d2 / d; d = d2;
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const ang = Math.atan2(dy, dx) + s * a;
  return { jx: ax + Math.cos(ang) * l1, jy: ay + Math.sin(ang) * l1, ex: ax + dx, ey: ay + dy };
}
// konischer Koerperteil mit runden Enden
export function bone(ctx, x1, y1, x2, y2, w1, w2, col) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); ctx.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  ctx.lineTo(x2 - nx * w2 / 2, y2 - ny * w2 / 2); ctx.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x1, y1, w1 / 2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x2, y2, w2 / 2, 0, 7); ctx.fill();
}
function ell(ctx, x, y, rx, ry, col, rot = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill(); }
function line(ctx, pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
function pg(ctx, pts, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }

// ---------- Aussehen ----------
export const LOOK = {
  cop: { kind: 'cop', skin: '#c79a7a', torso: '#1d2536', arm: '#232c40', leg: '#181e2c', shoe: '#0a0b0e', hair: '#2a1c14' },
  cop2: { kind: 'cop', skin: '#9c7254', torso: '#1d2536', arm: '#232c40', leg: '#181e2c', shoe: '#0a0b0e', hair: '#111013' },
  lena: { kind: 'lena', skin: '#c9a58b', torso: '#b3271f', arm: '#3a3f4b', leg: '#26344d', shoe: '#d9d6cf', hair: '#0f0f12' },
  kid: { kind: 'kid', skin: '#cfa884', torso: '#2f5d49', arm: '#2f5d49', leg: '#20242c', shoe: '#d8d8d8', hair: '#2a1c14' },
};

// ---------- Koepfe (Ursprung = Kopfmitte, Radius ~0.11) ----------
// o: {brow: -1 Angst .. +1 Wut, open: Mund 0..1, blink, look: Blickrichtung -1..1, tears}
export function humanHead(ctx, face, L, o = {}) {
  const sk = L.skin, br = o.brow || 0, op = o.open || 0, kind = L.kind;
  if (face === 'b') {
    ell(ctx, 0, 0, 0.1, 0.12, sk); ell(ctx, 0, 0.015, 0.105, 0.115, L.hair);
    if (kind === 'lena') { pg(ctx, [[-0.105, 0.03], [0.105, 0.03], [0.085, -0.36], [-0.085, -0.36]], L.hair); }
    else pg(ctx, [[-0.1, -0.02], [0.1, -0.02], [0.07, -0.1], [-0.07, -0.1]], sk);
    if (kind === 'cop') cap(ctx, 'b');
    return;
  }
  if (face === 's') { // Profil, schaut nach +x
    if (kind === 'lena') pg(ctx, [[-0.11, 0.06], [0.0, 0.1], [-0.02, -0.34], [-0.13, -0.3]], L.hair);
    ell(ctx, 0, 0, 0.1, 0.118, sk); ell(ctx, -0.04, 0.04, 0.072, 0.088, L.hair);
    pg(ctx, [[0.085, 0.03], [0.125, -0.025], [0.09, -0.04]], sk);           // Nase
    pg(ctx, [[0.03, -0.09], [0.09, -0.075], [0.075, -0.125], [0.02, -0.12]], sk); // Kinn
    ell(ctx, -0.015, -0.005, 0.02, 0.03, dk(sk, 0.18));                     // Ohr
    ell(ctx, 0.055, 0.02, 0.016, 0.011 * (o.blink ? 0.2 : 1), '#f1ede4'); ell(ctx, 0.062, 0.02, 0.008, 0.009 * (o.blink ? 0.2 : 1), '#1a1210');
    line(ctx, [[0.03, 0.045 + br * 0.012], [0.08, 0.045 - br * 0.014]], 0.012, L.hair);
    if (op > 0.05) ell(ctx, 0.07, -0.07, 0.018, 0.008 + op * 0.022, '#3a0d10'); else line(ctx, [[0.05, -0.068], [0.09, -0.066]], 0.008, dk(sk, 0.45));
    if (kind === 'cop') cap(ctx, 's');
    return;
  }
  // von vorn
  if (kind === 'lena') pg(ctx, [[-0.125, 0.07], [0.125, 0.07], [0.14, -0.34], [0.06, -0.3], [0.05, -0.1], [-0.05, -0.1], [-0.06, -0.3], [-0.14, -0.34]], L.hair);
  ell(ctx, -0.098, -0.005, 0.018, 0.03, dk(sk, 0.15)); ell(ctx, 0.098, -0.005, 0.018, 0.03, dk(sk, 0.15));
  ctx.fillStyle = sk; ctx.beginPath(); ctx.moveTo(-0.096, 0.03); ctx.quadraticCurveTo(-0.098, 0.125, 0, 0.125); ctx.quadraticCurveTo(0.098, 0.125, 0.096, 0.03);
  ctx.quadraticCurveTo(0.09, -0.085, 0.04, -0.118 - op * 0.02); ctx.quadraticCurveTo(0, -0.132 - op * 0.02, -0.04, -0.118 - op * 0.02); ctx.quadraticCurveTo(-0.09, -0.085, -0.096, 0.03); ctx.fill();
  pg(ctx, [[0.02, 0.1], [0.096, 0.03], [0.07, -0.09], [0.03, -0.118], [0.06, -0.02]], dk(sk, 0.1)); // Schattenseite
  // Haare
  if (kind === 'lena') { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.moveTo(-0.1, 0.02); ctx.quadraticCurveTo(-0.1, 0.14, 0.005, 0.132); ctx.quadraticCurveTo(-0.05, 0.09, -0.078, -0.01); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.1, 0.02); ctx.quadraticCurveTo(0.1, 0.14, -0.005, 0.132); ctx.quadraticCurveTo(0.05, 0.09, 0.08, -0.02); ctx.fill(); }
  else { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.moveTo(-0.098, 0.04); ctx.quadraticCurveTo(-0.1, 0.135, 0, 0.133); ctx.quadraticCurveTo(0.1, 0.135, 0.098, 0.04); ctx.quadraticCurveTo(0.05, 0.085, 0, 0.078); ctx.quadraticCurveTo(-0.05, 0.085, -0.098, 0.04); ctx.fill(); }
  // Augen, Brauen
  const lk = (o.look || 0) * 0.007, eh = 0.012 * (o.blink ? 0.15 : 1) * (1 + Math.max(0, -br) * 0.35);
  for (const s of [-1, 1]) {
    ell(ctx, s * 0.04, 0.012, 0.019, eh, '#f1ede4'); ell(ctx, s * 0.04 + lk, 0.012, 0.0095, Math.min(eh, 0.0105), '#2a1a12'); ell(ctx, s * 0.04 + lk, 0.012, 0.004, Math.min(eh, 0.005), '#050505');
    line(ctx, [[s * 0.021, 0.026], [s * 0.059, 0.026]], 0.004, dk(sk, 0.5));
    line(ctx, [[s * 0.017, 0.043 - br * 0.012], [s * 0.04, 0.05], [s * 0.064, 0.043 + br * 0.008]], kind === 'lena' ? 0.008 : 0.012, L.hair);
    if (o.tears) line(ctx, [[s * 0.045, 0], [s * 0.048, -0.06]], 0.006, 'rgba(190,215,240,0.7)');
  }
  line(ctx, [[0.004, 0.012], [0.012, -0.03], [-0.004, -0.034]], 0.006, dk(sk, 0.3)); // Nase
  const lip = kind === 'lena' ? '#8e3a36' : dk(sk, 0.42);
  if (op > 0.05) { ell(ctx, 0, -0.07 - op * 0.012, 0.026, 0.008 + op * 0.028, '#3a0d10'); pg(ctx, [[-0.018, -0.062], [0.018, -0.062], [0.016, -0.07], [-0.016, -0.07]], '#ece6da'); }
  else { ctx.strokeStyle = lip; ctx.lineWidth = 0.008; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.028, -0.068); ctx.quadraticCurveTo(0, -0.068 + (o.smile || 0) * -0.014 - br * 0.004, 0.028, -0.068); ctx.stroke(); }
  if (kind === 'cop') cap(ctx, 'f');
}
function cap(ctx, face) {
  const c = '#141a28';
  if (face === 's') { pg(ctx, [[-0.108, 0.06], [0.1, 0.06], [0.09, 0.15], [-0.1, 0.16]], c); pg(ctx, [[0.07, 0.06], [0.185, 0.045], [0.18, 0.062], [0.07, 0.08]], '#090b10'); }
  else { pg(ctx, [[-0.108, 0.06], [0.108, 0.06], [0.125, 0.165], [-0.125, 0.165]], c); if (face === 'f') pg(ctx, [[-0.1, 0.062], [0.1, 0.062], [0.085, 0.035], [-0.085, 0.035]], '#090b10'); }
  const x0 = -0.108, n = 9, w = 0.216 / n; // Schachbrettband
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#e9e9e4' : '#0b0d12'; ctx.fillRect(x0 + i * w, 0.062 + j * 0.016, w + 0.001, 0.017); }
  if (face === 'f') ell(ctx, 0, 0.125, 0.016, 0.018, '#c9a94a');
}
// Monsterkopf: bleich, hohle Augen, Kiefer haengt. n: Verwandlung 0..1, m: Mund 0..1
export function monsterHead(ctx, t, n, m, o = {}) {
  const hair = '#0f0f12', jaw = m * 0.2, st = 1 + n * 0.25;
  ell(ctx, 0, 0.03, 0.118, 0.14 * st, hair);
  pg(ctx, [[-0.118, 0.05], [-0.135, -0.42 - n * 0.2], [-0.06, -0.1]], hair); pg(ctx, [[0.118, 0.05], [0.14, -0.36 - n * 0.2], [0.06, -0.1]], hair);
  const fc = mx('#c9a58b', '#d9d6c8', n * 1.6);
  ctx.fillStyle = fc; ctx.beginPath();
  ctx.moveTo(-0.092, 0.08); ctx.quadraticCurveTo(-0.095, 0.16 * st, 0, 0.165 * st); ctx.quadraticCurveTo(0.095, 0.16 * st, 0.092, 0.08);
  ctx.quadraticCurveTo(0.09, -0.06 - jaw * 0.6, 0.045, -0.115 * st - jaw); ctx.quadraticCurveTo(0, -0.14 * st - jaw, -0.045, -0.115 * st - jaw); ctx.quadraticCurveTo(-0.09, -0.06 - jaw * 0.6, -0.092, 0.08); ctx.fill();
  // Wangenknochen / Schaedelschatten
  ell(ctx, -0.062, -0.02 - jaw * 0.3, 0.018, 0.05 + jaw * 0.3, dk(fc, 0.16)); ell(ctx, 0.062, -0.02 - jaw * 0.3, 0.018, 0.05 + jaw * 0.3, dk(fc, 0.16));
  ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-0.1, 0.1); ctx.quadraticCurveTo(-0.02, 0.2 * st, 0.012, 0.17 * st); ctx.quadraticCurveTo(-0.06, 0.1, -0.085, -0.02); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.1, 0.1); ctx.quadraticCurveTo(0.03, 0.2 * st, 0.005, 0.17 * st); ctx.quadraticCurveTo(0.065, 0.1, 0.088, -0.03); ctx.fill();
  ctx.strokeStyle = hair; ctx.lineWidth = 0.006;
  for (const [sx, len] of [[-0.03, 0.2], [0.05, 0.26], [0.075, 0.15]]) { ctx.beginPath(); ctx.moveTo(sx, 0.15 * st); ctx.quadraticCurveTo(sx + 0.01, 0, sx - 0.005, 0.15 * st - len * (0.5 + n)); ctx.stroke(); }
  const ex = 0.042 + n * 0.028, ey = 0.045;
  for (const s of [-1, 1]) {
    ell(ctx, s * ex, ey, 0.02 + n * 0.012, 0.016 + n * 0.02, '#0a0a0c'); ell(ctx, s * ex, ey - 0.004, 0.0045, 0.0045, '#ffe9e0');
    line(ctx, [[s * (ex - 0.024), ey + 0.045 - n * 0.01], [s * (ex + 0.026), ey + 0.03 + n * 0.02]], 0.007, '#1a1416'); // Braue, haengt nach aussen
    line(ctx, [[s * ex, ey - 0.03], [s * (ex + 0.004), ey - 0.07 - n * 0.05]], 0.005, 'rgba(10,10,12,0.75)');              // schwarze Traene
  }
  line(ctx, [[-0.008, -0.012], [0, -0.022], [0.008, -0.012]], 0.005, dk(fc, 0.45));
  if (m < 0.03) { line(ctx, [[-0.03, -0.055 * st], [0, -0.05 * st], [0.03, -0.055 * st]], 0.007, '#5a2a22'); }
  else {
    const my = -0.045 * st - jaw * 0.52, mh = 0.02 + jaw * 0.5, mw = 0.034 + m * 0.012;
    ell(ctx, 0, my, mw, mh, '#16060a'); ell(ctx, 0, my - mh * 0.45, mw * 0.6, mh * 0.42, '#6e1016');
    ctx.fillStyle = '#e8e2cf';
    for (let i = -2; i <= 2; i++) { const x = i * mw * 0.36; pg(ctx, [[x - 0.006, my + mh * 0.86], [x + 0.006, my + mh * 0.86], [x, my + mh * 0.86 - 0.02 - m * 0.012]], '#e8e2cf'); pg(ctx, [[x - 0.005, my - mh * 0.84], [x + 0.005, my - mh * 0.84], [x, my - mh * 0.84 + 0.014 + m * 0.008]], '#d8d2bf'); }
    if (o.blood) { for (const s of [-1, 0.3, 1]) line(ctx, [[s * mw * 0.7, my - mh * 0.8], [s * mw * 0.75, my - mh - 0.05 - 0.03 * Math.abs(s)]], 0.01, '#7c0d12'); }
  }
}

// ---------- Posen ----------
export const POSE = {
  stand: (t = 0, face = 'f') => ({ face, hip: [0, 1.005 + Math.sin(t * 1.7) * 0.004], lean: 0, feet: face === 's' ? [[-0.05, 0], [0.07, 0]] : [[-0.1, 0], [0.1, 0]], hands: [null, null] }),
  // ph: Schrittphase, amp 1 = gehen, 1.7 = rennen
  walk: (ph, face = 's', amp = 1) => {
    const feet = [], hands = [];
    for (let i = 0; i < 2; i++) {
      const a = ph + i * PI, up = Math.max(0, Math.sin(a));
      if (face === 's') { feet.push([-0.2 * amp * Math.cos(a), up * 0.09 * amp]); hands.push([0.02 + 0.17 * amp * Math.cos(a), 0.93 + 0.05 * amp * Math.abs(Math.cos(a)) + (amp > 1.3 ? 0.12 : 0)]); }
      else { feet.push([(i ? 0.1 : -0.1), up * 0.08 * amp]); hands.push([(i ? 0.25 : -0.25) + (i ? -1 : 1) * 0.02 * Math.cos(a), 0.92 + 0.05 * amp * Math.cos(a) + (amp > 1.3 ? 0.12 : 0)]); }
    }
    return { face, hip: [0, 0.985 + Math.abs(Math.sin(ph)) * 0.015 * amp], lean: face === 's' ? 0.02 + Math.max(0, amp - 1) * 0.13 : 0, feet, hands };
  },
  // Pistole im Anschlag (Seitenansicht), kick: Rueckstoss 0..1
  aim: (t = 0, kick = 0, up = 0) => ({ face: 's', hip: [-0.01, 1.0], lean: 0.035, feet: [[-0.13, 0], [0.15, 0]], hands: [[0.5 - kick * 0.07, 1.44 + up * 0.5 + kick * 0.05 + Math.sin(t * 3) * 0.004], [0.52 - kick * 0.07, 1.45 + up * 0.5 + kick * 0.05 + Math.sin(t * 3) * 0.004]], gun: 1, gunAng: up * 0.9 }),
  // von hinten, Waffe nach vorn
  // im Anschlag langsam vorruecken (kleine Schritte)
  aimWalk: (ph, t = 0, kick = 0) => { const feet = []; for (let i = 0; i < 2; i++) { const a = ph + i * PI; feet.push([0.02 - 0.11 * Math.cos(a), Math.max(0, Math.sin(a)) * 0.05]); } return { face: 's', hip: [0, 0.995 + Math.abs(Math.sin(ph)) * 0.008], lean: 0.05, feet, hands: [[0.5 - kick * 0.06, 1.44 + kick * 0.04], [0.52 - kick * 0.06, 1.45 + kick * 0.04]], gun: 1, gunAng: 0 }; },
  aimBack: (t = 0) => ({ face: 'b', hip: [0, 1.0], lean: 0, feet: [[-0.12, 0], [0.12, 0]], hands: [[-0.06, 1.3], [0.06, 1.3]] }),
  kneel: (face = 'f') => (face === 's' ? { face, hip: [0, 0.5], lean: 0.12, feet: [[-0.42, 0.0], [0.3, 0]], hands: [null, null] } : { face, hip: [0, 0.5], lean: 0, feet: [[-0.13, 0], [0.13, 0]], hands: [null, null], legK: 0.56 }),
};

// ---------- Figur ----------
// P: Pose (siehe POSE) + {t, neck, mouth, head:{...}, tilt, gun, flash, blood, burn, armL (Unterarm-Verlaengerung)}
export function figure(ctx, P, L) {
  const face = P.face || 'f', n = P.neck || 0, burn = P.burn || 0;
  const col = (c, sh = 0) => (burn ? dk(mx(c, '#120c0a', burn), sh) : (sh ? dk(c, sh) : c));
  const hip = P.hip || [0, 0.92], lean = P.lean || 0, T = 0.5;
  const up = [Math.sin(lean), Math.cos(lean)], rt = [Math.cos(lean), -Math.sin(lean)];
  const TP = (u, v) => [hip[0] + rt[0] * u + up[0] * v, hip[1] + rt[1] * u + up[1] * v];
  const side = face === 's', hw = side ? 0.025 : 0.095, sw = side ? 0.03 : 0.2 + n * 0.01;
  const lk = P.legK || 1, th = 0.46 * lk, shn = (0.46 + n * 0.05) * lk, ua = 0.3 + n * 0.1, fa = 0.28 + n * 0.3;
  const feet = P.feet || [[-0.1, 0], [0.1, 0]];
  const leg = (i, shade) => {
    const hx = hip[0] + (i ? hw : -hw), hy = hip[1] - 0.02, f = feet[i];
    const bend = side ? 1 : (i ? 1 : -1) * (P.kneel ? 1 : 0.25) * (f[1] > 0.02 || P.kneel ? 1 : 0.4);
    let k = ik(hx, hy, f[0], f[1] + 0.07, th, shn, side ? 1 : bend);
    if (!side && !P.kneel && !P.legK) { const fy = f[1] + 0.07, lift = clamp(f[1] * 5); k = { jx: lerp(hx, f[0], 0.5) + (i ? 0.012 : -0.012), jy: lerp(hy, fy, 0.5) - lift * 0.05, ex: f[0], ey: fy }; }
    bone(ctx, hx, hy, k.jx, k.jy, 0.155, 0.115, col(L.leg, shade)); bone(ctx, k.jx, k.jy, k.ex, k.ey, 0.11, 0.08, col(L.leg, shade + 0.06));
    if (n > 0.4) ell(ctx, k.jx, k.jy, 0.045, 0.045, col('#8f8a7c', shade + 0.2)); // knochiges Knie
    const lift = clamp(f[1] * 6), fa2 = side ? -lift * 0.5 : 0;
    ctx.save(); ctx.translate(k.ex, k.ey - 0.03); ctx.rotate(fa2);
    if (side) pg(ctx, [[-0.07, 0.03], [0.06, 0.035], [0.17, -0.01], [0.17, -0.045], [-0.07, -0.045]], col(L.shoe, shade));
    else pg(ctx, [[-0.055, 0.03], [0.055, 0.03], [0.065, -0.045], [-0.065, -0.045]], col(L.shoe, shade));
    ctx.restore();
  };
  const shC = TP(0, T);
  const arm = (i, shade) => {
    const s0 = TP(i ? sw : -sw, T - 0.03), hd = (P.hands && P.hands[i] && [...P.hands[i]]) || [s0[0] + (i ? 1 : -1) * (side ? 0.0 : 0.05 + n * 0.03) + (side ? 0.02 : 0), s0[1] - (ua + fa) * 0.97];
    const bend = side ? -1 : (i ? -1 : 1);
    if (P.hands && P.hands[i] && n > 0.3 && !P.rawHands) { const q = (ua + fa) / 0.58; hd[0] = s0[0] + (hd[0] - s0[0]) * q; hd[1] = s0[1] + (hd[1] - s0[1]) * q; }
    const k = ik(s0[0], s0[1], hd[0], hd[1], ua, fa, bend);
    bone(ctx, s0[0], s0[1], k.jx, k.jy, 0.1, 0.08, col(L.arm, shade));
    const fc = L.kind === 'cop' || L.kind === 'kid' ? L.arm : L.skin;
    bone(ctx, k.jx, k.jy, k.ex, k.ey, 0.075 - n * 0.02, 0.055 - n * 0.015, col(n > 0.3 ? mx(L.skin, '#a59c8c', n) : fc, shade));
    if (n > 0.4) ell(ctx, k.jx, k.jy, 0.036, 0.036, col('#8f8a7c', shade + 0.15));
    const a = Math.atan2(k.ey - k.jy, k.ex - k.jx);
    if (n > 0.25) { // Klauen
      for (let f = -2; f <= 2; f++) { const fa3 = a + f * 0.2, l = 0.1 + n * 0.14 - Math.abs(f) * 0.015; bone(ctx, k.ex, k.ey, k.ex + Math.cos(fa3) * l, k.ey + Math.sin(fa3) * l, 0.018, 0.004, col('#b8b09c', shade)); }
    } else {
      ell(ctx, k.ex + Math.cos(a) * 0.04, k.ey + Math.sin(a) * 0.04, 0.042, 0.05, col(L.skin, shade), a + PI / 2);
    }
    if (P.baton && i === 1) bone(ctx, k.ex, k.ey, k.ex + Math.cos(a + (P.batonAng || 0)) * 0.55, k.ey + Math.sin(a + (P.batonAng || 0)) * 0.55, 0.035, 0.03, '#07080a');
    if (P.gun && i === 1) {
      const ga = (P.gunAng || 0), gx = k.ex + Math.cos(a) * 0.06, gy = k.ey + Math.sin(a) * 0.06 + 0.02;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(ga);
      pg(ctx, [[-0.03, 0.03], [0.2, 0.03], [0.2, -0.015], [0.03, -0.015], [0.02, -0.1], [-0.03, -0.1]], '#07080a');
      if (P.flash) { pg(ctx, [[0.2, 0.01], [0.34, 0.09], [0.3, 0.02], [0.5, 0.01], [0.3, -0.01], [0.34, -0.08]], '#ffe9a0'); ell(ctx, 0.26, 0.008, 0.06, 0.045, '#fff6d8'); }
      ctx.restore();
    }
  };
  const torso = () => {
    const c = col(L.torso), cd = col(L.torso, 0.22);
    if (side) {
      pg(ctx, [TP(-0.1, -0.06), TP(0.11, -0.06), TP(0.13, 0.3), TP(0.09, T + 0.03), TP(-0.09, T + 0.03), TP(-0.12, 0.25)], c);
      pg(ctx, [TP(-0.1, -0.06), TP(-0.02, -0.06), TP(-0.02, T + 0.03), TP(-0.09, T + 0.03), TP(-0.12, 0.25)], cd);
      if (L.kind === 'cop') { pg(ctx, [TP(-0.105, -0.02), TP(0.115, -0.02), TP(0.115, 0.03), TP(-0.105, 0.03)], '#07080b'); pg(ctx, [TP(-0.03, -0.14), TP(0.05, -0.14), TP(0.05, 0.02), TP(-0.03, 0.02)], '#0b0c10'); pg(ctx, [TP(-0.1, 0.1), TP(0.125, 0.1), TP(0.115, 0.42), TP(-0.1, 0.42)], '#141a27'); }
      if (L.kind === 'lena') pg(ctx, [TP(0.02, 0.0), TP(0.125, 0.0), TP(0.1, T + 0.03), TP(0.02, T + 0.03)], col(L.torso, 0.12));
    } else {
      pg(ctx, [TP(-hw - 0.05, -0.07), TP(hw + 0.05, -0.07), TP(hw + 0.06, 0.12), TP(sw + 0.03, T - 0.02), TP(sw - 0.03, T + 0.04), TP(-sw + 0.03, T + 0.04), TP(-sw - 0.03, T - 0.02), TP(-hw - 0.06, 0.12)], c);
      pg(ctx, [TP(0.06, -0.07), TP(hw + 0.05, -0.07), TP(hw + 0.06, 0.12), TP(sw + 0.03, T - 0.02), TP(sw - 0.03, T + 0.04), TP(0.1, T + 0.04)], cd);
      if (L.kind === 'cop') {
        pg(ctx, [TP(-hw - 0.055, -0.03), TP(hw + 0.055, -0.03), TP(hw + 0.055, 0.02), TP(-hw - 0.055, 0.02)], '#07080b');
        pg(ctx, [TP(-0.17, 0.08), TP(0.17, 0.08), TP(0.19, 0.44), TP(-0.19, 0.44)], '#141a27');
        if (face === 'b') pg(ctx, [TP(-0.13, 0.3), TP(0.13, 0.3), TP(0.13, 0.38), TP(-0.13, 0.38)], '#dfe3ea');
        else { pg(ctx, [TP(0.05, 0.33), TP(0.15, 0.33), TP(0.15, 0.37), TP(0.05, 0.37)], '#dfe3ea'); ell(ctx, ...TP(-0.1, 0.36), 0.022, 0.026, '#c9a94a'); pg(ctx, [TP(-0.18, 0.4), TP(-0.12, 0.4), TP(-0.12, 0.5), TP(-0.18, 0.5)], '#090a0d'); }
        ell(ctx, ...TP(0, -0.005), 0.025, 0.022, '#8d8f96');
      } else if (L.kind === 'lena' && face === 'f') {
        pg(ctx, [TP(-0.07, T + 0.04), TP(0.07, T + 0.04), TP(0, 0.3)], col(L.arm));
        line(ctx, [TP(0, 0.3), TP(0, -0.06)], 0.012, col(L.torso, 0.3));
        pg(ctx, [TP(0.07, 0.24), TP(0.155, 0.24), TP(0.155, 0.29), TP(0.07, 0.29)], col('#e9e6dc')); pg(ctx, [TP(0.08, 0.26), TP(0.14, 0.26), TP(0.14, 0.268), TP(0.08, 0.268)], '#333333');
        if (n > 0.55) for (let r = 0; r < 4; r++) line(ctx, [TP(-0.13, 0.1 + r * 0.07), TP(-0.03, 0.08 + r * 0.07)], 0.012, col(L.torso, 0.45)); // Rippen druecken durch
      } else if (L.kind === 'kid' && face !== 'b') { pg(ctx, [TP(-0.09, 0.02), TP(0.09, 0.02), TP(0.09, 0.14), TP(-0.09, 0.14)], col(L.torso, 0.15)); }
    }
    if (P.blood) { const bc = L.kind === 'lena' && n > 0.3 ? '#0a0608' : '#7c0d12'; for (let i = 0; i < 5; i++) { const u = Math.sin(i * 12.9) * 0.12 * (side ? 0.6 : 1), v = 0.08 + ((i * 0.37) % 1) * 0.34; ell(ctx, ...TP(u, v), 0.03, 0.035, bc); line(ctx, [TP(u, v), TP(u + 0.005, v - 0.12 - (i % 3) * 0.06)], 0.014, bc); } }
  };
  const head = () => {
    const nl = 0.07 + n * 0.55, t = P.t || 0;
    const hx0 = shC[0] + up[0] * 0.02, hy0 = shC[1] + up[1] * 0.02;
    const hx = hx0 + up[0] * nl + 0.07 * n + Math.sin(t * 0.6) * 0.012 * n, hy = hy0 + up[1] * nl;
    const nc = col(n > 0.3 ? mx(L.skin, '#a59c8c', n) : L.skin, 0.08);
    ctx.strokeStyle = nc; ctx.lineWidth = 0.075 - n * 0.02; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx0, hy0 - 0.02);
    ctx.bezierCurveTo(hx0 - 0.11 * n, hy0 + nl * 0.35, hx0 + 0.16 * n, hy0 + nl * 0.65, hx, hy); ctx.stroke();
    if (n > 0.4) for (let i = 1; i < 7; i++) { const q = i / 7, bx = lerp(hx0, hx, q) + Math.sin(q * 5) * 0.03 * n, by = lerp(hy0, hy, q); ell(ctx, bx, by, 0.012, 0.007, dk('#8f8a7c', 0.35)); } // Wirbel
    ctx.save(); ctx.translate(hx, hy + 0.1); ctx.rotate((P.tilt || 0) + 0.16 * n + lean * -0.5);
    if (burn > 0.6) { ell(ctx, 0, 0.02, 0.11, 0.14, '#0c0908'); ell(ctx, 0, -0.07, 0.04, 0.07, '#e8651a'); ell(ctx, -0.045, 0.045, 0.015, 0.02, '#ffb347'); ell(ctx, 0.045, 0.045, 0.015, 0.02, '#ffb347'); }
    else if (n > 0.08) { if (side) ctx.scale(0.8, 1); monsterHead(ctx, t, n, P.mouth || 0, { blood: P.blood }); }
    else humanHead(ctx, face, L, P.head || {});
    ctx.restore();
  };
  if (side) { arm(0, 0.28); leg(0, 0.25); leg(1, 0); torso(); head(); arm(1, 0); }
  else if (face === 'b') { arm(0, 0.1); arm(1, 0.1); leg(0, 0.05); leg(1, 0.05); torso(); head(); }
  else { leg(0, 0); leg(1, 0.08); torso(); arm(0, 0); arm(1, 0.1); head(); }
}

// Monster auf allen Vieren von vorn (Spinnenhaltung). o: {speed, mouth, blood, burn}
export function crawl(ctx, t, o = {}) {
  const L = LOOK.lena, g = Math.sin(t * (o.speed || 12)), burn = o.burn || 0;
  const c = (h, s = 0) => (burn ? dk(mx(h, '#120c0a', burn), s) : dk(h, s));
  for (const s of [-1, 1]) { // Hinterbeine: Knie hoch ueber dem Ruecken
    const k = ik(s * 0.12, 0.78, s * (0.5 + g * s * 0.08), 0.03, 0.5, 0.55, -s);
    bone(ctx, s * 0.12, 0.78, k.jx, k.jy, 0.13, 0.1, c(L.leg, 0.25)); bone(ctx, k.jx, k.jy, k.ex, k.ey, 0.09, 0.07, c(L.leg, 0.3)); ell(ctx, k.jx, k.jy, 0.045, 0.045, c('#8f8a7c', 0.3));
  }
  ell(ctx, 0, 0.76, 0.22, 0.15, c(L.torso)); ell(ctx, 0.05, 0.73, 0.15, 0.1, c(L.torso, 0.2));
  for (let r = 0; r < 3; r++) line(ctx, [[-0.16, 0.72 + r * 0.06], [-0.05, 0.69 + r * 0.06]], 0.012, c(L.torso, 0.45));
  for (const s of [-1, 1]) { // Vorderarme
    const hx = s * (0.62 - g * s * 0.12), k = ik(s * 0.2, 0.76, hx, 0.02, 0.42, 0.62, s);
    bone(ctx, s * 0.2, 0.76, k.jx, k.jy, 0.09, 0.07, c(L.arm)); bone(ctx, k.jx, k.jy, k.ex, k.ey, 0.055, 0.04, c('#a59c8c')); ell(ctx, k.jx, k.jy, 0.036, 0.036, c('#8f8a7c', 0.1));
    for (let f = -2; f <= 2; f++) bone(ctx, k.ex, k.ey, k.ex + s * 0.03 + f * 0.035, k.ey - 0.02 + Math.abs(f) * 0.008, 0.016, 0.004, c('#b8b09c'));
  }
  ctx.strokeStyle = c('#a59c8c', 0.1); ctx.lineWidth = 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.8); ctx.quadraticCurveTo(0.16, 0.7, 0.02, 0.62 + g * 0.02); ctx.stroke();
  ctx.save(); ctx.translate(0.02, 0.58 + g * 0.02); ctx.rotate(0.1 + g * 0.05);
  if (burn > 0.6) { ell(ctx, 0, 0.02, 0.11, 0.14, '#0c0908'); ell(ctx, 0, -0.07, 0.04, 0.07, '#e8651a'); } else monsterHead(ctx, t, 1, o.mouth == null ? 1 : o.mouth, { blood: o.blood });
  ctx.restore();
}
