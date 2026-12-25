// buehne2d.js – Bühne für flaches 2D in Three.js: Renderer, 2D-Kamera, Ebenen, Ausgabe.
// Schärfe wie flach2d/probebild.js: intern 2× (2160×3840, 4× MSAA), Lanczos-2 auf 1080×1920.
//   o=q:PREVIEW → intern 1× (schnell);  --vorschau (vorschau=1) → Ausgabe 540×960 aus intern 1080×1920.
// Koordinaten: Pixel, y nach oben, Bildfeld 0…1080 × 0…1920 bei Zoom 1.
// Ebenen: jede Figur/Schicht ist eine THREE.Group; ihre renderOrder ist die Ebene (three.js sortiert zuerst danach).
//   b.ebene(gruppe, nr) setzt die Ebene und leert vor der Gruppe die Schablone (Stencil), damit sich die
//   Schablonen-Nummern zweier Figuren nie vermischen. Innerhalb einer Gruppe keine weitere THREE.Group benutzen.
// Eine „Sicht“ ist ein eigenes Bild (Welt + HUD + Kamera). Jede Szene bekommt ihre eigene Sicht; so können bei
// Übergängen zwei Szenen gleichzeitig gezeichnet werden.
import * as THREE from 'three';
import { STILE } from '../flach2d/stile.js';

export const B = 1080, H = 1920, FPS = 30;

/** URL-Parameter o=a:1;b:2 → { a:'1', b:'2' } (der Renderer nimmt nur einen --param). Dazu vorschau (von --vorschau). */
export function leseOptionen() {
  const P = new URLSearchParams(location.search), o = {};
  for (const teil of String(P.get('o') ?? '').split(';')) {
    if (!teil) continue;
    const i = teil.indexOf(':');
    if (i < 0) o[teil] = '1'; else o[teil.slice(0, i)] = teil.slice(i + 1);
  }
  o.vorschau = P.get('vorschau') === '1';
  return o;
}

// Unsichtbares Dreieck, das vor seiner Gruppe die Schablone leert (ein Stück für alle Gruppen).
const LEER_GEO = new THREE.BufferGeometry();
LEER_GEO.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
const LEER_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false, transparent: true });
function leerer() {
  const m = new THREE.Mesh(LEER_GEO, LEER_MAT);
  m.name = '_schablone_leeren';
  m.frustumCulled = false;
  m.renderOrder = -1e9;
  m.userData.fest = true;
  m.onBeforeRender = (renderer) => renderer.clearStencil();
  return m;
}

/** Ein Bild: Welt (von der 2D-Kamera bewegt), HUD (fest), Kamera, Ebenen. */
export class Sicht {
  constructor(buehne) {
    this.buehne = buehne;
    this.stil = buehne.stil;
    this.o = buehne.o;
    this.B = B; this.H = H;
    this.szene = new THREE.Scene();
    this.alles = new THREE.Object3D();              // Nach-Zoom des ganzen Bildes (nur für Übergänge)
    this.welt = new THREE.Object3D();               // Parallaxe 1
    this.hud = new THREE.Object3D();                // fest am Bild
    this.alles.add(this.welt, this.hud);
    this.szene.add(this.alles);
    this.halter = new Map([[1, this.welt]]);        // je Parallaxe-Wert ein Halter
    this.kamera = { x: B / 2, y: H / 2, zoom: 1, dreh: 0 };
    this.nach = { zoom: 1, px: B / 2, py: H / 2, dx: 0, dy: 0 };
    this.hintergrund = new THREE.Color(this.stil.hintergrund);
  }

  /** Gruppe auf Ebene nr legen (0–9 Himmel … 50–79 Figuren … 90–94 Effekte). parallaxe: 1 = volle Weltbewegung, 0 = fest am Bild. */
  ebene(gruppe, nr, { parallaxe = 1 } = {}) {
    gruppe.renderOrder = nr;
    if (!gruppe.children.some((c) => c.name === '_schablone_leeren')) gruppe.add(leerer());
    let h = this.halter.get(parallaxe);
    if (!h) { h = new THREE.Object3D(); this.halter.set(parallaxe, h); this.alles.add(h); }
    h.add(gruppe);
    return gruppe;
  }
  /** Gruppe fest ans Bild hängen (Schrift, Banner, Tempolinien). nr 90–94 Effekte, 95+ Schrift. */
  hudEbene(gruppe, nr = 95) {
    gruppe.renderOrder = nr;
    if (!gruppe.children.some((c) => c.name === '_schablone_leeren')) gruppe.add(leerer());
    this.hud.add(gruppe);
    return gruppe;
  }
  /** Ebene einer Gruppe später ändern (z. B. Figur geht hinter eine andere). */
  setzeEbene(gruppe, nr) { gruppe.renderOrder = nr; return gruppe; }

  _kam(p) {
    const k = this.kamera;
    return { x: B / 2 + p * (k.x - B / 2), y: H / 2 + p * (k.y - H / 2), zoom: Math.pow(Math.max(1e-4, k.zoom), p), dreh: k.dreh * p };
  }
  /** Weltpunkt → Bildpunkt (Pixel, y nach oben) mit der aktuellen Kamera. */
  zuBild(x, y, parallaxe = 1) {
    const k = this._kam(parallaxe), c = Math.cos(-k.dreh), s = Math.sin(-k.dreh), dx = x - k.x, dy = y - k.y, n = this.nach;
    const bx = B / 2 + k.zoom * (c * dx - s * dy), by = H / 2 + k.zoom * (s * dx + c * dy);
    return [n.px + n.zoom * (bx - n.px) + n.dx, n.py + n.zoom * (by - n.py) + n.dy];
  }
  /**
   * Bildpunkt eines Objekts (z. B. Knochen einer Figur: b.bildVon(fig.knochen.lid_R)) mit der aktuellen Kamera.
   * lx, ly = Punkt im Objekt (lokale Pixel). Praktisch für Übergänge („Zoom ins Auge“) und Untertitel-Lage.
   */
  bildVon(objekt, lx = 0, ly = 0) {
    let x = lx, y = ly, o = objekt, p = 1;
    for (; o && o.parent && o.parent !== this.alles; o = o.parent) {
      const c = Math.cos(o.rotation.z), s = Math.sin(o.rotation.z), sx = x * o.scale.x, sy = y * o.scale.y;
      x = o.position.x + c * sx - s * sy; y = o.position.y + s * sx + c * sy;
    }
    for (const [par, h] of this.halter) if (h === o) p = par;
    return o === this.hud ? [x, y] : this.zuBild(x, y, p);
  }
  /** Bildpunkt → Weltpunkt (Umkehrung von zuBild, ohne Nach-Zoom). */
  zuWelt(bx, by, parallaxe = 1) {
    const k = this._kam(parallaxe), c = Math.cos(k.dreh), s = Math.sin(k.dreh), dx = (bx - B / 2) / k.zoom, dy = (by - H / 2) / k.zoom;
    return [k.x + c * dx - s * dy, k.y + s * dx + c * dy];
  }
  /** Kamera so setzen, dass der Weltpunkt (x, y) in der Bildmitte liegt (kurz für kamera.x/y/zoom/dreh). */
  schaue(x, y, zoom = this.kamera.zoom, dreh = this.kamera.dreh) { Object.assign(this.kamera, { x, y, zoom, dreh }); return this; }

  /** Kamera auf die Halter übertragen und alle Materialien in eine gemeinsame Sortierung bringen (vor jedem Zeichnen). */
  richte() {
    for (const [p, h] of this.halter) {
      const k = this._kam(p), c = Math.cos(-k.dreh), s = Math.sin(-k.dreh);
      h.scale.setScalar(k.zoom);
      h.rotation.z = -k.dreh;
      h.position.set(B / 2 - k.zoom * (c * k.x - s * k.y), H / 2 - k.zoom * (s * k.x + c * k.y), 0);
    }
    const n = this.nach;
    this.alles.scale.setScalar(n.zoom);
    this.alles.position.set(n.px * (1 - n.zoom) + n.dx, n.py * (1 - n.zoom) + n.dy, 0);
    // three.js zeichnet sonst erst alle deckenden, dann alle durchsichtigen Teile: ein halb durchsichtiger Schatten im
    // Hintergrund läge dann über jeder Figur. Deshalb zählt hier alles als „durchsichtig“ → eine Liste, streng nach Ebene.
    this.szene.traverse((o) => {
      const m = o.material;
      if (!m) return;
      if (Array.isArray(m)) { for (const x of m) if (!x.transparent) x.transparent = true; } else if (!m.transparent) m.transparent = true;
    });
    this.szene.updateMatrixWorld(true);
  }

  /** Alles freigeben (Geometrien, Materialien, Texturen). Danach ist die Sicht leer. */
  raeume() {
    const gesehen = new Set();
    const frei = (x) => { if (x && !gesehen.has(x) && typeof x.dispose === 'function') { gesehen.add(x); x.dispose(); } };
    this.szene.traverse((o) => {
      if (o.userData?.fest) return;
      if (o.geometry && !o.geometry.userData?.fest) frei(o.geometry);
      for (const m of [].concat(o.material ?? [])) {
        if (m.userData?.fest) continue;
        for (const w of Object.values(m)) if (w && w.isTexture && !w.userData?.fest) frei(w);
        if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture && !u.value.userData?.fest) frei(u.value);
        frei(m);
      }
    });
    this.alles.clear(); this.welt.clear(); this.hud.clear();
    this.halter = new Map([[1, this.welt]]);
    this.alles.add(this.welt, this.hud);
  }
}

const lanczos = (ss) => {
  const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
  const g = [0.5, 1.5, 2.5, 3.5].map((d) => { const x = d / ss; return Math.abs(x) < 2 ? sinc(x) * sinc(x / 2) : 0; });
  const s = 2 * g.reduce((a, c) => a + c, 0);
  return g.map((v) => v / s);
};

/**
 * Bühne anlegen. Rückgabe b:
 *   b.stil (STILE[3] + _ss), b.o (Optionen), b.welt / b.hud / b.kamera / b.ebene(...) (Standard-Sicht),
 *   b.neueSicht(), b.zeichneSicht(sicht), b.ausgeben(), b.registriere((t, n) => …).
 */
export function erstelleBuehne2D({ stilNr = 3 } = {}) {
  const o = leseOptionen();
  const vorschauBild = o.vorschau;                                   // --vorschau: Ausgabe 540×960
  const SS = o.q === 'PREVIEW' || vorschauBild ? 1 : 2;              // interne Auflösung gegenüber 1080×1920
  const AB = vorschauBild ? B / 2 : B, AH = vorschauBild ? H / 2 : H;
  const stil = { ...STILE[stilNr], _ss: SS };

  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: true });
  renderer.setPixelRatio(1);
  renderer.setSize(AB, AH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  document.body.style.margin = '0';
  document.body.style.background = '#222';
  document.body.appendChild(renderer.domElement);

  const kamera = new THREE.OrthographicCamera(0, B, H, 0, -10, 10);
  kamera.position.z = 5;
  kamera.updateMatrixWorld(true);

  const rb = Math.round(B * SS), rh = Math.round(H * SS);
  const ziele = {};
  const ziel = (name) => (ziele[name] ??= new THREE.WebGLRenderTarget(rb, rh, {
    type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: 4,
    minFilter: name === 'haupt' ? THREE.NearestFilter : THREE.LinearFilter, magFilter: name === 'haupt' ? THREE.NearestFilter : THREE.LinearFilter,
  }));

  // Ausgabe: Lanczos-2 beim Verkleinern (2:1), sonst 1:1; lineare Farben → sRGB
  const verh = rb / AB;
  const aus = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, quelle: { value: new THREE.Vector2(rb, rh) }, gew: { value: lanczos(Math.max(1, verh)) }, direkt: { value: verh > 1.01 ? 0 : 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D t; uniform vec2 quelle; uniform float gew[4]; uniform int direkt; varying vec2 vUv;
      float w(int k){ int d = k < 0 ? -k-1 : k; return d==0?gew[0]:d==1?gew[1]:d==2?gew[2]:gew[3]; }
      vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(0.0031308, c)); }
      void main(){
        vec3 c = vec3(0.0);
        if (direkt == 1) { c = texture2D(t, (floor(vUv*quelle)+0.5)/quelle).rgb; }
        else {
          vec2 m = vUv * quelle;
          for (int j=-4;j<4;j++){ float wy=w(j); for (int i=-4;i<4;i++){ c += texture2D(t, (m+vec2(float(i)+0.5,float(j)+0.5))/quelle).rgb * (w(i)*wy); } }
        }
        gl_FragColor = vec4(srgb(c), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aus);
  quad.frustumCulled = false;
  const quadSzene = new THREE.Scene(); quadSzene.add(quad);
  const quadKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const laeufer = [];
  const b = {
    B, H, FPS, SS, o, stil, renderer, kamera2d: kamera, eigenesZeichnen: false,
    neueSicht: () => new Sicht(b),
    /** Zwischenbild holen: 'haupt' (Ausgabe), 'A', 'B' (für Übergänge, erst bei Bedarf angelegt). */
    ziel,
    /** Sicht in ein Zwischenbild zeichnen. leeren=false: über das vorhandene Bild zeichnen (z. B. Untertitel). */
    zeichneSicht(sicht, { nach = 'haupt', leeren = true } = {}) {
      sicht.richte();
      renderer.setRenderTarget(ziel(nach));
      if (leeren) { renderer.setClearColor(sicht.hintergrund, 1); renderer.clear(true, true, true); } else renderer.clear(false, true, true);
      renderer.render(sicht.szene, kamera);
    },
    /** Vollbild-Shader (Übergang) nach 'haupt' rechnen. */
    vollbild(material, nach = 'haupt') {
      quad.material = material;
      renderer.setRenderTarget(ziel(nach));
      renderer.render(quadSzene, quadKamera);
    },
    /** 'haupt' scharf auf die Leinwand bringen. */
    ausgeben() {
      aus.uniforms.t.value = ziel('haupt').texture;
      quad.material = aus;
      renderer.setRenderTarget(null);
      renderer.render(quadSzene, quadKamera);
    },
    /** Funktion je Bild: fn(t, n) mit t = n / 30. */
    registriere(fn) { laeufer.push(fn); },
  };
  // Standard-Sicht: b.welt, b.hud, b.kamera, b.ebene … direkt an b (für einfache Probebilder ohne Szenenliste)
  const s0 = b.sicht0 = new Sicht(b);
  Object.assign(b, { welt: s0.welt, hud: s0.hud, kamera: s0.kamera,
    ebene: (g, nr, opt) => s0.ebene(g, nr, opt), hudEbene: (g, nr) => s0.hudEbene(g, nr), zuBild: (x, y, p) => s0.zuBild(x, y, p) });

  window.zeichneBild = async (n) => {
    const t = n / FPS;
    for (const fn of laeufer) fn(t, n);
    if (!b.eigenesZeichnen) { b.zeichneSicht(s0); b.ausgeben(); }
    return true;
  };
  let gpu = 'webgl';
  try { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); if (e) gpu = gl.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch { /* egal */ }
  window.bildInfo = { breite: AB, hoehe: AH, fps: FPS, gpu, intern: `${rb}x${rh}` };
  return b;
}

// ---------- Schrift als Fläche (Canvas-Textur, scharf in 2×) ----------
export const SCHRIFT = '"Arial Black", "Archivo Black", Impact, sans-serif';   // Paket: "Archivo Black" = freier Ersatz, wenn Arial Black fehlt (Linux)

/**
 * Text als flache Fläche. Mitte der Fläche = Ursprung. userData.breite/hoehe = Größe der Schrift in Bild-Pixeln (ohne Rand).
 * opt: groesse (px), farbe, kontur (Farbe oder null), konturBreite (Anteil der Größe), schatten [dx, dy] (harter Comic-Schatten),
 *      schrift, gewicht, sperrung (px), maxBreite (px, Schrift wird schmaler gestaucht), ss (Textur-Schärfe, Standard 2,6)
 */
export function schriftMesh(text, opt = {}) {
  const { groesse = 90, farbe = '#ffffff', kontur = '#0b0a0c', konturBreite = 0.16, schatten = null, schrift = SCHRIFT, gewicht = '900',
    sperrung = 0, maxBreite = 0, ss = 2.6 } = opt;
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });   // CPU-Zeichnen: jedes Mal bitgleich
  const font = `${gewicht} ${groesse}px ${schrift}`;
  g.font = font;
  if ('letterSpacing' in g) g.letterSpacing = sperrung + 'px';
  const m = g.measureText(text);
  let breite = Math.max(1, m.width);
  const stauch = maxBreite && breite > maxBreite ? maxBreite / breite : 1;
  breite *= stauch;
  const kb = kontur ? groesse * konturBreite : 0, sx = schatten ? Math.abs(schatten[0]) : 0, sy = schatten ? Math.abs(schatten[1]) : 0;
  const rand = kb + Math.max(sx, sy) + 4, hoehe = groesse * 1.16;
  const gb = breite + 2 * rand, gh = hoehe + 2 * rand;
  c.width = Math.ceil(gb * ss); c.height = Math.ceil(gh * ss);
  g.scale(ss, ss);
  g.font = font;
  if ('letterSpacing' in g) g.letterSpacing = sperrung + 'px';
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.miterLimit = 2;
  const zeichne = (dx, dy, nurKontur) => {
    g.save();
    g.translate(rand + dx, rand + groesse * 0.92 + dy);
    g.scale(stauch, 1);
    if (kontur) { g.lineWidth = (kb * 2) / Math.max(stauch, 0.5); g.strokeStyle = kontur; g.strokeText(text, 0, 0); }
    g.fillStyle = nurKontur ? kontur : farbe; g.fillText(text, 0, 0);
    g.restore();
  };
  if (schatten && kontur) zeichne(schatten[0], -schatten[1], true);
  zeichne(0, 0, false);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(gb, gh), mat);
  mesh.frustumCulled = false;
  mesh.userData.breite = breite; mesh.userData.hoehe = hoehe;
  return mesh;
}

/** Breite eines Textes in Pixeln messen (ohne Fläche zu bauen). */
const messCanvas = document.createElement('canvas').getContext('2d');
export function schriftBreite(text, groesse = 90, { schrift = SCHRIFT, gewicht = '900', sperrung = 0 } = {}) {
  messCanvas.font = `${gewicht} ${groesse}px ${schrift}`;
  if ('letterSpacing' in messCanvas) messCanvas.letterSpacing = sperrung + 'px';
  return messCanvas.measureText(text).width;
}
