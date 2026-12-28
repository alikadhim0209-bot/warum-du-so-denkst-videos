// Szenenbau in der Luft: Flieger, Wolkenmeer, Licht, Douglas auf dem Sitz
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';import * as L from './leute.js';import * as F from './flieger.js';import {volumenmeer,ZEIT,zeitMix} from './wolken.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export {ZEIT,zeitMix};
// Lebendiges Rütteln des Flugzeugs (Winkel), aus t
export const wackel=(t,k=1)=>[k*(.0075*sin(t*3.1)+.004*sin(t*7.7+1)),k*.004*sin(t*2.3+.5),k*(.013*sin(t*2.1+.8)+.0045*sin(t*9.3))];
export function flug(b,{innen=true,zeit='grau',mann=true,klein=innen?5.2:4.2,schritte=innen?34:44,oben=-6,hoch=10,turm=[60,-60,22,14],licht={}}={}){b.umgebung('studio',{staerke:.9});
  const G=F.flieger(b,{fahrwerk:!innen,innen:true}),lb=F.lochblech(b,G),la=F.lache(b,G),M=volumenmeer(b,{oben,unten:-40,hoch,turm,klein,schritte,zeit});
  if(innen){b.licht({sonne:[2.4,3.1,1.5],farbe:'#f2f5f7',staerke:2.6,umgebung:.80,weite:1.8,ziel:[0,.6,.1],weich:4,kante:.55,kantenfarbe:'#dfeaf2',...licht})}
  else b.licht({sonne:[3,4.2,2.2],farbe:'#fff3df',staerke:3.0,umgebung:.85,weite:6.5,ziel:[0,.5,-.6],weich:3,kante:.4,...licht});
  b.look('klar',{farbtreu:.7,bloom:.35,...(innen?{belichtung:1.22}:{})});if(innen)b.aufheller(.5);let d=null;if(mann){d=L.douglas(b);b.s.remove(d);G.add(d);d.position.set(0,0,-.30)}
  const S=new W.Bauer(b,5);// Schraubenzieher: Griff y .0–.13, Klinge nach -y
  const sz=W.werkzeug?schrauber(b):null;b.cam.near=.03;b.cam.updateProjectionMatrix();
  return{G,lb,la,M,d,sz,w:p=>G.localToWorld(V(...p)),tick(t,{k=1,an=true}={}){G.rotation.set(...wackel(t,k));G.position.y=.012*k*sin(t*1.7);G.dreh(t,an);M.setze(t,{versatz:t*9});G.updateMatrixWorld(true)}}}
// Schraubenzieher: Spitze im Ursprung, zeigt nach -y, Griff oben (y .17–.30)
export function schrauber(b,eltern){const g=new T.Group(),B=new W.Bauer(b,31);B.stab([0,.014,0],[0,.275,0],.0062,'chrom:#c3c8ca');B.q(.0150,.022,.0034,'chrom:#c3c8ca',[0,.0,0],null,{r:.0008});B.dreh([[0,.250],[.012,.250],[.0145,.258],[.0145,.274],[.0185,.284],[.0205,.310],[.0195,.350],[.0205,.385],[.0165,.405],[.007,.412],[0,.413]],'lack:#c8451f',null,null,{seg:28});for(let i=0;i<8;i++){const a=i/8*2*PI;B.stab([cos(a)*.0205,.306,sin(a)*.0205],[cos(a)*.0205,.390,sin(a)*.0205],.0024,'lack:#8f2c12',{seg:6})}g.add(B.ende());(eltern||b.s).add(g);return g}
