// 3D-Teil: laedt Figur und Welt (GLB aus Blender) und stellt pro Einstellung Buehne, Figuren, Licht und Kamera.
// Jeder Frame wird komplett aus der Zeit t berechnet (kein Zustand) -> beliebig parallel renderbar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const W_PX = 1920, H_PX = 1080, DEG = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YELLOW = '#FFD23F', RED = '#FF5A4D', WHITE = '#FFFFFF';

export async function build({ canvas, timeline }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W_PX, H_PX, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070912');
  const camera = new THREE.PerspectiveCamera(32, W_PX / H_PX, 0.1, 80);

  // ------------------------------------------------------------------ Assets
  const loader = new GLTFLoader();
  const [weltG, figurG] = await Promise.all([loader.loadAsync('/assets/welt.glb'), loader.loadAsync('/assets/figur.glb')]);
  const welt = weltG.scene;
  scene.add(welt);
  welt.traverse((o) => { if (o.isMesh) { o.castShadow = !/Glas|Licht|Flamme|Mond|Schirm|Boden|Weg/.test(o.name); o.receiveShadow = true; } });
  const node = (n) => { const o = welt.getObjectByName(n); if (!o) throw new Error('fehlt: ' + n); return o; };
  const mats = {};
  welt.traverse((o) => { if (o.isMesh) mats[o.material.name] = o.material; });
  welt.updateMatrixWorld(true);
  const wpos = (n) => node(n).getWorldPosition(V(0, 0, 0));
  const SETS = ['Set_Schlaf', 'Set_Labor', 'Set_Buehne', 'Set_Haus'].map(node);
  const PROPS = {};
  welt.children.forEach((c) => { if (c.name.startsWith('Prop_')) PROPS[c.name.slice(5)] = c; });
  const blasen = [PROPS.Blase];
  for (let i = 1; i < 10; i++) { const b = PROPS.Blase.clone(); welt.add(b); blasen.push(b); }
  const knopfY = node('Knopf').position.y;

  // Figuren (Kopien mit eigenem Skelett und eigener Koerperfarbe)
  function makeActor() {
    const fig = SkeletonUtils.clone(figurG.scene);
    const G = new THREE.Group(), L = new THREE.Group();
    G.add(L); L.add(fig); scene.add(G);
    const bones = {};
    let body = null;
    fig.traverse((o) => {
      if (o.isBone) bones[o.name] = o;
      if (o.isSkinnedMesh) {
        o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true;
        o.material = o.material.clone();
        if (o.material.name === 'Figur_Koerper') body = o.material;
      }
    });
    const mixer = new THREE.AnimationMixer(fig);
    const acts = {};
    for (const c of figurG.animations) { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); acts[c.name] = a; }
    return { G, L, bones, body, mixer, acts };
  }
  const actors = [0, 1, 2, 3, 4, 5].map(makeActor);
  const tmp = V(0, 0, 0);
  // o: {pos, yaw, lie, scale, clip, t, mix:[[clip, time, weight, loop]], eyes, color}
  function act(i, o) {
    const a = actors[i];
    a.G.visible = true;
    a.G.position.set(...o.pos); a.G.rotation.y = (o.yaw || 0) * DEG; a.G.scale.setScalar(o.scale || 1);
    a.L.rotation.x = o.lie ? -Math.PI / 2 : 0;
    const mix = o.mix || [[o.clip || 'Idle', o.t ?? cur.t, 1, true]];
    let sum = 0; for (const m of mix) sum += Math.max(0, m[2]);
    for (const [name, ac] of Object.entries(a.acts)) {
      const m = mix.find((x) => x[0] === name);
      const d = ac.getClip().duration;
      ac.setEffectiveWeight(m ? Math.max(0, m[2]) / sum : 0);
      if (m) ac.time = m[3] === false ? clamp(m[1], 0, d - 1e-3) : ((m[1] % d) + d) % d;
    }
    a.mixer.update(0);
    a.bones.eyes.scale.y = Math.max(0.1, o.eyes ?? 1);
    a.body.color.set(o.color || '#F2F2F6');
    a.G.updateMatrixWorld(true);
    return a;
  }
  const bonePos = (i, name) => actors[i].bones[name].getWorldPosition(V(0, 0, 0));
  const blink = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.6; return p < 0.13 ? 0.1 : 1; };

  // ------------------------------------------------------------------ Fernseher / Wecker (Canvas-Texturen)
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), tex }; }
  const tvC = canvasTex(512, 288);
  const tvMat = new THREE.MeshBasicMaterial({ map: tvC.tex, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.76), tvMat);
  node('TV_Anker').add(screen);
  const screen2 = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.76), tvMat);
  scene.add(screen2);
  const clkC = canvasTex(256, 128);
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.135), new THREE.MeshBasicMaterial({ map: clkC.tex, toneMapped: false }));
  node('Wecker_Anker').add(clockFace);
  const TV_POS = wpos('TV_Anker'), TV_N = V(Math.sin(-28 * DEG), 0, Math.cos(-28 * DEG));
  const tvCol = new THREE.Color();
  function tvHue(t) { const seg = Math.floor(t / 1.7 + 0.35 * noise(t * 0.3)); const h = hash(seg * 3.1); return hash(seg * 7.7) > 0.8 ? 0.07 + 0.05 * h : 0.52 + 0.2 * h; }
  function person(g, x, y, s, talk = 0, col = '#fff') {     // Strichfigur-Kopf auf dem Bildschirm
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7 * s; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, 26 * s, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x, y + 26 * s); g.lineTo(x, y + 95 * s); g.moveTo(x - 34 * s, y + 52 * s); g.lineTo(x + 34 * s, y + 52 * s); g.stroke();
    g.fillStyle = '#10121c';
    g.beginPath(); g.arc(x - 9 * s, y - 4 * s, 3.5 * s, 0, 7); g.arc(x + 9 * s, y - 4 * s, 3.5 * s, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x, y + 11 * s, 8 * s, (1.5 + 6 * talk) * s, 0, 0, 7); g.fill();
  }
  function drawTV(mode, t, x = {}) {
    const g = tvC.g, Wd = 512, Hd = 288;
    const hsl = (h, s, l) => `hsl(${(h * 360).toFixed(0)},${s}%,${l}%)`;
    const h = tvHue(t);
    g.fillStyle = '#05060a'; g.fillRect(0, 0, Wd, Hd);
    tvCol.setHSL(h, 0.6, 0.6);
    if (mode === 'off') { tvCol.set('#000'); }
    else if (mode === 'show' || mode === 'faces') {
      g.fillStyle = hsl(h, 55, 52); g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = hsl(h + 0.08, 45, 36); g.fillRect(0, 190, Wd, 98);
      const seg = Math.floor(t / 1.7);
      if (mode === 'faces' || hash(seg) > 0.35) {
        const a = Math.max(0, Math.sin(t * 11)) * (Math.floor(t / 1.1) % 2), b = Math.max(0, Math.sin(t * 13)) * ((Math.floor(t / 1.1) + 1) % 2);
        person(g, 170, 120, 1.5, a); person(g, 345, 128, 1.5, b);
      } else { g.fillStyle = hsl(h + 0.5, 60, 70); g.beginPath(); g.arc(380, 80, 38, 0, 7); g.fill(); g.fillStyle = hsl(h + 0.3, 40, 30); g.beginPath(); g.moveTo(0, 190); g.lineTo(150, 90); g.lineTo(300, 190); g.fill(); }
    } else if (mode === 'serie') {
      g.fillStyle = '#E8B86A'; g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = '#B5653C'; g.fillRect(0, 205, Wd, 83);
      g.fillStyle = '#4C7FB8'; g.beginPath(); g.roundRect(70, 150, 372, 90, 24); g.fill();
      [150, 256, 362].forEach((px, i) => person(g, px, 112 + 4 * Math.sin(t * 3 + i * 2), 1.1, Math.max(0, Math.sin(t * 12 + i * 2)) * (Math.floor(t / 0.9) % 3 === i ? 1 : 0)));
      g.fillStyle = 'rgba(10,12,24,0.85)'; g.fillRect(0, 0, Wd, 46);
      g.fillStyle = '#fff'; g.font = '700 26px Inter'; g.textAlign = 'left'; g.fillText('STAFFEL 3 · FOLGE 12', 16, 32);
      g.fillStyle = YELLOW; g.textAlign = 'right'; g.fillText('zum 41. Mal', 496, 32);
      if (x.haha) { g.font = '60px Anton'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#10121c'; g.lineWidth = 10; g.lineJoin = 'round';
        const s = 1 + 0.08 * Math.sin(t * 18); g.save(); g.translate(256, 262); g.scale(s, s); g.strokeText('HA HA HA', 0, 0); g.fillText('HA HA HA', 0, 0); g.restore(); }
      tvCol.set('#E8B86A');
    } else if (mode === 'timer') {
      g.fillStyle = '#0c1430'; g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = '#8fb4ff'; g.font = '700 34px Inter'; g.textAlign = 'center'; g.fillText('SLEEP-TIMER', 256, 92);
      g.fillStyle = '#fff'; g.font = '120px Anton'; g.fillText(x.text || '30:00', 256, 220);
      tvCol.set('#5f7fd8');
    } else if (mode === 'audio') {
      g.fillStyle = '#04050a'; g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = '#3f5fa8';
      for (let i = 0; i < 16; i++) { const hh = 14 + 46 * Math.abs(noise(t * 5 + i * 9.3)); g.fillRect(100 + i * 20, 150 - hh / 2, 11, hh); }
      g.fillStyle = '#7f95c8'; g.font = '700 22px Inter'; g.textAlign = 'center'; g.fillText('NUR TON', 256, 232);
      tvCol.set('#0a1020');
    } else if (mode === 'next' || mode === 'werbung') {
      g.fillStyle = mode === 'next' ? '#ffffff' : '#FFE14A'; g.fillRect(0, 0, Wd, Hd);
      g.fillStyle = '#10121c'; g.textAlign = 'center';
      if (mode === 'next') { g.font = '700 34px Inter'; g.fillText('NÄCHSTE FOLGE IN', 256, 100); g.font = '130px Anton'; g.fillText(x.text || '3', 256, 232); }
      else { g.font = '110px Anton'; const s = 1 + 0.06 * Math.sin(t * 25); g.save(); g.translate(256, 180); g.scale(s, s); g.fillText('WERBUNG!', 0, 0); g.restore(); }
      tvCol.set(mode === 'next' ? '#ffffff' : '#FFE9A0');
    }
    tvC.tex.needsUpdate = true;
  }
  function setClock(text, col = '#ff4a3a') {
    const g = clkC.g; g.fillStyle = '#080808'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = col; g.font = '92px Anton'; g.textAlign = 'center'; g.fillText(text, 128, 100);
    clkC.tex.needsUpdate = true;
  }

  // ------------------------------------------------------------------ Licht
  const hemi = new THREE.HemisphereLight('#56669e', '#141018', 1);
  const key = new THREE.DirectionalLight('#ffffff', 1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 50 });
  const spot = new THREE.SpotLight('#ffffff', 0, 14, 1.1, 0.9, 1.3);      // Fernseher-Schein oder Tuerlicht (mit Schatten)
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.002; spot.shadow.radius = 6;
  const glow = new THREE.PointLight('#ffffff', 0, 9, 1.6);                // weiches Streulicht (ohne Schatten)
  const warm = new THREE.PointLight('#ffcf90', 0, 12, 1.5);
  const accent = new THREE.PointLight('#ffffff', 0, 8, 1.6);
  scene.add(hemi, key, key.target, spot, spot.target, glow, warm, accent);
  const LIGHTS = [key, spot, glow, warm, accent];

  // Faeden (Kontrolle)
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: '#30364a' }));
  lines.frustumCulled = false; scene.add(lines);
  function strings(pairs) { const a = lineGeo.attributes.position.array; a.fill(0); pairs.forEach(([p, q], i) => { a.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6); }); lineGeo.attributes.position.needsUpdate = true; lines.visible = true; }

  // ------------------------------------------------------------------ Helfer pro Frame
  let cur = null, ui = [];
  const Wt = (needle, nth = 0, fb = 0.5) => {       // Zeitpunkt (relativ zur Einstellung), an dem ein Wort faellt
    let n = 0;
    for (const l of cur.shot.lines) for (const w of l.words) if (w.w.toLowerCase().includes(needle.toLowerCase()) && n++ === nth) return w.t - cur.shot.start;
    console.log('Wort nicht gefunden:', cur.shot.id, needle); return fb * cur.d;
  };
  const card = (text, at, o = {}) => { if (cur.lt < at || (o.until != null && cur.lt > o.until)) return; ui.push({ type: 'card', text, k: (cur.lt - at) / 0.3, x: 0.5, y: 0.3, ...o }); };
  const proj = (v) => { tmp.copy(v).project(camera); return { x: (tmp.x * 0.5 + 0.5) * W_PX, y: (-tmp.y * 0.5 + 0.5) * H_PX }; };
  const label = (text, v, at = 0, o = {}) => { if (cur.lt < at || (o.until != null && cur.lt > o.until)) return; const p = proj(v); ui.push({ type: 'label', text, x: p.x, y: p.y, k: (cur.lt - at) / 0.2, ...o }); };
  const drawFn = (fn) => ui.push({ type: 'draw', fn });
  const show = (name) => { node(name).visible = true; };
  const bg = (c) => scene.background.set(c);
  function cam(p0, l0, p1 = p0, l1 = l0, fov = 32, k = cur.k) {
    camera.fov = fov; camera.updateProjectionMatrix();
    camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
    camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
    camera.updateMatrixWorld(true);
  }
  function prop(name, pos, o = {}) { const p = PROPS[name]; p.visible = true; p.position.copy(pos); p.rotation.set((o.rx || 0) * DEG, (o.yaw || 0) * DEG, (o.rz || 0) * DEG); p.scale.setScalar(o.scale ?? 1); return p; }
  function blase(i, pos, s = 1) { const b = blasen[i]; b.visible = s > 0.01; b.position.copy(pos); b.scale.setScalar(s); }
  function on(light, intensity, color, pos) { light.visible = true; light.intensity = intensity; if (color) light.color.set(color); if (pos) light.position.copy(pos); }
  function tv(mode, gain = 1, x) {
    drawTV(mode, cur.t, x);
    if (mode === 'off' || mode === 'audio') return;
    const fl = 0.8 + 0.2 * noise(cur.t * 9);
    on(spot, 46 * gain * fl, tvCol, tmp.copy(TV_POS).addScaledVector(TV_N, 0.2).clone());
    spot.angle = 1.15; spot.target.position.set(-1.3, 0.5, -0.2);
    on(glow, 2.2 * gain * fl, tvCol, tmp.copy(TV_POS).addScaledVector(TV_N, 0.5).clone());
  }
  // Schlafzimmer bei Nacht
  function room(o = {}) {
    show('Set_Schlaf'); bg('#070912');
    hemi.color.set('#56669e'); hemi.groundColor.set('#141018'); hemi.intensity = o.hemi ?? 0.85;
    on(key, o.moon ?? 0.6, '#8fa6e8', V(-2.5, 6, 5)); key.target.position.set(-0.4, 0, -0.4);
    tv(o.tv ?? 'show', o.tvGain ?? 1, o.tvX);
    node('Koffer').visible = !!o.koffer; node('Ventilator').visible = !!o.vent;
    node('Bett_Decke').scale.x = o.decke ?? 1;
    mats.Lampenschirm.emissive.set('#ffcf90'); mats.Lampenschirm.emissiveIntensity = o.lamp ? 2.2 : 0;
    if (o.lamp) on(warm, 7 * o.lamp, '#ffcf90', wpos('Licht_Lampe'));
    setClock(o.clock || '2:07');
  }
  function stage(color, sky, dark = false) {
    show('Set_Buehne'); bg(sky); mats.Buehne_Boden.color.set(color);
    hemi.color.set(dark ? '#3a4678' : '#ffffff'); hemi.groundColor.set(dark ? '#0c0e18' : '#b8c4d8'); hemi.intensity = dark ? 0.5 : 1.5;
    on(key, dark ? 0.35 : 2.0, dark ? '#8fa6e8' : '#fff4e0', V(-3, 7, 5)); key.target.position.set(0, 0, 0);
  }
  function labor() {
    show('Set_Labor'); bg('#9aa0ac');
    hemi.color.set('#ffffff'); hemi.groundColor.set('#8a8f9a'); hemi.intensity = 1.25;
    on(key, 1.6, '#ffffff', V(2.5, 7, 5)); key.target.position.set(0, 0, 0);
    node('Uhr_Zeiger').rotation.z = -cur.t * 0.5;
  }
  const LIE = { pos: [-0.18, 0.6, -0.35], yaw: 90, lie: true };
  const SITBED = { pos: [-1.8, 0.49, -0.35], yaw: 90 };
  const EDGE = { pos: [-1.3, 0.06, 0.16], yaw: 42 };
  const CHAIR = { pos: [-0.58, 0, 0], yaw: 90 };
  const win = (x, a, b, f = 0.25) => ease((x - a) / f + 0.5) * (1 - ease((x - b) / f + 0.5));
  function remote(i) { const p = bonePos(i, 'handR'); prop('Fernbedienung', p.add(V(0.06, 0.03, 0)), { yaw: 60, rx: -15 }); }
  function panel(g, x, y, w, h, title) {
    g.fillStyle = 'rgba(10,12,24,0.88)'; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff'; g.font = '800 28px Inter'; g.textAlign = 'left'; g.fillText(title, x + 26, y + 46);
  }

  // ------------------------------------------------------------------ Einstellungen
  const SHOTS = {
    bett_tv() {
      room();
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([0.7, 1.75, 6.6], [-0.1, 0.95, -0.5], [0.3, 1.5, 5.4], [-0.2, 0.9, -0.5]);
    },
    bett_nah() {
      room();
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([-1.2, 1.25, 2.9], [-1.45, 0.72, -0.35], [-1.5, 1.1, 2.3], [-1.6, 0.7, -0.35]);
      label('?', bonePos(0, 'head').add(V(0.1, 0.55, 0)), Wt('wissen') - 0.5, { size: 70, color: YELLOW });
      card('DER TON', Wt('Ton'), { x: 0.3, y: 0.24, size: 120 });
      card('DAS LICHT', Wt('Licht'), { x: 0.7, y: 0.24, size: 120 });
    },
    labor() {
      labor();
      const tK = Wt('Knopf') - 0.25;
      act(0, { ...CHAIR, clip: 'Sitzen', eyes: blink(cur.t) });
      if (cur.lt < tK) cam([0.6, 1.7, 6.6], [0.15, 1.05, 0], [0.4, 1.55, 5.6], [0.15, 1.0, 0]);
      else { cam([1.3, 1.25, 2.3], [-0.05, 0.85, 0.08], [1.0, 1.15, 2.0], [-0.05, 0.85, 0.08], 32, clamp((cur.lt - tK) / (cur.d - tK)));
        mats.Rot.emissive.set('#ff2a1a'); mats.Rot.emissiveIntensity = 0.5 + 0.5 * Math.sin(cur.t * 6); }
      card('15 MINUTEN', Wt('Fünfzehn'), { x: 0.24, y: 0.3, until: tK });
      card('KEIN HANDY · KEIN BUCH · NICHTS', Wt('Kein'), { x: 0.24, y: 0.47, size: 46, color: WHITE, box: true, until: tK });
      card('LEICHTER STROMSCHLAG', Wt('Stromschlag') - 0.5, { x: 0.3, y: 0.22, size: 70, color: RED });
    },
    labor_schock() { shock(Wt('drückten'), 1); card('2 VON 3 MÄNNERN', Wt('zwei'), { x: 0.3, y: 0.26, size: 120 }); card('„Ich würde zahlen, um das zu vermeiden“', 0.5, { x: 0.3, y: 0.24, size: 44, color: WHITE, box: true, until: Wt('Trotzdem') - 0.2 }); },
    labor_190() {
      shock(null, 2.6);
      card(`${Math.max(1, Math.round(190 * ease(cur.lt / (cur.d - 0.5))))}×`, 0.05, { x: 0.27, y: 0.3, size: 230 });
    },
    labor_gedanken() {
      labor(); hemi.intensity = 0.7; key.intensity = 0.8;
      act(0, { ...CHAIR, clip: 'SitzenGruebeln', eyes: 0.1 });
      const h = bonePos(0, 'head').add(V(0, 0.2, 0));
      for (let i = 0; i < 6; i++) { const a = cur.t * 1.5 + i * 1.047; blase(i, V(h.x + 0.62 * Math.cos(a), h.y + 0.25 + 0.16 * Math.sin(a * 1.3 + i), h.z + 0.4 * Math.sin(a)), 0.55 * ease(cur.lt * 3 - i * 0.2)); }
      cam([1.6, 1.4, 3.6], [-0.35, 1.0, 0], [1.2, 1.3, 3.0], [-0.35, 1.0, 0]);
    },
    teaser() {
      room();
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([-2.0, 1.7, 5.2], [0.3, 0.9, -0.7], [-1.4, 1.5, 4.6], [0.3, 0.9, -0.7]);
      card('4 GRÜNDE', Wt('vier'), { x: 0.5, y: 0.25, until: Wt('Einen') - 0.2 });
      card('1 KOMMT ERST AM SCHLUSS', Wt('Einen'), { x: 0.5, y: 0.2, size: 64, color: WHITE, box: true, until: Wt('Zahl') - 0.4 });
      card('?? %', Wt('Zahl'), { x: 0.5, y: 0.25, size: 200, color: RED });
    },
    titel() {
      room({ tvGain: 0.8 });
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([0.4, 1.6, 6.0], [-0.2, 0.9, -0.5], [0.2, 1.55, 5.7], [-0.2, 0.9, -0.5]);
    },
    tag() {
      stage('#CFE3C0', '#BFDCF5');
      const tS = Wt('Studien'), tT = Wt('Tagsüber'), tA = Wt('Anruf'), tN = Wt('Nachricht'), tR = Wt('ruft');
      const sad = win(cur.lt, tS, tT, 0.5);
      act(0, { pos: [0, 0, 0], yaw: 8, mix: [['Idle', cur.t, 1 - sad, true], ['Wiegen', cur.t, sad, true]], eyes: blink(cur.t) });
      cam([0.9, 1.5, 5.6], [0.75, 1.3, 0], [0.8, 1.45, 5.0], [0.75, 1.25, 0]);
      const h = bonePos(0, 'head');
      const gone = cur.lt > tA ? 0 : 1, kk = ease(cur.lt / 0.8) * gone;         // Gedankenblase: der Kopf ist woanders
      blase(0, V(h.x + 0.28, h.y + 0.3, h.z), 0.22 * kk); blase(1, V(h.x + 0.46, h.y + 0.5, h.z), 0.34 * kk);
      blase(2, V(h.x + 0.95 + 0.06 * Math.sin(cur.t), h.y + 0.78 + 0.05 * Math.sin(cur.t * 1.3), h.z), 1.6 * kk);
      if (kk > 0.6) label('in Gedanken woanders', V(h.x + 0.95, h.y + 0.78, h.z + 0.3), 0.9, { size: 28 });
      card('47 %', Wt('47'), { x: 0.74, y: 0.32, size: 230, until: tS - 0.2 });
      card('DER WACHEN ZEIT', Wt('47') + 0.4, { x: 0.74, y: 0.5, size: 50, color: WHITE, box: true, until: tS - 0.2 });
      card('MACHT UNGLÜCKLICHER', Wt('unglücklicher') - 0.3, { x: 0.74, y: 0.36, size: 80, color: RED, until: tT - 0.2 });
      if (cur.lt > tA) { const sh = Math.sin(cur.t * 40) * 0.02 * clamp(1 - (cur.lt - tA) / 1.2);
        prop('Handy', V(-0.62 + sh, 1.3, 0.35), { rz: 8 + sh * 300, scale: 1.5 * ease((cur.lt - tA) * 5) });
        label('RING RING', V(-0.62, 1.72, 0.35), tA, { until: tN - 0.1 }); label('PING!', V(-0.62, 1.72, 0.35), tN, { until: tN + 1.4, color: YELLOW }); }
      if (cur.lt > tR - 0.3) { act(1, { pos: [2.5, 0, -0.2], yaw: -60, clip: 'Winken', color: '#FFC9A8', scale: ease((cur.lt - tR + 0.3) * 4) + 0.001 });
        label('HEY!', bonePos(1, 'head').add(V(-0.1, 0.55, 0)), tR, { size: 40, color: YELLOW }); }
    },
    nacht_wach() {
      const tC = Wt('Es') - 0.15, tE = Wt('Kopf') - 0.1, tG = Wt('Gedankenkarussell') - 0.2;
      room({ tv: 'off', clock: '1:14', moon: 0.75 });
      act(0, { ...LIE, clip: 'LiegenWach', eyes: blink(cur.t) });
      if (cur.lt > tC && cur.lt < tE) cam([-1.95, 0.9, 2.05], [-2.3, 0.62, 0.9], [-1.9, 0.86, 1.85], [-2.3, 0.62, 0.9], 32, (cur.lt - tC) / (tE - tC));
      else cam([-0.3, 1.9, 5.2], [-1.0, 1.15, -0.35], [-0.6, 1.8, 4.6], [-1.0, 1.15, -0.35]);
      if (cur.lt > tG && !(cur.lt > tC && cur.lt < tE)) for (let i = 0; i < 8; i++) {
        const a = cur.t * 1.25 + i * Math.PI / 4;
        blase(i, V(-1.15 + 0.95 * Math.cos(a), 1.95 + 0.12 * Math.sin(a * 2 + i), -0.35 + 0.5 * Math.sin(a)), 0.6 * ease((cur.lt - tG) * 2.5 - i * 0.12));
      }
      card('1:14 UHR', tC + 0.5, { x: 0.68, y: 0.3, size: 170, color: RED, until: tE });
    },
    gelaender() {
      stage('#0b0e1c', '#04050b', true); show('Prop_Gelaender'); PROPS.Gelaender.position.set(0, 0, 0);
      const x = -3.4 + 0.62 * cur.lt;
      act(0, { pos: [x, 0, 0], yaw: 90, clip: 'GehenArmVor', t: cur.lt * 0.6, eyes: blink(cur.t) });
      drawTV('show', cur.t);
      screen2.visible = true; screen2.position.set(5.6, 1.25, 0); screen2.rotation.y = -90 * DEG; screen2.scale.setScalar(1.4);
      const fl = 0.8 + 0.2 * noise(cur.t * 9);
      on(spot, 90 * fl, tvCol, V(5.4, 1.4, 0)); spot.angle = 0.8; spot.target.position.set(-4, 0.6, 0);
      on(glow, 5 * fl, tvCol, V(4.8, 1.3, 0.2));
      cam([x + 1.4, 1.6, 6.2], [x + 1.2, 1.3, 0], [x + 1.4, 1.5, 5.4], [x + 1.2, 1.3, 0]);
      card('WIE EIN GELÄNDER IM DUNKELN', Wt('Geländer') - 0.3, { x: 0.5, y: 0.17, size: 84 });
    },
    waechter() {
      const tH = Wt('Hälfte') - 0.2, tW = tH + 0.4;
      room({ tv: 'off', koffer: true, moon: 0.75, clock: '3:02' });
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([-0.3, 1.6, 4.4], [-1.0, 0.85, -0.3], [-0.7, 1.4, 3.6], [-1.1, 0.85, -0.3]);
      card('ERSTE NACHT · FREMDER ORT', 0.3, { x: 0.7, y: 0.2, size: 52, color: WHITE, box: true, until: tH });
      if (cur.lt > tW) {
        const s = 0.3 * ease((cur.lt - tW) * 3), ph = (cur.lt - tW) * 0.55, x = -0.75 + 0.42 * Math.sin(ph), dir = Math.cos(ph) > 0 ? 90 : -90;
        act(1, { pos: [x, 0.735, 0.1], yaw: dir, scale: s + 0.001, clip: 'GehenArmVor', t: cur.lt * 0.9, color: '#FFE9B0' });
        const hp = bonePos(1, 'handR'); prop('Laterne', hp, { scale: s });
        prop('Hut', bonePos(1, 'head').add(V(0, 0.27 * s, 0)), { scale: s });
        on(warm, 1.6, '#ffcf70', hp.clone().add(V(0, -0.02, 0.1))); warm.distance = 4;
      }
      if (cur.lt > tH) {                         // Gehirn: eine Haelfte schlaeft, eine wacht
        const k = ease((cur.lt - tH) / 0.4), p = proj(bonePos(0, 'head').add(V(0, 0.75, 0)));
        drawFn((g) => {
          g.globalAlpha = k; g.translate(p.x, p.y); g.scale(k, k);
          g.fillStyle = 'rgba(10,12,24,0.88)'; g.beginPath(); g.roundRect(-190, -130, 380, 250, 24); g.fill();
          g.fillStyle = '#5b6488'; g.beginPath(); g.arc(-6, -20, 78, Math.PI / 2, Math.PI * 1.5); g.fill();
          g.fillStyle = YELLOW; g.shadowColor = YELLOW; g.shadowBlur = 20 + 14 * Math.sin(cur.t * 5); g.beginPath(); g.arc(6, -20, 78, -Math.PI / 2, Math.PI / 2); g.fill(); g.shadowBlur = 0;
          g.fillStyle = '#fff'; g.font = '800 26px Inter'; g.textAlign = 'center'; g.fillText('schläft', -95, 98); g.fillStyle = YELLOW; g.fillText('wacht', 95, 98);
        });
      }
    },
    geraeusch() {
      const tK = Wt('Knacken'), tB = Wt('gleichmäßiges') - 0.2, tK2 = Wt('Knacken', 1);
      const up = cur.lt > tK && cur.lt < tB;
      room({ tv: cur.lt > tB ? 'show' : 'off', moon: 0.75, clock: '2:41' });
      const back = ease((cur.lt - tB) / 0.6);
      act(0, { ...LIE, mix: up ? [['Aufschrecken', cur.lt - tK, 1, false]] : cur.lt >= tB ? [['Aufschrecken', 2, 1 - back, false], ['Liegen', cur.t, back + 0.001, true]] : [['Liegen', cur.t, 1, true]], eyes: up || (cur.lt >= tB && back < 0.9) ? 1 : 0.1 });
      cam([0.2, 1.7, 5.8], [-0.4, 0.95, -0.5], [0.0, 1.6, 5.2], [-0.4, 0.95, -0.5]);
      if (up) label('!', bonePos(0, 'head').add(V(0, 0.5, 0)), tK, { size: 80, color: RED, until: tK + 1.2 });
      const lt = cur.lt;
      drawFn((g) => {
        const X = 1120, Y = 130, Wd = 700, Hd = 300; panel(g, X, Y, Wd, Hd, 'GERÄUSCH IM RAUM');
        const mid = Y + 190, span = 5.0, band = 46 * ease((lt - tB) / 0.8);
        g.beginPath(); g.strokeStyle = lt > tB ? '#7fb0ff' : '#fff'; g.lineWidth = 4; g.lineJoin = 'round';
        for (let i = 0; i <= 330; i++) {
          const tt = lt - span + (i / 330) * span; let y = 2 * noise(tt * 30);
          if (tt > tB) y += band * noise(tt * 55) * ease((tt - tB) / 0.8);
          for (const tk of [tK, tK2]) { const dd = tt - tk; if (dd > 0 && dd < 0.12) y -= 105 * Math.sin((dd / 0.12) * Math.PI) * (i % 2 ? 1 : -0.6); }
          const px = X + 30 + (i / 330) * (Wd - 60); if (i) g.lineTo(px, mid + y); else g.moveTo(px, mid + y);
        }
        g.stroke();
        g.font = '800 26px Inter'; g.textAlign = 'right';
        if (lt > tK && lt < tB) { g.fillStyle = RED; g.fillText('KNACK!  → wach', X + Wd - 26, Y + 46); }
        if (lt > tK2) { g.fillStyle = '#7fb0ff'; g.fillText('geht unter', X + Wd - 26, Y + 46); }
      });
    },
    kind() {
      const tQ = Wt('wurde') - 0.5, loud = cur.lt < tQ;
      room({ tv: 'off', moon: 0.7, clock: '21:30' });
      node('Sz_Tuer').rotation.y = -72 * DEG;
      if (loud) { on(spot, 150 * (0.92 + 0.08 * noise(cur.t * 6)), '#ffc880', V(4.6, 1.9, 0.75)); spot.angle = 0.6; spot.target.position.set(0, 0.2, 0.6); }
      const kpos = [-0.83, 0.57, -0.35];
      act(0, { pos: kpos, yaw: 90, lie: true, scale: 0.62, mix: loud ? [['Liegen', cur.t, 1, true]] : [['Aufschrecken', cur.lt - tQ - 0.3, 1, false]], eyes: loud ? 0.1 : 1 });
      if (loud) {
        act(1, { pos: [3.25, 0, 0.55], yaw: 20, clip: 'Streiten', color: '#C9B8A8' });
        act(2, { pos: [3.75, 0, 1.05], yaw: 200, clip: 'Streiten', t: cur.t + 0.7, color: '#A8B8C9' });
        label('BLA BLA', V(2.5, 2.3, 0.8), 0.4, { size: 34, until: tQ }); label('LAUT!', V(2.3, 1.8, 1.1), 1.4, { size: 34, color: YELLOW, until: tQ });
      } else label('…', V(2.5, 2.2, 0.8), tQ, { size: 60 });
      cam([-1.6, 1.9, 6.0], [0.5, 0.95, 0.0], [-1.3, 1.8, 5.5], [0.5, 0.95, 0.0]);
      card('STILLE = WARNSIGNAL', Wt('Warnsignal') - 0.4, { x: 0.4, y: 0.16, size: 90, color: RED, until: tQ });
    },
    lagerfeuer() {
      stage('#1c2630', '#060a18', true); hemi.intensity = 0.35; key.intensity = 0.25;
      prop('Feuer', V(0, 0, 0));
      for (let i = 0; i < 4; i++) node('Flamme_Anker' + i).scale.set(1, 1 + 0.25 * noise(cur.t * 7 + i * 9), 1);
      on(warm, 13 * (0.85 + 0.15 * noise(cur.t * 8)), '#ff9a40', V(0, 0.7, 0)); warm.distance = 14;
      [150, 215, 300, 20].forEach((deg, i) => { const th = deg * DEG, dx = -Math.sin(th), dz = -Math.cos(th);
        act(i, { pos: [dx * 0.95, 0.08, dz * 0.95], yaw: deg, lie: true, clip: 'Liegen', t: cur.t + i * 0.9, eyes: 0.1, color: ['#F2F2F6', '#E0D0C0', '#C8D4E8', '#E8D8D0'][i], scale: i === 3 ? 0.7 : 1 }); });
      const th = 75 * DEG;                     // der Wache sitzt am Feuer
      act(4, { pos: [Math.sin(th) * 2.3, 0.03, Math.cos(th) * 2.3], yaw: 255, clip: 'SitzenBett', eyes: blink(cur.t), color: '#FFE9B0' });
      label('WACH', bonePos(4, 'head').add(V(0, 0.45, 0)), Wt('Einer'), { color: YELLOW });
      const a = -0.25 + 0.3 * cur.k;
      cam([7.6 * Math.sin(a), 3.4, 7.6 * Math.cos(a)], [0, 0.35, 0], [7.0 * Math.sin(a), 3.0, 7.0 * Math.cos(a)], [0, 0.35, 0]);
    },
    stimmen() {
      room({ tv: 'faces' });
      act(0, { ...SITBED, clip: 'SitzenBett', eyes: blink(cur.t) }); remote(0);
      cam([-1.7, 1.6, 4.8], [0.2, 0.95, -0.7], [-1.4, 1.5, 4.3], [0.2, 0.95, -0.7]);
      const from = TV_POS.clone().addScaledVector(TV_N, 0.3), to = V(-1.5, 1.7, -0.3);
      for (let i = 0; i < 3; i++) { const u = ((cur.t * 0.28 + i / 3) % 1); blase(i, from.clone().lerp(to, u).add(V(0, 0.45 * Math.sin(u * Math.PI), 0)), 0.5 * Math.sin(u * Math.PI)); }
      card('PARASOZIALE BEZIEHUNG', Wt('parasoziale') - 0.2, { x: 0.5, y: 0.2, size: 84, until: Wt('Aber') - 0.2 });
      card('FÜHLT SICH AN WIE GESELLSCHAFT', Wt('Aber'), { x: 0.5, y: 0.2, size: 64, color: WHITE, box: true });
    },
    startdatum() {
      const tA = Wt('Abend') - 0.3, up = ease((cur.lt - tA - 0.5) / 0.8);
      room({ tv: cur.lt > tA + 0.4 ? 'show' : 'off', decke: 0.45, moon: 0.7, clock: '23:48', tvGain: ease((cur.lt - tA - 0.4) / 0.6) });
      act(0, { ...EDGE, mix: [['SitzenGruebeln', cur.t, 1 - up + 0.001, true], ['Sitzen', cur.t, up, true]], eyes: up > 0.5 ? 1 : 0.1 });
      cam([-0.2, 1.5, 5.0], [-0.9, 0.9, 0], [-0.5, 1.4, 4.4], [-0.9, 0.9, 0]);
      const seq = [['ERSTE EIGENE WOHNUNG', Wt('Wohnung') - 0.6], ['TRENNUNG', Wt('Trennung') - 0.3], ['TODESFALL', Wt('Todesfall') - 0.3], ['', tA]];
      seq.forEach(([txt, at], i) => { if (txt) card(txt, at, { x: 0.66, y: 0.26, size: 92, until: seq[i + 1][1] }); });
      card('STARTDATUM', Wt('Startdatum') - 0.3, { x: 0.66, y: 0.12, size: 46, color: WHITE, box: true, until: tA });
    },
    serie() {
      const tL = Wt('Lachkonserve') - 0.4;
      room({ tv: 'serie', tvX: { haha: cur.lt > tL } });
      act(0, { ...SITBED, clip: 'SitzenBett', eyes: blink(cur.t) });
      cam([-0.1, 1.12, 1.9], [1.35, 1.02, -1.3], [0.2, 1.08, 1.35], [1.35, 1.02, -1.3], 30);
      card('NICHTS KANN DICH ÜBERRASCHEN', Wt('Nichts') - 0.2, { x: 0.5, y: 0.12, size: 64, color: WHITE, box: true, until: Wt('Genau') });
      card('GUTE-NACHT-GESCHICHTE', Wt('Gute-Nacht') - 0.2, { x: 0.5, y: 0.12, size: 84 });
    },
    faeden() {
      stage('#E4E9F2', '#EEF2F8');
      const a = act(0, { pos: [0, 0, 0], yaw: 0, clip: 'Festhalten', eyes: blink(cur.t) });
      cam([0.2, 1.9, 9.0], [0, 1.75, 0], [0.1, 1.85, 8.2], [0, 1.75, 0]);
      const hl = bonePos(0, 'handL').add(V(0, 0.08, 0)), hr = bonePos(0, 'handR').add(V(0, 0.08, 0));
      const P = [[-1.0, 2.75, 0], [0.1, 3.1, -0.1], [1.05, 2.7, 0.05]].map(([x, y, z], i) => V(x + 0.08 * Math.sin(cur.t * 1.3 + i * 2), y + 0.09 * Math.sin(cur.t * 1.9 + i), z));
      ['Kiste_1', 'Kiste_2', 'Kiste_3'].forEach((n, i) => prop(n, P[i], { rz: 8 * Math.sin(cur.t + i * 2), yaw: 20 * i, scale: 1.25 }));
      strings([[hr, P[0].clone().add(V(0, -0.2, 0))], [hl, P[1].clone().add(V(0, -0.2, 0))], [hl, P[2].clone().add(V(0, -0.2, 0))]]);
      ['ARBEIT', 'TERMINE', 'SORGEN'].forEach((s, i) => label(s, P[i].clone().add(V(0, 0.42, 0)), 0.4 + i * 0.35));
      card('ALLES IM GRIFF', Wt('Griff') - 0.5, { x: 0.8, y: 0.5, size: 84 });
    },
    loslassen() {
      const tI = Wt('irgendwann') - 0.2, go = clamp((cur.lt - tI) / 3.2), sl = ease((cur.lt - tI) / 1.2);
      room();
      act(0, { ...LIE, mix: [['LiegenWach', cur.t, 1 - sl + 0.001, true], ['Liegen', cur.t, sl, true]], eyes: sl > 0.6 ? 0.1 : sl > 0.3 ? 0.45 : blink(cur.t) });
      cam([0.5, 1.9, 6.4], [-0.5, 1.25, -0.4], [0.2, 1.8, 5.8], [-0.5, 1.25, -0.4]);
      const hand = bonePos(0, 'handR');
      const P = [[-1.55, 1.75, -0.3], [-1.05, 2.05, -0.4], [-0.5, 1.8, -0.3]].map(([x, y, z], i) => V(x + 0.05 * Math.sin(cur.t * 1.3 + i * 2) + go * (i - 1) * 0.5, y + 0.06 * Math.sin(cur.t * 1.9 + i) + go * go * (2.4 + i * 0.4), z));
      ['Kiste_1', 'Kiste_2', 'Kiste_3'].forEach((n, i) => prop(n, P[i], { rz: 8 * Math.sin(cur.t + i * 2) + go * 60 * (i - 1), yaw: 20 * i, scale: 0.9 }));
      strings(P.map((p) => [go > 0 ? p.clone().add(V(0.05, -0.75, 0)) : hand, p.clone().add(V(0, -0.15, 0))]));
      card('ES PASSIERT EINFACH NEBENBEI', Wt('nebenbei') - 0.9, { x: 0.5, y: 0.14, size: 70 });
    },
    revenge() {
      room({ clock: '0:47' });
      act(0, { ...SITBED, clip: 'SitzenBett', eyes: blink(cur.t) }); remote(0);
      cam([-0.6, 1.6, 5.2], [-0.4, 0.95, -0.5], [-0.9, 1.5, 4.6], [-0.4, 0.95, -0.5]);
      const m = 23 * 60 + 4 + Math.floor(153 * cur.k), hh = Math.floor(m / 60) % 24, mm = m % 60;
      card(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 0.2, { x: 0.83, y: 0.2, size: 110, color: RED, box: true });
      card('REVENGE BEDTIME PROCRASTINATION', Wt('Revenge') - 0.2, { x: 0.42, y: 0.2, size: 66, until: Wt('Der') - 0.2 });
      card('EIN STÜCK EIGENE ZEIT', Wt('Stück') - 0.3, { x: 0.42, y: 0.2, size: 80, until: Wt('Auch') - 0.2 });
      card('BEZAHLT WIRD MORGEN', Wt('Auch'), { x: 0.42, y: 0.2, size: 70, color: WHITE, box: true });
    },
    melatonin() {
      const t0 = Wt('Melatonin') - 0.2, t1 = Wt('drücken') + 0.2;
      room({ lamp: 1, tv: 'show', tvGain: 0.7 });
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([-0.4, 1.6, 5.4], [-0.9, 0.95, -0.2], [-0.7, 1.5, 4.9], [-0.9, 0.95, -0.2]);
      const v = lerp(100, 45, ease((cur.lt - t0) / (t1 - t0))), k = ease(cur.lt / 0.5);
      drawFn((g) => {
        const X = 1180, Y = 120, Wd = 620, Hd = 470; g.globalAlpha = k; panel(g, X, Y, Wd, Hd, 'MELATONIN');
        const base = Y + Hd - 80;
        [['DUNKEL', 100, '#7f95e8'], ['RAUMLICHT', v, YELLOW]].forEach(([n, val, c], i) => {
          const bx = X + 110 + i * 250, bh = 2.5 * val;
          g.fillStyle = c; g.beginPath(); g.roundRect(bx, base - bh, 150, bh, 10); g.fill();
          g.fillStyle = '#fff'; g.font = '800 24px Inter'; g.textAlign = 'center'; g.fillText(n, bx + 75, base + 40);
          g.font = '56px Anton'; g.fillText(`${Math.round(val)} %`, bx + 75, base - bh - 16);
        });
      });
    },
    waage() {
      stage('#E6EBF3', '#EEF2F8');
      prop('Waage', V(0, 0, 0), { yaw: 15 });
      act(0, { pos: [0, 0.06, 0], yaw: 15, clip: 'Wiegen', eyes: blink(cur.t) });
      cam([-1.6, 1.5, 6.6], [-1.1, 1.0, 0], [-1.4, 1.4, 5.8], [-1.1, 1.0, 0]);
      const tZ = Wt('Wichtig') - 0.2;
      card('43.722 FRAUEN', Wt('vierzigtausend') - 0.2, { x: 0.33, y: 0.2, size: 64, color: WHITE, box: true, until: tZ });
      card('+17 %', Wt('17') - 0.1, { x: 0.33, y: 0.42, size: 250, color: RED, until: tZ });
      card('RISIKO FÜR 5 KG MEHR IN 5 JAHREN', Wt('fünf') - 0.2, { x: 0.33, y: 0.62, size: 44, color: WHITE, box: true, until: tZ });
      card('ZUSAMMENHANG', tZ + 0.3, { x: 0.33, y: 0.3, size: 110 });
      card('KEIN BEWEIS FÜR EINE URSACHE', Wt('Kein') - 0.1, { x: 0.33, y: 0.47, size: 58, color: WHITE, box: true });
    },
    puls() {
      room({ lamp: 1, tv: 'show', tvGain: 0.7 });
      act(0, { ...LIE, clip: 'Liegen', eyes: 0.1 });
      cam([-0.5, 1.6, 5.0], [-0.9, 1.0, -0.2], [-0.8, 1.5, 4.5], [-0.9, 1.0, -0.2]);
      const tP = Wt('Puls') - 0.3, bps = 1.9, ph = (cur.t * bps) % 1, beat = Math.exp(-ph * 9) + 0.5 * Math.exp(-Math.abs(ph - 0.28) * 22);
      if (cur.lt > tP - 1) prop('Herz', bonePos(0, 'chest').add(V(0, 0.55, 0.1)), { scale: 1.5 * ease((cur.lt - tP + 1) * 3) * (1 + 0.22 * beat) });
      const lt = cur.lt, tt0 = cur.t;
      drawFn((g) => {
        const X = 1180, Y = 120, Wd = 620, Hd = 250; panel(g, X, Y, Wd, Hd, 'PULS');
        g.beginPath(); g.strokeStyle = RED; g.lineWidth = 5; g.lineJoin = 'round';
        for (let i = 0; i <= 280; i++) { const q = ((tt0 - 2.6 + (i / 280) * 2.6) * bps) % 1; const y = -90 * Math.exp(-Math.pow((q - 0.1) / 0.025, 2)) + 30 * Math.exp(-Math.pow((q - 0.16) / 0.03, 2)) - 14 * Math.exp(-Math.pow((q - 0.4) / 0.07, 2));
          const px = X + 30 + (i / 280) * (Wd - 60); if (i) g.lineTo(px, Y + 170 + y); else g.moveTo(px, Y + 170 + y); }
        g.stroke();
        if (lt > tP) { g.fillStyle = RED; g.font = '800 28px Inter'; g.textAlign = 'right'; g.fillText('HÖHER ▲', X + Wd - 26, Y + 46); }
      });
      card('ZUCKER WIRD SCHLECHTER VERARBEITET', Wt('Zucker') - 1.2, { x: 0.78, y: 0.42, size: 44, color: WHITE, box: true });
      card('1 NACHT MIT LICHT', Wt('einzige') - 0.2, { x: 0.3, y: 0.16, size: 80, until: tP + 2 });
    },
    autoplay() {
      const tW = Wt('Werbung') - 0.3, tS = Wt('Spitze') - 0.1, tR = Wt('reißen') - 0.25;
      const mode = cur.lt > tW && cur.lt < tW + 1.5 ? 'werbung' : cur.lt > tS ? 'next' : 'show';
      room({ tv: mode, tvGain: mode === 'show' ? 1 : 3.2, tvX: { text: String(Math.max(1, 3 - Math.floor((cur.lt - tS) / 1.0))) } });
      const up = cur.lt > tR;
      act(0, { ...LIE, mix: up ? [['Aufschrecken', cur.lt - tR, 1, false]] : [['Liegen', cur.t, 1, true]], eyes: up ? 1 : 0.1 });
      cam([0.6, 1.7, 6.2], [-0.1, 0.95, -0.5], [0.4, 1.6, 5.6], [-0.1, 0.95, -0.5]);
      card('LAUTE WERBUNG', tW, { x: 0.35, y: 0.18, size: 90, until: tW + 1.6 });
      card('AUTOPLAY', Wt('Autoplay') - 0.1, { x: 0.35, y: 0.18, size: 110, color: RED, until: tR });
      card('RAUS AUS DEM TIEFSCHLAF', tR + 0.1, { x: 0.35, y: 0.18, size: 80, color: RED });
    },
    loesungen() {
      const T4 = [Wt('Erstens'), Wt('Zweitens'), Wt('Drittens'), Wt('Viertens')].map((x) => x - 0.15);
      const ph = cur.lt < T4[1] ? 0 : cur.lt < T4[2] ? 1 : cur.lt < T4[3] ? 2 : 3;
      const rest = Math.max(0, 30 * 60 - Math.floor((cur.lt - T4[0]) * 47)), tx = `${String(Math.floor(rest / 60)).padStart(2, '0')}:${String(rest % 60).padStart(2, '0')}`;
      room({ tv: ['timer', 'audio', 'serie', 'audio'][ph], tvX: { text: tx }, vent: true, tvGain: 0.8, hemi: 1.7, moon: 1.3 });
      if (ph === 3) node('Vent_Rotor').rotation.z = cur.t * 14;
      act(0, { ...SITBED, clip: 'SitzenBett', eyes: blink(cur.t) }); remote(0);
      cam([1.0, 1.7, 6.0], [0.5, 1.05, -0.6], [0.8, 1.6, 5.5], [0.5, 1.05, -0.6]);
      const txt = ['Sleep-Timer: 30–45 Min.', 'Nur Ton, kein Bild', 'Eine Serie, die du kennst', 'Ventilator oder Regen'];
      ui.push({ type: 'list', x: 0.04, y: 0.13, items: txt.map((text, i) => ({ text, k: (cur.lt - T4[i]) / 0.3 })) });
    },
    todo() {
      const t2 = Wt('Papier') - 1.0;
      room({ tv: 'off', lamp: 1.3, decke: 0.45, moon: 0.7, clock: '22:15' });
      act(0, { ...EDGE, clip: 'Schreiben', eyes: blink(cur.t) });
      prop('Block', bonePos(0, 'handL').lerp(bonePos(0, 'handR'), 0.35).add(V(0, -0.04, 0.02)), { rx: 40, yaw: 42 });
      cam([-0.5, 1.5, 4.6], [-1.0, 0.95, 0.1], [-0.8, 1.35, 3.8], [-1.0, 0.9, 0.1]);
      card('TO-DO-LISTE FÜR MORGEN', Wt('Schreib') - 0.2, { x: 0.7, y: 0.2, size: 70, color: WHITE, box: true, until: Wt('neun') - 0.6 });
      card('CA. 9 MIN.', Wt('neun') - 0.3, { x: 0.7, y: 0.26, size: 200, until: t2 });
      card('SCHNELLER EINGESCHLAFEN', Wt('schneller') - 0.2, { x: 0.7, y: 0.46, size: 50, color: WHITE, box: true, until: t2 });
      if (cur.lt > t2) { const h = bonePos(0, 'head'), dst = bonePos(0, 'handL');
        for (let i = 0; i < 5; i++) { const u = clamp((cur.lt - t2 - i * 0.45) / 1.3); if (u <= 0 || u >= 1) continue;
          blase(i, V(h.x + 0.5 * Math.cos(i * 1.4), h.y + 0.5, h.z + 0.2).lerp(dst, ease(u)), 0.5 * (1 - u * 0.9)); } }
    },
    haus() { haus(); },
    cta() {
      haus();
      act(0, { pos: [-2.6, 0, 5.2], yaw: 15, clip: 'Winken', eyes: blink(cur.t) }); on(accent, 14, '#ffe0b0', V(-2.2, 2.6, 7.5));
      card('WELCHE SERIE LÄUFT BEI DIR?', 0.15, { x: 0.5, y: 0.2, size: 100 });
      card('▼  SCHREIB SIE IN DIE KOMMENTARE', Wt('Schreib') - 0.2, { x: 0.5, y: 0.36, size: 52, color: WHITE, box: true });
    },
  };
  function shock(pressAt, speed) {             // Labor: Knopf druecken + Stromschlag
    labor();
    const D = 1.2, pT = 0.54;
    let ct, wD;
    if (pressAt == null) { ct = cur.lt * speed; wD = 1; } else { ct = cur.lt - pressAt + pT; wD = win(ct, 0, D, 0.2); ct = clamp(ct, 0, D - 0.01); }
    act(0, { ...CHAIR, mix: [['SitzenDruecken', ct, wD, true], ['Sitzen', cur.t, 1 - wD + 0.001, true]], eyes: 1 });
    const u = (ct % D) / D, zap = u > 0.44 && u < 0.62 ? 1 - (u - 0.44) / 0.18 : 0;
    node('Knopf').position.y = knopfY - (u > 0.36 && u < 0.6 ? 0.022 : 0);
    if (zap > 0 && wD > 0.5) {
      on(accent, 9 * zap, '#fff27a', V(0.0, 1.1, 0.6));
      const c = proj(bonePos(0, 'chest')), seed = Math.floor(cur.t * 30);
      drawFn((g) => { g.strokeStyle = '#FFE94A'; g.lineWidth = 7; g.lineJoin = 'miter'; g.shadowColor = '#fff'; g.shadowBlur = 18;
        for (let b = 0; b < 6; b++) { const a = b * 1.05 + hash(seed + b) * 0.6; g.beginPath(); let r = 95; g.moveTo(c.x + r * Math.cos(a), c.y + r * Math.sin(a));
          for (let s = 0; s < 4; s++) { r += 34; const aa = a + (hash(seed * 7 + b * 13 + s) - 0.5) * 0.5; g.lineTo(c.x + r * Math.cos(aa), c.y + r * Math.sin(aa)); } g.stroke(); } });
    }
    cam([1.9, 1.5, 4.4], [-0.1, 0.95, 0], [1.6, 1.4, 3.8], [-0.1, 0.95, 0]);
  }
  const S33 = timeline.shots.find((s) => s.kind === 'haus'), S34 = timeline.shots.find((s) => s.kind === 'cta');
  function haus() {
    show('Set_Haus'); bg('#05070f');
    hemi.color.set('#4a5a9a'); hemi.groundColor.set('#0c0e18'); hemi.intensity = 0.75;
    on(key, 0.5, '#8fa6e8', V(6, 9, 8)); key.target.position.set(0, 3, 0);
    tvHue(cur.t); tvCol.setHSL(tvHue(cur.t), 0.6, 0.6);
    const fl = 0.75 + 0.25 * noise(cur.t * 9);
    mats.Fenster_TV.emissive.copy(tvCol); mats.Fenster_TV.emissiveIntensity = 2.6 * fl; mats.Fenster_TV.color.copy(tvCol);
    on(glow, 14 * fl, tvCol, wpos('Licht_Fenster').add(V(0, 0, 0.6))); glow.distance = 12;
    on(warm, 16, '#ffcf90', wpos('Licht_Strasse')); warm.distance = 14;
    const k = ease((cur.t - S33.start) / (S34.end - S33.start));
    cam([1.3, 4.8, 7.5], [1.25, 4.8, 0], [0.2, 3.6, 21], [0, 4.0, 0], 32, k);
  }

  // ------------------------------------------------------------------ Frame
  function update(t) {
    const shot = timeline.shots.find((s) => t >= s.start && t < s.end) || timeline.shots[timeline.shots.length - 1];
    cur = { t, shot, lt: t - shot.start, d: shot.end - shot.start, k: clamp((t - shot.start) / (shot.end - shot.start)) };
    ui = [];
    // alles zuruecksetzen
    SETS.forEach((s) => { s.visible = false; });
    Object.values(PROPS).forEach((p) => { p.visible = false; });
    blasen.forEach((b) => { b.visible = false; });
    actors.forEach((a) => { a.G.visible = false; });
    LIGHTS.forEach((l) => { l.visible = false; l.intensity = 0; });
    warm.distance = 12; glow.distance = 9; spot.angle = 1.1;
    lines.visible = false; screen2.visible = false;
    node('Sz_Tuer').rotation.y = 0; node('Knopf').position.y = knopfY; mats.Rot.emissiveIntensity = 0; mats.Rot.emissive.set('#000');
    SHOTS[shot.kind]();
    renderer.render(scene, camera);
    return ui;
  }
  return { update };
}
