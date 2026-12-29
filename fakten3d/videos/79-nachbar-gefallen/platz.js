// Gemeinsames: Kürzel, Haltungen, Anker für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,haut,mund,achsen,mix,strecken,stoffpunkt} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as O from './orte.js';
import {fisch,SH,SL,ST,GX,GY} from './fisch.js';
import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,hook,L,D,O,fisch,SH,SL,ST,GX,GY,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=0,...r}=op;m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
// Gehen/Trippeln von A nach B: s = Weg
export const geh=(m,x,z,yaw,s,op={})=>{m.position.set(x,op.y||0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);const laenge=op.laenge||.62;m.gehen(m.gehPhase(s,{laenge}),{laenge,rennen:op.rennen||0,beugen:op.beugen??.04});m.updateMatrixWorld(true)};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const hz=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
// Mehrere Kameraeinstellungen mit hartem Schnitt: [[t0,[[z,pos,ziel,fov,roll]…]],…]
export const schnitt=(b,t,L_)=>{let i=0;while(i+1<L_.length&&t>=L_[i+1][0])i++;kamBahn(b,t,L_[i][1]);return i};
// ---------- Party: feste Plätze der Gäste. laune(i) setzt Miene und Hände
export const GP=[[.98,-2.92,-.30],[.40,-3.12,-.10],[-.22,-3.20,.12],[-.78,-3.05,.30]];
export const gaeste=(b,wer=[0,1,2,3])=>{const G=wer.map(i=>L.gast(b,i));return (t,o={})=>G.forEach((g,k)=>{const i=wer[k],[x,z,y]=GP[i],h=o.huepf?abs(sin((t-o.huepf)*7.5+i*.8))*.09*(t>o.huepf?1:0)*exp(-(t-o.huepf)*.5):0;steh(g,x,z,y,t,{y:h,beugen:.03,kopf:[0,0,.05*sin(t*2+i)]});if(o.arme!=null){const a=clamp(o.arme(t,i));for(const n of ['l','r'])armMisch(g,n,()=>haeng(g,n),()=>frei(g,n,[.24,1.62+.05*sin(t*14+i),.12],[.1,1,.1],[-.2,0,1],[.7,-.4,-.4],.1,{spreiz:.4}),a)}g.schauFolge(t,o.schau||[[0,V(.5,1.0,-1.9),.7]]);mf(g,t,o.mimik?o.mimik(i):[[0,'froh',.9]])})};
// Fischkopf in der Party (Welt), Teller mit beiden Händen, Verbeugung aufs Sofa
export const FKP=V(.56,.98,-1.84);
export const teller=(m,G,P,yaw=0,{n=['l','r'],tilt=0}={})=>{G.position.copy(P);G.rotation.set(tilt,yaw,0,'YXZ');G.updateMatrixWorld(true);for(const h of n){const s=h==='l'?1:-1;flach(m,h,P.clone().add(m._r_(s*.115,.004,-.015)),{finger:m._r_(-s*.50,.0,.85).normalize(),flaeche:V(0,1,0),ellbogen:m._r_(s*.8,-.75,-.2)},.10,{spreiz:.25,dau:-.1})}};
