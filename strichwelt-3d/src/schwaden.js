// Weiche Rauch-, Staub- und Dampfschwaden in Bildkoordinaten (Raster 720x1280).
// Eine Schwade ist ein Schlauch von a nach b mit wachsendem Halbmesser; Rauschen zerreisst den Rand und zieht Straehnen
// laengs der Achse. Mehrere Schwaden teilen sich eine Tafel, die in fester Tiefe vor der Kamera steht (Wagen davor verdecken sie).
import * as THREE from 'three';
import { GRAD, RUECK } from './auto_suv.js';
import { stoff } from './himmel.js';

const MAX = 8;
const VS = 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const RAUSCH = `float zuf(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float rausch(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(zuf(i),zuf(i+vec2(1,0)),f.x),mix(zuf(i+vec2(0,1)),zuf(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*rausch(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s/.9375; }`;
const FS = `${RUECK}
uniform int zahl; uniform float t; uniform vec4 weg[${MAX}], form[${MAX}], art[${MAX}], farbe[${MAX}];
${RAUSCH}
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
    tafelStellen(this.m, cam, tiefe, x0, y0, x1, y1);
  }
}

// Tafel in fester Tiefe vor die Kamera stellen, Ausschnitt x0..x1, y0..y1 im Bildraster 720x1280
function tafelStellen(m, cam, tiefe, x0, y0, x1, y1) {
  x0 = Math.max(0, x0);
  y0 = Math.max(0, y0);
  x1 = Math.min(720, x1);
  y1 = Math.min(1280, y1);
  m.visible = x1 > x0 && y1 > y0;
  if (!m.visible) return;
  const k = (Math.tan((cam.fov * Math.PI) / 360) * tiefe) / 640;
  m.matrix
    .makeScale((x1 - x0) * k, (y1 - y0) * k, 1)
    .setPosition(((x0 + x1) / 2 - 360) * k, (640 - (y0 + y1) / 2) * k, -tiefe)
    .premultiply(cam.matrixWorld);
  m.matrixWorldNeedsUpdate = true;
}

// Dampfsaeule: aufrechtes Band mit weichen Seiten, oben sacht auslaufend, bis zum Fuss gleichmaessig dicht
export function dampfsaeule({ farbe, ordnung }) {
  const u = {
      t: { value: 0 },
      farbe: { value: new THREE.Color(farbe).convertLinearToSRGB() },
      ort: { value: new THREE.Vector4() },
      form: { value: new THREE.Vector4() },
      dichte: { value: new THREE.Vector2() },
    },
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: `${RUECK}
uniform float t; uniform vec3 farbe; uniform vec4 ort, form; uniform vec2 dichte; ${RAUSCH}
void main(){
  vec2 p=vec2(gl_FragCoord.x/bild.x*720., (1.-gl_FragCoord.y/bild.y)*1280.);
  float n=fbm(vec2(p.x/46.,p.y/90.+t*.6))-.5, x=abs(p.x-ort.x-form.w*(p.y-380.))+n*form.x*.5, y=p.y+n*form.y*.5;
  float a=(1.-smoothstep(ort.y-form.x*.5,ort.y+form.x*.5,x))*smoothstep(ort.z-form.y*.5,ort.z+form.y*.5,y);
  a*=mix(dichte.x,dichte.y,smoothstep(ort.z+form.y*.5,ort.w,p.y))*(1.+n*.3);
  if(a<.004) discard; gl_FragColor=vec4(rueck(farbe),a); }`,
        uniforms: { ...GRAD, ...u },
        transparent: true,
        depthWrite: false,
      }),
    );
  Object.assign(m, { renderOrder: ordnung, frustumCulled: false, matrixAutoUpdate: false, visible: false });
  m.userData.kind = 'noink';
  m.onBeforeRender = (r) => r.getDrawingBufferSize(GRAD.bild.value);
  // [Mitte, halbe Breite, Rand, Oberkante, Auslauf oben, Fuss, Dichte oben, Dichte unten, Neigung]
  m.userData.zeige = (cam, tiefe, t, [x, b, rand, oben, lauf, fuss, d0, d1, neig]) => {
    u.t.value = t;
    u.ort.value.set(x, b, oben, fuss);
    u.form.value.set(rand, lauf, 0, neig);
    u.dichte.value.set(d0, d1);
    const q = b + rand + Math.abs(neig) * 200;
    if (Math.max(d0, d1) > 0.004) tafelStellen(m, cam, tiefe, x - q, oben - lauf, x + q, 620);
    else m.visible = false;
  };
  return m;
}

// Verwehter Staub flach auf der Fahrbahn einer Kulisse (himmel.js). Seine Dichte steht als grobes Feld an den Stellen X
// (laengs) und Z (quer), Werte in Prozent. Baeusche fransen den Rand aus und lockern die Flaeche auf.
export function bodenstaub(kulisse, { X, Z, farbe = 0xecebe9, ordnung }) {
  const B = X.length,
    H = Z.length,
    daten = new Uint8Array(B * H),
    feld = new THREE.DataTexture(daten, B, H, THREE.RedFormat, THREE.UnsignedByteType);
  feld.minFilter = feld.magFilter = THREE.LinearFilter;
  feld.unpackAlignment = 1;
  const uniforms = { feld: { value: feld }, zeit: { value: 0 }, franse: { value: 1 }, nah: { value: 1 } },
    liste = (a) => a.map((v) => v.toFixed(2)).join(','),
    x0 = X[B - 1] - 48,
    z = [Z[0] - 0.5, 0.6];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, z[1], -4, 0, z[1], -4, 0, z[0], x0, 0, z[0]], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = kulisse.dazu(
    g,
    stoff({
      farbe,
      auge: kulisse.auge,
      uniforms,
      kopf: `uniform sampler2D feld; uniform float zeit, franse, nah; const float dx[${B}]=float[${B}](${liste(X)}); const float dz[${H}]=float[${H}](${liste(Z)});
      float stelleX(float v){ for(int i=0;i<${B - 1};i++) if(v>dx[i+1]) return float(i)+clamp((dx[i]-v)/(dx[i]-dx[i+1]),0.,1.); return ${(B - 1).toFixed(1)}; }
      float stelleZ(float v){ for(int i=0;i<${H - 1};i++) if(v<dz[i+1]) return float(i)+clamp((v-dz[i])/(dz[i+1]-dz[i]),0.,1.); return ${(H - 1).toFixed(1)}; }`,
      misch: `float weit=max(auge.x-w.x,1.); vec2 p=vec2(w.z-auge.z,auge.y)*1150./weit+vec2(zeit*14.,0.);
      float n=rausch(p*vec2(.021,.045)), k=rausch(p*vec2(.055,.1)+7.), f=rausch(p*vec2(.13,.2)+3.);
      vec2 q=w.xz+vec2(0.,-.1+((n-.5)*.75+(k-.5)*.45+(f-.5)*.2)*franse);
      float a=texture2D(feld,(vec2(stelleX(q.x),stelleZ(q.y))+.5)/vec2(${B}.,${H}.)).r;
      a*=smoothstep(${(z[1] + 0.05).toFixed(2)},${(Z[H - 1] - 0.4).toFixed(2)},q.y)*mix(1.,nah,smoothstep(-8.6,-6.2,w.x))*(1.-.6*smoothstep(-6.,-4.2,w.x));
      c.a=clamp(a+((n-.5)*.34+(k-.5)*.24+(f-.5)*.1)*a*smoothstep(0.,.35,a)*(1.15-a)*franse,0.,.98); if(c.a<.004) discard;`,
    }),
    ordnung,
  );
  // K: [Zeit, Werte...] zeilenweise je Z; nah: Anteil des Staubs dicht vor der Kamera
  m.userData.zeige = (K, t, franse = 1, nah = 1) => {
    let i = 0;
    while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const u = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0])));
    for (let j = 0; j < daten.length; j++) daten[j] = 2.55 * (K[i][j + 1] * (1 - u) + K[i + 1][j + 1] * u);
    feld.needsUpdate = true;
    uniforms.zeit.value = t;
    uniforms.franse.value = franse;
    uniforms.nah.value = nah;
  };
  return m;
}
