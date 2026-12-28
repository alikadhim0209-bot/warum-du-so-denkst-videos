// Der Platz: Brunnen, Bank auf dem Podest mit Hecke, Laterne, Hausfassaden ringsum. Maße in m, Kamera A blickt nach -z
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const PI=Math.PI,{sin,cos,abs}=Math;
export const PO=.45,BANK=V(-.95,PO,-4.2),SITZ=.43,BR=V(-3.15,0,2.25),BRR=1.0,LAT=V(2.35,0,1.35),SONNE=[4.6,7.5,5.2];
const ort=W.ort((B,o,b)=>{
  B.boden(46,46,'pflaster:#d3c4a8',[0,0,0]);
  // Rinne und Plattenband quer über den Platz
  B.q(30,.012,.9,'gehweg:#cdbf a6'.replace(' ',''),[0,0,-7.6]);
  // Podest mit drei Stufen
  const st='stein:#d9ccb0';for(let i=0;i<3;i++)B.q(3.9-.0*i,.15*(i+1),.32,st,[-.95,0,-2.62-.30*i],null,{r:.015});B.q(3.9,PO,2.75,st,[-.95,0,-4.85],null,{r:.015});B.q(3.9,.012,2.7,'pflaster:#d8c9ab',[-.95,PO-.006,-4.85]);
  W.bank(B,{l:1.7,pos:[BANK.x,PO,BANK.z],holz:'#a5703f'});
  W.hecke(B,{l:2.55,h:1.34,t:.46,pos:[-.95,PO,-4.98],farbe:'#6f9a3f',dicht:o.dicht||95});
  // Pflanzkübel an den Podestecken mit Blüten
  for(const [x,f] of [[-2.70,'#e9508a'],[.80,'#f2f0ea']]){B.dreh([[.0,0],[.17,0],[.19,.05],[.24,.38],[.265,.40],[.265,.45],[.22,.45],[.21,.36],[0,.36]],'terrakotta:#c56f45'.replace('terrakotta','matt'),[x,PO,-3.65],null,{seg:32,kante:.5});W.busch(B,{pos:[x,PO+.36,-3.65],hoehe:.55,breit:.62,dicht:26,farbe:'#5f8a3a',bluete:f,bluetenzahl:26})}
  // Brunnen
  B.in([BR.x,0,BR.z],null,1,()=>{const s='stein:#dcd0b6',k=BRR/2.0;B.kontakt(2.6,2.6);B.dreh([[1.10,0],[1.12,.06],[1.02,.12],[1.0,.40],[1.12,.44],[1.13,.50],[1.10,.52],[.80,.52],[.78,.50],[.76,.14],[0,.14]],s,null,null,{seg:56,kante:.6});B.dreh([[0,.40],[.775,.40]],'klarglas:#8fd0e0',null,null,{seg:40});B.dreh([[.26,.14],[.22,.28],[.12,.42],[.11,.95],[.18,1.02],[.52,1.16],[.55,1.21],[.50,1.23],[.12,1.12],[.08,1.18],[.07,1.62],[.13,1.68],[.25,1.76],[.24,1.79],[0,1.74]],s,null,null,{seg:40,glatt:2,kante:.2});B.dreh([[0,1.185],[.49,1.185]],'klarglas:#8fd0e0',null,null,{seg:32})});
  W.laterne(B,{pos:[LAT.x,0,LAT.z],h:3.5,farbe:'#2c4a44'});for(const [x,z] of [[LAT.x-.62,LAT.z+.25],[LAT.x+1.2,LAT.z+.7]])W.poller(B,{pos:[x,0,z]});W.laterne(B,{pos:[-5.6,0,-6.8],h:3.5,farbe:'#2c4a44'});
  // Häuser: hinten, links, rechts, vorn
  const H=(p,rot,x)=>W.haus(B,{pos:p,rot,eg:3.3,hs:2.85,nr:' ',schilder:false,tiefe:6,...x});
  H([-7.6,0,-11.4],.05,{b:6.6,stock:2,art:'altbau',farbe:'#e9b98c',laden:3,laeden:true,blumen:true,dachfarbe:'#a8563c'});
  H([-1.1,0,-11.9],0,{b:6.2,stock:2,art:'altbau',farbe:'#f1dda8',laden:0,laeden:true,blumen:true,dachfarbe:'#9c4f3a'});
  H([5.2,0,-11.4],-.05,{b:6.0,stock:2,art:'altbau',farbe:'#d9a69a',laden:2,laeden:true,blumen:true,dachfarbe:'#8f4a38'});
  const fern=(p,r,x)=>B.fern(Q=>W.haus(Q,{pos:p,rot:r,eg:3.3,hs:2.85,nr:' ',schilder:false,tiefe:6,detail:o.rund?1:0,...x}));
  fern([-12.5,0,-4.6],PI/2-.04,{b:7,stock:2,art:'altbau',farbe:'#cfd6c4',laden:1,laeden:true,dachfarbe:'#9c4f3a'});fern([-12.8,0,3.6],PI/2,{b:8.4,stock:2,art:'backstein',farbe:'#b5654a',laden:0,blumen:true,dachfarbe:'#6d4a40'});
  fern([12.0,0,-4.4],-PI/2,{b:7.4,stock:2,art:'altbau',farbe:'#e7cf9c',laden:1,laeden:true,dachfarbe:'#9c4f3a'});fern([12.2,0,4.4],-PI/2,{b:8.4,stock:2,art:'altbau',farbe:'#bcd0d6',laden:3,blumen:true,dachfarbe:'#8f4a38'});
  if(o.rund!==0){fern([-6.8,0,14.2],PI,{b:7.0,stock:2,art:'altbau',farbe:'#e6b7a0',laden:2,laeden:true,blumen:true,dachfarbe:'#a8563c'});fern([.4,0,14.6],PI,{b:7.2,stock:2,art:'altbau',farbe:'#f0dcae',laden:1,laeden:true,blumen:true,dachfarbe:'#9c4f3a'});fern([7.6,0,14.2],PI,{b:7.0,stock:1,art:'altbau',farbe:'#cddac6',laden:3,laeden:true,blumen:true,dachfarbe:'#8f4a38'})}
  if(o.zu)for(const x of [-4.25,2.1])B.q(.9,9.2,.3,'putz:#c9b48c',[x,0,-12.6]);   // schließt den Spalt zwischen den Häusern
  // Cafétisch mit Schirm vor dem hinteren Haus
  for(const [x,z,f] of [[-4.4,-8.6,'#d9574a'],[2.6,-8.9,'#3f8fa8']]){W.cafetisch(B,{pos:[x,0,z]});W.schirm(B,{pos:[x+.1,0,z-.55],farbe:f,farbe2:'#f6efdf'})}
  return{}},{});
export function platz(b,o={}){
  b.licht({sonne:SONNE,farbe:'#ffe9c8',staerke:2.7,umgebung:.52,weite:o.weite||6.5,ziel:o.ziel||[-.4,.8,-1.2],weich:4,kante:.30,karte:o.karte||2048});b.aufheller(o.auf??.42,'#ffe6cf');
  W.himmelswelt(b,{art:'tag',sonne:SONNE,licht:false,wolkenArt:'natur',...(o.himmel||{})});b.look('warm',{farbtreu:.75,bloom:.45,...(o.look||{})});
  const G=ort(b,{licht:false,rund:o.rund,dicht:o.dicht,zu:o.zu??1});
  W.baeume(b,[{art:'linde',hoehe:6.6,saat:3}],[{pos:[-5.4,0,-4.6],s:1},{pos:[4.9,0,-5.2],s:.92},{pos:[6.6,0,5.6],s:1.0},{pos:[-7.2,0,7.4],s:1.05}],{nah:4});
  const w=wasser(b);let schild=null;if(o.rund!==0&&o.schild!==0){const g=new T.Group();b.add(g);schild=marke('die-psyche',{breite:2.0,stil:'emaille',pos:[-5.75,3.22,13.72],rot:[0,PI,0],eltern:g})}
  return{schild,tick(t){G.tick(t);w(t)}}}
// Wasserstrahlen: aus der Schale in das Becken, laufende Glanzstreifen, Tropfen beim Auftreffen
function wasser(b){const tx=malTex('strahl63',64,256,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<70;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,l=20+zufall(i,3)*80;const g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${.35+.5*zufall(i,4)})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;for(const o of [0,h,-h])c.fillRect(x,y+o,2+zufall(i,5)*5,l)}});
  const mt=new T.MeshStandardMaterial({color:'#eaf7fb',map:tx,transparent:true,opacity:.95,depthWrite:false,roughness:.15,emissive:'#cfeaf2',emissiveIntensity:.35,emissiveMap:tx}),G=new T.Group();b.add(G);G.position.copy(BR);
  const strahl=(y0,r0,vr,vy,y1,n,rad,vers=0)=>{const tf=(vy+Math.sqrt(vy*vy+2*9.81*(y0-y1)))/9.81,Q=[];for(let i=0;i<=10;i++){const t=tf*i/10;Q.push(V(r0+vr*t,y0+vy*t-4.905*t*t,0))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(Q),20,rad,7),u=g.attributes.uv;for(let i=0;i<u.count;i++){const a=u.getX(i);u.setXY(i,u.getY(i),-a*(y0-y1+.3)*1.2)}for(let i=0;i<n;i++){const m=new T.Mesh(g,mt);m.rotation.y=(i+vers)/n*2*PI;m.renderOrder=2;G.add(m)}return r0+vr*tf};
  strahl(1.77,.20,.62,.55,1.185,8,.009);const R=strahl(1.21,.53,.30,.10,.40,12,.011,.5);
  const sp=b.teilchen(90,'punkt',(i,t)=>{const a=(i%12+.5)/12*2*PI+.10*(zufall(i,1)-.5),T0=.34+.1*zufall(i,2),z=(t*1.0+zufall(i,3)*5)%T0,v=.5+.5*zufall(i,4),ra=R+.25*(zufall(i,5)-.5)*z;return{p:[BR.x+sin(a+PI/2)*ra+.3*(zufall(i,6)-.5)*z,.40+v*1.4*z-4.905*z*z,BR.z+cos(a+PI/2)*ra+.3*(zufall(i,7)-.5)*z],s:.006,a:.75,c:[.95,1,1]}},{boden:null});
  return t=>{tx.offset.y=(t*1.35)%1}}
