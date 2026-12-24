import {T,V,kf,lerp,clamp,stufe,raus,feder,zufall} from 'fakten3d';
import {Mensch,KOERPERDATEN} from 'mensch';
import * as W from 'welt';
import {hookText} from './hooktext.js';
// Achsen: Scheiben stehen in der xy-Ebene, -z = draußen, +z = Kabine. Flugrichtung = +x.
const PI=Math.PI;
// Pullover: Haut unter dem Stoff an Brust und Schultern ausblenden (die Engine lässt am Hals einen Rand stehen), sie sticht sonst bei stark gebeugtem Hals durch den Stoff
const unterStoff=v=>{const P=KOERPERDATEN.pos;const x=Math.abs(P[v*3]),y=P[v*3+1];return y>2&&x<2.6&&(y<4.75||x>.78&&y<5.5)};unterStoff.key='pulli10';
class Passagier extends Mensch{verdecke(l){return super.verdecke(l.length?[...l,unterStoff]:l)}}
// Stoff in der Tiefe 4,5 cm vor die Haut legen (entlang des Sehstrahls, im Bild unverändert): am gereckten Hals stößt die Haut sonst durch
const stoffVor=(m,d=.045)=>{for(const h of [].concat(m.teile.oben.material)){const f=h.onBeforeCompile,k=h.customProgramCacheKey?.bind(h);h.onBeforeCompile=(q,r)=>{f?.call(h,q,r);q.vertexShader=q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xyz-=normalize(mvPosition.xyz)*'+d.toFixed(3)+';gl_Position=projectionMatrix*mvPosition;')};h.customProgramCacheKey=()=>(k?k():'')+'vor'+d;h.needsUpdate=true}};
const TYP={gesicht:'Lukas',haar:'kurz',outfit:'pullover',farben:{oben:'#a8702c',hose:'#2f3a48',schuhe:'#d9d5cc'}};
// Kanten der drei Scheiben im Schnitt (leicht getöntes Glas, außen bläulich, Mitte grünlich, innen warm)
const KA='#5798ad',KM='#5caa88',KI='#cdb673',ROT='#d8331f';
// Abgerundet-hochovaler Umriss (Superellipse), gegen den Uhrzeigersinn
const oval=(w,h,cx=0,cy=0,n=96)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),p=2/2.9;return[cx+w/2*Math.sign(c)*Math.abs(c)**p,cy+h/2*Math.sign(s)*Math.abs(s)**p]});
const kreis=(r,cx,cy,n=48)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(-i/n*2*Math.PI),cy+r*Math.sin(-i/n*2*Math.PI)]);
// Fläche zwischen zwei Umrissen (Laibung)
function laibung(b,A,za,B,zb,mat){const P=[],I=[],n=A.length;for(let i=0;i<=n;i++){const a=A[i%n],c=B[i%n];P.push(a[0],a[1],za,c[0],c[1],zb);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=mat.clone();m.side=T.DoubleSide;const q=b.netz(g,m);q.castShadow=false;return q}
const ring=(b,U,z,r,mat,e)=>b.rohr(U.filter((_,i)=>i%2===0).map(p=>[p[0],p[1],z]),r,mat,{zu:true,seg:160,eltern:e});
// Echtes Glas: Flächen klar mit Spiegelung, geschliffene Kante dichter und grünlich
function scheibe3(b,U,d,{kante='#8fcbb8',farbe='#eaf7f5',deck=.05,loecher=[],eltern,pos=[0,0,0],spiegel=1.1,kdeck=.8}={}){
  const g=b.glas(farbe,{deck,rau:.03}),uSp={value:spiegel},alt=g.onBeforeCompile;/* Spiegelstärke je Scheibe: envMapIntensity wirkt nicht auf die Szenen-Umgebung */g.onBeforeCompile=q=>{alt(q);q.uniforms.uSp=uSp;q.fragmentShader='uniform float uSp;\n'+q.fragmentShader.replace('float fr=pow(','totalSpecular*=uSp;float fr=pow(')};g.customProgramCacheKey=()=>'glasSp';const k=new T.MeshPhysicalMaterial({color:kante,roughness:.14,clearcoat:1,clearcoatRoughness:.06,transparent:kdeck<1,opacity:kdeck,side:T.DoubleSide,emissive:kante,emissiveIntensity:.12});
  const s=new T.Shape(U.map(p=>new T.Vector2(...p)));loecher.forEach(l=>s.holes.push(new T.Path(l.map(p=>new T.Vector2(...p)))));
  const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),[g,k]);m.position.set(...pos);m.castShadow=false;m.receiveShadow=false;(eltern||b.s).add(m);m.glas=g;m.spiegel=uSp;m.kante=k;return m}
// ---------- Himmel in Reiseflughöhe: Wolkenmeer unter dem Horizont, zieht vorbei. mitte = Blickrichtung (rad, 0 = -z)
function luftraum(b,{mitte=0,tempo=1,saat=1,umgebung='himmel',n=30,hoch=0,tief=.30,unten='#dbe8f3'}={}){b.himmel('#1f5fae',unten,{wolken:.28,nebel:0,umgebung});
  const G=W.wolken(b,{n,saat,farben:['#ffffff','#9db6d0']}),L=G.children.map((m,i)=>({m,e:-.02-tief*Math.pow(zufall(i,saat+21),1.3)+hoch,a:zufall(i,saat+22)*2.6-1.3})).sort((p,q)=>q.e-p.e);
  L.forEach((o,i)=>{o.m.renderOrder=-8+i*.01;o.m.material.opacity=.95});
  return t=>{for(const o of L){const nah=clamp((-o.e+hoch)/.3),a=(((o.a-t*tempo*(.012+.05*nah))+1.3)%2.6+2.6)%2.6-1.3+mitte,r=205;o.m.position.set(Math.sin(a)*r,Math.tan(o.e)*r,-Math.cos(a)*r);o.m.scale.setScalar(.55+1.5*nah);o.m.lookAt(0,o.m.position.y*.35,0)}}}
function tragflaeche(b,x=2.7){const g=new T.Group(),m=b.mat('#c9cfd4',{rau:.32,metall:.35,lack:.4}),dk=b.mat('#6d767e',{rau:.5}),f=b.form([[2.2,0],[-2.2,0],[-4.3,-11],[-3.0,-11]].map(([x,z])=>[x,-z]),.16,m,[0,0,0],[-PI/2,0,0],{fase:.05,eltern:g});f.castShadow=false;
  b.form([[-3.0,0],[-4.3,0],[-4.9,1.5],[-4.4,1.5]],.08,b.mat('#2c4a72',{rau:.35,lack:.6}),[0,.05,-11],[.18,0,0],{fase:.03,eltern:g});
  for(const [x0,w,l,r] of [[-2.35,.03,9.6,.19],[-1.5,.012,9.4,.14],[.9,.012,9.4,-.05]])b.quader(w,.012,l,dk,[x0,.212,-5.4],[0,r,0],{eltern:g}).castShadow=false;
  g.position.set(x,-.35,-1.6);g.rotation.x=.04;b.add(g);return g}
const WB=.27,WH=.39,CY=1.2,ZI=-.026,LOCH=[0,CY-WH/2+.055],LR=.0076;
// ---------- Kabine: Wandverkleidung, Gepäckfächer, Leselampen, Sitzreihen, gegenüberliegende Seite
const innenraum=W.requisit((B,o)=>{const PA='seide:#e4e1d9',PB='plast:#d3d0c8',X0=3,X1=-6.2,LA=X0-X1;
  const seite=(xs,offen)=>{
    B.form([[X1,-.05],[X0,-.05],[X0,1.8],[X1,1.8]],.012,PA,[0,0,-.013],null,{fase:0,streu:0,loecher:xs.map(x=>oval(WB+.075,WH+.085,x,CY,64).reverse())});
    for(let i=0;i<xs.length;i++){const x=xs[i];B.q(.0035,1.24,.002,'matt:#8f8b82',[o.eng?(i?9:0):x+.28,.56,.0]);
      if(!offen){B.form(oval(WB+.07,WH+.08,x,CY,40),.004,'plast:#dedbd3',[0,0,-.014],null,{fase:0});B.form(oval(WB,WH,x,CY,40),.003,'leucht:#dcebf8',[0,0,-.0085],null,{fase:0})}}
    // Sockel mit Stoff, Aluleiste
    B.q(LA,.5,.014,'stoff:#5c6878',[(X0+X1)/2,.02,.006]);B.q(LA,.022,.014,'metall:#b9bec3',[(X0+X1)/2,.525,.008],null,{r:.004});
    // Gepäckfach als Profil entlang der Kabine
    B.in([X0,0,0],[0,-PI/2,0],1,()=>B.form([[-.02,1.70],[.05,1.70],[.44,1.745],[.63,1.87],[.69,2.06],[.56,2.25],[-.02,2.33]],LA,'plast:#e6e4de',null,null,{fase:.012,fs:2}));
    for(let i=0;i<7;i++){const x=X0-.5-i*1.32;B.in([x,0,0],[0,-PI/2,0],1,()=>B.rohr([[.445,1.742,0],[.637,1.866,0],[.697,2.06,0],[.565,2.256,0]],.0035,'matt:#8b8880',{seg:14,rund:4}));B.q(.15,.02,.03,'metall:#b9bec3',[x-.66,1.79,.545],[.9,0,0],{r:.006})}
    B.q(LA,.012,.05,'leucht:#fff1d8',[(X0+X1)/2,1.695,.03]);
    // Leselampen und Luftdüsen über jeder Reihe
    for(const x of o.reihen){B.in([x+.12,1.722,.27],[.115,0,0],1,()=>{B.q(.2,.014,.33,'plast:#d2cfc7',[0,-.012,0],null,{r:.008});for(const k of [-1,0,1]){B.zyl(.021,.014,'plast:#f1efe9',[-.04,-.022,k*.09],null,{seg:16});B.zyl(.0125,.004,'leucht:#fff0cf',[.045,-.016,k*.09],null,{seg:14})}B.q(.05,.004,.09,'matt:#22262b',[.078,-.0145,0])})}};
  seite(o.xs,true);if(!o.eng){B.in([0,0,3.44],null,[1,1,-1],()=>seite([1.4,.84,.28,-.28,-.84,-1.4,-1.96],false));
    B.fl(LA,2.4,'plast:#f0eee9',[(X0+X1)/2,2.29,1.72],[PI/2,0,0]);B.boden(LA,3.6,'teppich:#46546a',[(X0+X1)/2,0,1.72],{nx:6,ny:3});
    B.fl(3.5,2.5,'plast:#d9d6ce',[X1+.05,1.1,1.72],[0,PI/2,0]);B.q(.05,.11,.36,'leucht:#5fe08a',[X1+.1,2.0,1.72],null,{r:.01});W.vorhang(B,{pos:[X1+.14,0,1.72],rot:PI/2,b:.75,h:1.95,stoff:'stoff:#3a4f6e',tiefe:.04});
    for(const x of o.reihen)W.flugsitz(B,{pos:[x,0,2.68],rot:PI/2,farbe:'#33506f'})}
  for(const x of o.reihen)W.flugsitz(B,{pos:[x,0,.76],rot:PI/2,farbe:'#33506f'})},{xs:[0],reihen:[-.42,-1.24,-2.06,-2.88,-3.7]});
// Fenster mit drei Scheiben: Trichter, Dichtung, Alurahmen, Loch nur in der mittleren
function fenster(b,x,{loch=true,rollo=.03,aussen=true}={}){const w=b.mat('#dedbd2',{rau:.5}),d=b.mat('#cbc8c0',{rau:.45}),gu=b.mat('#23262a',{rau:.75}),al=b.mat('#c3c8cc',{rau:.32,metall:.85});
  const A=oval(WB+.075,WH+.085,x,CY),M=oval(WB+.028,WH+.032,x,CY),O=oval(WB,WH,x,CY),R=oval(WB+.012,WH+.012,x,CY);
  laibung(b,A,0,M,-.019,w);laibung(b,M,-.019,O,ZI,d);ring(b,A,-.0005,.0028,w);
  laibung(b,O,ZI-.003,R,-.040,gu);laibung(b,R,-.040,R,-.055,al);laibung(b,R,-.062,R,-.082,gu);laibung(b,R,-.082,R,-.105,al);laibung(b,R,-.115,oval(WB+.02,WH+.02,x,CY),-.13,al);
  ring(b,oval(WB+.008,WH+.008,x,CY),-.054,.0042,gu);ring(b,oval(WB+.008,WH+.008,x,CY),-.1025,.0045,gu);
  const S={i:scheibe3(b,O,.003,{pos:[0,0,ZI-.003],deck:.012,spiegel:.3,farbe:'#9db4b4'}),m:scheibe3(b,R,.006,{pos:[0,0,-.062],deck:.012,spiegel:.2,farbe:'#9db4b4',loecher:loch?[kreis(LR,x+LOCH[0],LOCH[1])]:[]}),a:scheibe3(b,R,.01,{pos:[0,0,-.115],deck:.012,spiegel:.3,farbe:'#9db4b4'})};
  if(rollo>0){const yo=CY+WH/2+.01,yu=CY+WH/2-WH*rollo;b.form(oval(WB+.018,WH+.02,x,CY).filter(p=>p[1]>yu),.003,b.mat('#e4dfd3',{rau:.6}),[0,0,-.0245],null,{fase:0}).castShadow=false;b.quader(.075,.009,.008,b.mat('#c9c3b4',{rau:.5}),[x,yu+.006,-.019],null,{r:.003})}
  if(loch)lochRand(b,x);return S}
function lochRand(b,x){const m=b.mat('#f4fbfa',{rau:.1,lack:1});for(const z of [-.0558,-.0622]){const r=b.netz(new T.TorusGeometry(LR+.0002,.00042,14,72),m,[x,LOCH[1],z]);r.castShadow=false}
  const r=b.zylinder(LR,.0062,b.mat('#8fbdb4',{rau:.3,lack:.8}),[x,LOCH[1],-.059],[PI/2,0,0],{offen:true});r.material.side=T.DoubleSide;r.castShadow=false}
function kabine(b,{xs=[-2.24,-1.68,-1.12,-.56,0,.56],reihen,eng,loch=true}={}){innenraum(b,{xs,...(reihen?{reihen}:{}),eng});const S={};xs.forEach((x,i)=>{S[x]=fenster(b,x,{loch,rollo:x===0?.035:[.2,.45,.12,.3,.06][i%5]})});
  // Außenhaut mit Öffnungen: lässt Sonnenlicht nur durch die Fenster
  b.form([[-6.2,-.6],[3,-.6],[3,2.6],[-6.2,2.6]],.012,b.mat('#e9ecee',{rau:.4}),[0,0,-.128],null,{fase:0,loecher:xs.map(x=>oval(WB+.02,WH+.02,x,CY).reverse())});return S}
// Eisblumen als Bild: verzweigte Kristalle, die vom Lochrand nach außen wachsen
const eisTex=(()=>{let t;return()=>{if(t)return t;const N=2048,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.lineCap='round';let q=0;const z=()=>zufall(++q,77);
  const h=g.createRadialGradient(N/2,N/2,N*.075,N/2,N/2,N*.46);h.addColorStop(0,'rgba(255,255,255,.13)');h.addColorStop(.35,'rgba(255,255,255,.05)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,N,N);
  const ast=(x,y,a,l,w,k)=>{const n=Math.max(4,Math.round(l/13));let px=x,py=y,A=a;for(let i=0;i<n;i++){const u=i/n;A+=(z()-.5)*.10;const nx=px+Math.cos(A)*l/n,ny=py+Math.sin(A)*l/n;g.strokeStyle=`rgba(255,255,255,${(.85-.55*u)*(k?.75:1)})`;g.lineWidth=Math.max(.8,w*(1-.8*u));g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();px=nx;py=ny;if(k<2&&i>0)for(const s of [-1,1])if(z()>.36)ast(px,py,A+s*(.85+.3*z()),l*(.34-.2*u)*(.6+.7*z()),w*.55,k+1)}};
  for(let i=0;i<30;i++){const a=i/30*2*PI+(z()-.5)*.12,r=N*.0765,l=N*(.12+.26*z()*z()+(i%5===0?.08:0));ast(N/2+Math.cos(a)*r,N/2+Math.sin(a)*r,a,l,5,0)}
  for(let i=0;i<1500;i++){const a=z()*2*PI,r=N*(.078+.36*z()*z());g.fillStyle=`rgba(255,255,255,${.25+.6*z()})`;g.fillRect(N/2+Math.cos(a)*r,N/2+Math.sin(a)*r,1+2.4*z(),1+2.4*z())}
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.arc(N/2,N/2,N*.074,0,7);g.fill();t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}})();
function reif(b){const g=new T.RingGeometry(LR*1.08,.027,64,8),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),q=Math.hypot(p.getX(i),p.getY(i))/(.022+.004*Math.sin(a*9)+.003*Math.sin(a*17+1));c.push(1,1,1,.85*Math.pow(clamp(1.15-q),.8))}g.setAttribute('color',new T.Float32BufferAttribute(c,4));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));m.position.set(0,LOCH[1],-.05545);m.renderOrder=4;b.add(m);return m}
function eis(b,x=0){const s=LR/.0745,m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshPhysicalMaterial({map:eisTex(),transparent:true,depthWrite:false,roughness:.35,emissive:'#d8ecfb',emissiveMap:eisTex(),emissiveIntensity:.2,side:T.DoubleSide,clearcoat:.6}));m.position.set(x,LOCH[1],-.0555);m.renderOrder=4;b.add(m);
  const k=b.viele(230,new T.OctahedronGeometry(1,0),b.mat('#ffffff',{rau:.12,lack:1,emissive:'#cfe6f7',emissiveIntensity:.25}),i=>{const a=zufall(i)*2*PI,r=LR*1.05+Math.pow(zufall(i,1),2)*.02,l=.0004+.0011*zufall(i,2)*(1-r/.04);return{p:[x+Math.cos(a)*r,LOCH[1]+Math.sin(a)*r,-.0554],r:[zufall(i,3)*.6,zufall(i,4)*.6,a+(zufall(i,5)-.5)*1.6],s:[l,l*.24,l*.24]}},{schatten:false});return{m,k}}
// ---------- Mensch: Fingerspitze und Kopfkontakt aus den echten Körperpunkten
function spitzeVon(m,n){const p=m.teile['hand_'+n].geometry.attributes.position,a=m._r('zei2_'+n),c=m._r('zei3_'+n),d=c.clone().sub(a).normalize(),v=V();let best=-1,o=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(c);if(v.length()>.045)continue;const q=v.dot(d),s=v.clone().addScaledVector(d,-q).length();if(q-s*.6>best){best=q-s*.6;o=v.clone()}}return()=>m.k['zei3_'+n].localToWorld(o.clone())}
// Fingerspitze genau auf ziel legen; F = Fingerrichtung
function tippe(m,n,sp,ziel,F,flaeche,{ellbogen,je={zei:.05,mit:.78,rin:.86,kle:.92,dau:.75}}={}){let h=ziel.clone().addScaledVector(F,-.18);for(let k=0;k<4;k++){m.hand(n,h,{finger:F,flaeche,ellbogen});m.finger(n,.8,je);m.updateMatrixWorld(true);h.add(ziel.clone().sub(sp()))}}
// Kleinster z-Wert von Kopfhaut und Haar (Haar: dünne Randsträhnen dürfen sich anlegen)
function kopfKante(m){const u=m._r('kopf'),L=[];for(const [q,an] of [[m.gesicht,1],[m.teile.haar,.9]]){if(!q)continue;const g=q.geometry,p=g.attributes.position,P=[],s=an===1?2:Math.max(1,Math.floor(p.count/9000));for(let i=0;i<p.count;i+=s){const v=V(p.getX(i),p.getY(i),p.getZ(i)).sub(u);if(v.length()<.22&&v.y>-.03)P.push(v)}L.push({P,an})}
  return()=>{m.updateMatrixWorld(true);const e=m.k.kopf.matrixWorld.elements;let k=1e9;for(const {P,an} of L){const Z=P.map(v=>e[2]*v.x+e[6]*v.y+e[10]*v.z+e[14]);if(an===1)k=Math.min(k,...[Z.reduce((a,c)=>Math.min(a,c),1e9)]);else{Z.sort((a,c)=>a-c);k=Math.min(k,Z[Math.floor(Z.length*.012)]||1e9)}}return k}}
// Kratzer auf der innersten Scheibe: Zickzack des Fingernagels, t = Zeichenzeit
const bahn=s=>{const k=s*2.6;return[-.112+.062*Math.abs(((k+1)%2+2)%2-1)+.003*Math.sin(s*17),CY+.085-.021*k+.003*Math.sin(s*11)]};
const ds=1/95;
const kratzer=(b,d=1)=>b.viele(400,new T.BoxGeometry(1,1,1),b.mat('#ffffff',{rau:.3,emissive:'#ffffff',emissiveIntensity:.55}),(j,t)=>{const i=j>>1,q=j&1,s=i*ds;if(s>t||(q&&zufall(i,3)<.45))return null;const a=bahn(s),c=bahn(s+ds),dx=c[0]-a[0],dy=c[1]-a[1];return{p:[(a[0]+c[0])/2,(a[1]+c[1])/2+(q?.0018+.0008*zufall(i>>3):0),ZI+.0004],r:[0,0,Math.atan2(dy,dx)],s:[Math.hypot(dx,dy)*1.12,d*(q?.0005:.0013)*(.7+.6*zufall(i,1)),.0004]}},{schatten:false});
// Sitzend zur Scheibe (-z) lehnen, bis der Kopf sie berührt (e=1). x = Kopfmitte
function lehnen(m,kante,t,e,{x=0,atem=1,zu=0}={}){m.rotation.y=PI/2;m.position.set(0,0,.33);m.sitzen(t*atem,.47,{neigen:-.06*e,beugen:lerp(-.05,lerp(.24,.12,zu),e),drehen:lerp(0,lerp(.85,.85,zu),e)});
  m.k.hals.rotation.set(.06*e,lerp(-.22,.22,zu)*e,-.21*e);m.k.hals2.rotation.set(.05*e,lerp(-.22,.22,zu)*e,-.21*e);m.k.kopf.rotation.set(lerp(.05,.10,zu)*e,lerp(-.30,.30,zu)*e,-.20*e);m.updateMatrixWorld(true);
  const h=m.k.kopf.getWorldPosition(V());m.position.x=x-h.x;const KZ=kante();m.position.z+=(ZI+.0006-KZ)*stufe(0,1,e);m.updateMatrixWorld(true);
  for(const [n,s] of [['l',1],['r',-1]]){m.fuss(n,m._p(.13*s,0,.42));m.hand(n,m._p(lerp(.055,.09,zu)*s,.70,lerp(.25,.17,zu)),{finger:m._r_(-.75*s,-.1,.6),flaeche:m._r_(0,-1,.1)});m.finger(n,.3)}}
const nebelTex=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,10,128,128,126);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.55,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256);t=new T.CanvasTexture(c);return t}})();
const hauch=(b,w,h,pos)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:nebelTex(),transparent:true,depthWrite:false,side:T.DoubleSide}));m.position.set(...pos);m.renderOrder=5;b.add(m);return m};


// ---- Großer Querschnitt (Schnittebene x=0, Material bei x>0). Links draußen, rechts Kabine (Kamera bei -x)
const Q={h:2.3,cy:1.5,a:[-.66,-.5],m:[-.12,-.04],i:[.34,.38],ly:.72,lr:.1};
const halb=(w,h,cy)=>oval(w,h,0,cy,192).filter(p=>p[0]>=-1e-6).sort((p,q)=>p[1]-q[1]);
// Geschliffene Glaskante: dunkle Ränder, heller Kern, feine Lichtzüge
const kantenTex=new Map(),kanteBild=f=>{if(kantenTex.has(f))return kantenTex.get(f);const c=document.createElement('canvas');c.width=128;c.height=1024;const g=c.getContext('2d'),k=new T.Color(f),st=(d,h)=>{const q=k.clone();h>0?q.lerp(new T.Color('#f2fffb'),h):q.multiplyScalar(1+h);return'#'+q.getHexString()};const l=g.createLinearGradient(0,0,128,0);l.addColorStop(0,st(0,-.45));l.addColorStop(.14,st(0,-.1));l.addColorStop(.34,st(0,.42));l.addColorStop(.52,st(0,.10));l.addColorStop(.72,st(0,.30));l.addColorStop(.88,st(0,-.15));l.addColorStop(1,st(0,-.5));g.fillStyle=l;g.fillRect(0,0,128,1024);g.filter='blur(5px)';for(let i=0;i<34;i++){g.fillStyle=zufall(i,5)>.5?`rgba(255,255,255,${.05+.12*zufall(i,6)})`:`rgba(10,50,50,${.05+.12*zufall(i,6)})`;g.fillRect(128*zufall(i,7)-8,1024*zufall(i,8)-120,3+16*zufall(i,9),100+300*zufall(i,10))}g.filter='none';const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;kantenTex.set(f,t);return t};
// Scheibe im Schnitt: klare Fläche, polierte Schnittkante; Loch nur mit loch:true
function scheibe(b,z,farbe,{loch=false,deck=.09}={}){const g=new T.Group(),U=halb(1.67,Q.h-.03,Q.cy),[z0,z1]=z,d=z1-z0,yo=Q.cy+Q.h/2,yu=Q.cy-Q.h/2;let P=U.map(p=>[...p]);P[0][0]=0;P[P.length-1][0]=0;
  if(loch){for(let i=0;i<=24;i++){const a=PI/2-i/24*PI;P.push([Q.lr*Math.cos(a),Q.ly+Q.lr*Math.sin(a)])}}
  const m=scheibe3(b,P,d,{kante:farbe,farbe:'#e6f5f2',deck,pos:[0,0,z0],eltern:g,spiegel:.25,kdeck:.55});
  const k=b.mat('#ffffff',{rau:.1,lack:1,map:kanteBild(farbe),emissive:farbe,emissiveIntensity:.16}),hell=b.mat('#eefaf6',{rau:.12,lack:1,emissive:'#d9f2ea',emissiveIntensity:.35});
  const st=(a,c)=>{b.quader(.014,c-a,d,k,[-.004,(a+c)/2,(z0+z1)/2],null,{r:.006,eltern:g});for(const s of [z0+.007,z1-.007])b.quader(.004,c-a-.01,.006,hell,[-.0115,(a+c)/2,s],null,{r:.0015,eltern:g})};
  if(loch){st(yu,Q.ly-Q.lr);st(Q.ly+Q.lr,yo);const rm=b.mat('#f2fbf8',{rau:.1,lack:1,emissive:'#e4f6f0',emissiveIntensity:.35});for(const zz of [z0,z1])b.netz(new T.TorusGeometry(Q.lr,.008,12,40,PI),rm,[0,Q.ly,zz],[0,0,-PI/2],g);for(const s of [-1,1])b.quader(.012,.012,d,rm,[-.004,Q.ly+s*Q.lr,(z0+z1)/2],null,{r:.004,eltern:g})}else st(yu,yo);
  g.kante=k;g.glas=m.glas;b.add(g);return g}
// Rumpfwand im Schnitt: gefrästes Aluminium, Gummidichtungen, Schrauben, Spante, Dämmmatten
function rumpfwand(b,yu,yo){const gu=b.mat('#1d2023',{rau:.7}),al=b.mat('#d5dadd',{rau:.3,metall:.85}),al2=b.mat('#a9b0b6',{rau:.42,metall:.8}),dk=b.mat('#4b5157',{rau:.45,metall:.7}),fo=b.stoff('textil',{meter:3,farbe:'#d8d2c2',rau:.95}),nt=b.mat('#a59d88',{rau:.9}),ho=b.mat('#2b3036',{rau:.9});
  const U=halb(1.66,Q.h-.05,Q.cy).filter((_,i)=>i%3===0);for(const [z,r] of [[Q.a[0]-.006,.024],[Q.a[1]+.022,.03],[Q.m[0]-.02,.022],[Q.m[1]+.018,.022]])b.rohr(U.map(p=>[p[0],p[1],z]),r,gu,{seg:120});
  for(const [yk,s] of [[yu,-1],[yo,1]]){const y0=yk+s*.3,y1=yk+s*2.6;
    // Dichtungsprofile um die Scheibenkanten, Aluklemmen dazwischen
    for(const [z0,z1] of [[Q.a[0]-.03,Q.a[1]+.045],[Q.m[0]-.04,Q.m[1]+.04]]){b.quader(.03,.075,z1-z0,gu,[-.008,yk+s*.022,(z0+z1)/2],null,{r:.012});}
    b.quader(.034,.05,.2,al,[-.008,yk+s*.018,-.325],null,{r:.008});
    b.quader(.012,Math.abs(y1-y0),.5,ho,[-.012,(y0+y1)/2,-.35],null,{r:.002});b.quader(.034,.05,.58,al,[-.012,y0,-.34],null,{r:.008});
    for(let i=0;i<4;i++){const y=y0+s*(.34+i*.56);b.quader(.07,.5,.3,fo,[-.012,y,-.24],null,{r:.06});for(const d of [-.12,.12])b.quader(.074,.006,.29,nt,[-.012,y+d,-.24],null,{r:.003});
      b.quader(.05,.03,.17,al,[-.014,y-s*.28,-.53],null,{r:.006});b.quader(.05,.14,.028,al,[-.014,y-s*.23,-.455],null,{r:.006})}
    for(const [z,y] of [[-.42,.16],[-.2,.16]]){b.zylinder(.056,.012,al2,[-.014,yk+s*y,z],[0,0,PI/2],{seg:40});b.zylinder(.038,.03,al,[-.022,yk+s*y,z],[0,0,PI/2],{seg:6});b.zylinder(.018,.034,dk,[-.024,yk+s*y,z],[0,0,PI/2],{seg:24})}
    b.quader(.034,.24,.035,al,[-.01,yk+s*.09,.0],null,{r:.008})}
  b.viele(46,new T.SphereGeometry(.019,14,10),b.mat('#cfd5da',{rau:.3,metall:.5}),i=>{const a=-PI/2+(i+.5)/46*PI;return{p:[.99*Math.cos(a)**.7,Q.cy+1.32*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.7,-.693],s:[1,1,.35]}})}
function schnitt(b,{saat=1}={}){const wk=luftraum(b,{mitte:PI/2,saat,n:34,hoch:.06,umgebung:'studio'});b.licht({sonne:[-4.5,5,2.2],weite:3.4,ziel:[0,1.4,0],umgebung:.95,staerke:2.6});
  const loch=(w,h,cy)=>{const U=halb(w,h,cy);U[0][0]=0;U[U.length-1][0]=0;return[[0,-2.6],[2.4,-2.6],[2.4,5.6],[0,5.6],...U.reverse()]};
  const al=b.mat('#c2c8cd',{rau:.36,metall:.75}),alk=b.stoff('metall',{farbe:'#eef1f3',meter:1.6,rau:.34});b.form(loch(1.7,Q.h,Q.cy),.64,al,[0,0,-.67],null,{fase:0});
  const yu=Q.cy-Q.h/2,yo=Q.cy+Q.h/2;for(const [a,c] of [[-2.6,yu],[yo,5.6]]){b.quader(.012,c-a,.62,alk,[-.004,(a+c)/2,-.35],null,{r:.003});b.quader(.016,c-a,.05,b.mat('#e6eaec',{rau:.25,metall:.6}),[-.006,(a+c)/2,-.655],null,{r:.003})}
  b.form(loch(1.72,Q.h+.02,Q.cy),.02,b.mat('#eef1f3',{rau:.28,lack:.7}),[0,0,-.692],null,{fase:0});rumpfwand(b,yu,yo);
  // Innenverkleidung mit Dämmung dahinter
  const tr=b.mat('#e3ded2',{rau:.55}),dm=b.stoff('textil',{meter:3,farbe:'#cfc5ad',rau:1});b.form(loch(1.7,Q.h+.2,Q.cy-.1),.1,tr,[0,0,.31],null,{fase:0});for(const [a,c] of [[-2.6,yu-.2],[yo,5.6]])b.quader(.014,c-a,.1,b.mat('#f1ede3',{rau:.5}),[-.004,(a+c)/2,.36],null,{r:.004});
  for(const [a,c] of [[-2.6,yu-.24],[yo+.05,5.6]])b.quader(1.2,c-a,.3,dm,[.6,(a+c)/2,.15],null,{r:.05});
  // Kabine dahinter: Wand, Sitze, Gepäckfach (liegt in der Unschärfe)
  b.quader(.06,16,14,b.mat('#cfc6b6',{rau:.9}),[6.5,1.5,7.4]).castShadow=false;W.flugsitz(b,{pos:[2.5,-2.15,2.6],rot:PI/2,s:3.1,farbe:'#33506f'});W.flugsitz(b,{pos:[4.9,-2.15,2.6],rot:PI/2,s:3.1,farbe:'#33506f'});
  b.quader(5,.9,2.4,b.mat('#ece9e2',{rau:.5}),[3.6,4.3,1.75],null,{r:.2}).castShadow=false;b.quader(5,.05,.1,b.leucht('#fff1d8'),[3.6,3.82,.75]).castShadow=false;b.punkt([-1.2,2.8,2.2],'#ffe9cc',5,7);
  return{a:scheibe(b,Q.a,KA,{deck:.1}),m:scheibe(b,Q.m,KM,{loch:true}),i:scheibe(b,Q.i,KI,{deck:.05}),wk}}
// Luftteilchen in einem Kasten [y0,y1,z0,z1]; Zittern bleibt im Kasten
const TR=.036,luftMat=b=>b.mat('#f08a2c',{rau:.16,lack:1,emissive:'#e8650c',emissiveIntensity:.38}),kugelG=()=>new T.SphereGeometry(TR,18,14);
const platz=(i,n,[y0,y1,z0,z1],t,s=0)=>{const sp=Math.max(1,Math.round(Math.sqrt(n*(z1-z0)/(y1-y0)))),ze=Math.ceil(n/sp),a=i%sp,r=Math.floor(i/sp),dz=(z1-z0)/sp,dy=(y1-y0)/ze,f=2.2+zufall(i,s+5)*2;return[.05+.12*zufall(i,s+3),y0+(r+.5)*dy+dy*.3*Math.sin(t*f+zufall(i,s)*7)+dy*.12*(zufall(i,s+1)-.5),z0+(a+.5)*dz+Math.max(0,dz/2-TR-.006)*.85*Math.sin(t*f*1.23+zufall(i,s+2)*7)]};
const luft=(b,n,box,s)=>b.viele(n,kugelG(),luftMat(b),(i,t)=>({p:platz(i,n,box,t,s)}),{schatten:false});
const KAB=[-.5,4.1,.45,1.75],SPALT=[.42,2.58,-.02,.32],RAUM=[.42,2.58,-.48,-.14],AUS=[-.3,4.0,-1.9,-.72];
const weg=(P,u)=>{u=clamp(u)*(P.length-1);const i=Math.min(P.length-2,Math.floor(u)),f=u-i;return P[i].map((v,k)=>lerp(v,P[i+1][k],f))};
// Druckpfeile aus rot eloxiertem Aluminium
function druckPfeile(b,z0,z1,n,r){const L=[],m=b.mat(ROT,{rau:.28,metall:.35,lack:.8,emissive:ROT,emissiveIntensity:.28});for(let i=0;i<n;i++){const p=b.pfeil([-.03,0,z0],[-.03,0,z1],ROT,r);p.traverse(o=>{if(o.isMesh)o.material=m});p.y0=lerp(.95,2.4,i/(n-1));L.push(p)}L.setze=(t,an=1,hub=.03)=>L.forEach((p,i)=>{const k=feder(clamp(an*1.6-i*.12));p.visible=k>.01;p.scale.setScalar(k||.001);const h=hub*(.5+.5*Math.sin(t*7+i*.5));p.position.set(-.03,p.y0,z0+(z0>z1?h:-h))});return L}
// Bewegungsunschärfe für eine eigene Kamerafahrt f(t) -> [pos,ziel,fov]
function fahre(b,t,f,op={}){const a=f(t);b.kamera(a[0],a[1],a[2],{t,wackeln:.002,...op});const v=f(t-1/50),c=b.cam;const x=V(...a[0]).distanceTo(V(...v[0]))/Math.max(.05,V(...a[0]).distanceTo(V(...a[1])));if(x>.01){c.updateMatrixWorld();const j=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert(),d=c.clone();d.fov=v[2];d.position.set(...v[0]);d.lookAt(...v[1]);d.updateProjectionMatrix();d.updateMatrixWorld();b._wisch=new T.Matrix4().multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse).multiply(j)}}
// Kabinenlicht: tiefe Sonne durch die Fenster, warmes Deckenlicht
function kabinenlicht(b,{sonne=[1.5,.22,-1.45],staerke=3.4,umgebung=.6,ziel=[-.2,1.1,.3],weite=1.5,weich=3}={}){b.umgebung('studio');b.licht({sonne:sonne.map(v=>v*4),farbe:'#ffe9c8',staerke,umgebung,weite,ziel,weich,kante:0});b.punkt([.7,1.62,.9],'#ffe8cc',1.5,4);b.punkt([-1.8,2.0,1.5],'#fff0dc',1.6,5)}
// Unter den Fenstern: Klapptisch mit Becher, Buch und Kopfhörern; darüber Gepäckfach mit Lichtband
function reiseplatz(b){b.quader(.62,.022,.3,b.mat('#eef1f3',{rau:.45}),[.0,.655,.24],null,{r:.01});b.quader(.64,.012,.32,b.mat('#a7b3be',{rau:.4}),[.0,.64,.24],null,{r:.006});for(const x of [-.325,.325])b.quader(.016,.03,.5,b.mat('#8492a0',{rau:.4}),[x,.632,.28],null,{r:.006});
  b.dreh([[0,0],[.026,0],[.035,.085],[.0375,.088],[.034,.088],[.031,.074],[0,.072]],b.mat('#e9e6de',{rau:.5}),[.2,.666,.24]).material.side=T.DoubleSide;b.zylinder(.0315,.002,b.mat('#4a2a16',{rau:.2}),[.2,.741,.24]);
  b.quader(.15,.02,.2,b.mat('#2d5a57',{rau:.6}),[-.17,.677,.24],[0,.3,0],{r:.004});b.quader(.144,.014,.196,b.mat('#fbf7ec'),[-.167,.677,.241],[0,.3,0],{r:.002});b.quader(.09,.0015,.02,b.mat('#fff2c9'),[-.17,.6878,.21],[0,.3,0]);
  b.quader(.072,.009,.145,b.mat('#2b333b',{rau:.4}),[.045,.671,.25],[0,-.18,0],{r:.004});b.quader(.064,.001,.132,b.mat('#20303c',{rau:.1,emissive:'#6fc3f2',emissiveIntensity:.12}),[.045,.6759,.25],[0,-.18,0],{r:.0004})}
// Beschlag auf der Scheibe, je Bild neu gemalt (nur von t abhängig): läuft vom Rand her zu, Tropfen ziehen klare Bahnen
const BAHN=Array.from({length:9},(_,i)=>({x:.10+.80*((i*.618+.13)%1),y:.10+.38*zufall(i,41),t0:.55+1.0*zufall(i,42),v:.30+.30*zufall(i,43),r:.8+.6*zufall(i,44)})),bahnY=(q,t)=>q.y+Math.max(0,t-q.t0)*q.v*(.8+.2*Math.sin(t*5+q.x*20)),bahnX=(q,y)=>q.x+.010*Math.sin(y*31+q.x*40)+.006*Math.sin(y*73);
function beschlag(b,x){const N=640,H=Math.round(N*WH/WB),neu=()=>{const c=document.createElement('canvas');c.width=N;c.height=H;return c},fein=neu(),c=neu(),g=c.getContext('2d'),h=fein.getContext('2d');h.fillStyle='rgba(214,224,230,.93)';h.fillRect(0,0,N,H);
  for(let i=0;i<7000;i++){const z=k=>zufall(i,50+k),r=.8+3.2*z(0)**3;h.fillStyle=z(1)>.5?`rgba(250,253,255,${.25+.5*z(2)})`:`rgba(128,150,168,${.12+.28*z(2)})`;h.beginPath();h.arc(N*z(3),H*z(4),r,0,7);h.fill()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const geo=new T.ShapeGeometry(new T.Shape(oval(WB,WH,0,0).map(p=>new T.Vector2(...p))),24),p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/WB+.5,p.getY(i)/WH+.5);
  const q=new T.Mesh(geo,new T.MeshStandardMaterial({map:tx,transparent:true,depthWrite:false,roughness:.7}));q.position.set(x,CY,-.0545);q.renderOrder=4;b.add(q);
  const perle=b.mat('#dbe9f2',{rau:.03,lack:1,transparent:true,opacity:.85});const tr=b.viele(170+BAHN.length,new T.SphereGeometry(1,16,12),perle,(i,t)=>{if(i<BAHN.length){const k=BAHN[i],y=bahnY(k,t),s=.0048*k.r*stufe(k.t0-.5,k.t0,t);return y>.95||s<=0?null:{p:[x+(bahnX(k,y)-.5)*WB*.94,CY+(.5-y)*WH,-.054],s:[s*.8,s*1.35,s*.5]}}
    const a=zufall(i)*6.283,r=Math.sqrt(zufall(i,1)),s=(.0011+.0030*zufall(i,3)**3)*stufe(.3+zufall(i,5)*.8,.9+zufall(i,5)*.8,t);return{p:[x+Math.cos(a)*r*WB*.46,CY+Math.sin(a)*r*WH*.46,-.054],s:[s,s*1.12,s*.5]}},{schatten:false});
  return t=>{g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,N,H);g.drawImage(fein,0,0);g.globalCompositeOperation='destination-in';const e=stufe(-.35,1.25,t),l=g.createRadialGradient(N/2,H*.44,0,N/2,H*.44,H*.62);const mi=clamp(e*1.6-.6),ra=clamp(e*1.6);l.addColorStop(0,`rgba(0,0,0,${mi})`);l.addColorStop(.45,`rgba(0,0,0,${(mi+ra)/2})`);l.addColorStop(1,`rgba(0,0,0,${ra})`);g.fillStyle=l;g.fillRect(0,0,N,H);
    g.globalCompositeOperation='destination-out';g.lineCap='round';for(const k of BAHN){const y1=Math.min(1.02,bahnY(k,t));if(y1<=k.y+.002)continue;for(const [w,a] of [[17,.45],[10,.9]]){g.strokeStyle=`rgba(0,0,0,${a})`;g.lineWidth=w*k.r;g.beginPath();for(let y=k.y;y<y1;y+=.01){const X=(.5+(bahnX(k,y)-.5)*.94)*N;y===k.y?g.moveTo(X,y*H):g.lineTo(X,y*H)}g.stroke()}}
    tx.needsUpdate=true;tr.setze(t)}}
// Rumpf nach hinten verlängert, Bauch gerundet, Tragfläche: nur für den Blick entlang der Außenhaut
function rumpfweit(b){const la=b.mat('#eef0f1',{rau:.22,lack:.9}),st=b.mat('#8d969d',{rau:.5}),gl=b.mat('#2b3a48',{rau:.08,lack:1}),rd=b.mat('#b7bdc2',{rau:.3,metall:.85});b.quader(14,3,.02,la,[-9.99,1.0,-.1225],null,{r:.001});b.quader(14,.15,.0015,b.mat('#27456b',{rau:.25,lack:.9}),[-10,.70,-.133],null,{r:.0005});b.quader(14,.018,.0015,b.mat('#b88a3c',{rau:.3,metall:.6}),[-10,.60,-.133],null,{r:.0005});
  for(let i=2;i<22;i++){const x=-.62*i;if(x>-3)b.form(oval(WB+.022,WH+.022,x,CY,48),.002,gl,[0,0,-.1345],null,{fase:0});else b.form(oval(WB+.02,WH+.02,x,CY,48),.003,gl,[0,0,-.1355],null,{fase:0});ring(b,oval(WB+.04,WH+.04,x,CY),-.1335,.0035,rd);b.quader(.0022,3,.001,st,[x+.31,1,-.1335],null,{r:.0003})}
  const u=b.netz(new T.CylinderGeometry(2,2,20,64,1,true,PI/2,PI/2),la,[-7,-.5,1.8675],[0,0,PI/2]);u.material.side=T.DoubleSide;const f=tragflaeche(b,-9.5);f.position.set(-9.5,-.75,-.05)}
// Scheibe unter Druck: Netze der Gruppe fein unterteilen und nach draußen (-z) wölben, am Rahmen fest. a,h = halbe Breite/Höhe, cx,cy = Mitte
function woelbung(g,{a,h,cx=0,cy=0,fein=.1}){const L=[];g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=q.attributes.position,N=q.attributes.normal,UV=q.attributes.uv,out=[[],[],[]],ng=new T.BufferGeometry(),hol=i=>[P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),UV?UV.getX(i):0,UV?UV.getY(i):0],d=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1]),mi=(p,r)=>p.map((v,k)=>(v+r[k])/2);
    const teil=(A,B,C,n)=>{const e=[d(A,B),d(B,C),d(C,A)],m=Math.max(...e);if(m<fein||n>11){for(const v of [A,B,C]){out[0].push(v[0],v[1],v[2]);out[1].push(v[3],v[4],v[5]);out[2].push(v[6],v[7])}return}const k=e.indexOf(m),[p,r,s]=k===0?[A,B,C]:k===1?[B,C,A]:[C,A,B],M=mi(p,r);teil(p,M,s,n+1);teil(M,r,s,n+1)};
    const G=q.groups.length?q.groups:[{start:0,count:P.count,materialIndex:0}];for(const u of G){const s0=out[0].length/3;for(let i=u.start;i<Math.min(P.count,u.start+u.count);i+=3)teil(hol(i),hol(i+1),hol(i+2),0);if(q.groups.length)ng.addGroup(s0,out[0].length/3-s0,u.materialIndex)}
    ng.setAttribute('position',new T.Float32BufferAttribute(out[0],3));ng.setAttribute('normal',new T.Float32BufferAttribute(out[1],3));ng.setAttribute('uv',new T.Float32BufferAttribute(out[2],2));o.geometry=ng;o.frustumCulled=false;const w=V().setFromMatrixPosition(inv.clone().multiply(o.matrixWorld));L.push({p:ng.attributes.position,n:ng.attributes.normal,p0:out[0],n0:out[1],x:w.x-cx,y:w.y-cy})});
  return hub=>{for(const {p,n,p0,n0,x,y} of L){for(let i=0;i<p.count;i++){const X=(p0[i*3]+x)/a,Y=(p0[i*3+1]+y)/h,fx=Math.max(0,1-X*X),fy=Math.max(0,1-Y*Y),nz=n0[i*3+2];p.setZ(i,p0[i*3+2]-hub*fx*fy);const nx=n0[i*3]-hub*2*X/a*fy*nz,ny=n0[i*3+1]-hub*2*Y/h*fx*nz,l=Math.hypot(nx,ny,nz)||1;n.setXYZ(i,nx/l,ny/l,nz/l)}p.needsUpdate=n.needsUpdate=true}}}
// Bild 0 und Schleifenende: gleicher Blick von draußen durch das Loch der mittleren Scheibe auf den Passagier
const KOPF0=[.078,1.0094,.2817];/* Kopfgelenk in Bild 0 */
const CAM0=[[.027,1.092,-.222],[.027,1.040,.16],58];
// Rumpf von außen: lackiertes Blech, Stöße, Senkniete, Blick durch alle drei Scheiben in die Kabine
function aussen(b,himmel={}){const w=luftraum(b,{mitte:PI,umgebung:'himmel',...himmel});w(0);const S=kabine(b,{xs:[-.62,0,.62],reihen:[.62,-.95,-1.9]});b.licht({sonne:[-1.6,2.4,-4],weite:1.4,ziel:[0,1.1,0],umgebung:.7,staerke:2.6});b.punkt([.35,1.5,.6],'#ffe9cc',2.4,3);b.punkt([-.35,1.25,.55],'#ffe2bd',1.6,3);
  const st=b.mat('#8d969d',{rau:.5}),n=b.mat('#d5dadd',{rau:.3,metall:.4}),la=b.mat('#eef0f1',{rau:.22,lack:.9});b.form([[-3,-.5],[3,-.5],[3,2.5],[-3,2.5]],.004,la,[0,0,-.1325],null,{fase:0,loecher:[-.62,0,.62].map(x=>oval(WB+.022,WH+.022,x,CY).reverse())});
  b.viele(200,new T.CylinderGeometry(.0032,.0032,.0008,14),n,i=>{const r=Math.floor(i/50),k=i%50;const p=r<2?[(k-24.5)*.034,CY+(r?.315:-.315)]:[(r===2?-.31:.31),CY-.8+k*.034];return{p:[...p,-.1329],r:[PI/2,0,0]}});
  for(const y of [-.33,.33])b.quader(6,.0022,.001,st,[0,CY+y,-.133],null,{r:.0003});for(const x of [-.325,.325])b.quader(.0022,3,.001,st,[x,1,-.133],null,{r:.0003});
  for(const x of [-.62,0,.62]){ring(b,oval(WB+.04,WH+.04,x,CY),-.1325,.0035,b.mat('#b7bdc2',{rau:.3,metall:.85}));}
  b.quader(6,.15,.0015,b.mat('#27456b',{rau:.25,lack:.9}),[0,.70,-.133],null,{r:.0005});b.quader(6,.018,.0015,b.mat('#b88a3c',{rau:.3,metall:.6}),[0,.60,-.133],null,{r:.0005});eis(b);return{S,w}}

const HOOK='Nur eine Scheibe\nträgt';
export default{
 stimmung:'neugier',
 szenen:[
  {name:'Hook Gesicht hinterm Loch',ab:{satz:0},bau(b){aussen(b);const rf=reif(b);const m=new Passagier(TYP);b.add(m);stoffVor(m);const sp=spitzeVon(m,'r');hookText(b,HOOK,{wort:'trägt',bis:1.8});
    return t=>{const ruck=feder(clamp((t-.10)/.5)),z=stufe(.62,1.16,t)**2;m.rotation.y=PI;m.position.set(.088,-.635,.37+.035*ruck);m.stehen(t,{beugen:.10-.05*ruck});
      const tipp=.012*Math.max(0,Math.sin((t-.05)*16))*(t>.05&&t<.65?1:0),F=V(.52,.42,-.74).normalize(),tip=V(LOCH[0]+.019,LOCH[1]-.019,ZI+.0012).addScaledVector(F,-tipp-.12*stufe(.7,1,t));tippe(m,'r',sp,tip,F,V(-.2,.3,-.9).normalize());
      m.schau([.01,LOCH[1]+.01,-.10],.9);m.mimik('schock',lerp(1.0,1.2,ruck),{t,kopf:false,regler:{eyeWideLeft:1,eyeWideRight:1,browInnerUp:.8,jawOpen:-.10}});if(m.zunge)m.zunge.material.visible=false;
      const v=.012*t;b.kamera([lerp(CAM0[0][0],0,z),lerp(CAM0[0][1],LOCH[1]+.002,z),lerp(CAM0[0][2]+v,-.172,z)],[lerp(CAM0[1][0],0,z),lerp(CAM0[1][1],LOCH[1]-.004,z),lerp(CAM0[1][2],-.059,z)],lerp(CAM0[2],30,z),{t,wackeln:.002});b.fokus([.03,LOCH[1],lerp(.05,-.059,z)],{blende:lerp(.12,.5,z)})}}},
  {name:'Hook Loch',ab:{satz:0,wort:'Flugzeugfenster',versatz:.54},bau(b){const t0=1.2,w=luftraum(b,{saat:3,mitte:-.4,umgebung:'studio',n:36,hoch:-.24,unten:'#7fb0de'});for(const o of Object.values(kabine(b,{reihen:[-.16,-.98,-1.8,-2.62,-3.44]})[0]))o.spiegel.value=.05;kabinenlicht(b,{sonne:[1.2,.35,-1.5],ziel:[-.1,1.1,.2],weich:16,staerke:2.6});eis(b);hookText(b,HOOK,{wort:'trägt',bis:.6});
    const f=t=>{const u=1-Math.pow(1-clamp((t-.80)/.5),4),d=t-1.30;return[[lerp(.43,.012-.006*d,u),lerp(1.25,LOCH[1]+.004,u),lerp(.80,.052-.012*Math.max(0,d),u)],[lerp(-.10,0,u),lerp(1.115,LOCH[1]-.0075,u),lerp(.07,-.058,u)],lerp(50,34,u)]};
    return q=>{const t=q+t0;w(t*3+2);fahre(b,t,f);b.fokus([0,LOCH[1],-.056],{blende:.9})}}},
  {name:'Soll so sein (von außen)',ab:{satz:1},bau(b){aussen(b);const m=new Passagier(TYP);b.add(m);const te=b.zeit(1,'soll')-.1;
    return t=>{m.rotation.y=PI;m.position.set(.0,-.44,.235);m.stehen(t,{beugen:.08});const e=stufe(te,te+.35,t);m.schau([lerp(0,-.12,e),lerp(LOCH[1]-.02,1.28,e),lerp(-.1,-1.2,e)],lerp(.95,.8,e));m.mimikFolge(t,[[0,'skeptisch',1],[te,'schmunzeln',1.1,.3]],{kopf:false});const c=stufe(0,1.5,t);b.kamera([lerp(-.42,-.06,c),lerp(1.24,1.16,c),lerp(-1.02,-.80,c)],[0,1.085,0],42,{t})}}},
  {name:'Drei Scheiben',ab:{satz:2},bau(b){W.werkstatt(b,{});b.licht({sonne:[-2.6,4.2,3.4],weite:1.3,ziel:[0,1.1,.4],umgebung:.75,staerke:2.6});const TY=.86,Z0=.5;b.s.fog=null;
    b.quader(1.7,.05,1.0,b.mat('#3c4a4a',{rau:.6}),[0,TY-.025,Z0],null,{r:.008});b.quader(1.74,.03,1.04,b.mat('#c3c8cc',{rau:.3,metall:.85}),[0,TY-.062,Z0],null,{r:.006});for(const x of [-.75,.75])for(const z of [-.42,.42])b.quader(.06,TY-.07,.06,b.mat('#7d868c',{rau:.4,metall:.7}),[x,(TY-.07)/2,Z0+z]);
    const al=b.mat('#cdd2d6',{rau:.28,metall:.9}),gu=b.mat('#202326',{rau:.7}),sr=b.mat('#8d959b',{rau:.35,metall:.85});b.quader(.12,.016,.92,al,[0,TY+.008,Z0],null,{r:.004});for(const s of [-1,1])b.quader(.012,.006,.9,gu,[s*.035,TY+.018,Z0],null,{r:.002});
    const L=[[.026,KA,.09,false],[.014,KM,.07,true],[.005,KI,.05,false]].map(([d,f,dk,l],i)=>{const g=new T.Group(),U=oval(.40,.575,0,.335);scheibe3(b,U,d,{kante:f,deck:dk,pos:[0,0,-d/2],eltern:g,spiegel:.9,kdeck:.86,loecher:l?[kreis(.011,0,.13)]:[]});
      if(l)for(const s of [-1,1])b.netz(new T.TorusGeometry(.0115,.0014,12,48),b.mat('#ffffff',{rau:.12,lack:1,emissive:'#ffffff',emissiveIntensity:.3}),[0,.13,s*d/2],null,g);
      b.quader(.13,.05,d+.034,al,[0,.046,0],null,{r:.005,eltern:g});b.quader(.136,.012,d+.008,gu,[0,.074,0],null,{r:.003,eltern:g});for(const x of [-.04,.04])for(const s of [1])b.zylinder(.0095,.008,sr,[x,.046,s*(d/2+.02)],[PI/2,0,0],{seg:6,eltern:g});b.add(g);const n=b.schrift(String(i+1),{hoehe:.062,farbe:'#fff',pos:[0,.70,0],eltern:g});return{g,n}});const td=b.zeit(2,'drei');
    return t=>{const e=stufe(.3,1.35,t);L.forEach(({g,n},i)=>{g.position.set(0,TY,Z0+(i-1)*lerp(.052,.27,e));const k=feder(clamp((t-td+.1-i*.17)/.35));n.visible=k>.01;n.scale.setScalar(k||.001)});const c=stufe(0,b.dauer,t),a=lerp(.42,1.0,c),d=lerp(1.45,1.72,c);b.kamera([-Math.sin(a)*d,lerp(1.38,1.5,c),Z0+Math.cos(a)*d],[0,TY+.20,Z0+.01],42,{t});L.forEach(({n})=>n.quaternion.copy(b.cam.quaternion))}}},
  {name:'Äußere hält Druck',ab:{satz:3},bau(b){const q=schnitt(b),P=druckPfeile(b,.32,-.47,4,.05),bg=woelbung(q.a,{a:.84,h:Q.h/2,cy:Q.cy});
    return t=>{q.wk(t*4);q.m.visible=q.i.visible=false;P.setze(t,clamp((t+.3)/.8),.10);const s=.5+.5*Math.sin(t*7);q.a.kante.emissiveIntensity=.16+.4*s;bg(.055*feder(clamp((t-.25)/.6))+.02*s*clamp(t/.8));const c=stufe(0,1.95,t);b.kamera([lerp(-3.4,-4.2,c),lerp(2.5,1.5,c),lerp(2.3,-.1,c)],[0,1.1,lerp(-.1,-.24,c)],40,{t})}}},
  {name:'Draußen in der Tiefe',ab:{satz:3,wort:'denn'},bau(b){const {S,w}=aussen(b,{mitte:-PI/2-.45,n:90,hoch:-.03,tief:.75,saat:7,unten:'#7fb0de'});rumpfweit(b);const bg=[0,-.62].map(x=>woelbung(S[x].a,{a:WB/2,h:WH/2,cx:x,cy:CY,fein:.022}));for(const x of [0,-.62])S[x].a.spiegel.value=1.5;b.punkt([-.35,1.62,-.42],'#ffffff',.5,1.6);
    const E=b.viele(70,new T.BoxGeometry(1,1,1),b.mat('#ffffff',{emissive:'#e8f4ff',emissiveIntensity:.8,transparent:true,opacity:.6}),(i,t)=>{const l=.05+.10*zufall(i,3),u=(zufall(i)+t*(1.1+.6*zufall(i,1)))%1;return{p:[lerp(-4.5,1.2,u),.55+1.5*zufall(i,4),-.20-1.1*zufall(i,5)],s:[l,.0012,.0012]}},{schatten:false});
    return t=>{w(t*5);E.setze(t);const h=.038*feder(clamp((t-.05)/.5))+.007*Math.sin(t*15);bg.forEach(f=>f(h));const c=stufe(-.2,1.5,t);b.kamera([lerp(.60,.47,c),lerp(1.40,1.30,c),lerp(-.56,-.43,c)],[-.7,lerp(1.06,1.10,c),lerp(-.33,-.36,c)],54,{t,schuettel:.04});b.fokus([0,CY,-.13],{blende:.12})}}},
  {name:'Dünne Luft / dichte Luft',ab:{satz:3,wort:'Luft',versatz:-.05},bau(b){const q=schnitt(b),A=luft(b,7,AUS,1),K=luft(b,84,KAB,2),S=luft(b,21,SPALT,3),R=luft(b,2,RAUM,4);const tk=b.zeit(3,'als');const s1=b.schrift('DRAUSSEN',{hoehe:.105,farbe:'#fff',pos:[-.3,2.5,-1.09],immerVorn:true}),s2=b.schrift('KABINE',{hoehe:.13,farbe:'#fff',pos:[-.3,2.5,.86],immerVorn:true});s1.rotation.y=s2.rotation.y=-PI/2;
    return t=>{q.wk(t*4+3);for(const x of [A,K,S,R])x.setze(t);const u=stufe(tk-.6,tk+.7,t);s1.visible=u<.04;s2.visible=u>.94;s2.scale.setScalar(feder(clamp((t-tk-.5)/.3))||.001);b.kamera([-5,1.7,lerp(-.75,.25,u)],[0,1.12,lerp(-.55,.2,u)],lerp(41,42,u),{t})}}},
  {name:'Luft durchs Loch',ab:{satz:4},bau(b){const q=schnitt(b),K=luft(b,84,KAB,2),S=luft(b,21,SPALT,3),A=luft(b,7,AUS,1),N=21;
    const F=b.viele(N,kugelG(),luftMat(b),(i,t)=>{const ziel=platz(N-1-i,N,RAUM,t,4),t0=-.75+i*.155,u=(t-t0)/1.15;if(u<=0){return null}const j=(zufall(i,8)-.5)*.05;const P=[[.05,.18+j,.62],[.05,.25+j*.6,.43],[.05,.25+j*.6,.28],[.045,.5+j,.12],[.04,Q.ly+j*.6,.02],[.04,Q.ly+j*.6,-.19],ziel];const p=u<1?weg(P,u):ziel;return{p,s:clamp(u*8)}},{schatten:false});
    return t=>{q.wk(t*4+6);for(const x of [K,S,A,F])x.setze(t);b.kamera([-4.4,lerp(1.1,1.45,t/3.6),lerp(.5,.15,t/3.6)],kf(t,[[0,[0,.5,.12]],[1.6,[0,.58,-.02]],[3.6,[0,.88,-.1]]]),kf(t,[[0,22],[1.6,23],[3.6,33]]),{t})}}},
  {name:'Nur die äußere trägt',ab:{satz:5},bau(b){const q=schnitt(b),K=luft(b,84,KAB,2),S=luft(b,21,SPALT,3),R=luft(b,21,RAUM,4),A=luft(b,7,AUS,1),P=druckPfeile(b,-.17,-.485,5,.034);
    return t=>{q.wk(t*4+9);for(const x of [K,S,R,A])x.setze(t);P.setze(t,clamp(t/.7),.02);const s=.5+.5*Math.sin(t*8);q.a.kante.emissiveIntensity=.18+.45*s;q.a.position.z=-.01*s;{const c=stufe(0,2.1,t);b.kamera([lerp(-4.4,-3.3,c),lerp(1.3,2.2,c),lerp(-.2,-1.9,c)],[0,1.1,-.3],lerp(38,36,c),{t})}}}},
  {name:'Reserve',ab:{satz:5,wort:'mittlere',versatz:-.32},bau(b){const q=schnitt(b),P=druckPfeile(b,.3,-.025,5,.036),D=druckPfeile(b,-.17,-.485,5,.034);const tr=b.zeit(5,'bleibt')-.25;const mz=[.42,1.6],R=[];for(let i=0;i<9;i++){const a=i/9*6.283+zufall(i)*.4;let p=[...mz];const z=[[...p]];for(let k=1;k<5;k++){const w=a+(zufall(i,k)-.5)*1.1;p=[p[0]+Math.cos(w)*.11,p[1]+Math.sin(w)*.16];if(p[0]<.02||p[0]>.8)break;z.push([...p])}if(z.length>1)R.push(...z.slice(1).map((c,k)=>[z[k],c,k]))}
    const cm=b.mat('#ffffff',{rau:.2,emissive:'#ffffff',emissiveIntensity:1.1});const C=R.map(([a,c,k])=>{const m=b.rohr([[a[0],a[1],Q.a[0]-.004],[c[0],c[1],Q.a[0]-.004]],.010-.0014*k,cm,{seg:2});m.castShadow=false;m.k=k;return m});
    return t=>{q.wk(t*4+12);const r=stufe(tr,tr+.3,t);C.forEach(m=>m.visible=t>.28+m.k*.06);D.setze(t,1-stufe(.45,.75,t),.02);P.setze(t,clamp((t-tr)/.6),.02);q.m.kante.emissiveIntensity=.16+r*(.35+.25*Math.sin(t*9));q.m.glas.opacity=.09+.16*r;q.m.position.z=-.012*r*(.5+.5*Math.sin(t*9));{const c=stufe(.35,2.5,t);b.kamera([lerp(-2.5,-3.5,c),lerp(1.5,2.2,c),lerp(-3.4,-2.6,c)],[lerp(.25,.05,c),1.1,-.3],lerp(34,37,c),{t})}}}},
  {name:'Beschlagen',ab:{satz:6},bau(b){const w=luftraum(b,{saat:5,umgebung:'studio',n:36,hoch:-.10,unten:'#7fb0de'}),X=.178;innenraum(b,{xs:[-X,X],reihen:[],eng:true});for(const x of [-X,X]){const S=fenster(b,x,{loch:x>0,rollo:.05});for(const o of Object.values(S))o.spiegel.value=.08}eis(b,X);b.umgebung('studio');b.licht({sonne:[1.6,3.4,3.4],weite:1,ziel:[0,1.1,0],umgebung:.75,staerke:1.9,farbe:'#fff0dc',weich:9});b.punkt([0,1.55,.6],'#ffe6c4',.7,3);
    reiseplatz(b);const B=beschlag(b,-X);
    b.schrift('OHNE LOCH',{hoehe:.030,farbe:'#fff',hinter:'#a33a2c',pos:[-X+.022,CY+.268,.012]});b.schrift('MIT LOCH',{hoehe:.030,farbe:'#fff',hinter:'#2c7a58',pos:[X-.022,CY+.268,.012]});
    return t=>{w(t*3+4);B(t);const c=stufe(0,2.45,t);b.kamera([lerp(-.12,.02,c),lerp(1.27,1.19,c),lerp(1.36,1.20,c)],[0,1.115,0],43,{t})}}},
  {name:'Kopf lehnt an',ab:{satz:7},bau(b){const w=luftraum(b,{saat:2,mitte:-.6,umgebung:'studio',n:36});kabine(b,{reihen:[.02,-.8,-1.62,-2.44,-3.26]});kabinenlicht(b,{ziel:[0,1.1,.1]});b.aufheller(.5);const m=new Passagier(TYP);b.add(m);const K=kopfKante(m),tk=b.zeit(7,'Kopf');
    return t=>{w(t*3+5);const e=stufe(.1,tk+.12,t);lehnen(m,K,t,e,{x:-.03});m.mimikFolge(t,[[0,'muede',1],[tk-.1,'schlafen',1,.5]],{kopf:false});const c=stufe(0,2.1,t);b.kamera([lerp(1.02,.80,c),lerp(1.33,1.27,c),lerp(.50,.21,c)],[lerp(-.06,-.02,c),1.09,lerp(.15,.09,c)],40,{t})}}},
  {name:'Kratzschutz',ab:{satz:8},bau(b){const w=luftraum(b,{saat:4,umgebung:'studio',n:36,hoch:-.2,unten:'#8dbbe4'});kabine(b,{reihen:[-1.24]});kabinenlicht(b,{ziel:[0,1.15,.1],weite:1});b.aufheller(.5);eis(b);const m=new Passagier(TYP);b.add(m);const sp=spitzeVon(m,'r');
    const kr=kratzer(b);
    return t=>{w(t*3+2);kr.setze(t);m.position.set(.13,-.28,.46);m.rotation.y=PI;m.stehen(t);const [x,y]=bahn(t);tippe(m,'r',sp,V(x,y,ZI+.0008),V(-.5,.42,-.76).normalize(),V(-.45,-.9,-.2).normalize());
      const c=stufe(0,2,t);b.kamera([lerp(-.36,-.2,c),lerp(1.34,1.2,c),lerp(.52,.48,c)],[lerp(-.035,-.03,c),1.13,-.03],40,{t})}}},
  {name:'Gegen dich',ab:{satz:9},bau(b){aussen(b);const m=new Passagier(TYP);b.add(m);stoffVor(m);const K=kopfKante(m),h=hauch(b,.085,.065,[.012,1.125,ZI-.0035]);const kr=kratzer(b,.9);kr.setze(1.55);kr.position.set(-.004,-.045,0);reif(b);const RY=.075;
    return t=>{const ru=stufe(.62,1.14,t),auf=stufe(1.12,1.46,t);lehnen(m,K,t,1,{x:lerp(.032,.066,ru),zu:1});m.position.y-=RY*ru;if(auf>0){/* aufwachen: Kopf löst sich von der Scheibe und kommt in die Haltung von Bild 0 */const KN=['hals','hals2','kopf'],q=KN.map(k=>m.k[k].quaternion.clone());const p0=m.position.clone(),hin=()=>{m.updateMatrixWorld(true);m.position.add(V(...KOPF0).sub(m.k.kopf.getWorldPosition(V())));m.updateMatrixWorld(true)};for(let i=0;i<3;i++){hin();m.schau([.01,LOCH[1]+.01,-.10],1)}hin();const p1=m.position.clone();KN.forEach((k,i)=>m.k[k].quaternion.copy(q[i].slerp(m.k[k].quaternion,auf)));m.position.lerpVectors(p0,p1,auf)}m.updateMatrixWorld(true);m.mimikFolge(t,[[0,'schnarchen',1],[1.14,'schock',1,.18]],{kopf:false});if(t>1.32)m.mimik('schock',1,{t:0,kopf:false,regler:{eyeWideLeft:1,eyeWideRight:1,browInnerUp:.8,jawOpen:-.10}});if(m.zunge)m.zunge.material.visible=false;h.material.opacity=.40+.28*Math.sin(t*3.2);const c=stufe(0,1.6,t),z=stufe(.62,b.dauer-.05,t),k=(i,p)=>lerp(p,CAM0[0][i],z),l=(i,p)=>lerp(p,CAM0[1][i],z);b.kamera([k(0,lerp(.24,.13,c)),k(1,lerp(1.25,1.20,c)),k(2,lerp(-.86,-.66,c))],[l(0,0),l(1,1.10),l(2,0)],lerp(38,CAM0[2],z),{t:t*(1-z),wackeln:.002});b.fokus([.03,LOCH[1],lerp(0,.05,z)],{blende:lerp(.8,.12,z)})}}}
 ],
 ton:[{sfx:'wind',ab:{satz:0},vol:.45},{sfx:'whoosh',ab:{satz:0,wort:'Flugzeug'},vol:.5,versatz:.1},{sfx:'ding',ab:{satz:0,wort:'Loch'},vol:.45,versatz:-.1},{sfx:'plopp',ab:{satz:1,wort:'soll'},vol:.4},{sfx:'whoosh',ab:{satz:2},vol:.45,versatz:.3},...[0,1,2].map(i=>({sfx:'plopp',ab:{satz:2,wort:'drei'},vol:.5,versatz:-.05+i*.17})),{sfx:'wumms',ab:{satz:3},vol:.55},{sfx:'wind',ab:{satz:3,wort:'denn'},vol:.5},{sfx:'whoosh',ab:{satz:3,wort:'als'},vol:.4,versatz:-.3},{sfx:'zisch',ab:{satz:4},vol:.45,versatz:.1},{sfx:'wumms',ab:{satz:5},vol:.45},{sfx:'knack',ab:{satz:5,wort:'mittlere'},vol:.6},{sfx:'richtig',ab:{satz:5,wort:'Reserve'},vol:.35},{sfx:'whoosh',ab:{satz:6},vol:.35},{sfx:'schlag',ab:{satz:7,wort:'Kopf'},vol:.4},{sfx:'kratzen',ab:{satz:8},vol:.6,versatz:.1},{sfx:'plopp',ab:{satz:9},vol:.4,versatz:.25}]
};
