// Der abendliche Marktplatz: Häuserring mit warmen Fenstern, Uhrturm (20:15), Brunnen, Café mit Markise, Lichterketten
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';
import {marke} from '../../engine/marke.js';import {KAN} from './leute.js';
const {PI,sin,cos,abs}=Math;
export const TU=[-2.3,-12.2,.12];
const turm=B=>{const m='putz:#e2b98a',s='stein:#cdb794';B.q(3.2,8.6,3.2,m,[0,0,-1.6],null,{r:.03});B.q(3.5,.8,3.5,s,[0,0,-1.6],null,{r:.03});for(const y of [3.2,5.0,8.5])B.q(3.5,.24,3.5,s,[0,y,-1.6],null,{r:.03});for(const x of [-1,1])for(let i=0;i<12;i++)B.q(i%2?.46:.30,.62,.12,s,[x*1.42,.8+i*.62,.02],null,{r:.02});
 B.form([[-.7,0],[.7,0],[.7,1.5],[.45,2.0],[0,2.2],[-.45,2.0],[-.7,1.5]],.1,'holz:#5b3326',[0,0,0],null,{fase:.01});for(const x of [-.75,.75]){B.q(.72,1.25,.05,s,[x,3.55,.02]);B.scheibe(.52,1.0,[x,3.66,.05],null,{nacht:true})}
 B.in([0,8.75,-1.6],[0,PI/4,0],1,()=>B.dreh([[2.5,0],[2.2,.3],[1.35,1.5],[.6,2.9],[.1,4.2],[0,4.3]],'metall:#4c8f80',null,null,{seg:4,kante:.99}));B.kug(.15,'gold:#d9a63a',[0,13.1,-1.6],{seg:12});
 B.dreh([[1.32,-.02],[1.40,.05],[1.32,.12],[1.18,.12]],'gold:#cf9a34',[0,6.75,.02],[PI/2,0,0],{seg:40});B.tafel(2.44,2.44,'turmuhr92',(g,w)=>{g.fillStyle='#fff3cf';g.beginPath();g.arc(w/2,w/2,w/2,0,7);g.fill();g.fillStyle='#1c2540';for(let i=0;i<60;i++){g.save();g.translate(w/2,w/2);g.rotate(i*PI/30);const q=i%5===0;g.fillRect(q?-8:-2,-w*.48,q?16:4,q?w*.10:w*.03);g.restore()}},[0,6.75,.10],null,{px:512,alpha:true,leucht:.92})};
export const brunnen=B=>{const st='stein:#ddd2bd';B.kontakt(4.6,4.6);B.dreh([[1.7,0],[1.75,.12],[1.55,.2],[1.55,.56],[1.7,.62],[1.7,.72],[1.45,.72],[1.4,.3],[0,.3]],st,null,null,{seg:40,kante:.7});B.dreh([[0,.56],[1.42,.56]],'glatt:#4f8f9f',null,null,{seg:40});B.dreh([[.45,.3],[.38,.5],[.2,.7],[.18,1.2],[.32,1.35],[.85,1.55],[.9,1.62],[.8,1.64],[.2,1.5],[.12,1.6],[.10,2.1],[.2,2.2],[.38,2.3],[.36,2.35],[0,2.28]],st,null,null,{seg:32,glatt:2,kante:.2});for(let i=0;i<12;i++){const a=i/12*6.283;B.rohr([[sin(a)*.88,1.62,cos(a)*.88],[sin(a)*1.0,1.46,cos(a)*1.0],[sin(a)*1.08,.56,cos(a)*1.08]],.012,'klarglas:#e6f6fa',{seg:8,rund:5})}};
const blumenkasten=(B,w)=>{for(let i=0;i<9;i++){const u=(i+.5)/9-.5;B.kug(.10,'matt:#4c8a3c',[u*w,.02+.02*sin(i*5),.03*sin(i*3)],{seg:7,ringe:4});B.kug(.05,'matt:'+['#e2483d','#f7f2e6','#e97fa0'][i%3],[u*w+.03,.10+.02*sin(i*5),.05],{seg:7,ringe:4})}};
const bau=W.requisit((B,o)=>{B.boden(18,18,'pflaster:#b9a68c',[0,0,-1]);B.boden(70,70,'pflaster:#a8977f',[0,-.012,-4]);
 // Nordseite
 B.in([TU[0],0,TU[1]],TU[2],1,()=>turm(B));
 const N=[[3.6,-13.4,-.10,{b:7.2,art:'altbau',farbe:'#d98f6f',stock:2,laden:3,saat:4}],[-8.2,-11.4,.55,{b:7.4,art:'altbau',farbe:'#e8cf9a',stock:2,laden:1,saat:7}],[9.6,-9.4,-.95,{b:7.6,art:'italien',farbe:'#c9b0a0',stock:2,saat:3}],[-12.2,-4.4,1.35,{b:8,art:'altbau',farbe:'#b9c4b8',stock:2,saat:9}],[12.4,-2.6,-1.42,{b:8,art:'altbau',farbe:'#e3b98a',stock:2,saat:12}]];
 const S=[[0,9.4,PI,{b:9.4,art:'altbau',farbe:'#e9c79a',stock:2,laden:0,saat:2,blumen:true}],[-8.8,7.6,2.55,{b:7.6,art:'italien',farbe:'#d9a07c',stock:2,saat:5}],[8.8,7.6,-2.55,{b:7.6,art:'altbau',farbe:'#a9bcc4',stock:2,laden:2,saat:6}]];
 for(const [x,z,r,p] of [...(o.nord?N:N.slice(3)),...(o.sued?S:[])])B.in([x,0,z],r,1,()=>W.haus(B,{nacht:true,schilder:false,laden:null,detail:0,eg:3.7,hs:3.0,tiefe:5,...p}));
 B.in([4.6,0,-7.4],null,1,()=>brunnen(B));
 for(const [x,z] of o.nord?[[-4.6,-6.2],[2.0,-9.6]]:[[-3.6,6.2],[3.8,6.2]])W.laterne(B,{pos:[x,0,z],h:3.4,an:true});
 if(o.sued)for(const x of [-3.9,3.9])W.topfpflanze(B,{pos:[x,0,7.6],art:'strauch',s:1.3});
});
// Lichterketten: Kabel und glühende Birnen
const ketten=(b,P)=>{const pk=[],cab=new T.MeshStandardMaterial({color:'#2a2620',roughness:.9});for(const [a,c,h] of P){const A=V(...a),C=V(...c),n=Math.round(A.distanceTo(C)/.52),K=[];for(let i=0;i<=24;i++){const u=i/24,p=A.clone().lerp(C,u);p.y-=h*4*u*(1-u);K.push(p)}const cu=new T.CatmullRomCurve3(K),m=new T.Mesh(new T.TubeGeometry(cu,40,.010,5),cab);b.s.add(m);for(let i=1;i<n;i++)pk.push(cu.getPointAt(i/n))}
 const ma=new T.MeshBasicMaterial({color:new T.Color('#ffb45c').multiplyScalar(1.7),toneMapped:false}),im=new T.InstancedMesh(new T.SphereGeometry(.042,10,8),ma,pk.length),O=new T.Object3D();pk.forEach((p,i)=>{O.position.copy(p);O.position.y-=.055;O.scale.set(1,1.25,1);O.updateMatrix();im.setMatrixAt(i,O.matrix)});im.frustumCulled=false;b.s.add(im);return im};
// seite: 'n' = Kamera blickt nach -z (Turm), 's' = nach +z (Café), 'a' = alles
export function platz(b,o={}){const se=o.seite||'n',r={},L=o.sonne||(se==='s'?[-.80,.55,-.72]:[-.62,.60,.85]);
 W.himmelswelt(b,{art:'abend',sonne:L,sf:'#ffd0a0',st:o.st??2.7,um:.72,oben:'#2c3f78',mitte:'#9a7fa4',unten:'#ffb98a',nebel:.004,wolken:.5,ziel:o.ziel||[0,.9,.3],weite:o.weite||3.6});
 b.aufheller(o.auf??(se==='s'?.85:.66),'#ffe6cf');b.look('warm',{farbtreu:.72,bloom:.34});b.fokus(null,{blende:o.blende??.55});
 r.g=bau(b,{nord:se!=='s',sued:se!=='n'});
 const P=[];if(se!=='s')P.push([[-7.5,4.6,-9.5],[3.2,4.4,-10.6],1.0],[[-9,4.3,-3.5],[3.0,4.2,-10],1.1],[[9,4.4,-3.5],[-3.4,4.3,-10.2],1.1],[[-9,4.0,-1.5],[9,4.2,-6],1.0]);if(se!=='n')P.push([[-6.5,4.5,6.4],[6.5,4.5,6.4],.9],[[-9,4.3,2.5],[1.5,4.6,8.6],1.0],[[9,4.3,2.5],[-1.5,4.6,8.6],1.0],[[-9,4.1,.5],[9,4.1,1.5],.9]);
 ketten(b,P);
 if(se!=='s'){const zg=new T.Group();zg.position.set(TU[0],6.75,TU[1]);zg.rotation.y=TU[2];b.s.add(zg);const zm=new T.MeshStandardMaterial({color:'#141b33',roughness:.5}),zei=(l,w,z)=>{const s=new T.Shape();s.moveTo(-w/2,-l*.16);s.lineTo(w/2,-l*.16);s.lineTo(w*.62,l*.72);s.lineTo(0,l);s.lineTo(-w*.62,l*.72);const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),zm);m.position.z=z;zg.add(m);return m},hh=zei(.66,.17,.14),mm=zei(1.0,.12,.19);r.uhr=(h,m)=>{const x=h*60+m;hh.rotation.z=-x/720*2*PI;mm.rotation.z=-x/60*2*PI};r.uhr(8,15+(o.min||0))}
 return r}
// ---------- großer Blumenkübel mit Zeichen (Mitte unten = Ursprung, Zeichen nach +z)
export const kuebel=(b,p,o={})=>{const g=W.requisit(B=>{B.kontakt(.9,.7);B.q(.66,.60,.42,'seide:#2f5a86',[0,.0,0],null,{r:.02});B.q(.72,.05,.48,'seide:#28507a',[0,.58,0],null,{r:.012});B.q(.70,.05,.46,'seide:#28507a',[0,.0,0],null,{r:.012});B.q(.60,.02,.36,'matt:#4a3524',[0,.615,0]);
  for(let i=0;i<46;i++){const x=(zf(i,1)-.5)*.62,z=(zf(i,2)-.5)*.40,y=.66+.20*zf(i,3)*(1-abs(x)*1.4);B.kug(.055+.03*zf(i,4),'matt:'+(i%2?'#4d8a3e':'#3f7535'),[x,y,z],{seg:8,ringe:5});if(i%2===0){const c=['#ff6f91','#fff3e2','#ffb347','#e8415a'][i/2%4],X=x*1.08,Z=z+.05,Y=y+.075;for(let k=0;k<5;k++)B.kug(.021,'matt:'+c,[X+.024*cos(k*1.257),Y+.024*sin(k*1.257),Z+.02],{seg:7,ringe:4,s:[1,1,.5]});B.kug(.013,'matt:#f2c230',[X,Y,Z+.034],{seg:7,ringe:4})}}})(b,{pos:p,rot:o.rot||0,s:o.s||1});g.updateMatrixWorld(true);if(o.zeichen!==false)g.zeichen=marke(KAN,{breite:o.breite||.56,stil:'gemalt',farbe:'#fff6e2',pos:[0,.33,.212],eltern:g});return g};
// Café-Tisch der Gäste: rund, ohne Stühle (die stehen extra an den Gästen)
export const gtisch=W.requisit((B,o)=>{B.kontakt(.8,.8);B.zyl(.20,.03,'eisen:#2f3a38',null,null,{seg:24});B.stab([0,.02,0],[0,.70,0],.022,'eisen:#2f3a38');B.zyl(.33,.028,'marmor:#efece4',[0,.70,0],null,{seg:36});W.glas(B,{pos:[.12,.728,-.06],art:'wein',voll:'#8a1f38'});W.glas(B,{pos:[-.14,.728,.08],art:'wein',voll:'#e8c860'})});
export const cstuhl=W.requisit((B,o)=>{const e='seide:'+(o.farbe||'#2f5a4a');for(const s of [-1,1]){B.rohr([[s*.18,0,.18],[s*.17,.44,.16]],.012,e);B.rohr([[s*.18,0,-.22],[s*.17,.44,-.17],[s*.165,.86,-.24]],.012,e)}B.dreh([[0,.435],[.20,.435],[.212,.448],[.20,.462],[0,.458]],e,null,null,{seg:26});B.rohr([[-.165,.86,-.24],[0,.92,-.28],[.165,.86,-.24]],.013,e);for(let i=-1;i<=1;i++)B.stab([i*.075,.45,-.18],[i*.08,.90,-.265],.007,e)});
