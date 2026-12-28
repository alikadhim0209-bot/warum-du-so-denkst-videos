// Orte: Büro der 1950er, eigenes Büro, Küche am Abend, Halle mit Laufband, Vertragszimmer, Straße mit Bankfenster
import {T,V,kf,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import * as W from 'welt';
import * as D from './dinge.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,TH=D.TH;
export const ZH=-2.35,ZV=3.4,BB=5.6,RH=2.9,TX=.50; // Rückwand, Vorderwand, Breite, Höhe, Türmitte
export const FE={x:0,y:.50,w:2.9,h:1.95};          // großes Bankfenster in der Vorderwand
const schatten=(B)=>B;
// ---------- Möbel
export const schreibtisch=W.requisit((B,o)=>{const {l,t}=o,h=TH,m=o.holz,p=o.platte;B.kontakt(l*1.15,t*1.35);B.q(l,.034,t,p,[0,h-.034,0],null,{r:.010});B.q(l-.02,.012,t-.02,m,[0,h-.046,0]);
  B.q(.70,.0016,.46,'leder:'+o.unterlage,[0,h,-.09],null,{r:.0006});B.q(.70,.0022,.010,'gold:#b08d4e',[0,h,.135],null,{r:.0006});
  for(const s of [-1,1]){B.q(.38,h-.12,t-.08,m,[s*(l/2-.21),.075,0],null,{r:.006});for(let i=0;i<4;i++){B.q(.33,.135,.014,p,[s*(l/2-.21),.095+i*.150,-t/2+.038],null,{r:.006});B.q(.10,.012,.016,'gold:#b9975a',[s*(l/2-.21),.155+i*.150,-t/2+.022],null,{r:.004})}B.q(.34,.05,t-.14,m,[s*(l/2-.21),.02,0])}
  B.q(l-.80,.46,.018,m,[0,.24,t/2-.05],null,{r:.004});B.q(l-.08,.50,.010,p,[0,.16,t/2-.036],null,{r:.004,ton:()=>.92});
  for(let i=0;i<12;i++)B.q(.02+.06*B.zf(),.0005,.0009,'matt:#8a5a34',[B.zf(-l/2+.05,l/2-.05),h+.0002,B.zf(-.02,t/2-.03)],B.zf(0,3),{r:0});
},{l:1.62,t:.80,holz:'holz:#7a4a2a',platte:'holz:#a06a3c',unterlage:'#2f5a4d'});
export const aktenschrank=W.requisit((B,o)=>{const h=1.32,m='email:'+o.farbe;B.kontakt(.56,.70);B.q(.46,h,.60,m,[0,0,0],null,{r:.010});for(let i=0;i<4;i++){B.q(.42,.285,.012,m,[0,.05+i*.31,.302],null,{r:.008,ton:()=>1.05});B.q(.11,.045,.006,'gold:#b9975a',[0,.225+i*.31,.309],null,{r:.004});B.q(.09,.028,.002,'karton:#f3ead2',[0,.234+i*.31,.313],null,{r:0});B.rohr([[-.05,.165+i*.31,.309],[-.045,.155+i*.31,.330],[.045,.155+i*.31,.330],[.05,.165+i*.31,.309]],.0045,'chrom:#cfd2d6',{seg:14})}},{farbe:'#6f7f6c'});
export const buerostuhl=W.requisit((B,o)=>{const h=.455,m='holz:'+o.holz;B.kontakt(.6,.6);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;B.rohr([[cos(a)*.03,.17,sin(a)*.03],[cos(a)*.16,.12,sin(a)*.16],[cos(a)*.26,.055,sin(a)*.26]],u=>.022-.007*u,m,{seg:12});B.zyl(.020,.020,'gummi:#222',[cos(a)*.265,.022,sin(a)*.265],[PI/2,0,a],{seg:14,mitte:true})}B.zyl(.022,.28,'metall:#8a8f94',[0,.14,0],null,{seg:16});B.q(.24,.03,.24,m,[0,h-.062,0]);B.polster(.44,.046,.42,m,[0,h-.040,.02],null,{r:.018,n:6,bauch:.05});B.polster(.40,.030,.38,'leder:'+o.leder,[0,h-.012,.02],null,{r:.012,n:6,bauch:.2});
  for(const s of [-1,1])B.rohr([[s*.13,h-.03,-.16],[s*.16,h+.12,-.215],[s*.18,.80,-.245]],.013,m,{seg:14});{const P=[];for(let i=0;i<=10;i++){const u=i/10*2-1;P.push([u*.215,.815-.02*u*u,-.255+.055*u*u])}B.rohr(P,v=>.030,m,{seg:30,rund:12,oval:.4});}for(const x of [-.09,0,.09])B.rohr([[x*.8,h,-.185],[x,.62,-.235],[x*1.05,.80,-.252]],.0085,m,{seg:10})},{holz:'#8a5530',leder:'#7a3324'});
const garderobe=W.requisit((B)=>{const m='holz:#6b4025';B.kontakt(.5,.5);B.stab([0,0,0],[0,1.78,0],.020,m,{oben:.015});for(let i=0;i<4;i++){const a=i*PI/2+.3;B.rohr([[0,.14,0],[cos(a)*.14,.09,sin(a)*.14],[cos(a)*.24,.015,sin(a)*.24]],.014,m,{seg:10});B.rohr([[0,1.62,0],[cos(a)*.08,1.62,sin(a)*.08],[cos(a)*.15,1.72,sin(a)*.15]],.010,m,{seg:10});B.kug(.017,m,[cos(a)*.15,1.725,sin(a)*.15],{seg:10})}B.kug(.028,m,[0,1.80,0],{seg:14});
  const c='stoff:#4c5668';B.polster(.34,.13,.16,c,[.10,1.42,.06],null,{r:.05,n:6});for(let i=0;i<5;i++){const u=i/4-.5;B.rohr([[.10+u*.22,1.46,.05],[.10+u*.30,1.2,.08+.02*cos(i*2)],[.10+u*.36,.85,.07+.025*sin(i*3)],[.10+u*.40,.62,.07]],v=>.050+.014*sin(v*3),c,{seg:16,rund:9})}
  B.dreh([[0,.115],[.06,.118],[.080,.105],[.088,.03],[.094,.012],[.150,.006],[.155,.012],[.150,.0],[.09,-.004]],'stoff:#4a3a2e',[-.13,1.735,.05],[.1,0,.25],{seg:30});B.dreh([[.0895,.012],[.0905,.034]],'stoff:#1f1a17',[-.13,1.735,.05],[.1,0,.25],{seg:30,kante:-1})});
const blattstapel=(B,x,y,z,n,s=1)=>{for(let i=0;i<n;i++)B.q(.21,.0035,.29,'karton:'+['#f7f1e2','#fdfaf0','#efe5cd'][i%3],[x+B.zf(-.008,.008),y+i*.0036,z+B.zf(-.008,.008)],B.zf(-.10,.10),{r:0})};
// ---------- Straße draußen: Hauszeile gegenüber, Schnee, Laterne
export const strasse=(B,z0)=>{W.aussicht(B,15,8.5,'stadt',[0,3.4,z0+9.5],[0,PI,0],1.0);B.boden(16,3.4,'gehweg:#c9c4ba',[0,.02,z0+1.72]);B.q(16,.10,.16,'beton:#aaa69c',[0,-.05,z0+3.46]);B.boden(16,6.2,'asphalt:#6d6c6c',[0,-.06,z0+6.4]);
  for(let i=0;i<9;i++)B.polster(1.5+B.zf(),.10+.06*B.zf(),.5+.3*B.zf(),'schnee:#f4f7fb',[-7+i*1.8,-.02,z0+3.35+B.zf(-.1,.2)],B.zf(-.15,.15),{r:.05,n:6,bauch:.5});
  B.in([-1.95,0,z0+3.1],null,1,()=>{B.dreh([[.10,0],[.085,.10],[.05,.16],[.042,.6],[.030,2.7],[.034,2.76],[0,2.78]],'eisen:#2c3d38',null,null,{seg:18});B.dreh([[.07,2.78],[.13,3.02],[.15,3.06],[.02,3.18],[0,3.2]],'milchglas:#fff2d2',null,null,{seg:18});B.dreh([[.16,3.05],[.10,3.14],[0,3.22]],'schnee:#fff',null,null,{seg:18})})};
// ---------- Büro. o.fenster: Bankfenster bemalt; o.eigen: eigenes Büro (dunkles Holz, grüne Wand)
export const buero=(b,{eigen=false,aussen=false,tuer=true,licht={},moebel=true}={})=>{const B=new W.Bauer(b,eigen?21:3),w=eigen?'wand:#c9b48c':'wand:#dfe3cf',pan=eigen?'holz:#7a4526':'holz:#9a6638';
  W.raum(B,{zimmerdecke:true,b:BB,zh:ZH,zv:ZV,h:RH,wand:w,boden:eigen?'parkett:#a9713f':'parkett:#b58450',hinten:[{x:TX,y:0,w:.92,h:2.1}],sockel:pan,vorn:[FE]});
  // halbhohe Vertäfelung mit Feldern
  const feld=(x0,x1,p,r)=>B.in(p,r,1,()=>{const L=x1-x0,n=Math.max(1,Math.round(L/.52)),f=L/n;B.q(L,.98,.016,pan,[(x0+x1)/2,.08,.008],null,{r:.002,ton:()=>.92});B.q(L,.045,.040,pan,[(x0+x1)/2,1.05,.020],null,{r:.008});for(let i=0;i<n;i++)B.q(f-.13,.72,.012,pan,[x0+(i+.5)*f,.20,.020],null,{r:.008,ton:()=>1.03+.05*((i*7)%3-1)})});
  feld(-BB/2,TX-.57,[0,0,ZH],0);feld(TX+.57,BB/2,[0,0,ZH],0);feld(-(ZV-ZH)/2,(ZV-ZH)/2,[-BB/2,0,(ZV+ZH)/2],[0,PI/2,0]);feld(-(ZV-ZH)/2,(ZV-ZH)/2,[BB/2,0,(ZV+ZH)/2],[0,-PI/2,0]);
  // Flur hinter der Tür: heller Gang
  B.boden(3.4,1.7,'fliesen:#c7b99a',[TX,0,ZH-1.0]);B.fl(3.4,2.6,'wand:#efe2bd',[TX,1.3,ZH-1.75],null);for(const s of [-1,1])B.fl(1.7,2.6,'wand:#e6d9b6',[TX+s*1.5,1.3,ZH-.95],[0,-s*PI/2,0]);
  if(moebel){
  if(!eigen){aktenschrank(B,{pos:[-.62,0,ZH+.32]});aktenschrank(B,{pos:[-1.10,0,ZH+.32],farbe:'#75846f'});blattstapel(B,-1.12,1.32,ZH+.30,46);blattstapel(B,-.66,1.32,ZH+.32,14);
    W.topfpflanze(B,{pos:[-.52,1.32,ZH+.22],art:'gruen',s:.42});garderobe(B,{pos:[1.62,0,ZH+.34]});
    W.regal(B,{pos:[-1.95,0,ZH+.20],b:1.0,h:1.9,t:.32,n:5,holz:'holz:#8a5a34'});W.uhr(B,{pos:[-.20,2.28,ZH+.015],r:.17,rahmen:'holz:#6b4025'});
    for(const [x,y,f,q] of [[2.25,1.75,1,.5]])W.bilderrahmen(B,{pos:[x,y-.25,ZH+.02],b:.46,h:.6,motiv:f,rahmen:'holz:#5d3a22'});
    // zweiter und dritter Schreibtisch an der Seite, mit eigenen Maschinen
    schreibtisch(B,{pos:[-2.05,0,.55],rot:PI/2,l:1.3,t:.7});W.tischlampe(B,{pos:[-2.12,TH,1.02],art:'gelenk',farbe:'#2f5a4d',rot:.6});blattstapel(B,-2.12,TH,.1,34);buerostuhl(B,{pos:[-1.42,0,.62],rot:-PI/2});
    schreibtisch(B,{pos:[2.12,0,.35],rot:-PI/2,l:1.3,t:.7});blattstapel(B,2.15,TH,-.12,60);blattstapel(B,2.15,TH,.75,22);buerostuhl(B,{pos:[1.50,0,.30],rot:PI/2-.3});
    W.papierkorb(B,{pos:[1.25,0,-.55],stoff:'metall:#7a7f84'})}
  else{W.regal(B,{pos:[-1.35,0,ZH+.20],b:1.7,h:2.05,t:.32,n:5,holz:'holz:#6b3d22'});W.topfpflanze(B,{pos:[1.75,0,ZH+.45],art:'monstera',s:1.0});W.uhr(B,{pos:[-.20,2.28,ZH+.015],r:.17,rahmen:'gold:#b9975a'});
    W.teppich?.(B,{pos:[0,.004,.3],b:3.0,t:2.2})}
  for(const x of [-1.3,1.3])for(const z of [-.7,1.5])W.haengelampe(B,{pos:[x,RH,z],l:.45,art:'kugel'});
  // Boden ist nie leer: verlorene Zettel, Bleistift
  for(const [x,z,r] of [[-.95,.2,.4],[1.15,1.35,1.1],[-.75,-1.25,2.2],[.95,-1.3,.2]])B.q(.21,.0012,.297,'karton:#f6efde',[x,.002,z],r,{r:0});B.stab([.8,.006,1.1],[.93,.006,1.05],.004,'seide:#d9a22e')}
  // Fenster: Rahmen und Scheibe
  {const F=FE,m=aussen?'lack:#2f5a4d':'seide:#eee7d6';for(const s of [-1,1])B.q(.07,F.h+.14,.12,m,[F.x+s*(F.w/2+.035),F.y-.07,ZV],null,{r:.008});B.q(F.w+.14,.07,.12,m,[F.x,F.y+F.h,ZV],null,{r:.008});B.q(F.w+.14,.07,.16,m,[F.x,F.y-.07,ZV],null,{r:.008});B.q(F.w+.10,.035,.24,'holz:#8a5a34',[F.x,F.y-.005,ZV-.13],null,{r:.008})}
  strasse(B,ZV);const g=B.ende();b.s.add(g);
  const o={};if(tuer)o.tuer=D.glastuer(b,{pos:[TX,0,ZH],holz:eigen?'holz:#6f3f22':'holz:#8a5530',licht:eigen?'#f0e3c0':'#e4ead9',hell:.95});
  b.umgebung('wohnung');b.hintergrund('#cfe0ec');b.cam.near=.04;b.cam.updateProjectionMatrix();
  b.licht({sonne:[-2.4,2.9,3.9],farbe:'#ffe3bb',staerke:3.5,umgebung:.62,weite:2.4,ziel:[0,.9,.1],weich:4,kante:.32,kantenfarbe:'#ffeccf',...licht});
  b.look('klar',{farbtreu:.7,bloom:.3});return o};
// Schreibtisch mit Telefon, Lampe, Stiften. frei: was weggelassen wird
export const tischDeko=(b,{telefon=true,lampe=true,eigen=false}={})=>{const B=new W.Bauer(b,12);schreibtisch(B,{pos:[0,0,.52],holz:eigen?'holz:#5f3620':'holz:#7a4a2a',platte:eigen?'holz:#8a5230':'holz:#a06a3c',unterlage:eigen?'#6b2a24':'#2f5a4d'});buerostuhl(B,{pos:[0,0,-.03]});if(telefon)D.telefon(B,{pos:[-.60,TH,.66],rot:-.35});
  if(lampe)W.tischlampe(B,{pos:[.66,TH,.74],art:'gelenk',farbe:'#b8391f',rot:2.6});
  B.in([-.46,TH,.80],null,1,()=>{B.dreh([[0,0],[.034,0],[.036,.004],[.036,.088],[.032,.090],[.031,.006]],'porzellan:#d9c79a',null,null,{seg:26});for(let i=0;i<5;i++){const a=i*1.3;B.stab([cos(a)*.012,.010,sin(a)*.012],[cos(a)*.030,.150+.012*(i%3),sin(a)*.030],.0036,'seide:'+['#d9a22e','#b8391f','#2f5a7a','#d9a22e','#3a3a3e'][i],{seg:8})}});
  const g=B.ende();b.s.add(g);return g};
// ---------- Küche der 50er am Abend. Tischmitte z=.52 wie im Büro
export const kueche=(b,{abend=true,licht={},stuehle=[[-.58,-.45,-.3],[.97,.35,-PI/2-.3+PI]]}={})=>{const B=new W.Bauer(b,31),zh=-1.75,bw=4.4,mint='email:#9fc4b4',creme='email:#efe4c8';
  W.raum(B,{zimmerdecke:true,b:bw,zh,zv:3.2,h:2.6,wand:'wand:#ecd9ae',boden:'fliesen:#c9a27e',hinten:[{x:.15,y:1.08,w:1.25,h:1.1}],sockel:'holz:#8a5a34'});
  // Fliesenspiegel
  B.fl(bw,.55,'metro:#f3ead2',[0,1.17,zh+.004],null,{ton:()=>1});
  B.in([.15,1.08,zh],null,1,()=>{W.fenster(B,{w:1.25,h:1.1,aussicht:null,kreuz:true,rahmen:'seide:#efe6d0'});W.vorhang(B,{pos:[0,.80,.05],b:1.36,h:.30,stoff:'stoff:#c8483a',tiefe:.03,stange:'gold:#b9975a'});for(const s of [-1,1])W.vorhang(B,{pos:[s*.56,.10,.055],b:.24,h:.96,stoff:'stoff:#f3e6c8',tiefe:.03,stange:false,saat:s+3});W.topfpflanze(B,{pos:[-.36,.0,.06],art:'gruen',s:.38})});W.aussicht(B,3.4,2.6,abend?'nacht':'garten',[.15,1.7,zh-.9],null,abend?.75:1.05);
  // Unterschränke, Spüle, Herd, Kühlschrank mit runden Kanten
  for(const [x,w] of [[-.95,.62],[-.31,.62],[.33,.62]]){B.q(w-.01,.80,.52,mint,[x,.08,zh+.28],null,{r:.012});for(const s of [-1,1]){B.q(w/2-.03,.58,.016,mint,[x+s*(w/4-.004),.12,zh+.545],null,{r:.010,ton:()=>1.06});B.q(.012,.09,.018,'chrom:#d3d6da',[x+s*.03,.52,zh+.562],null,{r:.004})}B.q(w-.05,.10,.016,mint,[x,.75,zh+.545],null,{r:.008,ton:()=>1.06})}B.q(1.94,.035,.58,'holz:#b98450',[-.31,.88,zh+.30],null,{r:.008});
  B.in([-.31,.915,zh+.30],null,1,()=>{B.q(.46,.006,.36,'porzellan:#f4f1e8',[0,.0,0],null,{r:.003});B.q(.38,.003,.28,'metall:#9aa0a5',[0,.006,0]);B.rohr([[0,0,-.20],[0,.20,-.20],[0,.25,-.14],[0,.22,-.07]],.010,'chrom:#d3d6da',{seg:20})});
  B.in([-1.62,0,zh+.33],null,1,()=>{B.kontakt(.75,.75);B.q(.64,.88,.60,creme,[0,.02,0],null,{r:.03});B.q(.50,.36,.02,creme,[0,.20,.30],null,{r:.02,ton:()=>1.05});B.stab([-.20,.60,.335],[.20,.60,.335],.010,'chrom:#d3d6da');for(let i=0;i<4;i++)B.zyl(.020,.024,'plast:#2a2523',[-.21+i*.14,.75,.30],[PI/2,0,0],{seg:18});for(const x of [-.15,.15])for(const z of [-.12,.12]){B.zyl(.085,.008,'eisen:#2a2a2c',[x,.90,z],null,{seg:26})}B.dreh([[0,0],[.09,0],[.10,.02],[.10,.10],[.085,.12],[.03,.13],[.012,.15],[0,.155]],'email:#c8483a',[-.15,.91,.12],null,{seg:28});B.rohr([[-.05,1.0,.12],[.0,1.04,.12],[.02,1.05,.12]],.010,'email:#c8483a',{seg:8})});
  B.in([1.45,0,zh+.36],null,1,()=>{B.kontakt(.85,.8);B.polster(.70,1.58,.62,creme,[0,.05,0],null,{r:.11,n:9,bauch:.02});B.polster(.66,1.08,.05,creme,[0,.50,.31],null,{r:.022,n:7,bauch:.02});B.polster(.66,.38,.05,creme,[0,.09,.31],null,{r:.022,n:7,bauch:.02});B.rohr([[-.26,.86,.33],[-.27,.90,.375],[-.27,1.10,.375],[-.26,1.14,.33]],.012,'chrom:#d3d6da',{seg:18});blattstapel(B,.05,1.63,0,8)});
  // Regalbrett mit Dosen und Geschirr
  B.q(.95,.026,.20,'holz:#8a5a34',[-1.35,1.62,zh+.11]);for(let i=0;i<6;i++){const x=-1.74+i*.155,c=['#c8483a','#efe4c8','#3f7f78','#d9a22e','#efe4c8','#7a9a6a'][i];if(i%2)B.zyl(.045,.12+.03*(i%3),'email:'+c,[x,1.646,zh+.11],null,{seg:24});else B.dreh([[0,0],[.028,0],[.046,.05],[.044,.08],[.038,.082],[.036,.01]],'porzellan:'+c,[x,1.646,zh+.11],null,{seg:24,glatt:true})}
  W.bilderrahmen(B,{pos:[bw/2-.02,1.35,.2],rot:-PI/2,b:.4,h:.5,motiv:2,rahmen:'holz:#6b4025'});W.kommode(B,{pos:[-bw/2+.27,0,.9],rot:PI/2,b:1.0,h:.85,t:.42,holz:'holz:#8a5a34'});blattstapel(B,-bw/2+.27,.85,.75,20);
  // Küchentisch mit Wachstuch
  B.in([0,0,.52],null,1,()=>{const l=1.5,t=.82,h=TH;B.kontakt(1.7,1.1);for(const s of [-1,1])for(const z of [-1,1])B.stab([s*(l/2-.07),0,z*(t/2-.07)],[s*(l/2-.05),h-.03,z*(t/2-.05)],.022,'holz:#8a5a34',{oben:.030});B.q(l-.10,.08,t-.10,'holz:#8a5a34',[0,h-.115,0]);B.q(l,.030,t,'holz:#a06a3c',[0,h-.0325,0],null,{r:.008});
    const tx=(g,w,H)=>{g.fillStyle='#f4ecd8';g.fillRect(0,0,w,H);const n=26,c=w/n;for(let i=0;i<n;i++){g.fillStyle='rgba(196,72,58,.55)';if(i%2){g.fillRect(i*c,0,c,H);g.fillRect(0,i*c,w,c)}}for(let i=0;i<90;i++){g.fillStyle=`rgba(140,110,80,${.03+.05*zufall(i,3)})`;g.beginPath();g.arc(zufall(i,1)*w,zufall(i,2)*H,3+14*zufall(i,4),0,7);g.fill()}};B.tafel(l+.004,t+.004,'b51-tuch',tx,[0,h-.0012,0],[-PI/2,0,0],{px:1024,rau:.42})});
  for(const [x,z,r] of stuehle)W.stuhl(B,{pos:[x,0,z],rot:r,holz:'holz:#8a5a34'});
  b.s.add(B.ende());b.umgebung(abend?'nacht':'wohnung');b.hintergrund(abend?'#141b2e':'#cfe0ec');b.cam.near=.04;b.cam.updateProjectionMatrix();
  if(abend){b.licht({sonne:[-1.3,2.0,2.5],farbe:'#ffdcb0',staerke:2.7,umgebung:.95,weite:1.9,ziel:[0,.8,.3],weich:9,kante:.35,kantenfarbe:'#b8ccff',...licht})}else b.licht({sonne:[-2.2,2.8,2.9],farbe:'#ffe6c2',staerke:3.4,umgebung:.62,weite:1.9,ziel:[0,.8,.3],weich:4,kante:.35,...licht});
  b.look('klar',{farbtreu:.7,bloom:.35});return{}};
// Hängelampe über dem Küchentisch
export const kuechenlampe=(b,p=[0,1.62,.62],an=true)=>{const B=new W.Bauer(b,6);W.haengelampe(B,{pos:[p[0],2.6,p[2]],l:2.6-p[1]-.2,farbe:'email:#c8483a'});b.s.add(B.ende());return p};
