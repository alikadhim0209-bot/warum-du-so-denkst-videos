// Demo "Blender -> Three.js": Figur und Welt kommen als GLB aus Blender (blender/build_assets.py),
// Three.js setzt nur Licht, Kamera und den Ablauf und rendert.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const WALK_SPEED = 1.25;   // m/s, passt zur Schrittlaenge des Clips "Walk" (1 Zyklus = 1 s)
const FADE = 0.28;         // Ueberblendzeit zwischen Clips

// Clips zu fester Zeit auswerten (kein Echtzeit-Mixer: jeder Frame ist reproduzierbar)
function makeRig(root, clips) {
  const mixer = new THREE.AnimationMixer(root);
  const acts = {};
  for (const c of clips) {
    const a = mixer.clipAction(c);
    a.play(); a.setEffectiveWeight(0);
    acts[c.name] = a;
  }
  return {
    acts,
    // poses: { Name: {w: Gewicht, time: Sekunden, loop: bool} }
    set(poses) {
      for (const [name, a] of Object.entries(acts)) {
        const p = poses[name];
        const d = a.getClip().duration;
        a.setEffectiveWeight(p ? p.w : 0);
        if (p) a.time = p.loop ? ((p.time % d) + d) % d : clamp(p.time, 0, d - 1e-4);
      }
      mixer.update(0);
    },
  };
}

export async function build({ canvas, plan }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#06070d');
  scene.fog = new THREE.Fog('#06070d', 9, 22);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 60);

  // ---------- Assets aus Blender ----------
  const loader = new GLTFLoader();
  const [weltG, figurG] = await Promise.all([loader.loadAsync('/assets/welt.glb'), loader.loadAsync('/assets/figur.glb')]);
  const welt = weltG.scene, figur = figurG.scene;
  scene.add(welt, figur);
  for (const root of [welt, figur]) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.material.flatShading = true; o.material.needsUpdate = true;
      o.castShadow = !/^Lampe_|^Decke_/.test(o.name); o.receiveShadow = true;
      if (o.isSkinnedMesh) o.frustumCulled = false;
    });
  }
  const node = (n) => welt.getObjectByName(n);
  const pos = (n) => node(n).getWorldPosition(V(0, 0, 0));
  node('Wand_Rechts').visible = false;                 // Puppenhaus-Schnitt: Kamera schaut von dieser Seite hinein

  const figurRig = makeRig(figur, figurG.animations);
  const weltRig = makeRig(welt, weltG.animations);

  // ---------- Licht (Positionen kommen von den Blender-Markern "Licht_*") ----------
  scene.add(new THREE.HemisphereLight('#5a6a9a', '#15121a', 1.5));
  const fill = new THREE.DirectionalLight('#7f8fc4', 0.9);
  fill.position.set(-4, 3, -2); scene.add(fill);
  const lf = pos('Licht_Flur');
  const flur = new THREE.SpotLight('#ffcf90', 60, 9, 1.05, 0.85, 1.6);
  flur.position.copy(lf); flur.target.position.set(lf.x, 0, lf.z);
  flur.castShadow = true; flur.shadow.mapSize.set(2048, 2048); flur.shadow.bias = -0.0015; flur.shadow.radius = 6;
  scene.add(flur, flur.target);
  const glow = new THREE.PointLight('#ffcf90', 7, 8, 1.6); glow.position.set(lf.x, lf.y - 0.15, lf.z); scene.add(glow);   // Streulicht auf die Waende
  const lz = pos('Licht_Zimmer');
  const rot = new THREE.PointLight('#ff3a2a', 26, 10, 1.7);
  rot.position.copy(lz); rot.castShadow = true; rot.shadow.mapSize.set(1024, 1024); rot.shadow.bias = -0.003; rot.shadow.radius = 5;
  scene.add(rot);

  // ---------- Ablauf ----------
  const pStart = pos('Marker_Start'), pTuer = pos('Marker_VorTuer'), pZiel = pos('Marker_Ziel');
  const dOpen = figurRig.acts.TuerOeffnen.getClip().duration;
  const T0 = 0.8;                                        // losgehen
  const T1 = T0 + pStart.distanceTo(pTuer) / WALK_SPEED; // vor der Tuer
  const T2 = T1 + dOpen - 0.25;                          // weitergehen
  const T3 = T2 + pTuer.distanceTo(pZiel) / WALK_SPEED;  // im Zimmer
  const DOOR_AT = T1 + 0.15;
  console.log(`Ablauf: T1=${T1.toFixed(2)} T2=${T2.toFixed(2)} T3=${T3.toFixed(2)} (plan.duration=${plan.duration})`);

  // Gewicht eines Abschnitts [a,b] mit weichen Kanten
  const win = (t, a, b) => ease((t - a) / FADE + 0.5) * (1 - ease((t - b) / FADE + 0.5));
  const camA = { p: V(-4.6, 1.7, -3.6), l: V(0.2, 0.95, 0.6) };       // relativ zur Figur (z)
  const camB = { p: V(-3.3, 1.5, -1.9), l: V(-0.2, 1.0, 2.0) };      // fest: Blick auf die Tuer
  const camC = { p: V(-0.9, 1.4, -2.4), l: V(0.05, 1.0, 4.4) };        // fest: Blick durch die Tuer ins Zimmer
  const tp = V(0, 0, 0), tl = V(0, 0, 0);

  function update(t) {
    // Figur: Position
    let p;
    if (t < T1) p = pStart.clone().lerp(pTuer, clamp((t - T0) / (T1 - T0)));
    else if (t < T2) p = pTuer.clone();
    else p = pTuer.clone().lerp(pZiel, clamp((t - T2) / (T3 - T2)));
    figur.position.copy(p);
    // Figur: Clips mischen (Gewichte normiert)
    const w = {
      Idle: win(t, -9, T0) + win(t, T3, 99),
      Walk: win(t, T0, T1) + win(t, T2, T3),
      TuerOeffnen: win(t, T1, T2),
    };
    const sum = w.Idle + w.Walk + w.TuerOeffnen;
    figurRig.set({
      Idle: { w: w.Idle / sum, time: t, loop: true },
      Walk: { w: w.Walk / sum, time: t < T1 + 1 ? t - T0 : t - T2, loop: true },
      TuerOeffnen: { w: w.TuerOeffnen / sum, time: t - T1 + FADE * 0.5 },
    });
    weltRig.set({ TuerAuf: { w: 1, time: t - DOOR_AT } });

    // Kamera: folgt im Flur, bleibt an der Tuer stehen, schaut am Ende ins Zimmer
    const a = ease((t - (T1 - 1.6)) / 1.8), b = ease((t - (T2 - 0.5)) / 2.0);
    tp.set(camA.p.x, camA.p.y, p.z + camA.p.z).lerp(camB.p, a).lerp(camC.p, b);
    tl.set(camA.l.x, camA.l.y, p.z + camA.l.z).lerp(camB.l, a).lerp(camC.l, b);
    camera.position.copy(tp); camera.lookAt(tl);
    // Rotes Licht flackert leicht
    rot.intensity = 26 * (0.86 + 0.14 * Math.sin(t * 23.0) * Math.sin(t * 7.3));
    renderer.render(scene, camera);
  }
  return { update };
}
