// Szenen fuer "Schwester" (Akt 1). Aufbau der Einstellungen folgt 1:1 der Vorlage "Mama":
// Treppe -> Foto -> Treppe -> Handy -> Kueche -> Handy -> Enthuellung -> Flucht -> Tuer.
import { figure, POSE, LOOK } from './rig.js';
import {
  W, H, clamp, lerp, ease, easeOut, seg, mix, rnd, wob,
  makeCam, lerpCam, projPoly, projPoint, path2d, fill3, poly, rrect, capsule,
} from '../engine.js';

// ---------- Farben (andere Umgebung als die Vorlage: blaugruenes Haus, warme Kueche) ----------
export const C = {
  wallL: '#22303a', wallR: '#1c2830', ceil: '#131a20', doorWall: '#19232a',
  tread: '#3b4149', riser: '#262b32', warm: '#a8854e', rug: '#1f4034', rugEdge: '#2c5a49',
  floorHall: '#2b2f35',
  kWall: '#cfc6ad', kCab: '#9c6248', kCabDark: '#7d4e3a', kCounter: '#e2dccb', kLower: '#66757b',
  kTileA: '#d8cfb9', kTileB: '#ad8a62', stove: '#cfd2d2', stoveDark: '#2a2c30',
  vest: '#b3271f', vestDark: '#8c1d17', sleeve: '#3a3f4b', jeans: '#26344d', skin: '#9a7862',
  hair: '#0f0f12', face: '#d9d6c8',
  kidSkin: '#cfa884', hoodie: '#2f5d49', hoodieDark: '#244a3a',
};

// ---------- Treppenhaus (einfaches Raummodell) ----------
const N = 13, SH = 0.2, SD = 0.28;      // Stufen
const YB = -N * SH, ZB = N * SD;        // unten
const ZW = ZB + 0.9;                    // Wand mit Kuechentuer
const HW = 0.62;                        // halbe Flurbreite
const DW = 0.46, DH = 2.2;             // Tuer
const LENA = [-0.12, YB, ZW + 0.85];    // Lena am Herd

export function stairY(z) { return -clamp(Math.floor(z / SD) + 1, 0, N) * SH; }

function drawKitchen(ctx, cam, t, o) {
  const z0 = ZW, z1 = ZW + 1.75, x0 = -1.7, x1 = 1.7, y0 = YB, y1 = YB + 2.6;
  fill3(ctx, cam, [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], C.kWall);
  fill3(ctx, cam, [[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]], '#cbbf9f');
  fill3(ctx, cam, [[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1]], '#cbbf9f');
  fill3(ctx, cam, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], '#b9ae92');
  // Boden: Schachbrett
  const ts = 0.42;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const xa = x0 + i * ts, za = z0 + j * ts;
    if (za >= z1) continue;
    fill3(ctx, cam, [[xa, y0, za], [xa + ts, y0, za], [xa + ts, y0, Math.min(za + ts, z1)], [xa, y0, Math.min(za + ts, z1)]], (i + j) % 2 ? C.kTileA : C.kTileB);
  }
  // Fenster mit Nacht (links), Haengeschraenke, Abzug
  const zb = z1 - 0.01;
  fill3(ctx, cam, [[-1.5, y0 + 2.1, zb], [-0.75, y0 + 2.1, zb], [-0.75, y0 + 1.25, zb], [-1.5, y0 + 1.25, zb]], '#1b2a3a');
  fill3(ctx, cam, [[-1.14, y0 + 2.1, zb - 0.01], [-1.1, y0 + 2.1, zb - 0.01], [-1.1, y0 + 1.25, zb - 0.01], [-1.14, y0 + 1.25, zb - 0.01]], '#efe8d6');
  fill3(ctx, cam, [[-0.6, y0 + 2.35, zb], [0.15, y0 + 2.35, zb], [0.15, y0 + 1.55, zb], [-0.6, y0 + 1.55, zb]], C.kCab);
  fill3(ctx, cam, [[1.0, y0 + 2.35, zb], [1.7, y0 + 2.35, zb], [1.7, y0 + 1.55, zb], [1.0, y0 + 1.55, zb]], C.kCabDark);
  fill3(ctx, cam, [[0.2, y0 + 2.35, zb], [0.95, y0 + 2.35, zb], [1.05, y0 + 1.72, zb - 0.25], [0.1, y0 + 1.72, zb - 0.25]], '#9aa3a6');
  // Unterschraenke + Arbeitsplatte
  const zc = z1 - 0.62;
  fill3(ctx, cam, [[x0, y0 + 0.9, zc], [x1, y0 + 0.9, zc], [x1, y0, zc], [x0, y0, zc]], C.kLower);
  fill3(ctx, cam, [[x0, y0 + 0.94, zc - 0.03], [x1, y0 + 0.94, zc - 0.03], [x1, y0 + 0.94, z1], [x0, y0 + 0.94, z1]], C.kCounter);
  fill3(ctx, cam, [[x0, y0 + 0.94, zc - 0.03], [x1, y0 + 0.94, zc - 0.03], [x1, y0 + 0.88, zc - 0.03], [x0, y0 + 0.88, zc - 0.03]], '#cfc7b2');
  // Herd
  const sx0 = 0.18, sx1 = 0.98;
  fill3(ctx, cam, [[sx0, y0 + 0.92, zc - 0.05], [sx1, y0 + 0.92, zc - 0.05], [sx1, y0, zc - 0.05], [sx0, y0, zc - 0.05]], C.stove);
  fill3(ctx, cam, [[sx0 + 0.08, y0 + 0.6, zc - 0.06], [sx1 - 0.08, y0 + 0.6, zc - 0.06], [sx1 - 0.08, y0 + 0.08, zc - 0.06], [sx0 + 0.08, y0 + 0.08, zc - 0.06]], C.stoveDark);
  fill3(ctx, cam, [[sx0, y0 + 0.95, zc - 0.05], [sx1, y0 + 0.95, zc - 0.05], [sx1, y0 + 0.95, z1], [sx0, y0 + 0.95, z1]], '#17181b');
  for (const kx of [0.38, 0.58, 0.78]) {
    const k = projPoint(cam, [kx, y0 + 0.78, zc - 0.07]);
    if (k) { ctx.fillStyle = '#1d1e22'; ctx.beginPath(); ctx.arc(k.x, k.y, 0.035 * k.s, 0, 7); ctx.fill(); }
  }
  // Pfanne mit zwei Spiegeleiern + Dampf
  const pan = projPoint(cam, [0.5, y0 + 0.97, zc + 0.22]);
  if (pan) {
    ctx.save(); ctx.translate(pan.x, pan.y); ctx.scale(pan.s, pan.s);
    ctx.fillStyle = '#0b0b0d'; ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b0b0d'; ctx.fillRect(-0.44, -0.015, 0.26, 0.03);
    for (const ex of [-0.07, 0.07]) {
      ctx.fillStyle = '#f4f0e4'; ctx.beginPath(); ctx.ellipse(ex, 0, 0.062, 0.03, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e9a52b'; ctx.beginPath(); ctx.ellipse(ex, -0.004, 0.024, 0.013, 0, 0, 7); ctx.fill();
    }
    const smoke = o.smoke == null ? 1 : o.smoke;
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.28 + i / 6) % 1;
      const r = 0.05 + ph * 0.13 * (1 + smoke);
      ctx.fillStyle = `rgba(${smoke > 1.5 ? '120,120,120' : '235,235,235'},${0.34 * (1 - ph) * Math.min(1.4, smoke)})`;
      ctx.beginPath(); ctx.arc(Math.sin(i * 2.1 + t) * 0.05 + 0.02, -0.08 - ph * 0.62, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

// Lena von hinten (Einheit Meter, Ursprung an den Fuessen, y nach oben)
export function lenaBack(ctx, t, o) {
  const sway = Math.sin(t * 1.7) * 0.012 * (o.hum == null ? 1 : o.hum);
  ctx.fillStyle = C.jeans;
  ctx.fillRect(-0.125, 0.03, 0.095, 0.86); ctx.fillRect(0.03, 0.03, 0.095, 0.86);
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.ellipse(-0.08, 0.03, 0.075, 0.035, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.08, 0.03, 0.075, 0.035, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(sway, 0);
  // Arme: links haengt (zu lang), rechts zur Pfanne
  capsule(ctx, -0.215, 1.38, -0.255, 0.64, 0.055, C.sleeve);
  capsule(ctx, -0.255, 0.64, -0.255, 0.5, 0.04, C.skin);
  const armUp = o.armUp || 0;
  capsule(ctx, 0.215, 1.38, 0.3, 1.08 + armUp * 0.1, 0.055, C.sleeve);
  capsule(ctx, 0.3, 1.08 + armUp * 0.1, 0.47, 1.04 + armUp * 0.42, 0.05, C.sleeve);
  capsule(ctx, 0.47, 1.04 + armUp * 0.42, 0.52, 1.03 + armUp * 0.5, 0.04, C.skin);
  // Weste
  ctx.fillStyle = C.vest;
  ctx.beginPath(); ctx.moveTo(-0.225, 1.43); ctx.lineTo(0.225, 1.43); ctx.lineTo(0.17, 0.84); ctx.lineTo(-0.17, 0.84); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.vestDark; ctx.lineWidth = 0.012;
  ctx.beginPath(); ctx.moveTo(0, 1.4); ctx.lineTo(0, 0.86); ctx.stroke();
  ctx.fillStyle = C.vestDark; ctx.fillRect(-0.17, 0.84, 0.34, 0.035);
  // Hals, Kopf, langer schwarzer Zopf
  ctx.fillStyle = C.skin; ctx.fillRect(-0.032, 1.4, 0.064, 0.14);
  ctx.fillStyle = C.hair;
  ctx.beginPath(); ctx.ellipse(0, 1.63, 0.108, 0.128, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-0.05, 1.6); ctx.quadraticCurveTo(0.02 + sway * 2, 1.3, -0.01 + sway * 4, 0.98);
  ctx.quadraticCurveTo(0.06 + sway * 2, 1.3, 0.05, 1.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c33'; ctx.fillRect(-0.035, 1.5, 0.07, 0.022);
  ctx.restore();
}

// Lena von vorn als Wesen: n = Halslaenge 0..1, m = Mund 0..1
export function lenaFront(ctx, t, o) {
  const run = o.run || 0, P = run ? POSE.walk(t * 16, 'f', 1.6) : POSE.stand(t, 'f');
  const hands = o.hands || (run ? [[-0.5 + Math.sin(t * 16) * 0.1, 0.8 + Math.cos(t * 16) * 0.2], [0.5 - Math.sin(t * 16) * 0.1, 0.8 - Math.cos(t * 16) * 0.2]] : P.hands);
  figure(ctx, { ...P, t, neck: o.neck || 0, mouth: o.mouth || 0, blood: o.blood, burn: o.burn, head: o.head || { brow: -0.15 }, tilt: o.tilt, hands, rawHands: true }, LOOK.lena);
}
export function lenaFrontOld(ctx, t, o) {
  const n = o.neck || 0, m = o.mouth || 0, run = o.run || 0;
  const neckLen = 0.1 + n * 0.55;
  const armLen = 0.78 + n * 0.3;
  // Beine
  ctx.fillStyle = C.jeans;
  if (run) {
    const a = Math.sin(t * 16) * 0.22;
    capsule(ctx, -0.07, 0.86, -0.07 + a, 0.05, 0.1, C.jeans); capsule(ctx, 0.07, 0.86, 0.07 - a, 0.05, 0.1, C.jeans);
  } else { ctx.fillRect(-0.125, 0.03, 0.095, 0.86); ctx.fillRect(0.03, 0.03, 0.095, 0.86); }
  // Arme haengen, lange Finger
  for (const s of [-1, 1]) {
    const sw = run ? Math.sin(t * 16 + (s > 0 ? 0 : 3.14)) * 0.18 : Math.sin(t * 0.9 + s) * 0.01;
    const hx = s * (0.27 + n * 0.03) + sw, hy = 1.38 - armLen;
    capsule(ctx, s * 0.215, 1.38, s * 0.26, 1.0, 0.052, C.sleeve);
    capsule(ctx, s * 0.26, 1.0, hx, hy, 0.045, C.skin);
    for (let f = -1; f <= 1; f++) capsule(ctx, hx, hy, hx + f * 0.025 * (1 + n), hy - 0.09 - n * 0.09, 0.014, C.skin);
  }
  // Weste von vorn
  ctx.fillStyle = C.vest;
  ctx.beginPath(); ctx.moveTo(-0.225, 1.43); ctx.lineTo(0.225, 1.43); ctx.lineTo(0.17, 0.84); ctx.lineTo(-0.17, 0.84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.sleeve;
  ctx.beginPath(); ctx.moveTo(-0.07, 1.43); ctx.lineTo(0.07, 1.43); ctx.lineTo(0, 1.22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.vestDark; ctx.lineWidth = 0.012;
  ctx.beginPath(); ctx.moveTo(0, 1.22); ctx.lineTo(0, 0.86); ctx.stroke();
  ctx.fillStyle = '#e9e6dc'; ctx.fillRect(0.07, 1.14, 0.085, 0.05);
  ctx.fillStyle = '#333'; ctx.fillRect(0.08, 1.155, 0.06, 0.008);
  // Hals: gebogen (anders als die Vorlage: S-Kurve statt gerade), Kopf leicht schief
  const tilt = 0.16 * n + Math.sin(t * 0.8) * 0.02;
  const hx = 0.07 * n + Math.sin(t * 0.6) * 0.012 * (1 + n), hy = 1.42 + neckLen;
  ctx.strokeStyle = C.skin; ctx.lineWidth = 0.062 - n * 0.012; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 1.41);
  ctx.bezierCurveTo(-0.11 * n, 1.41 + neckLen * 0.35, 0.16 * n, 1.41 + neckLen * 0.65, hx, hy);
  ctx.stroke();
  ctx.save(); ctx.translate(hx, hy + 0.1); ctx.rotate(tilt);
  const jaw = m * 0.2;      // Kiefer faellt nach unten
  const st = 1 + n * 0.25;  // Gesicht in die Laenge gezogen
  // Haare hinten
  ctx.fillStyle = C.hair;
  ctx.beginPath(); ctx.ellipse(0, 0.03, 0.118, 0.14 * st, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-0.118, 0.05); ctx.lineTo(-0.135, -0.42 - n * 0.2); ctx.lineTo(-0.06, -0.1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.118, 0.05); ctx.lineTo(0.14, -0.36 - n * 0.2); ctx.lineTo(0.06, -0.1); ctx.closePath(); ctx.fill();
  // Gesicht
  ctx.fillStyle = n > 0.05 ? mix('#c9a58b', C.face, clamp(n * 1.6)) : '#c9a58b';
  ctx.beginPath();
  ctx.moveTo(-0.092, 0.08); ctx.quadraticCurveTo(-0.095, 0.16 * st, 0, 0.165 * st);
  ctx.quadraticCurveTo(0.095, 0.16 * st, 0.092, 0.08);
  ctx.quadraticCurveTo(0.09, -0.06 - jaw * 0.6, 0.045, -0.115 * st - jaw);
  ctx.quadraticCurveTo(0, -0.14 * st - jaw, -0.045, -0.115 * st - jaw);
  ctx.quadraticCurveTo(-0.09, -0.06 - jaw * 0.6, -0.092, 0.08);
  ctx.fill();
  // Scheitel + Straehnen ueber dem Gesicht
  ctx.fillStyle = C.hair;
  ctx.beginPath(); ctx.moveTo(-0.1, 0.1); ctx.quadraticCurveTo(-0.02, 0.2 * st, 0.012, 0.17 * st); ctx.quadraticCurveTo(-0.06, 0.1, -0.085, -0.02); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.1, 0.1); ctx.quadraticCurveTo(0.03, 0.2 * st, 0.005, 0.17 * st); ctx.quadraticCurveTo(0.065, 0.1, 0.088, -0.03); ctx.closePath(); ctx.fill();
  if (n > 0.1) {
    ctx.strokeStyle = C.hair; ctx.lineWidth = 0.006;
    for (const [sx, len] of [[-0.03, 0.2], [0.05, 0.26], [0.075, 0.15]]) {
      ctx.beginPath(); ctx.moveTo(sx, 0.15 * st); ctx.quadraticCurveTo(sx + 0.01, 0, sx - 0.005, 0.15 * st - len * (0.5 + n)); ctx.stroke();
    }
  }
  // Augen: zu weit auseinander, hohle Hoehlen mit kleinem hellen Punkt
  const ex = 0.042 + n * 0.028, ey = 0.045;
  for (const s of [-1, 1]) {
    ctx.fillStyle = n > 0.05 ? '#0a0a0c' : '#2a1f1a';
    ctx.beginPath(); ctx.ellipse(s * ex, ey, 0.014 + n * 0.012, 0.011 + n * 0.02, 0, 0, 7); ctx.fill();
    if (n > 0.05) { ctx.fillStyle = '#ffe9e0'; ctx.beginPath(); ctx.arc(s * ex, ey - 0.004, 0.0045, 0, 7); ctx.fill(); }
  }
  // Mund: haengt offen, viel zu lang
  if (m < 0.03) {
    ctx.strokeStyle = '#5a2a22'; ctx.lineWidth = 0.007;
    ctx.beginPath(); ctx.moveTo(-0.03, -0.055 * st); ctx.quadraticCurveTo(0, -0.05 * st - n * 0.012, 0.03, -0.055 * st); ctx.stroke();
  } else {
    const my = -0.045 * st - jaw * 0.52, mh = 0.02 + jaw * 0.5, mw = 0.034 + m * 0.012;
    ctx.fillStyle = '#16060a'; ctx.beginPath(); ctx.ellipse(0, my, mw, mh, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e1016'; ctx.beginPath(); ctx.ellipse(0, my - mh * 0.45, mw * 0.6, mh * 0.42, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8e2cf';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * mw * 0.36 - 0.006, my + mh * 0.86); ctx.lineTo(i * mw * 0.36 + 0.006, my + mh * 0.86); ctx.lineTo(i * mw * 0.36, my + mh * 0.86 - 0.02 - m * 0.012); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

function billboard(ctx, cam, pos, fn, t, o) {
  const p = projPoint(cam, pos);
  if (!p) return;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.s * (o.flip ? -1 : 1), -p.s);
  fn(ctx, t, o); ctx.restore();
}

// Kind von hinten (fuer das Foto)
export function kidBack(ctx) {
  ctx.fillStyle = '#20242c'; ctx.fillRect(-0.1, 0.02, 0.08, 0.55); ctx.fillRect(0.02, 0.02, 0.08, 0.55);
  ctx.fillStyle = C.hoodie;
  ctx.beginPath(); ctx.moveTo(-0.17, 1.02); ctx.lineTo(0.17, 1.02); ctx.lineTo(0.15, 0.52); ctx.lineTo(-0.15, 0.52); ctx.closePath(); ctx.fill();
  capsule(ctx, -0.18, 1.0, -0.2, 0.58, 0.07, C.hoodie); capsule(ctx, 0.18, 1.0, 0.2, 0.58, 0.07, C.hoodie);
  ctx.fillStyle = C.hoodieDark; ctx.beginPath(); ctx.ellipse(0, 1.03, 0.1, 0.05, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(0, 1.2, 0.105, 0.12, 0, 0, 7); ctx.fill();
}

// Ganzes Treppenhaus zeichnen. o: {lena:'back'|'front'|null, neck, mouth, smoke, lenaPos, kid, armUp, hum, run}
export function drawHall(ctx, camDef, t, o = {}) {
  const cam = makeCam(camDef.pos, camDef.look, camDef.f, camDef.roll || 0);
  ctx.fillStyle = C.ceil; ctx.fillRect(0, 0, W, H);
  // Kueche hinter der Tueroeffnung
  const door = projPoly(cam, [[-DW, YB + DH, ZW], [DW, YB + DH, ZW], [DW, YB, ZW], [-DW, YB, ZW]]);
  if (door) {
    ctx.save(); path2d(ctx, door); ctx.clip();
    drawKitchen(ctx, cam, t, o);
    const lp = o.lenaPos || LENA;
    if (o.lena === 'back') billboard(ctx, cam, lp, lenaBack, t, o);
    if (o.lena === 'front' && lp[2] >= ZW) billboard(ctx, cam, lp, lenaFront, t, o);
    ctx.restore();
  }
  // Waende, Decke
  const zA = -3;
  fill3(ctx, cam, [[-HW, 3.2, zA], [-HW, 3.2, ZW], [-HW, -3.2, ZW], [-HW, -3.2, zA]], C.wallL);
  fill3(ctx, cam, [[HW, 3.2, ZW], [HW, 3.2, zA], [HW, -3.2, zA], [HW, -3.2, ZW]], C.wallR);
  fill3(ctx, cam, [[-HW, 2.45, zA], [HW, 2.45, zA], [HW, 2.45, 0], [-HW, 2.45, 0]], C.ceil);
  fill3(ctx, cam, [[-HW, 2.45, 0], [HW, 2.45, 0], [HW, YB + 2.45, ZB], [-HW, YB + 2.45, ZB]], C.ceil);
  fill3(ctx, cam, [[-HW, YB + 2.45, ZB], [HW, YB + 2.45, ZB], [HW, YB + 2.45, ZW], [-HW, YB + 2.45, ZW]], C.ceil);
  // Wand um die Tuer + Rahmen
  fill3(ctx, cam, [[-HW, YB + 2.5, ZW], [-DW, YB + 2.5, ZW], [-DW, YB, ZW], [-HW, YB, ZW]], C.doorWall);
  fill3(ctx, cam, [[DW, YB + 2.5, ZW], [HW, YB + 2.5, ZW], [HW, YB, ZW], [DW, YB, ZW]], C.doorWall);
  fill3(ctx, cam, [[-DW, YB + 2.5, ZW], [DW, YB + 2.5, ZW], [DW, YB + DH, ZW], [-DW, YB + DH, ZW]], C.doorWall);
  fill3(ctx, cam, [[-DW, YB + DH, ZW], [-DW + 0.035, YB + DH, ZW], [-DW + 0.035, YB, ZW], [-DW, YB, ZW]], '#0c1114');
  fill3(ctx, cam, [[DW - 0.035, YB + DH, ZW], [DW, YB + DH, ZW], [DW, YB, ZW], [DW - 0.035, YB, ZW]], '#3a342a');
  // unterer Flurboden
  fill3(ctx, cam, [[-HW, YB, ZB], [HW, YB, ZB], [HW, YB, ZW], [-HW, YB, ZW]], mix(C.tread, C.warm, 0.75));
  // Stufen von unten nach oben
  for (let i = N - 1; i >= 0; i--) {
    const y = -(i + 1) * SH, z = i * SD;
    const k = Math.pow(i / (N - 1), 2.2);   // unten warm vom Kuechenlicht
    fill3(ctx, cam, [[-HW, y, z], [HW, y, z], [HW, y, z + SD], [-HW, y, z + SD]], mix(C.tread, C.warm, k * 0.7));
    fill3(ctx, cam, [[-HW, y + SH, z], [HW, y + SH, z], [HW, y, z], [-HW, y, z]], mix(C.riser, '#5a4a34', k * 0.5));
    const e = projPoly(cam, [[-HW, y + SH, z], [HW, y + SH, z], [HW, y + SH - 0.012, z], [-HW, y + SH - 0.012, z]]);
    if (e) { path2d(ctx, e); ctx.fillStyle = `rgba(255,255,255,${0.1 + k * 0.12})`; ctx.fill(); }
  }
  // oberer Flur mit Laeufer
  fill3(ctx, cam, [[-HW, 0, zA], [HW, 0, zA], [HW, 0, 0], [-HW, 0, 0]], C.floorHall);
  fill3(ctx, cam, [[-0.5, 0.002, -2.6], [0.5, 0.002, -2.6], [0.5, 0.002, -0.12], [-0.5, 0.002, -0.12]], C.rugEdge);
  fill3(ctx, cam, [[-0.42, 0.004, -2.6], [0.42, 0.004, -2.6], [0.42, 0.004, -0.2], [-0.42, 0.004, -0.2]], C.rug);
  // Bilder an der linken Wand
  const frames = [[0.35, 0.95, 0.3, 0.42], [1.25, 0.25, 0.22, 0.3], [2.0, -0.42, 0.2, 0.26], [2.75, -1.05, 0.2, 0.26]];
  frames.forEach(([z, y, w, h], i) => {
    const x = -HW + 0.012;
    fill3(ctx, cam, [[x, y + h, z], [x, y + h, z + w], [x, y, z + w], [x, y, z]], '#11161a');
    fill3(ctx, cam, [[x + 0.004, y + h - 0.04, z + 0.035], [x + 0.004, y + h - 0.04, z + w - 0.035], [x + 0.004, y + 0.04, z + w - 0.035], [x + 0.004, y + 0.04, z + 0.035]], ['#3e5a4a', '#5a3b3b', '#3a4a66', '#5c5536'][i]);
  });
  // Gelaender rechts
  const rail = (y) => [[HW - 0.07, 0.92 + y, -0.35], [HW - 0.07, 0.92 + y + YB, ZB - 0.35], [HW - 0.07, 0.86 + y + YB, ZB - 0.35], [HW - 0.07, 0.86 + y, -0.35]];
  fill3(ctx, cam, rail(0), '#6b5645');
  fill3(ctx, cam, [[HW - 0.09, 0.95, -0.4], [HW - 0.03, 0.95, -0.4], [HW - 0.03, 0, -0.4], [HW - 0.09, 0, -0.4]], '#55443a');
  // Lena im Treppenhaus (Flucht)
  if (o.lena === 'front' && o.lenaPos && o.lenaPos[2] < ZW) billboard(ctx, cam, o.lenaPos, lenaFront, t, o);
  if (o.kid) billboard(ctx, cam, [0, 0, -0.75], kidBack, t, {});
  // warmer Lichtschein der Kuechentuer
  const g0 = projPoint(cam, [0, YB + 0.2, ZW - 0.2]);
  if (g0) {
    const r = 1.9 * g0.s;
    const g = ctx.createRadialGradient(g0.x, g0.y, 0, g0.x, g0.y, r);
    g.addColorStop(0, 'rgba(255,205,120,0.30)'); g.addColorStop(0.5, 'rgba(255,190,110,0.09)'); g.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
}

// ---------- Kamerapositionen im Treppenhaus ----------
const eye = (z, h = 1.5) => [0, stairY(z) + h, z];
export const CAM = {
  top: { pos: [0, 1.55, -1.15], look: [0, -1.75, 4.6], f: 1500 },
  topIn: { pos: [0, 1.5, -0.75], look: [0, -1.75, 4.6], f: 1650 },
  far: { pos: [-0.05, 1.62, -2.3], look: [0, -1.6, 4.6], f: 1500 },
  farIn: { pos: [-0.05, 1.6, -2.0], look: [0, -1.6, 4.6], f: 1560 },
  walkA: { pos: eye(0.6), look: [0, -1.7, 4.6], f: 1350 },
  walkB: { pos: eye(1.5), look: [0, -1.7, 4.6], f: 1350 },
  midA: { pos: eye(1.7), look: [0, -1.6, 4.6], f: 1900 },
  midB: { pos: eye(2.05), look: [0, -1.6, 4.6], f: 2100 },
  door: { pos: [0, YB + 1.45, ZB - 1.3], look: [0, YB + 1.0, ZW + 1], f: 1700 },
  doorIn: { pos: [0, YB + 1.45, ZB - 0.9], look: [0, YB + 1.0, ZW + 1], f: 1800 },
  kit: { pos: [-0.2, YB + 1.35, ZW - 1.5], look: [0.05, YB + 0.95, ZW + 0.9], f: 1700 },
  kitIn: { pos: [-0.18, YB + 1.35, ZW - 1.3], look: [0.05, YB + 0.98, ZW + 0.9], f: 1780 },
  rev: { pos: [0, YB + 1.5, ZW - 2.0], look: [0, YB + 1.66, ZW], f: 2300 },
  revOut: { pos: [0, YB + 1.5, ZW - 2.7], look: [0, YB + 1.42, ZW], f: 2000 },
  photo: { pos: [0.1, 1.75, -2.6], look: [0, -1.2, 4.6], f: 1250 },
};
function camAt(a, b, p, t, shake = 0.012) {
  const c = lerpCam(CAM[a], CAM[b], p);
  c.pos = [c.pos[0] + wob(t, 1) * shake, c.pos[1] + wob(t, 2) * shake * 0.8, c.pos[2]];
  c.roll = wob(t, 3, 0.5) * 0.006;
  return c;
}

// ---------- Handy ----------
const PH = { x: 272, y: 300, w: 536, h: 1130, r: 74 };
function hands(ctx, t) {
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(W / 2, 0); ctx.scale(s, 1);
    // Aermel
    ctx.fillStyle = C.hoodie;
    ctx.beginPath(); ctx.moveTo(-560, 1920); ctx.lineTo(-500, 1600); ctx.lineTo(-250, 1560); ctx.lineTo(-170, 1920); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.hoodieDark;
    ctx.beginPath(); ctx.moveTo(-505, 1625); ctx.lineTo(-500, 1600); ctx.lineTo(-250, 1560); ctx.lineTo(-244, 1590); ctx.closePath(); ctx.fill();
    // Handballen + Finger hinter dem Handy
    ctx.fillStyle = C.kidSkin;
    ctx.beginPath(); ctx.moveTo(-470, 1610); ctx.quadraticCurveTo(-500, 1320, -330, 1080);
    ctx.lineTo(-262, 1080); ctx.lineTo(-262, 1440); ctx.quadraticCurveTo(-230, 1500, -262, 1575); ctx.closePath(); ctx.fill();
    // Daumen liegt auf dem Bildschirm
    ctx.strokeStyle = C.kidSkin; ctx.lineWidth = 74; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-330, 1450); ctx.quadraticCurveTo(-250, 1380, -185 + Math.sin(t * 2 + s) * 3, 1262); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,50,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-205, 1238); ctx.lineTo(-170, 1262); ctx.stroke();
    ctx.restore();
  }
}
function phoneBody(ctx, screenFn) {
  ctx.fillStyle = '#08080b'; rrect(ctx, PH.x, PH.y, PH.w, PH.h, PH.r); ctx.fill();
  ctx.strokeStyle = '#2a2d3a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); rrect(ctx, PH.x + 12, PH.y + 12, PH.w - 24, PH.h - 24, PH.r - 10); ctx.clip();
  screenFn();
  ctx.fillStyle = '#000'; rrect(ctx, W / 2 - 62, PH.y + 34, 124, 34, 17); ctx.fill();
  ctx.restore();
}
function heart(ctx, x, y, s) {
  ctx.fillStyle = '#ff3b4e'; ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9); ctx.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.5, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s * 1.3, y - s * 0.1, x, y + s * 0.9); ctx.fill();
}
function wavy(ctx, x, y, w) {
  ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let i = 0; i <= w; i += 4) ctx.lineTo(x + i, y + (Math.floor(i / 4) % 2 ? 3 : -1));
  ctx.stroke();
}
// Text mit optionalen Tippfehler-Woertern (~wort~) und Herzen (<3)
function richText(ctx, str, x, y, o = {}) {
  let cx = x;
  for (const tok of str.split(' ')) {
    if (tok === '<3') { heart(ctx, cx + 11, y - 9, 10); cx += 28; continue; }
    const typo = tok.startsWith('~'); const w0 = tok.replace(/~/g, '');
    for (const ch of w0) {
      const punct = '.,'.includes(ch) && o.dots;
      ctx.fillStyle = punct ? '#ff3b3b' : (o.color || '#fff');
      if (punct) { ctx.save(); ctx.font = ctx.font.replace(/\d+px/, (m) => `${parseInt(m, 10) * 1.5}px`); ctx.fillText(ch, cx - 2, y + 2); ctx.restore(); }
      else ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width;
    }
    if (typo && o.typos) wavy(ctx, cx - ctx.measureText(w0).width, y + 8, ctx.measureText(w0).width);
    cx += ctx.measureText(' ').width;
  }
  return cx - x;
}
function bubble(ctx, lines, y, o = {}) {
  ctx.font = '400 30px "Inter"';
  const widths = lines.map((l) => ctx.measureText(l.replace(/~/g, '').replace(/<3/g, 'MM')).width);
  const bw = Math.max(...widths) + 52, bh = lines.length * 40 + 30;
  const x = o.me ? PH.x + PH.w - 44 - bw : PH.x + 40;
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.fillStyle = o.me ? '#2f7df6' : '#26262c'; rrect(ctx, x, y, bw, bh, 26); ctx.fill();
  lines.forEach((l, i) => richText(ctx, l, x + 26, y + 46 + i * 40, o));
  ctx.globalAlpha = 1;
  return bh;
}
function lockScreen(ctx, t, on) {
  const g = ctx.createLinearGradient(0, PH.y, 0, PH.y + PH.h);
  g.addColorStop(0, '#0f2233'); g.addColorStop(0.6, '#173a3e'); g.addColorStop(1, '#0b1a22');
  ctx.fillStyle = g; ctx.fillRect(PH.x, PH.y, PH.w, PH.h);
  ctx.fillStyle = '#0c2028';
  ctx.beginPath(); ctx.moveTo(PH.x, 1100); ctx.quadraticCurveTo(W / 2 - 80, 1010, W / 2 + 60, 1080); ctx.quadraticCurveTo(PH.x + PH.w - 60, 1140, PH.x + PH.w, 1060); ctx.lineTo(PH.x + PH.w, 1500); ctx.lineTo(PH.x, 1500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dfe6ea'; rrect(ctx, W / 2 - 13, PH.y + 104, 26, 22, 5); ctx.fill();
  ctx.strokeStyle = '#dfe6ea'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, PH.y + 104, 9, Math.PI, 0); ctx.stroke();
  const a = easeOut(on / 0.35);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * -40);
    ctx.fillStyle = 'rgba(70,84,92,0.92)'; rrect(ctx, PH.x + 34, PH.y + 168, PH.w - 68, 190, 30); ctx.fill();
    ctx.fillStyle = '#34c759'; rrect(ctx, PH.x + 56, PH.y + 190, 30, 30, 8); ctx.fill();
    ctx.font = '600 21px "Inter"'; ctx.fillStyle = '#c9d2d6'; ctx.fillText('NACHRICHTEN', PH.x + 98, PH.y + 213);
    ctx.textAlign = 'right'; ctx.font = '400 21px "Inter"'; ctx.fillText('jetzt', PH.x + PH.w - 60, PH.y + 213); ctx.textAlign = 'left';
    ctx.font = '600 29px "Inter"'; ctx.fillStyle = '#fff'; ctx.fillText('Lena', PH.x + 56, PH.y + 262); heart(ctx, PH.x + 140, PH.y + 252, 9);
    ctx.font = '400 27px "Inter"'; ctx.fillStyle = '#fff';
    ctx.fillText('Ich bin auf der Arbeit. Jemand ist', PH.x + 56, PH.y + 302);
    ctx.fillText('im Haus. Versteck dich.', PH.x + 56, PH.y + 336);
    ctx.restore();
  }
}
// st: {typos, dots, msg2 (0..1), photo (0..1 Blase), full (0..1 Vollbild)}
function chatScreen(ctx, t, st, photoFn) {
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(PH.x, PH.y, PH.w, PH.h);
  const scroll = (st.msg2 > 0 ? ease(st.msg2) * 110 : 0) + (st.photo > 0 ? ease(st.photo) * 330 : 0);
  ctx.save(); ctx.beginPath(); ctx.rect(PH.x, PH.y + 190, PH.w, PH.h - 320); ctx.clip();
  let y = PH.y + 250 - scroll;
  ctx.font = '500 22px "Inter"'; ctx.fillStyle = '#8d8d95'; ctx.textAlign = 'center'; ctx.fillText('Gestern', W / 2, y - 14); ctx.textAlign = 'left';
  y += bubble(ctx, ['bin ~unterwgs~ hab ~dihc~', 'lieb <3 <3'], y, st) + 16;
  y += bubble(ctx, ['~vergis~ dein essen ~nciht~'], y, st) + 16;
  y += bubble(ctx, ['ok lena'], y, { me: true }) + 16;
  y += bubble(ctx, ['stolz auf dich ~kleinr~ <3'], y, st) + 42;
  ctx.font = '500 22px "Inter"'; ctx.fillStyle = '#8d8d95'; ctx.textAlign = 'center'; ctx.fillText('Heute', W / 2, y - 10); ctx.textAlign = 'left';
  y += 10;
  y += bubble(ctx, ['Ich bin auf der Arbeit.', 'Jemand ist im Haus.', 'Versteck dich.'], y, { dots: st.dots }) + 16;
  if (st.msg2 > 0) y += bubble(ctx, ['Geh nicht die Treppe', 'runter.'], y, { alpha: clamp(st.msg2 * 3) }) + 16;
  if (st.photo > 0) {
    ctx.globalAlpha = clamp(st.photo * 3);
    ctx.fillStyle = '#26262c'; rrect(ctx, PH.x + 40, y, 300, 330, 26); ctx.fill();
    ctx.save(); rrect(ctx, PH.x + 50, y + 10, 280, 310, 18); ctx.clip();
    ctx.translate(PH.x + 50, y + 10); ctx.scale(280 / W, 280 / W); ctx.translate(0, -560); photoFn(); ctx.restore();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // Kopfzeile
  ctx.fillStyle = '#131317'; ctx.fillRect(PH.x, PH.y, PH.w, 190);
  ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(PH.x + 70, PH.y + 96); ctx.lineTo(PH.x + 54, PH.y + 114); ctx.lineTo(PH.x + 70, PH.y + 132); ctx.stroke();
  ctx.fillStyle = '#a0527c'; ctx.beginPath(); ctx.arc(W / 2, PH.y + 106, 30, 0, 7); ctx.fill();
  ctx.font = '600 30px "Inter"'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('L', W / 2, PH.y + 117);
  ctx.font = '600 22px "Inter"'; ctx.fillText('Lena', W / 2 - 8, PH.y + 166); ctx.textAlign = 'left'; heart(ctx, W / 2 + 30, PH.y + 158, 7);
  // Eingabefeld
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(PH.x, PH.y + PH.h - 130, PH.w, 130);
  ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 2; rrect(ctx, PH.x + 44, PH.y + PH.h - 112, PH.w - 88, 58, 29); ctx.stroke();
  ctx.font = '400 24px "Inter"'; ctx.fillStyle = '#5f5f68'; ctx.fillText('Nachricht', PH.x + 70, PH.y + PH.h - 74);
  if (st.full > 0) {
    const a = ease(st.full);
    ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(PH.x, PH.y, PH.w, PH.h);
    ctx.save(); ctx.beginPath(); ctx.rect(PH.x, PH.y + 110, PH.w, PH.h - 250); ctx.clip();
    const sc = (PH.w / W) * lerp(0.9, 1.0, a);
    ctx.translate(W / 2, PH.y + 110 + (PH.h - 250) / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2 + 180);
    photoFn(); ctx.restore(); ctx.globalAlpha = 1;
  }
}
function phoneShot(ctx, t, bgCam, screenFn, raise = 1) {
  if (!globalThis.NOBG) drawHall(ctx, camAt(bgCam, bgCam, 0, t), t, { lena: 'back' });
  ctx.fillStyle = globalThis.NOBG ? 'rgba(8,10,14,0.4)' : 'rgba(8,10,14,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(wob(t, 5) * 6, (1 - easeOut(raise)) * 1500 + wob(t, 6) * 8);
  ctx.translate(W / 2, H / 2); ctx.rotate(wob(t, 7, 0.6) * 0.008 - 0.01); ctx.translate(-W / 2, -H / 2);
  // Finger hinter dem Handy, dann Handy, dann Daumen
  phoneBody(ctx, screenFn);
  hands(ctx, t);
  ctx.restore();
}
const photoFn = (ctx, t) => () => {
  drawHall(ctx, CAM.photo, t, { lena: 'back', kid: true });
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
};

// ---------- Einzelbilder ohne Treppenhaus ----------
function photoFrame(ctx, t, p) {
  ctx.fillStyle = '#1b262d'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  const z = 1 + p * 0.05; ctx.translate(W / 2, 880); ctx.scale(z, z); ctx.translate(-W / 2 + wob(t, 1) * 4, -880 + wob(t, 2) * 4);
  // Tapete: feine senkrechte Linien
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 2;
  for (let x = 60; x < W; x += 165) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.fillStyle = '#0e1114'; ctx.fillRect(170, 400, 740, 950);
  ctx.fillStyle = '#b8b29c'; ctx.fillRect(228, 458, 624, 834);
  ctx.fillStyle = '#7f95a0'; ctx.fillRect(266, 496, 548, 758);
  // Tankstelle im Hintergrund
  ctx.fillStyle = '#a04a3f'; ctx.fillRect(266, 560, 548, 70);
  ctx.fillStyle = '#e8e2d0'; ctx.fillRect(300, 575, 150, 40);
  ctx.fillStyle = '#5f7480'; ctx.fillRect(300, 630, 26, 300); ctx.fillRect(760, 630, 26, 300);
  ctx.fillStyle = '#6a7d86'; ctx.fillRect(266, 930, 548, 324);
  // Lena (rote Weste, Zopf ueber der Schulter) und du
  ctx.fillStyle = C.vest; ctx.beginPath(); ctx.moveTo(470, 1254); ctx.lineTo(480, 960); ctx.quadraticCurveTo(600, 880, 720, 960); ctx.lineTo(735, 1254); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.sleeve; ctx.beginPath(); ctx.moveTo(560, 925); ctx.lineTo(640, 925); ctx.lineTo(600, 1020); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b08a72'; ctx.fillRect(578, 850, 44, 90);
  ctx.beginPath(); ctx.ellipse(600, 770, 88, 104, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(600, 720, 94, 70, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(676, 720); ctx.quadraticCurveTo(730, 900, 690, 1090); ctx.quadraticCurveTo(660, 900, 650, 740); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9e6dc'; ctx.fillRect(640, 1040, 62, 38);
  ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(566, 770, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(634, 770, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = '#c0392b'; ctx.beginPath(); ctx.arc(600, 800, 30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // du
  ctx.fillStyle = C.hoodie; ctx.beginPath(); ctx.moveTo(300, 1254); ctx.lineTo(312, 1090); ctx.quadraticCurveTo(400, 1030, 488, 1090); ctx.lineTo(500, 1254); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(400, 985, 70, 78, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(400, 945, 74, 48, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#3a2a22'; ctx.beginPath(); ctx.arc(374, 985, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(426, 985, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = '#c0392b'; ctx.beginPath(); ctx.arc(400, 1008, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Lenas Arm um dich
  ctx.strokeStyle = C.sleeve; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(500, 1000); ctx.quadraticCurveTo(420, 1090, 330, 1120); ctx.stroke();
  // Glasschleier + Klebezettel
  ctx.fillStyle = 'rgba(27,38,45,0.35)'; ctx.fillRect(228, 458, 624, 834);
  ctx.save(); ctx.translate(880, 440); ctx.rotate(0.05);
  ctx.fillStyle = '#c9b24a'; ctx.fillRect(-120, -120, 250, 240);
  ctx.font = '700 40px "Space Mono"'; ctx.fillStyle = '#2b3f8a';
  ctx.fillText('nachts', -98, -52); ctx.fillText('arbeit', -98, 2);
  ctx.fillStyle = '#b3271f'; ctx.fillText('hdl lena', -98, 62);
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = 'rgba(6,8,12,0.38)'; ctx.fillRect(0, 0, W, H);
}

// offene dunkle Tuer oben im Flur ("Du hast niemandem gesagt, wo du bist")
function darkDoor(ctx, t, p) {
  ctx.fillStyle = '#1d2830'; ctx.fillRect(0, 0, W, H);
  ctx.save(); const z = 1 + p * 0.06; ctx.translate(W / 2, 900); ctx.scale(z, z); ctx.translate(-W / 2 + wob(t, 1) * 5, -900);
  poly(ctx, [[0, 0], [W, 0], [W, 1250], [0, 1180]], '#212d36');
  poly(ctx, [[0, 1180], [W, 1250], [W, H], [0, H]], '#2a2c30');
  poly(ctx, [[0, 1180], [W, 1250], [W, 1272], [0, 1200]], '#12181c');
  poly(ctx, [[560, 500], [840, 520], [840, 1238], [560, 1218]], '#4a4a42');
  poly(ctx, [[584, 528], [818, 544], [818, 1236], [584, 1220]], '#050607');
  poly(ctx, [[584, 528], [640, 560], [640, 1260], [584, 1220]], '#3b3024');
  // zwei Punkte in der Dunkelheit
  const a = seg(p, 0.45, 0.8) * 0.8;
  ctx.fillStyle = `rgba(255,235,225,${a})`;
  ctx.beginPath(); ctx.arc(716, 660, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(766, 663, 4, 0, 7); ctx.fill();
  poly(ctx, [[330, 1420], [760, 1380], [900, 1620], [300, 1700]], 'rgba(150,170,215,0.42)');
  poly(ctx, [[0, 1300], [300, 1320], [330, 1420], [0, 1470]], C.rug);
  ctx.restore();
  ctx.fillStyle = 'rgba(6,8,12,0.3)'; ctx.fillRect(0, 0, W, H);
}

// Zimmertuer von innen. open: 1 = offen, 0 = zu
export function bedroomDoor(ctx, t, o) {
  const open = o.open, shake = o.shake || 0;
  ctx.save(); ctx.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
  ctx.fillStyle = '#232c35'; ctx.fillRect(-40, -40, W + 80, H + 80);
  poly(ctx, [[-40, 1500], [W + 40, 1500], [W + 40, H + 40], [-40, H + 40]], '#2f2c2b');
  poly(ctx, [[-40, 1500], [W + 40, 1500], [W + 40, 1522], [-40, 1522]], '#141a1f');
  // Leuchtsterne + Poster
  for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(215,235,160,0.55)'; ctx.beginPath(); ctx.arc(90 + rnd(i) * 900, 120 + rnd(i + 9) * 300, 5 + rnd(i + 3) * 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#10151a'; ctx.fillRect(40, 640, 200, 260);
  ctx.fillStyle = '#b08b3e'; ctx.beginPath(); ctx.arc(140, 770, 62, 0, 7); ctx.fill();
  // Mondlicht auf dem Boden
  poly(ctx, [[-40, 1640], [420, 1560], [640, 1700], [60, H + 40], [-40, H + 40]], 'rgba(170,190,235,0.6)');
  // Rahmen
  const L = 330, R = 830, T = 520, Bm = 1500;
  ctx.fillStyle = '#6a6456'; ctx.fillRect(L - 34, T - 34, R - L + 68, Bm - T + 34);
  ctx.fillStyle = '#07090b'; ctx.fillRect(L, T, R - L, Bm - T);
  if (open > 0.02) {
    // Flur dahinter mit Lena, die naeher kommt
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, Bm - T); ctx.clip();
    ctx.fillStyle = '#131b21'; ctx.fillRect(L, T, R - L, Bm - T);
    poly(ctx, [[L, 1400], [R, 1400], [R, Bm], [L, Bm]], '#20242a');
    const k = o.near || 0, s = lerp(300, 760, k);
    ctx.translate(lerp(520, 560, k) + Math.sin(t * 16) * 14, lerp(1410, 1640, k)); ctx.scale(s, -s);
    lenaFront(ctx, t, { neck: 1, mouth: 1, run: 1 });
    ctx.restore();
  }
  // Tuerblatt: Scharnier links, schwingt zum Betrachter
  const a = open * 1.25, wd = (R - L) * Math.cos(a), grow = Math.sin(a) * 0.3;
  const x2 = L + wd, dy = (Bm - T) * grow;
  const leaf = [[L, T], [x2, T - dy * 0.55], [x2, Bm + dy * 0.45], [L, Bm]];
  poly(ctx, leaf, mix('#5b4735', '#3d2f24', open));
  const pan = (u0, v0, u1, v1) => {
    const P = (u, v) => [lerp(L, x2, u), lerp(lerp(T, Bm, v), lerp(T - dy * 0.55, Bm + dy * 0.45, v), u)];
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 6; path2d(ctx, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]); ctx.stroke();
    return P;
  };
  pan(0.12, 0.06, 0.88, 0.46); const P = pan(0.12, 0.54, 0.88, 0.94);
  const hd = P(0.86, 0.5); ctx.fillStyle = '#b9a56a'; ctx.beginPath(); ctx.arc(hd[0], hd[1], 16, 0, 7); ctx.fill();
  // Arm, der die Tuer zudrueckt
  if (o.arm > 0) {
    const tx = lerp(L, x2, 0.62), ty = lerp(T, Bm, 0.48);
    const ax = lerp(W + 200, tx, easeOut(o.arm)), ay = lerp(H, ty, easeOut(o.arm));
    ctx.strokeStyle = C.hoodie; ctx.lineWidth = 150; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(W + 160, H + 120); ctx.lineTo(ax + 60, ay + 80); ctx.stroke();
    ctx.fillStyle = C.kidSkin; ctx.beginPath(); ctx.ellipse(ax, ay, 62, 76, -0.5, 0, 7); ctx.fill();
    for (let f = 0; f < 4; f++) capsule(ctx, ax - 30 + f * 22, ay - 40, ax - 62 + f * 20, ay - 118 + Math.abs(f - 1.5) * 12, 24, C.kidSkin);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(6,8,12,0.25)'; ctx.fillRect(0, 0, W, H);
}

// ---------- Einstellungen (Name -> Zeichenfunktion); p = Fortschritt 0..1, u = Sekunden in der Einstellung ----------
export const SHOTS = {
  hallTop: (ctx, t, p) => drawHall(ctx, camAt('top', 'topIn', p, t), t, { lena: 'back' }),
  hallFar: (ctx, t, p) => drawHall(ctx, camAt('far', 'farIn', p, t), t, { lena: 'back' }),
  photo: (ctx, t, p) => photoFrame(ctx, t, p),
  hallWalk: (ctx, t, p, u) => { const c = camAt('walkA', 'walkB', ease(p), t, 0.02); c.pos[1] += Math.abs(Math.sin(u * 3.2)) * 0.035; drawHall(ctx, c, t, { lena: 'back' }); },
  doorMid: (ctx, t, p) => drawHall(ctx, camAt('midA', 'midB', p, t), t, { lena: 'back' }),
  hallMid: (ctx, t, p) => drawHall(ctx, camAt('walkB', 'walkB', p, t), t, { lena: 'back' }),
  hallMidIn: (ctx, t, p) => drawHall(ctx, camAt('walkB', 'midA', ease(p), t), t, { lena: 'back', hum: 1 - p }),
  doorClose: (ctx, t, p) => drawHall(ctx, camAt('door', 'doorIn', p, t), t, { lena: 'back', hum: 0 }),
  kitchen: (ctx, t, p) => drawHall(ctx, camAt('kit', 'kitIn', p, t), t, { lena: 'back', hum: 0 }),
  hallCall: (ctx, t, p) => drawHall(ctx, camAt('midA', 'midA', p, t), t, { lena: 'back', hum: 0, armUp: ease(seg(p, 0.05, 0.3)) }),
  phoneLock: (ctx, t, p, u) => phoneShot(ctx, t, 'walkB', () => lockScreen(ctx, t, u - 0.55), u / 0.5),
  phoneChat: (ctx, t, p, u, f) => phoneShot(ctx, t, 'walkB', () => chatScreen(ctx, t, { typos: f.typos, dots: f.dots, msg2: 0, photo: 0, full: 0 })),
  phoneChat2: (ctx, t, p, u, f) => phoneShot(ctx, t, 'walkB', () => chatScreen(ctx, t, { typos: true, msg2: f.msg2 ? clamp((t - f.msg2) / 0.4) : 0, photo: 0, full: 0 }), u / 0.4),
  darkDoor: (ctx, t, p) => darkDoor(ctx, t, p),
  phoneChat3: (ctx, t, p, u, f) => phoneShot(ctx, t, 'walkB', () => chatScreen(ctx, t, {
    typos: true, msg2: 1, photo: f.photo ? clamp((t - f.photo) / 0.4) : 0, full: f.full ? clamp((t - f.full) / 0.5) : 0,
  }, photoFn(ctx, t)), u / 0.4),
  hallBack: (ctx, t, p) => drawHall(ctx, camAt('midA', 'walkA', ease(p), t, 0.02), t, { lena: 'back', hum: 0, armUp: 1 - seg(p, 0, 0.3) }),
  reveal: (ctx, t, p, u, f) => {
    const neck = ease(seg(u, 0.2, 2.6));
    const mouth = f.mouth ? ease(clamp((t - f.mouth) / 1.6)) : 0;
    const out = f.mouth ? ease(clamp((t - f.mouth) / 0.5)) * 0.6 : 0;
    const c = camAt('rev', 'revOut', out, t, 0.008 + mouth * 0.012);
    c.look = [c.look[0], c.look[1] + neck * 0.5, c.look[2]];
    drawHall(ctx, c, t, { lena: 'front', lenaPos: [0, YB, ZW - 0.06], neck, mouth, smoke: 2.2 });
  },
  runHall: (ctx, t, p) => {
    const c = camAt('walkA', 'top', ease(p), t, 0.06);
    c.roll = Math.sin(t * 11) * 0.03;
    const z = lerp(ZW + 0.6, 1.1, Math.pow(p, 1.3));
    drawHall(ctx, c, t, { lena: 'front', lenaPos: [Math.sin(t * 9) * 0.08, stairY(z), z], neck: 1, mouth: 1, run: 1, smoke: 2.2 });
  },
  bedDoor: (ctx, t, p) => {
    const close = ease(seg(p, 0.5, 0.82));
    bedroomDoor(ctx, t, { open: 1 - close, near: ease(seg(p, 0, 0.8)), arm: seg(p, 0.3, 0.6), shake: p > 0.82 ? (1 - seg(p, 0.82, 1)) * 26 : 4 });
  },
  bedClosed: (ctx, t, p) => bedroomDoor(ctx, t, { open: 0, arm: 0, shake: 0 }),
};
