// "Schwester" in echtem 3D (Three.js): feste Raeume, Kamera laeuft wirklich hindurch.
import { THREE, V, clamp, lerp, ease, grp } from '../lib.js';
import { Fig } from '../fig2d.js';
import { makeHand } from '/src/hand.js';
import { buildHouse, buildSky, floorY, UP } from './house.js';
import { SHOTS as S2D } from '/src2d/schwester/main.js';
import { shotsA } from './shotsA.js';
import { shotsB } from './shotsB.js';
import { shotsC } from './shotsC.js';
import { shotsD } from './shotsD.js';

export async function build(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setSize(1080, 1920, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x070b16, 25, 140);
  const cam = new THREE.PerspectiveCamera(68, 1080 / 1920, 0.04, 400); scene.add(cam);
  const E = { R, scene, cam, V, t: 0, sets: {}, F: {}, floorY, UP };
  E.sky = buildSky(scene);
  E.H = buildHouse(scene); E.sets.house = E.H.G;
  // Figuren
  const fg = grp(scene);
  for (const [k, l] of [['m1', 'lena'], ['m2', 'lena'], ['lena', 'lena'], ['kid', 'kid'], ['c1', 'cop'], ['c2', 'cop2'], ['c3', 'cop'], ['c4', 'cop2'], ['c5', 'cop'], ['c6', 'cop2'], ['c7', 'cop'], ['c8', 'cop2']]) E.F[k] = new Fig(l === 'cop' && 'c2468'.includes(k[1]) ? 'cop2' : l, fg);
  // Haende der Ich-Perspektive (haengen an der Kamera)
  E.hands = [1, -1].map((s) => { const h = makeHand({ side: s, skin: 0xcfa884, sleeve: 0x2f5d49, cuff: 0x274d3d, sleeveLen: 0.6 }); cam.add(h.root); return h; });
  const FLAT = { index: [0.05, 0.06, 0.04], middle: [0.04, 0.06, 0.04], ring: [0.05, 0.07, 0.04], pinky: [0.07, 0.08, 0.05], thumb: [0.7, 0.2, -0.5, 0.1, 0.1] };
  const FIST = { index: [1.3, 1.5, 0.9], middle: [1.35, 1.55, 0.9], ring: [1.4, 1.55, 0.9], pinky: [1.45, 1.5, 0.9], thumb: [0.3, 0.9, -0.8, 0.5, 0.4] };
  const GRIP = { index: [0.7, 1.0, 0.6], middle: [0.75, 1.05, 0.6], ring: [0.8, 1.05, 0.6], pinky: [0.85, 1.0, 0.6], thumb: [0.5, 0.6, -0.7, 0.3, 0.3] };
  E.POSES = { FLAT, FIST, GRIP };
  // Hand i (0 = links im Bild, 1 = rechts) im Kameraraum: x rechts, y hoch, z nach vorn (Meter)
  E.hand = (i, x, y, z, dir = [0, 1, 0], back = [0, 0, -1], pose = FLAT) => {
    const h = E.hands[i ? 0 : 1], f = V(dir[0], dir[1], -dir[2]).normalize(), u = V(back[0], back[1], -back[2]);
    const xx = new THREE.Vector3().crossVectors(u, f).normalize(), yy = new THREE.Vector3().crossVectors(f, xx).normalize();
    h.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, yy, f)); h.root.position.set(x, y, -z); h.root.visible = true; h.setPose(pose);
  };
  // Standard-Handhaltungen
  E.pump = (t, k = 1) => { const s = Math.sin(t * 13) * k; E.hand(0, -0.2, -0.3 + s * 0.07, 0.34 + s * 0.05, [0.15, 0.5, 1], [-1, 0.3, 0], FIST); E.hand(1, 0.2, -0.3 - s * 0.07, 0.34 - s * 0.05, [-0.15, 0.5, 1], [1, 0.3, 0], FIST); };
  E.push = (k = 1, dx = 0.15, y = -0.1, z = 0.4) => { const yy = lerp(-0.9, y, k); E.hand(0, -dx, yy, z, [-0.12, 1, 0.12], [0, 0, -1], FLAT); E.hand(1, dx, yy + 0.03, z, [0.12, 1, 0.12], [0, 0, -1], FLAT); };
  // Kamera: Ich-Perspektive an Bodenpunkt (x, z); yaw 0 = Blick nach +z, pitch + = nach oben
  E.pov = (x, z, yaw, pitch = 0, o = {}) => {
    const h = o.h == null ? 1.3 : o.h, d = o.dist || 0, b = o.bob || 0;
    let y = (o.y != null ? o.y : (o.ramp ? o.ramp : floorY(x, z))) + h + Math.abs(Math.sin(d * 4.2)) * 0.05 * b;
    cam.position.set(x + Math.cos(yaw) * Math.sin(d * 2.1) * 0.03 * b, y, z - Math.sin(yaw) * Math.sin(d * 2.1) * 0.03 * b);
    const sh = o.shake || 0; if (sh) { cam.position.x += Math.sin(E.t * 71) * sh; cam.position.y += Math.cos(E.t * 83) * sh; }
    const cp = Math.cos(pitch); cam.lookAt(cam.position.x + Math.sin(yaw) * cp, cam.position.y + Math.sin(pitch), cam.position.z + Math.cos(yaw) * cp);
    cam.rotateZ((o.roll || 0) + Math.sin(d * 2.1) * 0.012 * b + (sh ? Math.sin(E.t * 57) * sh * 0.3 : 0)); cam.fov = o.fov || 68; cam.updateProjectionMatrix();
  };
  E.look = (pos, tgt, fov = 50, roll = 0) => { cam.position.set(...pos); cam.lookAt(...tgt); cam.rotateZ(roll); cam.fov = fov; cam.updateProjectionMatrix(); };
  // Schuesse: Zeitpunkte sind dieselben wie im Ton (sfx.py)
  E.bang = (t, times, dur = 0.1) => { let kick = 0, flash = false, idx = -1; times.forEach((ti, i) => { const d = t - ti; if (d >= 0) { kick = Math.exp(-d * 10); idx = i; flash = d < dur; } }); return { kick, flash, idx }; };
  E.mz = [0, 1].map(() => { const l = new THREE.PointLight(0xffd27a, 0, 20, 1.5); scene.add(l); return l; });
  E.flashAt = (i, x, y, z, k = 1) => { E.mz[i].position.set(x, y, z); E.mz[i].intensity = 90 * k; E.white = Math.max(E.white, 0.13 * k); };
  E.yawTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
  E.talk = (t, k = 1) => (0.12 + 0.3 * Math.abs(Math.sin(t * 9.5)) * (0.6 + 0.4 * Math.sin(t * 3.3))) * k;
  E.dim = 0; E.tint = null;
  const shots = { ...shotsA(E), ...shotsB(E), ...shotsC(E), ...shotsD(E) };
  const TWO_D = new Set(['photo', 'theEnd']);

  return { frame(s, t, p, u, f) {
    E.t = t; E.white = 0; E.mz.forEach((l) => { l.intensity = 0; }); E.dim = 0; E.tint = null; E.over = null; E.exposure = 1.0;
    for (const k in E.F) E.F[k].root.visible = false;
    for (const h of E.hands) h.root.visible = false;
    for (const k in E.sets) E.sets[k].visible = false;
    scene.fog.near = 25; scene.fog.far = 140;
    if (TWO_D.has(s.name) || !shots[s.name]) return (ctx) => { globalThis.NOBG = 0; S2D[s.name](ctx, t, p, u, f); };
    shots[s.name](t, p, u, f, s);
    cam.updateMatrixWorld(); for (const k in E.F) if (E.F[k].root.visible) E.F[k].update(cam, t);
    R.toneMappingExposure = E.exposure; R.render(scene, cam);
    const dim = E.dim, tint = E.tint, over = E.over, white = E.white;
    return (ctx) => { if (white > 0) { ctx.fillStyle = `rgba(255,236,190,${white})`; ctx.fillRect(0, 0, 1080, 1920); } if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, 1080, 1920); } if (dim > 0) { ctx.fillStyle = `rgba(4,5,9,${clamp(dim)})`; ctx.fillRect(0, 0, 1080, 1920); } if (over) { globalThis.NOBG = 1; S2D[over](ctx, t, p, u, f); } };
  } };
}
