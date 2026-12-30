// Der eine Ort: Parkbuchten quer zur Straße (Nase +z), Tanne nur über ihrem Platz, Laterne dazwischen, Gehweg, Häuserzeilen vorn und hinten
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';import {wagen} from './auto.js';import {gr,bau,netz,ph,tonne,ente,schild} from './dinge.js';
const {sin,cos,abs,PI}=Math;
export const HP=0,NP=-3.0,LAT=[-1.60,.14],BAUM=[-5.15,-.55],TON=[-1.72,-3.75],STU=[1.75,3.05];
export const GRUEN='#1d5236',BLAU='#8fc3e8';
export const ZEIT={
 morgen:{art:'nacht',oben:'#0d1e42',mitte:'#24457c',unten:'#6f7fa6',grund:'#141c2c',sf:'#a9c4f2',st:1.5,um:.62,nebel:.010,sterne:1,sonne:[.5,.62,.45],lat:9},
 abend:{art:'nacht',oben:'#0e1a3a',mitte:'#2c3f70',unten:'#8a6c86',grund:'#171a28',sf:'#a8bdf0',st:1.25,um:.56,nebel:.009,sterne:1,sonne:[.45,.60,.55],lat:11},
 nacht:{art:'nacht',oben:'#050b1c',mitte:'#0f2146',unten:'#29406c',grund:'#0c121e',sf:'#a6c2ff',st:1.55,um:.46,nebel:.006,sterne:1,sonne:[.5,.70,.40],lat:9},
 frueh:{art:'nacht',oben:'#23488c',mitte:'#6a93cc',unten:'#f0c9a4',grund:'#5a6070',sf:'#ffdcb8',st:3.3,um:1.25,nebel:.007,sterne:1,sonne:[.62,.42,.58],lat:5}};
// Tanne: mehrere Meter astfreier Stamm. dunkel = Vorgabe
export function tanne(b,{hell=0}={}){const g=gr(b);const h=14.5,y=1.55;const B=W.baum(b,{art:'tanne',hoehe:h,saat:4,pos:[0,0,0]});g.add(B);B.position.set(0,y,0);const r=b.stoff('rinde',{meter:.8,farbe:'#5b4636'});const st=netz(g,new T.CylinderGeometry(.30,.42,2.6,22),r,[0,1.2,0]);g.position.set(BAUM[0],0,BAUM[1]);netz(g,new T.CylinderGeometry(1.0,1.05,.06,30),b.stoff('erde',{meter:1,farbe:'#4a3a2c'}),[0,.012,0]);
  g.traverse(o=>{if(o.isMesh&&o.material&&o!==st){const L=[].concat(o.material);for(const m of L)if(m.color&&!m._96){m._96=1;m.color.multiplyScalar(hell||.55)}}});g.updateMatrixWorld(true);return g}
export function strasse(b,zeit='morgen',{baum=true,hell=0,gegen=true,hinten=true,drueben=true,frostD=1,ton=true,tonZ=false,weite=7,ziel=[-1.2,.9,.6],auf=.55,fehlt=[],lat2=true,schatten=true,stern=1,punktL=true}={}){const Z=ZEIT[zeit],O={Z};
  const {lat,sterne,...hz}=Z;W.himmelswelt(b,{...hz,sterne:0,weite,ziel,fern:20,wolken:0});O.sterne=W.sterne(b,{n:zeit==='nacht'?1500:zeit==='frueh'?260:800,r:280,groesse:zeit==='frueh'?1.0:1.25});if(auf)b.aufheller(auf,'#ffe6cc');
  const bo=b.boden(b.stoff('asphalt',{meter:true,farbe:zeit==='frueh'?'#6d7076':'#565b66'}),90);O.boden=bo;
  bau(b,null,B=>{for(const x of [-4.5,-1.5,1.5,4.5,7.5])B.q(.10,.006,4.9,'matt:#e9e8e0',[x,0,0],null,{r:.002});B.q(24,.03,3.6,'pflaster:#9a938a',[.5,0,-4.75],null,{r:.01});B.q(24,.05,.16,'stein:#b9b4aa',[.5,0,-2.88],null,{r:.015});B.q(30,.08,3.0,'pflaster:#8f8a84',[0,0,13.4],null,{r:.01});
    for(let i=0;i<9;i++)B.q(1.6,.005,.10,'matt:#d8d7cf',[-14+i*3.6,0,6.3],null,{r:.002});
    B.in([BAUM[0]-.9,0,BAUM[1]-1.1],null,1,()=>W.busch(B,{pos:[0,0,0],r:.55}));B.in([.6,.02,-6.75],null,1,()=>W.hecke(B,{pos:[0,0,0],l:4.4,h:.9}));},7);
  const FA=['#d9b98a','#c98a6a','#b9c2b0','#d8c9a8','#a9b7c8','#c9a3a0'];
  if(hinten)bau(b,null,B=>{[[-8.1,FA[4],2,'altbau'],[-1.0,FA[0],2,'altbau'],[6.1,FA[1],2,'backstein'],[13.2,FA[2],2,'altbau']].forEach(([x,f,s,a],i)=>W.haus(B,{b:6.9,stock:s,eg:3.1,hs:2.9,art:a,farbe:f,nacht:zeit!=='frueh'||true,schilder:false,detail:abs(x+1)<8?1:0,nr:' ',pos:[x,0,-7.6]}));B.q(29,8.6,.12,'matt:#2b2d31',[2.5,0,-8.12]);for(const x of [-4.55,2.55,9.65])B.zyl(.085,8.5,'metall:#6f757a',[x,.05,-7.52],null,{seg:14})},21);
  if(gegen)bau(b,null,B=>{[[-14,FA[3],2],[-7,FA[1],2],[0,FA[5],2],[7,FA[2],2],[14,FA[0],2]].forEach(([x,f,s],i)=>B.in([x,0,15],[0,PI,0],1,()=>W.haus(B,{b:6.9,stock:s,eg:3.1,hs:2.9,art:i%2?'altbau':'backstein',farbe:f,nacht:true,schilder:false,detail:abs(x)<8?1:0,nr:' '})));B.q(35,8.6,.12,'matt:#2b2d31',[0,0,15.52]);for(const x of [-10.5,-3.5,3.5,10.5])B.zyl(.07,8.5,'metall:#6f757a',[x,.05,14.93],null,{seg:14})},33);
  bau(b,null,B=>{W.laterne(B,{pos:[LAT[0],0,LAT[1]],an:true,h:3.7});W.laterne(B,{pos:[6.4,0,-3.4],an:true,h:3.7});W.laterne(B,{pos:[-3.6,.06,12.4],an:true,h:3.7});W.laterne(B,{pos:[4.6,.06,12.4],an:true,h:3.7})},4);
  if(punktL){b.punkt([LAT[0],3.35,LAT[1]],'#ffbd72',lat,9);if(lat2){b.punkt([-3.6,3.3,12.2],'#ffb868',lat*1.5,9);b.punkt([4.6,3.3,12.2],'#ffb868',lat*1.5,9)}}
  if(baum)O.tanne=tanne(b,{hell});
  if(ton){O.tonne=tonne(b,{zeichen:tonZ});O.tonne.position.set(TON[0],.03,TON[1]);O.tonne.updateMatrixWorld(true)}
  O.lat=V(LAT[0],3.35,LAT[1]);return O}
// geschlossene Häuserreihe an beliebiger Stelle, Front nach +z
export function zeile(b,x0,z){const FA=['#d9b98a','#c98a6a','#b9c2b0','#d8c9a8','#a9b7c8'];bau(b,null,B=>{for(let i=0;i<5;i++)W.haus(B,{b:7,stock:2,eg:3.1,hs:2.9,art:i%2?'backstein':'altbau',farbe:FA[i],nacht:true,schilder:false,detail:i>0&&i<4?1:0,nr:' ',pos:[x0+(i-2)*7.02,0,z]});B.q(35,8.6,.12,'matt:#2b2d31',[x0,0,z-.52]);B.q(36,.10,2.4,'pflaster:#8f8a84',[x0,0,z+1.2],null,{r:.01});W.laterne(B,{pos:[x0-1.6,0,z+2.8],an:true,h:3.7});W.laterne(B,{pos:[x0+3.4,0,z+2.8],an:true,h:3.7})},33)}
export const autoH=(b,o={})=>{const G=wagen(b,{art:'modern',farbe:GRUEN,innen:'#4b4f55',...o});G.ente=ente(b,G.innen);G.schild=schild(b,G.innen);G.position.set(o.x??HP,0,o.z??0);G.rotation.y=o.ry||0;G.updateMatrixWorld(true);return G};
export const autoN=(b,o={})=>{const G=wagen(b,{art:'modern',farbe:BLAU,innen:'#6a6058',saat:3,...o});G.position.set(o.x??NP,0,o.z??0);G.rotation.y=o.ry||0;G.updateMatrixWorld(true);return G};
// zwei fremde Autos gegenüber, vereist
export const drueben=(b,{frost=1}={})=>[[-3.2,'#8a2f2a',PI/2],[2.6,'#6d6f76',-PI/2]].map(([x,f,r],i)=>{const G=wagen(b,{art:i?'kasten':'modern',farbe:f,tuer:false,innenraum:false,licht:false});G.position.set(x,0,10.5);G.rotation.y=r;G.updateMatrixWorld(true);G.frost(frost);return G});
