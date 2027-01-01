// Weiche Rauch-, Staub- und Dampfschwaden in Bildkoordinaten (Raster 720x1280).
// Eine Schwade ist ein Schlauch von a nach b mit wachsendem Halbmesser; Rauschen zerreisst den Rand und zieht Straehnen
// laengs der Achse. Mehrere Schwaden teilen sich eine Tafel, die in fester Tiefe vor der Kamera steht (Wagen davor verdecken sie).
import * as THREE from 'three';
import { GRAD, RUECK } from './auto_suv.js';

const MAX = 8;
const VS = 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FS = `${RUECK}
uniform int zahl; uniform float t; uniform vec4 weg[${MAX}], form[${MAX}], art[${MAX}], farbe[${MAX}];
float zuf(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float rausch(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(zuf(i),zuf(i+vec2(1,0)),f.x),mix(zuf(i+vec2(0,1)),zuf(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*rausch(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s/.9375; }
void main(){
  vec2 p=vec2(gl_FragCoord.x/bild.x*720., (1.-gl_FragCoord.y/bild.y)*1280.); vec3 c=vec3(0.); float A=0.;
  for(int i=0;i<${MAX};i++){ if(i>=zahl) break;
    vec4 w=weg[i], f=form[i], o=art[i]; vec2 e=w.zw-w.xy; float L=length(e); vec2 ax=L>.5?e/L:vec2(1.,0.), q=p-w.xy;
    vec2 s=vec2(dot(q,ax),dot(q,vec2(-ax.y,ax.x))); float h=clamp(s.x/max(L,.5),0.,1.), R=mix(f.x,f.y,h);
    vec2 r=vec2(s.x-h*L,s.y); if(dot(r,r)>R*R*2.6) continue;
    vec2 g=(s-vec2(o.y*t,0.))/o.x*vec2(o.z,1.)+float(i)*13.7;
    float n=fbm(g), m=fbm(g*2.3+vec2(n*2.2,-t*.5));
    float d=length(r)/R+((n-.5)*1.1+(m-.5)*.7)*f.w, a=1.-smoothstep(o.w,1.,d);
    a*=f.z*mix(1.,smoothstep(.22,.72,n*.45+m*.55),min(1.,f.w)*farbe[i].a);
    c=mix(c,farbe[i].rgb,a/max(1e-4,1.-(1.-a)*(1.-A))); A=1.-(1.-A)*(1.-a); }
  if(A<.004) discard; gl_FragColor=vec4(rueck(c),A); }`;

export class Schwaden {
  constructor(ordnung = 6) {
    const v = () => Array.from({ length: MAX }, () => new THREE.Vector4());
    this.u = { zahl: { value: 0 }, t: { value: 0 }, weg: { value: v() }, form: { value: v() }, art: { value: v() }, farbe: { value: v() } };
    this.m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        uniforms: { ...GRAD, ...this.u },
        transparent: true,
        depthWrite: false,
      }),
    );
    Object.assign(this.m, { renderOrder: ordnung, frustumCulled: false, matrixAutoUpdate: false, visible: false });
    this.m.userData.kind = 'noink';
    this.m.onBeforeRender = (r) => r.getDrawingBufferSize(GRAD.bild.value);
  }
  weg() {
    this.m.visible = false;
  }
  // liste: [{a:[x,y,r], b:[x,y,r], k:Deckung, riss:0..1, mass:Koernung in Punkten, zug:Drift, lang:Streckung, kern:0..1, straehnen:0..1, farbe:'#rrggbb'}]
  zeige(cam, tiefe, t, liste) {
    const L = liste.filter((s) => s.k > 0.004).slice(0, MAX),
      u = this.u;
    this.m.visible = L.length > 0;
    if (!L.length) return;
    u.zahl.value = L.length;
    u.t.value = t;
    let x0 = 720,
      x1 = 0,
      y0 = 1280,
      y1 = 0;
    L.forEach((s, i) => {
      const a = s.a,
        b = s.b ?? a;
      u.weg.value[i].set(a[0], a[1], b[0], b[1]);
      u.form.value[i].set(a[2], b[2], s.k, s.riss ?? 0.6);
      u.art.value[i].set(s.mass ?? 40, s.zug ?? 0, s.lang ?? 0.45, s.kern ?? 0.35);
      const f = parseInt((s.farbe ?? '#e2e2e0').slice(1), 16);
      u.farbe.value[i].set((f >> 16) / 255, ((f >> 8) & 255) / 255, (f & 255) / 255, s.straehnen ?? 0.6);
      for (const [x, y, r] of [a, b]) {
        const q = r * 1.6;
        x0 = Math.min(x0, x - q);
        x1 = Math.max(x1, x + q);
        y0 = Math.min(y0, y - q);
        y1 = Math.max(y1, y + q);
      }
    });
    x0 = Math.max(0, x0);
    y0 = Math.max(0, y0);
    x1 = Math.min(720, x1);
    y1 = Math.min(1280, y1);
    if (x1 <= x0 || y1 <= y0) {
      this.m.visible = false;
      return;
    }
    const m = (Math.tan((cam.fov * Math.PI) / 360) * tiefe) / 640;
    this.m.matrix
      .makeScale((x1 - x0) * m, (y1 - y0) * m, 1)
      .setPosition(((x0 + x1) / 2 - 360) * m, (640 - (y0 + y1) / 2) * m, -tiefe)
      .premultiply(cam.matrixWorld);
    this.m.matrixWorldNeedsUpdate = true;
  }
}
