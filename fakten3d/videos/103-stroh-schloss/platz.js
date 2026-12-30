// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './feld.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,L,D,OR,marke,markePixel,aufGeo};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);const {y,...p}=op;m.stehen(t,p);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('Z',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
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
// ---------- Film 103: Zeiten aus dem Satzplan (Anker zwischen Wörtern als Anteil der Lücke)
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

export const ENDE=TZ.dauer??TZ.gesamt??69.088;
export const absZ=(b,t)=>b.von+t;
export const saetze=(b,s,von,bis)=>b.worte(s).slice(von,bis);
// Wind auf das Haar: Weltvektor in Metern an der Spitze
export const wind=(m,v,t)=>{const q=m.k.kopf.getWorldQuaternion(new T.Quaternion()).invert();const L=V(...v).applyQuaternion(q);if(L.z<0)L.z*=.35;m.weh(L.toArray(),t)};
export const ohr=(m,s)=>m.k.kopf.localToWorld(V(s*.084,.052,-.004));
export const beb=(t,T0,a=1,d=3,f=1)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*70*f);

// ---------- Film 103
const Y1=V(0,1,0);
export const gehen=(m,A,B,t,T0,T1,{yaw,laenge=.62,rennen=0,beugen=.05}={})=>{const u=s1(t,T0,T1),d=Math.hypot(B[0]-A[0],B[1]-A[1]),w=Math.atan2(B[0]-A[0],B[1]-A[1]);wo(m,lerp(A[0],B[0],u),lerp(A[1],B[1],u),yaw??w);m.gehen(m.gehPhase(u*d,{laenge}),{laenge,rennen,beugen});m.updateMatrixWorld(true);return u};
export const blick=(m,b,k=.85)=>m.schau(cam(b),k);
export const max0=x=>x>0?x:0;
export const GE=(m,dz=0)=>haut(m,0,6.8,dz);
// Blickfolge: [[Zeit, Punkt|Funktion, Anteil, Übergang],...] weich zwischen den Zielen
export const blicke=(m,t,F)=>{const P=q=>typeof q==='function'?q():q;let i=0;while(i<F.length-1&&t>=F[i+1][0])i++;let p=P(F[i][1]).clone(),k=F[i][2]??.8;if(i){const u=s1(t,F[i][0],F[i][0]+(F[i][3]??.20));if(u<1){const a=P(F[i-1][1]),K=m.k.kopf.getWorldPosition(V()),da=a.clone().sub(K),db=p.clone().sub(K),la=da.length(),lb=db.length();p=K.add(da.normalize().lerp(db.normalize(),u).normalize().multiplyScalar(lerp(la,lb,u)));k=lerp(F[i-1][2]??.8,k,u)}}m.schau(p,k)};
// ---------- Film 103
export const Pw=(g,p)=>g.localToWorld(V(...p));
export const H=(m,l,r)=>{if(l)frei(m,'l',...l);if(r)frei(m,'r',...r)};
export const HR={hoch:[[.30,1.52,.24],[.25,1,.15],[-.1,0,1],[.8,-.5,-.3],.15,{spreiz:.4}],brust:[[.10,1.20,.23],[-.75,.55,-.1],[.1,0,-1],[.8,-.7,.1],.25],mund:[[.045,1.42,.17],[-.55,.80,0],[0,.1,-1],[.7,-.8,.2],.3],offen:[[.32,1.05,.26],[.35,.2,.9],[-.15,1,.1],[.7,-.6,-.4],.2,{spreiz:.3}],vorB:[[.055,1.08,.24],[-.92,.15,-.2],[.05,.15,-1],[.85,-.6,0],.35],haeng:[[.27,.90,.06],[-.05,-1,.2],[-1,0,.1],[.7,-.3,-.7],.3]};
export const hmix=(a,b,u)=>{u=clamp(u);const f=(x,y)=>x.map((v,i)=>lerp(v,y[i],u));return[f(a[0],b[0]),f(a[1],b[1]),f(a[2],b[2]),f(a[3],b[3]),lerp(a[4],b[4],u),u<.5?a[5]||{}:b[5]||{}]};
export const hopser=(t,L)=>{for(const [a,T1] of L)if(t>=a&&t<=a+T1){const x=t-a;return 4.905*x*(T1-x)}return 0};
export const rennt=(m,x,z,yaw,s,{laenge=1.15,rennen=1,beugen=.18,ph0=0,y=0,drehen=0}={})=>{wo(m,x,z,yaw,y);m.gehen(ph0+m.gehPhase(s,{laenge}),{laenge,rennen,beugen,drehen});m.updateMatrixWorld(true)};
export const look=(b,o={})=>b.look('warm',{farbtreu:.82,bloom:.20,kontrast:1.03,vignette:.12,...o});
export const reden=(m,b,t,s,von,bis,o={})=>m.reden(t,{worte:b.worte(s).slice(von,bis),...o});
import {kuh,kuhLebt} from './kuh.js';import * as ST from './stroh.js';import {traktor,rauch,RAD,SITZ,TRITT} from './traktor.js';
export {kuh,kuhLebt,ST,traktor,rauch,RAD,SITZ,TRITT};export const TEST=!!new URLSearchParams(location.search).get('id');
// feste Orte: Geheimloch, Kanne auf dem Hauklotz, Kuh
export const LO=[.20,1.40],LR=[.52,.78],KA=[-.34,.80,.25];
export const kanneAuf=b=>{const kl=D.klotz(b,KA[1]),k=D.kanne(b);kl.position.set(KA[0],0,KA[2]);k.position.set(...KA);k.rotation.y=.10;k.kl=kl;return k};
export const geheim=(b,zu=0,o={})=>ST.loch(b,LO,LR,{tief:1.4,...o}).stell(zu,.9);
export const kuhAn=(b,x,z,ry)=>{const k=kuh(b);k.position.set(x,0,z);k.rotation.y=ry;return k};
// Tasse in der rechten Hand: Achse a, P = Mitte der Tasse; Henkel zeigt von der Hand weg
export const mitTasse=(m,c,P,{a=V(0,1,0),fl,ell,f=.62}={})=>{const F=(fl||m._r_(.55,0,.85));umfass(m,'r',P,{achse:a,flaeche:F,ellbogen:ell||m._r_(-.9,-.7,-.1)},{r:.040,f,dau:.45});const y=a.clone().normalize(),x=F.clone().addScaledVector(y,-F.dot(y)).normalize(),z=x.clone().cross(y);c.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));c.position.copy(P).addScaledVector(y,-.045);c.updateMatrixWorld(true)};
// auf dem Rad: r steht/rollt an p mit Blick yaw (Vorwärts +z), s = Weg
export const faehrt=(n,r,x,z,yaw,s,t,{y=0,neig=0,kopf=[0,0,0],links=true,rechts=true,beugen=.16,fuss=0}={})=>{r.position.set(x,y,z);r.rotation.set(0,yaw,neig,'YXZ');r.roll(s);r.updateMatrixWorld(true);n.position.copy(r.localToWorld(V(0,0,-.30)));n.quaternion.copy(r.quaternion);n.updateMatrixWorld(true);n.sitzen(t,.985,{beugen:beugen+.40,kopf:[kopf[0]-.30,kopf[1],kopf[2]]});n.updateMatrixWorld(true);n.fuss('l',r.localToWorld(V(.115,.405,.03)),{drehung:.02,knie:r.localToWorld(V(.16,1.0,1.2))});if(fuss>0)n.fuss('r',r.localToWorld(V(lerp(-.115,-.34,fuss),lerp(.13,.0,fuss),lerp(-.17,-.10,fuss))),{drehung:.05,knie:r.localToWorld(V(-.30,.9,1.2))});else n.fuss('r',r.localToWorld(V(-.115,.13,-.17)),{drehung:.02,knie:r.localToWorld(V(-.16,1.0,1.2))});n.updateMatrixWorld(true);
  for(const [h,s2] of [['l',1],['r',-1]])if(h==='l'?links:rechts)lenker(n,r,h)};
export const lenker=(n,r,h)=>{const s2=h==='l'?1:-1,q=r.getWorldQuaternion(new T.Quaternion());umfass(n,h,r.griff(h),{achse:V(s2*1,.0,.22).applyQuaternion(q),flaeche:V(0,-1,.12).applyQuaternion(q),ellbogen:n._r_(s2*.8,-.5,-.4)},{r:.0165,f:.74,dau:.5})};
// Halme rieseln von einer Figur ab
export const kopfstroh=(b,m,T0,n=26,saat=0)=>ST.halme(b,n,(i,t)=>{const a=t-T0-.5*zufall(i,71+saat);if(a<0||a>1.4)return null;const k=kopfP(m),w=zufall(i,72+saat)*6.28,y=k.y+.10+.9*a-4.905*a*a*.6;if(y<.02)return null;return{p:[k.x+cos(w)*(.10+.35*a),y,k.z+sin(w)*(.10+.30*a)],r:[a*7+i,i,a*5],l:.07+.07*zufall(i,73),w:.12}});

// Strohvorbau neben dem Geheimloch: hier lehnt er; und das Kuhloch
export const VB=1.25,LO2=[3.2,1.22],LR2=[.50,.55];
export const vorbau=b=>ST.stapel(b,[0,1,2].map(i=>[VB+ST.BW/2+(i%2?.04:0),(i+.5)*ST.BH,ST.BT/2]));
export const amWall=(b,o={})=>{const O=OR.feld(b,{loch:false,...o});O.lo=geheim(b,o.zu?1:0);O.lo.stell(o.zu?1:0,o.zu?0:.02);O.vb=vorbau(b);O.ka=kanneAuf(b);return O};
