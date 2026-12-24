// Kleidung und Zubehör. Schnitte entstehen in werkzeug/schneider.py (Stoffsimulation) und liegen in daten/kleidung.
// Wird von mensch.js eingebunden (_kleidung). Übersicht mit Bildern: ../KATALOG_KLEIDUNG.md
import * as T from 'three';
import {ladePaket,N,D,quadsVon} from './koerper.js';
import {auswahl,SCHUHNAMEN} from './outfits.js';import {hutBauen,brilleBauen,kopfhoererBauen} from './zubehoer.js';
export {OUTFITS,OUTFITNAMEN,STOFFE,SCHUHNAMEN} from './outfits.js';export {HUTNAMEN,BRILLENNAMEN} from './zubehoer.js';
const {clamp}=T.MathUtils;
// ======================================================================= Daten
const LISTE=(await (await fetch(new URL('./daten/kleidung/liste.json',import.meta.url))).json());
export const SCHNITTE=new Map();                    // name -> {m,w}
const G=await ladePaket('../kleidung/gewebe.bin.gz');
await Promise.all(LISTE.map(async n=>{const p=await ladePaket(`../kleidung/${n}.bin.gz`),a=n.slice(0,-2),g=n.slice(-1);if(!SCHNITTE.has(a))SCHNITTE.set(a,{});SCHNITTE.get(a)[g]=p;p.id=n}));
export const KLEIDERNAMEN=()=>[...SCHNITTE.keys()];
const gewebeTex=(()=>{const t=new T.DataArrayTexture(G.bild,G.groesse,G.groesse,G.namen.length);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// ======================================================================= Stoffe
// name: [Gewebe, Rauheit, Normalenstärke, Flor (Randaufhellung), Metall, Maßstab]
export const GEWEBE={glatt:['glatt',.8,.6,.25],jersey:['jersey',.9,.7,.45],baumwolle:['leinwand',.86,.8,.3],hemdstoff:['leinwand',.74,.55,.22],denim:['denim',.84,1,.2],strick:['strick',.95,1,.55],feinstrick:['jersey',.93,1,.5,0,1.7],rippe:['rippe',.93,1,.45],cord:['cord',.88,1,.5],leder:['leder',.42,.8,.05],lack:['glatt',.18,.4,0],wolle:['wolle',.94,.9,.45],tuch:['wolle',.86,.35,.3,0,.8],tweed:['wolle',.95,1.3,.5,0,1.5],fleece:['fleece',1,.9,.8],nylon:['nylon',.5,.8,.15],seide:['glatt',.42,.5,.35],knopf:['glatt',.35,.2,0],metall:['glatt',.28,.3,0,1],reflex:['nylon',.35,.5,0,.35],gummi:['glatt',.65,.5,0],sohle:['glatt',.8,1,0]};
export const MUSTER={ohne:0,streifen:1,karo:2,punkte:3,blumen:4,nadelstreifen:5,quer:6,fischgrat:7,vichy:8};
const lin=f=>new T.Color(f);
// Stoffangabe normieren: '#farbe' | {farbe,gewebe,muster,farbe2,mass,rau}
const stoffVon=(a,vor)=>{const s={...vor,...(typeof a==='string'?{farbe:a}:a)};const g=GEWEBE[s.gewebe||'baumwolle'];if(!g)throw new Error('Unbekanntes Gewebe: '+s.gewebe+' ('+Object.keys(GEWEBE).join(' ')+')');const lage=G.namen.indexOf(g[0]);return{c:lin(s.farbe||'#888'),c2:lin(s.farbe2||'#ffffff'),a:new T.Vector4(lage,1/(G.masse[lage]*(g[5]||1)),s.rau??g[1],g[2]*(s.relief??1)),b:new T.Vector4(s.metall??g[4]??0,g[3],MUSTER[s.muster||'ohne']??0,s.mass||1),n:new T.Vector4(s.naht??0,s.saum??(OHNESAUM.has(s.gewebe)?0:.018),s.verwaschen??0,s.steppfarbe?1:0),st:lin(s.steppfarbe||'#000')}};
const OHNESAUM=new Set(['tuch','wolle','seide','leder','strick','rippe','feinstrick','fleece','gummi','lack','metall','knopf','sohle','reflex','tweed','glatt']);
const KNIE=D.knochen.findIndex(k=>k[0]==='us_l');
const saumHoehe=l=>l.unten??=(()=>{let h=9;for(const i of statik(l.p).W)h=Math.min(h,l.X[i*3+1]);return h})();
const HALS=D.knochen.findIndex(k=>k[0]==='hals');
const NART=8;
export function kleiderMat(stoffe,{seite=T.DoubleSide,tief=0,bund=-9,unter=[0,0],...x}={}){const S=Array.from({length:NART},(_,i)=>stoffVon(stoffe[i]??stoffe[0],{}));
  const m=new T.MeshStandardMaterial({color:'#fff',roughness:.8,side:seite,shadowSide:T.DoubleSide,...x});const U=m.userData.kleid={uGw:{value:gewebeTex},uC:{value:S.map(s=>s.c)},uC2:{value:S.map(s=>s.c2)},uA:{value:S.map(s=>s.a)},uB:{value:S.map(s=>s.b)},uN:{value:S.map(s=>s.n)},uSt:{value:S.map(s=>s.st)},uTief:{value:new T.Vector4(tief,bund,unter[0],unter[1])}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec2 kuv;attribute vec4 naht;attribute float ao;varying vec2 vK;varying vec3 vNa;varying float vAo;flat varying int vArt;uniform vec4 uTief;`).replace('#include <project_vertex>','#include <project_vertex>\n{float tf=uTief.x+(uTief.z<0.?uTief.z*max(1.-.65*smoothstep(uTief.w+.01,uTief.w+.05,position.y),max(smoothstep(.040,.052,abs(position.x)),step(position.z,-.035)))*step(abs(position.x),position.y<uTief.w-.24?.27:.17):uTief.z*smoothstep(uTief.w,uTief.w+.15,position.y))+(uTief.y<.5?.028:.016)*(1.-smoothstep(uTief.y+.015,uTief.y+.07,position.y))*step(abs(position.x),uTief.y<.5?9.:.25);{vec2 aus=normalize(vec2(position.x,position.z+.015)+1e-5),nq=objectNormal.xz;tf+=.014*smoothstep(.12,-.12,dot(aus,nq))*smoothstep(1.28,1.34,position.y)*step(abs(position.x),.18);}   // Innenseite des Ausschnitts hinter die Haut\nif(tf!=0.){mvPosition.xyz+=normalize(mvPosition.xyz)*tf;gl_Position=projectionMatrix*mvPosition;}}').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kuv;vNa=vec3(naht.xy*.06375,0.);vArt=int(naht.z*255.+.5);vAo=ao;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler2DArray;uniform sampler2DArray uGw;uniform vec3 uC[${NART}],uC2[${NART}],uSt[${NART}];uniform vec4 uA[${NART}],uB[${NART}],uN[${NART}];varying vec2 vK;varying vec3 vNa;varying float vAo;flat varying int vArt;
      float zf_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float kante_(float d,float b,float w){return smoothstep(-w,w,b-abs(d));}
      vec4 kG;vec4 kA,kB,kN;float kH,kPx,kSt;vec2 kDh;`)
    .replace('#include <map_fragment>',`
      kA=uA[vArt];kB=uB[vArt];kN=uN[vArt];kG=texture(uGw,vec3(vK*kA.y,kA.x));kPx=max(length(dFdx(vK)),length(dFdy(vK)));
      vec3 kf=uC[vArt];int mu=int(kB.z+.5);
      if(mu>0){vec2 q=vK/kB.w;float w=kPx/kB.w*.7;vec3 f2=uC2[vArt];float a=0.;
        if(mu==1)a=kante_(fract(q.x/.024)-.5,.22,w/.024);
        else if(mu==2){vec2 r=fract(q/.055)-.5;vec2 b=vec2(kante_(r.x,.17,w/.055),kante_(r.y,.17,w/.055));a=(b.x+b.y)*.5;vec2 r2=fract(q/.055+.5)-.5;kf*=1.-.35*max(kante_(r2.x,.035,w/.055),kante_(r2.y,.035,w/.055));}
        else if(mu==3){vec2 r=q/.022;r.x+=.5*mod(floor(r.y),2.);r=fract(r)-.5;a=smoothstep(.20+w/.022,.20-w/.022,length(r));}
        else if(mu==4){vec2 c0=q/.05;for(int k=0;k<2;k++){vec2 c=c0+float(k)*vec2(.5,.37),i=floor(c),r=fract(c)-.5;float z=zf_(i+float(k)*17.);r-=(vec2(zf_(i+3.1),zf_(i+7.7))-.5)*.35;float l=length(r),an=atan(r.y,r.x)+z*6.;float R=.20*(.72+.28*cos(an*5.))*(.7+.5*z),e=w/.05;float bl=smoothstep(R+e,R-e,l),mi=smoothstep(.055+e,.055-e,l);vec3 fb=k==0?f2:mix(f2,vec3(.9,.65,.15),.6);kf=mix(kf,fb*(.8+.35*l/.2),bl);kf=mix(kf,k==0?vec3(.85,.6,.1):vec3(.35,.12,.05),mi);float bt=smoothstep(.05+e,.05-e,length((r-vec2(.26,-.10))*mat2(.8,.6,-.6,.8)*vec2(.45,1.)));kf=mix(kf,vec3(.10,.26,.10),bt*.9);}}
        else if(mu==5)a=kante_(fract(q.x/.018)-.5,.045,w/.018)*.65;
        else if(mu==6)a=kante_(fract(q.y/.036)-.5,.25,w/.036);
        else if(mu==7){float sp=floor(q.x/.012);float s2=mod(sp,2.)*2.-1.;a=.55*smoothstep(-.2,.2,sin((q.y+s2*q.x)/.0042*3.14159))*(1.-smoothstep(.0012,.004,kPx/kB.w))+.27*smoothstep(.0012,.004,kPx/kB.w);}
        else if(mu==8){vec2 r=step(.5,fract(q/.014));a=(r.x+r.y)*.5;a=mix(a,.5,smoothstep(.25,.6,w/.014));}
        kf=mix(kf,f2,a);}
      float kHell=mix(1.,kG.b*2.,kN.z>0.?1.:.55);kf*=kHell;
      // Naht (Rille) und Steppstiche
      float dn=vNa.x,dr=vNa.y,rl=exp(-dn*dn/(.0011*.0011+kPx*kPx*.5));float sb=max(.0007,kPx*.55);
      float st=0.;if(kN.x>.5&&vNa.x<.06){st=kante_(dn-.0032,sb*.6,sb*.6);if(kN.x>1.5)st=max(st,kante_(dn-.0088,sb*.6,sb*.6));}
      if(kN.y>.0&&dr<.06){st=max(st,kante_(dr-kN.y,sb*.6,sb*.6));if(kN.x>1.5)st=max(st,kante_(dr-.004,sb*.6,sb*.6));}
      st*=mix(smoothstep(.12,.32,abs(fract((vK.x+vK.y)*230.)-.5)*2.),.75,smoothstep(.0008,.002,kPx))*(1.-smoothstep(.0015,.006,kPx)*.6);kSt=st;
      kf*=1.-.32*rl*step(dn,.05);kf=mix(kf,kN.w>.5?uSt[vArt]:kf*.62,st*.85);
      if(kN.z>0.){float ab=smoothstep(.006,.0,dn)+smoothstep(.005,.0,dr);float z=texture(uGw,vec3(vK*2.3,9.)).b*2.-1.;kf=mix(kf,kf*.5+vec3(.42,.47,.55),clamp(kN.z*(ab*.30+z*.8),0.,.6));}
      kf*=mix(.72,1.,pow(vAo,.7));
      diffuseColor.rgb*=kf;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(kA.z+(kG.a-.5)*1.2+st*.1,.05,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=kB.x;')
    .replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(vK),uy=dFdy(vK);vec3 n0=normal;vec3 q1=cross(py,n0),q0=cross(n0,px);vec3 tu=q1*ux.x+q0*uy.x,tv=q1*ux.y+q0*uy.y;float mm=max(dot(tu,tu),dot(tv,tv));float sc=mm==0.?0.:inversesqrt(mm)*faceDirection;
      vec2 nx=(kG.xy*2.-1.)*kA.w;normal=normalize(n0+(tu*nx.x+tv*nx.y)*sc);
      // Nahtrille und Saumwulst aus den Abstandsfeldern
      float hh=-.0016*exp(-vNa.x*vNa.x/(.0019*.0019))*step(vNa.x,.05)+(kN.y>0.?.0007*smoothstep(kN.y+.0015,kN.y-.0015,vNa.y):0.)-.0005*kSt;float hs=1.-smoothstep(.0012,.0045,kPx);if(hs>0.){vec2 dh=vec2(dFdx(hh),dFdy(hh))*hs;float det=dot(px,q1);normal=normalize(abs(det)*normal-sign(det)*(dh.x*q1+dh.y*q0));}}`)
    .replace('#include <aomap_fragment>',`float kAo=mix(.42,1.,vAo);reflectedLight.indirectDiffuse*=kAo;reflectedLight.indirectSpecular*=kAo*kAo;`)
    .replace('#include <opaque_fragment>',`{float fl=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.5);outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*fl*kB.y*(1.3-diffuseColor.rgb*.6);}
      #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'kleidv11';return m}
// Innenseite des Stoffs: eigenes schlichtes Netz auf derselben Geometrie. Die teure Außenseite wird so nur einmal je Bildpunkt gerechnet (rund 40 % schneller als zweiseitig).
const VLAGE=(()=>{const s={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>\n#include <begin_vertex>',fragmentShader:''};kleiderMat({0:{farbe:'#888'}}).onBeforeCompile(s);return s.vertexShader.split('#include <project_vertex>')[1].split('#include <begin_vertex>')[0]})();
function innen(fig,m){const U=m.material.userData.kleid,f=new T.MeshStandardMaterial({roughness:1,side:T.BackSide});f.onBeforeCompile=s=>{s.uniforms.uTief=U.uTief;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;uniform vec4 uTief;').replace('#include <project_vertex>','#include <project_vertex>'+VLAGE+'\nmvPosition.xyz+=normalize(mvPosition.xyz)*.013;gl_Position=projectionMatrix*mvPosition;vAo=ao;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.65,.95,vAo);')};f.customProgramCacheKey=()=>'kleidinnen6';
  const b=new T.SkinnedMesh(m.geometry,f);b.bindMode='detached';b.bind(fig.skelett,new T.Matrix4());b.frustumCulled=false;b.receiveShadow=true;b.name=m.name+'_innen';b.renderOrder=.01;const vor=m.onBeforeRender;b.onBeforeRender=function(r,sz,kam){vor.call(m,r,sz,kam);f.color.copy(U.uC.value[0]);if(U.uB.value[0].z)f.color.lerp(U.uC2.value[0],.3);if(m.material.color)f.color.multiply(m.material.color)};m.add(b);m.userData.innen=b}
// ======================================================================= Anpassen an die Figur
const d16=(b,sp,Typ)=>{const n=b.length/2,z=n/sp,o=new Typ(n);for(let c=0,q=0;c<sp;c++){let x=0;for(let i=0;i<z;i++,q++){const v=b[q]|b[q+n]<<8;x+=v&1?-(v+1>>1):v>>1;o[i*sp+c]=x}}return o};
const d8=(b,sp)=>{const n=b.length,z=n/sp,o=new Uint8Array(n);for(let c=0,q=0;c<sp;c++){let x=0;for(let i=0;i<z;i++,q++)o[i*sp+c]=x=x+b[q]&255}return o};
// Paket erst bei Gebrauch entpacken
const auf=p=>{if(p._auf)return p;p._auf=1;const pal=d16(p.pal,3,Uint16Array),pi=d16(p.pi,1,Uint16Array),nh=p.huelle;p.refs=new Uint16Array(nh*3);p.bary=new Float32Array(nh*2);for(let i=0;i<nh;i++){for(let c=0;c<3;c++)p.refs[i*3+c]=pal[pi[i]*3+c];p.bary[i*2]=p.b8[i]/255;p.bary[i*2+1]=p.b8[i+nh]/255}
  p.versatz=d16(p.versatz,3,Int16Array);p.aRefs=d16(p.aRefs,3,Uint16Array);p.aBary=d16(p.aBary,2,Int16Array);p.aHoch=d16(p.aHoch,1,Int16Array);p.si=d8(p.si,4);p.sw=d8(p.sw,4);p.ao=d8(p.ao,1).map(x=>x*4.0476);p.von=d16(p.von,1,Uint16Array);p.uv=d16(p.uv,2,Int16Array);const n3=d8(p.naht,3),nz=p.zeichen;p.naht=new Uint8Array(nz*4);for(let i=0;i<nz;i++)for(let c=0;c<3;c++)p.naht[i*4+c]=n3[i*3+c];
  const b=p.index,n=b.length/2;p.index=new Uint16Array(n);for(let i=0,hw=0;i<n;i++){const x=hw-(b[i]|b[i+n]<<8);p.index[i]=x;if(x===hw)hw++}return p};
// Skelettgewichte rund um Hals und Schultern mitteln: springende Gewichte zerren den Halsausschnitt sonst in Zacken, sobald sich die Schulter bewegt
function gewichteGlatt(p,runden=20){if(/^(schuh|hose|rock|beiwerk)$/.test(p.art||''))return;const n=p.punkte,F=p.index.subarray(0,p.teil[0]),W=new Uint32Array(F.length);for(let i=0;i<F.length;i++)W[i]=p.von[F[i]];const nb=l_nachbar(W,n),nh=p.huelle,I=[],G=[];
  for(let i=0;i<n;i++){if(nb.ab[i+1]===nb.ab[i])continue;const v=(i<nh?p.refs[i*3]:p.refs[p.aRefs[(i-nh)*3]*3])*3,x=Math.abs(D.pos[v]),y=D.pos[v+1],g=clamp((y-4.3)/.5,0,1)*clamp((1.75-x)/.5,0,1);if(g>.02){I.push(i);G.push(g)}}
  if(!I.length)return;const A=new Map();for(const i of I)for(let c=0;c<4;c++)if(p.sw[i*4+c])A.set(p.si[i*4+c],0);const K=[...A.keys()],kn=K.length,nr=new Map(K.map((k,i)=>[k,i])),U=new Float32Array(n*kn);for(let i=0;i<n;i++)for(let c=0;c<4;c++){const k=nr.get(p.si[i*4+c]);if(k!==undefined)U[i*kn+k]+=p.sw[i*4+c]/255}
  const V=new Float32Array(I.length*kn);for(let r=0;r<runden;r++){I.forEach((i,j)=>{const a=nb.ab[i],e=nb.ab[i+1];for(let k=0;k<kn;k++){let m=0;for(let q=a;q<e;q++)m+=U[nb.n[q]*kn+k];V[j*kn+k]=U[i*kn+k]*(1-.6*G[j])+m/(e-a)*.6*G[j]}});I.forEach((i,j)=>{for(let k=0;k<kn;k++)U[i*kn+k]=V[j*kn+k]})}
  for(const i of I){const l=K.map((k,q)=>[U[i*kn+q],k]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=l.reduce((a,b)=>a+b[0],0)||1;let rest=255;for(let c=0;c<4;c++){const w=l[c]?Math.min(rest,Math.round(l[c][0]/s*255)):0;p.si[i*4+c]=l[c]?l[c][1]:0;p.sw[i*4+c]=w;rest-=w}p.sw[i*4]+=rest}}
const geoCache=new Map(),idxCache=new Map(),statik=p=>p._st??=(()=>{gewichteGlatt(p);const a=(x,n,no)=>new T.BufferAttribute(x,n,no),nz=p.zeichen,si=new Uint8Array(nz*4),sw=new Uint8Array(nz*4),ao=new Uint8Array(nz);for(let i=0;i<nz;i++){const v=p.von[i];for(let c=0;c<4;c++){si[i*4+c]=p.si[v*4+c];sw[i*4+c]=p.sw[v*4+c]}ao[i]=p.ao[v]}const uv=new Float32Array(nz*2);for(let i=0;i<nz*2;i++)uv[i]=p.uv[i]/5000;const F=p.index.subarray(0,p.teil[0]),W=new Uint32Array(F.length);for(let i=0;i<F.length;i++)W[i]=p.von[F[i]];
  return{si:a(si,4),sw:a(sw,4,true),ao:a(ao,1,true),uv:a(uv,2),naht:a(p.naht,4,true),W}})();
// Raumraster über Punkte einer Lage (für die Abstandsprüfung zwischen Lagen)
const RZ=.022,rkey=(x,y,z)=>(Math.floor(x/RZ)+512)*1048576+(Math.floor(y/RZ)+512)*1024+Math.floor(z/RZ)+512;
const rasterVon=(X,n,aus)=>{const m=new Map();for(let i=0;i<n;i+=3){if(aus&&aus[i/3])continue;const k=rkey(X[i],X[i+1],X[i+2]),a=m.get(k);if(a)a.push(i);else m.set(k,[i])}return m};
const raster=l=>l.ra??=rasterVon(l.X,l.X.length),rasterGrund=l=>l.rg??=rasterVon(l.X,l.p.huelle*3,l.p.art==='schuh'?null:lose(l.p).z);   // Grund: ohne aufgesetzte Schlaufen und Taschen
// lose Teile (Kragen, Knoten, Riemen, Schnallen): alles, was nicht am größten Stoffstück hängt; bei Beiwerk alles
const lose=p=>p._lose??=(()=>{const n=p.huelle,u=new Uint32Array(n);for(let i=0;i<n;i++)u[i]=i;const f=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i},{W}=statik(p);for(let i=0;i<W.length;i+=3){if(W[i]>=n||W[i+1]>=n||W[i+2]>=n)continue;const a=f(W[i]),b=f(W[i+1]),c=f(W[i+2]);u[b]=a;u[f(c)]=a}const g=new Map();for(let i=0;i<n;i++){const a=f(i);g.set(a,(g.get(a)||0)+1)}const bw=p.art==='beiwerk'||/^(guertel|hosentraeger)$/.test(p.id.slice(0,-2)),m=bw?1e9:Math.max(...g.values())*.45,l=[],z=new Uint8Array(n),ho=new Map();for(let i=0;i<n;i++){const a=f(i),y=D.pos[p.refs[i*3]*3+1],e=ho.get(a);if(!e)ho.set(a,[y,y]);else{if(y<e[0])e[0]=y;if(y>e[1])e[1]=y}}let hm=0;for(const e of ho.values())hm=Math.max(hm,e[1]-e[0]);for(let i=0;i<n;i++){const a=f(i),e=ho.get(a);if(g.get(a)<m||(!p.art&&e[1]-e[0]<hm*.55)){z[i]=1;l.push(i)}}return{z,l,gr:Uint32Array.from(l,i=>bw?0:f(i))}})();
// zusammenhängend verschieben: jeder Punkt folgt dem gewichteten Mittel der Hebung in seiner Umgebung, Form und Dicke bleiben
const GZ=.030;
function schiebeLose(X,No,L,lage,marge,weg){const R=raster(lage),Q=lage.X,M=lage.No,{l,gr}=L;for(let runde=0;runde<3;runde++){const Z=new Map(),gk=(a,x,y,z)=>a+':'+Math.floor(x/GZ)+','+Math.floor(y/GZ)+','+Math.floor(z/GZ);let ja=0;
  l.forEach((i,q)=>{const x=X[i*3],y=X[i*3+1],z=X[i*3+2];let sw=0,h=0,a=0,b=0,c=0;for(let g=-1;g<2;g++)for(let f=-1;f<2;f++)for(let e=-1;e<2;e++){const o=R.get(rkey(x+g*RZ,y+f*RZ,z+e*RZ));if(o)for(const j of o){if(No[i*3]*M[j]+No[i*3+1]*M[j+1]+No[i*3+2]*M[j+2]<.3)continue;const p=x-Q[j],q=y-Q[j+1],r=z-Q[j+2],k=p*p+q*q+r*r;if(k>RZ*RZ*2)continue;const w=1/(k*k+1e-10);sw+=w;h+=w*(p*M[j]+q*M[j+1]+r*M[j+2]);a+=w*M[j];b+=w*M[j+1];c+=w*M[j+2]}}
    if(!sw)return;const n=Math.min(.04,Math.max(0,marge-h/sw*weg)),ln=Math.hypot(a,b,c)||1;if(n>0)ja=1;const g=1+n*400,k=gk(gr[q],x,y,z);let e=Z.get(k);if(!e)Z.set(k,e=[0,0,0,0,0,0,0]);e[0]+=g;e[1]+=g*n*a/ln*weg;e[2]+=g*n*b/ln*weg;e[3]+=g*n*c/ln*weg;e[4]+=g*x;e[5]+=g*y;e[6]+=g*z});
  if(!ja)return;l.forEach((i,q)=>{const x=X[i*3],y=X[i*3+1],z=X[i*3+2];let s=0,a=0,b=0,c=0;for(let g=-2;g<3;g++)for(let f=-2;f<3;f++)for(let e=-2;e<3;e++){const o=Z.get(gk(gr[q],x+g*GZ,y+f*GZ,z+e*GZ));if(!o)continue;const p=x-o[4]/o[0],t=y-o[5]/o[0],r=z-o[6]/o[0],w=o[0]*Math.exp(-(p*p+t*t+r*r)/(2*.020*.020));s+=w;a+=w*o[1]/o[0];b+=w*o[2]/o[0];c+=w*o[3]/o[0]}if(s>1e-6){X[i*3]+=a/s;X[i*3+1]+=b/s;X[i*3+2]+=c/s}})}}
// Nachbarn je Punkt (einmal je Netz)
const nbNr=new WeakMap(),l_nachbar=(W,nh)=>{let ka=nbNr.get(W);if(!ka)nbNr.set(W,ka=new Map());let e=ka.get(nh);if(e)return e;const z=new Uint32Array(nh+1);for(let i=0;i<W.length;i+=3)for(let k=0;k<3;k++){const a=W[i+k],b=W[i+(k+1)%3];if(a<nh&&b<nh){z[a+1]++;z[b+1]++}}for(let i=0;i<nh;i++)z[i+1]+=z[i];const n=new Uint32Array(z[nh]),p=z.slice(0,nh);for(let i=0;i<W.length;i+=3)for(let k=0;k<3;k++){const a=W[i+k],b=W[i+(k+1)%3];if(a<nh&&b<nh){n[p[a]++]=b;n[p[b]++]=a}}ka.set(nh,e={ab:z,n});return e};
// lose Teile machen die Verschiebung des darunterliegenden eigenen Stoffs mit (V = Lage vorher); sonst versänke eine Kapuze in der angehobenen Jacke
function folgeLose(X,V,L,nh){if(!L.l.length||L.l.length>=nh)return;const z=L.z,m=new Map();for(let i=0;i<nh;i++){if(z[i])continue;const k=rkey(V[i*3],V[i*3+1],V[i*3+2]),a=m.get(k);if(a)a.push(i*3);else m.set(k,[i*3])}
  for(const i of L.l){const x=V[i*3],y=V[i*3+1],q=V[i*3+2];let s=0,a=0,b=0,c=0;for(let r=1;r<4&&!s;r++)for(let g=-r;g<=r;g++)for(let f=-r;f<=r;f++)for(let e=-r;e<=r;e++){const o=m.get(rkey(x+g*RZ,y+f*RZ,q+e*RZ));if(o)for(const j of o){const p=x-V[j],t=y-V[j+1],u=q-V[j+2],w=Math.exp(-(p*p+t*t+u*u)/(2*.016*.016))+1e-9;s+=w;a+=w*(X[j]-V[j]);b+=w*(X[j+1]-V[j+1]);c+=w*(X[j+2]-V[j+2])}}
    if(s){X[i*3]+=a/s;X[i*3+1]+=b/s;X[i*3+2]+=c/s}}}
// hebt X über die innere Lage (weg=+1) bzw. zieht X unter die äußere Lage (weg=-1)
function schiebe(X,No,nh,W,lage,marge,weg,frei){const R=weg<0?rasterGrund(lage):raster(lage),Q=lage.X,M=lage.No,d=new Float32Array(nh),v=new Float32Array(nh*3),tr=new Uint8Array(nh);let ja=0,yu=1e9,yo=-1e9;for(let i=1;i<Q.length;i+=3){if(Q[i]<yu)yu=Q[i];if(Q[i]>yo)yo=Q[i]}
  for(let i=0;i<nh;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2];if(frei[i]||y<yu-RZ||y>yo+RZ)continue;let sw=0,h=0,a=0,b=0,c=0;for(let g=-1;g<2;g++)for(let f=-1;f<2;f++)for(let e=-1;e<2;e++){const l=R.get(rkey(x+g*RZ,y+f*RZ,z+e*RZ));if(l)for(const j of l){if(No[i*3]*M[j]+No[i*3+1]*M[j+1]+No[i*3+2]*M[j+2]<.15)continue;const p=x-Q[j],q=y-Q[j+1],r=z-Q[j+2],k=p*p+q*q+r*r;if(k>RZ*RZ*2)continue;const w=1/(k*k+1e-10);sw+=w;h+=w*(p*M[j]+q*M[j+1]+r*M[j+2]);a+=w*M[j];b+=w*M[j+1];c+=w*M[j+2]}}
    if(!sw)continue;tr[i]=1;h/=sw;const l=Math.hypot(a,b,c)||1;v[i*3]=a/l*weg;v[i*3+1]=b/l*weg;v[i*3+2]=c/l*weg;const n=marge-h*weg;if(n>0){d[i]=Math.min(n,.05);if(n>ja)ja=n}}
  if(!ja)return 0;
  // Rückseiten (Futter, Kragenunterseite, Saumumschlag) gehen mit der nächstgelegenen Vorderseite mit
  {const m=new Map();for(let i=0;i<nh;i++)if(tr[i]){const k=rkey(X[i*3],X[i*3+1],X[i*3+2]),a=m.get(k);if(a)a.push(i);else m.set(k,[i])}const nd=[];for(let i=0;i<nh;i++){if(tr[i]||frei[i])continue;const x=X[i*3],y=X[i*3+1],z=X[i*3+2];let sw=0,s=0,a=0,b=0,c=0;for(let g=-1;g<2;g++)for(let f=-1;f<2;f++)for(let e=-1;e<2;e++){const l=m.get(rkey(x+g*RZ,y+f*RZ,z+e*RZ));if(l)for(const j of l){const p=x-X[j*3],q=y-X[j*3+1],r=z-X[j*3+2],k=p*p+q*q+r*r;if(k>.0003)continue;const w=1/(k*k+1e-11);sw+=w;s+=w*d[j];a+=w*v[j*3];b+=w*v[j*3+1];c+=w*v[j*3+2]}}if(sw&&s>0)nd.push([i,s/sw,a,b,c])}for(const [i,s,a,b,c] of nd){const l=Math.hypot(a,b,c)||1;d[i]=s;v[i*3]=a/l;v[i*3+1]=b/l;v[i*3+2]=c/l}}
  // Schub erst ausweiten, dann mitteln: der Stoff hebt sich als Fläche, nicht Punkt für Punkt
  for(let i=0;i<nh;i++)for(let k=0;k<3;k++)v[i*3+k]*=d[i];
  const nb=l_nachbar(W,nh),s=new Float32Array(nh),vs=new Float32Array(nh*3);
  for(let r=0;r<3;r++){s.set(d);vs.set(v);for(let i=0;i<nh;i++){let m=d[i],w=-1;for(let q=nb.ab[i];q<nb.ab[i+1];q++){const o=nb.n[q];if(d[o]>m){m=d[o];w=o}}if(w>=0){s[i]=m;for(let k=0;k<3;k++)vs[i*3+k]=v[w*3+k]}}d.set(s);v.set(vs)}
  for(let r=0;r<7;r++){vs.set(v);for(let i=0;i<nh;i++){const a=nb.ab[i],e=nb.ab[i+1];if(e===a)continue;for(let k=0;k<3;k++){let m=0;for(let q=a;q<e;q++)m+=v[nb.n[q]*3+k];vs[i*3+k]=v[i*3+k]*.4+m/(e-a)*.6}}v.set(vs)}
  for(let i=0;i<nh*3;i++)X[i]+=v[i];return ja}
// Stoff spannt sich glatt über die Brust, statt jeder Einzelheit der Haut zu folgen
const BRUST=[1,-1].map(sg=>{const l=[];for(let v=0;v<13380;v++){const x=D.pos[v*3]*sg,y=D.pos[v*3+1];if(x>.4&&x<1.7&&y>1&&y<4.5&&D.pos[v*3+2]>.3)l.push(v)}return l});
function buesteGlatt(X,W,nh,P){const nb=l_nachbar(W,nh),R=.06;for(const l of BRUST){let sp=l[0];for(const v of l)if(P[v*3+2]>P[sp*3+2])sp=v;const x=P[sp*3],y=P[sp*3+1],z=P[sp*3+2],I=[],G=[];for(let i=0;i<nh;i++){const d=Math.hypot(X[i*3]-x,X[i*3+1]-y,X[i*3+2]-z);if(d<R&&nb.ab[i+1]>nb.ab[i]){I.push(i);G.push(Math.min(1,(1-d/R)*2)*.65)}}
    const N=new Float32Array(I.length*3);for(let r=0;r<60;r++){I.forEach((i,j)=>{const a=nb.ab[i],e=nb.ab[i+1];for(let k=0;k<3;k++){let m=0;for(let q=a;q<e;q++)m+=X[nb.n[q]*3+k];N[j*3+k]=X[i*3+k]*(1-G[j])+m/(e-a)*G[j]}});I.forEach((i,j)=>{for(let k=0;k<3;k++)X[i*3+k]=N[j*3+k]})}}}
// Kragen, Revers und Halsausschnitt: das Anheben über andere Lagen macht ihre Kanten zackig. Taubin-Glättung (glättet Zacken, ohne einzulaufen);
// Randpunkte mitteln nur entlang des Randes, damit der Ausschnitt nicht wandert
const RAND=new WeakMap(),randVon=(W,nh)=>{let ka=RAND.get(W);if(!ka)RAND.set(W,ka=new Map());let r=ka.get(nh);if(r)return r;const m=new Map();for(let i=0;i<W.length;i+=3)for(let k=0;k<3;k++){const a=W[i+k],b=W[i+(k+1)%3];if(a>=nh||b>=nh)continue;const s=a<b?a*65536+b:b*65536+a;m.set(s,(m.get(s)||0)+1)}r=new Map();for(const [s,c] of m){if(c!==1)continue;const a=Math.floor(s/65536),b=s%65536;(r.get(a)||r.set(a,[]).get(a)).push(b);(r.get(b)||r.set(b,[]).get(b)).push(a)}ka.set(nh,r);return r};
function kragenGlatt(X,W,nh,R,A,ab,runden){const nb=l_nachbar(W,ab),rd=randVon(W,ab),I=[],G=[],st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  for(let i=0;i<ab;i++){if(nb.ab[i+1]-nb.ab[i]<4)continue;const v=(i<nh?R[i*3]:R[A[(i-nh)*3]*3])*3,x=Math.abs(D.pos[v]),y=D.pos[v+1],z=D.pos[v+2];const w=Math.max(st(4.1,4.7,y)*st(2.3,1.6,x),st(1.7,1.2,x)*st(.2,.6,z)*st(-1.5,-.5,y),rd.has(i)?.8:0);if(w>.02){I.push(i);G.push(w)}}
  const Nn=new Float32Array(I.length*3);for(let r=0;r<runden*2;r++){const f=r&1?-.61:.6;I.forEach((i,j)=>{const e=rd.get(i);for(let k=0;k<3;k++){let m=0,n=0;if(e&&e.length===2){m=X[e[0]*3+k]+X[e[1]*3+k];n=2}else for(let q=nb.ab[i];q<nb.ab[i+1];q++){m+=X[nb.n[q]*3+k];n++}Nn[j*3+k]=X[i*3+k]+(m/n-X[i*3+k])*f*G[j]}});I.forEach((i,j)=>{X[i*3]=Nn[j*3];X[i*3+1]=Nn[j*3+1];X[i*3+2]=Nn[j*3+2]})}}
// Punkte eines Schnitts auf der Figur. dick: gleichmäßiges Abheben (m); innen/aussen: bereits berechnete Lagen {X,No,rein}
export function punkte(p,P,dick=0,innen=[],aussen=[],haut=null){const nh=p.huelle,n=p.punkte,X=new Float32Array(n*3),{refs:R,bary:B,versatz:O}=p;
  for(let i=0;i<nh;i++){const a=B[i*2],b=B[i*2+1],c=1-a-b,u=R[i*3]*3,v=R[i*3+1]*3,w=R[i*3+2]*3;for(let k=0;k<3;k++)X[i*3+k]=P[u+k]*a+P[v+k]*b+P[w+k]*c+O[i*3+k]/10000}
  const {W}=statik(p),No=new Float32Array(n*3);const nor=()=>{No.fill(0);for(let i=0;i<W.length;i+=3){const a=W[i]*3,b=W[i+1]*3,c=W[i+2]*3,ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],vx=X[c]-X[a],vy=X[c+1]-X[a+1],vz=X[c+2]-X[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of [a,b,c]){No[q]+=x;No[q+1]+=y;No[q+2]+=z}}for(let i=0;i<n*3;i+=3){const l=Math.hypot(No[i],No[i+1],No[i+2])||1;No[i]/=l;No[i+1]/=l;No[i+2]/=l}};
  if(dick||innen.length||aussen.length||haut||n>nh)nor();if(dick)for(let i=0;i<nh*3;i++)X[i]+=No[i]*dick;
  const lo=innen.length+aussen.length||haut?lose(p):null,mg=p.lagenabstand||(p.art==='schuh'||p.art==='hose'?.005:.007);if(haut){const V=X.slice(0,nh*3);schiebe(X,No,nh,W,haut,.0028,1,lo.z);folgeLose(X,V,lo,nh);nor()}for(const l of innen){const V=X.slice(0,nh*3);if(schiebe(X,No,nh,W,l,mg,1,lo.z)>.002){nor();schiebe(X,No,nh,W,l,mg*.8,1,lo.z)}folgeLose(X,V,lo,nh);if(!/^(hoodie|parka)/.test(p.id))schiebeLose(X,No,lo,l,p.art==='beiwerk'?.004:mg+.004,1);nor()}for(const l of aussen){schiebe(X,No,nh,W,l,.004,-1,lo.z);nor()}
  if(p.id.endsWith('_w')&&!/^(schuh|hose|rock|beiwerk)$/.test(p.art||'')){buesteGlatt(X,W,nh,P);nor();if(haut){schiebe(X,No,nh,W,haut,.0024,1,lo.z);nor()}}
  let kr=0;if(!/^(schuh|hose|rock|beiwerk)$/.test(p.art||'')&&!/^(socken|knie|strumpf|legg|krawatte|fliege|guertel)/.test(p.id)){kr=/^(tshirt|pullover|tanktop)_/.test(p.id)&&!innen.some(l=>l.p&&!/^(schuh|hose|rock|beiwerk)$/.test(l.p.art||''))?0:1;if(kr){kragenGlatt(X,W,nh,R,p.aRefs,nh,innen.length>2?15:9);nor()}}   // Rundhals als unterste Lage liegt schon glatt, dort machte die Glättung den Ausschnitt erst zackig
  const na=n-nh,A=p.aRefs,C=p.aBary,H=p.aHoch;
  if(na){for(let i=0;i<na;i++){const a=C[i*2]/2000,b=C[i*2+1]/2000,c=1-a-b,u=A[i*3]*3,v=A[i*3+1]*3,w=A[i*3+2]*3,h=H[i]/20000,a1=clamp(a,0,1),b1=clamp(b,0,1),c1=clamp(c,0,1);let nx=No[u]*a1+No[v]*b1+No[w]*c1,ny=No[u+1]*a1+No[v+1]*b1+No[w+1]*c1,nz=No[u+2]*a1+No[v+2]*b1+No[w+2]*c1;const l=Math.hypot(nx,ny,nz)||1,q=(nh+i)*3;X[q]=X[u]*a+X[v]*b+X[w]*c+nx/l*h;X[q+1]=X[u+1]*a+X[v+1]*b+X[w+1]*c+ny/l*h;X[q+2]=X[u+2]*a+X[v+2]*b+X[w+2]*c+nz/l*h}}
  if(kr&&na)kragenGlatt(X,W,nh,R,A,n,4);
  nor();return[X,No]}
const bit=(p,v)=>p.deckt[v>>3]>>(v&7)&1;
const HAND=(x,y,z)=>{const u=[1.18,-1.04,1.63];return((x-4.25)*u[0]+(y-2.46)*u[1]+(z-1.76)*u[2])/2.27>-.35&&x>3.4};
// die Haut selbst als unterste Lage (nur Rumpf und Glieder, ohne Kopf und Hände)
const hautLage=form=>form.kleidHaut??=(()=>{const X=[],No=[],P=form.P,M=form.grobN;if(!M)return null;for(let v=0;v<13380;v++){const y=D.pos[v*3+1],x=Math.abs(D.pos[v*3]);if(y>5.9||y<-7.6||HAND(x,y,D.pos[v*3+2]))continue;X.push(P[v*3],P[v*3+1],P[v*3+2]);No.push(M[v*3],M[v*3+1],M[v*3+2])}return{X:Float32Array.from(X),No:Float32Array.from(No)}})();
// Lagen einer Figur berechnen: liste [{p,dick,rein}] von innen nach außen. rein = in das nächste Stück gesteckt (Hemd in Hose)
const lagen=(form,L)=>{let c=geoCache.get(form);if(!c)geoCache.set(form,c=new Map());const hol=(schl,f)=>{let e=c.get(schl);if(!e){const [X,No]=f();c.set(schl,e={X,No})}return e};const E=[],K=[],haut=hautLage(form);
  const rechne=i=>{if(E[i])return E[i];const l=L[i],inn=[],aus=[];for(let j=0;j<i;j++)if(!/^krawatte/.test(L[j].p.id)&&!(L[j].rein&&L[j].in===i)&&!(l.p.art==='schuh'&&!/^(jeans|stoff|arbeits|jogg|schlag|socken|knie|strumpf|legg)/.test(L[j].p.id)))inn.push(j);if(l.rein)aus.push(l.in);const a=inn.map(rechne),b=aus.map(rechne);K[i]=l.p.id+'|'+(l.dick||0)+'('+inn.map(j=>K[j])+'/'+aus.map(j=>K[j])+')';const e=hol(K[i],()=>punkte(l.p,form.P,l.dick||0,a,b,l.p.art==='schuh'||l.p.art==='beiwerk'?null:haut));e.p=l.p;return E[i]=e};
  L.forEach((l,i)=>{if(l.rein){const a=l.rein===true?'hose':l.rein;l.in=L.findIndex((q,j)=>j>i&&(q.p.art===a||q.p.id.slice(0,-2)===a))}if(l.in<0)l.rein=false});return L.map((_,i)=>rechne(i))};
// Netz für ein Kleidungsstück; aussen = Schnitte, die darüber liegen (verdeckte Flächen entfallen)
let lnr=0;
const schaftOben=l=>l.schaft??=(()=>{let h=-9;for(const i of statik(l.p).W)h=Math.max(h,l.X[i*3+1]);return h})();
const hoechst=l=>{if(l.p.art==='schuh')return schaftOben(l);const C=[...bund(l).C].sort((a,b)=>a-b);return C[18]};
// Oberkante des Bundes ringsum (für hineingesteckte Hemden)
const bund=l=>l.bund??=(()=>{const X=l.X,z=l.p?lose(l.p).z:null,n=l.p.huelle,B=new Float32Array(36).fill(-9),R=new Float32Array(36);let cz=0,k=0;for(let i=0;i<n;i++)if(!z[i]){cz+=X[i*3+2];k++}cz/=k;for(let i=0;i<n;i++){if(z[i])continue;const x=X[i*3],q=X[i*3+2]-cz,b=Math.floor((Math.atan2(x,q)/(2*Math.PI)+1)*36)%36;B[b]=Math.max(B[b],X[i*3+1]);if(X[i*3+1]>B[b]-.12)R[b]=Math.max(R[b],Math.hypot(x,q))}const C=B.map((_,i)=>Math.min(B[(i+35)%36],B[i],B[(i+1)%36]));return{C,R,cz}})();
export function kleidGeo(p,lage,aussen=[],rein=false){const e=lage.puffer??=(()=>{const {X,No}=lage,nz=p.zeichen,a=new Float32Array(nz*3),b=new Float32Array(nz*3);for(let i=0;i<nz;i++){const v=p.von[i]*3;for(let q=0;q<3;q++){a[i*3+q]=X[v+q];b[i*3+q]=No[v+q]}}return{pos:new T.BufferAttribute(a,3),nor:new T.BufferAttribute(b,3)}})();
  const s=statik(p),g=new T.BufferGeometry();g.setAttribute('position',e.pos);g.setAttribute('normal',e.nor);g.setAttribute('kuv',s.uv);g.setAttribute('naht',s.naht);g.setAttribute('ao',s.ao);g.setAttribute('skinIndex',s.si);g.setAttribute('skinWeight',s.sw);
  const ik=p.id+'<'+aussen.map(q=>q.id).join()+(rein?'r'+(rein.nr??=++lnr):'');let ix=idxCache.get(ik);if(!ix){let f=p.index.subarray(0,p.teil[0]),h=p.index.subarray(p.teil[0]);if(aussen.length||rein){const zu=new Uint8Array(p.punkte);for(let i=0;i<p.huelle;i++)zu[i]=aussen.some(q=>bit(q,p.refs[i*3])&&bit(q,p.refs[i*3+1])&&bit(q,p.refs[i*3+2]))?1:0;if(!/^krawatte/.test(p.id)){const {l,gr}=lose(p),off=new Set();l.forEach((i,q)=>{if(!zu[i])off.add(gr[q])});l.forEach((i,q)=>{if(off.has(gr[q]))zu[i]=0})}if(rein&&rein.p.art==='schuh'){const X=lage.X,h=schaftOben(rein);for(let i=0;i<p.huelle;i++)if(X[i*3+1]<h-.010)zu[i]=1}else if(rein){const {C,R,cz}=bund(rein),X=lage.X;for(let i=0;i<p.huelle;i++){const x=X[i*3],q=X[i*3+2]-cz,b=Math.floor((Math.atan2(x,q)/(2*Math.PI)+1)*36)%36;if(X[i*3+1]<C[b]-.004&&Math.hypot(x,q)<R[b]+.06)zu[i]=1}}for(let i=p.huelle,j=0;i<p.punkte;i++,j++)zu[i]=zu[p.aRefs[j*3]]&zu[p.aRefs[j*3+1]]&zu[p.aRefs[j*3+2]];const wahl=x=>{const o=[];for(let i=0;i<x.length;i+=3)if(!(zu[p.von[x[i]]]&zu[p.von[x[i+1]]]&zu[p.von[x[i+2]]]))o.push(x[i],x[i+1],x[i+2]);return o};f=wahl(f);h=wahl(h)}
    const u=new (p.zeichen<65536?Uint16Array:Uint32Array)(f.length+h.length);u.set(f);u.set(h,f.length);ix=new T.BufferAttribute(u,1);ix.teil=[f.length,h.length];idxCache.set(ik,ix)}g.setIndex(ix);return g}
// am Hals reicht die Haut ein paar Punkte weit unter den Stoff, sonst sieht man ihre gezackte Schnittkante im Ausschnitt
const HALSPKT=(()=>{const q=quadsVon('body'),m=new Map();for(let f=0;f<q.length;f+=4)for(let c=0;c<4;c++){const v=q[f+c],y=D.pos[v*3+1];if(y<4.3||y>6.2||Math.abs(D.pos[v*3])>1.5)continue;let e=m.get(v);if(!e)m.set(v,e=new Set());for(let k=0;k<4;k++)e.add(q[f+k])}const z=new Map();for(const [v,e] of m)z.set(v,[...e]);return z})();
export function verdeckt(ps){const f0=v=>ps.some(p=>bit(p,v)),f=v=>f0(v)&&(!HALSPKT.has(v)||HALSPKT.get(v).every(f0));f.key='kl'+ps.map(p=>p.id).join();return f}
// ======================================================================= Anziehen
// liste von innen nach außen: [{schnitt, name, stoffe:{0:…,1:…}, dick}]
export function anziehen(fig,liste){const g=fig.o.frau?'w':'m',ps=liste.map(e=>{const s=SCHNITTE.get(e.schnitt);if(!s)throw new Error(`Unbekanntes Kleidungsstück "${e.schnitt}". Vorhanden: ${KLEIDERNAMEN().join(' ')}`);return auf(s[g]||s.m||s.w)});
  const L=liste.map((e,i)=>({p:ps[i],dick:e.dick||0,rein:e.rein||false})),E=lagen(fig.form,L);
  // Oberteile über anderen Oberteilen liegen in der Tiefe (nicht im Ort) etwas weiter vorn, damit Hemdkragen, Krawatte und Falten nicht durchscheinen
  const hals=fig.form.ur?fig.form.ur[HALS][1]-.06:1.4,ist=p=>!p.art&&!/^(socken|knie|strumpf|guertel|hosentr)/.test(p.id),vor=ps.map((p,i)=>{if(!ist(p))return 0;const n=ps.slice(0,i).filter(ist).length;const kr=ps.slice(0,i).some(q=>/^krawatte/.test(q.id)),w=ps.some(q=>/^weste/.test(q.id));return n?.006*n+(kr?(w?.012:.009)+.016*Math.max(0,Math.min(1,Math.max(fig.o.bauch||0,fig.o.gewicht||0))):0):0});
  liste.forEach((e,i)=>{const lang=ps.slice(i+1).some(p=>/^(mantel|parka|laborkittel|gehrock|abendkleid|kleid|kittel|daunen)/.test(p.id)),drueber=ps.slice(i+1).some(p=>!p.art);const m=fig.netzTeil(e.name||e.schnitt,kleidGeo(ps[i],E[i],ps.slice(i+1),L[i].rein?E[L[i].in]:false),kleiderMat(e.stoffe,{seite:T.FrontSide,tief:Math.min(.0021,.0007*(liste.length-1-i)),bund:L[i].rein?hoechst(E[L[i].in]):-9,unter:ps[i].art==='hose'||ps[i].art==='rock'?[lang?.030:drueber&&!L.some(l=>l.rein&&l.in===i&&!ps.slice(i+1).some(p=>!p.art))?.014:0,Math.max(fig.form.ur?fig.form.ur[KNIE][1]:.5,saumHoehe(E[i])+.06)]:vor[i]?[-vor[i],hals]:[0,0]}));m.userData.kleid=e;m.renderOrder=-(i+1)*.01;innen(fig,m)});
  // Fußboden: tiefster Punkt der Schuhe, barfuß der Fußsohle
  let lo=1,schuh=null;liste.forEach((e,i)=>{if(ps[i].art!=='schuh')return;schuh=e;const X=E[i].X;for(let k=1;k<X.length;k+=3)if(X[k]<lo)lo=X[k]});if(!schuh){const P=fig.form.P;for(let v=0;v<13380;v++)if(P[v*3+1]<lo)lo=P[v*3+1];if(liste.some(e=>/^(socken|knie|strumpf)/.test(e.schnitt)))lo-=.0015}fig.sohle=-lo;
  // bekannte Teilenamen: oben, unten, schuhe, sohle (zeigen auf die äußersten Stücke)
  const t=fig.teile,setz=(k,e)=>{if(e&&!t[k])t[k]=t[e.name||e.schnitt]};const last=f=>liste.filter((e,i)=>f(ps[i])).pop();setz('schuhe',schuh);setz('sohle',schuh);setz('unten',last(p=>['hose','rock','kleid'].includes(p.art)));setz('oben',last(p=>!['hose','rock','schuh','beiwerk'].includes(p.art)&&!/^(socken|knie|strumpf|guertel|hosentr)/.test(p.id)));return ps}
// Einstieg aus mensch.js: true = angezogen, false = alte Übergangskleidung nehmen (kleidung:'alt')
export function kleiden(fig,o){if(o.kleidung==='alt')return false;const w=auswahl(o),ps=anziehen(fig,w.teile);fig.verdecke([verdeckt(ps)]);
  if(w.hut)o.hut=hutBauen(fig,w.hut,kleiderMat);else if(typeof o.hut==='string')o.hut=undefined;   // Haare unter der Hutkante anlegen (haare.js)
  if(w.brille){brilleBauen(fig,w.brille);o.brille=null}if(w.kopfhoerer)kopfhoererBauen(fig,w.kopfhoerer,kleiderMat);return true}
