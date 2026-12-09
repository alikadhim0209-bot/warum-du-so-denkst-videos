// Akt 1-2: Treppenhaus, Kueche, Kinderzimmer, Schrank, Fenstersprung. Alles Ich-Perspektive im festen Haus.
import { clamp, lerp, ease, easeOut, seg, rnd } from '../lib.js';
import { POSE } from '../char.js';
import { UP, STEP_H, STEP_D, TOPZ } from './house.js';

const PI = Math.PI;
const ramp = (z) => (z >= TOPZ ? UP : Math.max(0, UP - (TOPZ - z) / STEP_D * STEP_H));
const k = (f, t, d = 0.5) => (f ? clamp((t - f) / d) : 0);
const mixA = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));

export function shotsA(E) {
  const { F, H } = E;
  const inside = (o = {}) => {
    E.sets.house.visible = true; E.exposure = o.exp || 1.15;
    H.door.rotation.y = o.door == null ? 0.25 : o.door; H.cdoor[0].rotation.y = -(o.c0 || 0); H.cdoor[1].rotation.y = (o.c1 || 0); H.sash.position.y = 4.03 + (o.sash || 0) * 0.63;
    H.fight.intensity = 0; H.closetGlow.intensity = o.closet || 0; H.winMat.emissiveIntensity = 0;
    H.steam.forEach((s, i) => { const q = (E.t * 0.35 + i / 5) % 1; s.position.set(-2.12 + Math.sin(E.t + i * 2) * 0.06, 1.0 + q * 0.9, -4.6); s.scale.setScalar(0.6 + q * 1.6); s.material.opacity = (o.steam == null ? 1 : o.steam) * 0.14 * (1 - q); });
    H.fdoor.visible = true; H.debris.forEach((d) => { d.visible = false; }); H.pools.forEach((d) => { d.visible = false; });
  };
  // Lena am Herd (Ruecken zur Treppe), ruehrt in der Pfanne
  const cook = (t, o = {}) => { const st = o.still ? 0 : Math.sin(t * 5); F.m1.at(-2, 0, -4.12, PI).set({ ...POSE.stand(t), arms: [[0.05, 0.08, 0.2], [0.75 + st * 0.08, 0.15 + st * 0.1, 0.7]], head: [o.head || 0, -0.12, 0], lean: 0.05 }); };
  const stairs = (z, pitch, o = {}) => E.pov(-2, z, PI, pitch, { ramp: ramp(z), ...o });
  // Zimmer: Kamera-Helfer
  const room = (x, z, yaw, pitch = 0, o = {}) => E.pov(x, z, yaw, pitch, { y: UP, ...o });

  return {
    hallTop: (t, p) => { inside(); cook(t); stairs(lerp(4.5, 4.15, ease(p)), -0.5 + Math.sin(t * 0.7) * 0.01, { fov: 66 }); },
    hallFar: (t, p) => { inside(); cook(t); stairs(lerp(3.7, 3.5, p), -0.52, { fov: 48 }); },
    hallWalk: (t, p) => { inside(); cook(t); const z = lerp(3.5, 2.7, p); stairs(z, -0.5, { fov: 52, bob: 1, dist: z }); },
    doorMid: (t, p) => { inside(); cook(t); const z = lerp(2.7, 2.3, ease(p)); stairs(z, -0.4, { fov: lerp(34, 20, ease(p)), bob: 0.6, dist: z }); },
    hallMid: (t, p, u, f, s) => { inside(); cook(t, { head: s.t0 < 30 ? 0.35 * ease(seg(p, 0.1, 0.5)) : 0 }); stairs(2.3, -0.42 + Math.sin(t * 0.9) * 0.008, { fov: 40 }); },
    phoneLock: (t, p, u) => { inside(); cook(t); stairs(2.3, lerp(-0.42, -0.85, ease(clamp(u / 0.6))), { fov: 60 }); E.over = 'phoneLock'; },
    phoneChat: (t) => { inside(); cook(t); stairs(2.3, -0.85, { fov: 60 }); E.over = 'phoneChat'; },
    hallMidIn: (t, p) => { inside(); cook(t); const z = lerp(2.3, 1.78, ease(p)); stairs(z, -0.38, { fov: lerp(40, 32, p), bob: 0.8, dist: z }); },
    doorClose: (t, p, u) => { inside({ steam: u > 2 ? 0.5 : 1 }); cook(t, { still: u > 1.6 }); stairs(1.78, -0.36, { fov: lerp(24, 19, ease(p)) }); },
    kitchen: (t, p) => { inside(); cook(t, { still: true }); stairs(1.78, lerp(-0.335, -0.36, p), { fov: lerp(15, 12.5, p) }); },
    hallCall: (t, p) => { inside(); cook(t, { still: true, head: 0.5 }); stairs(1.78, -0.37 + Math.sin(t * 1.1) * 0.006, { fov: 34 }); },
    phoneChat2: (t) => { inside(); cook(t, { still: true }); stairs(1.78, -0.85, { fov: 60 }); E.over = 'phoneChat2'; },
    // Blick ueber die Schulter: oben ist niemand, nur die dunkle Zimmertuer
    darkDoor: (t, p) => { inside({ door: 0.5 }); cook(t, { still: true }); const yw = lerp(PI, PI * 0.12, ease(clamp(p * 1.6))); E.pov(-2, 1.78, yw, lerp(-0.3, 0.42, ease(clamp(p * 1.6))), { ramp: ramp(1.78), fov: 62 }); },
    phoneChat3: (t) => { inside(); cook(t, { still: true }); stairs(1.78, -0.85, { fov: 60 }); E.over = 'phoneChat3'; },
    hallBack: (t, p) => { inside(); cook(t, { still: true, head: 0.8 }); const z = lerp(1.78, 3.1, p); stairs(z, -0.44, { fov: 46, bob: 0.9, dist: z * 1.4 }); },
    // Sie dreht sich um und kommt zum Fuss der Treppe; Hals und Mund ziehen sich in die Laenge
    reveal: (t, p, u, f) => {
      inside({ steam: 0.3 }); const turn = ease(seg(u, 0.0, 1.3)), wk = ease(seg(u, 1.2, 5.5)), n = ease(seg(u, 1.6, 5.2)), mo = ease(k(f.mouth, t, 1.6));
      const z = lerp(-4.12, -1.5, wk), mv = wk > 0 && wk < 1;
      F.m1.at(-2, 0, z, PI * (1 - turn)).set({ ...(mv ? POSE.walk((z + 4.12) * 4.2, 0.55) : POSE.stand(t)), n, mouth: mo, head: [0, 0.25 * n, Math.sin(t * 1.3) * 0.05 * n], lean: 0.02 });
      const sh = mo * 0.012; E.look([-2 + Math.sin(t * 61) * sh, UP + 1.3 + Math.cos(t * 53) * sh, 3.1], [-2, lerp(1.5, 1.95, n) + mo * 0.05, z], lerp(17, 11.5, ease(seg(u, 1.5, 10))));
    },
    runHall: (t, p) => { inside({ steam: 0 }); const z = lerp(-1.4, 1.9, p); F.m1.at(-2 + Math.sin(t * 9) * 0.05, ramp(z), z, 0).set({ ...POSE.walk(z * 5.2, 1.5), n: 1, mouth: 1, lean: 0.5, arms: [[1.3 + Math.sin(t * 16) * 0.4, 0.3, 0.3], [1.3 - Math.sin(t * 16) * 0.4, 0.3, 0.3]] }); const cz = lerp(3.1, 3.85, ease(p)); stairs(cz, -0.55, { fov: 58, bob: 1.2, dist: cz * 2, shake: 0.01 }); },
    // Rennen: vom Treppenabsatz durch die Tuer, umdrehen, Tuer mit beiden Haenden zuknallen
    bedDoor: (t, p) => {
      const run = seg(p, 0.06, 0.4), x = lerp(-2, 0.35, ease(run)), z = lerp(3.85, 4.05, clamp(run * 3));
      let yaw = p < 0.4 ? lerp(PI, PI / 2, ease(seg(p, 0, 0.16))) : lerp(PI / 2, -PI / 2, ease(seg(p, 0.4, 0.56)));
      const close = ease(seg(p, 0.6, 0.72)), slam = p > 0.72 ? 1 - seg(p, 0.72, 0.92) : 0;
      inside({ door: lerp(1.5, 0, close) + slam * Math.sin(t * 60) * 0.02, steam: 0 });
      const mq = seg(p, 0.0, 0.7), mz = lerp(1.9, 4.05, clamp(mq * 1.6)), mx = lerp(-2, -1.75, seg(mq, 0.62, 1));
      F.m1.at(mx, ramp(mz), mz, mq < 0.62 ? 0 : PI / 2).set({ ...POSE.walk(mq * 22, 1.4), n: 1, mouth: 1, lean: 0.35, arms: [[1.4, 0.2, 0.2], [1.5, 0.1, 0.2]] });
      room(x, z, yaw, -0.05, { bob: p < 0.4 ? 1.3 : 0, dist: x * 3 + p * 3, shake: slam * 0.02, fov: 70 });
      if (p < 0.4) E.pump(t); else if (p > 0.5) E.push(easeOut(seg(p, 0.5, 0.62)), 0.16, -0.12 - slam * 0.01, lerp(0.5, 0.36, close));
    },
    bedClosed: (t, p) => { inside({ door: 0, steam: 0 }); room(lerp(0.35, 0.7, ease(p)), 4.05, -PI / 2, -0.03, { fov: 70 }); E.push(1 - ease(seg(p, 0.3, 1)), 0.16, -0.12, 0.38); },
    bedKnock: (t, p, u) => { const kn = Math.max(0, Math.sin(u * 5.5)) ** 6; inside({ door: -kn * 0.035, steam: 0 }); const x = lerp(0.7, 1.7, ease(seg(p, 0.1, 0.8))), z = lerp(4.05, 3.2, ease(seg(p, 0.1, 0.8))); room(x, z, E.yawTo(x, z, -1.3, 4.05), -0.02, { fov: 64, bob: 0.5, dist: x * 2, shake: kn * 0.006 }); },
    // Umdrehen: die Schranktuer geht auf, eine Hand winkt
    closetOpen: (t, p, u, f) => {
      const op = ease(seg(u, 0.6, 2.4)) * 1.05; inside({ c0: op, closet: 1.2 * op, steam: 0 });
      const hd = k(f.hand, t, 0.6); F.m2.at(4.42, UP, 2.25, -PI / 2).set({ ...POSE.stand(t), arms: [[0.02, 0.07, 0.14], [lerp(0, 1.3, ease(hd)), 0.25, 0.5 + Math.sin(t * 6) * 0.35 * hd]], brow: -0.4, head: [0.2, 0, 0] });
      room(1.7, 3.2, lerp(-1.75, 1.83, ease(seg(u, 0, 1.5))), -0.02, { fov: lerp(64, 50, ease(seg(u, 1.5, 5))) });
    },
    // Sie winkt dich heran, Finger auf den Lippen; du kletterst hinein
    lenaPsst: (t, p, u, f) => {
      const ps = ease(k(f.psst, t, 0.4)), ins = ease(k(f.inside, t, 1.2)); inside({ c0: 1.05, closet: 1.2, steam: 0 });
      F.m2.at(4.42, UP, 2.25, -PI / 2).set({ ...POSE.stand(t), arms: [[0.02, 0.07, 0.14], mixA([1.3, 0.25, 0.5 + Math.sin(t * 6) * 0.3], [0.95, -0.28, 2.25], ps)], brow: -0.5, mouth: ps < 0.5 && u < 2.6 ? E.talk(t) : 0, head: [0.2, 0, 0] });
      const a = ease(seg(u, 0, 3.2)), x = lerp(lerp(1.7, 3.15, a), 4.2, ins), z = lerp(lerp(3.2, 2.45, a), 2.75, ins); room(x, z, lerp(1.83, lerp(E.yawTo(3.15, 2.45, 4.42, 2.25), PI * 0.75, ins), a), 0.08, { fov: lerp(50, 42, a), bob: a < 1 ? 0.8 : 0, dist: x * 2 }); E.dim = ins * 0.85;
    },
    // Im Schrank: Blick durch die Lamellen ins Zimmer
    slats: (t, p, u, f) => { const kn = f.quiet ? 0 : Math.max(0, Math.sin(u * 7)) ** 4; inside({ door: -kn * 0.03, closet: 0.5, steam: 0 }); F.m2.at(4.5, UP, 3.02, PI * 1.1).set({ ...POSE.stand(t), arms: [[0.9, 0.5, 0.9], [0.05, 0.08, 0.15]], brow: -0.7 }); room(4.38, 2.3, -PI / 2 + Math.sin(t * 0.6) * 0.03, -0.02, { fov: 56, shake: 0.002 }); E.dim = 0.08; },
    // Im Schrank neben ihr: ihr Hals streckt sich in die Maentel
    closetLena: (t, p, u, f) => {
      const n = ease(k(f.neck, t, 2.6)), mo = ease(k(f.mouth, t, 1.4)); inside({ closet: 0.9, steam: 0 }); H.coats.forEach((c, i) => { c.visible = i < 1; });
      const sp = u > 0.3 && u < 16.5 && Math.sin(u * 1.9) > -0.3; F.m2.at(4.42, UP - n * 0.72, 3.02 - n * 0.25, PI).set({ ...POSE.stand(t), arms: n > 0.05 ? [[0.05, 0.12, 0.1], [0.05, 0.12, 0.1]] : [[0.5, 0.2, 0.9], [0.5, 0.2, 0.9]], n, mouth: Math.max(mo, sp && !n ? E.talk(t, 0.8) : 0), brow: n ? 0 : (u > 9 ? 0.7 : -0.5), head: [0, n ? 0 : -0.1, Math.sin(t * 0.8) * 0.03 + n * 0.3], neckBend: n * 0.5 });
      E.pov(4.4, 1.86, 0, lerp(0.08, 0.3, n), { y: UP, h: 1.25, fov: lerp(46, 62, n), shake: mo * 0.008 }); E.dim = 0.05;
    },
    // Raus aus dem Schrank, umdrehen, Tueren zuschlagen
    burstOut: (t, p) => {
      const out = ease(seg(p, 0, 0.36)), turn = ease(seg(p, 0.36, 0.56)), cl = ease(seg(p, 0.6, 0.8)), op = lerp(1.5, 0, cl) * clamp(p * 9);
      inside({ c0: op, c1: op, closet: 1, steam: 0 }); H.coats.forEach((c) => { c.visible = true; });
      F.m2.at(4.42, UP, 2.6, -PI / 2).set({ ...POSE.stand(t), n: 1, mouth: 1, lean: 0.25, arms: [[1.2, 0.3, 0.3], [1.3, 0.2, 0.3]] });
      const x = lerp(4.3, 3.25, out); room(x, 2.5, lerp(-PI / 2, PI / 2, turn), -0.03, { fov: 68, bob: out < 1 ? 1.3 : 0, dist: x * 4, shake: p > 0.8 ? (1 - seg(p, 0.8, 1)) * 0.02 : 0.004 });
      if (turn > 0.5) E.push(easeOut(seg(p, 0.5, 0.64)), 0.2, -0.12, lerp(0.5, 0.36, cl));
    },
    holdCloset: (t, p, u, f) => {
      const sh = f.strong ? 1 : f.jump ? 0.55 : f.fingers ? 0.15 : 0.03, j = sh * Math.abs(Math.sin(t * 23)) * 0.16, fi = ease(k(f.fingers, t, 0.9));
      inside({ c0: j, c1: j * 0.7, closet: 0.6, steam: 0 });
      F.m2.at(4.52, UP, 2.5, -PI / 2).set({ legs: [[1.2, 1.5], [1.2, 1.5]], hipY: 0.62, n: 1, mouth: 0.7, lean: 0.2, arms: [[lerp(0.4, 1.25, fi), 0.2, 0.25], [lerp(0.4, 1.3, fi), 0.2, 0.2]], neckBend: -0.9, head: [0, -0.3, 0] });
      room(3.42, 2.5, PI / 2, -0.04, { fov: 68, shake: sh * 0.012 }); E.push(1, 0.2, -0.12 + j * 0.1, 0.36 - j * 0.25);
    },
    // Am Boden: sie klettert heraus, ueber dich, zu gross fuer das Zimmer
    climbOut: (t, p) => {
      const fall = ease(seg(p, 0, 0.16)), op = easeOut(seg(p, 0.1, 0.28)) * 1.55, st = ease(seg(p, 0.25, 0.75)), mx = lerp(4.5, 3.2, st);
      inside({ c0: op, c1: op, closet: 1, steam: 0 });
      F.m2.at(mx, UP - 0.62, 2.5, -PI / 2).set({ ...(st > 0 && st < 1 ? POSE.walk(st * 7, 0.7) : POSE.stand(t)), n: 1, mouth: 1, lean: lerp(0.3, 0.75, ease(seg(p, 0.5, 1))), neckBend: 0.9, arms: [[0.9, 0.7, 0.4], [0.9, 0.7, 0.4]], head: [0, -0.5, 0.45] });
      const x = lerp(3.42, 2.4, fall); E.pov(x, 2.5, PI / 2, lerp(-0.04, 0.62, fall), { y: UP, h: lerp(1.3, 0.32, fall), fov: 72, roll: fall * 0.08, shake: (1 - seg(p, 0.16, 0.3)) * fall * 0.03 });
      E.hand(0, -0.3, -0.34, 0.3, [0.2, 0.6, 1], [0, 1, 0.4], E.POSES.FLAT);
    },
    // Aufstehen, zum Fenster zurueckweichen; die andere kommt durch die Tuer; sie springen sich an; du rennst zum Fenster
    roomFight: (t, p, u, f) => {
      const sec = k(f.second, t, 1.6), stare = k(f.stare, t, 0.5), leap = f.leap ? t - f.leap : -1, q = leap >= 0 ? (leap - 1.5) / 2.4 : -1;
      const up = ease(seg(u, 0, 1.6)), back = ease(seg(u, 1.4, 7.5));
      const cx = lerp(2.4, 3.3, back), cz = lerp(2.5, 4.1, back);
      inside({ door: f.second ? lerp(0, 1.5, easeOut(clamp((t - f.second) / 0.25))) : 0, c0: 1.55, c1: 1.55, closet: 0.6, steam: 0 });
      // Wesen 1 (aus dem Schrank) folgt Schritt fuer Schritt, dreht sich dann zur Tuer
      const a1 = [lerp(3.2, 2.5, back), lerp(2.5, 2.8, back)], b1 = [1.75, 2.3], c = [0.95, 2.8];
      const a2 = [lerp(-1.9, 0.1, ease(sec)), lerp(4.05, 3.35, ease(sec))];
      let p1 = f.second ? mixA(a1, b1, ease(k(f.second, t, 2.5))) : a1, p2 = a2, pose1, pose2, r1 = E.yawTo(p1[0], p1[1], cx, cz), r2 = PI / 2;
      const steps = u * 1.1;
      pose1 = { ...(back > 0 && back < 1 ? POSE.walk(steps * 2.2, 0.45) : POSE.stand(t)), n: 1, mouth: 1, lean: 0.25, neckBend: -0.3, arms: [[0.5, 0.5, 0.3], [0.5, 0.5, 0.3]] };
      pose2 = { ...(sec > 0 && sec < 1 ? POSE.walk(sec * 9, 0.8) : POSE.stand(t + 2)), n: 1, mouth: 1, lean: 0.2, neckBend: 0.3, arms: [[0.5, 0.5, 0.3], [0.5, 0.5, 0.3]] };
      if (f.second) { r1 = lerp(r1, E.yawTo(p1[0], p1[1], a2[0], a2[1]), ease(k(f.second, t, 1.2))); r2 = E.yawTo(p2[0], p2[1], p1[0], p1[1]); }
      if (f.stare) { pose1.mouth = pose2.mouth = 0.35; pose1.head = [0, 0, Math.sin(t * 2) * 0.12]; pose2.head = [0, 0, -Math.sin(t * 2.3) * 0.12]; }
      if (leap >= 0) {
        const j = ease(clamp(leap / 0.4)), sp = leap * 3.2, rr = 0.34;
        p1 = mixA(p1, [c[0] + Math.cos(sp) * rr, c[1] + Math.sin(sp) * rr], j); p2 = mixA(p2, [c[0] - Math.cos(sp) * rr, c[1] - Math.sin(sp) * rr], j);
        r1 = E.yawTo(p1[0], p1[1], p2[0], p2[1]); r2 = r1 + PI; const fl = Math.sin(t * 17);
        pose1 = { ...POSE.walk(t * 14, 0.9), n: 1, mouth: 1, lean: 0.4, blood: leap > 0.6, arms: [[1.5 + fl * 0.6, 0.3, 0.4], [1.5 - fl * 0.6, 0.3, 0.4]], head: [0, 0, fl * 0.3] };
        pose2 = { ...POSE.walk(t * 14 + 2, 0.9), n: 1, mouth: 1, lean: 0.4, blood: leap > 0.6, arms: [[1.5 - fl * 0.6, 0.3, 0.4], [1.5 + fl * 0.6, 0.3, 0.4]], head: [0, 0, -fl * 0.3] };
      }
      F.m2.at(p1[0], UP + (leap >= 0 && leap < 0.4 ? Math.sin(leap / 0.4 * PI) * 0.35 : 0), p1[1], r1).set(pose1);
      if (f.second) F.m1.at(p2[0], UP + (leap >= 0 && leap < 0.4 ? Math.sin(leap / 0.4 * PI) * 0.35 : 0), p2[1], r2).set(pose2);
      // Kamera
      const mid = f.second ? [lerp(p1[0], (p1[0] + p2[0]) / 2, ease(sec)), lerp(p1[1], (p1[1] + p2[1]) / 2, ease(sec))] : p1;
      let yaw = E.yawTo(cx, cz, mid[0], mid[1]), fov = f.second ? lerp(68, 80, ease(sec)) : 68, x = cx, z = cz, bob = back > 0 && back < 1 ? 0.5 : 0, dist = u * 0.8, pitch = lerp(0.5, 0.2, up);
      if (q >= 0) { // zum Fenster drehen und rennen
        const tr = ease(clamp(q / 0.3)), rn = ease(seg(q, 0.15, 1)); let d = E.yawTo(3.3, 4.1, 1.7, 5.0) - yaw; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
        x = lerp(3.3, 1.72, rn); z = lerp(4.1, 4.66, rn); yaw = yaw + d * tr + (0 - (yaw + d)) * ease(seg(q, 0.6, 1)) * 0; yaw = lerp(yaw, yaw, 0); if (q > 0.6) { let d2 = 0 - yaw; while (d2 > PI) d2 -= 2 * PI; while (d2 < -PI) d2 += 2 * PI; yaw += d2 * ease(seg(q, 0.6, 1)); }
        bob = q < 0.95 ? 1.4 : 0; dist = rn * 6; fov = 72; pitch = lerp(0.2, 0.02, tr); E.pump(t);
      }
      E.pov(x, z, yaw, pitch, { y: UP, h: lerp(0.32, 1.3, up), fov, bob, dist, roll: (1 - up) * 0.08, shake: (leap >= 0 && q < 0 ? 0.01 : 0) + (f.second && t - f.second < 0.4 ? 0.02 : 0) });
    },
    // Fenster hochreissen, durchklettern, springen: die Kamera faellt wirklich an der Fassade hinunter
    windowJump: (t, p) => {
      const op = ease(seg(p, 0.03, 0.3)), lean = ease(seg(p, 0.3, 0.5)), thru = ease(seg(p, 0.48, 0.62)), fall = seg(p, 0.62, 0.93), land = p > 0.93 ? 1 : 0;
      inside({ door: 1.5, c0: 1.55, c1: 1.55, sash: op, steam: 0, exp: 1.0 }); E.H.fight.intensity = 3 + Math.sin(t * 23) * 2;
      const z = lerp(lerp(4.66, 4.84, lean), 5.45, thru) + fall * 1.0, y = lerp(lerp(UP + 1.3, UP + 1.22, lean), UP + 1.3, thru) - fall * fall * 4.0 * (thru >= 1 ? 1 : 0);
      E.pov(1.72, z, 0, lerp(lerp(0.0, -0.55, lean), -1.15, ease(seg(p, 0.55, 0.85))) + land * 0.3, { y: 0, h: Math.max(0.5, y), fov: 74, shake: land * 0.04 + (p < 0.3 ? 0.004 : 0) });
      if (p < 0.32) { const hy = lerp(-0.25, 0.3, op); E.hand(0, -0.22, hy, 0.38, [0, 1, 0.3], [0, 0.2, -1], E.POSES.GRIP); E.hand(1, 0.22, hy, 0.38, [0, 1, 0.3], [0, 0.2, -1], E.POSES.GRIP); }
      else if (p < 0.6) { E.hand(0, -0.3, -0.4 + lean * 0.05, 0.3, [0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); E.hand(1, 0.3, -0.4 + lean * 0.05, 0.3, [-0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); }
      else if (!land) { E.hand(0, -0.34, -0.2 + fall * 0.2, 0.36, [-0.2, 0.3, 1], [0, 1, 0], E.POSES.FLAT); E.hand(1, 0.34, -0.2 + fall * 0.2, 0.36, [0.2, 0.3, 1], [0, 1, 0], E.POSES.FLAT); }
      E.dim = seg(p, 0.95, 1) * 0.9;
    },
  };
}
