// baum03 – Three.js-Szene: Blender-Welt (GLB) + zwei 2D-Figuren (pycairo-Sprites) + Himmel/Licht/Wetter/Erdschnitt.
// Alles pro Bild aus daten/film.json (deterministisch, Bild n -> Zustand). Blender-Achsen: X Ost, Y Nord, Z oben -> three (x, z, -y).
// Aufruf ueber ~/.claude/vorlagen/threejs/render/render.mjs <baum03> ...  (URL-Parameter: film=film, vorschau=1)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { erstelleBuehne } from 'kern/buehne.js';

const Q = new URLSearchParams(location.search);
const FILM = Q.get('film') || 'film';
const b = erstelleBuehne({ fov: 40, hintergrund: 0x9cc7e8 });
const { renderer, szene, kamera } = b;
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const film = await (await fetch(`./daten/${FILM}.json`)).json();
const W = b.breite, H = b.hoehe;

// ------------------------------------------------------------------ Welt laden
const lader = new GLTFLoader();
const lade = (n) => new Promise((ok, f) => lader.load(`./welt/glb/${n}.glb`, (g) => ok(g.scene), undefined, f));
const [garten, baeume, wurzeln, requis] = await Promise.all(['garten', 'baeume', 'wurzeln', 'requisiten'].map(lade));
const alle = (o, fn) => o.traverse((m) => { if (m.isMesh) fn(m); });
for (const g of [garten, baeume, wurzeln, requis]) alle(g, (m) => { m.castShadow = true; m.receiveShadow = true; if (m.material) m.material.side = THREE.FrontSide; });
szene.add(garten);
const holen = (wurzel, name) => { const o = wurzel.getObjectByName(name); if (!o) console.warn('fehlt:', name); return o; };
const klon = (wurzel, name) => { const o = holen(wurzel, name); if (!o) return new THREE.Group(); const k = o.clone(true); k.position.set(0, 0, 0); k.rotation.set(0, 0, 0); k.scale.set(1, 1, 1);
  k.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); }); return k; };

// Erdschnitt: Schicht-Quader werden vorne gekappt (echte Schnittflaeche), alles andere aus garten/requisiten per Ebene geschnitten.
const SCHICHTEN = [];
const schnittEbene = new THREE.Plane(new THREE.Vector3(0, 0, -1), 99);   // behaelt three z <= c  (Blender y >= -c)
garten.traverse((m) => { if (!m.isMesh) return;
  if (/^schicht_/.test(m.name) || /^schicht_/.test(m.parent?.name || '')) {
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    SCHICHTEN.push({ m, z0: m.position.z, sz: m.scale.z, vorn: bb.max.z, hinten: bb.min.z });
  } else { m.material = m.material.clone(); m.material.clippingPlanes = [schnittEbene]; m.material.clipShadows = true; } });
alle(requis, (m) => { m.material = m.material.clone(); m.material.clippingPlanes = [schnittEbene]; m.material.clipShadows = true; });
function setzeSchnitt(yCut) {     // yCut = Blender-Y der Schnittflaeche (<= -1.2 heisst: kein Schnitt)
  const zc = -yCut; schnittEbene.constant = yCut <= -1.15 ? 99 : zc;
  for (const s of SCHICHTEN) {      // Quader skalieren, so dass die Vorderflaeche bei zc liegt (Rueckseite bleibt)
    const neu = Math.min(s.vorn, yCut <= -1.15 ? s.vorn : zc); const f = (neu - s.hinten) / (s.vorn - s.hinten);
    s.m.scale.z = s.sz * f; s.m.position.z = s.hinten + (s.z0 - s.hinten) * f; }
}

// ------------------------------------------------------------------ Baeume, Wurzeln, Requisiten
const T1P = [-1.4, 3.0], T2P = [1.4, 3.0];
function baumGruppe(name, p) {   // Drehpunkt (Fall) als aeussere Gruppe, darin Biege-Gruppe, darin Wuchs-Gruppe
  const fall = new THREE.Group(); fall.position.copy(B(p[0], p[1], 0)); szene.add(fall);
  const innen = new THREE.Group(); fall.add(innen);
  const biege = new THREE.Group(); innen.add(biege);
  const wuchs = new THREE.Group(); biege.add(wuchs);
  const k = klon(baeume, name); wuchs.add(k);
  const krone = k.getObjectByName(name + '_krone') || null;
  return { fall, innen, biege, wuchs, k, krone, kroneQ: krone ? krone.quaternion.clone() : null };
}
const T1 = baumGruppe('t1_gross', T1P), T2 = baumGruppe('t2_duenn', T2P);
const S1 = baumGruppe('setzling', T1P), S2 = baumGruppe('setzling', T2P);
const S3P = [-0.6, 3.0];                                             // neuer Setzling von N1 (z23/z24)
const S3 = baumGruppe('setzling', S3P), S3H = baumGruppe('setzling_hoch', S3P);
// Wurzeln haengen am Baum (kippen beim Sturz mit), Spitze waechst ueber eine Schnittebene nach unten
const W1 = klon(wurzeln, 'wurzeln_flach'); T1.innen.add(W1);
const W2 = klon(wurzeln, 'wurzeln_tief'); T2.innen.add(W2);
const W3 = klon(wurzeln, 'wurzeln_setzling'); S3.innen.add(W3);
const tiefEbene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 99);   // behaelt three y >= -c
alle(W2, (m) => { m.material.clippingPlanes = [tiefEbene]; });
const RISS = klon(wurzeln, 'stein_riss'); RISS.position.copy(B(T2P[0], T2P[1], 0)); szene.add(RISS);
const RISS_T = []; RISS.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [schnittEbene]; o.material.clipShadows = true; o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new THREE.Vector3()); RISS_T.push({ o, p: o.position.clone(), c }); } });
// Untergrund: dunkle Erde unter und neben dem Block, damit unter dem Schnitt nie Himmel zu sehen ist
{ const u = new THREE.Mesh(new THREE.BoxGeometry(160, 40, 120), new THREE.MeshLambertMaterial({ color: 0x3a2a20 })); u.position.copy(B(0, 3 + 60, -4.6 - 20)); szene.add(u);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(60, 4.6, 120), new THREE.MeshLambertMaterial({ color: 0x3a2a20 })); s.position.copy(B(sx * (9 + 30), 3 + 60, -2.3 - 0.02)); szene.add(s); } }
const leucht = (o) => { const ms = []; alle(o, (m) => { m.material.emissive = new THREE.Color(1, 0.85, 0.4); m.material.emissiveIntensity = 0; ms.push(m.material); }); return ms; };
const W1L = leucht(W1), W2L = leucht(W2), W3L = leucht(W3);
// Rundzaun um Setzling 1: 12 Latten (einzeln), 2 Riegel
const RZ = klon(requis, 'rundzaun'); RZ.position.copy(B(T1P[0], T1P[1], 0)); szene.add(RZ);
const LATTEN = []; for (let i = 1; i <= 12; i++) { const l = RZ.getObjectByName(`rundzaun_latte_${String(i).padStart(2, '0')}`); if (l) LATTEN.push({ l, p: l.position.clone(), q: l.quaternion.clone() }); }
const RIEGEL = []; RZ.traverse((o) => { if (o.isMesh && !/latte/.test(o.name)) RIEGEL.push(o); });
alle(RZ, (m) => { m.material.clippingPlanes = [schnittEbene]; m.material.clipShadows = true; });
const FLUT = klon(requis, 'wasserflut'); FLUT.position.copy(B(T1P[0], T1P[1], 0.005)); szene.add(FLUT);
const DUENGER = klon(requis, 'duenger_haufen'); DUENGER.position.copy(B(T1P[0] + 0.25, T1P[1] - 0.15, 0)); szene.add(DUENGER);
const PFUETZEN = []; requis.traverse((o) => { if (/^(pfuetze|schlamm)/.test(o.name) && o.parent === requis) { const k = o.clone(true); k.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.clippingPlanes = [schnittEbene]; m.material.clipShadows = true; } }); PFUETZEN.push({ k, s: k.scale.clone() }); szene.add(k); } });
const TUER1 = holen(garten, 'tuer_n1'), TUER2 = holen(garten, 'tuer_n2');
const TUER1Q = TUER1?.quaternion.clone(), TUER2Q = TUER2?.quaternion.clone();
const FERN = []; garten.traverse((o) => { if (/^fernbaum/.test(o.name) && !FERN.some((f) => f.o === o.parent)) FERN.push({ o, q: o.quaternion.clone(), s: (o.name.length * 7.31) % 6.28 }); });

// ------------------------------------------------------------------ Himmel, Licht, Nebel
const HIMMEL_UNI = { oben: { value: new THREE.Color() }, unten: { value: new THREE.Color() }, sonne: { value: new THREE.Vector3() }, glanz: { value: new THREE.Color() } };
const himmel = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: HIMMEL_UNI,
  vertexShader: 'varying vec3 vR; void main(){ vR = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform vec3 oben, unten, glanz; uniform vec3 sonne; varying vec3 vR;
    void main(){ float h = clamp(vR.y*1.6+0.12, 0.0, 1.0); vec3 c = mix(unten, oben, pow(h, 0.8));
      float s = max(dot(normalize(vR), normalize(sonne)), 0.0); c += glanz * (pow(s, 6.0)*0.35 + pow(s, 400.0)*2.5); gl_FragColor = vec4(c, 1.0); }` }));
himmel.renderOrder = -10; szene.add(himmel);
szene.fog = new THREE.Fog(0xcfe0ec, 30, 140);
const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x5a7a3a, 1.0); szene.add(hemi);
const sonne = new THREE.DirectionalLight(0xffffff, 2.5); sonne.castShadow = true; sonne.shadow.mapSize.set(4096, 4096);
Object.assign(sonne.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.03; sonne.shadow.radius = 3;
szene.add(sonne, sonne.target);
const blitzLicht = new THREE.DirectionalLight(0xdfe8ff, 0); blitzLicht.position.set(-20, 40, -30); szene.add(blitzLicht);
const fensterLicht = [new THREE.PointLight(0xffc477, 0, 9, 1.5), new THREE.PointLight(0xffc477, 0, 9, 1.5)];
fensterLicht[0].position.copy(B(-5, 8.6, 1.6)); fensterLicht[1].position.copy(B(5, 8.6, 1.6)); szene.add(...fensterLicht);
// Tageszeiten (Sonnenrichtung = von wo das Licht kommt, Blender-Achsen; Farben linear)
const ZEIT = {
  tag:    { az: 35, el: 52, farbe: 0xfff1dc, st: 3.0, ho: 0xbfe0ff, hu: 0x6f8f4a, hs: 1.15, ob: 0x5ea8e8, un: 0xd8ecf7, gl: 0xfff2d0, nebel: 0xcfe2ef, bel: 1.0, fenster: 0 },
  abend:  { az: 75, el: 12, farbe: 0xffb46a, st: 2.4, ho: 0xf3c9a6, hu: 0x6b5a46, hs: 0.9, ob: 0x6a7fc0, un: 0xffc58c, gl: 0xffa050, nebel: 0xf0c8a4, bel: 1.0, fenster: 0.4 },
  nacht:  { az: -30, el: 38, farbe: 0x9fb4ff, st: 0.55, ho: 0x40507a, hu: 0x1c2230, hs: 0.55, ob: 0x0d1630, un: 0x2a3554, gl: 0x6a7ab0, nebel: 0x2a3550, bel: 1.15, fenster: 1.0 },
  morgen: { az: -60, el: 14, farbe: 0xffd9b8, st: 1.8, ho: 0xc9d4ea, hu: 0x55604a, hs: 0.95, ob: 0x8aa6d4, un: 0xf6d2bc, gl: 0xffcaa0, nebel: 0xd6d6de, bel: 1.0, fenster: 0.15 },
};
const tmpC = new THREE.Color();
function mischFarbe(gew, key) { const c = new THREE.Color(0, 0, 0); for (const [k, w] of Object.entries(gew)) if (w > 0) c.add(tmpC.set(ZEIT[k][key]).multiplyScalar(w)); return c; }
function mischZahl(gew, key) { let s = 0; for (const [k, w] of Object.entries(gew)) s += ZEIT[k][key] * w; return s; }
function sonnenRichtung(az, el) { const a = az * Math.PI / 180, e = el * Math.PI / 180; return B(Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)).normalize(); }
const MOND = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshBasicMaterial({ color: 0xf2f0e0, fog: false, transparent: true }));
szene.add(MOND);

// Wolken: weiche Billboard-Flecken (prozedurale Canvas-Textur), ziehen mit der Zeit
const wolkenTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const x = 60 + ((i * 97) % 140), y = 90 + ((i * 53) % 70), r = 28 + ((i * 31) % 34); const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const WOLKEN = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.55), new THREE.MeshBasicMaterial({ map: wolkenTex, transparent: true, depthWrite: false, fog: false, color: 0xffffff }));
  const s = 30 + (i * 13) % 40; m.scale.set(s, s, 1); m.userData = { x0: -150 + (i * 47) % 300, y: 60 + (i * 29) % 160, h: 28 + (i * 17) % 30, s }; m.renderOrder = -5; szene.add(m); WOLKEN.push(m); }

// Regen: Linien um die Kamera (deterministisch aus t)
const REGEN_N = 5000; const regenGeo = new THREE.BufferGeometry(); regenGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(REGEN_N * 6), 3));
const regen = new THREE.LineSegments(regenGeo, new THREE.LineBasicMaterial({ color: 0xbcc8dc, transparent: true, opacity: 0.55, fog: false })); regen.frustumCulled = false; szene.add(regen);
const rz = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
function stelleRegen(t, staerke, wind) {
  regen.visible = staerke > 0.01; if (!regen.visible) return; regen.material.opacity = 0.55 * Math.min(1, staerke * 1.3);
  const p = regenGeo.attributes.position.array, c = kamera.position, n = Math.floor(REGEN_N * Math.min(1, staerke));
  for (let i = 0; i < REGEN_N; i++) { const o = i * 6; if (i >= n) { p.fill(0, o, o + 6); continue; }
    const v = 11 + rz(i, 3) * 4, y = 14 - ((t * v + rz(i, 2) * 14) % 14), x = c.x + (rz(i, 0) - 0.5) * 24 + wind * 2.2 * (14 - y) * 0.15, z = c.z + (rz(i, 1) - 0.8) * 26;
    const l = 0.35 + wind * 0.2; p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x - wind * l * 0.6; p[o + 4] = y + l; p[o + 5] = z; }
  regenGeo.attributes.position.needsUpdate = true;
}
// Blitz: Zickzack-Linie am Himmel
const blitzLinie = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, fog: false, transparent: true })); szene.add(blitzLinie);
function stelleBlitz(st, x, seed) { blitzLinie.visible = st > 0.05; blitzLicht.intensity = st * 4.0; if (!blitzLinie.visible) return;
  const pts = []; let px = x, py = 70; for (let i = 0; i < 14; i++) { pts.push(B(px, 60 + (rz(seed, i) - 0.5) * 6, py)); px += (rz(seed + 3, i) - 0.5) * 7; py -= 5.4; }
  blitzLinie.geometry.setFromPoints(pts); blitzLinie.material.opacity = Math.min(1, st * 1.4); }
// Staub / Funken am Stein (z21 Bruch, z26 Schmieden): kleine Punkte, die aus einem Punkt spritzen
const STAUB_N = 160; const staubGeo = new THREE.BufferGeometry(); staubGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STAUB_N * 3), 3));
const staub = new THREE.Points(staubGeo, new THREE.PointsMaterial({ color: 0xd8c8a8, size: 0.06, transparent: true, depthWrite: false })); staub.frustumCulled = false; szene.add(staub);
function stelleStaub(u, ort, farbe) { staub.visible = u > 0 && u < 1; if (!staub.visible) return; staub.material.color.set(farbe); staub.material.opacity = 1 - u;
  const p = staubGeo.attributes.position.array; const O = B(...ort);
  for (let i = 0; i < STAUB_N; i++) { const a = rz(i, 5) * 6.283, e = (rz(i, 6) - 0.3) * 2.2, v = 0.4 + rz(i, 7) * 0.9, r = v * Math.pow(u, 0.6);
    p[i * 3] = O.x + Math.cos(a) * r; p[i * 3 + 1] = O.y + e * r * 0.6 - 0.6 * u * u; p[i * 3 + 2] = O.z + Math.sin(a) * r * 0.5 + 0.15; }
  staubGeo.attributes.position.needsUpdate = true; }

// ------------------------------------------------------------------ Figuren: Sprite-Ebene zur Kamera, Schattenwerfer zur Sonne, Kontaktschatten
const SP = film.info.sprite;   // { w, h, fx, fy, pxm }  Pixel der Sprite-Datei, Fusspunkt, Pixel je Meter
const spGeo = new THREE.PlaneGeometry(SP.w / SP.pxm, SP.h / SP.pxm);
spGeo.translate(SP.w / 2 / SP.pxm - SP.fx / SP.pxm, -(SP.h / 2 / SP.pxm - SP.fy / SP.pxm), 0);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function neueFigur() {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, fog: true, toneMapped: false });
  mat.userData.vor = { value: 0.35 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uVor = mat.userData.vor;   // rueckt auf dem Sehstrahl vor: Boden schneidet die Fuesse nicht ab
    sh.vertexShader = 'uniform float uVor;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n  mvPosition.xyz *= max(0.05, 1.0 - uVor / length(mvPosition.xyz));\n  gl_Position = projectionMatrix * mvPosition;'); };
  const me = new THREE.Mesh(spGeo, mat); me.renderOrder = 3; szene.add(me);
  const tiefe = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  const sch = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })); sch.castShadow = Q.get('figschatten') !== '0'; sch.customDepthMaterial = tiefe; szene.add(sch);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.32), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  blob.rotation.x = -Math.PI / 2; szene.add(blob);
  return { me, sch, tiefe, blob, tex: null };
}
const FIG = { n1: neueFigur(), n2: neueFigur() };
async function ladeBild(url) { const r = await fetch(url); if (!r.ok) return null; return await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' }); }
let sonnenDir = new THREE.Vector3(0, 1, 0);
async function stelleFigur(id, f, n, hell) {
  const F = FIG[id]; const sicht = !!f && f.sicht !== false;
  F.me.visible = F.sch.visible = F.blob.visible = false; if (!sicht) return;
  const img = await ladeBild(`./sprites/${id}/${String(n).padStart(5, '0')}.png`); if (!img) return;
  if (F.tex) F.tex.dispose(); F.tex = new THREE.Texture(img); F.tex.colorSpace = THREE.SRGBColorSpace; F.tex.flipY = false; F.tex.needsUpdate = true;
  F.me.material.map = F.tex; F.me.material.needsUpdate = true; F.tiefe.map = F.tex; F.tiefe.needsUpdate = true;
  const A = B(f.x, f.y, f.z || 0); F.me.position.copy(A); F.sch.position.copy(A);
  F.me.rotation.y = Math.atan2(kamera.position.x - A.x, kamera.position.z - A.z);        // dreht sich zur Kamera (Bild bleibt aufrecht)
  F.sch.rotation.y = Math.atan2(sonnenDir.x, sonnenDir.z);
  F.me.material.color.setScalar(hell); F.me.material.userData.vor.value = f.vor ?? 0.35;
  F.blob.position.copy(A); F.blob.position.y += 0.006; F.blob.rotation.z = -F.me.rotation.y; F.blob.material.opacity = f.blob ?? 1;
  F.me.visible = F.sch.visible = F.blob.visible = true;
}

// ------------------------------------------------------------------ Bild n
const qa = new THREE.Quaternion(), ax = new THREE.Vector3();
function biegeBaum(T, winkel, richtung = 1) {   // Biegung um den Stammfuss (Wind von rechts/links), Krone schwingt etwas mehr
  T.biege.rotation.set(0, 0, -winkel * richtung * 0.5);
  if (T.krone && T.kroneQ) { T.krone.quaternion.copy(T.kroneQ).multiply(qa.setFromAxisAngle(ax.set(0, 0, 1), -winkel * richtung * 0.6)); }
}
async function stelle(t, n) {
  const z = film.bilder[Math.min(n, film.bilder.length - 1)];
  // Licht
  const g = z.l; const az = z.az ?? mischZahl(g, 'az'), el = z.el ?? mischZahl(g, 'el');
  sonnenDir = sonnenRichtung(az, el); const nacht = g.nacht || 0;
  HIMMEL_UNI.oben.value.copy(mischFarbe(g, 'ob')); HIMMEL_UNI.unten.value.copy(mischFarbe(g, 'un')); HIMMEL_UNI.glanz.value.copy(mischFarbe(g, 'gl')).multiplyScalar(1 - nacht * 0.7);
  HIMMEL_UNI.sonne.value.copy(sonnenDir);
  const dunkel = (z.wo || 0) * 0.55;                 // Wolkendecke dunkelt Himmel/Sonne
  HIMMEL_UNI.oben.value.lerp(new THREE.Color(0x4a5466).multiplyScalar(1 - nacht * 0.75), dunkel); HIMMEL_UNI.unten.value.lerp(new THREE.Color(0x7a8494).multiplyScalar(1 - nacht * 0.7), dunkel);
  sonne.color.copy(mischFarbe(g, 'farbe')); sonne.intensity = mischZahl(g, 'st') * (1 - dunkel * 0.85);
  hemi.color.copy(mischFarbe(g, 'ho')); hemi.groundColor.copy(mischFarbe(g, 'hu')); hemi.intensity = mischZahl(g, 'hs') * (1 - dunkel * 0.3) + (z.bl || 0) * 1.5;
  szene.fog.color.copy(mischFarbe(g, 'nebel')).lerp(new THREE.Color(0x5a6270).multiplyScalar(1 - nacht * 0.6), dunkel);
  renderer.toneMappingExposure = mischZahl(g, 'bel');
  const fenster = mischZahl(g, 'fenster'); fensterLicht.forEach((l) => (l.intensity = fenster * 6));
  MOND.visible = nacht > 0.05; MOND.material.opacity = nacht * (1 - dunkel * 0.6);
  MOND.position.copy(kamera.position).addScaledVector(B(-0.35, 0.8, 0.45).normalize(), 300); MOND.lookAt(kamera.position);
  // Kamera
  const k = z.k; kamera.position.copy(B(...k.o)); kamera.up.set(0, 1, 0); kamera.lookAt(B(...k.z)); if (k.r) kamera.rotateZ(k.r); kamera.fov = k.f; kamera.updateProjectionMatrix();
  himmel.position.copy(kamera.position);
  const mitte = B(...k.z); sonne.position.copy(mitte).addScaledVector(sonnenDir, 60); sonne.target.position.copy(mitte);
  // Wolken
  for (const w of WOLKEN) { const u = w.userData; const x = ((u.x0 + t * (2 + (z.wi || 0) * 14) + 150) % 300) - 150; w.position.copy(B(x, u.y, u.h)); w.lookAt(kamera.position);
    w.material.color.setScalar(1).lerp(new THREE.Color(0x3a4252), Math.min(1, dunkel * 1.4 + nacht * 0.5)); w.material.opacity = 0.55 + (z.wo || 0) * 0.45; }
  // Wetter
  stelleRegen(t, z.rg || 0, z.wi || 0); stelleBlitz(z.bl || 0, z.bx ?? -10, z.bs ?? 1);
  // Schnitt
  setzeSchnitt(z.sn ?? -2);
  // Baeume (wuchs: Skalierung, bi: Biegung rad, fa: Sturz rad um Drehpunkt)
  const wind = z.wi || 0, bo = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 3.7 + 1) * 0.3 + Math.sin(t * 7.3) * 0.2;
  for (const [T, s] of [[T1, z.t1], [T2, z.t2], [S1, z.s1], [S2, z.s2], [S3, z.s3], [S3H, z.s4]]) {
    T.fall.visible = !!s && s.w > 0.001; if (!T.fall.visible) continue;
    T.wuchs.scale.setScalar(s.w); if (s.sy) T.wuchs.scale.y = s.w * s.sy;
    const biege = (s.bi || 0) + wind * (s.wk ?? 0.12) * (0.65 + 0.35 * bo); biegeBaum(T, biege, 1);
    T.innen.position.set(s.fx || 0, 0, 0); T.fall.rotation.set(0, 0, s.fa || 0); T.innen.position.x = 0;
    if (s.fa) { const d = s.dp ?? -0.9; T.fall.position.copy(B((T === T1 ? T1P : S3P)[0] + d, (T === T1 ? T1P : S3P)[1], 0)); T.innen.position.set(-d, 0, 0); }
    else if (T === T1) T.fall.position.copy(B(T1P[0], T1P[1], 0));
  }
  // Wurzeln: Spitze waechst (Anteil der Tiefe), Leuchten
  W2.visible = (z.t2?.w || 0) > 0.001; tiefEbene.constant = 3.3 * (z.wt ?? 1) - 0.02;
  W1.visible = (z.t1?.w || 0) > 0.001; W3.visible = (z.s3?.w || 0) > 0.001 || (z.s4?.w || 0) > 0.001; W3.scale.setScalar(z.s3?.w ? 1 : 1);
  for (const m of W1L) m.emissiveIntensity = z.g1 || 0; for (const m of W2L) m.emissiveIntensity = z.g2 || 0; for (const m of W3L) m.emissiveIntensity = z.g3 || 0;
  for (const r of RISS_T) { const d = r.c.clone().setY(0); const l = d.length() || 1; r.o.position.copy(r.p).addScaledVector(d, (z.ri || 0) * 0.07 / l); r.o.position.y -= (z.ri || 0) * 0.02; }
  // Rundzaun: Latten kommen nacheinander (vom Boden hoch eingeschlagen), Sturz kippt sie nach aussen
  LATTEN.forEach((L, i) => { const u = Math.min(1, Math.max(0, (z.rz ?? 12) - i)); L.l.visible = u > 0.001 && (z.rz ?? 12) > 0; L.l.position.copy(L.p); L.l.position.y -= (1 - u) * 0.85;
    const kipp = Math.min(1, Math.max(0, (z.rk || 0) * 1.6 - (i % 5) * 0.12)); L.l.quaternion.copy(L.q); if (kipp > 0) { const a = Math.atan2(L.p.x, L.p.z); L.l.rotateOnWorldAxis(ax.set(Math.cos(a), 0, -Math.sin(a)), kipp * 1.45); L.l.position.y -= kipp * 0.25; } });
  RIEGEL.forEach((r) => { r.visible = (z.rz ?? 12) >= 11.5; r.rotation.z = (z.rk || 0) * 0.9; });
  RZ.visible = (z.rz ?? 12) > 0;
  FLUT.visible = (z.fl || 0) > 0.01; FLUT.scale.setScalar(Math.max(0.01, z.fl || 0));
  DUENGER.visible = (z.du || 0) > 0.01; DUENGER.scale.setScalar(Math.max(0.01, z.du || 0));
  PFUETZEN.forEach((P) => { const u = z.pf || 0; P.k.visible = u > 0.01; P.k.scale.copy(P.s).multiplyScalar(Math.max(0.01, u)); });
  if (TUER1) { TUER1.quaternion.copy(TUER1Q).multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), -(z.d1 || 0) * Math.PI / 180)); }
  if (TUER2) { TUER2.quaternion.copy(TUER2Q).multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), -(z.d2 || 0) * Math.PI / 180)); }
  for (const f of FERN) { f.o.quaternion.copy(f.q).multiply(qa.setFromAxisAngle(ax.set(0, 0, 1), wind * 0.06 * Math.sin(t * 1.7 + f.s) + 0.008 * Math.sin(t * 0.9 + f.s))); }
  stelleStaub(z.st ? z.st[0] : -1, z.st ? z.st[1] : [0, 0, 0], z.st ? z.st[2] : '#d8c8a8');
  // Figuren
  const hell = 1 + (z.bl || 0) * 0.6;
  await stelleFigur('n1', z.f?.n1, n, hell); await stelleFigur('n2', z.f?.n2, n, hell);
}
b.registriere(stelle);
window.info = { bilder: film.bilder.length };
// Pruefhilfe: Weltpunkt (Blender) -> Bildpixel der aktuellen Kamera
window.projiziere = (p) => { const v = B(...p).project(kamera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
