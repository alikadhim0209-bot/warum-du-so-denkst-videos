// Der alte Holzfernseher: Gehäuse, gewölbte Scheibe mit gemaltem Bild (nur aus t), Strumpftücher und Klebestreifen auf der Scheibe
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';
const {sin,cos,abs,PI,floor,exp,max,min}=Math,s1=(t,a,b)=>stufe(a,b,t);
export const SW=.56,SH=.42,TVZ=-1.90,SY=.975;            // Scheibe: Breite, Höhe, Ebene (Mitte der Wölbung), Mitte
export const woelb=(x,y)=>.022*(1-(x*x)/(SW*SW/4)*.62-(y*y)/(SH*SH/4)*.38);
const flaeche=(w,h,nx,ny,ab=0,o={})=>{const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,woelb(p.getX(i)+(o.x||0),p.getY(i)+(o.y||0))+ab);g.computeVertexNormals();return g};
// ---------- Malen (512 x 384). Nur Grau, außer der Spiegelung
const G=v=>{const c=Math.round(clamp(v)*255);return`rgb(${c},${c},${c})`};
const oval=(g,x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const linie=(g,P,w,f)=>{g.strokeStyle=f;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
function arm(g,A,E,H,w,f,haut){g.strokeStyle=f;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...A);g.quadraticCurveTo(E[0],E[1],H[0],H[1]);g.stroke();oval(g,H[0],H[1],w*.52,w*.50,haut);for(let i=-1;i<3;i++)linie(g,[[H[0]+i*4-2,H[1]],[H[0]+i*6-3,H[1]-w*.62]],w*.24,haut)}
// Der Fachmann: nick 0..1, ab = Abstand der Hände 0..1 (null = Rahmen mit Strumpf), zieh 0..1
export function fachmann(g,W_,H,t,{nick=0,ab=null,zieh=0,mund=0}={}){
  const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,G(.62));l.addColorStop(1,G(.40));g.fillStyle=l;g.fillRect(0,0,W_,H);
  // Studio: Tafel mit Strumpfzeichnung, Pult
  g.fillStyle=G(.30);g.fillRect(338,38,146,170);g.fillStyle=G(.70);g.fillRect(346,46,130,154);linie(g,[[372,70],[374,130],[388,158],[430,172],[446,162],[430,148],[404,138],[400,70],[372,70]],5,G(.22));for(let i=0;i<4;i++)linie(g,[[414,76+i*14],[462,76+i*14]],3,G(.40));
  g.fillStyle=G(.34);g.fillRect(24,40,96,120);g.fillStyle=G(.52);g.fillRect(32,48,80,104);for(let i=0;i<5;i++)oval(g,50+i%3*22,72+floor(i/3)*36,8,8,G(.30));
  const y=nick*14;const hx=232;
  // Kittel
  g.fillStyle=G(.17);g.beginPath();g.moveTo(118,H);g.quadraticCurveTo(128,236,196,222);g.lineTo(270,222);g.quadraticCurveTo(338,236,348,H);g.fill();g.fillStyle=G(.86);g.beginPath();g.moveTo(206,222);g.lineTo(232,276);g.lineTo(260,222);g.fill();g.fillStyle=G(.10);g.beginPath();g.moveTo(224,234);g.lineTo(241,234);g.lineTo(246,300);g.lineTo(233,314);g.lineTo(220,300);g.fill();linie(g,[[206,222],[190,300]],5,G(.28));linie(g,[[260,222],[276,300]],5,G(.28));for(let i=0;i<2;i++)oval(g,290,318+i*32,5,5,G(.5));
  g.fillStyle=G(.70);g.fillRect(214,196+y*.4,38,34);
  // Kopf: rund, ernst, Halbglatze, runde Brille, kleiner Schnauzer
  oval(g,hx-62,138+y,13,19,G(.68));oval(g,hx+62,138+y,13,19,G(.68));oval(g,hx,134+y,62,70,G(.80));oval(g,hx-14,120+y,44,48,G(.85));
  g.fillStyle=G(.22);g.beginPath();g.ellipse(hx-56,112+y,13,34,.2,0,7);g.fill();g.beginPath();g.ellipse(hx+56,112+y,13,34,-.2,0,7);g.fill();linie(g,[[hx-30,72+y],[hx,66+y],[hx+30,72+y]],5,G(.30));
  const zu=(t%3.1)<.12?1:0;for(const s of [-1,1]){const x=hx+s*25;oval(g,x,130+y,17,17,G(.93));g.strokeStyle=G(.12);g.lineWidth=4.5;g.beginPath();g.arc(x,130+y,18,0,7);g.stroke();if(zu)linie(g,[[x-9,131+y],[x+9,131+y]],4,G(.2));else{oval(g,x+2*sin(t*.9),132+y,6,7,G(.08));oval(g,x+2+2*sin(t*.9),129+y,2,2,G(1))}linie(g,[[x-15,104+y-s*2],[x+15,104+y+s*2]],7,G(.18))}
  linie(g,[[hx-7,130+y],[hx+7,130+y]],4,G(.12));oval(g,hx,152+y,10,8,G(.70));g.fillStyle=G(.16);g.beginPath();g.ellipse(hx-13,169+y,16,6,-.15,0,7);g.ellipse(hx+13,169+y,16,6,.15,0,7);g.fill();if(mund>.1)oval(g,hx,181+y,11,3+6*mund,G(.12));else linie(g,[[hx-11,182+y],[hx+11,182+y]],3.5,G(.25));
  const ha=G(.82),ki=G(.20);
  if(ab==null){// kleiner Rahmen, darüber zieht er den Strumpf
    const fx=hx,fy=268;g.lineWidth=12;g.strokeStyle=G(.55);g.strokeRect(fx-58,fy-6,116,84);g.fillStyle='rgba(30,30,30,.55)';const k=116*zieh;g.fillRect(fx-58,fy-6,k,84);linie(g,[[fx-58+k,fy-8],[fx-58+k,fy+80]],6,G(.08));
    arm(g,[140,300],[90,370],[fx-74,fy+48],34,ki,ha);arm(g,[326,300],[390,360],[fx-58+k+14,fy+30],34,ki,ha)}
  else{const d=lerp(44,150,ab);arm(g,[140,290],[lerp(120,40,ab),350],[hx-d,262],34,ki,ha);arm(g,[326,290],[lerp(350,430,ab),350],[hx+d,262],34,ki,ha);
    g.setLineDash([10,9]);linie(g,[[hx-d+26,250],[hx+d-26,250]],4,G(.95));g.setLineDash([]);for(const s of [-1,1])linie(g,[[hx+s*(d-40),240],[hx+s*(d-26),250],[hx+s*(d-40),260]],5,G(.95))}}
// Ansagerin 1970: Arme gehen auf
export function ansagerin(g,W_,H,t,{auf=0,mund=0}={}){const l=g.createLinearGradient(0,0,W_,H);l.addColorStop(0,G(.74));l.addColorStop(1,G(.46));g.fillStyle=l;g.fillRect(0,0,W_,H);
  for(let i=0;i<7;i++){g.strokeStyle=G(.50+.05*(i%2));g.lineWidth=16;g.beginPath();g.arc(256,150,70+i*34+3*sin(t*1.3),0,7);g.stroke()}
  const y=4*sin(t*3)*auf,x0=256,kl=G(.30);for(const s of [-1,1])arm(g,[x0+s*62,262],[x0+s*lerp(96,150,auf),lerp(350,310,auf)],[x0+s*lerp(40,196,auf),lerp(320,176,auf)],32,kl,G(.86));
  g.fillStyle=kl;g.beginPath();g.moveTo(150,H);g.quadraticCurveTo(170,244,226,232);g.lineTo(286,232);g.quadraticCurveTo(342,244,362,H);g.fill();for(let i=0;i<14;i++)oval(g,186+(i%5)*36,276+floor(i/5)*38+(i%2)*10,8,8,G(.72));
  oval(g,x0,124+y,74,84,G(.16));oval(g,x0-58,190+y,20,34,G(.16),.4);oval(g,x0+58,190+y,20,34,G(.16),-.4);g.fillStyle=G(.74);g.fillRect(238,196+y,36,40);oval(g,x0,146+y,50,60,G(.86));g.fillStyle=G(.18);g.beginPath();g.ellipse(x0-8,92+y,54,24,-.15,0,7);g.fill();
  for(const s of [-1,1]){const x=x0+s*19;oval(g,x,144+y,9,(t%2.7)<.1?1.5:7,G(.97));oval(g,x+1,145+y,4.5,(t%2.7)<.1?1:5.5,G(.1));linie(g,[[x-11,128+y+1*s],[x,123+y],[x+11,128+y-1*s]],4,G(.16));linie(g,[[x-10,139+y],[x+11,138+y]],3.5,G(.1))}
  linie(g,[[x0-2,152+y],[x0+3,164+y]],3,G(.62));g.fillStyle=G(.34);g.beginPath();g.ellipse(x0,181+y,19,5+9*mund,0,0,PI);g.fill();g.fillStyle=G(.97);g.fillRect(x0-13,181+y,26,4);oval(g,x0-32,166+y,9,6,G(.78));oval(g,x0+32,166+y,9,6,G(.78))}
// Bunter Blumengarten (nur Bild 23)
export function blumen(g,W_,H,t){const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,'#2f9cf0');l.addColorStop(.55,'#8fdcff');l.addColorStop(.56,'#39b54a');l.addColorStop(1,'#107a2c');g.fillStyle=l;g.fillRect(0,0,W_,H);oval(g,410,72,42,42,'#ffe14a');
  const F=['#ff2f4d','#ffcf1f','#ff6fc0','#8a4bff','#ff7a1a','#ffffff'];for(let i=0;i<26;i++){const z=k=>zufall(i,k+9),d=i/26,x=30+z(1)*452,y=lerp(190,372,d),r=lerp(13,42,d),w=sin(t*2.1+i*1.3)*r*.14;linie(g,[[x,y+r*2.4],[x+w,y]],r*.16,'#0b5f22');const f=F[i%6];for(let k=0;k<7;k++){const a=k/7*2*PI+i+.12*sin(t*2+i);oval(g,x+w+cos(a)*r*.62,y+sin(a)*r*.62,r*.46,r*.32,f,a)}oval(g,x+w,y,r*.34,r*.34,i%6===1?'#a8480f':'#ffd93a')}}
// Scheibe: male(g,W,H,t) je Bild neu. stoer = Rauschen/Zeilen, zu = Ausschaltpunkt 0..1
export function scheibe(b,eltern,{hell=1.0,w=SW,h=SH}={}){const c=document.createElement('canvas');c.width=512;c.height=384;const g=c.getContext('2d',{willReadFrequently:false}),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const mt=new T.MeshBasicMaterial({map:tx,color:new T.Color(hell,hell,hell)}),geo=flaeche(SW,SH,24,18);const m=new T.Mesh(geo,mt);m.scale.set(w/SW,h/SH,1);eltern.add(m);
  // Glasglanz davor
  const gl=new T.Mesh(flaeche(SW,SH,24,18,.0015),new T.MeshPhysicalMaterial({color:'#0a0d0e',roughness:.42,transparent:true,opacity:.08,depthWrite:false}));gl.scale.copy(m.scale);eltern.add(gl);
  m.male=(t,fn,{stoer=.5,zu=0,aus=false}={})=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(aus){g.fillStyle='#141a1a';g.fillRect(0,0,512,384)}else if(zu>0){g.fillStyle='#0f1414';g.fillRect(0,0,512,384);const a=1-s1(zu,.0,.35),q=1-s1(zu,.25,.6),r=1-s1(zu,.75,1);g.fillStyle=`rgba(235,240,240,${r})`;g.beginPath();g.ellipse(256,192,max(5,250*q),max(4,180*a+4),0,0,7);g.fill()}else{fn(g,512,384,t);
      const n=floor(t*30);g.globalAlpha=.055*stoer;g.fillStyle='#000';for(let y=0;y<384;y+=6)g.fillRect(0,y,512,3);for(let i=0;i<90*stoer;i++){g.globalAlpha=.10*zufall(i,n%97);g.fillStyle=i%2?'#fff':'#000';g.fillRect(zufall(i+n*7,3)*500,zufall(i+n*13,5)*380,4+20*zufall(i,n%31),2)}const by=((t*.31)%1)*460-40;g.globalAlpha=.07*stoer;g.fillStyle='#fff';g.fillRect(0,by,512,46);g.globalAlpha=1;const v=g.createRadialGradient(256,192,150,256,192,330);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=v;g.fillRect(0,0,512,384)}tx.needsUpdate=true};
  m.g=g;m.tx=tx;return m}
// Gehäuse: Nussholz-Kasten auf Truhe, Lautsprechertuch, zwei Knöpfe, V-Antenne. Rückgabe mit .bild (Scheibe)
export function fernseher(b,{antenne=true,pos=[0,0,TVZ],rot=0,truhe=true,holz='holz:#7a4a2a'}={}){const g=new T.Group();g.position.set(...pos);g.rotation.y=rot;b.s.add(g);const B=new W.Bauer(b,31),NU=holz,DU='holz:#4a2c1a';
  if(truhe){B.kontakt(1.05,.55,[0,0,-.19]);for(const x of [-1,1])for(const z of [-.34,-.04])B.stab([x*.40,0,z],[x*.37,.17,z<-.2?z+.03:z-.03],.014,DU,{oben:.022});B.q(.98,.48,.42,NU,[0,.16,-.19],null,{r:.012});for(const x of [-1,1]){B.q(.455,.43,.014,'holz:#8a5a34',[x*.236,.185,.022],null,{r:.005});B.kug(.013,'gold:#c8a562',[x*.05,.42,.040])}}
  B.in([0,truhe?.645:SY-.33,0],null,1,()=>{const w=.86,h=.60,t=.40;B.q(w,.030,t,NU,[0,0,-.19],null,{r:.010});B.q(w,.030,t,NU,[0,h,-.19],null,{r:.010});for(const x of [-1,1])B.q(.030,h-.02,t,NU,[x*(w/2-.015),.025,-.19],null,{r:.010});B.q(w-.05,h-.04,.02,'matt:#2a2622',[0,.03,-.365]);
    // Rahmen um die Scheibe (messing), Tuch rechts daneben entfällt: Scheibe mittig, Blende unten
    const cy=SY-(truhe?.645:SY-.33),fw=SW+.02,fh=SH+.02,x0=-.0;B.q(w-.06,(cy-fh/2)-.03,.02,DU,[0,.03,-.004],null,{r:.004});B.q(w-.06,h-(cy+fh/2),.02,DU,[0,cy+fh/2,-.004],null,{r:.004});for(const s of [-1,1])B.q((w-.06-fw)/2,fh,.02,DU,[s*(fw/2+(w-.06-fw)/4),cy-fh/2,-.004],null,{r:.004});
    const R=.045,U=[];const eck=(cx,cy_,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*PI/2;U.push([cx+cos(a)*R,cy_+sin(a)*R])}};const rr=(e)=>{U.length=0;eck(fw/2+e-R,cy+fh/2+e-R,0);eck(-fw/2-e+R,cy+fh/2+e-R,PI/2);eck(-fw/2-e+R,cy-fh/2-e+R,PI);eck(fw/2+e-R,cy-fh/2-e+R,PI*1.5);return U.map(p=>p.slice())};B.form(rr(.016),.022,'seide:#d8c7a0',[0,0,.000],null,{fase:.005,loecher:[rr(-.022).reverse()]});
    // Blende unten: Tuchstreifen, zwei Knöpfe
    B.q(.44,.045,.008,'stoff:#b89a66',[-.12,.045,.010],null,{r:.003});for(const x of [.19,.29])B.dreh([[0,0],[.024,0],[.024,.012],[.018,.024],[0,.026]],'gold:#c8a562',[x,.068,.008],[PI/2,0,0],{seg:22});
    for(const s of [-1,1])B.stab([s*.30,-.01,-.30],[s*.30,.0,-.30],.01,DU)});
  if(antenne){B.zyl(.045,.022,'plast:#2a2320',[-.32,1.275,-.24]);for(const s of [-1,1])B.stab([-.32+s*.01,1.29,-.24],[-.32+s*.26,1.70,-.26],.0035,'chrom:#d3d6d9')}
  g.add(B.ende());const hz=new T.Group();hz.position.set(0,SY,.004);g.add(hz);g.bild=scheibe(b,hz);g.hz=hz;return g}
// ---------- Strumpftuch auf der Scheibe: dünn, rauchgrau, flach an der Wölbung. o: {x,y,w,h,rot,deck,saat}
let NT;const netzTex=()=>NT??=malTex('nylon71',256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgb(200,200,200)';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){g.fillStyle=i%8?'rgba(120,120,120,.6)':'rgba(255,255,255,.5)';g.fillRect(i,0,2,h)}for(let j=0;j<h;j+=6){g.fillStyle='rgba(90,90,90,.35)';g.fillRect(0,j,w,2)}});
export const nylon=(deck=.42,farbe='#2c2a30')=>new T.MeshPhysicalMaterial({color:farbe,map:netzTex(),roughness:.55,sheen:.6,sheenRoughness:.4,sheenColor:new T.Color('#9a98a4'),transparent:true,opacity:deck,side:T.DoubleSide,depthWrite:false});
export function tuch(b,hz,{x=0,y=0,w=.60,h=.45,rot=0,deck=.46,saat=1,lage=0,streifen=true}={}){const g=new T.Group();g.position.set(x,y,0);g.rotation.z=rot;hz.add(g);const nx=26,ny=20,geo=new T.PlaneGeometry(1,1,nx,ny),p=geo.attributes.position,U=[];for(let i=0;i<p.count;i++)U.push([p.getX(i),p.getY(i)]);
  // unregelmäßige Schnittkante
  const rand=(u,v)=>[u*w*(1+.03*sin(v*9+saat)+.02*sin(v*23+saat*3)),v*h*(1+.035*sin(u*8+saat*2)+.02*sin(u*19+saat))];const mt=nylon(deck);const m=new T.Mesh(geo,mt);m.renderOrder=3+lage;g.add(m);const c=cos(rot),s=sin(rot);
  // Saumkante dunkler
  const kante=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:'#1f1d22',roughness:.8,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));kante.renderOrder=4+lage;g.add(kante);
  // ecke: 0..1 löst sich oben rechts und kippt nach vorn
  g.setze=(ecke=0,t=0,seite=1)=>{const P=U.map(([u,v])=>{const [X,Y]=rand(u,v),wx=x+X*c-Y*s,wy=y+X*s+Y*c;const ax=abs(wx)>SW/2+.004||abs(wy)>SH/2+.004;let z=.0315+.0016*lage+.0008*sin(u*40+v*13+saat);let X2=X,Y2=Y;const d=max(0,(seite*u+v)-.52);if(ecke>0&&d>0){const k=ecke*d;z+=.34*k*(1+.12*sin(t*13));X2-=seite*.36*k*k*1.3;Y2-=.55*k*k*1.3+.10*k}return[X2,Y2,z]});P.forEach((q,i)=>p.setXYZ(i,...q));p.needsUpdate=true;geo.computeVertexNormals();
    const R=[];for(let i=0;i<=nx;i++)R.push([i,1]);for(let j=1;j<=ny;j++)R.push([nx+j*(nx+1),2]);for(let i=nx-1;i>=0;i--)R.push([i+ny*(nx+1),3]);for(let j=ny-1;j>=0;j--)R.push([j*(nx+1),4]);const Q=[],I=[];R.forEach(([i],k)=>{const [a,b_,z]=P[i],q=.965;Q.push(a,b_,z+.0006,a*q,b_*q,z+.0006);if(k)I.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1)});kante.geometry.setAttribute('position',new T.Float32BufferAttribute(Q,3));kante.geometry.setIndex(I);kante.geometry.computeVertexNormals();
    g.pt=(u,v)=>{const i=Math.round((u+.5)*nx),j=Math.round((.5-v)*ny);return V(...P[j*(nx+1)+i])}};g.setze();g.mt=mt;
  // Klebestreifen in den Ecken
  g.kl=[];if(streifen)for(const [u,v] of [[-.46,.44],[.46,.44],[.46,-.44],[-.46,-.44]])g.kl.push(streif(g,V(...(()=>{const q=g.pt(u,v);return[q.x*1.02,q.y*1.02,q.z+.002]})()),u*v>0?-.7:.7));return g}
// Klebestreifen: matt durchscheinend, leicht gewölbt
export function streif(eltern,p,rz=0,l=.075,w=.024){const geo=new T.PlaneGeometry(l,w,10,2),q=geo.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,.0022*cos(q.getX(i)/l*PI));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshPhysicalMaterial({color:'#f0e3b0',roughness:.35,transparent:true,opacity:.80,side:T.DoubleSide,depthWrite:false}));m.renderOrder=12;m.position.copy(p);m.rotation.z=rz;eltern.add(m);return m}
// Weltpunkt auf der Scheibe (x,y ab Mitte)
export const PLAN=.034;
export const aufScheibe=(tv,x,y,d=0)=>tv.hz.localToWorld(V(x,y,PLAN+d));
// Spiegelung einer Weltstelle in der Scheibe aus Sicht der Kamera -> Bildpunkt (512x384)
export const spiegel=(tv,cam,P)=>{const z=tv.hz.localToWorld(V(0,0,.012)).z,q=V(P.x,P.y,2*z-P.z),d=q.clone().sub(cam),k=(z-cam.z)/d.z,s=cam.clone().addScaledVector(d,k);tv.hz.worldToLocal(s);return[(s.x/SW+.5)*512,(.5-s.y/SH)*384,512/SW*k]};
