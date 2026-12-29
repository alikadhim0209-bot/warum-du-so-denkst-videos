// Gemeinsames: Plätze, Tischdecke, Haltungen am Tisch, Tasse und Zettel in der Hand
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,haut,mund,achsen,mix,strecken,stoffpunkt} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as K from './kueche.js';import * as BG from './berg.js';import * as ST from './stoff.js';import * as SO from './socke.js';
import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,hook,L,D,K,BG,ST,SO,marke,markePixel};
export const {mf}=L;
export const S=(name,F,satz,bau,wort,nr,versatz)=>({name,F,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau:b=>bau(b,F)});
export const JP=[-.37,-.70],LP=[.51,-.70],EP=[.04,-.76],TY=.75;
export const Z7=[-.14,TY,-.10],Z6=[.23,TY,-.08],KA0=[.05,TY,-.345],KA=[.745,TY,-.30],EI=[-.37,TY,-.08],BR=[-.13,TY,-.33],VA=[.42,TY,-.33],VA0=[.62,TY,-.33],UH=[.19,TY,-.235];
export const vk=(t,K)=>V(...kf(t,K));
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const steh=(m,x,z,yaw,t,op={})=>{m.position.set(x,0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true);for(const n of ['l','r'])haeng(m,n)};
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,0);
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Hüpfer eines Gegenstands nach einem Schlag: Höhe h, Zeit seit Schlag x
export const hopp=(x,h)=>{if(x<0)return 0;const v=Math.sqrt(2*9.81*h),tf=2*v/9.81;if(x<tf)return v*x-4.905*x*x;const x2=x-tf,v2=v*.32,t2=2*v2/9.81;return x2<t2?v2*x2-4.905*x2*x2:0};
export const flug=h=>2*Math.sqrt(2*h/9.81);
// Alles, was auf dem Tisch steht. T = Filmzeit bestimmt, was da ist
export function tisch(b,F,o={}){const h={},teil=(n,f)=>{if(o[n]===false)return;h[n]=f()};
  teil('karton',()=>D.karton(b,F<13?{pos:KA0}:{pos:KA,rot:PI/2+.25}));teil('vase',()=>W.requisit(B=>{B.kontakt(.14,.14);B.dreh([[0,0],[.036,0],[.050,.02],[.058,.07],[.046,.13],[.030,.165],[.036,.185],[.031,.185],[.025,.165],[.04,.125],[.05,.07],[0,.03]],'porzellan:#3f86a8',null,null,{seg:36,glatt:3,kante:-1})})(b,{pos:F<13?VA0:VA}));
  teil('ei',()=>{D.eibecher(b,{pos:EI});const e=D.ei(b);return e});
  teil('jtasse',()=>{const g=new T.Group();b.s.add(g);W.tasse(b,{eltern:g,farbe:'#e8643c',rot:PI});const lo=W.requisit(B=>{B.stab([0,0,0],[0,.125,0],.0032,'chrom:#d3d6d9');B.kug(.010,'chrom:#d3d6d9',[0,.128,0],{s:[1,1.5,.4]})})(b,{eltern:g});lo.position.set(-.012,.012,0);lo.rotation.z=.26;g.position.set(-.50,TY,.12);return{g,lo}});
  teil('teller',()=>{const g=new T.Group();b.s.add(g);W.requisit(B=>{W.teller(B,{r:.105,rand:'#c9563c'});W.brot(B,{pos:[.0,.008,-.01],s:.40,rot:.5})})(b,{eltern:g});g.position.set(.52,TY,.10);return g});
  teil('rest',()=>W.requisit(B=>{B.in([-.72,TY,-.24],null,1,()=>{B.kontakt(.3,.24);B.dreh([[0,0],[.10,0],[.135,.05],[.142,.075],[.134,.075],[.10,.010],[0,.008]],'holz:#a87746',null,null,{seg:36,glatt:3,kante:-1});for(let i=0;i<4;i++)W.brot(B,{pos:[.05*cos(i*1.7),.03+.012*i,.045*sin(i*1.7)],s:.36,rot:i*1.1})});B.in([-.76,TY,.10],null,1,()=>{B.dreh([[0,0],[.034,0],[.036,.004],[.036,.07],[.030,.08]],'klarglas:#f0f4f2',null,null,{seg:20});B.dreh([[0,.003],[.032,.003],[.033,.058],[0,.058]],'glatt:#a3202c',null,null,{seg:18});B.zyl(.034,.016,'stoff:#e2694a',[0,.078,0])});B.in([.76,TY,-.02],null,1,()=>{B.kontakt(.14,.14);B.dreh([[0,0],[.045,0],[.062,.05],[.056,.12],[.044,.16],[.050,.185],[.046,.185],[.040,.16],[0,.150]],'porzellan:#f6ecd6',null,null,{seg:30,glatt:3,kante:-1});B.rohr([[.055,.05,0],[.095,.07,0],[.090,.13,0],[.050,.15,0]],.007,'porzellan:#f6ecd6',{seg:16})})})(b));
  if(o.z70!==false)h.z70=D.zettel(b,'70');if(o.z60)h.z60=D.zettel(b,'60');if(o.brett)W.brett(b,{pos:BR,b:.22,t:.15});if(o.uhr)h.uhr=D.eieruhr(b);if(o.klo)h.klo=D.klobuerste(b,{pos:[VA[0],TY+.03,VA[2]],rot:[.06,-.2,-.10]});
  h.z70?.setze({pos:Z7,rot:[0,.05,0],roll:.10});h.z60?.setze({pos:Z6,rot:[0,-.07,0],roll:.08});h.uhr?.g.position.set(...UH);
  // Ei: schief liegt es nach dem ersten Hüpfer
  h.eiSetz=(x1=-1,x2=-1,hoch=.10)=>{const e=h.ei;if(!e)return;const u=clamp(x1/flug(hoch)),y=hopp(x1,hoch)+hopp(x2,.035);e.position.set(EI[0]+.004*(x1>0?1:0),TY+.066+y,EI[2]);e.rotation.set(0,0,x1<0?0:u<1?-u*(2*PI+.42):-2*PI-.42+.10*exp(-(x1-flug(hoch))*7)*sin((x1-flug(hoch))*28)+(x2>0?.06*exp(-x2*6)*sin(x2*30):0))};h.eiSetz(9);
  h.klirr=(x,k=1)=>{const j=h.jtasse;if(j){const e=x>0?exp(-x*6)*k:0;j.g.position.y=TY+hopp(x,.012*k);j.g.rotation.z=.05*e*sin(x*40);j.lo.rotation.z=.26+.35*e*sin(x*30);j.lo.position.y=.012+hopp(x-.02,.03*k)}if(h.teller){h.teller.position.y=TY+hopp(x-.01,.008*k)}if(h.vase)h.vase.rotation.z=x>0?.03*k*exp(-x*5)*sin(x*32):0};
  return h}
// Tasse in der Hand halten
export function tasseHalten(m,n,tasse,P,{kipp=0,ell}={}){const s=n==='l'?1:-1;tasse.position.copy(P);tasse.rotation.set(kipp,0,0);const A=P.clone().add(V(0,.045,0));umfass(m,n,A,{flaeche:m._r_(-s*.9,0,.35),ellbogen:ell||m._r_(s*.6,-.9,.0)},{r:.040,f:.52,dau:.45})}
// Handfläche auf den Tisch
export const aufTisch=(m,n,P,fi=[0,0,1],el)=>{const s=n==='l'?1:-1;flach(m,n,P.clone().add(V(0,.006,0)),{finger:V(...fi).normalize(),flaeche:V(0,-1,0),ellbogen:el||m._r_(s*.8,.10,-.6)},.06,{spreiz:.18,dau:.05})};
// Zettel aufrecht in der Hand: P = Griffpunkt an der Unterkante, Daumen vorn (zur Kamera), kipp nach hinten
export function zettelHoch(m,n,z,P,{kipp=.10,neig=0,dreh=0,t=0,seite=.2,ab=.018,dx=0}={}){const q=Q(PI/2-kipp,dreh,neig),s=n==='l'?1:-1;const mitte=V(dx,0,-(D.ZL/2-ab)).applyQuaternion(q);z.setze({pos:P.clone().add(mitte),quat:q,seite,flatter:.12,t});kneif(m,n,P,{finger:m._r_(-s*.45,.80,-.25).normalize(),flaeche:m._r_(-s*.25,.1,1),ellbogen:m._r_(s*.7,-.8,-.2)},{dau:.30})}
