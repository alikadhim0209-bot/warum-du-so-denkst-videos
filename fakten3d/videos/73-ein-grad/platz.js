// Gemeinsames für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './buero.js';import * as W from 'welt';
import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {W,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,hook,L,D,P,marke,markePixel,aufGeo};
export const {mf}=L;
export const S=(name,satz,bau,wort,versatz,nr)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const SITZ=.475;
export const sitzt=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,op.hoehe??SITZ,{beugen:.06,...op});m.updateMatrixWorld(true)};
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.08,ab:.13,beuge:.06,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,0);
export const mess=(b,o,t,n)=>{if(b.H<600)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const huefte=(m,n,{r=.19,h=.12}={})=>{const s=n==='l'?1:-1,k=m.k.huefte.getWorldPosition(V());flach(m,n,k.add(m._r_(s*r,h,.02)),{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.25,{dau:.1})};
// Haltungsmischung für beliebige Teile: u = Anteil B
export const teil=(u,a,c)=>lerp(a,c,clamp(u));
// Stuhl unter die sitzende Figur: Sitzmitte bei der Figur
export const stuhlAn=(st,m,dz=-.0)=>{const q=m.quaternion;st.position.copy(m.position).add(V(0,0,dz).applyQuaternion(q));st.quaternion.copy(q)};
export const huepfer=(t,T0,d,h=.05)=>{const u=(t-T0)/d;return u<=0||u>=1?0:4*h*u*(1-u)};
// Finger hoch (Drohen / Zeigen): Hand bei Punkt p in Figurkoordinaten
export const drohen=(m,n,p,{kipp=0,fl=[-.45,0,1]}={})=>{frei(m,n,p,[-.05,1,.12+kipp],fl,[.75,-.65,-.05],.92,{zei:.03,mit:.95,rin:.95,kle:.95,dau:.75})};
export const blick=(b,m,k=.6)=>m.schau(b.cam.position,k);
export const K0m=(()=>{const [p,z,f]=P.K0;return[[-p[0],p[1],p[2]],[-z[0],z[1],z[2]],f]})();
const e3=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
// Bauchlage: Becken bei p (Welt), Blickrichtung yaw, auf = Aufrichten des Oberkörpers, beine: Füße in Figurkoordinaten [x,y,z] relativ zum Becken
export const liegen=(m,p,yaw,t,{kipp=1.38,auf=.55,kopf=[-.35,0,0],strampel=.10,ph=0,knie=.0,dreh=0,neig=0}={})=>{m.position.set(p[0],0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.pose({atem:sin(t*1.9),beugen:0,kopf});const h=m.k.huefte;h.rotation.set(kipp,dreh,neig,'YXZ');h.position.set(0,p[1]/m.scale.y,0);const w={bauch:.24,bauch2:.24,brust1:.26,brust:.26};for(const n in w){const r=m.k[n].rotation;r.x-=auf*w[n]}m.k.hals.rotation.x-=auf*.25;m._um0();
  for(const [n,s] of [['l',1],['r',-1]]){const c=t*9+ph+(s>0?0:PI),K=m._p(s*(.10+.02*sin(c)),p[1]+strampel*sin(c)+.02+knie*.34,-.74+knie*.26);m._glied('os_'+n,'us_'+n,'fu_'+n,K,m._r_(.1*s,-1,.25));m._drallVerteilen('os_'+n,'us_'+n);const f=m._r_(0,-.35+.8*knie,-1).normalize(),u=m._r_(0,1,-.3);u.addScaledVector(f,-u.dot(f)).normalize();u.negate();m._welt(m.k['fu_'+n],new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u.clone().cross(f),u,f)));m.finger(n,.26,{zei:.18,kle:.32,dau:.3})}m.updateMatrixWorld(true)};
// Hand am Drehknopf: a = Reglerstellung -1..1; f0 = Fingerrichtung (lokal am Regler, in der Ebene, Winkel ab oben)
export const amKnopf=(m,n,re,{w0=.5,ell,tief=.036,f=.40,mit=1,zur=0,kipp=-.18,je={}}={})=>{re.updateWorldMatrix(true,true);const q=re.getWorldQuaternion(new T.Quaternion()),a=w0-(re.a||0)*mit,fi=V(sin(-a)*-1,cos(a),kipp).applyQuaternion(q).normalize(),fl=V(0,0,-1).applyQuaternion(q),P=re.localToWorld(V(-sin(a)*zur,-cos(a)*zur,D.RT+tief));return flach(m,n,P,{finger:fi,flaeche:fl,ellbogen:ell||m._r_((n==='l'?1:-1)*.7,-.8,-.1)},f,{spreiz:.55,dau:.42,kle:.36,...je},.078,.018)};
// Hand hält den Regler am Rand: Finger flach auf der Rückseite, Daumen vorn. s = Seite am Regler (-1 | 1, lokal x), dy = Höhe
export const amRand=(m,n,re,s,{dy=-.02,ell,hoch=.25,tief=.004,rein=.050,unten=false}={})=>{re.updateWorldMatrix(true,true);const q=re.getWorldQuaternion(new T.Quaternion()),R=(x,y,z)=>V(x,y,z).applyQuaternion(q),P=unten?re.localToWorld(V(s*.03,-D.RB/2+rein,-tief)):re.localToWorld(V(s*(D.RB/2-rein),dy,-tief));return flach(m,n,P,{finger:unten?R(-s*.1,1,0).normalize():R(-s,hoch,0).normalize(),flaeche:R(0,0,1),ellbogen:ell||m._r_((n==='l'?1:-1)*.7,-.8,-.2)},.06,{dau:.55,spreiz:.1},.085,.020)};
// Untergriff: Handfläche unter der unteren Kante, Finger hinten hoch, Daumen vorn. x = Stelle an der Kante (lokal)
export const amUnten=(m,n,re,x,{ell,z=.040,f=.55,dau=.15}={})=>{re.updateWorldMatrix(true,true);const q=re.getWorldQuaternion(new T.Quaternion()),R=(x,y,z)=>V(x,y,z).applyQuaternion(q);return flach(m,n,re.localToWorld(V(x,-D.RB/2-.002,z)),{finger:R(-Math.sign(x)*.45,.35,-1).normalize(),flaeche:R(0,1,.2).normalize(),ellbogen:ell||m._r_((n==='l'?1:-1)*.5,-1,-.1)},f,{dau,spreiz:.08},.078,.018)};
// Rand von der Vorderseite her halten (Rückseite zeigt zur Kamera): Handflächen auf der Front, Daumen am Rand
export const amRandV=(m,n,re,s,{dy=0,ell,rein=.030,luft=.004}={})=>{re.updateWorldMatrix(true,true);const q=re.getWorldQuaternion(new T.Quaternion()),R=(x,y,z)=>V(x,y,z).applyQuaternion(q);return flach(m,n,re.localToWorld(V(s*(D.RB/2-rein),dy,D.RT+luft)),{finger:R(-s,.35,0).normalize(),flaeche:R(0,0,-1),ellbogen:ell||m._r_((n==='l'?1:-1)*.8,-.7,-.2)},.10,{dau:.5,spreiz:.1},.085,.020)};
export const legR=(re,p,r=[0,0,0])=>{re.position.set(...(p.isVector3?p.toArray():p));re.rotation.set(r[0],r[1],r[2],'YXZ');re.updateMatrixWorld(true)};
// Zittern
export const zitter=(t,a=1)=>a*(.55*sin(t*61)+.45*sin(t*83+1));
export const puls=(t,T0,d)=>{const u=(t-T0)/d;return u<=0||u>=1?0:sin(PI*u)};
export const fall=(t,T0)=>4.905*Math.max(0,t-T0)**2;
// Gehen auf Bahn mit Füßen am Boden; u 0..1
export const wegGeh=(m,A,B,u,{laenge=.55,yaw,ph=0,beugen=.04}={})=>{const a=V(A[0],0,A[1]),c=V(B[0],0,B[1]),L_=a.distanceTo(c),e=clamp(u);m.position.copy(a.lerp(c,e));m.rotation.set(0,yaw??Math.atan2(B[0]-A[0],B[1]-A[1]),0);m.updateMatrixWorld(true);m.gehen(ph+m.gehPhase(L_*e,{laenge}),{laenge,beugen});m.updateMatrixWorld(true)};
// zwei weiche Schalenden, die von der Brust frei nach unten hängen (für Bauchlage und starkes Beugen)
export const schalenden=(b)=>{const E=[0,1].map(()=>D.band(b,{farbe:L.TUERKIS,n:24}));E.forEach(e=>{e.material=new T.MeshStandardMaterial({color:'#12958f',roughness:.95,side:T.DoubleSide})});return(m,t,{l=.30,an=1,dreh=0}={})=>{const h=m.k.hals.getWorldPosition(V());const v=m._r_(0,0,1);E.forEach((e,i)=>{e.visible=an>0;const A=h.clone().addScaledVector(m.k.brust.localToWorld(V(0,.0,.13)).sub(m.k.brust.localToWorld(V())),.62).add(V(0,-.02,0)),s=i?1:-1,sw=.018*sin(t*5+i*1.3),seit=m._r_(s*.035,0,0);A.add(seit);const P=[A,A.clone().add(V(0,-l*.33,0)).addScaledVector(v,sw*.4),A.clone().add(V(0,-l*.66,0)).addScaledVector(v,sw*.9),A.clone().add(V(0,-l*(1-.12*i),0)).addScaledVector(v,sw*1.6)];e.setze([[P[0],.045],[P[1],.062],[P[2],.068],[P[3],.070]],{quer:m._r_(.75,0,.65*s),welle:.6,t})})}};
// Zweierbild am Regler: Nora steht links, K1 zeigt sie und den Regler; K1m gespiegelt für Murat
export const K1=[[.55,1.56,2.30],[-.13,1.40,.30],37],K1m=[[-.55,1.60,2.30],[.13,1.42,.30],37];
