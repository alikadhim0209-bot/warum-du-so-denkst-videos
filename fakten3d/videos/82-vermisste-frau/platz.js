// Gemeinsames: Kürzel, Haltungen, feste Bewegungen
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as F from './lava.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg,hook,L,F,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const wo=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=0,...r}=op;wo(m,x,z,yaw,y);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
export const geh=(m,x,z,yaw,s,op={})=>{wo(m,x,z,yaw,op.y||0);const laenge=op.laenge||.62;m.gehen(m.gehPhase(s,{laenge})+(op.ph||0),{laenge,rennen:op.rennen||0,beugen:op.beugen??.04});m.updateMatrixWorld(true)};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const mess=(b,o,t,n)=>{if(!globalThis.MESS82&&!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const hz=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
export const schnitt=(b,t,L_)=>{let i=0;while(i+1<L_.length&&t>=L_[i+1][0])i++;kamBahn(b,t,L_[i][1]);return i};
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
// xs = Steinmitte, st = Schub 0..1 (Beine strecken), fv/fh = Fußort der Kameraseite (z+) und der hinteren Seite, als Abstand von der Steinmitte nach außen
