// Orte: Wohnzimmer mit Balkon (Rückwand z=0, Balkon dahinter, Wohnungstür links), Hausflur mit Aufzug, blaues Studio
import {T,V,zufall,malTex,lerp,clamp,stufe} from 'fakten3d';
import * as W from 'welt';
import {marke} from '../../engine/marke.js';
const {PI,sin,cos,abs}=Math;
export const X0=-2.9,X1=2.2,ZF=4.8,TL=-.85,TR=.95,TH=2.24,TZ=2.2;// Zimmer; Balkontür; Mitte der Wohnungstür in der linken Wand
export const SOFA=[.92,1.62,-PI/2+.16],SESSEL=[-1.80,1.25,.80],WANDP=V(-.62,1.52,ZF-.004);
const WAND='wand:#ddd3e6',WEISS='seide:#f8f4ec',BEERE='stoff:#b8405e';
export const LICHT={rein:[-2.6,3.4,3.8],aus:[1.6,3.0,-3.6],links:[-3.6,3.0,1.6],rechts:[3.0,3.2,2.2]};
// Türblatt der Wohnung: Band bei x=0, Blatt nach -x, Fläche ±z. Klinke an beiden Seiten
export const TW=.45,TOR=2.06;
export function blatt(Q){const w=TW*2-.012,F='seide:#9c3152',D='seide:#86284a';Q.q(w,TOR-.016,.045,F,[-w/2,.010,0],null,{r:.005});for(const z of [-1,1]){for(const [y,h] of [[.20,.50],[.86,.34],[1.36,.48]]){Q.q(w-.26,h,.006,D,[-w/2,y,z*.0235],null,{r:.004});for(const e of [-1,1]){Q.q(.014,h,.011,F,[-w/2+e*(w-.26)/2,y,z*.024],null,{r:.004});Q.q(w-.26,.014,.011,F,[-w/2,y+(e>0?h-.007:-.007),z*.024],null,{r:.004})}}
  const g='metall:#c9ced2',x=-w+.075;Q.q(.040,.19,.007,g,[x,.95,z*.026],null,{r:.008});Q.stab([x,1.07,z*.026],[x,1.07,z*.070],.010,g);Q.rohr([[x,1.07,z*.068],[x+.05,1.071,z*.071],[x+.125,1.069,z*.069]],.0095,g,{seg:12,rund:14});Q.kug(.0095,g,[x+.125,1.069,z*.069],{seg:14,ringe:8})}Q.zyl(.014,.006,'metall:#c9ced2',[-w/2,1.56,.024],[PI/2,0,0],{seg:20})}
// Klinke: s=+1 Seite +z des Blatts; u entlang der Klinke
export const klinke=(g,s,u=.6)=>g.localToWorld(V(-(TW*2-.012)+.075+.125*u,1.069,s*.070));
const rahmenTuer=(B,m='seide:#f8f4ec')=>{for(const s of [-1,1]){B.q(.085,TOR+.085,.030,m,[s*(TW+.045),0,.012],null,{r:.008});B.q(.022,TOR,.15,m,[s*(TW+.009),0,-.07])}B.q(TW*2+.175,.085,.030,m,[0,TOR,.012],null,{r:.008});B.q(TW*2,.022,.15,m,[0,TOR-.002,-.07]);B.q(TW*2,.012,.15,'holz:#8a5a34',[0,0,-.07],null,{r:.004})};
const wandMitLoch=(B,x0,x1,l,r,h,m,z=-.035,H=2.75)=>{B.q(l-x0,H,.07,m,[(x0+l)/2,0,z],null,{r:.001});B.q(x1-r,H,.07,m,[(x1+r)/2,0,z],null,{r:.001});B.q(r-l,H-h,.07,m,[(l+r)/2,h,z],null,{r:.001})};
// ---------- Wohnzimmer
const wohnB=W.ort((B,o,b)=>{const H=2.75;
  W.himmelswelt(b,{art:'tag',licht:false,umwelt:false,nebel:0});
  B.boden(X1-X0,ZF,'parkett:#c99a62',[(X0+X1)/2,0,ZF/2]);B.q(X1-X0,.05,ZF,'wand:#f6f2ea',[(X0+X1)/2,H,ZF/2],null,{r:.001});
  // Rückwand mit Balkontür
  wandMitLoch(B,X0,X1,TL,TR,TH,WAND);B.q(X1-X0,.10,.07,'wand:#e6d9c0',[(X0+X1)/2,0,-.09],null,{r:.001});
  for(const [a,c] of [[X0,TL-.06],[TR+.06,X1]])B.q(c-a,.09,.018,WEISS,[(a+c)/2,0,.009],null,{r:.004});
  for(const x of [TL-.02,TR+.02])B.q(.075,TH+.07,.13,WEISS,[x,0,-.03],null,{r:.008});B.q(TR-TL+.12,.085,.13,WEISS,[(TL+TR)/2,TH-.01,-.03],null,{r:.008});B.q(TR-TL,.018,.16,'metall:#b9bec2',[(TL+TR)/2,0,-.03],null,{r:.004});
  if(o.vorhang!==false){for(const [x,s] of [[TL-.24,1],[TR+.26,5]])W.vorhang(B,{pos:[x,.04,.13],b:.36,h:2.42,stoff:'stoff:#fff6df',saat:s,stange:false,tiefe:.035});B.stab([TL-.62,2.47,.12],[TR+.62,2.47,.12],.013,'holz:#b98a52')}
  // Balkon: Dielen, hohe geschlossene Brüstung, Handlauf, Kübel
  {const D=-1.80,bl=-1.35,br=1.45;B.boden(br-bl,1.76,'dielen:#b88a5e',[(bl+br)/2,-.012,D/2-.04]);const p='seide:#f3ecdd';B.q(br-bl,1.16,.06,p,[(bl+br)/2,0,D-.03],null,{r:.004});for(let i=0;i<=9;i++)B.q(.020,1.10,.012,'seide:#ded3bd',[bl+.10+i*(br-bl-.2)/9,.03,D+.004],null,{r:.003});B.q(br-bl+.1,.05,.13,'holz:#a8713f',[(bl+br)/2,1.16,D-.03],null,{r:.012});for(const x of [bl-.03,br+.03]){B.q(.06,1.16,1.80,p,[x,0,D/2-.02],null,{r:.004});B.q(.13,.05,1.84,'holz:#a8713f',[x,1.16,D/2-.02],null,{r:.012})}
    if(o.kuebel!==false)B.in([1.16,0,-1.52],null,1,()=>{W.topf(B,{r:.17,h:.30,stoff:'matt:#c96a45'});W.busch(B,{pos:[0,.25,0],hoehe:.72,karte:'fein',farbe:'#5e9a4a',dicht:16})})}
  // draußen: nur Kronen und Dächer
  for(const [x,z,h,s,y] of [[-3.6,-8.5,8.2,1,-6.35],[-.7,-10.5,8.8,2,-6.95],[2.6,-8.9,8.0,3,-6.3],[5.4,-12,9,4,-6.8],[-7,-13,9,5,-6.4]])B.setze(W.baumGruppe(b,{art:'linde',hoehe:h,saat:s,lod:1}),[x,y,z],s);
  for(const [x,z,w,f,y,d] of [[-8,-24,7,'#b5553a',.2,.2],[-.8,-27,8,'#a84c36',.7,-.1],[6.5,-23,6.5,'#c06a48',.1,.1]])B.in([x,y-2.2,z],[0,d,0],1,()=>{B.q(w,1.6,5,'putz:#eadcc2',null,null,{r:.02});B.form([[-2.9,0],[2.9,0],[0,2.0]],w+.3,'ziegel:'+f,[-(w+.3)/2,1.6,0],[0,PI/2,0],{fase:0});B.q(.6,1.2,.6,'ziegel:#8a5a48',[w*.22,2.6,.6])});
  // linke Wand mit Wohnungstür (Fläche zeigt nach +x)
  let tuer=null;B.in([X0,0,TZ],[0,PI/2,0],1,()=>{wandMitLoch(B,TZ-ZF,TZ,-TW-.02,TW+.02,TOR+.02,WAND);rahmenTuer(B);for(const [a,c] of [[TZ-ZF,-TW-.09],[TW+.09,TZ]])B.q(c-a,.09,.018,WEISS,[(a+c)/2,0,.009],null,{r:.004});tuer=B.teil('tuer',[-TW+.006,0,-.02],0,Q=>blatt(Q));tuer.rotation.y=PI;
    // Flur hinter der Tür
    B.boden(3.4,2.2,'estrich:#cfd6d6',[0,-.002,-1.17]);B.q(3.4,2.75,.05,'wand:#bcd9e2',[0,0,-2.25],null,{r:.001});
    // Haken mit Jacken links neben der Tür
    if(o.haken!==false){B.q(.95,.09,.022,'holz:#b98a52',[-1.42,1.62,.011],null,{r:.006});for(let i=0;i<4;i++)B.stab([-1.80+i*.25,1.655,.02],[-1.80+i*.25,1.675,.075],.008,'metall:#c9ced2');B.polster(.30,.78,.13,'stoff:#e6b43a',[-1.78,.86,.085],[.02,0,.02],{r:.06,bauch:.25,n:9});B.polster(.26,.60,.11,'stoff:#d9593f',[-1.29,1.04,.075],[.02,0,-.03],{r:.05,bauch:.25,n:9})}});
  // rechte Wand, Bilder
  B.q(.06,H,ZF,WAND,[X1+.03,0,ZF/2],null,{r:.001});B.q(.018,.09,ZF,WEISS,[X1-.009,0,ZF/2],null,{r:.004});for(const [z,y,w,h,m] of [[.55,1.45,.44,.56,1],[1.20,1.52,.60,.44,2],[1.90,1.40,.40,.52,3]])W.bilderrahmen(B,{pos:[X1-.012,y,z],rot:[0,-PI/2,0],b:w,h,motiv:m,rahmen:m%2?'holz:#d9a860':WEISS});
  // Vorderwand: Bücherregal, freie Fläche für den Zettel
  if(o.vorn!==false){B.q(X1-X0,H,.06,WAND,[(X0+X1)/2,0,ZF+.03],null,{r:.001});B.q(X1-X0,.09,.018,WEISS,[(X0+X1)/2,0,ZF-.009],null,{r:.004});B.in([1.10,0,ZF-.17],[0,PI,0],1,()=>{const w=1.7,h=1.95,F=WEISS;for(const s of [-1,0,1])B.q(.026,h,.30,F,[s*(w/2-.013),0,0],null,{r:.004});for(let i=0;i<6;i++)B.q(w,.024,.30,F,[0,.05+i*.375,0],null,{r:.004});B.q(w,h,.01,'seide:#e9e2ee',[0,0,-.145]);const C=['#b8405e','#e0a92e','#2f7d86','#f2e6cf','#6a7fb8','#d9703a','#8a5a9a'];for(let e=0;e<5;e++)for(const s of [-1,1]){const n=e===1&&s>0||e===3&&s<0?0:8+(e*3+s)%4;let x=s*(w/4)-.36;for(let i=0;i<n;i++){const d=.026+.022*zufall(i,e*7+s+9),hh=.21+.09*zufall(i,e*5+s+3);B.q(d,hh,.19,'stoff:'+C[(i*3+e+(s>0?2:0))%7],[x+d/2,.075+e*.375,-.02],null,{r:.003});x+=d+.002}if(!n){B.kug(.085,'seide:#f2b632',[s*w/4-.16,.16+e*.375,0],{seg:24});B.dreh([[0,0],[.06,0],[.085,.07],[.045,.17],[.035,.21],[0,.21]],'porzellan:#3f8fae',[s*w/4+.12,.075+e*.375,0],null,{seg:28,glatt:3})}}W.topfpflanze?.(B,{pos:[-.5,h,0]})})}
  // Teppich, Sofa, Sessel, Lampe, Beistelltisch
  if(o.teppich!==false)B.in([-.10,0,2.25],null,1,()=>{B.q(2.5,.012,1.95,'teppich:#f3e8d2',null,null,{r:.004});for(const [w,d,x,z] of [[2.30,.05,0,.86],[2.30,.05,0,-.86],[.05,1.77,1.125,0],[.05,1.77,-1.125,0]])B.q(w,.0135,d,'teppich:#3f7fb0',[x,0,z],null,{r:.002});for(let i=0;i<30;i++)for(const s of [-1,1])B.q(.012,.006,.05,'teppich:#f3e8d2',[-1.2+i*.083,0,s*.995])});
  if(o.sofa!==false)B.in([SOFA[0],0,SOFA[1]],[0,SOFA[2],0],1,()=>W.sofa(B,{l:1.80,t:.90,stoff:BEERE,sitze:2,kissen:[]}));
  if(o.sessel!==false)B.in([SESSEL[0],0,SESSEL[1]],[0,SESSEL[2],0],1,()=>W.sofa(B,{l:.94,t:.88,stoff:'stoff:#e2a72c',sitze:1,kissen:[]}));
  B.in([1.86,0,.32],null,1,()=>{W.topf(B,{r:.15,h:.28,stoff:'porzellan:#f4efe4'});W.busch(B,{pos:[0,.24,0],hoehe:1.05,karte:'fein',farbe:'#4f8f5a',dicht:15})});
  // Hängelampe
  const sch=B.teil('lampe',[-.10,2.75,2.25],0,Q=>{Q.stab([0,0,0],[0,-.42,0],.004,'matt:#5a5048');Q.dreh([[.23,-.66],[.18,-.50],[.07,-.42],[.02,-.41]],'seide:#f2b632',null,null,{seg:40,glatt:3});Q.dreh([[.225,-.66],[.176,-.502],[.066,-.424]],'seide:#fff4d8',null,null,{seg:40,glatt:3,kante:-1})});
  const bi=new T.Mesh(new T.SphereGeometry(.052,24,16),new T.MeshBasicMaterial({color:'#ffe9b8',toneMapped:false}));bi.position.set(-.10,2.75-.58,2.25);b.s.add(bi);
  W.licht(b,o,{sonne:LICHT[o.sonne]||o.sonne||LICHT.rein,farbe:'#ffdca8',staerke:o.staerke||2.9,umgebung:o.umgebung||.62,weite:o.weite||3.4,ziel:o.ziel||[-.1,.8,1.0],weich:4.5,hdri:'wohnung'});
  return{plaetze:{},mehr:{tuer,birne:bi,lampe:sch}}});
const ruh=(b,R)=>{b.s.traverse(q=>{if(q.isMesh&&/^(wand|ziegel|putz)/.test(q.name))q.castShadow=false});return R};
export const wohn=(b,o={})=>ruh(b,wohnB(b,o));
export const tuerAuf=(g,w)=>{g.rotation.y=-w};// Flur: nach innen (−z)
export const tuerInnen=(g,w)=>{g.rotation.y=PI-w};// Zimmer: Blatt schwingt ins Zimmer
// ---------- Hausflur: Wohnungstür in der Wand z=0, Aufzug in der Wand x=AX (Blick nach -x)
export const FX=-.42,AX=1.15,AZ=1.30,AB=.82,AH=2.12,KT=1.02;// Türmitte; Aufzugwand, Mitte, halbe Breite, Höhe, Kabinentiefe
const flurB=W.ort((B,o,b)=>{const H=2.75,W1='wand:#bfdce6',S='seide:#5fa3b8',zv=4.6,x0=-3.0;
  B.boden(AX-x0,zv,'estrich:#dcdad2',[(x0+AX)/2,0,zv/2]);for(let i=0;i<340;i++){const x=lerp(x0+.05,AX-.05,zufall(i,41)),z=lerp(.05,zv,zufall(i,42)),r=.007+.013*zufall(i,43);B.dreh([[r,0],[0,0]],'estrich:'+['#7a8a90','#c98a5a','#f4f0e6','#5f6a70'][i%4],[x,.0008,z],[0,zufall(i,44)*3,0],{seg:5,unten:0})}
  B.q(AX-x0+.3,.05,zv,'wand:#f4f4f0',[(x0+AX)/2,H,zv/2],null,{r:.001});
  // Türwand
  B.in([FX,0,0],null,1,()=>{wandMitLoch(B,x0-FX,AX-FX+.1,-TW-.02,TW+.02,TOR+.02,W1);rahmenTuer(B)});for(const [a,c] of [[x0,FX-TW-.09],[FX+TW+.09,AX]]){B.q(c-a,.10,.018,S,[(a+c)/2,0,.009],null,{r:.004});B.q(c-a,.05,.006,S,[(a+c)/2,1.18,.003],null,{r:.002})}
  const tuer=B.teil('tuer',[FX+TW-.006,0,-.02],0,Q=>blatt(Q));B.zyl(.030,.012,'metall:#d6dadd',[FX-TW-.20,1.20,.006],[PI/2,0,0],{seg:28});B.zyl(.017,.018,'porzellan:#f6f1e4',[FX-TW-.20,1.20,.012],[PI/2,0,0],{seg:24});
  // Wohnung hinter der Tür: Diele, Wand mit Bild
  if(o.innen!==false){B.q(2.6,.04,2.5,'wand:#f4f4f0',[FX,H-.02,-1.42],null,{r:.001});B.boden(2.6,2.6,'parkett:#c99a62',[FX,-.002,-1.4]);B.q(2.6,H,.05,WAND,[FX,0,-2.6],null,{r:.001});for(const s of [-1,1])B.q(.05,H,2.5,WAND,[FX+s*1.25,0,-1.35],null,{r:.001});W.bilderrahmen(B,{pos:[FX-.15,1.35,-2.56],b:.5,h:.62,motiv:1,rahmen:'holz:#d9a860'})}
  // Aufzugwand
  B.in([AX,0,AZ],[0,-PI/2,0],1,()=>{/* lokal: x -> +z Welt? x zeigt nach +z */const l=-AB,r=AB;wandMitLoch(B,-(zv-AZ)*1,AZ,l,r,AH,W1);for(const [a,c] of [[-(zv-AZ),l-.10],[r+.10,AZ]]){B.q(c-a,.10,.018,S,[(a+c)/2,0,.009],null,{r:.004});B.q(c-a,.05,.006,S,[(a+c)/2,1.18,.003],null,{r:.002})}
    const R='lack:#ee7a2c';for(const s of [-1,1])B.q(.10,AH+.10,.055,R,[s*(AB+.05),0,.012],null,{r:.010});B.q(AB*2+.2,.12,.055,R,[0,AH,.012],null,{r:.010});B.q(AB*2+.1,.012,.18,'metall:#a9afb4',[0,0,-.05],null,{r:.003});
    // Anzeige über der Tür
    B.q(.34,.24,.030,'lack:#2b3138',[0,AH+.18,.015],null,{r:.016});
    // Ruftaste
    B.q(.075,.15,.010,'metall:#d6dadd',[AB+.26,1.02,.006],null,{r:.012});B.zyl(.020,.012,'leucht:#ffd98a',[AB+.26,1.095,.010],[PI/2,0,0],{seg:24});
    // Kabine
    const K='seide:#2f7f8a',k2='seide:#27707a',zk=-.13;for(const s of [-1,1])B.q(.03,2.32,KT,K,[s*(AB+.045),0,zk-KT/2],null,{r:.003});B.q(AB*2+.10,2.32,.03,K,[0,0,zk-KT-.015],null,{r:.003});for(let i=0;i<4;i++)B.q(.34,1.0,.008,k2,[-.60+i*.40,1.06,zk-KT+.004],null,{r:.004});B.stab([-.75,.94,zk-KT+.055],[.75,.94,zk-KT+.055],.018,'metall:#d6dadd');for(const s of [-1,1])B.stab([s*.66,.94,zk-KT],[s*.66,.94,zk-KT+.055],.010,'metall:#d6dadd');B.q(AB*2+.08,.02,KT,'gummi:#5a6066',[0,-.018,zk-KT/2],null,{r:.002});B.q(AB*2+.08,.02,KT,'seide:#f3efe4',[0,2.30,zk-KT/2],null,{r:.002});B.q(1.0,.012,.34,'leucht:#fff0cc',[0,2.286,zk-KT/2],null,{r:.004})});
  // Türflügel: laufen hinter der Wand, u = 0 zu … 1 offen
  const fl=[1,-1].map(s=>B.teil('fluegel'+s,[0,0,0],0,Q=>{Q.q(.030,AH+.02,AB-.002,'metall:#8fa6b2',[0,.012,0],null,{r:.004});Q.q(.034,AH-.24,AB-.18,'metall:#86a0ae',[0,.13,0],null,{r:.006});Q.q(.034,AH-.10,.010,'gummi:#3a3f44',[0,.02,-s*(AB/2-.004)],null,{r:.002});Q.q(.040,.30,.022,'metall:#eef1f2',[-.004,.98,-s*(AB/2-.10)],null,{r:.008})}));
  if(o.gegen){B.q(.06,H,zv,W1,[x0-.03,0,zv/2],null,{r:.001})}if(o.rueck){B.q(AX-x0,H,.06,W1,[(x0+AX)/2,0,zv+.03],null,{r:.001})}
  // Fußmatte
  const mt=o.matte===false?null:W.requisit(M=>{M.q(.84,.016,.50,'teppich:#e9b23a',null,null,{r:.005});M.q(.80,.0175,.46,'teppich:#2f6f7c',null,null,{r:.004})})(b);if(mt){mt.position.set(FX,0,.42);mt.zeichen=marke('die-psyche',{breite:.70,stil:'gemalt',farbe:'#fff0cf',pos:[0,.0178,.0],rot:[-PI/2,0,0],eltern:mt})}
  // Pfeil: leuchtet
  const pf=new T.Mesh(new T.ShapeGeometry((()=>{const s=new T.Shape();[[0,.072],[.066,-.002],[.028,-.002],[.028,-.070],[-.028,-.070],[-.028,-.002],[-.066,-.002]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s})()),new T.MeshBasicMaterial({color:'#3a3128',toneMapped:false}));pf.position.set(AX-.033,AH+.30,AZ);pf.rotation.y=-PI/2;b.s.add(pf);
  W.licht(b,o,{sonne:o.sonne||[-3.0,3.2,3.2],farbe:'#ffe6c4',staerke:o.staerke||2.5,umgebung:o.umgebung||.62,weite:o.weite||3.0,ziel:o.ziel||[0,.9,.8],weich:5,hdri:'wohnung'});
  const inn=b.punkt([AX+.60,2.05,AZ],'#ffe2ac',0,3.2);
  return{plaetze:{},mehr:{tuer,fl,matte:mt,innen:inn,
    lift:(u,zit=0)=>{fl.forEach((g,i)=>{const s=i?-1:1;g.position.z=AZ+s*(AB/2+(AB-.02)*u)+zit*.5;g.position.x=AX+.095+zit*.6});inn.intensity=2.6*stufe(0,.25,u)},
    pfeil:(an,wa=0)=>{pf.material.color.set(an>.5?'#ffc23a':'#3a3128').multiplyScalar(an>.5?1.5*(1-wa):1)}}}});
export const flur=(b,o={})=>{const R=ruh(b,flurB(b,o));R.lift(0);R.pfeil(0);return R};
// Punkt in der Kabine: a = Richtung nach hinten 0..1, q = quer (+ = weg von der Wohnungstür)
export const kab=(a,y,q)=>V(AX+.13+a*KT,y,AZ+q);
// Punkt auf Sofa bzw. Sessel: quer (lokal x), y, vor (lokal z)
export const aufSofa=(x,y,z)=>V(SOFA[0]+x*cos(SOFA[2])+z*sin(SOFA[2]),y,SOFA[1]-x*sin(SOFA[2])+z*cos(SOFA[2]));
export const aufSessel=(x,y,z)=>V(SESSEL[0]+x*cos(SESSEL[2])+z*sin(SESSEL[2]),y,SESSEL[1]-x*sin(SESSEL[2])+z*cos(SESSEL[2]));
// ---------- Studio
export const studio=W.ort((B,o,b)=>{const F='matt:#3f74b8';B.boden(20,7,F,[0,0,0]);const P=[],N=[],U=[],I=[],n=14;for(let i=0;i<=n;i++){const a=i/n*PI/2,y=1.1-1.1*cos(a),z=-2.6-1.1*sin(a);for(const s of [-1,1]){P.push(s*10,y,z);N.push(0,cos(a),sin(a));U.push(s*10,i*.12)}}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}B.roh(P,N,U,I,F);B.q(20,6,.02,F,[0,1.1,-3.70]);
  B.in([0,0,0],null,1,()=>{B.kontakt(1.7,.9);B.q(1.46,.036,.62,'holz:#ecd2a4',[0,.735,0],null,{r:.008});B.q(1.40,.40,.022,'holz:#e6c994',[0,.335,.27],null,{r:.004});for(const s of [-1,1])for(const z of [-1,1])B.stab([s*.68,0,z*.26],[s*.65,.74,z*.23],.022,'holz:#c79a5e')});
  W.licht(b,o,{sonne:[-2.4,3.6,3.4],farbe:'#fff0da',staerke:3.0,umgebung:.62,weite:2.8,ziel:[0,1,0],weich:4,hdri:'wohnung'});return{plaetze:{},mehr:{}}});
