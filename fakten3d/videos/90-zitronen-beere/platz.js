// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as MA from './markt.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,L,D,MA,marke,markePixel,aufGeo};
export const {mf}=L,{TISCH,PLATTE,PR,STAND,FASS,HAKEN,markt,tisch,brett}=MA,{FH,FR,ZL,LOCH,EINSLEER}=D;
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
export const huefte=(m,n,k=1)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*.215,1.02,.045),{finger:m._r_(-s*.55,-.55,.62),flaeche:m._r_(-s*.85,.1,-.5),ellbogen:m._r_(s*1,.0,-.55)});m.finger(n,.25,{dau:.1})};
export const verschraenkt=(m,h=1.20,z=.215)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.050:.055),h+(o?.045:-.02),z+(o?.050:-.02)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}};
// Ding so ausrichten: lokale Achsen z=vor, y=oben; Punkt p (lokal) liegt auf P
export const leg=(g,P,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(P).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
// Zitronenspalte am Mund: Kante zum Mund; tief = wie weit im Mund; Hand kneift die Schale von aussen/unten
export const spalteZu=(m,n,g,P,vor,auf,op={})=>{leg(g,P,vor,auf,op.p||[0,0,0]);const s=n==='l'?1:-1,q=g.localToWorld(V(s*.010,-.004,-.032));kneif(m,n,q,{finger:op.finger||m._r_(-s*.55,.55,-.55),flaeche:op.flaeche||m._r_(-s*.55,-.1,-.85),ellbogen:op.ellbogen||m._r_(s*.75,-.9,.10)},{zei:.40,dau:.42,mit:.50,...op.f})};
// Spalte fest in der Hand (ohne Mundbezug)
export const inHand=(m,n,g,o={})=>{const a=m.handpunkt(n,.128,.034),q=m.k['ha_'+n].getWorldQuaternion(new T.Quaternion());const H=m.form.hand[n],f=H.f.clone().applyQuaternion(q),p=H.p.clone().applyQuaternion(q);leg(g,a.addScaledVector(f,o.vor??.012),f.clone().addScaledVector(p,o.k??.3),p.clone().negate(),[0,0,-.028])};
// Zange in der Hand: Z = Spitze, D = Richtung nach vorn
export const zangeHalt=(m,n,g,Z,D,o={})=>{leg(g,Z,D,o.oben||V(0,1,0),[0,0,ZL]);const s=n==='l'?1:-1;umfass(m,n,g.localToWorld(V(0,0,.085)),{achse:D.clone().normalize(),flaeche:o.flaeche||m._r_(-s*.75,-.55,.1),ellbogen:o.ellbogen||m._r_(s*.75,-.8,-.35)},{r:.024,f:o.f??.52,dau:.35,A:.078})};
export const amGuertel=(m,g,s=-1)=>{const y=.965,q=m.k.huefte.getWorldQuaternion(new T.Quaternion()),c=m._r('huefte');const p=m.k.huefte.localToWorld(V(s*.215,y-c.y,.075-c.z));leg(g,p,V(s*.06,-1,.03).applyQuaternion(q),V(0,.0,1).applyQuaternion(q),[0,0,.03]);g.auf(0)};
export const setz=(g,p,ry=0,s)=>{g.position.set(...p);g.rotation.set(0,ry,0);if(s)g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
// Fassreihe nach Stand der Geschichte: Liste [Füllung, Gurken, gekippt]
export const STAENDE={voll:[[.93],[.93],[.93],[.93],[.93]],halb:[[.45,8],[.93],[.93],[.93],[.93]],schlange:[[0,0],[.45,8],[.93],[.93],[.93]],leer:[[0,0,1],[0,0],[0,0,1],[0,0],[0,0,1]],eine:[[0,0,1],[0,0],[0,0,1],[0,0],[.10,1]]};export const RI=[-1,1,1,1,1];
export const reihe=(b,st,o={})=>{const F=(o.nur||[0,1,2,3,4]).map(i=>{const f=D.fass(b,FASS[i],{i,zeichen:(o.zeichen||[]).includes(i)?(o.breite||.46):false,deckel:i===2&&st==='voll',yaw:o.yaw?.[i]??(i===0?-.12:i===2?-PI/2:-.2)});f.nr=i;return f});const setzen=(s,t=0)=>F.forEach(f=>{const [a,n=15,k=0]=STAENDE[s][f.nr];f.stell(a,n,k,t,RI[f.nr])});setzen(st);F.setze=setzen;F.st=st;return F};
// Gäste im Halbkreis: Liste [Name,x,z,yaw]
export const gaeste=(b,l)=>l.map(([n,x,z,y],i)=>{const m=L[n](b);m.o90={x,z,y,i};return m});
export const klatscht=(m,t,i=0,o={})=>{const {x,z,y}=m.o90,a=t*(8.2+.7*(i%3))+i*1.7,u=.5+.5*sin(a);steh(m,x,z,y,t+i,{beugen:.04,kopf:[-.05+.03*sin(a*.5),0,.05*sin(t*2+i)],...o});for(const [n,s] of [['l',1],['r',-1]]){m.hand(n,m._p(s*(.055+.07*u),1.22+.02*s,.33),{finger:m._r_(-s*.25,.75,.62),flaeche:m._r_(-s*1,0,.15),ellbogen:m._r_(s*.9,-.7,-.1)});m.finger(n,.08,{spreiz:.15})}};
export const jubelt=(m,t,i=0,o={})=>{const {x,z,y}=m.o90,a=t*(5.6+.5*(i%3))+i*1.9,h=Math.max(0,sin(a))**2;steh(m,x,z,y,t+i,{y:.05*h,beugen:-.02,kopf:[-.12,0,.06*sin(t*3+i)],...o});for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.30+.03*sin(a+s),1.78+.10*sin(a*1+s*.6),.16],[.15,1,.1],[-.2,0,1],[.9,-.3,-.1],.12,{spreiz:.4})};
export const schaut=(m,t,i=0,o={})=>{const {x,z,y}=m.o90;steh(m,x,z,y,t+i,o);if(i%3===0)for(const n of ['l','r'])huefte(m,n);else if(i%3===1)verschraenkt(m);else{frei(m,'l',[.05,1.10,.24],[-.95,.1,.1],[0,0,-1],[.8,-.7,0],.4);frei(m,'r',[.06,1.46,.20],[-.2,.95,-.2],[-.3,0,-1],[.6,-.8,.2],.45,{zei:.2})}};
// das saure Gesicht: Brauen kringeln, Lippen spitz
export const zitrone=(m,k,hoch=0)=>{m.brauen90?.(hoch,k*(m.name==='bernd'?1:.65));m.spitz?.(.85*k)};
// goldene Gurke umhängen: Tiefe aus der Kleidung gelesen
export const haenge=(g,m,o={})=>{const y0=m._r('hals').y-(o.tief??.155);let z=.09;for(const n in m.teile){if(!/hemd|schuerze|halstuch|tuch/.test(n))continue;const A=m.teile[n].geometry?.attributes.position;if(!A)continue;for(let i=0;i<A.count;i++)if(abs(A.getX(i))<.035&&A.getY(i)<y0+.01&&A.getY(i)>y0-.15)z=Math.max(z,A.getZ(i))}return g.traeger(m,y0,z+.010,o)};
// Beere auf der Zunge
export const zungenpunkt=(m,d=.010)=>{const a=achsen(m);return mund(m).addScaledVector(a.vor,d).addScaledVector(a.auf,-.006)};
// hockt hinter dem Fass; auf = 0 ganz unten … 1 Augen über dem Rand
export const lugt=(m,x,z,yaw,t,auf,o={})=>{hocke(m,x,z,yaw,t,{k:1.0+.25*(1-auf),beug:-.10+(o.beug||0),kopf:o.kopf||[-.05,0,0],neigen:o.neigen||0,drehen:o.drehen||0})};
