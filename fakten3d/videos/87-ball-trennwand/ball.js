// EINE Funktion für alle Ballflüge: Wurf nach 4,905 t². Dazu der Weg im Inneren der Maschinen
import {T,V,clamp,lerp,stufe} from 'fakten3d';
const {PI,sin,cos,sqrt}=Math;
export const G=4.905,RB=.085,MX=1.42,MZ=-.75,DREH=[0,.46,.36],ARM=.42,ABW=200*PI/180-40*PI/180,RUHE=207*PI/180;
// Orte: sx=-1 linke, +1 rechte Maschine
export const wo=(sx,x,y,z)=>V(sx*MX+sx*x,y,MZ+z); // x > 0 zeigt nach außen
export const loeffel=(sx,w)=>wo(sx,-cos(w)*ARM,DREH[1]+sin(w)*ARM,DREH[2]);
export const START={L:loeffel(-1,ABW),R:loeffel(1,ABW)},FANG={L:wo(-1,0,1.17,-.12),R:wo(1,0,1.17,-.12)};
const ort=(o,ab)=>typeof o==='string'?(ab?START:FANG)[o]:o;
export const zeitVon=(A,B,h)=>{const s=Math.max(h,A.y+.01,B.y+.01);return sqrt((s-A.y)/G)+sqrt((s-B.y)/G)};
// Punkt des Wurfs von A nach B mit Scheitelhöhe h, x Sekunden nach dem Abwurf
export const flug=(A,B,h,x)=>{const s=Math.max(h,A.y+.01,B.y+.01),v=2*sqrt(G*(s-A.y)),D=sqrt((s-A.y)/G)+sqrt((s-B.y)/G),u=x/D;return V(lerp(A.x,B.x,u),A.y+v*x-G*x*x,lerp(A.z,B.z,u))};
export const HOCH=3.0;
export const DAUER=zeitVon(START.L,FANG.R,HOCH);
// Armwinkel des Löffels, L = Abwurfzeiten dieser Maschine
export const armW=(t,L)=>{let w=RUHE;for(const a of L){if(t>a-.16&&t<a+.9){if(t<a)w=lerp(RUHE,ABW,((t-a+.16)/.16)**2);else if(t<a+.09)w=lerp(ABW,ABW-1.0,sin((t-a)/.09*PI/2));else w=lerp(ABW-1.0,RUHE,stufe(a+.12,a+.62,t))}}return w};
// Weg in der Maschine: u 0 Trichterrand … 1 liegt im Löffel
const innen=(sx,u)=>{if(u<.40){const q=u/.40,a=q*7.5,r=.15*(1-q)**.8;return wo(sx,cos(a)*r,1.17-.30*q*q-.03*q,-.12+sin(a)*r)}if(u<.52){const q=(u-.40)/.12;return wo(sx,.24*q,.84-.24*q,-.12)}const q=(u-.52)/.48,P=RINNE(q**1.25);return wo(sx,...P)};
// Mitte des Balls auf der Rinne: seitlich aus dem Gehäuse, nach vorn in den Löffel
export const RINNE=q=>{const e=q<.8?0:(q-.8)/.2;return[lerp(.24,.374,q),q<.8?lerp(.60,.385,q/.8):lerp(.385,.27,e*e),lerp(-.12,.36,q)]};
// E = [[Abwurfzeit, von, nach, Scheitel?, Flug-Endort bleibt?],...]; liefert {P, fliegt, i, u}
export const LAUF=.72;
export function bahn(t,E){let i=-1;for(let k=0;k<E.length;k++)if(t>=E[k][0])i=k;if(i<0){const [t0,von]=E[0];if(typeof von!=='string')return{P:von.clone(),fliegt:false,i:-1,u:0};const sx=von==='L'?-1:1,d=t0-t;return{P:d<.16?loeffel(sx,armW(t,[t0])).add(V(0,.03*(d/.16),0)):innen(sx,clamp(1-(d-.16)/LAUF)),fliegt:false,i:-1,u:0}}
  const [t0,von,nach,h=HOCH]=E[i],A=ort(von,true),B=ort(nach,false),D=zeitVon(A,B,h),x=t-t0;if(x<=D)return{P:flug(A,B,h,x),fliegt:true,i,u:x/D,D};
  if(typeof nach!=='string')return{P:B.clone(),fliegt:false,i,u:1,D};const sx=nach==='L'?-1:1,nx=E[i+1],ta=t0+D,te=nx&&nx[1]===nach?Math.min(ta+LAUF,nx[0]-.17):ta+LAUF;if(nx&&nx[1]===nach&&t>nx[0]-.16)return{P:loeffel(sx,armW(t,[nx[0]])).add(V(0,.03*((nx[0]-t)/.16),0)),fliegt:false,i,u:1,D};return{P:innen(sx,clamp((t-ta)/Math.max(.05,te-ta))),fliegt:false,i,u:1,D}}
export const landung=(E,i)=>{const [t0,von,nach,h=HOCH]=E[i];return t0+zeitVon(ort(von,true),ort(nach,false),h)};
export const abwuerfe=(E,s)=>E.filter(e=>e[1]===s).map(e=>e[0]);
// Der Ball selbst: weicher Schaumstoffball mit Naht, dreht sich im Flug
export function ball(b,farbe='#f7c40c',r=RB){const g=new T.Group();b.s.add(g);const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle=farbe;x.fillRect(0,0,512,256);const D=new T.Color(farbe).multiplyScalar(.80).getStyle();x.strokeStyle=D;x.lineWidth=5;for(const k of [0,1]){x.beginPath();for(let i=0;i<=512;i+=4){const y=128+(k?-1:1)*(26+46*(.5+.5*cos(i/512*PI*4)));i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping;tx.anisotropy=8;const m=new T.Mesh(new T.SphereGeometry(r,48,32),new T.MeshPhysicalMaterial({map:tx,roughness:.62,sheen:.35,sheenRoughness:.6,sheenColor:new T.Color(farbe)}));m.castShadow=m.receiveShadow=true;g.add(m);g.m=m;g.r=r;g.setze=(P,t=0,o={})=>{g.position.copy(P);m.rotation.set(t*5.1+(o.dx||0),t*2.3+(o.dy||0),.4);const d=o.druck||0;g.scale.set(1+d*.35,1-d*.55,1+d*.35);g.updateMatrixWorld(true)};return g}
