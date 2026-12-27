// Sturmmeer, Himmel, Regen und Gischt fuer "Das erste Essen bei ihrer Familie". Alles eine Funktion der Zeit.
import { THREE } from '/maschine.js'; import { zufall } from '/bausteine.js';
const { sin, cos, PI, min, max, abs, floor, hypot } = Math, V3 = THREE.Vector3;
// dieselben Wellen in JS und im Shader: [Richtung x, z, Wellenlaenge, Hoehe, Tempo]
export const WELLEN = [[.35, -.94, 17, .34, 1.0], [-.55, -.83, 9.5, .19, 1.15], [.86, -.5, 6.1, .11, 1.3], [-.95, .3, 3.7, .055, 1.5]];
export const welle = (x, z, t, k = 1) => { let h = 0; for (const [a, b, l, A, s] of WELLEN) { const w = 2 * PI / l, p = (x * a + z * b) * w - t * s * Math.sqrt(9.8 * w) * .8; h += A * (1 - 2 * abs(sin(p / 2)) + .27); } return h * k; };
const GLW = WELLEN.map(([a, b, l, A, s]) => `h+=wl(p,vec2(${a.toFixed(3)},${b.toFixed(3)}),${(2 * PI / l).toFixed(4)},${A.toFixed(3)},${(s * Math.sqrt(9.8 * 2 * PI / l) * .8).toFixed(4)});`).join('');
const RAUSCH = `float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return nn(p)*.5+nn(p*2.07+3.1)*.27+nn(p*4.3+7.7)*.15+nn(p*8.7)*.08; }`;
export class Meer {
  constructor(s, U0) { const n = 170, P = [], I = []; // Netz: dicht in der Mitte, weit aussen grob
    const f = (u) => Math.sign(u) * (abs(u) * 26 + Math.pow(abs(u), 5) * 330); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { P.push(f(i / n * 2 - 1), 0, f(j / n * 2 - 1)); if (i < n && j < n) { const a = i * (n + 1) + j; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I);
    this.U = { ...U0, uH: { value: 1 }, uTief: { value: new THREE.Color('#0b1c26') }, uFlach: { value: new THREE.Color('#1f4a55') }, uSchaum: { value: new THREE.Color('#b9cdd3') }, uL: { value: [...Array(4)].map(() => new THREE.Vector4(0, -99, 0, 0)) }, uLF: { value: [...Array(4)].map(() => new THREE.Color('#ffc677')) }, uDeck: { value: 1 }, uKeg: { value: new THREE.Vector4(0, 0, 0, 0) }, uKR: { value: new THREE.Vector2(0, 1) }, uSaum: { value: 1 }, uMN: { value: 0 }, uMP: { value: [...Array(7)].map(() => new THREE.Vector3()) }, uMF: { value: [...Array(7)].map(() => new THREE.Color()) } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, side: THREE.DoubleSide, vertexShader: `uniform float uT,uH; varying vec3 vW; varying float vH;
      float wl(vec2 p,vec2 d,float w,float A,float s){ float q=dot(p,d)*w-uT*s; return A*(1.-2.*abs(sin(q*.5))+.27); } float hoch(vec2 p){ float h=0.; ${GLW} return h; }
      void main(){ vec4 w=modelMatrix*vec4(position,1.); float h=hoch(w.xz)*uH; w.y+=h; vH=h; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform float uT,uH,uBl,uDeck,uSaum,uNeb; uniform vec3 uTief,uFlach,uSchaum,uHor,uNF; uniform vec4 uL[4]; uniform vec3 uLF[4]; uniform vec4 uKeg; uniform vec2 uKR; uniform int uMN; uniform vec3 uMP[7]; uniform vec3 uMF[7]; varying vec3 vW; varying float vH; ${RAUSCH}
      float wl(vec2 p,vec2 d,float w,float A,float s){ float q=dot(p,d)*w-uT*s; return A*(1.-2.*abs(sin(q*.5))+.27); } float hoch(vec2 p){ float h=0.; ${GLW} return h; }
      void main(){ vec2 p=vW.xz; float d=length(cameraPosition-vW), e=.05+d*.006; float r=smoothstep(140.,10.,d);
        float h0=hoch(p), hx=hoch(p+vec2(e,0.)), hz=hoch(p+vec2(0.,e)); vec2 kl=vec2(fb(p*1.7+vec2(uT*.7,-uT*.5))-fb(p*1.7+vec2(.12,0.)+vec2(uT*.7,-uT*.5)),fb(p*1.7+vec2(uT*.7,-uT*.5))-fb(p*1.7+vec2(0.,.12)+vec2(uT*.7,-uT*.5)))*2.2*r;
        vec3 n=normalize(vec3((h0-hx)/e*uH+kl.x,1.,(h0-hz)/e*uH+kl.y)), v=normalize(cameraPosition-vW); float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
        float hoehe=clamp((vH/uH+.55)/1.1,0.,1.); vec3 c=mix(uTief,uFlach,hoehe*hoehe); vec3 ref=reflect(-v,n); vec3 him=mix(uHor,uHor*.45,clamp(ref.y*1.6,0.,1.)); c=mix(c,him,clamp(fr*1.25,0.,.85));
        c+=vec3(.75,.85,1.)*uBl*(.10+.9*fr+.25*pow(max(dot(n,normalize(vec3(-.4,.6,-.7))),0.),14.));
        // Lichter spiegeln sich als zerrissene Streifen
        for(int i=0;i<4;i++){ if(uL[i].w<=0.) continue; vec3 l=normalize(uL[i].xyz-vW), hv=normalize(l+v); float s=pow(max(dot(normalize(vec3(n.x*1.3,1.,n.z*1.3)),hv),0.),420.)*smoothstep(75.,12.,length(uL[i].xz-vW.xz)); c+=uLF[i]*s*uL[i].w*.55; }
        // Scheinwerferkegel auf dem Wasser
        if(uKeg.w>0.){ vec2 q=p-uKeg.xy; vec2 dr=normalize(uKR); float a=dot(q,dr), b=abs(dot(q,vec2(-dr.y,dr.x))); float k=smoothstep(.5,3.,a)*smoothstep(46.,8.,a)*(1.-smoothstep(.16*a+.6,.34*a+1.3,b)); c+=vec3(1.,.90,.68)*k*uKeg.w*(.16+.55*hoehe+.9*pow(max(n.y,0.),2.)*.12); }
        // die Maenner spiegeln sich: rote Hausschuhe unten, Hose, Hemd, blasses Gesicht
        for(int i=0;i<7;i++){ if(i>=uMN) break; vec2 q=uMP[i].xy-p, w=normalize(ref.xz); float s=dot(q,w), l=abs(dot(q,vec2(-w.y,w.x))), y=s*max(ref.y,.02)/length(ref.xz)+.24, R=length(q);
          if(s>0.&&s<9.){ float b=y<.85?.13:y<1.45?.20:.09; float k=smoothstep(b+.13,b-.07,l)*smoothstep(1.85,1.60,y)*mix(.62,.34,smoothstep(0.,4.,s)); vec3 f=y<.85?vec3(.05,.06,.09):y<1.45?uMF[i]*.42:vec3(.40,.46,.47); c=mix(c,f*(.35+uKeg.w*.45+uBl),k); }
          vec2 zu=normalize(cameraPosition.xz-uMP[i].xy), qr=p-uMP[i].xy-zu*.10; qr+=.05*vec2(nn(p*7.+uT*1.3)-.5,nn(p*7.-uT*1.1)-.5); float ro=smoothstep(1.,.15,length(qr/vec2(.20,.17))); c=mix(c,vec3(.42,.03,.03)*(.5+uKeg.w*.8+uBl),ro*.62);
          float rw=sin(R*26.-uT*5.5+float(i)*1.7+1.5*nn(p*2.5))*exp(-R*2.1)*smoothstep(.10,.22,R); c+=vec3(.42,.52,.58)*(.35+uKeg.w*.7+uBl)*max(rw,0.)*.75; c*=1.+.45*min(rw,0.);
          float an=atan(p.y-uMP[i].y,p.x-uMP[i].x); float sa=smoothstep(.055,.0,abs(R-.155-.03*nn(vec2(an*2.5,uT*1.2))))*nn(vec2(an*5.,uT*2.+float(i))); c=mix(c,uSchaum*(.45+uKeg.w*.5+uBl),sa*.75); }
        // Schaum: Kaemme, Streifen, Saum an Damm und Insel
        float k=smoothstep(.62,.98,hoehe+.30*(fb(p*.9+vec2(uT*.25,uT*.1))-.5)); float st=smoothstep(.60,.74,fb(p*vec2(.55,1.3)+vec2(uT*.2,0.)))*.35*r; float sm=k*(.45+.55*nn(p*5.+uT*.6))+st; c=mix(c,uSchaum*(.55+.9*uBl)+uKeg.w*.0,clamp(sm,0.,.85)*mix(.45,1.,r));
        float nb=1.-exp(-d*uNeb); c=mix(c,uNF+vec3(.5,.6,.8)*uBl*.35,nb); gl_FragColor=vec4(c,uDeck); }` });
    this.m.userData = { art: 'glas', kante: 0 };
    // Deckel nur fuer den Tuschedurchgang: gleiche Wellen in JS, sonst zeichnet die Tusche Beine nach, die unter Wasser sind
    const dm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); dm.userData = { art: 'stoff', kante: 0 }; const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dg.setAttribute('normal', g.getAttribute('normal')); dg.setIndex(I.flatMap((_, i) => (i % 3 ? [] : [I[i], I[i + 2], I[i + 1], I[i], I[i + 1], I[i + 2]]))); this.deckel = new THREE.Mesh(dg, dm); this.deckel.frustumCulled = false; this.o = new THREE.Mesh(g, this.m); s.add(this.deckel); this.o.frustumCulled = false; this.o.receiveShadow = false; this.o.renderOrder = 3; s.add(this.o); }
  zeit(t, mitte, y, k) { this.U.uH.value = k; this.o.position.set(Math.round(mitte.x), y, Math.round(mitte.z)); this.deckel.position.copy(this.o.position); const P = this.deckel.geometry.attributes.position, a = P.array, X = this.o.position.x, Z = this.o.position.z; for (let i = 0; i < a.length; i += 3) a[i + 1] = welle(a[i] + X, a[i + 2] + Z, t, k); P.needsUpdate = true; }
}
// Himmel: ziehende Sturmwolken, unten ein letzter heller Streifen
export class Himmel {
  constructor(s, U0) { this.U = { ...U0, uOb: { value: new THREE.Color('#141c2b') }, uMi: { value: new THREE.Color('#33455c') }, uWo: { value: new THREE.Color('#0c121c') }, uRand: { value: new THREE.Color('#c07a4a') }, uRd: { value: .9 }, uRi: { value: new THREE.Vector3(-.3, 0, -1).normalize() }, uBR: { value: new THREE.Vector3(.2, .4, -1).normalize() } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 uOb,uMi,uWo,uRand,uRi,uBR,uHor; uniform float uT,uRd,uBl; varying vec3 vD; ${RAUSCH}
      void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec2 q=d.xz/(y+.16); float w=fb(q*.75+vec2(uT*.030,uT*.018)), w2=fb(q*1.9+vec2(uT*.055,0.)+w*1.6); float wo=smoothstep(.34,.66,w*.62+w2*.45);
        vec3 c=mix(uMi,uOb,smoothstep(0.,.55,y)); c=mix(c,uWo,wo*.88); c+=uMi*.55*smoothstep(.10,.0,abs(w*.62+w2*.45-.40))*(.4+.6*y); float s=pow(max(dot(normalize(vec3(d.x,0.,d.z)),uRi),0.),3.); c=mix(c,uRand,uRd*s*smoothstep(.20,.0,y)*(1.-.45*wo)); c=mix(uHor,c,smoothstep(0.,.10,y));
        float bz=pow(max(dot(d,uBR),0.),5.); c+=vec3(.62,.72,1.)*uBl*(.18+1.1*bz)*(.35+.9*(1.-wo*.6)); gl_FragColor=vec4(c,1.); }` });
    this.m.userData = { art: 'licht', kante: 0 }; this.o = new THREE.Mesh(new THREE.SphereGeometry(420, 40, 24), this.m); this.o.frustumCulled = false; this.o.renderOrder = -5; s.add(this.o); }
}
// Regen: Faeden in einem Kasten, der mit der Kamera geht. wind = Schraeglage
export class Regen {
  constructor(s, n = 1500, B = [15, 11, 15]) { this.B = B; const g = new THREE.InstancedBufferGeometry(), r = zufall(9); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('z', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.U = { uT: { value: 0 }, uB: { value: new V3(...B) }, uM: { value: new V3() }, uW: { value: new V3(2.2, -11, 1.2) }, uD: { value: .30 }, uF: { value: new THREE.Color('#bcd2ea') }, uN: { value: 1.5 } };
    this.m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 z; uniform float uT,uN; uniform vec3 uB,uM,uW; varying float vA; void main(){ float k=.8+.4*z.w; vec3 b=z.xyz*uB+uW*uT*k; vec3 p=mod(b-uM+uB*.5,uB)-uB*.5+uM; vec3 l=normalize(uW)*(.24+.22*z.w); vec4 a=viewMatrix*vec4(p,1.), e=viewMatrix*vec4(p-l,1.); vec2 q=normalize(vec2(e.y-a.y,a.x-e.x)+1e-5); vec4 c=mix(a,e,position.y); c.xy+=q*position.x*max(.0045,.0011*-c.z); vA=smoothstep(uN,uN+1.,-c.z)*smoothstep(9.,4.,-c.z)*(1.-position.y*.8); gl_Position=projectionMatrix*c; }`, fragmentShader: 'uniform vec3 uF; uniform float uD; varying float vA; void main(){ gl_FragColor=vec4(uF,vA*uD); }' });
    this.m.userData = { art: 'glas', kante: 0 }; this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 20; s.add(this.o); }
  zeit(t, kam) { this.U.uT.value = t; const d = new V3(0, 0, -1).applyQuaternion(kam.quaternion); this.U.uM.value.copy(kam.position).addScaledVector(d, 4.5); }
}
// Gischt: Wolken von Tropfen an festen Orten; [x, z, Takt, Versatz, Kraft]
export class Gischt {
  constructor(s, orte, n = 70) { this.orte = orte; this.n = n; const r = zufall(5); this.h = [...Array(orte.length * n)].map(() => [r(), r(), r(), r()]); this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#c3d5de', transparent: true, opacity: .72 }), orte.length * n); this.m.material.userData = { art: 'glas', kante: 0 }; this.m.frustumCulled = false; this.m.renderOrder = 6; s.add(this.m); this.d = new THREE.Object3D(); }
  zeit(t, y, k = 1, hell = 1) { const D = this.d; this.m.visible = k > 0; if (!k) return; this.m.material.color.set('#c3d5de').multiplyScalar(hell); this.orte.forEach(([x, z, T, v0, kr], i) => { const u = ((t + v0) % T + T) % T; for (let j = 0; j < this.n; j++) { const q = this.h[i * this.n + j], e = u - q[3] * .22, L = 1.1; if (e < 0 || e > L) { D.position.set(0, -99, 0); D.scale.setScalar(.001); } else { const w = q[0] * 6.283, vh = (.3 + 1.5 * q[1]) * kr, vy = (2 + 3.4 * q[2]) * kr; D.position.set(x + cos(w) * vh * e + 1.6 * e * e, y + vy * e - 4.9 * e * e, z + sin(w) * vh * e); D.scale.setScalar((.02 + .05 * q[1] * q[3]) * kr * (1 - e / L * .7) * k); } D.updateMatrix(); this.m.setMatrixAt(i * this.n + j, D.matrix); } }); this.m.instanceMatrix.needsUpdate = true; }
}
