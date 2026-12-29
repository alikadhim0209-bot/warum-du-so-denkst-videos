// Kleines Steindorf: Dorfstraße entlang x, Nordzeile mit Fassaden bei z=0 (Blick +z), Anger mit Verteilerkasten im Süden, Hügel ringsum
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {ampel} from './uhr.js';
const {PI,sin,cos,abs}=Math;
export const H=(x,z)=>{const d=Math.max(0,abs(x)-20,z>0?z-13:-z-11),k=clamp(d*.055),k2=clamp((d-10)*.022);return k*(1.6+1.0*sin(x*.09+.6)+.8*cos(z*.10+x*.03))+k2*(9+5.5*sin(x*.034+1.1)+4.5*cos(z*.040+x*.016))};
export const LICHT={
  morgen:{sky:{art:'tag',sonne:[.62,.55,.60],st:3.2,sf:'#ffeccb',um:.62,nebel:.0045}},
  neun:{sky:{art:'tag',sonne:[-.30,.72,.55],st:3.3,sf:'#fff3dc',um:.64,nebel:.004}},
  frueh:{sky:{art:'morgen',sonne:[.80,.30,.50],st:2.5,sf:'#ffcf9a',um:.62,nebel:.010,oben:'#5f8fc4',mitte:'#b9cfe0',unten:'#ffd9b8'},an:.35},
  blau:{sky:{art:'nacht',sonne:[-.45,.55,.60],st:.85,sf:'#a9c4ff',um:.62,nebel:.012,oben:'#12264c',mitte:'#27487c',unten:'#5b7fae',sterne:0},an:.45,nacht:1},
  winter:{sky:{art:'winter',sonne:[.55,.5,.6],st:2.3,um:.85,nebel:.012}},herbst:{sky:{art:'mild',sonne:[.6,.42,.6],st:2.9,sf:'#ffd7a0',um:.6,nebel:.007}}};
const ST={grau:'#a9a59b',warm:'#bdb3a0',weiss:'#efebe0',creme:'#e6d9bd',rosa:'#dcb0a0'};
// Trockenmauer entlang einer Linie
export const mauer=(B,x0,z0,x1,z1,h=.95,fein=true)=>{const L=Math.hypot(x1-x0,z1-z0),yaw=-Math.atan2(z1-z0,x1-x0),F=['#a7a89d','#8f9288','#b8b6a6','#7f857d','#9c9a8c'];if(!fein){const n=Math.round(L/1.2);for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(x0,x1,u),z=lerp(z0,z1,u);B.q(1.35,h+B.zf(-.08,.08),.45,'fels:'+F[i%5],[x,H(x,z)-.06,z],[0,yaw+B.zf(-.06,.06),0],{r:.10})}return}
  const n=Math.round(L/.42);for(let j=0;j<4;j++)for(let i=0;i<n;i++){const u=(i+.5+(j%2)*.5+B.zf(-.12,.12))/n;if(u>1)continue;const x=lerp(x0,x1,u),z=lerp(z0,z1,u);B.polster(.44+B.zf(-.06,.13),h/4+.055,.46-.07*j,'fels:'+F[Math.floor(B.zf(0,4.99))],[x,H(x,z)+j*h/4.15-.03,z],[B.zf(-.10,.10),yaw+B.zf(-.16,.16),B.zf(-.12,.12)],{r:.09,n:3,bauch:.2})}
  const m=Math.round(L/.22);for(let i=0;i<m;i++){const u=(i+.5)/m,x=lerp(x0,x1,u),z=lerp(z0,z1,u);B.polster(.15+B.zf(0,.05),.17+B.zf(0,.07),.32,'fels:'+F[Math.floor(B.zf(0,4.99))],[x,H(x,z)+h*.93,z],[0,yaw+B.zf(-.1,.1),B.zf(-.2,.2)],{r:.05,n:2,bauch:.15})}};
// ---------- Haus. Vorderseite z=0, Blick +z, Mitte x=0. F = Fenster [{x,y,w,h,name,offen,an,laden,blumen}] ; tuer {x,w,h,farbe,offen}
export function haus(B,o){const {b,h,t=6,stein='warm',dach='#5a626d',F=[],tuer,laden='#2f6f8a',schnee=0,schaufenster,schornstein=[-1,1],nah=true,giebel=2.0}=o,m=stein==='weiss'||stein==='creme'||stein==='rosa'?'putz:'+ST[stein]:'stein:'+ST[stein],d=.36,R={};
  const L=[...F.map(f=>[f.x,f.y,f.w,f.h])];if(tuer)L.push([tuer.x,-.02,tuer.w,tuer.h+.02]);if(schaufenster)L.push([schaufenster.x,schaufenster.y,schaufenster.w,schaufenster.h]);
  const loch=L.map(([x,y,w,q])=>[[x-w/2,Math.max(.0,y)],[x+w/2,Math.max(.0,y)],[x+w/2,y+q],[x-w/2,y+q]].map(p=>[p[0],p[1]===0?.001:p[1]]));
  B.form([[-b/2,0],[b/2,0],[b/2,h],[-b/2,h]],d,m,[0,0,-d],null,{loecher:loch,fase:0});
  for(const s of [-1,1]){B.form([[-t/2,0],[t/2,0],[t/2,h],[0,h+giebel],[-t/2,h]],.3,m,[s*(b/2)-(s>0?.3:0),0,-t/2],[0,PI/2,0],{fase:0})}
  B.q(b,h,.3,m,[0,0,-t+.15]);const mw=B.q.bind(B);
  // Ecksteine
  if(m.startsWith('stein')||1)for(const s of [-1,1])for(let i=0;i<Math.floor(h/.42);i++)B.q(i%2?.42:.26,.36,.05,'fels:#c9c2b2',[s*(b/2-(i%2?.21:.13)),i*.42+.02,.012],null,{r:.018});
  // Dach
  const l=Math.hypot(t/2+.32,giebel*(t/2+.32)/(t/2)),a=Math.atan2(giebel,t/2);for(const s of [1,-1])B.in([0,h+giebel+.05,-t/2],[s>0?a:PI-a,0,0],1,()=>{});
  for(const s of [1,-1]){const cy=h+giebel/2+.02,cz=-t/2+s*(t/4+.08);B.q(b+.34,.10,l,schnee?'schnee:#ffffff':'stein:'+dach,[0,cy-.02*0,cz],[s*a,0,0],{mitte:true,r:.02})}
  B.rohr([[-b/2-.17,h+giebel+.05,-t/2],[b/2+.17,h+giebel+.05,-t/2]],.09,schnee?'schnee:#fff':'fels:#6a6f76',{seg:2});
  // Dachrinne, Fallrohr
  B.rohr([[-b/2-.1,h-.06,.34],[b/2+.1,h-.06,.34]],.055,'lack:#3b4147',{seg:2});B.rohr([[b/2-.16,h-.08,.34],[b/2-.16,h-.35,.10],[b/2-.16,.15,.10]],.035,'lack:#3b4147',{seg:8});
  for(const s of schornstein){B.q(.75,1.35,.6,m,[s*(b/2-.6),h+giebel-.55,-t/2],null,{r:.02});for(const q of [-.17,.17])B.zyl(.10,.34,'ziegel:#b86a4a',[s*(b/2-.6)+q,h+giebel+.80,-t/2],null,{oben:.085})}
  // Fenster
  F.forEach((f,i)=>{const {x,y,w,h:q}=f,W2='seide:#f4f1e8';B.q(w+.26,.09,.52,schnee?'schnee:#fff':'fels:#cfc9ba',[x,y-.09,-.10],null,{r:.015});B.q(w+.34,.20,.40,'fels:#c4bcaa',[x,y+q,-.17],null,{r:.02});if(schnee)B.polster(w+.30,.10,.30,'schnee:#fff',[x,y-.01,.02],null,{r:.05,n:4});
    const z=-.20;for(const s of [-1,1])B.q(.055,q,.09,W2,[x+s*(w/2-.0275),y,z]);B.q(w,.06,.09,W2,[x,y+q-.06,z]);B.q(w,.05,.09,W2,[x,y,z]);
    if(!f.offen){B.q(w,.045,.07,W2,[x,y+q/2-.02,z+.01]);for(const k of [-1,1])B.q(.022,q,.05,W2,[x+k*w/6,y,z]);B.scheibe(w,q,[x,y,z-.02],null,{nacht:f.an})}
    else{/* Zimmer dahinter */const tw=f.tapete||'#b9a98c';B.q(w+1.6,2.6,.06,'wand:'+tw,[x,y-1.05,-2.6]);for(const s of [-1,1])B.q(.06,2.6,2.3,'wand:'+tw,[x+s*(w/2+.75),y-1.05,-1.45]);B.q(w+1.6,.05,2.4,'dielen:#8a6a48',[x,y-1.08,-1.45]);B.q(w+1.6,.05,2.4,'wand:#e6dfd0',[x,y+1.5,-1.45]);B.q(.5,.6,.03,'holz:#7a5636',[x+.32,y+.35,-2.55]);B.q(.42,.52,.035,'wand:#7fa0a8',[x+.32,y+.39,-2.548]);for(const s of [-1,1])B.polster(.16,q-.02,.10,'stoff:'+(f.gardine||'#d9cbb0'),[x+s*(w/2-.02),y,z-.13],null,{r:.04,n:4})}
    if(f.laden!==0){const G=[-1,1].map(s=>{const g=B.teil('laden_'+(f.name||i)+s,[x+s*(w/2+.02),y,.035],0,Q=>{const lw=w/2+.01,c='lack:'+(f.farbe||laden);Q.q(lw,q,.035,c,[-s*lw/2,0,0],null,{r:.006});for(let k=0;k<9;k++)Q.q(lw-.12,.018,.05,c,[-s*lw/2,q*(.10+k*.095),0],null,{r:.004});Q.q(lw-.05,.05,.05,c,[-s*lw/2,q*.5,0])});return{g,s}});const setze=k=>G.forEach(({g,s})=>g.rotation.y=s*lerp(0,PI-.12,k));setze(f.zu?0:1);R['laden_'+(f.name||i)]=setze}
    if(f.blumen)B.in([x,y-.02,.16],0,1,()=>{B.q(w*.9,.16,.16,'holz:#7a4a2a',[0,-.02,0],null,{r:.01});for(let k=0;k<26;k++){const c=['#d8344a','#f2b632','#e86aa0','#ffffff'][k%4];B.kug(.032+B.zf(0,.018),'matt:'+c,[B.zf(-.42,.42)*w,.20+B.zf(0,.12),B.zf(-.07,.09)],{ringe:4,seg:7});B.kug(.05,'matt:#3f7a30',[B.zf(-.42,.42)*w,.13+B.zf(0,.07),B.zf(-.07,.08)],{ringe:4,seg:6})}})});
  if(tuer){const {x,w,h:q}=tuer;B.q(w+.36,.24,.42,'fels:#c4bcaa',[x,q,-.17],null,{r:.02});B.q(w+.3,.12,.7,'fels:#bdb6a6',[x,-.02,.05],null,{r:.02});for(const s of [-1,1])B.q(.07,q,.12,'seide:#f4f1e8',[x+s*(w/2-.035),0,-.2]);
    R.tuer=B.teil('tuer_'+(o.name||'h'),[x-w/2+.06,.10,-.20],0,Q=>{const c='lack:'+(tuer.farbe||'#a8322c'),W3=w-.13,q2=q-.13;Q.q(W3,q2*.45,.05,c,[W3/2,0,0]);for(const s of [0,1])Q.q(.09,q2,.055,c,[s?W3-.045:.045,0,0]);Q.q(W3,.10,.055,c,[W3/2,q2-.10,0]);Q.q(.04,q2*.5,.05,c,[W3/2,q2*.45,0]);Q.fl(W3-.16,q2*.5,'scheibe:#8fb0b8',[W3/2,q2*.68,0]);Q.kug(.026,'chrom:#d6b25a',[W3-.07,q2*.46,.055])});if(tuer.offen)R.tuer.rotation.y=tuer.offen}
  return R}
// ---------- Das ganze Dorf
export const FEN={kind:[-1.75,3.25],opa:[-4.75,3.25],owen:[3.25,3.15],links:[-9.9,3.2],rechts:[8.0,3.2],rechts2:[10.4,3.2]};
export const UHR=[-.28,4.52,1.02],KASTEN=[3.6,0,6.95],TROMMEL=[.6,0,5.9],TX=-4.75;
export function dorf(b,{zeit='morgen',ziel=[0,1.5,1],weite=6,laeden={},schnee=0,gras=[],ohne={},weit=false,punkte=true,sky={},laterne=true,sockel=false}={}){const Z=LICHT[zeit],n8=Z.nacht,an=i=>n8?zufall(i,77)<(Z.an||0):Z.an&&zufall(i,77)<Z.an*.5;
  W.himmelswelt(b,{...Z.sky,...sky,weite,ziel,fern:26,wolken:n8?4:9});const E=new T.Group();b.s.add(E);const B=new W.Bauer(b,17),O={E,B,zeit};
  const gc=schnee?['#eef2f7','#dfe7f0']:zeit==='herbst'?['#e2d29a','#d3b377']:['#cdf0b4','#9ed27a'];
  W.gelaende(b,{weite:weit?150:120,h:(x,z)=>H(x,z)-.03,n:100,stoff:schnee?'schnee':'wiese',eltern:E,ton:(x,y)=>{const u=clamp(.5+.5*sin(x*.06+sin(y*.04)*2)*cos(y*.05));return new T.Color(gc[0]).lerp(new T.Color(gc[1]),u)}});
  // Straße, Gehweg, Bordstein
  B.boden(60,5.0,schnee?'schnee:#fff':'pflaster:#c3b9a8',[0,.0,3.5]);B.q(60,.10,1.05,schnee?'schnee:#fff':'gehweg:#cbc3b4',[0,-.02,.48],null,{r:.01});for(let i=0;i<50;i++)B.q(1.16,.13,.16,'fels:#b8b1a2',[-29+i*1.18,-.02,1.08],null,{r:.02});for(let i=0;i<80;i++)B.polster(.5+B.zf(0,.2),.10,.30,'fels:#a7a294',[-29+i*.74,-.03,6.05+B.zf(-.05,.05)],[0,B.zf(-.2,.2),0],{r:.04,n:3});
  const R={};const l=laeden;
  B.in([-9.9,0,0],0,1,()=>Object.assign(R,haus(B,{b:6.4,h:5.1,stein:'weiss',laden:'#c0503a',name:'n1',schnee,F:[{x:-1.6,y:3.2,w:.95,h:1.3,an:an(1)},{x:.9,y:3.2,w:1.0,h:1.3,name:'links',offen:l.links!==undefined,tapete:'#9db0a0'},{x:-1.6,y:.95,w:1.0,h:1.35,an:an(2),blumen:1},{x:1.9,y:.95,w:1.0,h:1.35,an:an(3)}],tuer:{x:.25,w:1.0,h:2.15,farbe:'#2f5f9a'}})));
  // Bäckerei
  B.in([-3.3,0,0],0,1,()=>{const r=haus(B,{b:6.6,h:5.3,stein:'warm',laden:'#4a7f6a',name:'b',schnee,dach:'#525a64',F:[{x:-1.45,y:3.25,w:1.15,h:1.35,name:'opa',offen:true,tapete:'#b7a07a',gardine:'#c9b48a',farbe:'#4a7f6a'},{x:1.55,y:3.25,w:1.15,h:1.35,name:'kind',offen:true,tapete:'#8fb3c4',gardine:'#f0d9a0',farbe:'#4a7f6a'}],tuer:{x:-1.45,w:1.15,h:2.3,farbe:'#2f6d5a',offen:2.0},schaufenster:{x:1.35,y:.62,w:2.5,h:1.75}});R.laden_opa=r.laden_opa;R.laden_kind=r.laden_kind});
  B.in([-3.3,0,0],0,1,()=>{// Laden innen: Theke, Regal mit Broten, Backofen
    B.q(6.2,.06,3.4,'dielen:#9a7650',[0,.02,-2.0]);B.q(6.2,2.9,.06,'wand:#e8d6b0',[0,0,-3.6]);for(const s of [-1,1])B.q(.06,2.9,3.4,'wand:#e8d6b0',[s*3.0,0,-2.0]);B.q(6.2,.06,3.4,'wand:#efe6d2',[0,2.82,-2.0]);
    B.q(2.6,.75,.55,'holz:#a06a3a',[1.35,0,-.72]);for(const s of [0,1]){B.q(2.4,.03,.36,'holz:#c08a52',[1.35,.80+s*.42,-.62]);for(let i=0;i<5;i++)W.brot(B,{pos:[.35+i*.5,.83+s*.42,-.62],rot:[0,B.zf(-.4,.4),0],s:s?.95:1.15})}
    for(const y of [1.1,1.6,2.1]){B.q(2.2,.04,.34,'holz:#a06a3a',[1.5,y,-3.38]);for(let i=0;i<5;i++)W.brot(B,{pos:[.7+i*.42,y+.04,-3.38],rot:[0,B.zf(-.5,.5),0]})}
    const W2='seide:#2f6d5a';B.q(2.66,.09,.14,W2,[1.35,2.35,-.10]);B.q(2.66,.09,.20,W2,[1.35,.55,-.08]);for(const x of [.1,1.35,2.6])B.q(.07,1.8,.10,W2,[x,.6,-.12]);B.fl(2.5,1.72,'scheibe:#a8c4cc',[1.35,1.5,-.14]);
    // Markise
    for(let i=0;i<10;i++)B.form([[0,0],[.95,-.42],[.95,-.62],[.92,-.62],[.90,-.44],[0,-.03]],.288,'stoff:'+(i%2?'#f2ead8':'#c2553a'),[-.09+i*.288,2.95,.02],[0,-PI/2,0],{fase:0});
    // Backofen hinter der Tür
    B.q(1.5,2.3,.8,'ziegel:#b0603f',[-1.45,.05,-3.25]);O.ofenOrt=[-4.75,1.12,-2.8]});
  // Owens Haus: unten nur Fenster
  B.in([3.35,0,0],0,1,()=>{const r=haus(B,{b:6.1,h:4.95,stein:'grau',laden:'#8a3f5c',name:'o',schnee,F:[{x:-.10,y:3.15,w:1.25,h:1.40,name:'owen',offen:true,tapete:'#8f9b72',gardine:'#c9a066',farbe:'#8a3f5c'},{x:-2.1,y:3.2,w:.8,h:1.2,an:0},{x:2.0,y:3.2,w:.85,h:1.2,an:0},{x:-1.6,y:.95,w:1.05,h:1.35,an:0,blumen:!schnee},{x:1.4,y:.95,w:1.05,h:1.35,an:0}]});R.laden_owen=r.laden_owen});
  B.in([9.65,0,0],0,1,()=>{const r=haus(B,{b:6.2,h:5.2,stein:'creme',laden:'#3f6f9a',name:'n4',schnee,F:[{x:-1.65,y:3.2,w:1.05,h:1.3,name:'rechts',offen:l.rechts!==undefined,tapete:'#a88fa0'},{x:.75,y:3.2,w:1.05,h:1.3,name:'rechts2',offen:l.rechts2!==undefined,tapete:'#a0a88a'},{x:-1.7,y:.95,w:1.05,h:1.35,an:an(7),blumen:1},{x:1.9,y:.95,w:.95,h:1.35,an:an(8)}],tuer:{x:.2,w:1.0,h:2.15,farbe:'#d9a52a'}});R.laden_rechts=r.laden_rechts;R.laden_rechts2=r.laden_rechts2});
  B.in([-17,0,.6],.10,1,()=>haus(B,{b:7,h:4.7,stein:'grau',schnee,F:[{x:-1.8,y:3,w:.95,h:1.2,an:an(11)},{x:1.6,y:3,w:.95,h:1.2,an:an(12)},{x:-1.8,y:.95,w:.95,h:1.3,an:an(13)},{x:1.8,y:.95,w:.95,h:1.3,an:an(14)}],tuer:{x:0,w:1,h:2.1,farbe:'#6a3f8a'}}));
  B.in([16.6,0,.4],-.10,1,()=>haus(B,{b:6.6,h:4.8,stein:'weiss',schnee,F:[{x:-1.8,y:3,w:.95,h:1.2,an:an(15)},{x:1.6,y:3,w:.95,h:1.2,an:an(16)},{x:-1.8,y:.95,w:.95,h:1.3,an:an(17)},{x:1.8,y:.95,w:.95,h:1.3,an:an(18)}],tuer:{x:0,w:1,h:2.1,farbe:'#c0503a'}}));
  // Süden: zwei Häuser schräg zum Anger, dazwischen Mauer und Hügel
  if(!ohne.sued){for(const [x,z,r,st,s] of [[-13.5,10.2,2.75,'creme',21],[14.6,10.6,-2.75,'grau',31]])B.in([x,0,z],r,1,()=>haus(B,{b:6.6,h:3.1,giebel:2.2,stein:st,schnee,F:[{x:-1.9,y:.95,w:1,h:1.25,an:an(s)},{x:1.9,y:.95,w:1,h:1.25,an:an(s+1),blumen:1}],tuer:{x:0,w:1,h:2.1,farbe:s>30?'#2f5f9a':'#c0503a'}}));
    mauer(B,-9.2,12.4,9.8,12.6)}
  if(weit||!ohne.fern){const L=[[-26,20,.6],[-17,27,2.4],[24,19,-1.2],[17,30,-2.6],[-24,-16,.4],[23,-17,-.3],[4,29,3.0],[-6,34,2.8],[30,2,-1.6],[-30,2,1.5],[-3,-22,.1],[12,-25,-.2]];L.forEach(([x,z,r],i)=>B.in([x,H(x,z)-.15,z],r,1,()=>{klein(B,i,schnee,an(40+i)||(n8&&i%3===0));if(sockel)hausSockel(B,i)}));if(sockel)L.forEach(([x,z,r],i)=>hausSchatten(E,i,x,z,r));
    for(const q of [[-40,30,-8,44],[8,42,44,28],[-34,-20,-60,20],[34,-22,58,24],[-12,46,-20,80],[20,48,34,84],[-50,40,50,56]])mauer(B,...q,.9,false)}
  O.ferne=[[-19,17],[-12,20],[-3,17.5],[6,18],[12,21],[-26,27],[9,34],[-9,41],[2,47],[20,38],[-20,48],[31,34]].map(([x,z])=>[x,H(x,z),z]);
  {const G=(i)=>O.ferne[i],P=[...O.ferne];for(let i=0;i<40;i++){const a=zufall(i,51)*2*PI,r=24+46*zufall(i,52),x=r*sin(a),z=r*cos(a);P.push([x,H(x,z),z])}W.streue(b,Q=>{for(let k=0;k<12;k++)Q.kug(.20+.06*sin(k*3),'matt:#efe9db',[.12*sin(k*2.4),.52+.08*sin(k*1.7),-.32+k*.055],{ringe:5,seg:8});Q.kug(.10,'matt:#221d1c',[0,.66,.46],{ringe:5,seg:7});for(const s of [-1,1])for(const z of [-.24,.22])Q.zyl(.035,.42,'matt:#221d1c',[s*.11,0,z],null,{seg:6})},P.map((p,i)=>({pos:p,rot:zufall(i,53)*6.3,s:.95+.2*zufall(i,54)})),{eltern:E})}
  W.baeume(b,[{art:'eiche',hoehe:8,saat:3},{art:'linde',hoehe:7,saat:5}],Array.from({length:18},(_,i)=>{const a=zufall(i,61)*2*PI,r=22+34*zufall(i,62),x=r*sin(a),z=r*cos(a);return{pos:[x,H(x,z)-.15,z],s:lerp(.7,1.2,zufall(i,63))}}),{eltern:E});
  if(laterne){O.lampen=[[12.9,1.35],[-6.95,1.35]].map(([x,z])=>{B.zyl(.09,.3,'lack:#23282d',[x,0,z]);B.zyl(.042,3.0,'lack:#23282d',[x,0,z],null,{oben:.030});B.q(.26,.34,.26,n8?'leucht:#ffc877':'milchglas:#e8e4d4',[x,3.02,z],null,{r:.02});B.q(.32,.04,.32,'lack:#23282d',[x,3.0,z]);B.dreh([[.24,0],[.05,.18],[0,.24]],'lack:#23282d',[x,3.36,z],null,{seg:4});return[x,3.2,z]});if(n8&&punkte)b.punkt([-6.6,3.0,1.9],'#ffb45c',9,7)}
  O.R=R;for(const k in l)R['laden_'+k]?.(l[k]);
  E.add(B.ende());
  // Glut im Ofen
  const gl=new T.Mesh(new T.CircleGeometry(.36,28,0,PI),new T.MeshBasicMaterial({color:new T.Color('#ff8a2a').multiplyScalar(1.7),toneMapped:false}));gl.position.set(-4.75,1.02,-2.83);E.add(gl);O.ofen=k=>{gl.material.color.set('#ff7a1e').multiplyScalar(k)};O.ofen(.9);if(n8||zeit==='frueh'){b.punkt([-4.6,1.5,-1.6],'#ff9a48',5,4.5)}
  if(!ohne.uhr){O.uhr=ampel(b,E);O.uhr.position.set(...UHR)}
  for(const [x,z,w,t] of gras)W.gras(b,{eltern:E,weite:w,tiefe:t,mitte:[x,0,z],hoehe:.13,farbe:n8?['#1f3a2a','#3f6a48']:['#2f6a1e','#7fc044'],blick:[x,z-1],max:5200,dichte:1.2});
  if(!n8&&!schnee)W.vogelschwarm(b,{eltern:E});b.look('klar',{farbtreu:.75,bloom:.35});return O}
const klein=(B,i,schnee,an)=>{const w=6+2*zufall(i,3),h=2.9+1.6*(i%3===0),t=5,g=2,m=['putz:#f1ece0','stein:#a9a59b','putz:#e6d9bd','stein:#bdb3a0'][i%4];B.q(w,h,t,m,[0,0,0]);B.form([[-t/2,0],[t/2,0],[0,g]],w,m,[-w/2,h,0],[0,PI/2,0],{fase:0});const l=Math.hypot(t/2+.3,g*(t/2+.3)/(t/2)),a=Math.atan2(g,t/2);for(const s of [1,-1])B.q(w+.4,.12,l,schnee?'schnee:#fff':'stein:'+['#5a626d','#6a5a55','#515a66'][i%3],[0,h+g/2+.03,s*(t/4+.07)],[s*a,0,0],{mitte:true,r:.02});B.q(.95,2.05,.06,'holz:'+['#b1352c','#2f6d8a','#3f7a4a','#d9a52a'][i%4],[0,0,t/2+.02]);for(const x of [-w*.32,w*.32]){B.scheibe(1,1.15,[x,.95,t/2+.03],null,{nacht:an});B.q(1.2,.1,.12,'fels:#d8d2c4',[x,.86,t/2+.04]);if(h>4)B.scheibe(.95,1.05,[x,3.1,t/2+.03],null,{nacht:an&&i%2})}for(const s of [-1,1])B.q(.65,1.2,.6,'stein:#9a958a',[s*(w/2-.6),h+g-.5,0])};
// Ring über Dächern: Orte (Weltpunkte über den Firsten)
export const DAECHER=[[-9.9,8.3,-3],[-3.3,8.5,-3],[3.35,8.2,-3],[9.65,8.4,-3],[-17,8,-2.4],[16.6,8,-2.6],[-13.5,6.9,12.6],[14.6,6.9,13],...[[-26,20],[-17,27],[24,19],[17,30],[-24,-16],[23,-17],[4,29],[-6,34],[30,2],[-30,2],[-3,-22],[12,-25]].map(([x,z])=>[x,H(x,z)+7,z])];

// Steinsockel bis unter den Hang, Stufen vor der Tür, weicher Kontaktschatten auf der Wiese
const hausSockel=(B,i)=>{const w=6+2*zufall(i,3),t=5;B.q(w+.16,3.2,t+.16,'fels:#8f8b80',[0,-3.14,0],null,{r:.03});for(let k=0;k<5;k++)B.q(1.5,1.6,.36,'fels:#b8b1a2',[0,-1.62-.19*k,t/2+.20+.34*k],null,{r:.02})};
const hausSchatten=(E,i,x,z,r)=>{const w=6+2*zufall(i,3)+.16,t=5.16,N=12,R=[],uv=[],ix=[],c=cos(r),s=sin(r),P=[];const e=[[-w/2,-t/2],[w/2,-t/2],[w/2,t/2],[-w/2,t/2]];for(let k=0;k<4;k++)for(let j=0;j<N;j++){const a=e[k],b=e[(k+1)%4],u=j/N,px=lerp(a[0],b[0],u),pz=lerp(a[1],b[1],u);P.push([px,pz,px/(w/2),pz/(t/2)])}
  const D=[[-.5,.62],[0,.62],[.5,.40],[1.3,.14],[2.3,0]],n=P.length;D.forEach(([d,al])=>P.forEach(([px,pz,nx,nz])=>{const l=Math.hypot(nx,nz)||1,X=px+nx/l*d*1.2,Z=pz+nz/l*d*1.2,wx=x+X*c+Z*s,wz=z-X*s+Z*c;R.push(wx,H(wx,wz)+.03,wz);uv.push(.05,.09,.04,al)}));for(let a=0;a<D.length-1;a++)for(let j=0;j<n;j++){const p=a*n+j,q=a*n+(j+1)%n;ix.push(p,q,p+n,q,q+n,p+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(R,3));g.setAttribute('color',new T.Float32BufferAttribute(uv,4));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));m.renderOrder=1;E.add(m)};
