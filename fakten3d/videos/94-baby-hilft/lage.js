// Lagen in der Hängematte: quer kopfüber (haengt), längs (liegt), eingewickelt (kokon). Körper folgt dem Pendelwinkel der Matte
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {pend,AY} from './garten.js';
const {PI,sin,cos,abs,exp}=Math;const XA=V(1,0,0);
// Figur so setzen, dass die Hüfte bei P (Welt) liegt, Körperachse U nach oben, Blick F
export function stelle(m,P,U,F,op={}){const Y=U.clone().normalize(),Z=F.clone().addScaledVector(Y,-F.dot(Y)).normalize(),X=Y.clone().cross(Z);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));m.position.set(0,0,0);m.pose({tief:0,...op});m.updateMatrixWorld(true);const h=m.k.huefte.getWorldPosition(V());m.position.copy(P).sub(h);m.updateMatrixWorld(true);return m}
export const dreh=(v,phi)=>v.clone().applyAxisAngle(XA,-phi);
// ---------- H1: quer über der Matte, Rumpf hängt vorn über den Rand. a = Neigung (0 waagerecht … 90° senkrecht), hohl = Rücken durchgebogen
export const QUER={tief:1.00,vorn:x=>.36-.15*exp(-((x/.26)**4)),hinten:.84,R:.46,mitteW:-.12,last:x=>.06*exp(-((x/.30)**2)),delle:(x,v)=>{const k=exp(-((x/.24)**4))*stufe(.55,1,v);return[.075*k,-.02*k]}};
export function haengt(m,H,{phi=0,x=0,a=.95,hohl=.55,kopf=[0,0,0],drehen=0,neigen=0,strampel=0,t=0,tief=0,atem=0}={}){H.tick({...QUER,phi,zitter:.01*sin(t*7)});const P=pend(x,.915+tief,.13,phi),U=dreh(V(0,-sin(a),cos(a)),phi),F=dreh(V(0,cos(a),sin(a)),phi);stelle(m,P,U,F,{beugen:-hohl,kopf,drehen,neigen,atem});
  for(const [n,s] of [['l',1],['r',-1]]){const w=strampel*sin(t*9+(s>0?0:PI));m.fuss(n,pend(x-s*(.12+.03*abs(w)),.66-.10*w,-.56+.04*w,phi),{knie:pend(x-s*.17,.40,-.30,phi),spitze:.5})}m.updateMatrixWorld(true);return m}
// ---------- H2: längs, Kopf bei +x, Blick nach oben. auf = Oberkörper hoch (rad)
export const LAENGS={tief:1.02,vorn:.46,hinten:.60,R:.50,mitteW:0,last:x=>.05*exp(-(((x+.05)/.45)**2))};
export function liegt(m,H,{phi=0,auf=.32,beug=.12,kopf=[0,0,0],drehen=0,neigen=0,roll=0,bein=[0,0],x=-.12,t=0,tief=0,matte={},fuesse,wo=0}={}){H.tick({...LAENGS,phi,...matte});const P=pend(x,.90+tief,wo,phi),U=dreh(V(cos(auf),sin(auf),0),phi),F=dreh(V(-sin(auf)*cos(roll),cos(auf)*cos(roll),sin(roll)),phi);stelle(m,P,U,F,{beugen:beug,kopf,drehen,neigen,atem:sin(t*1.9)});
  for(const [n,s,i] of [['l',1,0],['r',-1,1]]){const k=bein[i],f=fuesse?.[i];m.fuss(n,f||pend(x-lerp(.80,.52,k),.82-.10*k,wo+s*.10,phi),{knie:pend(x-.40,.20,wo+s*.16,phi),spitze:.55})}m.updateMatrixWorld(true);return m}
// ---------- H3: eingewickelt von der Taille bis zu den Füßen. roll = Blick zur Kamera (+z)
export const KOKON={tief:1.075,vorn:x=>lerp(.50,.13,stufe(-.05,.16,x)),hinten:x=>lerp(.56,.34,stufe(-.05,.16,x)),R:.36,rw:.205,mitteW:0,wick:x=>1-stufe(-.06,.12,x),last:x=>.02*exp(-(((x+.2)/.5)**2)),rx:x=>lerp(.36,.30,stufe(.0,.2,x))};
export function kokon(m,H,{phi=0,auf=.20,beug=.10,kopf=[0,0,0],drehen=0,neigen=0,roll=.9,x=-.14,t=0,tief=0,matte={},wo=0}={}){H.tick({...KOKON,phi,...matte});const P=pend(x,.88+tief,wo,phi),U=dreh(V(cos(auf),sin(auf),0),phi),F=dreh(V(-sin(auf)*cos(roll),cos(auf)*cos(roll),sin(roll)),phi);stelle(m,P,U,F,{beugen:beug,kopf,drehen,neigen,atem:sin(t*1.9)});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,pend(x-.80,.74+tief,wo-.02*s,phi),{knie:pend(x-.42,.4,wo+.3,phi),spitze:.6});m.updateMatrixWorld(true);return m}
