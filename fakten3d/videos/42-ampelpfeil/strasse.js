// Ein einziger Ort für den ganzen Film: Straße längs z mit Mittelinsel, zwei Fußgängerampeln, Bushaltestelle in einer Bucht.
import {T,V,clamp,lerp,stufe,zufall} from 'fakten3d';import * as W from 'welt';import {kasten,SONNE} from './kasten.js';import {bus} from './bus.js';
const PI=Math.PI;
export const M1=[-.42,.12,.28],M2=[5.48,.12,.28],M3=[9.95,.12,.28],HOEHE=1.02;           // Masten (Fußpunkte), Höhe der Kastenunterseite über dem Gehweg
export const K1=V(M1[0]-.122,.12+HOEHE,.28),K2=V(M2[0]-.122,.12+HOEHE,.28),VERSATZ=M2[0]-M1[0]; // Mitte der Kastenunterseite
const FZ=[-3.05,-.15];                                                                  // Furt
export {SONNE};
// Lage des Bordsteins Ost: Bucht zwischen z 6..24
const ostX=z=>9.5+2.65*(z<5?0:z<8.6?(1-Math.cos((z-5)/3.6*PI))/2:z<22?1:z<25?(1+Math.cos((z-22)/3*PI))/2:0);
const PUTZ=['#e3b98a','#d98f6f','#c9d0b8','#e8d8a8','#a9bcc4','#e0c0a8','#d9a878','#c4a9a0','#efe0c4'];
const lampe=(mal,an)=>{const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.fillStyle='#050505';g.fillRect(0,0,192,192);g.save();g.beginPath();g.arc(96,96,92,0,7);g.clip();mal(g,an);if(an){g.globalAlpha=.10;g.fillStyle='#fff';for(let i=0;i<13;i++)g.fillRect(0,i*15,192,2)}else{const v=g.createLinearGradient(0,0,0,192);v.addColorStop(0,'rgba(255,255,255,.16)');v.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,192,192)}g.restore();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
// schlichte eigene Zeichen
const steht=(g,an)=>{g.fillStyle=an?'#1a0302':'#0d0606';g.fillRect(0,0,192,192);g.fillStyle=an?'#ff3a22':'#3a1512';g.beginPath();g.arc(96,36,17,0,7);g.fill();g.beginPath();g.roundRect(74,58,44,58,12);g.fill();g.beginPath();g.roundRect(54,60,18,56,9);g.fill();g.beginPath();g.roundRect(120,60,18,56,9);g.fill();g.beginPath();g.roundRect(75,108,19,66,7);g.fill();g.beginPath();g.roundRect(98,108,19,66,7);g.fill()};
const geht=(g,an)=>{g.fillStyle=an?'#02160a':'#060d08';g.fillRect(0,0,192,192);g.strokeStyle=g.fillStyle=an?'#27ff8a':'#10351f';g.lineCap=g.lineJoin='round';g.beginPath();g.arc(104,36,17,0,7);g.fill();g.lineWidth=36;g.beginPath();g.moveTo(98,74);g.lineTo(92,104);g.stroke();g.lineWidth=17;for(const l of [[[96,68],[126,92],[146,84]],[[94,70],[64,88],[58,112]],[[94,112],[122,138],[128,170]],[[90,112],[82,144],[52,168]]]){g.beginPath();l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}};
const voll=(a,d)=>(g,an)=>{const v=g.createRadialGradient(80,76,10,96,96,96);v.addColorStop(0,an?a[0]:d);v.addColorStop(1,an?a[1]:'#050505');g.fillStyle=v;g.fillRect(0,0,192,192)};
let TX;const lampen=()=>TX||(TX={fr:[lampe(steht,0),lampe(steht,1)],fg:[lampe(geht,0),lampe(geht,1)],r:[lampe(voll(['#ff8a66','#ff2a14'],'#2c0d0a'),0),lampe(voll(['#ff8a66','#ff2a14'],'#2c0d0a'),1)],o:[lampe(voll(['#ffe08a','#ffae1c'],'#2b1d07'),0),lampe(voll(['#ffe08a','#ffae1c'],'#2b1d07'),1)],g:[lampe(voll(['#a9ffd0','#1ff08a'],'#08251a'),0),lampe(voll(['#a9ffd0','#1ff08a'],'#08251a'),1)]});
let HOF;const hof=()=>{if(HOF)return HOF;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);v.addColorStop(0,'rgba(255,255,255,.75)');v.addColorStop(.3,'rgba(255,255,255,.22)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,128,128);return HOF=new T.CanvasTexture(c)};
// Signalgeber. arten von oben nach unten; Vorderseite +z. liefert {setze(zustand)}
let HS=.42;
function geber(B,arten,r=.1){const L=lampen(),h=r*2+.075,H=arten.length*h,Z={};B.polster(r*2+.075,H+.03,.15,'plast:#16181b',[0,-H/2,-.02],null,{r:.03,n:6,mitte:true,bauch:.02});arten.forEach((a,i)=>{const y=-h*(i+.5);B.in([0,y,.055],[PI/2,0,0],1,()=>B.dreh([[r+.012,0],[r+.014,.012],[r+.012,.13],[r+.004,.13],[r+.002,.012],[r+.002,0]],'plast:#111315',null,null,{seg:26,von:-PI*.60,weite:PI*1.2,kante:.6}));B.dreh([[r+.012,0],[r+.01,.014],[r,.016]],'gummi:#0a0b0c',[0,y,.053],[PI/2,0,0],{seg:28});const m=new T.MeshBasicMaterial({map:L[a][0],toneMapped:false});const k=new T.Mesh(new T.CircleGeometry(r,32),m);B.setze(k,[0,y,.060]);const f={fr:'#ff3a1c',r:'#ff3a1c',o:'#ffb030',g:'#20ff90',fg:'#20ff90'}[a],s=new T.Mesh(new T.PlaneGeometry(r*6,r*6),new T.MeshBasicMaterial({map:hof(),color:f,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false,opacity:HS}));B.setze(s,[0,y,.075]);s.renderOrder=4;s.visible=false;Z[a]={m,s,a}});
  return an=>{for(const a in Z){const e=an.includes(a)?1:0;Z[a].m.map=L[a][e];Z[a].s.visible=!!e}}}
const mast=(B,h,o={})=>{const f=o.farbe||'lack:#808a88';B.kontakt(.45,.45);B.dreh([[.105,0],[.105,.02],[.075,.03],[.062,.05],[.062,.09]],f,null,null,{seg:24});B.stab([0,.08,0],[0,h,0],.052,f,{seg:22});B.zyl(.056,.02,'plast:#2a2d30',[0,h,0]);
  for(const [y,k] of [[.5,.2],[1.62,.3],[1.9,.5]])B.dreh([[.0535,0],[.0535,.012]],'metall:#a9adb0',[0,y,0],null,{seg:20});
  // Aufkleberreste, ohne Schrift
  B.dreh([[.0527,0],[.0527,.07]],'matt:#d8d2c2',[0,1.45,0],null,{seg:10,von:1.9,weite:.9});B.dreh([[.0528,0],[.0528,.045]],'matt:#5f8f9a',[0,1.57,0],null,{seg:8,von:3.6,weite:.7})};
export function strasse(b,o={}){o={weite:4,ziel:[-.6,1.1,0],busse:false,west:true,ost:true,nebel:.008,verkehr:true,...o};HS=o.hof??.42;
  b.look('kino',{vignette:.30,...(o.look||{})});
  W.himmelswelt(b,{art:'morgen',hdri:'sonnenaufgang',sonne:SONNE,sf:'#ffd9a4',st:3.35,um:.62,nebel:o.nebel,nebelfarbe:'#f3dcbf',unten:'#ffe3bf',mitte:'#b9d2de',oben:'#5f9acb',wolken:o.wolken??8,weite:o.weite,ziel:o.ziel,fern:16,weich:o.weich||3,saat:3});
  const B=new W.Bauer(b,42),z0=-52,z1=46,G=new T.Group();b.s.add(G);
  // Fahrbahn mit Flickstellen, Bitumenfugen, Rissen, dunklen Reifenspuren
  const as='asphalt:#8f8c88';B.boden(9.5+.0,z1-z0,as,[4.75,0,(z0+z1)/2],{nx:38,ny:60,ton:(x,y)=>{const X=x+4.75;let k=1;for(const s of [1.05,2.6,7.0,8.5])k-=.11*Math.exp(-(((X-s)/.28)**2));k*=lerp(.78,1,clamp(X/.5))*lerp(.78,1,clamp((9.5-X)/.5));return k*(1-.05*zufall(Math.round(y*.6),3))}});
  B.boden(3.2,21,'asphalt:#7d7a77',[11.0,-.004,15],{nx:6,ny:12});
  for(const [x,z,w,d,r] of [[1.2,2.6,1.1,1.7,.02],[7.9,-6.2,1.3,2.3,-.02],[2.7,-8.5,.8,3.1,0],[7.2,4.6,.9,1.2,.05]]){B.boden(w,d,'asphalt:#6f6c6a',[x,.004,z],{});for(const s of [-1,1])B.q(.035,.003,d,'matt:#232323',[x+s*w/2,.003,z],null,{r:.001});for(const s of [-1,1])B.q(w,.003,.035,'matt:#232323',[x,.003,z+s*d/2],null,{r:.001})}
  for(let i=0;i<9;i++){const x=.6+8.4*zufall(i,5),z=-9+14*zufall(i,6);if(x>3.3&&x<6.2)continue;const P=[];let X=x,Z=z,a=zufall(i,7)*6;for(let k=0;k<7;k++){P.push([X,.0025,Z]);a+=(zufall(i*9+k,8)-.5)*1.4;X+=Math.cos(a)*.22;Z+=Math.sin(a)*.22}B.rohr(P,u=>.006*(1-.6*u),'matt:#1f1e1d',{seg:16,rund:4})}
  // Mittelstreifen, Haltelinien, Furt (gestrichelt), abgefahren
  const ma=(x,z,w,d,r=0)=>{const n=3;for(let i=0;i<n;i++)B.boden(w*(.94+.06*zufall(x*7+z+i,3)),d/n*.985,'putz:'+['#e9e6dc','#ddd9ce','#e4e0d5'][(i+Math.abs(Math.round(z)))%3],[x,.0062,z-d/2+d/n*(i+.5)],{})};
  for(const X of [[.25,3.45],[6.05,9.3]])for(const z of FZ)for(let x=X[0]+.25;x<X[1];x+=.72)ma(x+.02,z,.42,.12);
  for(let i=0;i<6;i++)ma(.45+i*.54,-4.25,.53,.36);for(let i=0;i<6;i++)ma(6.2+i*.58,1.75,.57,.36);
  for(let z=-12;z>z0;z-=6){ma(4.75,z,.13,3)}for(let z=6;z<z1;z+=6)ma(4.75,z,.13,3);for(let z=5.6;z<24;z+=1.6)ma(9.46,z,.22,.8);
  // Borde: Granit, einzelne Steine leicht verschieden; am Übergang abgesenkt
  const senk=z=>1-stufe(FZ[0]-.9,FZ[0]-.1,z)*(1-stufe(FZ[1]+.0,FZ[1]+.45,z)),bord=(x,z,l,ry=0,k=1)=>B.q(.16,.18*1,l,'stein:'+['#c2bbae','#b8b1a4','#cbc4b8'][Math.floor(zufall(z*3+x,2)*3)],[x,-.06-.095*(1-k)+.004*(zufall(z+x,4)-.5),z],[0,ry+.006*(zufall(z,5)-.5),0],{r:.022});
  for(let z=z0;z<z1;z+=1.0){bord(-.08,z+.5,.985,0,senk(z+.5));B.q(.25,.02,.98,'stein:#9d9588',[.13,-.006,z+.5],null,{r:.008})}
  for(let z=z0;z<z1;z+=.75){const a=ostX(z),c=ostX(z+.75),l=Math.hypot(.75,c-a);bord((a+c)/2+.08,z+.375,l-.014,Math.atan2(c-a,.75),senk(z+.375));B.q(.25,.02,l-.01,'stein:#9d9588',[(a+c)/2-.13,-.006,z+.375],[0,Math.atan2(c-a,.75),0],{r:.008})}
  // Gehwege. Oberfläche senkt sich zur Furt
  const geh=(x0,x1,za,zb,ny,f)=>B.boden(x1-x0,zb-za,'gehweg:#cbc4b8',[(x0+x1)/2,0,(za+zb)/2],{nx:16,ny,hoehe:(x,z)=>f((x0+x1)/2+x,(za+zb)/2+z)});
  const hW=(x,z)=>.12-.095*(1-senk(z))*stufe(-1.15,-.16,x);geh(-4.3,-.16,-8,4,48,hW);geh(-4.3,-.16,z0,-8,2,()=>.12);geh(-4.3,-.16,4,z1,2,()=>.12);
  const hO=(x,z)=>.12-.095*(1-senk(z))*(1-stufe(9.66,10.7,x));geh(9.66,17,-8,4.9,48,hO);geh(9.66,17,z0,-8,2,()=>.12);
  // Bereich hinter der Bucht: Streifen folgen der Bordlinie
  {const P=[],N=[],U=[],I=[];const n=52;for(let i=0;i<=n;i++){const z=4.9+(z1-4.9)*i/n,a=ostX(z)+.16;for(const x of [a,17]){P.push(x,.12,z);N.push(0,1,0);U.push(x,z)}}for(let i=0;i<n;i++){const A=i*2;I.push(A,A+2,A+1,A+1,A+2,A+3)}B.roh(P,N,U,I,'gehweg:#cbc4b8',null,null,{fest:true})}
  G.boden=(x,z)=>x<-.0?hW(x,z):x<3.6?.0:x<5.9?hI(x,z):x<9.5?0:hO(x,z);
  // Mittelinsel mit abgesenktem Durchgang, runden Köpfen, Pflaster und etwas Kraut
  const iz0=-7.2,iz1=4.6,hI=(x,z)=>.12-.095*(1-senk(z))*Math.max(1-stufe(3.76,4.5,x),stufe(5.0,5.74,x));
  {const L=[];const r=1.15,cx=4.75;for(let a=0;a<=12;a++){const w=PI+PI*a/12;L.push([cx+r*Math.cos(w),iz0+r+r*Math.sin(w)])}for(let z=iz0+r+.8;z<iz1-r;z+=.8)L.push([cx+r,z]);for(let a=0;a<=12;a++){const w=PI*a/12;L.push([cx+r*Math.cos(w),iz1-r+r*Math.sin(w)])}for(let z=iz1-r-.8;z>iz0+r;z-=.8)L.push([cx-r,z]);L.push(L[0]);for(let i=0;i<L.length-1;i++){const [a,c]=L[i],[d,e]=L[i+1],l=Math.hypot(d-a,e-c),mz=(c+e)/2;bord((a+d)/2-(((a+d)/2-cx)/r)*.08,mz-(Math.abs(mz-iz0)<r?-.03:0),Math.max(.05,l-.008),Math.atan2(d-a,e-c),senk(mz))}
    B.boden(2.0,iz1-iz0-2*r+.6,'gehweg:#c3bcb0',[cx,0,(iz0+iz1)/2],{nx:14,ny:44,hoehe:(x,z)=>hI(cx+x,(iz0+iz1)/2+z)});for(const s of [-1,1]){const z=s<0?iz0+r:iz1-r;B.dreh([[0,.118],[r-.1,.118]].reverse(),'gehweg:#c3bcb0',[cx,0,z],null,{seg:24})}}
  // Rippen- und Noppenplatten vor den Furten
  for(const [x0,n,h] of [[-1.02,2,hW],[4.0,2,hI],[4.95,2,hI],[10.1,2,hO]])for(let i=0;i<n;i++)for(let k=0;k<10;k++){const x=x0+i*.3,z=FZ[0]+.12+k*.285;const y=h(x,z),nx=(h(x+.1,z)-h(x-.1,z))/.2;B.in([x,y+.002,z],[0,0,Math.atan(nx)],1,()=>{B.q(.292,.012,.278,'beton:'+['#e6e3da','#ddd9cf','#ebe8e0'][Math.floor(zufall(k+i*11+x0,3)*3)],null,null,{r:.004});for(let a=0;a<5;a++)for(let c=0;c<5;c++)B.dreh([[.013,.0],[.010,.0045],[0,.005]],'beton:#e2dfd6',[(a-2)*.056,.0125,(c-2)*.054],null,{seg:7})})}
  // Häuser
  const reihe=(s,x,za,zb,saat)=>{let z=za,i=0;while(z>zb){const b0=[8.2,9.4,7.4,10.2,8.8][(i+saat)%5],k=i+saat,zz=z,l=Q=>Q.in([x,.12,zz-b0/2],[0,-s*PI/2,0],1,()=>W.haus(Q,{b:b0,stock:3+(k%3===1),art:k%4===2?'backstein':'altbau',farbe:k%4===2?'#a8583e':PUTZ[(k*4+1)%9],laden:k%2?k%4:null,balkon:k%3===0,detail:zz<-16||zz>18?0:1,nr:4+k,saat:k+3}));(zz<-16||zz>16)?B.fern(l):l(B);z-=b0;i++}};
  if(o.west)reihe(-1,-4.3,o.westBis??46,z0,0);if(o.ost)reihe(1,17,o.ostBis??46,z0,2);
  for(const x of [-6,3,12,20])B.fern(Q=>Q.in([x,.12,z0-7],null,1,()=>W.haus(Q,{b:9,stock:4,farbe:PUTZ[Math.abs(x)%9],detail:0,saat:x+9})));B.boden(60,10,as,[4,.01,z0-4]);for(const x of [-6,3,12,21])B.fern(Q=>Q.in([x,.12,z1+8],PI,1,()=>W.haus(Q,{b:9,stock:3+(x===3),farbe:PUTZ[(Math.abs(x)+3)%9],detail:0,saat:x+30})));B.boden(60,10,as,[4,.01,z1+4]);
  // Straßenmöbel
  W.laterne(B,{pos:[-.75,.12,-7.4],rot:PI/2,h:6.2,art:'modern',farbe:'#59605f'});W.laterne(B,{pos:[-.75,.12,-27],rot:PI/2,h:6.2,art:'modern',farbe:'#59605f'});W.laterne(B,{pos:[10.3,.12,-15],rot:-PI/2,h:6.2,art:'modern',farbe:'#59605f'});
  for(const [x,z] of [[.22,-6.3],[.22,5.2],[9.25,-8.2]])W.gully(B,{pos:[x,.008,z],art:'rost',rot:PI/2});W.gully(B,{pos:[7.1,.008,-1.0]});W.gully(B,{pos:[2.0,.008,-11.5]});
  W.papierkorb&&W.tonne&&W.tonne(B,{pos:[-3.7,.12,3.1],rot:PI/2});W.fahrrad&&W.fahrrad(B,{pos:[-3.75,.12,-4.4],rot:.1,farbe:'#2f6f7a'});W.bank(B,{pos:[-3.6,.12,-9.6],rot:PI/2});
  for(const z of [-10,-12,-14,-16])W.poller(B,{pos:[-.55,.12,z]});
  W.briefkasten&&B.in([-3.75,.12,1.1],[0,PI/2,0],1,()=>B.q(.02,.02,.02,'matt:#333'));
  // blaue Pfeilschilder an den Inselköpfen (rechts vorbei)
  const schild=(z,ry)=>B.in([4.75,.12,z],[0,ry,0],1,()=>{B.kontakt(.3,.3);B.stab([0,0,0],[0,1.05,0],.03,'metall:#a9aeb3',{seg:12});B.zyl(.30,.012,'metall:#b9bec2',[0,.95,.045],[PI/2,0,0],{seg:40,mitte:true});B.zyl(.29,.004,'glatt:#1f5fae',[0,.95,.053],[PI/2,0,0],{seg:40,mitte:true});B.form([[-.03,.12],[.03,.12],[.03,-.06],[.13,.04],[.13,-.045],[0,-.17],[-.13,-.045],[-.13,.04],[-.03,-.06]].map(([x,y])=>{const c=Math.cos(PI/4*1),s=Math.sin(PI/4*1);return[x*c-y*s,x*s+y*c]}),.002,'glatt:#f3f3ef',[0,.95,.056],null,{fase:0});B.zyl(.06,.5,'glatt:#f2c230',[0,0,0],null,{seg:16})});schild(-6.7,PI);schild(4.0,0);
  // Haltestelle: Glasdach, Bank, rundes Schild
  if(o.halte!==false)B.in([13.9,.12,13.2],[0,-PI/2,0],1,()=>{const a='metall:#59656b';for(const x of [-2,0,2]){B.stab([x,0,-.55],[x,2.35,-.55],.035,a);if(x)B.stab([x,0,.75],[x,2.3,.75],.03,a)}B.polster(4.5,.09,1.75,'lack:#2d7f86',[0,2.34,.05],[.03,0,0],{r:.04});for(const x of [-1,1])B.q(1.94,1.75,.012,'scheibenglas:#cfe6e4',[x,.35,-.55],null,{r:.002});B.q(.012,1.75,1.1,'scheibenglas:#cfe6e4',[-2,.35,.05],null,{r:.002});B.q(2.6,.05,.38,'holz:#a06c3c',[.3,.46,-.28],null,{r:.012});for(const x of [-.7,1.3])B.stab([x,0,-.28],[x,.46,-.28],.025,a);
    B.in([-2.9,0,1.0],null,1,()=>{B.kontakt(.4,.4);B.stab([0,0,0],[0,2.75,0],.032,'metall:#a9aeb3');B.zyl(.27,.014,'glatt:#2f8f4a',[0,2.55,.045],[PI/2,0,0],{seg:40,mitte:true});B.zyl(.235,.006,'glatt:#f6d02c',[0,2.55,.054],[PI/2,0,0],{seg:40,mitte:true});for(const x of [-.075,.075])B.q(.04,.25,.004,'glatt:#2f8f4a',[x,2.425,.060],null,{r:0});B.q(.16,.04,.004,'glatt:#2f8f4a',[0,2.53,.060],null,{r:0});B.q(.32,.46,.02,'glatt:#f3f1ea',[0,1.35,.045],null,{r:.004});for(let i=0;i<11;i++)B.q(.27*(.6+.4*zufall(i,3)),.008,.002,'matt:#555',[0,1.41+i*.034,.056],null,{r:0})})});
  // Masten mit Signalgebern
  const Z={};const mb=(pos,kopf,arm)=>B.in(pos,null,1,()=>{mast(B,kopf);arm()});
  mb(M1,2.95,()=>{B.in([0,2.85,0],[0,PI/2,0],1,()=>{B.q(.05,.05,.1,'eisen:#8d9396',[0,-.2,.07]);B.in([0,0,.17],null,1,()=>Z.f1b=geber(B,['fr','fg']))});});
  mb(M2,2.95,()=>{B.in([0,2.85,0],[0,-PI/2,0],1,()=>B.in([0,0,.17],null,1,()=>Z.f1a=geber(B,['fr','fg'])));B.in([0,2.85,0],[0,PI/2,0],1,()=>B.in([0,0,.17],null,1,()=>Z.f2b=geber(B,['fr','fg'])))});
  mb(M3,2.95,()=>{B.in([0,2.85,0],[0,-PI/2,0],1,()=>B.in([0,0,.17],null,1,()=>Z.f2a=geber(B,['fr','fg'])))});
  // Kfz-Signale: nah (Blick der Fahrer nach +z, Geber schaut nach −z), fern umgekehrt
  B.in([-.42,.12,-3.75],null,1,()=>{mast(B,3.35);B.in([0,3.3,0],[0,PI,0],1,()=>B.in([0,0,.18],null,1,()=>Z.k1=geber(B,['r','o','g'],.1)))});
  B.in([10.0,.12,1.55],null,1,()=>{mast(B,3.35);B.in([0,3.3,0],[0,0,0],1,()=>B.in([0,0,.18],null,1,()=>Z.k2=geber(B,['r','o','g'],.1)))});
  const g=B.ende();G.add(g);W.vorlauf&&!globalThis.OHNEVOR&&W.vorlauf(b.r,g);
  // Bäume, Büsche, Laub
  W.baeume(b,[{art:'linde',hoehe:6.8,saat:4},{art:'ahorn',hoehe:6.2,saat:7}],(o.baeume||[[-1.5,-12.5],[-1.5,-22],[15.4,3.4],[15.2,-7],[15.5,22],[-1.5,11.5],[14.8,-18]]).map(([x,z],i)=>({pos:[x,.12,z],s:.92+.16*zufall(i,3),rot:i*1.7})),{eltern:G});
  const bl=[];for(let i=0;i<170;i++){const w=zufall(i,31)<.5,x=w?-3.9*Math.pow(zufall(i,32),1.2)-.2:zufall(i,32)<.6?.12+.35*Math.pow(zufall(i,34),2):3.75+2*zufall(i,34),z=-14+18*zufall(i,33);bl.push({pos:[x,(x<0?hW(x,z):x<3.6?.008:hI(x,z))+.004,z],rot:[-.1+.25*zufall(i,35),zufall(i,36)*6.28,.2*zufall(i,37)],s:.7+.7*zufall(i,38),farbe:['#c98a2a','#a9642a','#d6a93a','#8a7a34'][i%4]})}
  W.streue(b,Q=>Q.form([[0,-.03],[.018,-.012],[.024,.008],[.008,.03],[0,.042],[-.008,.03],[-.022,.006],[-.016,-.014]],.0006,'matt:#ffffff',null,[-PI/2,0,0],{fase:0}),bl,{eltern:G,schatten:false});
  // Kästen
  G.k1=kasten(G,{kugel:true,saat:1});G.k1.position.copy(K1);G.k1.rotation.y=-PI/2;G.k2=kasten(G,{kugel:false,saat:2});G.k2.position.copy(K2);G.k2.rotation.y=-PI/2;
  for(const k of [G.k1,G.k2])for(const y of [.045,.165]){const s=new T.Mesh(new T.CylinderGeometry(.0545,.0545,.018,26,1,true),HALT());s.position.set(0,y,-.122);s.castShadow=true;k.add(s);const q=new T.Mesh(new T.BoxGeometry(.05,.018,.03),HALT());q.position.set(0,y,-.064);k.add(q)}
  // Autos
  const F=[['kompakt','#b23a2e'],['kombi','#3f6f8f'],['limousine','#d8d5cc'],['suv','#40564a'],['kompakt','#e2a63a'],['limousine','#5a5f66']];const au=[];
  const nA=o.autos??[1,1];for(let i=0;i<nA[0]+nA[1];i++){const nah=i<nA[0],[form,farbe]=F[(i+(o.autoSaat||0))%6],a=W.auto(b,{form,farbe,kennzeichen:true,saat:i+2});G.add(a);a.nah=nah;a.r=form==='suv'?.375:form==='kompakt'?.31:.33;a.rotation.y=nah?0:PI;a.position.set(nah?1.82:7.72,0,0);
    a.fahre=z=>{a.position.z=z;const w=(nah?z:-z)/a.r,R=a.teile||a.userData.teile;for(const n of ['radVL','radVR','radHL','radHR'])if(R&&R[n])R[n].rotation.x=w};au.push(a)}
  G.nah=au.filter(a=>a.nah);G.fern=au.filter(a=>!a.nah);
  if(o.busse){G.bus=bus(b,{innen:o.innen});G.add(G.bus)}
  // Zustand: f1/f2 = 'r'|'g' (Fußgänger nah/fern), k1/k2 Kfz
  G.signal=(f1,f2,k1=f1==='g'?'r':'g',k2=f2==='g'?'r':'g')=>{const f=x=>x==='g'?['fg']:['fr'],k=x=>x==='ro'?['r','o']:[x];Z.f1a(f(f1));Z.f1b(f(f1));Z.f2a(f(f2));Z.f2b(f(f2));Z.k1(k(k1));Z.k2(k(k2));return G};
  // Busweg: Vorder- und Hinterachse folgen einer Kurve aus der Bucht (z fällt)
  G.weg=z=>{const s=stufe(12.2,4.5,z);return lerp(10.98,7.75,s*s*(3-2*s)*.5+s*.5)};
  G.stelleBus=(z)=>{const v=z-3.1,h=z+3.0,xv=G.weg(v),xh=G.weg(h);G.bus.position.set((xv*3.0+xh*3.1)/6.1,0,z);G.bus.rotation.y=Math.atan2(xv-xh,v-h);G.bus.rad(-z/.47,clamp((G.weg(v-.5)-G.weg(v+.5))*-1.0-(xv-xh)/-6.1,-.5,.5)*.55);return G};
  return G}
let H_;const HALT=()=>H_||(H_=new T.MeshStandardMaterial({color:'#6b7074',roughness:.45,metalness:.7}));
