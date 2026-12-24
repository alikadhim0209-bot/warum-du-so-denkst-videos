// Weitere Schauplätze
import {T,V,W,zufall,sin,cos,PI,lerp,clamp,max,min} from './lib.js';
const std=(b,o)=>{b.licht(o);if(o.hdri)b.umgebung(o.hdri,{staerke:o.umgebung})};
// ---- Party: fremde Wohnung, voller Leute
const partyRaum=W.ort((B,o,b)=>{const zh=-3,w=6.4,h=2.85;W.raum(B,{b:w,zh,zv:4,h,wand:'wand:#7a3f45',boden:'dielen:#8a5f3a',hinten:[{x:1.7,y:.6,w:1.5,h:1.65}],stuck:true});
 B.in([1.7,.6,zh],null,1,()=>{W.fenster(B,{w:1.5,h:1.65,aussicht:'nacht',hell:.8});for(const s of [-1,1])W.vorhang(B,{pos:[s*1.0,-.55,.11],b:.44,h:2.4,stoff:'stoff:#d9c7a3',saat:s+2,stange:false});B.stab([-1.3,1.88,.11],[1.3,1.88,.11],.012,'gold:#b9975a')});
 W.kommode(B,{pos:[-1.5,0,zh+.26],b:2.0,h:.92,t:.5,holz:'holz:#5c3820'});B.in([-1.5,.92,zh+.26],null,1,()=>{for(let i=0;i<4;i++)W.flasche(B,{pos:[-.75+i*.13,0,-.08+.05*(i%2)],farbe:['#24442c','#3a2416','#24442c','#6a4a1a'][i],h:.31});W.schuessel?.(B,{pos:[.1,0,.02]});for(let i=0;i<5;i++)W.glas(B,{pos:[.45+i*.1,0,.06*(i%2)]});W.kerze(B,{pos:[-.12,0,-.1],h:.12})});
 W.regal(B,{pos:[-w/2+.17,0,-.6],rot:PI/2,b:1.5,h:2.1,n:5,t:.3,holz:'holz:#6e4527'});W.sofa(B,{pos:[w/2-.55,0,-.9],rot:-PI/2,l:2.1,stoff:'stoff:#3d5a5e'});W.topfpflanze(B,{pos:[.55,0,zh+.4],s:1.25});W.stehlampe(B,{pos:[2.85,0,-2.6],h:1.6});W.teppich(B,{pos:[0,0,-.4],b:3,l:2.1,farbe:'#3b3f55',farbe2:'#c9a46a',farbe3:'#7a3f45'});
 for(let r=0;r<2;r++){const z=-2.2+r*2.2,pk=[];for(let i=0;i<=30;i++){const x=-3.1+i*6.2/30,u=((i/10)%1);pk.push([x,2.58-.22*4*u*(1-u),z])}B.rohr(pk,.004,'matt:#2a2420',{seg:60,rund:5});for(let i=1;i<30;i++)B.kug(.021,'leucht:'+['#ffd58a','#ffb36b','#ffe7b8'][i%3],[pk[i][0],pk[i][1]-.035,z],{seg:8})}
 // Luftballons
 for(let i=0;i<7;i++){const x=-2.9+.35*zufall(i,1)+(i>3?5.1:0),y=2.15+.35*zufall(i,2),z=-2.5+.6*zufall(i,3);B.kug(.14,'lack:'+['#d9a63a','#e6dcc4','#c9553f','#d9a63a'][i%4],[x,y,z],{s:[1,1.18,1],seg:18});B.stab([x,y-.16,z],[x+.03,y-.8,z],.0015,'matt:#eee')}
 return{plaetze:{}}},{});
export function party(b){partyRaum(b,{licht:false});std(b,{sonne:[2.2,3.4,4],farbe:'#ffd2a0',staerke:1.7,umgebung:.42,weite:4,ziel:[0,.9,-.6],weich:9,kante:.2,hdri:'wohnung'});b.punkt([2.85,1.45,-2.3],'#ffb870',5,5);b.punkt([-1.4,2.1,-1.2],'#ffb8a0',3.2,5);b.punkt([0,2.3,1.4],'#ffcf9a',3,6);b.aufheller(.45,'#ffe0c4')}
// ---- Versuchsraum: Tisch, Stuhl, Uhr, Knopf
export const LAB={tisch:.75,knopf:[-.17,.795,-.94]};
const versuch=W.ort((B,o,b)=>{const zh=-2.6,w=4.6,h=2.8;W.raum(B,{b:w,zh,zv:4,h,wand:'wand:#c4cdcf',boden:'zement:#cdd2d2',hinten:[{x:1.55,y:0,w:.92,h:2.04}],sockel:'seide:#8fa0a6'});W.zimmertuer(B,{pos:[1.55,0,zh],w:.9});
 W.tisch(B,{pos:[0,0,-.92],l:1.35,t:.75,h:.75,art:'modern',platte:'seide:#e9ebea'});W.stuhl(B,{pos:[0,0,-1.58],holz:'holz:#b98a55',sitz:.45});W.heizkoerper(B,{pos:[-1.4,0,zh],w:1.1,h:.5});
 B.in([-.17,.75,-.94],null,1,()=>{B.q(.15,.03,.12,'plast:#2b2f33',null,null,{r:.008});B.zyl(.036,.008,'metall:#b9bdc2',[0,.028,0],null,{seg:30})});
 for(const x of [-1,1]){B.q(1.3,.04,.2,'leucht:#f4fbff',[x,h-.06,-.6]);}
 return{}},{});
export function labor(b){versuch(b,{licht:false});const uhr=W.uhr(b,{pos:[0,1.98,-2.58],r:.2,zeit:15.2,tempo:1});const cap=new T.Mesh(new T.CylinderGeometry(.027,.029,.022,36),new T.MeshPhysicalMaterial({color:'#c81e1a',roughness:.25,clearcoat:.8}));cap.castShadow=true;b.s.add(cap);cap.position.set(-.17,.795,-.94);
 std(b,{sonne:[-2.2,4.2,3.4],farbe:'#f3f8ff',staerke:2.0,umgebung:.62,weite:3.6,ziel:[0,.8,-1],weich:8,kante:.2,hdri:'labor'});b.punkt([0,2.6,-.4],'#eef6ff',4,6);b.aufheller(.4,'#eef4ff');return{uhr,cap}}
// ---- Kinderzimmer
const kindRaum=W.ort((B,o,b)=>{const zh=-2.3,w=4.4,h=2.65,tq={x:1.35,y:0,w:.92,h:2.04};W.raum(B,{b:w,zh,zv:3.6,h,wand:'wand:#e3d9bf',boden:'dielen:#c99a66',hinten:[tq],links:[{x:.3,y:.75,w:1.4,h:1.45}]});B.in([-w/2,.75,.35],[0,PI/2,0],1,()=>{W.fenster(B,{w:1.4,h:1.45,aussicht:'garten',hell:1.1});for(const s of [-1,1])W.vorhang(B,{pos:[s*.95,-.7,.11],b:.44,h:2.35,stoff:'stoff:#e0a13a',saat:s+2,stange:false});B.stab([-1.2,1.68,.11],[1.2,1.68,.11],.012,'holz:#8a5a34')});
 W.bett(B,{pos:[-1.35,0,zh+1.05],b:.95,l:1.9,decke:'stoff:#5f86a8',zier:'stoff:#e0a13a',holz:'holz:#c79a62'});W.teppich(B,{pos:[.35,0,.0],b:2.0,l:1.7,rund:true,farbe:'#6f9aa3',farbe2:'#f0e4c8'});W.regal(B,{pos:[w/2-.17,0,-.4],rot:-PI/2,b:1.2,h:1.5,n:4,t:.3,holz:'holz:#c79a62',saat:4});
 W.bilderrahmen(B,{pos:[-.15,1.5,zh+.012],b:.42,h:.5,motiv:3,rahmen:'holz:#c79a62'});W.bilderrahmen(B,{pos:[.4,1.45,zh+.012],b:.34,h:.42,motiv:1,rahmen:'holz:#c79a62'});
 // Flur hinter der Tür
 B.fl(2.4,2.6,'wand:#efe2c8',[1.35,1.3,zh-1.5]);B.boden(2.4,1.6,'dielen:#b98a55',[1.35,0,zh-.85]);for(const s of [-1,1])B.fl(1.6,2.6,'wand:#efe2c8',[1.35+s*1.1,1.3,zh-.8],[0,-s*PI/2,0]);
 return{}},{});
export function kinder(b){kindRaum(b,{licht:false});const tuer=W.zimmertuer(b,{pos:[1.35,0,-2.3],w:.9});
 std(b,{sonne:[-4,3.4,1.8],farbe:'#ffe6bd',staerke:3.3,umgebung:.75,weite:3.6,ziel:[0,.6,-.4],weich:7,kante:.15,hdri:'wohnung'});b.aufheller(.45);const flur=b.punkt([1.35,2.1,-3.1],'#ffe2b0',5,4);
 const farb=['#c9553f','#d9a63a','#3f7fa0','#5f9a5a','#e6dcc4'];const kl=[];for(let i=0;i<14;i++){kl.push(b.quader(.1,.1,.1,farb[i%5],[0,0,0],[0,0,0],{r:.008}))}
 return{tuer,kl,flur}}
// ---- Zugabteil
const wagen=W.ort((B,o,b)=>{const zh=-1.05,w=2.9,h=2.3,q={x:0,y:.82,w:1.55,h:.98};W.raum(B,{b:w,zh,zv:3.2,h,wand:'plast:#8fa3a8',boden:'teppich:#4b5562',hinten:[q],sockel:null});
 B.in([0,.82,zh],null,1,()=>{for(const s of [-1,1]){B.q(.05,1.02,.05,'plast:#3a4048',[s*.79,-.02,.0],null,{r:.015})}for(const y of [-.04,.97])B.q(1.63,.05,.05,'plast:#3a4048',[0,y,0],null,{r:.015});B.fl(1.55,.98,'scheibe:#eaf5fa',[0,.49,-.04])});
 for(const s of [-1,1])W.flugsitz(B,{pos:[s*.98,0,-.42],rot:-s*PI/2,n:2,farbe:'#35586e',farbe2:'#e6e2d6'});
 B.in([0,0,zh],null,1,()=>{B.q(.5,.03,.36,'holz:#b98a55',[0,.66,.2],null,{r:.01});B.stab([0,0,.3],[0,.66,.2],.016,'metall:#8a9097')});
 for(const s of [-1,1])B.q(.34,.03,2.6,'metall:#a9aeb3',[s*1.24,1.86,.2],null,{r:.01});W.koffer?.(B,{pos:[-1.22,1.89,-.1],s:.62,rot:PI/2});
 B.q(.12,.03,2.8,'leucht:#fff3dc',[0,h-.04,.6]);
 return{}},{});
export function zug(b){wagen(b,{licht:false});const c=document.createElement('canvas');c.width=4096;c.height=512;const g=c.getContext('2d');let l=g.createLinearGradient(0,0,0,512);l.addColorStop(0,'#a9c3d6');l.addColorStop(.6,'#f0dcc0');g.fillStyle=l;g.fillRect(0,0,4096,512);g.filter='blur(4px)';for(let k=0;k<3;k++)for(let i=0;i<34;i++){const x=(i+zufall(i,k)*.6)*122,bb=50+90*zufall(i,k+4),hh=[250,190,120][k]*(.4+.9*zufall(i,k+9));g.fillStyle=['#a3adb8','#7f8a97','#5d6672'][k];g.fillRect(x,430-hh,bb,hh+90);if(k){g.fillStyle='rgba(255,226,160,.75)';for(let r=0;r<hh/22;r++)for(let q=0;q<bb/16-1;q++)if(zufall(i*50+r*7+q,k)>.55)g.fillRect(x+7+q*16,436-hh+r*22,8,11)}}g.filter='none';g.fillStyle='#6a6f72';g.fillRect(0,470,4096,42);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping;tx.repeat.set(.32,1);const m=new T.Mesh(new T.PlaneGeometry(7,2.7),new T.MeshBasicMaterial({map:tx,toneMapped:false}));m.position.set(0,1.45,-3.2);b.s.add(m);
 std(b,{sonne:[.6,2.4,3.6],farbe:'#fff0dc',staerke:1.15,umgebung:.42,weite:2.6,ziel:[0,.9,-.4],weich:9,kante:.3,hdri:'wohnung'});b.punkt([0,2.05,.5],'#fff0d8',3,4);b.punkt([0,1.4,-.75],'#ffe2c0',1.6,3);b.aufheller(.4);return{fahre:t=>{tx.offset.x=(t*.06)%1}}}
// ---- Winterstraße
export function strasse(b){W.strasseStadt(b,{zeit:'nacht',autos:true,laub:false,licht:false});b.licht({sonne:[-2.4,5,4.5],farbe:'#a9c0ff',staerke:1.3,umgebung:.4,weite:6,ziel:[0,1,-1],weich:8,kante:.5,kantenfarbe:'#ffcf9a'});b.umgebung('nacht',{staerke:.55});b.punkt([1.2,3.2,1.6],'#ffc98a',9,8);b.punkt([-1.4,2.6,-2.4],'#ffd29a',8,8);b.aufheller(.5,'#ffe2c8');b.schneefall({staerke:1,weite:5});b.s.traverse(o=>{if(!o.isMesh)return;const n=o.material.name||'';if(/karte@laub|karte@fein|halm/.test(n)||(o.name==='stoff'))o.visible=false;if(/gehweg|asphalt/.test(n))o.material.color.setRGB(1.75,1.85,2.05)})}
// ---- Büro der Forscherin
export function buero(b){W.buero(b,{});b.aufheller(.4)}
// ---- Praxis
export function praxis(b){W.wohnzimmer(b,{wand:'#d8cdbd',nacht:false,sofa:'#8a6a52',teppich:'#6f8f84',vorhang:'#efe6d6'});b.aufheller(.4)}
