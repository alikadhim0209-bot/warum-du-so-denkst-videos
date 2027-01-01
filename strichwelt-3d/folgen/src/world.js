// Welt-Baukasten: Himmel, Wolken, Baeume, Gras, Strasse, Haeuser, Tankstelle
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mat, glow, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';

// verlauf: [Hoehenwinkel in Grad, Farbe WIE IM FERTIGEN BILD GEMESSEN]; schleier/streif: gemalte Wolkendecke [Deckung 0..1, helle, dunkle Farbe]
// wolken: [helle, schattige Farbe, Deckkraft]. sky() rechnet die Bildfarben durch die Farbkorrektur zurueck.
export const MOODS = {
  day: {
    top: 0x0c5abc, mid: 0x2a90e2, hor: 0xb9d6ea,
    verlauf: [[-4, 0xc4dcea], [0, 0xd3e6f2], [2.2, 0x9ccdf2], [5, 0x58b4f4], [8.5, 0x2e9ff1], [13, 0x1f90ef], [19, 0x167ee5], [30, 0x0f69d6], [90, 0x0b56c2]],
    wolken: [0xdfe7fa, 0xa9c6f0, 0.97], decke: null,
    sun: 0xfff3dc, sunI: 3.1, sky: 0xa2c4fa, gnd: 0xb0a69c, hemi: 1.68,
    fog: 0xc3e0ec, fogD: [22, 400], cloud: ['#f3f6fc', '#a9bbe2'], sunPos: [9, 20, 13],
    look: { sat: 1.14, con: 1.07, lift: [0, 0.004, 0.03], expo: 1.0, vig: 0.22, bloom: 0.5, ink: 0x0b0a18 },
    fig: 0xffffff, env: 0.35,
  },
  // goldener Nachmittag
  afternoon: {
    top: 0x1f62b8, mid: 0x5aa0dc, hor: 0xffdfae,
    verlauf: [[-4, 0xf0d0a0], [0, 0xffe2b4], [2.4, 0xf6dcc0], [5.5, 0xb4cfe6], [9, 0x6fb0ea], [14, 0x3d8de0], [21, 0x2371cc], [36, 0x1857ae], [90, 0x123f8a]],
    wolken: [0xfff2dc, 0xd3b7b8, 1], decke: null,
    sun: 0xffc98a, sunI: 3.3, sky: 0x9fb4f0, gnd: 0x9a7f6a, hemi: 1.1,
    fog: 0xf0d8b8, fogD: [26, 380], cloud: ['#fff2dc', '#d3b7b8'], sunPos: [-15, 11, 12],
    look: { sat: 1.18, con: 1.08, lift: [0.008, 0.002, 0.024], expo: 1.0, vig: 0.24, bloom: 0.5, ink: 0x120a14 },
    fig: 0xfff4e6, env: 0.38,
  },
  dusk: {
    top: 0x3b2fb0, mid: 0x8a5bd8, hor: 0xffb7b0,
    verlauf: [[-4, 0xc98f98], [0, 0xf2c4b8], [4.6, 0xe6b2d8], [7.6, 0xcc97e6], [10.4, 0xa480f0], [13.2, 0x856cea], [16.5, 0x725cdb], [21, 0x5d4ac9], [36, 0x4437ac], [90, 0x2a2380]],
    wolken: [0xd6b2ea, 0x977fdf, 0.95], haufen: 1.45, decke: null,
    sun: 0xffc88a, sunI: 2.9, sky: 0x8a78ff, gnd: 0x4a3a66, hemi: 0.9,
    fog: 0xd8a4cf, fogD: [60, 420], cloud: ['#f6d9f2', '#a58bd8'], sunPos: [-18, 9, 10],
    look: { sat: 1.3, con: 1.12, lift: [0.01, 0, 0.05], expo: 1.0, vig: 0.28, bloom: 0.5, ink: 0x0d0a12 },
    fig: 0xf4e4f6, env: 0.5, asphalt: 0xb0a4c8,
  },
  night: {
    top: 0x000a50, mid: 0x04107a, hor: 0x1a3cae,
    verlauf: [[-4, 0x0d2470], [0, 0x2246b4], [1.8, 0x1a3cae], [4.5, 0x0c1f8c], [8.5, 0x030f7e], [13, 0x010a6a], [20, 0x010758], [40, 0x000444], [90, 0x000230]],
    wolken: [0x2b3f9c, 0x16267c, 0], decke: [0.34, 0x39417e, 0x0a1470, 2.6],
    sun: 0xd2c4f2, sunI: 1.35, sky: 0x4a50c4, gnd: 0x3a2c50, hemi: 0.6,
    fog: 0x1a3cae, fogD: [30, 330], cloud: ['#39417e', '#16267c'], sunPos: [-13, 17, 12],
    look: { sat: 1.18, con: 1.1, lift: [0.0, 0.002, 0.045], expo: 1.0, vig: 0.3, bloom: 0.6, ink: 0x02020c },
    fig: 0xd6d4f4, env: 0.3, nacht: 1, asphalt: 0x8a94c4,
  },
  // Nebelabend: graublaue Daemmerung, Lampen an, alles versinkt nach 60 m im Dunst
  mist: {
    top: 0x2c3a6e, mid: 0x6474a8, hor: 0xa9aecb,
    verlauf: [[-4, 0x8f97ba], [0, 0xa6accb], [3, 0x9ca3c6], [7, 0x828cb8], [12, 0x6572a6], [20, 0x4a578e], [34, 0x36427a], [90, 0x232d5e]],
    wolken: [0xa9aecb, 0x6474a8, 0], decke: [0.42, 0xb0b4d0, 0x4a5890, 1.6],
    sun: 0xcfc6ee, sunI: 1.1, sky: 0x7c88d0, gnd: 0x4c4660, hemi: 1.0,
    fog: 0x9aa2c6, fogD: [7, 74], cloud: ['#a9aecb', '#6474a8'], sunPos: [-13, 15, -11],
    look: { sat: 1.16, con: 1.1, lift: [0.004, 0.004, 0.04], expo: 1.0, vig: 0.3, bloom: 0.62, ink: 0x0a0a18, far: 74 }, // far wie fogD: Tuschelinien enden im Dunst
    fig: 0xe2e0f4, env: 0.35, nacht: 1,
  },
  rain: {
    top: 0x16304a, mid: 0x3a6480, hor: 0x9fc0c8,
    verlauf: [[-4, 0x9fb9bc], [0, 0xe2efee], [2.2, 0xd2e4e6], [4.6, 0xa5c4d0], [8, 0x5f93ae], [13, 0x39759a], [20, 0x2a5f7e], [34, 0x1d4459], [90, 0x122c3c]],
    wolken: [0x8fa9b6, 0x5c7f92, 0], decke: [0.62, 0xb4c6d2, 0x20587e, 1.0],
    sun: 0xb9d4ea, sunI: 0.85, sky: 0x8cb4d0, gnd: 0x445058, hemi: 1.12,
    fog: 0xbfd6d6, fogD: [18, 165], cloud: ['#4f7488', '#2b4a60'], sunPos: [-8, 16, 10],
    look: { sat: 1.12, con: 1.12, lift: [0, 0.008, 0.03], expo: 1.0, vig: 0.28, bloom: 0.5, ink: 0x05080e },
    fig: 0xdfe9f2, env: 0.4, regen: 1,
  },
  rainnight: {
    top: 0x04081e, mid: 0x0b1c3c, hor: 0x27466a,
    verlauf: [[-4, 0x10233c], [0, 0x33587c], [2.4, 0x27476c], [6, 0x162f54], [11, 0x0c1d3e], [18, 0x07122c], [34, 0x040b1e], [90, 0x020612]],
    wolken: [0x2f4666, 0x14243e, 0], decke: [0.55, 0x33496a, 0x0a1834, 1.1],
    sun: 0x8fa8e6, sunI: 0.75, sky: 0x4a6cb0, gnd: 0x1c2030, hemi: 0.62,
    fog: 0x24446a, fogD: [14, 150], cloud: ['#2f4666', '#14243e'], sunPos: [-9, 17, 11],
    look: { sat: 1.18, con: 1.12, lift: [0, 0.004, 0.03], expo: 1.0, vig: 0.32, bloom: 0.7, ink: 0x02030a },
    fig: 0xc9d4ea, env: 0.3, regen: 1, nacht: 1,
  },
  morning: {
    top: 0x3f7cc8, mid: 0x9cc4e6, hor: 0xffd9a0,
    verlauf: [[-4, 0xecc9a0], [0, 0xffdca6], [2.4, 0xffe3bd], [5.2, 0xe9dcd2], [9, 0xaccbe8], [14, 0x74aeea], [21, 0x4a8fdc], [36, 0x2f70c0], [90, 0x2456a0]],
    wolken: [0xfff0d8, 0xe6b8a8, 0.95], decke: null,
    sun: 0xffc27c, sunI: 3.2, sky: 0x9ab4ee, gnd: 0x8f7a70, hemi: 1.05,
    fog: 0xfbdcb4, fogD: [16, 300], cloud: ['#fff0d8', '#e6b8a8'], sunPos: [15, 8, 13],
    look: { sat: 1.16, con: 1.07, lift: [0.01, 0.003, 0.024], expo: 1.0, vig: 0.24, bloom: 0.55, ink: 0x120a14 },
    fig: 0xfff2e2, env: 0.4,
  },
};
for (const k in MOODS) MOODS[k].look.far ??= 130; // Tuschelinien laufen von 0,35 * far bis far aus
export const STIMMUNG = { tag: 'day', mittag: 'day', nachmittag: 'afternoon', sonnenuntergang: 'dusk', nacht: 'night', regen: 'rain', regenmorgen: 'rain', regennacht: 'rainnight', morgen: 'morning', nebelabend: 'mist' };
export const stimmung = (n) => MOODS[n] || MOODS[STIMMUNG[n]] || MOODS.day;

// Farbe, die nach der Farbkorrektur des Looks genau als hex im Bild steht (linear, fuer unbeleuchtete Flaechen)
export function bildfarbe(hex, look = {}) {
  const { sat = 1.16, con = 1.08, lift = [0, 0, 0.02], expo = 1 } = look, d = [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255], w = [0.3, 0.59, 0.11];
  const lu = (v) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2], ll = lu(lift), L = (lu(d) + 0.5 * con - 0.5 - ll) / (con - ll);
  const lin = d.map((v, i) => {
    let c = (v - lift[i] * (1 - L) - 0.5) / con + 0.5;
    c = clamp(L + (c - L) / sat, 0, 0.9995);
    let a = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    if (a > 0.75) a = 0.75 - Math.log(Math.max(1e-3, (1 - a) / 0.25)) / 1.6;
    return a / expo;
  });
  const f = new THREE.Color();
  return f.setRGB(...lin, THREE.LinearSRGBColorSpace);
}

// Wolkenformen: R = Licht (Kuppen oben hell, Unterseite im Schatten), A = Form (Farbe kommt aus der Stimmung).
// 15 Zellen: 0-6 Haufen, 7-11 Einzelwolken, 12-14 breite Wolkenbaenke. Jede Form wird in ihre Zelle eingepasst und laeuft zu beiden Seiten klein aus
let WOLKEN;
function wolkenAtlas() {
  return (WOLKEN ??= canvasTex(2304, 1920, (c) => {
    c.clearRect(0, 0, 2304, 1920); c.scale(1.5, 1.5);
    for (let k = 0; k < 15; k++) {
      const R = rng(k * 131 + 7), bank = k >= 12, linse = k >= 7, X = (k % 3) * 512, Y = ((k / 3) | 0) * 256, base = Y + (bank ? 176 : linse ? 150 : 186), B = [];
      // Buckel: [x, y ueber der Grundlinie, Halbbreite, Halbhoehe]; grosse Kuppe, zu den Seiten kleiner werdend
      if (linse && !bank) { const r = 62 + R() * 26; B.push([0, 20, r * 1.2, r * 0.86]); for (const s of [-1, 1]) { B.push([s * r * (1.05 + R() * 0.3), 8, r * (0.85 + R() * 0.35), r * (0.46 + R() * 0.2)]); if (R() < 0.75) B.push([s * r * (1.9 + R() * 0.35), 0, r * (0.6 + R() * 0.4), r * (0.2 + R() * 0.12)]); } }
      else { const r = bank ? 66 + R() * 16 : 82 + R() * 22; B.push([0, bank ? 34 : 44, r * (bank ? 1.12 : 1), r]); const lang = R() < 0.5 ? -1 : 1; for (const s of [-1, 1]) { const zu = s === lang ? 0.8 : 0.66; let x = 0, q = r; for (let i = 0; i < 7 && q > 24; i++) { const n = q * (zu - 0.1 + R() * 0.24) * (bank && i === 1 ? 1.25 : 1); x += s * (q * 0.62 + n * 0.42) * (bank ? 1.18 : 1); B.push([x, n * (0.3 + R() * 0.25), n * (bank ? 1.35 : 1.12), n * (0.9 + R() * 0.2) * (bank ? 0.86 : 1)]); q = n; } } }
      { const l = Math.min(...B.map((b) => b[0] - b[2])), r = Math.max(...B.map((b) => b[0] + b[2])), f = Math.min(1, 436 / (r - l)), m = 256 + (R() - 0.5) * (436 - (r - l) * f); for (const b of B) { b[0] = m + (b[0] - (l + r) / 2) * f; b[2] *= f; } }
      const buckel = ([x, y, a, b], dx = 0, dy = 0, k1 = 1) => { const o = x * 0.7; c.beginPath(); for (let i = 0; i <= 60; i++) { const w = (i / 60) * 6.2832, u = 1 + 0.035 * Math.sin(w * 5 + o) + 0.03 * Math.sin(w * 3 + o * 1.7) + 0.014 * Math.sin(w * 11 + o * 2.3); c.lineTo(X + x + dx + Math.cos(w) * a * k1 * u, base - y + dy + Math.sin(w) * b * k1 * u); } c.closePath(); c.fill(); };
      const li = Math.min(...B.map((b) => b[0] - b[2])), re = Math.max(...B.map((b) => b[0] + b[2])), dick = bank ? 30 : linse ? 24 + R() * 8 : 22;
      c.save(); c.beginPath(); c.rect(X + 2, Y + 2, 508, base - Y - 2 + (linse ? dick * 1.6 : 44)); c.clip();
      // Form: Buckel oberhalb der Grundlinie, darunter flacher, leicht welliger Bauch
      c.fillStyle = '#000'; c.save(); c.beginPath(); c.rect(X, Y, 512, base - Y + 1); c.clip(); for (const b of B) buckel(b); c.restore();
      c.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + li + (re - li) * u, base - 1); } for (let i = 80; i >= 0; i--) { const u = i / 80, e = Math.pow(Math.sin(Math.PI * u), 0.5); c.lineTo(X + li + (re - li) * u, base + e * dick * (0.8 + 0.22 * Math.sin(u * 13 + k) + 0.14 * Math.sin(u * 29 + k * 2))); } c.closePath(); c.fill();
      if (linse || k % 2) for (const [x, s, y] of [[li, -1, 0], [re, 1, 3]]) { c.beginPath(); c.moveTo(X + x + s * 24, base + y); c.lineTo(X + x - s * 40, base + y - 5); c.lineTo(X + x - s * 52, base + y + 5); c.closePath(); c.fill(); } // spitz ausgezogene Enden
      // Licht: jede Kuppe hell, darunter ihr Schatten; vordere Buckel liegen davor
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#f00'; c.fillRect(X, Y, 512, 256); c.fillStyle = '#000';
      const tief = (x) => 1 + 0.16 * Math.sin(x * 0.041 + k) + 0.1 * Math.sin(x * 0.097 + k * 2); for (const b of B) { const q = [b[0], b[1], b[2] * 1.06, b[3] * 0.86]; buckel(q, b[2] * 0.1, b[3] * (linse ? 0.74 : 0.62) * tief(b[0])); }
      if (!linse && k % 3 === 0) { const b = B[0], q = [b[0] - b[2] * 0.45, b[1] * 0.25, b[2] * 0.5, b[3] * 0.2]; c.fillStyle = '#700000'; buckel(q); c.fillStyle = '#000'; buckel(q, q[2] * 0.14, q[3] * 0.5, 1.06); } // kleiner Bausch im Schatten
      c.fillStyle = '#000'; c.fillRect(X, base + (linse ? 2 : -4), 512, 90); c.restore(); // der Auslauf der Unterseite in den Dunst steht im Shader (WOLKE_FS)
    }
  }));
}
// Deckende Wolken: durchscheinende Teile werden mit der Himmelsfarbe dahinter gemischt, nicht mit der Wolke dahinter - Ueberlappungen bleiben sauber.
// Nur ueber einer gemalten Wolkendecke (decke, beim Mischen zu Regen/Nacht) blenden sie wie gewohnt durch.
const WOLKE_VS = 'attribute vec3 zelle; varying vec2 v, q; varying float o,y,z; void main(){ q=uv; z=zelle.x+3.*(4.-zelle.y); v=(uv+zelle.xy)/vec2(3.,5.); o=zelle.z; vec4 w=instanceMatrix*vec4(position,1.); y=normalize(w.xyz).y; gl_Position=projectionMatrix*modelViewMatrix*w; }';
const WOLKE_FS = `varying vec2 v, q; varying float o,y,z; uniform sampler2D t; uniform vec3 hell,dunkel,dunst; uniform float k; uniform vec3 f[10]; uniform float h[10]; uniform vec4 decke;
void main(){ vec4 a=texture2D(t,v); if(a.a<.004) discard; float l=a.r/max(a.a,.01); vec3 c=mix(dunkel,hell,clamp(l,0.,1.)); c=mix(c,dunst,.62*(1.-smoothstep(.015,.10,y)));
  float e=degrees(asin(clamp(y,-1.,1.))); vec3 s=f[0]; for(int i=0;i<9;i++) s=mix(s,f[i+1],smoothstep(h[i],h[i+1],e));
  float p=(1.-q.y)*256.; float aus=z>11.5?1.-.4*clamp((p-172.)/60.,0.,1.):z>6.5?1.-.4*clamp((p-146.)/64.,0.,1.):1.-(z>3.5?.55:1.)*clamp((p-146.)/70.,0.,1.);
  float d=aus*o*k, u=clamp(decke.x*4.,0.,1.); gl_FragColor=vec4(mix(mix(s,c,d),c,u),a.a*mix(smoothstep(0.,.25,k),d,u)); }`;

const HIMMEL_FS = `varying vec3 p; uniform vec3 f[10]; uniform float h[10]; uniform vec4 decke; uniform vec3 dh, dd; uniform float zug;
float zf(vec2 q){ vec3 a=fract(vec3(q.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float ra(vec2 q){ vec2 i=floor(q), u=fract(q); u=u*u*(3.-2.*u); return mix(mix(zf(i),zf(i+vec2(1,0)),u.x),mix(zf(i+vec2(0,1)),zf(i+vec2(1,1)),u.x),u.y); }
float fb(vec2 q){ float s=0., a=.55; for(int i=0;i<4;i++){ s+=a*ra(q); q=mat2(1.55,.9,-.9,1.55)*q+5.3; a*=.45; } return s; }
void main(){ vec3 n=normalize(p); float e=degrees(asin(clamp(n.y,-1.,1.))); vec3 k=f[0];
  for(int i=0;i<9;i++) k=mix(k,f[i+1],smoothstep(h[i],h[i+1],e));
  if(decke.x>0.){ vec2 q=n.xz/(max(n.y,0.)+.13); q=q*decke.y+vec2(zug,0.); float w=fb(q+vec2(0.,fb(q*.6)*1.6)); float r=fb(q*2.3+3.);
    float m=smoothstep(1.02-decke.x*.8,1.3-decke.x*.8,w+.12*r)*smoothstep(1.2,7.5,e); float tief=smoothstep(.72,.34,w)*smoothstep(3.,8.,e);
    k=mix(k,dd,tief*decke.w); k=mix(k,mix(dh*.78,dh,smoothstep(.35,.7,r)),m*decke.z); }
  gl_FragColor=vec4(k,1.); }`;

export function sky(scene, moodName, renderer, { clouds = 96, seed = 4, yaw = 0, sonne = null, schatten = 26, karte = 3072, oben = 0 } = {}) {
  const M = stimmung(moodName);
  const g = new THREE.Group();
  const stufen = (Q) => { const v = Q.verlauf.map(([h, f]) => [h, bildfarbe(f, Q.look)]); while (v.length < 10) v.push([v[v.length - 1][0] + 1, v[v.length - 1][1].clone()]); return v; };
  const v0 = stufen(M), dk = (Q) => Q.decke || [0, 0x888888, 0x444444, 1];
  const u = {
    f: { value: v0.map((x) => x[1]) }, h: { value: v0.map((x) => x[0]) }, zug: { value: 0 },
    decke: { value: new THREE.Vector4(dk(M)[0], dk(M)[3], 0.92, 0.75) }, dh: { value: bildfarbe(dk(M)[1], M.look) }, dd: { value: bildfarbe(dk(M)[2], M.look) },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
      vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: HIMMEL_FS,
    }),
  );
  dome.userData.kind = 'noink';
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  g.add(dome);
  // Umgebungslicht aus dem Himmel
  const es = new THREE.Scene();
  const d2 = dome.clone();
  es.add(d2);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0, 0.1, 2000).texture;
  scene.environmentIntensity = M.env;
  // Wolken: ein einziges instanziertes Netz; oben: Zahl zusaetzlicher grosser Wolken hoch am Himmel (rundum, 14 bis 34 Grad ueber dem Horizont)
  if (!(M.wolken[2] > 0.01)) oben = 0;
  const R = rng(seed), wg = new THREE.PlaneGeometry(1, 1), wm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, vertexShader: WOLKE_VS, fragmentShader: WOLKE_FS,
    uniforms: { t: { value: wolkenAtlas() }, hell: { value: bildfarbe(M.wolken[0], M.look) }, dunkel: { value: bildfarbe(M.wolken[1], M.look) }, k: { value: M.wolken[2] }, dunst: { value: v0[2][1].clone() }, f: u.f, h: u.h, decke: u.decke },
  });
  const WI = new THREE.InstancedMesh(wg, wm, clouds + oben), Z = new Float32Array((clouds + oben) * 3), O = new THREE.Object3D();
  const setze = (j, a, el, s, f, deckung, links) => { O.position.set(Math.cos(a) * Math.cos(el) * 820, Math.sin(el) * 820, Math.sin(a) * Math.cos(el) * 820); O.lookAt(0, 0, 0); O.scale.set(s * (links ? 1 : -1), s * 0.5, 1); O.updateMatrix(); WI.setMatrixAt(j, O.matrix); Z.set([f % 3, 4 - ((f / 3) | 0), deckung], j * 3); };
  const plan = Array.from({ length: clouds }, (_, i) => { const art = i % 4 === 0 ? 0 : i % 4 === 1 ? 1 : 2; return { art, i, a: yaw + (i / clouds + R() * 0.02) * Math.PI * 2, r: [R(), R(), R()] }; }).sort((a, b) => b.art - a.art);
  plan.forEach((q, j) => {
    const gr = M.haufen || 1, linse = q.art === 0, el = linse ? 0.15 + q.r[0] * 0.11 : q.art === 1 ? 0.07 * gr + q.r[0] * (gr > 1 ? 0.12 : 0.03) : 0.026 + q.r[0] * 0.034, s = linse ? (62 + q.r[1] * q.r[1] * 130) * gr : q.art === 1 ? 210 + q.r[1] * 110 : 150 + q.r[1] * 130, f = linse ? 7 + (((q.i / 4) | 0) % 5) : (q.i * 5) % 7;
    setze(j, q.a, el, s, f, linse ? 0.93 : q.art === 1 ? 0.95 : 0.72, q.r[2] > 0.5);
  });
  { const S = rng(seed + 90); for (let i = 0; i < oben; i++) { const el = 0.25 + ((i * 0.618) % 1) * 0.33 + S() * 0.02, gross = i % 3 !== 1; setze(clouds + i, yaw + ((i + 0.5 * S()) / oben) * Math.PI * 2, el, (gross ? 200 + S() * 120 : 110 + S() * 60) * (1 - (el - 0.25) * 0.5), gross ? 12 + (((i * 2) / 3) | 0) % 3 : 7 + (i % 5), 0.95, S() > 0.5); } }
  wg.setAttribute('zelle', new THREE.InstancedBufferAttribute(Z, 3));
  WI.frustumCulled = false; WI.renderOrder = -8; WI.userData.kind = 'noink'; WI.visible = M.wolken[2] > 0.01;
  g.add(WI);
  scene.add(g);
  scene.fog = new THREE.Fog(M.fog, ...M.fogD);
  scene.fog.color.copy(bildfarbe(M.fog, M.look));
  const sun = new THREE.DirectionalLight(M.sun, M.sunI);
  sun.castShadow = true;
  sun.shadow.mapSize.set(karte, karte);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 1.6;
  Object.assign(sun.shadow.camera, { left: -schatten, right: schatten, top: schatten, bottom: -schatten, near: 1, far: 160 });
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(M.sky, M.gnd, M.hemi);
  scene.add(hemi);
  const sp = [...(sonne || M.sunPos)];
  const focus = (x, y, z) => {
    // auf das Schattenraster einrasten, sonst flimmern die Kanten bei fahrender Kamera
    const q = (2 * schatten) / karte * 4; x = Math.round(x / q) * q; z = Math.round(z / q) * q;
    const n = 48 / Math.hypot(...sp);
    sun.target.position.set(x, y, z);
    sun.position.set(x + sp[0] * n, y + sp[1] * n, z + sp[2] * n);
    sun.target.updateMatrixWorld();
  };
  focus(0, 0, 0);
  const K = { M, g, sun, hemi, focus, dome, sonne: sp, wolken: WI, look: { ...M.look } };
  // Uebergang zu einer anderen Stimmung (u 0..1), z. B. Regen -> Morgen. Sonnenstand bleibt.
  let ziel = null;
  K.mische = (name, x) => {
    x = clamp(x);
    const B = stimmung(name);
    if (ziel?.n !== name) ziel = { n: name, v: stufen(B), sun: new THREE.Color(B.sun), sky: new THREE.Color(B.sky), gnd: new THREE.Color(B.gnd), fog: bildfarbe(B.fog, B.look), dh: bildfarbe(dk(B)[1], B.look), dd: bildfarbe(dk(B)[2], B.look), wh: bildfarbe(B.wolken[0], B.look), wd: bildfarbe(B.wolken[1], B.look) };
    const A = (K.start ??= { v: stufen(M), sun: new THREE.Color(M.sun), sky: new THREE.Color(M.sky), gnd: new THREE.Color(M.gnd), fog: bildfarbe(M.fog, M.look), dh: bildfarbe(dk(M)[1], M.look), dd: bildfarbe(dk(M)[2], M.look), wh: bildfarbe(M.wolken[0], M.look), wd: bildfarbe(M.wolken[1], M.look) });
    for (let i = 0; i < 10; i++) { u.f.value[i].lerpColors(A.v[i][1], ziel.v[i][1], x); u.h.value[i] = lerp(A.v[i][0], ziel.v[i][0], x); }
    u.decke.value.set(lerp(dk(M)[0], dk(B)[0], x), lerp(dk(M)[3], dk(B)[3], x), 0.92, 0.75);
    u.dh.value.lerpColors(A.dh, ziel.dh, x); u.dd.value.lerpColors(A.dd, ziel.dd, x);
    wm.uniforms.hell.value.lerpColors(A.wh, ziel.wh, x); wm.uniforms.dunkel.value.lerpColors(A.wd, ziel.wd, x); wm.uniforms.k.value = lerp(M.wolken[2], B.wolken[2], x); wm.uniforms.dunst.value.copy(u.f.value[2]); WI.visible = wm.uniforms.k.value > 0.01;
    sun.color.lerpColors(A.sun, ziel.sun, x); sun.intensity = lerp(M.sunI, B.sunI, x);
    hemi.color.lerpColors(A.sky, ziel.sky, x); hemi.groundColor.lerpColors(A.gnd, ziel.gnd, x); hemi.intensity = lerp(M.hemi, B.hemi, x);
    scene.fog.color.lerpColors(A.fog, ziel.fog, x); scene.fog.near = lerp(M.fogD[0], B.fogD[0], x); scene.fog.far = lerp(M.fogD[1], B.fogD[1], x);
    scene.environmentIntensity = lerp(M.env, B.env, x);
    for (const k in M.look) if (typeof M.look[k] === 'number' && k !== 'ink') K.look[k] = lerp(M.look[k], B.look[k] ?? M.look[k], x);
    K.look.lift = M.look.lift.map((a, i) => lerp(a, B.look.lift[i], x));
  };
  K.zieh = (t) => { u.zug.value = t * 0.012; };
  return K;
}

// ---------- Texturen ----------
export function asphaltTex(base = 118, rep = [60, 6], wet = false) {
  return canvasTex(
    1024,
    1024,
    (c) => {
      const b0 = base - 52;
      c.fillStyle = `rgb(${b0},${b0 - 1},${b0 + 2})`;
      c.fillRect(0, 0, 1024, 1024);
      const R = rng(9);
      const n = 92,
        s = 1024 / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = (i + 0.5 + (R() - 0.5) * 0.7) * s,
            y = (j + 0.5 + (R() - 0.5) * 0.7) * s,
            v = base + 6 + (R() - 0.5) * (wet ? 34 : 34),
            r = s * (0.42 + R() * 0.16);
          c.fillStyle = `rgb(${v},${v - 3},${v - 4})`;
          c.beginPath();
          const k = 6,
            o = R() * 6;
          for (let q = 0; q < k; q++) {
            const a = o + (q / k) * 6.283,
              rr = r * (0.8 + R() * 0.4);
            c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          }
          c.fill();
        }
    },
    { repeat: rep },
  );
}
const leafCols = { day: [0x2f9a37, 0x48b83f, 0x1f7a3a] };

// ---------- Pflanzen ----------
function leafCluster(R, blobs, n, size) {
  // viele kleine Blattflecken auf Kugeln
  const pos = [],
    nor = [],
    col = [];
  const c0 = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const b = blobs[(R() * blobs.length) | 0];
    const u = R() * 2 - 1,
      a = R() * 6.283,
      q = Math.sqrt(1 - u * u);
    const N = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a));
    if (N.y < -0.55) continue;
    const P = N.clone()
      .multiplyScalar(b[3] * (0.86 + R() * 0.2))
      .add(new THREE.Vector3(b[0], b[1], b[2]));
    const t = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(N).normalize(),
      s = N.clone()
        .cross(t)
        .addScaledVector(N, (R() - 0.5) * 0.9);
    const z = size * (0.6 + R() * 0.8);
    const k = 5;
    const ring = [];
    for (let j = 0; j < k; j++) {
      const an = (j / k) * 6.283 + R() * 0.5,
        r = z * (0.7 + R() * 0.5);
      ring.push(
        P.clone()
          .addScaledVector(t, Math.cos(an) * r)
          .addScaledVector(s, Math.sin(an) * r),
      );
    }
    const hue = 0.315 + (R() - 0.5) * 0.05,
      L = 0.2 + 0.13 * clamp(P.y / 8) + R() * 0.07;
    c0.setHSL(hue - 0.035 * clamp(N.y), 0.52, 0.23 + 0.22 * clamp(N.y * 0.5 + 0.45) + R() * 0.07);
    for (let j = 1; j < k - 1; j++)
      for (const p of [ring[0], ring[j], ring[j + 1]]) {
        pos.push(p.x, p.y, p.z);
        const nn = N.clone()
          .lerp(new THREE.Vector3(0, 1, 0), 0.25)
          .normalize();
        nor.push(nn.x, nn.y, nn.z);
        col.push(c0.r, c0.g, c0.b);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function road(m, avg) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec4 vCl; void main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vCl=gl_Position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vCl; void main() {').replace(
      '#include <map_fragment>',
      `#include <map_fragment>
 { float q=smoothstep(-.74,-.40,vCl.y/vCl.w); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.60,.565,.545),vec3(${avg}),q); }`,
    );
  };
  return m;
}
function solid(g, color, hs = 0) {
  g = g.index ? g.toNonIndexed() : g;
  const n = g.attributes.position.count,
    c = new THREE.Color(color),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}
function treeGeo(seed) {
  const R = rng(seed * 17);
  const h = 5.2 + R() * 1.6,
    blobs = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * 0.6,
      t = i / n,
      r = (0.35 + Math.sqrt(t) * 1.0) * 2.1 * (1 - 0.25 * R());
    blobs.push([Math.cos(a) * r, h + 2.0 - t * 2.9 + (R() - 0.5) * 0.8, Math.sin(a) * r, 0.62 + R() * 0.42]);
  }
  const parts = [];
  const limb = (A, B, r0, r1) => {
    const d = B.clone().sub(A),
      L = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, L, 6).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate(A.x, A.y, A.z);
    parts.push(solid(g, 0x6e4a38));
  };
  const f = new THREE.Vector3((R() - 0.5) * 0.4, h * 0.52, (R() - 0.5) * 0.4);
  limb(new THREE.Vector3(), f, 0.24, 0.16);
  for (const b of blobs) if (R() < 0.75) limb(f, new THREE.Vector3(b[0] * 0.9, b[1] - 0.2, b[2] * 0.9), 0.1, 0.035);
  for (const b of blobs) {
    const g = new THREE.IcosahedronGeometry(b[3] * 0.86, 1);
    const p = g.attributes.position,
      nn = g.attributes.normal;
    const q = solid(g.translate(b[0], b[1], b[2]), 0x3a8a48);
    parts.push(q);
  }
  parts.push(leafCluster(R, blobs, 950, 0.19));
  return mergeGeometries(parts);
}
function pineGeo(seed) {
  const R = rng(seed);
  const parts = [solid(new THREE.CylinderGeometry(0.1, 0.2, 2, 6).translate(0, 1, 0), 0x4e3527)];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      r = lerp(1.15, 0.16, t),
      y = 1.2 + t * 9.4;
    const g = new THREE.ConeGeometry(r, 1.7, 11, 1).translate(0, y + 0.6, 0);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) < y + 0.1) {
        const s = 1 + (R() - 0.5) * 0.5;
        p.setX(k, p.getX(k) * s);
        p.setZ(k, p.getZ(k) * s);
        p.setY(k, p.getY(k) - R() * 0.3);
      }
    }
    g.computeVertexNormals();
    parts.push(solid(g, new THREE.Color().setHSL(0.42, 0.42, 0.16 + 0.05 * t + R() * 0.03)));
  }
  return mergeGeometries(parts);
}
let TG;
export function forest(list, tint = 0xffffff, cast = true) {
  // list: [x,z,scale,typ]
  TG ??= [treeGeo(1), treeGeo(2), treeGeo(3), pineGeo(4), pineGeo(5)];
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: tint, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  for (let k = 0; k < 5; k++) {
    const L = list.filter((t) => t[3] === k);
    if (!L.length) continue;
    const I = new THREE.InstancedMesh(TG[k], m, L.length);
    const M = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    L.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t[0] * 7.7 + t[1]);
      M.compose(new THREE.Vector3(t[0], t[4] || 0, t[1]), q, new THREE.Vector3(t[2], t[2] * (1 + ((t[0] * 13.3) % 1) * 0.2), t[2]));
      I.setMatrixAt(i, M);
    });
    I.castShadow = cast;
    I.receiveShadow = true;
    I.frustumCulled = false;
    I.userData.kind = 'noink';
    g.add(I);
  }
  return g;
}
export function grass(x0, x1, z0, z1, n, h = 0.22, seed = 3, cols = [0x3f9a2c, 0x7cc943]) {
  const R = rng(seed);
  const pos = [],
    col = [],
    nor = [],
    a = new THREE.Color(cols[0]).multiplyScalar(0.6),
    b = new THREE.Color(cols[1]);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()),
      z = lerp(z0, z1, R()),
      an = R() * 6.28,
      w = 0.012 + R() * 0.014,
      H = h * (0.6 + R() * 0.8),
      lx = (R() - 0.5) * H * 0.8,
      lz = (R() - 0.5) * H * 0.8,
      k = 0.8 + R() * 0.35;
    const dx = Math.cos(an) * w,
      dz = Math.sin(an) * w;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx, H, z + lz);
    for (let q = 0; q < 3; q++) {
      nor.push(0, 1, 0);
      const c = q < 2 ? a : b;
      col.push(c.r * k, c.g * k, c.b * k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.3 }), {
    cast: false,
    kind: 'noink',
  });
}

// ---------- Haus ----------
export function house(color = 0xf2f1ec, roofC = 0x7d6f74, o = {}) {
  const g = new THREE.Group();
  const w = 11,
    d = 8,
    h = o.h || 5.6;
  const sid = canvasTex(64, 512, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 64, 512);
    c.fillStyle = 'rgba(40,45,80,.42)';
    for (let y = 0; y < 512; y += 21) c.fillRect(0, y, 64, 3);
  });
  const wall = mat(color, { map: sid });
  g.add(mesh(new THREE.BoxGeometry(w, h, d), wall, { p: [0, h / 2, 0] }));
  const roof = (W, D, y, H, p) => {
    const s = new THREE.Shape();
    s.moveTo(-D / 2 - 0.5, 0);
    s.lineTo(0, H);
    s.lineTo(D / 2 + 0.5, 0);
    s.lineTo(D / 2 + 0.5, -0.22);
    s.lineTo(-D / 2 - 0.5, -0.22);
    const e = new THREE.ExtrudeGeometry(s, { depth: W + 0.8, bevelEnabled: false });
    e.translate(0, 0, -W / 2 - 0.4);
    e.rotateY(Math.PI / 2);
    const m = mesh(e, mat(roofC), { p: [p[0], y + 0.1, p[1]] });
    return m;
  };
  g.add(roof(w, d, h, 2.2, [0, 0]));
  const gw = 5.5;
  g.add(mesh(new THREE.BoxGeometry(gw, 3, 5), wall, { p: [w / 2 + gw / 2 - 1.4, 1.5, d / 2 - 1.2] }));
  const r2 = roof(5, gw, 3, 1.9, [0, 0]);
  r2.rotation.y = Math.PI / 2;
  r2.position.set(w / 2 + gw / 2 - 1.4, 3.1, d / 2 - 1.2);
  g.add(r2);
  const gd = mesh(new THREE.BoxGeometry(4, 2.3, 0.1), mat(0xffffff), { p: [w / 2 + gw / 2 - 1.4, 1.15, d / 2 + 1.33] });
  g.add(gd);
  for (let i = 1; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(4, 0.03, 0.03), mat(0x777b88), { p: [w / 2 + gw / 2 - 1.4, i * 0.57, d / 2 + 1.39] }));
  const win = (x, y) => {
    g.add(mesh(new THREE.BoxGeometry(1.15, 1.45, 0.12), mat(0xffffff), { p: [x, y, d / 2 + 0.03] }));
    g.add(
      mesh(new THREE.BoxGeometry(0.95, 1.25, 0.14), o.lit ? glow(0xffd98a, 1.4) : mat(0x3d5f86, { roughness: 0.2 }), { p: [x, y, d / 2 + 0.05] }),
    );
    g.add(mesh(new THREE.BoxGeometry(0.05, 1.25, 0.17), mat(0xffffff), { p: [x, y, d / 2 + 0.05] }));
    g.add(mesh(new THREE.BoxGeometry(0.95, 0.05, 0.17), mat(0xffffff), { p: [x, y, d / 2 + 0.05] }));
    for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.35, 1.45, 0.1), mat(o.shutter || 0x2f5a55), { p: [x + s * 0.78, y, d / 2 + 0.03] }));
  };
  for (const x of [-3.9, -1.2, 1.5]) {
    win(x, 4.2);
    if (x !== -1.2) win(x - (x > 0 ? 0.3 : 0), 1.7);
  }
  g.add(mesh(new THREE.BoxGeometry(1.1, 2.2, 0.12), mat(0x1d6f9c), { p: [-1.2, 1.1, d / 2 + 0.05] }));
  g.add(mesh(new THREE.BoxGeometry(0.9, 2, 0.9), mat(0xa65a44), { p: [-3, h + 1.8, -1] }));
  return g;
}

// ---------- Autobahn entlang x ----------
export function highway(moodName, { len = 520, lanes = 3 } = {}) {
  const g = new THREE.Group();
  const R = rng(77);
  const lw = 3.7,
    hw = (lw * lanes) / 2,
    L = len;
  const flat = (w, z, m, y = 0) => {
    const p = mesh(new THREE.PlaneGeometry(L, w), m, { r: [-Math.PI / 2, 0, 0], p: [0, y, z], cast: false, soft: true });
    g.add(p);
    return p;
  };
  flat(hw * 2 + 6, 0, road(mat(0xffffff, { map: asphaltTex(172, [L / 1.45, 12]), roughness: 0.95 }), '.415,.385,.345')); // Fahrbahn (z -hw..hw + Standstreifen)
  flat(hw * 2 + 5, -hw * 2 - 6.2, road(mat(0xffffff, { map: asphaltTex(172, [L / 1.45, 12]), roughness: 0.95 }), '.415,.385,.345')); // Gegenrichtung
  flat(
    260,
    hw + 3 + 130,
    mat(0x7fbf4a, {
      map: canvasTex(
        256,
        256,
        (c) => {
          c.fillStyle = '#fff';
          c.fillRect(0, 0, 256, 256);
          const q = rng(4);
          for (let i = 0; i < 900; i++) {
            c.fillStyle = q() > 0.5 ? 'rgba(20,70,10,.22)' : 'rgba(255,255,140,.25)';
            c.fillRect(q() * 256, q() * 256, 3 + q() * 16, 2 + q() * 4);
          }
        },
        { repeat: [L / 8, 32] },
      ),
    }),
    -0.02,
  );
  flat(240, -hw * 3 - 8.7 - 120, mat(0xb4cc6a), -0.02);
  {
    const bk = mesh(new THREE.PlaneGeometry(L, 4.3), mat(0xa4c86a), {
      r: [-Math.PI / 2 + 0.24, 0, 0],
      p: [0, 0.47, -hw * 3 - 10.9],
      cast: false,
      kind: 'noink',
    });
    g.add(bk);
  }
  const white = mat(0xffffff, { roughness: 0.7, emissive: 0x333333 }),
    yel = mat(0xffc31f, { roughness: 0.7, emissive: 0x332200 });
  const strip = (z, w, m) => {
    const s = flat(w, z, m, 0.012);
    s.userData.kind = 'noink';
  };
  const dash = (z) => {
    const n = Math.floor(L / 12),
      I = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.6, 0.17).rotateX(-Math.PI / 2), white, n),
      M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(-L / 2 + i * 12, 0.013, z));
    I.receiveShadow = true;
    I.frustumCulled = false;
    I.userData.kind = 'noink';
    g.add(I);
    (g.userData.dashes ??= []).push(I);
  };
  strip(-hw + 0.12, 0.22, yel);
  strip(hw - 0.05, 0.18, white);
  for (let i = 1; i < lanes; i++) {
    dash(-hw + i * lw);
    dash(-hw * 3 - 6 + i * lw);
  }
  strip(-hw - 5.9 + 0.3, 0.18, yel);
  strip(-hw * 3 - 5.9, 0.18, white);
  // Betonwand Mitte
  const s = new THREE.Shape(
    [
      [-0.35, 0],
      [0.35, 0],
      [0.3, 0.12],
      [0.13, 0.38],
      [0.09, 0.95],
      [-0.09, 0.95],
      [-0.13, 0.38],
      [-0.3, 0.12],
    ].map((p) => new THREE.Vector2(...p)),
  );
  const bg = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-L / 2, 0, 0);
  g.add(mesh(bg, mat(0xfaf6ea, { emissive: 0x3a382f }), { p: [0, 0, -hw - 2.9] }));
  {
    const wx = canvasTex(
      256,
      256,
      (c) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = 'rgba(60,52,60,.8)';
        c.fillRect(0, 0, 5, 256);
        c.fillStyle = 'rgba(120,110,120,.10)';
        c.fillRect(0, 170, 256, 86);
      },
      { repeat: [158, 1] },
    );
    const wl = 340,
      wall = mesh(new THREE.BoxGeometry(wl, 3.9, 0.3), mat(0xf4ead6, { map: wx }), { p: [-wl / 2 - 26, 2.7, -hw * 3 - 13] });
    const wg = new THREE.Group();
    g.userData.wallG = wg;
    g.add(wg);
    wg.add(wall);
    wg.add(mesh(new THREE.BoxGeometry(wl, 0.22, 0.5), mat(0xf7f0e2), { p: [-wl / 2 - 26, 4.7, -hw * 3 - 13] }));
    g.userData.wall = wall;
  }
  // Leitplanke rechts
  const gz = hw + 2.7,
    steel = mat(0xb4becb, { roughness: 0.4, metalness: 0.35 });
  const gs = new THREE.Shape(
    [
      [0, 0.5],
      [0.05, 0.54],
      [0.01, 0.62],
      [0.05, 0.7],
      [0, 0.78],
      [-0.03, 0.78],
      [-0.03, 0.5],
    ].map((p) => new THREE.Vector2(...p)),
  );
  g.add(
    mesh(new THREE.ExtrudeGeometry(gs, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-L / 2, 0, 0), steel, { p: [0, 0, gz] }),
  );
  {
    const n = (L / 4) | 0,
      I = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.8, 0.14), steel, n),
      M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(-L / 2 + i * 4, 0.4, gz + 0.1));
    I.castShadow = true;
    I.frustumCulled = false;
    g.add(I);
  }
  // Baeume, Masten, Haeuser
  const T = [];
  for (let i = 0; i < 230; i++) {
    const row = R();
    const x = -L / 2 + R() * L;
    T.push([x, gz + 9 + row * row * 46, 0.85 + R() * 0.6, R() < 0.22 ? 3 + ((R() * 2) | 0) : (R() * 3) | 0]);
  }
  for (let i = 0; i < 330; i++) T.push([-L / 2 + R() * L, -hw * 3 - 56 - R() * 48, 1.5 + R() * 0.75, R() < 0.16 ? 3 : (R() * 3) | 0]);
  for (let i = 0; i < 90; i++) T.push([48 + R() * 210, -hw * 3 - 17 - R() * 30, 1.0 + R() * 0.6, R() < 0.25 ? 3 : (R() * 3) | 0]);
  const free = [];
  for (let i = 0; i < 9; i++) {
    const x = -L / 2 + 30 + i * 56 + R() * 12;
    const h = house([0xf4efe4, 0xe9dcc6, 0xdfe6ea][i % 3], [0x8a5a50, 0x6b6470, 0x7d4b44][i % 3], { h: i % 2 ? 5.6 : 4.8 });
    h.position.set(x, 0, gz + 26);
    h.rotation.y = Math.PI + (R() - 0.5) * 0.3;
    h.scale.setScalar(0.95);
    g.add(h);
    free.push(x);
  }
  g.add(forest(T.filter((t) => !(t[1] > 0 && t[1] < gz + 34 && free.some((x) => Math.abs(x + 1 - t[0]) < 9.5)))));
  {
    const wood = mat(0x5a4436),
      n = 12;
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + i * 44,
        z = gz + 6.5;
      g.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 10.5, 7), wood, { p: [x, 5.2, z] }));
      g.add(mesh(new THREE.BoxGeometry(0.12, 0.14, 2.4), wood, { p: [x, 9.6, z] }));
    }
    const wire = mat(0x20222c);
    for (const z of [-1, 0, 1]) {
      const P = [];
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + i * 44;
        P.push(new THREE.Vector3(x, 9.75, gz + 6.5 + z * 1.05), new THREE.Vector3(x + 22, 8.9, gz + 6.5 + z * 1.05));
      }
      g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, 0.022, 4), wire, { cast: false, kind: 'noink' }));
    }
  }
  {
    const gb = grass(-170, 110, -2, 2, 2600, 0.42, 6, [0x5f8a2c, 0xb6c85a]);
    gb.rotation.x = 0.24;
    gb.position.set(0, 0.47, -hw * 3 - 10.9);
    g.add(gb);
  }
  for (let i = 0; i < 26; i++) {
    const h = mesh(new THREE.BoxGeometry(3.4 + R() * 3, 2.2 + R() * 2.4, 4), mat(0xf2efe6), {
      p: [-L / 2 + i * 21, 1.2, -hw * 3 - 50 - R() * 5],
      cast: false,
      kind: 'noink',
    });
    g.add(h);
  }
  // Bremsspuren / Fahrspuren
  {
    const tm = new THREE.MeshBasicMaterial({ color: 0x3c3a48, transparent: true, opacity: 0.13, depthWrite: false });
    for (let i = 0; i < lanes; i++)
      for (const o of [-0.8, 0.8]) {
        const m = mesh(new THREE.PlaneGeometry(L, 0.16), tm, {
          r: [-Math.PI / 2, 0, 0],
          p: [0, 0.008, -hw + (i + 0.5) * lw + o],
          cast: false,
          kind: 'noink',
        });
        g.add(m);
      }
  }
  // Masten hinter der Wand
  {
    const wood = mat(0x4a3a38);
    for (let i = 0; i < 14; i++) {
      const x = -L / 2 + i * 38,
        z = -hw * 3 - 19;
      g.add(mesh(new THREE.CylinderGeometry(0.13, 0.17, 13, 7), wood, { p: [x, 6.5, z], kind: 'noink' }));
      g.add(mesh(new THREE.BoxGeometry(0.14, 0.16, 2.8), wood, { p: [x, 12, z], kind: 'noink' }));
      g.add(mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), wood, { p: [x, 10.6, z + 0.3], kind: 'noink' }));
    }
  }
  // Grasbueschel am Rand
  g.add(grass(-L / 2, L / 2, gz + 0.4, gz + 7, 30000, 0.5, 5, [0x3f9a2c, 0xa5d64a]));
  // Schilderbruecke
  g.userData.gantry = (x, a, b) => {
    const q = new THREE.Group();
    const st = mat(0xaeb8c4, { roughness: 0.5, metalness: 0.3 });
    for (const z of [-24, hw + 3.4]) q.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.2, 10), st, { p: [0, 3.6, z] }));
    for (const y of [6.3, 7.1]) q.add(mesh(new THREE.BoxGeometry(0.14, 0.14, hw + 27.4), st, { p: [0, y, (hw + 3.4 - 24) / 2] }));
    for (let i = 0; i < 24; i++) {
      const m = mesh(new THREE.BoxGeometry(0.07, 1.3, 0.07), st, { p: [0, 6.7, -23.4 + i * 1.38], r: [i % 2 ? 0.75 : -0.75, 0, 0] });
      q.add(m);
    }
    [
      [a, -8.0],
      [b, -2.9],
    ].forEach(([t, z]) => {
      const tx = canvasTex(768, 384, (c) => {
        c.fillStyle = '#0d7a4e';
        c.beginPath();
        c.roundRect(0, 0, 768, 384, 30);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 12;
        c.beginPath();
        c.roundRect(14, 14, 740, 356, 24);
        c.stroke();
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.font = '900 104px "Libre Franklin"';
        t.forEach((l, i) => c.fillText(l, 384, 384 / 2 + 36 + (i - (t.length - 1) / 2) * 128));
      });
      q.add(mesh(new THREE.BoxGeometry(0.1, 2.5, 5), mat(0x7d8794), { p: [0.02, 6.7, z] }));
      q.add(
        mesh(
          new THREE.PlaneGeometry(5, 2.5),
          new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.35 }),
          { p: [-0.05, 6.7, z], r: [0, -Math.PI / 2, 0], cast: false },
        ),
      );
    });
    q.position.x = x;
    g.add(q);
    return q;
  };
  g.userData.dim = { lw, hw, gz };
  return g;
}

// ---------- Tankstelle im Regen ----------
export function pump(num = 1) {
  const g = new THREE.Group();
  const w = mat(0xf0f2f4, { roughness: 0.4 }),
    red = mat(0xd8232c, { roughness: 0.4 }),
    dk = mat(0x1a1c22);
  g.add(mesh(new RoundedBoxGeometry(0.8, 1.75, 0.5, 3, 0.05), w, { p: [0, 1.02, 0] }));
  g.add(mesh(new RoundedBoxGeometry(0.86, 0.32, 0.56, 3, 0.05), red, { p: [0, 2.0, 0] }));
  g.add(mesh(new THREE.BoxGeometry(0.82, 0.22, 0.52), red, { p: [0, 0.26, 0] }));
  const tx = canvasTex(320, 256, (c) => {
    c.fillStyle = '#10151c';
    c.fillRect(0, 0, 320, 256);
    c.fillStyle = '#ffb52e';
    c.font = '900 76px "Libre Franklin"';
    c.textAlign = 'right';
    c.fillText('08.60', 296, 92);
    c.fillText('10.2', 296, 196);
    c.fillStyle = '#e8edf4';
    c.font = '700 26px "Libre Franklin"';
    c.textAlign = 'left';
    c.fillText('$', 20, 90);
    c.fillText('GAL', 20, 194);
  });
  const hd = canvasTex(512, 160, (c) => {
    c.fillStyle = '#d8232c';
    c.fillRect(0, 0, 512, 160);
    c.fillStyle = '#fff';
    c.font = '900 110px "Libre Franklin"';
    c.textAlign = 'center';
    c.fillText('GAS ' + num, 256, 118);
  });
  for (const s of [1, -1]) {
    g.add(
      mesh(new THREE.PlaneGeometry(0.52, 0.4), new THREE.MeshBasicMaterial({ map: tx, color: 0xd8d8d8 }), {
        p: [0, 1.52, s * 0.262],
        r: [0, s > 0 ? 0 : Math.PI, 0],
        cast: false,
      }),
    );
    g.add(
      mesh(new THREE.PlaneGeometry(0.74, 0.23), new THREE.MeshBasicMaterial({ map: hd }), {
        p: [0, 2.0, s * 0.285],
        r: [0, s > 0 ? 0 : Math.PI, 0],
        cast: false,
      }),
    );
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), i === 1 ? red : dk, { p: [-0.18 + i * 0.18, 1.12, s * 0.262] }));
  }
  g.add(mesh(new RoundedBoxGeometry(0.12, 0.42, 0.24, 2, 0.03), dk, { p: [0.45, 1.2, 0] }));
  return g;
}
export function nozzle() {
  const g = new THREE.Group();
  const r = mat(0xd8232c, { roughness: 0.4 }),
    s = mat(0xc7ccd4, { roughness: 0.2, metalness: 0.7 });
  g.add(mesh(new RoundedBoxGeometry(0.24, 0.09, 0.06, 2, 0.02), r));
  g.add(mesh(new THREE.TorusGeometry(0.07, 0.013, 6, 16, Math.PI), r, { p: [-0.02, -0.04, 0], r: [0, 0, Math.PI] }));
  const t = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 10), s, { p: [0.2, -0.03, 0], r: [0, 0, Math.PI / 2 - 0.35] });
  g.add(t);
  return g;
}
export function hose(a, b, sag = 0.6) {
  const m = a.clone().add(b).multiplyScalar(0.5);
  m.y = Math.max(0.06, Math.min(a.y, b.y) - sag);
  return mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        a,
        a
          .clone()
          .lerp(m, 0.55)
          .setY(lerp(a.y, m.y, 0.8)),
        m,
        b
          .clone()
          .lerp(m, 0.5)
          .setY(lerp(b.y, m.y, 0.7)),
        b,
      ]),
      40,
      0.028,
      8,
    ),
    mat(0x15161b, { roughness: 0.5 }),
  );
}

export function station() {
  const g = new THREE.Group();
  const wet = mat(0xffffff, { map: asphaltTex(70, [20, 20], true), roughness: 0.55 });
  g.add(mesh(new THREE.PlaneGeometry(120, 120), wet, { r: [-Math.PI / 2, 0, 0], cast: false, soft: true }));
  const rf = new Reflector(new THREE.PlaneGeometry(60, 60), {
    textureWidth: 540,
    textureHeight: 960,
    clipBias: 0.003,
    shader: {
      name: 'wet',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 } },
      vertexShader:
        'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w; varying vec3 e; void main(){ u=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; e=cameraPosition-w; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; varying vec4 u; varying vec3 w,e; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 q=u.xy/u.w; vec2 d=vec2(n(w.xz*9.+t*2.)-.5,n(w.zx*7.-t*1.7)-.5); float pud=smoothstep(.38,.62,n(w.xz*.55+3.)*.7+n(w.xz*1.7)*.3); vec3 c=vec3(0.); for(int i=-2;i<=2;i++) c+=texture2D(tDiffuse,q+d*mix(.05,.012,pud)+vec2(0.,float(i)*mix(.012,.002,pud))).rgb; c/=5.; float f=pow(1.-max(0.,normalize(e).y),2.2); gl_FragColor=vec4(c*vec3(.86,.95,1.05), clamp(mix(.16,.42,pud)+f*.4,0.,.8)); }`,
    },
  });
  rf.material.transparent = true;
  rf.material.depthWrite = false;
  rf.rotation.x = -Math.PI / 2;
  rf.position.y = 0.012;
  rf.userData.kind = 'noink';
  g.add(rf);
  g.userData.wet = rf;
  const white = mat(0xeef1f4),
    red = mat(0xd8232c);
  g.add(mesh(new RoundedBoxGeometry(5.4, 0.18, 1.3, 2, 0.06), mat(0xb9bcc4), { p: [0, 0.09, 0] }));
  const p1 = pump(1);
  p1.position.set(0, 0.16, 0);
  g.add(p1);
  g.userData.pump = p1;
  for (const x of [-2.2, 2.2]) g.add(mesh(new THREE.BoxGeometry(0.34, 5, 0.34), white, { p: [x, 2.5, 0] }));
  for (const x of [-2.55, 2.55]) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 10), mat(0xf2b51d), { p: [x, 0.6, 0.45] }));
  const cid = newId();
  g.add(mesh(new THREE.BoxGeometry(11, 0.7, 5), white, { p: [0, 5.3, -1.1], oid: cid }));
  g.add(mesh(new THREE.BoxGeometry(11.1, 0.3, 5.1), red, { p: [0, 5.35, -1.1] }));
  for (const x of [-3.4, 0, 3.4])
    for (const z of [-2.4, 0.2]) g.add(mesh(new THREE.BoxGeometry(1.5, 0.06, 0.6), glow(0xfff1cc, 2.6), { p: [x, 4.93, z], cast: false }));
  const L = new THREE.PointLight(0xffe2ae, 60, 16, 1.7);
  L.position.set(0, 4.4, -0.6);
  g.add(L);
  // Shop
  const shop = new THREE.Group();
  shop.add(mesh(new THREE.BoxGeometry(13, 4, 6), mat(0xd9dee2), { p: [0, 2, 0] }));
  shop.add(mesh(new THREE.BoxGeometry(13.4, 0.9, 6.4), red, { p: [0, 4, 0] }));
  const wt = canvasTex(1024, 256, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#fff2c4');
    gr.addColorStop(1, '#f2b562');
    c.fillStyle = gr;
    c.fillRect(0, 0, 1024, 256);
    const R = rng(8);
    for (let s = 0; s < 3; s++)
      for (let x = 20; x < 1000; x += 26) {
        c.fillStyle = ['#b8432f', '#2e6d8e', '#e9d7a0', '#4f8a4a', '#8a4b7a'][(R() * 5) | 0];
        const h = 26 + R() * 26;
        c.fillRect(x, 96 + s * 72 - h, 18, h);
      }
    c.fillStyle = '#6b4a2e';
    for (let s = 0; s < 3; s++) c.fillRect(0, 96 + s * 72, 1024, 8);
  });
  shop.add(
    mesh(new THREE.PlaneGeometry(8.5, 2.1), new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(1.25, 1.2, 1.1) }), {
      p: [-1.6, 1.75, 3.02],
      cast: false,
    }),
  );
  for (const x of [-5.85, -3, -0.2, 2.65]) shop.add(mesh(new THREE.BoxGeometry(0.12, 2.2, 0.1), white, { p: [x, 1.75, 3.05] }));
  shop.add(mesh(new THREE.BoxGeometry(1.4, 2.6, 0.1), glow(0xffe3a4, 1.1), { p: [4.4, 1.3, 3.03] }));
  const st = canvasTex(1024, 128, (c) => {
    c.clearRect(0, 0, 1024, 128);
    c.fillStyle = '#fff';
    c.font = '900 104px "Libre Franklin"';
    c.textAlign = 'center';
    c.fillText('MOTOR CITY GAS', 512, 102);
  });
  shop.add(
    mesh(new THREE.PlaneGeometry(7, 0.87), new THREE.MeshBasicMaterial({ map: st, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) }), {
      p: [0, 4, 3.23],
      cast: false,
    }),
  );
  shop.position.set(-2, 0, -12.5);
  g.add(shop);
  // Preismast
  const sg = new THREE.Group();
  const sx = canvasTex(400, 640, (c) => {
    c.fillStyle = '#d8232c';
    c.fillRect(0, 0, 400, 640);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = '900 150px "Libre Franklin"';
    c.fillText('GAS', 200, 180);
    c.fillStyle = '#fff7dc';
    c.fillRect(24, 230, 352, 380);
    c.fillStyle = '#1d1c22';
    c.font = '900 120px "Libre Franklin"';
    c.fillText('84.9', 200, 390);
    c.fillText('89.9', 200, 550);
  });
  for (const s of [0, Math.PI])
    sg.add(
      mesh(new THREE.PlaneGeometry(2.2, 3.5), new THREE.MeshBasicMaterial({ map: sx, color: new THREE.Color(1.15, 1.12, 1.05) }), {
        p: [0, 6.2, s ? -0.17 : 0.17],
        r: [0, s, 0],
        cast: false,
      }),
    );
  sg.add(mesh(new THREE.BoxGeometry(2.35, 3.65, 0.3), white, { p: [0, 6.2, 0] }));
  sg.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 10), white, { p: [0, 2.3, 0] }));
  sg.position.set(7.6, 0, -9);
  sg.rotation.y = -0.25;
  g.add(sg);
  const R = rng(21),
    T = [];
  for (let i = 0; i < 60; i++) T.push([-45 + R() * 90, -20 - R() * 18, 0.9 + R() * 0.6, R() < 0.4 ? 3 + ((R() * 2) | 0) : (R() * 3) | 0]);
  g.add(forest(T, 0x9fb8bc, false));
  return g;
}

// ---------- Regen ----------
export function puffTex() {
  return canvasTex(256, 256, (c) => {
    const R = rng(3);
    for (let i = 0; i < 26; i++) {
      const x = 128 + (R() - 0.5) * 110,
        y = 128 + (R() - 0.5) * 90,
        r = 36 + R() * 50;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }
  });
}
export class Smoke {
  constructor(n) {
    const t = puffTex();
    this.p = Array.from({ length: n }, () => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, color: 0xf2f4f8 }));
      m.renderOrder = 6;
      return m;
    });
    this.g = new THREE.Group();
    this.g.add(...this.p);
  }
  set(i, x, y, z, s, a, rot = 0) {
    const m = this.p[i];
    m.position.set(x, y, z);
    m.scale.set(s, s, 1);
    m.material.opacity = a;
    m.material.rotation = rot;
    m.visible = a > 0.004;
  }
}
export function rain(n = 900, box = [16, 9, 16]) {
  const R = rng(5);
  const g = new THREE.PlaneGeometry(0.012, 0.55);
  const m = new THREE.MeshBasicMaterial({ color: 0xd4ecff, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const I = new THREE.InstancedMesh(g, m, n);
  I.frustumCulled = false;
  I.renderOrder = 8;
  I.userData.kind = 'noink';
  const S = Array.from({ length: n }, () => [R(), R(), R(), 0.8 + R() * 0.5]);
  const ring = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.8, 1, 14).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.5, depthWrite: false }),
    260,
  );
  ring.frustumCulled = false;
  ring.userData.kind = 'noink';
  const P = Array.from({ length: 260 }, () => [R(), R(), R()]);
  const gr = new THREE.Group();
  gr.add(I, ring);
  const M = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler();
  gr.userData.tick = (t, cam, roof) => {
    const c = cam.position;
    const f = new THREE.Vector3();
    cam.getWorldDirection(f);
    const yaw = Math.atan2(-f.x, -f.z);
    q.setFromEuler(e.set(0, yaw, 0.1));
    S.forEach((s, i) => {
      let x = c.x + (s[0] - 0.5) * box[0] * 1.2 + f.x * box[0] * 0.5,
        z = c.z + (s[2] - 0.5) * box[2] * 1.2 + f.z * box[2] * 0.5;
      const y = ((((s[1] - t * 1.5 * s[3]) % 1) + 1) % 1) * box[1];
      const hid = roof && roof(x, z, y);
      M.compose(new THREE.Vector3(x + y * 0.1, y, z), q, new THREE.Vector3(hid ? 0 : 1, s[3], 1));
      I.setMatrixAt(i, M);
    });
    I.instanceMatrix.needsUpdate = true;
    P.forEach((p, i) => {
      const k = (t * 2.2 + p[2]) % 1,
        j = Math.floor(t * 2.2 + p[2]);
      const hx = Math.sin(i * 91.7 + j * 47.3) * 9999,
        hz = Math.sin(i * 31.1 + j * 77.9) * 9999;
      const x = c.x + f.x * 7 + (hx - Math.floor(hx) - 0.5) * 14,
        z = c.z + f.z * 7 + (hz - Math.floor(hz) - 0.5) * 14;
      const s = roof && roof(x, z, 0) ? 0 : 0.02 + k * 0.13;
      M.makeScale(s * (1 - k * 0.2), 1, s).setPosition(x, 0.03, z);
      ring.setMatrixAt(i, M);
    });
    ring.instanceMatrix.needsUpdate = true;
  };
  return gr;
}
