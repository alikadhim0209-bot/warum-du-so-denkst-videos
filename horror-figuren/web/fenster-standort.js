// Kuechenfenster bei Nacht als echte Spiegelung (27.12.): Eine zweite Kamera steht gespiegelt hinter der Scheibe und rechnet in jedem Bild dieselbe Kueche noch einmal.
// Mund, Blinzeln, Schultern und Haende laufen dadurch von selbst im selben Moment mit, seitenrichtig gespiegelt, Lage und Groesse ergeben sich aus dem Abstand zum Glas.
import { THREE } from '/maschine.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Fenster {
  constructor(ort, ma, W, H) { this.ma = ma; this.k = 1; ort.s.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 1.8) < 1e-6 && Math.abs(o.geometry.parameters.height - 1.05) < 1e-6) this.glas = o; }); if (!this.glas) throw new Error('Scheibe nicht gefunden');
    this.alt = this.glas.material; this.c = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); this.g = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.g.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); this.kam = new THREE.PerspectiveCamera();
    this.U = { tB: { value: this.c.texture }, tK: { value: this.g.texture }, uM: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uK: { value: 1 } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.U, side: THREE.DoubleSide, vertexShader: 'uniform mat4 uM; varying vec4 vP; varying vec2 vU; void main(){ vU=uv; vP=uM*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D tB,tK; uniform vec2 uPx; uniform float uK; varying vec4 vP; varying vec2 vU;
      void main(){ vec2 w=vP.xy/vP.w; vec3 c=texture2D(tB,w).rgb; c=mix(c,texture2D(tB,w+vec2(.0022,.0008)).rgb,.14); // Doppelglas: ganz schwaches zweites Bild
        vec4 k=texture2D(tK,w); float e=0.; for(int i=0;i<4;i++){ vec2 d=i==0?vec2(1.2,0.):i==1?vec2(-1.2,0.):i==2?vec2(0.,1.2):vec2(0.,-1.2); vec4 n=texture2D(tK,w+d*uPx); e=max(e,max(step(.003,abs(n.b-k.b)),smoothstep(.35,.75,length(n.rg-k.rg)))*max(n.a,k.a)); } c*=1.-.50*e;
        vec3 nacht=mix(vec3(.0030,.0062,.0150),vec3(.0016,.0034,.0090),vU.y); // draussen: nur Nacht
        float h=dot(c,vec3(.3,.55,.15)); for(int i=0;i<8;i++){ float a=float(i)*.7854, r=i<4?7.:14.; vec2 o=vec2(cos(a),sin(a))*r*uPx; h=max(h,.62*min(dot(texture2D(tB,w+o).rgb,vec3(.3,.55,.15)),dot(texture2D(tB,w-o).rgb,vec3(.3,.55,.15)))); } // Brauen, Wimpern und Falten liegen im hellen Gesicht und behalten ihre Farbe
        c*=mix(.30,1.,smoothstep(.05,.34,h)); // Dunkles Zimmer bleibt nur eine Ahnung, das beleuchtete Gesicht steht klar im Glas
        gl_FragColor=vec4(nacht+c*vec3(.42,.46,.52)*uK,1.); }` }); this.mat.userData = { art: 'stoff', kante: .5 }; }
  aus() { this.glas.material = this.alt; }
  // staerke: wie deutlich das Zimmer im Glas steht
  rechne(scene, cam, t, staerke = 1) { const { ma, glas, kam: k, U } = this; U.uK.value = staerke; scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); const m = glas.getWorldPosition(V(0, 0, 0)), n = V(-1, 0, 0), sp = (p) => V(2 * m.x - p.x, p.y, p.z), dr = (q) => V(-q.x, q.y, q.z), c = cam.getWorldPosition(V(0, 0, 0)); if (c.x > m.x) return;
    const o = sp(c); k.position.copy(o); k.up.copy(dr(V(0, 1, 0).transformDirection(cam.matrixWorld))); k.lookAt(o.clone().add(dr(V(0, 0, -1).transformDirection(cam.matrixWorld)))); k.near = cam.near; k.far = cam.far; k.projectionMatrix.copy(cam.projectionMatrix); k.projectionMatrixInverse.copy(cam.projectionMatrixInverse); k.updateMatrixWorld(true); k.matrixWorldInverse.copy(k.matrixWorld).invert();
    U.uM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(k.matrixWorldInverse).multiply(glas.matrixWorld);
    // Alles zwischen Spiegelkamera und Scheibe (Wand, Nacht draussen) wird weggeschnitten
    { const e = new THREE.Plane().setFromNormalAndCoplanarPoint(n, m.clone().addScaledVector(n, .003)).applyMatrix4(k.matrixWorldInverse), pl = new THREE.Vector4(e.normal.x, e.normal.y, e.normal.z, e.constant), P = k.projectionMatrix, a = P.elements, q = new THREE.Vector4((Math.sign(pl.x) + a[8]) / a[0], (Math.sign(pl.y) + a[9]) / a[5], -1, (1 + a[10]) / a[14]); pl.multiplyScalar(2 / pl.dot(q)); a[2] = pl.x; a[6] = pl.y; a[10] = pl.z + 1; a[14] = pl.w; k.projectionMatrixInverse.copy(P).invert(); }
    const c0 = ma.c, g0 = ma.g; glas.visible = false; ma.c = this.c; ma.g = this.g; ma.zeichne(scene, k, t); ma.c = c0; ma.g = g0; glas.visible = true; glas.material = this.mat; }
}
