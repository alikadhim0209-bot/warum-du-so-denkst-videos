// Holz, das in Haut uebergeht. Alles je Bildpunkt an der Ruheform, die Maserung sitzt also fest im Gesicht.
// maskenhaut(): die Elf (Rand vor den Ohren und unterm Kinn, Harz, Risse beim Drehen). wachsholz(): Maserung waechst von der Schlaefe ueber Resis Gesicht.
import { THREE } from '/maschine.js';
const GL = `
varying vec3 vHo; uniform vec4 uHa; uniform vec3 uHhaut, uHholz; uniform float uHriss, uHfront, uHart, uHmaske; float hoGl;
float hh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float hn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
// x: Maserlinie, y: feine Fasern, z: Riss, w: Jahresring-Naehe
vec4 holzbild(vec3 p){
  vec2 q=vec2(abs(p.x)-.31,p.y); float r1=length(q*vec2(1.,1.22)), nah=smoothstep(.46,.17,r1); float n1=hn(p*vec3(1.6,.7,1.6)), n2=hn(p*vec3(3.4,1.1,3.4)+7.);
  float seit=p.x*7.5+p.z*3.*sign(p.x), F=seit+n1*3.2+n2*1.1+.9*exp(-r1*r1*9.)*sign(p.x); float R=r1*23.+n1*1.6; 
  float a=abs(fract(F)-.5)*2., b=abs(fract(R)-.5)*2., wa=fwidth(F)*2., wb=fwidth(R)*2.;
  float la=smoothstep(.74-wa,.98,a)*(.55+.45*n2)*clamp(1.6-wa,0.,1.), lb=smoothstep(.70-wb,.98,b)*clamp(1.6-wb,0.,1.);
  float fein=hn(vec3(p.x*46.+n1*9.,p.y*3.2,p.z*46.)); float k=abs(hn(vec3(p.x*5.2,p.y*1.1,p.z*5.2)+vec3(11.+uHa.x,3.,5.))-.5+.05*(hn(p*17.)-.5));
  return vec4(mix(la,lb,nah),fein,k,nah); }
`;
const VOR = `varying vec3 vHo;\n`;
const MAL = `
{ hoGl=0.; float s=uHa.z; vec3 p=vec3(vHo.x,vHo.y-uHa.y,vHo.z-uHa.w)/s; float px=max(length(vec2(length(dFdx(p)),length(dFdy(p)))),1e-5);
  vec4 h=holzbild(p); vec3 c=diffuseColor.rgb; float gr=hn(p*4.3+2.), gf=hn(p*13.+4.);
  if(uHart<.5){                                       // die Elf
    float d=min(p.z+.80, 1.12+p.y+max(0.,p.z+.1)*.10)+.20*(gr-.5)+.07*(gf-.5); d=mix(-1.,d,uHmaske); float w=smoothstep(-.012-px,.012+px,d);
    vec3 haut=c*uHhaut*(1.-.26*smoothstep(.55,.8,gf)-.10*smoothstep(.6,.9,gr)); haut=mix(haut,haut*vec3(1.10,.50,.46),exp(-pow(max(0.,-d)/.10,2.))*.75);  // wund am Rand
    { float ad=abs(hn(p*vec3(3.2,2.,3.2)+21.)-.5); haut=mix(haut,haut*vec3(.60,.62,.80),smoothstep(.030,.008,ad)*.55*smoothstep(-1.1,-.05,d)); }          // Adern laufen auf das Holz zu
    vec3 holz=c*(1.05-.46*h.x-.30*h.y*h.y); float ri=smoothstep(.030*uHriss+px*.6,.012*uHriss,h.z)*step(.01,uHriss)*smoothstep(.0,.10,d); vec3 tief=vec3(.020,.011,.007);
    holz=mix(holz,holz*1.28,smoothstep(.052*uHriss,.034*uHriss,h.z)*step(.01,uHriss)*.6); holz=mix(holz,tief,ri); hoGl+=ri*smoothstep(.55,.8,gf)*.30;
    c=mix(haut,holz,w); float naht=exp(-pow(d/(.014+px),2.)); c=mix(c,vec3(.045,.014,.010),naht*.85);
    float hz=smoothstep(.50,.60,hn(p*vec3(6.5,4.,6.5)+31.)+.16*exp(-pow(d/.05,2.))-.10)*exp(-pow((d+.02)/.055,2.)); c=mix(c,vec3(.42,.155,.022)*(.75+.6*gf),smoothstep(.25,.45,hz)); hoGl+=smoothstep(.45,.75,hz)*smoothstep(.62,.78,hn(p*vec3(21.,15.,21.)))*.34;   // Harz
    hoGl+=w*smoothstep(.80,.93,hn(p*vec3(30.,9.,30.)))*.07;
  } else if(uHart<1.5) {                              // Resi: Front waechst von der Schlaefe
    vec3 S=vec3(.66*uHhaut.x,.22,-.46); float dd=length((p-S)*vec3(1.,.82,1.))+.26*(gr-.5)+.10*(gf-.5), fa=.5-abs(hn(vec3(p.x*9.,p.y*2.,p.z*9.)+5.)-.5); dd-=fa*.18;
    float vorl=smoothstep(uHfront+.05,uHfront-.16,dd), w=smoothstep(uHfront-.20,uHfront-.42,dd); 
    vec3 li=c*(1.-.62*h.x*vorl-.20*h.y*vorl); vec3 holz=uHholz*(.62+.62*dot(c,vec3(.3,.5,.2)))*(1.06-.50*h.x-.26*h.y*h.y); float ri=smoothstep(.026*uHriss+px*.6,.010*uHriss,h.z)*step(.01,uHriss)*smoothstep(.2,.9,w);
    c=mix(li,holz,w*.93); c=mix(c,vec3(.030,.016,.010),ri); c=mix(c,c*vec3(1.05,.66,.60),exp(-pow((dd-uHfront+.10)/.07,2.))*.45*step(.02,uHfront)); hoGl+=w*smoothstep(.80,.93,hn(p*vec3(30.,9.,30.)))*.05;
  } else {                                            // Maske auf dem Tisch: frisches helles Holz
    c=uHholz*(1.06-.50*h.x-.26*h.y*h.y)*(.90+.2*gr); c=mix(c,c*vec3(.95,.72,.62),smoothstep(.12,.0,abs(length(vec2(abs(p.x)-.0,p.y+.645)*vec2(1.,2.6))-.10))*.55); hoGl+=smoothstep(.80,.93,hn(p*vec3(30.,9.,30.)))*.06;
  }
  diffuseColor.rgb=c; }
`;
const auge = (f) => { let ey = null; f.obj.updateMatrixWorld(true); f.obj.traverse((n) => { if (n.isSkinnedMesh && !ey) { const i = n.skeleton.bones.findIndex((b) => b.name === 'Auge_L'); if (i >= 0) ey = new THREE.Vector3().setFromMatrixPosition(n.skeleton.boneInverses[i].clone().invert()); } }); return ey; };
function haenge(m, U, key, vor, nach) { const alt = m.onBeforeCompile, k0 = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = VOR + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHo = position;'); s.fragmentShader = GL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + MAL).replace('#include <opaque_fragment>', 'outgoingLight += hoGl * (.12 + .8 * dot(outgoingLight, vec3(.3333)) / max(dot(diffuseColor.rgb, vec3(.3333)), .03)) * vec3(.88, .95, 1.);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key + (k0 ? k0() : ''); m.needsUpdate = true; }
const lin = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
export function maskenhaut(f, { kopf = 1, holz, haut = '#c59a80', saat = 0 }) { const ey = auge(f), a = lin(haut), b = lin(holz), U = { uHa: { value: new THREE.Vector4(saat * 7.3, ey.y, .1 * kopf, ey.z) }, uHhaut: { value: a.divide(b) }, uHholz: { value: b }, uHriss: { value: .35 }, uHfront: { value: 0 }, uHart: { value: 0 } };
  for (const n of f.netze) if (/^(kopf|koerper|wulst)/.test(n.name)) haenge(n.material, { ...U, uHmaske: { value: n.name === 'kopf' ? 1 : 0 } }, 'maskenhaut' + (n.name === 'kopf' ? 1 : 0)); return (f.holz = { riss: (k) => { U.uHriss.value = k; } }); }
export function wachsholz(f, { kopf = 1, seite = 1 }) { const ey = auge(f), U = { uHa: { value: new THREE.Vector4(0, ey.y, .1 * kopf, ey.z) }, uHhaut: { value: new THREE.Vector3(seite, 1, 1) }, uHholz: { value: lin('#c09a6c') }, uHriss: { value: 0 }, uHfront: { value: -9 }, uHart: { value: 1 }, uHmaske: { value: 1 } };
  for (const n of f.netze) if (/^(kopf|koerper)/.test(n.name)) haenge(n.material, U, 'wachsholz'); return (f.holz = { U, wachse: (k, r = 0) => { U.uHfront.value = k; U.uHriss.value = r; } }); }
export function maskenholz(m, y, z, kopf = 1) { const U = { uHa: { value: new THREE.Vector4(0, y, .1 * kopf, z) }, uHhaut: { value: new THREE.Vector3(1, 1, 1) }, uHholz: { value: lin('#d9b380') }, uHriss: { value: 0 }, uHfront: { value: 0 }, uHart: { value: 2 }, uHmaske: { value: 1 } }; haenge(m, U, 'maskenholz'); }
// Fell und Haar schwingen: Stoss (Auf und Ab des Schritts) und Wind, je Bueschel eigener Takt
export function schwinge(f, namen = /^(fell|haare)/) { const U = { uSw: { value: new THREE.Vector4(0, 0, 0, 0) } }; for (const o of f.netze) { if (!namen.test(o.name)) continue; const m = o.material, alt = m.onBeforeCompile, k0 = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'uniform vec4 uSw;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 { float a=sin(position.x*31.+position.y*9.+uSw.x*2.3), b=sin(position.z*29.-position.y*11.+uSw.x*1.9+2.), c=sin(position.x*13.+position.z*17.+position.y*23.+uSw.x*3.1); transformed += vec3(a,.35*c,b)*uSw.y + vec3(uSw.w*(.6+.4*a),0.,0.) + vec3(0.,uSw.z*(.55+.45*c),0.); }`); }; m.customProgramCacheKey = () => 'schwinge' + (k0 ? k0() : ''); m.needsUpdate = true; } f.schwung = (t, wind = .004, stoss = 0, zug = 0) => U.uSw.value.set(t, wind, stoss, zug); f.schwung(0); return f; }
