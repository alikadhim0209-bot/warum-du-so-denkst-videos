// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './orte.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,L,D,OR,marke,markePixel,aufGeo};
export const {mf}=L;export {huhn} from './huhn.js';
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
// ---------- Film 95: Zeiten aus dem Satzplan (Anker zwischen Wörtern als Anteil der Lücke)
const TZ=await (await fetch(new URL('./timing.json',import.meta.url))).json(),wn=w=>w.toLowerCase().replace(/^[^a-zäöüß]+/,'');
const wo2=(s,w,nr=0)=>{const S0=TZ.saetze[s];return w?S0.woerter.filter(q=>wn(q.w).startsWith(w.toLowerCase()))[nr]:S0.woerter[0]};
export const ZA=(s,w,nr)=>wo2(s,w,nr).start,ZE=(s,w,nr)=>wo2(s,w,nr).ende;
// Anker für eine Szene mitten in einer Lücke: u = Anteil zwischen Ende von Wort A und Anfang von Wort B; Szene hängt an B
export const luecke=(A,B,u)=>+(-(ZA(...B)-ZE(...A))*(1-u)).toFixed(3);
// ---------- Statisten: immer in Bewegung, nie hängende Arme. art: tanz klatsch jubel staun
export const statist=(m,x,z,yaw,t,i=0,art='tanz',o={})=>{const w=sin(t*(o.takt||5.4)+i*1.9),v=cos(t*2.7+i),hp=art==='jubel'?.10*abs(sin(t*5+i)):0;wo(m,x,z,yaw,(o.y||0)+hp);m.pose({tief:.035+.03*abs(w)*(hp?0:1)+(o.tief||0),beugen:.03+(o.beugen||0),neigen:.045*w,drehen:.08*v,versatz:[.022*w,0,0],atem:sin(t*2),kopf:[.03*w,.08*v,.05*w]});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.12,hp?0:.03*Math.max(0,s*w),0),{spitze:hp?.4:0});m.updateMatrixWorld(true);
  for(const [n,s] of [['l',1],['r',-1]]){const q=sin(t*5.4+i*1.9+(s>0?0:2));if(art==='tanz')frei(m,n,[.30+.03*q,1.12+.09*q,.24],[-.2,.55,.75],[-.6,-.1,-.5],[.8,-.7,-.3],.45);else if(art==='klatsch')frei(m,n,[.055+.05*(1-abs(sin(t*9+i))),1.24,.30],[-.05,.9,.45],[-1,0,-.05],[.9,-.6,-.1],.12);else if(art==='jubel')frei(m,n,[.34,1.84+.05*q,.14],[.2,1,.1],[0,.1,1],[.8,-.2,-.4],.2,{spreiz:.4});else frei(m,n,[.10+.02*q,1.30,.24],[-.3,.85,.2],[-.6,.1,-.8],[.8,-.8,-.2],.35)}m.updateMatrixWorld(true)};
export const lachend=(m,t,i=0,n='strahltw',k=1.35)=>mf(m,t,[[0,n,k]],{kopf:false,lidschlag:true});
export const cam=b=>b.cam.position.clone();
export const nurW=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// Wurf von A nach B in T Sekunden (Schwerkraft)
export const wurf=(A,B,T,x)=>V(lerp(A.x,B.x,x/T),A.y+(B.y-A.y+4.905*T*T)/T*x-4.905*x*x,lerp(A.z,B.z,x/T));

// sitzt auf einer Fläche der Höhe h, Blick +z
export const sitzt=(m,x,z,yaw,t,{h=.46,beugen=.05,kopf=[0,0,0],neigen=0,drehen=0,vor=.42,hopp=0}={})=>{wo(m,x,z,yaw);const H=m._r('os_l').y+m.sohle;m.pose({tief:H-h-.085-hopp,beugen,kopf,neigen,drehen,atem:sin(t*2)});m.fuss('l',m._p(.11,0,vor),{knie:m._p(.15,.7,1.4)});m.fuss('r',m._p(-.11,0,vor-.05),{knie:m._p(-.15,.7,1.4)});m.updateMatrixWorld(true)};
// Hände in die Hüften
export const hueften=(m)=>{for(const n of ['l','r'])huefte(m,n)};
// Hühnerkopf frei in der Welt setzen (nach h.miene)
export const kopfWelt=(h,P,q)=>{const K=h.kopf.parent;K.updateWorldMatrix(true,false);h.kopf.position.copy(K.worldToLocal(P.clone()));h.kopf.quaternion.copy(K.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));h.kopf.updateMatrixWorld(true)};
export const kopfHeim=h=>h.kopf.quaternion.identity();
export const eul=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
