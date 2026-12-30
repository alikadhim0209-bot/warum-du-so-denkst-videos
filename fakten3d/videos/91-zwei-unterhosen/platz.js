// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {reich,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet,kriecht} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as F from './feld.js';import {hose,fall,faeden} from './hose.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {reich,T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,kriecht,L,D,F,hose,fall,faeden,marke,markePixel,aufGeo};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);const {y,...p}=op;m.stehen(t,p);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09,0));
export const schultern=(m,k)=>{if(k)for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.20*k*s;m.k['sb_'+n].updateMatrixWorld(true)}};
export const huefte=(m,n)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*.215,1.02,.045),{finger:m._r_(-s*.55,-.55,.62),flaeche:m._r_(-s*.85,.1,-.5),ellbogen:m._r_(s*1,.0,-.55)});m.finger(n,.25,{dau:.1})};
export const verschraenkt=(m,h=1.20,z=.215)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.050:.055),h+(o?.045:-.02),z+(o?.050:-.02)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}};
// Ding ausrichten: lokale Achsen z=vor, y=oben; Punkt p (lokal) liegt auf P
export const leg=(g,P,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(P).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
// Stab (Achse lokal y, 0 = unteres Ende) mit zwei Händen halten: P = Punkt der oberen Hand, U = Richtung nach unten
export const stiel=(g,P,U,h,dreh=0)=>{const y=U.clone().normalize().negate();g.quaternion.setFromUnitVectors(V(0,1,0),y);if(dreh)g.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),dreh));g.position.copy(P).addScaledVector(y,-h);g.updateMatrixWorld(true);return g};
export const greifStiel=(m,n,g,h,o={})=>{const s=n==='l'?1:-1;const a=V(0,1,0).applyQuaternion(g.quaternion);if(o.um)a.negate();for(let i=0;i<14;i++){const P=g.localToWorld(V(0,h,0));if(reich(m,n,P,.975)===P)break;h+=.01}umfass(m,n,g.localToWorld(V(0,h,0)),{achse:a,flaeche:o.flaeche||m._r_(-s*.3,-.1,1),ellbogen:o.ellbogen||m._r_(s*.9,-.5,-.3)},{r:.017,f:.72,dau:.55,...o.f})};
export const leute=(b,l,o={})=>l.map(([n,x,z,y],i)=>{const m=L[n](b,o);m.o91={x,z,y,i};return m});
export const klatscht=(m,t,i=0,o={})=>{const {x,z,y}=m.o91,a=t*(8.2+.7*(i%3))+i*1.7,u=.5+.5*sin(a);steh(m,x,z,y,t+i,{beugen:.04,kopf:[-.05+.03*sin(a*.5),0,.05*sin(t*2+i)],...o});for(const [n,s] of [['l',1],['r',-1]]){m.hand(n,m._p(s*(.055+.07*u),1.22+.02*s,.33),{finger:m._r_(-s*.25,.75,.62),flaeche:m._r_(-s*1,0,.15),ellbogen:m._r_(s*.9,-.7,-.1)});m.finger(n,.08,{spreiz:.15})}};
export const jubelt=(m,t,i=0,o={})=>{const {x,z,y}=m.o91,a=t*(5.6+.5*(i%3))+i*1.9,h=Math.max(0,sin(a))**2;steh(m,x,z,y,t+i,{y:(o.y0||0)+.05*h,beugen:-.02,kopf:[-.12,0,.06*sin(t*3+i)]});for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.30+.03*sin(a+s),1.72+.10*sin(a+s*.6),.16],[.15,1,.1],[-.2,0,1],[.9,-.3,-.1],.12,{spreiz:.4})};
export const schaut=(m,t,i=0,o={})=>{const {x,z,y}=m.o91;steh(m,x,z,y,t+i,o);if(i%3===0)for(const n of ['l','r'])huefte(m,n);else if(i%3===1)verschraenkt(m);else{frei(m,'l',[.05,1.10,.24],[-.95,.1,.1],[0,0,-1],[.8,-.7,0],.4);frei(m,'r',[.06,1.46,.20],[-.2,.95,-.2],[-.3,0,-1],[.6,-.8,.2],.45,{zei:.2})}};
// sprechen: nur Wörter von..bis (Index) eines Satzes
export const spricht=(m,b,t,...L)=>m.reden(t,{worte:L.flatMap(([s,a=0,e=99])=>b.worte(s).slice(a,e))});
// Hand auf Weltpunkt; Richtungen in Weltachsen
export const hw=(m,n,P,fi,fl,el,f=.25,je={})=>{m.hand(n,reich(m,n,P),{finger:V(...fi),flaeche:V(...fl),ellbogen:V(...el)});m.finger(n,f,je)};
// Punkt im Bild: x,y in -1..1 (Rand), d = Abstand entlang der Blickachse
export const strahl=(b,x,y,d)=>{const c=b.cam;c.updateMatrixWorld(true);const h=Math.tan(c.fov*PI/360)*d;return V(x*h*c.aspect,y*h,-d).applyMatrix4(c.matrixWorld)};
// Stoff in der Faust: Punkt, an dem die geschlossene Hand den Bund hält
export const halt=(m,n,P,op,w={})=>kneif(m,n,P,op,{zei:.62,mit:.72,rin:.82,kle:.86,dau:.42,...w});
// Spaten mit beiden Händen: U = obere Hand (Welt), Z = Richtung vom Griff zum Blatt; n = obere Hand
export const spatenHalt=(m,g,U,Z,dreh=0,o={})=>{const n=o.n||'r',q=n==='r'?'l':'r';stiel(g,U,Z,D.SPH-.10,dreh);greifStiel(m,n,g,D.SPH-.115,{um:o.umO??false,...o.oben});greifStiel(m,q,g,o.h??.56,{um:o.umU??false,...o.unten})};
const SK=[[0,[.42,.10,.10],-.1],[.16,[.44,-.02,.06],-.1],[.30,[.38,.20,.14],.1],[.48,[.10,.42,.02],.3],[.58,[-.02,.30,-.02],2.4],[.72,[.06,.34,.02],2.2],[.86,[.36,.30,.10],.2],[1,[.42,.10,.10],-.1]];
// schaufelt im Takt: Blattspitze relativ zur Lochmitte, s = Seite des Erdhaufens. gibt Phase 0..1 und Nummer zurück
export const schaufelt=(m,g,t,[hx,hz],s,{T0=0,per=.95,n=3,beug=.42}={})=>{const x=clamp((t-T0)/per,0,n-.0001),ph=t<T0?0:x%1,k=kf(ph,SK.map(([a,p,d])=>[a,[...p,d]]));const Zp=V(hx+s*k[0],Math.max(.02,k[1]),hz+k[2]);const la=s1(ph,.26,.48)*(1-s1(ph,.62,.86));
  m.pose({beugen:beug-.10*la+.06*sin(t*2),drehen:-s*.0+s*.42*(1-la)*1,neigen:-s*.05,tief:.07+.05*(1-la),kopf:[-.10,s*.10*(1-la),0],atem:sin(t*3)});m.fuss('l',m._p(.17,0,.06));m.fuss('r',m._p(-.17,0,-.04));m.updateMatrixWorld(true);
  const o=m._p(-s*.20+s*.06*(1-la),1.06+.05*la,.20-.02*la),Zr=Zp.clone().sub(o);spatenHalt(m,g,o,Zr,k[3]*s,{n:s>0?'r':'l',h:.83});return{ph,nr:Math.floor(x),wurf:T0+per*(Math.floor(x)+.55),Zp}};
// Erde, die ins Loch fällt: w = Wurfzeiten
export const faelltRein=(b,n,farben,[hx,hz],s,W0,{r=[.010,.03],y0=.36,tief=-.18,streu=.14,saat=1}={})=>{const g=new T.DodecahedronGeometry(1,0),m=b.viele(n,g,new T.MeshStandardMaterial({color:'#fff',roughness:1,flatShading:true}),(i,t)=>{const w=W0[i%W0.length]+.10*zufall(i,saat),a=t-w;if(a<0)return null;const x=hx+s*.04+streu*(zufall(i,saat+1)-.5)*2*(.6+a*.7),z=hz+streu*(zufall(i,saat+2)-.5)*2,yb=tief+.10*zufall(i,saat+3),y=y0+.4*zufall(i,saat+4)*a*0-4.9*a*a*(1-.0),q=lerp(r[0],r[1],zufall(i,saat+5)**2);const zu=y<=yb;return{p:[x,zu?yb:y,z],r:[zufall(i,saat+6)*6+(zu?0:a*8),zufall(i,saat+7)*6,0],s:[q*1.2,q*.8,q]}});const c=new T.Color();for(let i=0;i<n;i++)m.setColorAt(i,c.set(farben[i%farben.length]).multiplyScalar(.85+.4*zufall(i,saat+8)));return m};
// flach liegend im Loch, folgt der Mulde
// Hose lehnt an der hinteren Lochwand: Bund oben am Rand, Beinlöcher zur Kamera; C = Mitte Bund, kipp = Neigung nach vorn unten
export const lehnt=(C,ry,kipp=.84,k=1)=>{const F0=fall.front(0,{a:.25}),q=new T.Quaternion().setFromEuler(new T.Euler(-kipp,ry,0,'YXZ'));return(P,s,u,v)=>{F0(P,s,u,v);P.multiplyScalar(k).applyQuaternion(q).add(C)}};
export const liegt=(C,ry,o={})=>(P,s,u,v)=>{const {k=.88,hohl=1.6,falt=.016}=o;const a=u*PI/2;const w=v<.5?1:1;let x=F.HWf(v)*sin(a)*k,z=(v-.45)*.36*k;const c=cos(ry),q=sin(ry);const X=x*c+z*q,Z=-x*q+z*c;P.set(C.x+X,C.y+hohl*(X*X+Z*Z)+(s>0?.012:0)+falt*(sin(u*6+v*3)+sin(v*9+u*2))*.5+falt,C.z+Z)};
export const haende=(m,u=.5)=>{for(const n of ['l','r'])m.finger(n,u)};
