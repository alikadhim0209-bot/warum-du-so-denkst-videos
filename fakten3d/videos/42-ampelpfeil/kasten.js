// Gelber Ampeltaster mit fühlbarem Pfeil an der Unterseite. Ursprung = Mitte der Unterseite, Vorderseite nach +z (örtlich), Gehrichtung = −z.
import {T,V,clamp,lerp,zufall} from 'fakten3d';import * as W from 'welt';
export const SONNE=[.80,.36,.50];
const lein=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});f(g,w,h);return c};
const tex=(c,farbe)=>{const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
// Höhenbild -> Normal-Map
export function normalAus(c,st=2){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data;return lein(w,h,(g)=>{const o=g.createImageData(w,h),H=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4]/255;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x-1,y)-H(x+1,y))*st,dy=(H(x,y+1)-H(x,y-1))*st,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;o.data[i]=(dx/l*.5+.5)*255;o.data[i+1]=(-dy/l*.5+.5)*255;o.data[i+2]=(1/l*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)})}
const fleck=(g,x,y,r,f,a)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,f);v.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
const kratz=(g,w,h,n,f,s,a=.5,lang=.2)=>{for(let i=0;i<n;i++){const x=zufall(i,s)*w,y=zufall(i,s+1)*h,q=zufall(i,s+2)*6.28,l=(.02+lang*Math.pow(zufall(i,s+3),3))*w;g.globalAlpha=a*(.3+.7*zufall(i,s+4));g.strokeStyle=f;g.lineWidth=.6+1.6*zufall(i,s+5);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(q)*l*.5+4,y+Math.sin(q)*l*.5,x+Math.cos(q)*l,y+Math.sin(q)*l);g.stroke()}g.globalAlpha=1};
const korn=(g,w,h,st)=>{const o=g.getImageData(0,0,w,h),d=o.data;for(let i=0;i<d.length;i+=4){const k=(zufall(i*.25,71)-.5)*st;d[i]+=k;d[i+1]+=k;d[i+2]+=k}g.putImageData(o,0,0)};
let M;
function stoffe(){if(M)return M;
  // Gehäuse: gelber, ausgeblichener Lack auf Kunststoff mit Orangenhaut, Schmutzläufern und Schrammen
  const gel=lein(1024,1024,(g,w,h)=>{g.fillStyle='#eeb00c';g.fillRect(0,0,w,h);for(let i=0;i<40;i++)fleck(g,zufall(i,1)*w,zufall(i,2)*h,80+180*zufall(i,3),zufall(i,4)>.5?'#ffd048':'#b87804',.22);for(let i=0;i<26;i++){const x=zufall(i,6)*w,y=zufall(i,7)*h*.6,l=120+400*zufall(i,8);const v=g.createLinearGradient(0,y,0,y+l);v.addColorStop(0,'rgba(70,50,20,.30)');v.addColorStop(1,'rgba(70,50,20,0)');g.fillStyle=v;g.fillRect(x,y,2+9*zufall(i,9),l)}kratz(g,w,h,70,'#8a5e10',20,.5);kratz(g,w,h,40,'#ffe48a',30,.6);korn(g,w,h,14)});
  const gelH=lein(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++)fleck(g,zufall(i,41)*w,zufall(i,42)*h,3+6*zufall(i,43),zufall(i,44)>.5?'#ffffff':'#000000',.16);kratz(g,w,h,40,'#101010',45,.8)});
  const gelR=lein(512,512,(g,w,h)=>{g.fillStyle='#8c8c8c';g.fillRect(0,0,w,h);for(let i=0;i<60;i++)fleck(g,zufall(i,51)*w,zufall(i,52)*h,30+90*zufall(i,53),zufall(i,54)>.5?'#ffffff':'#303030',.4);kratz(g,w,h,60,'#ffffff',55,.8)});
  // Unterseite: dunkler Kunststoff, Staub in den Ecken, um den Pfeil blank gegriffen
  const unt=lein(1024,1024,(g,w,h)=>{g.fillStyle='#34363a';g.fillRect(0,0,w,h);for(let i=0;i<60;i++)fleck(g,zufall(i,61)*w,zufall(i,62)*h,50+140*zufall(i,63),zufall(i,64)>.5?'#565a5e':'#1a1b1e',.35);for(const [x,y] of [[0,0],[w,0],[0,h],[w,h]])fleck(g,x,y,300,'#8d7f68',.6);kratz(g,w,h,120,'#8b9096',65,.45,.12);korn(g,w,h,16)});
  const untH=lein(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);korn(g,w,h,90);kratz(g,w,h,60,'#202020',75,.7)});
  // Pfeil: Aluguss, längs gebürstet, Kanten dunkel, Mitte blank gegriffen
  const alu=lein(1024,1024,(g,w,h)=>{g.fillStyle='#b9bbb9';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.globalAlpha=.06+.10*zufall(i,83);g.fillStyle=zufall(i,81)>.5?'#ffffff':'#55585a';g.fillRect(zufall(i,82)*w,zufall(i,84)*h,1+1.6*zufall(i,85),60+340*zufall(i,86))}g.globalAlpha=1;kratz(g,w,h,90,'#4e5052',87,.6,.1);kratz(g,w,h,60,'#ffffff',97,.7,.1);for(let i=0;i<30;i++)fleck(g,zufall(i,101)*w,zufall(i,102)*h,14+30*zufall(i,103),'#5b4b38',.35)});
  const aluH=lein(1024,1024,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.globalAlpha=.10;g.fillStyle=zufall(i,81)>.5?'#fff':'#000';g.fillRect(zufall(i,82)*w,zufall(i,84)*h,1+1.6*zufall(i,85),60+340*zufall(i,86))}g.globalAlpha=1;kratz(g,w,h,90,'#101010',87,.8,.1);for(let i=0;i<40;i++)fleck(g,zufall(i,111)*w,zufall(i,112)*h,4+6*zufall(i,113),'#000',.7)});
  const F=1/.12,setz=(t,f=F)=>{t.repeat.set(f,f);return t};
  const gelb=new T.MeshPhysicalMaterial({map:setz(tex(gel,1)),normalMap:setz(tex(normalAus(gelH,1.2)),F*1.4),normalScale:new T.Vector2(.35,.35),roughnessMap:setz(tex(gelR)),roughness:.78,clearcoat:.25,clearcoatRoughness:.4});
  const unten=new T.MeshStandardMaterial({map:setz(tex(unt,1)),normalMap:setz(tex(normalAus(untH,1.3)),F*1.5),normalScale:new T.Vector2(.5,.5),roughness:.72});
  const metall=new T.MeshStandardMaterial({map:setz(tex(alu,1)),normalMap:setz(tex(normalAus(aluH,1.1))),normalScale:new T.Vector2(.35,.35),roughness:.42,metalness:.55,envMapIntensity:1.25});
  const kugel=new T.MeshStandardMaterial({color:'#d9dad6',map:setz(tex(alu,1),F*2),normalMap:setz(tex(normalAus(aluH,1.1)),F*2),normalScale:new T.Vector2(.18,.18),roughness:.27,metalness:.75,envMapIntensity:1.5});
  return M={gelb,unten,metall,kugel}}
// uv in Metern aus der Lage (Kastenprojektion)
const uvFlach=g=>{if(g.index)g=g.toNonIndexed();g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,U=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(b>=a&&b>=c){U[i*2]=x;U[i*2+1]=z}else if(a>=c){U[i*2]=z;U[i*2+1]=y}else{U[i*2]=x;U[i*2+1]=y}}g.setAttribute('uv',new T.BufferAttribute(U,2));return g};
const rund=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s};
export const KW=.116,KH=.205,KD=.110;
export const PF={spitze:-.041,ende:.037,schaft:.0095,kopf:.0235,hals:-.011,dick:.0042,ku:.0072,kz:.002}; // z-Lage im Kasten
// Pfeil als Form in (x, z): Spitze bei −z
export function pfeilForm(){const s=new T.Shape(),P=PF,L=[[P.schaft,P.ende],[P.schaft,P.hals],[P.kopf,P.hals],[0,P.spitze],[-P.kopf,P.hals],[-P.schaft,P.hals],[-P.schaft,P.ende]];L.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();return s}
export function pfeil(kugel=true,fein=1){const S=stoffe(),G=new T.Group();const g=new T.ExtrudeGeometry(pfeilForm(),{depth:PF.dick-.0014,bevelEnabled:true,bevelSize:.0014,bevelThickness:.0014,bevelOffset:-.0014,bevelSegments:4*fein,curveSegments:8});g.rotateX(Math.PI/2);// (x,y)->(x,·,−y…): Form-y = −z -> nach Drehung z=…
  g.applyMatrix4(new T.Matrix4());const p=g.attributes.position;let lo=1e9;for(let i=0;i<p.count;i++)lo=Math.min(lo,p.getY(i));g.translate(0,-PF.dick-lo,0);
  // rotateX(+90°) bildet Form-y auf +z ab; Form war −z, daher spiegeln
  g.scale(1,1,-1);{const q=g.attributes.position.array;for(let i=0;i<q.length;i+=9)for(let k=0;k<3;k++){const t=q[i+3+k];q[i+3+k]=q[i+6+k];q[i+6+k]=t}}
  const m=new T.Mesh(uvFlach(g),S.metall);m.castShadow=m.receiveShadow=true;G.add(m);
  if(kugel){const k=new T.SphereGeometry(PF.ku,40,24,0,6.2832,Math.PI/2,Math.PI/2);const km=new T.Mesh(k,S.kugel);km.scale.y=.86;km.position.set(0,-PF.dick+.0004,PF.kz);km.castShadow=km.receiveShadow=true;G.add(km);G.kugel=km;
    const r=new T.Mesh(new T.TorusGeometry(PF.ku+.0002,.0004,8,40),S.unten);r.rotation.x=Math.PI/2;r.position.set(0,-PF.dick-.0001,PF.kz);G.add(r)}
  return G}
export function kasten(eltern,{kugel=true,saat=1}={}){const S=stoffe(),G=new T.Group(),add=(g,m,p,r)=>{const k=new T.Mesh(g,m);if(p)k.position.set(...p);if(r)k.rotation.set(...r);k.castShadow=k.receiveShadow=true;G.add(k);return k};
  // Gehäuse: gerundeter Körper; die Unterseite ist eine zurückgesetzte Wanne
  const s=rund(KW,KD,.016),R=rund(KW-.013,KD-.013,.011);const wand=rund(KW,KD,.016);wand.holes.push(new T.Path(R.getPoints(10)));
  const ex=(f,d,b)=>{const g=new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);return g};
  let g=ex(s,KH-.014-.006,.006);g.translate(0,.014+.006-.006+.006,0);{const y0=.012;g.computeBoundingBox();g.translate(0,y0-g.boundingBox.min.y,0)}add(uvFlach(g),S.gelb);
  g=ex(wand,.014,.0016);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);add(uvFlach(g),S.gelb);
  add(uvFlach(ex(R,.002,0)),S.unten,[0,.0030,0]);
  // vier Schrauben unten
  for(const x of [-1,1])for(const z of [-1,1]){const k=add(new T.CylinderGeometry(.0032,.0032,.0016,20),S.metall,[x*(KW/2-.016),.0026,z*(KD/2-.016)]);const q=add(new T.BoxGeometry(.0048,.0006,.0009),S.unten,[x*(KW/2-.016),.0017,z*(KD/2-.016)],[0,zufall(x*3+z,saat)*3,0])}
  const Pf=new T.Group();const pf=pfeil(kugel);Pf.add(pf);Pf.position.y=.0034;G.add(Pf);
  // Taste vorn: dunkler Rahmen, große gewölbte Taste mit Handzeichen, Leuchtfeld darüber
  const f=(w,h,d,r,m,p)=>{const q=new T.ExtrudeGeometry(rund(w,h,r),{depth:d,bevelEnabled:true,bevelSize:.0018,bevelThickness:.0018,bevelOffset:-.0018,bevelSegments:3,curveSegments:10});return add(uvFlach(q),m,p)};
  const dunkel=new T.MeshStandardMaterial({color:'#1d1f23',roughness:.55});f(.092,.150,.002,.010,dunkel,[0,.092,KD/2-.001]);
  const tast=new T.Group();G.add(tast);const bild=tex(lein(512,512,(g,w,h)=>{g.fillStyle='#e9e6dd';g.fillRect(0,0,w,h);g.fillStyle='#22252b';const c=[w*.5,h*.56];g.beginPath();g.roundRect(c[0]-78,c[1]-10,156,130,40);g.fill();for(let i=0;i<4;i++){g.beginPath();g.roundRect(c[0]-78+i*41,c[1]-[118,146,138,100][i],33,170,16);g.fill()}g.save();g.translate(c[0]+70,c[1]+66);g.rotate(.75);g.beginPath();g.roundRect(-16,-104,34,130,17);g.fill();g.restore();for(let i=0;i<8;i++)fleck(g,w*(.3+.4*zufall(i,5)),h*(.3+.4*zufall(i,6)),120,'#6d5a40',.2);kratz(g,w,h,60,'#8a857a',7,.6);kratz(g,w,h,20,'#3a3a3a',17,.5)}),1);
  const tm=new T.MeshPhysicalMaterial({map:bild,roughness:.42,clearcoat:.4,clearcoatRoughness:.3});const tg=new T.ExtrudeGeometry(rund(.074,.074,.013),{depth:.005,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelOffset:-.003,bevelSegments:4,curveSegments:10});{const p=tg.attributes.position,u=tg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.074+.5,p.getY(i)/.074+.5)}
  const tk=new T.Mesh(tg,tm);tk.castShadow=tk.receiveShadow=true;tk.position.set(0,.070,KD/2+.0005);tast.add(tk);
  const kommt=(an)=>tex(lein(512,150,(g,w,h)=>{g.fillStyle=an?'#3a0d04':'#17181b';g.fillRect(0,0,w,h);g.font='800 66px Montserrat, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=an?'#ff7a3c':'#4b3c36';g.fillText('bitte warten',w/2,h/2+4)}),1);
  const T0=kommt(0),T1=kommt(1),lm=new T.MeshStandardMaterial({map:T0,emissiveMap:T1,emissive:'#ffffff',emissiveIntensity:0,roughness:.25});const lg=new T.PlaneGeometry(.076,.0222);const l=add(lg,lm,[0,.138,KD/2+.0034]);
  G.pfeil=Pf;G.taste=tast;G.kugel=pf.kugel;
  // zittern(t, stärke), druck 0..1 (nach oben), warten 0/1
  G.stelle=(t,{zittern=0,druck=0,warten=0}={})=>{Pf.position.set(Math.sin(t*150)*.0004*zittern,.0034+.0022*druck+Math.sin(t*173+1)*.00022*zittern,Math.sin(t*131+.5)*.0006*zittern);Pf.rotation.y=Math.sin(t*117)*.018*zittern;lm.emissiveIntensity=warten*1.1;return G};
  eltern.add(G);return G}
