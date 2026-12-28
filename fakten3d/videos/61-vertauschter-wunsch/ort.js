// Gemeinsames für alle Szenen: Weitergabe der Bausteine, Figuren stellen, der Nieser (Anfang und Schluss teilen sich eine Bewegung)
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,drehY,mix,strecken} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as F from './fest.js';import {gaeste,strohhut} from './gaeste.js';
import {marke,aufGeo,markePixel} from '../../engine/marke.js';
export {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,drehY,mix,strecken,hook,L,D,F,gaeste,strohhut,marke,aufGeo,markePixel};
export const {TH,TX,TZ,PY,TR,RT,TPR,TPH}=D,{mf}=L,floor=Math.floor;
export const OX=.36,OZ=-.52,PX=-.27,PZ=-.56;
export const S=(name,satz,bau,wort,nr)=>({name,ab:satz!=null?(wort?{satz,wort,...(nr?{nr}:{})}:{satz}):0,bau});
export const steh=(m,x,z,yaw,t,op={},y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,.0);
// Zeichenbreite messen: schreibt einmal je Szene und halbe Sekunde
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Löffel in einer Hand: Mulde an Ziel P, vor = Richtung vom Griff zur Mulde; die Hand kneift den Stiel
export function halteLoeffel(m,n,g,P,vor,{auf=V(0,1,0),fi,fl,ell,u=.62,w={}}={}){g.setze(P,vor,auf);const s=n==='l'?1:-1,A=g.stiel(u),v=vor.clone().normalize();kneif(m,n,A,{finger:fi||v.clone().addScaledVector(auf,-.25).normalize(),flaeche:fl||auf.clone().multiplyScalar(-1).addScaledVector(m._r_(-s,0,0),.7),ellbogen:ell||m._r_(s*.7,-.8,-.1)},w)}
// Oma, rechte Hand am Glasrand. w = Winkel auf dem Rand (0 vorn, + nach rechts)
export const RAND=(r,a,rad=TR-.012)=>r.teller.weltRand(a,rad);
export const handAmRand=(O,r,a,o={})=>{const P=RAND(r,a).add(V(0,.008,0));flach(O,'r',P,{finger:V(-.55,-.30,.78).normalize(),flaeche:V(-.25,-1,.10).normalize(),ellbogen:O._r_(-.8,-.5,-.35)},.28,{spreiz:.2,dau:.3,...o.je},.125,.012);return P};
// ---------- Der Nieser. z = Zeit, 0 = erstes Bild des Films; vor 0 holt Pfeffer Luft (Schluss des Films)
export const NIES=.26;
export function nieserPose(P,tu,z){const hol=s1(z,-1.15,-.05)*(1-s1(z,NIES-.05,NIES+.03)),zuck=z<0?.5+.5*sin(z*9.5):0,h=s1(z,NIES-.05,NIES+.05),nach=h*exp(-Math.max(0,z-NIES)*1.5),z2=.12*exp(-(((z-1.35)/.10)**2))+.05*exp(-(((z-2.0)/.09)**2));
  steh(P,PX,PZ,.10,z+5,{beugen:.06-.17*hol-.03*zuck*hol+.46*nach+z2+.06*h,kopf:[-.20*hol-.05*zuck*hol+.30*nach+z2*1.5+.08*h,0,.03*sin(z*2)],tief:.02+.05*nach,drehen:.05});
  // Tuch in der rechten Faust: vom Bauch bis knapp unter den offenen Mund, beim Niesen fest vor Nase und Mund. Die Augen bleiben frei
  const {vor,li,auf}=achsen(P),hoch=s1(z,-1.35,-.35),ran=s1(z,NIES-.10,NIES+.02),M=mund(P),zu=M.clone().addScaledVector(vor,.040).addScaledVector(auf,-.050),off=M.clone().addScaledVector(vor,.085).addScaledVector(auf,-.185).addScaledVector(li,-.020);
  const G=P._p(-.10,1.12,.27).lerp(off,hoch).lerp(zu,ran).add(P._r_(-.10*sin(PI*hoch),0,.05*sin(PI*hoch)));
  const puff=1.0*s1(z,NIES-.02,NIES+.04)*exp(-Math.max(0,z-NIES)*6);tu.bausch(G,{auf,vor,t:z,puff});faust(P,G,{li,auf,vor});haengt(P,'l',{vor:.14+.10*h*exp(-Math.max(0,z-NIES)*2)});
  mf(P,z+4,[[0,'kribbel61',1],[4-1.42,'nase61',1,.28],[4-.16,'kniff61',1,.12],[4+NIES+.42,'schnief61',1,.25],[4+1.22,'kniff61',.9,.12],[4+1.55,'schnief61',1,.2],[4+1.88,'kniff61',.8,.12],[4+2.2,'schnief61',1,.25]])}
// rechte Faust um den gerafften Hals des Tuchs
export const faust=(P,G,{li,auf,vor})=>umfass(P,'r',G,{achse:auf,flaeche:li.clone().multiplyScalar(.80).addScaledVector(vor,-.60),ellbogen:P._r_(-.75,-1,.05)},{r:.016,f:.72,dau:.55,A:.074});
// Blütenstaub um den Strauß: schwebt vor dem Nieser zur Nase, wird dann fortgeblasen
export function pollen(b,n=120){const f=b.teilchen(n,'punkt',(i,t)=>{const z=b._z??t,a=i*2.4,q=Math.sqrt(zufall(i,1)),h=zufall(i,2),ru=V(F.KRUG[0]+cos(a+z*.25)*.17*q+.10*h,1.16+.36*h+.02*sin(z*1.3+i),.02+sin(a)*.15*q-.16*h),u=Math.max(0,z-NIES),k=1-exp(-u*3.2),d=V(.25+.75*(zufall(i,3)-.35),.10+.75*(zufall(i,4)-.35),.9+.5*zufall(i,5)).multiplyScalar(.75*k);ru.add(d);ru.y-=.05*u*u;const al=.85*clamp((z+2.2)/.6)*(1-s1(u,1.4,2.8));if(al<=.01)return null;return{p:[ru.x,ru.y,ru.z],s:.0028+.0030*zufall(i,6),a:al,c:[1,.80,.22]}},{boden:null});return z=>{b._z=z}}
// Festbühne mit Oma, Pfeffer, Gästen
export const HOCHB=(b,o={},g={})=>{const r=F.fest(b,o),gg=gaeste(b,g);return{r,gg}};
