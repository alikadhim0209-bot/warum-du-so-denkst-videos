// Die Bühne: Wiese mit Strohwand, Weg, Zaun, Hügeln. Alle Zustände an einer Stelle
import {LOCH,LOCH2} from './stroh.js';import {T,V,lerp,clamp,stufe,zufall as zf,rausch} from 'fakten3d';import * as W from 'welt';import * as ST from './stroh.js';
const {sin,cos,abs,PI,exp}=Math;const col=f=>new T.Color(f);
export const WEG=[2.55,4.35];
export const ZEIT={
 morgen:{art:'morgen',sonne:[-.50,.50,.70],st:3.3,sf:'#ffd9a2',um:.74,oben:'#5a9bd4',mitte:'#a9cfe6',unten:'#ffe6c0',nebel:.0065,nebelfarbe:'#f4e2c0',auf:.42},
 mittag:{art:'tag',sonne:[-.42,.80,.55],st:3.4,sf:'#fff1d6',um:.72,oben:'#3f8ad4',mitte:'#93c3e8',unten:'#e2eef0',nebel:.0050,nebelfarbe:'#dbe8e6',auf:.36},
 herbst:{art:'mild',sonne:[-.60,.44,.62],st:3.0,sf:'#ffcf94',um:.74,oben:'#6f9cc4',mitte:'#bccdd4',unten:'#f8dfb8',nebel:.0085,nebelfarbe:'#ecd3ac',auf:.46},
 winter:{art:'winter',sonne:[-.45,.55,.62],st:2.3,sf:'#fff2e0',um:.95,oben:'#8fa9bf',mitte:'#bccad6',unten:'#e6e8ea',nebel:.020,nebelfarbe:'#dfe5ea',auf:.40},
 sturm:{art:'grau',sonne:[-.40,.70,.60],st:2.1,sf:'#f2ead8',um:.95,oben:'#75838f',mitte:'#9fabb2',unten:'#cfd2cc',nebel:.012,nebelfarbe:'#c5c9c4',auf:.40}};
export const Hh=(x,z)=>{const d=Math.max(0,Math.hypot(x*.9,z)-15);return d*d*.0042/(1+d*.030)*(1+.45*sin(x*.055+1.3)+.35*sin(z*.05+x*.02))-.012};
const GR={morgen:['#8fb84c','#c6d874'],mittag:['#8fbf4a','#c3dc70'],herbst:['#b3a552','#d2bf72'],winter:['#eef2f6','#ffffff'],sturm:['#8aa458','#b4bf78']};
// o: zeit, ziel, weite (Schatten), nah [x,z] (Grasblick), halme, wand true|false, weg, baeume
export function feld(b,{zeit='morgen',ziel=[0,1.2,0],weite=4,nah=[0,1.6],halme=2600,wand=true,loch=true,fern=22,seiten=false,zaun=true,streu=true,hoehe=.11,gw=[7,4.5],nebel,kante=true,aus}={}){LOCH.value.set(0,-9,.1,.1);LOCH2.value.set(0,-9,.1,.1);const S={...ZEIT[zeit]};if(nebel)S.nebel=nebel;const {auf,...Z}=S,schnee=zeit==='winter',herbst=zeit==='herbst';W.himmelswelt(b,{...Z,weite,ziel,fern,wolken:zeit==='sturm'?14:8,wolkenArt:'natur',saat:4});b.aufheller(auf,'#ffe9cc');
  const E=new T.Group();b.s.add(E);const O={E,zeit},B=new W.Bauer(b,31),[g0,g1]=GR[zeit].map(col);
  W.gelaende(b,{weite:150,n:96,h:Hh,stoff:schnee?'putz':'wiese',eltern:E,naht:1.8,ton:(x,z)=>{const f=.5+.5*rausch(x*.17,z*.17,7),d=Math.hypot(x,z),st=.5+.5*Math.tanh(4*sin((x*.35+z)*.16+rausch(x*.03,z*.03,2)*3));const c=g0.clone().lerp(g1,f);if(d>22&&!schnee)c.lerp(col(st>.5?'#d9c25c':'#7fae48'),.45*stufe(22,34,d));return c}});
  // Feldweg (läuft in x)
  if(!schnee){const w=70,g=new T.PlaneGeometry(w,WEG[1]-WEG[0]+.7,150,12);g.rotateX(-PI/2);const zm=(WEG[0]+WEG[1])/2;g.translate(0,0,zm);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=(z-zm)/((WEG[1]-WEG[0])/2),a=abs(v),sp=exp(-(((a-.55)/.22)**2)),r=rausch(x*1.7,z*2.1,3);p.setY(i,Hh(x,z)+.022+.009*r-(a>1.05?.05:0)-sp*.010+.012*(a<.4?1:0));const k=.88+.16*sp+.10*r,gr=a<.28?.35+.3*r:a>.98?.6:0,c=col('#ffffff').lerp(col('#9fb765'),clamp(gr));C.push(c.r*k,c.g*k,c.b*k)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=b.stoff('erde',{meter:1.2,farbe:'#cfae84',rau:1});m.vertexColors=true;b.netz(g,m,null,null,E).castShadow=false}
  // Bäume und Büsche in der Ferne, Waldkante auf den Hügeln
  const orte=[];for(let i=0;i<46;i++){const a=zf(i,1)*2*PI,R=24+30*zf(i,2),x=sin(a)*R,z=cos(a)*R;if(abs(z-3)<4||(abs(x)<11&&z<0&&z>-26))continue;orte.push({pos:[x,Hh(x,z)-.1,z],s:lerp(.7,1.25,zf(i,3))})}
  W.baeume(b,herbst?[{art:'linde',hoehe:7,saat:3,farbe:'#c9762a'},{art:'ahorn',hoehe:7,saat:2,farbe:'#b9482a'},{art:'birke',hoehe:8,saat:5,farbe:'#d9a83a'}]:schnee?[{art:'kahl',hoehe:7,saat:3},{art:'tanne',hoehe:8,saat:4}]:[{art:'linde',hoehe:7,saat:3},{art:'eiche',hoehe:7,saat:2},{art:'birke',hoehe:8,saat:5}],orte,{eltern:E,nah:10});
  for(const [R,hh,f,sa] of [[62,5,schnee?'#93a0a8':herbst?'#a8743a':'#5f8240',1],[80,8,schnee?'#b3bdc4':herbst?'#b98f58':'#86a56a',2]]){const n=420,g=new T.BufferGeometry(),P=[],C=[],I=[],c=col(f);for(let i=0;i<=n;i++){const a=i/n*2*PI,x=sin(a)*R,z=cos(a)*R,k=(1+.25*rausch(x*.12,z*.12,sa)+.18*rausch(x*.45,z*.45,sa+3))*hh,y=Hh(x,z)-1;for(let j=0;j<4;j++){const v=j/3;P.push(x,y+k*v,z);const l=lerp(.5,1,v*v)*(1+.2*rausch(x*.7,z*.7+v*3,sa+9));C.push(c.r*l,c.g*l,c.b*l)}}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const A=i*4+j;I.push(A,A+4,A+5,A,A+5,A+1)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);E.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))}
  // Weidezaun jenseits des Wegs und hinten
  if(zaun){for(const [x,z,r,l] of [[-13,6.3,0,16],[13,6.3,0,16],[-16,-6,.5,12.8],[16,-6,-.5,12.8]])W.zaun(B,{l,h:1.05,art:'weide',pos:[x,Hh(x,z),z],rot:[0,r,0]});E.add(B.ende())}
  if(wand){O.wand=ST.wand(b,{eltern:E,seiten});if(loch)O.loch=ST.loch(b,[0,1.42],[.56,.80],{eltern:E})}
  if(streu)ST.streu(b,schnee?200:900,{eltern:E,y:(x,z)=>.0,x:wand?8.5:3});
  if(!schnee&&halme)W.gras(b,{weite:gw[0],tiefe:gw[1],mitte:[nah[0],0,nah[1]],blick:[0,0],hoehe,farbe:herbst?['#7a6a2a','#c9b05a']:['#456f1f','#b4d062'],gelaende:Hh,max:halme,aus:(x,z)=>(z>WEG[0]-.05&&z<WEG[1]+.05)||(wand&&z<.10&&z>-3)||!!aus?.(x,z),blumen:herbst?0:46,eltern:E});
  O.H=Hh;return O}
