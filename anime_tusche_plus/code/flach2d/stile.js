// stile.js – 7 Zeichenstile für flache 2D-Figuren (gleiche Figur, gleiches Skelett, nur der Look wechselt).
// Ein Stil ist eine Wertetabelle; bau2d.js liest sie beim Bauen der Teile, probebild.js beim Ausgeben.
import * as THREE from 'three';

export const STILE = {
  1: { name: 'flach_dick', kontur: 6, konturFarbe: 0x1e1b1e, stufen: 1, s1: 0.80, hintergrund: 0xe9ece4 },
  2: { name: 'anime_cel', kontur: 3, konturFarbe: 0x2a2232, stufen: 2, s1: 0.84, s2: 0.68, glanz: true, hintergrund: 0xe4edf2 },
  3: { name: 'comic', kontur: 7.5, konturFarbe: 0x0b0a0c, stufen: 1, s1: 0.0, schwarz: true, schraffur: true, hintergrund: 0xf1ebdc },
  4: { name: 'minimal', kontur: 0, stufen: 1, s1: 0.88, weich: true, hintergrund: 0xeae3d6 },
  5: { name: 'papier', kontur: 0, stufen: 1, s1: 0.85, papier: true, schlag: true, muster: 1, staerke: 0.35, hintergrund: 0xe8dcc4 },
  6: { name: 'kreide', kontur: 4.5, konturFarbe: 0x2b2420, stufen: 1, s1: 0.82, zittern: 2.6, doppelt: true, muster: 3, staerke: 0.5, hintergrund: 0xf0ebe0 },
  7: { name: 'pixel', kontur: 7, konturFarbe: 0x1b1822, stufen: 1, s1: 0.78, pixel: 5, hintergrund: 0xdbe5e8 },
  8: { name: 'comic_pixel', kontur: 9, konturFarbe: 0x0b0a0c, stufen: 1, s1: 0.0, schwarz: true, schraffur: true, pixel: 6, hintergrund: 0xf1ebdc },   // Stil 3 als Pixel-Kampfspiel (Ali 13.12.)
};

const TINT = new THREE.Color(0x2c2650);

/** Schattenfarbe zu einer Grundfarbe (sRGB-Hex) für Stufe f (0..1 Helligkeit). */
export function schattenFarbe(hex, f, stil) {
  const c = new THREE.Color(hex);
  if (stil.schwarz) return new THREE.Color(0x121014);
  c.multiplyScalar(f);
  return c.lerp(TINT, stil.weich ? 0.04 : 0.08);
}

const VS = /* glsl */ `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FS = /* glsl */ `
uniform vec3 farbe; uniform float alpha; uniform int muster; uniform float staerke; uniform float skala; uniform float block;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float rn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 q = gl_FragCoord.xy / skala;
  vec3 c = farbe;
  if (muster == 1) {            // Papier: Fasern + Körnung
    float n = rn(q*0.06)*0.45 + rn(q*0.3)*0.35 + h(floor(q))*0.2;
    c *= 1.0 + staerke*(n-0.5)*0.5;
  } else if (muster == 2) {     // Schraffur (Comic); block > 0: Pixel-Raster-Punkte (25 %, Kampf-Pixel-Look acebb01)
    if (block > 0.5) { vec2 b = floor(gl_FragCoord.xy / block); if (mod(b.y, 2.0) > 0.5 || mod(b.x + mod(floor(b.y * 0.5), 2.0), 2.0) > 0.5) discard; }
    else if (mod(q.x + q.y, 8.0) > 2.2) discard;
  } else if (muster == 3) {     // Kreide/Pinsel: Striche + Lücken
    float s = rn(vec2(q.x*0.04 + q.y*0.02, q.y*0.5));
    float k = h(floor(q*0.7));
    c *= 1.0 + staerke*(s-0.5)*0.45;
    c = mix(c, vec3(1.0), step(0.93, k) * 0.35 * staerke);
  }
  gl_FragColor = vec4(c, alpha);
}`;

/** Material für eine flache Fläche. farbe: Hex oder THREE.Color. opt: { alpha, muster, staerke } */
export function material(farbe, stil, opt = {}) {
  const c = farbe instanceof THREE.Color ? farbe : new THREE.Color(farbe);
  const m = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS,
    uniforms: {
      farbe: { value: c }, alpha: { value: opt.alpha ?? 1 },
      muster: { value: opt.muster ?? stil.muster ?? 0 }, staerke: { value: opt.staerke ?? stil.staerke ?? 0 },
      skala: { value: stil._ss ?? 1 }, block: { value: stil._block ?? 0 },
    },
    depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    transparent: (opt.alpha ?? 1) < 1,
  });
  return m;
}
