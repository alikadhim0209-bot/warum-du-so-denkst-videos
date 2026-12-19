// probebild.js – Probebild der flachen Figur in einem von 7 Stilen (URL: ?stil=1..7).
// Schärfe wie effekte.js (elf_naechte): Szene intern 2× (2160×3840), Lanczos-2 auf 1080×1920.
// Pixel-Stil: Szene in 1/5 Auflösung ohne Glättung, dann Pixel 1:5 hochgezogen.
import * as THREE from 'three';
import { STILE, material } from './stile.js';
import { erstelleSchwertkaempfer, poseStehenGriff } from './figur_schwertkaempfer.js';
import { ellipse } from './form2d.js';

const P = new URLSearchParams(location.search);
const [stilTeil, figurTeil, ...formTeile] = String(P.get('stil') ?? '1').split('-');   // z. B. 3-zoro-g4 oder 3-zoro-k7
const stilNr = Number(stilTeil);
const stil = { ...STILE[stilNr] };
const B = 1080, H = 1920;
const SS = stil.pixel ? 1 / stil.pixel : 2;
stil._ss = SS;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: true });
renderer.setPixelRatio(1);
renderer.setSize(B, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

const szene = new THREE.Scene();
const kamera = new THREE.OrthographicCamera(0, B, H, 0, -10, 10);
kamera.position.z = 5;

// Hintergrund: Fläche (mit Papier-/Kreide-Textur je Stil) + Bodenschatten
const hg = new THREE.Mesh(new THREE.PlaneGeometry(B, H), material(stil.hintergrund, stil, { muster: stil.papier ? 1 : stil.muster === 3 ? 3 : 0, staerke: 0.25 }));
hg.position.set(B / 2, H / 2, 0); hg.renderOrder = -10; szene.add(hg);
const boden = new THREE.Mesh(new THREE.PlaneGeometry(B, 230), material(new THREE.Color(stil.hintergrund).multiplyScalar(0.9), stil, { muster: stil.papier ? 1 : 0, staerke: 0.25 }));
boden.position.set(B / 2, 115, 0); boden.renderOrder = -9; szene.add(boden);
const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 228, 190, 20).map(([x, y]) => new THREE.Vector2(x, y)))),
  material(0x000000, stil, { alpha: stil.schwarz ? 0.35 : 0.16, muster: 0 }));
sch.renderOrder = -8; szene.add(sch);

// eigene Piraten-Figuren (figur_piraten.js): stil=3-flammen, 3-koloss, 3-paar, Kopf-Nahaufnahme mit -kopf
const PIRATEN = ['flammen', 'koloss', 'paar'];
let fig, EXTRA = [];
if (figurTeil === 'sanji') {                                             // figur_koch.js: stil=3-sanji, Kopf mit -kopf
  const km = await import('./figur_koch.js');
  ({ fig, extra: EXTRA } = km.probeSzene({ stil, szene, kamera, sch, B, H, opts: formTeile }));
} else if (PIRATEN.includes(figurTeil)) {
  const pm = await import('./figur_piraten.js');
  ({ fig, extra: EXTRA } = pm.probeSzene({ stil, szene, kamera, sch, B, H, art: figurTeil, opts: formTeile }));
} else {
fig = erstelleSchwertkaempfer(stil, { x: 540, y: 230, variante: figurTeil ?? P.get('figur') ?? 'kaito',
  gesicht: formTeile.find((w) => /^g\d+$/.test(w)) ?? null, koerper: formTeile.find((w) => /^k\d+$/.test(w)) ?? null });
poseStehenGriff(fig);
for (const X of ['L', 'R']) if (P.get('arm' + X)) fig.drehe('oberarm_' + X, fig.knochen['oberarm_' + X].rotation.z + Number(P.get('arm' + X)));   // Prüfung: Oberarm drehen
szene.add(fig.wurzel);
}
szene.updateMatrixWorld(true);

// Zwischenbild + Ausgabe-Pass
const rb = Math.round(B * SS), rh = Math.round(H * SS);
const rt = new THREE.WebGLRenderTarget(rb, rh, {
  type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: stil.pixel ? 0 : 4,
  minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
});
const lanczos = (ss) => {
  const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
  const g = [0.5, 1.5, 2.5, 3.5].map((d) => { const x = d / ss; return Math.abs(x) < 2 ? sinc(x) * sinc(x / 2) : 0; });
  const s = 2 * g.reduce((a, c) => a + c, 0);
  return g.map((v) => v / s);
};
const aus = new THREE.ShaderMaterial({
  uniforms: { t: { value: rt.texture }, quelle: { value: new THREE.Vector2(rb, rh) }, gew: { value: lanczos(2) }, pixel: { value: stil.pixel ? 1 : 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D t; uniform vec2 quelle; uniform float gew[4]; uniform int pixel; varying vec2 vUv;
    float w(int k){ int d = k < 0 ? -k-1 : k; return d==0?gew[0]:d==1?gew[1]:d==2?gew[2]:gew[3]; }
    vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(0.0031308, c)); }
    void main(){
      vec3 c = vec3(0.0);
      if (pixel == 1) { c = texture2D(t, (floor(vUv*quelle)+0.5)/quelle).rgb; }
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
const ausSzene = new THREE.Scene(); ausSzene.add(quad);
const ausKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

window.zeichneBild = async (n) => {
  renderer.setRenderTarget(rt);
  renderer.setClearColor(0x000000, 1);
  renderer.clear(true, true, true);
  renderer.render(szene, kamera);
  if (EXTRA.length) {                                  // weitere Figur in eigenem Durchgang (eigene Schablonen)
    renderer.autoClear = false;
    for (const sz of EXTRA) { renderer.clearStencil(); renderer.render(sz, kamera); }
    renderer.autoClear = true;
  }
  renderer.setRenderTarget(null);
  renderer.render(ausSzene, ausKamera);
  return true;
};
window.figur = fig;
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: stil.name };
window.bereit = true;
