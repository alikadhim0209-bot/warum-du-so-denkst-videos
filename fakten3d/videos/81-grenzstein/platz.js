// Gemeinsames: Kürzel, Haltungen, feste Bewegungen
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as F from './feld.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,weg,hook,L,F,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const wo=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=0,...r}=op;wo(m,x,z,yaw,y);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
export const geh=(m,x,z,yaw,s,op={})=>{wo(m,x,z,yaw,op.y||0);const laenge=op.laenge||.62;m.gehen(m.gehPhase(s,{laenge})+(op.ph||0),{laenge,rennen:op.rennen||0,beugen:op.beugen??.04});m.updateMatrixWorld(true)};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const mess=(b,o,t,n)=>{if(!globalThis.MESS81&&!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const hz=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
export const schnitt=(b,t,L_)=>{let i=0;while(i+1<L_.length&&t>=L_[i+1][0])i++;kamBahn(b,t,L_[i][1]);return i};
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const SX=F.XN;
export const PARK=[1.2,-3.6,.9]; // Traktor beim Schieben: x,z,yaw
// ---------- Der Bauer am Stein: Rücken an der Steinseite. g=1: links vom Stein (Blick -x), g=-1: rechts (Blick +x, spiegelbildlich)
// xs = Steinmitte, st = Schub 0..1 (Beine strecken), fv/fh = Fußort der Kameraseite (z+) und der hinteren Seite, als Abstand von der Steinmitte nach außen
export function stemm(m,xs,t,{g=1,st=.5,fv=1.06,fh=1.20,zit=0,hoch=0,kopf=0,arm=true,tief=.40,neig=.36,spV=0,spH=0,ab=0}={}){const zi=zit*sin(t*47)*.0035,q=g>0?'l':'r',h=g>0?'r':'l';
  m.position.set(xs-g*(.225+.27+.02*st+ab)+zi,0,0);m.rotation.set(0,-g*PI/2,0);m.updateMatrixWorld(true);
  m.pose({tief:tief-.06*st+hoch,beugen:-neig,atem:sin(t*3),kopf:[.34+.10*st+kopf,0,.05*sin(t*2.1)*(.3+st)],becken:[-.06,0,0]});m.updateMatrixWorld(true);
  m.fuss(q,V(xs-g*fv,spV,.135),{spitze:.10+spV*2,drehung:.18,knie:V(-g,.55,.22)});m.fuss(h,V(xs-g*fh,spH,-.135),{spitze:.10+spH*2,drehung:.18,knie:V(-g,.55,-.22)});
  if(arm){flach(m,q,V(xs-g*.085,.62,.168),{finger:V(g,-.18,0),flaeche:V(0,0,-1),ellbogen:V(g*.25,-.2,1)},.10,{spreiz:.35,dau:-.1},.07,.016);
    flach(m,h,V(xs-g*.085,.64,-.168),{finger:V(g,-.18,0),flaeche:V(0,0,1),ellbogen:V(g*.25,-.2,-1)},.10,{spreiz:.35,dau:-.1},.07,.016)}
  m.updateMatrixWorld(true)}
// ruckweiser Schub: Stein haftet, löst sich, haftet. liefert Lage, Streckung, Füße (Abstand zur Steinmitte)
export function rucke(t,{x0=.95,schritt=.17,per=.46,ph=.35}={}){const T_=t/per+ph,n=Math.floor(T_),u=T_-n,e=stufe(.22,.72,u),xs=x0+(n+e-stufe(.22,.72,ph))*schritt;
  // Füße stehen fest, je Takt setzt einer nach (in der Haftphase)
  const fu=(k)=>{const N=Math.floor((n-k)/2)*2+k;const um=N===n?stufe(0,.20,u):1;const steh=j=>x0+(j-stufe(.22,.72,ph))*schritt;const X=lerp(steh(N-2),steh(N),um);return[X,N===n?.045*sin(PI*clamp(u/.20)):0]};
  const [a,ha]=fu(0),[c,hc]=fu(1);return{xs,e,u,n,st:e,fv:xs-a+.98,fh:xs-c+1.02,spV:ha,spH:hc,stoss:pulse(u,[.30],.08,.25)}}
