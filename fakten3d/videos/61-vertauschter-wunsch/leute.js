// Figuren des Films: Oma, Milo, Preisrichter Pfeffer, Forscherin, zwei Kunden. Dazu Schürzen, Ausdrücke, Gesichtsglut
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,KNOCHEN,registriereGesicht} from 'mensch';
import {registriereAusdruck} from 'mimik';
import {STILE} from '/engine/haare.js';
import {shirtMarke} from '../../engine/marke.js';
import {marmeladeMat} from './dinge.js';
export {Mensch};
const PI=Math.PI,{sin,cos,abs,exp}=Math,KI=n=>KNOCHEN.findIndex(k=>k.name===n);
export const ROT='#c01f35',GELB='#f3bd2c',LILA='#5d2a5c';
// ---------- Gesichter
registriereGesicht('Oma61',{'eyes/eye-scale':.04,'head/head-oval':.62,'head/head-rectangular':.10,'nose/nose-scale-vert':.10,'nose/nose-scale-horiz':-.22,'nose/nose-greek':.22,'nose/nose-point':.18,'mouth/mouth-scale-horiz':.34,'mouth/mouth-angles':.42,'mouth/mouth-laugh-lines':.12,'mouth/mouth-dimples':.20,'cheek/cheek-bones':.72,'cheek/cheek-volume':-.20,'chin/chin-width':-.20,'chin/chin-prominent':.14,'eyebrows/eyebrows-angle':.30});
registriereGesicht('Milo61',{'eyes/eye-scale':.34,'head/head-round':.55,'nose/nose-point':.30,'nose/nose-scale-vert':-.18,'nose/nose-curve':.25,'mouth/mouth-scale-horiz':.16,'mouth/mouth-angles':.35,'mouth/mouth-dimples':.40,'cheek/cheek-volume':.24,'chin/chin-width':-.16,'ears/ear-wing':.62,'eyebrows/eyebrows-angle':.24,'forehead/forehead-scale-vert':-.10});
registriereGesicht('Pfeffer61',{'eyes/eye-scale':.04,'head/head-round':.55,'head/head-scale-horiz':.14,'nose/nose-scale-horiz':.18,'nose/nose-volume':.22,'mouth/mouth-scale-horiz':.18,'mouth/mouth-upperlip-volume':.12,'mouth/mouth-lowerlip-volume':.16,'mouth/mouth-angles':.24,'cheek/cheek-volume':.46,'chin/chin-width':.10,'eyebrows/eyebrows-angle':.10});
registriereGesicht('Forsch61',{'eyes/eye-scale':.12,'head/head-oval':.40,'head/head-invertedtriangular':.15,'nose/nose-scale-horiz':-.12,'mouth/mouth-angles':.24,'mouth/mouth-scale-horiz':.08,'mouth/mouth-lowerlip-volume':.18,'cheek/cheek-bones':.44,'chin/chin-width':-.24});
registriereGesicht('Mann61',{'eyes/eye-scale':.05,'head/head-square':.30,'head/head-oval':.22,'nose/nose-scale-vert':.10,'nose/nose-volume':.18,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.24,'cheek/cheek-volume':.20,'chin/chin-width':.14});
registriereGesicht('Frau61',{'eyes/eye-scale':.14,'head/head-round':.38,'nose/nose-point':.20,'mouth/mouth-scale-horiz':.20,'mouth/mouth-angles':.26,'mouth/mouth-lowerlip-volume':.20,'cheek/cheek-volume':.28,'chin/chin-width':-.14});
// Omas Zopf: wie flechtzopf, aber länger und mit Abstand vor Schulter und Schürze
if(!STILE.zopf61){const F=STILE.flechtzopf;STILE.zopf61={...F,extra(K,m,H,l,o){const alt=H.feld;F.extra(K,m,H,l,o)}}}
// Baumwollstoff: feine Bindung, matt
export function webStoff(farbe){const tx=malTex('web61',256,256,(c,w,h)=>{c.fillStyle='#f4f4f4';c.fillRect(0,0,w,h);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const o=(x+y)%2,z=zufall(x*64+y,3)*.10;c.fillStyle=o?`rgba(0,0,0,${.05+z})`:`rgba(255,255,255,${.25+z})`;c.fillRect(x*4,y*4,4,4)}}).clone();tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(4,4);tx.anisotropy=8;tx.needsUpdate=true;const m=new T.MeshPhysicalMaterial({map:tx,bumpMap:tx,bumpScale:.35,color:farbe,roughness:.93,sheen:.25,sheenRoughness:.7,sheenColor:new T.Color(farbe).lerp(new T.Color('#fff'),.5),side:T.DoubleSide});return m}
// Flaches Stoffband entlang der Punkte Q: breit = halbe Breite, dick = halbe Dicke, aussen(p) = Richtung der Außenseite
export function band(Q,breit,dick,aussen,seg=36){const c=new T.CatmullRomCurve3(Q),P=[],U=[],I=[],K=8;for(let i=0;i<=seg;i++){const u=i/seg,p=c.getPointAt(u),t=c.getTangentAt(u),n=aussen(p).normalize();n.addScaledVector(t,-n.dot(t)).normalize();const s=t.clone().cross(n);for(let k=0;k<=K;k++){const a=k/K*2*PI,q=p.clone().addScaledVector(s,cos(a)*breit).addScaledVector(n,sin(a)*dick);P.push(q.x,q.y,q.z);U.push(k/K,u*4)}}for(let i=0;i<seg;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k;I.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// ---------- Schürze mit Latz: legt sich vor die Kleidung, Rock folgt den Oberschenkeln. gross = zu weit für das Kind
export function schuerze(b,m,{farbe=GELB,lang=.56,oben=1.30,weit=1,latz=.143,gross=0,taschen=true}={}){const f=m.ur[KI('oa_l')][1]/1.44,nx=30,ny=56,Y0=lang*f,Y1=oben*f,P=[],U=[],I=[],SI=[],SW=[],pk=[],hy=m.ur[KI('huefte')][1];
  for(const n in m.teile){if(/schuh|sohle|stiefel|sneaker|gesicht|haar|hand|zaehne|zunge|brau|wimp/.test(n))continue;const g=m.teile[n].geometry,p=g.attributes.position;if(!g.attributes.skinIndex)continue;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>-.10*f&&abs(x)<.26*f&&y>Y0-.05&&y<Y1+.05)pk.push([x,y,z])}}
  const T0=1.045,br=y=>{const h=y/f;return(h>T0?lerp(.215*weit,latz,stufe(T0,T0+.075,h)):lerp(.235*weit,.215*weit,stufe(lang,T0,h)))*f};
  const Z=[],n=nx+1,R=.0009*f*f;for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny);for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*br(y);let z=-.12*f;for(const q of pk){const dx=q[0]-x,dy=q[1]-y;if(dx*dx+dy*dy<R&&q[2]>z)z=q[2]}Z.push(z)}}
  for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny)/f;if(y<.99){let mx=-1;for(let i=4;i<=nx-4;i++)mx=Math.max(mx,Z[j*n+i]);const w=stufe(.99,.90,y),u=(.99-y)/(.99-lang);for(let i=0;i<=nx;i++){const q=abs(i/nx*2-1);Z[j*n+i]=Math.max(Z[j*n+i],lerp(Z[j*n+i],mx+(.010+.014*u)*f-.085*f*q**3+(.004+.011*u)*f*sin(i*1.05+.6),w))}}}
  for(let r=0;r<7;r++){const Q=Z.slice();for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=(a,c)=>Q[clamp(c,0,ny)*n+clamp(a,0,nx)];Z[j*n+i]=Math.max(Q[j*n+i]-.0012,(k(i-1,j)+k(i+1,j)+k(i,j-1)+k(i,j+1)+k(i,j)*2)/6)}}
  const K=['huefte','bauch','bauch2','brust1','brust'].map(KI),yk=K.map(k=>m.ur[k][1]),ol=KI('os_l'),or=KI('os_r');
  for(const o of [.0095,.0065])for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny);for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*br(y);P.push(x,y,Z[j*n+i]+o+gross*.012*sin(j*.55+i*.35)*stufe(1.2,.9,y/f));U.push(x*3.1,y*3.1);let a=0;while(a<4&&y>yk[a+1])a++;const e=a<4?clamp((y-yk[a])/(yk[a+1]-yk[a])):0;if(y<yk[0]){const w=.86*stufe(0,.16*f,yk[0]-y),l=stufe(-.055*f,.055*f,x);SI.push(K[0],ol,or,0);SW.push(1-w,w*l,w*(1-l),0)}else{SI.push(K[a],K[Math.min(4,a+1)],0,0);SW.push(1-e,e,0,0)}}}
  const N=(ny+1)*n;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*n+i;I.push(a,a+1,a+n+1,a,a+n+1,a+n,a+N,a+N+n+1,a+N+1,a+N,a+N+n,a+N+n+1)}
  // Bund: Ring um die Taille, dazu Nackenband
  const ring=[];const yb=T0*f*.985,NB=56;const vb=P.length/3;for(let q=0;q<2;q++)for(let i=0;i<=NB;i++){const a=i/NB*2*PI,dx=sin(a),dz=cos(a);let r=.09*f;for(const nn in m.teile){if(/schuh|stiefel|sneaker|gesicht|haar/.test(nn))continue;const p=(m.teile[nn].geometry.attributes.position);if(!ring[nn]){ring[nn]=[];for(let v=0;v<p.count;v++)if(abs(p.getY(v)-yb)<.02&&abs(p.getX(v))<.24*f)ring[nn].push([p.getX(v),p.getZ(v)])}for(const [x,z] of ring[nn]){const l=x*dx+z*dz;if(l>r&&abs(x*dz-z*dx)<.02*f)r=l}}const vorn=stufe(-.2,.35,dz);r+=.007+.004*vorn;P.push(dx*r,yb+(q?.016:-.016)*f,dz*r);U.push(a*.4,q*.1);let a0=0;while(a0<4&&yb>yk[a0+1])a0++;SI.push(K[a0],0,0,0);SW.push(1,0,0,0)}
  for(let i=0;i<NB;i++){const a=vb+i;I.push(a,a+1,a+NB+2,a,a+NB+2,a+NB+1)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));ge.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));ge.setIndex(I);ge.computeVertexNormals();
  const ma=webStoff(farbe);const s=m.netzTeil('schuerze',ge,ma);m.teile.schuerze=s;
  // Nackenband: vom Latz über das Schlüsselbein hinter den Hals, starr an der Brust
  const br4=m.ur[KI('brust')],hal=m.ur[KI('hals')],zt=Z[ny*n+3]+.012;const sb=webStoff(farbe);
  for(const x of [-1,1]){const Q=[[x*(latz-.014)*f,Y1-.012*f,zt-.004],[x*.092*f,Y1+.055*f,Z[ny*n+6]-.002*f],[x*.082*f,hal[1]+.018*f,.062*f],[x*.069*f,hal[1]+.040*f,.004*f],[x*.045*f,hal[1]+.018*f,-.046*f],[0,hal[1]+.004*f,-.056*f]].map(p=>V(p[0]-br4[0],p[1]-br4[1],p[2]-br4[2]));const g=band(Q,.0115*f,.0016,p=>V(p.x,(p.y+br4[1]-hal[1])*.9+.02,p.z+br4[2]+.02));const q=new T.Mesh(g,sb);q.castShadow=q.receiveShadow=true;m.k.brust.add(q)}
  // Tasche
  return s}
// Schürze im Sitzen: der Rockteil fällt weg, dafür liegt je Bild ein zusammenhängendes Tuch über beiden Oberschenkeln. Rückgabe: tick() nach der Pose
export function schossTuch(b,m){const s=m.teile.schuerze,g=s.geometry,p=g.attributes.position,hy=m.ur[KI('huefte')][1],f=m.ur[KI('oa_l')][1]/1.44,ix=g.index.array,J=[];for(let i=0;i<ix.length;i+=3)if(Math.max(p.getY(ix[i]),p.getY(ix[i+1]),p.getY(ix[i+2]))>hy+.055*f)J.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(J);
  const NU=56,NV=30,P=new Float32Array((NU+1)*(NV+1)*3),U=[],I=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)U.push(i/NU*1.6,j/NV*1.1);for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;I.push(a,a+NU+1,a+1,a+1,a+NU+1,a+NU+2)}const q=new T.BufferGeometry(),at=new T.BufferAttribute(P,3);q.setAttribute('position',at);q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);const n=new T.Mesh(q,webStoff(GELB));n.castShadow=n.receiveShadow=true;n.frustumCulled=false;b.add(n);
  const w=k=>m.k[k].getWorldPosition(V());return()=>{m.updateMatrixWorld(true);const hl=w('os_l'),hr=w('os_r'),kl=w('us_l'),kr=w('us_r'),F=kl.clone().add(kr).sub(hl).sub(hr).normalize(),X=hl.clone().sub(hr);X.addScaledVector(F,-X.dot(F)).normalize();const Y=F.clone().cross(X),L=hl.distanceTo(kl);
    for(let j=0;j<=NV;j++){const v=j/NV;for(let i=0;i<=NU;i++){const u=i/NU*2-1,a=abs(u),e=lerp(.02,.86-.20*a**4,v),r=lerp(.104,.088,e)*f+.010,cl=hl.clone().lerp(kl,e),cr=hr.clone().lerp(kr,e);let c;
      if(a<.36){const y=u/.36*.5+.5;c=cr.clone().lerp(cl,y).addScaledVector(Y,r-.004*sin(PI*y))}
      else{const sg=u<0?-1:1,w0=(a-.36)/.64*PI*.80,hg=Math.max(0,w0-PI*.42),w1=Math.min(w0,PI*.42);c=(u<0?cr:cl).clone().addScaledVector(X,sg*(sin(w1)*r+hg*.018+.010*hg*sin(v*13+sg)))
        .addScaledVector(Y,cos(w1)*r-hg*r*1.05)}
      c.addScaledVector(Y,.075*(1-stufe(0,.22,v))*(1-.7*a)-.010*stufe(.93,1,v)+.0022*sin(u*17+v*5)).addScaledVector(F,.006*sin(u*9)*v);const k=(j*(NU+1)+i)*3;P[k]=c.x;P[k+1]=c.y;P[k+2]=c.z}}at.needsUpdate=true;q.computeVertexNormals()}}
// Marmeladenklecks auf der Schürze: liegt auf dem Stoff, läuft in einer Nase nach unten
export function kleckse(b,m){const s=m.teile.schuerze,p=s.geometry.attributes.position,f=m.ur[KI('oa_l')][1]/1.44,z=(x,y)=>{let d=9,q=0;for(let i=0;i<p.count/2;i++){const e=(p.getX(i)-x)**2+(p.getY(i)-y)**2;if(e<d&&p.getZ(i)>0){d=e;q=p.getZ(i)}}return q};const kn='bauch2',u=m.ur[KI(kn)],mm=marmeladeMat('gold');for(const [x,y,rx,ry,tz] of [[.020,1.120,.040,.026,.006],[-.006,1.104,.024,.020,.005],[.040,1.088,.0125,.036,.0045],[-.062,1.150,.010,.007,.003],[.078,1.142,.006,.008,.0025]]){const q=new T.Mesh(new T.SphereGeometry(1,24,16),mm);q.scale.set(rx*f*1.25,ry*f*1.25,tz);q.position.set(x*f*1.2-u[0],y*f-u[1],z(x*f*1.2,y*f)-u[2]+.001);q.rotation.x=-.05;q.castShadow=false;q.receiveShadow=true;m.k[kn].add(q)}}
// Gestickter Kanalname auf dem Latz (vor dem Einfügen in die Szene, in Ruhehaltung)
export const stick=(m,breite=.262,mehr=0)=>{const [x,y]=m.ur[KI('oa_l')],f=y/1.44;shirtMarke(m,m.teile.schuerze,'die-psyche',{breite,stil:'gestickt',farbe:'#6b1420',hoch:(1.20+mehr)*f-(y-.105*x/.19)});return m};
// ---------- Glut im Gesicht (Luft anhalten): w 0..1
export function mitGlut(m){const h=m.hautMat,U={value:0},alt=h.onBeforeCompile;h.onBeforeCompile=(s,r)=>{alt.call(h,s,r);s.uniforms.uGlut61=U;s.fragmentShader=s.fragmentShader.replace('uniform vec2 uHaarS;','uniform vec2 uHaarS;uniform float uGlut61;').replace('diffuseColor.rgb=c0;',`float gk=smoothstep(5.75,6.35,vRuhe.y);c0*=mix(vec3(1.),vec3(.98,.50,.56),max(0.,uGlut61)*gk*(.75+.25*smoothstep(7.75,7.2,vRuhe.y)));diffuseColor.rgb=c0;`)};h.customProgramCacheKey=()=>'glut61'+alt.toString().length;h.needsUpdate=true;m._glut=U;return m}
export const glut=(m,w)=>{if(!m._glut)mitGlut(m);m._glut.value=w};
// Innere Stofflage nimmt dort, wo sie nie zu sehen sein darf, die Farbe der äußeren an
export function tarn(m,re,wo,farbe){const f=new T.Color(farbe);m.traverse(o=>{if(!o.isSkinnedMesh||!re.test(o.name))return;const vor=o.material,mt=o.material=vor.clone();mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.vertexShader='varying vec3 vTa61;\n'+q.vertexShader.replace(/void main\(\)\s*\{/,'void main(){vTa61=position;');q.fragmentShader='varying vec3 vTa61;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float x=vTa61.x,y=vTa61.y,z=vTa61.z;if(${wo})diffuseColor.rgb=vec3(${f.r.toFixed(4)},${f.g.toFixed(4)},${f.b.toFixed(4)});}`)};mt.customProgramCacheKey=()=>'ta61'+wo+farbe+(vor.customProgramCacheKey?.call(vor)??'')});return m}
// ---------- Besetzung
const TT=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
export const oma=(b,o={})=>{const {zeichen=true,druckHoch=0,...r}=o,m=new Mensch({gesicht:'Oma61',frau:true,alter:66,groesse:1.75,gewicht:.26,muskel:.45,haut:'#dcb096',haar:'zopf61',haarfarbe:'#f2f0ec',graue:1,brauenfarbe:'#c9c4bb',auge:'#6f8596',lippenfarbe:'#b9605a',gummi:ROT,brille:{form:'horn',farbe:'#0fa9ad'},teile:[TT('sneaker','#f4f2ec'),TT('stoffhose','#24365c',{gewebe:'baumwolle'}),TT('hemd',ROT,{gewebe:'hemdstoff',muster:'punkte',farbe2:'#fff6ee',rein:true})],...r});schuerze(b,m,{farbe:GELB,lang:.60});if(zeichen)stick(m,.262,druckHoch);mitGlut(m);b.add(m);return m};
export const milo=(b,o={})=>{const {klecks=true,...oo}=o;o=oo;const m=new Mensch({gesicht:'Milo61',alter:9,groesse:1.32,gewicht:.45,haut:'#e4b9a0',haar:'strubbel',haarfarbe:'#b98f58',brauenfarbe:'#8d6a3e',auge:'#6d8398',teile:[TT('schnuerstiefel','#6a4527'),TT('shorts','#6b4a30'),TT('hemdkurz','#6fb4de',{gewebe:'hemdstoff'})],...o});schuerze(b,m,{farbe:'#f6f2e8',lang:.40,weit:1.13,latz:.140,gross:1,oben:1.28});b.add(m);if(klecks)kleckse(b,m);return m};
export const pfeffer=(b,o={})=>{const m=new Mensch({gesicht:'Pfeffer61',alter:50,groesse:1.80,gewicht:.80,bauch:.55,muskel:.4,haut:'tiefbraun',haar:'kraus',haarfarbe:'#1c1614',graue:.22,brauenfarbe:'#1a1412',auge:'#5a3418',bart:'kinn',bartfarbe:'#2a2320',teile:[TT('halbschuh','#2a1a16'),TT('stoffhose',LILA,{gewebe:'tuch'}),TT('hemdzu','#f6f4ee',{rein:true}),TT('fliege',{farbe:'#1d5238',gewebe:'baumwolle',muster:'punkte',farbe2:'#ffffff'}),TT('sakko',LILA,{gewebe:'tuch'})],...o});tarn(m,/^hemdzu/,'y<1.00','#4a2049');b.add(m);return m};
export const forscherin=(b,o={})=>{const m=new Mensch({gesicht:'Forsch61',frau:true,alter:31,groesse:1.68,gewicht:.36,haut:'#d9ab8a',haar:'pixie',haarfarbe:'#17130f',brauenfarbe:'#1b1512',auge:'#3b2716',lippenfarbe:'#b0594f',teile:[TT('halbschuh','#2b2b30'),TT('stoffhose','#2c323c'),TT('hemdzu','#d7d9dc',{gewebe:'hemdstoff',rein:true})],...o});schuerze(b,m,{farbe:'#0f6e78',lang:.62});b.add(m);return m};
export const mann=(b,o={})=>{const m=new Mensch({gesicht:'Mann61',alter:42,groesse:1.79,gewicht:.58,haut:'mittel',haar:'kurz',haarfarbe:'#4a2f1c',auge:'#4e3a22',bart:'kurz',bartfarbe:'#4a2f1c',teile:[TT('sneaker','#d9d5cc'),TT('jeans','#3a5272'),TT('pullover','#b52b2b',{gewebe:'strick'})],...o});b.add(m);return m};
export const frau=(b,o={})=>{const m=new Mensch({gesicht:'Frau61',frau:true,alter:46,groesse:1.66,gewicht:.52,haut:'rosig',haar:'schulter',haarfarbe:'#8a4a26',auge:'#5c6e4a',lippenfarbe:'#b8584f',teile:[TT('halbschuh','#4a3428'),TT('stoffhose','#4a4038'),TT('rolli','#efe4cf'),TT('mantel','#3f7a4a',{gewebe:'wolle'})],...o});b.add(m);return m};
// ---------- Ausdrücke
const R=(n,r,o={})=>registriereAusdruck(n+'61',{r,rot:.08,blinz:.6,unruhe:.25,...o});
R('schalk',{mouthSmile:.70,mouthSmileLeft:.22,cheekSquint:.45,eyeSquint:.26,browOuterUpLeft:.42,browInnerUp:.10,mouthPress:.10},{rot:.12});
R('unschuld',{browInnerUp:.80,browOuterUp:.70,mouthPucker:.45,eyeWide:.12,mouthPress:.12},{rot:.10,blinz:1});
R('pst',{mouthPucker:.62,browOuterUp:.35,browInnerUp:.15,eyeSquint:.20,cheekSquint:.25,mouthSmile:.15},{rot:.1});
R('strahl',{mouthSmile:.95,jawOpen:.20,cheekSquint:.50,eyeSquint:.20,browInnerUp:.30,browOuterUp:.42,mouthUpperUp:.30},{rot:.2});
R('froh',{mouthSmile:.60,browOuterUp:.22,browInnerUp:.14,cheekSquint:.32,eyeSquint:.12,mouthUpperUp:.10},{rot:.12});
R('schreck',{browInnerUp:.75,browOuterUp:.65,eyeWide:.50,mouthStretch:.40,mouthPress:.10,jawOpen:.08},{rot:-.02,blinz:.2});
R('blass',{browInnerUp:.70,browOuterUp:.25,eyeWide:.28,mouthPress:.38,mouthStretch:.22},{rot:0,blinz:.5});
R('backen',{cheekPuff:1.10,mouthPucker:.35,mouthPress:.60,browInnerUp:.55,browOuterUp:.75,eyeWide:.38},{rot:.6,blinz:.15});
R('stutzt',{browOuterUpRight:1.0,browInnerUp:.15,browDownLeft:.42,mouthPress:.32,mouthLeft:.22,eyeWideRight:.20},{rot:0,blinz:.3,unruhe:.05});
R('streng',{browDown:.45,browOuterUp:.30,eyeWide:.28,mouthPress:.10,noseSneer:.15},{rot:.05,blinz:.3});
R('empoert',{browDown:.58,eyeWide:.32,noseSneer:.35,mouthFrown:.42,jawOpen:.10,mouthStretch:.18},{rot:.1,blinz:.3});
R('selig',{eyeBlink:.98,mouthSmile:.75,browInnerUp:.42,browOuterUp:.35,cheekSquint:.40,mouthPress:.10},{rot:.2,blinz:0});
R('wichtig',{browOuterUp:.50,browInnerUp:.12,mouthPress:.22,mouthSmile:.20,eyeSquint:.14,mouthShrugLower:.12},{rot:.05});
R('traurig',{browInnerUp:.90,mouthFrown:.42,mouthPress:.22,mouthShrugLower:.32,eyeSquint:.08},{rot:.12,blinz:.7});
R('broeckel',{browInnerUp:.55,mouthSmile:.22,mouthStretch:.10,eyeSquint:.05},{rot:.1,blinz:.6});
R('reue',{browInnerUp:.85,mouthPress:.30,mouthStretch:.28,eyeSquint:.10,mouthFrown:.12},{rot:.1,blinz:.6});
R('lacht',{mouthSmile:1.0,jawOpen:.42,cheekSquint:.65,eyeSquint:.38,browInnerUp:.25,browOuterUp:.35,mouthUpperUp:.42},{rot:.25,blinz:.4});
R('baff',{browInnerUp:.70,browOuterUp:.95,eyeWide:.55,jawOpen:.32,mouthFunnel:.10},{rot:.05,blinz:.3});
R('erwischt',{browInnerUp:.75,browOuterUp:.60,eyeWide:.50,mouthStretch:.55,mouthSmile:.15,jawOpen:.04},{rot:.25,blinz:.2});
R('pruef',{browInnerUp:.25,browOuterUpRight:.45,eyeSquintLeft:.40,mouthPress:.25,mouthPucker:.12},{rot:.05,blinz:.5});
R('puh',{mouthFunnel:.55,mouthPucker:.45,jawOpen:.16,browInnerUp:.65,eyeBlink:.45,cheekPuff:.25},{rot:.4,blinz:.3});
R('nase',{browInnerUp:.80,browOuterUp:.35,eyeBlink:.62,noseSneer:.60,jawOpen:.40,mouthUpperUp:.45},{rot:.2,blinz:0,unruhe:.05});
R('voll',{cheekPuff:.55,mouthSmile:.45,mouthPress:.30,browInnerUp:.25,cheekSquint:.35,eyeSquint:.25},{rot:.18,blinz:.6});
// Nieser: kribbeln (Mund zu), Augen zugekniffen, danach schniefen. Ohne Blinzeln, damit die Augen zu bleiben
R('kribbel',{browInnerUp:.55,browDown:.25,browOuterUp:.30,noseSneer:.45,eyeSquint:.35,cheekSquint:.25,mouthPress:.35,mouthShrugLower:.25,mouthPucker:.15},{rot:.15,blinz:0,unruhe:.05});
R('kniff',{eyeBlink:1,eyeSquint:.60,browDown:1.0,browInnerUp:.35,cheekSquint:1,noseSneer:1,jawOpen:.46,mouthUpperUp:.55,mouthStretch:.25},{rot:.35,blinz:0,unruhe:0});
R('schnief',{eyeBlink:.97,eyeSquint:.40,browDown:.35,browInnerUp:.75,cheekSquint:.55,noseSneer:.55,mouthPress:.25},{rot:.35,blinz:0,unruhe:0});
// Umarmung: Augen zu, wehmütiges Lächeln
R('geborgen',{eyeBlink:.98,browInnerUp:.85,mouthSmile:.72,mouthPress:.15,cheekSquint:.30},{rot:.2,blinz:0,unruhe:0});
R('offen',{browInnerUp:.80,browOuterUp:.75,eyeWide:.45,jawOpen:.26,mouthFunnel:.08},{rot:.05,blinz:0,unruhe:.05});R('stutzfest',{browOuterUpRight:1.0,browInnerUp:.25,browDownLeft:.42,mouthPress:.32,mouthLeft:.18,eyeWide:.22},{rot:0,blinz:0,unruhe:.05});
export const mf=(m,t,l,o={kopf:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,...r],i)=>[i?a+v:0,...r]),o);
