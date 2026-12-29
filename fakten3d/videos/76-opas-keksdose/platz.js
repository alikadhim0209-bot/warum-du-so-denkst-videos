// Gemeinsames: Plätze, Haltungen, Kürzel für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,haut,mund,achsen,mix,strecken} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as K from './kueche.js';import * as GE from './gesten.js';
import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,K,GE,marke,markePixel};
export const {mf}=L,TY=.75,DZ=-.30;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const steh=(m,x,z,yaw,t,op={})=>{m.position.set(x,op.y||0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true);for(const n of ['l','r'])haeng(m,n)};
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const vk=(t,k)=>V(...kf(t,k));
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const hopp=(x,h)=>{if(x<0)return 0;const v=Math.sqrt(2*9.81*h),tf=2*v/9.81;return x<tf?v*x-4.905*x*x:0};
// Handfläche flach auf den Tisch bei x,z
export const auf=(m,n,x,z,fi=[0,0,1],y=TY)=>{const s=n==='l'?1:-1;flach(m,n,V(x,y+.006,z),{finger:V(...fi).normalize(),flaeche:V(0,-1,0),ellbogen:m._r_(s*.8,.10,-.6)},.10,{spreiz:.18,dau:.10})};
// Tasse am Henkel/Bauch halten. P = Boden der Tasse
export function tasse(b,farbe='#e2a93a'){const g=new T.Group();b.s.add(g);W.requisit(B=>{B.dreh([[0,0],[.036,0],[.040,.004],[.042,.085],[.0385,.085],[.037,.012],[0,.010]],'porzellan:'+farbe,null,null,{seg:36,glatt:3,kante:-1});B.dreh([[0,.070],[.0375,.070]],'glatt:#4a2a16',null,null,{seg:30});B.rohr([[.040,.070,0],[.066,.068,0],[.070,.040,0],[.041,.018,0]],.0055,'porzellan:'+farbe,{seg:20})})(b,{eltern:g});const lo=W.requisit(B=>{B.stab([0,0,0],[0,.125,0],.0030,'chrom:#d3d6d9');B.kug(.010,'chrom:#d3d6d9',[0,.128,0],{s:[1,1.5,.4]})})(b,{eltern:g});lo.position.set(-.012,.012,0);lo.rotation.z=.26;g.lo=lo;return g}
export function tasseHalten(m,n,g,P,{kipp=[0,0,0],ell}={}){const s=n==='l'?1:-1;g.position.copy(P);g.quaternion.copy(m.getWorldQuaternion(new T.Quaternion())).multiply(Q(...kipp));if(s>0)g.rotateY(PI);g.updateMatrixWorld(true);const A=g.localToWorld(V(0,.045,0)),ax=V(0,1,0).applyQuaternion(g.quaternion);umfass(m,n,A,{achse:ax,flaeche:m._r_(-s*.85,0,.45),ellbogen:ell||m._r_(s*.6,-.9,-.1)},{r:.043,f:.50,dau:.45})}
// Löffel und Feder abgelegt neben der Dose (immer gleiche Stelle, von Emil hingelegt)
export const LOP=[-.255,TY+.012,-.13],FEP=[.225,TY+.006,-.05];
export const legLoeffel=(lo,P=LOP)=>{lo.position.set(...P);lo.quaternion.copy(Q(PI/2,0,0).premultiply(Q(0,PI-.10,0)));lo.updateMatrixWorld(true)};
export const legFeder=(fe,P=FEP)=>{fe.position.set(...P);fe.quaternion.copy(Q(PI/2,0,0).premultiply(Q(0,PI+.16,0)));fe.updateMatrixWorld(true)};
