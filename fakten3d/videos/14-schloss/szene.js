import {T,V,kf,lerp,clamp,stufe,feder,zufall,malTex} from 'fakten3d';
import {Mensch} from 'mensch';
const PI=Math.PI;
// ---------- Maße des Stiftzylinders (Schlüsselachse = x, Schnittebene z=0, Kernmitte y=0). 0,5 mm = HALB
const PX=[-.6,-.3,0,.3,.6],RK=.42,RS=.085,RB=.096,YB=-.3,LG=.42,OBEN=1.42,HALB=.045,FALSCH=3;
const KERBE=[-.02,-.17,.03,-.12,-.07],KERBE_F=KERBE.map((c,i)=>i===FALSCH?c+HALB:c),LK=KERBE.map(c=>RK-c);
const YMAX=.1,SPITZE=.92,UNTEN=-.37;
// Oberkante des Schlüssels: EINE Funktion für Geometrie und Stifthöhe
const profil=(c,x)=>{if(x>SPITZE)return -9;let y=Math.min(YMAX,-.34+(SPITZE-x)*1.1);for(let i=0;i<5;i++)y=Math.min(y,c[i]+Math.max(0,Math.abs(x-PX[i])-.04)*1.2);return y};
// Höhe der (kegeligen) Stiftspitze an Schlüsselstelle x
const auflage=(c,x)=>{let y=YB;for(let d=-RS;d<=RS+1e-6;d+=.005)y=Math.max(y,profil(c,x+d)-Math.max(0,Math.abs(d)-.03)*1.3);return y};
const F={rot:'#e8291f',blau:'#1c6cf0',silber:'#eef2f5',messing:'#f0b92e',messingD:'#a8741a',stahl:'#93a1b1',stahlD:'#66737f',schl:'#e9eef2',gut:'#2bf07a',boes:'#ff2d20'};
const M=(b)=>b._m||(b._m={rot:b.mat(F.rot,{rau:.3,lack:.6}),blau:b.mat(F.blau,{rau:.3,lack:.6}),silber:b.mat(F.silber,{rau:.25,metall:.45}),messing:b.mat(F.messing,{rau:.38,metall:.25}),messingD:b.mat(F.messingD,{rau:.6,metall:.1}),stahl:b.mat(F.stahl,{rau:.5,metall:.2}),stahlD:b.mat(F.stahlD,{rau:.6,metall:.15}),schl:b.mat(F.schl,{rau:.28,metall:.35,lack:.4})});
const kernstift=(b,L,e,mat)=>b.dreh([[0,0],[.03,0],[RS,.0715],[RS,L-.012],[RS-.012,L],[0,L]],mat||M(b).rot.clone(),null,null,{eltern:e,seg:40});
const gehstift=(b,e,mat)=>b.dreh([[0,0],[RS-.012,0],[RS,.012],[RS,LG-.012],[RS-.012,LG],[0,LG]],mat||M(b).blau.clone(),null,null,{eltern:e,seg:40});
// Feder, deren Drahtdicke beim Stauchen gleich bleibt: nur die y-Werte ändern sich
function federNetz(b,e){const N=170,K=8,w=.0165,R=.064,W=7,P=[],Q=[],I=[];for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const a=i/N*W*2*PI,f=j/K*2*PI,r=R+w*Math.cos(f);P.push(r*Math.cos(a),0,r*Math.sin(a));Q.push(Math.cos(f)*Math.cos(a),Math.sin(f),Math.cos(f)*Math.sin(a));if(i<N&&j<K){const o=i*(K+1)+j;I.push(o,o+1,o+K+1,o+1,o+K+2,o+K+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);const m=b.netz(g,M(b).silber.clone(),null,null,e);m.material.side=T.DoubleSide;m.frustumCulled=false;
  m.spann=(u,o)=>{const p=g.attributes.position;for(let i=0,n=0;i<=N;i++){const c=clamp((i/N*W-.5)/(W-1));for(let j=0;j<=K;j++,n++)p.setY(n,u+w+(o-u-2*w)*c+w*Math.sin(j/K*2*PI))}p.needsUpdate=true};m.spann(0,1);return m}
function schluessel(b,c,e,{von=-1.1,reide=true}={}){const g=new T.Group(),m=M(b).schl,pts=[[von,UNTEN]];pts.push([SPITZE-.03,UNTEN],[SPITZE,-.34]);for(let x=SPITZE-.005;x>von;x-=.01)pts.push([x,profil(c,x)]);pts.push([von,profil(c,von)]);
  b.form(pts,.13,m,[0,0,-.065],null,{fase:0,eltern:g});b.quader(SPITZE-.16-von,.03,.136,M(b).stahl,[(SPITZE-.16+von)/2,-.285,0],null,{r:.004,eltern:g});
  if(reide){b.quader(.2,.72,.15,m,[-1.2,-.13,0],null,{r:.03,eltern:g});const o=[],l=[];for(let i=0;i<48;i++){const a=i/48*2*PI;o.push([-1.72+.5*Math.cos(a),-.13+.5*Math.sin(a)]);l.push([-1.98+.1*Math.cos(-a),-.13+.1*Math.sin(-a)])}b.form(o,.11,m,[0,0,-.055],null,{fase:.02,loecher:[l],eltern:g})}
  e.add(g);return g}
const kerbenblock=(b,y0,y1,x0,x1,D,mat,e,xs=PX,rb=RB)=>{const p=[[x0,0]];for(const X of xs)for(let i=0;i<=14;i++){const a=PI-i/14*PI;p.push([X+rb*Math.cos(a),rb*Math.sin(a)])}p.push([x1,0],[x1,D],[x0,D]);return b.form(p,y1-y0,mat,[0,y0,0],[-PI/2,0,0],{fase:0,eltern:e})};
// Längsschnitt: hintere Hälfte von Gehäuse und Kern, Stifte ganz. setze(s): s=Schlüsselweg (0=drin, null=kein Schlüssel)
function laengs(b,{y=.66,kerben=KERBE,mit=true,linie=true,D=.6}={}){const g=new T.Group();g.position.y=y;b.add(g);const m=M(b);
  kerbenblock(b,RK+.004,OBEN,-1,1,D,m.stahl,g);b.quader(2,.14,D,m.stahl,[0,OBEN+.07,-D/2],null,{r:.004,eltern:g});b.quader(2,.2,D,m.stahl,[0,-RK-.115,-D/2],null,{r:.004,eltern:g});b.quader(.05,.86,D,m.stahl,[.975,-.0,-D/2],null,{r:.003,eltern:g});
  b.quader(.03,OBEN+.6,D-.02,m.stahlD,[1.0,.4,-D/2-.01],null,{r:.003,eltern:g});
  kerbenblock(b,.135,RK-.004,-1,.945,.3,m.messing,g);b.quader(1.945,.045,.3,m.messing,[-.0275,-RK+.0225,-.15],null,{r:.003,eltern:g});b.quader(1.945,.53,.2,m.messingD,[-.0275,-.12,-.2],null,{r:.003,eltern:g});
  // Stirnseite links: Gehäusering + Kernscheibe mit Schlitz
  const hr=[],n=24;for(let i=0;i<=n;i++){const a=-PI/2+i/n*PI;hr.push([Math.max(0,.43*Math.cos(a)),.43*Math.sin(a)])}const aus=[[0,-.62],[.45,-.62],[.45,1.56],[0,1.56]];b.form([...aus,...hr.slice().reverse()],.06,m.stahl,[-1.06,0,0],[0,PI/2,0],{fase:0,eltern:g});
  const ks=[[.0951,-.385]];for(let i=0;i<=n;i++){const a=-PI/2+i/n*PI;const p=[Math.max(0,RK*Math.cos(a)),RK*Math.sin(a)];ks.push(p)}const kp=[[0,-.385],[0,-RK],...ks.slice(2),[0,.135],[.0951,.135],[.0951,-.385]];b.form(kp,.1,m.messing,[-1.1,0,0],[0,PI/2,0],{fase:0,eltern:g});
  const st=PX.map((X,i)=>{const r=kernstift(b,LK[i],g),l=gehstift(b,g),f=federNetz(b,g);for(const q of [r,l,f])q.position.x=X;return{r,l,f}});
  const key=mit?schluessel(b,kerben,g):null;let li=null;if(linie){li=b.quader(2.14,.017,.012,b.leucht('#ffffff'),[-.02,RK,.1],null,{r:.004,eltern:g});li.castShadow=false}
  const hoehe=(s,i)=>s===null?YB:auflage(kerben,PX[i]-s);
  return{g,st,key,li,hoehe,setze(s,vor){if(key){key.visible=s!==null;if(s!==null)key.position.x=s}st.forEach((q,i)=>{const h=hoehe(s,i),o=h+LK[i];q.r.position.y=h;q.l.position.y=o;q.f.spann(o+LG,OBEN)})}}}
// Querschnitt durch Stift i, Blick auf den Schlüsselkanal. Vorne = +z; Kern, Schlüssel und Kernstift hängen in k und drehen gemeinsam
function quer(b,i,{y=.74,kerben=KERBE,mit=true}={}){const g=new T.Group(),k=new T.Group();g.position.y=y;b.add(g);g.add(k);const m=M(b);
  const kreis=(r,a0,a1,n=56)=>Array.from({length:n+1},(_,j)=>{const a=lerp(a0,a1,j/n);return[r*Math.cos(a),r*Math.sin(a)]});const Q=RK+.006,al=Math.asin(RB/Q);
  const au=[...kreis(.72,PI*.68,PI*2.32),[.36,1.56],[-.36,1.56]];// Gehäuse: Ring + Turm
  b.form(au,.1,m.stahl,[0,0,-.1],null,{fase:0,eltern:g,loecher:[[[RB,OBEN],[RB,Q*Math.cos(al)],...kreis(Q,PI/2-al,-PI*1.5+al),[-RB,OBEN]]]});
  b.form(au,.5,m.stahl,[0,0,-.6],null,{fase:0,eltern:g,loecher:[kreis(Q,2*PI,0)]});
  b.quader(1.5,.12,.9,m.stahlD,[0,-.68,-.3],null,{r:.02,eltern:g});
  const ak=Math.asin(RB/RK),sl=.075;b.form([...kreis(RK,PI/2+ak,PI*2.5-ak),[RB,YB],[sl,YB],[sl,-.385],[-sl,-.385],[-sl,YB],[-RB,YB]],.1,m.messing,[0,0,-.1],null,{fase:0,eltern:k});
  b.form(kreis(RK,0,2*PI),.5,m.messing,[0,0,-.6],null,{fase:0,eltern:k,loecher:[[[-sl,-.385],[-sl,.135],[sl,.135],[sl,-.385]]]});b.quader(.15,.53,.02,m.messingD,[0,-.12,-.45],null,{eltern:k});
  const r=kernstift(b,LK[i],k),l=gehstift(b,g),f=federNetz(b,g);const h=mit?auflage(kerben,PX[i]):YB;r.position.y=h;l.position.y=h+LK[i];f.spann(h+LK[i]+LG,OBEN);
  if(mit){const s=schluessel(b,kerben,k,{von:PX[i],reide:false});s.rotation.y=PI/2;s.position.z=PX[i]+.005;s.scale.x=1}
  const ri=b.netz(new T.TorusGeometry(RK+.002,.009,8,80),b.leucht('#ffffff'),[0,0,.012],null,g);ri.castShadow=false;
  return{g,k,r,l,f,ri,h}}
const bogen=(b,e,r,a0,a1,farbe,z=.1)=>{const q=new T.Group(),m=b.leucht(farbe),n=20,p=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);p.push([r*Math.cos(a),r*Math.sin(a),0])}b.rohr(p,.026,m,{eltern:q,seg:40}).castShadow=false;const s=Math.sign(a1-a0),c=b.netz(new T.ConeGeometry(.075,.15,24),m,[r*Math.cos(a1),r*Math.sin(a1),0],[0,0,a1+(s>0?0:PI)],q);c.castShadow=false;q.position.z=z;e.add(q);return q};
const studio=(b,f,{y=1,w=2.2,um=.75}={})=>{b.studio(f);b.licht({sonne:[-2.2,4.5,5.5],weite:w,ziel:[0,y,0],umgebung:um,staerke:2.6})};
// Hand kneift Schlüssel: Handgelenk so verschieben, dass die Mitte zwischen Daumen- und Zeigefingerkuppe auf ziel liegt
function kneif(m,n,ziel,op,w={}){const z=ziel.clone(),h=z.clone();const setz=()=>{m.hand(n,h,op);m.finger(n,.85,{zei:.62,mit:.75,dau:.55,...w})};setz();for(let i=0;i<3;i++){m.updateMatrixWorld(true);const a=m.k['zei3_'+n].getWorldPosition(V()),b=m.k['dau3_'+n].getWorldPosition(V());h.add(z.clone().sub(a.add(b).multiplyScalar(.5)));setz()}}

// Faust um einen Stab: Punkt vor der Handfläche auf ziel legen
function faust(m,n,ziel,op,w=.9,A=.075,B=.03,D=-.8){const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,w,{dau:D});m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}}
// Haut, die unter dem Kurzarm liegt, nicht zeichnen (sonst scheint sie an der Achsel durch); Maße = Bindepose aus mensch.js
function ohneAchsel(m,bis=.135){const q=m.teile.haut.material,alt=q.onBeforeCompile;q.customProgramCacheKey=()=>'ohneAchsel'+bis;q.onBeforeCompile=(s,r)=>{alt.call(q,s,r);s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vBind;void main() {vBind=position;');s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vBind;void main() {if(vBind.y>.9&&vBind.y<1.43&&(abs(vBind.x)-.166-(vBind.y-1.392))*.7071<'+bis+')discard;')}}
// Sandalenriemen über den hautfarbenen Fuß
function sandalen(b,m){const l=b.mat('#5e3a1c',{rau:.7});for(const n of ['l','r'])for(const [y,z,a,w,h] of [[-.032,.085,0,.05,.036],[-.012,.03,.5,.043,.05]]){const t=b.netz(new T.TorusGeometry(1,.13,8,36),l,[0,y,z],[-a,0,0],m.k['fu_'+n]);t.scale.set(w,h,.05)}}
const PERS={haut:'mittel',haar:'lang',frau:true,haarfarbe:'#5b2f17',oben:'#ffcf33',aermel:'lang',unten:'#2f4a7a',schuhe:'#ffffff'};
const ROEM={haut:'braun',haar:'kurz',haarfarbe:'#1d130d',bart:'voll',oben:'#efe3c8',aermel:'kurz',unten:'#efe3c8',rock:true,schuhe:'#955734',sohle:'#5e3a1c',nase:.8};

export default{stimmung:'neugier',szenen:[
 {name:'Hook Haustür aufgeschnitten',ab:{satz:0},bau(b){b.himmel('#58a9ee','#e6f3f8');b.licht({sonne:[-3.5,4.5,5.5],weite:3.4,ziel:[0,.4,0],umgebung:.75,staerke:2.6});const o=laengs(b,{y:0,D:.6});
   const holz=b.stoff('holz',{wdh:[1,.5],farbe:'#ffd9a8'}),lack=b.mat('#d8342c',{rau:.4,lack:.5});
   for(const [y,h] of [[3.56,4],[-2.62,4]]){b.quader(1.94,h,4,holz,[.0,y,-2],null,{r:.004});b.quader(.07,h,4,lack,[-1.0,y,-2],null,{r:.004});b.quader(.07,h,4,b.mat('#f6efe2'),[1.0,y,-2],null,{r:.004})}
   b.quader(2.07,2.3,3.34,lack,[-.0,.5,-2.33],null,{r:.002});b.quader(.09,1.3,1.6,b.mat('#b8241d'),[-1.03,3.1,-2.3],null,{r:.03});
   const kl=b.mat('#f4f6f8',{metall:.3,rau:.25});b.zylinder(.2,.1,kl,[-1.08,2.15,-1.15],[0,0,PI/2]);b.rohr([[-1.1,2.15,-1.15],[-1.5,2.15,-1.15],[-1.58,2.15,-1.3],[-1.58,2.15,-2.8]],.1,kl);
   const m=new Mensch({...PERS});m.scale.multiplyScalar(15);b.add(m);
   return t=>{const s=kf(t,[[0,-1.02],[1.55,0]],u=>u*(1.5-.5*u));o.setze(s);m.position.set(-9.5+s,-19,-1);m.rotation.y=PI/2;m.pose({});kneif(m,'l',V(-1.98+s,-.2,0),{finger:[1,.05,-.12],flaeche:[.1,0,1],ellbogen:[-1,-1,.2]});b.kamera(kf(t,[[0,[-4.7,2.0,7.4]],[2,[-3.9,1.7,8.1]]]),kf(t,[[0,[-.6,-.1,0]],[2,[-.62,-.12,0]]]),32,{t})}}},
 {name:'Aufschließen',ab:{satz:0,wort:'wenn'},bau(b){b.himmel('#4d9be6','#e3f0f7');b.licht({sonne:[4,5,3.5],weite:2.6,ziel:[.3,1.2,0],umgebung:.7});b.boden(b.stoff('pflaster',{wdh:[24,24]}));
   const w=b.stoff('ziegel',{wdh:[1.6,1.6]});b.quader(.4,4,3,w,[-.2,2,-2.1]);b.quader(.4,1.6,2.2,w,[-.2,3.0,0]);b.quader(.4,4,3,w,[-.2,2,2.1]);
   const tm=b.mat('#d8342c',{rau:.4,lack:.5});b.quader(.1,2.2,1.2,tm,[-.12,1.1,0]);for(const [y,h] of [[1.62,.7],[.6,.75]])b.quader(.03,h,.8,b.mat('#b8241d'),[-.075,y,-.08],null,{r:.01});for(const z of [-.61,.61])b.quader(.16,2.3,.08,b.mat('#f6f1e6'),[-.06,1.15,z]);
   const kl=b.mat('#f4f6f8',{metall:.3,rau:.25});b.quader(.02,.3,.07,kl,[-.06,1.12,.42],null,{r:.008});b.rohr([[-.06,1.2,.42],[.0,1.2,.42],[.02,1.2,.4],[.02,1.2,.27]],.012,kl);b.zylinder(.02,.03,b.mat(F.messing,{metall:.3,rau:.3}),[-.045,1.05,.42],[0,0,PI/2]);
   const k=new T.Group(),km=b.mat('#f4f7fa',{rau:.25,lack:.5});b.add(k);b.quader(.1,.017,.006,km,[0,0,0],null,{r:.001,eltern:k});for(let i=0;i<5;i++)b.zylinder(.0045,.0062,km,[-.036+i*.013,.0085,0],[PI/2,0,0],{seg:4,eltern:k});b.quader(.012,.034,.01,km,[.05,0,0],null,{r:.002,eltern:k});b.zylinder(.033,.009,b.mat('#19c3b2',{rau:.35,lack:.6}),[.086,0,0],[PI/2,0,0],{eltern:k});b.netz(new T.TorusGeometry(.016,.0022,8,30),b.mat('#ffb01f'),[.098,-.035,0],null,k);b.quader(.032,.05,.01,b.mat('#ffd21f'),[.1,-.072,0],null,{eltern:k});
   const m=new Mensch(PERS);b.add(m);ohneAchsel(m,.44);
   return t=>{const s=kf(t,[[.1,.075],[1.25,-.045]]),d=0;k.position.set(-.005+s,1.05,.42);m.position.set(.6,0,.32);m.rotation.y=-PI/2;m.stehen(t,{beugen:.12});kneif(m,'l',V(.105+s,1.046,.424),{finger:[-1,-.05,-.1],flaeche:[.1,0,-1],ellbogen:[.5,-1,.6]},{dau:-.8});m.schau([0,1.05,.42],.75);m.mimik({laecheln:.5,lid:m.blinzeln(t)});b.kamera(kf(t,[[0,[1.0,1.45,2.5]],[1.8,[.62,1.3,1.6]]]),kf(t,[[0,[.27,1.09,.3]],[1.8,[.14,1.02,.4]]]),36,{t})}}},
 {name:'Stifte aus zwei Teilen',ab:{satz:1},bau(b){studio(b,'#2f8f9d');const o=laengs(b,{mit:false}),tj=b.zeit(1,'jeder')-.25;
   return t=>{o.setze(null);o.li.visible=false;const z=stufe(tj,tj+.55,t),a=stufe(tj+.5,tj+.95,t);o.st.forEach((q,i)=>{const p=t-.25-i*.24,g=p>0&&p<.55?Math.sin(p/.55*PI):0;for(const e of [q.r,q.l]){e.position.z=.14*g;e.scale.setScalar(1);e.material.emissive.set(e===q.r?F.rot:F.blau);e.material.emissiveIntensity=.55*g}});const q=o.st[2];q.r.position.z+=1.5*z;q.l.position.z+=1.5*z;q.l.position.y+=.3*z+.2*a;q.r.position.y+=.3*z-.04*a;q.l.rotation.y=q.r.rotation.y=t;
     b.kamera(kf(t,[[0,[-1.6,2.0,7.2]],[tj,[-.5,1.7,6.6]],[tj+1,[.15,1.6,5.4]],[tj+2,[-.25,1.55,5.0]]]),kf(t,[[0,[0,.5,0]],[tj,[0,.55,0]],[tj+1,[0,.72,.8]]]),32,{t})}}},
 {name:'Federn drücken',ab:{satz:2},bau(b){studio(b,'#f08a3c');const o=laengs(b,{mit:false});const p=PX.map(x=>b.pfeil([x,0,0],[x,-.34,0],'#ffffff',.02,{eltern:o.g}));
   return t=>{const e=stufe(.15,.55,t)-.0;o.setze(null);o.st.forEach((q,i)=>{const z=stufe(.12+i*.1,.42+i*.1,t),h=lerp(.42,YB,z)+(z<1?0:.05*Math.exp(-(t-.42-i*.1)*9)*Math.abs(Math.sin((t-.42-i*.1)*18))),k=Math.max(YB,h-0);const oo=Math.min(k+LK[i],.72);q.r.position.y=oo-LK[i];q.l.position.y=oo;q.f.spann(oo+LG,OBEN);p[i].position.set(PX[i],OBEN+.72-.1*Math.abs(Math.sin(t*6-i*.5)),.05)});b.kamera(kf(t,[[0,[.9,2.2,7.2]],[2,[.3,1.8,6.7]]]),kf(t,[[0,[0,.95,0]],[2,[0,.95,0]]]),32,{t})}}},
 {name:'Blockiert',ab:{satz:2,wort:'und'},bau(b){studio(b,'#5b55b8');const o=quer(b,2,{mit:false}),B=bogen(b,o.g,.57,PI*.2,-PI*.22,F.boes,.03);
   return t=>{const w=Math.sin(t*17)*stufe(0,.15,t)*(.55+.45*Math.sin(t*4.4));o.k.rotation.z=-.019*w-.004;o.l.material.emissive.set(F.blau);o.l.material.emissiveIntensity=.25+.25*Math.sin(t*12);o.ri.material.color.set(Math.sin(t*12)>-.2?F.boes:'#ffffff');B.rotation.z=-.05*w;b.kamera(kf(t,[[0,[-1.5,1.9,6.2]],[1.6,[-.8,1.6,5.4]]]),[0,.6,0],32,{t,schuettel:.008*Math.abs(w)})}}},
 {name:'Schlüssel hebt Stifte',ab:{satz:3},bau(b){studio(b,'#2b7fc4');const o=laengs(b);
   return t=>{const s=kf(t,[[0,-1.62],[3.0,0]],u=>u*(1.35-.35*u));o.setze(s);b.kamera(kf(t,[[0,[-1.9,1.9,7.2]],[3.5,[-.5,1.45,6.4]]]),kf(t,[[0,[-.3,.5,0]],[3.5,[-.12,.52,0]]]),32,{t})}}},
 {name:'Alle auf einer Höhe',ab:{satz:3,wort:'dass'},bau(b){studio(b,'#1f9a63');const o=laengs(b),tl=b.zeit(3,'Trennlinien')-.1;const tr=b.quader(1,.026,.016,b.leucht(F.gut),[0,RK,.104],null,{r:.004,eltern:o.g});tr.castShadow=false;const ri=PX.map(x=>{const r=b.netz(new T.TorusGeometry(.125,.013,10,40),b.leucht(F.gut),[x,RK,.12],null,o.g);r.castShadow=false;return r});
   return t=>{o.setze(0);o.li.visible=false;const u=stufe(tl,tl+.9,t);tr.scale.x=Math.max(.001,2.2*u);tr.position.x=-1.1+1.1*u;ri.forEach((r,i)=>{const z=clamp((t-tl-.1-i*.16)/.35);r.visible=z>0;r.scale.setScalar(Math.max(.01,feder(z))*(1+.06*Math.sin(t*7-i)))});b.kamera(kf(t,[[0,[-1.1,1.6,6.5]],[3.2,[.5,1.35,5.9]]]),[0,.6,0],32,{t})}}},
 {name:'Kern dreht',ab:{satz:4},bau(b){studio(b,'#7a4fc0');const o=quer(b,2),B=bogen(b,o.g,.57,PI*.3,-PI*.28,F.gut,.03);
   return t=>{const d=kf(t,[[.25,0],[2.2,PI*.62]]);o.k.rotation.z=-d;o.ri.material.color.set(F.gut);B.rotation.z=-.12*Math.sin(t*5);b.kamera(kf(t,[[0,[-1.6,2.0,6.0]],[2.6,[1.0,1.7,5.5]]]),[0,.6,0],32,{t})}}},
 {name:'Halber Millimeter falsch',ab:{satz:5},bau(b){studio(b,'#e0a21c');const o=laengs(b,{kerben:KERBE_F}),X=PX[FALSCH],y0=KERBE[FALSCH],th=b.zeit(5,'halben')-.15;
   const ms=b.leucht(F.boes),a=b.quader(.3,.01,.01,ms,[X,RK,.105],null,{r:.002,eltern:o.g}),c=b.quader(.3,.01,.01,ms,[X,RK+HALB,.105],null,{r:.002,eltern:o.g});for(const q of [a,c])q.castShadow=false;
   const s=b.schrift('0,5 mm',{hoehe:.13,farbe:'#ffffff',rand:'#c01208',pos:[0,0,0],immerVorn:true}),ri=b.netz(new T.TorusGeometry(.17,.014,10,48),ms,[X,RK+.02,.13],null,o.g);ri.castShadow=false;const rk=b.netz(new T.TorusGeometry(.105,.012,10,48),ms,[X,y0+HALB+.01,.13],null,o.g);rk.castShadow=false;
   return t=>{o.setze(kf(t,[[0,-.5],[.55,0]]));const z=clamp((t-th)/.35);s.visible=z>0;s.position.set(X-.02,.66+RK+.31,.3);s.scale.setScalar(Math.max(.01,feder(z)));a.visible=c.visible=t>th;const r=clamp((t-.6)/.3);rk.visible=r>0;rk.scale.setScalar(Math.max(.01,feder(r))*(1+.06*Math.sin(t*8)));ri.visible=t>th;ri.scale.setScalar(Math.max(.01,feder(z)));b.kamera(kf(t,[[0,[-.4,1.5,5.2]],[.9,[.1,1.25,3.9]],[3.2,[.35,1.15,3.3]]]),kf(t,[[0,[0,.6,0]],[.9,[.2,.64,0]],[3.2,[.27,.68,0]]]),32,{t});s.quaternion.copy(b.cam.quaternion)}}},
 {name:'Ein Stift blockiert',ab:{satz:5,wort:'blockiert'},bau(b){studio(b,'#c8452f');const o=quer(b,FALSCH,{kerben:KERBE_F}),B=bogen(b,o.g,.57,PI*.2,-PI*.22,F.boes,.03);o.r.material.emissive.set(F.rot);
   return t=>{const w=Math.sin(t*19)*stufe(0,.12,t)*(.5+.5*Math.abs(Math.sin(t*2.6)));o.k.rotation.z=-.02*w;o.r.material.emissiveIntensity=.3+.3*Math.sin(t*12);o.ri.material.color.set(Math.sin(t*12)>-.2?'#ffe11a':'#ffffff');B.rotation.z=-.06*w;b.kamera(kf(t,[[0,[1.4,1.9,5.9]],[2.4,[.4,1.5,3.7]]]),kf(t,[[0,[0,.62,0]],[2.4,[0,.86,0]]]),32,{t,schuettel:.008*Math.abs(w)})}}},
 {name:'Römisches Ägypten',ab:{satz:6},bau(b){return dorf(b)}},
 {name:'Holzschloss',ab:{satz:7,wort:'Türschlösser'},bau(b){return holzschloss(b)}}
],ton:[
 {sfx:'whoosh',ab:{satz:0},vol:.4,versatz:-.1},...[0,1,2,3].map(i=>({sfx:'klick',ab:{satz:0},vol:.5,versatz:.05+i*.3})),{sfx:'klack',ab:{satz:0,wort:'reinsteckst'},vol:.5,versatz:-.15},{sfx:'plopp',ab:{satz:1,wort:'jeder'},vol:.5},{sfx:'boing',ab:{satz:2},vol:.35,versatz:.25},{sfx:'metall',ab:{satz:2,wort:'blockiert'},vol:.5},
 ...[0,1,2,3].map(i=>({sfx:'klick',ab:{satz:3},vol:.45,versatz:.4+i*.42})),{sfx:'ding',ab:{satz:3,wort:'Trennlinien'},vol:.45},{sfx:'klack',ab:{satz:4},vol:.6,versatz:.35},{sfx:'falsch',ab:{satz:5,wort:'halben'},vol:.4},{sfx:'metall',ab:{satz:5,wort:'blockiert'},vol:.6},{sfx:'wind',ab:{satz:6},vol:.4},{sfx:'holz',ab:{satz:7,wort:'Stiften'},vol:.6,versatz:-.1},{sfx:'holz',ab:{satz:8,wort:'Holz'},vol:.7}]};
// ---------- Römisches Ägypten: Lehmziegelhaus mit Holztür
const lehm=(b,wdh)=>{const t=malTex('lehmziegel',512,512,(g,w,h)=>{g.fillStyle='#b98a58';g.fillRect(0,0,w,h);for(let r=0;r<12;r++)for(let c=-1;c<=6;c++){const i=r*9+((c+6)%6);g.fillStyle=`hsl(${31+zufall(i)*5},${44+zufall(i,2)*10}%,${58+zufall(i,3)*9}%)`;g.beginPath();g.roundRect((c+(r%2)*.5)*w/6+3,r*h/12+3,w/6-5,h/12-5,6);g.fill()}for(let i=0;i<2500;i++){g.fillStyle=i%2?'rgba(90,55,25,.18)':'rgba(255,235,195,.22)';g.fillRect(zufall(i,4)*w,zufall(i,5)*h,1+zufall(i,6)*7,1.5)}},{wdh});return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.5,roughness:.95})};
function palme(b,x,z,h,s=0){const p=[];for(let i=0;i<=6;i++)p.push([x+.35*Math.sin(i/6*1.6+s)*i/6,h*i/6,z]);b.rohr(p,.15,b.stoff('rinde',{wdh:[8,2],farbe:'#e0b98c'}));const o=p[6],m=b.mat('#4f9a35',{rau:.7,side:T.DoubleSide});
  const g=new T.PlaneGeometry(.5,2.3,4,14);{const q=g.attributes.position;for(let i=0;i<q.count;i++){const u=(q.getY(i)+1.15)/2.3,w=q.getX(i)*Math.sin(Math.min(1,u*1.15+.08)*PI)**.6*(1-.45*(Math.round(u*14)%2));q.setXYZ(i,w,.75*Math.sin(u*2.1)-1.25*u*u*u-.35*Math.abs(w),u*1.9)}g.computeVertexNormals()}
  for(let i=0;i<13;i++){const f=b.netz(g,m,[o[0],o[1]-.05,z],[(i%3-1)*.28,0,0]);f.rotation.set((i%3-1)*.3,i/13*2*PI+s,0,'YXZ')}for(let i=0;i<9;i++)b.kugel(.07,b.mat('#a8481c'),[o[0]+.2*Math.cos(i*2.1),o[1]-.25-.1*(i%3),z+.2*Math.sin(i*2.1)])}
function holzkey(b,mat,e){b.quader(.46,.036,.04,mat,[-.02,0,0],null,{r:.012,eltern:e});b.zylinder(.021,.2,mat,[-.17,0,0],[0,0,PI/2],{eltern:e,seg:24});for(const x of [.11,.145,.18])b.zylinder(.008,.05,mat,[x,.04,0],null,{eltern:e,seg:14})}
function dorf(b){b.himmel('#3f97e2','#ffe9c4',{nebel:.006});b.licht({sonne:[-3.5,5,5],farbe:'#ffe9c8',weite:5,ziel:[0,1,0],umgebung:.6,staerke:3.2});b.boden(b.stoff('sand',{wdh:[26,26]}));
  const w=lehm(b,[1.5,1.5]),wk=lehm(b,[.45,1.5]),putz=b.mat('#e9cb98',{rau:.95});
  // Haus mit Türöffnung x -.45…65
  b.quader(2.2,3,.5,w,[-1.55,1.5,-.29],null,{r:.03});b.quader(1.5,3,.5,wk,[1.4,1.5,-.29],null,{r:.03});b.quader(1.12,.9,.5,wk,[.1,2.55,-.29],null,{r:.02});b.quader(5.0,.14,.75,putz,[-.22,3.05,-.29],null,{r:.04});for(let i=0;i<7;i++)b.zylinder(.055,.5,b.mat('#7a4a22'),[-2.2+i*.7,2.72,.1],[PI/2,0,0]);
  const hz=b.stoff('holz',{wdh:[.4,1],farbe:'#d9a066'}),hd=b.stoff('holz',{wdh:[1,.4],farbe:'#a86b38'}),hh=b.stoff('holz',{wdh:[.6,.6],farbe:'#ffe9c0'});hh.color.multiplyScalar(2.1);hz.color.multiplyScalar(1.25);
  for(let i=0;i<4;i++)b.quader(.247,2.16,.06,hz,[-.29+i*.25,1.09,-.12],null,{r:.012});for(const y of [.35,1.78])b.quader(1,.13,.04,hd,[.085,y,-.075]);b.quader(1.14,2.2,.04,hd,[.09,1.1,-.18]);b.quader(.1,2.2,.2,hd,[.66,1.1,-.08]);b.quader(.1,2.2,.2,hd,[-.48,1.1,-.08]);b.quader(1.3,.12,.24,hd,[.09,2.16,-.08]);
  // Schloss: Block auf der Tür, Riegel läuft durch ihn in die Lasche am Pfosten
  b.quader(.26,.36,.13,hd,[.36,1.2,-.03],null,{r:.02});b.quader(.09,.22,.14,hd,[.64,1.14,.06],null,{r:.015});b.quader(.58,.1,.075,hh,[.4,1.13,.06],null,{r:.012});b.quader(.26,.06,.16,hd,[.36,1.045,-.01],null,{r:.015});b.quader(.26,.1,.16,hd,[.36,1.24,-.01],null,{r:.015});
  // Dorf dahinter
  for(const [x,z,q,h,t] of [[-5.2,-3.5,3.4,2.6,3],[4.6,-3.2,3,2.5,3],[-3.6,-8,3.4,4.2,3],[3.4,-9,3.2,3.8,3],[7.5,-8,4,3,3]])b.quader(q,h,t,w,[x,h/2,z],null,{r:.04});palme(b,-3.0,-2.2,4.4);palme(b,2.9,-1.9,4.0,1.4);palme(b,4.8,1.0,3.6,2.3);
  for(const [x,z,k] of [[1.15,.35,1],[1.5,.55,.75]])b.dreh([[0,0],[.1,0],[.2,.2],[.21,.33],[.1,.5],[.09,.56],[.13,.6],[.1,.6],[.06,.5],[0,.5]].map(q=>q.map(v=>v*k)),b.mat('#cf6a35',{rau:.8}),[x,0,z]);
  const key=new T.Group();b.add(key);holzkey(b,hh,key);const m=new Mensch(ROEM);b.add(m);ohneAchsel(m);sandalen(b,m);const g=b.netz(new T.TorusGeometry(.15,.013,10,40),b.mat('#8a3a1e'),[0,.03,0],[PI/2,0,0],m.k.bauch);g.scale.set(1.08,.8,1);
  return t=>{const s=kf(t,[[.3,-.2],[2.3,0]])+.006*Math.sin(t*3);key.position.set(-.03+s,1.12,.06);m.position.set(-.68,0,.29);m.rotation.y=PI*.44;m.stehen(t,{beugen:.1});faust(m,'l',V(-.17+s,1.12,.06),{finger:[.5,-.85,.1],flaeche:[0,-.1,1],ellbogen:[-.5,-1,-.1]});m.schau([.2,1.1,.2],.7);m.mimik({laecheln:.35,lid:m.blinzeln(t,3)});b.kamera(kf(t,[[0,[1.9,1.8,5.3]],[1.5,[1.4,1.7,4.5]],[3.6,[.9,1.5,3.95]]]),kf(t,[[0,[-.05,1.16,0]],[1.5,[-.08,1.15,0]],[3.6,[-.12,1.08,0]]]),36,{t})}}
// ---------- Holzschloss im Schnitt: Fallstifte sperren den Riegel, Zapfen heben sie von unten, Riegel wird gezogen
function holzschloss(b){b.hintergrund('#4d8c94');b.licht({sonne:[-2.4,4.5,5.5],farbe:'#fff0d4',weite:2.6,ziel:[0,1,0],umgebung:.75,staerke:2.7});const g=new T.Group();g.position.y=1;b.add(g);const X=[-.46,-.2,.14,.46],R=.064,H=.23,W=.64;
  const st=(f,wdh=[.7,.5],k=1.7)=>{const m=b.stoff('holz',{wdh,farbe:f,rau:.75,tiefe:.6});m.color.multiplyScalar(k);return m},block=st('#c08a58'),rieg=st('#ffd9a0',[.7,.5],2),dunkel=st('#8a5a34',[.7,.5],1.2),key=st('#fff4d8',[.7,.5],2.6),stift=st('#ff5533',[1,.4],2.0),tuer=b.mat('#5f9fa8',{rau:.9});
  for(let i=0;i<9;i++)b.quader(.58,6,.1,tuer,[-2.4+i*.6,0,-.62],null,{eltern:g});
  kerbenblock(b,.256,1.15,-.8,.8,.45,block,g,X,.074);b.quader(1.6,.16,.45,block,[0,1.23,-.225],null,{r:.004,eltern:g});b.quader(1.6,.18,.45,block,[0,-.496,-.225],null,{r:.004,eltern:g});
  b.quader(.42,1.3,.45,dunkel,[1.27,.906,-.225],null,{r:.01,eltern:g});b.quader(.42,1.3,.45,dunkel,[1.27,-1.056,-.225],null,{r:.01,eltern:g});b.quader(.42,.7,.08,dunkel,[1.27,-.07,-.46],null,{eltern:g});
  const k=new T.Group();g.add(k);kerbenblock(b,.05,.25,-1.1,1.36,.42,rieg,k,X,.074);b.quader(2.46,.1,.42,rieg,[.13,-.35,-.21],null,{r:.004,eltern:k});b.quader(2.46,.36,.1,dunkel,[.13,-.125,-.37],null,{r:.004,eltern:k});b.quader(.6,.36,.32,rieg,[1.06,-.125,-.16],null,{r:.004,eltern:k});
  const s=new T.Group();g.add(s);b.quader(4.4,.1,.2,key,[-1.55,-.23,-.11],null,{r:.015,eltern:s});for(const x of X)b.zylinder(R-.006,.2,key,[x,-.08,-.064],null,{eltern:s,seg:24});
  const p=X.map(x=>b.dreh([[0,0],[R-.012,0],[R,.012],[R,.488],[R-.012,.5],[0,.5]],stift,[x,.05,0],null,{eltern:g,seg:32}));
  const th=b.zeit(7,'Stiften')-.3,tz=b.zeit(8,'Holz')-.25;
  return t=>{const i=kf(t,[[0,-.62],[.62,0]]),h=H*stufe(th,th+.45,t),z=W*stufe(tz,tz+.7,t);k.position.x=-z;s.position.set(i-z,h,0);p.forEach(q=>{q.position.y=.05+Math.max(0,h-.0+(-.0))-(h>0?Math.min(h,.03):0)});b.kamera(kf(t,[[0,[-1.2,1.9,6.9]],[3.2,[.5,1.7,6.3]]]),[.12,.72,0],32,{t})}}
