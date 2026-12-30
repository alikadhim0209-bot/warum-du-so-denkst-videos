// Gemeinsames: Kürzel, Haltungen, Zeiten aus dem Satzplan
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './buehne.js';import {mf} from './mienen.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,hocke,kniet,L,D,P,mf,marke,markePixel};
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);const {y,...p}=op;m.stehen(t,p);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Bildlage eines Punktes in Anteilen (0..1), für Messungen
export const bildlage=(b,p)=>{const q=p.clone().project(b.cam);return[(q.x+1)/2,(1-q.y)/2]};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const schultern=(m,k)=>{if(k)for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.20*k*s;m.k['sb_'+n].updateMatrixWorld(true)}};
export const leg=(g,Q,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(Q).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
const TZ=await (await fetch(new URL('./timing.json',import.meta.url))).json(),wn=w=>w.toLowerCase().replace(/^[^a-zäöüß]+/,'');
const wo2=(s,w,nr=0)=>{const S0=TZ.saetze[s];return w?S0.woerter.filter(q=>wn(q.w).startsWith(w.toLowerCase()))[nr]:S0.woerter[0]};
export const ZA=(s,w,nr)=>wo2(s,w,nr).start,ZE=(s,w,nr)=>wo2(s,w,nr).ende,SE=s=>TZ.saetze[s].woerter[TZ.saetze[s].woerter.length-1].ende,DAUER=TZ.dauer;
// Lücke zwischen Satz a und a+1: Versatz (zum Anfang von a+1) für Anteil u
export const lu=(a,u)=>+(-(ZA(a+1)-SE(a))*(1-u)).toFixed(3);
export const eul=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
export const wind=(m,v,t)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion()).invert(),l=V(...v).applyQuaternion(q);if(l.z<0)l.z*=.25;m.weh(l.toArray(),t)};
export const wurf=(A,B,D0,x)=>V(lerp(A.x,B.x,x/D0),A.y+(B.y-A.y+4.905*D0*D0)/D0*x-4.905*x*x,lerp(A.z,B.z,x/D0));
export const yawZu=(A,B)=>Math.atan2(B.x-A.x,B.z-A.z);
// ---------- Handy am rechten Ohr
const ohrLage=m=>{const A=achsen(m),y=A.auf.clone().addScaledVector(A.vor,-.42).addScaledVector(A.li,-.10).normalize(),z=A.li.clone();z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);return{p:m.k.kopf.getWorldPosition(V()).addScaledVector(A.li,-.106).addScaledVector(A.auf,.026).addScaledVector(A.vor,.018),q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}};
export const amOhr=(m,h,{ab=0}={})=>{m.updateMatrixWorld(true);const O=ohrLage(m);if(ab)O.p.addScaledVector(achsen(m).li,-ab);h.quaternion.copy(O.q);h.position.copy(O.p);h.updateMatrixWorld(true);const R=(a,c,d)=>V(a,c,d).applyQuaternion(O.q);flach(m,'r',O.p.clone().add(R(.002,-.030,-.005)),{finger:R(.42,1,0),flaeche:R(0,0,1),ellbogen:m._r_(-.8,-.75,.25)},.30,{zei:.18,dau:.35,spreiz:.02},.075,.016)};
// Handy vor der Brust in der rechten Hand, Bildschirm zu ihm; P Mitte des Handys
export const inHand=(m,h,Q,{hin,auf}={})=>{const z=(hin||m._r_(.1,.45,-.9)).clone().normalize(),y=(auf||m._r_(0,.9,.45));leg(h,Q,z,y);const q=h.quaternion,R=(a,c,d)=>V(a,c,d).applyQuaternion(q);flach(m,'r',Q.clone().add(R(0,-.062,-.005)),{finger:R(-.35,1,0),flaeche:R(0,0,1),ellbogen:m._r_(-.7,-.9,-.1)},.34,{zei:.25,dau:.45,spreiz:.02},.070,.016)};
// linke Hand rudert: große Kreise neben dem Körper
export const rudert=(m,t,{a=1,mitte=[.44,1.20,.24],per=.62}={})=>{const w=t/per*2*PI;frei(m,'l',[mitte[0]+.10*a*cos(w),mitte[1]+.17*a*sin(w),mitte[2]+.10*a*cos(w+.8)],[.55,.45+.5*sin(w+.5),.55],[-.25,-.5,.8],[.75,-.75,-.25],.16,{spreiz:.4,dau:-.1})};
// Gang mit gewählter Tiefe: Füße bleiben beim Aufsetzen stehen. s = Weg in m
export const tiefgang=(m,x,z,yaw,t,s,{tief=.4,beugen=.5,schritt=.42,breit=.13,hoch=.10,kopf=[-.45,0,0],neigen=0,drehen=0,wackel=.05,y=0,aus=.10}={})=>{wo(m,x,z,yaw,y);const ph=s/schritt,geh=o=>{const p=((ph+o)%2+2)%2;return p<1?{v:lerp(.5,-.5,p)*schritt,h:0}:{v:lerp(-.5,.5,(p-1)*(p-1)*(3-2*(p-1)))*schritt,h:sin(PI*(p-1))}};m.pose({tief:tief-.02*abs(sin(PI*ph)),beugen,neigen:neigen+wackel*sin(PI*ph),drehen,kopf,versatz:[.03*sin(PI*ph),0,-.05-.10*tief],atem:sin(t*3)});m.updateMatrixWorld(true);for(const [n,q,o] of [['l',1,0],['r',-1,1]]){const g=geh(o);m.fuss(n,m._p(q*breit,hoch*g.h,g.v+.02),{knie:m._p(q*(breit+aus+.12*tief),.6,1.2),spitze:.35*g.h})}m.updateMatrixWorld(true)};
// ---------- Aufbau einer Parkszene
export const park=(b,{leine,handschuh,finn=true,handy=true,...o}={})=>{const R=P.park(b,o);if(leine)R.G=P.geldleine(b);if(finn){R.m=L.finn(b);if(handy)R.hy=D.handy(b)}if(handschuh)R.H=P.handschuh(b).nur(handschuh);return R};
export const gaeste=(R,t)=>R.gaeste?.forEach(g=>g.tickG(t));
export const KAM0={p:[-.02,1.20,1.06],q:[.060,1.552,-.18],f:52};
