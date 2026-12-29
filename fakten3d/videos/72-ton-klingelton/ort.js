// Gemeinsames für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken,weg,stoffpunkt} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './laden.js';import * as Z from './zeit.js';
import {markePixel} from '../../engine/marke.js';
export {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,weg,stoffpunkt,hook,L,D,P,Z,markePixel};
export const {mf,glut,schaukel}=L;
export const Y1=V(0,1,0);
// Szene ab Filmsekunde ab(); in der Szene ist t die Szenenzeit, z(s,w,n) = Wortbeginn, ze = Wortende in Szenenzeit
export const S=(name,ab,bau)=>{const a=ab===0?0:ab;return{name,start:a,ab:a===0?0:Z.ab(a),bau(b){b.z=(s,w,n)=>Z.wa(s,w,n)-a;b.ze=(s,w,n)=>Z.we(s,w,n)-a;return bau(b)}}};
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,0);
export const br=(m,x,y,z)=>{const r=m._r('brust');return m.k.brust.localToWorld(V(x-r.x,y-r.y,z-r.z))};
export const mess=(b,o,t,n)=>{if(!o)return;const k=Math.round(t*4);if(b['_mk'+n]===k)return;b['_mk'+n]=k;const p=markePixel(b,o);const f=(p.richtig?'':'GESPIEGELT ')+(p.breite<260?'KLEIN ':'');const h=p.breite/1080/2,[x,y]=p.mitte;const rand=x-h<.02||x+h>.98?'RAND ':'';const ut=y>.60&&y<.72?'UNTERTITEL ':'';console.log('ZEICHEN',b.name||'',n,t.toFixed(2),p.breite,p.mitte.join('/'),f+rand+ut)};
export const huefte=(m,n,{r=.19,h=.12}={})=>{const s=n==='l'?1:-1,k=m.k.huefte.getWorldPosition(V());flach(m,n,k.add(m._r_(s*r,h,.02)),{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.25,{dau:.1})};
// Impuls: kurzer Ausschlag bei z, Breite w
export const puls=(t,z,w=.12)=>{const x=(t-z)/w;return x<0?0:x*exp(1-x)};
export const glocke=(t,z,w)=>exp(-Math.pow((t-z)/w,2));
// Korb am linken Unterarm: nach der Armhaltung rufen
export const korbAn=(m,k,t,n='l',u=.45)=>{const A=m.k['ua_'+n].getWorldPosition(V()),B=m.k['ha_'+n].getWorldPosition(V());const p=A.lerp(B,u),d=B.sub(m.k['ua_'+n].getWorldPosition(V()));k.position.copy(p).add(V(0,.040,0));k.rotation.set(0,Math.atan2(d.x,d.z),.04*sin(t*2.1));k.updateMatrixWorld(true)};
export const korbArm=(m,n='l')=>frei(m,n,[.20,1.04,.24],[-.25,.18,.95],[-.95,.1,-.2],[.7,-.7,-.2],.45,{dau:.4});
// Hand am Wellenpunkt: Knauf (Faust) auf den Knopf
export const faust=(m,n,Z_,o={})=>{const s=n==='l'?1:-1;const op={finger:o.finger||m._r_(s*.10,-.10,1),flaeche:o.flaeche||V(0,-1,0),ellbogen:o.ell||m._r_(s*.9,-.35,-.3)};flach(m,n,Z_,op,.96,{dau:.85},.092,.0)};
