// Werkstatt der Heizungsprofis und kalter Heizungskeller
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';
const {sin,cos,abs,PI}=Math;
export const BH=.90;
export function werkstatt(b,o={}){const R={};b.cam.near=.04;const F=new W.Bauer(b,170);F.schatten=false;F.fl(6,4.6,'beton:#c9bda9',[0,0,.6],[-PI/2,0,0]);F.fl(6,2.9,'ziegel:#b9785a',[0,1.45,-1.7],0);F.fl(4.6,2.9,'wand:#d9c59c',[-3,1.45,.6],[0,PI/2,0]);F.fl(4.6,2.9,'wand:#d9c59c',[3,1.45,.6],[0,-PI/2,0]);F.fl(6,4.6,'altholz:#8d7a62',[0,2.9,.6],[PI/2,0,0]);b.add(F.ende());
  const B=new W.Bauer(b,171);// Lochwand mit Werkzeug, Kessel, Rohre, Heizkörper
  B.q(1.7,.95,.03,'holz:#c79a62',[0,1.35,-1.67],null,{r:.006});for(let i=0;i<7;i++){const x=-.70+i*.23,l=.16+.05*(i%3);if(i%2){B.stab([x,1.95,-1.63],[x,1.95-l,-1.63],.009,'chrom:#c9cdd1');B.dreh([[0,0],[.020,0],[.026,.012],[.026,.03],[.0,.036]],'chrom:#c9cdd1',[x,1.95-l-.03,-1.63])}else{B.stab([x,2.10,-1.63],[x,2.10-l,-1.63],.014,['lack:#d8342b','lack:#2463b4','lack:#e8a51f'][i%3]);B.stab([x,2.10-l,-1.63],[x,2.10-l-.14,-1.63],.006,'chrom:#c9cdd1')}}
  B.zyl(.26,1.35,'lack:#d8652c',[1.75,.12,-1.30],null,{seg:40});B.zyl(.27,.03,'metall:#8a8f94',[1.75,1.47,-1.30],null,{seg:40});W.manometer(B,{pos:[1.75,1.15,-1.035],r:.075});for(const y of [1.8,2.1])B.stab([-3,y,-1.58],[3,y,-1.58],.028,'kupfer:#c47a4a'.replace('kupfer','gold'));B.stab([1.75,1.50,-1.30],[1.75,2.10,-1.55],.028,'gold:#c47a4a');B.stab([1.3,2.1,-1.58],[1.3,2.9,-1.58],.028,'gold:#c47a4a');
  B.in([-1.75,.12,-1.66],null,1,()=>W.heizkoerper(B,{w:1.1,h:.7}));W.regal(B,{pos:[-2.78,0,-.2],rot:PI/2,b:1.3,h:1.9,t:.34,n:4,holz:'holz:#a9764a'});
  // Werkbank
  B.kontakt(2.1,.7,[0,.002,0]);B.q(1.9,.06,.52,'holz:#c08a52',[0,BH-.06,.03],null,{r:.008});for(const x of [-.86,.86])for(const z of [-.16,.22])B.q(.08,BH-.06,.08,'holz:#9a6a3c',[x,0,z],null,{r:.006});for(const [x,f] of [[-.62,'#d8a63c'],[.62,'#4a7f8f']])B.q(.38,.20,.28,'karton:'+f,[x,.0,-.02],null,{r:.004});
  B.q(.16,.10,.12,'lack:#2f6f9c',[-.80,BH,-.12],null,{r:.01});B.stab([-.80,BH+.05,-.05],[-.80,BH+.05,.10],.012,'chrom:#c9cdd1');B.zyl(.045,.10,'metall:#c23a2c',[.78,BH,-.16],null,{seg:24});for(let i=0;i<4;i++)B.stab([.77+.014*(i%2),BH+.02,-.17+.015*i],[.74+.03*i,BH+.22,-.20+.02*i],.005,'chrom:#c9cdd1');
  B.q(1.2,.035,.16,'leucht:#fff0d0',[0,2.72,.5],null,{r:.01});b.add(B.ende());
  R.zs=D.zeitschrift(b);R.zs.position.set(0,BH+.002,.05);
  b.umgebung('wohnung',{staerke:.55});b.hintergrund('#c9b590');b.licht({sonne:[-2.0,3.0,3.4],farbe:'#ffe9cc',staerke:2.5,umgebung:.5,weite:2.4,ziel:[0,1,0],weich:6,kante:.35});b.aufheller(.62,'#ffeedd');b.punkt([1.2,2.2,-.9],'#ffc98a',2.2,3.2);b.dunst('#cbb592',{dichte:.005,hoehe:0,abfall:.1,sonne:.2});b.staub({mitte:[0,1.5,.5],groesse:[3,1.6,2],n:36,hell:.3});return R}
export function keller(b,o={}){const R={};b.cam.near=.04;const F=new W.Bauer(b,180);F.schatten=false;const w='beton:#8fa3b5';F.fl(6,5,'beton:#7f8c98',[0,0,2.5],[-PI/2,0,0]);F.fl(6,2.7,w,[0,1.35,0],0);F.fl(5,2.7,'beton:#8296aa',[-2.3,1.35,2.5],[0,PI/2,0]);F.fl(5,2.7,'beton:#8296aa',[2.8,1.35,2.5],[0,-PI/2,0]);F.fl(6,2.7,'beton:#7b8fa3',[0,1.35,5],[0,PI,0]);F.fl(6,5,'beton:#8c98a4',[0,2.7,2.5],[PI/2,0,0]);b.add(F.ende());
  const B=new W.Bauer(b,181),K='gold:#b9734a',G='metall:#98a4ae';for(const [y,r,m] of [[2.42,.045,G],[2.26,.032,K],[2.12,.032,K]]){B.stab([-2.3,y,.09],[2.8,y,.09],r,m,{seg:18});for(const x of [-1.6,-.55,.55,1.6])B.q(.05,.10+r*2,.03,'metall:#5c666f',[x,y-r-.02,.02],null,{r:.004})}for(const x of [-.98,-.86]){B.stab([x,.0,.085],[x,2.12,.085],.026,K,{seg:16});B.dreh([[.034,0],[.038,.01],[.034,.05],[.030,.05]],G,[x,1.15,.085],null,{seg:18})}
  W.handrad(B,{pos:[-.86,1.55,.17],r:.075,farbe:'#d8342b',starr:true});W.manometer(B,{pos:[.52,1.62,.03],r:.085});
  // Kessel links hinten
  B.zyl(.40,1.55,'lack:#3f6f9a',[-1.75,.10,.75],null,{seg:44});B.dreh([[.40,0],[.30,.12],[.10,.17],[0,.17]],'lack:#3f6f9a',[-1.75,1.65,.75],null,{seg:44});for(const y of [.35,1.45])B.zyl(.408,.035,'metall:#8a949c',[-1.75,y,.75],null,{seg:44});B.stab([-1.75,1.80,.75],[-1.75,2.42,.12],.045,G);
  // kaltes Kellerfenster
  B.q(.9,.42,.02,'leucht:#cfe6ff',[-2.28,2.0,2.6],[0,PI/2,0]);
  // Blechschrank mit Werkzeugkasten
  let i_=0;const p=R.kp=o.schrank||[.20,.36],h=R.kh=.92;B.in([p[0],0,p[1]],.70,1,()=>{B.kontakt(.7,.45);B.q(.62,h,.34,'lack:#5d7688',[0,0,0],null,{r:.008});for(let i=0;i<3;i++){B.q(.56,.22,.012,'lack:#6b8699',[0,.06+i*.245,.172],null,{r:.005});B.stab([-.09,.19+i*.245,.192],[.09,.19+i*.245,.192],.007,'chrom:#c9cdd1')}});b.add(B.ende());
  R.ka=D.kasten(b);R.ka.position.set(p[0],h+.002,p[1]);R.ka.rotation.y=.70;R.ka.z.scale.setScalar(.64);
  b.umgebung('wohnung',{staerke:.30});b.hintergrund('#51697f');b.licht({sonne:[2.0,2.5,2.7],farbe:'#cfe2ff',staerke:1.7,umgebung:.40,weite:2.6,ziel:[0,1,.6],weich:6,kante:.45,kantenfarbe:'#9cc4ff'});b.aufheller(.55,'#ffdcc0');b.punkt([-1.4,2.0,1.6],'#6fa8ff',3.0,4);b.punkt([.9,2.1,1.0],'#ffd2a0',1.1,2.6);b.dunst('#6f8aa3',{dichte:.02,hoehe:0,abfall:.2,sonne:.2});b.staub({mitte:[0,1.5,1],groesse:[3,1.6,2],n:30,hell:.3});return R}
