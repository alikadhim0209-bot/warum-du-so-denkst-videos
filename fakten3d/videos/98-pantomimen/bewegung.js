// Bewegungen, die Mateo UND der Pantomime aus derselben Funktion bekommen. s=+1 wie Mateo, s=−1 gespiegelt (Gesicht zu Gesicht)
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {frei,misch,umfass,PI,sin,cos,abs,exp} from './griffe.js';import {s1} from './spiel.js';
const nn=(n,s)=>s>0?n:(n==='l'?'r':'l');
// ---------- Riesensprung. x = Zeit seit dem Absprung (s), A Absprungpunkt [x,z], yaw Laufrichtung. Flug nach 4,905t², Flugdauer TF
export const TF=.74,VW=3.05,AUS=.42,HF=4.905*TF*TF/4;
export const SP={A:[-.62,-.42],yaw:-1.16},SP2={A:[-.18,-1.02],yaw:-1.16};
export const sprungOrt=(x,P=SP)=>{const d=V(sin(P.yaw),0,cos(P.yaw)),s=x<=TF?VW*x:VW*TF+AUS;return V(P.A[0],0,P.A[1]).addScaledVector(d,s)};
// Arme im Sprung: links trägt den (unsichtbaren) Koffer, rechts greift in den Himmel. k = Streckung 0…1
const sprungArme=(m,k,x,kh=0)=>{frei(m,'r',[lerp(.26,.37,k),lerp(1.0,1.92,k),lerp(-.10,.10,k)],[lerp(.1,.18,k),lerp(-.6,1,k),.15],[lerp(-.6,.1,k),0,lerp(.6,1,k)],[.8,-.3,-.7],.10,{spreiz:.45*k});frei(m,'l',[lerp(.27,lerp(.50,.40,kh),k),lerp(.84,lerp(1.07,1.33,kh),k),lerp(.12,lerp(-.02,.02,kh),k)],[lerp(.22,.55,kh),lerp(-.95,-.55,kh),.10],[-.95,-.15,.05],[.6,-.4,-.8],.88,{dau:.6})};
export function sprung(m,x,{P=SP,dreh=.42,kopf=[-.05,.32,0],boden=0,arme=true,kh=0,hk=1}={}){const d=V(sin(P.yaw),0,cos(P.yaw)),setz=(p,y)=>{m.position.set(p.x,boden+y,p.z);m.rotation.set(0,P.yaw,0);m.updateMatrixWorld(true)};
  const flug=x0=>{const u=clamp(x0/TF),y=hk*Math.max(0,4.905*x0*(TF-x0)),sp=sin(PI*clamp(u*.96+.02));setz(sprungOrt(x0,P),y);const k=stufe(.02,.34,u)*(1-.35*stufe(.72,1,u));m.pose({beugen:lerp(.16,.04,k)+.10*stufe(.7,1,u),tief:.01+.03*u,drehen:dreh*k,neigen:.05*k,kopf:[kopf[0]-.10*k,kopf[1]*k,kopf[2]],atem:1});
    // vorn links, hinten rechts
    m.fuss('l',m._p(.10,lerp(lerp(.30,.50,stufe(0,.4,u)),.0,stufe(.55,1,u)),lerp(lerp(.26,.70,stufe(0,.42,u)),AUS,stufe(.6,1,u))),{spitze:lerp(-.10,-.30,sp),knie:m._p(.14,1.4,2)});m.fuss('r',m._p(-.12,lerp(0,.46,stufe(0,.45,u))-.16*stufe(.7,1,u),lerp(-.40,-.72,stufe(0,.4,u))+.10*stufe(.7,1,u)),{spitze:lerp(.55,1.15,stufe(0,.3,u)),knie:m._p(-.20,-.6,.8)});m.updateMatrixWorld(true);if(arme)sprungArme(m,k,x0,kh)};
  const anlauf=x0=>{const s=VW*x0;setz(sprungOrt(x0,P),0);m.gehen(.80+m.gehPhase(s,{laenge:1.15}),{laenge:1.15,rennen:.8,beugen:.12});m.updateMatrixWorld(true);if(arme&&x0>-1.2)frei(m,'l',[.27,.84,.12],[.1,-.95,.10],[-.95,-.15,.05],[.6,-.4,-.8],.88,{dau:.6})};
  const land=x0=>{const z=x0-TF,e=1-exp(-z*8),f=exp(-z*5.5)*cos(z*9),st=stufe(0,.30,z);setz(sprungOrt(TF+1,P),0);m.pose({versatz:[0,0,-AUS*(1-e)],tief:.03+.20*sin(PI*clamp(z/.42))*(1-.5*clamp(z/.42))+.015*f,beugen:.14*exp(-z*3)+.10*sin(PI*clamp(z/.42)),drehen:dreh*.65*(1-st),kopf:[-.04,kopf[1]*(1-st),0],atem:sin(z*3)});m.fuss('l',m._p(.10,0,.0),{});m.fuss('r',m._p(-.11,.30*(1-st)*(1-st)+.14*sin(PI*st),lerp(-.62-AUS*.6,-.04,st)),{spitze:1.05*(1-st)});m.updateMatrixWorld(true);if(arme)sprungArme(m,.65*exp(-z*5)*(z<.0?1:1),x0)};
  if(x<-.13)anlauf(x);else if(x<0)misch(m,()=>anlauf(x),()=>{flug(0);setzV(m,sprungOrt(x,P))},stufe(-.13,0,x));else if(x<TF)flug(x);else land(x);return x>=0&&x<TF}
const setzV=(m,p)=>{m.position.x=p.x;m.position.z=p.z;m.updateMatrixWorld(true)};
// ---------- rudern beim Bremsen: k Stärke, t Zeit
export const rudern=(m,t,k,s=1)=>{for(const [n,o] of [['l',0],['r',PI]]){const a=t*15+o;frei(m,nn(n,s),[.46+.08*cos(a),lerp(1.0,1.42,k)+.26*k*sin(a),.12+.24*k*cos(a)],[.75,.5*sin(a),.45],[-.1,-.85,.3],[.5,-.7,-.5],.12,{spreiz:.45})}};
