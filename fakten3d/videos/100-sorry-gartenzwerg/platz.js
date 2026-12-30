// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './ort.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,L,D,OR,marke,markePixel,aufGeo};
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
// ---------- Film 100: Zeiten aus dem Satzplan (Anker zwischen Wörtern als Anteil der Lücke)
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

export const ENDE=TZ.dauer??TZ.gesamt??69.02;
export const absZ=(b,t)=>b.von+t;
export const wind=(m,v,t)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion()).invert();const L=V(...v).applyQuaternion(q);m.weh(L.toArray(),t)};
export const beb=(t,T0,a=1,d=3,f=1)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*70*f);
export const saetze=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// ---------- Film 100
export const Pw=(g,p)=>g.localToWorld(V(...p));
export const look=(b,o={})=>b.look('warm',{farbtreu:.82,bloom:.20,kontrast:1.03,vignette:.14,...o});
// Haltung mit Händen: L/R = [[x,y,z],finger,fläche,ellbogen,krümmung]
export const H=(m,l,r)=>{if(l)frei(m,'l',...l);if(r)frei(m,'r',...r)};
export const HR={hoch:[[.30,1.52,.24],[.25,1,.15],[-.1,0,1],[.8,-.5,-.3],.15,{spreiz:.4}],brust:[[.10,1.20,.23],[-.75,.55,-.1],[.1,0,-1],[.8,-.7,.1],.25],mund:[[.045,1.42,.17],[-.55,.80,0],[0,.1,-1],[.7,-.8,.2],.3],huefte:[[.24,.98,.03],[-.5,-.5,.6],[-.85,.1,-.5],[1,0,-.55],.25],offen:[[.32,1.05,.26],[.35,.2,.9],[-.15,1,.1],[.7,-.6,-.4],.2,{spreiz:.3}],vorB:[[.055,1.08,.24],[-.92,.15,-.2],[.05,.15,-1],[.85,-.6,0],.35],haeng:[[.27,.90,.06],[-.05,-1,.2],[-1,0,.1],[.7,-.3,-.7],.3]};
export const hmix=(a,b,u)=>{u=clamp(u);const f=(x,y)=>x.map((v,i)=>lerp(v,y[i],u));return[f(a[0],b[0]),f(a[1],b[1]),f(a[2],b[2]),f(a[3],b[3]),lerp(a[4],b[4],u),u<.5?a[5]||{}:b[5]||{}]};
export const versch=(a,d)=>[a[0].map((v,i)=>v+d[i]),...a.slice(1)];
// rennt an Ort (x,z) mit Blick yaw; ph = Schrittphase
export const rennt=(m,x,z,yaw,s,{laenge=1.15,rennen=1,beugen=.18,ph0=0,y=0,drehen=0}={})=>{wo(m,x,z,yaw,y);m.gehen(ph0+m.gehPhase(s,{laenge}),{laenge,rennen,beugen,drehen});m.updateMatrixWorld(true)};
export const hopser=(t,L)=>{for(const [a,T1] of L)if(t>=a&&t<=a+T1){const x=t-a;return 4.905*x*(T1-x)}return 0};

// Innenklinke der Haustür von Frau Lind, mit der rechten Hand von innen
export const klinke=(g,m,f=.5)=>{const P=g.tuer.localToWorld(V(.765,1.055,-.074)),q=g.tuer.getWorldQuaternion(new T.Quaternion());umfass(m,'r',P,{achse:V(-1,0,0).applyQuaternion(q),flaeche:V(0,0,1).applyQuaternion(q).add(V(0,-.35,0)),ellbogen:m._r_(-.8,-.8,-.2)},{r:.012,f,dau:.4})};
export const tz=(g,a)=>{g.tuer.rotation.y=a;g.tuer.updateMatrixWorld(true)};
// Mütze steckt in Uwes Brusttasche: nur die Spitze schaut heraus (gleiche Lage in allen Bildern); tief = rutscht weiter hinein
export const inTasche=(hu,u,tief=0)=>{const e=u.rotation.y-.05;hu.visible=tief<.085;hu.innen.scale.z=.36;hu.innen.rotation.z=.12;hu.schnitt(.088+tief);hu.position.copy(u.taschP(0,-.004).add(V(0,-.095-tief,0)));hu.quaternion.copy(eul(0,e,0));hu.updateMatrixWorld(true)};
// linke Hand hält die Mütze an der Spitze zwischen Daumen und Zeigefinger. Z = Griffpunkt; r = rechte Hand flach darunter (0..1)
export const haltMuetze=(u,hu,Z,{r=1,breit=1,ab=false}={})=>{kneif(u,'l',Z,{finger:u._r_(-.62,-.42,.30),flaeche:u._r_(-.25,-.55,-.8),ellbogen:u._r_(.9,-.45,.15)},{mit:.7,rin:.85,kle:.9});const q=eul(0,u.rotation.y,0);if(ab)return;hu.visible=true;hu.quaternion.copy(q);hu.innen.scale.z=breit;hu.innen.rotation.z=0;hu.position.copy(Z).sub(V(0,.156,-.0165*breit).applyQuaternion(q));hu.updateMatrixWorld(true);
  const T0=hu.position.clone().add(V(0,-.004,0)),op={finger:u._r_(.78,.05,.50),flaeche:u._r_(0,1,.05),ellbogen:u._r_(-.8,-.85,-.1)};if(r>=1)flach(u,'r',T0,op,.22,{dau:.1});else armMisch(u,'r',()=>frei(u,'r',[.20,1.02,.21],[-.6,.1,.8],[-.6,.2,-.8],[.8,-.7,-.2],.35),()=>flach(u,'r',T0,op,.22,{dau:.1}),r)};
