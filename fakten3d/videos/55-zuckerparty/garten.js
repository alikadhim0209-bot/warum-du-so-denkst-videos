// Sonniger Garten mit Geburtstagstisch. Tisch in der Mitte (0,0,0), Hauptblick von +z nach -z, Gegenblick zeigt Haus und Hecke vorn.
import {T,V,lerp,clamp,zufall,malTex,stufe} from 'fakten3d';
import * as W from 'welt';
import {TH,TL,TB,torte,krug,glas,becherturm,turmSteht,turmZeit,ballon,schnur,tischtuch,BALLONF,TU,BH,BR} from './dinge.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const TO=V(-.12,TH+.0015,.02),STUHL=V(.88,0,-3.05),HOCK=V(.10,0,-.74),HH=.42; // Torte, Korbstuhl, Hocker hinterm Tisch und Sitzhöhe
export const SONNE=[-.52,.78,.50];
// Ballonleine: Ballons hängen mit dem Knoten nach oben
export const LZ=-4.7,LY=x=>2.08-.16*(1-(x/2.6)**2);
export const BX=[-1.75,-1.22,-.66,-.14,.36,.88,1.42,1.95];
const kulisse=W.ort((B,o,b)=>{
  // Hecke hinten und an den Seiten
  if(!o.vorn)W.hecke(B,{l:12,h:1.75,t:.7,pos:[0,0,-7.6],farbe:'#5b7d33'});
  for(const s of [-1,1])W.hecke(B,{l:7,h:1.6,t:.6,pos:[s*5.4,0,-4.4],rot:PI/2,farbe:'#557831'});
  if(o.vorn){W.hecke(B,{l:12,h:1.5,t:.7,pos:[0,0,6.4],farbe:'#5b7d33'});B.fern(Q=>W.haus(Q,{pos:[1.5,0,12.5],rot:PI,b:9,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#ead9b6',detail:0}))}
  else B.fern(Q=>{W.haus(Q,{pos:[-3.2,0,-17],b:8.5,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#e8cfa6',detail:0});W.haus(Q,{pos:[7.5,0,-20],b:7.5,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#d9b9a0',detail:0})});
  // Blumen vor der Hecke
  const F=['#c8488c','#e8b32e','#e06a3a','#d9d4ea','#7a63b8'];if(!o.vorn)for(let i=0;i<7;i++){const x=-3.4+i*1.12+B.zf(-.12,.12);W.busch(B,{pos:[x,0,-6.85-B.zf(0,.15)],hoehe:B.zf(.45,.75),breit:B.zf(.7,1.0),dicht:18,farbe:['#5f8538','#6a8a3c','#547a35'][i%3],bluete:F[i%5],bluetenzahl:11})}
  // Tischbeine
  for(const x of [-1,1])for(const z of [-1,1])B.q(.055,TH-.028,.055,'holz:#c8a070',[x*(TL-.09),0,z*(TB-.08)],null,{r:.006});B.q(TL*2-.01,.028,TB*2-.01,'holz:#c8a070',[0,TH-.0285,0],null,{r:.01});
  // Geschenketisch
  B.in([-2.55,0,-4.25],[0,.42,0],1,()=>{for(const x of [-1,1])for(const z of [-1,1])B.q(.045,.52,.045,'holz:#efe8da',[x*.42,0,z*.24],null,{r:.006});B.q(.98,.03,.60,'holz:#efe8da',[0,.52,0],null,{r:.012});
    const pk=(x,z,w,h,d,f,s,r,y=.55)=>B.in([x,y,z],[0,r,0],1,()=>{B.q(w,h,d,'seide:'+f,[0,0,0],null,{r:.004});B.q(w+.003,h+.003,.026,'seide:'+s,[0,0,0],null,{r:.002});B.q(.026,h+.003,d+.003,'seide:'+s,[0,0,0],null,{r:.002});for(const q of [0,1,2,3,4]){const a=q/5*2*PI;B.rohr([[0,h,0],[cos(a)*.030,h+.032,sin(a)*.030],[cos(a)*.052,h+.022,sin(a)*.052],[cos(a)*.03,h+.004,sin(a)*.03],[0,h,0]],.0045,'seide:'+s,{seg:14,rund:6})}});
    pk(-.24,.02,.30,.20,.24,'#d9503f','#f7e6b0',.2);pk(.12,-.06,.24,.30,.22,'#2f8f9f','#f2b632',-.25);pk(.30,.14,.18,.12,.16,'#f0c33c','#c03a4a',.5);pk(-.22,.02,.18,.13,.17,'#7fb04c','#ffffff',.7,.752)});
  // Schaukel am Ast des Apfelbaums rechts
  B.stab([2.55,2.62,-5.9],[4.0,2.55,-5.7],.055,'rinde:#7a6550',{seg:9});
  // Trittsteine
  for(let i=0;i<5;i++)B.in([-1.2-i*.62,-.02,1.1+.25*sin(i*1.7)],[0,i*.8,0],1,()=>B.polster(.44,.05,.36,'stein:#b8b2a2',null,null,{r:.02,bauch:.02,n:4}));
  return{plaetze:{}}},{});
// ---------- Korbsessel: geflochtene Lehne
export function korbstuhl(b){const g=new T.Group();b.add(g);const M=['#c79a5c','#b28546','#d4ab70'].map(f=>b.mat(f,{rau:.72}));const n=22;
  for(let j=0;j<7;j++){const y=.30+j*.019,P=[];for(let i=0;i<44;i++){const a=i/44*2*PI,e=((i+j)%2?1:-1)*.005;P.push(V(cos(a)*(.295+e),y,sin(a)*(.265+e)))}b.rohr(P,.0098,M[j%3],{seg:90,zu:true,eltern:g})}
  b.netz(new T.CylinderGeometry(.285,.285,.02,30).scale(1,1,.90),M[1],[0,.405,0],null,g);const ki=b.netz(new T.CylinderGeometry(.27,.27,.05,36,1).scale(1,1,.9),b.stoff('leinen',{meter:.5,farbe:'#e9e1cf'}),[0,.435,0],null,g);
  // Lehne: Halbrund hinten, oben höher
  const hoch=a=>.62+.34*Math.pow(Math.max(0,-sin(a)),1.6);for(let j=0;j<17;j++){const v=j/16,P=[];for(let i=0;i<=40;i++){const a=PI+.05+(i/40)*(PI-.1),y=lerp(.43,hoch(a),v),r=1+.16*v*Math.max(0,-sin(a))+.03*v,e=((i+j)%2?1:-1)*.0045;P.push(V(cos(a)*(.300*r+e),y,sin(a)*(.270*r+e)))}b.rohr(P,.0088,M[j%3],{seg:70,eltern:g})}
  {const P=[];for(let i=0;i<=36;i++){const a=PI-.28+(i/36)*(PI+.56),k=Math.max(0,-sin(a));P.push(V(cos(a)*.300*(1.03+.16*k),hoch(a)+.008,sin(a)*.270*(1.03+.16*k)))}b.rohr(P,.020,M[0],{seg:70,eltern:g})}
  for(let i=0;i<15;i++){const a=PI+.05+i/14*(PI-.1),k=1+.16*Math.max(0,-sin(a))+.03;b.rohr([V(cos(a)*.300,.40,sin(a)*.270),V(cos(a)*.300*k,hoch(a),sin(a)*.270*k)],.006,M[1],{seg:4,eltern:g})}
  for(const [x,z] of [[.22,.19],[-.22,.19],[.22,-.19],[-.22,-.19]])b.rohr([V(x,.32,z),V(x*1.18,0,z*1.18)],.017,M[1],{seg:4,eltern:g});return g}
// ---------- Wimpelkette
function wimpel(b,{z=-3.7,x0=-3.3,x1=3.3,y0=2.62,hang=.34,n=17,saat=1}={}){const f=new T.Shape([[-.5,0],[.5,0],[0,-1.25]].map(p=>new T.Vector2(...p))),g=new T.ShapeGeometry(f,1),C=['#e2483d','#f2b632','#2f9fb0','#6fb04a','#f7f2e6','#e97fa0'],y=u=>y0-hang*4*u*(1-u);const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide}),n),c=new T.Color(),o=new T.Object3D();for(let i=0;i<n;i++)m.setColorAt(i,c.set(C[(i+saat)%6]));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;b.add(m);const s=schnur(b,24,'#efe9da',.0022);s.setze(u=>V(lerp(x0,x1,u),y(u),z));m.setze=t=>{for(let i=0;i<n;i++){const u=(i+.5)/n;o.position.set(lerp(x0,x1,u),y(u)-.002,z);o.rotation.set(.16*sin(t*1.7+i*.8)+.10*sin(t*3.1+i*1.9),0,Math.atan2(-hang*4*(1-2*u),x1-x0));o.scale.set(.185,.185,.185);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};m.setze(0);return m}
// ---------- alles zusammen
export function garten(b,o={}){const {vorn=false,gras=2100,turm='steht',stuhl=true,leine=true,weite=4.6,ziel=[0,.7,-1.6],zettel=true,hocker=true,look=true,blick=[0,2.4],tisch=true,krugda=true,glaeser=0}=o,r={};
  W.himmelswelt(b,{art:'tag',sonne:SONNE,sf:'#ffe6bd',st:3.3,um:.62,weite,ziel,fern:16,weich:3,nebel:.0065,nebelfarbe:'#dfe8e4',wolkenArt:'natur',wolken:6,oben:'#4f93cf',mitte:'#a4cbe4',unten:'#e6eee6'});b.aufheller(.38,'#ffe9d0');
  W.gelaende(b,{weite:60,n:60,stoff:'wiese',ton:()=>new T.Color('#c3d67a')});
  kulisse(b,{licht:false,himmel:false,vorn});
  W.gras(b,{weite:vorn?5.2:5,tiefe:vorn?5:5.6,mitte:o.grasmitte||[0,0,vorn?2.6:-2.6],hoehe:.055,breite:.0075,anzahl:gras,farbe:['#55802c','#b0cf5c'],blick,blumen:26,bfarben:['#ffffff','#fff3a8','#ffffff'],aus:(x,z)=>x<-1&&z>.6&&z<1.6&&x>-4.2});
  // Bäume: Schatten der Kronen liegt als Flecken auf dem Rasen hinter dem Tisch
  W.baum(b,{art:'apfel',hoehe:4.1,saat:5,pos:[-4.3,0,-1.0]});W.baum(b,{art:'linde',hoehe:4.6,saat:9,pos:[3.35,0,-5.9]});
  W.baeume(b,[{art:'linde',hoehe:7.5,saat:3},{art:'birke',hoehe:8,saat:4}],vorn?[{pos:[-6,0,11]},{pos:[8.5,0,10]},{pos:[-11,0,14]}]:[{pos:[-7.4,0,-11]},{pos:[1.6,0,-13.5]},{pos:[6.4,0,-12]},{pos:[-1.6,0,-15],s:1.2},{pos:[11,0,-13]}],{nah:1});
  r.wimpel=[wimpel(b,{}),wimpel(b,vorn?{z:3.9,saat:4,y0:2.7}:{z:-6.4,x0:-4.6,x1:3.2,y0:2.75,hang:.5,n:21,saat:3})];
  // Schaukel
  {const g=new T.Group();b.add(g);g.position.set(3.2,2.58,-5.8);const h=b.stoff('altholz',{meter:true,farbe:'#b88a58'});for(const x of [-.2,.2])b.rohr([V(x,0,0),V(x,-2.12,0)],.008,b.mat('#cdbb94',{rau:.9}),{seg:4,eltern:g});b.quader(.50,.03,.18,h,[0,-2.13,0],null,g);r.schaukel=g}
  if(tisch){r.tuch=tischtuch(b);r.torte=torte(b);
    // Teller, Servietten, Erdbeerschale, Tröten
    const TE=[[-.62,.26],[-.66,-.20],[.50,-.26]];const gt=new T.LatheGeometry([[0,.004],[.055,.004],[.062,.008],[.092,.016],[.0935,.0185],[.061,.0115],[.053,.008],[0,.008]].map(p=>new T.Vector2(...p)),48),mt=b.mat('#f3f1ea',{rau:.25,lack:.4});TE.forEach(([x,z])=>b.netz(gt,mt,[x,TH+.0015,z]));
    const sv=b.stoff('leinen',{meter:.4,farbe:'#ef9a5a'});TE.forEach(([x,z],i)=>b.netz(new T.CylinderGeometry(.052,.052,.004,3,1),sv,[x,TH+.0125,z],[0,.5+i,0]));
    const sch=new T.LatheGeometry([[0,.004],[.03,.0],[.034,.004],[.066,.036],[.070,.046],[.066,.046],[.030,.010],[0,.010]].map(p=>new T.Vector2(...p)),44);b.netz(sch,b.mat('#3f8fb0',{rau:.28,lack:.4}),[.37,TH+.0015,.20]);
    const eg=(()=>{const q=new T.SphereGeometry(1,16,12),a=q.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),r=y>0?1-.42*y*y:1-.08*y*y;a.setXYZ(i,a.getX(i)*r,y*1.18,a.getZ(i)*r)}q.computeVertexNormals();return q})();b.viele(15,eg,b.mat('#c5232a',{rau:.35,lack:.3}),i=>{const a=i*2.4,R=i<9?.042*Math.sqrt((i+.6)/9):.022;return{p:[.37+cos(a)*R,TH+(i<9?.032:.052)+.004*zufall(i,3),.20+sin(a)*R],r:[1.5+.6*zufall(i,1),a,.5*zufall(i,2)],s:.0150}});
    // Papierhütchen-Tröten: bunte Kegel, liegen auf dem Tuch
    for(const [x,z,ro,f] of [[-.50,.35,.5,'#e2483d'],[.10,.34,2.6,'#2f9fb0']]){const g=new T.Group();b.add(g);g.position.set(x,TH+.0165,z);g.rotation.y=ro;const tx=malTex('troete55'+f,128,128,(c,w,h)=>{c.fillStyle='#fbf3df';c.fillRect(0,0,w,h);c.fillStyle=f;for(let i=0;i<8;i+=2)c.fillRect(0,i*h/8,w,h/8)});const k=new T.Mesh(new T.CylinderGeometry(.016,.004,.12,26,1,true),new T.MeshStandardMaterial({map:tx,roughness:.65,side:T.DoubleSide}));k.rotation.z=PI/2-.10;k.position.set(0,-.004,0);k.castShadow=true;g.add(k);b.netz(new T.CylinderGeometry(.0045,.0045,.022,12),b.mat('#f7efdc',{rau:.5}),[.068,-.0105,0],[0,0,PI/2-.10],g)}
    // Konfetti auf dem Tuch
    b.viele(70,new T.CircleGeometry(.0052,8).rotateX(-PI/2),new T.MeshStandardMaterial({color:'#ffffff',roughness:.7}),i=>{const x=lerp(-.8,.8,zufall(i,1)),z=lerp(-.40,.40,zufall(i,2));if(Math.hypot(x-TO.x,z-TO.z)<.21||Math.hypot(x-.37,z-.2)<.08)return null;return{p:[x,TH+.0022,z],s:.8+.6*zufall(i,3)}},{schatten:false});{const m=b.s.children[b.s.children.length-1];if(m.isInstancedMesh){const c=new T.Color();for(let i=0;i<70;i++)m.setColorAt(i,c.set(BALLONF[i%6]))}}
    r.torte.position.copy(TO);r.torte.setze(0,{})}
  if(turm){r.turm=becherturm(b);if(turm==='steht')turmSteht(r.turm);else if(turm==='liegt')turmZeit(r.turm,4.1)}
  if(krugda){r.krug=krug(b,{zettel})}
  r.glaeser=[];for(let i=0;i<glaeser;i++)r.glaeser.push(glas(b));
  if(stuhl){r.stuhl=korbstuhl(b);r.stuhl.position.copy(STUHL)}
  if(hocker){const g=new T.Group();b.add(g);const h=b.stoff('holz',{meter:.6,farbe:'#d8a869'});b.netz(new T.CylinderGeometry(.155,.15,.03,40),h,[0,HH-.015,0],null,g);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;b.rohr([V(cos(a)*.10,HH-.03,sin(a)*.10),V(cos(a)*.17,0,sin(a)*.17)],.014,h,{seg:3,eltern:g})}g.position.copy(HOCK);r.hocker=g}
  if(leine){r.ball=BX.map((x,i)=>{const g=ballon(b,BALLONF[(i*2+1)%6],.112+.012*zufall(i,4));g.ruhe=V(x,LY(x)-.30-.05*zufall(i,5),LZ);return g});r.fad=BX.map(()=>schnur(b,6));const l=schnur(b,26,'#efe9da',.0025);l.setze(u=>{const x=lerp(-3.0,3.0,u);return V(x,LY(x),LZ)});
    for(const s of [-1,1])b.netz(new T.CylinderGeometry(.028,.032,2.1,14),b.stoff('altholz',{meter:true,farbe:'#b89a6c'}),[s*3.0,1.0,LZ]);
    // stoss(i,t) = Ausschlag [x,z] in Metern
    r.ballons=(t,stoss=()=>[0,0,0])=>r.ball.forEach((g,i)=>{const [sx,sy=0,sz=0]=stoss(i,t)||[0,0,0],A=V(g.ruhe.x,LY(g.ruhe.x),LZ),L=A.y-g.ruhe.y-g.r*1.28,dx=.030*sin(t*1.25+i*1.3)+sx,dz=.026*sin(t*1.02+i*2.1)+sz,d=V(dx,-(L+g.r*1.28)+Math.abs(sy),dz).setLength(L+g.r*1.28);g.position.copy(A).add(d);g.quaternion.setFromUnitVectors(V(0,1,0),A.clone().sub(g.position).normalize());g.rotateX(0);const kn=g.position.clone().add(A.clone().sub(g.position).normalize().multiplyScalar(g.r*1.27));r.fad[i].setze(u=>A.clone().lerp(kn,u).add(V(.006*sin(u*PI*2+t),0,0)))});
    // Knoten nach oben: Ballonform zeigt im Bau nach unten, deshalb innen gedreht
    r.ball.forEach(g=>{const q=new T.Group();while(g.children.length)q.add(g.children[0]);q.rotation.x=PI;g.add(q)});r.ballons(0)}
  if(look)b.look('warm',{farbtreu:.72,bloom:.22,kontrast:1.02,vignette:.18});
  r.setze=(t,s={})=>{r.wimpel.forEach((w,i)=>w.setze(t+i*3));if(r.schaukel)r.schaukel.rotation.x=.10*sin(t*1.7);if(r.ballons&&!s.eigen)r.ballons(t,s.stoss);if(r.torte)r.torte.setze(t,{an:1,lang:1,...s.kerzen});if(b.sonne)b.sonne.intensity=3.3*.95*(1+.02*sin(t*.7))};
  return r}
