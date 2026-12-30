// Gemeinsames: Kürzel, Haltungen, feste Bewegungen
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,haut,mund,achsen,mix,strecken,stoffpunkt} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as K from './koerper.js';import * as SL from './schlauch.js';import * as H from './haus.js';import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,hook,L,D,K,SL,H,marke,markePixel};
export const {mf}=L,{haus,ST,BY,GZ,GH,XS,ZS,TY,LY,AX,FY,FH}=H,{schlauch,bahn,limo,sieden,pegel}=SL;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const wo=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=BY,...r}=op;wo(m,x,z,yaw,y);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
export const knie=(m,x,z,yaw,t,op={})=>K.kniet(m,x,z,yaw,t,{y:BY,...op});
export const mess=(b,o,t,n)=>{if(!globalThis.MESS86&&!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const pf=(o,p)=>o.localToWorld(p.isVector3?p.clone():V(...p));
export const setz=(g,p,ry=0,s=1)=>{g.position.set(...p);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.updateMatrixWorld(true);return g};
export const nase=m=>haut(m,0,7.05,.0);
// Schlauchende quer zwischen den Zähnen: liefert Mundpunkt, Spitze (li) und Eintritt (re). seite: wohin der lange Schlauch läuft (+1 = linke Seite der Figur)
export const quer=(m,seite=1)=>{const P=mund(m),a=achsen(m);P.addScaledVector(a.vor,.004);return{P,ende:P.clone().addScaledVector(a.li,-seite*.050).addScaledVector(a.vor,.006),aus:P.clone().addScaledVector(a.li,seite*.055).addScaledVector(a.vor,.006),a}};
// gerade in den Mund (saugen)
export const vorn=m=>{const P=mund(m),a=achsen(m);return{P:P.clone().addScaledVector(a.vor,-.004),aus:P.clone().addScaledVector(a.vor,.075).addScaledVector(a.auf,-.004),a}};
// Schüssel in der Hand: P = Mitte Boden; Hand darunter/seitlich
export const haeltSch=(m,n,g,P,kipp=0)=>{const s=n==='l'?1:-1;g.position.copy(P);g.rotation.set(kipp,0,0);g.updateMatrixWorld(true);flach(m,n,P.clone().add(V(0,-.004,0)).addScaledVector(m._r_(s,0,0),.004),{finger:m._r_(-s*.75,.10,.65),flaeche:m._r_(0,1,.02),ellbogen:m._r_(s*.75,-.9,-.35)},.10,{spreiz:.35,dau:.2},.065,.012)};
// Griff um den Schlauch an Stelle P mit Richtung ax
export const hSch=(m,n,P,ax,ell,o={})=>{const s=n==='l'?1:-1;umfass(m,n,P,{achse:ax,flaeche:o.fl||m._r_(-s*.55,-.1,.8),ellbogen:ell||m._r_(s*.8,-.8,-.15)},{r:.013,f:.88,dau:.75,d:.008})};

// ---------- Der Hof: Nachbarin im Liegestuhl, Bücherkiste, Tisch, Krug, Strauß, Hund
export const LS=[-.50,0,2.47,.16];
export const HUNDP=[.66,0,2.38,-.72];
// liegt im Liegestuhl; kopf = Neigung nach vorn, ruhig atmend
export const liegt=(m,t,{kopf=[.0,0,0],drehen=0,beugen=0,x=LS[0],z=LS[2],yaw=LS[3]}={})=>{wo(m,x,z,yaw,0);const hg=m._r('os_l').y+m.sohle;m.pose({tief:hg-.475,becken:[-.80,0,0],beugen:.10+beugen,drehen,atem:sin(t*1.7),versatz:[0,0,.02],kopf:[.48+kopf[0],kopf[1],kopf[2]]});m.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.10,0,n==='l'?.86:.80),{knie:m._p(s*.13,1.1,.75),drehung:s*.08});m.updateMatrixWorld(true)};
// Buch vor dem Gesicht: Lage und beide Hände
export const buchLage=(m,bu,{h=0,vor=0,seit=0}={})=>{bu.position.copy(m._p(seit,.87+h,.07+vor));bu.quaternion.copy(m.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.42,PI,0)));bu.updateMatrixWorld(true);return bu};
export const buchHand=(m,n,bu)=>{const s=n==='l'?-1:1,h=s<0?bu.li:bu.re,P=h.localToWorld(V(s*BUBR,-.055,-.024)),q=h.getWorldQuaternion(new T.Quaternion()),r=(x,y,z)=>V(x,y,z).applyQuaternion(q),e=n==='l'?1:-1;flach(m,n,P,{finger:r(-s*.55,.95,0),flaeche:r(0,0,1),ellbogen:m._r_(e*.8,-.75,-.1)},.16,{spreiz:.12,dau:.05},.065,.014)};
const BUBR=.105;
export const hof=(b,o={})=>{const O=haus(b,{fassade:[0,o.stock??1],innen:false,vorhang:false,licht:{weite:2.6,ziel:[0,.7,2.2]},...o});D.tisch(b);const kr=D.krug(b);kr.position.set(XS,TY,ZS);kr.rotation.y=-.6;D.strauss(b,[-.25,TY,1.49]);const li=setz(D.liegestuhl(b),[LS[0],0,LS[2]],LS[3]);const ki=setz(D.kiste(b),[.15,0,2.70],.03);for(const [i,x,c] of [[0,-.20,'#7f9a8f'],[1,-.13,'#c8a45a'],[2,-.055,'#8a7396'],[3,.02,'#e6dcc2'],[4,.085,'#5f7f98']]){b.quader(.055+.01*(i%2),.25+.02*(i%3),.20,b.mat(c,{rau:.8}),[x,.03+(.25+.02*(i%3))/2+.02*0,0],[0,0,0],{eltern:ki,r:.006})}
  const n=o.ohneNachbarin?null:L.nachbarin(b),h=o.ohneHund?null:L.hund(b),bu=D.buch(b),li2=limo(b);if(h){h.position.set(HUNDP[0],0,HUNDP[2]);h.rotation.y=HUNDP[3]}return{O,kr,li,ki,n,h,bu,li2}};
export const HK=[[.02,1.30,7.75],[.0,.98,2.2],31];

// rote Tropfen: L = [[start s, P0, Ziel, Flugzeit, Radius],...]; Wurf mit Erdanziehung, liegen am Ziel nicht herum
export const tropfen=(b,L,farbe='#d40512')=>{const m=new T.MeshPhysicalMaterial({color:farbe,roughness:.15,clearcoat:.6,emissive:farbe,emissiveIntensity:farbe==='#d40512'?.35:.05,transparent:farbe!=='#d40512',opacity:farbe==='#d40512'?1:.6});const o=b.viele(L.length,new T.SphereGeometry(1,12,9),m,()=>null,{schatten:false}),M=new T.Matrix4(),q=new T.Quaternion(),Y=V(0,1,0);o.frustumCulled=false;const vv=L.map(([,a,z,F])=>V((z.x-a.x)/F,(z.y-a.y)/F+4.905*F,(z.z-a.z)/F));return t=>{L.forEach(([s,a,z,F,r],i)=>{const u=t-s;if(u<0||u>F){M.makeScale(0,0,0)}else{const v=vv[i],p=V(a.x+v.x*u,a.y+v.y*u-4.905*u*u,a.z+v.z*u),d=V(v.x,v.y-9.81*u,v.z),sp=d.length();q.setFromUnitVectors(Y,d.normalize());M.compose(p,q,V(r,r*(1+Math.min(1.1,sp*.16)),r))}o.setMatrixAt(i,M)});o.instanceMatrix.needsUpdate=true}};
// Schwall aus dem Krug: n Tropfen rundum plus gezielte
export const schwall=(b,T0,{n=70,P=V(XS,TY+.27,ZS),weit=.75,hoch=.55,ziele=[],saat=3,r=.0085}={})=>{const L=[];for(let i=0;i<n;i++){const a=zufall(i,saat)*2*PI,w=weit*(.12+.88*zufall(i,saat+1)),F=2*Math.sqrt(2*hoch*(.25+.75*zufall(i,saat+2))/9.81)+.12;L.push([T0+.10*zufall(i,saat+4),P.clone(),V(P.x+cos(a)*w,Math.max(.01,P.y-.3-.4*zufall(i,saat+6)),P.z+sin(a)*w),F,r*(.45+zufall(i,saat+5))])}for(const [Z,F,k=4,st=.02] of ziele)for(let i=0;i<k;i++)L.push([T0+.02*i,P.clone(),Z.clone().add(V(st*(zufall(i,31)-.5),st*(zufall(i,32)-.5),st*(zufall(i,33)-.5))),F,r*(.8+.6*zufall(i,34))]);return tropfen(b,L)};
// Popcorn essen: Hand zwischen Schüssel und Mund. ph 0..1
export const isst=(m,n,pc,t,per=1.05,T0=0)=>{const s=n==='l'?1:-1,p=(((t-T0)/per)%1+1)%1,A=pc.localToWorld(V(-.01,.135,0)),B=mund(m).add(achsen(m).vor.multiplyScalar(.022)),u=p<.30?s1(p,.05,.30):p<.52?1:1-s1(p,.52,.86),Z=mix(A,B,u).add(m._r_(s*.05*sin(PI*u),.0,.05*sin(PI*u)));kneif(m,n,Z,{finger:m._r_(-s*lerp(.55,.75,u),lerp(-.75,.55,u),lerp(.35,-.25,u)),flaeche:m._r_(-s*.2,lerp(-.4,-.3,u),-1).normalize(),ellbogen:m._r_(s*.75,-.75,.05)});return{p,u,Z,kaut:p>.55?.5+.5*sin((p-.55)*46):0,hat:p>.08&&p<.44}};
// Geländerstäbe mit einer Hand halten
export const stabHand=(m,n,x,y)=>{const s=n==='l'?1:-1;umfass(m,n,V(x,y,GZ),{achse:V(0,1,0),flaeche:V(-s*.35,0,.95),ellbogen:m._r_(s*.8,-.8,-.2)},{r:.008,f:.92,dau:.8,d:.006})};

// ---------- Balkon mit Pumpe
export const PP=[.42,BY,.80],SZP=[PP[0]+D.STUTZ[0],BY+D.STUTZ[1],PP[2]+D.STUTZ[2]];
export const pumpBahn=(t=0,o={})=>{const {beb=0}=o,z=beb*.006*sin(t*47);return[[XS+.01,TY+.045,ZS],[XS,1.4,ZS],[XS,4,ZS],[XS,7,ZS],[XS,10,ZS],[XS,BY-1.2,ZS],[XS,BY-.3,ZS],[XS,BY+.45,ZS],[XS+.01,BY+.78+z,1.60],[XS+.04,BY+.94+z,1.40],[XS+.13,BY+1.00+z,1.14],[SZP[0]-.02,BY+.94+z,.90],[SZP[0],BY+.80,SZP[2]],[SZP[0],BY+.660,SZP[2]]]};
export const hocker=b=>D.bau(b,null,B=>{B.zyl(.17,.03,'holz:#d2a56e',[0,.40,0],null,{seg:36});for(let i=0;i<3;i++){const a=i*2.094+.4;B.stab([cos(a)*.09,.40,sin(a)*.09],[cos(a)*.17,.0,sin(a)*.17],.014,'holz:#b98b57')}});
export const FB=[.0,.30],JB=[.82,.18];
export const balkon=(b,o={})=>{const O=haus(b,{licht:{weite:3.4,ziel:[0,BY+.7,1.0]},vorhang:false,...o});const p=D.pumpe(b);p.position.set(...PP);const ki=setz(D.kiste(b),[-1.12,BY,.72],.35);if(o.rolle!==false)D.rolle(b,ki);const pc=D.schuessel(b);pc.position.set(1.7,BY,.2);const unten=()=>{D.tisch(b);const k=D.krug(b);k.position.set(XS,TY,ZS);k.rotation.y=-.6;D.strauss(b,[-.25,TY,1.49]);setz(D.liegestuhl(b),[LS[0],0,LS[2]],LS[3]);return limo(b)};return{O,p,ki,pc,unten}};
export const bebt=(p,t,a)=>{p.position.set(PP[0]+a*.0045*sin(t*83),PP[1]+a*.004*abs(sin(t*61)),PP[2]+a*.003*sin(t*71));p.rotation.set(0,a*.006*sin(t*57),a*.008*sin(t*67));p.updateMatrixWorld(true)};
