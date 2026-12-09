// Auf der Bruecke: aussteigen, Laerm, echte Lena, Feuer, Ende.
import { THREE, clamp, lerp, ease, easeOut, seg, rnd, box, grp } from '../lib.js';
import { POSE } from '../char.js';
import { buildCruiser, blink, buildFire } from './props.js';

const PI = Math.PI, k = (f, t, d = 0.5) => (f ? clamp((t - f) / d) : 0), E_ = PI / 2, W_ = -PI / 2;

export function shotsD(E) {
  const { F } = E, Br = E.Br, car = E.car3, cop1 = buildCruiser(Br.g), cop2 = buildCruiser(Br.g), fire = buildFire(Br.g, 14);
  cop1.g.position.set(17, 0.05, -1.9); cop1.g.rotation.y = PI * 0.92; cop2.g.position.set(20, 0.05, 2.2); cop2.g.rotation.y = PI * 1.1;
  // Arme des Wesens vor Lenas Brust: sie steckt zwischen ihnen fest
  const hold = grp(Br.g); { const m = new THREE.MeshLambertMaterial({ color: 0xa59c8c, emissive: 0x2a2826 }); for (const s of [1, -1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.075, 0.62), m); a.position.set(0, 1.18 + s * 0.09, s * 0.02); a.rotation.x = s * 0.42; hold.add(a); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.2, 4), m); c.position.set(-0.01, 1.18 + s * 0.09 - s * 0.14 + (i - 1.5) * 0.035, -s * 0.36); c.rotation.x = -s * (1.2 + i * 0.12); hold.add(c); } } } hold.visible = false;
  // Lena im Griff des Wesens (Wesen steht bei x=2 dahinter)
  E.held = (t, q = 1) => { hold.visible = true; hold.position.set(1.585, Math.sin(t * 2.2) * 0.008, 0.02); F.lena.at(1.62, 0, 0.02, W_).set({ ...POSE.stand(t), tears: 1, brow: 0.8, mouth: 0.25 + 0.2 * Math.abs(Math.sin(t * 3.1)), arms: [[0.05, 0.04, 0.1], [0.05, 0.04, 0.1]], sway: Math.sin(t * 5) * 0.02 * q, head: [0, 0, Math.sin(t * 1.7) * 0.06] }); };
  E.bridgeReset = () => { hold.visible = false; for (const c of [cop1, cop2]) { c.inside.visible = false; c.beam.intensity = 0; blink(c, E.t + (c === cop2 ? 0.1 : 0), true); c.lr.intensity *= 0.5; c.lb.intensity *= 0.5; } fire.set(0, 0); E.phone.g.visible = false; E.legs.g.visible = false; };
  // Grundaufbau: dein Wagen steht bei x=-14, das Wesen bei x=2, Einheiten dahinter
  const bridge = (t, o = {}) => {
    E.sets.bridge.visible = true; E.exposure = o.exp || 1.5; E.scene.fog.near = 30; E.scene.fog.far = 220; E.bridgeReset();
    car.g.position.set(-14, 0.05, 0); car.g.rotation.set(0, 0, 0); car.inside.visible = true; car.beam.intensity = 160; blink(car, t, false); car.roofM.visible = false; car.tear.visible = true;
    E.tint = Math.floor(t * 5) % 2 ? 'rgba(255,40,40,0.04)' : 'rgba(60,100,255,0.05)';
    if (o.fire) { fire.g.position.set(o.fx == null ? 2 : o.fx, 0, o.fz || 0); fire.set(t, o.fire, o.fh || 2.4, o.fw || 0.6); }
  };
  const pov = (x, z, o = {}) => E.pov(x, z, E_ + (o.yaw || 0), o.pitch || 0, { y: 0, h: 1.28, fov: 62, ...o });
  const hit = (t, ph = 0) => Math.max(0, Math.sin(t * 8.5 + ph));
  // Beamte an den Gelaendern, schlagen mit dem Schlagstock auf Stahl
  const RAIL = [[-2.5, 4.0], [3.5, 4.0], [-0.5, -4.0], [5.5, -4.0]];
  const bangers = (t, on = 1) => RAIL.forEach(([x, z], i) => { const h = hit(t, i * 1.3) * on; F['c' + (i + 1)].at(x, 0, z, z > 0 ? 0.25 : PI - 0.25).set({ ...POSE.stand(t + i), arms: [[0.2, 0.15, 0.2], [1.0 + h * 1.5, 0.2, 0.9 - h * 0.6]], baton: 1, batonAng: -0.6 + h * 1.6, lean: 0.06 + h * 0.08, mouth: 0.3 + E.talk(t + i) * 0.5, brow: -0.6 }); });
  // Schuetzenlinie: rechts und links von dir, sie gehen beim Schiessen nach vorn
  const line = (t, adv, times, o = {}) => { const b = times ? E.bang(t, times) : { kick: 0, flash: false, idx: -1 }, who = [0, 2, 3, 1, 2, 0, 3].filter((i) => i !== o.skip); [[-3.6, 1.2], [-2.8, 1.9], [-3.6, -1.2], [-2.8, -1.9]].forEach(([x, z], i) => { if (o.skip === i) return; const me = b.idx >= 0 && who[b.idx % who.length] === i; F['c' + (i + 1)].at(x + adv, 0, z, E_ + (z > 0 ? 0.28 : -0.28)).set({ ...POSE.aim(me ? b.kick : 0, adv * 6 + i), gun: true, flash: me && b.flash, mouth: times ? 0.5 : 0.1, brow: -0.7 }); if (me && b.flash) E.flashAt(0, x + adv + 0.7, 1.4, z); }); };
  const monster = (t, x, z, o = {}) => F.m1.at(x, o.y || 0, z, o.ry == null ? W_ : o.ry).set({ ...POSE.stand(t), n: 1, mouth: 1, blood: 1, arms: [[0.5, 0.35, 0.3], [0.5, 0.35, 0.3]], sway: Math.sin(t * 2.2) * 0.07, ...o });

  return {
    // Es steht da wie Lena und winkt. Du steigst aus und gehst hin.
    bridgeCall: (t, p, u, f) => {
      bridge(t); const w = f.walk ? t - f.walk : -1, out = ease(clamp(w / 1.6)), go = ease(clamp((w - 1.2) / 5));
      F.m1.at(2, 0, 0, W_).set({ ...POSE.stand(t), n: 0.75, mouth: 0.2 + E.talk(t) * 0.5, arms: [[0.3, 0.3, 0.3], [1.5 + Math.sin(t * 2.4) * 0.12, 0.6, 0.9 + Math.sin(t * 4.8) * 0.25]], head: [0, 0, 0.3], neckBend: 0.5 }); E.held(t);
      if (u > 7) [[10.5, 2.4], [11.5, -2.2]].forEach(([x, z], i) => F['c' + (i + 5)].at(lerp(x + 3, x, ease(seg(u, 7, 9))), 0, z, W_).set({ ...(u < 9 ? POSE.walk(t * 7, 0.6) : POSE.stand(t)), arms: [[0.2, 0.1, 0.2], [2.5, 0.3, 0.3]], mouth: E.talk(t), brow: -0.7 }));
      car.headliner.visible = false; car.lap.visible = w < 0.4; if (w < 0) { E.look([-14.0, 1.32, -0.42], [-9, 1.0, -0.3], 52, Math.sin(t * 0.9) * 0.008); E.grip(car); }
      else { const x = lerp(lerp(-14.0, -13.3, out), -7.2, go), z = lerp(lerp(-0.42, -1.75, out), -0.4, go); pov(x, z, { h: lerp(1.27, 1.28, out), yaw: -Math.sin(out * PI) * 0.5, fov: lerp(52, 62, out), bob: go > 0 && go < 1 ? 1 : 0, dist: go * 6 }); if (out < 1) E.hand(0, -0.24, lerp(-0.2, -0.6, out), 0.4, [0.2, 0.6, 1], [-1, 0.2, 0], E.POSES.FLAT); }
    },
    // Schlagstoecke auf Stahl. Die Bruecke droehnt, das Wesen bricht zusammen.
    bridgeBang: (t, p, u, f) => {
      bridge(t); const fall = ease(k(f.fall, t, 1.3)), cops = f.cops ? t - f.cops : -1; bangers(t);
      F.m1.at(2, 0, 0, W_).set({ ...(fall > 0.5 ? POSE.kneel() : POSE.stand(t)), n: lerp(0.75, 1, clamp(u / 1.5)), mouth: 1, blood: 1, arms: [[2.7, 0.5, 1.9], [2.7, 0.5, 1.9]], lean: fall * 0.7, sway: Math.sin(t * 19) * 0.1 * (0.4 + fall), head: [Math.sin(t * 23) * 0.4, -fall * 0.5, Math.sin(t * 17) * 0.4], neckBend: fall * 0.8 });
      if (fall <= 0.55) E.held(t, 4); if (fall > 0.55) F.lena.at(lerp(1.62, 3.3, ease(clamp((fall - 0.55) / 0.45))), 0, lerp(0, 0.9, ease(clamp((fall - 0.55) / 0.45))), W_).set({ ...POSE.kneel(), lean: 0.5, tears: 1, mouth: 0.4, arms: [[0.4, 0.2, 0.3], [0.4, 0.2, 0.3]], head: [0, -0.4, 0] });
      if (cops >= 0) [[0, 5], [1, 6]].forEach(([i, n]) => { const q = ease(clamp(cops / 2.2)); F['c' + n].at(lerp(11, 4.3 + i * 0.5, q), 0, lerp(i ? -2 : 2.2, 1.3 + i * 0.5, q), W_).set({ ...(q < 1 ? POSE.walk(t * 9, 0.9) : POSE.kneel()), arms: [[1.2, 0.2, 0.4], [1.2, 0.2, 0.4]], mouth: 0.4, lean: 0.25 }); });
      pov(-7.2, -0.4, { shake: 0.006 + hit(t) * 0.012, yaw: Math.sin(t * 0.7) * 0.05, fov: lerp(62, 54, fall) });
    },
    // Die echte Lena
    lenaReal: (t, p, u) => {
      bridge(t, { exp: 1.7 }); bangers(t, 0.3);
      F.lena.at(3.3, 0, 0.9, W_).set({ ...POSE.kneel(), lean: 0.15, tears: 1, mouth: 0.25 + E.talk(t) * 0.5, brow: 0.7, arms: [[1.3, 0.3, 0.4], [1.3, 0.3, 0.4]] });
      F.c5.at(4.0, 0, 1.6, W_).set({ ...POSE.kneel(), arms: [[1.0, 0.4, 0.5], [0.3, 0.1, 0.3]], lean: 0.2 });
      F.m1.at(1.2, 0, -1.6, W_).set({ ...POSE.kneel(), n: 1, mouth: 0.6, blood: 1, lean: 0.9, neckBend: 0.9, head: [0, -0.6, 0] });
      E.look([0.2 - p * 0.3, 1.0, 0.75], [3.3, 0.95, 0.9], 40, Math.sin(t * 2) * 0.006); E.dim = (1 - clamp(u / 0.4)) * 0.0;
    },
    // Es steht wieder auf und will zu dir. Linie, Schuesse, Feuer.
    bridgeLine: (t, p, u, f) => {
      const sh = f.shoot ? t - f.shoot : -1, fi = ease(k(f.fire, t, 0.8)), mx = lerp(2, 0.8, ease(clamp(p * 1.4)));
      bridge(t, { fire: fi, fx: mx, fh: 2.8 }); line(t, sh > 0 ? Math.min(sh, 3.5) * 0.22 : 0, sh >= 0 ? [0, 0.3, 0.7, 1.2, 1.6].map((d) => f.shoot + d) : null);
      monster(t, mx, Math.sin(t * 1.4) * 0.2, { ...(p < 0.7 ? POSE.walk(t * 3.4, 0.5) : POSE.stand(t)), n: 1, mouth: 1, blood: 1, burn: fi > 0.2, arms: fi ? [[2.6 + Math.sin(t * 15) * 0.4, 0.6, 0.6], [2.6 - Math.sin(t * 15) * 0.4, 0.6, 0.6]] : [[1.3, 0.3, 0.25], [1.3, 0.3, 0.25]], lean: 0.12, sway: Math.sin(t * (fi ? 14 : 2)) * 0.08 });
      F.lena.at(5.2, 0, 2.6, W_).set({ ...POSE.kneel(), tears: 1, mouth: f.fire ? 0.9 : 0.3, arms: f.fire ? [[2.2, 0.4, 0.4], [2.2, 0.4, 0.4]] : [[0.4, 0.2, 0.3], [0.4, 0.2, 0.3]] }); F.c5.at(5.9, 0, 3.0, W_).set({ ...POSE.kneel(), arms: [[1.0, 0.4, 0.5], [0.3, 0.1, 0.3]] });
      pov(-7.4 - p * 0.5, -0.2, { shake: (sh >= 0 ? 0.004 : 0.0015) + fi * 0.006, fov: 62 });
    },
    bridgeFire: (t, p, u, f) => {
      const cl = f.climb ? t - f.climb : -1, back = f.back ? clamp((t - f.back) / 1.1) : -1;
      bridge(t, { fire: f.back ? 0.5 : f.dead ? 0.8 : lerp(1, 0.6, p), fx: 0.8, fh: f.dead ? 1.6 : 2.6, fw: 0.8 });
      F.lena.at(5.2, 0, 2.6, W_).set({ ...POSE.kneel(), tears: 1, mouth: 0.6 + E.talk(t) * 0.4, arms: [[2.2, 0.4, 0.4], [2.2, 0.4, 0.4]] }); F.c5.at(5.9, 0, 3.0, W_).set({ ...POSE.kneel(), arms: [[1.0, 0.4, 0.5], [0.3, 0.1, 0.3]] });
      let pitch = 0, yaw = 0;
      if (f.dead) { line(t, 0.8, null); monster(t, 0.8, 0, { ...POSE.kneel(), lean: 1.1, burn: 1, mouth: 0.3, neckBend: 1, head: [0, -0.7, 0], sway: 0, arms: [[0.3, 0.3, 0.3], [0.3, 0.3, 0.3]] }); }
      else if (f.down) {
        // es springt den Beamten links an; er liegt, die anderen feuern weiter und ruecken vor
        const j = ease(clamp(u / 0.7)), cx = -2.0, cz = 1.9; line(t, 0.8 + Math.min(u, 6) * 0.1, [0.3, 0.7, 1.3, 2.4, 3.6].map((d) => f.shoot + d), { skip: 1 });
        F.c2.at(cx, 0.05, cz, E_).set({ ...POSE.lie(), blood: 1 });
        if (cl < 0) { F.m1.at(lerp(0.8, cx + 0.3, j), Math.sin(j * PI) * 1.2, lerp(0, cz - 0.2, j), 0).set(j < 1 ? { ...POSE.stand(t), n: 1, mouth: 1, burn: 1, arms: [[2.6, 0.5, 0.2], [2.6, 0.5, 0.2]], legs: [[0.6, 1.2], [0.2, 0.9]] } : { ...POSE.crawl(t * 10), speed: 3, n: 1, mouth: 1, blood: 1, burn: 1 }); yaw = -ease(clamp(u / 0.9)) * 0.55; }
        else { // am Traeger hoch und ueber den Obergurt davon
          const up = ease(clamp(cl / 3.2)), away = ease(clamp((cl - 3.2) / 3)); F.m1.at(lerp(cx + 0.3, 3, up) + away * 11, lerp(0, 6.75, up), lerp(cz, 4.4, clamp(up * 3)), E_).set({ ...POSE.crawl(t * 13), speed: 9, n: 1, mouth: 1, burn: away < 0.3 ? 1 : 0, blood: 1 });
          yaw = lerp(-0.55, -0.35, up) + away * 0.25; pitch = up * 0.5 - away * 0.12; }
      } else { // es kommt zurueck: faellt vom Traeger direkt vor dich
        line(t, 1.4, [0.15, 0.45, 0.75].map((d) => f.back + d)); const q = back; F.m1.at(-4.9, lerp(6.6, 0, q * q), 0.2, W_).set({ ...POSE.stand(t), n: 1, mouth: 1, blood: 1, burn: 1, arms: [[2.7, 0.6, 0.3], [2.7, 0.6, 0.3]], legs: q < 1 ? [[0.7, 1.3], [0.3, 1.0]] : undefined, lean: 0.2 }); pitch = Math.atan2(lerp(6.6, 0, q * q) + 0.2, 3) * 0.8; E.dim = clamp((u - 1.05) / 0.2); }
      pov(-7.9, -0.2, { yaw, pitch, shake: f.dead ? 0.001 : 0.006, fov: 64 });
    },
    // Nur noch Glut. Solche Dinger sterben nicht im Feuer.
    embers: (t, p, u) => {
      bridge(t, { fire: lerp(0.45, 0.2, p), fx: 0.8, fh: 1.0, fw: 1.0 });
      [[-3.4, 1.4], [-3.0, -1.5], [-1.8, 2.1]].forEach(([x, z], i) => F['c' + (i + 1)].at(x, 0, z, E_ + (z > 0 ? 0.5 : -0.5)).set({ ...POSE.stand(t + i), gun: true, arms: [[0.2, 0.12, 0.15], [0.35, 0.12, 0.2]], head: [0, 0.35, 0] }));
      F.c4.at(-2.0, 0.05, 1.9, E_).set({ ...POSE.lie(), blood: 1 }); F.lena.at(5.2, 0, 2.6, W_).set({ ...POSE.stand(t), tears: 1 }); F.c5.at(5.9, 0, 3.0, W_).set(POSE.stand(t));
      pov(-7.9, -0.2, { yaw: lerp(-0.1, 0.12, ease(p)), pitch: lerp(0.32, 0.02, ease(p)), fov: 64 }); E.dim = (1 - clamp(u / 0.5)) * 0.9;
    },
    // Lena laeuft zu dir und kniet sich hin. Alle sind zu sehen.
    lenaEnd: (t, p, u) => {
      bridge(t, { fire: 0.2, fx: 0.8, fh: 0.9, fw: 1.0, exp: 1.7 }); const run = ease(clamp(u / 1.7)), kn = ease(seg(u, 1.5, 2.3)), odd = ease(seg(p, 0.72, 1));
      F.lena.at(lerp(3.5, -6.55, run), 0, lerp(2.2, -0.15, run), W_).set({ ...(run < 1 ? POSE.walk(t * 10, 0.9) : kn > 0.5 ? POSE.kneel() : POSE.stand(t)), tears: 1 - odd, smile: 0.5 + odd * 0.5, n: odd * 0.22, mouth: odd ? 0.1 : 0.2 + E.talk(t) * 0.4, arms: [[1.3 * kn + 0.2, 0.5, 0.3], [1.3 * kn + 0.2, 0.5, 0.3]], head: [0, 0, odd * 0.35], neckBend: odd * 0.25 });
      [[-3.4, 1.5], [-3.0, -1.6], [-1.8, 2.2]].forEach(([x, z], i) => F['c' + (i + 1)].at(x, 0, z, E_ + (z > 0 ? 0.9 : -0.9) + PI * 0).set({ ...POSE.stand(t + i), gun: true, arms: [[0.2, 0.12, 0.15], [0.35, 0.12, 0.2]] }));
      F.c4.at(-2.0, 0.05, 1.9, E_).set({ ...POSE.lie(), blood: 1 }); F.c5.at(lerp(4.2, -3.0, run), 0, 1.4, W_).set(run < 1 ? POSE.walk(t * 8, 0.7) : POSE.stand(t));
      pov(-7.9, -0.2, { pitch: lerp(0.02, -0.12, kn), h: 1.28, fov: lerp(64, 50, ease(seg(u, 1.2, 4))) });
      if (kn > 0.3) { E.hand(0, -0.2, lerp(-0.7, -0.3, kn), 0.36, [0.3, 0.5, 1], [-1, 0.2, 0], E.POSES.FLAT); E.hand(1, 0.2, lerp(-0.7, -0.3, kn), 0.36, [-0.3, 0.5, 1], [1, 0.2, 0], E.POSES.FLAT); }
    },
  };
}
