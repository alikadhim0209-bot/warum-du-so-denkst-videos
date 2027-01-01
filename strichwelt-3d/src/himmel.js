// Hintergrund wie eine gemalte Kulisse: Anzeige-Farben, eigene Hintergrundkamera, Himmel und Wolken.
//
// Im Vorbild sind Himmel, Baeume und Strasse ein gemaltes Bild mit eigener Kamera; Autos und Figuren stehen davor.
// Genauso hier: Eine Kulisse ist eine Gruppe, die im fertigen Bild so erscheint, als haette IHRE Kamera (Blick) sie
// aufgenommen, egal wo die Szenenkamera steht. Alles darin wird von hinten nach vorne gemalt (renderOrder), ohne
// Tiefenpruefung, und liegt immer hinter den Autos.
import * as THREE from 'three';
import { canvasTex, rng } from './engine.js';
import { flaeche } from './mal.js';

const V3 = THREE.Vector3;

// ---------- Farben ----------
// Die Engine legt am Ende eine Farbkorrektur ueber das Bild (Saettigung, Kontrast, Anhebung, Randabdunklung).
// Diese Rechnung laeuft hier rueckwaerts: eine im Bild gewuenschte Farbe wird genau getroffen.
export const GEMEINSAM = {
  bild: { value: new THREE.Vector2(720, 1280) },
  look: { value: new THREE.Vector4(1.14, 1.07, 0.22, 1) },
  lift: { value: new V3(0, 0.004, 0.03) },
};
export function farbkorrektur(look, renderer) {
  GEMEINSAM.look.value.set(look.sat, look.con, look.vig, look.expo ?? 1);
  GEMEINSAM.lift.value.set(...look.lift);
  renderer.getDrawingBufferSize(GEMEINSAM.bild.value);
}
export const RUECKWAERTS = /* glsl */ `
uniform vec2 bild; uniform vec4 look; uniform vec3 lift;
vec3 linear(vec3 s){ return mix(s/12.92, pow((s+.055)/1.055, vec3(2.4)), step(.04045, s)); }
vec3 zurueck(vec3 z){
  const vec3 L = vec3(.3,.59,.11);
  float ll = dot(lift,L), l = (dot(z,L)-.5+.5*look.y-ll)/(look.y-ll);
  vec3 a = (z-lift*(1.-l)-.5)/look.y+.5;
  a = linear(clamp(l+(a-l)/look.x, 0., .99));
  return mix(a, .75-log(max(1.-a,1e-3)*4.)/1.6, step(.75,a))/look.w;
}
// Randabdunklung: die der Engine herausrechnen, die des Vorbilds (nur zum oberen/unteren Rand hin) einsetzen
vec3 anzeige(vec3 z){
  vec2 q = gl_FragCoord.xy/bild-.5;
  float e = 1.-look.z*smoothstep(.35,.85,length(q*vec2(.9,1.)));
  float o = 1.-.221*smoothstep(.095,.205,length(q*vec2(.183,.319)));
  return zurueck(min(z*o/e, vec3(1.)));
}`;
const ZUFALL = /* glsl */ `
float zuf(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 zuf2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float rausch(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(zuf(i),zuf(i+vec2(1,0)),f.x),mix(zuf(i+vec2(0,1)),zuf(i+vec2(1,1)),f.x),f.y); }`;

// Flaechenstoff fuer die Kulisse. 'misch' ist GLSL und darf vec4 c (Anzeigefarbe) aendern; bekannt sind
// u (Bildkoordinate), w (Ort in der Kulisse, Meter) und fern (Abstand zur Hintergrundkamera).
export function stoff({ map = null, farbe = 0xffffff, deckung = 1, kopf = '', misch = '', uniforms = {}, auge } = {}) {
  const f = new THREE.Color().setHex(farbe, THREE.LinearSRGBColorSpace);
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    // zaehlt als undurchsichtig (wird also vor allen Autos gemalt), mischt aber trotzdem
    transparent: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      ...GEMEINSAM,
      farbe: { value: new V3(f.r, f.g, f.b) },
      deckung: { value: deckung },
      auge: auge ?? { value: new V3() },
      ...(map ? { map: { value: map } } : {}),
      ...uniforms,
    },
    vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=uv; w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; varying vec3 w; uniform vec3 farbe, auge; uniform float deckung;
      ${map ? 'uniform sampler2D map;' : ''} ${RUECKWAERTS} ${ZUFALL} ${kopf}
      void main(){ vec4 c = vec4(farbe, deckung); float fern = distance(w, auge);
        ${map ? 'vec4 t = texture2D(map,u); if(t.a<.004) discard; c *= vec4(t.rgb/t.a, t.a);' : ''}
        ${misch}
        gl_FragColor = vec4(anzeige(clamp(c.rgb,0.,1.)), c.a); }`,
  });
}
// Leinwand als Textur: Farben bleiben Anzeigefarben, Kanten ohne dunklen Saum
export function leinwand(b, h, male, scharf = false) {
  const t = canvasTex(b, h, male);
  t.colorSpace = THREE.NoColorSpace;
  t.premultiplyAlpha = true;
  if (scharf) {
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  return t;
}
// Materialfarbe, die unbeleuchtet genau als 'hex' im Bild erscheint (fuer gewoehnliche three-Materialien)
export function materialfarbe(hex) {
  const { x: sat, y: con, w: expo } = GEMEINSAM.look.value,
    lift = GEMEINSAM.lift.value.toArray(),
    z = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map((v) => v / 255),
    L = [0.3, 0.59, 0.11],
    punkt = (a) => a.reduce((s, v, i) => s + v * L[i], 0),
    ll = punkt(lift),
    l = (punkt(z) - 0.5 + 0.5 * con - ll) / (con - ll);
  const a = z.map((v, i) => {
    let k = (v - lift[i] * (1 - l) - 0.5) / con + 0.5;
    k = Math.min(0.99, Math.max(0, l + (k - l) / sat));
    k = k <= 0.04045 ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4;
    return (k > 0.75 ? 0.75 - Math.log((1 - k) * 4) / 1.6 : k) / expo;
  });
  return new THREE.Color().setRGB(...a, THREE.LinearSRGBColorSpace);
}

// ---------- Hintergrundkamera ----------
// Blick: Ort p, Gier/Neigung/Rollen im Bogenmass, Brennweite f in Bildpunkten des 720x1280-Rasters
export class Blick {
  constructor({ p, gier, neigung, roll = 0, f, mitte = [360, 640] }) {
    Object.assign(this, { f, mitte });
    this.p = new V3(...p);
    const c = Math.cos(neigung);
    this.vor = new V3(c * Math.cos(gier), Math.sin(neigung), c * Math.sin(gier));
    const r = new V3().crossVectors(this.vor, new V3(0, 1, 0)).normalize(),
      o = new V3().crossVectors(r, this.vor);
    this.rechts = r.clone().multiplyScalar(Math.cos(roll)).addScaledVector(o, -Math.sin(roll));
    this.oben = o.multiplyScalar(Math.cos(roll)).addScaledVector(r, Math.sin(roll));
  }
  strahl(x, y) {
    return this.vor
      .clone()
      .multiplyScalar(this.f)
      .addScaledVector(this.rechts, x - this.mitte[0])
      .addScaledVector(this.oben, this.mitte[1] - y);
  }
  // Richtung -> Bildpunkt
  bild(r) {
    const k = this.f / r.dot(this.vor);
    return [this.mitte[0] + r.dot(this.rechts) * k, this.mitte[1] - r.dot(this.oben) * k];
  }
  // Bildpunkt auf eine Ebene werfen (n.W = d)
  wurf(x, y, { n, d }) {
    const s = this.strahl(x, y),
      v = new V3(...n);
    return s.multiplyScalar((d - v.dot(this.p)) / v.dot(s)).add(this.p);
  }
  matrix() {
    return new THREE.Matrix4().makeBasis(this.rechts, this.oben, this.vor.clone().negate()).setPosition(this.p);
  }
}
const ZW = new THREE.Matrix4();
export class Kulisse {
  constructor() {
    this.g = new THREE.Group();
    this.g.matrixAutoUpdate = false;
    this.auge = { value: new V3() };
  }
  // Szenenkamera steht fest -> Gruppe so verziehen, dass sie aussieht wie aus 'blick' gesehen
  stelle(cam, blick) {
    cam.updateMatrixWorld();
    const k = (blick.f * Math.tan((cam.fov * Math.PI) / 360)) / 640;
    this.g.matrix
      .copy(cam.matrixWorld)
      .multiply(ZW.makeScale(k, k, 1))
      .multiply(blick.matrix().invert());
    this.g.matrixWorldNeedsUpdate = true;
    this.auge.value.copy(blick.p);
  }
  // Flaeche hinzufuegen: ecken/flaechen in Metern der Kulisse
  dazu(geo, mat, ordnung) {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = ordnung;
    m.frustumCulled = false;
    m.userData.kind = 'noink';
    this.g.add(m);
    return m;
  }
}
// Viereck aus vier Punkten (links unten, rechts unten, rechts oben, links oben), fein unterteilt
export function viereck(a, b, c, d, n = 1, m = 1) {
  const g = new THREE.PlaneGeometry(1, 1, n, m),
    p = g.attributes.position,
    [A, B, C, D] = [a, b, c, d].map((q) => new V3(...q));
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5,
      t = p.getY(i) + 0.5,
      u = A.clone().lerp(B, s).lerp(D.clone().lerp(C, s), t);
    p.setXYZ(i, u.x, u.y, u.z);
  }
  return g;
}
// Gemalte Tafel: Ausschnitt [x0,y0,x1,y1] im Bild eines Blicks, auf eine Ebene geworfen
export function tafel(kulisse, { blick, box, ebene, male, q = 1, ordnung, ...o }) {
  const [x0, y0, x1, y1] = box,
    g = new THREE.PlaneGeometry(1, 1, 16, 8),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = blick.wurf(x0 + (p.getX(i) + 0.5) * (x1 - x0), y1 - (p.getY(i) + 0.5) * (y1 - y0), ebene);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const map = leinwand(
    Math.round((x1 - x0) * q),
    Math.round((y1 - y0) * q),
    (c) => {
      c.scale(q, q);
      c.translate(-x0, -y0);
      male(c);
    },
    true,
  );
  const m = kulisse.dazu(g, stoff({ map, auge: kulisse.auge, ...o }), ordnung);
  // Tafel in ihrer Ebene verschieben und dehnen: Tafelpunkt q -> mitte + (q - mitte) * dehnung + versatz
  const M = new THREE.Matrix4(),
    N = new THREE.Matrix4();
  m.matrixAutoUpdate = false;
  m.userData.lage = (dx = 0, dy = 0, kx = 1, ky = 1, [cx, cy] = [x0, y0]) => {
    const a = blick.wurf(cx, cy, ebene),
      ex = blick.wurf(cx + 100, cy, ebene).sub(a),
      ey = blick.wurf(cx, cy + 100, ebene).sub(a),
      n = new V3().crossVectors(ex, ey);
    M.makeBasis(ex, ey, n).setPosition(a);
    N.makeBasis(ex.clone().multiplyScalar(kx), ey.clone().multiplyScalar(ky), n).setPosition(
      a.addScaledVector(ex, dx / 100).addScaledVector(ey, dy / 100),
    );
    m.matrix.multiplyMatrices(N, M.invert());
    m.matrixWorldNeedsUpdate = true;
  };
  return m;
}

// ---------- Himmel ----------
// Farbverlauf nach Hoehenwinkel (Bogenmass), aus vielen Bildern gemittelt
export const VERLAUF = {
  tag: [
    [-0.02, 0xd2e6f1],
    [0.02, 0xcfe5f4],
    [0.045, 0xc3def5],
    [0.07, 0xaed6f6],
    [0.095, 0x8accf6],
    [0.12, 0x56bdf7],
    [0.14, 0x35aff5],
    [0.18, 0x2ea8f4],
    [0.22, 0x28a1f2],
    [0.27, 0x249af3],
    [0.32, 0x2094f2],
    [0.38, 0x1d8df2],
    [0.43, 0x1a88f2],
    [0.52, 0x157ff1],
    [0.8, 0x0f6fe0],
  ],
  // blasser Mittagshimmel ueber der Autobahn (Szene C)
  dunst: [
    [-0.02, 0xd4e8f3],
    [0.02, 0xcfe6f3],
    [0.045, 0xc6e1f5],
    [0.07, 0xbbdaf4],
    [0.094, 0xafd4f2],
    [0.108, 0xa5cff2],
    [0.122, 0x9dccf3],
    [0.134, 0x97cbf3],
    [0.141, 0x8cc8f4],
    [0.148, 0x7cc4f5],
    [0.155, 0x69bff4],
    [0.1625, 0x54bbf3],
    [0.169, 0x43b6f1],
    [0.178, 0x39b1f0],
    [0.2, 0x30a7ee],
    [0.4, 0x1d88e6],
  ],
};
export function himmel(kulisse, verlauf) {
  const n = verlauf.length,
    farben = verlauf.map(([, h]) => new V3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255));
  const g = new THREE.SphereGeometry(700, 48, 32);
  return kulisse.dazu(
    g,
    stoff({
      auge: kulisse.auge,
      uniforms: { hoehe: { value: verlauf.map(([a]) => a) }, ton: { value: farben } },
      kopf: `uniform float hoehe[${n}]; uniform vec3 ton[${n}];`,
      misch: `vec3 r = normalize(w-auge); float h = asin(r.y); c.rgb = ton[0];
        for(int i=1;i<${n};i++) c.rgb = mix(c.rgb, ton[i], clamp((h-hoehe[i-1])/(hoehe[i]-hoehe[i-1]),0.,1.));
        c.rgb += (zuf(gl_FragCoord.xy)-.5)/255.;`,
    }),
    -100,
  );
}

// ---------- Wolken ----------
// Gemalte Wolken: helle Oberseite (w) und blaugrauer Bauch (b) mit abgemessenen, leicht ausgefransten Kanten.
// Innerhalb einer Flaeche laufen die Farben weich zwischen den Messpunkten (Farbnetz).
const zahlen = (s) => s.split(' ').map((q) => q.split(','));
const gelesen = new Map();
function lies([p, f]) {
  if (!gelesen.has(p))
    gelesen.set(p, {
      p: zahlen(p).map(([x, y]) => [+x, +y]),
      f: zahlen(f).map(([x, y, h]) => [+x, +y, '#' + h]),
    });
  return gelesen.get(p);
}
// form = Eintrag aus WOLKEN (umrisse.js); weich = Kantenbreite in Tafelpunkten
export function wolke(c, form, { weich = 0.9, bauchweich = weich } = {}) {
  if (form.b) flaeche(c, lies(form.b), { rund: 0.35, weich: bauchweich, pot: 3 });
  if (form.w) flaeche(c, lies(form.w), { rund: 0.35, weich, pot: 3 });
}
// Pinselrand: die fertig gemalte Tafel zerfaellt in schmale waagerechte Striche, die einzeln ein Stueck nach links oder rechts
// rutschen. Schraege Kanten fransen dadurch aus, waagerechte bleiben ruhig. hoch = Strichhoehe, weit = groesster Versatz (Tafelpunkte),
// (Zahl oder Funktion der Zeile), fleck = Helligkeit der verwaschenen Striche in der Flaeche (0..255)
export function pinselrand(c, { hoch = 2.2, weit = 4, fleck = 2.4, lang = 30, seed = 4 } = {}) {
  const { width: B, height: H } = c.canvas,
    m = c.getTransform(),
    q = m.a,
    im = c.getImageData(0, 0, B, H),
    alt = im.data.slice(),
    d = im.data,
    R = rng(seed),
    n = 512,
    wurf = Float32Array.from({ length: n }, R),
    // weiches Rauschen entlang einer Zeile
    welle = (x) => {
      const i = Math.floor(x),
        f = x - i,
        g = f * f * (3 - 2 * f);
      return wurf[i & (n - 1)] * (1 - g) + wurf[(i + 1) & (n - 1)] * g;
    };
  for (let y = 0; y < H;) {
    const h = Math.max(1, Math.round(hoch * q * (0.55 + 0.9 * R()))),
      a = R() * n,
      b = R() * n,
      ton = (R() - 0.5) * fleck,
      reich = typeof weit === 'function' ? weit((y - m.f) / q) : weit;
    for (const ende = Math.min(H, y + h); y < ende; y++)
      for (let x = 0; x < B; x++) {
        const s = (welle(a + x / (lang * q)) + 0.5 * welle(b + x / (lang * 0.3 * q)) - 0.75) * reich * q * 1.33,
          u = Math.min(B - 1.001, Math.max(0, x + s)),
          i = Math.floor(u),
          f = u - i,
          o = (y * B + i) * 4,
          z = (y * B + x) * 4,
          a0 = alt[o + 3] * (1 - f),
          a1 = alt[o + 7] * f,
          A = a0 + a1;
        if (!A) {
          d[z + 3] = 0;
          continue;
        }
        const t = ton + (welle(b + x / (lang * 0.8 * q)) - 0.5) * fleck;
        for (let e = 0; e < 3; e++) d[z + e] = (alt[o + e] * a0 + alt[o + 4 + e] * a1) / A + t;
        d[z + 3] = A;
      }
  }
  c.putImageData(im, 0, 0);
}
// Dunst zwischen den Wolken: grobes Farbnetz, weich aufgezogen. von/voll = Zeilen, zwischen denen er oben einblendet,
// links/rechts = [ganz weg, ganz da] fuer die Seiten, aus = Hoehe, auf der er unter der letzten Zeile auslaeuft
export function dunst(c, { x0, dx, y, f }, { von, voll, links = null, rechts = null, aus = 0 } = {}) {
  if (aus)
    [y, f] = [
      [...y, y.at(-1) + aus],
      [...f, f.at(-1)],
    ];
  const farben = f.map((z) => z.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)))),
    nx = farben[0].length,
    ny = 96,
    [ya, yb] = [y[0], y[y.length - 1]],
    k = document.createElement('canvas'),
    B = [Math.round(nx * dx * 0.5), Math.round((yb - ya) * 0.5)];
  k.width = nx;
  k.height = ny;
  const g = k.getContext('2d'),
    im = g.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) {
    const v = ya + ((j + 0.5) / ny) * (yb - ya);
    let i = 0;
    while (i < y.length - 2 && v > y[i + 1]) i++;
    const u = (v - y[i]) / (y[i + 1] - y[i]);
    for (let q = 0; q < nx; q++) {
      const o = (j * nx + q) * 4;
      for (let e = 0; e < 3; e++) im.data[o + e] = farben[i][q][e] * (1 - u) + farben[i + 1][q][e] * u;
      im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  // erst gross ziehen, dann die Raender ausblenden
  const m = document.createElement('canvas');
  [m.width, m.height] = B;
  const h = m.getContext('2d');
  h.imageSmoothingQuality = 'high';
  h.drawImage(k, 0, 0, ...B);
  h.globalCompositeOperation = 'destination-in';
  const blende = (a, b, senkrecht) => {
    const v = senkrecht ? h.createLinearGradient(0, a, 0, b) : h.createLinearGradient(a, 0, b, 0);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, '#000');
    h.fillStyle = v;
    h.fillRect(0, 0, ...B);
  };
  const bx = (x) => (x - x0 + dx / 2) * 0.5;
  if (voll > von) blende((von - ya) * 0.5, (voll - ya) * 0.5, true);
  if (aus) blende(B[1], B[1] - aus * 0.5, true);
  if (links) blende(bx(links[0]), bx(links[1]), false);
  if (rechts) blende(bx(rechts[0]), bx(rechts[1]), false);
  c.save();
  c.imageSmoothingQuality = 'high';
  c.drawImage(m, x0 - dx / 2, ya, nx * dx, yb - ya);
  c.restore();
}
