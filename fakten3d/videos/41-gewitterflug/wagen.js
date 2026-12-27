// Eigene Wagen der 50er: rundliche Karosserie als Formel-Schale, Fenster, Radläufe und Tür im Shader ausgeschnitten,
// offener Innenraum mit Bänken, Lenkrad, Blechbrett. Fährt nach +x, rechts = +z. y=0 ist die Straße.
import {T,V,clamp,lerp,zufall,malTex,stufe} from 'fakten3d';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const sg=(c,n)=>Math.sign(c)*Math.pow(Math.abs(c),2/n),smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
export const ARTEN={
  limousine:{L:2.46,yT:1.00,xf:.98,xb:-1.42,rf:.52,rb:.62,yR:1.655,hw:.83,wt:.13,heck:1,vorn:[-.13,.78],hinten:[-1.02,-.25]},
  kombi:{L:2.46,yT:1.00,xf:.98,xb:-2.26,rf:.52,rb:.26,yR:1.69,hw:.83,wt:.11,heck:.6,vorn:[-.13,.78],hinten:[-1.02,-.25],dritt:[-1.92,-1.14]},
  lieferwagen:{L:2.52,yT:1.04,xf:1.06,xb:-2.40,rf:.40,rb:.05,yR:2.02,hw:.88,wt:.05,heck:.4,vorn:[-.05,.86]}};
const RX=1.44,RR=.345; // Achsen, Radhalbmesser
export function wagen(b,{art='limousine',farbe='#7c1f1c',dach,innen='#9a7a55',tuer=false,licht=true,glas=true,innenraum=true,nass=1,scheibentropfen=true,frontfrei=false,saat=1}={}){
  const frei=frontfrei?'if(vL.x>.24&&abs(vL.z)<.70)discard;':'';
  const A=ARTEN[art],G=new T.Group(),K=new T.Group();b.add(G);G.add(K);K.position.y=0;dach=dach||farbe;const yB=.90,hG=A.yR-yB;
  // ---------- Formeln
  const huelle=(x,th,ein=0)=>{// th: -pi/2 (Schweller) .. pi/2 (Mitte oben), side = +1/-1 über th-Vorzeichen außen
    const L=A.L-ein,q=clamp((Math.abs(x)-(L-.62))/.62),vorne=x>0;const pv=vorne?2.7:2.5,kh=Math.pow(Math.max(0,1-Math.pow(q,pv)),1/pv);
    const ym=vorne?.60:.62;let yT=A.yT-ein;if(vorne)yT-=.115*stufe(1.0,2.3,x)+.0;else yT-=(.10*A.heck)*stufe(-1.3,-2.3,x);const yb=.255+.05*stufe(1.9,2.4,Math.abs(x))+ein*.5;
    let w=(.935-ein)*(1-.055*stufe(1.0,2.4,vorne?x:-x)-.05*stufe(1.7,2.45,-x));const s=Math.sin(th),c=Math.cos(th);const n=3.6;
    let z=w*sg(c,n),y=th>0?ym+(yT-ym)*kh*sg(s,n):ym+(ym-yb)*kh*sg(s,n)*1;
    if(th<0)z*=1-.05*Math.pow(-s,2);
    // Kotflügel: Kante außen hoch, Haube in der Mitte erhaben
    const az=Math.abs(z)/w;if(th>0){const f=Math.exp(-(((az-.80)/.15)**2));y+=f*(.035*Math.exp(-(((x-1.75)/.75)**2))+.045*Math.exp(-(((x+1.75)/.65)**2)))*kh;if(vorne)y+=.040*Math.exp(-((az/.36)**2))*stufe(.95,1.3,x)*kh}
    let X=x-(vorne?1:-1)*(.20*Math.pow(az,3.2)*stufe(.4,1,q)+.03*az*az*q);return[X,y,z]};
  const kab=(x0,h,ein=0)=>0;// Platzhalter
  const m=3.4,nP=5.2;const mid=h=>[(A.xf-A.rf*h),(A.xb+A.rb*h)],rad=h=>Math.pow(Math.max(0,1-Math.pow(clamp(h),m)),1/m);
  const kabine=(u,ph,ein=0)=>{const h=sg(Math.sin(ph),m),r=Math.pow(Math.cos(ph),2/m);const [f,k]=mid(h),mi=(f+k)/2,ha=(f-k)/2-ein,W=A.hw-A.wt*h-ein;return[mi+ha*r*sg(Math.cos(u),nP),yB+(hG-ein)*h,W*r*sg(Math.sin(u),nP)]};
  const zSeite=(x,y,ein=0)=>{const h=(y-yB)/(hG-ein),r=rad(h),[f,k]=mid(h),c=(x-(f+k)/2)/(((f-k)/2-ein)*r);return(A.hw-A.wt*h-ein)*r*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(c)),nP)),1/nP)};
  const xVorn=(z,y,ein=0,s=1)=>{const h=(y-yB)/(hG-ein),r=rad(h),[f,k]=mid(h),c=z/((A.hw-A.wt*h-ein)*r);return(f+k)/2+s*((f-k)/2-ein)*r*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(c)),nP)),1/nP)};
  const zBlech=(x,y,ein=0)=>{let a=-1.45,c=1.2;for(let i=0;i<22;i++){const q=(a+c)/2;if(huelle(x,q,ein)[1]<y)a=q;else c=q}return huelle(x,a,ein)[2]};
  // ---------- Fenster und Tür als Halbebenen (nx,ny,d): innen = alle < 0
  const y0=A.yT+.055,y1=art==='lieferwagen'?1.56:A.yR-.155,ck=art==='limousine'?.87:.93;
  const xK=(y,c)=>{const h=(y-yB)/hG,r=rad(h),[f,k]=mid(h);return(f+k)/2+(f-k)/2*r*c};const vo0=Math.min(A.vorn[1],xK(y0,ck)),vo1=xK(y1,ck),sl=(vo0-vo1)/(y1-y0),lv=[1,sl,-vo0-sl*y0];
  const hx=A.dritt?A.dritt[0]:A.hinten?.[0]??0,hi0=Math.max(hx,xK(y0,-ck)),hi1=Math.max(hx,xK(y1,-ck)),sh=(hi1-hi0)/(y1-y0),lh=[-1,sh,hi0-sh*y0];
  const F={vorn:{e:[[-1,0,A.vorn[0]],lv,[0,-1,y0],[0,1,-y1]],r:.07}};
  const ne=l=>{const k=Math.hypot(l[0],l[1]);return[l[0]/k,l[1]/k,l[2]/k]};
  if(A.hinten)F.hinten={e:[A.dritt?[-1,0,A.hinten[0]]:lh,[1,0,-A.hinten[1]],[0,-1,y0],[0,1,-y1]],r:.09};if(A.dritt)F.dritt={e:[lh,[1,0,-A.dritt[1]],[0,-1,y0],[0,1,-y1]],r:.08};
  const FF={e:[[1,.10,-.665-.10*y0],[-1,.10,-.665-.10*y0],[0,-1,y0+.005],[0,1,-y1-.005]],r:.09},FH={e:[[1,.12,-.60-.12*y0],[-1,.12,-.60-.12*y0],[0,-1,y0+.01],[0,1,-y1-.0]],r:.09};
  if(art==='lieferwagen'){FF.e=[[1,.06,-.70-.06*y0],[-1,.06,-.70-.06*y0],[0,-1,y0+.005],[0,1,-1.56]];FH.e=[[1,0,-.25],[-1,0,-.25],[0,-1,1.25],[0,1,-1.6]];}
  const TU={e:[[-1,0,A.vorn[0]-.052],[1,0,-(vo0+.05)],[1,sl,lv[2]-.045*Math.hypot(1,sl)],[0,-1,.385],[0,1,-(F.vorn.e[3][2]*-1)-.045]],r:.06};
  for(const q of [...Object.values(F),FF,FH,TU])q.e=q.e.map(ne);
  const sd=(q,x,y)=>q.e.reduce((a,l)=>a===null?l[0]*x+l[1]*y+l[2]:smax(a,l[0]*x+l[1]*y+l[2],q.r*1.6),null);
  const gl=(q,p)=>q.e.map(l=>`dot(${p},vec2(${l[0].toFixed(4)},${l[1].toFixed(4)}))+${l[2].toFixed(4)}`).reduce((a,c)=>`sm(${a},${c},${(q.r*1.6).toFixed(3)})`);
  const GL=`float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
   float fSeite(vec3 p){return min(${Object.values(F).map(q=>gl(q,'p.xy')).join(',')}${Object.values(F).length<2?',9.':''}${Object.values(F).length>2?')':''});}`.replace(/min\(([^;]*)\);/s,()=>{const l=Object.values(F).map(q=>gl(q,'p.xy'));return l.reduce((a,c)=>`min(${a},${c})`)+';'})+`
   float fVorn(vec3 p){return ${gl(FF,'p.zy')};}float fHint(vec3 p){return ${gl(FH,'p.zy')};}float fTuer(vec3 p){return p.z>.2?${gl(TU,'p.xy')}:9.;}
   float fGlas(vec3 p){float a=9.;if(abs(p.z)>.40)a=fSeite(p);if(p.x>.05&&abs(p.z)<.80)a=min(a,p.x>${(A.vorn[1]-.62).toFixed(3)}?fVorn(p):9.);if(p.x<${(A.xb+.75).toFixed(3)})a=min(a,fHint(p));return a;}
   float fRad(vec3 p){return min(length(p.xy-vec2(${RX},${RR+.005})),length(p.xy-vec2(-${RX},${RR+.005})))-.402;}`;
  // Material mit Ausschnitt. was: GLSL-Bedingung zum Verwerfen, linien: Türfugen
  const schnitt=(mat,weg,{fugen=false,schl=''}={})=>{const alt=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{alt?.call(mat,s,r);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;');
      s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 vL;\n${GL}\nvoid main() {\n${weg}`);
      if(fugen)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        {float w=max(fwidth(vL.x)+fwidth(vL.y),.0012);float a=1.;vec3 q=vec3(vL.xy,abs(vL.z));if(q.z>.42){a=min(a,smoothstep(.0025,.0025+w*1.4,abs(fTuer(q))));${A.hinten?`float th=sm(sm(q.x+.215,-(q.x+1.10),.08),sm(-(q.y-.385),q.y-${(y1+.05).toFixed(3)},.08),.08);a=min(a,mix(1.,smoothstep(.0025,.0025+w*1.4,abs(th)),step(.41,length(q.xy-vec2(-${RX},.35)))));`:''}}
         if(q.y>.70&&vL.x>1.02){float hb=max(abs(vL.z)-.60,1.06-vL.x);a=min(a,smoothstep(.0025,.0025+w*1.4,abs(hb)));}
         diffuseColor.rgb*=mix(.12,1.,a);}`);};mat.customProgramCacheKey=()=>'w41'+art+weg.length+fugen+schl+(mat.userData.name||mat.type);return mat};
  // ---------- Netze
  const gitter=(nx,ny,f)=>{const P=[],U=[],I=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const p=f(i/nx,j/ny);P.push(...p);U.push(p[0]*1.0,p[1]+p[2]*.6)}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,c=a+ny+1;I.push(a,a+1,c,a+1,c+1,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  const xs=u=>{const v=u*2-1;return Math.sign(v)*(1-Math.pow(1-Math.abs(v),1.9))},blechG=ein=>gitter(108,60,(u,v)=>{const s=v<.5?1:-1,t=v<.5?v*2:2-v*2;/* 0 Schweller..1 Mitte */const th=lerp(-Math.PI/2,Math.PI/2,Math.pow(t,1));const p=huelle(xs(u)*(A.L-ein),clamp(th,-1.5707,1.5707),ein);return[p[0],p[1],p[2]*s]});
  const kabG=(ein=0)=>gitter(112,30,(u,v)=>kabine(u*Math.PI*2,Math.pow(v,1.0)*Math.PI/2*.9999,ein));
  const dreckT=malTex('lack41',512,512,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=.8+2.6*zufall(i,3)**2;const l=g.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);l.addColorStop(0,'#fff');l.addColorStop(.7,'#bbb');l.addColorStop(1,'#777');g.fillStyle=l;g.beginPath();g.arc(x,y,r,0,7);g.fill()}});dreckT.wrapS=dreckT.wrapT=T.RepeatWrapping;
  const lack=f=>new T.MeshPhysicalMaterial({color:f,roughness:.38,metalness:0,clearcoat:1,clearcoatRoughness:.07,bumpMap:dreckT,bumpScale:.5*nass,side:T.DoubleSide});dreckT.repeat.set(1.8,1.8);
  const fussab=`(abs(vL.x-(${((A.xf+A.xb)/2).toFixed(3)}))<${((A.xf-A.xb)/2-.05).toFixed(3)}&&abs(vL.z)<${(A.hw-.035).toFixed(3)}&&vL.y>.86)`;
  const tw=tuer?'if(fTuer(vL)<0.)discard;':'';
  const teil=(g,mt,el=K,sch=true)=>{const q=new T.Mesh(g,mt);q.castShadow=sch;q.receiveShadow=true;el.add(q);return q};
  const gB=blechG(0),gK=kabG(0),gBi=blechG(.045),gKi=kabG(.026),gGl=kabG(.013);
  const vK=`if(fGlas(vL)<0.)discard;`;
  teil(gB,schnitt(lack(farbe),`if(fRad(vL)<0.&&abs(vL.z)>.45&&vL.y<.80)discard;if(${fussab})discard;${tw}`,{fugen:!tuer||true}));
  teil(gK,schnitt(lack(dach),`${vK}${tw}`,{fugen:true}));
  const stoffI=b.stoff('textil',{meter:true,farbe:innen,tiefe:.5}),him=b.stoff('leinen',{meter:true,farbe:'#cfc6b2',tiefe:.5});stoffI.side=him.side=T.DoubleSide;
  const chrom=new T.MeshPhysicalMaterial({color:'#dfe3e6',metalness:1,roughness:.13,clearcoat:.4}),dunkel=b.mat('#111213',{rau:.85}),gum=b.mat('#17181a',{rau:.8});
  if(innenraum){teil(gBi,schnitt(stoffI,`if(vL.x>${(A.xf-.1).toFixed(2)}||vL.x<${(A.xb+.1).toFixed(2)}||${fussab})discard;${tw}`,{schl:'i'}),K,false);teil(gKi,schnitt(him,`${vK}${tw}`,{schl:'h'}),K,false)}
  let glasM;if(glas){glasM=schnitt(b.glas('#cfe0de',{deck:.10,rau:.03,spiegel:.9}),`if(fGlas(vL)>.004)discard;${frei}${tw}`,{schl:'g'+(frontfrei?1:0)});const q=teil(gGl,glasM,K,false);q.receiveShadow=false;q.renderOrder=3}
  // Tropfen und Rinnsale auf den Scheiben
  let trU=null;if(glas&&scheibentropfen){const tt=malTex('scheibe41',512,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<420;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=1.2+5.2*zufall(i,3)**3;const f=g.createLinearGradient(0,y-r,0,y+r);f.addColorStop(0,'rgba(20,26,32,.55)');f.addColorStop(.55,'rgba(150,165,175,.30)');f.addColorStop(1,'rgba(245,250,255,.85)');g.fillStyle=f;g.beginPath();g.ellipse(x,y,r*.85,r,0,0,7);g.fill()}for(let i=0;i<16;i++){const x=zufall(i,11)*w,y=zufall(i,12)*h,l=60+190*zufall(i,13);const f=g.createLinearGradient(0,y,0,y+l);f.addColorStop(0,'rgba(200,215,225,0)');f.addColorStop(1,'rgba(215,228,238,.35)');g.strokeStyle=f;g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+5,y+l*.3,x-6,y+l*.6,x+2,y+l);g.stroke()}});tt.wrapS=tt.wrapT=T.RepeatWrapping;
    trU={uTr:{value:tt},uZ:{value:0}};const tm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:trU,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:'varying vec3 vL;void main(){vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D uTr;uniform float uZ;varying vec3 vL;${GL}
     void main(){float f=fGlas(vL);if(f>-.004)discard;${frei}${tw}bool v=vL.x>${(A.vorn[1]+.0).toFixed(2)}||(vL.x>.2&&abs(vL.z)<.66)||vL.x<${(A.xb+.55).toFixed(2)};vec2 q=v?vL.zy:vL.xy;vec4 a=texture2D(uTr,q*2.6+vec2(0.,0.)),c=texture2D(uTr,q*1.7+vec2(.37,uZ*.21));float k=v?.45:1.;gl_FragColor=vec4(mix(a.rgb,c.rgb,step(a.a,c.a)),max(a.a*.8,c.a*.75)*k*.9);}`});const q=teil(gGl,tm,K,false);q.receiveShadow=false;q.renderOrder=4;G.tropfen=q}
  // Zierleisten um die Fenster
  const kontur=(q,cx,cy,n=72,ab=0)=>{const L=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let l=0,h=2.6;for(let k=0;k<26;k++){const mi=(l+h)/2;if(sd(q,cx+dx*mi,cy+dy*mi)<ab)l=mi;else h=mi}L.push([cx+dx*l,cy+dy*l])}return L};
  const ring=(pk,r,mt,el=K,zu=true)=>{const q=teil(new T.TubeGeometry(new T.CatmullRomCurve3(pk.map(p=>V(...p)),zu,'centripetal'),pk.length*2,r,7,zu),mt,el);return q};
  const TR=new T.Group();// Tür
  const tx=vo0+.05,tz=zBlech(tx,.62)-.02;const mitteV=[(A.vorn[0]+(vo0+vo1)/2)/2,(y0+y1)/2];if(art==='lieferwagen')mitteV[1]=1.3;
  for(const s of [1,-1]){for(const n in F){const q=F[n],c=n==='vorn'?mitteV:[(q.e[0][2]+-q.e[1][2])/2*0+(n==='hinten'?(A.hinten[0]+A.hinten[1])/2:(A.dritt[0]+A.dritt[1])/2),(y0+y1)/2];const r=ring(kontur(q,...c).map(([x,y])=>[x,y,s*(zSeite(x,y)+.002)]),.0085,chrom,n==='vorn'&&s>0&&tuer?TR:K);if(n==='vorn'&&s>0&&tuer)r.userData.t=1}}
  ring(kontur(FF,0,(y0+y1)/2-.05).map(([z,y])=>[xVorn(z,y)+.003,y,z]),.010,chrom);ring(kontur(FH,0,(y0+y1)/2-.05).map(([z,y])=>[xVorn(z,y,0,-1)-.003,y,z]),.009,chrom);
  // Seitenleisten, Türgriffe
  for(const s of [1,-1]){const lin=(x0,x1,y)=>{const P=[];for(let i=0;i<=30;i++){const x=lerp(x0,x1,i/30);P.push([huelle(x,0)[0],y(x),s*(zBlech(x,y(x))+.004)])}return P};const yl=x=>.735-.02*Math.cos(x*.7);
    if(tuer&&s>0){ring(lin(tx+.02,2.18,yl),.011,chrom,K,false);ring(lin(-2.2,A.vorn[0]-.07,yl),.011,chrom,K,false);ring(lin(A.vorn[0]-.04,tx-.01,yl),.011,chrom,TR,false)}else ring(lin(-2.2,2.18,yl),.011,chrom,K,false);
    const g=(x,el)=>{const y=.865,z=s*(zBlech(x,y)+.022);const q=b.quader(.13,.020,.014,chrom,[x,y,z],null,{r:.006,eltern:el});b.zylinder(.009,.03,chrom,[x+.05,y,z-s*.014],[Math.PI/2,0,0],{eltern:el})};g(A.vorn[0]+.06,s>0&&tuer?TR:K);if(A.hinten)g(A.hinten[0]+.07,K);
    // Radläufe
    for(const x of [RX,-RX]){const P=[];for(let i=0;i<=28;i++){const a=lerp(-.12,Math.PI+.12,i/28),X=x+Math.cos(a)*.404,Y=RR+.005+Math.sin(a)*.404;P.push([X,Y,s*(zBlech(X,Math.max(.27,Y))-.004)])}ring(P,.009,lack(farbe),K,false);b.zylinder(.33,.10,dunkel,[x,RR+.08,s*.56],[Math.PI/2,0,0],{eltern:K});{const dt=b.mat('#0c0c0c',{rau:.95});dt.side=T.DoubleSide;const q=teil(new T.CylinderGeometry(.408,.408,.36,30,1,true,Math.PI/2-.10,Math.PI+.20),dt);q.position.set(x,RR+.01,s*.70);q.rotation.x=Math.PI/2}}}
  // Unterboden, Stoßstangen, Grill, Lampen
  b.quader(3.4,.10,1.5,dunkel,[0,.30,0],null,{r:.03,eltern:K});
  const stoss=(v,y,x0)=>{const g=new T.BufferGeometry(),P=[],I=[],n=40,Q=[[0,-.062],[.030,-.045],[.042,0],[.030,.045],[0,.062],[-.02,.03],[-.02,-.03]];for(let i=0;i<=n;i++){const u=i/n*2-1,z=u*.90,x=x0-.17*Math.pow(Math.abs(u),3.2),w=.10*Math.pow(Math.abs(u),3);Q.forEach(([a,c])=>P.push(v*(x+a),y+c,z))}const m2=Q.length;for(let i=0;i<n;i++)for(let j=0;j<m2;j++){const a=i*m2+j,c=i*m2+(j+1)%m2;v>0?I.push(a,c,a+m2,c,c+m2,a+m2):I.push(a,a+m2,c,c,a+m2,c+m2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();teil(g,chrom);for(const z of [-.42,.42]){b.quader(.05,.20,.055,chrom,[v*(x0+.04),y+.01,z],null,{r:.022,eltern:K});b.quader(.26,.05,.04,dunkel,[v*(x0-.13),y,z],null,{eltern:K})}};
  stoss(1,.415,A.L+.085);stoss(-1,.43,A.L+.085);
  {const P=k=>{const L=[];for(let i=0;i<=26;i++){const z=lerp(-.52,.52,i/26),y=.505+k*.052;let x=A.L-.03;const az=Math.abs(z)/.88;L.push([A.L-.20*Math.pow(az,3.2)-.03*az*az-.012+.012*(1-Math.abs(k-1.5)/1.5),y,z*(1-.02*Math.abs(k-1.5))])}return L};b.quader(.06,.22,1.02,dunkel,[A.L-.055,.585,0],null,{r:.03,eltern:K});for(let k=0;k<4;k++)ring(P(k),.0125,chrom,K,false);ring([[A.L-.03,.475,-.55],[A.L-.02,.475,0],[A.L-.03,.475,.55],[A.L-.035,.60,.585],[A.L-.03,.695,.55],[A.L-.02,.70,0],[A.L-.03,.695,-.55],[A.L-.035,.60,-.585]],.014,chrom)}
  G.lampen=[];const lm=b.leucht('#fff2cf',licht?1.6:.3);for(const s of [1,-1]){const z=s*.735,y=.705;let x=A.L-.13;const L=new T.Group();L.position.set(x,y,z);L.rotation.y=-s*.10;K.add(L);const r=teil(new T.LatheGeometry([[.118,-.10],[.120,0],[.112,.028],[.098,.034],[.094,.022]].map(p=>new T.Vector2(...p)),28),chrom,L);r.rotation.z=-Math.PI/2;const li=teil(new T.SphereGeometry(.135,24,10,0,Math.PI*2,0,.76),licht?lm:new T.MeshPhysicalMaterial({color:'#dfe6e6',roughness:.2,clearcoat:1}),L,false);li.rotation.z=-Math.PI/2;li.position.x=-.078;G.lampen.push(L);
    b.zylinder(.034,.03,b.mat('#d98a2a',{rau:.3}),[A.L-.10,.50,s*.70],[0,0,Math.PI/2],{eltern:K});
    const rt=licht?b.leucht('#ff2a12',.55):b.mat('#7a0f0b',{rau:.25});const q=b.kugel(.058,rt,[-A.L+.085,.72,s*.70],K);q.scale.set(.55,1.35,.9);ring([[-A.L+.06,.80,s*.70],[-A.L+.055,.75,s*.752],[-A.L+.05,.70,s*.752],[-A.L+.055,.64,s*.70],[-A.L+.05,.70,s*.648],[-A.L+.055,.75,s*.648]],.009,chrom)}
  // Haubenleiste, Scheibenwischer, Spiegel
  if(art!=='lieferwagen')ring([1.15,1.5,1.9,2.2,2.32].map(x=>{const p=huelle(x,Math.PI/2);return[p[0],p[1]+.006,0]}),.012,chrom,K,false);
  G.wischer=[-1,1].map(s=>{const g=new T.Group(),z=s*.30,y=y0-.012;g.position.set(xVorn(z,y)+.018,y,z);const h=(1.40-yB)/hG;const n=Math.atan2(xVorn(z,y0)-xVorn(z,y0+.30),.30);g.rotation.z=n;const a=new T.Group();g.add(a);b.quader(.006,.33,.011,chrom,[.006,.165,0],null,{r:.002,eltern:a});b.quader(.008,.34,.006,gum,[-.003,.235,0],null,{r:.002,eltern:a});b.zylinder(.014,.03,chrom,[0,0,0],[0,0,Math.PI/2],{eltern:g});K.add(g);return a});
  {const x=.86,z=zBlech(x,.93)+.07;b.zylinder(.007,.10,chrom,[x,1.0,-z+.02],[.5,0,0],{eltern:K});const q=b.zylinder(.055,.022,chrom,[x,1.075,-z-.02],[0,0,Math.PI/2],{eltern:K})}
  // Räder: Weißwand, Chromkappe
  const reif=new T.LatheGeometry([[.19,-.075],[.235,-.092],[.30,-.098],[.330,-.085],[.345,-.060],[.345,.060],[.330,.085],[.30,.098],[.235,.092],[.19,.075]].map(p=>new T.Vector2(...p)),44),weiss=new T.LatheGeometry([[.207,.0885],[.235,.0965],[.283,.1020]].map(p=>new T.Vector2(...p)),44),felge=new T.LatheGeometry([[.0,.050],[.10,.052],[.12,.040],[.165,.044],[.186,.066],[.198,.082],[.20,.060]].map(p=>new T.Vector2(...p)),36),kappe=new T.LatheGeometry([[0,.098],[.05,.094],[.090,.078],[.108,.052],[.104,.044]].map(p=>new T.Vector2(...p)),32);
  const profil=malTex('reifen41',128,64,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);g.fillStyle='#111';for(let i=0;i<8;i++){g.fillRect(i*16,0,3,h)}g.fillRect(0,20,w,4);g.fillRect(0,40,w,4)});profil.wrapS=profil.wrapT=T.RepeatWrapping;profil.repeat.set(12,1);
  const rm=new T.MeshStandardMaterial({color:'#191a1b',roughness:.62,bumpMap:profil,bumpScale:1.2,side:T.DoubleSide}),wm=b.mat('#d8d3c4',{rau:.7}),fm=b.mat(farbe,{rau:.35}),ckp=chrom.clone();fm.side=wm.side=ckp.side=T.DoubleSide;
  G.raeder=[];for(const x of [RX,-RX])for(const s of [1,-1]){const st=new T.Group(),q=new T.Group();st.position.set(x,RR,s*.80);G.add(st);st.add(q);for(const [g,mt] of [[reif,rm],[weiss,wm],[felge,fm],[kappe,ckp]]){const o=teil(g,mt,q);o.rotation.x=s*Math.PI/2}for(let k=0;k<6;k++){const a=k/6*Math.PI*2;b.kugel(.009,dunkel,[Math.cos(a)*.150,Math.sin(a)*.150,s*.050],q)}G.raeder.push({st,q,vorn:x>0})}
  // ---------- Innenraum
  if(innenraum){const po=b.stoff('leder',{meter:true,farbe:innen,rau:.5,tiefe:.35}),po2=b.stoff('leder',{meter:true,farbe:'#cdbf9c',rau:.5,tiefe:.35}),J=new T.Group();K.add(J);b.quader(2.3,.03,1.52,b.stoff('teppich',{meter:true,farbe:'#4c4640'}),[-.25,.345,0],null,{eltern:J});
    const bank=(x,hl)=>{const n=7;for(let i=0;i<n;i++){const z=(i-(n-1)/2)*.205;const w=.203;b.quader(.52,.17,w,i%6===0?po2:po,[x+.06,.50,z],[0,0,.07],{r:.045,eltern:J});b.quader(.15,hl,w,i%6===0?po2:po,[x-.235,.52+hl/2,z],[0,0,.20],{r:.05,eltern:J})}b.quader(.54,.14,1.42,b.mat('#3a332b',{rau:.8}),[x+.04,.39,0],null,{eltern:J})};bank(-.10,.50);if(A.hinten)bank(-1.02,.50);J.bankH=[.59,.59];
    // Armaturenbrett aus Blech
    const bm=lack(dach===farbe?farbe:dach);b.quader(.20,.10,1.42,bm,[.78,.965,0],[0,0,-.12],{r:.045,eltern:J});b.quader(.10,.22,1.40,bm,[.80,.84,0],[0,0,.18],{r:.03,eltern:J});b.quader(.20,.03,1.22,b.mat('#26231f',{rau:.9}),[.80,1.0,0],[0,0,.02],{r:.012,eltern:J});
    ring([[.735,.90,-.68],[.735,.90,0],[.735,.90,.68]],.006,chrom,J,false);for(let i=0;i<7;i++)b.quader(.006,.012,.20,chrom,[.742,.80+i*.016,0],[0,0,.18],{eltern:J});
    const uhr=malTex('tacho41',256,128,(g,w,h)=>{g.fillStyle='#e9e0c6';g.fillRect(0,0,w,h);g.strokeStyle='#26221c';g.lineWidth=3;for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI,c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(w/2+c*104,h-8+s*104);g.lineTo(w/2+c*(i%2?94:84),h-8+s*(i%2?94:84));g.stroke()}g.strokeStyle='#b3271c';g.lineWidth=5;g.beginPath();g.moveTo(w/2,h-8);g.lineTo(w/2-58,h-70);g.stroke()});const um=new T.MeshStandardMaterial({map:uhr,roughness:.4,emissive:'#ffdf9a',emissiveMap:uhr,emissiveIntensity:.5});const ta=new T.Mesh(new T.PlaneGeometry(.22,.11),um);ta.position.set(.736,.945,-.38);ta.rotation.set(0,-Math.PI/2,0);J.add(ta);ring([[.733,.89,-.50],[.733,.95,-.505],[.733,1.005,-.44],[.733,1.005,-.32],[.733,.95,-.255],[.733,.89,-.26]],.006,chrom,J);
    b.quader(.02,.13,.30,bm,[.738,.845,.42],[0,0,.18],{r:.01,eltern:J});b.kugel(.012,chrom,[.722,.86,.42],J);
    // Lenkrad links, groß und dünn
    const L=new T.Group();L.position.set(.50,.975,-.38);L.rotation.set(0,0,.46);J.add(L);const R=new T.Group();L.add(R);const lk=b.mat('#e8dfc8',{rau:.35});const kr=teil(new T.TorusGeometry(.205,.0115,12,48),lk,R);kr.rotation.y=Math.PI/2;for(const a of [0,Math.PI*2/3,-Math.PI*2/3]){const q=b.zylinder(.008,.19,chrom,[0,Math.cos(a+Math.PI)*.10,Math.sin(a+Math.PI)*.10],[a,0,0],{eltern:R})}b.zylinder(.045,.035,chrom,[-.005,0,0],[0,0,Math.PI/2],{eltern:R});b.zylinder(.02,.42,b.mat('#4a463f',{rau:.6}),[.20,0,0],[0,0,Math.PI/2],{eltern:L});G.lenkrad=R;G.lenkradOrt=L;G.innen=J;
    // Rückspiegel
    if(!frontfrei)b.quader(.02,.05,.18,chrom,[.46,1.425,0],[0,0,.1],{r:.012,eltern:J});if(!frontfrei)b.zylinder(.006,.06,chrom,[.47,1.462,0],[0,0,-.3],{eltern:J})}
  // ---------- Beifahrertür (vorn rechts), dreht um die vordere Kante
  if(tuer){TR.name='tuer';const P=new T.Group();P.position.set(tx,0,tz);K.add(P);P.add(TR);TR.position.set(-tx,0,-tz);const nurT='if(fTuer(vL)>0.)discard;';
    teil(gB,schnitt(lack(farbe),`${nurT}if(${fussab})discard;`),TR);teil(gK,schnitt(lack(dach),`${nurT}${vK}`),TR);teil(gBi,schnitt(b.stoff('leder',{meter:true,farbe:innen,side:T.DoubleSide}),`${nurT}if(${fussab})discard;`,{schl:'t1'}),TR);teil(gKi,schnitt(lack(dach),`${nurT}${vK}`,{schl:'t2'}),TR);
    const gg=schnitt(b.glas('#cfe0de',{deck:.10,rau:.03,spiegel:.9}),`${nurT}if(fGlas(vL)>.004)discard;`,{schl:'tg'});const q=teil(gGl,gg,TR,false);q.receiveShadow=false;q.renderOrder=3;
    if(trU){const tm=G.tropfen.material.clone();tm.uniforms=trU;tm.fragmentShader=tm.fragmentShader.replace(frei+tw,nurT);const q2=teil(gGl,tm,TR,false);q2.receiveShadow=false;q2.renderOrder=4}
    // Kantenband zwischen Außen- und Innenhaut, an Tür und Rahmen
    const band=(ab,mt,el)=>{const L=kontur(TU,...mitteV.map((v,i)=>i?.9:v),110,ab),Pp=[],I=[],Cc=[];L.forEach(([x,y])=>{const za=y>.99?zSeite(x,y):zBlech(x,y),zi=y>.99?Math.max(za-.034,zSeite(x,y,.026)-.004):zBlech(x,y,.045)-.004;Pp.push(x,y,za-.001,x,y,zi);const c=new T.Color(y>.955?dach:farbe);Cc.push(c.r,c.g,c.b,c.r,c.g,c.b)});const n=L.length;for(let i=0;i<n;i++){const a=i*2,c=((i+1)%n)*2;I.push(a,a+1,c,c,a+1,c+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Pp,3));g.setAttribute('color',new T.Float32BufferAttribute(Cc,3));mt.vertexColors=true;mt.color.set('#fff');g.setIndex(I);g.computeVertexNormals();mt.side=T.DoubleSide;teil(g,mt,el)};
    band(-.003,b.mat(farbe,{rau:.4}),TR);band(.004,b.mat(farbe,{rau:.5}),K);{const L=kontur(TU,mitteV[0],.9,110,.012);ring(L.map(([x,y])=>{const X=y>.99?Math.min(x,xK(y,.80)):x;return[X,y,y>.99?zSeite(X,y,.013):zBlech(x,y,.045)+.004]}),.007,gum)}
    // Armlehne, Kurbel
    const zi=zBlech(.3,.8,.045);b.quader(.26,.035,.05,b.mat('#3b2f25',{rau:.6}),[.22,.80,zi-.03],null,{r:.015,eltern:TR});b.zylinder(.012,.03,chrom,[.46,.78,zi-.015],[Math.PI/2,0,0],{eltern:TR});b.quader(.012,.10,.010,chrom,[.46,.735,zi-.03],null,{r:.004,eltern:TR});b.kugel(.014,lk0(b),[.46,.69,zi-.045],TR);G.tuer=P;G.tuerInnen=TR}
  if(innenraum){G.innenlicht=new T.PointLight('#ffc27a',0,3.2,1.5);G.innenlicht.position.set(-.35,1.46,0);K.add(G.innenlicht);G.lampe=b.quader(.10,.018,.07,b.leucht('#ffd9a0',.02),[-.35,1.59,0],null,{r:.008,eltern:K})}
  // weg = gefahrene Strecke, nick = Nase tauchen (rad), auf = Türwinkel, lenk = Radeinschlag
  // Außenhaut nur von außen, Innenhaut nur von innen zeichnen; von vorn nach hinten sortieren (spart viel Rechenzeit)
  const aussen=g=>{const p=g.attributes.position,n=g.attributes.normal;let s=0;for(let i=0;i<p.count;i+=7)s+=Math.sign(n.getY(i)*(p.getY(i)-.75)+n.getZ(i)*p.getZ(i));return s>0};
  const LM=[];K.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry;if((g===gB||g===gK||g===gBi||g===gKi)){const a=aussen(g),in_=g===gBi||g===gKi;o.material.side=(a!==in_)?T.FrontSide:T.BackSide;o.material.shadowSide=T.DoubleSide;LM.push([o,g===gB||g===gK?0:1])}else if(!o.material.transparent){g.computeBoundingSphere();LM.push([o,2])}});const cL=new T.Vector3(),cM=new T.Vector3();
  G.ordne=()=>{G.updateMatrixWorld(true);cL.setFromMatrixPosition(b.cam.matrixWorld);G.worldToLocal(cL);const drin=Math.abs(cL.z)<.8&&cL.y<A.yR&&cL.x>A.xb+.3&&cL.x<A.xf;for(const [o,k] of LM){if(k<2){o.renderOrder=drin?(k?-1:-.5):(k?-1.5:-9);continue}cM.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);const d=Math.max(0,cM.distanceTo(b.cam.position)-Math.min(.5,o.geometry.boundingSphere.radius));o.renderOrder=-8+6*Math.min(1,d/8)}};
  b.weltTicks=b.weltTicks||[];b.weltTicks.push(G.ordne);
  G.setze=(t,{weg=0,nick=0,wank=0,hub=0,auf=0,lenk=0,wisch=t,innen:il=0}={})=>{for(const r of G.raeder){r.q.rotation.z=-weg/RR;if(r.vorn)r.st.rotation.y=-lenk}K.rotation.set(wank,0,-nick);K.position.y=hub-.0;const w=Math.sin(wisch*5.6)*.5+.5;G.wischer.forEach(q=>q.rotation.x=lerp(1.25,-.55,w));if(G.lenkrad)G.lenkrad.rotation.x=lenk*2.4;if(G.tuer)G.tuer.rotation.y=-auf;if(trU)trU.uZ.value=t;if(G.innenlicht){G.innenlicht.intensity=il*2.6;G.lampe.material.userData.glut=.05+il*2.2}};
  G.masse={huelle,kabine,zSeite,xVorn,zBlech,A,yB,y0,y1};G.koerper=K;return G}
const lk0=b=>b.mat('#e8dfc8',{rau:.35});
