// ausgabe2x.js – Szene intern 2×, Lanczos auf 1080×1920 (wie flach2d/probebild.js)
import * as THREE from 'three';
export function ausgabe(B = 1080, H = 1920) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: true });
  renderer.setPixelRatio(1); renderer.setSize(B, H, false); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
  document.body.style.margin = '0'; document.body.appendChild(renderer.domElement);
  const rt = new THREE.WebGLRenderTarget(B * 2, H * 2, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: 4, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)), g0 = [0.25, 0.75, 1.25, 1.75].map((x) => sinc(x) * sinc(x / 2)), su = 2 * g0.reduce((a, c) => a + c, 0);
  const m = new THREE.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, q: { value: new THREE.Vector2(B * 2, H * 2) }, gew: { value: g0.map((v) => v / su) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
    fragmentShader: `uniform sampler2D t; uniform vec2 q; uniform float gew[4]; varying vec2 vUv;
      float w(int k){ int d=k<0?-k-1:k; return d==0?gew[0]:d==1?gew[1]:d==2?gew[2]:gew[3]; }
      vec3 s(vec3 c){ c=clamp(c,0.0,1.0); return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c)); }
      void main(){ vec3 c=vec3(0.0); vec2 p=vUv*q; for(int j=-4;j<4;j++){ for(int i=-4;i<4;i++){ c+=texture2D(t,(p+vec2(float(i)+0.5,float(j)+0.5))/q).rgb*(w(i)*w(j)); } } gl_FragColor=vec4(s(c),1.0); }`,
    depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); quad.frustumCulled = false;
  const as = new THREE.Scene(); as.add(quad); const ak = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return (lagen) => {                                                   // lagen: [[szene, kamera], …], Schablone je Lage geleert
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 1); renderer.clear(true, true, true);
    for (const [s, k] of lagen) { renderer.clearStencil(); renderer.render(s, k); }
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(as, ak);
  };
}
