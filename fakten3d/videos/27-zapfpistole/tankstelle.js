// Tankstelle in der Abenddämmerung, ohne Marken. Auto links (Heck zur Kamera), Einfüllstutzen bei STUTZEN, Säule rechts hinten.
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {pistole,auslauf,BW} from './pistole.js';
export const STUTZEN=[-.449,.925,0];
export function zahlwerk(b,w=.46,h=.30){const c=document.createElement('canvas');c.width=768;c.height=500;const g=c.getContext('2d'),x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:x,toneMapped:false}));m.material.color.setScalar(1.25);
  m.setze=l=>{g.fillStyle='#0a1512';g.fillRect(0,0,768,500);const z=(v,y,ein,st)=>{const s=v.toFixed(2).replace('.',',');g.textBaseline='middle';g.textAlign='right';g.font='800 150px Montserrat';g.fillStyle='#16302a';g.fillStyle='#8dffcf';[...s].reverse().reduce((X,q)=>{g.fillText(q,X,y);return X-(q===','?48:104)},600);g.font='700 58px Montserrat';g.textAlign='left';g.fillStyle='#4fae8d';g.fillText(ein,628,y+30)};z(l*1.7,140,'Euro',0);z(l,360,'Liter',1);g.strokeStyle='#1c3a32';g.lineWidth=6;g.strokeRect(12,12,744,476);g.beginPath();g.moveTo(12,250);g.lineTo(756,250);g.stroke();x.needsUpdate=true};m.setze(0);return m}
export function saeule(b,{pos=[0,0,0],rot=0,haken=true}={}){const g=new T.Group();b.add(g);g.position.set(...pos);g.rotation.y=rot;const w=b.mat('#e9edf0',{rau:.35,lack:.6}),d=b.mat('#20262c',{rau:.4,lack:.4}),a=b.mat('#0f6b4a',{rau:.35,lack:.7}),e={eltern:g};
  b.quader(1.05,.14,.62,b.stoff('sichtbeton',{meter:true}),[0,.07,0],null,{r:.03,...e});b.quader(.82,1.75,.42,w,[0,1.0,0],null,{r:.05,...e});b.quader(.84,.16,.44,a,[0,.28,0],null,{r:.03,...e});b.quader(.66,.44,.02,d,[0,1.55,.213],null,{r:.015,...e});b.quader(.92,.34,.46,a,[0,2.04,0],null,{r:.06,...e});b.quader(.80,.05,.468,b.leucht('#eafff4',.7),[0,2.04,0],null,{r:.01,...e});
  const z=zahlwerk(b,.58,.375);z.position.set(0,1.55,.2255);g.add(z);g.zahl=z;for(let i=0;i<3;i++){b.quader(.17,.36,.05,d,[-.23+i*.23,1.02,.21],null,{r:.02,...e});b.quader(.15,.06,.012,b.mat(['#2c9c67','#e2b23a','#3b7fd0'][i],{rau:.4}),[-.23+i*.23,1.255,.215],null,{r:.008,...e})}
  if(haken)for(const i of [0,2]){const q=pistole(b);q.scale.setScalar(.082);g.add(q);q.rotation.set(0,Math.PI/2,0);q.rotateZ(1.75);q.position.set(-.23+i*.23,1.04,.285);q.traverse(o=>{if(o.isMesh)o.castShadow=false})}return g}
export function tankstelle(b,{auto='#a92d25',zeit='abend',nah=false}={}){W.himmelswelt(b,{art:zeit,licht:false,nebel:.006});b.licht({sonne:[2.2,5.2,3.4],farbe:'#fff1dc',staerke:2.5,umgebung:.62,weite:nah?1.6:3.2,ziel:[0,1,-.2],weich:9,kante:.55,kantenfarbe:'#ffb27a'});
  const as=b.stoff('asphalt',{meter:true,nass:.45,farbe:'#b9bcc2'});b.boden(as,70);const be=b.stoff('sichtbeton',{meter:true,farbe:'#cfd2d2'});b.quader(1.7,.15,9,be,[1.28,.0,-3.2],null,{r:.03});
  // Dach mit Lichtfeldern
  const w=b.mat('#eef1f3',{rau:.6}),gr=b.mat('#0f6b4a',{rau:.4,lack:.5});b.quader(13,.5,13,w,[.5,4.75,-4.5],null,{r:.04});b.quader(13.06,.2,13.06,gr,[.5,4.78,-4.5],null,{r:.03});b.quader(13.1,.045,13.1,b.leucht('#d8ffee',.9),[.5,4.63,-4.5],null,{r:.01});for(let i=0;i<4;i++)for(let j=0;j<4;j++)b.quader(1.5,.03,.55,b.leucht('#fff6e6',1.25),[-4.3+i*3.1,4.49,-9.2+j*2.9],null,{r:.01});
  for(const z of [-3.4,-8.2])b.quader(.34,4.6,.34,w,[1.75,2.3,z],null,{r:.04});
  const s1=saeule(b,{pos:[.70,.06,-1.62],rot:-.22,haken:true}),s2=saeule(b,{pos:[1.4,.06,-5.6],rot:-.2,haken:false});s2.zahl.setze(18.4);
  // Laden
  const L=new T.Group();b.add(L);L.position.set(-1.5,0,-15);const e={eltern:L};b.quader(16,3.9,.4,b.mat('#39424c',{rau:.8}),[0,1.95,-2.6],null,e);b.quader(16.4,.5,4,b.mat('#dfe5e8',{rau:.6}),[0,3.9,-1],null,e);b.quader(16.42,.12,4.02,b.leucht('#ffcf8a',.9),[0,3.78,-1],null,{r:.01,...e});
  for(let i=0;i<6;i++){b.quader(2.3,2.9,.05,b.leucht(['#ffdca0','#ffe6bd','#ffd48c'][i%3],.42),[-6.4+i*2.55,1.65,-2.3],null,e);for(let k=0;k<3;k++)for(let j=0;j<7;j++)b.quader(.26,.3+zufall(i*7+j,k)*.2,.1,b.mat(['#c8553d','#e8b04a','#4a8f7a','#d8d2c4','#5673a8'][Math.floor(zufall(i*31+j,k+3)*5)]),[-7.3+i*2.55+j*.3,.65+k*.72,-2.1],null,e);b.quader(.09,3.2,.12,b.mat('#20262c'),[-7.68+i*2.55,1.6,-1.95],null,e)}
  W.auto(b,{form:'kompakt',farbe:'#dfe3e6',pos:[-5.6,0,-9],rot:.5,starr:true});for(let i=0;i<7;i++)W.laterne(b,{art:'modern',h:6,pos:[-14+i*5.2,0,-24-(i%2)*6],an:true});
  const a=W.auto(b,{form:'kombi',farbe:auto,pos:[-1.345,0,-1.36],rot:Math.PI});
  return{auto:a,saeule:s1}}
// Pistole im Auto: Spitze steckt im Stutzen
export function imAuto(b,{tief=.80,neig=.12}={}){const g=pistole(b);g.scale.setScalar(.1);const [x,y]=auslauf(tief);g.rotation.set(0,Math.PI,0);g.rotateZ(neig);const p=V(x,y,0).multiplyScalar(.1).applyQuaternion(g.quaternion);g.position.set(...STUTZEN).sub(p);g.updateMatrixWorld(true);
  const k=new T.Group();b.add(k);k.position.set(...STUTZEN);k.rotation.set(0,Math.PI/2,0);const d=b.mat('#0d0f11',{rau:.7}),r=b.mat('#2a2e33',{rau:.4,metall:.4});b.zylinder(.082,.012,d,[0,0,-.004],[Math.PI/2,0,0],{eltern:k});b.netz(new T.TorusGeometry(.084,.0045,10,48),r,[0,0,.003],null,k);b.netz(new T.TorusGeometry(.030,.007,12,40),r,[0,0,.008],null,k);
  return g}
