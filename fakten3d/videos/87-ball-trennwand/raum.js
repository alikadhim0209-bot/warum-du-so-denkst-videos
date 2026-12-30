// Das Wartezimmer. Aruns Platz an der Rückwand zwischen zwei Trennwänden, die Frau gegenüber
import {T,V,clamp,lerp,zufall,stufe} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const {PI,sin,cos,abs}=Math;
export const KAN='die-psyche',WX=.85,WZ=.15,WA=1.95,WH=2.05,ZH=-1.9,ZV=4.4,RB2=2.9,ST=[0,0,-.75],SH=.46,FR=[.30,0,2.35],TI=[.93,.50,2.34],PLAKAT=[.45,1.53,.52],STAENDER=[.60,0,-.22];
const gr=(b,e)=>{const g=new T.Group();(e||b.s).add(g);return g};
export const bau=(b,e,fn,saat=5)=>{const B=new W.Bauer(b,saat);fn(B);const g=B.ende();(e||b.s).add(g);g.tick=t=>B.ticks?.forEach(f=>f(t));g.tick(0);return g};
// eine Trennwand: s=-1 links, +1 rechts. Seitenteil und Vorderflügel, grauer Filz in heller Leiste, bis zum Boden
function wand(b,s){const g=gr(b),li='seide:#d9dcdd';
  bau(b,g,B=>{const f='stoff:#939ba2';const L1=ZH+.02,T1=WZ-ZH-.02;/* Seitenteil */B.q(.036,WH-.05,T1-.05,f,[s*WX,.03,L1+T1/2],null,{r:.012});B.q(.050,.030,T1,li,[s*WX,WH-.03,L1+T1/2],null,{r:.008});B.q(.050,.030,T1,li,[s*WX,0,L1+T1/2],null,{r:.008});for(const z of [L1+.02,WZ])B.q(.052,WH,.040,li,[s*WX,0,z],null,{r:.010});
   /* Flügel */const m=(WX+WA)/2,w=WA-WX;B.q(w-.03,WH-.05,.036,f,[s*m,.03,WZ],null,{r:.012});B.q(w,.030,.050,li,[s*m,WH-.03,WZ],null,{r:.008});B.q(w,.030,.050,li,[s*m,0,WZ],null,{r:.008});B.q(.040,WH,.052,li,[s*WA,0,WZ],null,{r:.010});for(const y of [.35,1.02,1.70])B.zyl(.015,.09,'metall:#aab0b4',[s*(WX+.004),y,WZ+.028],null,{seg:16})},3);
  g.wackel=(a,t)=>{g.position.x=s*a*.010*sin(t*46);g.rotation.z=a*.006*sin(t*41);g.updateMatrixWorld(true)};return g}
// Stuhl: heller Holzrahmen, blaugrauer Sitz, niedrige Lehne
export const stuhl=(b,x,z,ry=0,farbe='#5b7a86',eltern)=>{const g=gr(b,eltern);bau(b,g,B=>{const h='holz:#c69a66';B.kontakt(.55,.55);B.polster(.48,.065,.46,'stoff:'+farbe,[0,SH-.065,.01],null,{r:.028,bauch:.10});B.q(.45,.035,.43,h,[0,SH-.098,.01],null,{r:.01});for(const sx of [-1,1]){B.stab([sx*.20,SH-.09,.19],[sx*.215,0,.22],.016,h,{seg:14});B.stab([sx*.215,0,-.23],[sx*.20,.80,-.225],.016,h,{seg:14})}B.polster(.42,.15,.035,'stoff:'+farbe,[0,.66,-.215],[-.04,0,0],{r:.016,bauch:.10});B.stab([-.20,.24,.205],[.20,.24,.205],.011,h,{seg:12})});g.position.set(x,0,z);g.rotation.y=ry;return g};
export function staender(b){const g=gr(b);g.position.set(...STAENDER);const m=new T.MeshPhysicalMaterial({color:'#1d2f57',roughness:.42,clearcoat:.35,side:T.DoubleSide});const o=new T.Mesh(new T.LatheGeometry([[0,.012],[.118,.012],[.122,.0],[.130,.0],[.142,.50],[.150,.508],[.150,.520],[.138,.520],[.132,.505],[.118,.03],[0,.03]].map(p=>new T.Vector2(p[0]*1.22,p[1])),56),m);o.castShadow=o.receiveShadow=true;g.add(o);g.zeichen=marke(KAN,{breite:.285,stil:'gemalt',farbe:'#fbf6e8',radius:.169,pos:[0,.29,.169+.0025],rot:[-.024,0,0],eltern:g});return g}
// Raum. o.vorn: auch die Vorderwand mit Tür, Fenster und Regal bauen (Gegenschuss)
export function raum(b,o={}){const g=gr(b),R={g};b.umgebung('wohnung',{staerke:.70});const q=[{x:-1.95,y:.95,w:1.05,h:1.35}],vf={x:-1.35,y:.95,w:1.5,h:1.35};
  R.huelle=bau(b,g,B=>{W.raum(B,{b:RB2*2,zh:ZH,zv:ZV,h:5.4,wand:'wand:#d8ddcf',wandHinten:'wand:#dcdccb',boden:'parkett:#c99b68',decke:false,sockel:'seide:#f1eee4',vorn:o.vorn?[vf]:[]});
   // Rückwand zwischen den Wänden: Hakenleiste, Bild, Steckdose, Uhr
   B.zyl(.15,.030,'seide:#f3f1ea',[-.44,2.32,ZH+.004],[PI/2,0,0],{seg:44});B.zyl(.134,.004,'matt:#fdfcf6',[-.44,2.32,ZH+.036],[PI/2,0,0],{seg:44});for(let i=0;i<12;i++){const a=i*PI/6;B.q(.007,.018,.003,'matt:#2a2d30',[-.44+sin(a)*.112,2.32+cos(a)*.112-.009,ZH+.039],[0,0,-a],{r:0})}B.q(.010,.075,.004,'matt:#23282c',[-.44+.022,2.32,ZH+.042],[0,0,-.7],{r:0});
   W.bilderrahmen(B,{pos:[-.46,1.28,ZH+.015],b:.40,h:.52,motiv:1,rahmen:'holz:#b98b57'});B.q(.082,.082,.012,'plast:#f4f3ef',[.62,.30,ZH+.008],null,{r:.004});
   if(o.vorn){B.in([-vf.x-0,vf.y,ZV-.01],[0,PI,0],1,()=>{W.fenster(B,{w:vf.w,h:vf.h,aussicht:'garten',hell:.95})});for(const s of [-1,1])B.in([1.35+s*.86,.80,ZV-.08],[0,PI,0],1,()=>W.vorhang?.(B,{pos:[0,0,0],b:.42,h:1.75,stoff:'stoff:#e3cfa0',saat:s+3,stange:false}));
    B.in([-1.05,0,ZV-.02],[0,PI,0],1,()=>W.zimmertuer(B,{w:.92,h:2.06,farbe:'seide:#eee8da'}));B.stab([-.30,1.66,ZV-.05],[.40,1.66,ZV-.05],.012,'holz:#b98b57');for(let i=0;i<4;i++)B.stab([-.22+i*.18,1.66,ZV-.06],[-.22+i*.18,1.69,ZV-.13],.008,'metall:#aab0b4');B.polster(.30,.74,.11,'stoff:#6c8a72',[-.04,.90,ZV-.14],null,{r:.05,bauch:.25});B.polster(.26,.58,.10,'stoff:#c98a4a',[.32,1.06,ZV-.14],null,{r:.05,bauch:.25});W.topfpflanze(B,{pos:[2.35,0,ZV-.5],s:1.25});W.heizkoerper(B,{pos:[1.35,0,ZV-.02],rot:[0,PI,0],w:1.3,h:.5})}
  },23);
  R.wl=wand(b,-1);R.wr=wand(b,1);if(o.stuhl!==false)R.stuhl=stuhl(b,ST[0],ST[2],0);
  bau(b,g,B=>B.q(.58,.42,.006,'matt:#2f6f78',[PLAKAT[0],PLAKAT[1]-.21,ZH+.004],null,{r:.002}));R.plakat=marke(KAN,{breite:PLAKAT[2],stil:'gemalt',farbe:'#fdf6df',pos:[PLAKAT[0],PLAKAT[1],ZH+.0085],eltern:g});if(o.staender!==false)R.staender=staender(b);
  if(o.gegen!==false){R.fstuhl=stuhl(b,FR[0],FR[2],PI,'#b98a5a');bau(b,g,B=>{B.kontakt(.7,.5,[TI[0],0,TI[2]]);B.q(.58,.028,.42,'holz:#c69a66',[TI[0],TI[1]-.028,TI[2]],null,{r:.008});for(const x of [-1,1])for(const z of [-1,1])B.stab([TI[0]+x*.24,TI[1]-.03,TI[2]+z*.16],[TI[0]+x*.26,0,TI[2]+z*.18],.014,'holz:#b98b57',{seg:12})});if(o.vorn)stuhl(b,-.35,2.45,PI,'#5b7a86')}
  // Licht: Tag durch das Fenster vorn rechts oben, weich
  b.licht({sonne:[2.6,4.6,4.2],farbe:'#ffe9c8',staerke:o.sonne??2.9,umgebung:.62,weite:o.weite??3.0,ziel:o.ziel||[0,.9,-.4],weich:6});b.aufheller(.45);return R}
