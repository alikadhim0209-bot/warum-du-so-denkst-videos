// Bild 0 und Bild 23: genau eine Funktion. t = 0 ist Bild 0 des Films; t < 0 der Sturz davor, t > 0 das Pendeln
import {T,V,kf,lerp,clamp,stufe,s1,PI,sin,cos,abs,exp,L,D,LA,mf,frei,strecken,armMisch,kamBahn,haut,ringelFuss} from './platz.js';
export const KAPPE0=[.12,0,1.12,.35];// Lage der Kappe am Boden (x,y,z,yaw)
const W=2*PI/1.85;
export const phi=t=>t<-.55?0:.27*sin(W*(t+.16))*(t<0?stufe(-.55,-.1,t):exp(-t*.10));
export const KAM=[[-9,[.10,.17,2.06],[.135,.52,0],41],[0,[.10,.17,2.02],[.135,.52,0],41],[1.1,[.10,.17,1.98],[.135,.50,0],41],[4.2,[.08,.18,1.86],[.12,.48,0],40]];
// gl() läuft als Letztes je Bild: setzt auch die Kappe auf den fertig gedrehten Kopf
export const luis94=(b,o)=>{const m=ringelFuss(L.luis(b,o)),g=m.gl;m.gl=()=>{g();if(m._kappe)kappeAuf(m._kappe,m);return m};return m};
// kopfüber mit Armen: greif(t) liefert je Arm Streckung und Fingerbeuge
export function haengtLuis(m,H,t,{phi:p=phi(t),a=.98+.05*sin(t*3.1),strampel=0,kopf,neigen=0,drehen=0,x=0}={}){LA.haengt(m,H,{phi:p,a,t,x,strampel,neigen,drehen,kopf:kopf||[.02+.05*sin(t*2.7),.06*sin(t*1.9),.05*sin(t*2.3)]});m.haengen(1,.10*sin(t*W-.6),-.35*cos(W*(t+.16)-.5)*.6)}
export const baumelArm=(m,n,t,{weit=.20,vor=.25}={})=>{const s=n==='l'?-1:1,S=m.k['oa_'+n].getWorldPosition(V());strecken(m,n,S.clone().add(V(s*(weit+.06*sin(t*4+s)),-.62,vor+.10*sin(t*3.4+s))),{st:.80,f:.30,je:{spreiz:.4},fl:V(0,.2,1),ell:V(s,-.1,-.3)})};
export const schnapp=(t,T0)=>stufe(T0,T0+.07,t)*(1-stufe(T0+.22,T0+.36,t));
export function bild0(b,{luis,H,kappe,blick}){return t=>{const fall=stufe(-.95,-.22,t);haengtLuis(luis,H,t,{x:-.10,neigen:.05,a:t<0?lerp(-.10+.04*sin(t*6)*stufe(0,-.3,t+.9),.98+.05*sin(t*3.1),Math.pow(clamp((t+1.20)/1.0),2.0)):undefined,strampel:.9*stufe(-.9,-.3,t)*(1-stufe(.4,1.2,t))+.12,...(t<0?{kopf:[.02+.05*sin(t*2.7)-.95*(1-stufe(-1.05,-.10,t)),.06*sin(t*1.9),.05*sin(t*2.3)]}:{})});
  // beide Hände schnellen vor, schnappen über der Kappe zu; danach neuer Versuch
  const K=V(KAPPE0[0],.13,KAPPE0[2]-.02),T1=[.10,1.95],gr=T1.reduce((x,q)=>Math.max(x,schnapp(t,q)),0),vor=t<.62?stufe(-.35,.02,t):kf(t,[[.62,1],[.95,.15],[1.55,.15],[1.85,1],[2.35,1],[2.8,.1],[4,.1]]);
  armMisch(luis,'l',()=>baumelArm(luis,'l',t),()=>strecken(luis,'l',K.clone().add(V(-.10,-.24,-.04)),{st:.985,f:.06+.84*gr,je:{spreiz:.55*(1-gr),dau:.1+.4*gr},fl:V(.25,-1,-.1),ell:V(-1,.2,-.2)}),t<-.35?1:vor);
  armMisch(luis,'r',()=>baumelArm(luis,'r',t+.4,{weit:.0,vor:.32}),()=>strecken(luis,'r',K.clone().add(V(.00,-.26,-.10)),{st:.95,f:.10+.5*gr,je:{spreiz:.6},fl:V(-.4,-.9,.1),ell:V(1,.2,-.2)}),t<-.35?1:vor*.85);
  if(kappe){kappe.position.set(KAPPE0[0],.012,KAPPE0[2]);kappe.rotation.set(0,KAPPE0[3],0);kappe.visible=true}
  luis.schau(t<.75?(blick&&t<-.45?blick().lerp(K.clone(),stufe(-.8,-.45,t)):K):(t>1.5&&t<2.5?K:b.cam.position.clone().lerp(K,.35)),1);mf(luis,t+2,[[0,'frech',1.7],[.62,'gross',1.7,.10],[1.20,'oho',1.5,.18],[2.62,'gross',1.5,.12],[2.95,'oho',1.5,.15],[3.75,'entsetzt',1.25,.12],[4.5,'verzweifelt',1.0,.3]],{kopf:false,lidschlag:false});luis.brauen(.008,-.004,-.004);luis.gl()}}
// Kappe auf dem Kopf: sitzt über dem Haar
export const kappeAuf=(k,m,{tief=0,kipp=0,seit=0,u=1}={})=>{m.mitKappe=true;m.updateMatrixWorld(true);k.position.copy(m.k.kopf.localToWorld(V(0,.081-tief,.004)));k.quaternion.copy(m.k.kopf.getWorldQuaternion(new T.Quaternion())).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.10+kipp,seit,0)));k.scale.set(lerp(1,1.20,u),lerp(1,1.33,u),lerp(1,1.17,u));k.visible=true;k.updateMatrixWorld(true)};

// Kistenzeichen in der Hängeansicht etwas kleiner und weiter rechts, damit der Arm es nicht verdeckt
export const kleinesZeichen=R=>{R.kiste.zeichen.scale.setScalar(.80);R.kiste.zeichen.position.x+=.040};
