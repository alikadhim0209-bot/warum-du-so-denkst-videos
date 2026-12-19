// eltern01 – Three.js-Szene: Blender-Welt (GLB, Puppenhaus-Schnitt) + 2D-Figuren (pycairo-Sprites) + Spiegel, Roehrenmonitor, Handy.
// Alles pro Bild aus daten/film.json (deterministisch). Blender-Achsen x rechts, y nach hinten, z oben -> three (x, z, -y).
// Aufruf: node ~/.claude/vorlagen/threejs/render/render.mjs <eltern01> --sekunden 58.45 [--vorschau]
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { erstelleBuehne } from 'kern/buehne.js';

const Q = new URLSearchParams(location.search);
const b = erstelleBuehne({ fov: 50, hintergrund: 0x0a1020 });
const { renderer, szene, kamera } = b;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.type = THREE.PCFShadowMap;
const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const film = await (await fetch('./daten/film.json')).json();
const META = await (await fetch('./sprites/meta.json')).json().catch(() => ({}));
const O = film.info.orte;
kamera.layers.enable(2);                       // Layer 2 = echter Sohn (nicht im Spiegel), Layer 1 = Spiegelbild (nur im Spiegel)

// ------------------------------------------------------------------ Welt
const lader = new GLTFLoader();
const lade = (n) => new Promise((ok, f) => lader.load(`./welt/glb/${n}.glb`, (g) => ok(g.scene), undefined, f));
const [haus, requis] = await Promise.all(['haus', 'requisiten'].map(lade));
szene.add(haus);
const LEUCHT = /^(lampe_schirm_innen|kerze_flamme|fenster_nachbar|laterne_licht|kueche_licht|crt_led|auto_scheinwerfer|auto_ruecklicht|auto_geparkt_scheinwerfer|auto_geparkt_ruecklicht)/;
haus.traverse((m) => { if (!m.isMesh) return; if ((/lampe_schirm_innen/.test(m.name) || /lampe_schirm_innen/.test(m.parent?.name || '')) && m.material.emissiveIntensity !== undefined) { m.material = m.material.clone(); m.material.emissiveIntensity = 0.9; }
  const leucht = LEUCHT.test(m.name) || LEUCHT.test(m.parent?.name || '');
  m.castShadow = !leucht; m.receiveShadow = !leucht; });
const holen = (w, n) => { const o = w.getObjectByName(n); if (!o) console.warn('fehlt:', n); return o; };
const klon = (n) => { const o = holen(requis, n); const k = o.clone(true); k.position.set(0, 0, 0);
  k.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.castShadow = true; m.receiveShadow = true; } }); szene.add(k); return k; };

// ------------------------------------------------------------------ Licht
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x2a2030, 0.55); szene.add(hemi);
const lampeL = new THREE.PointLight(0xffc27a, 9.0, 0, 2); lampeL.position.copy(B(0, 1.5, 1.86)); lampeL.castShadow = true;
lampeL.shadow.mapSize.set(2048, 2048); lampeL.shadow.bias = -0.0008; lampeL.shadow.radius = 4; lampeL.shadow.camera.near = 0.05; szene.add(lampeL);
const fuellL = new THREE.PointLight(0xffd3a0, 2.2, 0, 2); fuellL.position.copy(B(0.2, -0.9, 1.9)); szene.add(fuellL);     // warmes Fuelllicht von vorn (Stehlampe ausserhalb, wirkt wie Raumlicht)
const kerzeL = new THREE.PointLight(0xffa040, 0.25, 0, 2); kerzeL.position.copy(B(0.322, 1.24, 1.0)); szene.add(kerzeL);
const kuecheL = new THREE.PointLight(0xfff0d8, 6.0, 0, 2); kuecheL.position.copy(B(3.6, 1.8, 2.45)); szene.add(kuecheL);
const mond = new THREE.DirectionalLight(0x7f9cff, 0.55); mond.position.copy(B(-3, 14, 9)); mond.target.position.copy(B(0, 2, 1)); szene.add(mond, mond.target);
const laterneL = new THREE.PointLight(0xffb060, 14.0, 0, 2); laterneL.position.copy(B(1.9, 5.5, 3.6)); szene.add(laterneL);
const ogL = new THREE.PointLight(0xb8c4ff, 3.2, 0, 2); ogL.position.copy(B(0.3, 0.6, 4.9)); szene.add(ogL);
const ogF = new THREE.PointLight(0xffd2a0, 1.6, 0, 2); ogF.position.copy(B(-0.3, 1.3, 4.6)); szene.add(ogF);   // Flurlicht durch die offene Tuer (Jugendzimmer, Fuellung)              // Mondschein im Jugendzimmer
const crtL = new THREE.PointLight(0x9fd8ff, 0, 0, 2); crtL.position.copy(B(-0.6, 2.75, 3.95)); szene.add(crtL);
const nachbarL = new THREE.PointLight(0xffc070, 30, 0, 2); nachbarL.position.copy(B(0, 15, 2)); szene.add(nachbarL);

// ------------------------------------------------------------------ Schnee (fallend, deterministisch aus t)
const SN = 2600; const snGeo = new THREE.BufferGeometry(); snGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 3), 3));
const schnee = new THREE.Points(snGeo, new THREE.PointsMaterial({ color: 0xe8eeff, size: 0.05, transparent: true, opacity: 0.9, depthWrite: false }));
schnee.frustumCulled = false; szene.add(schnee);
const rz = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
function stelleSchnee(t) { const p = snGeo.attributes.position.array;
  for (let i = 0; i < SN; i++) { const v = 0.45 + rz(i, 3) * 0.35, h = 7.5, y = h - ((t * v + rz(i, 2) * h) % h) - 0.3;
    const x = (rz(i, 0) - 0.5) * 22 + Math.sin(t * 0.7 + i) * 0.15, yy = 3.9 + rz(i, 1) * 11;
    const P = B(x, yy, y); p[i * 3] = P.x; p[i * 3 + 1] = P.y; p[i * 3 + 2] = P.z; }
  snGeo.attributes.position.needsUpdate = true; }

// ------------------------------------------------------------------ bewegliche Teile der Welt
const ZEIGER = ['uhr_zeiger_sek', 'uhr_zeiger_min', 'uhr_zeiger_std'].map((n) => { const o = holen(haus, n); return { o, q: o.quaternion.clone() }; });
const FLAMME = holen(haus, 'kerze_flamme'); const FLAMME_S = FLAMME.scale.clone();
const LAMPE = holen(haus, 'lampe'); const LAMPE_Q = LAMPE.quaternion.clone();
const STUEHLE = { s: holen(haus, 'stuhl_sohn'), v: holen(haus, 'stuhl_vater'), m: holen(haus, 'stuhl_mutter') };
const STUHL_P = Object.fromEntries(Object.entries(STUEHLE).map(([k, o]) => [k, o.position.clone()]));
const BAUM = holen(haus, 'baum_aussen'); const BAUM_Q = BAUM.quaternion.clone();
const VORH = ['vorhang_links', 'vorhang_rechts', 'vorhang_og_links', 'vorhang_og_rechts'].map((n) => { const o = holen(haus, n); return o ? { o, q: o.quaternion.clone() } : null; }).filter(Boolean);
const BESTECK = holen(haus, 'besteck_sohn'); const BESTECK_P = BESTECK?.position.clone();
const qa = new THREE.Quaternion(), ax = new THREE.Vector3();

// Requisiten
const TELLER = klon('teller_sohn'), SCHNITZEL = klon('schnitzel'), BERG = klon('kartoffelberg');
const SCHUESSEL = klon('schuessel_kartoffeln'), ZEITUNG = klon('zeitung_tisch'), SERV = klon('serviette'), HANDY = klon('handy');
const AUTO = klon('auto');
const STUECKE = SCHNITZEL.children.map((c) => ({ c, p: c.position.clone(), d: new THREE.Vector3(c.position.x, 0, c.position.z).normalize() }));
const RAEDER = ['auto_rad_vl', 'auto_rad_vr', 'auto_rad_hl', 'auto_rad_hr'].map((n) => AUTO.getObjectByName(n)).filter(Boolean).map((o) => ({ o, q: o.quaternion.clone() }));

// ------------------------------------------------------------------ Kinderfoto
const tl = new THREE.TextureLoader();
const fotoTex = await tl.loadAsync('./figuren/foto_kindheit.png'); fotoTex.flipY = false; fotoTex.colorSpace = THREE.SRGBColorSpace; fotoTex.anisotropy = 8;
const FOTO = holen(haus, 'foto_kindheit_bild');
FOTO.material = new THREE.MeshStandardMaterial({ map: fotoTex, roughness: 0.6, emissive: 0xffffff, emissiveMap: fotoTex, emissiveIntensity: 0.12 });

// ------------------------------------------------------------------ Spiegel (echte Spiegelung, Spiegelbild-Figur auf Layer 1)
const SPGLAS = holen(haus, 'spiegel_glas'); SPGLAS.visible = false;
const spShader = { ...Reflector.ReflectorShader, uniforms: { ...Reflector.ReflectorShader.uniforms, wel: { value: 0 } },
  fragmentShader: Reflector.ReflectorShader.fragmentShader.replace('uniform vec3 color;', 'uniform vec3 color; uniform float wel;')
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );', 'vec4 uv = vUv; uv.x += sin(uv.y / uv.w * 70.0) * wel * 0.012 * uv.w; vec4 base = texture2DProj( tDiffuse, uv );')
    .replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );', 'gl_FragColor = vec4( base.rgb * color, 1.0 );') };
const spiegel = new Reflector(new THREE.PlaneGeometry(0.6, 1.0), { shader: spShader, color: new THREE.Color(0.86, 0.84, 0.8), textureWidth: 1024, textureHeight: 1700, clipBias: 0.003 });
spiegel.position.copy(B(0, 3.574, 1.45)); szene.add(spiegel);
const spKam = spiegel.getReflectionCamera(kamera); spKam.layers.set(0); spKam.layers.enable(1);

// ------------------------------------------------------------------ Roehrenmonitor: UI-Canvas + Live-Bild (Esszimmer) im Programmfenster
const CRT = holen(haus, 'crt_schirm');
const crtCan = document.createElement('canvas'); crtCan.width = 1024; crtCan.height = 768; const cg = crtCan.getContext('2d');
const crtTex = new THREE.CanvasTexture(crtCan); crtTex.flipY = false; crtTex.colorSpace = THREE.SRGBColorSpace;
const liveRT = new THREE.WebGLRenderTarget(Math.round(b.breite * 0.6), Math.round(b.hoehe * 0.6), { type: THREE.HalfFloatType, samples: 4 });
const liveKam = new THREE.PerspectiveCamera(48, 9 / 16, 0.05, 200); liveKam.layers.enable(2);
const RECT = [0.5 - 0.1792, 0.074, 0.5 + 0.1792, 0.926];        // Programmfenster (u0, v0, u1, v1), v nach unten, 9:16 in Metern
CRT.material = new THREE.ShaderMaterial({
  uniforms: { ui: { value: crtTex }, live: { value: liveRT.texture }, rect: { value: new THREE.Vector4(...RECT) }, an: { value: 0 }, fx: { value: 0 }, zeit: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D ui; uniform sampler2D live; uniform vec4 rect; uniform float an, fx, zeit; varying vec2 vUv;
    void main(){
      vec4 u = texture2D(ui, vUv);
      vec3 c = u.rgb;
      vec2 r = (vUv - rect.xy) / (rect.zw - rect.xy);
      if (r.x >= 0.0 && r.x <= 1.0 && r.y >= 0.0 && r.y <= 1.0 && u.a < 0.5) {
        vec3 l = texture2D(live, vec2(r.x, 1.0 - r.y)).rgb;
        l = l / (1.0 + l);                                           // grob wie Tonemapping, wird zum Schluss exakt (fx=1)
        c = mix(l * vec3(0.92, 1.0, 1.05), texture2D(live, vec2(r.x, 1.0 - r.y)).rgb, fx);
      }
      float scan = 0.88 + 0.12 * sin(vUv.y * 768.0 * 3.14159);
      float vign = 1.0 - 0.35 * pow(length((vUv - 0.5) * vec2(1.1, 1.3)), 2.0);
      float roll = 1.0 + 0.04 * sin(vUv.y * 9.0 - zeit * 4.0);
      vec3 roehre = c * scan * vign * roll + vec3(0.02, 0.05, 0.07) * (1.0 - fx);
      vec3 aus = mix(roehre, c, fx) * an;
      gl_FragColor = vec4(aus * (fx > 0.999 ? 1.0 : 1.6), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
CRT.material.toneMapped = true;

function zeichneCRT(t, d) {
  const g = cg, Wc = 1024, Hc = 768; g.clearRect(0, 0, Wc, Hc);
  g.fillStyle = '#05080a'; g.fillRect(0, 0, Wc, Hc);
  const x0 = RECT[0] * Wc, x1 = RECT[2] * Wc, y0 = RECT[1] * Hc, y1 = RECT[3] * Hc;
  if (!d.fenster) {                                       // Eingabe: REGRESSION
    g.fillStyle = '#0b1a12'; g.fillRect(0, 0, Wc, Hc);
    g.font = 'bold 40px Consolas, monospace'; g.fillStyle = '#7dffa8'; g.fillText('C:\\ZUHAUSE> suche --was ist das', 60, 120);
    g.font = 'bold 120px Consolas, monospace'; const txt = 'REGRESSION'.slice(0, d.buch || 0);
    g.fillText(txt + ((Math.floor(t * 2.5) % 2 === 0 || (d.buch || 0) < 10) ? '_' : ''), 70, 420);
    if ((d.buch || 0) >= 10) { g.font = '34px Consolas, monospace'; g.fillStyle = '#c8ffd8'; g.fillText('= Rueckfall in ein frueheres Verhalten', 74, 500); }
    crtTex.needsUpdate = true; return;
  }
  const f = d.fenster;
  g.globalAlpha = 1; g.fillStyle = '#2c6fa8'; g.fillRect(0, 0, Wc, Hc);                        // Desktop
  g.globalAlpha = f;
  g.fillStyle = '#d6d2c8'; g.fillRect(20, 14, Wc - 40, Hc - 28);                              // Programmfenster
  g.fillStyle = '#183e8c'; g.fillRect(20, 14, Wc - 40, 44); g.fillStyle = '#fff'; g.font = 'bold 28px Tahoma, Arial'; g.fillText('alte_rolle.exe', 34, 46);
  g.fillStyle = '#c0392b'; g.fillRect(Wc - 70, 20, 36, 32); g.fillStyle = '#fff'; g.fillText('×', Wc - 62, 46);
  g.clearRect(x0, y0, x1 - x0, y1 - y0);                                                          // Live-Bereich (Shader setzt Esszimmer ein)
  g.strokeStyle = '#555'; g.lineWidth = 4; g.strokeRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  g.fillStyle = '#222'; g.font = 'bold 24px Tahoma, Arial';
  g.fillText('PROZESS', 40, 110); g.font = '22px Tahoma, Arial'; g.fillText('Rolle: Kind', 40, 145); g.fillText('läuft seit:', 40, 180); g.fillText('15 Jahren', 40, 210);
  g.fillText('Ort: ZUHAUSE', 40, 250); g.fillText('CPU: 100 %', 40, 290);
  g.fillStyle = '#c62828'; g.fillRect(40, 310, 260, 22 + 0 * 8); g.fillStyle = '#fff'; g.fillText('', 0, 0);
  // Knopf LOESCHEN (rechts)
  const bx = 760, by = 420, bw = 220, bh = 80; const gedr = d.klick && t < 13.85;
  g.fillStyle = gedr ? '#8e1a1a' : '#c62828'; g.fillRect(bx, by + (gedr ? 3 : 0), bw, bh); g.fillStyle = '#fff'; g.font = 'bold 34px Tahoma, Arial'; g.fillText('LÖSCHEN', bx + 34, by + 52 + (gedr ? 3 : 0));
  g.fillStyle = '#9a9a9a'; g.fillRect(bx, by + 110, bw, 60); g.fillStyle = '#fff'; g.font = '26px Tahoma, Arial'; g.fillText('BEHALTEN', bx + 50, by + 150);
  g.globalAlpha = 1;
  // Fehlermeldung
  if (d.fehler) { g.globalAlpha = 1; const s = 0.85 + 0.15 * d.fehler, ew = 620 * s, eh = 250 * s, ex = Wc / 2 - ew / 2, ey = Hc / 2 - eh / 2 - 30;
    g.fillStyle = '#ece9df'; g.fillRect(ex, ey, ew, eh); g.fillStyle = '#183e8c'; g.fillRect(ex, ey, ew, 40 * s);
    g.fillStyle = '#fff'; g.font = `bold ${24 * s}px Tahoma, Arial`; g.fillText('Fehler', ex + 14, ey + 28 * s);
    g.fillStyle = '#d32f2f'; g.beginPath(); g.arc(ex + 60 * s, ey + 115 * s, 34 * s, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `bold ${44 * s}px Arial`; g.fillText('×', ex + 46 * s, ey + 131 * s);
    g.fillStyle = '#111'; g.font = `bold ${26 * s}px Tahoma, Arial`; g.fillText('Kann nicht gelöscht werden.', ex + 115 * s, ey + 100 * s);
    g.font = `${24 * s}px Tahoma, Arial`; g.fillText('Wird verwendet von: ZUHAUSE', ex + 115 * s, ey + 140 * s);
    g.fillStyle = '#d6d2c8'; g.fillRect(ex + ew / 2 - 60 * s, ey + 180 * s, 120 * s, 46 * s); g.strokeStyle = '#555'; g.strokeRect(ex + ew / 2 - 60 * s, ey + 180 * s, 120 * s, 46 * s);
    g.fillStyle = '#111'; g.fillText('OK', ex + ew / 2 - 18 * s, ey + 212 * s); }
  // Mauszeiger
  if (d.maus !== undefined && !(d.fx > 0.01)) {
    let mx = 300 + (bx + 110 - 300) * d.maus, my = 600 + (by + 45 - 600) * d.maus;
    if (d.maus2) { const ox = Wc / 2, oy = Hc / 2 - 30 + 125; mx += (ox - mx) * d.maus2; my += (oy - my) * d.maus2; }
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my + 40); g.lineTo(mx + 11, my + 30); g.lineTo(mx + 20, my + 48);
    g.lineTo(mx + 27, my + 45); g.lineTo(mx + 18, my + 27); g.lineTo(mx + 31, my + 27); g.closePath(); g.fill(); g.stroke(); }
  crtTex.needsUpdate = true;
}

// ------------------------------------------------------------------ Handy-Bildschirm
const HSCHIRM = HANDY.getObjectByName('handy_schirm');
const hCan = document.createElement('canvas'); hCan.width = 340; hCan.height = 720; const hg = hCan.getContext('2d');
const hTex = new THREE.CanvasTexture(hCan); hTex.flipY = false; hTex.colorSpace = THREE.SRGBColorSpace; hTex.anisotropy = 8;
HSCHIRM.material = new THREE.MeshBasicMaterial({ map: hTex, toneMapped: false });
const blase = (g, x, y, w, txt, ich, farbe, schrift = 22) => { g.font = `${schrift}px "Segoe UI", "Segoe UI Emoji", Arial`;
  const zeilen = []; let z = ''; for (const wd of txt.split(' ')) { const tz = z ? z + ' ' + wd : wd; if (g.measureText(tz).width > w - 28 && z) { zeilen.push(z); z = wd; } else z = tz; } zeilen.push(z);
  const h = zeilen.length * (schrift + 6) + 18; g.fillStyle = farbe; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill();
  g.fillStyle = ich ? '#fff' : '#111'; zeilen.forEach((l, i) => g.fillText(l, x + 14, y + 12 + schrift + i * (schrift + 6))); return h; };
function zeichneHandy(t, d) {
  const g = hg, Wh = 340, Hh = 720; g.globalAlpha = 1;
  const feed = (s) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, Wh, Hh);
    for (let i = -1; i < 7; i++) { const y = 60 + i * 170 - (s % 170); const k = Math.floor(s / 170) + i;
      g.fillStyle = '#fff'; g.fillRect(12, y, Wh - 24, 158); g.fillStyle = ['#f6a37c', '#7cc1f6', '#a8e08c', '#e9a0d8', '#f3d36b'][((k % 5) + 5) % 5]; g.fillRect(20, y + 34, Wh - 40, 96);
      g.fillStyle = '#bbb'; g.beginPath(); g.arc(34, y + 18, 11, 0, 7); g.fill(); g.fillRect(52, y + 12, 120, 10); g.fillRect(20, y + 138, 200, 8); }
    g.fillStyle = '#fff'; g.fillRect(0, 0, Wh, 48); g.fillStyle = '#111'; g.font = 'bold 22px "Segoe UI", Arial'; g.fillText('Für dich', 120, 33); };
  if (d.m === 'feed') feed(d.s);
  else if (d.m === 'beweis') { g.fillStyle = '#101820'; g.fillRect(0, 0, Wh, Hh); g.fillStyle = '#1e88e5'; g.fillRect(20, 150, Wh - 40, 380);
    g.fillStyle = '#fff'; g.font = 'bold 40px "Segoe UI", Arial'; g.fillText('BEFÖRDERT', 58, 300); g.font = '62px "Segoe UI Emoji"'; g.fillText('✅', 130, 400);
    g.font = '24px "Segoe UI", Arial'; g.fillText('Teamleiter ab Januar', 62, 460); g.fillStyle = '#ffd54f';
    for (let i = 0; i < 26; i++) g.fillRect((i * 53) % Wh, 120 + ((i * 97 + t * 160) % 460), 8, 14); }
  else { // Chat
    g.fillStyle = '#ece5dd'; g.fillRect(0, 0, Wh, Hh); g.fillStyle = '#075e54'; g.fillRect(0, 0, Wh, 70);
    g.fillStyle = '#fff'; g.font = 'bold 24px "Segoe UI", Arial'; g.fillText('Geschwister', 70, 34); g.font = '17px "Segoe UI", Arial'; g.fillText('Lena, Tim, Du', 70, 58);
    g.fillStyle = '#cfd8dc'; g.beginPath(); g.arc(36, 36, 22, 0, 7); g.fill(); g.font = '24px "Segoe UI Emoji"'; g.fillText('👨‍👩‍👧‍👦', 21, 45);
    let y = 110;
    const voll = 'Das hier. Genau unsere Familie 😅'; const n = Math.round(voll.length * (d.tipp || 0));
    if (!d.ges) { // tippt im Eingabefeld
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(10, Hh - 70, Wh - 80, 52, 26); g.fill(); g.fillStyle = '#111'; g.font = '19px "Segoe UI", "Segoe UI Emoji", Arial';
      g.fillText(voll.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ''), 26, Hh - 36); g.fillStyle = '#128c7e'; g.beginPath(); g.arc(Wh - 38, Hh - 44, 26, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 26px Arial'; g.fillText('➤', Wh - 50, Hh - 34);
      // Video-Vorschau schon angehaengt
      g.fillStyle = '#dcf8c6'; g.beginPath(); g.roundRect(Wh - 250, Hh - 300, 236, 210, 14); g.fill(); g.fillStyle = '#263238'; g.fillRect(Wh - 240, Hh - 290, 216, 150);
      g.fillStyle = '#fff'; g.font = '40px "Segoe UI Emoji"'; g.fillText('▶', Wh - 150, Hh - 200); g.fillStyle = '#111'; g.font = '16px "Segoe UI", Arial'; g.fillText('Warum du zuhause wieder 15 bist', Wh - 238, Hh - 115);
    } else {
      const off = (1 - d.ges) * 40;
      g.fillStyle = '#dcf8c6'; g.beginPath(); g.roundRect(Wh - 250, y + off, 236, 250, 14); g.fill(); g.fillStyle = '#263238'; g.fillRect(Wh - 240, y + 10 + off, 216, 150);
      g.fillStyle = '#fff'; g.font = '40px "Segoe UI Emoji"'; g.fillText('▶', Wh - 150, y + 100 + off); g.fillStyle = '#111'; g.font = '16px "Segoe UI", Arial'; g.fillText('Warum du zuhause wieder 15 bist', Wh - 238, y + 186 + off);
      g.font = '17px "Segoe UI", "Segoe UI Emoji", Arial'; g.fillText('Das hier. Genau unsere Familie 😅', Wh - 242, y + 214 + off); g.fillStyle = '#34b7f1'; g.font = '16px Arial'; g.fillText('✓✓', Wh - 44, y + 240 + off);
      y += 270;
      if (d.a1) { g.globalAlpha = 1; g.fillStyle = '#c2185b'; g.font = 'bold 17px "Segoe UI", Arial'; g.fillText('Lena', 22, y + 20 - (1 - d.a1) * 20); const h = blase(g, 14, y + 26 - (1 - d.a1) * 20, 230, '😂 genau SO', false, '#fff', 24); y += h + 40; }
      if (d.a2) { g.fillStyle = '#1565c0'; g.font = 'bold 17px "Segoe UI", Arial'; g.fillText('Tim', 22, y + 20 - (1 - d.a2) * 20); blase(g, 14, y + 26 - (1 - d.a2) * 20, 260, 'Mama hat mich GESTERN gefragt ob ich genug esse 😭', false, '#fff', 21); }
    }
    if (d.zu) { g.globalAlpha = d.zu; feed(0); g.globalAlpha = 1; }
  }
  // Statusleiste
  g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, Wh, 8);
  hTex.needsUpdate = true;
}

// ------------------------------------------------------------------ Figuren: Sprite-Ebenen
const SP = film.info.sprite;
const spGeo = new THREE.PlaneGeometry(SP.w / SP.pxm, SP.h / SP.pxm);
spGeo.translate(SP.w / 2 / SP.pxm - SP.fx / SP.pxm, -(SP.h / 2 / SP.pxm - SP.fy / SP.pxm), 0);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function neueFigur(layer) {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
  mat.userData.vor = { value: 0.0 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uVor = mat.userData.vor;
    sh.vertexShader = 'uniform float uVor;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n  mvPosition.xyz *= max(0.05, 1.0 - uVor / length(mvPosition.xyz));\n  gl_Position = projectionMatrix * mvPosition;'); };
  const me = new THREE.Mesh(spGeo, mat); me.renderOrder = 3; me.layers.set(layer); szene.add(me);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  blob.rotation.x = -Math.PI / 2; blob.layers.set(layer); szene.add(blob);
  return { me, blob, tex: null };
}
const FIG = { du: neueFigur(2), mutter: neueFigur(0), vater: neueFigur(0), spiegel: neueFigur(1) };
async function ladeBild(url) { const r = await fetch(url); if (!r.ok) return null; return await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' }); }
const blickPunkt = new THREE.Vector3();
async function stelleFigur(id, f, n, blick, hell) {
  const F = FIG[id]; F.me.visible = F.blob.visible = false; if (!f) return null;
  const img = await ladeBild(`./sprites/${id}/${String(n).padStart(5, '0')}.png`); if (!img) return null;
  if (F.tex) F.tex.dispose(); F.tex = new THREE.Texture(img); F.tex.colorSpace = THREE.SRGBColorSpace; F.tex.flipY = false; F.tex.needsUpdate = true;
  F.me.material.map = F.tex; F.me.material.needsUpdate = true;
  const A = B(f.x, f.y, f.z || 0); F.me.position.copy(A);
  F.me.rotation.y = Math.atan2(blick.x - A.x, blick.z - A.z);
  F.me.material.color.setScalar(hell); F.me.material.userData.vor.value = f.vor ?? 0;
  F.blob.position.copy(A); F.blob.position.y += 0.004; F.blob.rotation.z = -F.me.rotation.y;
  F.me.visible = true; F.blob.visible = (f.vor || 0) > 0.01;
  return F.me;
}
// Sprite-Pixel -> Weltpunkt auf der Ebene der Figur
const spritePunkt = (me, px, py, tiefe = 0) => { me.updateMatrixWorld(true); const v = new THREE.Vector3((px - SP.fx) / SP.pxm, (SP.fy - py) / SP.pxm, -tiefe); return me.localToWorld(v); };

// ------------------------------------------------------------------ Bild n
async function stelle(t, n) {
  const z = film.bilder[Math.min(n, film.bilder.length - 1)];
  const k = z.k; kamera.position.copy(B(...k.o)); kamera.up.set(0, 1, 0); kamera.lookAt(B(...k.z)); kamera.fov = k.f; kamera.updateProjectionMatrix();
  // Welt lebt
  const sek = -t * Math.PI * 2 / 60, min = sek / 60, std = min / 12;
  [sek, min, std].forEach((w, i) => { const Z = ZEIGER[i]; Z.o.quaternion.copy(Z.q).multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), 0)); Z.o.rotateOnWorldAxis(ax.set(0, 0, 1), w); });
  FLAMME.scale.set(FLAMME_S.x * (1 - 0.08 * z.fl), FLAMME_S.y * (0.9 + 0.22 * z.fl), FLAMME_S.z * (1 - 0.08 * z.fl)); kerzeL.intensity = 0.2 + 0.1 * z.fl;
  LAMPE.quaternion.copy(LAMPE_Q).multiply(qa.setFromAxisAngle(ax.set(1, 0, 0), 0.006 * Math.sin(t * 1.9)));
  BAUM.quaternion.copy(BAUM_Q).multiply(qa.setFromAxisAngle(ax.set(0, 0, 1), 0.012 * Math.sin(t * 1.1) + 0.006 * Math.sin(t * 2.7)));
  VORH.forEach((v, i) => v.o.quaternion.copy(v.q).multiply(qa.setFromAxisAngle(ax.set(1, 0, 0), 0.01 * Math.sin(t * 0.8 + i))));
  stelleSchnee(t);
  // Auto faehrt vorbei (12 s nahe Spur +x, 33 s ferne Spur -x)
  const fahrt = (t > 9 && t < 16) ? { x: 1.4 + (t - 12) * 11, y: 8.2, r: 0 } : (t > 30 && t < 37) ? { x: 1.4 - (t - 33) * 11, y: 10.8, r: Math.PI } : null;
  AUTO.visible = !!fahrt; if (fahrt) { AUTO.position.copy(B(fahrt.x, fahrt.y, -0.34)); AUTO.rotation.set(0, fahrt.r, 0); RAEDER.forEach((R) => { R.o.quaternion.copy(R.q); R.o.rotateZ(-(t * 11) / 0.31); }); }
  // Stuehle
  const R = z.r;
  STUEHLE.s.position.copy(STUHL_P.s).add(B(0, (R.stuhl || 0) + (R.sts || 0) + (R.schub || 0), 0).setY(0));
  STUEHLE.v.position.copy(STUHL_P.v).add(B(0, R.stv || 0, 0).setY(0));
  // Teller, Schnitzel, Kartoffeln
  const T = B(O.teller[0], O.teller[1] + (R.tv || 0), 0.766); TELLER.position.copy(T);
  if (BESTECK) BESTECK.position.copy(BESTECK_P).add(B(0, R.tv || 0, 0).setY(0));
  SCHNITZEL.position.copy(T).add(B(-0.02, -0.03, 0.013)); STUECKE.forEach((s) => s.c.position.copy(s.p).addScaledVector(s.d, R.sn || 0));
  BERG.position.copy(T).add(B(0.045, 0.035, 0.012)); BERG.scale.setScalar(R.kb || 0.35);
  SCHUESSEL.visible = !!R.sch; SCHUESSEL.position.copy(B(O.schuessel[0], O.schuessel[1], 0.766));
  ZEITUNG.visible = R.zt !== undefined; if (ZEITUNG.visible) { ZEITUNG.position.copy(B(R.zt, O.zeitung[1], 0.767)); ZEITUNG.rotation.set(0, 0.25 - (R.zt - O.zeitung[0]) * 0.6, 0); }
  SERV.visible = !!R.sv; SERV.position.copy(B(O.serviette[0], O.serviette[1], 0.768)); SERV.rotation.set(0, -0.5, 0);
  // Bildschirme
  const C = z.crt; CRT.material.uniforms.an.value = C.an; CRT.material.uniforms.fx.value = C.fx || 0; CRT.material.uniforms.zeit.value = t;
  crtL.intensity = 2.6 * C.an; if (C.an > 0) zeichneCRT(t, C);
  zeichneHandy(t, z.h);
  spiegel.material.uniforms.wel.value = z.wel || 0;
  // Figuren (Blick: Hauptkamera; waehrend des Live-Bilds im Monitor zur Live-Kamera)
  const LIVE = O.live;
  if (z.live) { liveKam.position.copy(B(...LIVE[0])); liveKam.lookAt(B(...LIVE[1])); liveKam.fov = LIVE[2]; liveKam.updateProjectionMatrix(); }
  const blick = z.live ? liveKam.position : kamera.position;
  const spKamPos = blick.clone(); spKamPos.z = 2 * (-3.574) - spKamPos.z;                       // Kamera am Spiegel gespiegelt
  const fig = {};
  for (const id of ['du', 'mutter', 'vater']) fig[id] = await stelleFigur(id, z.f[id], n, blick, 1.0);
  fig.spiegel = await stelleFigur('spiegel', z.f.spiegel, n, spKamPos, 0.92);
  // Handy in der Hand des Sohnes (Loch im Sprite, Handy knapp dahinter)
  const m = META[`du/${String(n).padStart(5, '0')}`];
  HANDY.visible = !!(fig.du && m && m.handy);
  if (HANDY.visible) { const h = m.handy; const P = spritePunkt(fig.du, h.mitte[0], h.mitte[1], -0.012);
    HANDY.position.copy(P); HANDY.rotation.set(0, 0, 0); HANDY.rotation.order = 'YXZ'; HANDY.rotation.y = fig.du.rotation.y;
    HANDY.rotation.x = (90 - (h.neigung ?? 55)) * Math.PI / 180 - Math.PI / 2 + Math.PI / 2; HANDY.rotateX(Math.PI / 2 - (90 - (h.neigung ?? 55)) * Math.PI / 180);
    HANDY.rotateZ(-(h.winkel || 0) * Math.PI / 180); }
  // Live-Bild fuer den Monitor
  if (z.live) { renderer.setRenderTarget(liveRT); renderer.render(szene, liveKam); renderer.setRenderTarget(null); }
}
b.registriere(stelle);
window.info = { bilder: film.bilder.length };
window.projiziere = (p) => { const v = B(...p).project(kamera); return [(v.x + 1) / 2 * b.breite, (1 - v.y) / 2 * b.hoehe, v.z]; };
window.dbg = { HANDY, FIG, kamera, THREE };
