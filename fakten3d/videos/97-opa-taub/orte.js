// Orte des Films 97: Wohnküche, Praxisflur, Hörpraxis
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';import {gr,bau,netz,ph,KAN} from './dinge.js';
const {sin,cos,abs,PI,max}=Math;
// Wohnküche: runder Tisch in der Mitte, Sessel rechts vorn, Spüle links hinten, Tür rechts hinten
export const TI=[0,0],TH=.74,SE=[1.02,.72],BT=[1.72,.98],TUE=1.72,ZH=-2.75;
const GRUEN='seide:#6f9f83',HO='holz:#b9824c',HELL='holz:#d8ad74';
export function kueche(b,o={}){const O={},off=!!o.oben,s=o.licht||[.55,1,.75],zi=o.ziel||[.4,.8,.2];
  O.g=bau(b,null,B=>{W.raum(B,{b:5.4,zh:ZH,zv:3.4,h:2.7,wand:'wand:#f5e2c4',boden:'dielen:#c08a55',sockel:'seide:#fbf5e8',decke:off?false:undefined,links:[{x:-.1,y:.95,w:1.35,h:1.25}],hinten:[{x:TUE,y:0,w:.92,h:2.06}],vorn:[]});
    // Vertäfelung hinten und rechts
    for(const [x0,x1] of [[-2.7,TUE-.52],[TUE+.52,2.7]]){const n=Math.max(1,Math.round((x1-x0)/.16)),w=(x1-x0)/n;for(let i=0;i<n;i++)B.q(w-.006,1.02,.018,'seide:#8fb8a0',[x0+(i+.5)*w,.08,ZH+.010],null,{r:.004});B.q(x1-x0,.045,.045,'seide:#fbf5e8',[(x0+x1)/2,1.10,ZH+.022],null,{r:.008})}
    B.in([2.7,0,.3],[0,-PI/2,0],1,()=>{for(let i=0;i<38;i++)B.q(.154,1.02,.018,'seide:#8fb8a0',[-3.0+(i+.5)*.16,.08,.010],null,{r:.004});B.q(6.1,.045,.045,'seide:#fbf5e8',[0,1.10,.022],null,{r:.008})});
    // Fenster links mit Vorhängen
    B.in([-2.7,.95,.225],[0,PI/2,0],1,()=>{W.fenster(B,{w:1.35,h:1.25,aussicht:'garten',hell:1.1});for(const q of [-1,1])W.vorhang(B,{pos:[q*.86,-.55,.10],b:.42,h:1.95,stoff:'stoff:#e9785c',saat:q+3,stange:false});B.stab([-1.2,1.42,.10],[1.2,1.42,.10],.012,'gold:#b9975a')});
    // Zeile an der Rückwand links: Spüle, Herd
    const z=ZH+.30;for(let i=0;i<3;i++){const x=-2.40+i*.60;if(i===2){B.q(.598,.86,.58,'email:#f2ede0',[x,.02,z],null,{r:.012});B.q(.48,.36,.02,'glatt:#17191c',[x,.20,z+.295],null,{r:.01});B.stab([x-.2,.62,z+.33],[x+.2,.62,z+.33],.009,'chrom:#d3d6d9');for(let k=0;k<4;k++)B.zyl(.018,.022,'plast:#c8322c',[x-.17+k*.113,.75,z+.29],[PI/2,0,0],{seg:16});for(const [a,c] of [[-.14,.13],[.14,.13],[-.14,-.13],[.14,-.13]])B.geo(new T.TorusGeometry(.082,.004,5,26),'glatt:#33363a',[x+a,.905,z+c],[PI/2,0,0]);continue}
      B.q(.592,.76,.55,GRUEN,[x,.10,z-.01],null,{r:.006});B.q(.44,.60,.012,GRUEN,[x,.17,z+.272],null,{r:.004,ton:()=>.86});B.q(.12,.014,.022,'gold:#c8a562',[x,.80,z+.285],null,{r:.005})}
    B.q(1.24,.04,.62,HELL,[-2.10,.86,z],null,{r:.008});B.q(.58,.02,.58,'glatt:#202327',[-1.20,.88,z],null,{r:.005});B.q(.50,.014,.40,'metall:#c9ccd0',[-2.32,.888,z+.02],null,{r:.005});B.q(.42,.015,.32,'metall:#6d7278',[-2.32,.8885,z+.03],null,{r:.005});B.rohr([[-2.32,.89,z-.20],[-2.32,1.16,z-.20],[-2.32,1.24,z-.10],[-2.32,1.13,z-.02]],.012,'chrom:#d3d6d9',{seg:20});
    for(const [W2,x] of [[1.8,-1.80]])for(let r=0;r<4;r++)for(let i=0;i<12;i++)B.q(.144,.092,.010,(i*3+r*5)%7===0?'porzellan:#e9785c':(i+r*2)%5===0?'porzellan:#6fb0b0':'porzellan:#fbf6ea',[x-W2/2+.075+i*.150,1.155+r*.098,ZH+.012],null,{r:.004});
    W.topfKueche(B,{pos:[-1.34,.90,z-.12],r:.10});W.wasserkocher(B,{pos:[-1.86,.90,z-.10],rot:.6,s:.9});W.brett(B,{pos:[-1.86,.90,z+.14],rot:.1,s:.7});W.brot(B,{pos:[-1.86,.922,z+.14],rot:.4,s:.6});
    // Bord mit Dosen, Kelle und Knoblauch
    B.q(1.55,.028,.20,HO,[-1.82,1.78,ZH+.11],null,{r:.006});for(const q of [-2.5,-1.15])B.form([[0,0],[.16,0],[0,-.16]],.022,HO,[q,1.775,ZH+.02],[0,-PI/2,0]);['#e8543c','#f2b51d','#3f9fb8','#f6efe0','#6f9f83'].forEach((f,i)=>{B.dreh([[0,0],[.052,0],[.055,.006],[.055,.12-.02*(i%2)],[.05,.128-.02*(i%2)],[0,.128-.02*(i%2)]],'email:'+f,[-2.42+i*.20,1.808,ZH+.11],null,{seg:26});B.kug(.011,'gold:#c8a562',[-2.42+i*.20,1.945-.02*(i%2),ZH+.11],{seg:12})});B.in([-1.28,1.808,ZH+.11],null,1,()=>W.vase(B,{h:.18,farbe:'#d98f5a',blumen:['#f0b23a','#e8415a']}));
    for(let i=0;i<4;i++){const x=-2.3+i*.22;B.stab([x,1.755,ZH+.13],[x,1.57,ZH+.13],.0055,i%2?HO:'chrom:#d3d6d9');i%2?B.q(.05,.08,.006,HO,[x,1.49,ZH+.13],null,{r:.003}):B.kug(.033,'chrom:#d3d6d9',[x,1.55,ZH+.13],{seg:16,s:[1,1,.45]})}
    // Geschirrschrank: offen und leer
    B.in([-.18,0,ZH+.02],null,1,()=>{const w=1.18,t=.36,m='seide:#e9785c',i2='seide:#fbe9cf';B.kontakt(1.4,.7,[0,0,.2]);B.q(w,.86,t+.06,m,[0,.04,t/2+.03],null,{r:.008});for(const q of [-1,1]){B.q(w/2-.05,.66,.012,m,[q*(w/4-.004),.13,t+.066],null,{r:.004,ton:()=>.9});B.kug(.014,'gold:#c8a562',[q*.05,.50,t+.085],{seg:14})}B.q(w+.05,.035,t+.10,HELL,[0,.90,t/2+.04],null,{r:.008});
      B.q(w,1.10,.016,i2,[0,.935,.010]);for(const q of [-1,1])B.q(.026,1.10,t-.06,m,[q*(w/2-.013),.935,(t-.06)/2],null,{r:.004});for(let k=0;k<4;k++)B.q(w-.05,.022,t-.08,i2,[0,.94+k*.355,(t-.08)/2+.01],null,{r:.004});B.q(w+.08,.07,t+.0,m,[0,2.03,(t)/2],null,{r:.012});
      for(const q of [-1,1])B.in([q*(w/2-.005),.96,t-.055],[0,q*1.95,0],1,()=>{const d=-q*(w/4);for(const a of [-1,1])B.q(.045,1.03,.02,m,[d+a*(w/4-.025),0,0],null,{r:.005});for(const y of [0,.985])B.q(w/2-.01,.045,.02,m,[d,y,0],null,{r:.005});B.q(w/2-.09,.94,.004,'seide:#f7c9a4',[d,.045,0])});
      for(let k=0;k<3;k++)for(let j=0;j<5;j++)B.rohr([[-.4+j*.2,1.29+k*.355-.02,.26],[-.4+j*.2,1.255+k*.355-.02,.27],[-.385+j*.2,1.25+k*.355-.02,.25]],.003,'gold:#c8a562',{seg:8});});
    // Tür in den Flur
    B.in([TUE,0,ZH],null,1,()=>{for(const q of [-1,1])B.q(.09,2.10,.06,'seide:#fbf5e8',[q*.50,0,.01],null,{r:.008});B.q(1.09,.10,.06,'seide:#fbf5e8',[0,2.06,.01],null,{r:.008});B.q(1.7,2.7,.03,'wand:#8fb7bd',[0,0,-1.25]);for(const q of [-1,1])B.q(.03,2.7,1.24,'wand:#a5c8cb',[q*.84,0,-.63]);B.boden(1.7,1.3,'dielen:#a9743f',[0,.001,-.62]);W.bilderrahmen(B,{pos:[.1,1.5,-1.22],b:.4,h:.5,motiv:2});B.q(1.2,.05,.03,HO,[0,1.75,-1.22]);B.polster(.34,.62,.14,'stoff:#d9a03a',[-.42,1.12,-1.12],null,{r:.06})});
    // Teppiche
    W.teppich(B,{pos:[0,0,.05],b:2.5,l:2.3,farbe:'#c2543f',farbe2:'#f0dcb4',farbe3:'#2f6f73'});
    // rechts: Kommode mit Radio, Bilder
    B.in([2.7,0,-1.05],[0,-PI/2,0],1,()=>{W.kommode(B,{pos:[0,0,.25],b:1.15,h:.84,t:.42,reihen:3,spalten:2,holz:HO});W.radio(B,{pos:[-.22,.84,.26],rot:.15,s:1.05});W.tischlampe(B,{pos:[.36,.84,.24],s:.85});W.bilderrahmen(B,{pos:[-.28,1.52,.02],b:.42,h:.52,motiv:1,rahmen:'holz:#b98a55'});W.bilderrahmen(B,{pos:[.28,1.60,.02],b:.32,h:.36,motiv:3,rahmen:'gold:#c0a060'})});
    B.in([2.7,0,1.55],[0,-PI/2,0],1,()=>{W.bilderrahmen(B,{pos:[0,1.55,.02],b:.55,h:.42,motiv:2,rahmen:'seide:#f2efe8'})});
    W.uhr(B,{pos:[.72,2.12,ZH+.02],r:.15,rahmen:'lack:#e8543c'});
    for(const [x,zz,r] of [[-.52,-1.02,.35],...(o.stuhlR===false?[]:[[.56,-1.02,-.35]])])W.stuhl(B,{pos:[x,0,zz],rot:r,holz:HO,polster:'stoff:#3f8a8f'});
    B.in([2.30,0,1.25],null,1,()=>{});
  },5);
  if(!off){}
  O.tisch=bau(b,null,B=>{B.kontakt(1.2,1.2);const K=Array.from({length:72},(_,i)=>[cos(i/72*PI*2)*.525,sin(i/72*PI*2)*.525]);B.form(K,.026,HELL,[0,TH-.030,0],[-PI/2,0,0],{fase:.004});B.dreh([[.50,0],[.508,.012],[.505,.050],[.49,.052]],HO,[0,TH-.082,0],null,{seg:56});B.dreh([[.03,.1],[.045,.16],[.035,.3],[.05,.5],[.04,TH-.1],[.09,TH-.04]],HO,[0,0,0],null,{glatt:4});for(let i=0;i<3;i++){const a=i/3*PI*2+.4;B.rohr([[cos(a)*.03,.2,sin(a)*.03],[cos(a)*.21,.13,sin(a)*.21],[cos(a)*.36,.018,sin(a)*.36]],u=>.03-.012*u,HO)}},3);
  O.sessel=W.sessel(b,{pos:[SE[0],0,SE[1]],stoff:'stoff:#3d7f86',kissen:[]});
  O.bt=bau(b,null,B=>{B.kontakt(.5,.5);B.dreh([[0,0],[.20,0],[.215,.010],[.215,.022],[.205,.030],[0,.030]],HO,[0,.50,0],null,{seg:44});B.dreh([[.03,.05],[.036,.14],[.024,.28],[.034,.42],[.05,.50]],HO,[0,0,0],null,{glatt:4,seg:20});for(let i=0;i<3;i++){const a=i*2.094+.5;B.rohr([[cos(a)*.02,.12,sin(a)*.02],[cos(a)*.11,.08,sin(a)*.11],[cos(a)*.17,.012,sin(a)*.17]],.012,HO)}},3);O.bt.position.set(BT[0],0,BT[1]);O.bth=.53;
  O.pflanze=W.topfpflanze(b,{pos:[2.25,0,-2.15],s:1.15});O.pflanze2=W.topfpflanze(b,{pos:[-2.32,0,1.75],art:'strauch',s:1.05});
  O.lampe=gr(b);O.lampe.position.set(0,2.7,-.02);if(!off)W.haengelampe(b,{eltern:O.lampe,l:.62,farbe:'lack:#e8a21c',art:'glocke'});
  b.licht({sonne:[zi[0]+s[0]*3.6,zi[1]+s[1]*4.0,zi[2]+s[2]*3.6],farbe:'#ffe9c8',staerke:o.staerke??2.7,umgebung:o.umgebung??.62,weite:o.weite??2.4,ziel:zi,weich:5,hdri:'wohnung'});b.aufheller(o.fuell??.62,'#fff0da');b.punkt([-2.2,1.9,.3],'#dcecff',o.fenster??1.3,4.5);b.punkt([.3,2.2,-1.5],'#ffdca8',1.4,4);
  return O}
// ---------- Ohr-Zeichen auf die Leinwand (Mitte x,y, Höhe h)
export const ohrBild=(c,x,y,h,f='#ffffff',i='#e2574c')=>{c.save();c.translate(x,y);c.scale(h/200,h/200);c.lineCap=c.lineJoin='round';c.fillStyle=f;c.beginPath();c.moveTo(-48,-10);c.bezierCurveTo(-58,-90,10,-112,46,-78);c.bezierCurveTo(84,-40,58,8,36,30);c.bezierCurveTo(18,50,22,92,-10,96);c.bezierCurveTo(-42,98,-44,66,-38,46);c.bezierCurveTo(-30,20,-44,14,-48,-10);c.fill();c.strokeStyle=i;c.lineWidth=13;c.beginPath();c.moveTo(-22,-14);c.bezierCurveTo(-26,-70,20,-78,34,-52);c.bezierCurveTo(50,-20,18,2,8,18);c.stroke();c.beginPath();c.moveTo(-18,18);c.bezierCurveTo(2,8,6,-6,2,-26);c.stroke();c.restore()};
const bild=(B,w,h,key,mal,p,ry=0,ra='seide:#ffffff')=>B.in(p,[0,ry,0],1,()=>{B.q(w+.06,h+.06,.024,ra,[0,0,.012],null,{r:.006,mitte:true});B.tafel(w,h,key,mal,[0,0,.0255],null,{px:512})});
const motive=[(c,w,h)=>{c.fillStyle='#ffcf3f';c.fillRect(0,0,w,h);ohrBild(c,w/2,h/2,h*.72)},(c,w,h)=>{c.fillStyle='#3aa6a0';c.fillRect(0,0,w,h);for(let i=0;i<5;i++){c.strokeStyle='rgba(255,255,255,'+(.95-i*.15)+')';c.lineWidth=w*.035;c.beginPath();c.arc(w*.30,h*.5,w*(.12+i*.12),-.8,.8);c.stroke()}ohrBild(c,w*.24,h*.5,h*.36,'#fff','#3aa6a0')},(c,w,h)=>{c.fillStyle='#f06a55';c.fillRect(0,0,w,h);c.strokeStyle='#fff6df';c.lineWidth=w*.07;c.lineCap='round';c.beginPath();for(let a=0;a<14.5;a+=.1){const r=w*(.05+a*.024);c[a?'lineTo':'moveTo'](w/2+cos(a)*r,h/2+sin(a)*r)}c.stroke()}];
// ---------- Hörpraxis: Hocker (0,0) Blick +z, Rollwagen hinten bei WAG, Foto an der Rückwand
export const PZ=-3.35,WAG=[.60,-2.62],FOTO=[-.66,1.70],LST=[.74,.42],LSY=-.38;
export function praxis(b,o={}){const O={},s=o.licht||[-.55,1,.95],zi=o.ziel||[.1,1,.1];
  O.g=bau(b,null,B=>{W.raum(B,{b:5.4,zh:PZ,zv:3.4,h:2.8,wand:'wand:#ffe3bd',wandHinten:'wand:#bfe4dc',boden:'dielen:#cf9f66',sockel:'seide:#ffffff',links:[{x:-.6,y:.85,w:1.7,h:1.45}]});
    B.q(5.4,.05,.035,'seide:#ffffff',[0,1.02,PZ+.018],null,{r:.008});const n=34;for(let i=0;i<n;i++)B.q(5.4/n-.006,.94,.014,'seide:#f7a884',[-2.7+(i+.5)*5.4/n,.08,PZ+.008],null,{r:.003});
    B.in([-2.7,.85,.62],[0,PI/2,0],1,()=>{W.fenster(B,{w:1.7,h:1.45,aussicht:'garten',hell:1.15});for(const q of [-1,1])W.vorhang(B,{pos:[q*1.02,-.5,.10],b:.4,h:2.1,stoff:'stoff:#ffcf3f',saat:q+5,stange:false});B.stab([-1.35,1.62,.10],[1.35,1.62,.10],.012,'holz:#b98a55')});
    bild(B,.44,.56,'ohr-a',motive[0],[-1.62,1.72,PZ],0,'holz:#b98a55');bild(B,.44,.56,'ohr-c',motive[2],[1.72,1.78,PZ],0,'seide:#ffffff');
    B.in([2.7,0,-.9],[0,-PI/2,0],1,()=>{bild(B,.62,.46,'ohr-b',motive[1],[-.35,1.72,0]);W.regal(B,{pos:[1.10,0,.17],b:1.2,h:1.95,t:.30,n:5,holz:'seide:#ffffff'})});
    // Kommode hinten links mit Ohrmodell, Pflanze, Büchern
    B.in([-1.72,0,PZ+.26],null,1,()=>{W.kommode(B,{b:1.15,h:.80,t:.44,reihen:2,spalten:2,holz:'seide:#3aa6a0',griff:'gold:#d9b45c'});W.buecher(B,{pos:[-.36,.80,.0],w:.34,h:.24});W.tasse(B,{pos:[.40,.80,.08],farbe:'#e8543c'})});
    B.in([1.86,0,PZ+.30],null,1,()=>{W.schrank(B,{b:.9,h:1.18,t:.46,tueren:2,holz:'seide:#ffcf3f'});W.globus(B,{pos:[.22,1.18,0],s:.8});W.vase(B,{pos:[-.22,1.18,0],h:.24,farbe:'#f06a55',blumen:['#fff3da','#f0b23a','#e8415a']})});
    W.teppich(B,{pos:[.05,0,.25],b:2.6,l:2.2,farbe:'#3aa6a0',farbe2:'#fff0d2',farbe3:'#f06a55'});W.uhr(B,{pos:[.62,2.28,PZ+.02],r:.15,rahmen:'lack:#f06a55'});
    // Schreibtisch rechts vorn an der Wand
    B.in([2.22,0,1.45],[0,-PI/2,0],1,()=>{W.tisch(B,{art:'modern',l:1.3,t:.62,h:.74,holz:'holz:#d8ad74'});W.tischlampe(B,{pos:[-.42,.74,-.05],s:.9});W.buch(B,{pos:[.1,.74,0],rot:.3,farbe:'#2f77c2'})})},6);
  // Ohrmodell
  const om=gr(b);om.position.set(-1.62,.80,PZ+.28);om.rotation.y=.35;bau(b,om,B=>{B.zyl(.075,.02,'holz:#8a5a34',[0,0,0],null,{seg:28});B.stab([0,.02,0],[0,.07,0],.008,'gold:#d9b45c')},2);const ro=ph('#f2a48c',{roughness:.5}),au=new T.CatmullRomCurve3([[-.05,.14,0],[-.065,.23,.004],[-.03,.315,.012],[.035,.325,.014],[.078,.27,.012],[.068,.20,.006],[.030,.145,.004],[.018,.09,.002],[-.018,.072,0],[-.040,.095,0]].map(p=>V(...p)));netz(om,new T.TubeGeometry(au,70,.0155,12),ro);const sh=netz(om,new T.SphereGeometry(1,28,20),ph('#e88c74',{roughness:.55}),[.008,.215,-.004]);sh.scale.set(.058,.105,.012);netz(om,new T.TubeGeometry(new T.CatmullRomCurve3([[-.028,.16,.010],[-.030,.25,.016],[.012,.285,.018],[.042,.25,.016],[.022,.19,.014],[-.004,.17,.012]].map(p=>V(...p))),50,.0095,10),ro);netz(om,new T.SphereGeometry(.016,16,12),ph('#7b2f2a'),[-.012,.205,.010]);
  O.pflanze=W.topfpflanze(b,{pos:[-2.25,0,-1.75],s:1.15});O.hocker=W.hocker(b,{pos:[0,0,0],h:.50,r:.19,holz:'holz:#c08f58'});if(o.stuhl!==false)O.stuhl=W.stuhl(b,{pos:[LST[0],0,LST[1]],rot:o.stuhlYaw??LSY,holz:'holz:#b98a55',polster:'stoff:#f06a55'});
  b.licht({sonne:[zi[0]+s[0]*3.6,zi[1]+s[1]*4,zi[2]+s[2]*3.6],farbe:'#fff0d6',staerke:o.staerke??2.7,umgebung:o.umgebung??.70,weite:o.weite??2.3,ziel:zi,weich:5,hdri:'wohnung'});b.aufheller(o.fuell??.62,'#fff2e2');b.punkt([-2.1,1.9,.4],'#e6f2ff',1.3,4.5);b.punkt([.4,2.3,-2.3],'#ffe6bf',o.hinten??2.2,3.6);
  return O}
// ---------- Praxisflur: läuft entlang z, Tür mit Ohr-Schild vorn bei z=ZT
export const ZT=2.6,FX=1.05;
export function flur(b,o={}){const O={};O.g=bau(b,null,B=>{const L=6.2,zm=ZT-L/2,h=2.7;B.boden(2*FX,L,'dielen:#cf9f66',[0,0,zm]);B.fl(2*FX,L,'wand:#fbf7ee',[0,h,zm],[PI/2,0,0]);for(const s of [-1,1])B.in([s*FX,0,zm],[0,-s*PI/2,0],1,()=>{B.q(L,h,.06,s<0?'wand:#ffd98a':'wand:#bfe4dc',[0,0,-.03]);B.q(L,.95,.016,s<0?'seide:#f7a884':'seide:#5fb5ac',[0,.08,.008],null,{r:.003});B.q(L,.045,.035,'seide:#ffffff',[0,1.02,.016],null,{r:.008});B.q(L,.09,.022,'seide:#ffffff',[0,0,.010],null,{r:.004})});
    B.q(2*FX,h,.06,'wand:#f4896f',[0,0,ZT-L-.03]);
    bild(B,.52,.68,'ohr-a',motive[0],[-FX,1.62,-1.0],PI/2);bild(B,.52,.68,'ohr-b2',motive[1],[FX,1.62,-2.2],-PI/2);bild(B,.52,.68,'ohr-c',motive[2],[FX,1.62,.55],-PI/2);
    for(const z of [-2.7,-.2])B.in([-FX+.22,0,z],[0,PI/2,0],1,()=>W.stuhl(B,{holz:'holz:#b98a55',polster:'stoff:#3aa6a0'}));B.in([FX-.26,0,-.75],[0,-PI/2,0],1,()=>{W.kommode(B,{b:.7,h:.72,t:.36,reihen:2,spalten:1,holz:'seide:#ffffff'});W.vase(B,{pos:[0,.72,0],h:.24,farbe:'#e8543c',blumen:['#fff3da','#f0b23a','#e8415a']})});
    // Türwand
    const w=.98,hh=2.08;for(const s of [-1,1])B.q(FX-w/2,h,.14,'wand:#bfe4dc',[s*(w/2+(FX-w/2)/2),0,ZT]);B.q(w,h-hh,.14,'wand:#bfe4dc',[0,hh,ZT]);for(const s of [-1,1])B.q(.08,hh+.04,.20,'seide:#ffffff',[s*(w/2+.03),0,ZT],null,{r:.008});B.q(w+.14,.08,.20,'seide:#ffffff',[0,hh,ZT],null,{r:.008})},6);
  bau(b,null,B=>{B.q(1.36,.66,.03,'seide:#ffffff',[0,2.27,ZT-6.2+.016],null,{r:.008,mitte:true});B.q(1.30,.60,.03,'matt:#1f6f8b',[0,2.27,ZT-6.2+.020],null,{r:.004,mitte:true})},3);O.plakat=marke(KAN,{breite:1.10,stil:'druck',farbe:'#fff6dc',pos:[0,2.27,ZT-6.2+.037]});b.s.add(O.plakat);
  const mal=(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffcf3f';c.beginPath();c.arc(w/2,h/2,w*.48,0,7);c.fill();c.lineWidth=w*.03;c.strokeStyle='#fff';c.beginPath();c.arc(w/2,h/2,w*.445,0,7);c.stroke();ohrBild(c,w/2,h/2,h*.66)};O.schild=gr(b);O.schild.position.set(.55,2.62,.15);bau(b,O.schild,B=>{for(const q of [-.10,.10])B.stab([q,.10,0],[q,-.22,0],.005,'chrom:#d5d8dc');B.zyl(.255,.030,'lack:#ffcf3f',[0,-.44,-.015],[PI/2,0,0],{seg:56});for(const q of [0,PI])B.tafel(.50,.50,'ohr-s',mal,[0,-.44,q?-.0165:.0165],[0,q,0],{px:512,alpha:true})},3);
  b.licht({sonne:[1.2,4.2,ZT+2.5],farbe:'#fff0d6',staerke:2.3,umgebung:.75,weite:2.6,ziel:[0,.9,0],weich:6,hdri:'wohnung'});b.aufheller(.7,'#fff2e2');for(const z of [-2.6,-1,1])b.punkt([0,2.35,z],'#ffeccb',1.5,3.2);return O}
export const stuhlBei=(b,x,z,rot)=>W.stuhl(b,{pos:[x,0,z],rot,holz:HO,polster:'stoff:#3f8a8f'});
