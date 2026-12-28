// Versuchsraum: kühles helles Licht, zwei gleich lange Wege. Bahn A (x=-.56) mit Türwand bei z=-2.1, Bahn B (x=.56) ohne. Start z=-4.3, Ziel z=0
import {T,V,clamp,lerp,zufall} from 'fakten3d';
import * as W from 'welt';
const {PI,abs}=Math;
export const START=-4.3,ZIEL=0,TZ=-2.1,XA=-.56,XB=.56;
const bau=W.ort((B,o)=>{const f=o.farben,WE='seide:#f2f4f4',wA='wand:'+f[0],wB='wand:'+f[1],GR='seide:#dfe5e8',H=2.7;
  B.boden(5.2,8,'parkett:'+(o.boden||'#cfc3ae'),[0,0,-2.2],{nx:8,ny:8,streu:0,fest:true});
  W.wand(B,5.2,H,wA,[],{pos:[0,0,-5.6],dicke:0});W.sockel(B,5.2,WE,[],{pos:[0,0,-5.6]});for(const s of [-1,1]){W.wand(B,8,H,s<0?wA:wB,s<0?[]:[{x:-1.2,y:.95,w:1.5,h:1.3}],{pos:[s*2.35,0,-2.2],rot:[0,-s*PI/2,0],dicke:s<0?0:.16,laibung:WE});W.sockel(B,8,WE,[],{pos:[s*2.35,0,-2.2],rot:[0,-s*PI/2,0]})}
  B.in([2.35,.95,-3.4],[0,-PI/2,0],1,()=>W.fenster(B,{w:1.5,h:1.3,sprossen:0,rahmen:WE,aussicht:'himmel',hell:1.05}));
  if(o.hinten)B.in(null,null,1,()=>{W.wand(B,5.2,H,wB,[{x:1.5,y:.95,w:1.2,h:1.3}],{pos:[0,0,1.9],rot:[0,PI,0],dicke:0});W.sockel(B,5.2,WE,[],{pos:[0,0,1.9],rot:[0,PI,0]});B.in([0,0,1.9],[0,PI,0],1,()=>{W.bilderrahmen(B,{pos:[.35,1.62,.012],b:.5,h:.66,motiv:1,rahmen:'matt:#4a5a66'})})});
  // Trennwand zwischen den Bahnen, halbhoch, damit man beide sieht
  if(o.mitte!==false){B.q(.05,.72,4.7,GR,[0,0,-2.3],null,{r:.012});B.q(.075,.025,4.73,WE,[0,.72,-2.3],null,{r:.008})}
  // Türwand quer über Bahn A: vorn und hinten andere Farbe
  if(o.tuerwand!==false){const l=2.31,x=-1.19,w=.84,h=2.08;B.in([x,0,TZ],null,1,()=>{W.wand(B,l,H,wB,[{x:XA-x,y:0,w,h}],{pos:[0,0,.05],dicke:.10,laibung:WE});W.wand(B,l,H,wA,[{x:-(XA-x),y:0,w,h}],{pos:[0,0,-.05],rot:[0,PI,0],dicke:0});B.q(.012,H,.10,WE,[l/2,0,0],null,{r:.002});B.q(l,.012,.10,WE,[0,H,0]);
    for(const [z,r] of [[.05,0],[-.05,PI]])B.in([XA-x,0,z],[0,r,0],1,()=>{for(const s of [-1,1])B.q(.08,h+.07,.022,WE,[s*(w/2+.04),0,.011],null,{r:.006});B.q(w+.16,.08,.022,WE,[0,h,.011],null,{r:.006})});B.q(w,.012,.12,'holz:#9a7a55',[XA-x,0,0])})}
  if(o.tuerwand!==false&&o.blatt!==false){const w=.84,h=2.08;B.in([XA-w/2+.02,0,TZ+.06],[0,-1.52,0],1,()=>{B.q(w-.05,h-.03,.04,o.tuerf||'seide:#e7a63c',[(w-.05)/2,.008,0],null,{r:.004});for(const s of [-1,1]){B.stab([w-.12,1.05,s*.02],[w-.12,1.05,s*.06],.009,'metall:#c9ccd0');B.stab([w-.12,1.05,s*.06],[w-.25,1.05,s*.06],.009,'metall:#c9ccd0')}})}
  // Wegmarken am Boden: gleich lang
  for(const x of [XA,XB]){B.q(.05,.003,ZIEL-START,'matt:#f0c02e',[x,.0005,(START+ZIEL)/2],null,{r:.0005});for(const z of [START,ZIEL])B.q(.62,.003,.05,'matt:#f0c02e',[x,.0008,z],null,{r:.0005})}
  // Tische, Kleinkram
  for(const [x,z] of [[XA-.02,-5.05],[XB+.02,-5.05]])B.in([x,0,z],null,1,()=>{B.kontakt(1.1,.7);B.q(1.0,.032,.52,'holz:#d6b98c',[0,.72,0],null,{r:.008});for(const a of [-1,1])for(const c of [-1,1])B.stab([a*.44,0,c*.21],[a*.44,.72,c*.21],.016,'lack:#f1f3f3')});
  W.regal(B,{pos:[-2.18,0,-4.4],rot:PI/2,b:.9,h:1.7,t:.28,n:4,holz:'holz:#d6b98c'});W.topfpflanze(B,{art:'monstera',pos:[1.95,0,-5.15],s:.85,topf:'porzellan:#eef1f1'});W.uhr(B,{pos:[0,2.05,-5.58],r:.16,rahmen:'matt:#4a5a66'});W.stuhl(B,{pos:[2.0,0,-1.6],rot:-PI/2,art:'buero',polster:'stoff:#4f7fa3'});
  const Q=new T.Mesh(new T.PlaneGeometry(5.2,8),new T.MeshStandardMaterial({color:'#eef2f4',roughness:1,emissive:'#dfe8ee',emissiveIntensity:.45}));Q.position.set(0,H,-2.2);Q.rotation.x=PI/2;B.objekte.push(Q);for(const z of [-4,-1.6])for(const x of [-1.1,1.1])B.q(1.1,.02,.16,'leucht:#f4fbff',[x,H-.025,z],null,{r:.004})
},{farben:['#c3d3dc','#dfe6e3']});
export function labor(b,o={}){b.umgebung('labor',{staerke:.46});b.look('kalt',{farbtreu:.74,bloom:.16,saett:1.08,schatten:[-.004,.001,.010],lichter:[.012,.004,-.006],kontrast:1,vignette:.26});b.licht({sonne:o.sonne||[3.6,4.4,1.2],farbe:'#fff2e2',staerke:o.st??2.2,umgebung:.50,weite:o.weite||3.0,ziel:o.ziel||[0,.8,-1.6],weich:9,kante:.45,kantenfarbe:'#cfe2ff'});b.aufheller(o.auf??.42,'#ffe6d4');b.hintergrund('#dfe7ea');return bau(b,o)}
