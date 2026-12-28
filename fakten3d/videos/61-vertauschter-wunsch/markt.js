// Probierstand im Supermarkt: weißes Deckenlicht, Regalwände mit namenlosen Gläsern und Schachteln
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {aufGeo} from '../../engine/marke.js';
import {halb,doppelglas,probeglas,teller} from './obst.js';
const PI=Math.PI,{sin,cos}=Math;export const MH=.96;
const laden=W.ort((B,o,b)=>{B.boden(9,9,'terrazzo:#d9dcdc');
  for(const s of [-1,1]){const z=s<0?-2.55:3.0;B.q(8,3.2,.05,'putz:#dfe6ea',[0,0,z+s*.62]);for(let j=0;j<5;j++){B.q(7.6,.028,.42,'matt:#f4f6f6',[0,.18+j*.44,z+s*.20],null,{r:.004});B.q(7.6,.05,.012,'matt:#cfd8dc',[0,.155+j*.44,z-s*.015],null,{r:.002})}for(let i=-4;i<=4;i++)B.q(.03,2.2,.42,'matt:#e6eaec',[i*.95,.05,z+s*.20])}
  for(const x of [-3.7,3.7])B.q(.05,3.2,9,'putz:#dfe6ea',[x,0,0]);B.q(8,.04,9,'matt:#eef1f2',[0,3.0,0]);
  return{}},{});
export function markt(b,{tuete=true,frucht=true,karte=true}={}){const r={};
  b.himmel?.('#cfdbe2','#eef2f4');b.licht({sonne:[1.2,4.2,2.6],ziel:[0,1,0],weite:2.6,farbe:'#eef4ff',st:2.0});b.aufheller(1.0,'#dfeaf6');b.punkt([-1.4,2.5,1.4],'#f2f7ff',5,6);b.punkt([1.2,2.5,-1.3],'#f2f7ff',5,6);
  laden(b,{licht:false,himmel:false});
  // Deckenleuchten
  for(const x of [-1.6,0,1.6])for(const z of [-1.6,.6,2.4])b.quader(.24,.03,1.3,b.leucht('#ffffff',1.5),[x,2.985,z]);
  // Waren: Gläser, Schachteln, Beutel ohne Aufdruck
  const C=['#d9574a','#e8a43c','#5a9a5c','#3f7fa8','#c98a5a','#e9dcc0','#8a5a8a','#6fb4b0','#d8c04a','#b83a4a'].map(f=>new T.Color(f));
  for(const s of [-1,1]){const z=s<0?-2.55:3.0,n=5*52,mk=(geo,fn,mt)=>{const m=b.viele(n,geo,mt,fn);for(let i=0;i<n;i++)m.setColorAt(i,C[Math.floor(zufall(Math.floor(i/3)+(s>0?90:0),7)*10)]);if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=false;return m};
    const pl=i=>{const j=Math.floor(i/52),k=i%52;return[-3.68+k*.1445,.208+j*.44,z+s*(.09+.03*zufall(i,2))]},art=i=>zufall(Math.floor((i%52)/6)+Math.floor(i/52)*11+(s>0?50:0),4)<.52;
    mk(new T.CylinderGeometry(.046,.046,.135,20).translate(0,.0675,0),i=>art(i)?{p:pl(i)}:{p:[0,-5,0],s:.001},new T.MeshPhysicalMaterial({roughness:.3,clearcoat:.6}));mk(new T.CylinderGeometry(.048,.048,.022,20).translate(0,.146,0),i=>art(i)?{p:pl(i)}:{p:[0,-5,0],s:.001},new T.MeshStandardMaterial({roughness:.5}));
    mk(new T.BoxGeometry(.128,1,.16).translate(0,.5,0),i=>{const p=pl(i);return art(i)?{p:[0,-5,0],s:.001}:{p,s:[1,.17+.13*zufall(Math.floor(i/3),9),1]}},new T.MeshStandardMaterial({roughness:.8}))}
  // Stand
  const w=1.50,t=.52,front=b.quader(w,MH-.03,t,b.mat('#f3f1ea',{rau:.7}),[0,(MH-.03)/2,0],null,{r:.012}),pl=b.quader(w+.07,.034,t+.08,b.stoff('holz',{meter:true,farbe:'#d9ae74'}),[0,MH-.017,0],null,{r:.010});b.quader(w+.004,.10,t+.004,b.mat('#0f6e78',{rau:.7}),[0,.08,0],null,{r:.008});r.front=front;aufGeo(front,'die-psyche',{breite:.50,stil:'druck',farbe:'#0f6e78',pos:[0,.325,t/2],richtung:[0,0,1]});
  if(tuete){const q=new T.Group();b.add(q);q.position.set(-.52,MH,.02);q.rotation.y=PI+.20;const tx=malTex('kraft61',256,256,(c,w,h)=>{c.fillStyle='#c89f6c';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=i%2?'rgba(255,240,210,.12)':'rgba(90,60,30,.10)';c.fillRect(zufall(i,1)*w,zufall(i,2)*h,6,1)}});const tm=new T.MeshStandardMaterial({map:tx,roughness:.95,side:T.DoubleSide});const g=new T.BoxGeometry(.29,.34,.13,14,16,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.34+.5,x=p.getX(i),z=p.getZ(i);p.setZ(i,z*(1-.35*y)+.004*sin(x*40+y*9)*y*(1-y)*4);p.setX(i,x*(1-.03*sin(y*9)*y))}g.computeVertexNormals();const k=new T.Mesh(g,tm);k.castShadow=k.receiveShadow=true;k.position.y=.17;q.add(k);b.netz(new T.BoxGeometry(.292,.030,.088),tm,[0,.345,0],null,q);r.tuete=k;aufGeo(k,'die-psyche',{breite:.262,stil:'druck',farbe:'#3a2414',pos:[0,.02,.05],richtung:[0,0,1]})}
  if(frucht){r.apfel=halb(b,b.s,'apfel',[.055,MH+.0355,-.13],[.10,PI-.10,0]);r.pampel=halb(b,b.s,'pampel',[-.075,MH+.049,-.14],[.10,PI+.10,.3]);}
  b.look('kuehl' in {}?'kuehl':'neugier',{farbtreu:.85,bloom:.14,kontrast:1.02,vignette:.12});return r}
