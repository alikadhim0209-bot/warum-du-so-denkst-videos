// Baustein 3D-PLASTISCH – allgemeine Three.js-Szene (aus meer01 v2, 14.12.2026). Eine Produktion bindet ihn so ein (web/szene.js):
//   import { starteSzene } from '/look/plastik_szene.js';
//   await starteSzene({ orte: ['villa'], draussen: [], marke: { text: 'Die Psyche', zahl: '22' } });
// Liest ./daten/film.json (aus film_motor.py), ./sprites/meta.json + <key>.png, ./welt/glb/<ort>.glb (+ himmel, auto, verkehr, falls da).
// Enthaelt: Laden der Orte, Welt plastisch (o=welt:plastisch -> look/plastik_welt.js), Sprite-Tafeln UNBELEUCHTET (toneMapped false),
// geknickte Sitztafel (A4), AO ohne Figuren, Markenzeichen (marke_<ort>_<wo>), Lichter lp_*, Auto/Verkehr/Wind/Laub,
// Uebergaenge iris (Kreis oeffnet sich), licht (Lichtblende <= 80 % Weiss), match (weich), wisch (nur auf Wunsch), Split-Screen bis 4 Felder.
// cfg: orte (Liste, Reihenfolge egal), draussen (Liste der Aussen-Orte), marke {text, zahl}, markeArt {ort: {breite, farbe, abgenutzt}},
//      stimmung {ort: {hemi:[himmel, boden, k], sonne:[farbe, k], von:[x,y,z], lampe, aussen:'tag'|'regen'}}, vq2 {ort: 'tag'|'abend'|...},
//      extra (zusaetzliche GLB, Std. ['himmel','auto','verkehr']), gurteAus (Std. true), proBild(w, t, ctx) eigene Bewegungen je Bild.
// Render: node render.mjs <prod> --param "o=q:HIGH;ss:2;v2:alle+kino;welt:plastisch;pst:1" (nur ueber die Render-Warteschlange).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { erstelleBuehne } from 'kern/buehne.js';
import { markenFlaeche } from 'kern/markenzeichen.js';

const STIMMUNG_INNEN = { hemi: [0xf4efe8, 0x524a44, 0.85], sonne: [0xfff2e0, 2.1], von: [-3, 9, 5.5], lampe: 0.8, aussen: 'tag' };
const STIMMUNG_AUSSEN = { hemi: [0xdce8f8, 0x6a6458, 1.05], sonne: [0xfff0d4, 3.0], von: [-4, 6, 7], lampe: 0.0, aussen: 'tag' };

export async function starteSzene(cfg = {}) {
const DRAUSSEN = new Set(cfg.draussen || []);
const PAR = new URLSearchParams(location.search);
const O = Object.fromEntries((PAR.get('o') || '').split(';').filter(Boolean).map((s) => s.split(':')));
const OPT = (k) => PAR.get(k) ?? O[k] ?? null;
const b = erstelleBuehne({ fov: 40, hintergrund: 0x9cc7e8, qualitaet: OPT('q') ?? undefined, vq2: OPT('v2') ?? undefined }); // VQ v2: o=v2:alle+kino
const VQ2_STIMMUNG = Object.fromEntries((cfg.orte || []).map((n) => [n, cfg.vq2?.[n] ?? 'tag']));
const { renderer } = b;
const szene = b.szene;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const W = b.breite, H = b.hoehe;
const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const kam = b.kamera; kam.near = 0.03; kam.far = 9000; kam.updateProjectionMatrix();

const film = await (await fetch(OPT('film') ? './daten/film_' + OPT('film') + '.json' : './daten/film.json')).json();
const SPR = OPT('spr') ?? 'sprites';   // Probe: o=spr:ausgabe/probe_weiss/sp15
const META = await (await fetch(`./${SPR}/meta.json`)).json();

// ------------------------------------------------------------------ Welt laden
const ORTNAMEN = cfg.orte || [];   // Orte liegen nebeneinander in x (z. B. 0, 40, 80 ...), je Einstellung nur der eigene sichtbar
const lader = new GLTFLoader();
const lade = (n) => new Promise((ok, f) => lader.load(`./welt/glb/${n}.glb`, (g) => ok(g.scene), (x) => x, (e) => { console.warn('GLB fehlt', n); ok(null); }));
const G = {};
for (const n of [...ORTNAMEN, ...(cfg.extra ?? ['himmel', 'auto', 'verkehr'])]) G[n] = await lade(n);
const vq = await b.qualitaetLaden();
// Fehlersuche: o=dbg:noao,nodof,nobloom (Paesse abschalten)
if (vq && OPT('dbg')) { const d = OPT('dbg').split(','); if (d.includes('noao') && vq.aoPass) vq.aoPass.enabled = false;
  if (d.includes('nodof') && vq.dofPass) vq.dofPass.enabled = false; if (d.includes('nobloom') && vq.bloomPass) vq.bloomPass.enabled = false; }
if (vq && OPT('ss') === '2') {        // A2 Schaerfe: doppelte Aufloesung intern, sauber verkleinert; Farbversatz x0,15, Korn halb
  vq.P = JSON.parse(JSON.stringify(vq.P)); vq.P.ssaa = 2;
  if (vq.P.post) { vq.P.post.ca *= 0.15; vq.P.post.korn *= 0.5; }
}
const ORTE = ORTNAMEN.filter((n) => G[n]);
const UMGEBUNG = Object.fromEntries(ORTE.map((n) => [n, DRAUSSEN.has(n) ? 'aussen_allgemein' : 'innen_allgemein']));
for (const n of ORTE) { vq?.welt(G[n], { umgebung: UMGEBUNG[n] }); szene.add(G[n]); }
if (G.himmel) szene.add(G.himmel);
// v2: Cabrio + Verkehr (eigene Welt-Gruppen, Sichtbarkeit je Einstellung ueber w.auto / w.verkehr)
for (const n of ['auto', 'verkehr']) if (G[n]) { vq?.welt(G[n], { umgebung: 'aussen_allgemein' }); szene.add(G[n]); G[n].visible = false; }
const holen = (n, wo = szene) => { const o = wo.getObjectByName(n); if (!o) console.warn('fehlt', n); return o; };
szene.updateMatrixWorld(true);

const MAT = {};
szene.traverse((o) => {
  if (!o.isMesh) return;
  const ms = [].concat(o.material);
  ms.forEach((m) => { (MAT[m.name] ??= new Set()).add(m); if (m.userData.e0 === undefined) m.userData.e0 = m.emissiveIntensity ?? 1; });
  const leucht = /licht|himmel|sterne|mond|glas|schirm|anzeige|aussen_|regen_|kegel|led_|lampe$|bild$|_bild|birnen|lichterkette/.test(o.name + ' ' + ms.map((m) => m.name).join(' '));
  o.castShadow = !leucht; o.receiveShadow = !/himmel|sterne|mond|aussen_/.test(o.name);
  for (const m of ms) if (m.transparent) m.depthWrite = false;
});
const leuchte = (name, k) => { for (const m of MAT[name] || []) m.emissiveIntensity = m.userData.e0 * k; };
const ORT_VON = (o) => { while (o && !ORTE.some((n) => G[n] === o)) o = o.parent; return o ? ORTE.find((n) => G[n] === o) : null; };

// Himmel (himmel.glb) nur draussen (Festival: Nacht + Sterne)
const HIM = {};
for (const n of ['himmel_tag', 'himmel_daemmerung', 'himmel_nacht', 'sterne', 'mond', 'sternschnuppe']) {
  const o = G.himmel?.getObjectByName(n); HIM[n] = o; if (!o) continue;
  o.traverse((m) => { if (!m.isMesh) return; const a = m.material;
    m.material = new THREE.MeshBasicMaterial({ map: a.emissiveMap || a.map || null, color: (a.emissiveMap || a.map) ? 0xffffff : a.emissive,
      side: THREE.DoubleSide, fog: false, depthWrite: false, transparent: true });
    m.renderOrder = n === 'himmel_tag' ? -5 : n === 'himmel_daemmerung' ? -4 : n === 'himmel_nacht' ? -3 : -2; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; });
}
if (HIM.sternschnuppe) HIM.sternschnuppe.visible = false;
const setzeOpak = (o, a) => { if (!o) return; o.visible = a > 0.003; o.traverse((m) => { if (m.isMesh) m.material.opacity = a; }); };

// Vorderwaende weg (alle Kameras schauen nach +y), Fensterblicke unbeleuchtet, Regentropfen als bewegte Alpha-Textur,
// Lichtkegel (Festival) additiv, LED-Wand leuchtend
const BASIS = (m0, extra = {}) => new THREE.MeshBasicMaterial({ map: m0.emissiveMap || m0.map || null, color: 0xffffff, fog: false, ...extra });
const AUSSEN = {}, REGEN = {}, KEGEL = [], LED = [];
szene.traverse((o) => {
  if (!o.isMesh && !o.isGroup && !o.isObject3D) return;
  if (/_vorderwand$/.test(o.name)) o.visible = false;
  if (o.isMesh && /^aussen_/.test(o.name)) { o.material = BASIS(o.material, { side: THREE.DoubleSide }); o.castShadow = o.receiveShadow = false; AUSSEN[o.name] = o; }
  if (o.isMesh && /^regen_/.test(o.name)) {
    const m0 = o.material, t = (m0.map || m0.emissiveMap); if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    o.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55, depthWrite: false, fog: false, side: THREE.DoubleSide });
    o.castShadow = o.receiveShadow = false; o.renderOrder = 1; REGEN[o.name] = o;
  }
  if (o.isMesh && /^kegel_/.test(o.name)) {
    o.material = new THREE.MeshBasicMaterial({ color: o.material.emissive?.clone?.() ?? new THREE.Color(1, 1, 1), transparent: true, opacity: 0.1,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    o.castShadow = o.receiveShadow = false; o.renderOrder = 2; o.userData.r0 = o.rotation.clone(); o.userData.c0 = o.material.color.clone(); KEGEL.push(o);
  }
  // Fensterglas: kaum sichtbar (Tag: man sieht klar hinaus; ohne Spiegel-Ueberstrahlung der Umgebungsreflexion)
  if (o.isMesh && /_glas$|_glas_/.test(o.name) && !/glas_klein|trink/.test(o.name)) { o.material = new THREE.MeshBasicMaterial({ color: 0xe4f0f6, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
    o.castShadow = o.receiveShadow = false; }
  if (o.isMesh && /^led_wand/.test(o.name) && !/rahmen/.test(o.name)) { o.material = BASIS(o.material); const t = o.material.map; if (t) t.wrapS = THREE.RepeatWrapping; LED.push(o); }
});

// v2 (Ali 14.12.): ganze Welt im 3D-PLASTISCH-Look (Schalter welt:plastisch), Baustein look/plastik_welt.js
if (O.welt === 'plastisch') { const { plastikWelt } = await import('/look/plastik_welt.js'); console.log('plastik_welt', JSON.stringify(plastikWelt(THREE, szene, { staerke: 1 }))); }

// ------------------------------------------------------------------ Markenzeichen „Die Psyche“ + „22“ (fest in der Welt, nie auf Gesichtern)
// Leer-Objekte marke_<ort>_<wo>[_xp|_xm|_oben] in den Orten; Breite/Farbe hier. akku01: Rahmen in WG-Kueche, Wohnzimmer, Cafe,
// Rahmen links im Buero der Chefin.
const MZ = cfg.marke || { text: 'Die Psyche', zahl: '22' };
const MARKE_ART = cfg.markeArt || {};
const MARKEN = [];
szene.traverse((o) => { if (/^marke_/.test(o.name)) MARKEN.push({ leer: o }); });
for (const M of MARKEN) {
  const o = M.leer, teile = o.name.split('_'), ort = teile[1], art = MARKE_ART[ort] || { breite: 0.4, farbe: '#2a2a30', abgenutzt: 0.0 };
  const m = markenFlaeche(art.breite, { stil: 'druck', farbe: art.farbe, abgenutzt: art.abgenutzt, ...MZ });
  const p = o.getWorldPosition(new THREE.Vector3());
  const nrm = o.name.endsWith('_xp') ? B(1, 0, 0) : o.name.endsWith('_xm') ? B(-1, 0, 0) : o.name.endsWith('_oben') ? B(0, 0, 1) : B(0, -1, 0);
  m.position.copy(p); m.lookAt(p.clone().add(nrm));
  m.name = 'markenzeichen_' + o.name; m.traverse((x) => { x.userData.vqFigur = true; });
  G[ort] ? G[ort].attach(m) : szene.add(m); m.updateMatrixWorld(true);
  M.obj = m; M.name = o.name; M.box = new THREE.Box3().setFromObject(m).expandByScalar(0.3);
}
if (OPT('mz') === 'aus') for (const M of MARKEN) if (M.obj) M.obj.visible = false;

// ------------------------------------------------------------------ Licht
const hemi = new THREE.HemisphereLight(0xdde8ff, 0x4a4030, 1); szene.add(hemi);
const sonne = new THREE.DirectionalLight(0xfff2dd, 2); sonne.castShadow = true; sonne.shadow.mapSize.set(4096, 4096);
const sc = sonne.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 400;
sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.03; sonne.shadow.radius = 4;
szene.add(sonne, sonne.target);
// Punktlichter aus den Leer-Objekten (je Ort), feste Zahl NL im Szenengraph (keine Shader-Neuuebersetzung beim Ortswechsel)
const LP = {}; for (const n of ORTE) LP[n] = [];
szene.traverse((o) => {
  const m = /^lp_([0-9a-f]{6})_s(\d+)_r(\d+)_(\w+)$/.exec(o.name); if (!m) return;
  const ort = ORT_VON(o); if (!ort) return;
  LP[ort].push({ farbe: new THREE.Color('#' + m[1]), s: Number(m[2]) / 10, r: Number(m[3]), pos: o.getWorldPosition(new THREE.Vector3()), name: m[4] });
});
const NL = Math.max(4, ...ORTE.map((n) => LP[n].length));
const PUNKT = Array.from({ length: NL }, () => { const l = new THREE.PointLight(0xffffff, 0, 5, 2); szene.add(l); return l; });

szene.fog = new THREE.Fog(0x9cc7e8, 150, 2200);
const C = (h) => new THREE.Color(h);

// ------------------------------------------------------------------ Boden (gr=1: Fuss auf den Boden)
const BODEN = []; szene.traverse((o) => { if (/^boden_/.test(o.name)) BODEN.push(o); });
const ray = new THREE.Raycaster(); const RUNTER = new THREE.Vector3(0, -1, 0);
const BOD_CACHE = new Map();
function bodenZ(x, y) {
  const k = `${Math.round(x * 50)}_${Math.round(y * 50)}`;
  if (BOD_CACHE.has(k)) return BOD_CACHE.get(k);
  ray.set(new THREE.Vector3(x, 200, -y), RUNTER); ray.far = 400;
  const h = ray.intersectObjects(BODEN, true);
  const z = h.length ? h[0].point.y : 0;
  BOD_CACHE.set(k, z); return z;
}

// ------------------------------------------------------------------ Sprite-Ebenen (+ geknickte Sitztafel)
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const ebGeo = new THREE.PlaneGeometry(1, 1);
const UM_PAD = 0.12;
function knickGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(30), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(20), 2));
  const idx = []; for (let r = 0; r < 4; r++) { const a = r * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  g.setIndex(idx); return g;
}
// Figuren leicht aufhellen wie meer01 v4 (Ali 15.12.): Param fh (Vorlage 0.2), nur Figuren; ohne fh unveraendert
const FH = parseFloat(OPT('fh') ?? '0') || 0;
const hellPatch = (sh) => { if (!FH) return; sh.uniforms.uFH = { value: FH };
  sh.fragmentShader = 'uniform float uFH;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 c = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c += uFH * smoothstep(0.14, 0.42, l) * (1.0 - c);
    diffuseColor.rgb = pow(c, vec3(2.2)); }`); };
function neueEbene() {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false, fog: false });
  mat.userData.vor = { value: 0.0 };
  const vorPatch = (sh, u) => { sh.uniforms.uVor = u; sh.vertexShader = 'uniform float uVor;\n' + sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n  mvPosition.xyz *= max(0.05, 1.0 - uVor / length(mvPosition.xyz));\n  gl_Position = projectionMatrix * mvPosition;'); };
  mat.onBeforeCompile = (sh) => { vorPatch(sh, mat.userData.vor); hellPatch(sh); };
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const me = new THREE.Mesh(ebGeo, mat); me.renderOrder = 3; me.userData.vqFigur = true; g.userData.vqFigur = true; g.add(me);
  const umMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: null }, um: { value: 0 }, px: { value: new THREE.Vector2(0.004, 0.004) }, pad: { value: UM_PAD }, uVor: mat.userData.vor },
    vertexShader: `uniform float uVor; varying vec2 vUv; void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      mvPosition.xyz *= max(0.05, 1.0 - (uVor + 0.02) / length(mvPosition.xyz)); gl_Position = projectionMatrix * mvPosition; }`,
    fragmentShader: `uniform sampler2D map; uniform float um; uniform vec2 px; uniform float pad; varying vec2 vUv;
      float al(vec2 u){ if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) return 0.0; return texture2D(map, u).a; }
      void main(){ vec2 u = (vUv - 0.5) * (1.0 + 2.0 * pad) + 0.5; float a = 0.0;
        for (int i = 0; i < 16; i++) { float w = float(i) * 0.3927; a = max(a, al(u + vec2(cos(w), sin(w)) * px * 9.0)); a = max(a, al(u + vec2(cos(w), sin(w)) * px * 4.5)); }
        float innen = al(u); float m = a * (1.0 - smoothstep(0.2, 0.6, innen)) * um; if (m < 0.02) discard;
        gl_FragColor = vec4(1.0, 0.08, 0.06, m); }` });
  const umMe = new THREE.Mesh(ebGeo, umMat); umMe.renderOrder = 2; umMe.visible = false; umMe.userData.vqFigur = true; g.add(umMe);
  szene.add(g);
  // Sitztafel: eigene Geometrie in Weltkoordinaten, gleiche Textur
  const knMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false, fog: false });
  knMat.onBeforeCompile = hellPatch;
  const kn = new THREE.Mesh(knickGeo(), knMat); kn.renderOrder = 3; kn.frustumCulled = false; kn.userData.vqFigur = true; kn.visible = false; szene.add(kn);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  blob.rotation.x = -Math.PI / 2; blob.userData.vqFigur = true; szene.add(blob);
  g.visible = false; blob.visible = false;
  return { g, me, mat, umMe, umMat, blob, kn, knMat };
}
const POOL = [];
const CACHE = new Map();
async function textur(key) {
  if (CACHE.has(key)) { const t = CACHE.get(key); CACHE.delete(key); CACHE.set(key, t); return t; }
  const r = await fetch(`./${SPR}/${key}.png`); if (!r.ok) { console.warn('Sprite fehlt', key); return null; }
  const img = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.needsUpdate = true;
  CACHE.set(key, t);
  if (CACHE.size > 700) { const [k0, t0] = CACHE.entries().next().value; t0.dispose(); CACHE.delete(k0); }
  return t;
}
function setzeEbene(E, key, pos, kamPos, f) {
  const m = META[key]; if (!m) { E.g.visible = false; return; }
  const [x0, y0, x1, y1] = m.box, [fx, fy] = m.fuss, pxm = m.pxm, s = f.sk ?? 1;
  const sx = (x1 - x0) / pxm * (f.sp ? -1 : 1), sy = (y1 - y0) / pxm;
  E.me.scale.set(sx, sy, 1);
  E.me.position.set(((x0 + x1) / 2 - fx) / pxm * (f.sp ? -1 : 1), (fy - (y0 + y1) / 2) / pxm, 0);
  E.g.position.copy(pos); E.g.scale.setScalar(s);
  E.g.rotation.set(0, Math.atan2(kamPos.x - pos.x, kamPos.z - pos.z), f.rz || 0);
  E.mat.color.setScalar(f.h ?? 1); E.mat.userData.vor.value = f.vor ?? 0.1;
  E.umMe.visible = (f.um || 0) > 0.01;
  if (E.umMe.visible) { E.umMe.scale.set(sx * (1 + 2 * UM_PAD), sy * (1 + 2 * UM_PAD), 1); E.umMe.position.copy(E.me.position);
    E.umMat.uniforms.map.value = E.mat.map; E.umMat.uniforms.um.value = f.um; E.umMat.uniforms.px.value.set(1 / (x1 - x0), 1 / (y1 - y0)); }
  E.g.visible = true;
}
// Geknickte Sitztafel (A4, Ali 12.12. rost01 v3): Unterschenkel senkrecht vor der Sitzkante, Oberschenkel waagrecht auf dem Sitz,
// Rumpf senkrecht vor der Lehne. f.kn = {d: Rumpf hinter den Fuessen (m, Welt +y), kz, hz (Welthoehen Knie/Huefte), ki, hi (Bildhoehen)}
function setzeKnick(E, key, f, kamPos) {
  const m = META[key]; if (!m) { E.kn.visible = false; return; }
  const [x0, y0, x1, y1] = m.box, [fx, fy] = m.fuss, pxm = m.pxm, kn = f.kn;
  const dx = kamPos.x - f.x, dy = -kamPos.z - f.y, L = Math.hypot(dx, dy) || 1, rx = -dy / L, ry = dx / L;
  const xl = (x0 - fx) / pxm * (f.sp ? -1 : 1), xr = (x1 - fx) / pxm * (f.sp ? -1 : 1);
  const hb = (fy - y1) / pxm, ht = (fy - y0) / pxm;
  const Z = [[Math.min(hb, -0.001), 0, Math.min(hb, -0.001)], [0, 0, 0], [kn.ki, 0, kn.kz], [kn.hi, kn.d, kn.hz], [ht, kn.d, kn.hz + (ht - kn.hi)]];
  const P = E.kn.geometry.attributes.position.array, U = E.kn.geometry.attributes.uv.array;
  Z.forEach(([h, d, z], r) => {
    for (let c = 0; c < 2; c++) { const xs = c ? xr : xl, k = r * 2 + c;
      const wx = f.x + rx * xs, wy = f.y + ry * xs + d;
      P[k * 3] = wx; P[k * 3 + 1] = (f.zz || 0) + z; P[k * 3 + 2] = -wy;
      U[k * 2] = c; U[k * 2 + 1] = Math.max(0, Math.min(1, ((fy - h * pxm) - y1) / (y0 - y1))); }
  });
  E.kn.geometry.attributes.position.needsUpdate = true; E.kn.geometry.attributes.uv.needsUpdate = true;
  // v2: Sitztafel auf dem Bett lag in der Matratzenflaeche (Z-Fighting = Flimmern an der Huefte) -> Tiefen-Versatz zur Kamera
  const po = !!kn.po; if (E.knMat.polygonOffset !== po) { E.knMat.polygonOffset = po; E.knMat.polygonOffsetFactor = -6; E.knMat.polygonOffsetUnits = -40; E.knMat.needsUpdate = true; }
  E.knMat.color.setScalar(f.h ?? 1); E.kn.visible = true;
}

let aoGepatcht = false;
function aoOhneEbenen() {
  if (aoGepatcht || !vq || !vq.composer) return;
  aoGepatcht = true;
  const ao = vq.aoPass; if (!ao) return;
  const r0 = ao.render.bind(ao);
  // v2 (Ali 13.12. "Figuren durchsichtig"): AO wird ohne Figuren gerechnet; bisher landete die Verschattung der Moebel dahinter
  // (Sofakanten, Stuhlbeine) auf den Figuren und sie wirkten durchsichtig. Jetzt: Figuren-Maske, auf Figuren-Pixeln kein AO.
  const maskeRT = new THREE.WebGLRenderTarget(ao.normalRenderTarget.width, ao.normalRenderTarget.height);
  const bm = ao.blendMaterial;
  bm.uniforms.tMaske = { value: maskeRT.texture };
  bm.fragmentShader = `uniform float intensity; uniform sampler2D tDiffuse; uniform sampler2D tMaske; varying vec2 vUv;
    void main(){ vec4 texel = texture2D(tDiffuse, vUv); float m = texture2D(tMaske, vUv).r;
      gl_FragColor = vec4(mix(mix(vec3(1.0), texel.rgb, intensity), vec3(1.0), m), texel.a); }`;
  bm.needsUpdate = true;
  const maskeMat = (aTest) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < ${aTest}) discard; gl_FragColor = vec4(1.0); }` });
  const MASKE_LAYER = 7;
  ao.render = (...a) => {
    const renderer = a[0];
    // 1) Maske: nur Figuren-Ebenen (Layer 7), weiss, gleiche Alpha-Kante wie im Bild
    const tausch = [];
    for (const E of POOL) for (const [o, at] of [[E.me, 0.04], [E.kn, 0.4]]) {
      if (!o.visible || (o === E.me && !E.g.visible) || !o.material.map) continue;
      o.userData.mm = o.userData.mm || maskeMat(at); o.userData.mm.uniforms.map.value = o.material.map;
      tausch.push([o, o.material]); o.material = o.userData.mm; o.layers.enable(MASKE_LAYER);
    }
    const cam = ao.camera, l0 = cam.layers.mask, bg = ao.scene.background, rt0 = renderer.getRenderTarget();
    const cc = new THREE.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
    cam.layers.set(MASKE_LAYER); ao.scene.background = null;
    renderer.setRenderTarget(maskeRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(ao.scene, cam);
    renderer.setRenderTarget(rt0); renderer.setClearColor(cc, ca); cam.layers.mask = l0; ao.scene.background = bg;
    for (const [o, m] of tausch) { o.material = m; o.layers.disable(MASKE_LAYER); }
    // 2) AO ohne Figuren rechnen, Mischung spart die Maske aus
    const an = [];
    for (const E of POOL) for (const o of [E.g, E.blob, E.kn]) if (o.visible) { an.push(o); o.visible = false; }
    let erg; try { erg = r0(...a); } finally { for (const o of an) o.visible = true; }
    return erg;
  };
}

// ------------------------------------------------------------------ Welt je Einstellung
// Lichtstimmung je Ort (Sonne kommt durchs Fenster von +y bzw. ist beim Festival der Mond). w.regen: verregnet (grau, Tropfen),
// w.lampe: Faktor fuer die Raumlampen (0 = aus), w.nacht: Abend/Nacht.
const STIMMUNG = Object.fromEntries(ORTE.map((n) => [n, { ...(DRAUSSEN.has(n) ? STIMMUNG_AUSSEN : STIMMUNG_INNEN), ...(cfg.stimmung?.[n] || {}) }]));
const SEKUNDE = []; szene.traverse((o) => { if (/_sekunde$/.test(o.name)) SEKUNDE.push(o); });
// Schalt-Objekte: zeige_<schluessel>_<ort>[...] nur sichtbar bei w.<schluessel> (z. B. Blumen vom Chef)
const ZEIGE = []; szene.traverse((o) => { const m = /^zeige_([a-z]+)_/.exec(o.name); if (m && o.parent && !/^zeige_/.test(o.parent.name)) ZEIGE.push([o, m[1]]); });
function weltStellen(sh, t) {
  const w = sh.w || {}, ort = sh.ort || ORTE[0], S = STIMMUNG[ort] || STIMMUNG_INNEN;
  for (const n of ORTE) G[n].visible = n === ort;
  const draussen = DRAUSSEN.has(ort);
  const abend = w.abend ?? 0;   // w.abend 0..1: Abendlicht
  setzeOpak(HIM.himmel_tag, draussen ? 1 - abend : 0); setzeOpak(HIM.himmel_daemmerung, draussen ? abend : 0); setzeOpak(HIM.himmel_nacht, 0);
  setzeOpak(HIM.sterne, 0); setzeOpak(HIM.mond, 0);
  const regen = w.regen ?? (S.aussen === 'regen');
  for (const [nm, o] of Object.entries(AUSSEN)) { if (!nm.endsWith('_' + ort)) continue; o.visible = nm.startsWith('aussen_regen') ? regen : !regen; }
  for (const [nm, o] of Object.entries(REGEN)) { if (!nm.endsWith('_' + ort)) continue; o.visible = regen;
    if (o.material.map) { o.material.map.offset.y = -t * 0.18; o.material.map.offset.x = Math.floor(t * 0.5) * 0.37; } }
  const z = B(...sh.k.z);
  const hk = regen ? 0.8 : 1;   // akku01: Regenmorgen im Cafe etwas dunkler
  hemi.color.set(regen ? 0xc4ccd8 : S.hemi[0]); hemi.groundColor.set(S.hemi[1]); hemi.intensity = S.hemi[2] * hk * (w.hell ?? 1);
  sonne.color.set(regen ? 0xc8d4e4 : S.sonne[0]); sonne.intensity = (regen ? Math.min(S.sonne[1], 0.9) : S.sonne[1]) * (w.hell ?? 1);
  const v = w.morgen ? [-7, -3, 2.6] : (w.abend ?? 0) > 0 ? [-7, 5, 1.6] : S.von;      // v2: windiger Morgen = tiefe, warme Sonne
  if (w.morgen) { sonne.color.set(0xffd9a4); hemi.color.set(0xffeedd); }
  if (abend > 0) { sonne.color.lerp(C(0xff9a50), abend); hemi.color.lerp(C(0xffc8a0), abend * 0.7); sonne.intensity *= 1 - 0.35 * abend; hemi.intensity *= 1 - 0.3 * abend; }
  sonne.position.copy(z.clone().add(B(v[0] * 6, v[1] * 6, v[2] * 6))); sonne.target.position.copy(z);
  const gross = draussen ? 30 : 9; sc.left = -gross; sc.right = gross; sc.top = gross; sc.bottom = -gross;
  // Punktlichter des Orts
  const lk = (w.lampe ?? S.lampe) * (regen && ort === 'cafe' ? 1.1 : 1);
  PUNKT.forEach((l, i) => {
    const q = LP[ort][i]; if (!q) { l.intensity = 0; return; }
    l.position.copy(q.pos); l.color.copy(q.farbe); l.distance = q.r; l.decay = 2;
    let k = lk;
    if (false && q.name.startsWith('b')) { const ph = t * 2.3 + i * 1.7; k *= 0.65 + 0.35 * Math.max(0, Math.sin(ph)); l.color.setHSL(((t * 0.07 + i * 0.17) % 1), 0.9, 0.55); }
    l.intensity = q.s * k;
  });
  for (const m of Object.keys(MAT)) if (/^lampe|lampenschirm|deckenlampe|birnen|lichterkette/.test(m)) leuchte(m, Math.max(0.15, lk));
  // Festival: Lichtkegel schwenken, LED-Wand laeuft, Farbe wechselt
  if (false) {
    KEGEL.forEach((o, i) => { const r0 = o.userData.r0; o.rotation.set(r0.x + 0.35 * Math.sin(t * 0.9 + i * 1.3), r0.y, r0.z + 0.45 * Math.sin(t * 0.7 + i * 2.1));
      o.material.color.setHSL(((t * 0.05 + i * 0.13) % 1), 1, 0.5); o.material.opacity = 0.035 + 0.03 * Math.max(0, Math.sin(t * 3.1 + i)); });
    LED.forEach((o) => { o.material.color.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(t * 4.2))); });
    szene.fog.color.set(0x140c26); szene.fog.near = 12; szene.fog.far = 95;
  } else if (draussen) { szene.fog.color.set(0xcfdcea); szene.fog.near = 70; szene.fog.far = 800; } else { szene.fog.color.set(0xd8e4f0); szene.fog.near = 400; szene.fog.far = 3000; }
  for (const [o, k] of ZEIGE) o.visible = !!w[k];
  // Wanduhren: Sekundenzeiger laeuft
  for (const o of SEKUNDE) o.rotation.z = -t * Math.PI / 30;
  bewegtStellen(w, t);
  cfg.proBild?.(w, t, { THREE, szene, G, B, kam, ort });
  sonne.shadow.camera.updateProjectionMatrix();
}

// ------------------------------------------------------------------ v2: Auto, Verkehr, Wind, Laub, Wanduhr
const T = {};
const merk = (o) => { if (o) { o.userData.q0 = o.quaternion.clone(); o.userData.p0 = o.position.clone(); } return o; };
for (const n of ['rad_vl', 'rad_vr', 'rad_hl', 'rad_hr', 'lenkrad', 'lenksaeule', 'tuer_l', 'tuer_r']) T[n] = merk(G.auto?.getObjectByName(n));
const AUTO = G.auto?.getObjectByName('auto') || G.auto;
// meer01: 3D-Gurte aus (die Sprites zeichnen ihren Gurt selbst; sonst liefen graue Baender durch die Figuren)
if (cfg.gurteAus !== false) for (const n of ['gurt_fahrer', 'gurt_beifahrer']) { const o = G.auto?.getObjectByName(n); if (o) o.visible = false; }
const VK = [1, 2, 3].map((i) => { const g = G.verkehr?.getObjectByName('verkehr_' + i); if (!g) return null;
  return { g, rad: ['vl', 'vr', 'hl', 'hr'].map((r) => merk(g.getObjectByName(`verkehr_${i}_rad_${r}`))) }; });
const WIND = []; szene.traverse((o) => { if (/^wind_/.test(o.name) && !/^wind_/.test(o.parent?.name || '')) WIND.push(merk(o)); });
const UHR = { std: null, min: null };
// Laub: 90 kleine Blaetter (Instanzen), fliegen im Wind von links nach rechts durchs Bild (deterministisch aus t)
const NBL = 90;
const blGeo = new THREE.PlaneGeometry(0.07, 0.045);
const blMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: false });
const BLATT = new THREE.InstancedMesh(blGeo, blMat, NBL); BLATT.frustumCulled = false; BLATT.castShadow = false; BLATT.visible = false; szene.add(BLATT);
const BLF = [0xd88a28, 0xbe5028, 0xe6be3c, 0x7a9632, 0xc86e1e];
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
for (let i = 0; i < NBL; i++) BLATT.setColorAt(i, new THREE.Color(BLF[i % BLF.length]));
const dummy = new THREE.Object3D();
// Lebendiger Hintergrund (Ali 15.12.): lebt_<art>_* bewegen sich von selbst (Ursprung = Dreh-/Haengepunkt)
const LEBT = []; szene.traverse((o) => { const m = /^lebt_(dreh|wipp|fahr|dampf|blink|flieg)_/.exec(o.name); if (m && !/^lebt_/.test(o.parent?.name || '')) { merk(o); o.userData.s0 = o.scale.clone(); LEBT.push([o, m[1]]); } });
function lebtStellen(t) {
  LEBT.forEach(([o, art], i) => {
    const u = o.userData, ph = i * 1.93;
    o.position.copy(u.p0); o.quaternion.copy(u.q0); o.scale.copy(u.s0);
    if (art === 'dreh') o.rotateZ(-t * (1.6 + 0.3 * Math.sin(ph)));
    else if (art === 'wipp') o.rotateZ(0.13 * Math.sin(t * 2.1 + ph) + 0.04 * Math.sin(t * 3.7 + ph));
    else if (art === 'fahr') { const a = t * 0.45 + ph; o.position.x += 2.0 * Math.sin(a); if (Math.cos(a) < 0) o.rotateY(Math.PI); }
    else if (art === 'dampf') { const q = ((t * 0.45 + ph) % 1 + 1) % 1; o.position.y += 0.5 * q; o.position.x += 0.06 * Math.sin(t * 2 + ph); o.scale.multiplyScalar(Math.max(0.02, Math.sin(q * Math.PI) * (0.6 + 0.8 * q))); }
    else if (art === 'blink') o.visible = Math.sin(t * 2.6 + ph) + Math.sin(t * 6.1 + ph) > -0.6;
    else { o.position.x += 0.35 * Math.sin(t * 1.9 + ph); o.position.y += 0.14 * Math.sin(t * 3.4 + ph); o.position.z += 0.2 * Math.cos(t * 1.9 + ph); }
  });
}
function bewegtStellen(w, t) {
  lebtStellen(t);
  // Cabrio: w.auto = [x, y, gier, rad, lenk, feder, tl, tr, nick] (wie arm01)
  const a = w.auto; if (G.auto) G.auto.visible = !!a;
  if (a && AUTO) {
    const [x, y, gier, rad, lenk, feder, tl, tr, nick] = a;
    AUTO.position.copy(B(x, y, feder || 0)); AUTO.rotation.set(0, gier * Math.PI / 180, (nick || 0) * Math.PI / 180, 'YXZ');
    for (const n of ['rad_vl', 'rad_vr', 'rad_hl', 'rad_hr']) { const r = T[n]; if (!r) continue; r.quaternion.copy(r.userData.q0); r.position.copy(r.userData.p0); r.position.y -= (feder || 0);
      r.rotation.set(0, n.startsWith('rad_v') ? lenk * 0.6 * Math.PI / 180 : 0, -rad, 'YXZ'); }
    if (T.lenkrad) { T.lenkrad.quaternion.copy(T.lenkrad.userData.q0); T.lenkrad.rotateX(lenk * Math.PI / 180 * 2.2); T.lenkrad.visible = w.lenkrad3d !== 0; }
    // meer01 v2: 3D-Lenkrad dort, wo die Sprite-Haende den Kranz greifen (Kranzmitte 0,78 m ueber Wagenboden, 0,10 m vor der Fahrerin)
    if (T.lenksaeule && w.lenkrad3d) { T.lenksaeule.position.set(-0.06 + 0.10, 0.18 + 0.58, -0.361); T.lenksaeule.rotation.set(0, 0, 0.44); }   // Kranz zur Fahrerin geneigt (~25 Grad), aus der Frontkamera als Ellipse lesbar
    if (T.tuer_l) { T.tuer_l.quaternion.copy(T.tuer_l.userData.q0); T.tuer_l.rotateY(-(tl || 0) * 65 * Math.PI / 180); }
    if (T.tuer_r) { T.tuer_r.quaternion.copy(T.tuer_r.userData.q0); T.tuer_r.rotateY((tr || 0) * 65 * Math.PI / 180); }
  }
  // Verkehr: w.verkehr = [[nr, x, y, gier, rad], ...]
  if (G.verkehr) G.verkehr.visible = !!(w.verkehr && w.verkehr.length);
  VK.forEach((v) => { if (v) v.g.visible = false; });
  for (const [nr, x, y, gier, rad] of w.verkehr || []) { const v = VK[nr - 1]; if (!v) continue; v.g.visible = true;
    v.g.position.copy(B(x, y, 0)); v.g.rotation.set(0, gier * Math.PI / 180, 0);
    for (const r of v.rad) if (r) { r.quaternion.copy(r.userData.q0); r.rotation.set(0, 0, -rad, 'YXZ'); } }
  // Wind: Kronen und Schirme wiegen sich um ihren Ursprung (Stamm oben / Schirmstange), Boeen
  const st = w.wind ?? 0;
  WIND.forEach((o, i) => { o.quaternion.copy(o.userData.q0); if (!st) return;
    const boe = 0.6 + 0.4 * Math.sin(t * 0.9 + i * 0.7) + 0.25 * Math.sin(t * 3.7 + i * 2.1);
    const schirm = /schirm/.test(o.name);
    const ax = (schirm ? 0.07 : 0.11) * st * boe, az = (schirm ? 0.05 : 0.03) * st * Math.sin(t * 5.3 + i);
    o.rotateX(0.02 * st * Math.sin(t * 2.1 + i)); o.rotateZ(-ax + az); });
  // Laub
  BLATT.visible = !!w.blaetter && st > 0;
  if (BLATT.visible) {
    const fw = new THREE.Vector3(); kam.getWorldDirection(fw); const re = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)).normalize();
    for (let i = 0; i < NBL; i++) {
      const tief = 1.5 + rnd(i, 1) * 9, breite = tief * 0.75, v = (1.6 + rnd(i, 2) * 1.6) * st;
      const u = ((rnd(i, 3) * 2 * breite + t * v) % (2 * breite)) - breite;
      const h = (rnd(i, 4) - 0.35) * tief * 0.9 + 0.3 * Math.sin(t * 2.3 + i);
      dummy.position.copy(kam.position).addScaledVector(fw, tief).addScaledVector(re, u).add(new THREE.Vector3(0, h, 0));
      dummy.rotation.set(t * (3 + rnd(i, 5) * 5) + i, t * (2 + rnd(i, 6) * 4), i); dummy.scale.setScalar(0.8 + rnd(i, 7) * 0.8);
      dummy.updateMatrix(); BLATT.setMatrixAt(i, dummy.matrix);
    }
    BLATT.instanceMatrix.needsUpdate = true;
  }
  // Wanduhr: w.uhr = Minuten seit 12 Uhr (Zeiger um die Wand-Normale)
  const m = w.uhr ?? 600;
  if (UHR.min) { UHR.min.quaternion.copy(UHR.min.userData.q0); UHR.min.rotateZ(-m / 60 * Math.PI * 2); }
  if (UHR.std) { UHR.std.quaternion.copy(UHR.std.userData.q0); UHR.std.rotateZ(-m / 720 * Math.PI * 2); }
}

// ------------------------------------------------------------------ Sicht-Pruefung der Markenzeichen (--param o=mz:sicht)
const SICHT = OPT('mz') === 'sicht'; let SICHT_FELD = [0, 0, 1, 1];
function sichtPruef(n) {
  const [r0, r1, r2, r3] = SICHT_FELD; const inv = kam.matrixWorldInverse;
  for (const M of MARKEN) {
    const b0 = M.box.min, b1 = M.box.max; let vorn = 0, hinten = 0; let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (let i = 0; i < 8; i++) {
      const v = new THREE.Vector3(i & 1 ? b1.x : b0.x, i & 2 ? b1.y : b0.y, i & 4 ? b1.z : b0.z);
      const c = v.clone().applyMatrix4(inv); if (c.z > -kam.near) { hinten++; continue; } vorn++;
      v.project(kam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    if (!vorn) continue;
    if (hinten) { x0 = -1; x1 = 1; y0 = -1; y1 = 1; }
    if (x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
    const px = (x) => Math.round((r0 + (Math.max(-1, Math.min(1, x)) + 1) / 2 * (r2 - r0)) * W);
    const py = (y) => Math.round((r1 + (1 - Math.max(-1, Math.min(1, y))) / 2 * (r3 - r1)) * H);
    console.log(`MZ ${n} ${M.name} ${px(x0)} ${py(y1)} ${px(x1)} ${py(y0)} ${kam.position.distanceTo(M.box.getCenter(new THREE.Vector3())).toFixed(1)}`);
  }
}

// ------------------------------------------------------------------ Einstellung rendern
async function einstellung(sh, t, n, asp) {
  weltStellen(sh, t);
  vq?.stimmung?.((sh.w?.abend ?? 0) > 0.5 ? 'abend' : VQ2_STIMMUNG[sh.ort || ORTE[0]] ?? 'tag');   // VQ v2 grading: Stimmung je Ort
  const k = sh.k;
  kam.fov = k.f; kam.aspect = asp; kam.near = 0.03; kam.far = 9000;
  kam.position.copy(B(...k.o)); kam.up.set(0, 1, 0); kam.lookAt(B(...k.z));
  kam.updateProjectionMatrix(); kam.updateMatrixWorld(true);
  if (SICHT) { sichtPruef(n); return; }
  const fs = sh.f || [];
  while (POOL.length < fs.length) POOL.push(neueEbene());
  POOL.forEach((E) => { E.g.visible = false; E.blob.visible = false; E.kn.visible = false; });
  let fok = null;
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i], E = POOL[i];
    const tex = await textur(f.s); if (!tex) continue;
    if (f.kn) {
      if (E.knMat.map !== tex) { E.knMat.map = tex; E.knMat.needsUpdate = true; }
      setzeKnick(E, f.s, f, kam.position); E.kn.renderOrder = 3 + (f.ro || 0);
    } else {
      if (E.mat.map !== tex) { E.mat.map = tex; E.mat.needsUpdate = true; }
      const gz = f.gr ? bodenZ(f.x, f.y) : 0;
      const pos = B(f.x, f.y, gz + (f.zz || 0));
      setzeEbene(E, f.s, pos, kam.position, f);
      E.me.renderOrder = 3 + (f.ro || 0);
      if (f.bl) { E.blob.visible = true; const bz = f.gr ? gz : (f.zz || 0); E.blob.position.set(pos.x, bz + 0.015, pos.z);
        E.blob.scale.set(f.bl, f.bl * 0.45, 1); E.blob.rotation.z = -E.g.rotation.y; }
    }
    if (!fok && f.kz !== undefined) fok = B(f.x, f.ky ?? f.y, f.kz);
  }
  sonne.target.updateMatrixWorld();
  if (vq) {
    vq.fokus(fok && fok.distanceTo(kam.position) < 8 ? fok : null);
    const neu = !aoGepatcht; aoOhneEbenen(); vq.render(szene, kam, n); if (neu) { aoOhneEbenen(); if (aoGepatcht) vq.render(szene, kam, n); }
  } else renderer.render(szene, kam);
}

// ------------------------------------------------------------------ Zusammensetzen: bis 4 Felder, je A (+B fuer Uebergang)
const NTEX = 8;
const TEX = Array.from({ length: NTEX }, () => new THREE.FramebufferTexture(W, H));
const mischSz = new THREE.Scene(), mischKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
let frag = 'precision highp float; varying vec2 vUv; uniform float asp; uniform int nf;\n';
for (let i = 0; i < NTEX; i++) frag += `uniform sampler2D T${i};\n`;
frag += `uniform vec4 R[4]; uniform float P[4]; uniform int ART[4]; uniform vec2 DIR[4]; uniform int UE[4]; uniform int RA[4];
vec3 hol(int i, vec2 u){ u = clamp(u, 0.0, 1.0); `;
for (let i = 0; i < NTEX; i++) frag += `if (i == ${i}) return texture2D(T${i}, u).rgb; `;
frag += `return vec3(0.0); }
vec3 holS(int i, vec2 u, vec2 d, float s){ vec3 c = vec3(0.0); for (int k = 0; k < 6; k++) c += hol(i, u - d * s * (float(k) / 5.0 - 0.5)); return c / 6.0; }
vec3 feld(int j, vec2 u){
  int ia = 2 * j, ib = 2 * j + 1;
  if (UE[j] == 0) return hol(ia, u);
  float p = P[j]; int art = ART[j]; vec2 dir = DIR[j]; vec3 a, b; float m;
  if (art == 0) { float s = 0.06 * sin(3.14159 * p); a = holS(ia, u, dir, s); b = holS(ib, u, dir, s);
    vec2 nd = normalize(dir); float d = dot(u - 0.5, nd) / (abs(nd.x) + abs(nd.y)); float kante = mix(0.62, -0.62, p);
    m = smoothstep(kante - 0.07, kante + 0.07, d);
  } else if (art == 1) { a = hol(ia, u); b = hol(ib, u); vec2 q = (u - 0.5) * vec2(asp, 1.0); float r = length(q) / 0.62;   // v2: Kreis oeffnet sich aus der Bildmitte
    m = 1.0 - smoothstep(p * 1.15 - 0.06, p * 1.15 + 0.06, r);
  } else if (art == 2) { a = hol(ia, u); b = hol(ib, u); m = smoothstep(0.35, 0.65, p);                                       // v2: weiche Lichtblende (max. 80 % Weiss)
    return mix(mix(a, b, m), vec3(1.0, 0.98, 0.94), 0.8 * sin(3.14159 * p) * sin(3.14159 * p));
  } else { a = hol(ia, u); b = hol(ib, u); m = smoothstep(0.0, 1.0, p); }
  return mix(a, b, m);
}
void main(){
  vec2 s = vec2(vUv.x, 1.0 - vUv.y);            // s: oben links = (0,0)
  vec3 c = vec3(1.0);
  for (int j = 0; j < 4; j++) { if (j >= nf) break; vec4 r = R[j];
    if (s.x >= r.x && s.x <= r.z && s.y >= r.y && s.y <= r.w) {
      vec2 u = vec2((s.x - r.x) / (r.z - r.x), 1.0 - (s.y - r.y) / (r.w - r.y));
      c = feld(j, u);
      if (RA[j] == 1) {
        bool innenKante = (s.x - r.x) * ${W}.0 < 3.5 && r.x > 0.001 || (r.z - s.x) * ${W}.0 < 3.5 && r.z < 0.999 || (s.y - r.y) * ${H}.0 < 3.5 && r.y > 0.001 || (r.w - s.y) * ${H}.0 < 3.5 && r.w < 0.999;
        if (innenKante) c = vec3(1.0); }
    } }
  gl_FragColor = vec4(c, 1.0);
}`;
const uni = { asp: { value: W / H }, nf: { value: 1 }, R: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 1)) }, P: { value: [0, 0, 0, 0] }, ART: { value: [0, 0, 0, 0] },
  DIR: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(1, 0)) }, UE: { value: [0, 0, 0, 0] }, RA: { value: [0, 0, 0, 0] } };
for (let i = 0; i < NTEX; i++) uni[`T${i}`] = { value: TEX[i] };
const mischMat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false });
mischSz.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mischMat));
const ARTEN = { wisch: 0, iris: 1, licht: 2, match: 3 };
const NULL2 = new THREE.Vector2(0, 0);

async function zeichne(n) {
  const z = film.bilder[Math.min(n, film.bilder.length - 1)];
  const t = z.t;
  if (SICHT) { for (const pf of z.p) { SICHT_FELD = pf.r; const asp = (pf.r[2] - pf.r[0]) * W / ((pf.r[3] - pf.r[1]) * H); for (const sh of pf.sh) await einstellung(sh, t, n, asp); } return true; }
  if (z.p.length === 1 && z.p[0].sh.length === 1) { await einstellung(z.p[0].sh[0], t, n, W / H); return true; }
  for (let j = 0; j < z.p.length; j++) {
    const pf = z.p[j], r = pf.r; const asp = (r[2] - r[0]) * W / ((r[3] - r[1]) * H);
    for (let i = 0; i < pf.sh.length; i++) { await einstellung(pf.sh[i], t, n, asp); renderer.copyFramebufferToTexture(TEX[2 * j + i], NULL2); }
    uni.R.value[j].set(r[0], r[1], r[2], r[3]); uni.UE.value[j] = pf.ue ? 1 : 0; uni.RA.value[j] = pf.ra ? 1 : 0;
    if (pf.ue) { uni.P.value[j] = pf.ue.p; uni.ART.value[j] = ARTEN[pf.ue.art] ?? 0; uni.DIR.value[j].set(pf.ue.dir?.[0] ?? 1, pf.ue.dir?.[1] ?? 0); }
  }
  uni.nf.value = z.p.length;
  renderer.setRenderTarget(null); renderer.render(mischSz, mischKam);
  return true;
}
window.zeichneBild = async (n) => { await zeichne(n); return true; };
window.bildInfo = { breite: W, hoehe: H, fps: 30, gpu: b.gpu, vorschau: b.vorschau };
if (vq) { vq.bereiteSzene(szene); }
window.bereit = true;
window.info = { bilder: film.bilder.length };
return { THREE, szene, G, kam, renderer, vq };
}
