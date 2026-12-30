// DIE Bühne des Films: ein Park, feste Orte für Baum, Ast, Busch, Leine, Glocke, Schild und Päckchen. Jede Szene stellt nur den Zustand ein.
import {T,V,lerp,clamp,stufe,zufall as zf,rausch} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';import {Mensch} from 'mensch';
import * as D from './dinge.js';const {PI,sin,cos,abs,exp,hypot}=Math;const {netz}=D;
export const STAMM=V(-1.45,0,-1.0),RS=.205;
export const HAENGT=[V(-.145,1.755,.19),V(.015,1.725,.27),V(.180,1.765,.20)];// Oberkante der drei Scheine
export const PAK=V(.70,2.09,-1.60),BUSCH=V(.95,0,-1.75),SITZ=V(.95,0,-1.82);
export const LA=V(.46,1.24,-1.36),LB=V(-1.255,1.30,-.93),LL=LA.distanceTo(LB);
export const leine=u=>{const p=LA.clone().lerp(LB,u);p.y-=.075*4*u*(1-u);return p};// u 0 = Busch, 1 = Stamm
export const LR=LB.clone().sub(LA).setY(0).normalize(),LQ=Math.atan2(-LR.z,LR.x)+PI;// Drehung: Scheine zeigen zum Weg nach vorn (+z)
// Ast A: vom Stamm über den Weg nach vorn
const ASTA=[[-1.42,2.30,-.95],[-1.05,2.52,-.60],[-.55,2.42,-.10],[-.05,2.30,.22],[.45,2.24,.36],[.78,2.30,.44]],ASTB=[[-1.40,2.75,-1.02],[-.80,3.00,-1.25],[-.05,2.93,-1.48],[.55,2.80,-1.58],[1.05,2.70,-1.62]];
const wegX=z=>z>-1.2?-.15:-.15-1.05*Math.pow(-1.2-z,1.25)*.35;
export const amWeg=wegX;
// ZUSTAND je Szene (Nummer): l = Leine, b = Busch, s = Schwester sichtbar im Busch
export const ZUSTAND={0:{l:'weg',b:'zu'},6:{l:'anfang',b:'zu'},7:{l:'waechst',b:'zu'},8:{l:'ganz',b:'zu'},18:{l:'riss',b:'zu'},19:{l:'weg',b:'zu'},20:{l:'weg',b:'offen',s:1},24:{l:'weg',b:'zu'}};
export const zustand=n=>ZUSTAND[Object.keys(ZUSTAND).map(Number).filter(k=>k<=n).pop()];
export function park(b,{gras=800,blick=[-.1,-.2],mitte=[0,0,-1],weite=5,offen=null,vorn=true,gaeste=true,licht=1}={}){const R={},Z=b._nr!=null?zustand(b._nr):ZUSTAND[0];if(offen==null)offen=Z.b==='offen';R.Z=Z;
  W.himmelswelt(b,{art:'morgen',sonne:[-.46,.62,.64],st:3.3*licht,sf:'#ffe0b2',um:.80,oben:'#4f97d8',mitte:'#aed4ec',unten:'#fff0cf',nebel:.008,nebelfarbe:'#e9ecd2',weite:3.6,ziel:[-.2,1,-.6],fern:18,weich:4,wolkenArt:'natur',wolken:5});b.aufheller(.72,'#ffeed6');
  W.gelaende(b,{weite:70,n:60,stoff:'wiese',ton:(x,z)=>new T.Color('#b6d26a').multiplyScalar(1+.10*rausch(x*.7,z*.7,3))});
  // Weg: heller Kies mit Randsteinen
  {const N=60,P=[],U=[],I=[],n=[];const G=new T.Group();for(let i=0;i<=N;i++){const z=lerp(7,-13,i/N),x=wegX(z),w=.98;for(const s of [-1,1]){P.push(x+s*w,.012,z);U.push(s*w,z);n.push(0,1,0)}if(i<N){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(I);const m=b.stoff('kies',{meter:true,farbe:'#ead9b4',rau:.95});m.side=T.DoubleSide;const o=netz(b,g,m);o.castShadow=false}
  R.g=W.requisit(B=>{for(let i=0;i<46;i++){const z=6.8-i*.42;for(const s of [-1,1]){if(s>0&&z<-.7&&z>-1.75)continue;const x=wegX(z)+s*1.04,ry=Math.atan((wegX(z-.2)-wegX(z+.2))/.4);B.q(.10,.07,.38,'stein:'+(i%3?'#d8cfba':'#c9bfa9'),[x,-.01,z],[0,ry,0],{r:.02})}}
    B.fern(Q=>{[[-13,-21,.25,'#f3e2c2'],[-3.5,-24,0,'#e9b89a'],[6,-24,-.1,'#f4ead4'],[16,-21,-.35,'#cfdbe0']].forEach(([x,z,r,f])=>W.haus(Q,{pos:[x,0,z],rot:r,b:8.5,stock:2,eg:2.8,hs:2.8,art:'altbau',farbe:f,detail:0}))});
    const F=['#ff8fb8','#ffd34a','#ffffff','#b892ea','#ff8a5c'];[[-2.9,-3.4],[-3.7,-2.6],[-4.6,-4.2],[3.4,-3.4],[4.3,-2.4],[2.9,-4.6],[5.2,-4.0],[-3.4,1.6],[3.2,1.2]].forEach(([x,z],i)=>W.busch(B,{pos:[x,0,z],hoehe:.55+.22*(i%3),breit:1.1,dicht:20,farbe:i%2?'#5f9136':'#73a344',bluete:F[i%5],bluetenzahl:22}));W.hecke(B,{l:26,h:1.3,t:.8,pos:[1,0,-16],farbe:'#5f9238'});
    // Stamm mit Wurzeln, zwei Äste, Zweige zu den Scheinen
    const ri='rinde:#a08263',x=STAMM.x,z=STAMM.z;B.rohr([[x,-.05,z],[x+.02,.6,z],[x-.02,1.4,z-.01],[x+.02,2.3,z],[x-.03,3.4,z-.06],[x,4.8,z-.1]],u=>RS*(1.12-.30*u),ri,{seg:22,rund:18});for(let i=0;i<6;i++){const a=i*1.05+.3;B.rohr([[x+cos(a)*.10,.34,z+sin(a)*.10],[x+cos(a)*.23,.10,z+sin(a)*.23],[x+cos(a)*.50,-.04,z+sin(a)*.50]],.075,ri,{seg:8})}
    B.rohr(ASTA,u=>.072-.050*u,ri,{seg:22,rund:10});B.rohr(ASTB,u=>.080-.058*u,ri,{seg:22,rund:10});B.rohr([[x,3.0,z],[x-.6,3.6,z+.2],[x-1.5,4.0,z+.4]],u=>.07-.04*u,ri,{seg:8});
    B.rohr([[LB.x-.05,LB.y,LB.z-.02],[LB.x+.02,LB.y,LB.z],[LB.x+.03,LB.y+.03,LB.z+.01]],.006,'metall:#b9bcc2',{seg:8});
    // Bank mit Ausblick
    W.bank?.(B,{pos:[-3.0,0,-6.3],rot:.55});
    return{}},{})(b,{});
  W.wasser(b,{weite:5.2,tiefe:2.2,pos:[7.2,.03,-10.4],farbe:'#6fb2c8'});
  // Laub: Krone hoch oben, dünne Büschel an den Ästen
  for(const [x,y,z,h,w] of [[-1.4,3.7,-1.0,2.0,2.9],[-.2,3.55,-.7,1.3,2.2],[.7,3.45,-1.5,1.2,1.9],[-2.3,3.6,.2,1.6,2.2],[-.6,3.75,.5,1.2,2.0]])W.busch(b,{pos:[x,y,z],hoehe:h,breit:w,dicht:22,farbe:'#78ad3c'});
  const zw=[[-.62,2.44,-.16,.34],[.10,2.32,.26,.30],[.62,2.28,.40,.36],[.36,2.86,-1.52,.40],[1.12,2.74,-1.66,.42],[-.35,2.98,-1.4,.40]];for(const [x,y,z,h] of zw)W.busch(b,{pos:[x,y+.01,z],hoehe:h,breit:h*1.5,dicht:15,farbe:'#82b944'});
  W.gras(b,{weite,tiefe:weite,mitte,hoehe:.075,breite:.0085,anzahl:gras,farbe:['#4f8a2a','#b3dc5a'],blick,blumen:70,bfarben:['#ffffff','#ffe066','#ffb3cc'],aus:(x,z)=>abs(x-wegX(z))<1.09||hypot(x-STAMM.x,z-STAMM.z)<.3});
  W.baeume(b,[{art:'linde',hoehe:7,saat:3},{art:'birke',hoehe:8,saat:4},{art:'ahorn',hoehe:7.2,saat:6}],[[-8.5,-9],[-5.6,-15],[2.6,-17],[8.8,-15.5],[12,-8],[8.5,-3],[-10,-2],[-8,5],[8,6],[1,-12.5],[-13,-13]].map(([x,z],i)=>({pos:[x,0,z],s:.85+.3*zf(i,3)})),{nah:1});
  W.vogelschwarm?.(b,{pos:[2,7.5,-16],n:7});
  // Busch: Mitte + Kranz. teile[0],[1] = zum Weg, gehen auf
  const bf=['#5a9133','#649c39','#548a2f'];R.busch=[];const st=(x,z,h,w,i,ry=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;b.s.add(g);W.busch(b,{pos:[0,0,0],hoehe:h,breit:w,dicht:32,farbe:bf[i%3],eltern:g,saat:i+2});g.x0=x;g.z0=z;R.busch.push(g);return g};
  st(.60,-1.28,1.32,.86,0,.55);st(.42,-1.98,1.30,.80,1,1.4);st(1.32,-1.18,1.38,.90,2,.1);st(1.78,-1.70,1.42,.90,3,1.5);st(1.42,-2.35,1.40,.95,4,.2);st(.85,-2.45,1.36,.85,5,-.2);if(!offen)st(.98,-1.80,1.30,.80,6,.4);
  R.auf=k=>{const [a,c]=R.busch;a.position.x=a.x0+.42*k;a.position.z=a.z0+.40*k;a.rotation.z=-.20*k;a.rotation.x=.30*k;c.position.x=c.x0-.06*k;c.position.z=c.z0-.42*k;c.rotation.x=-.32*k};
  R.bebt=(t,k)=>R.busch.forEach((g,i)=>{g.rotation.z=.030*k*sin(t*34+i*2);if(i>1||!offen)g.rotation.x=.026*k*sin(t*29+i*1.3)});
  // drei Scheine an Zweigen, Klammern
  R.drei=HAENGT.map((p,i)=>{const s=D.schein(b),k=D.klammer(b,{farbe:['#e2a65a','#6ec1e4','#e2a65a'][i]});const z=netz(b,new T.CylinderGeometry(.0045,.008,1,8).translate(0,.5,0),new T.MeshStandardMaterial({color:'#7d6448',roughness:.95}));const oben=[V(-.30,2.36,.09),V(.02,2.29,.24),V(.30,2.25,.32)][i];return{s,k,z,p,oben}});
  // o[i]: {p Versatz, sw, k Flattern}
  R.scheine=(t,o=[],f=.45)=>{R.drei.forEach((q,i)=>{const e=o[i]||{},P=q.p.clone().add(e.p||V(0,.010*sin(t*1.7+i*2),.012*sin(t*1.3+i)));q.s.position.copy(P);q.s.rotation.set(0,(e.ry||0)+[.16,-.06,-.18][i],e.rz||0);q.s.haengt(t,{sw:(e.sw||0)+.10*sin(t*2.1+i*1.7)*f*2,k:e.k??f,s:i*2.3});q.k.position.copy(P).add(V(0,-.004,0));q.k.rotation.set(0,q.s.rotation.y,0);q.z.position.copy(P).add(V(0,.030,0));const d=q.oben.clone().sub(q.z.position),l=d.length();q.z.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());q.z.scale.set(1,l,1)})};R.scheine(0);
  // Päckchen am Band, fest über dem Busch
  const pk=R.pak=D.paeckchen(b),band=netz(b,new T.CylinderGeometry(.0035,.0035,1,8).translate(0,.5,0),new T.MeshStandardMaterial({color:'#f3b92e',roughness:.5}));const HP=V(PAK.x,2.735,PAK.z);
  R.paket=(t,{dreh=0,aus=V(),ry=0}={})=>{const L=HP.y-PAK.y,D2=V(aus.x+.012*sin(t*1.1),-L,aus.z+.010*cos(t*.9));D2.setLength(L);D2.y+=aus.y;pk.position.copy(HP).add(D2);const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),D2.clone().negate().normalize());pk.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-.10+ry+.10*sin(t*.8)));const A=V(0,pk.h/2+.02,0).applyQuaternion(pk.quaternion).add(pk.position),d=HP.clone().sub(A),l=d.length();band.position.copy(A);band.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());band.scale.set(1,l,1);pk.herz.rotation.z=.12*sin(t*1.9);pk.updateMatrixWorld(true)};R.paket(0);
  // Holzschild am Stamm
  R.schild=D.holzschild(b,{breite:.50});R.schild.position.set(STAMM.x+.055,1.66,STAMM.z+RS*.985+.018);R.schild.rotation.set(0,.12,0);
  if(gaeste&&typeof gaeste!=='string')R.gaeste=leuteHinten(b);
  b.look('warm',{farbtreu:.80,bloom:.14,kontrast:1.03,vignette:.12});b.fuell=(p,s=1.4,c='#fff0dc')=>b.punkt(p,c,s,3);return R}
// einzelne Leute weit hinten, immer am selben Ort: Paar am Teich, Frau auf dem Weg
export function leuteHinten(b){const L=[[2.6,-9.6,2.5,{frau:true,haar:'bob',haarfarbe:'#5a3422',haut:'#e8b48e',teile:[{schnitt:'ballerinas',farbe:'#fff'},{schnitt:'jeans',farbe:'#4b6fa5'},{schnitt:'pullover',farbe:'#ffd36a'}]}],[3.25,-9.75,2.8,{haar:'kurz',haarfarbe:'#1d1512',haut:'#a86f4c',teile:[{schnitt:'sneaker',farbe:'#fff'},{schnitt:'stoffhose',farbe:'#3c4b5c'},{schnitt:'hemd',farbe:'#7fc4b0'}]}]];return L.map(([x,z,r,o],i)=>{const m=new Mensch({bart:null,stoppel:0,alter:34,...o});b.add(m);m.position.set(x,0,z);m.rotation.y=r;m.name='gast'+i;m.stehen(i,{});m.tickG=t=>{m.stehen(t+i*3,{neigen:.02*sin(t*.7+i)})};return m})}
// ---------- Geldleine: n Scheine und Glocke; lauf = wie viele Meter schon herausgezogen
export const LS=8;
export function geldleine(b,{n=LS,glocke=true}={}){const G={},N=48,P=new Float32Array((N+1)*6*3);const se=new T.InstancedMesh(new T.CylinderGeometry(.0042,.0042,1,7),new T.MeshStandardMaterial({color:'#fffaf0',roughness:.9}),N);se.castShadow=true;se.frustumCulled=false;b.s.add(se);G.se=se;const M=new T.Matrix4(),q=new T.Quaternion(),up=V(0,1,0);
  G.linie=f=>{for(let i=0;i<N;i++){const a=f(i/N),c=f((i+1)/N),d=c.clone().sub(a),l=d.length()||1e-5;q.setFromUnitVectors(up,d.multiplyScalar(1/l));M.compose(a.add(c).multiplyScalar(.5),q,V(1,l,1));se.setMatrixAt(i,M)}se.instanceMatrix.needsUpdate=true};
  G.sch=Array.from({length:n},(_,i)=>({s:D.schein(b),k:D.klammer(b,{farbe:i%2?'#6ec1e4':'#e2a65a'})}));if(glocke)G.gl=D.glocke(b);
  G.uZiel=i=>{const k=i<n/2?i:i+1;return 1-(k+.55)/(n+1.15)};G.uGl=1-(n/2+.55)/(n+1.15);
  // zug 0..1: Anteil, den die Reihe schon aus dem Busch ist; wind; hoch: Versatz der Leine; gb = Glockenausschlag
  G.tick=(t,{zug=1,wind=.35,sw=0,ruck=0,gb=0,heb=()=>0,nur=99}={})=>{const f=u=>{const p=leine(u);p.y+=heb(u)+ruck*.035*sin(u*PI)*sin(t*40);return p};G.f=f;G.linie(f);G.sch.forEach((q,i)=>{const u=G.uZiel(i)-(1-zug)*1.02,da=u>.02&&i<nur;q.s.visible=q.k.visible=da;if(!da)return;const p=f(u);q.s.position.copy(p).add(V(0,-.002,0));q.s.rotation.set(0,LQ+.05*sin(i*3+t),0);q.s.haengt(t,{sw:sw+.12*sin(t*2+i*.8)*wind*2,k:wind,s:i*1.7+4});q.k.position.copy(p).add(V(0,-.006,0));q.k.rotation.set(0,LQ,0)});
    if(G.gl){const u=G.uGl-(1-zug)*1.02,da=u>.02;G.gl.visible=da;if(da){G.gl.position.copy(f(u)).add(V(0,-.024,0));G.gl.k.rotation.set(gb,LQ,gb*.4);G.gl.kl.rotation.x=-gb*1.6}}};
  G.weg=()=>{se.visible=false;G.sch.forEach(q=>q.s.visible=q.k.visible=false);if(G.gl)G.gl.visible=false};G.tick(0);return G}
// ---------- Grüner Handschuh mit langem Schaft: eine unsichtbare Figur, nur Hand sichtbar, Schaft folgt dem Arm bis in die Blätter
export function handschuh(b){const m=new Mensch({bart:null,stoppel:0,frau:true,alter:32,groesse:1.63,gewicht:.28,muskel:.5,haar:'glatze',haut:'#ecb483',teile:[{schnitt:'handschuhe',farbe:'#3fa33f',gewebe:'gummi'}]});b.add(m);m.traverse(o=>{if(o.isMesh&&!/handschuh/.test(o.name))o.visible=false});
  const mt=new T.MeshStandardMaterial({color:'#3fa33f',roughness:.62}),rd=new T.MeshStandardMaterial({color:'#2f7f33',roughness:.7}),pr=(r0,r1)=>{const P=[];for(let i=0;i<=22;i++){const u=i/22;P.push(new T.Vector2(lerp(r0,r1,u)+.0016*sin(u*60),u))}return P};
  m.sch={};for(const n of ['l','r']){const a=netz(b,new T.LatheGeometry(pr(.0375,.056),30),mt),c=netz(b,new T.LatheGeometry(pr(.056,.060),24),mt),k=netz(b,new T.SphereGeometry(.057,24,16),mt),w=netz(b,new T.TorusGeometry(.0385,.0042,10,30),rd);const o=netz(b,new T.SphereGeometry(.060,20,14),mt);m.sch[n]={a,c,k,w,o}}
  const zw=(o,A,B2,x=0)=>{const d=B2.clone().sub(A),l=d.length();o.position.copy(A);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.scale.set(1,l+x,1)};
  m.nur=n=>{m.nurN=n;return m};m.schaft=(an=true)=>{if(m.nurN)m.k['ha_'+(m.nurN==='l'?'r':'l')].scale.setScalar(.001);m.updateMatrixWorld(true);m.visible=an;for(const n of ['l','r']){const s=m.sch[n],da=an&&(!m.nurN||m.nurN===n);for(const o of Object.values(s))o.visible=da;if(!da)continue;const H=m.k['ha_'+n].getWorldPosition(V()),E=m.k['ua_'+n].getWorldPosition(V()),S=m.k['oa_'+n].getWorldPosition(V());const d=E.clone().sub(H).normalize();zw(s.a,H.clone().addScaledVector(d,-.012),E);zw(s.c,E,S,E.y>S.y+.02?.35:0);s.k.position.copy(E);s.o.position.copy(S);s.w.position.copy(H).addScaledVector(d,-.010);s.w.quaternion.setFromUnitVectors(V(0,0,1),d)}};
  // Schulter an Punkt S stellen, Blick yaw
  m.an=(S,yaw,n='l')=>{m.position.set(0,0,0);m.rotation.set(0,yaw,0);m.pose({});m.updateMatrixWorld(true);const o=m.k['oa_'+n].getWorldPosition(V());m.position.set(S.x-o.x,S.y-o.y,S.z-o.z);m.updateMatrixWorld(true);const x=n==='l'?'r':'l';return m};
  return m}
// lose Blätter: n Blätter fliegen ab T0 von P weg und sinken
export function blaetter(b,P,T0,{n=24,weit=.7,hoch=1.6,saat=1,d=1.4}={}){const g=new T.PlaneGeometry(.045,.030,2,2),A=g.attributes.position;for(let i=0;i<A.count;i++)A.setZ(i,.008*abs(A.getX(i)/.022));const v=b.viele(n,g,new T.MeshStandardMaterial({color:'#6fae38',roughness:.85,side:T.DoubleSide}),(i,t)=>{const x=t-T0;if(x<0||x>d)return null;const a=zf(i,saat)*6.28,w=weit*(.4+zf(i,saat+1)),vy=hoch*(.5+.7*zf(i,saat+2)),y=P.y+vy*x*exp(-x*.8)-1.1*x*x;return y<.02?null:{p:[P.x+cos(a)*w*x+.05*sin(x*7+i),y,P.z+sin(a)*w*x],r:[x*5+i,x*4,i],s:1}});return v}
