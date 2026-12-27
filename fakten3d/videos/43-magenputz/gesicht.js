// Gesicht und Anhalten: eigener Ausdruck „ertappt“, Röte über das ganze Gesicht, Augen getrennt vom Kopf, Stehenbleiben ohne Sprung
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {registriereAusdruck} from 'mimik';
const sin=Math.sin,PI=Math.PI;
// Schreck mit fest geschlossenem Mund: Brauen innen hoch, Augen weit, Lippen gepresst, nichts lächelt
registriereAusdruck('ertappt43',{r:{browInnerUp:1.30,browOuterUp:.15,eyeWide:1.30,mouthPress:.70,mouthRollLower:.30,mouthRollUpper:.15,mouthStretch:.40,mouthFrown:.38,cheekPuff:.16},rot:1.5,blinz:.3,unruhe:.3,leben:t=>({kopf:[.007*sin(t*38),0,0],r:{mouthPress:.10*sin(t*9),mouthStretch:.06*sin(t*13)}})});
// Die Schülerin: ertappt, aber sympathisch. Brauen innen hoch, große Augen, Lippen eingezogen und schief zur Seite gepresst
registriereAusdruck('ertapptM',{r:{browInnerUp:1.5,browOuterUp:-.45,eyeWide:1.05,mouthPucker:.45,mouthRollLower:.50,mouthRollUpper:.38,mouthPress:.70,mouthLeft:.38,mouthFrown:.20},rot:.55,blinz:.3,unruhe:.3,leben:t=>({kopf:[.007*sin(t*38),0,0],r:{mouthPress:.10*sin(t*9),mouthPucker:.06*sin(t*13)}})});
// Derselbe Schreck mit kleinem offenem Mund
registriereAusdruck('erstarrt43',{r:{browInnerUp:1.35,browOuterUp:.25,eyeWide:1.25,jawOpen:.16,mouthStretch:.12,mouthFrown:.85,mouthPucker:.12},rot:.4,blinz:.2,unruhe:.3});
registriereAusdruck('schmunzelM',{r:{mouthSmile:.40,mouthPress:.12,mouthRollLower:.08,browInnerUp:.45,browOuterUp:.12,browOuterUpRight:.35,eyeSquint:.08,cheekSquint:.10},kopf:[.02,-.04,.06],blinz:1});
// Schülerin: Schreck mit kleinem rundem Mund
registriereAusdruck('schockM',{r:{browInnerUp:1.15,browOuterUp:.55,eyeWide:.95,jawOpen:.34,mouthFunnel:.30,mouthPucker:.20},rot:.2,blinz:0,unruhe:.4,leben:t=>({kopf:[0,.010*sin(t*17),0]})});
registriereAusdruck('erstarrtM',{r:{browInnerUp:1.40,browOuterUp:-.20,eyeWide:.95,jawOpen:.10,mouthStretch:.22,mouthFrown:.35,mouthPucker:.15},rot:.4,blinz:.2,unruhe:.3});
registriereAusdruck('panikM',{r:{browInnerUp:1.35,browOuterUp:.0,eyeWide:1.05,jawOpen:.26,mouthStretch:.45,mouthLowerDown:.25,mouthFrown:.20},rot:.3,blinz:.2,leben:t=>({r:{jawOpen:.05*sin(t*23)},kopf:[.010*sin(t*29),.10*sin(t*7),0]})});
// Röte vom Hals bis zu den Ohren (die Engine rötet nur Wangen und Nase). Gleich nach new Mensch aufrufen, dann glut(m,0..1)
// zart: nur Wangen und Nasenspitze, dazu glattere junge Haut (Mimikfalten gedämpft)
export function mitGlut(m,{zart=false}={}){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt(s,r);s.uniforms.uGlut43=U;let f=s.fragmentShader.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut43;').replace('diffuseColor.rgb=c0;',zart?
  `{vec2 gw=vec2(abs(vRuhe.x)-.47,vRuhe.y-6.98),gn=vec2(vRuhe.x,vRuhe.y-6.93);float gl4=exp(-dot(gw*gw,vec2(16.,30.)))+.10*exp(-dot(gn*gn,vec2(60.,55.)))*smoothstep(1.2,1.5,vRuhe.z);c0*=mix(vec3(1.),vec3(1.03,.66,.63),clamp(uGlut43*gl4*smoothstep(.3,.8,vRuhe.z),0.,1.));}diffuseColor.rgb=c0;`
  :'c0*=mix(vec3(1.),vec3(1.04,.60,.56),uGlut43*smoothstep(5.75,6.35,vRuhe.y)*(.80+.20*smoothstep(7.75,7.2,vRuhe.y)));diffuseColor.rgb=c0;');if(zart)f=f.replace('*fz*.012','*fz*.0035');s.fragmentShader=f};h.customProgramCacheKey=()=>'glut43'+zart+alt.toString().length;h.needsUpdate=true;m._glut=U;return m}
export const glut=(m,w)=>{if(m._glut)m._glut.value=w};
// Kopf zeigt auf K, die Augen auf A
export function kopfAugen(m,K,anteil,A){m.schau(K,anteil);m._ziel=V(...A);return m}
// Augen nie so weit nach oben oder unten drehen, dass nur Weiß bleibt (nach mimik aufrufen)
export function augenMass(m,hoch=.26,tief=.40){if(m._blick)m._blick=[m._blick[0],clamp(m._blick[1],-tief,hoch)];m._dreck=true}
// Gehen -> Stehen: gang() stellt die Figur im Gang, stand() im Stand. e 0..1. Der stehende Fuß bleibt, wo er ist, der andere wird daneben gesetzt.
// los 0..1 löst die Füße in die normale Standstellung (wenn sich die Figur danach umdreht)
export function anhalten(m,gang,stand,e,fest,los=0){const F={},alt=m.fuss;m.fuss=function(n,z,o){F[n]=[z.isVector3?z.clone():V(...z),{...o}];return alt.call(this,n,z,o)};gang();delete m.fuss;if(e<=0)return m;
  const B=m.skelett.bones,qa=B.map(b=>b.quaternion.clone()),pa=m.k.huefte.position.clone();stand();const at=m._atem;
  B.forEach((b,i)=>b.quaternion.slerpQuaternions(qa[i],b.quaternion.clone(),e));m.k.huefte.position.lerpVectors(pa,m.k.huefte.position.clone(),e);m._um0();m._atem=at;
  const s=fest==='l'?1:-1,fr=fest==='l'?'r':'l',P=F[fest][0],D=m._p(.108*s,0,s*.012),dl=P.clone().sub(D).multiplyScalar(1-los),D2=m._p(-.100*s,0,-s*.012);
  m.fuss(fest,D.add(dl),{drehung:.09});const Z=F[fr][0].clone().lerp(D2,stufe(0,.85,e));Z.y=lerp(F[fr][0].y,0,e*e);m.fuss(fr,Z,{spitze:lerp(F[fr][1].spitze||0,0,stufe(0,.7,e))-.10*sin(PI*e),drehung:.09});return m}
export const ertappt=(m,s,o)=>m.mimik('ertappt43',s,{...o,regler:{eyeWide:.75,eyeSquint:-.12,browInnerUp:.30,browOuterUp:.35}});
export const ertapptM=(m,s,o)=>m.mimik('ertapptM',s,{...o,regler:{browInnerUp:.12}});
// Zunge liegt tief und hinten im Mund, statt über die Unterlippe zu quellen
export function zungeTief(m,tief=.016,rueck=.018){m.mitMimik.push({mesh:m.zunge,rechne:()=>{const p=m.zunge.geometry.attributes.position,a=p.array;for(let i=0;i<a.length;i+=3){a[i+1]-=tief;a[i+2]-=rueck}p.needsUpdate=true}});return m}
// Schultern hochgezogen (nach sitzen, vor hand aufrufen). k 0..1
export function schultern(m,k){if(k<=0)return;for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.22*k*s;m.k['sb_'+n].updateMatrixWorld(true)}}
