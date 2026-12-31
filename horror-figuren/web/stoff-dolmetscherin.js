// Eigene Haut, eigener Strick und Cord fuer den Beisitzer: hartes Licht aus EINER Richtung, der Rest bleibt dunkel. Die Ohrabdruecke entstehen nur durch Licht und Schatten.
// licht({ von:[x,y,z] Welt, kraft, farbe, nah (Entfernung mit voller Kraft), amb, rand:{ von, kraft, farbe } })
import * as M from '/maschine.js'; const { THREE } = M;
const V3 = THREE.Vector3, C3 = THREE.Color; const U = { uLp: { value: new V3(1, 2, 1) }, uLc: { value: new C3('#fff') }, uLn: { value: 1 }, uAm: { value: new C3('#223') }, uRp: { value: new V3(-1, 2, -1) }, uRc: { value: new C3('#000') } };
export const licht = (o = {}) => { U.uLp.value.set(...(o.von || [1, 2.2, 1])); U.uLc.value.set(o.farbe || '#f4efe2').multiplyScalar(o.kraft ?? 1); U.uLn.value = o.nah ?? 1; U.uAm.value.set(o.ambF || '#7f96a8').multiplyScalar(o.amb ?? .05); const r = o.rand || {}; U.uRp.value.set(...(r.von || [-1, 2, -1])); U.uRc.value.set(r.farbe || '#9cc0e8').multiplyScalar(r.kraft ?? 0); };
const GL = `uniform vec3 uLp,uLc,uAm,uRp,uRc; uniform float uLn; varying vec3 vPo;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float no(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float grat(float n,float b){ return 1.-smoothstep(0.,b,abs(n-.5)); }
float ader(vec3 p){ vec3 q=p+.006*vec3(no(p*60.),no(p*60.+9.),no(p*60.+17.)); return grat(no(q*30.+3.),.045)*smoothstep(.42,.62,no(p*13.+5.)); }
`;
const HOEHE = {
  haut: `float hoe(vec3 p, vec2 u, float fw){ float a=1.-smoothstep(.0006,.0030,fw), b=1.-smoothstep(.0003,.0012,fw); float h=.0016*no(p*48.)+.0009*ader(p);
    h-=.00042*a*grat(no(p*vec3(38.,120.,38.)+2.*no(p*30.)),.22)*smoothstep(.35,.65,no(p*17.+31.)); h-=.00009*b*grat(no(p*310.),.30); h-=.00009*b*grat(no(p*vec3(240.,520.,240.)),.30);
    #ifdef KOPF
      vec2 e=texture2D(uOhr,u).rg; h+=uOk*e.r; vec2 m=vec2(p.x,p.y-uMa.w); float w=atan(m.y,m.x), r=length(m*vec2(1.,1.35)); h-=.0008*a*pow(.5+.5*sin(w*26.+4.*no(p*60.)),4.)*smoothstep(.030,.040,r)*(1.-smoothstep(.046,.066,r)); h-=.0006*a*grat(fract(p.y*62.+.8*no(p*vec3(22.,8.,22.))),.28)*smoothstep(.045,.075,p.y)*(.4+.6*no(p*26.));
    #endif
    #ifdef HALS
      h+=.0012*sin(p.y*150.+3.*no(p*40.))*a;
    #endif
    return h; }`,
  stoff: `float hoe(vec3 p, vec2 u, float fw){ float a=1.-smoothstep(.0012,.0055,fw); float hose=smoothstep(.54,.60,vColor.g/max(vColor.r,.001)); float s=atan(p.x,p.z+.02)*.17; float k=s/.0125, r=p.y/.0095; float z=abs(fract(k)-.5)*2.; float st=pow(1.-z,.6)*(.55+.45*sin(6.2832*(r+z*.55))); float ci=.5+.5*sin((p.x-p.z)*6.2832/.0062);
    return a*mix(.0030*st, .0011*ci, hose)+.006*no(p*vec3(16.,9.,16.))+.0022*no(p*55.)+.0008*a*no(p*260.); }`,
  zahn: `float hoe(vec3 p, vec2 u, float fw){ return .0003*no(p*vec3(900.,160.,900.))+.0004*no(p*380.); }`,
};
const FARBE = {
  haut: `{ float n=no(vPo*36.), n2=no(vPo*120.+7.); al=mix(al,al*vec3(.80,.80,.86),smoothstep(.45,.75,n)*.55); al=mix(al,al*vec3(1.06,.84,.72),smoothstep(.55,.80,no(vPo*22.+40.))*.45); al*=.90+.16*n2; al=mix(al,vec3(.15,.20,.27),.50*ader(vPo)); al=mix(al,vec3(.20,.12,.07),.35*smoothstep(.745,.82,no(vPo*95.+70.))*smoothstep(.5,.7,no(vPo*14.+90.))); }`,
  stoff: `{ al*=.72+.50*no(vPo*70.); }`,
  zahn: `{ float n=no(vPo*vec3(700.,90.,700.)); al*=.72+.36*n; al=mix(al,vec3(.17,.10,.045),.45*smoothstep(.50,.80,no(vPo*170.))); }`,
};
export function eigen(o = {}) { const art = o.art || 'haut', m = M.mat('#ffffff', { kante: o.kante ?? .5 }); m.vertexColors = true; m.side = THREE.DoubleSide; const def = (o.def || []).map((d) => `#define ${d}\n`).join('');
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, o.uni || {}); s.vertexShader = def + 'varying vec3 vPo;\n#ifdef HALS\nattribute vec3 aP;\n#endif\n#ifdef KOPF\nattribute vec2 aU; varying vec2 vU;\n#endif\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n #ifdef HALS\n vPo=aP;\n #else\n vPo=position;\n #endif\n #ifdef KOPF\n vU=aU;\n #endif`);
    let f = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 al=diffuseColor.rgb; ${FARBE[art]}
      vec3 P=-vViewPosition, sx=dFdx(P), sy=dFdy(P); vec3 px=dFdx(vPo), py=dFdy(vPo); float fw=max(length(px),length(py));
      #ifdef KOPF
        vec2 u=vU, ux=dFdx(vU), uy=dFdy(vU);
      #else
        vec2 u=vec2(0.),ux=u,uy=u;
      #endif
      float h0=hoe(vPo,u,fw), dx=hoe(vPo+px,u+ux,fw)-h0, dy=hoe(vPo+py,u+uy,fw)-h0; vec3 N=normalize(normal), N0=N, r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1)*faceDirection; N=normalize(abs(det)*N-sign(det)*(dx*r1+dy*r2)+1e-12*N0);
      vec3 Lv=(viewMatrix*vec4(uLp,1.)).xyz-P; float ld=length(Lv); vec3 L=Lv/ld, Vv=normalize(-P); float nl=dot(N,L), sch=1., hoehle=1.;
      #ifdef KOPF
        hoehle=1.-.62*uOk*texture2D(uOhr,u).g; { vec3 T=L-N0*dot(N0,L); float a=dot(sx,sx),b=dot(sx,sy),c=dot(sy,sy),d=dot(T,sx),e=dot(T,sy),q=a*c-b*b; if(q>1e-18){ vec2 uv=((d*c-e*b)*ux+(e*a-d*b)*uy)/q; float ta=max(dot(N0,L),.02), hh=uOk*texture2D(uOhr,u).r; for(int i=1;i<=9;i++){ float w=.0011*float(i); sch=min(sch,1.-smoothstep(0.,.0009,uOk*texture2D(uOhr,u+uv*w).r-hh-w*ta)); } } }
      #endif
      float ab=pow(min(1.,uLn/ld),1.6), key=pow(smoothstep(-.06,1.02,nl),.85)*smoothstep(-.10,.20,dot(N0,L))*mix(.12,1.,sch); ${art === 'stoff' ? 'key*=mix(1.,.30,smoothstep(.54,.60,vColor.g/max(vColor.r,.001)));' : ''} float saum=exp(-pow((nl-.10)/.16,2.))*step(-.2,dot(N0,L));
      ${o.def?.includes('KOPF') ? 'if(!gl_FrontFacing) al*=0.;' : ''} vec3 li=uLc*ab*key*hoehle; ${art === 'haut' ? 'li+=uLc*ab*saum*vec3(.045,.016,.010)*hoehle; float sp=pow(max(dot(N,normalize(L+Vv)),0.),22.)*key; ' : 'float sp=0.;'}
      vec3 Rv=normalize((viewMatrix*vec4(uRp,1.)).xyz-P); float ra=pow(1.-max(dot(N,Vv),0.),2.4)*smoothstep(0.,.5,dot(N,Rv)); li+=uRc*ra; li+=uAm*(.55+.45*N.y)*hoehle;
      outgoingLight=al*li+uLc*ab*sp*.035; }\n#include <opaque_fragment>`);
    s.fragmentShader = def + GL + (o.def?.includes('KOPF') ? 'uniform sampler2D uOhr; uniform float uOk; uniform vec4 uMa; varying vec2 vU;\n' : '') + (f.includes('varying vec3 vColor') ? '' : '') + f.replace('void main() {', HOEHE[art] + '\nvoid main() {'); if (o.def?.includes('KOPF')) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (vPo.z > 0.) { float kx=abs(vPo.x)/uMa.x, y=vPo.y-uMa.w+.0085*kx*kx, h=y>0.?uMa.y:uMa.z; if (pow(kx,2.6)+pow(abs(y)/h,2.2)<1.) discard; }'); };
  m.customProgramCacheKey = () => 'eigen' + art + def; return m; }
