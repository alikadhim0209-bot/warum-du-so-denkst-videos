// Herbstwald für 45-im-kreis: ein Baukasten für alle Waldszenen. Stumpf im Ursprung. Alles fester Zufall, Bewegung nur aus t.
import {T,V,lerp,clamp,stufe,zufall as zf,rausch} from 'fakten3d';
import * as W from 'welt';
const c0=x=>new T.Color(x);
// Bodenhöhe: Mulden, Buckel, kleine Unruhe. Am Stumpf eben
const h0=(x,z)=>.34*rausch(x*.15+4,z*.15,3)+.10*rausch(x*.52,z*.52,7)+.022*rausch(x*1.8,z*1.8,1);
export const H=(x,z)=>h0(x,z)-h0(0,0)*Math.exp(-(x*x+z*z)*.05);
// Blattformen als Umriss (Länge 1, Stiel unten)
const FORM={
 buche:n=>{const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([.30*Math.pow(Math.sin(Math.PI*Math.pow(u,.85)),.8),u])}return P},
 eiche:n=>{const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([(.10+.22*Math.sin(Math.PI*Math.pow(u,.7)))*(1+.42*Math.cos(u*26))*Math.min(1,(1-u)*7)*Math.min(1,u*9),u])}return P},
 ahorn:n=>[[0,0],[.09,.05],[.34,.02],[.27,.16],[.52,.26],[.40,.36],[.56,.56],[.33,.52],[.24,.60],[.26,.80],[.13,.76],[0,1]]};
// Gewölbtes Blatt: zwei Hälften mit Mittelrippe, Stiel, Farbe je Ecke
function blattGeo(art,saat){const R=FORM[art](12),P=[],F=[],I=[],k=.18+.22*zf(saat,1),d=.10+.16*zf(saat,2),tw=(zf(saat,3)-.5)*.5;const pkt=(x,u,f)=>{const y=k*(x*x)*2.2-d*Math.sin(u*Math.PI)*.0+d*(u-.5)*(u-.5)*1.6+tw*x*(u-.5);P.push(x,y,u-.5);F.push(f,f,f)};
  for(const [r,u] of R){pkt(-r,u,.78);pkt(-r*.5,u,1.02);pkt(0,u,.70);pkt(r*.5,u,1.0);pkt(r,u,.8)}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6)}
  const v=P.length/3;P.push(-.012,.0+d*.4,-.5,.012,d*.4,-.5,0,d*.4+.05,-.82);F.push(.5,.5,.5,.5,.5,.5,.45,.45,.45);I.push(v,v+1,v+2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(F,3));g.setIndex(I);g.computeVertexNormals();return g}
export const LAUB=['#c4701c','#d88f22','#a8451a','#8a4a22','#dba93a','#b3561c','#7a4a28','#c98a3a','#93331a','#6d5130'];
const laubMat=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,envMapIntensity:.9});
// Laubschicht: n Blätter um mitte mit Radius r, dichter zur Mitte. aus(x,z)=true lässt frei
export function laub(b,{n=2600,mitte=[0,0],r=5,aus,saat=1,h=H,gr=[.055,.10],heben=.0,schatten=true}={}){const G=new T.Group(),m=laubMat(),O=new T.Object3D(),q=new T.Quaternion(),nn=V(),Y=V(0,1,0),c=new T.Color();const L=[[],[],[],[],[]];
  for(let i=0;i<n;i++){const a=zf(i,saat)*6.283,d=r*Math.pow(zf(i,saat+1),.72),x=mitte[0]+Math.cos(a)*d,z=mitte[1]+Math.sin(a)*d;if(aus&&aus(x,z))continue;L[i%5].push([i,x,z])}
  L.forEach((l,k)=>{const g=blattGeo(['buche','eiche','ahorn','buche','ahorn'][k],k*3+saat),M=new T.InstancedMesh(g,m,l.length);l.forEach(([i,x,z],j)=>{const e=.05,sx=(h(x+e,z)-h(x-e,z))/(2*e),sz=(h(x,z+e)-h(x,z-e))/(2*e);nn.set(-sx+(zf(i,5)-.5)*.75,1,-sz+(zf(i,6)-.5)*.75).normalize();q.setFromUnitVectors(Y,nn);O.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(Y,zf(i,7)*6.283));const s=lerp(gr[0],gr[1],zf(i,8))*(k===2||k===4?1.12:1);O.position.set(x,h(x,z)+.004+heben+.016*zf(i,9),z);O.scale.set(s,s,s);O.updateMatrix();M.setMatrixAt(j,O.matrix);c.set(LAUB[Math.floor(zf(i,10)*LAUB.length)]).multiplyScalar(lerp(.62,1.12,zf(i,11)));M.setColorAt(j,c)});M.castShadow=schatten;M.receiveShadow=true;M.computeBoundingSphere();G.add(M)});b.s.add(G);return G}
// Fallende Blätter: n Stück, reine Formel aus t
export function fallLaub(b,{n=16,mitte=[0,1.6,0],r=3,hoehe=4.5,saat=5,h=H}={}){const m=laubMat(),G=new T.Group(),K=[0,1].map(k=>b.viele(Math.ceil(n/2),blattGeo(['buche','ahorn'][k],k+9),m,(j,t)=>{const i=j*2+k,v=.55+.35*zf(i,saat),P=hoehe/v,p=((t+zf(i,saat+1)*P)%P)/P,id=i,a=t*(1.7+zf(id,saat+2))+i;const x=mitte[0]+(zf(id,saat+3)-.5)*2*r+Math.sin(a)*.22,z=mitte[2]+(zf(id,saat+4)-.5)*2*r+Math.cos(a*.8)*.22,y0=h(x,z)+.02;return{p:[x,y0+hoehe*(1-p),z],r:[Math.sin(a)*.9,a*.7,Math.cos(a*1.1)*.8],s:.075+.035*zf(id,8)}},{schatten:true}));
  K.forEach((M,k)=>{const c=new T.Color();for(let j=0;j<M.count;j++)M.setColorAt(j,c.set(LAUB[Math.floor(zf(j*2+k,saat+6)*6)]))});return{setze:t=>K.forEach(M=>M.setze(t))}}
// Steinpilz: Stiel mit Bauch, brauner Hut. schnitt = nur der abgeschnittene Fuß
export const steinpilz=W.requisit((B,o)=>{const s=o.gr;B.dreh([[.020*s,-.02*s],[.026*s,.012*s],[.024*s,.035*s],[.019*s,o.schnitt?.042*s:.075*s],...(o.schnitt?[[0,.0425*s]]:[])],'matt:#d9c7a2',null,null,{glatt:3,seg:18,ton:(x,y)=>.82+.3*Math.min(1,y/(.05*s))});if(o.schnitt)B.dreh([[.0188*s,.0426*s],[0,.0434*s]],'matt:#f7eed8',null,null,{seg:18});
  if(!o.schnitt){B.dreh([[.016*s,.070*s],[.050*s,.066*s],[.060*s,.074*s]],'matt:#d8c680',null,null,{seg:26});B.dreh([[.060*s,.074*s],[.059*s,.088*s],[.046*s,.107*s],[.024*s,.119*s],[0,.122*s]],'seide:#7a4622',null,null,{glatt:4,seg:26,ton:(x,y,z)=>.82+.35*rausch(x*60/s,y*40/s,z*60/s)+(y>.1*s?.12:0)})}},{gr:1,schnitt:false});
const moosGeo=(r,s)=>{const g=new T.SphereGeometry(r,26,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.10*rausch(x*11/r*.3+s,y*3/r,z*3/r)+.10*rausch(x*9/r+s,y*9/r,z*9/r);p.setXYZ(i,x*k,y*k*.42,z*k)}g.computeVertexNormals();return g};
export function moos(b,orte){for(const [x,y,z,r,s] of orte){const B=new W.Bauer(b,s||1);B.geo(moosGeo(r,s||1),'pluesch:#5c6f2c',[x,y,z],[0,(s||1)*1.3,0],{ton:(X,Y,Z)=>.55+.6*clamp(Y/r*2.2+.25)+.22*rausch(X*40,Y*40,Z*40)});b.s.add(B.ende())}}
// Baumstumpf mit Rissen, Jahresringen, Wurzeln. Oberkante = h
export const STUMPF={r:.27,h:.52};
export function stumpf(b,{ohneSchnitt=false}={}){const {r,h}=STUMPF,B=new W.Bauer(b,4),n=64,P=[],N=[],U=[],I=[];const ra=(a,y)=>{const f=clamp(y/h);return r*(1+.55*Math.pow(1-f,3)+.05*Math.sin(a*5+1)+.03*Math.sin(a*11+y*4)+.10*Math.pow(1-f,2)*Math.sin(a*5+.4)+.02*rausch(Math.cos(a)*4,y*6,Math.sin(a)*4))},oben=a=>h+.012*Math.sin(a*2+1)+.010*Math.sin(a*7);
  const g=new T.BufferGeometry();for(let j=0;j<=14;j++)for(let i=0;i<=n;i++){const a=i/n*6.2832,y=lerp(-.06,oben(a),j/14),q=ra(a,Math.max(0,y));P.push(Math.sin(a)*q,y,Math.cos(a)*q);U.push(a*r*1.15,y*1.0)}for(let j=0;j<14;j++)for(let i=0;i<n;i++){const A=j*(n+1)+i,C=A+n+1;I.push(A,A+1,C+1,A,C+1,C)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const nn=g.attributes.normal;for(let j=0;j<=14;j++){const a=j*(n+1),e=a+n,v=V(nn.getX(a)+nn.getX(e),nn.getY(a)+nn.getY(e),nn.getZ(a)+nn.getZ(e)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(e,v.x,v.y,v.z)}
  B.geo(g,'rinde:#8a6f58',null,null,{uv:'eigen',ton:(x,y,z)=>{const m=clamp(rausch(x*5,y*3,z*5+2)*1.4+.25-(y/h)*.5+(z<0?.3:0));return c0('#8a6f58').multiplyScalar(.75+.3*clamp(y/h)).lerp(c0('#6f8a34'),m*.8)}});
  // Schnittfläche mit gemalten Jahresringen
  const t=scheibenTex(),q=[],qn=[],u=[],id=[];q.push(0,h+.004,0);qn.push(0,1,0);u.push(.5,.5);for(let k=1;k<=6;k++)for(let i=0;i<=n;i++){const a=i/n*6.2832,f=k/6,R=ra(a,h)*f*.995;q.push(Math.sin(a)*R,lerp(h+.004,oben(a)+.001,f*f)+.003*rausch(Math.sin(a)*R*20,0,Math.cos(a)*R*20),Math.cos(a)*R);qn.push(0,1,0);u.push(.5+Math.sin(a)*f*.5,.5+Math.cos(a)*f*.5)}for(let i=0;i<n;i++)id.push(0,1+i,2+i);for(let k=0;k<5;k++)for(let i=0;i<n;i++){const A=1+k*(n+1)+i,C=A+n+1;id.push(A,C,C+1,A,C+1,A+1)}
  const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(q,3));g2.setAttribute('uv',new T.Float32BufferAttribute(u,2));g2.setIndex(id);g2.computeVertexNormals();const top=new T.Mesh(g2,new T.MeshStandardMaterial({map:t[0],bumpMap:t[1],bumpScale:1.2,roughness:.86}));top.receiveShadow=true;const G=B.ende();G.add(top);b.s.add(G);return G}
let sT;function scheibenTex(){if(sT)return sT;const mal=(bump)=>{const c=document.createElement('canvas');c.width=c.height=768;const g=c.getContext('2d'),im=g.createImageData(768,768),d=im.data;for(let y=0;y<768;y++)for(let x=0;x<768;x++){const X=(x-392)/384,Y=(y-376)/384,a=Math.atan2(Y,X),r=Math.hypot(X,Y),w=.030*rausch(X*2.2,Y*2.2,1)+.012*Math.sin(a*3+1)+.006*rausch(X*14,Y*14,4),q=(r+w)*21,f=q-Math.floor(q),ri=Math.pow(f,5),ru=Math.max(0,1-Math.abs(Math.sin(a*2.5+1.2*rausch(r*3,a,2)))*(26*r+6)*.9)*(r>.10?1:0),ko=rausch(X*70,Y*70,3)*.5+.5,al=rausch(X*3+5,Y*3,8)*.5+.5,o=(y*768+x)*4;const rand=clamp((r-.86)*8);if(bump){const v=150-34*ri-150*ru+40*ko;d[o]=d[o+1]=d[o+2]=v}else{let k=(1-.34*ri-.62*ru)*(.80+.26*ko)*(.78+.3*al),R=206,G=160,B=108;R=lerp(R,122,rand);G=lerp(G,86,rand);B=lerp(B,58,rand);const mo=clamp((rausch(X*4,Y*4,12)-.25)*2.2)*clamp((r-.35)*2);R=lerp(R,112,mo*.6);G=lerp(G,126,mo*.6);B=lerp(B,60,mo*.6);d[o]=R*k;d[o+1]=G*k;d[o+2]=B*k}d[o+3]=255}g.putImageData(im,0,0);const t=new T.CanvasTexture(c);if(!bump)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};return sT=[mal(0),mal(1)]}
// Umgestürzter, bemooster Stamm + Steine + Farn + Pilze + Bäume. frei(x,z) = Weg bleibt frei
const HERBST=[{art:'ahorn',hoehe:11,saat:3,farbe:'#c8641c'},{art:'linde',hoehe:12,saat:5,farbe:'#d99a26'},{art:'tanne',hoehe:12,saat:2,farbe:'#2f5236'},{art:'eiche',hoehe:12,saat:7,farbe:'#a8552a'},{art:'linde',hoehe:11,saat:4,farbe:'#e0b23c'},{art:'ahorn',hoehe:10,saat:8,farbe:'#b23c1c'}];
export function wald(b,{sonne=0,laubN=2600,laubR=5,laubMitte=[0,0],frei=()=>false,baeume=true,nah=9,fern=true,blick=null,sonnenRichtung=[-.55,.75,-.45],weite=5,mitStumpf=true,nebel=.033,halme=true,saat=1,licht:li={},ziel=[0,.6,0],laubAus=null}={}){
  W.himmelswelt(b,{art:'grau',licht:false,nebel,wolken:0});b.licht({sonne:V(...sonnenRichtung).multiplyScalar(14).toArray(),farbe:'#fff0d2',staerke:3,umgebung:.9,weite,ziel,weich:5,kante:.3,...li});b.sonne.shadow.camera.far=60;
  const G=new T.Group();b.s.add(G);
  W.gelaende(b,{weite:60,n:130,h:H,naht:2.3,stoff:'waldboden',eltern:G,ton:(x,z,y)=>{const m=clamp(rausch(x*.45,z*.45,5)*1.6-.15),k=.9+.35*rausch(x*.9,z*.9,2),f=c0('#ffe0b8').multiplyScalar(k*1.25);return f.lerp(c0('#93b04a'),m*.75)}});
  if(mitStumpf)stumpf(b);
  if(baeume){const O=[];let k=0;for(let i=0;i<900&&O.length<(fern?150:46);i++){const a=zf(i,saat+20)*6.283,d=lerp(4.2,fern?46:18,Math.pow(zf(i,saat+21),1.25)),x=Math.cos(a)*d,z=Math.sin(a)*d;if(frei(x,z)||(blick&&d<7&&(x*blick[0]+z*blick[1])<0&&d<6))continue;if(O.some(o=>Math.hypot(o.pos[0]-x,o.pos[2]-z)<(d<12?2.3:1.7)))continue;O.push({pos:[x,H(x,z)-.06,z],s:lerp(.85,1.25,zf(i,22)),rot:zf(i,23)*6.28});k++}W.baeume(b,HERBST,O,{eltern:G,nah})}
  // Liegender Stamm hinten rechts, Steine, Farn, Büsche
  const S=(fn,l,o)=>W.streue(b,fn,l,{eltern:G,...o}),setz=(n,s,r0,r1,min=0)=>{const L=[];for(let i=0;L.length<n&&i<n*12;i++){const a=zf(i,s)*6.283,d=lerp(r0,r1,Math.pow(zf(i,s+1),.8)),x=Math.cos(a)*d,z=Math.sin(a)*d;if(frei(x,z))continue;L.push({pos:[x,H(x,z)-.01,z],rot:zf(i,s+2)*6.28,s:lerp(.7,1.25,zf(i,s+3))})}return L};
  W.baumstammLiegend(b,{l:3.4,r:.24,pos:[2.6,H(2.6,-2.9)-.05,-2.9],rot:.5,eltern:G});W.baumstammLiegend(b,{l:2.6,r:.15,pos:[-3.6,H(-3.6,-3.4)-.03,-3.4],rot:-.8,eltern:G});
  S(B=>W.farn(B,{r:.55,n:13,farbe:'#8a8f35'}),setz(16,40,1.5,9));S(B=>W.farn(B,{r:.5,n:11,farbe:'#b3762a'}),setz(12,44,1.7,9));
  S(B=>W.felsen(B,{n:1,r:.16,moos:true,farbe:'#9a958c'}),setz(12,48,1.2,8));
  S(B=>W.busch(B,{hoehe:1.1,farbe:'#b5702a',dicht:46}),setz(12,52,6,20),{schatten:false});
  S(B=>steinpilz(B,{gr:1.0}),setz(7,56,1.0,4));S(B=>W.pilz(B,{n:3,farbe:'#b9702c',punkte:false}),setz(9,60,.8,5));S(B=>W.pilz(B,{n:2,farbe:'#c4261d',punkte:true}),setz(3,64,2.6,6));
  // Zweige und Eicheln
  S(B=>{B.rohr([[-.22,.012,0],[-.05,.02,.03],[.12,.014,-.01],[.26,.022,.04]],u=>.009-.005*u,'rinde:#7b6350',{seg:9,rund:6});B.rohr([[.02,.018,.01],[.09,.03,.09],[.12,.022,.15]],u=>.005-.003*u,'rinde:#7b6350',{seg:5,rund:5})},setz(34,68,.6,6));
  if(halme)W.gras(b,{weite:9,hoehe:.17,gelaende:H,anzahl:900,farbe:['#5a5a22','#b99a4a'],eltern:G,aus:(x,z)=>Math.hypot(x,z)<.5||rausch(x*.7,z*.7,9)<.05});
  // Moospolster am Stumpf
  const s=STUMPF;if(mitStumpf)moos(b,[[.30,H(.3,.1)+.03,.12,.13,2],[-.36,H(-.36,-.12)+.02,-.12,.16,3],[.12,H(.12,-.36)+.02,-.36,.15,5],[-.13,.19,.29,.07,7],[.47,H(.47,.02),.02,.10,8]]);
  laub(b,{n:laubN,r:laubR,mitte:laubMitte,saat:saat+30,aus:(x,z)=>mitStumpf&&Math.hypot(x,z)<s.r*1.25||!!laubAus?.(x,z)});
  // ein paar Blätter auf dem Stumpf
  if(mitStumpf)laub(b,{n:9,r:s.r*.82,saat:77,h:()=>s.h+.004,gr:[.05,.07],aus:(x,z)=>Math.hypot(x-.03,z)<.19});
  if(W.vorlauf)W.vorlauf(b.r,G);
  b.nebel({farbe:'#c9c8bf',dichte:.018,hoehe:.35,schwaden:9,weite:7});
  const fog=b.s.fog,f0=c0('#a9aca4').convertSRGBToLinear?fog.color.clone().lerp(fog.color.clone().multiply(c0('#f6ecd8')),1):fog.color.clone(),f1=c0('#e9d7b0'),d0=b._bild.dunst;
  const L=s=>{s=clamp(s);b.sonne.intensity=lerp(.62,5.2,s);b.sonne.color.set('#cfdbe6').lerp(c0('#ffe2ac'),s);b.s.environmentIntensity=lerp(.95,.85,s);fog.color.copy(f0).lerp(f1,s*.55);b.dunst('#'+c0('#c3c3ba').lerp(c0('#f0dcae'),s).getHexString(),{dichte:lerp(.016,.012,s),hoehe:.5,abfall:.9,sonne:lerp(.2,1.1,s)});return s};L(sonne);
  const d00=fog.density;L.dichte=s=>{fog.density=d00*lerp(1,.62,s)};L.nebel=(d)=>{fog.density=d};return{G,H,licht:L,stumpf:V(0,H(0,0)+s.h,0)}}
