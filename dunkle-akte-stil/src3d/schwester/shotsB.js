// Garten und Strasse: Landung, gebrochenes Bein, Notruf, Haustuer explodiert, Polizei, Angriff.
import { clamp, lerp, ease, easeOut, seg, rnd } from '../lib.js';
import { POSE } from '../char.js';
import { UP } from './house.js';
import { buildCruiser, blink, buildPhone, buildLegs, buildPools, buildSpray } from './props.js';

const PI = Math.PI, k = (f, t, d = 0.5) => (f ? clamp((t - f) / d) : 0), mixA = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));

export function shotsB(E) {
  const { F, H } = E;
  const car = E.car1 = buildCruiser(H.G), phone = E.phone = buildPhone(E.cam), legs = E.legs = buildLegs(E.scene), pools = buildPools(H.G, 3), spray = buildSpray(H.G, 14, 0x16090b), spray2 = buildSpray(H.G, 12);
  phone.g.visible = false; legs.g.visible = false;
  const yard = (o = {}) => {
    E.sets.house.visible = true; E.exposure = o.exp || 1.5; H.door.rotation.y = 1.5; H.cdoor[0].rotation.y = -1.55; H.cdoor[1].rotation.y = 1.55; H.sash.position.y = 4.66;
    H.fight.intensity = o.fight || 0; H.winMat.emissiveIntensity = o.win || 0; H.closetGlow.intensity = 0; H.steam.forEach((s) => { s.material.opacity = 0; });
    H.fdoor.visible = !o.burst; pools.forEach((p) => { p.visible = false; }); spray.set(0, 0, 0, 0, 0); spray2.set(0, 0, 0, 0, 0);
    H.debris.forEach((d, i) => { const q = o.burst || 0; d.visible = q > 0; if (q > 0) { const tt = Math.min(q, 0.9 + rnd(i) * 0.5), vx = (rnd(i * 3) - 0.5) * 5, vz = 2 + rnd(i * 5) * 5, vy = 2 + rnd(i * 7) * 4; d.position.set(vx * tt, Math.max(0.04, 1.1 + vy * tt - 4.9 * tt * tt), 5.3 + vz * tt); d.rotation.set(tt * (3 + i), tt * 2, tt * (i % 4)); } });
    car.g.visible = !!o.car; if (o.car) { car.g.position.set(o.car[0], 0.05, o.car[1]); car.g.rotation.y = 0; car.inside.visible = false; car.beam.intensity = 60; blink(car, E.t, true); }
    phone.g.visible = false; legs.g.visible = false;
  };
  const legsAt = (x, z, yaw, blood = 1, broken = 1) => { legs.g.visible = true; legs.g.position.set(x, 0.0, z); legs.g.rotation.y = yaw; legs.set(broken, blood); };
  const phoneAt = (kk, state, sec, drop = 0) => { phone.g.visible = true; phone.draw(state, sec); phone.g.position.set(0.13, lerp(-0.7, -0.2, kk) - drop * 0.8, -0.38); phone.g.rotation.set(-0.25 + drop * 2, -0.2, 0.08 + drop); if (!drop) E.hand(1, 0.17, lerp(-0.72, -0.26, kk) - 0.04, 0.36, [-0.1, 1, 0.25], [0.3, 0.1, 1], E.POSES.GRIP); };
  // die beiden als ein Knaeuel nebeneinander
  const pair = (x, z, ry, t, o = {}) => { const c = Math.cos(ry), s = Math.sin(ry), d = 0.3, run = o.run || 0, fl = Math.sin(t * 15); const P = (i) => ({ ...(run ? POSE.walk(t * 12 + i * 2, run) : POSE.stand(t + i)), n: 1, mouth: o.mouth == null ? 1 : o.mouth, blood: o.blood, lean: o.lean || 0.15, sway: (i ? -1 : 1) * 0.12, arms: o.flail ? [[1.4 + fl * 0.6 * (i ? 1 : -1), 0.4, 0.4], [1.4 - fl * 0.6 * (i ? 1 : -1), 0.4, 0.4]] : [[0.3, 0.6 + (i ? 0 : 0.3), 0.3], [0.3, 0.6 + (i ? 0.3 : 0), 0.3]], head: [0, 0, (i ? -1 : 1) * 0.2 + Math.sin(t * 2 + i) * 0.08] }); F.m1.at(x + c * d, o.y || 0, z - s * d, ry).set(P(0)); F.m2.at(x - c * d, o.y || 0, z + s * d, ry).set(P(1)); };

  return {
    // Gelandet: Blick auf die eigenen Beine, das rechte ist gebrochen
    legsGrass: (t, p, u, f) => {
      yard({ fight: 3 + Math.sin(t * 23) * 2 }); const cr = f.crack ? 1 - k(f.crack, t, 0.6) : 0, br = f.crack ? 1 : 0.0;
      legsAt(1.72, 6.75, 0, f.crack ? ease(k(f.crack, t, 2.5)) : 0, br);
      E.pov(1.72, 6.45, 0, lerp(-0.5, -0.92, ease(seg(u, 0, 1.2))), { y: 0, h: 0.62, fov: 66, shake: cr * 0.03 + (u < 0.4 ? 0.03 : 0.002), roll: Math.sin(t * 2) * 0.01 });
      if (f.no) { const s = Math.sin(t * 11) * 0.012; E.hand(0, -0.2 + s, -0.34, 0.36, [0.25, -0.5, 1], [0, 1, 0.5], E.POSES.FLAT); E.hand(1, 0.14 - s, -0.36, 0.4, [-0.3, -0.5, 1], [0, 1, 0.5], E.POSES.FLAT); }
    },
    // Blick zurueck nach oben zum Fenster
    houseLook: (t, p) => { yard({ fight: 5 + Math.sin(t * 19) * 4, win: 0 }); const j = Math.sin(t * 14); F.m1.at(1.3 + j * 0.1, UP, 4.4, 0).set({ ...POSE.stand(t), n: 1, mouth: 1, arms: [[2.4 + j, 0.5, 0.3], [2.2 - j, 0.5, 0.3]] }); F.m2.at(1.95 - j * 0.1, UP, 4.5, 0).set({ ...POSE.stand(t + 1), n: 1, mouth: 1, blood: 1, arms: [[2.2 - j, 0.5, 0.3], [2.5 + j, 0.5, 0.3]] }); legsAt(1.72, 6.75, 0, 1); E.pov(1.72, 6.9, PI, lerp(0.2, 0.95, ease(clamp(p * 1.5))), { y: 0, h: 0.62, fov: 64, shake: 0.004 }); },
    // Uebers Gras schleppen, Notruf, dann wird es still
    houseCall: (t, p, u, f) => {
      const st = f.still ? t - f.still : -1, quiet = st >= 0;
      yard({ fight: quiet ? 0 : 5 + Math.sin(t * 19) * 4, win: st > 3.5 ? clamp((st - 3.5) / 0.3) * (0.6 + 0.4 * Math.sin(t * 30)) : 0 });
      const dr = ease(seg(u, 0, 4.2)), z = lerp(6.9, 10.9, dr), x = lerp(1.72, 1.3, dr), turn = ease(seg(u, 3.6, 5.6));
      if (!quiet) { const j = Math.sin(t * 14); F.m1.at(1.3 + j * 0.1, UP, 4.4, 0).set({ ...POSE.stand(t), n: 1, mouth: 1, arms: [[2.4 + j, 0.5, 0.3], [2.2 - j, 0.5, 0.3]] }); }
      const pull = Math.sin(u * 4.2); E.pov(x, z + (dr < 1 ? pull * 0.05 : 0), lerp(0, -PI * 1.0, turn) + (turn >= 1 ? E.yawTo(x, z, 0, 5.2) + PI : 0), lerp(-0.42, 0.12, turn), { y: 0, h: 0.5, fov: 68, roll: dr < 1 ? pull * 0.03 : 0, shake: st > 3 ? 0.006 : 0.002 });
      if (dr < 1) { E.hand(0, -0.24, -0.3 - pull * 0.05, 0.36 + pull * 0.1, [0.1, -0.2, 1], [0, 1, 0.2], E.POSES.GRIP); E.hand(1, 0.24, -0.3 + pull * 0.05, 0.36 - pull * 0.1, [-0.1, -0.2, 1], [0, 1, 0.2], E.POSES.GRIP); }
      else phoneAt(easeOut(seg(u, 4.3, 5.2)), f.call ? 'on' : 'dial', f.call ? t - f.call : 0);
    },
    // Die Haustuer explodiert, beide kommen heraus und rennen auf dich zu
    houseBurst: (t, p, u, f) => {
      const b = u > 0.25 ? u - 0.25 : 0, runs = f.runs ? ease(clamp((t - f.runs) / 2.4)) : 0, drop = f.drop ? clamp((t - f.drop) / 0.6) : 0;
      yard({ burst: b, win: 0.5 });
      if (b > 0.1) { const out = ease(clamp((b - 0.1) / 1.2)); pair(lerp(0, 0.5, runs), lerp(lerp(5.0, 6.4, out), 9.2, runs), E.yawTo(0, 6.4, 1.3, 10.9), t, { run: out < 1 ? 0.7 : runs > 0 && runs < 1 ? 1.5 : 0, lean: runs ? 0.4 : 0.15, mouth: 0.6 + 0.4 * Math.abs(Math.sin(t * 5)), flail: runs > 0 }); }
      const x = 1.3, z = 10.9 + runs * 0.5; E.pov(x, z, E.yawTo(x, z, 0.2, 5.6), lerp(0.1, 0.34, runs), { y: 0, h: 0.5, fov: 68, shake: (b > 0 && b < 0.5 ? 0.03 : 0.003) + runs * 0.012 });
      phoneAt(1, 'on', 20 + u, drop); if (drop) E.hand(1, 0.25, -0.3, 0.3, [-0.2, 0.3, 1], [0, 1, 0], E.POSES.FLAT);
    },
    fusedClose: (t, p) => { yard({ burst: 9, win: 0.3 }); pair(0.6, lerp(9.4, 9.9, p), E.yawTo(0.6, 9.6, 1.3, 11.4), t, { lean: 0.4, flail: false }); E.pov(1.3, 11.4, E.yawTo(1.3, 11.4, 0.6, 9.7), 0.55, { y: 0, h: 0.4, fov: 70, shake: 0.012 }); E.hand(0, -0.25, -0.2, 0.34, [0, 1, 0.3], [0, 0, -1], E.POSES.FLAT); },
    // Blaulicht: Streifenwagen haelt, zwei Beamte steigen aus, ruecken vor und schiessen; es reisst die Beamtin nieder
    streetLights: (t, p, u, f) => {
      const cx = lerp(-22, -5.6, easeOut(clamp(u / 2.6))); yard({ burst: 9, car: [cx, 16], win: 0.3 });
      const att = f.attack ? t - f.attack : -1, sh = f.shoot && att < 0, turn = ease(seg(u, 0.3, 2.2));
      const cz = lerp(11.4, 12.0, ease(seg(u, 0, 8))), camX = lerp(1.3, 2.3, ease(seg(u, 0, 8)));
      // Wesen: dreht sich zur Strasse, geht auf die Beamten zu
      const adv = ease(seg(u, 2, 9.5)), mp = [lerp(0.6, -1.3, adv), lerp(9.9, 11.6, adv)];
      const a1 = [lerp(-4.6, -2.9, ease(k(f.cops, t, 2.2))), lerp(15.0, 12.5, ease(k(f.cops, t, 2.2)))], a2 = [lerp(-5.8, -4.1, ease(k(f.cops, t, 2.6))), lerp(14.8, 13.4, ease(k(f.cops, t, 2.6)))];
      const step = f.shoot ? clamp((t - f.shoot) * 0.14, 0, 0.5) : 0; a1[0] += step; a2[0] += step;
      const bg = sh ? E.bang(t, [0, 0.35, 0.8, 1.5, 2.1].map((d) => f.shoot + d)) : { kick: 0, flash: false, idx: -1 }, kick = (s) => (bg.idx >= 0 && bg.idx % 2 === s ? bg.kick : 0), fl2 = (s) => bg.flash && bg.idx % 2 === s;
      if (att < 0) {
        pair(mp[0], mp[1], E.yawTo(mp[0], mp[1], a1[0], a1[1]) * turn + E.yawTo(0.6, 9.9, 1.3, 11.4) * (1 - turn), t, { run: adv > 0 && adv < 1 ? 0.5 : 0, blood: sh, mouth: 1, lean: 0.2 });
        if (sh) spray.set(t, mp[0], 1.3, mp[1], 0.6, 0.7);
        if (f.cops) { const w1 = k(f.cops, t, 2.2), w2 = k(f.cops, t, 2.6), mv = step > 0 && step < 0.5;
          F.c1.at(a1[0], 0, a1[1], E.yawTo(a1[0], a1[1], mp[0], mp[1])).set(w1 < 1 ? { ...POSE.aim(0, w1 * 9), brow: -0.5 } : { ...POSE.aim(kick(0), mv ? t * 3 : null), mouth: sh ? 0.7 : 0.2, brow: -0.6, gun: true, flash: fl2(0) }); if (fl2(0)) E.flashAt(0, a1[0] + 0.5, 1.4, a1[1] - 0.3);
          F.c2.at(a2[0], 0, a2[1], E.yawTo(a2[0], a2[1], mp[0], mp[1])).set(w2 < 1 ? { ...POSE.aim(0, w2 * 10 + 1), brow: -0.5 } : { ...POSE.aim(kick(1), mv ? t * 3 + 2 : null), mouth: sh ? 0.5 : 0, brow: -0.6, gun: true, flash: fl2(1) }); if (fl2(1)) E.flashAt(1, a2[0] + 0.5, 1.4, a2[1] - 0.3); }
      } else {
        const j = ease(clamp(att / 0.45)), mq = mixA(mp, [a1[0] + 0.5, a1[1] - 0.1], j);
        pair(mq[0], mq[1], -PI / 2, t, { run: att < 0.45 ? 1.5 : 0.8, blood: 1, flail: true, lean: 0.55, y: att < 0.45 ? Math.sin(att / 0.45 * PI) * 0.7 : 0 });
        F.c1.at(a1[0] - 0.2, 0, a1[1], PI / 2).set(att < 0.4 ? { ...POSE.aim(0), mouth: 1, brow: -1 } : { ...POSE.lie(), blood: 1, mouth: att < 2 ? 1 : 0.3, blink: att > 2, arms: [[0.4, 0.9 + Math.sin(t * 20) * 0.2 * (att < 2 ? 1 : 0), 0.3], [-0.2, 0.6, 0.8]] });
        if (att > 0.4) { pools[0].put(a1[0] - 0.1, 0.02, a1[1] + 0.2, clamp((att - 0.4) / 3) * 1.1 + 0.2, 0.6); spray2.set(t, a1[0], 0.6, a1[1], att < 2.4 ? 0.8 : 0, 0.9); }
        const r = ease(clamp((att - 0.3) / 2.4)), b = mixA(a2, [camX - 0.9, cz + 0.5], r); F.c2.at(b[0], 0, b[1], E.yawTo(b[0], b[1], camX, cz)).set({ ...POSE.walk(r * 26, 1.5), mouth: 0.6, brow: -0.9 });
      }
      const look = [lerp(mp[0], -3.0, 0.6), lerp(mp[1], 13, 0.6)]; legsAt(camX, cz + 0.32, lerp(E.yawTo(1.3, 11.4, 0.6, 9.7), E.yawTo(camX, cz, look[0], look[1]), turn), 1);
      E.pov(camX, cz, lerp(E.yawTo(1.3, 11.4, 0.6, 9.7), E.yawTo(camX, cz, look[0], look[1]), turn), lerp(0.5, 0.1, turn), { y: 0, h: 0.5, fov: 64, shake: (sh ? 0.004 : 0) + (att >= 0 && att < 0.7 ? 0.025 : 0.002), roll: Math.sin(u * 3) * 0.015 });
      E.tint = Math.floor(t * 5) % 2 ? 'rgba(255,40,40,0.07)' : 'rgba(60,100,255,0.08)';
    },
    // Der Beamte packt dich
    grabbed: (t, p) => { yard({ burst: 9, car: [-6.2, 16], win: 0.3 }); const x = 2.3, z = 12.0, yaw = E.yawTo(x, z, -2.6, 12.6); pair(-3.3, 12.8, -PI / 2, t, { run: 0.6, blood: 1, flail: true, lean: 0.6 }); pools[0].put(-3.8, 0.02, 13.1, 1.3, 0.6);
      F.c2.at(x + Math.sin(yaw) * lerp(1.7, 1.25, p) + 0.1, 0, z + Math.cos(yaw) * lerp(1.7, 1.25, p), yaw + PI).set({ ...POSE.stand(t), lean: 0.2, arms: [[1.1, 0.25, 0.5], [1.1, 0.25, 0.5]], mouth: E.talk(t), brow: -0.8 });
      E.pov(x, z, yaw, lerp(0.5, 0.36, p), { y: 0, h: lerp(0.5, 0.9, ease(p)), fov: 62, shake: 0.006 }); E.tint = Math.floor(t * 5) % 2 ? 'rgba(255,40,40,0.07)' : 'rgba(60,100,255,0.08)'; },
  };
}
