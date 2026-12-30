// Der Saal des Auktionshauses. Podium bei -z, Publikum bei +z, Flurtür in der Rückwand
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';import {marke} from '../../engine/marke.js';import {gr,bau,netz,ph} from './dinge.js';
const {sin,cos,abs,PI,max,min}=Math;
export const ZH=-4.3,ZV=6.0,XW=4.9,HO=4.5;
// feste Plätze
export const SCHWAN=[-.20,-1.25],PULT=[1.15,-1.45],SAEULE=[-1.86,-.05],SR=.185,TUER=[.0,1.02,2.30],TAFEL=[-.70,2.72,3.0],TAFEL2=[.95,2.62];
const WA='wand:#a9bf9c',TF='holz:#7a4526',GO='gold:#e8b23c',ST='seide:#fff6e4';
const wand=(B,l,ohne=[])=>{B.q(l,HO,.10,WA,[0,0,-.05],null,{r:.002});const n=Math.round(l/1.22);B.q(l,1.02,.03,TF,[0,0,.012],null,{r:.004});B.q(l,.06,.07,'holz:#5e3018',[0,1.00,.030],null,{r:.014});B.q(l,.15,.05,'holz:#5e3018',[0,0,.030],null,{r:.012});for(let i=0;i<n;i++){const x=-l/2+l/n*(i+.5),w=l/n-.20;B.q(w,.66,.014,'holz:#8f5530',[x,.24,.030],null,{r:.006});B.q(w-.12,.54,.012,'holz:#7a4526',[x,.30,.040],null,{r:.006})}B.q(l,.16,.12,ST,[0,HO-.42,.05],null,{r:.03});B.q(l,.03,.14,GO,[0,HO-.45,.05],null,{r:.01});for(let i=0;i<Math.floor(l/.22);i++)B.q(.09,.07,.07,ST,[-l/2+.11+i*.22,HO-.50,.05],null,{r:.012})};
const bild=(B,x,y,w,h,m,dick=.075)=>{W.bilderrahmen(B,{pos:[x,y,.022],b:w,h,motiv:m,rahmen:'gold:#d9a23a',dick});B.q(w*.4,.02,.05,GO,[x,y+h+.05,.06],null,{r:.006});B.q(w*.36,.012,.03,'leucht:#ffe2a8',[x,y+h+.042,.07])};
const podest=(B,x,z,f,bl,h=.92)=>{B.kontakt(.5,.5,[x,0,z]);B.q(.40,.06,.40,'marmor:#efe4d0',[x,0,z],null,{r:.01});B.dreh([[.15,.06],[.16,.10],[.125,.14],[.12,h-.12],[.16,h-.05],[.15,h-.04]],'marmor:#f3ead8',[x,0,z],null,{seg:32});B.q(.38,.05,.38,'marmor:#efe4d0',[x,h-.045,z],null,{r:.01});W.vase(B,{pos:[x,h+.005,z],h:.46,farbe:f,blumen:bl})};
// o: licht (Richtung [x,y,z] zur Lampe), ziel, weite, vorn/hinten = Podiumswand/Rückwand mit Tür, decke, tuer (Flur sichtbar)
export function saal(b,o={}){const O={};
  O.boden=bau(b,null,B=>B.boden(2*XW+.2,ZV-ZH+.2,'parkett:#c98a50',[0,0,(ZH+ZV)/2]),2);O.boden.traverse(q=>{if(q.isMesh){const m=q.material;if(m.normalScale)m.normalScale.set(.12,.12);if(m.bumpScale)m.bumpScale*=.15;m.roughness=.72;m.clearcoat=0;m.envMapIntensity=.45;q.castShadow=false}});
  O.g=bau(b,null,B=>{
    B.in([0,0,ZH],null,1,()=>{wand(B,2*XW);bild(B,-3.35,1.45,1.15,1.35,0);bild(B,-.72,1.55,.80,1.0,2);bild(B,3.55,1.50,1.05,1.3,1);for(const x of [-2.25,2.62])for(let i=0;i<7;i++)B.zyl(.070,HO-.55,'stoff:'+(i%2?'#b3263a':'#c93046'),[x-.27+i*.09,.03,.13+.03*(i%2)],null,{seg:14});for(const x of [-2.25,2.62])B.q(.78,.24,.26,'stoff:#d9a23a',[x,HO-.72,.13],null,{r:.03})});
    podest(B,-1.55,ZH+.45,'#2f7fc8',['#ff7a5a','#ffffff','#ffd23a']);podest(B,.30,ZH+.42,'#d8452f',['#ffd23a','#ffffff']);podest(B,3.4,ZH+.45,'#2aa08a',['#ff8fb0','#ffffff']);
    for(const s of [-1,1])B.in([s*XW,0,(ZH+ZV)/2],[0,-s*PI/2,0],1,()=>{const l=ZV-ZH;wand(B,l);for(let i=0;i<4;i++)bild(B,-3.9+i*2.6,1.42+.08*(i%2),i%2?.92:1.25,i%2?1.25:.95,(i+(s>0?2:0))%5)});
    for(const [x,z,f,bl] of [[-4.4,2.2,'#e2a32c',['#ff5a5a','#fff']],[4.4,.9,'#8a4fc0',['#ffd23a','#fff']],[4.4,3.8,'#2f7fc8',['#ff9ac0','#fff']],[-4.4,4.6,'#d8452f',['#fff','#ffd23a']]])podest(B,x,z,f,bl);
    // Rückwand mit Flurtür
    const [tx,tw,th]=TUER;for(const s of [-1,1]){const a=XW-(tw/2+s*tx*1),l=XW-tw/2-s*tx;B.in([s*(tw/2+l/2)+tx,0,ZV],[0,PI,0],1,()=>{wand(B,l);bild(B,s*-.9,1.45,1.05,1.3,s>0?3:1);bild(B,s*1.05,1.55,.75,.95,s>0?0:4)})}B.q(tw,HO-th,.10,WA,[tx,th,ZV+.05]);B.q(tw+.2,.16,.12,ST,[tx,HO-.42,ZV-.05],null,{r:.03});
    for(const s of [-1,1])podest(B,s*1.62,ZV-.42,s>0?'#2aa08a':'#e2a32c',['#ff7a5a','#fff']);
    // Säule beim Publikum: Eiche, gedrechselt
    for(const [x,z] of [SAEULE,[2.95,2.7],[-2.95,3.5]]){B.kontakt(.9,.9,[x,0,z],0,.7);B.q(.52,.12,.52,'holz:#8a4f2a',[x,0,z],null,{r:.02});B.dreh([[.24,.12],[.25,.16],[.205,.22],[.225,.28],[SR,.34],[SR,2.95],[.215,3.0],[.20,3.06],[.25,3.16],[.25,3.22]],'holz:#d99a56',[x,0,z],null,{seg:48});B.q(.56,HO-3.2,.56,'holz:#8a4f2a',[x,3.2,z],null,{r:.02});for(const y of [.42,2.80])B.dreh([[SR,y],[SR+.014,y+.01],[SR+.014,y+.05],[SR,y+.06]],GO,[x,0,z],null,{seg:48})}
    // schmaler Läufer in der Gasse zum Podium
    if(o.decke!==false){B.q(2*XW,.08,ZV-ZH,'wand:#fff3dc',[0,HO,(ZH+ZV)/2]);for(let i=0;i<4;i++)B.q(2*XW,.14,.18,ST,[0,HO-.14,-2.9+i*2.6],null,{r:.02})}
  },7);O.g.traverse(q=>{if(q.isMesh&&o.schatten!==true)q.castShadow=false});
  O.g.traverse(q=>{if(q.isMesh&&/parkett/.test(q.material?.name||''))q.material.roughness=.35});
  if(o.leuchter!==false&&o.decke!==false)O.leuchter=[[-1.2,3.35,-2.6],[1.4,3.45,1.2],[-1.1,3.4,4.0]].map(p=>D.leuchter(b,p,{s:1.15,oben:HO-p[1]-.2}));
  // Türrahmen und Flur
  const [tx,tw,th]=TUER;O.rahmen=bau(b,null,B=>{for(const s of [-1,1]){B.q(.13,th+.08,.24,'holz:#b0703a',[tx+s*(tw/2+.045),0,ZV+.02],null,{r:.012});B.q(.05,th+.06,.27,'holz:#c98a4c',[tx+s*(tw/2+.085),0,ZV+.02],null,{r:.010})}B.q(tw+.34,.14,.26,'holz:#b0703a',[tx,th,ZV+.02],null,{r:.012});B.q(tw+.42,.05,.32,'holz:#c98a4c',[tx,th+.13,ZV+.02],null,{r:.014});if(o.flur!==false){B.boden(3.4,2.6,'dielen:#b9794a',[tx,.001,ZV+1.38]);B.in([tx,0,ZV+2.6],[0,PI,0],1,()=>{B.q(3.6,3.2,.1,'wand:#e8c48a',[0,0,-.05]);B.q(3.6,.95,.03,'holz:#8f5530',[0,0,.012]);bild(B,.05,1.4,.8,.62,1);B.stab([-.34,0,.30],[-.34,0,.30],.01,GO)});for(const s of [-1,1])B.q(.1,3.2,2.6,'wand:#e2ba7c',[tx+s*1.7,0,ZV+1.38]);B.q(3.4,.08,2.6,'wand:#fbe9c8',[tx,3.1,ZV+1.38]);B.dreh([[.10,-.10],[.13,-.02],[.10,.06],[.03,.08]],'schirm:#ffe0a0',[tx+.9,2.5,ZV+1.7],null,{seg:28})}},6);O.rahmen.traverse(q=>{if(q.isMesh)q.castShadow=o.flurnah===true});
  O.t=D.tafel(b,{s:.86,kette:1.2});O.t.position.set(...TAFEL);O.t.rotation.y=PI;
  O.t.traverse(q=>{q.castShadow=false});O.t2=D.tafel(b,{s:.80,kette:0});O.t2.position.set(TAFEL2[0],TAFEL2[1],ZH+.16);
  O.uhr=D.saaluhr(b,{r:.42});O.uhr.position.set(-2.25+.0,2.9,ZH+.36);O.uhr.setze(8,40);
  // zweite Uhr an der Säule
  O.uhr2=D.saaluhr(b,{r:.42});O.uhr2.scale.setScalar(.60);O.uhr2.position.set(SAEULE[0],2.16,SAEULE[1]-SR-.05);O.uhr2.rotation.y=PI;O.uhr2.setze(8,40);O.uhr2.traverse(q=>{q.castShadow=false});
  if(o.schild){O.schild=marke(D.KAN,{breite:.62,stil:'emaille',farbe:'#fff7ea',grund:'#8a1f3a',pos:[tx+1.02,1.70,ZV-.075],rot:[0,PI,0],eltern:b.s});}
  const zi=o.ziel||[0,1.1,0],s=o.licht||[.45,.9,-1];b.umgebung('studio',{staerke:1});b.licht({sonne:[zi[0]+s[0]*3.6,zi[1]+s[1]*3.2,zi[2]+s[2]*3.6],farbe:o.farbe||'#fff0da',staerke:o.staerke??2.4,umgebung:o.umgebung??.66,weite:o.weite??2.6,ziel:zi,weich:5,hdri:'wohnung',kante:.45,kantenfarbe:'#ffdf9e'});b.aufheller(o.fuell??.62,'#ffeeda');b.look('warm',{farbtreu:.88,bloom:.28});b.fokus(null,{blende:.35});
  return O}
