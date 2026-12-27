// Handhaut fuer „Standort“: Knoechel, Falten ueber den Fingergelenken, Rinnen zwischen den Fingern und zarte Sehnen. Gemalt an der Ruheform, wandert also mit jeder Bewegung mit.
import { THREE } from '/maschine.js';
const GL = `
varying vec3 vHp; varying vec3 vHn; uniform vec3 uHj[32]; uniform vec3 uHb[2]; uniform vec3 uHq[2]; uniform float uHk;
float hw(vec3 p){ return fract(sin(dot(floor(p*900.),vec3(12.9,78.2,37.7)))*43758.5); }
`;
const MAL = `
{ int sd = vHp.x>0.?0:1; vec3 hb=uHb[sd], hq=uHq[sd]; float rue=dot(normalize(vHn),hb); vec3 hp=vHp; float dk=0., he=0., ro=0.; float px=max(length(fwidth(hp)),1e-6);
  if(length(hp-uHj[sd*16+4])<.16){ float best=1., zwei=1.; int bi=0; float ba=0., bl=0.; vec3 br=vec3(0.);
    for(int i=0;i<4;i++){ int k=sd*16+i*4; vec3 a=uHj[k], b=uHj[k+3], r=normalize(b-a), w=hp-a; float l=dot(w,normalize(hq-r*dot(hq,r))); float d=abs(l); if(d<best && dot(w,r)>-.075){ zwei=best; best=d; bi=i; ba=dot(w,r); bl=l; br=r; } else if(dot(w,r)>-.075) zwei=min(zwei,d); }
    int k=sd*16+bi*4; vec3 J1=uHj[k],J2=uHj[k+1],J3=uHj[k+2],J4=uHj[k+3]; float L1=length(J2-J1), L2=length(J3-J2), L3=length(J4-J3); vec3 ql=normalize(hq-br*dot(hq,br)); float sei=abs(dot(normalize(vHn),ql)); float ob=smoothstep(.15,.6,rue), wel=.0006*sin(bl*1400.+float(bi)*2.);
    // Falten quer ueber dem mittleren und dem vorderen Gelenk
    for(int m=0;m<3;m++){ float o=(float(m)-1.)*.0026; dk+=exp(-pow((ba-L1-o-bl*bl*(m==1?0.:float(m)-1.)*40.-wel)/(.00042+px*.6),2.))*smoothstep(.0062,.0030,abs(bl))*(m==1?.75:.50)*ob; }
    for(int m=0;m<2;m++) dk+=exp(-pow((ba-L1-L2-(float(m)-.5)*.0020-wel)/(.00036+px*.6),2.))*smoothstep(.0055,.0025,abs(bl))*.5*ob;
    ro+=exp(-pow(length(vec2((ba-L1)/.0075,bl/.0065)),2.))*.55*ob;
    // Knoechel: helle Kuppe, darunter eine weiche Mulde links und rechts
    float kn=length(vec2((ba-.001)/.0088,bl/.0072)); he+=exp(-kn*kn)*.55*ob; ro+=exp(-kn*kn*.8)*.50*ob; dk+=exp(-pow((kn-1.45)/.32,2.))*.34*ob*smoothstep(-.004,.004,ba+.006);
    // Rinnen zwischen den Fingern: vom Ansatz ein Stueck in den Handruecken hinein
    if(ba>L1*.34) dk+=smoothstep(.62,.97,sei)*.62*smoothstep(L1*.34,L1*.55,ba);
    { float u=(zwei-best)*.5; if(zwei<.03){ float len=smoothstep(-.020,.002,ba)*smoothstep(L1*1.15,L1*.8,ba); dk+=exp(-pow(u/(.00045+.0008*len+px*.7),2.))*len*1.0*ob; dk+=exp(-pow(u/.0036,2.))*len*.34*ob; } }
    // Sehnen
    if(ba<-.006){ float f=smoothstep(-.006,-.016,ba)*smoothstep(-.066,-.030,ba)*ob; he+=exp(-pow(bl/.0022,2.))*.35*f; dk+=exp(-pow((abs(bl)-.0048)/.0020,2.))*.18*f; }
  }
  vec3 c=diffuseColor.rgb; c=mix(c,c*vec3(1.02,.80,.76),clamp(ro*uHk,0.,1.)*.55); c=mix(c,c*vec3(.44,.30,.27),clamp(dk*uHk,0.,.90)); c*=1.+.12*clamp(he,0.,1.)*uHk; diffuseColor.rgb=c; }
`;
export function handhaut(f, KP, k = 1) { const J = [], b = [], q = []; for (const s of ['Left', 'Right']) { for (const n of ['Index', 'Middle', 'Ring', 'Pinky']) { const p = [1, 2, 3].map((i) => KP.w0[`${s}Hand${n}${i}`].clone()); J.push(...p, p[2].clone().add(p[2].clone().sub(p[1]).multiplyScalar(.95))); } b.push(KP.hand[s].N.clone().normalize().negate()); q.push(KP.hand[s].D.clone().normalize()); }
  const U = { uHj: { value: J }, uHb: { value: b }, uHq: { value: q }, uHk: { value: k } }; for (const n of f.netze) { if (n.name !== 'koerper') continue; const m = n.material, alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vHp; varying vec3 vHn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHp = position; vHn = normal;'); s.fragmentShader = GL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + MAL); }; m.customProgramCacheKey = () => 'hand' + f.nm + (key ? key() : ''); m.needsUpdate = true; } return U; }
