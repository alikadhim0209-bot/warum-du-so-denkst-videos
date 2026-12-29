// Alte Küche in warmen Brauntönen: Tisch, verbeulte Blechdose, Herd, Hochstuhl
import {T,V,zufall,rausch,lerp,clamp} from 'fakten3d';
import * as W from 'welt';
import {netz,faerben} from 'sdf';
import {aufGeo} from '../../engine/marke.js';
const {PI,sin,cos,abs}=Math;
export const DX=.60,DZA=-.24,TYA=.75,DH=.185,DB=.33,DT=.23;
const bau=W.ort((B,o,b)=>{const zh=-2.0,q={x:-1.02,y:1.05,w:.80,h:1.0},H='holz:#6b4226',H2='holz:#83552f';
  W.raum(B,{b:4.6,zh,zv:4,h:2.7,wand:'wand:#b3926a',wandHinten:'wand:#a78559',boden:'dielen:#6e4529',hinten:[q],sockel:H});B.q(4.6,1.02,.03,'holz:#8a5c36',[0,0,zh+.015]);for(let i=0;i<24;i++)B.q(.008,1.0,.034,H,[-2.2+i*.19,.01,zh+.016]);B.q(4.6,.045,.06,H,[0,1.02,zh+.03],null,{r:.008});
  B.in([q.x,q.y,zh],null,1,()=>{W.fenster(B,{w:q.w,h:q.h,aussicht:'garten',hell:1.0,rahmen:'seide:#d9c6a0',bankstoff:H2});for(const s of [-1,1])W.vorhang(B,{pos:[s*.40,-.05,.07],b:.20,h:1.12,stoff:'stoff:#e6d2a8',saat:s+5,stange:false});B.stab([-.55,1.09,.07],[.55,1.09,.07],.009,'gold:#8a6a3a')});
  // Tellerbord
  B.q(1.25,.028,.17,H2,[.62,1.62,zh+.09],null,{r:.005});B.q(1.25,.028,.17,H2,[.62,1.98,zh+.09],null,{r:.005});for(const s of [-1,1])B.q(.03,.62,.17,H2,[.62+s*.61,1.50,zh+.09],null,{r:.005});for(let i=0;i<5;i++)B.dreh([[0,0],[.07,0],[.105,.014],[.108,.018],[.07,.008],[0,.006]],i%2?'porzellan:#e9d9b6':'porzellan:#d9b98a',[.16+i*.23,1.755,zh+.05],[PI/2-.12,0,0],{seg:32});for(let i=0;i<4;i++)B.dreh([[0,0],[.045,0],[.05,.01],[.05,.12],[.038,.15],[.02,.155],[0,.16]],'porzellan:#c08a55',[.22+i*.27,2.0,zh+.09],null,{seg:22});for(let i=0;i<5;i++)B.rohr([[.14+i*.24,1.50,zh+.10],[.14+i*.24,1.47,zh+.13],[.14+i*.24,1.44,zh+.10]],.004,'gold:#8a6a3a',{seg:10});for(let i=0;i<3;i++)B.dreh([[0,0],[.038,0],[.044,.08],[.040,.08],[.035,.008]],'email:#b0673a',[.38+i*.24,1.37,zh+.11],null,{seg:22});
  // Kommode darunter
  B.in([.95,0,zh+.24],null,1,()=>W.kommode(B,{b:1.2,h:.86,t:.42,reihen:3,spalten:2,holz:'holz:#7a4d2b',griff:'gold:#a8874e'}));B.dreh([[0,0],[.06,0],[.08,.05],[.07,.13],[.05,.16],[.06,.18]],'porzellan:#d9b98a',[1.25,.88,zh+.22],null,{seg:26});
  B.in([0,0,-.06],null,1,()=>W.tisch(B,{l:2.0,t:.84,h:TYA,holz:'holz:#7f5230'}));
  // Hochstuhl links
  B.in([-.60,0,-.82],[0,.22,0],1,()=>{for(const s of [-1,1])for(const e of [-1,1])B.stab([s*.21,0,e*.20],[s*.15,.90,e*.13],.016,H2);B.q(.34,.026,.30,H2,[0,.52,0],null,{r:.006});B.q(.33,.40,.022,H2,[0,.62,-.15],null,{r:.008});for(const s of [-1,1])B.q(.024,.03,.36,H2,[s*.165,.80,.02],null,{r:.006});B.q(.42,.022,.20,'holz:#9a6a3e',[0,.80,.22],null,{r:.008});B.stab([-.18,.22,.18],[.18,.22,.18],.012,H2)});
  W.licht(b,o,{sonne:[-2.8,3.2,3.0],farbe:'#ffca80',staerke:2.9,umgebung:.55,weite:3.0,ziel:[.1,.9,-.4],weich:5,hdri:'wohnung'});return{plaetze:{},mehr:{}}});
export function blechdose(b){const g=new T.Group();b.s.add(g);g.position.set(DX,TYA,DZA);const mt=()=>new T.MeshPhysicalMaterial({vertexColors:true,metalness:.55,roughness:.48,envMapIntensity:.9});const A=new T.Color('#a58c62'),R=new T.Color('#7a4526'),H=new T.Color('#c9b48a'),c=new T.Color();
  const rb=(x,y,z,w,h,d,r)=>{const qx=abs(x)-w/2+r,qy=abs(y)-h/2+r,qz=abs(z)-d/2+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r};
  const beul=(x,y,z)=>{let d=0;for(const [a,e,f,r,s] of [[-.09,.07,.115,.05,.011],[.08,.12,.115,.042,.009],[.02,.04,.115,.035,-.004],[-.165,.10,.02,.05,.010],[.165,.07,-.02,.05,.010],[-.14,.16,.09,.035,.008]])d+=s*Math.exp(-(((x-a)**2+(y-e)**2+(z-f)**2)/(r*r)));return d};
  const fa=(x,y,z)=>{const n=rausch(x*40,y*40,z*40),n2=rausch(x*11,y*11,z*11+3);if(abs(x)<DB/2-.011&&abs(z)<DT/2-.011&&y>.012)return c.set('#3a2618');c.copy(A).lerp(H,.35*n);return c.lerp(R,clamp(1.8*(n2-.52))+.35*clamp((.02-y)/.02))};
  const k=netz((x,y,z)=>Math.max(rb(x,y-DH/2,z,DB,DH,DT,.020)+beul(x,y,z),-rb(x,y-.118,z,DB-.026,.20,DT-.026,.012)),[[-.19,-.01,-.14],[.19,.20,.14]],.0045);const m=new T.Mesh(faerben(k,fa),mt());m.castShadow=m.receiveShadow=true;g.add(m);aufGeo(m,'die-psyche',{breite:.27,stil:'druck',farbe:'#4a2010',pos:[0,.082,0]});
  const de=new T.Group();de.position.y=DH-.028;g.add(de);const l=netz((x,y,z)=>Math.max(rb(x,y-.022,z,DB+.016,.044,DT+.016,.014)+.7*beul(x,y+DH-.03,z),-rb(x,y-.008,z,DB-.004,.044,DT-.004,.010)),[[-.19,-.01,-.14],[.19,.06,.14]],.0040);const lm=new T.Mesh(faerben(l,fa),mt());lm.castShadow=lm.receiveShadow=true;de.add(lm);
  // Deckel klappt um die hintere Kante auf (w = Winkel)
  const klapp=w=>{const c_=(DT+.016)/2;de.rotation.x=-w;de.position.set(0,DH-.028+c_*sin(w),-c_+c_*cos(w));g.updateMatrixWorld(true)};
  return{g,dose:m,klapp,deckel:de,oben:TYA+DH-.028+.044,P:(x=0,z=0)=>g.localToWorld(V(x,DH+.016,z)),vorn:(x,y)=>g.localToWorld(V(x,y,DT/2))}}
export const altkueche=(b,o={})=>bau(b,o);
