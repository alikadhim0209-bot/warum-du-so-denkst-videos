// Im und unter dem Streifenwagen, Fahrt durch den Wald bis zur Bruecke.
import { THREE, clamp, lerp, ease, easeOut, seg, rnd, box, grp } from '../lib.js';
import { POSE } from '../char.js';
import { buildCruiser, blink, buildPools, buildSpray } from './props.js';
import { buildRoad, buildBridge } from './sets.js';

const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); const g = x.createRadialGradient(0, 0, 2, 0, 0, 62); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#ffe48a'); g.addColorStop(0.6, 'rgba(255,140,30,0.6)'); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 16 : 62 - (i % 4) * 6; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const PI = Math.PI, k = (f, t, d = 0.5) => (f ? clamp((t - f) / d) : 0), mixA = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));

export function shotsC(E) {
  const { F } = E, Rd = E.Rd = buildRoad(E.scene), Br = E.Br = buildBridge(E.scene);
  E.sets.road = Rd.g; E.sets.bridge = Br.g;
  const car = E.car2 = buildCruiser(Rd.g), car3 = E.car3 = buildCruiser(Br.g), pools = buildPools(Rd.g, 3, 0x0b0708), spray = buildSpray(Rd.g, 12, 0x16090b);
  // Pistole in der eigenen Hand
  const gun = grp(E.cam), gm = 0x1a1c22; const slide = box(gun, 0.036, 0.046, 0.23, 0x2a2d36, 0, 0.03, -0.09); box(gun, 0.03, 0.03, 0.2, gm, 0, -0.005, -0.08); const gr = box(gun, 0.034, 0.13, 0.055, gm, 0, -0.07, 0.0); gr.rotation.x = 0.25; box(gun, 0.012, 0.012, 0.012, 0xd8d8d8, 0, 0.058, -0.19); box(gun, 0.03, 0.012, 0.012, 0x0c0d10, 0, 0.058, 0.01); box(gun, 0.01, 0.035, 0.06, gm, 0, -0.035, -0.06);
  const gflash = grp(gun, 0, 0.03, -0.3); for (let i = 0; i < 3; i++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: flashTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); pl.rotation.z = i * 1.05; if (i === 2) pl.rotation.y = PI / 2; gflash.add(pl); } gun.visible = false;
  const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0x8a8f9a, transparent: true, opacity: 0.25, depthWrite: false })); gun.add(smoke);
  const inLight = new THREE.PointLight(0x7f96c8, 0, 4, 1.5); inLight.position.set(0.35, 1.05, 0); car.g.add(inLight); const inLight3 = new THREE.PointLight(0x7f96c8, 0, 4, 1.5); inLight3.position.set(0.35, 1.05, 0); car3.g.add(inLight3);
  const road = (s, o = {}) => {
    E.sets.road.visible = true; E.exposure = o.exp || 1.5; E.scene.fog.near = 10; E.scene.fog.far = o.fog || 75; Rd.scroll(s);
    car.g.position.set(0, 0.05, 0); car.g.rotation.set(o.roll || 0, 0, 0); car.inside.visible = true; car.beam.intensity = o.beam == null ? 260 : o.beam; blink(car, E.t, o.blink !== false); car.lr.intensity *= o.bk || 0.06; car.lb.intensity *= o.bk || 0.06;
    inLight.intensity = (o.in == null ? 1.6 : o.in) * 0.45; car.roofM.visible = !o.tear; car.headliner.visible = !o.tear; car.tear.visible = !!o.tear; car.lap.visible = !!o.lap; car.blood.forEach((b, i) => { b.visible = i < (o.blood || 0); }); car.holes.forEach((h, i) => { h.visible = i < (o.holes || 0); }); car.claws.forEach((c, i) => { c.visible = !!o.claws; c.position.y = 1.42 - (o.claws || 0) * 0.14 + Math.sin(E.t * 30 + i) * 0.01; });
    car.rim.rotation.x = o.steer || 0; pools.forEach((p) => { p.visible = false; }); spray.set(0, 0, 0, 0, 0); gun.visible = false; E.phone.g.visible = false; E.legs.g.visible = false;
  };
  const tint = () => { E.tint = Math.floor(E.t * 5) % 2 ? 'rgba(255,40,40,0.05)' : 'rgba(60,100,255,0.06)'; };
  // Haende am Lenkrad
  const grip = E.grip = (C, slip = 0) => { C.g.updateMatrixWorld(true); E.cam.updateMatrixWorld(true); [-1, 1].forEach((sd, i) => { const th = sd * 1.0 - (i ? 0 : slip * 0.7), d = new THREE.Vector3(-sd * 0.25, 0.75, -0.6).normalize(), p = new THREE.Vector3(-0.03, C.rimR * Math.cos(th), C.rimR * Math.sin(th)); C.rim.localToWorld(p); E.cam.worldToLocal(p); p.addScaledVector(d, -0.085); E.hand(i, p.x, p.y - slip * (i ? 0 : 0.1), -p.z, [-sd * 0.25, 0.75, 0.6], [sd * 0.7, 0.2, -0.7], E.POSES.GRIP); }); };
  const wheelHands = (st = 0, slip = 0) => grip(car, slip); const wheelHandsOld = (st = 0, slip = 0) => { const a = st * 0.6; E.hand(0, -0.17 + Math.sin(a) * 0.05, -0.24 - Math.sin(a) * 0.1 - slip * 0.12, 0.7, [0.25, 0.75, 0.6], [-0.7, 0.2, -0.7], E.POSES.GRIP); E.hand(1, 0.17 + Math.sin(a) * 0.05, -0.24 + Math.sin(a) * 0.1, 0.7, [-0.25, 0.75, 0.6], [0.7, 0.2, -0.7], E.POSES.GRIP); };
  const driver = (t, o = {}) => F.c3.at(0.14, 0.5, -0.42, PI / 2).set({ ...POSE.sit(), arms: [[1.2, 0.1, 0.5], [1.2, 0.1, 0.5]], ...o });
  // Fahrersicht
  const drive = (t, s, o = {}) => {
    const sway = Math.sin(t * 1.7) * 0.012 + (o.slip || 0) * Math.sin(t * 9) * 0.05, st = Math.sin(t * 1.1) * 0.25 + (o.slip || 0) * Math.sin(t * 6) * 0.9;
    road(s, { roll: sway * 0.5, steer: st, in: 2.6, lap: true, ...o });
    const pt = o.pitch || -0.09, yaw = PI / 2 + (o.pan || 0) + sway, cp = Math.cos(pt); E.look([0.0, 1.31 + Math.sin(t * 13) * 0.004, -0.42], [0.0 + Math.sin(yaw) * cp, 1.31 + Math.sin(pt), -0.42 + Math.cos(yaw) * cp], o.fov || 72, sway);
    if (!o.noHands) wheelHands(st, o.slip || 0);
  };
  const S0 = 4000; // Streckenzaehler, damit jede Fahrt-Einstellung an anderer Stelle im Wald spielt

  const out = {
    // Durchs Heckfenster: es rennt dem Wagen auf allen Vieren nach, wird kleiner, bleibt stehen, springt
    rearWindow: (t, p, u, f) => {
      road(u * 15, { in: 1.0, beam: 0 }); tint();
      const small = f.small ? ease(k(f.small, t, 3.2)) : 0, cr = k(f.crouch, t, 0.8), j = k(f.jump, t, 0.5);
      let d = lerp(lerp(7, 12, p * 2), 48, small) + (f.crouch ? (t - f.crouch) * 15 : 0); let y = 0;
      if (f.jump) { d = lerp(d, 4, ease(j)); y = Math.sin(j * PI * 0.6) * 5; }
      if (j < 1) F.m1.at(-d, y, Math.sin(t * 3) * 0.5, PI / 2).set(f.crouch && !f.jump ? { legs: [[1.6, 2.2], [1.6, 2.2]], hipY: 0.5, n: 1, mouth: 1, arms: [[0.6, 0.3, 0.2], [0.6, 0.3, 0.2]], lean: 0.4 } : f.jump ? { ...POSE.stand(t), n: 1, mouth: 1, arms: [[2.6, 0.5, 0.2], [2.6, 0.5, 0.2]], legs: [[0.6, 1.2], [0.2, 0.9]] } : { ...POSE.crawl(t * 14), speed: 14, n: 1, mouth: 1 });
      E.look([-1.3 + Math.sin(t * 11) * 0.004, 1.3, 0.05], [-6, lerp(1.0, 1.5, j), 0.05 + Math.sin(t * 0.8) * 0.1], lerp(46, 30, small * (1 - j)), Math.sin(t * 1.9) * 0.012);
    },
    // Auf der Rueckbank: Schuesse durchs Dach, Krallen, es reisst ihn aus dem Sitz; du schiesst, bis es klickt
    carInside: (t, p, u, f) => {
      const sw = f.swerve ? Math.sin((t - f.swerve) * 5) * Math.exp(-(t - f.swerve) * 0.5) * 0.09 : 0, grab = f.grab ? t - f.grab : -1, fire = f.fire && !f.click, stop = ease(seg(u, 29.5, 32.5));
      const rip = f.claws ? t - f.claws - 2.3 : -1, shot = f.shot && grab < 0 && t - f.shot < 3.2, bc = f.shot ? E.bang(t, [0, 0.45, 0.9].map((d) => f.shot + d)) : { kick: 0, flash: false, idx: -1 }, bm = f.fire ? E.bang(t, [0, 0.5, 1.0, 1.5, 2.0].map((d) => f.fire + d)) : { kick: 0, flash: false }, kick = bc.flash ? 1 : bc.kick * 0.5, mykick = bm.kick;
      road(u * 15 - stop * 30, { roll: sw, steer: sw * 6, roll2: 0, in: 2.4, holes: bc.idx + 1, claws: rip < 0 ? ease(k(f.claws, t, 0.25)) * (1 + Math.max(0, rip + 0.8) * 1.5) : 0, tear: rip >= 0, blood: grab > 0.5 ? Math.floor(clamp((grab - 0.5) / 1.5) * 16) : 0, beam: 200 }); tint();
      driver(t, { head: [f.grab ? 0.6 : 0, 0, 0] });
      const up = grab >= 0 ? ease(clamp(grab / 1.1)) : 0;
      if (grab < 2.2) F.c2.at(0.14, 0.5 + up * 1.6, 0.42, PI / 2).set({ ...POSE.sit(), arms: shot || (f.claws && grab < 0) ? [[2.9, 0.1, 0.1], [3.0, 0.05, 0.1]] : grab >= 0 ? [[2.8 + Math.sin(t * 20) * 0.3, 0.6, 0.2], [2.8 - Math.sin(t * 20) * 0.3, 0.6, 0.2]] : [[0.9, 0.1, 0.6], [0.9, 0.1, 0.6]], gun: shot || (f.shot && grab < 0), flash: bc.flash, blood: grab > 0.3, legs: grab >= 0 ? [[0.3 + Math.sin(t * 18) * 0.5, 0.4], [0.3 - Math.sin(t * 18) * 0.5, 0.4]] : undefined, hipY: grab >= 0 ? 0.9 : 0.14 });
      if (grab >= 0 && grab < 6) F.m1.at(-0.05, 1.25 + (grab > 2.2 ? (grab - 2.2) * 0.3 : 0), 0.1, -PI / 2).set({ legs: [[1.6, 2.2], [1.6, 2.2]], hipY: 0.45, n: 1, mouth: 1, blood: 1, arms: [[-0.6, 0.5, 0.2], [-0.6, 0.5, 0.2]], lean: 0.5, neckBend: 0.3 });
      const lookUp = f.gun ? ease(k(f.gun, t, 2.5)) * 0.75 : (grab >= 0 ? 0.3 * ease(clamp(grab)) : f.claws ? 0.22 : f.shot ? 0.12 : 0);
      const cp = Math.cos(lookUp); if (bc.flash) E.flashAt(0, 0.2, 1.25, 0.42, 0.5); car.tear.scale.set(1, 1, rip >= 0 ? lerp(0.3, 1, easeOut(clamp(rip / 0.5))) : 1); const rsh = rip >= 0 && rip < 0.7 ? 0.02 : 0;
      E.look([-0.72 + Math.sin(t * 61) * ((kick + mykick) * 0.008 + rsh), 1.14, 0.22], [-0.72 + cp, 1.14 + Math.sin(lookUp) + 0.02, 0.22 - 0.2 * cp], 78, sw + Math.sin(t * 2.3) * 0.01);
      if (f.gun) { const r = easeOut(k(f.gun, t, 0.8)), aim = ease(k(f.gun, t, 2.5)); gun.visible = true; gun.position.set(0.1, lerp(-0.6, -0.15, r) + mykick * 0.03, -0.4 + mykick * 0.03); gun.rotation.set(aim * 0.25 + mykick * 0.3, 0, 0); slide.position.z = -0.09 + mykick * 0.04; gflash.visible = bm.flash; gflash.rotation.z = t * 50; gflash.scale.setScalar(0.8 + (Math.sin(t * 190) + 1) * 0.35); smoke.visible = mykick > 0.02 && !bm.flash; smoke.position.set(0, 0.05 + (1 - mykick) * 0.12, -0.24); smoke.scale.setScalar(0.6 + (1 - mykick) * 1.6); smoke.material.opacity = mykick * 0.35; if (bm.flash) { const wp = E.cam.localToWorld(new THREE.Vector3(0.1, 0.05, -0.8)); E.flashAt(1, wp.x, wp.y, wp.z, 1.2); } E.hand(1, 0.11, lerp(-0.62, -0.19, r), 0.36, [0, 0.35 + aim * 0.3, 1], [1, 0.2, 0], E.POSES.GRIP); E.hand(0, 0.04, lerp(-0.66, -0.22, r), 0.36, [0.3, 0.4 + aim * 0.3, 1], [-1, 0.2, 0], E.POSES.GRIP); }
      E.dim = seg(u, 32.2, 33) * 0.9;
    },
    // Unter dem Auto. Teil A: der Beamte lockt es weg. Teil B: es kommt zurueck.
    underCar: (t, p, u, f, s) => {
      const B = s.t1 - s.t0 > 30; road(77, { in: 0, beam: 120, blink: true, bk: 0.22, tear: true, fog: 60 }); tint(); car.inside.visible = false;
      let cx = 0.1, cz = 0.52, yaw = 0, pitch = 0.1, h = 0.17, roll = 0;
      if (!B) {
        const sl = ease(seg(u, 0, 2.6)); cz = lerp(1.9, 0.52, sl); yaw = lerp(PI, 0, ease(seg(u, 1.2, 3.2))); h = lerp(0.42, 0.17, sl); pitch = lerp(-0.1, 0.1, sl); roll = Math.sin(u * 4) * 0.04 * (1 - sl);
        if (u < 2.8) { E.hand(0, -0.22, -0.16, 0.34 + Math.sin(u * 5) * 0.06, [0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); E.hand(1, 0.22, -0.16, 0.34 - Math.sin(u * 5) * 0.06, [-0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); }
        if (f.cop) { const ch = f.chase ? t - f.chase : -1, bx = lerp(-1.2, 1.5, ease(k(f.cop, t, 1.5))) + (ch >= 0 ? Math.sin(ch * 2) * 0.4 : Math.sin(t * 3) * 0.25), bz = lerp(3.5, 6.5, ease(k(f.cop, t, 1.5))) + (ch >= 0 ? ch * 3.2 : 0);
          const bu = ch >= 0 ? E.bang(t, [0.6, 1.2, 1.9].map((d) => f.chase + d)) : { kick: 0, flash: false }; if (bu.flash && bz < 40) E.flashAt(0, bx, 1.4, bz - 0.6);
          if (bz < 40) F.c3.at(bx, 0, bz, ch >= 0 ? PI : -PI * 0.2).set(ch >= 0 ? { ...POSE.aim(bu.kick, -ch * 9), gun: true, flash: bu.flash, mouth: 0.6 } : { ...POSE.walk(t * 7, 0.6), arms: [[2.6 + Math.sin(t * 9) * 0.3, 0.4, 0.2], [0.2, 0.1, 0.2]], mouth: E.talk(t), brow: -0.6 });
          if (ch >= 0) { const mz = lerp(1.6, 4.5, clamp(ch / 0.8)) + Math.max(0, ch - 0.8) * 3.4; if (mz < 40) F.m1.at(bx * 0.6, 0, mz, 0).set({ ...POSE.crawl(t * 14), speed: 14, n: 1, mouth: 1, blood: 1 }); } }
      } else {
        const m = f.m ? ease(k(f.m, t, 5)) : 0, walk = ease(k(f.walk, t, 1.4)), bend = ease(k(f.bend, t, 1.6)), prone = k(f.prone, t, 0.8), near = ease(k(f.near, t, 3)), cop2 = f.cop2 ? t - f.cop2 : -1, o2 = f.out ? ease(k(f.out, t, 2.8)) : 0;
        if (f.m) { let mz = lerp(lerp(22, 7, m), 2.6, walk), mx = lerp(1.2, 0.3, m), pose, ry = PI;
          const c1 = f.claw1 ? clamp((t - f.claw1) / 2.2) : 0, c2 = f.claw2 ? clamp((t - f.claw2) / 1.2) : 0, pull = Math.sin(Math.max(c1 < 1 ? c1 : 0, c2 < 1 ? c2 : 0) * PI), slip = f.slip ? Math.sin(clamp((t - f.slip) / 2.2) * PI) : 0;
          if (prone > 0 && cop2 < 0) { mz = lerp(2.6, 1.05, near); pose = { ...POSE.crawl(near * 12), speed: near > 0 && near < 1 ? 5 : 0.001, n: 1, mouth: 0.5 + 0.4 * Math.abs(Math.sin(t * 4)), blood: 1 }; }
          else if (cop2 >= 0) { mz = 1.05 + cop2 * 0; mx = 0.3 - cop2 * 2.4; ry = -PI / 2; pose = { ...POSE.crawl(t * 14), speed: 14, n: 1, mouth: 1, blood: 1 }; mz = 1.3 + cop2 * 1.5; }
          else pose = { ...(m < 1 || (walk > 0 && walk < 1) ? POSE.walk(t * 3.2, 0.4) : POSE.stand(t)), n: 1, mouth: f.wound || walk ? 0.3 + E.talk(t) : 0.2, blood: 1, lean: 0.12 + bend * 1.1, sway: Math.sin(t * 1.3) * 0.06, arms: pull > 0 ? [[0.9, -0.2, 1.4 + pull * 0.6], [0.2, 0.2, 0.2]] : slip > 0 ? [[2.4 * slip + 0.1, 0.1, 1.6 * slip], [0.1, 0.15, 0.1]] : [[0.1, 0.18, 0.1], [0.1, 0.18, 0.1]], head: [0, -bend * 0.6, slip * 0.5], neckBend: bend * 0.5 };
          if (mx > -30) F.m1.at(mx, 0, mz, ry).set(pose); if (f.wound && cop2 < 0) pools[0].put(mx, 0.03, mz, clamp((t - f.wound) / 8) * 0.9 + 0.15, 0.6);
        }
        if (cop2 >= 0) { const bu = E.bang(t, [0, 0.6].map((d) => f.cop2 + d)), x4 = -3.2 + Math.min(cop2, 1) * 1.2; F.c4.at(x4, 0, 4.2, PI / 2).set({ ...POSE.aim(bu.kick), gun: true, flash: bu.flash, mouth: 0.7 }); if (bu.flash) E.flashAt(0, x4 + 0.6, 1.4, 4.2); }
        if (f.out) { cz = lerp(0.52, -1.7, o2); yaw = lerp(0, -PI, ease(seg(o2, 0.1, 0.7))); h = lerp(0.17, 0.9, ease(seg(o2, 0.55, 1))); roll = Math.sin(o2 * 9) * 0.04; cx = lerp(0.1, 0.25, o2); E.hand(0, -0.22, -0.2, 0.34 + Math.sin(u * 5) * 0.06, [0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); E.hand(1, 0.22, -0.2, 0.34 - Math.sin(u * 5) * 0.06, [-0.1, 0.1, 1], [0, 1, 0], E.POSES.GRIP); }
        else { E.hand(0, -0.26, -0.13, 0.3, [0.2, 0.05, 1], [0, 1, 0], E.POSES.FLAT); E.hand(1, 0.26, -0.13, 0.3, [-0.2, 0.05, 1], [0, 1, 0], E.POSES.FLAT); }
      }
      E.pov(cx, cz, yaw, pitch, { y: 0, h, fov: 64, roll, shake: 0.0015 });
    },
    // Rueber auf den Fahrersitz, Gas
    seat: (t, p, u) => { const inn = ease(seg(u, 0, 3.2)), go = ease(seg(u, 5.5, 9)); road(77 + go * go * 30, { in: 2.6, lap: true, tear: true, blood: 16, holes: 3, beam: 260, steer: 0 });
      const pos = mixA([0.2, 0.95, -1.5], [0.0, 1.31, -0.42], inn), yaw = lerp(0.4, PI / 2, ease(seg(u, 0.6, 3.6))), pt = lerp(-0.25, -0.08, inn); E.look(pos, [pos[0] + Math.sin(yaw) * Math.cos(pt), pos[1] + Math.sin(pt), pos[2] + Math.cos(yaw) * Math.cos(pt)], 72, Math.sin(u * 3) * 0.03 * (1 - inn)); tint();
      if (inn > 0.8) wheelHands(0); else { E.hand(0, -0.2, -0.25, 0.36, [0.1, 0.4, 1], [0, 1, 0], E.POSES.GRIP); E.hand(1, 0.22, -0.2 + inn * 0.05, 0.4, [-0.1, 0.5, 1], [0, 1, 0], E.POSES.GRIP); } },
    drive: (t, p, u, f, s) => {
      const base = S0 + s.t0 * 17, o = { tear: true, blood: 16, holes: 3 }; let sp = 17;
      if (f.slip) o.slip = 1 - clamp((t - f.slip) / 2.4) * 0.6;
      if (f.runner) { const g = f.gas ? ease(k(f.gas, t, 1.5)) : 0; o.pan = -ease(clamp((t - f.runner) / 0.8)) * 1.05 * (1 - g); o.fov = 72 + g * 10; F.m1.at(0.6 + Math.sin(t * 2) * 0.8 - g * (t - (f.gas || t)) * 1.5, 0, -8.5 + Math.sin(t * 1.3), PI / 2).set({ ...POSE.crawl(t * 16), speed: 16, n: 1, mouth: 1, blood: 1 }); sp = 17 + g * 8; }
      if (s.t0 > 450 && s.t0 < 455) o.fov = 66; // "es will zu ihr": ruhig nach vorn
      drive(t, base + u * sp, o);
    },
    // Der Wald endet: Fluss, Bruecke, Tankstelle; mitten auf der Bruecke steht etwas
    driveCity: (t, p) => bridgeDrive(t, lerp(-150, -62, p), { fov: 70 }),
    driveBridge: (t, p) => { const x = lerp(-62, -14, easeOut(p)); F.m1.at(2, 0, 0, -PI / 2).set({ ...POSE.stand(t), n: 0.75, mouth: 0.2 + E.talk(t) * 0.5, arms: [[0.3, 0.3, 0.3], [0.3, 0.3, 0.3]], head: [0, 0, 0.3], neckBend: 0.5 }); bridgeDrive(t, x, { fov: lerp(70, 52, ease(p)), held: true }); },
  };
  function bridgeDrive(t, x, o = {}) {
    E.sets.bridge.visible = true; E.exposure = 1.5; E.scene.fog.near = 30; E.scene.fog.far = 220; const sway = Math.sin(t * 1.7) * 0.01, st = Math.sin(t * 1.1) * 0.2;
    car3.g.position.set(x, 0.05, 0); car3.g.rotation.set(sway * 0.5, 0, 0); car3.inside.visible = true; car3.beam.intensity = 300; blink(car3, t, true); car3.lr.intensity *= 0.06; car3.lb.intensity *= 0.06; inLight3.intensity = 1.2; car3.roofM.visible = false; car3.tear.visible = true; car3.blood.forEach((b) => { b.visible = true; }); car3.rim.rotation.x = st;
    car3.headliner.visible = false; car3.lap.visible = true; E.bridgeReset && E.bridgeReset(); E.look([x + 0.0, 1.32, -0.42], [x + 5, 0.95, -0.42 + sway], o.fov || 70, sway); grip(car3); if (o.held) E.held(t);
  }
  return out;
}
