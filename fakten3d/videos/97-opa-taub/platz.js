// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './orte.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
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
// ---------- Film 97: Zeiten aus dem Satzplan (Anker zwischen Wörtern als Anteil der Lücke)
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

export const ENDE=TZ.dauer??TZ.gesamt??71.364;
export const absZ=(b,t)=>b.von+t;
// ---------- Film 97: Küche mit Turm und Tuch
export const kuecheMitTurm=(b,o={})=>{const O=OR.kueche(b,o);O.tu=D.turm(b,{schmutz:o.schmutz!==false,saat:o.schmutz===false?2:1,n:o.n||(o.oben?34:38)});O.tu.position.set(0,OR.TH,-.075);if(o.tuch!==false){O.tw=D.geschirrtuch(b);O.tw.position.set(...TW);O.tw.rotation.y=TWR}O.wiege=(t,k=1,ph=0)=>O.tu.schwank(.075*k*sin(t*2.3+ph),.03*k*sin(t*1.7+ph+1),.020*k*sin(t*3.7+ph));return O};
export const TW=[.0,OR.TH+.001,.222],TWR=.05;
// Rudi im Sessel. bein: 0 beide am Boden, 1 rechtes Bein über dem linken; wipp = Fuß wippt
export const imSessel=(m,t,{bein=0,wipp=0,x=OR.SE[0],z=OR.SE[1]+.12,h=.455,stampf=0,...o}={})=>{sitzt(m,x,z,0,t,{h,vor:.44,beugen:-.08,...o});if(bein>0){const w=.05*wipp*sin(t*6);m.fuss('r',m._p(lerp(-.11,.19,bein),lerp(0,.34,bein)+w,lerp(.39,.56,bein)),{knie:m._p(lerp(-.15,-.02,bein),1.0,1.4),drehung:.25*bein,spitze:-.25*bein-w*3})}if(stampf)m.fuss('r',m._p(-.12,.09*stampf,.42),{knie:m._p(-.15,.8,1.4),spitze:-.25*stampf});m.updateMatrixWorld(true)};
// liest: Zeitung vor dem Körper, beide Hände an den Kanten. y = Mitte über dem Boden (Welt), vor = Abstand
export const liest=(m,Z,t,{y=.90,vor=.38,kipp=.22,seit=0,dreh=0,roll=0,ruhe=0,...o}={})=>{const C=m._p(seit,0,vor);C.y=m.position.y+y+.004*sin(t*1.9);const q=m.getWorldQuaternion(new T.Quaternion()).multiply(eul(kipp,dreh,roll));Z.ganz(C,q,{t,falz:.05,...o});for(const n of ['l','r'])D.haltZ(m,n,Z,flach)};
export const saetze=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// Wind auf das Haar: Weltvektor in Metern an der Spitze
export const wind=(m,v,t)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion()).invert();const L=V(...v).applyQuaternion(q);if(L.z<0&&m.name!=='lotte')L.z*=.25;m.weh(L.toArray(),t)};
export const ohr=(m,s)=>m.k.kopf.localToWorld(V(s*.084,.052,-.004));
export const beb=(t,T0,a=1,d=3,f=1)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*70*f);
export const PX=.335,PZ0=-.55,HUB=.13,HT=.17; // Plätze am Turm, Tellerhöhe vor dem Knall, Fallzeit
// ---------- Bild 0 / 23 / 24: Blick aus der Lampe
export const KAM0=(b,z,stoss=0)=>{b.kamera([.03*sin(z*.5),2.20-.022*stoss,1.10],[0,1.10-.016*stoss,-.08],57,{t:z,roll:.02*sin(z*.55),wackeln:0});b.cam.updateMatrixWorld(true)};
// wer = links am Turm, knallt den Teller. hub = Tellerhöhe über dem Turm, vor = lehnt um den Turm, u=Mimik
export const linker=(m,O,P,t,{hub=0,vor=0,gross=0,z=0,x=-PX,nei=0,yaw=.42,gr=[-.118,.012,.015],fi=V(.93,-.12,.12),beu=.20,y=0}={})=>{steh(m,x,PZ0,yaw,t,{y,beugen:beu,neigen:nei,tief:.0+gross,kopf:[0,0,0]});const a=O.tu.lage(O.tu.H+.004+hub,...O.sw),Q=a.p.clone();P.position.copy(Q);P.quaternion.copy(a.q);P.updateMatrixWorld(true);
  const g=P.localToWorld(V(...gr));kneif(m,'l',g,{finger:fi,flaeche:V(.10,-1,.1),ellbogen:V(-.55,-1,.05)},{zei:.30,mit:.34,rin:.5,kle:.6,dau:.45});return a};
export const rechter=(m,t,{hoch=1,weg=0,gross=0,tipp=0}={})=>{steh(m,PX,PZ0,-.42+.20*weg,t,{beugen:.20,neigen:0,tief:.02+gross});schultern(m,1.25*hoch)};
export const haendeHoch=(m,t,k=1)=>{for(const n of ['l','r'])frei(m,n,[.255+.012*sin(t*5),lerp(1.12,1.36,k),.21],[.42,.86,.20],[-.10,.10,1],[.75,-1,-.15],.14,{spreiz:.42})};
