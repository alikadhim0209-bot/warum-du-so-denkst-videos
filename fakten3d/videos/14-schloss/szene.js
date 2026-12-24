import {T,V,kf,lerp,clamp,stufe,feder,zufall,malTex} from 'fakten3d';
import {Mensch,KOERPERDATEN} from 'mensch';
import * as W from 'welt';
import {hookText} from './hooktext.js';
const PI=Math.PI;
// ---------- Maße des Stiftzylinders (Schlüsselachse = x, Schnittebene z=0, Kernmitte y=0). 0,5 mm = HALB
const PX=[-.6,-.3,0,.3,.6],RK=.42,RS=.085,RB=.096,YB=-.3,LG=.42,OBEN=1.42,HALB=.045,FALSCH=3;
const KERBE=[-.02,-.17,.03,-.12,-.07],KERBE_F=KERBE.map((c,i)=>i===FALSCH?c+HALB:c),LK=KERBE.map(c=>RK-c);
const YMAX=.1,SPITZE=.92,UNTEN=-.37;
// Oberkante des Schlüssels: EINE Funktion für Geometrie und Stifthöhe
const profil=(c,x)=>{if(x>SPITZE)return -9;let y=Math.min(YMAX,-.34+(SPITZE-x)*1.1);for(let i=0;i<5;i++)y=Math.min(y,c[i]+Math.max(0,Math.abs(x-PX[i])-.04)*1.2);return y};
// Höhe der (kegeligen) Stiftspitze an Schlüsselstelle x
const auflage=(c,x)=>{let y=YB;for(let d=-RS;d<=RS+1e-6;d+=.005)y=Math.max(y,profil(c,x+d)-Math.max(0,Math.abs(d)-.03)*1.3);return y};
const F={rot:'#c8101a',blau:'#1450c8',gut:'#39e27d',boes:'#ff4a35'};
// Feingefräste Schnittfläche: Schraffur wie in der technischen Zeichnung (Gehäuse /, Kern \\), Frässpuren und breite Glanzbänder
const striche=(g,w,h,n,s0,a0)=>{for(let i=0;i<n;i++){const y=zufall(i,s0)*h,x=zufall(i,s0+1)*w,l=80+zufall(i,s0+2)*500,a=a0*(.3+.7*zufall(i,s0+3));g.fillStyle=i%2?`rgba(255,255,255,${a})`:`rgba(40,44,50,${a})`;g.fillRect(x,y,l,1.4);g.fillRect(x-w,y,l,1.4)}};
const glanz=(g,w,h,a)=>{const v=g.createLinearGradient(0,0,w,0);for(const [p,c] of [[0,0],[.16,1],[.3,0],[.52,-.8],[.7,.7],[.82,-.2],[1,0]])v.addColorStop(p,c>0?`rgba(255,255,255,${a*c})`:`rgba(30,36,44,${-a*c})`);g.fillStyle=v;g.fillRect(0,0,w,h)};
const schnittTex=(art)=>malTex('schnitt'+art,1024,1024,(g,w,h)=>{g.fillStyle='#c6c6c6';g.fillRect(0,0,w,h);glanz(g,w,h,.42);striche(g,w,h,2600,1,.1);
  const n=16,d=art==='B'?-1:1;for(let i=-n;i<=2*n;i++){const x=i*w/n;for(const [o,c,b] of [[0,'rgba(38,42,48,.34)',2.6],[3,'rgba(255,255,255,.34)',2]]){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x+o,0);g.lineTo(x+o+d*w,h);g.stroke()}}},{wdh:[.62,.62]});
const schnitt=(art,farbe)=>{const t=schnittTex(art);return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.5,color:farbe,metalness:.78,roughness:.36})};
// Gebürstetes Metall (Bürstenstriche waagerecht)
const buerste=(farbe,rau=.34,me=.85)=>{const t=malTex('buerste',1024,1024,(g,w,h)=>{g.fillStyle='#d2d2d2';g.fillRect(0,0,w,h);glanz(g,w,h,.3);striche(g,w,h,5200,11,.13)},{wdh:[.7,.7]});return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.35,color:farbe,metalness:me,roughness:rau})};
const M=(b)=>b._m||(b._m={rot:b.mat(F.rot,{rau:.27,metall:.72,lack:.55}),blau:b.mat(F.blau,{rau:.27,metall:.72,lack:.55}),silber:b.mat('#d9dcdf',{rau:.2,metall:.95}),draht:b.mat('#c3c8cd',{rau:.24,metall:.95}),poliert:b.mat('#eef0f2',{rau:.14,metall:.9}),messing:buerste('#ffc94f',.3),messingD:buerste('#d9a03c',.42),stahl:buerste('#c3cbd2',0.34),stahlD:buerste('#727b85',0.42),schl:buerste('#dcd6c6',.28),schlF:buerste('#fffaee',.24),kante:b.mat('#f1f4f6',{rau:.2,metall:.85}),kanteM:b.mat('#ffdf93',{rau:.2,metall:.85}),grav:b.mat('#33383e',{rau:.7,metall:.3}),sH:schnitt('A','#c3ced8'),sK:schnitt('B','#ffce52')});
const blatt=(b,p,mat,z,e,loecher=[])=>{const f=new T.Shape(p.map(q=>new T.Vector2(...q)));loecher.forEach(l=>f.holes.push(new T.Path(l.map(q=>new T.Vector2(...q)))));const m=b.netz(new T.ShapeGeometry(f,24),mat,[0,0,z],null,e);m.castShadow=false;return m};
const re=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
// blanke Fasen an den Stirnkanten der Stifte: machen die Trennfuge sichtbar
const fasen=(b,m,ys)=>{for(const y of ys){const q=b.netz(new T.TorusGeometry(RS-.006,.0062,8,40),M(b).poliert,[0,y,0],[PI/2,0,0],m);q.castShadow=false}return m};
const kernstift=(b,L,e,mat)=>fasen(b,b.dreh([[0,0],[.03,0],[RS,.0715],[RS,L-.012],[RS-.012,L],[0,L]],mat||M(b).rot.clone(),null,null,{eltern:e,seg:40}),[L-.0065]);
const gehstift=(b,e,mat)=>fasen(b,b.dreh([[0,0],[RS-.012,0],[RS,.012],[RS,LG-.012],[RS-.012,LG],[0,LG]],mat||M(b).blau.clone(),null,null,{eltern:e,seg:40}),[.0065,LG-.0065]);
// Feder, deren Drahtdicke beim Stauchen gleich bleibt: nur die y-Werte ändern sich
function federNetz(b,e){const N=170,K=8,w=.0165,R=.064,W=7,P=[],Q=[],I=[];for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const a=i/N*W*2*PI,f=j/K*2*PI,r=R+w*Math.cos(f);P.push(r*Math.cos(a),0,r*Math.sin(a));Q.push(Math.cos(f)*Math.cos(a),Math.sin(f),Math.cos(f)*Math.sin(a));if(i<N&&j<K){const o=i*(K+1)+j;I.push(o,o+1,o+K+1,o+1,o+K+2,o+K+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);const m=b.netz(g,M(b).draht.clone(),null,null,e);m.material.side=T.DoubleSide;m.frustumCulled=false;
  m.spann=(u,o)=>{const p=g.attributes.position;for(let i=0,n=0;i<=N;i++){const c=clamp((i/N*W-.5)/(W-1));for(let j=0;j<=K;j++,n++)p.setY(n,u+w+(o-u-2*w)*c+w*Math.sin(j/K*2*PI))}p.needsUpdate=true};m.spann(0,1);return m}
function schluessel(b,c,e,{von=-1.1,reide=true}={}){const g=new T.Group(),m=M(b).schl,pts=[[von,UNTEN]];pts.push([SPITZE-.03,UNTEN],[SPITZE,-.34]);for(let x=SPITZE-.005;x>von;x-=.01)pts.push([x,profil(c,x)]);pts.push([von,profil(c,von)]);
  b.form(pts,.1,m,[0,0,-.05],null,{fase:0,eltern:g});b.form(pts.map(([x,y],i)=>[Math.min(x,SPITZE-.02),i<2||y<-.33?y:Math.max(UNTEN+.012,y-.024)]).map(([x,y])=>[x<=von+1e-6?von-.003:x,y]),.13,M(b).schlF,[0,0,-.065],null,{fase:0,eltern:g});b.quader(SPITZE-.16-von,.026,.134,M(b).stahlD,[(SPITZE-.16+von)/2,-.285,0],null,{r:.004,eltern:g});b.quader(SPITZE-.16-von,.006,.137,M(b).poliert,[(SPITZE-.16+von)/2,-.27,0],null,{r:.002,eltern:g});
  if(reide){b.quader(.2,.72,.15,m,[-1.2,-.13,0],null,{r:.03,eltern:g});const o=[],l=[];for(let i=0;i<48;i++){const a=i/48*2*PI;o.push([-1.72+.5*Math.cos(a),-.13+.5*Math.sin(a)]);l.push([-1.98+.1*Math.cos(-a),-.13+.1*Math.sin(-a)])}b.form(o,.1,M(b).schlF,[0,0,-.05],null,{fase:.028,loecher:[l],eltern:g});for(const z of [-.079,.079]){b.netz(new T.TorusGeometry(.4,.008,8,60),M(b).schl,[-1.72,-.13,z],null,g);b.netz(new T.TorusGeometry(.125,.012,8,40),M(b).poliert,[-1.98,-.13,z*.98],null,g)}}
  e.add(g);return g}
const kerbenblock=(b,y0,y1,x0,x1,D,mat,e,xs=PX,rb=RB)=>{const p=[[x0,0]];for(const X of xs)for(let i=0;i<=14;i++){const a=PI-i/14*PI;p.push([X+rb*Math.cos(a),rb*Math.sin(a)])}p.push([x1,0],[x1,D],[x0,D]);return b.form(p,y1-y0,mat,[0,y0,0],[-PI/2,0,0],{fase:0,eltern:e})};
// Längsschnitt: hintere Hälfte von Gehäuse und Kern, Stifte ganz. setze(s): s=Schlüsselweg (0=drin, null=kein Schlüssel)
function laengs(b,{y=.66,kerben=KERBE,mit=true,linie=true,D=.6,det=true}={}){const g=new T.Group();g.position.y=y;b.add(g);const m=M(b);
  kerbenblock(b,RK+.004,OBEN,-1,1,D,m.stahl,g);b.quader(2,.14,D,m.stahl,[0,OBEN+.07,-D/2],null,{r:.004,eltern:g});b.quader(2,.2,D,m.stahl,[0,-RK-.115,-D/2],null,{r:.004,eltern:g});b.quader(.05,.86,D,m.stahl,[.975,-.0,-D/2],null,{r:.003,eltern:g});
  b.quader(.03,OBEN+.6,D-.02,m.stahlD,[1.0,.4,-D/2-.01],null,{r:.003,eltern:g});
  kerbenblock(b,.135,RK-.004,-1,.945,.3,m.messing,g);b.quader(1.945,.045,.3,m.messing,[-.0275,-RK+.0225,-.15],null,{r:.003,eltern:g});b.quader(1.945,.53,.2,m.messingD,[-.0275,-.12,-.2],null,{r:.003,eltern:g});
  blatt(b,[[-1,RK+.004],...PX.flatMap(X=>[[X-RB,RK+.004],[X-RB,OBEN],[X+RB,OBEN],[X+RB,RK+.004]]),[1,RK+.004],[1,OBEN+.14],[-1,OBEN+.14]],m.sH,.0012,g);blatt(b,re(-1,-RK-.215,1,-RK-.015),m.sH,.0012,g);blatt(b,re(-1,-RK,.945,-RK+.045),m.sK,.0012,g);
  [-1,...PX].forEach((X,i)=>blatt(b,re(i?X+RB:-1,.135,i<5?PX[i]-RB:.945,RK-.004),m.sK,.0012,g));
  // Schließnase am Kernende, Gewinde der Befestigungsschraube, gravierte Stiftnummern, Fräskanten
  if(det){b.zylinder(.2,.08,m.stahlD,[1.05,0,-.1],[0,0,PI/2],{eltern:g});const na=new T.Group();na.position.set(1.15,0,-.1);na.rotation.x=.5;g.add(na);b.zylinder(.36,.14,m.stahl,[0,0,0],[0,0,PI/2],{eltern:na});b.quader(.138,.5,.2,m.stahl,[0,.42,0],null,{r:.03,eltern:na});b.zylinder(.15,.15,m.stahlD,[0,0,0],[0,0,PI/2],{eltern:na});
    b.zylinder(.075,.02,m.grav,[.15,-.52,0],[PI/2,0,0],{eltern:g});b.zylinder(.058,.03,m.silber,[.15,-.52,0],[PI/2,0,0],{eltern:g});for(const q of [.026,.043])b.netz(new T.TorusGeometry(q,.004,6,36),m.grav,[.15,-.52,.016],null,g);
    PX.forEach((X,i)=>{for(const [d,c] of [[.003,'#f2f5f7'],[0,'#2b3138']])b.schrift(String(i+1),{hoehe:.07,farbe:c,rand:null,pos:[X+d,OBEN+.068-d,.004+(d?0:.002)],eltern:g})});
    for(const x of [-.93,.88])b.zylinder(.032,.012,m.grav,[x,OBEN-.1,.0],[PI/2,0,0],{eltern:g,seg:6});
    for(const X of PX)for(const e of [-1,1]){b.quader(.008,OBEN-RK-.03,.006,m.kante,[X+e*(RB+.007),(OBEN+RK)/2,.0015],null,{r:.002,eltern:g});b.quader(.008,.25,.006,m.kanteM,[X+e*(RB+.007),.275,.0015],null,{r:.002,eltern:g})}}
  // Stirnseite links: Gehäusering + Kernscheibe mit Schlitz
  const hr=[],n=24;for(let i=0;i<=n;i++){const a=-PI/2+i/n*PI;hr.push([Math.max(0,.43*Math.cos(a)),.43*Math.sin(a)])}const aus=[[0,-.62],[.45,-.62],[.45,1.56],[0,1.56]];b.form([...aus,...hr.slice().reverse()],.06,m.stahl,[-1.06,0,0],[0,PI/2,0],{fase:0,eltern:g});
  const ks=[[.0951,-.385]];for(let i=0;i<=n;i++){const a=-PI/2+i/n*PI;const p=[Math.max(0,RK*Math.cos(a)),RK*Math.sin(a)];ks.push(p)}const kp=[[0,-.385],[0,-RK],...ks.slice(2),[0,.135],[.0951,.135],[.0951,-.385]];b.form(kp,.1,m.messing,[-1.1,0,0],[0,PI/2,0],{fase:0,eltern:g});
  const st=PX.map((X,i)=>{const r=kernstift(b,LK[i],g),l=gehstift(b,g),f=federNetz(b,g);for(const q of [r,l,f])q.position.x=X;return{r,l,f}});
  const key=mit?schluessel(b,kerben,g):null;let li=null;if(linie){li=b.quader(2.14,.008,.008,b.leucht('#fff6e0',.45),[-.02,RK,.1],null,{r:.004,eltern:g});li.castShadow=false}
  const hoehe=(s,i)=>s===null?YB:auflage(kerben,PX[i]-s);
  return{g,st,key,li,hoehe,setze(s,vor){if(key){key.visible=s!==null;if(s!==null)key.position.x=s}st.forEach((q,i)=>{const h=hoehe(s,i),o=h+LK[i];q.r.position.y=h;q.l.position.y=o;q.f.spann(o+LG,OBEN)})}}}
// Querschnitt durch Stift i, Blick auf den Schlüsselkanal. Vorne = +z; Kern, Schlüssel und Kernstift hängen in k und drehen gemeinsam
function quer(b,i,{y=.74,kerben=KERBE,mit=true}={}){const g=new T.Group(),k=new T.Group();g.position.y=y;b.add(g);g.add(k);const m=M(b);
  const kreis=(r,a0,a1,n=56)=>Array.from({length:n+1},(_,j)=>{const a=lerp(a0,a1,j/n);return[r*Math.cos(a),r*Math.sin(a)]});const Q=RK+.006,al=Math.asin(RB/Q);
  const au=[...kreis(.72,PI*.68,PI*2.32),[.36,1.56],[-.36,1.56]];// Gehäuse: Ring + Turm
  b.form(au,.1,m.stahl,[0,0,-.1],null,{fase:0,eltern:g,loecher:[[[RB,OBEN],[RB,Q*Math.cos(al)],...kreis(Q,PI/2-al,-PI*1.5+al),[-RB,OBEN]]]});
  blatt(b,au,m.sH,.0012,g,[[[RB,OBEN],[RB,Q*Math.cos(al)],...kreis(Q,PI/2-al,-PI*1.5+al),[-RB,Q*Math.cos(al)],[-RB,OBEN]]]);
  b.form(au,.5,m.stahl,[0,0,-.6],null,{fase:0,eltern:g,loecher:[kreis(Q,2*PI,0)]});
  b.quader(1.5,.12,.9,m.stahlD,[0,-.68,-.3],null,{r:.02,eltern:g});for(const x of [-.62,.62]){b.zylinder(.07,.03,m.silber,[x,-.61,0],null,{eltern:g});b.quader(.1,.012,.022,m.grav,[x,-.592,0],[0,.6,0],{r:.002,eltern:g})}b.netz(new T.TorusGeometry(.665,.005,6,90,PI*1.62),m.grav,[0,0,.001],[0,0,PI*.69],g);for(const e of [-1,1]){b.quader(.012,OBEN-RK-.05,.006,m.kante,[e*(RB+.007),(OBEN+RK)/2+.02,.0015],null,{r:.002,eltern:g});b.zylinder(.035,.014,m.grav,[e*.27,1.46,0],[PI/2,0,0],{eltern:g,seg:6})}
  const ak=Math.asin(RB/RK),sl=.075;const ku=[...kreis(RK,PI/2+ak,PI*2.5-ak),[RB,YB],[sl,YB],[sl,-.385],[-sl,-.385],[-sl,YB],[-RB,YB]];b.form(ku,.1,m.messing,[0,0,-.1],null,{fase:0,eltern:k});blatt(b,ku,m.sK,.0012,k);
  b.form(kreis(RK,0,2*PI),.5,m.messing,[0,0,-.6],null,{fase:0,eltern:k,loecher:[[[-sl,-.385],[-sl,.135],[sl,.135],[sl,-.385]]]});b.quader(.15,.53,.02,m.messingD,[0,-.12,-.45],null,{eltern:k});
  const r=kernstift(b,LK[i],k),l=gehstift(b,g),f=federNetz(b,g);const h=mit?auflage(kerben,PX[i]):YB;r.position.y=h;l.position.y=h+LK[i];f.spann(h+LK[i]+LG,OBEN);
  if(mit){const s=schluessel(b,kerben,k,{von:PX[i],reide:false});s.rotation.y=PI/2;s.position.z=PX[i]+.005;s.scale.x=1}
  const ri=b.netz(new T.TorusGeometry(RK+.002,.005,8,96),b.leucht('#ffffff',.5),[0,0,.012],null,g);ri.castShadow=false;
  return{g,k,r,l,f,ri,h}}
const bogen=(b,e,r,a0,a1,farbe,z=.1)=>{const q=new T.Group(),m=b.leucht(farbe,.35),n=20,p=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);p.push([r*Math.cos(a),r*Math.sin(a),0])}b.rohr(p,.012,m,{eltern:q,seg:40}).castShadow=false;const s=Math.sign(a1-a0),c=b.netz(new T.ConeGeometry(.042,.11,24),m,[r*Math.cos(a1),r*Math.sin(a1),0],[0,0,a1+(s>0?0:PI)],q);c.castShadow=false;q.position.z=z;e.add(q);return q};
// Schlosserwerkstatt: echter Raum aus welt.js (Maßstab 4, unscharf) hinter einer eigenen Werkbank (Platte y=0)
// art: 0 Lochwand mit Werkzeug, 1 Regal, 2 Fenster; ton = {wand,loch,matte,licht}
const RAUM=[[-.15,0,0],[-.35,-.75,-PI/2],[.55,.35,PI/2]];
const TON={petrol:{wand:'#6fb0b4',loch:'#2f6f78',matte:'#2a6068',licht:'#ffe3bd'},rost:{wand:'#c79a78',loch:'#8a5136',matte:'#5a2f20',licht:'#ffd3a0'},nacht:{wand:'#8f8fd0',loch:'#4a4a78',matte:'#3d3f66',licht:'#ffdcb8'},stahl:{wand:'#7fa3d0',loch:'#345f8c',matte:'#2a4d7a',licht:'#ffe8cc'},gruen:{wand:'#8fbf8c',loch:'#4d7358',matte:'#2d5c42',licht:'#fff0d0'},pflaume:{wand:'#b98fbd',loch:'#6d4a62',matte:'#5c3a56',licht:'#ffdcc0'},ocker:{wand:'#e6d08a',loch:'#a3823c',matte:'#6e5524',licht:'#ffe0a8'},glut:{wand:'#b98a80',loch:'#7d3f38',matte:'#4a1f1c',licht:'#ffcfa8'}};
function werkstatt(b,ton,art=0,{w=2.4,um=.95}={}){const f=TON[ton];b.hintergrund('#2a2622');b.licht({sonne:[-3.2,4.6,4.6],farbe:f.licht,weite:w+.5,ziel:[0,.7,.3],umgebung:um,staerke:3.35,weich:7,kante:.55});b.umgebung('werkstatt',{staerke:um});b.fokus(null,{blende:1.7});
  const r=new T.Group(),[px,pz,ry]=RAUM[art],S=4;W.werkstatt(b,{wand:f.wand,lochwand:f.loch,licht:false,eltern:r});r.scale.setScalar(S);r.rotation.y=ry;r.position.copy(V(-px*S,-.87*S,-pz*S).applyAxisAngle(V(0,1,0),ry));b.add(r);b.punkt([-1.6,4.2,-4.2],'#ffc987',26,16);
  const bank=b.stoff('nussbaum',{meter:4,farbe:'#c9c1a2',rau:.5}),bankD=b.stoff('nussbaum',{meter:4,farbe:'#948b74',rau:.6});
  for(let i=0;i<4;i++)b.quader(9,.2,.9,bank,[0,-.1,-1.25+i*.91],null,{r:.025});b.quader(9,.4,.12,bankD,[0,-.42,1.83]);b.quader(9,3,.1,b.mat('#241c16',{rau:.9}),[0,-2.1,1.55]);
  b.quader(3.1,.022,2.05,b.stoff('leder',{meter:4,farbe:f.matte,rau:.75}),[0,.009,.35],null,{r:.01});
  const M0=M(b),SP=[[1.85,.55],[-.62,1.25],[1.85,.55]][art],lag=(g,x,z,a,yy=0)=>{g.position.set(x,yy,z);g.rotation.y=a;b.add(g);return g};
  for(const [x,z,a,c] of [[[-.2,1.2,.2,KERBE],[1.5,1.1,2.6,KERBE_F]],[[1.75,1.2,2.6,KERBE]],[[-1.15,1.05,.35,KERBE],[1.55,1.3,2.7,KERBE_F]]][art]){const g=new T.Group(),k=new T.Group();schluessel(b,c,k);k.rotation.x=-PI/2;k.scale.setScalar(.42);k.position.y=.052;g.add(k);lag(g,x,z,a)}
  // Schraubendreher mit Holzheft, Feile
  const holz=b.stoff('nussbaum',{meter:1.4,farbe:'#d29a62',rau:.4}),sd=new T.Group();b.dreh([[0,0],[.05,.004],[.072,.04],[.078,.16],[.062,.3],[.074,.42],[.055,.5],[.04,.52],[0,.52]],holz,[-.52,.09,0],[0,0,-PI/2],{eltern:sd});b.zylinder(.044,.07,M0.messing,[.03,.09,0],[0,0,PI/2],{eltern:sd});b.zylinder(.02,.68,M0.silber,[.4,.09,0],[0,0,PI/2],{eltern:sd});b.quader(.1,.012,.055,M0.silber,[.76,.09,0],null,{r:.004,eltern:sd});lag(sd,...[[1.15,1.52,.2],[-1.5,1.35,-.35],[.25,1.38,.12]][art],0);
  const fe=new T.Group();b.dreh([[0,0],[.045,.004],[.066,.06],[.06,.2],[.045,.34],[.04,.42],[0,.42]],holz,[-.51,.08,0],[0,0,-PI/2],{eltern:fe});b.quader(.85,.03,.11,M0.stahlD,[.32,.08,0],null,{r:.008,eltern:fe});for(let i=0;i<40;i++)b.quader(.004,.032,.112,M0.stahl,[-.06+i*.02,.08,0],[0,.45,0],{r:.001,eltern:fe});lag(fe,...[[-1.8,.75,1.2],[.35,1.3,.1],[-1.9,.8,1.15]][art],0);
  // Blechschale mit Ersatzstiften, Schrauben, Messingspäne
  b.dreh([[0,.0],[.27,0],[.33,.1],[.322,.104],[.26,.02],[0,.02]],M0.stahl,[SP[0],.02,SP[1]]);for(let i=0;i<9;i++)b.zylinder(.035,.16,i%2?M0.rot:M0.blau,[SP[0]+.15*Math.cos(i*2.4)*zufall(i,7),.062+.03*(i%3),SP[1]+.15*Math.sin(i*2.4)],[PI/2,0,i*1.3],{seg:16});
  for(const [x,z,a] of [[.5,.92,.5],[1.0,.9,2.4],[[-.62,1.62,1.2],[-.12,1.6,1.2],[-.72,1.5,1.2]][art]]){const g=new T.Group();b.zylinder(.06,.035,M0.stahl,[0,.05,0],[0,0,PI/2],{eltern:g,seg:6});b.zylinder(.028,.2,M0.stahlD,[.11,.05,0],[0,0,PI/2],{eltern:g,seg:14});for(let i=0;i<9;i++)b.netz(new T.TorusGeometry(.028,.004,5,14),M0.stahlD,[.05+i*.018,.05,0],[0,PI/2,0],g);lag(g,x,z,a)}
  b.viele(46,new T.TorusGeometry(.018,.004,4,9,4.2),M0.messing,i=>({p:[-1.4+2.9*zufall(i,31),.03,.35+1.0*zufall(i,32)],r:[PI/2+.4*(zufall(i,33)-.5),0,zufall(i,34)*6],s:.5+zufall(i,35)}));
}
// Hand kneift Schlüssel: Handgelenk so verschieben, dass die Mitte zwischen Daumen- und Zeigefingerkuppe auf ziel liegt
function kneif(m,n,ziel,op,w={}){const z=ziel.clone(),h=z.clone();const setz=()=>{m.hand(n,h,op);m.finger(n,.85,{zei:.62,mit:.75,dau:.55,...w})};setz();for(let i=0;i<3;i++){m.updateMatrixWorld(true);const a=m.k['zei3_'+n].getWorldPosition(V()),b=m.k['dau3_'+n].getWorldPosition(V());h.add(z.clone().sub(a.add(b).multiplyScalar(.5)));setz()}}

// Faust um einen Stab: Punkt vor der Handfläche auf ziel legen
function faust(m,n,ziel,op,w=.9,A=.075,B=.03,D=-.8){const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,w,{dau:D});m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(m.handpunkt(n,A,B)))}}
const PERS={gesicht:1,outfit:'strickjacke',farben:{jacke:'#5f7a78',hemd:'#efe6d6',hose:'#34435a',schuhe:'#6b4a32'}};
const ROEM={gesicht:38,haut:'braun',haar:'kurz',bart:'dreitage',teile:[{schnitt:'schlafhemd',farbe:'#e6d9bd',gewebe:'baumwolle'},{schnitt:'guertel',farbe:'#6b3f22'}],barfuss:true};

// Sehr lange Quader mit winziger Rundung ergeben Splitterdreiecke, die in einzelnen Bildern als weiße Punktreihe aufblitzen: dort scharfkantig bauen
const ohneSplitter=b=>{const q=b.quader.bind(b);b.quader=(w,h,t,mat,pos,rot,o={})=>Math.max(w,h,t)/(o.r??.012)>60?b.netz(new T.BoxGeometry(w,h,t),mat,pos,rot,o.eltern):q(w,h,t,mat,pos,rot,o);return b};
// ---------- Aufgeschnittene Haustür mit Mensch davor (Einstieg, Einstecken und Schleife teilen sich Aufbau, Haltung und Kamera)
// setze(t,{s,kraft,mimik}): s = Schlüsselweg, kraft 0–1 = Drehversuch; t darf negativ sein (Schleife läuft auf t=0 zu)
const HP=17,GUT='#e9edf0';
function tuerSchnitt(b,{kerben=KERBE_F}={}){b.licht({sonne:[-4.5,5,6.5],farbe:'#ffe9cf',weite:5,ziel:[-1.4,.6,-.5],staerke:3.1,weich:7,kante:.5});b.umgebung('stadt',{staerke:.85,hintergrund:.16});b.fokus([-.6,0,.0],{blende:.55});b.aufheller(.6);b.effektBoden(null);const o=laengs(b,{y:0,D:.6,det:false,kerben}),m0=M(b);
   const holz=b.stoff('holz',{meter:9,farbe:'#d6d3cf',rau:.6}),lack=b.mat('#2f6b5d',{rau:.42,lack:.35}),innen=b.mat('#ddd3bf',{rau:.5});
   for(const [y,h] of [[5.56,8],[-4.62,8]]){b.netz(new T.BoxGeometry(h,1.94,4),holz,[.0,y,-2],[0,0,PI/2]);b.netz(new T.BoxGeometry(.07,h,8.4),lack,[-1.0,y,-4.2],null);b.netz(new T.BoxGeometry(.07,h,8.4),innen,[1.0,y,-4.2],null)}
   b.netz(new T.BoxGeometry(2.066,2.3,7.7),lack,[0,.5,-4.5],null);
   b.quader(1.6,40,1.4,b.stoff('putz',{meter:14,farbe:'#e6ddcb'}),[-1.2,0,-9.2],null,{r:.05});b.quader(60,60,1,b.stoff('klinker',{meter:15}),[-20,0,-26]);
   // Kern (alles aus Messing), Kernstifte und Schlüssel hängen in einer Gruppe, die um die Schlüsselachse ruckt
   const kern=new T.Group();o.g.add(kern);const mk=new Set([m0.messing,m0.messingD,m0.sK,m0.kanteM]);for(const c of [...o.g.children])if(mk.has(c.material)||c===o.key||o.st.some(q=>q.r===c))kern.add(c);
   o.li.visible=false;
   const X=PX[FALSCH],boes=b.leucht(F.boes,.6),ri=b.netz(new T.TorusGeometry(.2,.014,12,64),boes,[X,RK+.02,.14],null,o.g);ri.castShadow=false;
   o.st.forEach((q,i)=>{if(i!==FALSCH||kerben===KERBE){q.r.material.color.set(GUT);q.r.material.metalness=.9}else q.r.material.emissive.set(F.rot)});
   const m=new Mensch({...PERS});m.scale.multiplyScalar(HP);b.add(m);
   // Kopfhaut stößt im großen Maßstab durch die Strähnen: Haar in der Tiefe 6 mm nach vorn (entlang des Sehstrahls, im Bild unverändert)
   {const h=m.teile.haar.material,f=h.onBeforeCompile,k=h.customProgramCacheKey?.bind(h);h.onBeforeCompile=(q,r)=>{f.call(h,q,r);q.vertexShader=q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xyz-=normalize(mvPosition.xyz)*.10;gl_Position=projectionMatrix*mvPosition;')};h.customProgramCacheKey=()=>'schloss-haar'+(k?k():'')}
   for(const q of [].concat(m.teile.zaehne.material)){q.emissive?.set('#d8cbb4');q.emissiveIntensity=.32}
   // Haar- und Netzdichte richten sich nach dem Kameraabstand in Metern: der HP-fach vergrößerten Figur den passenden (kürzeren) Abstand nennen
   const fk={position:V(),matrixWorld:new T.Matrix4(),isPerspectiveCamera:true},kw=V();m.traverse(n=>{if(!n.isMesh)return;const f=n.onBeforeRender;n.onBeforeRender=(r,sz,kam,...x)=>{m.k.kopf.getWorldPosition(kw);fk.position.setFromMatrixPosition(kam.matrixWorld).sub(kw).divideScalar(HP).add(kw);fk.matrixWorld.makeTranslation(fk.position.x,fk.position.y,fk.position.z);fk.projectionMatrix=kam.projectionMatrix;fk.fov=kam.fov;f.call(n,r,sz,kam.isPerspectiveCamera?fk:kam,...x)}});
   return{o,m,kern,ri,setze(t,{s=0,kraft=1,ausdruck=['anstrengung',.8],zaehne=1,warn=1}={}){o.setze(s);
     // Drehversuche: zieht an, schlägt an, federt zurück (rund 3 je Sekunde), dazu Muskelzittern
     const ph=((t*2.6+.35)%1+1)%1,zug=kraft*(ph<.35?stufe(0,.35,ph):1-.55*stufe(.35,1,ph)),zit=kraft*.12*Math.sin(t*70);
     kern.rotation.x=.022*(zug+zit*.5);if(o.key)o.key.rotation.x=.16*(zug+zit)-.03*kraft;
     o.g.position.set(.006*kraft*Math.sin(t*61)*zug,.010*kraft*Math.sin(t*53)*zug,0);
     const w=kerben===KERBE_F?warn:0;ri.visible=w>0;ri.scale.setScalar(Math.max(.01,w)*(1+.09*Math.sin(t*16)));if(kerben===KERBE_F)o.st[FALSCH].r.material.emissiveIntensity=.35+.25*Math.sin(t*16);
     m.position.set(-5.05+s*.3-.22*zug,-23.25-.30*zug,-4.4);m.rotation.y=PI*.31;m.pose({beugen:.24+.05*zug,neigen:-.05*zug,kopf:[-.16,.0,.12*zug*kraft]});
     kneif(m,'r',V(-2.02+s,-.2,0),{finger:[1,.15,-.2],flaeche:[.1,-.25+.5*zug*kraft,-1],ellbogen:[-1,-1,.5]},{dau:.5,mit:.95,rin:1,kle:1});
     m.schau([-1.0,.4,2.5],.4);m.mimik(ausdruck[0],ausdruck[1],{t:t+20,regler:{mouthStretch:.5*zaehne,mouthLowerDown:.55*zaehne,mouthUpperUp:.5*zaehne,eyeSquint:.2*zaehne}})}}}
const HK=(t)=>[kf(t,[[-.6,[-2.5,1.3,14.2]],[0,[-2.3,1.1,13.6]],[.95,[-1.9,.9,12.4]]],u=>u),kf(t,[[-.6,[-1.35,.35,0]],[0,[-1.35,.32,0]],[.95,[-1.25,.2,0]]],u=>u)];
const HOOK=[['0,5 MM FALSCH?',0],['ZU.',1]];
const film={stimmung:'neugier',szenen:[
 {name:'Hook klemmt',ab:{satz:0},bau(b){const S=tuerSchnitt(b);hookText(b,HOOK);
   return t=>{S.setze(t);const [p,z]=HK(t);b.kamera(p,z,34,{t,schuettel:.014})}}},
 {name:'Hook ein Stift zu hoch',ab:{satz:0,wort:'deiner'},bau(b){const S=tuerSchnitt(b),v=.87;hookText(b,HOOK,{ab:v});
   return t=>{S.setze(t+v);b.kamera(kf(t,[[0,[-.1,.75,5.4]],[1,[.1,.62,4.7]]]),kf(t,[[0,[.12,.16,0]],[1,[.2,.2,0]]]),32,{t,schuettel:.010})}}},
 {name:'Aufschließen',ab:{satz:0,wort:'wenn'},bau(b){b.licht({sonne:[3.2,4.6,3.6],farbe:'#ffe6c4',weite:2.4,ziel:[.2,1.1,.2],staerke:3,weich:7,kante:.4});b.umgebung('stadt',{staerke:.85,hintergrund:.2});b.aufheller(.8);
   const w=b.stoff('klinker',{meter:true});for(const [x,y,B,h] of [[-2.75,2,4.2,4.4],[2.75,2,4.2,4.4],[0,3.5,1.4,1.7]])b.quader(B,h,.3,w,[x,y,-.17],null,{r:.01});
   W.haustuer(b,{farbe:'holz:#2f6258',stein:'putz:#e6ddcb'});b.boden(b.stoff('steinfliesen',{meter:true}),14).position.y=-.14;W.topfpflanze(b,{pos:[-.95,-.14,.35],art:'strauch'});b.quader(.8,.02,.42,b.stoff('teppich',{meter:true,farbe:'#6a5a48'}),[0,.01,.02]);
   const k=new T.Group(),q=new T.Group(),S=.019;b.add(k);k.add(q);schluessel(b,KERBE,q);q.scale.setScalar(S);q.rotation.y=PI/2;
   // Ring mit zweitem Schlüssel und Lederanhänger
   const zr=.0375,ring=new T.Group();ring.position.set(0,-.0145,zr+.0005);k.add(ring);b.netz(new T.TorusGeometry(.0125,.0011,8,36),M(b).silber,null,null,ring).rotation.y=PI/2;const z2=new T.Group();schluessel(b,KERBE_F,z2);z2.scale.setScalar(S);z2.rotation.set(0,PI/2-.35,-PI/2+.12,'YXZ');z2.position.set(.004,-.052,.0);ring.add(z2);b.quader(.004,.05,.017,b.stoff('leder',{meter:.3,farbe:'#9a4f2c'}),[-.006,-.037,.004],[.12,.2,0],{r:.0018,eltern:ring});
   const m=new Mensch(PERS);b.add(m);
   return t=>{const s=kf(t,[[0,.11],[.8,.045]],u=>u);k.position.set(.425,1.0172,.003+s);ring.rotation.x=.16*Math.sin(t*6.5)*Math.exp(-Math.max(0,t-1.6)*2);m.position.set(.57,-.14,.5);m.rotation.y=PI*1.06;m.stehen(t,{beugen:.1});kneif(m,'r',V(.425,1.012,.0445+s),{finger:[-.35,.2,-1],flaeche:[-1,-.1,.3],ellbogen:[.8,-1,.5]},{dau:.5,mit:.95,rin:1,kle:1});m.schau([.42,1.02,.05],.75);m.mimikFolge(t,[[0,'konzentriert',.6],[.12,'schmunzeln',1.1,.3]]);b.kamera(kf(t,[[0,[-.95,1.45,1.45]],[.8,[-.72,1.4,1.2]]],u=>u),kf(t,[[0,[.42,1.13,.3]],[.8,[.42,1.1,.25]]],u=>u),34,{t})}}},
 {name:'Schlüssel geht rein',ab:{satz:0,wort:'Schlüssel'},bau(b){const S=tuerSchnitt(b,{kerben:KERBE});
   return t=>{const s=kf(t,[[-.2,-1.65],[.92,0]],u=>u*(1.45-.45*u));S.setze(t+.1,{s,kraft:0,zaehne:0,ausdruck:t<.7?['konzentriert',.7]:['schmunzeln',1*stufe(.7,1,t)]});b.kamera(kf(t,[[0,[-2.2,1.2,13.4]],[1.2,[-1.9,1.1,12.6]]]),kf(t,[[0,[-1.2,.3,0]],[1.2,[-1.1,.27,0]]]),34,{t,schuettel:.012*Math.exp(-Math.abs(t-.95)*14)})}}},
 {name:'Stifte aus zwei Teilen',ab:{satz:1},bau(b){werkstatt(b,'petrol',1);const o=laengs(b,{mit:false}),tj=b.zeit(1,'jeder')-.25;
   return t=>{o.setze(null);o.li.visible=false;const z=stufe(tj,tj+.55,t),a=stufe(tj+.5,tj+.95,t);o.st.forEach((q,i)=>{const p=t-.25-i*.24,g=p>0&&p<.55?Math.sin(p/.55*PI):0;for(const e of [q.r,q.l]){e.position.z=.14*g;e.scale.setScalar(1);e.material.emissive.set(e===q.r?F.rot:F.blau);e.material.emissiveIntensity=.3*g}});const q=o.st[2];q.r.position.z+=1.5*z;q.l.position.z+=1.5*z;q.l.position.y+=.3*z+.2*a;q.r.position.y+=.3*z-.04*a;q.l.rotation.y=q.r.rotation.y=t;
     b.kamera(kf(t,[[0,[-3.0,2.7,6.9]],[tj,[-.4,1.75,6.7]],[tj+1,[.3,1.6,5.4]],[tj+2,[-.35,1.45,4.9]]]),kf(t,[[0,[0,.5,0]],[tj,[0,.55,0]],[tj+1,[0,.72,.8]]]),32,{t})}}},
 {name:'Federn drücken',ab:{satz:2},bau(b){werkstatt(b,'rost',0);const o=laengs(b,{mit:false});const p=PX.map(x=>b.pfeil([x,0,0],[x,-.34,0],'#f4ead6',.011,{eltern:o.g}));
   return t=>{const e=stufe(.15,.55,t)-.0;o.setze(null);o.st.forEach((q,i)=>{const z=stufe(.12+i*.1,.42+i*.1,t),h=lerp(.42,YB,z)+(z<1?0:.05*Math.exp(-(t-.42-i*.1)*9)*Math.abs(Math.sin((t-.42-i*.1)*18))),k=Math.max(YB,h-0);const oo=Math.min(k+LK[i],.72);q.r.position.y=oo-LK[i];q.l.position.y=oo;q.f.spann(oo+LG,OBEN);p[i].position.set(PX[i],OBEN+.72-.1*Math.abs(Math.sin(t*6-i*.5)),.05)});b.kamera(kf(t,[[0,[2.3,3.3,6.6]],[1.9,[-.3,1.6,6.7]]]),kf(t,[[0,[0,.95,0]],[2,[0,.95,0]]]),32,{t})}}},
 {name:'Blockiert',ab:{satz:2,wort:'und'},bau(b){werkstatt(b,'nacht',2);const o=quer(b,2,{mit:false}),B=bogen(b,o.g,.57,PI*.2,-PI*.22,F.boes,.03);
   const tb=b.zeit(2,'blockiert')+.02,MB=[.75,0],y0=.74;b.staubwolke([-.62,.02,.35],{start:tb+.2,groesse:.36,n:22,farbe:'#d8c3a0',dauer:.9});b.staubwolke([.1,y0+RK,.12],{start:tb,groesse:.2,n:16,farbe:'#e8dcc4',dauer:.6});b.funken([.09,y0+RK,.06],{start:tb,n:46,tempo:3.2,leben:.55,groesse:.011,richtung:[.35,.5,.8],auf:1});b.funken([.09,y0+RK,.06],{start:tb+.46,n:22,tempo:2.2,leben:.4,groesse:.009,richtung:[.35,.5,.8],auf:1});
   // Schlag: der Kern läuft an, der Stift hält ihn fest, das ganze Schloss wird mitgerissen, kippt über die rechte Fußkante und kracht zurück
   const hub=t=>{const a=(t-tb)/.2,c=(t-tb-.46)/.16;return .085*(a>0&&a<1?Math.sin(a*PI):0)+.04*(c>0&&c<1?Math.sin(c*PI):0)};
   return t=>{const u=t-tb,w=u<0?lerp(-1,.2,stufe(tb-.35,tb,t)):1-.5*Math.abs(Math.sin(u*9))*Math.exp(-u*1.6);o.k.rotation.z=-.022*w;const q=hub(t),cs=Math.cos(q),sn=Math.sin(q);o.g.rotation.z=-q;o.g.position.set(MB[0]-MB[0]*cs+y0*sn,MB[0]*sn+y0*cs,0);o.l.material.emissive.set(F.blau);o.l.material.emissiveIntensity=.12+.12*Math.sin(t*12);o.ri.material.color.set(Math.sin(t*12)>-.2?F.boes:'#ffffff');B.rotation.z=-.05*w;b.kamera(kf(t,[[0,[-2.6,2.1,5.9]],[tb-.05,[-1.6,1.9,5.7]],[tb+.12,[-.6,1.5,4.2]],[1.6,[-.3,1.4,4.0]]]),kf(t,[[0,[0,.6,0]],[tb-.05,[0,.6,0]],[tb+.12,[0,.6,0]],[1.6,[0,.56,0]]]),32,{t,schuettel:u<0?0:.035*Math.exp(-u*7)})}}},
 {name:'Schlüssel hebt Stifte',ab:{satz:3},bau(b){werkstatt(b,'stahl',0);const o=laengs(b);
   return t=>{const s=kf(t,[[0,-1.62],[3.0,0]],u=>u*(1.35-.35*u));o.setze(s);b.kamera(kf(t,[[0,[-3.4,1.5,6.5]],[1.6,[-1.7,2.2,6.7]],[3.5,[.4,1.5,6.7]]]),kf(t,[[0,[-.3,.5,0]],[3.5,[-.12,.52,0]]]),32,{t})}}},
 {name:'Alle auf einer Höhe',ab:{satz:3,wort:'dass'},bau(b){werkstatt(b,'gruen',2);const o=laengs(b),tl=b.zeit(3,'Trennlinien')-.1;const tr=b.quader(1,.011,.01,b.leucht(F.gut,.5),[0,RK,.104],null,{r:.004,eltern:o.g});tr.castShadow=false;const ri=PX.map(x=>{const r=b.netz(new T.TorusGeometry(.125,.006,10,48),b.leucht(F.gut,.5),[x,RK,.12],null,o.g);r.castShadow=false;return r});
   return t=>{o.setze(0);o.li.visible=false;const u=stufe(tl,tl+.9,t);tr.scale.x=Math.max(.001,2.2*u);tr.position.x=-1.1+1.1*u;ri.forEach((r,i)=>{const z=clamp((t-tl-.1-i*.16)/.35);r.visible=z>0;r.scale.setScalar(Math.max(.01,feder(z))*(1+.06*Math.sin(t*7-i)))});b.kamera(kf(t,[[0,[-1.0,1.3,4.4]],[1.7,[.5,1.35,4.7]],[3.1,[.9,1.9,6.8]]]),kf(t,[[0,[-.4,.72,0]],[1.7,[.3,.72,0]],[3.1,[.03,.6,0]]]),32,{t})}}},
 {name:'Kern dreht',ab:{satz:4},bau(b){werkstatt(b,'pflaume',1);const o=quer(b,2),B=bogen(b,o.g,.57,PI*.3,-PI*.28,F.gut,.03);
   return t=>{const d=kf(t,[[.25,0],[2.2,PI*.62]]);o.k.rotation.z=-d;o.ri.material.color.set(F.gut);B.rotation.z=-.12*Math.sin(t*5);b.kamera(kf(t,[[0,[-2.7,2.2,5.6]],[2.6,[1.9,1.5,5.2]]]),[0,.6,0],32,{t})}}},
 {name:'Halber Millimeter falsch',ab:{satz:5},bau(b){werkstatt(b,'ocker',2);const o=laengs(b,{kerben:KERBE_F}),X=PX[FALSCH],y0=KERBE[FALSCH],th=b.zeit(5,'halben')-.15;
   const ms=b.leucht(F.boes,.5),a=b.quader(.3,.006,.008,ms,[X,RK,.105],null,{r:.002,eltern:o.g}),c=b.quader(.3,.006,.008,ms,[X,RK+HALB,.105],null,{r:.002,eltern:o.g});for(const q of [a,c])q.castShadow=false;
   const s=b.schrift('0,5 mm',{hoehe:.13,farbe:'#ffffff',rand:'#8e1a10',pos:[0,0,0],immerVorn:true}),ri=b.netz(new T.TorusGeometry(.17,.007,10,56),ms,[X,RK+.02,.13],null,o.g);ri.castShadow=false;const rk=b.netz(new T.TorusGeometry(.105,.006,10,48),ms,[X,y0+HALB+.01,.13],null,o.g);rk.castShadow=false;
   return t=>{o.setze(kf(t,[[0,-.5],[.55,0]]));const z=clamp((t-th)/.35);s.visible=z>0;s.position.set(X-.02,.66+RK+.31,.3);s.scale.setScalar(Math.max(.01,feder(z)));a.visible=c.visible=t>th;const r=clamp((t-.6)/.3);rk.visible=r>0;rk.scale.setScalar(Math.max(.01,feder(r))*(1+.06*Math.sin(t*8)));ri.visible=t>th;ri.scale.setScalar(Math.max(.01,feder(z)));b.kamera(kf(t,[[0,[-1.6,2.2,5.6]],[.9,[-.1,1.3,3.9]],[3.2,[.35,1.15,3.3]]]),kf(t,[[0,[0,.6,0]],[.9,[.2,.64,0]],[3.2,[.27,.68,0]]]),32,{t});s.quaternion.copy(b.cam.quaternion)}}},
 {name:'Ein Stift blockiert',ab:{satz:5,wort:'blockiert'},bau(b){werkstatt(b,'glut',0);const o=quer(b,FALSCH,{kerben:KERBE_F}),B=bogen(b,o.g,.57,PI*.2,-PI*.22,F.boes,.03);o.r.material.emissive.set(F.rot);
   return t=>{const w=Math.sin(t*19)*stufe(0,.12,t)*(.5+.5*Math.abs(Math.sin(t*2.6)));o.k.rotation.z=-.02*w;o.r.material.emissiveIntensity=.14+.14*Math.sin(t*12);o.ri.material.color.set(Math.sin(t*12)>-.2?'#ffe11a':'#ffffff');B.rotation.z=-.06*w;b.kamera(kf(t,[[0,[2.6,1.2,5.4]],[2.4,[-.1,1.6,3.8]]]),kf(t,[[0,[0,.62,0]],[2.4,[0,.86,0]]]),32,{t})}}},
 {name:'Römisches Ägypten',ab:{satz:6},bau(b){return dorf(b)}},
 {name:'Holzschloss',ab:{satz:7,wort:'Türschlösser'},bau(b){return holzschloss(b)}},
 {name:'Schleife Holz wird Metall',ab:{satz:8,wort:'Holz',versatz:.6},bau(b){const S=tuerSchnitt(b),D=b.dauer,m=M(b),holzfarbe={stahl:'#7a4a28',messing:'#d8a864',messingD:'#a87844',sH:'#8a5a34',sK:'#dcae6c',schl:'#e2bd86',schlF:'#efcf9c',stahlD:'#5a3620',poliert:'#d8a864',kante:'#8a5a34',kanteM:'#d8a864'};
   // Holz → Metall: nur Farbe, Metallglanz und Rauheit der gemeinsamen Stoffe wandern
   const L=[...Object.entries(holzfarbe).map(([k,f])=>[m[k],f]),...S.o.st.flatMap(q=>[[q.r.material,'#6d3529'],[q.l.material,'#6d3529'],[q.f.material,'#b98a50']])].map(([q,f])=>({q,h:new T.Color(f),c:q.color.clone(),me:q.metalness,ra:q.roughness}));
   return t0=>{const t=t0-D,s=kf(t,[[-.56,-1.0],[-.13,0]],u=>u*(1.3-.3*u)),k=stufe(-.15,-.03,t),e=stufe(-.44,-.24,t);S.setze(t,{s,kraft:k,zaehne:k,ausdruck:['anstrengung',.35+.45*k],warn:stufe(-.12,-.02,t)});if(e<1)S.o.st[FALSCH].r.material.emissiveIntensity*=e;
     for(const x of L){x.q.color.copy(x.h).lerp(x.c,e);x.q.metalness=x.me*e;x.q.roughness=lerp(.75,x.ra,e)}
     const [p,z]=HK(t);b.kamera(p,z,34,{t,schuettel:.014*k})}}}
],ton:[
 {sfx:'metall',ab:0,vol:.4},...[0,1,2,3,4].map(i=>({sfx:'klack',ab:0,vol:.55,versatz:.01+i/2.6})),{sfx:'whoosh',ab:{satz:0,wort:'wenn'},vol:.35,versatz:-.15},...[0,1,2,3].map(i=>({sfx:'klick',ab:{satz:0,wort:'Schlüssel'},vol:.5,versatz:.18+i*.14})),{sfx:'klack',ab:{satz:0,wort:'reinsteckst'},vol:.5,versatz:.4},{sfx:'plopp',ab:{satz:1,wort:'jeder'},vol:.5},{sfx:'boing',ab:{satz:2},vol:.35,versatz:.25},{sfx:'metall',ab:{satz:2,wort:'blockiert'},vol:.6,versatz:.02},{sfx:'schlag',ab:{satz:2,wort:'blockiert'},vol:.5,versatz:.22},
 ...[0,1,2,3].map(i=>({sfx:'klick',ab:{satz:3},vol:.45,versatz:.4+i*.42})),{sfx:'ding',ab:{satz:3,wort:'Trennlinien'},vol:.45},{sfx:'klack',ab:{satz:4},vol:.6,versatz:.35},{sfx:'falsch',ab:{satz:5,wort:'halben'},vol:.4},{sfx:'metall',ab:{satz:5,wort:'blockiert'},vol:.6},{sfx:'wind',ab:{satz:6},vol:.4},{sfx:'holz',ab:{satz:7,wort:'Stiften'},vol:.6,versatz:-.1},{sfx:'holz',ab:{satz:8,wort:'Holz'},vol:.7},...[0,1,2].map(i=>({sfx:'klick',ab:{satz:8,wort:'Holz'},vol:.45,versatz:.66+i*.11})),{sfx:'klack',ab:{satz:8,wort:'Holz'},vol:.55,versatz:.98}]};
// Schlichte Tunika aus dem langen Hemd: Ärmel und Kragen abgeschnitten, Saum bis zum Knie verlängert (alles in Ruhelage)
function tunika(m,{arm=.35,hals=1.478,y0=.93,lang=2.35}={}){const q=m.teile.schlafhemd,a=q.geometry,g=new T.BufferGeometry();for(const n in a.attributes)g.setAttribute(n,a.attributes[n]);const p=a.attributes.position.clone(),raus=i=>Math.abs(p.getX(i))>arm||p.getY(i)>hals,ix=a.index.array,o=[],teil=[],klemm=new Set();let von=0;
  for(const n of a.index.teil){let k=0;for(let i=von;i<von+n;i+=3){const v=[ix[i],ix[i+1],ix[i+2]],r=v.map(raus);if(r[0]&&r[1]&&r[2])continue;v.forEach((w,j)=>r[j]&&klemm.add(w));o.push(...v);k+=3}teil.push(k);von+=n}
  for(const w of klemm){p.setX(w,clamp(p.getX(w),-arm,arm));p.setY(w,Math.min(p.getY(w),hals))}
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)p.setY(i,y0-(y0-y)*lang)}
  const na=a.attributes.naht.clone();for(let i=0;i<na.count;i++)na.setXYZ(i,1,1,1);g.setAttribute('naht',na);const ao=a.attributes.ao.clone();for(let i=0;i<ao.count;i++)ao.setX(i,1);g.setAttribute('ao',ao);g.setAttribute('position',p);g.setIndex(o);g.index.teil=teil;q.geometry=g;q.userData.innen.geometry=g;const f=v=>KOERPERDATEN.pos[v*3+1]>-3.05&&KOERPERDATEN.pos[v*3+1]<4.7&&Math.abs(KOERPERDATEN.pos[v*3])<(KOERPERDATEN.pos[v*3+1]<.6?2.4:KOERPERDATEN.pos[v*3+1]<4.75?1.75:1.35);f.key='tunika';m.verdecke([f])}
// ---------- Römisches Ägypten: Gasse aus luftgetrockneten Lehmziegeln
const lehm=(b,wdh)=>{const t=malTex('lehmz2',1024,1024,(g,w,h)=>{g.fillStyle='#86694a';g.fillRect(0,0,w,h);const R=14,C=5;for(let r=0;r<R;r++)for(let c=-1;c<=C;c++){const i=r*9+((c+C)%C),j=(q)=>(zufall(i,q)-.5);g.fillStyle=`hsl(${30+j(1)*7},${25+j(2)*8}%,${45+j(3)*10}%)`;const x=(c+(r%2)*.5)*w/C,y=r*h/R;g.beginPath();g.roundRect(x+5+j(4)*4,y+4+j(5)*4,w/C-9+j(6)*5,h/R-8+j(7)*4,[9,14,8,12]);g.fill()}for(let i=0;i<9000;i++){const a=.05+.14*zufall(i,8);g.fillStyle=i%3===0?`rgba(75,50,28,${a})`:i%3===1?`rgba(245,225,190,${a})`:`rgba(205,170,95,${a+.1})`;const l=i%3===2?5+zufall(i,6)*12:1+zufall(i,6)*5;g.save();g.translate(zufall(i,4)*w,zufall(i,5)*h);g.rotate(zufall(i,9)*3);g.fillRect(0,0,l,1.6);g.restore()}},{wdh});return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:3,roughness:.96})};
const kiste=(b,B,h,t,mat,pos)=>{const m=b.netz(new T.BoxGeometry(B,h,t),mat,pos);const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+pos[0],y=p.getY(i)+pos[1],z=p.getZ(i)+pos[2],a=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];a[1]>.7?u.setXY(i,x/1.6,z/1.6):a[0]>a[2]?u.setXY(i,z/1.6,y/1.6):u.setXY(i,x/1.6,y/1.6)}return m};
function holzkey(b,mat,e){b.quader(.25,.034,.036,mat,[.085,0,0],null,{r:.01,eltern:e});b.dreh([[0,0],[.012,.002],[.0165,.012],[.0155,.05],[.0135,.12],[.014,.2],[.016,.235],[0,.235]],mat,[-.27,0,0],[0,0,-PI/2],{eltern:e,seg:24});for(const x of [.11,.145,.18])b.zylinder(.008,.05,mat,[x,.04,0],null,{eltern:e,seg:14})}
function dorf(b){b.himmel('#6f9cc4','#f3dcb4',{nebel:.004,wolken:.2,umgebung:'sonnenuntergang'});b.licht({sonne:[-4.2,4.2,4.4],farbe:'#ffd9a0',weite:3.6,ziel:[-.3,1,0],umgebung:.62,staerke:4.5,weich:5,kante:.3});b.umgebung('sonnenuntergang',{staerke:.62});b.dunst('#ecd0a0',{dichte:.007,hoehe:.4,abfall:.25,sonne:.7});b.aufheller(.7,'#ffe2bd');{const e=b.stoff('erde',{meter:true,farbe:'#d8d0b0',rau:.97});e.color.multiplyScalar(2.1);b.boden(e,80)};
  const w=lehm(b),putz=b.stoff('putz',{meter:1.4,farbe:'#b3946c',tiefe:1}),balken=b.stoff('rinde',{meter:.8,farbe:'#8a6848'});
  // Haus mit Türöffnung x -.45…65
  kiste(b,.52,3,.5,w,[-.75,1.5,-.29]);kiste(b,1.6,3,.5,w,[1.4,1.5,-.29]);kiste(b,1.2,.9,.5,w,[.1,2.55,-.29]);kiste(b,3,3,5.4,w,[.49,1.5,-3.24]);b.quader(3.35,.16,6.2,putz,[.62,3.05,-3.0],null,{r:.06});
  for(const [x,B] of [[-.75,.54],[1.45,1.52]])b.quader(B,.55,.56,putz,[x,.22,-.28],null,{r:.05});// verputzter Sockel
  for(let i=0;i<4;i++)b.zylinder(.05+.01*zufall(i),.5,balken,[-.75+i*.75,2.76,.1],[PI/2,0,0]);for(let i=0;i<7;i++)b.zylinder(.05,.42,balken,[-1.14,2.72,-.6-i*.75],[0,0,PI/2]);
  const tuerD=b.stoff('altholz',{meter:true,farbe:'#8c6444'}),dunkel=b.mat('#2a1c12',{rau:.95});
  [[-3.75,-1.6,3.4,3.0],[-3.95,-5.0,3.3,4.1],[-3.6,-8.5,3.6,3.3]].forEach(([x,z,t,h],i)=>{kiste(b,2.2,h,t,i===1?putz:w,[x,h/2,z]);b.quader(2.36,.15,t+.14,putz,[x,h+.03,z],null,{r:.06});b.quader(.06,1.8,.95,dunkel,[x+1.08,.9,z+.5]);b.quader(.08,1.75,.8,tuerD,[x+1.09,.875,z+.5]);b.quader(.06,.45,.4,dunkel,[x+1.09,h-.8,z-.6]);for(let k=0;k<3;k++)b.zylinder(.05,.4,balken,[x+1.16,h-.3,z-1+k],[0,0,PI/2])});
  for(let i=0;i<5;i++)b.quader(.5,.18*(i+1),.26,putz,[-2.42,.09*(i+1),-2.3-i*.26],null,{r:.03});
  for(const [z,c,d] of [[-2.2,'#a8553c',0],[-4.0,'#d9c39a',.2],[-5.8,'#b98a45',.1]]){const g=new T.PlaneGeometry(1.9,1.0,18,4),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/.95;q.setZ(i,.24*u*u-.24+.03*Math.sin(q.getY(i)*9+u*5))}g.computeVertexNormals();b.netz(g,b.stoff('leinen',{meter:true,farbe:c,side:T.DoubleSide}),[-1.85,2.72+d,z],[-PI/2,0,0])}
  kiste(b,5,2.2,.4,w,[-2,1.1,-13]);
  const hz=b.stoff('nussbaum',{meter:true,farbe:'#b9b397',tiefe:2,rau:.75}),hd=b.stoff('nussbaum',{meter:.8,farbe:'#837d6b',tiefe:2,rau:.8}),hh=b.stoff('holz',{meter:.45,farbe:'#d9dcd6',rau:.6});
  for(let i=0;i<4;i++)b.quader(2.16,.243,.06,hz,[-.29+i*.25,1.09,-.12+.006*(i%2)],[0,0,PI/2],{r:.012});for(const y of [.35,1.78])b.quader(1,.13,.04,hd,[.085,y,-.075]);b.quader(1.14,2.2,.04,dunkel,[.09,1.1,-.18]);b.quader(2.2,.11,.2,hd,[.66,1.1,-.08],[0,0,PI/2]);b.quader(2.2,.11,.2,hd,[-.48,1.1,-.08],[0,0,PI/2]);for(let i=0;i<4;i++)for(const y of [.35,1.78])b.zylinder(.014,.02,b.mat('#3a2616',{rau:.8}),[-.29+i*.25,y,-.05],[PI/2,0,0],{seg:12});b.quader(1.34,.14,.26,hd,[.09,2.17,-.08],null,{r:.025});
  // Schloss: Block auf der Tür, Riegel läuft durch ihn in die Lasche am Pfosten
  b.quader(.26,.36,.13,hd,[.36,1.2,-.03],null,{r:.02});b.quader(.09,.22,.14,hd,[.64,1.14,.06],null,{r:.015});b.quader(.58,.1,.075,hh,[.4,1.13,.06],null,{r:.012});b.quader(.26,.06,.16,hd,[.36,1.045,-.01],null,{r:.015});b.quader(.26,.1,.16,hd,[.36,1.24,-.01],null,{r:.015});
  kiste(b,3,2.5,3,w,[4.6,1.25,-3.2]);for(const [x,z,h] of [[-1.9,-11.5,4.6],[-3.2,-14.5,5.6],[-.4,-14.5,5]])W.baum(b,{art:'palme',hoehe:h,pos:[x,0,z],saat:Math.round(h*10)});
  for(const [x,z,k] of [[1.05,.28,1],[-1.35,-1.3,.9],[-1.4,-1.8,.7],[-2.45,-.6,1.1]])b.dreh([[0,0],[.1,0],[.17,.1],[.215,.26],[.2,.38],[.11,.5],[.085,.56],[.13,.61],[.115,.62],[.07,.56],[.06,.5],[0,.5]].map(q=>q.map(v=>v*k)),b.stoff('putz',{meter:.7,farbe:'#b5673f',rau:.8,tiefe:.8}),[x,0,z]);
  b.staub({mitte:[-.6,1.4,1],groesse:[4,2.6,4],n:160,hell:.8,korn:.5});
  const key=new T.Group();b.add(key);holzkey(b,hh,key);const m=new Mensch(ROEM);b.add(m);tunika(m);
  return t=>{const s=kf(t,[[.3,-.125],[2.3,0]])+.006*Math.sin(t*3);key.position.set(-.03+s,1.12,.06);m.position.set(-.69,0,.3);m.rotation.y=PI*.6;m.stehen(t,{beugen:.16});faust(m,'r',V(-.2+s,1.12,.06),{finger:[.72,.66,-.12],flaeche:[.05,-.12,-1],ellbogen:[-.35,-1,.25]},.92,.075,.03,.35);m.hand('l',m._p(.33,.87,.06)).finger('l',.3);m.schau([.2,1.1,.1],.7);m.mimikFolge(t,[[0,'konzentriert',.6],[2.1,'zufrieden',.9,.4]]);b.kamera(kf(t,[[0,[.75,1.7,3.15]],[1.6,[.6,1.62,3.6]],[3.6,[.4,1.5,4.05]]]),kf(t,[[0,[-.74,1.2,.15]],[1.6,[-.5,1.17,.1]],[3.6,[-.21,1.12,.1]]]),34,{t})}}
// ---------- Holzschloss im Schnitt: Fallstifte sperren den Riegel, Zapfen heben sie von unten, Riegel wird gezogen
function holzschloss(b){b.hintergrund('#3a2a1c');b.licht({sonne:[-3,4.2,4.8],farbe:'#ffdca8',weite:2.6,ziel:[0,1,0],umgebung:.8,staerke:3.9,weich:6,kante:.5});b.umgebung('sonnenuntergang',{staerke:.8});b.fokus(null,{blende:1.1});const g=new T.Group();g.position.y=1;b.add(g);const X=[-.46,-.2,.14,.46],R=.064,H=.23,Wg=.64;
  const st=(n,f,m=2.2,o={})=>b.stoff(n,{meter:m,farbe:f,rau:.62,...o}),block=st('nussbaum','#f0e2c6'),rieg=st('holz','#d9dcd6'),dunkel=st('nussbaum','#7d6a5a',2.4),key=st('holz','#ffffff',1.8),stift=st('nussbaum','#7d3f34',1.2,{rau:.36}),tuer=st('nussbaum','#8f8377',4,{tiefe:2,rau:.8});
  for(let i=-4;i<11;i++)b.quader(10,.585,.1,tuer,[-2.4+i*.6,0,-.62+.008*(i%2)],[0,0,PI/2],{r:.02,eltern:g});b.quader(6,6,.05,b.mat('#1c120a',{rau:1}),[0,0,-.72],null,{eltern:g});
  kerbenblock(b,.256,1.15,-.8,.8,.45,block,g,X,.074);b.quader(1.6,.16,.45,block,[0,1.23,-.225],null,{r:.004,eltern:g});b.quader(1.6,.18,.45,block,[0,-.496,-.225],null,{r:.004,eltern:g});
  b.quader(1.3,.42,.45,dunkel,[1.27,.906,-.225],[0,0,PI/2],{r:.02,eltern:g});b.quader(1.3,.42,.45,dunkel,[1.27,-1.056,-.225],[0,0,PI/2],{r:.02,eltern:g});b.quader(.42,.7,.08,dunkel,[1.27,-.07,-.46],null,{eltern:g});
  const k=new T.Group();g.add(k);kerbenblock(b,.05,.25,-1.1,1.36,.42,rieg,k,X,.074);b.quader(2.46,.1,.42,rieg,[.13,-.35,-.21],null,{r:.004,eltern:k});b.quader(2.46,.36,.1,dunkel,[.13,-.125,-.37],null,{r:.004,eltern:k});b.quader(.6,.36,.32,rieg,[1.06,-.125,-.16],null,{r:.004,eltern:k});
  const s=new T.Group();g.add(s);b.quader(4.4,.1,.2,key,[-1.55,-.23,-.11],null,{r:.02,eltern:s});for(const x of X)b.zylinder(R-.006,.2,key,[x,-.08,-.064],null,{eltern:s,seg:24});
  const p=X.map(x=>b.dreh([[0,0],[R-.012,0],[R,.012],[R,.488],[R-.012,.5],[0,.5]],stift,[x,.05,0],null,{eltern:g,seg:32}));
  for(let i=0;i<9;i++)for(const y of [1.65,-.85])b.zylinder(.04,.03,dunkel,[-2.4+i*.6,y,-.56],[PI/2,0,0],{seg:14});for(const [x,y] of [[-.72,1.23],[.72,1.23],[-.72,-.5],[.72,-.5]])b.zylinder(.045,.02,dunkel,[x,y,.003],[PI/2,0,0],{eltern:g,seg:20});const th=b.zeit(7,'Stiften')-.3,tz=b.zeit(8,'Holz')-.25;
  return t=>{const i=kf(t,[[0,-.62],[.62,0]]),h=H*stufe(th,th+.45,t),z=Wg*stufe(tz,tz+.7,t);k.position.x=-z;s.position.set(i-z,h,0);p.forEach(q=>{q.position.y=.05+Math.max(0,h-.0+(-.0))-(h>0?Math.min(h,.03):0)});b.kamera(kf(t,[[0,[-2.6,2.5,6.4]],[1.5,[-.4,1.75,5.9]],[2.12,[-.1,1.65,6.1]],[2.65,[-1.9,1.7,11.5]]]),kf(t,[[0,[.12,.72,0]],[2.12,[.12,.72,0]],[2.65,[-1.04,1.27,0]]]),32,{t})}}

film.szenen.forEach(z=>{const f=z.bau;z.bau=b=>f(ohneSplitter(b))});
export default film;
