// Versuchsraum: blaue Wand, Schreibtisch, großer Bildschirm. Sie sitzt am Ursprung und schaut nach +z auf den Schirm
import {T,V} from 'fakten3d';import * as W from 'welt';import {stuhl} from './raum.js';
const {PI,sin,cos,abs}=Math;export const TY=.72,MO={y:1.14,z:.74,w:.86,h:.60};
export function labor(b){const B=new W.Bauer(b,41),R={},zh=-1.7,zv=1.75;b.umgebung('wohnung',{staerke:.75});b.himmel('#9cc6ea','#eaf2f6',{umgebung:'wohnung'});
  W.raum(B,{b:4.2,zh,zv,h:2.8,wand:'wand:#5f93bd',wandHinten:'wand:#5f93bd',boden:'zement:#c9d3da',hinten:[],sockel:'seide:#e9eff3'});
  // Tisch
  B.q(1.75,.035,.72,'holz:#e0c49a',[0,TY-.035,.62],null,{r:.010});for(const x of [-.82,.82]){B.q(.04,TY-.035,.60,'seide:#eef1f3',[x,0,.64],null,{r:.006})}B.q(1.6,.36,.02,'seide:#e3e8ec',[0,.32,.92],null,{r:.005});
  B.q(.46,.014,.15,'plast:#e9ecee',[.12,TY,.40],[.05,0,0],{r:.006});for(let r=0;r<4;r++)for(let i=0;i<12;i++)B.q(.029,.007,.024,'plast:#39434c',[.12-.187+i*.034,TY+.013,.353+r*.031],[.05,0,0],{r:.003});
  B.q(.24,.004,.22,'gummi:#2d3a46',[-.36,TY,.40],null,{r:.002});
  // Becher mit Stiften, Notizblock, Tischlampe
  B.zyl(.042,.10,'lack:#f0b63c',[.62,TY+.05,.52],null,{seg:32});for(const [x,z,f] of [[.605,.51,'#c6252b'],[.63,.53,'#2f7a4c'],[.62,.505,'#2f5fa8']])B.stab([x,TY+.04,z],[x+(x-.618)*2,TY+.19,z+(z-.515)*2],.0045,'lack:'+f,{seg:10});B.q(.16,.012,.21,'karton:#f7f4ea',[.60,TY,.32],[0,-.2,0],{r:.002});
  // Wand hinter ihr: Pinnwand mit farbigen Zetteln, Regal mit Ordnern, Pflanze
  B.q(1.15,.78,.025,'holz:#c99f6b',[-.72,1.18,zh+.015],null,{r:.006});B.q(1.08,.71,.006,'karton:#d7b98a',[-.72,1.215,zh+.029],null,{r:.002});['#f3e37a','#f6a5a0','#9fd3b4','#a9c9ec','#f3e37a','#f0b98a','#a9c9ec'].forEach((f,i)=>B.q(.15,.15,.003,'karton:'+f,[-1.10+(i%4)*.25+.03*sin(i*3),1.31+.30*(i>3?1:0)+.02*cos(i*5),zh+.034],[0,0,.10*sin(i*4)],{r:.001}));
  B.q(1.05,.028,.26,'seide:#f1f4f5',[.92,1.42,zh+.14],null,{r:.004});for(let i=0;i<11;i++)B.q(.062,.28,.21,'karton:'+['#e4c05a','#f2efe6','#d96b4a','#6fa77f','#f2efe6'][i%5],[.48+i*.069,1.448,zh+.14],null,{r:.004});W.pflanze&&W.pflanze(B,{pos:[1.55,0,zh+.4],h:1.1});
  B.q(.9,.62,.02,'holz:#e9e4d6',[-1.35,1.25,zv-.02],null,{r:.006});B.q(.84,.56,.006,'karton:#f0a56b',[-1.35,1.28,zv-.034],null,{r:.002});B.kug(.14,'matt:#f7ecd2',[-1.35,1.56,zv-.03],{seg:32});
  b.s.add(B.ende());R.stuhl=stuhl(b);R.stuhl.position.set(0,0,-.02);
  // Maus
  R.maus=new T.Group();{const Q=new W.Bauer(b,3);Q.kug(.034,'plast:#f2f4f5',[0,.006,0],{seg:28});const g=Q.ende();g.scale.set(.92,.75,1.55);R.maus.add(g)}b.s.add(R.maus);R.maus.position.set(-.34,TY+.004,.40);
  // Bildschirm
  const M=new T.Group();{const Q=new W.Bauer(b,5);Q.q(MO.w+.05,MO.h+.05,.035,'plast:#1f252b',[0,MO.y-MO.h/2-.025,MO.z+.022],null,{r:.012});Q.q(.07,.20,.04,'plast:#1f252b',[0,TY,MO.z+.055],null,{r:.008});Q.q(.30,.014,.20,'plast:#1f252b',[0,TY,MO.z+.05],null,{r:.006});M.add(Q.ende())}
  const c=document.createElement('canvas');c.width=1032;c.height=720;const x=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const p=new T.Mesh(new T.PlaneGeometry(MO.w,MO.h),new T.MeshBasicMaterial({map:tx}));p.rotation.y=PI;p.position.set(0,MO.y,MO.z);M.add(p);b.s.add(M);R.schirm=M;
  R.male=o=>{maleSchirm(x,o);tx.needsUpdate=true};
  b.licht({sonne:[-2.2,3.4,2.4],farbe:'#fff1dc',staerke:2.3,umgebung:.62,weite:2.4,ziel:[0,1,0],weich:6});b.aufheller(.55);b.punkt([0,1.25,.45],'#bfe0ff',.55,2.2);return R}
// Punkte auf dem Schirm: A oben links, B oben rechts, H unten (sie)
export const PT={A:[268,300],B:[764,300],H:[516,560]};
// Wurffolge [[Zeit,von,nach],…], jeder Flug .52 s; gibt Ballort, wer hält, wer fängt gleich
export const FL=.52;export const wurf=(t,E)=>{let q=null;for(const e of E)if(t>=e[0])q=e;if(!q){const e=E[0];return{p:PT[e[1]],bei:e[1],nach:e[2],u:0}}const u=Math.min(1,(t-q[0])/FL),A=PT[q[1]],Z=PT[q[2]];return{p:[A[0]+(Z[0]-A[0])*u,A[1]+(Z[1]-A[1])*u-150*4*u*(1-u)*(q[2]==='H'||q[1]==='H'?.45:1)],bei:u<1?null:q[2],von:q[1],nach:q[2],u}};
function maleSchirm(x,{w,m=0,hand=1}){const G=x.createLinearGradient(0,0,0,720);G.addColorStop(0,'#1d5a86');G.addColorStop(1,'#123a5c');x.fillStyle=G;x.fillRect(0,0,1032,720);x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.ellipse(516,690,470,90,0,0,7);x.fill();x.lineCap='round';x.lineJoin='round';
  for(const [n,s] of [['A',1],['B',-1]]){const P=PT[n],cx=P[0]-s*62,cy=P[1];const wirft=w.von===n&&w.u<.35,f=(w.nach===n&&w.u>.55&&w.u<1)||w.bei===n;
    if(m<1){x.save();x.globalAlpha=1-m;x.translate(cx,cy+20);x.scale(1,1-m*.4);x.strokeStyle='#ffffff';x.lineWidth=15;x.beginPath();x.arc(0,-92,34,0,7);x.stroke();x.beginPath();x.moveTo(0,-58);x.lineTo(0,58);x.moveTo(0,58);x.lineTo(-34,138);x.moveTo(0,58);x.lineTo(34,138);const h=wirft?-86:f?-28:16;x.moveTo(0,-30);x.lineTo(s*56,h);x.moveTo(0,-30);x.lineTo(-s*48,20);x.stroke();x.restore()}
    if(m>0){x.save();x.globalAlpha=m;x.translate(cx-s*6,cy-10);const k=.6+.4*m;x.scale(k,k);x.fillStyle='#b9c0c5';x.strokeStyle='#7e888f';x.lineWidth=8;const R=(a,c,d,e,r)=>{x.beginPath();x.roundRect(a,c,d,e,r);x.fill();x.stroke()};R(-74,-74,148,112,14);x.fillStyle='#46535c';x.beginPath();x.roundRect(-58,-59,116,82,6);x.fill();x.fillStyle=f||wirft?'#9fe08a':'#6d8794';x.beginPath();x.arc(0,-18,13,0,7);x.fill();x.fillStyle='#b9c0c5';R(-16,40,32,26,4);R(-62,66,124,24,8);x.restore()}}
  // Ihre Hand: weiße Handschuhhand, Fläche nach oben
  x.save();x.translate(516,628+(w.von==='H'&&w.u<.3?-26*sin(w.u/.3*PI):0));x.globalAlpha=hand;x.fillStyle='#ffffff';x.strokeStyle='#0f2f4b';x.lineWidth=6;x.beginPath();x.roundRect(-62,-30,124,74,30);x.fill();x.stroke();for(let i=0;i<4;i++){x.save();x.translate(-46+i*31,-22);x.rotate(-.24+i*.16);x.beginPath();x.roundRect(-13,-50+(i===0||i===3?10:0),26,62,13);x.fill();x.stroke();x.restore()}x.save();x.translate(62,0);x.rotate(.95);x.beginPath();x.roundRect(-13,-44,26,58,13);x.fill();x.stroke();x.restore();x.beginPath();x.roundRect(-52,-24,104,60,26);x.fill();x.beginPath();x.moveTo(-36,46);x.lineTo(-36,110);x.moveTo(36,46);x.lineTo(36,110);x.strokeStyle='#ffffff';x.lineWidth=12;x.stroke();x.restore();
  x.fillStyle='#ffd23a';x.beginPath();x.arc(w.p[0],w.p[1],30,0,7);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(w.p[0]-9,w.p[1]-10,8,0,7);x.fill()}
