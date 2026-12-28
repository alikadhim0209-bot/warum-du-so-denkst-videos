// Auftreten und Wanken: Becken, Rumpf, Füße, Handlauf. Figur blickt die Treppe hinauf (-z). q = Zeit seit dem ersten Tritt auf die Stufe
import {T,V,kf,lerp,clamp} from 'fakten3d';
import {GRIFF,HX,XL,XR,bahn,TEIL,LANG,HOCH} from './rolltreppe.js';
import {frei,armMisch,PI,sin,cos,abs,exp} from './griffe.js';
import {s1} from './spiel.js';
export const OBEN=.0185;            // halbe Dicke des Handlaufs
export const VERS=.225;             // Stufenversatz der stehenden Treppe: Kanten bei z=-.225, -.63, -1.03
// Fußweg: K=[[z,x?,y?],[t0,t1,z,x,y,Hub],...]
export function fussBahn(t,K){let p=K[0],r={x:p[1]||0,y:p[2]||0,z:p[0],sp:0,u:1};for(let i=1;i<K.length;i++){const [a,e,z,x=r.x,y=r.y,h=.10]=K[i];if(t<=a)break;const u=clamp((t-a)/(e-a)),w=u*u*(3-2*u);r={x:lerp(r.x,x,w),y:lerp(r.y,y,s1(u,0,.7))+h*sin(PI*Math.pow(u,.85)),z:lerp(r.z,z,w),sp:u<.45?.75*sin(PI*u/.45*.9+.2)*(1-u/.45*.6):-.28*sin(PI*(u-.45)/.55),u}}return r}
// Haltung: pos = [x,y,z] unter dem Becken, dreh, op = pose, L/R = Füße in Welt
export function stell(m,pos,dreh,op,L,R){m.position.set(...pos);m.rotation.set(0,dreh,0);m.updateMatrixWorld(true);m.pose(op);for(const [n,f] of [['l',L],['r',R]])if(f)m.fuss(n,V(f.x,f.y,f.z),{spitze:f.sp||0,drehung:f.d??.10})}
// Hand auf den Handlauf legen. bei = z, X = Mitte der Treppe, seite +1 = innen (+x)
export function handlauf(m,n,X,seite,z,{f=.42,dreh=0,ell,ab=0,vor=-1,max=.92}={}){const S=m.k['oa_'+n].getWorldPosition(V()),arm=(m._r('oa_'+n).distanceTo(m._r('ua_'+n))+m._r('ua_'+n).distanceTo(m._r('ha_'+n)))*m.scale.x*max;
  const punkt=z=>{const e=.03,ta=V(0,GRIFF(z-e)-GRIFF(z+e),-2*e).normalize().multiplyScalar(-vor);return{ta,P:V(X+seite*HX,GRIFF(z)+OBEN+ab,z)}};let q=punkt(z);for(let i=0;i<40&&q.P.clone().addScaledVector(q.ta,-.075).add(V(0,.03,0)).distanceTo(S)>arm;i++){z+=Math.sign(S.z-z)*.015;q=punkt(z)}
  const {ta,P}=q,up=V(0,1,0).addScaledVector(ta,-ta.y).normalize(),fi=ta.clone().addScaledVector(V(1,0,0),dreh),h=P.clone();const op={finger:fi,flaeche:up.clone().negate(),ellbogen:ell||m._r_((n==='l'?1:-1)*.55,-.35,-.9)};for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,f,{dau:.35,spreiz:.1});m.updateMatrixWorld(true);if(i<3)h.add(P.clone().sub(m.handpunkt(n,.075,.016)))}return P}
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
// weiche Folge von Mienen mit Reden
export const miene=(m,t,F,o={})=>m.mimikFolge(t,F,o);
export {s1,frei,armMisch};
// Grundauftritt: liefert Kurven für q; o überschreibt einzelne Tabellen
export function gang(q,o={}){const T_={z:[[-1.4,1.55],[-.9,1.02],[-.45,.52],[0,.08],[.22,-.18],[.42,-.38],[.62,-.45],[.9,-.41],[1.4,-.36],[2.2,-.36]],b:[[-.9,.04],[-.1,.08],[.12,.18],[.36,.50],[.55,.60],[.85,.40],[1.3,.14],[2.2,.06]],tief:[[-.9,.03],[-.2,.05],[0,.045],[.3,.05],[.5,.085],[.9,.05],[1.4,.02]],kopf:[[-.9,0],[.15,.05],[.40,-.30],[.7,-.22],[1.2,.0]],...o};const g=k=>kf(q,T_[k]);return{z:g('z'),b:g('b'),tief:g('tief'),kopf:g('kopf'),L:fussBahn(q,o.L||[[1.0,.10],[-1.0,-.50,.17,.10],[.26,.54,-.74,.10,0,.09]]),R:fussBahn(q,o.R||[[1.4,-.10],[-1.5,-1.0,.62,-.10],[-.44,0,-.33,-.09]])}}
export const versetz=(f,X)=>({...f,x:f.x*-1+X});   // Figur blickt nach -z: links (+x der Figur) liegt bei -x der Welt

// Stufe Nr. i der stehenden Treppe: Vorderkante [z,y]
export const stufeLinks=i=>{const [z,y]=bahn(Math.min(LANG,Math.max(0,i*TEIL+VERS)));return{z,y}};
// Treppe hinaufstapfen: p = Stufen (gebrochen); der Fuß mit gleicher Parität steht auf Stufe floor(p). wucht = Aufstampfen
export function steigen(m,X,p,{beugen=.16,wucht=1,kopf=[0,0,0]}={}){const S=i=>{const k=Math.floor(i),u=i-k,a=stufeLinks(k),b=stufeLinks(k+1);return{z:lerp(a.z,b.z,u),y:lerp(a.y,b.y,u)}},F=[];for(let f=0;f<2;f++){let n=Math.floor(p);if(((n%2)+2)%2!==f)n-=1;const e=p-n;const a=stufeLinks(n),b=stufeLinks(n+2);let u=clamp((e-1.12)/.88),w=u*u*(3-2*u);F.push({x:X+(f?-.10:.10),z:lerp(a.z,b.z,s1(u,.15,.95))-.115,y:lerp(a.y,b.y,s1(u,0,.62))+(.10*sin(PI*Math.min(1,u*1.05))),sp:u<=0?.55*s1(e,.72,1.12):.55*(1-s1(u,0,.4))})}
  const h=S(p-.52),st=wucht*.018*exp(-(p-Math.floor(p))*7);m.position.set(X+.028*cos(PI*p),h.y,h.z-.13);m.rotation.set(0,PI,0);m.updateMatrixWorld(true);m.pose({beugen:beugen+.03*sin(PI*2*p),neigen:.05*cos(PI*p),drehen:.08*sin(PI*p),tief:.035+st,kopf,atem:sin(p*2)});m.fuss('r',V(F[0].x,F[0].y,F[0].z),{spitze:F[0].sp});m.fuss('l',V(F[1].x,F[1].y,F[1].z),{spitze:F[1].sp});return h}
// Auf der rechten Treppe abwärts stehen: s0 = Bahnstelle der Vorderkante bei t=0 (Vielfaches von TEIL minus c), Blick zur Halle
export function fahrt(k,t,c=0,v=.5){const s=k*TEIL-c-v*t,[z,y]=bahn(Math.max(0,Math.min(LANG,s)));return{s,z,y,mitte:z-.20}}
export function steht(m,X,q,op={},{xl=.10,xr=-.10,zl=-.27,zr=-.27,dreh=0}={}){m.position.set(X,q.y,q.z-.245);m.rotation.set(0,dreh,0);m.updateMatrixWorld(true);m.pose(op);m.fuss('l',V(X+xl,q.y,q.z+zl),{drehung:.12-dreh});m.fuss('r',V(X+xr,q.y,q.z+zr),{drehung:.12+dreh})}
