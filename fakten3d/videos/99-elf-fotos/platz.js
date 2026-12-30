// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './orte.js';import {foto,haelfte,fotoMat,FW,FH,kante} from './foto.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,foto,haelfte,fotoMat,FW,FH,kante,L,D,OR,marke,markePixel,aufGeo};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);const {y,...p}=op;m.stehen(t,p);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09,0));
// Schultern hoch (nach pose, vor hand)
export const schultern=(m,k)=>{if(k)for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.20*k*s;m.k['sb_'+n].updateMatrixWorld(true)}};
export const arme=(m,o={})=>{for(const n of ['l','r'])if(o[n]!==0)frei(m,n,...(o[n]||[[.22,.92,.10],[-.05,-1,.25],[-1,0,.1],[.7,-.3,-.7],.3]))};
export const huefte=(m,n,k=1)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*(m.hx||.215),1.02,.045),{finger:m._r_(-s*.55,-.55,.62),flaeche:m._r_(-s*.85,.1,-.5),ellbogen:m._r_(s*1,.0,-.55)});m.finger(n,.25,{dau:.1})};
export const verschraenkt=(m,h=1.20,z=.215)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.050:.055),h+(o?.045:-.02),z+(o?.050:-.02)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}};
// Ding so ausrichten: lokale Achsen z=vor, y=oben; Punkt p (lokal) liegt auf P
export const leg=(g,P,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(P).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
export const setz=(g,p,ry=0,s)=>{g.position.set(...p);g.rotation.set(0,ry,0);if(s)g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
// ---------- Film 99: Zeiten aus dem Satzplan (Anker zwischen Wörtern als Anteil der Lücke)
const TZ=await (await fetch(new URL('./timing.json',import.meta.url))).json(),wn=w=>w.toLowerCase().replace(/^[^a-zäöüß]+/,'');
const wo2=(s,w,nr=0)=>{const S0=TZ.saetze[s];return w?S0.woerter.filter(q=>wn(q.w).startsWith(w.toLowerCase()))[nr]:S0.woerter[0]};
export const ZA=(s,w,nr)=>wo2(s,w,nr).start,ZE=(s,w,nr)=>wo2(s,w,nr).ende;
// Anker für eine Szene mitten in einer Lücke: u = Anteil zwischen Ende von Wort A und Anfang von Wort B; Szene hängt an B
export const luecke=(A,B,u)=>+(-(ZA(...B)-ZE(...A))*(1-u)).toFixed(3);
export const cam=b=>b.cam.position.clone();
export const nurW=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// Wurf von A nach B in T Sekunden (Schwerkraft)
export const wurf=(A,B,T,x)=>V(lerp(A.x,B.x,x/T),A.y+(B.y-A.y+4.905*T*T)/T*x-4.905*x*x,lerp(A.z,B.z,x/T));

// sitzt auf einer Fläche der Höhe h, Blick +z
export const sitzt=(m,x,z,yaw,t,{h=.46,beugen=.05,kopf=[0,0,0],neigen=0,drehen=0,vor=.42,hopp=0}={})=>{wo(m,x,z,yaw);const H=m._r('os_l').y+m.sohle;m.pose({tief:H-h-.085-hopp,beugen,kopf,neigen,drehen,atem:sin(t*2)});m.fuss('l',m._p(.11,0,vor),{knie:m._p(.15,.7,1.4)});m.fuss('r',m._p(-.11,0,vor-.05),{knie:m._p(-.15,.7,1.4)});m.updateMatrixWorld(true)};
// Hände in die Hüften
export const hueften=(m)=>{for(const n of ['l','r'])huefte(m,n)};
export const eul=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));

export const ENDE=TZ.dauer??TZ.gesamt??69.326;
export const absZ=(b,t)=>b.von+t;
export const saetze=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// Wind auf das Haar: Weltvektor in Metern an der Spitze
export const wind=(m,v,t)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion()).invert();const L=V(...v).applyQuaternion(q);if(L.z<0)L.z*=.35;m.weh(L.toArray(),t)};
export const ohr=(m,s)=>m.k.kopf.localToWorld(V(s*.084,.052,-.004));
export const beb=(t,T0,a=1,d=3,f=1)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*70*f);

// ---------- Film 99
const Y1=V(0,1,0);
// Foto in den Raum stellen: Mitte P, Vorderseite zeigt nach N, oben nach O
export const stell=(f,P,N,O=Y1)=>leg(f,P,N,O);
// Blattkante halten: R Punkt auf der Kante, ein = Richtung in das Blatt, N = Seite, auf der der Daumen liegt. Finger flach dahinter
export const haltAn=(m,n,R,ein,N,{fi,ell,A=.082,B=.027,w=.03,dau=.42,rueck=.20}={})=>{const k=m.scale.x,s=n==='l'?1:-1,Nn=N.clone().normalize(),F=(fi||ein).clone();F.addScaledVector(Nn,-F.dot(Nn)).normalize().addScaledVector(Nn,-rueck).normalize();const Z=R.clone().addScaledVector(Nn,-.002),h=Z.clone().addScaledVector(F,-A*k).addScaledVector(Nn,-B*k),op={finger:F,flaeche:Nn.clone().addScaledVector(F,rueck).normalize(),ellbogen:ell||m._r_(s*.8,-.9,-.2)};for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,w,{dau,spreiz:-.9});m.updateMatrixWorld(true);if(i<3)h.add(Z.clone().sub(m.handpunkt(n,A,B)))}};
// Hand greift ein Foto am Rand: (u,v) Randpunkt, Daumen auf der Seite 'vorn' (+1 = Bildseite), die vier Finger liegen dahinter an
export const amRand=(m,n,f,u,v,{ell,vorn=1,fi,fl,dau,w,A,tief,z}={})=>{const R=f.pt(u,v),q=f.getWorldQuaternion(new T.Quaternion()),N=V(0,0,1).applyQuaternion(q);let se=vorn;if(fl)se=fl.dot(N)>0?1:-1;const ein=f.pt(clamp(u,.5-abs(v-.5)*.0,.5),v).sub(R);if(ein.lengthSq()<1e-6)ein.copy(f.pt(.5,.5)).sub(R);haltAn(m,n,R,ein.normalize(),N.multiplyScalar(se),{fi:fi||ein.clone().multiplyScalar(.8).addScaledVector(Y1,.55),ell,...(dau!=null?{dau}:{}),...(w!=null?{w}:{}),...(A?{A}:{})})};
export const gehen=(m,A,B,t,T0,T1,{yaw,laenge=.62,rennen=0,beugen=.05}={})=>{const u=s1(t,T0,T1),d=Math.hypot(B[0]-A[0],B[1]-A[1]),w=Math.atan2(B[0]-A[0],B[1]-A[1]);wo(m,lerp(A[0],B[0],u),lerp(A[1],B[1],u),yaw??w);m.gehen(m.gehPhase(u*d,{laenge}),{laenge,rennen,beugen});m.updateMatrixWorld(true);return u};
export const blick=(m,b,k=.85)=>m.schau(cam(b),k);
export const max0=x=>x>0?x:0;
export const GE=(m,dz=0)=>haut(m,0,6.8,dz);
