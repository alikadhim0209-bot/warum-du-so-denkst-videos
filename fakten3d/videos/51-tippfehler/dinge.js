// Requisiten: Briefe, Schreibmaschine, Pinsel, Fläschchen, Brieftürme, Telefon, Glastür, Schild. Meter.
import {T,V,kf,lerp,clamp,stufe,zufall,rausch,malTex} from 'fakten3d';
import * as W from 'welt';
export const PI=Math.PI,TH=.755;const sin=Math.sin,cos=Math.cos,abs=Math.abs;
export const s1=(t,a,b)=>stufe(a,b,t);
const Q4=()=>new T.Quaternion(),Y=V(0,1,0);
// ================= Schrift: gespiegelte Zeichen, als Schreibmaschinentext erkennbar, aber nicht lesbar
const FO='"Courier 10 Pitch","FreeMono",monospace',ZE='eanrtsouhmcdkbgwzvqpfy';
export const CW=.0124,LH=.0285,RA=.115;            // Zeichenbreite, Zeilenabstand, Rand (Blattbreite = 1)
const GRUSS=31;                                    // Zeile der Grußformel
export const NAMEZEILE=34,NAME='Mistake Out';
export const zy=z=>.115+z*LH;                      // Grundlinie der Zeile z
const zeichen=(g,c,x,y,s,dy=0,dunkel=1,gr=1)=>{g.save();g.translate(x+CW/2,y+dy);g.scale(gr,-gr);g.translate(0,.0062);g.rotate((zufall(s,3)-.5)*.05);g.globalAlpha=(.74+.26*zufall(s,7))*dunkel;g.font=`700 ${.0205}px ${FO}`;g.textAlign='center';g.textBaseline='alphabetic';g.scale(.05,.05);g.font=`700 .41px ${FO}`;g.fillText(c,0,0);g.restore()};
// malt den ganzen Brief in Einheiten der Blattbreite. o: nr, fehler:[zeile,stelle], name:Anzahl Zeichen, fleck 0..1, vergilbt
export function brief(g,o={}){const nr=o.nr||1;g.fillStyle=o.papier||'#fbf8ef';g.fillRect(-.1,-.1,1.3,1.7);
  // Fasern
  for(let i=0;i<260;i++){g.fillStyle=`rgba(120,100,70,${.03+.05*zufall(i,nr)})`;g.fillRect(zufall(i,2),zufall(i,4)*1.42,.002+.006*zufall(i,5),.0011)}
  // Briefkopf: neutrales Zeichen, Zierlinie
  g.strokeStyle='#3c4a63';g.lineWidth=.0026;g.beginPath();g.arc(.5,.062,.021,0,7);g.stroke();g.beginPath();g.moveTo(.5,.047);g.lineTo(.513,.07);g.lineTo(.487,.07);g.closePath();g.stroke();g.fillStyle='#3c4a63';g.fillRect(.33,.0885,.34,.0018);g.fillRect(.38,.0935,.24,.0012);
  g.fillStyle='#23252c';let k=nr*1000;const zeile=(z,x0,n,f)=>{let c=0,wort=3+Math.floor(6*zufall(k,1));for(let i=0;i<n;i++){k++;if(--wort<0){wort=2+Math.floor(8*zufall(k,2));continue}const x=RA+x0+i*CW,typ=f&&f===i;if(f&&abs(f-i)===1)continue;if(typ){const cx=x+CW/2,cy=zy(z)-.0055,R=o.glut||.040;g.save();const a=g.createRadialGradient(cx,cy,0,cx,cy,R);a.addColorStop(0,'rgba(255,84,30,.85)');a.addColorStop(.35,'rgba(255,112,44,.42)');a.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=a;g.fillRect(cx-R,cy-R,2*R,2*R);g.fillStyle='#c4170a';zeichen(g,'x',x,zy(z)+.002,k,-.0022,1,1.75);zeichen(g,'e',x+.0016,zy(z)+.002,k+1,.0008,1,1.6);g.restore();g.fillStyle='#23252c'}else zeichen(g,ZE[Math.floor(zufall(k,5)*ZE.length)],x,zy(z),k,(zufall(k,9)-.5)*.0011);c++}};
  const F=o.fehler||[-1,-1],fz=(z,x0,n)=>zeile(z,x0,n,F[0]===z?F[1]:0);
  fz(1,.50,20);fz(3,0,17);fz(4,0,21);fz(5,0,14);fz(8,0,24);let z=10;for(const L of [[61,58,60,33],[60,62,57,61,22],[59,61,60,44],[57,60,38]]){for(const n of L)if(z<GRUSS-2)fz(z++,0,n);z++}if(o.voll)for(z=29;z<44;z++){if(z%6!==4)fz(z,0,z%6===3?35:56+z%5)}
  else fz(GRUSS,0,25);
  if(o.name>0){for(let i=0;i<Math.min(o.name,NAME.length);i++){const c=NAME[i];if(c===' ')continue;const x=RA+i*CW*1.45;g.save();g.translate(x+CW*.7,zy(NAMEZEILE)+(zufall(i,8)-.5)*.0010);g.globalAlpha=.9+.1*zufall(i,4);g.fillStyle='#17181d';g.scale(.05,.05);g.font=`700 .60px ${FO}`;g.textAlign='center';g.fillText(c,0,0);g.restore()}}
  if(o.unterschrift){g.strokeStyle='#27408f';g.lineWidth=.004;g.lineCap='round';g.beginPath();g.moveTo(.13,1.19);g.bezierCurveTo(.17,1.08,.2,1.24,.24,1.16);g.bezierCurveTo(.27,1.11,.28,1.22,.33,1.16);g.bezierCurveTo(.38,1.13,.36,1.19,.47,1.15);g.stroke()}
  if(o.fleck>0){const [fx,fy]=o.fleckort||[.45,zy(12)];const w=o.fleck,fg=o.fg||1;g.save();g.translate(fx,fy);g.scale(fg,fg);g.translate(-fx,-fy);for(let i=0;i<34;i++){const a=(zufall(i,1)-.5),e=(zufall(i,2)-.5);if(i/34>w)break;g.fillStyle=`rgba(92,90,98,${.10+.12*zufall(i,3)})`;g.save();g.translate(fx+a*.10,fy+e*.032);g.rotate(-.12+e*.3);g.beginPath();g.ellipse(0,0,.022+.045*zufall(i,4),.005+.010*zufall(i,5),0,0,7);g.fill();g.restore()}
    // aufgeriebene helle Stelle und kleiner Riss
    g.fillStyle=`rgba(236,231,220,${.55*w})`;g.beginPath();g.ellipse(fx,fy-.004,.022*w,.009*w,-.1,0,7);g.fill();if(w>.75){g.strokeStyle='#6b6258';g.lineWidth=.0022;g.beginPath();g.moveTo(fx-.014,fy-.002);g.lineTo(fx-.005,fy-.007);g.lineTo(fx+.003,fy-.001);g.lineTo(fx+.013,fy-.006);g.stroke()}g.restore()}}
// ganze Seite als Textur; Ausschnitt [x,y,w,h] in Blattbreiten möglich
export const briefTex=(key,o,px=768,aus=[0,0,1,1.414])=>malTex('b51-'+key,px,Math.round(px*aus[3]/aus[2]),(g,w,h)=>{g.save();g.scale(w/aus[2],w/aus[2]);g.translate(-aus[0],-aus[1]);brief(g,o);g.restore()});
const randlos=t=>{t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t};
export const FEHLER=[[32,24],[35,33],[30,16],[33,38],[36,20],[31,36],[35,14],[32,42]];
export const FEHLERV=[[22,22],[21,36],[23,44],[24,16],[26,30],[22,12]];
export const FEHLERL=[[22,48],[21,46],[23,50],[24,47],[26,49],[22,45]];
export const varianten=(n,px=640,F=FEHLER)=>Array.from({length:n},(_,i)=>randlos(briefTex('v'+(F===FEHLER?'':F===FEHLERL?'l':'v')+i+'-'+px,{nr:i+3,fehler:F[i%F.length],glut:.095,voll:1},px)));
export const papierMat=(map,o={})=>{const m=new T.MeshStandardMaterial({map,roughness:.92,side:T.DoubleSide,...o});return m};
// Leinwand, die mitläuft: zeichne(o) nur wenn sich der Schlüssel ändert
export function lebendBrief(px,aus=[0,0,1,1.414]){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*aus[3]/aus[2]);const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let k='';t.zeichne=o=>{const s=JSON.stringify(o);if(s===k)return;k=s;g.setTransform(1,0,0,1,0,0);g.scale(px/aus[2],px/aus[2]);g.translate(-aus[0],-aus[1]);brief(g,o);t.needsUpdate=true};return t}
// Blatt: liegt in der x-y-Ebene, Vorderseite +z, Mitte im Ursprung. biege(u,v)=> z
export function blattGeo(w=.21,h=.297,biege=null,nx=14,ny=18){const g=new T.PlaneGeometry(w,h,nx,ny);if(biege){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,biege(p.getX(i)/w+.5,.5-p.getY(i)/h));g.computeVertexNormals()}return g}
export function blatt(b,tex,{w=.21,h=.297,biege,eltern,hell,rueck}={}){const m=papierMat(randlos(tex),hell?{emissive:'#fff2d8',emissiveMap:tex,emissiveIntensity:hell}:{});const q=new T.Mesh(blattGeo(w,h,biege),m);q.castShadow=q.receiveShadow=true;(eltern||b.s).add(q);return q}
// ================= Brieftürme: einzelne Blätter, der Turm biegt sich, Blätter hängen vorn herunter
export function turm(b,{pos=[0,0,0],rot=0,n=200,saat=1,lehn=[0,0],amp=.02,tempo=1.3,fahnen=6,ab=.25,bis=.97,tex,dick=.0022}={}){const g=new T.Group();b.s.add(g);g.position.set(...pos);g.rotation.y=rot;const geo=new T.BoxGeometry(.21,dick*.86,.292),m=b.viele(n,geo,new T.MeshStandardMaterial({roughness:.93}),()=>null);g.add(m);const c=new T.Color(),F=['#fbf7ec','#f4ecd9','#fffdf6','#efe6d0','#f8f1e2','#e9e4da'];for(let i=0;i<n;i++){m.setColorAt(n-1-i,c.set(F[Math.floor(zufall(i,saat)*6)]).multiplyScalar(.86+.14*zufall(i,saat+4)))}
  const jx=i=>(zufall(i,saat+1)-.5)*.018+.012*sin(i*.11+saat)+(zufall(i,saat+8)>.93?(zufall(i,saat+9)-.5)*.05:0),jz=i=>(zufall(i,saat+2)-.5)*.016+.008*sin(i*.17+saat*2),jr=i=>(zufall(i,saat+3)-.5)*.12+.10*sin(i*.05+saat);
  const H=n*dick;const bieg=(y,t)=>{const u=y/H,s=amp*sin(t*tempo*2+saat)+amp*.35*sin(t*tempo*3.7+saat*2);return[lehn[0]*u*u+s*u*u,lehn[1]*u*u+.5*amp*sin(t*tempo*1.6+saat*3)*u*u,-(2*lehn[0]*u+2*s*u)/H]};
  const f=[];const V0=tex||varianten(6);for(let k=0;k<fahnen;k++){const i=Math.floor(n*lerp(ab,bis,(k+.5*zufall(k,saat+20))/Math.max(1,fahnen-.5))),L=.15+.05*zufall(k,saat+21),vor=.018+.022*zufall(k,saat+22),ro=(zufall(k,saat+23)-.5)*.30,nx=8,ny=16,ge=new T.PlaneGeometry(.21,1,nx,ny),p=ge.attributes.position,uv=ge.attributes.uv,R=.020+.012*zufall(k,saat+24);
    for(let j=0;j<p.count;j++){const x=p.getX(j),v=.5-p.getY(j),s=v*(L+vor);let y,z;const w0=1.30+.14*zufall(k,saat+25);if(s<vor){y=0;z=s}else{const a=Math.min(w0,(s-vor)/R),r=s-vor-a*R;y=-R*(1-cos(a))-r*sin(a)*1;z=vor+R*sin(a)+r*cos(a)}z+=.004*sin(x*30+k)*v+.006*v*v*sin(k*2.1);p.setXYZ(j,x,y,z);uv.setY(j,(1-v)*(L+vor)/.297)}ge.computeVertexNormals();
    const h=new T.Mesh(ge,papierMat(V0[(k+saat)%V0.length],{emissive:'#ffffff',emissiveMap:V0[(k+saat)%V0.length],emissiveIntensity:.16}));h.castShadow=h.receiveShadow=true;g.add(h);f.push([h,i,ro,(zufall(k,saat+26)-.5)*.03])}
  g.setze=t=>{m.setze(t)};const D=new T.Object3D();m.setze=t=>{for(let i=0;i<n;i++){const y=(i+.5)*dick,[x,z,r]=bieg(y,t);D.position.set(x+jx(i),y,z+jz(i));D.rotation.set(0,jr(i),r);D.updateMatrix();m.setMatrixAt(n-1-i,D.matrix)}m.instanceMatrix.needsUpdate=true;f.forEach(([h,i,ro,dx],k)=>{const y=(i+.5)*dick,[x,z,r]=bieg(y,t);h.position.set(x+jx(i)*.3+dx,y+.0014,z+.140+abs(dx)*.1);h.rotation.set(.05*sin(t*2.1+k*1.7)*.6,ro,r)})};
  g.oben=t=>{const [x,z]=bieg(H,t);return g.localToWorld(V(x,H,z))};g.setze(0);return g}
// ================= Pinsel: in der Hand wie ein Stift. sp = Spitze im Handraum
function pinselBau(b,g){const L=.150,M=b.mat('#8c2f24',{rau:.32,lack:.8}),Z=b.mat('#c9ccd0',{metall:1,rau:.28});
  b.dreh([[.0030,.028],[.0042,.045],[.0047,.062],[.0038,.090],[.0026,.125],[.0019,L-.004],[.0011,L]],M,null,null,{eltern:g,seg:18});
  b.dreh([[.0026,.013],[.0031,.0155],[.0031,.018],[.0028,.0185],[.0033,.0200],[.0033,.0225],[.0029,.0230],[.0033,.0290],[.0031,.0300]],Z,null,null,{eltern:g,seg:18});
  b.dreh([[0,.0045],[.0012,.0066],[.0022,.0100],[.0026,.0140]],b.mat('#6b4327',{rau:.8}),null,null,{eltern:g,seg:14});
  const f=b.dreh([[0,0],[.0008,.0010],[.0018,.0038],[.0024,.0070],[.0023,.0092],[.0016,.0104]],b.mat('#fdfdfb',{rau:.12,lack:1}),null,null,{eltern:g,seg:16});g.farbe=f;return g}
export function pinselHand(b,m,n='r',richt=[-.74,-.50,.36]){const H=m.form.hand[n],sk=v=>H.f.clone().multiplyScalar(v[0]).addScaledVector(H.p,v[1]).addScaledVector(H.d,v[2]),a=sk(richt).normalize(),sp=sk([.122,.066,.006]);const g=new T.Group();pinselBau(b,g);g.position.copy(sp);g.quaternion.setFromUnitVectors(Y,a);m.k['ha_'+n].add(g);g.sp=sp;return g}
export function pinselLose(b){const g=new T.Group();pinselBau(b,g);b.s.add(g);return g}
export const GR={zei:.45,mit:.55,rin:.70,kle:.76,dau:.5};
// Spitze genau auf Weltpunkt P; ab = über der Fläche
export function male(m,st,P,n='r',{ab=0,f=[-.62,-.28,.70],p=[-.60,-.72,-.25],e=[.9,-.28,-.25]}={}){const s=n==='l'?1:-1,R=a=>m._r_(a[0]*s,a[1],a[2]);const z=P.clone().add(V(0,ab,0));let w=z.clone().add(R([.05,.06,-.10]));for(let k=0;k<4;k++){m.hand(n,w,{finger:R(f),flaeche:R(p),ellbogen:R(e)});w.add(z.clone().sub(m.k['ha_'+n].localToWorld(st.sp.clone())))}m.finger(n,.5,GR);return w}
export function auflegen(m,n,P,{f=[-.55,-.06,.8],fi=.14,ab=.026,e=[.9,-.25,-.35]}={}){const s=n==='l'?1:-1;const F=m._r_(f[0]*s,f[1],f[2]);m.hand(n,P.clone().add(V(0,ab,0)).addScaledVector(F.clone().normalize(),-.085),{finger:F,flaeche:m._r_(0,-1,-.08),ellbogen:m._r_(e[0]*s,e[1],e[2])});m.finger(n,fi,{dau:.1})}
// ================= Farbklecks: Tupfer wachsen unter der Spitze, nass glänzend, dann matt. dabs:[[x,z,r,ab,dauer]]
export function klecks(b,dabs,eltern){const g=new T.Group();(eltern||b.s).add(g);const L=dabs.map(([x,z,r],k)=>{const n=26,ge=new T.CircleGeometry(1,40,0,PI*2);const P=[],I=[];for(let j=0;j<=8;j++)for(let i=0;i<n;i++){const u=j/8,a=i/n*PI*2,R=u*(1+.09*sin(a*3+k)+.06*sin(a*5+k*2.3)+.04*sin(a*9+k));P.push(cos(a)*R,Math.pow(Math.max(0,1-u*u*.98),.55)*(1+.10*sin(a*2+u*5+k)*(1-u))*(1-.28*Math.exp(-u*u*7)),sin(a)*R)}for(let j=0;j<8;j++)for(let i=0;i<n;i++){const A=j*n+i,B=j*n+(i+1)%n,C=A+n,D=B+n;I.push(A,B,C,B,D,C)}ge.dispose();const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();
    const m=new T.Mesh(q,new T.MeshPhysicalMaterial({color:'#fdfdfa',emissive:'#ffffff',emissiveIntensity:.26,roughness:.15,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide}));m.position.set(x,0,z);m.castShadow=m.receiveShadow=true;g.add(m);return m});
  g.setze=t=>dabs.forEach(([x,z,r,ab,d],k)=>{const u=s1(t,ab,ab+d),m=L[k];m.visible=u>.01;m.scale.set(r*(.35+.65*u),r*.16*u*(1-.45*s1(t,ab+d,ab+d+1.2)),r*(.35+.65*u));const tr=s1(t,ab+d+.2,ab+d+1.5);m.material.roughness=lerp(.12,.75,tr);m.material.clearcoat=1-tr*.95});g.setze(0);return g}
// ================= Fläschchen, klein wie Nagellack: braunes Glas, weiße Farbe, weißer Fingerabdruck
const abdruckTex=()=>malTex('b51-finger',256,320,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#ffffff';g.lineCap='round';for(let r=1;r<13;r++){g.lineWidth=5.6;for(let a=0;a<44;a++){if(zufall(a,r*7)<.07)continue;const A=a/44*PI*2,B=(a+1.05)/44*PI*2,f=x=>[w/2+cos(x)*r*8.6*(1+.05*sin(x*3+r*.4)),h*.5+sin(x)*r*11.3*(1+.06*sin(x*2+r*.3))+(r<5?r*3:14)];g.beginPath();g.moveTo(...f(A));g.lineTo(...f(B));g.stroke()}}});
export function flasche(b,{abdruck=false,etikett=false,offen=false,deckel=true,eltern,voll=1}={}){const g=new T.Group();(eltern||b.s).add(g);const R=.0145,h=.036;
  const prof=[[0,0],[R-.002,0],[R,.002],[R,h-.006],[R-.002,h-.001],[.0085,h+.003],[.0068,h+.006],[.0068,h+.013],[.0076,h+.0135],[.0076,h+.0155],[.0056,h+.0155],[.0056,h+.004]];
  const glas=new T.MeshPhysicalMaterial({color:'#8a4a17',roughness:.08,clearcoat:1,clearcoatRoughness:.05,emissive:'#7a3708',emissiveIntensity:.10});g.glas=glas;b.dreh(prof,glas,null,null,{eltern:g,seg:32});
  // Farbe am Hals und Tropfen
  const we=new T.MeshPhysicalMaterial({color:'#fdfdf9',roughness:.22,clearcoat:.8});b.dreh([[.0050,h+.0125],[0,h+.0128]],we,null,null,{eltern:g,seg:20});if(voll){b.dreh([[.0077,h+.0128],[.0083,h+.0142],[.0078,h+.0160],[.0058,h+.0162]],we,null,null,{eltern:g,seg:20});for(const [a,l] of [[.5,.010],[-.7,.016],[2.4,.008]]){const x=sin(a)*.0074,z=cos(a)*.0074;b.rohr([[x,h+.014,z],[x*1.05,h+.013-l*.5,z*1.05],[x*(1.0+.05),h+.013-l,z*1.05]],.0012,we,{seg:8,eltern:g})}}
  const D=new T.Group();g.add(D);g.deckel=D;const sw=b.mat('#1d1c1f',{rau:.42});b.dreh([[0,h+.030],[.0080,h+.030],[.0088,h+.0290],[.0088,h+.0065],[.0072,h+.0060]].reverse(),sw,null,null,{eltern:D,seg:28});for(let i=0;i<22;i++){const a=i/22*PI*2;b.zylinder(.0008,.020,sw,[sin(a)*.0089,h+.0178,cos(a)*.0089],null,{eltern:D,seg:6})}D.visible=deckel&&!offen;
  const wickel=(tex,wi,y0,y1,rr,o)=>{const k=new T.CylinderGeometry(rr,rr,y1-y0,18,1,true,-wi/2,wi),m=new T.Mesh(k,new T.MeshStandardMaterial({map:tex,roughness:.55,...o}));m.position.y=(y0+y1)/2;g.add(m);return m};
  if(etikett)wickel(malTex('b51-etikett',256,160,(c,w,H)=>{c.fillStyle='#fbf6e8';c.fillRect(0,0,w,H);c.strokeStyle='#c1452f';c.lineWidth=9;c.strokeRect(9,9,w-18,H-18);c.strokeStyle='#1f6f6a';c.lineCap='round';c.lineWidth=26;c.beginPath();c.moveTo(56,96);c.quadraticCurveTo(118,58,200,82);c.stroke();c.lineWidth=7;c.strokeStyle='#8c2f24';c.beginPath();c.moveTo(128,72);c.lineTo(196,24);c.stroke()}),2.3,.006,.029,R+.0003);
  if(abdruck){const m=wickel(randlos(abdruckTex()),1.25,.005,.030,R+.0005,{transparent:true,depthWrite:false,roughness:.5});m.material.userData.tiefe=false;m.renderOrder=4;g.abdruck=m}
  return g}
// ================= Mechanische Schreibmaschine. Bedienseite = -z. Anschlagpunkt über x=0
export const TASTEN=[];for(let r=0;r<4;r++)for(let i=0;i<11;i++)TASTEN.push([(i-5)*.0205+(r-1.5)*-.0055,.047+r*.0125,-.137+r*.0235]);
const AP=V(0,.143,.0495),NH=30;
export function maschine(b,{farbe='#5e8079'}={}){const G=new T.Group();b.s.add(G);const B=new W.Bauer(b,7),E='email:'+farbe,D='lack:#2b3a38',C='chrom:#d9dce0';
  for(const x of [-1,1])for(const z of [-.13,.11])B.zyl(.012,.014,'gummi:#1c1c1e',[x*.125,0,z],null,{seg:16});
  B.q(.300,.020,.300,E,[0,.010,-.015],null,{r:.008});
  const S=[[-.168,.016],[-.172,.036],[-.150,.052],[-.072,.092],[-.040,.120],[-.020,.128],[.112,.128],[.132,.112],[.137,.016]];
  for(const s of [-1,1])B.form(S.map(([z,y])=>[z,y]),.012,E,[s*.150+(s>0?-.006:-.006),0,0],[0,-PI/2,0],{fase:.004});
  B.q(.29,.110,.010,E,[0,.014,.128],null,{r:.004});B.q(.29,.020,.012,E,[0,.014,-.166],null,{r:.005});
  B.q(.284,.004,.110,D,[0,.030,-.110],[-.50,0,0],{r:.001});
  // Farbbandhauben: links und rechts, in der Mitte offener Typenkorb
  for(const s of [-1,1]){B.polster(.078,.016,.075,E,[s*.104,.112,-.002],[-.10,0,0],{r:.006,n:5,bauch:.05});B.zyl(.030,.004,'metall:#aeb3b8',[s*.098,.1285,-.004],null,{seg:30});B.zyl(.0085,.008,C,[s*.098,.1320,-.004],null,{seg:18});for(let i=0;i<6;i++){const a=i/6*PI*2;B.zyl(.0042,.0006,'matt:#1b1c1f',[s*.098+cos(a)*.019,.1326,-.004+sin(a)*.019],null,{seg:12})}B.zyl(.0265,.0052,'stoff:#17171b',[s*.098,.1230,-.004],null,{seg:26})}
  // Segment unter dem Anschlag
  {const P=[];for(let i=0;i<=14;i++){const a=lerp(-1.32,1.32,i/14);P.push([sin(a)*.056,.094-cos(a)*.030])}B.rohr(P.map(([x,y])=>[x,y,.022]),.0060,'metall:#8f959b',{seg:40,rund:8})}
  B.q(.29,.006,.05,D,[0,.090,.050],null,{r:.002});
  // Zierleiste, Schrauben, Gebrauchsspuren
  B.q(.262,.003,.003,C,[0,.0335,-.1725],null,{r:.001});for(const s of [-1,1])for(const [y,z] of [[.03,-.12],[.10,.09],[.03,.09]])B.zyl(.0036,.0024,C,[s*.1575,y,z],[0,0,-s*PI/2],{seg:12});
  B.q(.136,.0075,.0130,'plast:#1f1f22',[0,.0345,-.1595],[-.1,0,0],{r:.0035});
  G.add(B.ende());
  // Tasten: Stiel, Metallring, Kappe mit hellem Zeichenfeld
  const n=TASTEN.length,dr=new Float32Array(n),ges=[];const add=(geo,mat,dy,rx=0)=>{const m=b.viele(n,geo,mat,i=>({p:[TASTEN[i][0],TASTEN[i][1]+dy-dr[i]*.0085,TASTEN[i][2]],r:[-.10,0,0]}));G.add(m);ges.push(m)};
  add(new T.CylinderGeometry(.0072,.0078,.0048,22),b.mat('#1c1c20',{rau:.30,lack:.7}),0);add(new T.TorusGeometry(.0078,.0010,8,24).rotateX(PI/2),b.mat('#d5d8dc',{metall:1,rau:.22}),.0022);add(new T.CylinderGeometry(.0013,.0013,.030,8),b.mat('#9a9fa5',{metall:1,rau:.4}),-.016);
  {const tx=malTex('b51-tasten',512,512,(g,w,h)=>{g.fillStyle='#232327';g.fillRect(0,0,w,h);g.strokeStyle='#f1ead6';g.lineCap='round';g.lineWidth=9;for(let i=0;i<16;i++){const x=(i%4+.5)*128,y=((i>>2)+.5)*128;g.beginPath();for(let k=0;k<3;k++){const a=zufall(i,k)*6.3,r=20+14*zufall(i,k+5);g.moveTo(x+cos(a)*r,y+sin(a)*r);g.quadraticCurveTo(x+(zufall(i,k+9)-.5)*40,y+(zufall(i,k+12)-.5)*40,x+cos(a+2)*r,y+sin(a+2)*r)}g.stroke()}});
    const P=[],U=[],I=[],Nn=[];const ge=new T.BufferGeometry();const seg=16;for(let i=0;i<n;i++){const a0=P.length/3,k=i%16;P.push(0,0,0);U.push((k%4+.5)/4,1-((k>>2)+.5)/4);Nn.push(0,1,0);for(let j=0;j<seg;j++){const a=j/seg*PI*2;P.push(cos(a)*.0070,0,sin(a)*.0070);Nn.push(0,1,0);U.push((k%4+.5-cos(a)*.44)/4,1-((k>>2)+.5-sin(a)*.44)/4)}for(let j=0;j<seg;j++)I.push(a0,a0+1+(j+1)%seg,a0+1+j)}
    ge.setAttribute('position',new T.Float32BufferAttribute(P.slice(),3));ge.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setIndex(I);const m=new T.Mesh(ge,new T.MeshPhysicalMaterial({map:tx,roughness:.25,clearcoat:.9,clearcoatRoughness:.12}));m.frustumCulled=false;m.receiveShadow=true;G.add(m);ges.push({setze(){const p=ge.attributes.position;for(let i=0;i<n;i++)for(let j=0;j<=seg;j++){const q=i*(seg+1)+j,x=P[q*3],z=P[q*3+2];p.setXYZ(q,TASTEN[i][0]+x,TASTEN[i][1]+.0028-dr[i]*.0085+z*.10,TASTEN[i][2]+z)}p.needsUpdate=true}})}
  // Typenhebel im Halbkreis: Ruhe zur Schreiberin hin, Anschlag am Papier
  const hebel=[],hm=b.mat('#b4b9be',{metall:1,rau:.30}),hk=b.mat('#6f757b',{metall:1,rau:.42});for(let i=0;i<NH;i++){const a=lerp(-1.25,1.25,i/(NH-1)),p=V(sin(a)*.056,.094-cos(a)*.030,.022),zu=AP.clone().sub(p),L=zu.length(),h=new T.Group();h.position.copy(p);G.add(h);b.quader(.0011,L-.006,.0030,hm,[0,(L-.006)/2,0],null,{eltern:h,r:.0003});b.quader(.0040,.0075,.0042,hk,[0,L-.005,.0004],null,{eltern:h,r:.0006});const q0=Q4().setFromUnitVectors(Y,V(sin(a)*.62,.16+.12*(1-cos(a)),-1).normalize()),q1=Q4().setFromUnitVectors(Y,zu.normalize());hebel.push({h,q0,q1})}
  // Farbband
  const band=new T.Group();G.add(band);const bm=new T.MeshStandardMaterial({color:'#1a1a1f',roughness:.8,side:T.DoubleSide});for(const s of [-1,1]){const A=V(s*.075,.127,.012),E2=V(s*.013,.140,.0445),l=A.distanceTo(E2),q=new T.Mesh(new T.PlaneGeometry(l,.0085),bm);q.position.copy(A).lerp(E2,.5);const X=E2.clone().sub(A).normalize(),Zz=V(0,0,1).cross(X).cross(X).negate().normalize(),M=new T.Matrix4().makeBasis(X,Zz.clone().cross(X),Zz);q.quaternion.setFromRotationMatrix(M);band.add(q)}const mb=new T.Mesh(new T.PlaneGeometry(.027,.0085),bm);mb.position.set(0,.140,.0450);band.add(mb);for(const s of [-1,1])b.quader(.0016,.016,.0016,hm,[s*.0125,.1385,.0440],null,{eltern:band,r:.0004});
  // Wagen: Walze, Knöpfe, Papierstütze, Zeilenhebel
  const Wg=new T.Group();G.add(Wg);{const A=new W.Bauer(b,9);A.q(.350,.016,.046,'metall:#a4a9ae',[0,.112,.078],null,{r:.004});for(const s of [-1,1]){A.q(.012,.040,.058,E,[s*.176,.116,.074],null,{r:.005});}
    A.q(.300,.002,.100,E,[0,.1415,.112],[PI/2-.34,0,0],{r:.001,mitte:false});A.stab([-.165,.170,.0535],[.165,.170,.0535],.0022,C);for(const s of [-1,1]){A.stab([s*.165,.170,.0535],[s*.168,.142,.070],.0022,C);A.zyl(.0050,.012,'gummi:#232326',[s*.055,.170,.0535],[0,0,PI/2],{seg:16,mitte:true})}
    A.rohr([[.180,.150,.070],[.200,.158,.050],[.208,.168,.012],[.206,.172,-.022]],v=>.0030+.0012*v,C,{seg:22});Wg.add(A.ende())}
  const wa=new T.Group();wa.position.set(0,.143,.0685);Wg.add(wa);{const A=new W.Bauer(b,10);A.zyl(.0185,.336,'gummi:#1d1d20',[0,0,0],[0,0,PI/2],{seg:40,mitte:true});for(const s of [-1,1]){A.zyl(.0155,.020,'plast:#202024',[s*.194,0,0],[0,0,PI/2],{seg:28,mitte:true});for(let i=0;i<18;i++){const a=i/18*PI*2;A.q(.018,.0018,.0018,'plast:#2b2b30',[s*.194,cos(a)*.0156,sin(a)*.0156],null,{r:.0005,mitte:true})}}wa.add(A.ende())}
  // Papier: läuft vor der Walze hoch und lehnt nach hinten
  const pa=new T.Group();pa.position.set(0,.1455,.0498);pa.rotation.x=.24;Wg.add(pa);G.papier=pa;G.wagen=Wg;
  // sheet: tex = Seite; zeile y0 (Blattbreiten) liegt am Anschlag
  G.einspannen=(tex,yz=1.1,{px,hell=0}={})=>{const w=.21,h=yz*w,q=new T.Mesh(new T.PlaneGeometry(w,h,12,12),papierMat(randlos(tex),hell?{emissive:'#fff',emissiveMap:tex,emissiveIntensity:hell}:{}));const uv=q.geometry.attributes.uv,p=q.geometry.attributes.position;for(let i=0;i<uv.count;i++){uv.setY(i,1-(yz*(1-uv.getY(i)))/1.414);const v=(p.getY(i)+h/2)/h,x=p.getX(i)/w;p.setZ(i,-.030*v*v*v-.010*x*x*v*4*.3)}q.geometry.computeVertexNormals();q.rotation.y=PI;q.position.y=h/2-.0025;q.castShadow=q.receiveShadow=true;pa.add(q);
    const r=new T.Mesh(blattGeo(.21,.075,(u,v)=>.05*(1-v)*(1-v)),papierMat(null,{color:'#f4efe2'}));r.position.set(0,.022,.052);r.rotation.x=.12;pa.add(r);return q};
  // setze: wagen m (+x = Zeile läuft), schlag:[[Hebel,u]], druck:[[Taste,u]]
  G.setze=({wagen=0,schlag=[],druck=[],walze=0}={})=>{Wg.position.x=wagen;wa.rotation.x=walze;dr.fill(0);for(const [i,u] of druck)dr[i]=Math.max(dr[i],u);ges.forEach(m=>m.setze(0));hebel.forEach(h=>h.h.quaternion.copy(h.q0));let mx=0;for(const [i,u] of schlag){hebel[i].h.quaternion.copy(hebel[i].q0).slerp(hebel[i].q1,clamp(u));mx=Math.max(mx,u)}band.position.y=.006*mx-.004};
  G.setze();return G}
// Tippfolge: fester Zufall, Takt = Anschläge je Sekunde. u(t) = steiler Anschlag, federnder Rückfall
export function tippfolge(ab,anz,takt=7,saat=1){return Array.from({length:anz},(_,k)=>({t:ab+k/takt+(zufall(k,saat)-.5)*.04,taste:Math.floor(zufall(k,saat+2)*44),hebel:Math.floor(zufall(k,saat+3)*NH),hand:zufall(k,saat+2)}))}
export const anschlag=x=>x<-.055||x>.11?0:x<0?1-(x/.055)**2:1-x/.11;
// ================= Telefon mit Wählscheibe
export const telefon=W.requisit((B,o)=>{const S='lack:#17171a';B.kontakt(.26,.22);B.form([[-.085,0],[-.092,.010],[-.080,.040],[-.052,.092],[-.040,.100],[.040,.100],[.052,.092],[.080,.040],[.092,.010],[.085,0]],.085,S,[0,0,-.075],null,{fase:.012});B.q(.20,.012,.175,S,[0,0,0],null,{r:.006});
  B.in([0,.012,.022],null,1,()=>B.form([[-.078,0],[.078,0],[.055,.062],[-.055,.062]],.012,S,[0,0,0],[-.62,0,0],{fase:.006}));
  B.in([0,.050,.052],[.95-PI/2+.9,0,0],1,()=>{});B.in([0,.046,.055],[-.60,0,0],1,()=>{B.zyl(.040,.006,C2,[0,0,0],[PI/2,0,0],{seg:36});B.zyl(.0365,.004,'plast:#141416',[0,0,.006],[PI/2,0,0],{seg:36});for(let i=0;i<10;i++){const a=-.5+i*.53;B.zyl(.0058,.0010,'porzellan:#f3eee2',[cos(a)*.0265,sin(a)*.0265,.0102],[PI/2,0,0],{seg:14})}B.zyl(.0140,.0022,'karton:#efe6d0',[0,0,.0102],[PI/2,0,0],{seg:22});B.q(.004,.012,.004,C2,[.030,-.024,.010],[0,0,.7],{r:.001})});
  for(const s of [-1,1]){B.zyl(.010,.022,C2,[s*.045,.100,-.030],null,{seg:14});B.zyl(.010,.022,C2,[s*.045,.100,.005],null,{seg:14})}
  B.rohr([[-.095,.128,-.012],[-.070,.142,-.012],[0,.148,-.012],[.070,.142,-.012],[.095,.128,-.012]],.0125,S,{seg:26,rund:12});for(const s of [-1,1])B.dreh([[0,0],[.024,0],[.029,.008],[.026,.024],[.014,.034],[0,.036]],S,[s*.100,.100,-.012],[0,0,-s*.18],{seg:24,glatt:true});
  const P=[];for(let i=0;i<=90;i++){const u=i/90,a=u*PI*2*15;P.push([-.10-.10*u+.007*cos(a),.012+.095*Math.pow(1-u,2.2)+.007*sin(a),-.02-.09*u])}B.rohr(P,.0021,'gummi:#1a1a1c',{seg:300,rund:5})},{});
const C2='chrom:#cfd2d6';
// ================= Papierkugeln: vorgeformt, scharfe Knicke
// Brief flach auf den Tisch, von ihr aus lesbar: Blattpunkt [px,py] liegt auf P
export const liegend=(q,P,px,py)=>{q.rotation.set(-PI/2,PI,0,'YXZ');q.position.set(P.x+(px-.5)*.21,P.y,P.z-(.707-py)*.21)};
export const fehlerOrt=([z,i])=>[RA+(i+.5)*CW,zy(z)-.0055];
export function kugelGeo(r=.035,s=1){const g=new T.IcosahedronGeometry(r,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)).normalize();let h=1;for(let k=0;k<13;k++){const d=V(zufall(k,s)-.5,zufall(k,s+1)-.5,zufall(k,s+2)-.5).normalize();const q=v.dot(d);h-=.16*Math.max(0,1-abs(q-(.15+.6*zufall(k,s+3)))*5.5)*zufall(k,s+4);h=Math.min(h,1.02/(Math.max(.001,q)*(.95+.35*zufall(k,s+5))+.0)>0?h:h)}h*=.93+.12*rausch(v.x*2.2+s,v.y*2.2,v.z*2.2);p.setXYZ(i,v.x*r*h,v.y*r*h,v.z*r*h)}const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q}
const knaeuelTex=()=>malTex('b51-knaeuel',512,512,(g,w,h)=>{g.fillStyle='#f7f2e6';g.fillRect(0,0,w,h);g.fillStyle='rgba(50,50,60,.55)';for(let j=0;j<26;j++)for(let i=0;i<60;i++)if(zufall(i,j)>.25)g.fillRect(i*8.6,j*20+6,6,7);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<30;i++)g.fillRect(zufall(i,1)*w,zufall(i,2)*h,60,30);for(let i=0;i<8;i++){g.fillStyle='rgba(110,108,116,.35)';g.beginPath();g.ellipse(zufall(i,4)*w,zufall(i,5)*h,50,16,.3,0,7);g.fill()}});
export function knaeuel(b,s=1,r=.036,eltern){const m=new T.Mesh(kugelGeo(r,s),new T.MeshStandardMaterial({map:knaeuelTex(),roughness:.95,flatShading:true}));m.castShadow=m.receiveShadow=true;(eltern||b.s).add(m);return m}
export function drahtkorb(b,pos=[0,0,0]){const g=new T.Group();b.s.add(g);g.position.set(...pos);const B=new W.Bauer(b,3),M='metall:#6d7276',H=.30,ro=.150,ru=.105;for(const [y,k] of [[.004,0],[.10,.33],[.20,.66],[H,1]]){const r=lerp(ru,ro,k),P=[];for(let i=0;i<=28;i++){const a=i/28*PI*2;P.push([cos(a)*r,y,sin(a)*r])}B.rohr(P,y===H?.0045:.0022,M,{seg:44,rund:7})}for(let i=0;i<26;i++){const a=i/26*PI*2;B.stab([cos(a)*ru,.004,sin(a)*ru],[cos(a)*ro,H,sin(a)*ro],.0017,M,{seg:6})}B.zyl(ru,.004,M,[0,0,0],null,{seg:30});B.kontakt(.34,.34);g.add(B.ende());return g}
// ================= Milchglastür mit Schatten dahinter
const VS='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`uniform float x,s,w,a,hut,hell;uniform vec2 m;uniform vec3 c;varying vec2 u;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float r){float h=clamp(.5+.5*(b-a)/r,0.,1.);return mix(b,a,h)-r*h*(1.-h);}
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 p=(u-vec2(.5,0.))*m;p+=(vec2(n2(p*150.),n2(p*150.+9.))-.5)*.010;vec2 q=(p-vec2(x,-.10))/s;
float k=length((q-vec2(0.,.70))*vec2(1.10,.90))-.122;float o=length((abs(q.x)>0.?vec2(abs(q.x)-.112,q.y-.70):q))-.022;k=sm(k,box(q-vec2(0.,.56),vec2(.072,.14),.04),.05);float sch=box(q-vec2(0.,.10),vec2(.235,.44),.16);k=sm(k,sch,.09);if(hut>.5){k=min(k,box(q-vec2(0.,.80),vec2(.175,.014),.012));k=min(k,box(q-vec2(0.,.86),vec2(.105,.07),.03));}
float d=1.-smoothstep(-w,w,k*s);float t=.92+.10*n2(p*9.)+.05*n2(p*220.);vec3 f=c*hell*t*(.86+.16*u.y);f=mix(f,vec3(.085,.075,.085),d*a);gl_FragColor=vec4(f,1.);
#include <colorspace_fragment>
}`;
// Ursprung = Bandseite unten links (von +z gesehen), Blatt dreht um y. glas: Scheibe .62 x 1.0 m ab y .92
export function glastuer(b,{pos=[0,0,0],rot=0,holz='holz:#8a5530',licht='#dfe9e2',hell=1.0,band='l'}={}){const G=new T.Group();b.s.add(G);G.position.set(...pos);G.rotation.y=rot;const w=.92,h=2.10,B=new W.Bauer(b,4);for(const s of [-1,1]){B.q(.10,h+.09,.035,holz,[s*(w/2+.05),0,.018],null,{r:.008});B.q(.022,h,.15,holz,[s*(w/2+.008),0,-.065])}B.q(w+.20,.10,.040,holz,[0,h,.020],null,{r:.008});B.q(w,.022,.15,holz,[0,h-.005,-.065]);B.q(w,.012,.13,'holz:#5d3a22',[0,0,-.06],null,{r:.003});G.add(B.ende());
  const T1=new T.Group();T1.position.set(-w/2+.012,0,0);G.add(T1);const D=new W.Bauer(b,5),x0=w/2-.012;const gx=.31,gy=.92,gh=1.0;for(const s of [-1,1])D.q(.130,h-.03,.042,holz,[x0+s*(.448-.065),.008,0],null,{r:.005});D.q(.64,.160,.042,holz,[x0,gy+gh,0],null,{r:.004});D.q(.64,.22,.042,holz,[x0,.70,0],null,{r:.004});D.q(.64,.20,.042,holz,[x0,.008,0],null,{r:.004});D.q(.62,.50,.022,holz,[x0,.205,0],null,{r:.004,ton:()=>.86});D.q(.50,.38,.030,holz,[x0,.265,0],null,{r:.010});for(const s of [-1,1])for(const z of [-1,1]){D.q(.014,gh,.010,holz,[x0+s*(gx-.004),gy,z*.021],null,{r:.004});D.q(.62,.014,.010,holz,[x0,gy+(s>0?gh-.014:0),z*.021],null,{r:.004})}
  for(const z of [-1,1]){D.q(.045,.19,.006,'gold:#b9975a',[x0+.385,.98,z*.024],null,{r:.003});D.stab([x0+.385,1.09,z*.022],[x0+.385,1.09,z*.060],.008,'gold:#b9975a');D.rohr([[x0+.388,1.09,z*.060],[x0+.330,1.092,z*.063],[x0+.268,1.086,z*.060]],.0078,'gold:#b9975a',{seg:12})}T1.add(D.ende());
  const U={x:{value:9},s:{value:1},w:{value:.05},a:{value:0},hut:{value:0},hell:{value:hell},m:{value:new T.Vector2(.612,.99)},c:{value:new T.Color(licht)}},mt=new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide});const gl=new T.Mesh(new T.PlaneGeometry(.612,.99),mt);gl.position.set(x0,gy+.5,0);T1.add(gl);
  G.blatt=T1;G.auf=w=>{T1.rotation.y=w};// Schatten: x seitlich, naehe 0..1 (groß und weich -> scharf), a = Dunkelheit
  G.schatten=(x,gross,weich=.05,a=.9,hut=0)=>{U.x.value=x;U.s.value=gross;U.w.value=weich;U.a.value=a;U.hut.value=hut};G.licht=U;return G}
// ================= Schild "Mistake Out"
export const schildMal=(g,w,h)=>{g.fillStyle='#f6edd6';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(150,110,60,${.03+.04*zufall(i,3)})`;g.fillRect(0,zufall(i,1)*h,w,1+3*zufall(i,2))}g.strokeStyle='#1f6f6a';g.lineWidth=h*.035;g.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12);g.fillStyle='#b8391f';g.font=`900 ${h*.42}px Montserrat`;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h*.53);const m=g.measureText(NAME).width;g.scale(Math.min(1,w*.86/m),1);g.fillText(NAME,0,0);g.restore();g.strokeStyle='#fffdf6';g.lineWidth=h*.05;g.lineCap='round';g.beginPath();g.moveTo(w*.20,h*.86);g.quadraticCurveTo(w*.5,h*.80,w*.80,h*.855);g.stroke()};
export const schild=W.requisit((B,o)=>{const {b:w,h}=o;B.q(w,h,.014,'holz:#c99c62',[0,0,0],null,{r:.004});B.tafel(w-.008,h-.008,'b51-schild',schildMal,[0,h/2,.0075],null,{px:1024,rau:.6});for(const s of [-1,1])for(const y of [.18,.82])B.zyl(.0040,.002,'metall:#9a8f7a',[s*(w/2-.014),h*y,.0085],[PI/2,0,0],{seg:10})},{b:.36,h:.12});
