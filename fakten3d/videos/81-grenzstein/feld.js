// Der feste Ort: Feldrand am Wald. Grenze x=0 (läuft in z), Belgien x<0 (Acker), Frankreich x>0 (Weide)
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {melde} from '../../engine/welt/kern.js';import {steinGeo} from '../../engine/welt/natur.js';
import {grenzstein} from './stein.js';import {huette} from './huette.js';
const {sin,cos,abs,PI,exp}=Math;
export const XN=2.3,XA=0,HUETTE=[-2.85,0,-7.0,.12],WEG=[3.4,5.3],REIHE=[6.8,13.6,20.4,27.2,-6.8,-13.6,-20.4],KUH=[7.2,-1.8],MATSCH=[4.55,0];
export const imMatsch=(x,z,k=1)=>((x-MATSCH[0])/(1.68*k))**2+((z-MATSCH[1])/(.82*k))**2<1;
// ---------- wandernde Wolkenschatten: Faktor auf das Sonnenlicht, für alle Stoffe des Films gleich
const uWo={x:0,y:0};export const wolkenStand=(t,k)=>{uWo.x=t;uWo.y=k};
if(!T.ShaderChunk._w81){T.ShaderChunk.lights_pars_begin='uniform vec2 uWo81;\nfloat w81h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}\nfloat w81n(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(w81h(i),w81h(i+vec2(1,0)),f.x),mix(w81h(i+vec2(0,1)),w81h(i+1.),f.x),f.y);}\n'+T.ShaderChunk.lights_pars_begin;
  T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );
  if(uWo81.y>0.){vec3 wq=(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz;vec2 wp=(wq.xz+wq.y*vec2(.35,-.2))*.085+vec2(uWo81.x*.055+3.1,uWo81.x*.02+7.4);float wn=w81n(wp)*.65+w81n(wp*2.3)*.35;directLight.color*=1.-uWo81.y*smoothstep(.50,.66,wn);}`);
  for(const k of ['standard','physical'])T.ShaderLib[k].uniforms.uWo81={value:uWo};
  Object.defineProperty(T.ShaderChunk,'_w81',{value:1,enumerable:false})}
// ---------- Höhe
export const H=(x,z)=>{const d=Math.max(0,abs(x)-30,abs(z)-26);return -.012+d*d*.0016*(1+.5*sin(x*.05+1)+.4*sin(z*.07))+(z<-8?Math.min(1,(-8-z)*.12)*.35*(1+rausch(x*.18,z*.18,3)):0)};
const col=f=>new T.Color(f);
const klC=new Map();
// Furche + Wülste + Grube. setze(xs) = Stein steht bei xs
export function furche(b,E){const n=90,m=16,g=new T.BufferGeometry(),P=new Float32Array((n+1)*(m+1)*3),C=new Float32Array((n+1)*(m+1)*3),I=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=i*(m+1)+j,D=A+m+1;I.push(A,A+1,D+1,A,D+1,D)}
  const U=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)U.push(i/n*2,j/m*.6);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
  const mt=b.stoff('erde',{meter:.55,farbe:'#8a6a4c',rau:1});mt.vertexColors=true;const M=b.netz(g,mt,null,null,E);M.frustumCulled=false;
  // Klumpen auf den Wülsten und vor dem Stein
  const N=260,sg=steinGeo(4,3),K=new T.InstancedMesh(sg,b.stoff('erde',{meter:.3,farbe:'#8d6c4e',rau:1}),N),V0=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=V(),p=V();K.castShadow=K.receiveShadow=true;K.frustumCulled=false;E.add(K);
  const setze=(xs)=>{const x0=-.26,x1=Math.max(x0+.02,xs-.16);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),kopf=stufe(x0,x0+.16,x),en=kopf;for(let j=0;j<=m;j++){const v=j/m*2-1,a=abs(v),z=v*.33*(1+.10*rausch(x*3,v*2,1)),w=exp(-(((a-.80)/.13)**2)),r=rausch(x*9,v*4,5),y=(i<2?-.03:.010)+en*(w*(.060+.035*r)+(a<.62?.006*(1+rausch(x*14,v*9,2)):0))-(a>.96?.012:0),k=(i*(m+1)+j)*3;P[k]=x;P[k+1]=y;P[k+2]=z;const h=a<.62?.50+.10*r:.80+.35*w;C[k]=h;C[k+1]=h*.96;C[k+2]=h*.92}}g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();
    for(let i=0;i<N;i++){const f=i<70;let x,y,z,r;if(f){ // Haufen vor dem Stein, wächst mit dem Weg
        const st=clamp(xs/1.2,.25,1),a=zufall(i,1),h=1-zufall(i,2)*a;r=(.016+.040*zufall(i,3)**2)*lerp(.7,1.15,st);x=xs+.225+.26*st*a;z=(zufall(i,4)-.5)*.60*(1-.3*a);y=.012+st*.16*(1-a)*(1-(abs(z)/.34)**2)*zufall(i,5);e.set(zufall(i,6)*6+xs*7*(.5+a),zufall(i,7)*6,xs*9*zufall(i,8))}
      else{x=lerp(-.22,2.12,zufall(i,1));const si=zufall(i,2)>.5?1:-1;z=si*(.27+.13*zufall(i,4)**1.5);r=.008+.028*zufall(i,3)**2;y=.045*(1-abs(abs(z)-.27)/.14)+r*.2;e.set(zufall(i,6)*6,zufall(i,7)*6,0);const da=stufe(xs-.10,xs-.26,x);r*=da}
      V0.compose(p.set(x,y,z),q.setFromEuler(e),s.set(r,r*.8,r));K.setMatrixAt(i,V0)}K.instanceMatrix.needsUpdate=true};
  setze(0);return{M,K,setze,sicht:v=>{M.visible=K.visible=v}}}
// ---------- Acker mit echten Furchen (Belgien)
function acker(b,E,[x0,x1,z0,z1],{per=.62,h=.15,nx,farbe='#b48f69',saat=1}={}){const w=x1-x0,t=z1-z0;nx=Math.round(w/per*7);const nz=Math.round(t/.55),g=new T.PlaneGeometry(w,t,nx,nz);g.rotateX(-PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=(x-x1)/per*2*PI,rd=clamp((Math.min(x1-x,x-x0,z-z0,z1-z)-.10-.16*rausch(x*1.3,z*1.3,8))/.34),r=rausch(x*3.1+saat,z*2.3,2);const y=.012+rd*(h*(.5+.5*cos(u))**1.3+.028*r+.012*rausch(x*9,z*9,4));p.setY(i,rd<=0?H(x,z)-.03:y+H(x,z)+.012);const k=lerp(.50,1.22,clamp(y/h))*(1+.16*r);C.push(k,k*.97,k*.93)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=b.stoff('erde',{meter:1,farbe,rau:1});m.vertexColors=true;const q=b.netz(g,m,null,null,E);q.castShadow=false;return q}
// Einzelne Zweige/Laub am Waldrand, Pfosten usw. im Bauer
export const TAGE={morgen:{art:'morgen',sonne:[-.62,.42,.62],st:3.3,sf:'#ffdcae',um:.72,oben:'#5f9fd6',mitte:'#a9cfe6',unten:'#fbe6c6',nebel:.0085,nebelfarbe:'#f3e2c4'},mittag:{art:'tag',sonne:[-.42,.78,.52],st:3.3,sf:'#fff3dc',um:.70,oben:'#3f8ad4',mitte:'#93c3e8',unten:'#e2eef0',nebel:.0060,nebelfarbe:'#dbe8e6'}};
// o: tag 'morgen'|'mittag', ziel, weite, nah [x,z], stein (x-Lage oder null), frei (Moos weg), furche, gras: [[weite,tiefe,x,z,max]]
export function feld(b,{tag='mittag',ziel=[1.2,.8,0],weite=5,nah=[1.2,1],stein=XN,frei=0,rille=false,mulde=true,gras,halme=5200,wald=1,oben=false,wolke=.42,sky={},reihe=true,hoehe=.12}={}){const S=TAGE[tag];
  W.himmelswelt(b,{...S,...sky,weite,ziel,fern:26,wolken:9,wolkenArt:'natur',saat:3});b.aufheller(.30,'#ffe9cc');wolkenStand(0,wolke);melde(b,t=>wolkenStand(t+(b.uhr0||0),wolke));
  const E=new T.Group();b.s.add(E);const B=new W.Bauer(b,41),O={B,E};
  // Grund: Weide überall, Weg als heller Streifen
  W.gelaende(b,{weite:130,n:110,h:H,stoff:'wiese',eltern:E,naht:1.75,ton:(x,z,y)=>{const f=.5+.5*rausch(x*.21,z*.21,7),wa=stufe(-7.4,-9.6,z+1.2*sin(x*.3));const c=x>0?col('#b9dc86').lerp(col('#d6e49a'),f*.8):col('#c4d88e').lerp(col('#dccf8e'),f*.7);return c.lerp(col('#39401f'),wa*.93)}});
  // Weg
  {const w=60,g=new T.PlaneGeometry(w,WEG[1]-WEG[0]+.7,120,12);g.rotateX(-PI/2);const zm=(WEG[0]+WEG[1])/2;g.translate(4,0,zm);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=(z-zm)/((WEG[1]-WEG[0])/2),a=abs(v),sp=exp(-(((a-.55)/.22)**2)),r=rausch(x*1.7,z*2.1,3);p.setY(i,H(x,z)+.022+.018*r*.5-(a>1.05?.05:0)-sp*.012+.014*(1-sp)*(a<.4?1:0));const k=.86+.16*sp+.10*r;const gr=a<.28?.35+.3*r:a>.98?.6:0;const c=col('#ffffff').lerp(col('#9fb765'),clamp(gr));C.push(c.r*k,c.g*k,c.b*k)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=b.stoff('erde',{meter:1.2,farbe:'#c9a981',rau:1});m.vertexColors=true;b.netz(g,m,null,null,E).castShadow=false}
  // Äcker Belgien: neben der Grenze und südlich des Wegs
  O.acker=acker(b,E,[-24,-1.15,-5.6,2.7]);acker(b,E,[-24,-1.2,6.4,24],{farbe:'#c39d76',saat:5});
  // junge Saat in Frankreich, südlich des Wegs: dunklere Reihen
  {const g=new T.PlaneGeometry(22,17,150,24);g.rotateX(-PI/2);g.translate(12.4,0,14.9);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=.5+.5*cos(x/.8*2*PI);p.setY(i,H(x,z)+.016+.05*u);const c=col('#8fae4d').lerp(col('#c9dd7a'),u);const r=1+.1*rausch(x*2,z*2,1);C.push(c.r*r,c.g*r,c.b*r)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=b.stoff('gras',{meter:1,farbe:'#ffffff',rau:1});m.vertexColors=true;b.netz(g,m,null,null,E).castShadow=false}
  // Wald mit Tiefe
  if(wald){const orte=[];for(let i=0;i<150*wald;i++){const z=-10.2-34*Math.pow(zufall(i,2),1.25),x=(zufall(i,1)-.5)*(56+(-z)*1.3);if(abs(x-2.7-.5*sin(z*.4))<1.35&&z>-20||abs(x)<1.5&&z>-23)continue;orte.push({pos:[x,H(x,z)-.06,z],s:lerp(.72,1.22,zufall(i,3))})}
    W.baeume(b,[{art:'eiche',hoehe:10,saat:3},{art:'birke',hoehe:9,saat:2},{art:'linde',hoehe:10,saat:6},{art:'tanne',hoehe:11,saat:4}],orte,{eltern:E,nah:oben?6:12.4});
    const bu=[],fa=[];for(let i=0;i<74;i++){const x=(zufall(i,11)-.5)*34,z=-8.5-2.8*zufall(i,12);if(abs(x-2.7)<1.2||abs(x)<1.3||Math.hypot(x-HUETTE[0],z-HUETTE[2])<3.0)continue;(i%3?fa:bu).push({pos:[x,H(x,z)-.03,z],rot:i,s:lerp(.65,1.25,zufall(i,13))})}
    E.add(W.streue(b,Q=>W.farn(Q,{r:.60}),fa,{schatten:false}),W.streue(b,Q=>W.busch(Q,{hoehe:1.05,dicht:40}),bu))}
  // Ferne Waldkante als geschlossener Ring: kein leerer Himmel zwischen den Stämmen
  for(const [R,hh,f,sa] of [[46,6.2,'#55703a',1],[60,8.5,'#6d8a58',2]]){const n=520,g=new T.BufferGeometry(),P=[],C=[],I=[];const c=col(f);for(let i=0;i<=n;i++){const a=i/n*2*PI,x=sin(a)*R*1.15,z=cos(a)*R*.92,k=(1+.22*rausch(x*.16,z*.16,sa)+.16*rausch(x*.55,z*.55,sa+3)+.10*rausch(x*1.7,z*1.7,sa+5))*hh*(z<0?1.25:.80),y=H(x,z)-1;for(let j=0;j<4;j++){const v=j/3;P.push(x*(1+.03*v),y+k*v,z*(1+.03*v));const l=lerp(.42,1.0,v*v)*(1+.22*rausch(x*.9,z*.9+v*3,sa+9));C.push(c.r*l,c.g*l,c.b*l)}}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const A=i*4+j;I.push(A,A+4,A+5,A,A+5,A+1)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const q=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));E.add(q)}
  // Bäume auf der französischen Weide
  O.baeumeF=[[12.2,-4.6,1],[10.4,1.0,.8],[14.5,-1.2,1.1]];O.gB=O.baeumeF.map(([x,z,s],i)=>{const g=W.baum(b,{art:'obst',hoehe:4.4,saat:5+i,fruechte:i%2?'#c93a2a':undefined});g.position.set(x,H(x,z)-.03,z);g.scale.setScalar(s);E.add(g);return g});
  b._dachZeichen=!!oben;O.huette=huette(b,B,HUETTE);
  // Steine der Reihe: ohne Zahl zur Kamera, nur grau und bemoost
  if(reihe)O.reihe=REIHE.map((z,i)=>{const s=grenzstein(b,{klein:true,saat:i+2});s.position.set(0,H(0,z),z);s.rotation.y=.08*sin(i*3);E.add(s);return s});
  // Mulde am alten Platz (nach dem Tag des Schiebens flach, ohne Furche)
  if(mulde){const g=new T.CircleGeometry(.46,40,0,2*PI);const r=new T.RingGeometry(0,.46,40,10);r.rotateX(-PI/2);const p=r.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x*.92,z*1.25)/.40,n=rausch(x*9,z*9,2);p.setY(i,.012+.050*exp(-(((d-.82)/.16)**2))*(1+.6*n)-(d>1.05?.02:0));const k=lerp(.42,1,clamp(d))*(1+.15*n);C.push(k,k*.96,k*.9)}r.setAttribute('color',new T.Float32BufferAttribute(C,3));r.computeVertexNormals();const m=b.stoff('erde',{meter:.5,farbe:'#93714f',rau:1});m.vertexColors=true;O.mulde=b.netz(r,m,null,null,E)}
  // Matschstelle auf der Weide (von Kuh und Regen), immer da
  {const [mx,mz]=MATSCH,r=new T.RingGeometry(0,1,64,18);r.rotateX(-PI/2);const p=r.attributes.position,C=[],k=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),d=Math.hypot(x,z),R=1+.13*sin(a*3+1)+.09*sin(a*5+2)+.05*sin(a*9),X=x*R*1.65+mx,Z=z*R*.80+mz,n=rausch(X*6,Z*6,4),n2=rausch(X*2.2,Z*2.2,9);p.setXYZ(i,X,.014+.030*stufe(.70,.90,d)*(1-stufe(.92,1,d))*(1+n)+.016*n*(1-stufe(.8,1,d))-(d>.97?.035:0),Z);const q=lerp(.46,.80,stufe(.6,1,d))*(1+.16*n);C.push(q,q*.95,q*.88)}r.setAttribute('color',new T.Float32BufferAttribute(C,3));r.computeVertexNormals();const m=b.stoff('erde',{meter:.9,farbe:'#8f6b48',nass:.75});m.vertexColors=true;O.matsch=b.netz(r,m,null,null,E);O.matsch.castShadow=false}
  // Stein
  if(stein!=null){O.stein=grenzstein(b,{frei});O.stein.position.set(stein,0,0);b.s.add(O.stein)}
  if(rille){O.furche=furche(b,E);if(O.mulde)O.mulde.visible=false}
  W.kiesel(b,{eltern:E,n:60,weite:6,mitte:[1,0,4.3],r:[.012,.04],aus:(x,z)=>z<WEG[0]||z>WEG[1]});
  E.add(B.ende());
  // Gras: dicht um den Blickpunkt, Furche/Weg/Acker frei
  const frei2=(x,z)=>imMatsch(x,z,.98)||(x<-1.0&&(z>-5.8&&z<2.8||z>6.2))||(z>WEG[0]-.05&&z<WEG[1]+.05)||Math.hypot((x)*.95,z*1.2)<.40&&mulde||(stein!=null&&!rille&&abs(x-stein)<.22&&abs(z)<.15)||(rille&&x>-.42&&x<2.75&&abs(z)<.42)||z<-10.5;
  for(const [w,t,x,z,mx] of gras||[[11,8.5,nah[0],nah[1]-3.2,halme]])W.gras(b,{weite:w,tiefe:t,mitte:[x,0,z],blick:[nah[0]-x,nah[1]-z],hoehe,farbe:['#45681f','#b4cf62'],gelaende:H,max:mx,aus:frei2,blumen:oben?0:90,eltern:E});
  if(rille){ // Gras im Streifen: verschwindet unter dem Stein
    const G=new T.Group();E.add(G);W.gras(b,{weite:1.6,tiefe:.40,mitte:[1.15,0,0],anzahl:260,hoehe:.10,farbe:['#45681f','#b4cf62'],eltern:G,saat:9});const L=[];G.traverse(q=>{if(q.isInstancedMesh){const M=[];for(let i=0;i<q.count;i++){const m=new T.Matrix4();q.getMatrixAt(i,m);M.push(m)}L.push([q,M])}});const Z=new T.Matrix4().makeScale(0,0,0),p=V();let alt=-9;O.weggras=xs=>{if(abs(xs-alt)<.004)return;alt=xs;for(const [q,M] of L){M.forEach((m,i)=>{p.setFromMatrixPosition(m);q.setMatrixAt(i,p.x<xs+.30+.10*sin(i)||p.x<-.3?Z:m)});q.instanceMatrix.needsUpdate=true}};O.weggras(XN)}
  O.setzeStein=(xs,ki=0,wa=0)=>{O.stein.position.set(xs,0,0);O.stein.rotation.set(wa,0,ki);O.furche?.setze(xs);O.weggras?.(xs)};
  return O}
