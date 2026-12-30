// Das Fotostudio
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';import {gr,bau,netz,ph} from './dinge.js';import {haelfte,fotoMat} from './foto.js';import {spiegelglas} from './spiegel.js';
const {sin,cos,abs,PI,max,min}=Math;
export const ZH=-2.6,TRH=.95,VX=-2.35,SPX=-1.05,UX=.10,TX=1.75,SCHUB=1.0,KAX=1.595,KAY=.95+.42,DRX=2.42;
export const LAMPEN=[[-.42,-2.15],[.98,-1.95],[2.72,-1.30]];
// o: an = Anzahl brennender Lampen (Zahl), vorhang 0 zu..1 auf, risse = zerrissene Fotos am Boden, spiegel = echter Spiegel
export function studio(b,o={}){const O={},an=o.an??3,HO='holz:#d9a566',WA='wand:#dccbe8';
  O.g=bau(b,null,B=>{W.raum(B,{b:6.4,zh:ZH,zv:3.4,h:3.0,wand:WA,boden:'dielen:#c9975e',sockel:'seide:#fbf7ef',decke:o.oben?false:undefined,links:[{x:-.2,y:.9,w:1.5,h:1.35}],hinten:[{x:VX,y:0,w:1.12,h:2.18}],vorn:[]});
    // Fenster links
    B.in([-3.2,.9,.20],[0,PI/2,0],1,()=>W.fenster(B,{w:1.5,h:1.35,aussicht:'garten',hell:1.0}));
    // Türrahmen der Kammer
    for(const s of [-1,1])B.q(.09,2.24,.05,'seide:#fbf7ef',[VX+s*.605,0,ZH+.012],null,{r:.008});B.q(1.30,.09,.05,'seide:#fbf7ef',[VX,2.19,ZH+.012],null,{r:.008});B.q(1.9,2.6,.03,'wand:#4b3f66',[VX,0,ZH-1.45]);for(const s of [-1,1])B.q(.03,2.6,1.4,'wand:#5a4d78',[VX+s*.80,0,ZH-.72]);B.boden(1.6,1.45,'dielen:#8a6440',[VX,.001,ZH-.72]);
    // Farbband an der Wand, Regal mit Kameras, Bilder
    for(const [a,c] of [[-3.2,VX-.60],[VX+.60,3.2]]){B.q(c-a,.16,.006,'seide:#ffd23a',[(a+c)/2,1.02,ZH+.006],null,{r:.001});B.q(c-a,.05,.006,'seide:#ff8f6a',[(a+c)/2,.93,ZH+.006],null,{r:.001})}
    B.q(.56,.20,.30,'seide:#ffd23a',[KAX,TRH,ZH+.30],null,{r:.012});B.q(.60,.045,.32,'seide:#ff8f6a',[KAX,TRH+.175,ZH+.30],null,{r:.010});B.q(.54,.19,.29,'seide:#3f6be0',[KAX+.01,TRH+.22,ZH+.30],[0,.06,0],{r:.012});B.q(1.7,.035,.24,HO,[1.95,2.35,ZH+.13],null,{r:.006});for(const x of [1.25,2.65])B.form([[0,0],[.18,0],[0,-.18]],.024,HO,[x,2.345,ZH+.02],[0,-PI/2,0]);
    for(let i=0;i<4;i++){const x=1.28+i*.20,h=.09+.03*(i%3);B.dreh([[0,0],[.040,0],[.043,.006],[.043,h*.6],[.050,h*.62],[.050,h],[.040,h+.004],[0,h]],['matt:#34363e','seide:#e9e6de','matt:#34363e','lack:#e23f34'][i],[x,2.385,ZH+.13],null,{seg:28})}
    for(let i=0;i<5;i++)B.q(.05+.012*(i%2),.24-.03*(i%3),.18,'seide:'+['#3f6be0','#ff6a4d','#ffd23a','#12a9b8','#8fbf5a'][i],[2.12+i*.066,2.385,ZH+.13],null,{r:.004});W.vase(B,{pos:[2.62,2.385,ZH+.13],h:.16,farbe:'#ff8f6a',blumen:['#ffd23a','#ffffff']});
    for(const [x,y,w,h,m,f] of [[1.02,1.50,.26,.38,1,'#ffffff'],[2.45,1.72,.34,.26,2,'#e23f34'],[-.45,1.95,.26,.34,3,'#12a9b8']])W.bilderrahmen(B,{pos:[x,y,ZH+.02],b:w,h,motiv:m,rahmen:'seide:'+f});
    // Girlande mit bunten Farbkarten
    B.rohr(Array.from({length:9},(_,i)=>[-1.7+i*.25,2.74-.16*sin(PI*i/8),ZH+.05]),.004,'matt:#3a3d46',{seg:30});for(let i=0;i<9;i++){const u=(i+.5)/9;B.q(.12,.15,.004,'seide:'+['#ff6a4d','#ffd23a','#12a9b8','#3f6be0','#8fbf5a','#ff8fb0','#ffffff'][i%7],[-1.7+u*2,2.58-.16*sin(PI*u),ZH+.055],[0,0,.08*sin(i*3)],{r:.003})}
    // Tresen
    const tz=ZH+.36;B.q(2.02,.90,.56,'seide:#ff9f7d',[TX,.02,tz],null,{r:.01});B.q(2.10,.045,.64,HO,[TX,TRH-.045,tz],null,{r:.010});for(let i=0;i<4;i++){const x=.99+i*.507;if(o.schub&&i===0)continue;B.q(.47,.24,.016,'seide:#ffb497',[x,.62,tz+.284],null,{r:.006});B.q(.14,.018,.026,'gold:#d9b050',[x,.74,tz+.300],null,{r:.006});}for(let i=0;i<4;i++){const x=.99+i*.507;B.q(.47,.46,.016,'seide:#ffb497',[x,.11,tz+.284],null,{r:.006});B.kug(.014,'gold:#d9b050',[x+.19,.36,tz+.30],{seg:12})}
    // rechte Wand: Rollenhalter, Schirme, Pflanzen
    W.kommode(B,{pos:[-2.92,0,2.0],rot:PI/2,b:1.0,h:.8,t:.42,reihen:3,spalten:2,holz:'seide:#12a9b8'});W.tischlampe(B,{pos:[-2.92,.8,2.2],s:.9});
    B.in([-2.95,0,-1.45],null,1,()=>{B.dreh([[0,0],[.16,0],[.18,.40],[.17,.41],[.155,.02],[0,.02]],'holz:#c9a46a',null,null,{seg:32});['#ff6a4d','#3f6be0','#ffd23a'].forEach((f,i)=>{const a=i*2.1;B.stab([cos(a)*.05,.03,sin(a)*.05],[cos(a)*.12,.95,sin(a)*.12],.03,'stoff:'+f,{oben:.012})})});
    W.teppich(B,{pos:[.25,0,.10],b:2.9,l:2.3,farbe:'#f0dcc0',farbe2:'#fff8ea',farbe3:'#f7b79c'});
  },7);
  // blaue Papierrolle rechts
  O.rolle=bau(b,null,B=>{for(const z of [-1.25,1.25]){B.stab([3.02,0,z],[3.02,2.52,z],.018,'matt:#26282e');B.q(.5,.03,.05,'matt:#26282e',[2.92,0,z],null,{r:.008})}B.stab([3.02,2.52,-1.3],[3.02,2.52,1.3],.018,'matt:#26282e')},3);
  if(o.papier!==false){const N=30,P=[],I=[];for(let j=0;j<=N;j++){const u=j/N,[x,y]=u<.62?[2.93,lerp(2.52,.42,u/.62)]:u<.82?[2.93-.42*(1-cos((u-.62)/.20*PI/2)),.42*(1-sin((u-.62)/.20*PI/2))+.006]:[2.51-(u-.82)/.18*.75,.006];for(const z of [-1.12,1.12])P.push(x,y,z)}for(let j=0;j<N;j++){const a=j*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();O.papier=netz(gr(b),g,ph('#2f7de0',{side:T.DoubleSide,roughness:.85}));O.papier.castShadow=false}
  O.rollrohr=netz(gr(b),new T.CylinderGeometry(.075,.075,2.26,28).rotateX(PI/2),ph('#2f7de0'),[2.96,2.54,0]);
  // Lampen
  O.lampen=LAMPEN.map(([x,z],i)=>{const l=D.softbox(b,{h:i===2?2.02:2.28,s:i===2?.62:.56});l.position.set(x,0,z);l.rotation.y=[.10,-.06,-.62][i];if(o.lampe3&&i===2){l.position.set(...o.lampe3.p);l.rotation.y=o.lampe3.r??0;l.kopf.rotation.x=o.lampe3.neig??0}return l});const lich=b._l99={};
  const LP=[[-.42,2.1,-1.2],[.6,2.1,-.9],[2.0,1.9,-.5]].map((p,i)=>b.punkt(p,'#ffe3b4',i>=3-an?1.6:0,3.6));
  O.licht=(fn)=>{O.lampen.forEach((l,i)=>{const v=fn(i);l.an(v);LP[i].intensity=1.6*v})};O.licht(i=>i>=3-an?1:0);
  // Uhr, Hebel, Spiegelrahmen
  O.uhr=D.uhr(b);O.uhr.position.set(UX,2.22,ZH+.01);O.hebel=D.hebel(b);O.hebel.position.set(UX,1.52,ZH+.018);O.hebel.setze(an<3?1:0);O.uhr.setze([58.5,56,53][clamp(an-1,0,2)],0);
  O.rahmen=bau(b,null,B=>{const w=.92,h=1.72,y=.34;for(const s of [-1,1])B.q(.07,h+.14,.05,'gold:#e2b04a',[SPX+s*(w/2+.035),y-.07,ZH+.025],null,{r:.014});for(const q of [y-.07,y+h])B.q(w+.14,.07,.05,'gold:#e2b04a',[SPX,q,ZH+.025],null,{r:.014})},3);
  if(o.spiegel){O.glas=spiegelglas(b,{mitte:[SPX,1.20],halb:[.46,.86],z:0,schaerfe:o.schaerfe??.8});O.glas.mesh.position.set(SPX,1.20,ZH+.03);O.spie=t=>O.glas.setze({t,rand:0,st:0,rinn:0})}else{const g=netz(gr(b),new T.PlaneGeometry(.92,1.72),ph('#c6d3e0',{metalness:.75,roughness:.18}),[SPX,1.20,ZH+.03]);g.castShadow=false}
  // Vorhang: u 1 offen (links gerafft), 0 zu
  O.vorhang=vorhang(b);O.vorhang.position.set(VX,0,ZH+.10);O.vorhang.setze(o.vorhang??1);
  O.karton=D.karton(b,{zeichen:o.kartonzeichen!==false});O.karton.position.set(KAX,KAY,ZH+.30);O.drucker=D.drucker(b);O.drucker.position.set(DRX,TRH,ZH+.34);O.drucker.rotation.y=-.12;
  O.fan=D.ventilator(b);O.fan.position.set(-2.05,0,.35);O.fan.rotation.y=PI/2;O.fan.knopf.position.copy(O.fan.sitz());O.koffer=D.koffer(b,{zeichen:o.kofferzeichen!==false});O.koffer.position.set(-1.62,0,-.30);O.koffer.rotation.y=.35;
  O.hocker=D.hocker(b,'stoff:#ffd23a');O.hocker.position.set(0,0,0);O.roll=D.hocker(b,'stoff:#e23f34',{rollen:true,h:.50});O.roll.position.set(.95,0,-1.05);
  O.pf=W.topfpflanze(b,{pos:[2.72,0,2.1],s:1.1});
  // zehn zerrissene Fotos (zwanzig Hälften) am Boden
  if(o.risse!==false){const M=['f1','f2','f3'].map(fotoMat);O.risse=gr(b);for(let i=0;i<20;i++){const k=i>>1,a=k*2.4+.6,r=.62+.62*((k*7)%10)/10,h=haelfte(b,{seite:i%2?1:-1,saat:k%3,rund:.006+.006*(k%3),m:M[k%3],eltern:O.risse});h.rotation.set(-PI/2,0,0);const w=gr(b,O.risse);w.add(h);w.position.set(.15+cos(a)*r*1.05+(i%2?.10:-.07)*cos(k),.010+.0015*i,.35+sin(a)*r*.75+(i%2?.06:-.05));w.rotation.y=k*1.9+(i%2?.35:-.2);if(o.frei&&Math.hypot(w.position.x-o.frei[0],w.position.z-o.frei[1])<o.frei[2])w.visible=false}}
  const zi=o.ziel||[.2,.9,0],s=o.licht||[.45,1,1.0],q=[.80,.92,1][clamp(an-1,0,2)];b.licht({sonne:[zi[0]+s[0]*3.6,zi[1]+s[1]*3.4,zi[2]+s[2]*3.6],farbe:an<3?'#ffe6c6':'#fff0da',staerke:(o.staerke??2.5)*q,umgebung:(o.umgebung??.62)*q,weite:o.weite??2.4,ziel:zi,weich:5,hdri:'wohnung'});b.aufheller(o.fuell??.72,'#fff0e2');b._klk=o.vorn??1;b._kl=b.punkt([0,1.6,2],'#fff4ea',1,0);
  return O}
export function vorhang(b,{w=1.24,h=2.16}={}){const g=gr(b),NX=90,NY=10,ge=new T.PlaneGeometry(1,1,NX,NY),P=ge.attributes.position,U=ge.attributes.uv,m=netz(g,ge,ph('#d42a34',{side:T.DoubleSide,roughness:.85,sheen:.4,sheenColor:new T.Color('#ff8a80')}));m.frustumCulled=false;bau(b,g,B=>{B.stab([-w/2-.12,h+.03,0],[w/2+.12,h+.03,0],.014,'gold:#d9b050');for(const s of [-1,1])B.kug(.030,'gold:#d9b050',[s*(w/2+.13),h+.03,0],{seg:14})},3);const ri=Array.from({length:9},()=>netz(g,new T.TorusGeometry(.024,.004,6,20).rotateY(PI/2),ph('#d9b050',{metalness:.8,roughness:.3})));
  // off: 0 zu, 1 offen; wind: Beulen; druck:[x,y,tiefe] Ohren
  g.setze=(off,t=0,{wind=0,druck=[],seite=1}={})=>{const b0=lerp(w,.24,off),am=lerp(.030,.050,off);const X=u=>seite*(-w/2+u*b0);for(let i=0;i<P.count;i++){const u=U.getX(i),v=U.getY(i),x=X(u),y=.015+v*(h-.01);let z=am*sin(u*62.8)*(1-.15*v)+.010*sin(u*31+v*3)+wind*(1-v)*.09*sin(t*6+u*9)*(1-off*.6);for(const [a,c,d] of druck)z+=d*Math.exp(-(((x-a)/.14)**2+((y-c)/.17)**2));P.setXYZ(i,x+wind*(1-v)*.03*sin(t*5),y,z)}P.needsUpdate=true;ge.computeVertexNormals();ri.forEach((r,i)=>r.position.set(X((i+.5)/9),h+.02,0));g.kante=X(1)};g.w=w;g.setze(1);return g}
