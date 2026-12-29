// Gemeinsames für alle Szenen: Bausteine weiterreichen, Figuren stellen, Hände, Tischdinge
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex} from 'fakten3d';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,quat,haut,mund,achsen,mix,strecken,weg} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as P from './kneipe.js';import * as BR from './brot.js';import {aussen} from './aussen.js';
import * as W from 'welt';
import {marke,markePixel} from '../../engine/marke.js';
export {W,T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,weg,hook,L,D,P,BR,aussen,marke,markePixel};
export const {mf}=L,{TH,TX,SZ,TD,TB,THEKE,FASS,FT,kneipe}=P;
export const S=(name,satz,bau,wort,versatz,nr)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
export const steh=(m,p,yaw,t,op={})=>{m.position.set(p[0],p[1]||0,p[2]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,op);m.updateMatrixWorld(true)};
export const SITZ=.47;
// sitzt auf dem Stuhl; Füße unter dem Tisch
export const sitzt=(m,p,yaw,t,op={})=>{m.position.set(p[0],0,p.length>2?p[2]:p[1]);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,SITZ,{beugen:.06,...op});m.updateMatrixWorld(true)};
export const haengt=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.13,beuge:.05,...o});m.finger(n,o.f??.30,{zei:.2,dau:.3})};
export const auge=m=>haut(m,0,7.18,.0);
export const mess=(b,o,t,n)=>{if(b.H<700)return;const k=Math.round(t*4);if(b._mk===k)return;b._mk=k;const p=markePixel(b,o);console.log('ZEICHEN',n,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
// Hand auf den Tisch legen (Weltpunkt der Handfläche)
export const aufTisch=(m,n,x,z,o={})=>{const s=n==='l'?1:-1;return flach(m,n,V(x,TH+(o.h??.004),z),{finger:m._r_(-s*(o.ein??.30),-.02,1).normalize(),flaeche:V(0,-1,0),ellbogen:m._r_(s*.85,-.35,-.45)},o.w??.14,o.je||{})};
// Hand in die Hüfte
export const huefte=(m,n,{r=.19,h=.12}={})=>{const s=n==='l'?1:-1,k=m.k.huefte.getWorldPosition(V());flach(m,n,k.add(m._r_(s*r,h,.02)),{finger:m._r_(-s*.25,-.35,.9),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*1.0,-.15,-.45)},.25,{dau:.1})};
// Haltung "stolz präsentiert": Arm zur Seite, Handfläche nach oben
export const zeigArm=(m,n,p,f=.12)=>frei(m,n,p,[.55,.25,.8],[-.1,.95,.25],[.7,-.8,-.2],f,{spreiz:.25,dau:.1});
// Punkt in der Ruhelage der Figur, am Brustkorb mitgeführt (stimmt auch im Sitzen und gebeugt)
export const br=(m,x,y,z)=>{const r=m._r('brust');return m.k.brust.localToWorld(V(x-r.x,y-r.y,z-r.z))};
// ---------- Film 69. Szene ab Filmsekunde T0; der Tick bekommt die Filmzeit T und die Szenenzeit t
export const F=(name,T0,bau)=>({name,ab:T0,bau:b=>{const f=bau(b);return t=>f(t+T0,t)}});
export const rede=(b,m,t,satz,von=0,bis=99)=>m.reden(t,{worte:(m['_w'+satz+von]??=b.worte(satz).slice(von,bis))});
// Kamerafahrt in Filmzeit mit weichem Anfang und Ende: [T,Ort,Ziel,Winkel]
export const kam=(b,T,t,K,o={})=>{const Q=K.map(([z,p,q,f,r=0])=>[z,[...p,...q,f,r]]),k=kf(T,Q);b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,roll:k[7],wackeln:.003,...o});b.cam.updateMatrixWorld(true)};
export const {HX,HZ,HOCH,ZX,ZZ,ZH:ZHO,TELL}=BR,{KR,KH,HENKEL,KOF}=D;
export const QY=a=>new T.Quaternion().setFromAxisAngle(Y1,a);
export const wander=b=>{const te=BR.teller(b),sa=BR.sandwich(b);sa.te=te;te.sa=sa;te.leg=(x,y,z,yaw=0)=>{te.position.set(x,y,z);te.rotation.set(0,yaw,0);auf(sa,te)};return[te,sa]};
export const ziegelteller=b=>{const te=BR.teller(b,{farbe:'#7a3d22'}),z=BR.ziegelbrot(b);te.scale.set(1.42,1.1,1.42);te.rad=TELL*1.42;te.leg=(x,y,zz,yaw=0)=>{te.position.set(x,y,zz);te.rotation.set(0,yaw,0);auf(z,te)};return[te,z]};
export const auf=(sa,te)=>{te.updateMatrixWorld(true);sa.position.copy(te.localToWorld(V(0,te.ab,0)));sa.quaternion.copy(te.quaternion);sa.updateMatrixWorld(true)};
// Sandwich am Ende fassen: Handfläche außen am Rand, Finger vorn, Daumen hinten. e=+1/-1 welches Ende (x), n Hand
export const fassEnde=(m,n,sa,e,{f=.42,ell,flaeche,l=1,rein=.030,r=.060}={})=>{sa.updateMatrixWorld(true);const q=sa.quaternion,up=V(0,1,0).applyQuaternion(q),x=V(-e,0,0).applyQuaternion(q),P=sa.localToWorld(V(e*((sa.ende?sa.ende(l)-HX:ZX-HX)+rein),HOCH/2,0));return umfass(m,n,P,{achse:up,flaeche:flaeche||x,ellbogen:ell},{r,f,dau:.35,d:.010,A:.085,spreiz:.12})};
// Teller auf der flachen Hand
export const trag=(m,n,te,P,{fi=[0,0,1],yaw=0,ell,auf:au=0}={})=>{te.leg(P.x,P.y,P.z,yaw);const s=n==='l'?1:-1;return flach(m,n,V(P.x,P.y+.001,P.z),{finger:m._r_(s*fi[0],fi[1],fi[2]).normalize(),flaeche:Y1,ellbogen:ell||m._r_(s*.6,-.9,-.3)},.10,{spreiz:.35,dau:.15},.085,.020)};
// Teller am Rand halten: Daumen oben auf dem Rand, Finger darunter. r = Richtung vom Teller zur Hand (Welt)
export const tellerRand=(m,n,te,r,{ell,f=.10,tief=.030,hoch=.006}={})=>{const s=n==='l'?1:-1,d=r.clone().normalize(),q=te.quaternion,up=V(0,1,0).applyQuaternion(q);te.updateMatrixWorld(true);const Z=te.getWorldPosition(V()).addScaledVector(d,(te.rad||TELL)-tief).addScaledVector(up,hoch);return flach(m,n,Z,{finger:d.clone().negate().addScaledVector(up,.12).normalize(),flaeche:up,ellbogen:ell||m._r_(s*.8,-.7,-.4)},f,{dau:.55,spreiz:.10},.125,.018)};
// Krug: Ort P (Mitte Boden), Henkel zur Hand, kipp = zum Mund neigen
export const krugHalt=(m,n,k,P,{kipp=0,hd,f=.86,ell,greif=1}={})=>{const s=n==='l'?1:-1,h=hd?hd.clone():m._r_(s*.93,0,-.36),y=Math.atan2(-h.z,h.x);k.quaternion.copy(new T.Quaternion().setFromAxisAngle(m._r_(1,0,0),-kipp)).multiply(QY(y));k.position.copy(P);k.updateMatrixWorld(true);if(!greif)return;const H=k.localToWorld(V(...HENKEL)),a=k.localToWorld(V(HENKEL[0],HENKEL[1]+.1,0)).sub(H);return umfass(m,n,H,{achse:a,flaeche:h.clone().negate().applyQuaternion(new T.Quaternion().setFromAxisAngle(m._r_(1,0,0),-kipp)),ellbogen:ell||m._r_(s*.75,-.75,-.25)},{r:.010,f,dau:.55,d:.010})};
// Randpunkt des Krugs an den Mund: liefert den Ort des Krugs
export const krugMund=(m,kipp)=>{const f=achsen(m).vor;f.y=0;f.normalize();const q=new T.Quaternion().setFromAxisAngle(m._r_(1,0,0),-kipp),r=m._r_(0,0,-KR+.004).add(V(0,KH,0)).applyQuaternion(q);return mund(m).addScaledVector(f,.010).add(V(0,-.004,0)).sub(r)};
// Sitzender Gast mit Krug. o: {hub 0..1 heben, trink 0..1 zum Mund, schau, mimik, yaw, beugen, kopf, frei (andere Hand nicht setzen), dy Zittern}
export const gast=(b,name,{x,z=SZ,yaw=0,n='r',krug,voll=.86,op={}}={})=>{const m=L[name](b,op),k=D.krug(b,{voll}),s=n==='l'?1:-1,o_=n==='l'?'r':'l',K=krug||[x+s*.19,-.07];m.krug=k;m.sitz=[x,z];m.KP=V(K[0],TH,K[1]);m.dran=(T_,t,o={})=>{const{hub=0,trink=0,beugen=.10,dreh=0,kopf,tief,neigen=0,drehen=0,dy=0,halte=1,andere=1,yw=yaw}=o;const ex={beugen,neigen,drehen};if(kopf)ex.kopf=kopf;sitzt(m,[x,z+(o.dz||0)],yw,t+x*1.7,ex);if(o.schau){Array.isArray(o.schau)&&Array.isArray(o.schau[0])?m.schauFolge(T_,o.schau):m.schau(o.schau,.75)}if(trink>.01){const q=m.k.kopf.quaternion;q.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-.16*trink));m.updateMatrixWorld(true)}if(o.mimik)mf(m,T_,o.mimik);
  const kp=1.02*s1(trink,.45,1),P0=m.KP.clone().add(V(0,dy,0)),PH=m._p(s*.20,1.16+.0*hub,.34),A=mix(P0,PH,hub),PM=krugMund(m,kp),P=mix(A,PM,s1(trink,0,.72)).add(m._r_(0,0,.05*sin(PI*s1(trink,0,.72))));if(halte)krugHalt(m,n,k,P,{kipp:kp});else{krugHalt(m,n,k,P0,{greif:0})}
  if(andere)aufTisch(m,o_,x-s*.15*cos(yaw)+.0,z+.40,{ein:.5});return m};return m};
export const stehGast=(b,name,{x,z,yaw,n='r',KP,op={}})=>{const m=L[name](b,op),k=D.krug(b);m.krug=k;m.dran=(T_,t,o={})=>{steh(m,[x,0,z],o.yw??yaw,t+x,{beugen:.03,...(o.op||{})});const s=n==='l'?1:-1,o_=n==='l'?'r':'l',hub=o.hub||0;if(o.schau)m.schau(o.schau,.75);if(o.mimik)mf(m,T_,o.mimik);krugHalt(m,n,k,mix(m._p(s*.17,1.08,.30),m._p(s*.24,1.50,.32),hub),{});haengt(m,o_);return m};return m};
// Die drei Stammplätze und die Statisten, immer am selben Ort. Jede Szene nennt nur, wen die Kamera sieht
export const leuteAn=(b,wer)=>{const G={};if(wer.includes('h'))G.h=gast(b,'herr',{x:TX[1],krug:[.95,-.03]});if(wer.includes('d'))G.d=gast(b,'dame',{x:TX[2],krug:[2.18,-.05]});if(wer.includes('a'))G.a=gast(b,'gastA',{x:FT[0]+.02,z:FT[1]-.70,krug:[FT[0]-.15,FT[1]-.24]});if(wer.includes('c'))G.c=gast(b,'gastC',{x:FT[0]-.62,z:FT[1]+.10,yaw:1.45,krug:[FT[0]-.22,FT[1]+.22]});if(wer.includes('t'))G.t=stehGast(b,'gastD',{x:.66,z:-1.80,yaw:-.15,n:'l',KP:[.93,THEKE.h,-2.36]});return G};
export const glock=(x,b)=>Math.exp(-(x/b)*(x/b));
// kurzer Anschub, dann Reibung: Geschwindigkeit fällt geradlinig
export const rutsch=(u,a=.12)=>{u=clamp(u);return 2*(u<a?u*u/(2*a):a/2+(u-a)-(u-a)*(u-a)/(2*(1-a)))};
// Sandwich mit beiden Händen an einem Ende (e=-1/+1), eine Hand von jeder Seite; l = Dehnung
export const beide=(m,sa,e,{l=1,ell,f=.40,nur}={})=>{for(const n of nur?[nur]:['l','r']){const s=n==='l'?1:-1,fl=m._r_(-s,0,0);fl.y=0;fassEnde(m,n,sa,e,{l,f,rein:.045,flaeche:fl.normalize(),ell:ell||m._r_(s*.75,-.8,-.25)})}};
// Oberkante des Hutes in Kopfkoordinaten
export const hutOben=m=>{if(m._ho)return m._ho;m.updateMatrixWorld(true);const i=m.k.kopf.matrixWorld.clone().invert(),B=new T.Box3(),v=V();m.kopf.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const p=o.geometry.attributes.position;if(!p||p.count<60)return;const M=i.clone().multiply(o.matrixWorld);for(let k=0;k<p.count;k+=2){v.fromBufferAttribute(p,k).applyMatrix4(M);B.expandByPoint(v)}});return m._ho=[B.max.y,(B.min.z+B.max.z)/2]};

// Auflage auf der Mütze: Ebene über vorderem Wulst und hinterem Rand des Deckels (Kopfkoordinaten): [Höhe in der Mitte, Mitte z, Neigung]
export const hutDeck=m=>{if(m._hd)return m._hd;m.updateMatrixWorld(true);const i=m.k.kopf.matrixWorld.clone().invert(),v=V(),A=[];m.kopf.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const p=o.geometry.attributes.position;if(!p||p.count<60)return;const M=i.clone().multiply(o.matrixWorld);for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(M);A.push([v.x,v.y,v.z])}});
  const top=Math.max(...A.map(a=>a[1]))-.034,D=A.filter(a=>a[1]>top),zc=(Math.min(...D.map(a=>a[2]))+Math.max(...D.map(a=>a[2])))/2,N=D.filter(a=>abs(a[0])<BR.HX&&abs(a[2]-zc)<BR.HZ);let b=[-9,0];for(const p of N)if(p[2]<zc)for(const q of N)if(q[2]>zc){const k=(q[1]-p[1])/(q[2]-p[2]),y=p[1]+k*(zc-p[2]);if(y>b[0])b=[y,k]}
  return m._hd=[b[0],zc,b[1]]};
