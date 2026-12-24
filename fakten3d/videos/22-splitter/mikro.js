// Mikrowelt für 22-splitter: lebende Zellen, Bindegewebsfasern, Ader, Holzsplitter, Hautschicht. Alles nur von t abhängig (UT.value je Tick setzen).
import {T,V,lerp,clamp,stufe,zufall as z} from 'fakten3d';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const UT={value:0};
const RA=`float mh(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float mn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const c3=f=>new T.Color(f);
// Durchscheinende Zelle. Kerne liegen wirklich im Inneren (Sehstrahl im Objektraum), daher wandern sie beim Drehen mit.
// wob = Unruhe der Hülle, arme = Scheinfüßchen, kerne = [[x,y,z,r],…] in Einheiten der Zelle, korn = Körnchen
export function zellMat({farbe='#dfeef0',rand='#ffffff',tief='#8fb9c9',kern='#6a4bb0',kerne=[[-.25,.12,0,.3],[.2,.2,.1,.28],[.06,-.24,-.05,.27]],wob=.12,arme=.0,korn=.5,glanz=.32,randS=.75,vielfalt=.12,innen=.16,kernHoehe=[1e3,1e3+1]}={}){
  const m=new T.MeshStandardMaterial({color:farbe,roughness:glanz,metalness:0,envMapIntensity:1.1});const K=Array.from({length:8},(_,i)=>new T.Vector4(...(kerne[i]||[9,9,9,.0001])));
  const U={uT:UT,uK:{value:K},uKern:{value:c3(kern)},uRand:{value:c3(rand)},uTief:{value:c3(tief)},uW:{value:wob},uA:{value:arme},uKo:{value:korn},uRs:{value:randS},uVi:{value:vielfalt},uIn:{value:innen},uKh:{value:new T.Vector2(...kernHoehe)}};m.userData.u=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      ${RA} uniform float uT,uW,uA;varying vec3 vO,vCO;varying float vSd,vHy;
      #ifdef USE_INSTANCING
      attribute float aS;
      #endif
      float sd;
      vec3 huelle(vec3 p){if(uW<=0.)return p;vec3 n=normalize(p);float d=(mn(n*1.7+sd*7.3+vec3(0.,uT*.45,0.))-.5)*2.+(mn(n*4.1+sd*3.1-vec3(uT*.6,0.,0.))-.5)*.7;d*=uW;
        if(uA>0.){for(int i=0;i<5;i++){float k=float(i);vec3 r=normalize(vec3(sin(sd*9.+k*2.4+uT*.35),cos(sd*5.+k*1.9-uT*.28),sin(sd*3.+k*4.1)));float q=max(dot(n,r),0.);d+=uA*pow(q,9.)*(.75+.5*sin(uT*1.9+k*2.1+sd*6.));}}
        return p*(1.+d);}`)
    .replace('#include <beginnormal_vertex>',`#ifdef USE_INSTANCING
      sd=aS;mat4 mm=modelMatrix*instanceMatrix;
      #else
      sd=.37;mat4 mm=modelMatrix;
      #endif
      vSd=sd;vCO=(inverse(mm)*vec4(cameraPosition,1.)).xyz;vec3 p0=huelle(position),objectNormal=normal;
      if(uW>0.){vec3 nn=normalize(normal),ta=normalize(abs(nn.y)<.9?cross(nn,vec3(0.,1.,0.)):cross(nn,vec3(1.,0.,0.))),tb=cross(nn,ta);objectNormal=normalize(cross(huelle(position+ta*.05)-p0,huelle(position+tb*.05)-p0));}vO=p0;vHy=(mm*vec4(p0,1.)).y;`)
    .replace('#include <begin_vertex>','vec3 transformed=p0;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      ${RA} uniform vec4 uK[8];uniform vec3 uKern,uRand,uTief;uniform float uKo,uRs,uVi,uT,uIn;uniform vec2 uKh;varying vec3 vO,vCO;varying float vSd,vHy;`)
    .replace('#include <emissivemap_fragment>',`{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 rd=normalize(vO-vCO);
      diffuseColor.rgb*=1.+uVi*(fract(vSd*7.31)-.5)*2.;diffuseColor.rgb=mix(diffuseColor.rgb,uTief,pow(nv,1.5)*.55);
      float g=mn((vO+rd*.22)*13.+vSd*9.)*.6+mn((vO+rd*.45)*27.+vSd*5.)*.4;diffuseColor.rgb*=1.+(g-.5)*uKo;
      float gk=smoothstep(.72,.80,mn((vO+rd*.12)*19.+vSd*3.));diffuseColor.rgb=mix(diffuseColor.rgb,uRand,gk*uKo*.5);
      float km=0.;for(int i=0;i<8;i++){vec4 k=uK[i];float h=max(dot(k.xyz-vO,rd),0.);float d=length(vO+rd*h-k.xyz);km=max(km,smoothstep(k.w,k.w*.72,d));}
      vec3 kf=uKern*(.75+.5*mn((vO+rd*.4)*9.+vSd));diffuseColor.rgb=mix(diffuseColor.rgb,kf,km*(.35+.55*nv)*(1.-smoothstep(uKh.x,uKh.y,vHy)));
      float fr=pow(1.-nv,2.6);totalEmissiveRadiance+=uRand*fr*uRs*.55+diffuseColor.rgb*uIn;}`)};m.customProgramCacheKey=()=>'zelle22';return m}
// n Zellen mit fester Saat; fn wie b.viele
export function zellen(b,n,mat,fn,{fein=14,geo,schatten=true}={}){const g=(geo||new T.IcosahedronGeometry(1,fein)).clone();g.setAttribute('aS',new T.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>z(i,41)),1));const m=b.viele(n,g,mat,fn,{schatten});return m}
// Kissenförmige Hautzelle (Superellipsoid, halbe Kante = 1)
export function kissen(fein=9,e=3.6){const g=new T.IcosahedronGeometry(1,fein),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),q=Math.pow(Math.abs(v.x)**e+Math.abs(v.y)**e+Math.abs(v.z)**e,-1/e);v.multiplyScalar(q);p.setXYZ(i,v.x,v.y,v.z);const w=V(Math.sign(v.x)*Math.abs(v.x)**(e-1),Math.sign(v.y)*Math.abs(v.y)**(e-1),Math.sign(v.z)*Math.abs(v.z)**(e-1)).normalize();n.setXYZ(i,w.x,w.y,w.z)}return g}

// Faserbündel: feine Längsriefen, heller Saum. uv.x läuft entlang. wuchs: Faser wird mit der Zeit gesponnen (Attribut aW = Startzeit, uWd = Dauer)
export function faserMat({farbe='#f3cdb8',rand='#ffe9d8',rau=.5,wuchs=false,dauer=.8,schwank=.012,innen=.14}={}){const m=new T.MeshStandardMaterial({color:farbe,roughness:rau,vertexColors:true,side:T.FrontSide});const U={uT:UT,uRand:{value:c3(rand)},uWd:{value:dauer},uSw:{value:schwank},uIn:{value:innen}};m.userData.u=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      varying vec2 vF;varying float vWa;uniform float uT,uSw;${wuchs?'attribute float aW;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vF=uv;${wuchs?'vWa=aW;':'vWa=-9.;'}transformed+=uSw*vec3(sin(uT*.9+position.y*2.1+position.z),sin(uT*.7+position.x*1.7),cos(uT*.8+position.y*1.3));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      ${RA} varying vec2 vF;varying float vWa;uniform vec3 uRand;uniform float uT,uWd,uIn;`).replace('#include <map_fragment>',`${wuchs?'if(vF.x>(uT-vWa)/uWd)discard;':''}
      float ri=mn(vec3(vF.y*11.+sin(vF.x*9.)*.6,vF.x*3.,vWa));float r2=mn(vec3(vF.y*31.+sin(vF.x*14.)*.5,vF.x*5.,3.));diffuseColor.rgb*=.62+.5*ri+.28*r2;`)
    .replace('#include <emissivemap_fragment>',`{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=uRand*pow(1.-nv,2.2)*.30+diffuseColor.rgb*uIn;}`)};m.customProgramCacheKey=()=>'faser22'+wuchs;return m}
// Viele Rohre zu einem Netz. liste: {p:[Vector3…], r, ton, start}
export function buendel(liste,{seg=40,rund=6}={}){const G=[];for(const f of liste){const c=new T.CatmullRomCurve3(f.p),g=new T.TubeGeometry(c,f.seg||seg,f.r,rund,false);const p=g.attributes.position,n=p.count,col=new Float32Array(n*3),u=g.attributes.uv,k=c3(f.ton||'#fff');
    // Enden zuspitzen, Dicke leicht schwanken lassen
    const mitte=[];for(let i=0;i<=(f.seg||seg);i++)mitte.push(c.getPointAt(i/(f.seg||seg)));for(let i=0;i<n;i++){const x=u.getX(i),j=Math.min(mitte.length-1,Math.round(x*(mitte.length-1))),M=mitte[j],s=(f.spitz===false?1:Math.min(1,.12+Math.sqrt(Math.min(x,1-x)*7)))*(.94+.10*Math.sin(x*17+f.r*900));p.setXYZ(i,M.x+(p.getX(i)-M.x)*s,M.y+(p.getY(i)-M.y)*s,M.z+(p.getZ(i)-M.z)*s*(f.flach??1));k.toArray(col,i*3)}
    g.setAttribute('color',new T.BufferAttribute(col,3));if(f.start!==undefined)g.setAttribute('aW',new T.BufferAttribute(new Float32Array(n).fill(f.start),1));G.push(g)}return mergeGeometries(G)}
// Lockeres Bindegewebe im Kasten [x0,x1,y0,y1,z0,z1]; frei(p) schiebt Punkte aus Holz, Ader usw. heraus
export function geflecht(n,[x0,x1,y0,y1,z0,z1],{saat=0,r=[.012,.045],toene=['#f6d2bd','#eebaa6','#f9e2d0','#e7a896','#f3c4a4'],frei,laenge=2.6,neig=.5}={}){const L=[];for(let i=0;i<n;i++){const q=k=>z(i+saat*97,k),m=V(lerp(x0,x1,q(1)),lerp(y0,y1,q(2)),lerp(z0,z1,q(3))),w=(q(4)-.5)*Math.PI*neig*2+(i%3===0?1.1:0),el=(q(5)-.5)*.9,d=V(Math.cos(w)*Math.cos(el),Math.sin(w)*Math.cos(el),Math.sin(el)),s=V(-Math.sin(w),Math.cos(w),.3),l=laenge*(.6+.9*q(6)),P=[];
    for(let k=0;k<=12;k++){const u=k/12-.5,p=m.clone().addScaledVector(d,u*l).addScaledVector(s,Math.sin(u*l*(4+3*q(7))+q(8)*6)*.19*(.5+q(9)));if(frei)frei(p);P.push(p)}for(let d=0;d<2;d++)for(let k=1;k<12;k++)P[k].multiplyScalar(.5).addScaledVector(P[k-1],.25).addScaledVector(P[k+1],.25);L.push({p:P,r:lerp(r[0],r[1],q(10)**1.8),ton:toene[Math.floor(q(11)*toene.length)]})}return L}
// Achse a->b freihalten
export const freiUm=(a,b,r)=>{const A=V(...a),B=V(...b),D=B.clone().sub(A),l=D.lengthSq();return p=>{const u=clamp(p.clone().sub(A).dot(D)/l),q=A.clone().addScaledVector(D,u),d=p.clone().sub(q),n=d.length();if(n<r){if(n<1e-4)d.set(0,0,-1);p.copy(q).addScaledVector(d.normalize(),r+.25*n)}}};

// ---- Holzsplitter: gespaltenes Faserbündel, Spitze bei y=0, Bruchende bei y=L
export function holzMat(hell=1,mass=1){const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.72});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vH;varying vec3 vHn;varying mat3 normalMatrix22;attribute float aQ;varying float vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position*'+mass.toFixed(2)+';vHn=normal;vQ=aQ;normalMatrix22=normalMatrix;');
    s.fragmentShader='#define HELL '+hell.toFixed(2)+'\n'+s.fragmentShader.replace('#include <common>',`#include <common>
      ${RA} varying vec3 vH,vHn;varying float vQ;varying mat3 normalMatrix22;
      float nahF(){return 1.-smoothstep(.004,.014,length(fwidth(vH)));}
      float maser(vec3 p){vec3 q=p;q.x+=sin(p.y*1.9)*.035;float a=mn(vec3(q.x*9.,q.y*.55,q.z*9.)),b=mn(vec3(q.x*34.,q.y*1.1,q.z*34.)),c=mn(vec3(q.x*95.,q.y*3.2,q.z*95.));return a*.42+b*.36+mix(.5,c,nahF())*.22;}
      float grob(vec3 p){p.x+=sin(p.y*1.9)*.035;return mn(vec3(p.x*9.,p.y*.55,p.z*9.))*.45+mn(vec3(p.x*30.,p.y*1.,p.z*30.))*.55;}`)
    .replace('#include <map_fragment>',`float nah=nahF(),ho=maser(vH);float jr=.5+.5*sin((length(vH.xz+vec2(.55,.2))*46.+mn(vec3(vH.x*5.,vH.y*.7,vH.z*5.))*5.));
      vec3 hf=mix(vec3(.13,.052,.018),vec3(.50,.27,.115),smoothstep(.25,.72,ho));hf=mix(hf,vec3(.74,.47,.235),smoothstep(.55,.86,ho)*.75);hf*=mix(.72,1.08,jr);
      float po=smoothstep(.76,.86,mn(vec3(vH.x*62.,vH.y*5.,vH.z*62.)));hf*=1.-.55*po*nah;hf*=(.42+.62*vQ)*HELL;diffuseColor.rgb=hf;`)
    .replace('#include <normal_fragment_maps>',`{vec3 go=vec3(grob(vH+vec3(.012,0.,0.))-grob(vH-vec3(.012,0.,0.)),0.,grob(vH+vec3(0.,0.,.012))-grob(vH-vec3(0.,0.,.012)));vec3 gw=normalMatrix22*go;normal=normalize(normal-gw*.85*nah);}`)
    .replace('#include <emissivemap_fragment>','{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=vec3(1.,.72,.45)*pow(1.-nv,3.)*.16;}')};m.customProgramCacheKey=()=>'holz22'+hell+'_'+mass;return m}
export function splitterGeo(L=3,R=.24,{saat=1,seg=110,n=84,spitzen=13}={}){const P=[],Q=[],I=[],rf=a=>{const s=((a/(Math.PI*2))%1+1)%1*spitzen,i=Math.floor(s),f=s-i;return[i%spitzen,f]};
  for(let j=0;j<=seg;j++){const y=L*Math.pow(j/seg,1.12);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,[k,f]=rf(a+.16*Math.sin(y*1.1+saat)),e=.95*z(k,saat)**1.7*L*.32,o=L*(1-.13*z(k,saat+5)**1.3);// Beginn und Ende dieser Faserleiste
      const kante=Math.pow(Math.abs(f-.5)*2,3),riefe=.10+.26*z(k,saat+2);let r=R*(.30+.70*stufe(0,L*.62,y))*(1-riefe*kante)*(1+.10*(z(k,saat+3)-.5)*2);const an=stufe(e-.02*L,e+.16*L,y),ab=1-stufe(o-.05*L,o,y);r*=lerp(.30,1,an)*lerp(.05,1,ab);r*=stufe(-.03*L,.10*L,y+.004)*.97+.03;if(j===0)r=0;if(j===seg)r=0;
      const fl=.80;P.push(Math.cos(a)*r+.045*Math.sin(y*1.5+saat)*R*4*.35,y,Math.sin(a)*r*fl);Q.push(clamp(1-kante*.95)*lerp(.55,1,an))}}
  for(let j=0;j<seg;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aQ',new T.Float32BufferAttribute(Q,1));g.setIndex(I);g.computeVertexNormals();return g}
// Splitter von spitze nach ende (Welt)
export function splitter(b,spitze,ende,R=.24,o={}){const d=V(...ende).sub(V(...spitze)),L=d.length(),m=new T.Mesh(splitterGeo(L,R,o),holzMat(o.hell,o.mass));m.castShadow=m.receiveShadow=true;m.position.set(...spitze);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.userData={d:d.normalize(),L,p0:V(...spitze)};(o.eltern||b.s).add(m);return m}

// ---- Ader: durchscheinendes Rohr mit Wandzellen, darin treiben blasse rote Scheibchen
export function ader(b,punkte,r,{n=90,tempo=.35,eltern}={}){const c=new T.CatmullRomCurve3(punkte.map(p=>V(...p))),g=new T.TubeGeometry(c,90,r,28,false);const m=new T.MeshStandardMaterial({color:'#e56a70',roughness:.24,transparent:true,depthWrite:false,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vF;uniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=uv;transformed+=normal*(.03*sin(uT*5.2-uv.x*9.));');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${RA} varying vec2 vF;`).replace('#include <emissivemap_fragment>',`{float nv=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);vec2 q=vF*vec2(17.,7.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5,i=floor(q);float w=smoothstep(.36,.5,max(abs(f.x)+.10*sin(f.y*9.),abs(f.y)));float k=smoothstep(.17,.12,length(f*vec2(1.,1.5)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.60),w*.65);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.16,.34),k*.7);diffuseColor.a=clamp(.20+.72*pow(1.-nv,1.5)+w*.30+k*.3,0.,.95);totalEmissiveRadiance+=vec3(1.,.55,.5)*pow(1.-nv,2.2)*.4;}`)};m.customProgramCacheKey=()=>'ader22';
  const rohr=b.netz(g,m,null,null,eltern);rohr.renderOrder=3;
  const sch=new T.LatheGeometry([[0,.09],[.35,.12],[.7,.27],[.93,.22],[1,0],[.93,-.22],[.7,-.27],[.35,-.12],[0,-.09]].map(p=>new T.Vector2(...p)),26);const rm=b.mat('#d9524f',{rau:.35,emissive:'#d9524f',emissiveIntensity:.18});
  const v=b.viele(n,sch,rm,(i,t)=>{const u=(z(i,3)+t*tempo*(.8+.4*z(i,4)))%1,p=c.getPointAt(u),ta=c.getTangentAt(u),s=V(0,1,0).cross(ta).normalize(),h=ta.clone().cross(s),a=z(i,5)*6.28,q=Math.sqrt(z(i,6))*r*.62;p.addScaledVector(s,Math.cos(a)*q).addScaledVector(h,Math.sin(a)*q);return{p:p.toArray(),s:r*.26,r:[z(i,7)*6+t*2*(z(i,8)-.5),z(i,9)*6,t*1.5+i]}},{schatten:false});return{rohr,kurve:c,setze:t=>v.setze(t)}}

// ---- Oberhaut im Schnitt. q läuft von 0 (Keimschicht) bis N (Hornschüppchen); Höhe je Zelle nimmt nach oben ab
const HF=['#d98aa0','#e79aa0','#f0ab9f','#f4b9a2','#f6c7a8','#f5d2b0','#f1dab9','#eadfc6'].map(c3);
export const hautFarbe=u=>{const x=clamp(u)*(HF.length-1),i=Math.min(HF.length-2,Math.floor(x));return HF[i].clone().lerp(HF[i+1],x-i)};
export const zellHoehe=u=>lerp(1.25,.18,Math.pow(clamp(u),.85));   // Anteil der Zellbreite
export function oberhaut(b,{x0=-2.6,x1=2.6,reihen=5,N=13,w=.36,y0=0,papille=.18,tiefe=.36,wandern=0,oeffnung,kernBis=.7,saat=0,z0=0,mat,glatt=false}={}){const H=[0];for(let i=0;i<=60;i++)H.push(H[i]+zellHoehe(i/60)*w*N/60);const hoehe=q=>{const x=clamp(q/N)*60,i=Math.min(59,Math.floor(x));return lerp(H[i],H[i+1],x-i)};const nx=Math.ceil((x1-x0)/w),n=nx*(N+2)*reihen;
  const boden=(x,Z)=>papille*(Math.sin(x*2.1+Z*1.7+saat)*.6+Math.sin(x*4.3-Z+saat*2)*.4);
  const m1=mat||zellMat({farbe:'#ffffff',tief:'#f0a898',rand:'#fff1e2',kern:'#9c4a78',kerne:[[0,-.05,.25,.36]],wob:.05,korn:.35,randS:.42,glanz:.42,innen:.13});
  const f=(i,t)=>{const r=Math.floor(i/(nx*(N+2))),k=i-r*nx*(N+2),c=k%nx,l=Math.floor(k/nx),s0=z(c+r*31,saat+1);const q=((l+s0+t*wandern)%(N+2)+(N+2))%(N+2);const u=q/N;if(q>N+(glatt?.05:1.9))return null;const Z=z0-r*tiefe,x=x0+(c+.5+(r%2)*.5+(z(l*7+c+r*13,3)-.5)*.35*(1-.5*u))*w+(l%2)*.5*w*u;let y=y0+boden(x,Z)*(1-clamp(u)*.75)+hoehe(q);const hh=zellHoehe(u)*w*.56;let p=[x,y+hh*.5,Z+(z(c*3+l*5+r,6)-.5)*.10],rot=[0,(z(i,7)-.5)*.3,(z(i,8)-.5)*(.22-.1*u)],S=[w*lerp(.50,.66,clamp(u)),hh,w*.52];const ab=q-N;if(ab>0){const e=ab/1.9;p[1]+=e*e*.9+.02;p[0]+=(z(i,9)-.5)*e*.9;p[2]+=e*.4*(z(i,11)-.3);rot=[e*2*(z(i,12)-.5)*2,rot[1],rot[2]+e*2.2*(z(i,13)-.5)*2];S=S.map(v=>v*(1-stufe(.55,1,e)))}
    if(q<.9)S=S.map(v=>v*lerp(.25,1,stufe(-.2,.9,q)));if(oeffnung){const o=oeffnung(p,t);if(!o)return null;p=o}return{p,s:S,r:rot,u}};
  const g=kissen(7);g.setAttribute('aS',new T.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>z(i,41)),1));const m=b.viele(n,g,m1,f);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);const alt=m.setze;m.setze=t=>{alt(t);for(let i=0;i<n;i++){const o=f(i,t);if(o)m.setColorAt(i,hautFarbe(o.u))}m.instanceColor.needsUpdate=true};m.setze(0);m.hoehe=q=>y0+hoehe(q);m.oben=y0+hoehe(N);m.boden=boden;return m}
// Zähe helle Flüssigkeit
export function saftMat({farbe='#f3e3a6',deck=.72}={}){const m=zellMat({farbe,tief:'#e6c878',rand:'#fffbe0',kerne:[],wob:.10,korn:.35,glanz:.07,randS:1.0,innen:.42});m.transparent=true;m.opacity=deck;const alt=m.onBeforeCompile;m.onBeforeCompile=q=>{alt(q);q.fragmentShader=q.fragmentShader.replace('#include <lights_physical_fragment>','diffuseColor.a=clamp(opacity*(.55+.45*mn(vO*2.3+vec3(0.,-uT*.5,0.)))+.75*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),1.8),0.,.96);\n#include <lights_physical_fragment>')};m.customProgramCacheKey=()=>'saft22';return m}

// Hautfleck an einer Figur: Beule (h), Rötung, dunkler Strich unter der Haut, Schnittkante fürs Röntgen. mitte/a/b = Weltpunkte, je Tick setzen
export function fleck(mats){const U={uFc:{value:V()},uFr:{value:.02},uFh:{value:0},uFrot:{value:0},uFf:{value:c3('#d8604f')},uFa:{value:V()},uFb:{value:V()},uFd:{value:0},uFs:{value:.0012},uFpt:{value:0},uSo:{value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))},uFn:{value:V(0,0,0)},uFsc:{value:c3('#2a1208')},uSp:{value:new T.Vector4(0,0,0,1)},uGl:{value:0}};
  for(const m of new Set(mats)){const alt=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=(s,r)=>{alt?.call(m,s,r);Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vFw;uniform vec3 uFc,uFn;uniform float uFr,uFh;\nvoid main() {').replace('#include <project_vertex>',`{vec3 w=(modelMatrix*vec4(transformed,1.)).xyz;float h_=dot(w-uFc,uFn),d=length(w-uFc-uFn*h_);transformed+=normalize(objectNormal)*uFh*exp(-d*d/(uFr*uFr))*(1.-smoothstep(.007,.011,h_))*smoothstep(-.034,-.024,h_);vFw=(modelMatrix*vec4(transformed,1.)).xyz;}\n#include <project_vertex>`);
    s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 vFw;uniform vec3 uFc,uFf,uFa,uFb;uniform float uFr,uFh,uFrot,uFd,uFs,uGl;uniform vec4 uSp;uniform vec3 uFn,uFsc;uniform float uFpt;uniform vec4 uSo[6];
      float vor(vec3 w){float h=dot(w-uFc,uFn);vec3 q=w-uFc-uFn*h;return (1.-smoothstep(.0045,.0085,h-uFh*exp(-dot(q,q)/(uFr*uFr))))*smoothstep(-.034,-.024,h);}
      float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main() { if(dot(vFw,uSp.xyz)+uSp.w<0.)discard;`)
    .replace('#include <emissivemap_fragment>',`{vec3 dv=vFw-uFc;dv-=uFn*dot(dv,uFn);float d=length(dv),vo=vor(vFw),g=vo*exp(-d*d/(uFr*uFr));normal=normalize(normal+(viewMatrix*vec4(dv,0.)).xyz*(2.*uFh/(uFr*uFr))*g);
      float so=0.;for(int i=0;i<6;i++){vec4 k=uSo[i];if(k.w>0.){float e=length(vFw-k.xyz);so=max(so,exp(-e*e/(k.w*k.w)));}}diffuseColor.rgb*=mix(vec3(1.),vec3(1.02,.76,.70),so*.62);
      float w=.55*exp(-d*d/(uFr*uFr*5.))+.45*exp(-d*d/(uFr*uFr*1.1));diffuseColor.rgb*=mix(vec3(1.),vec3(1.04,.54,.50),clamp(w*uFrot*vo,0.,1.));
      vec3 ab=uFb-uFa,pa=vFw-uFa;pa-=uFn*dot(pa,uFn);ab-=uFn*dot(ab,uFn);float h=clamp(dot(pa,ab)/max(dot(ab,ab),1e-9),0.,1.),q=length(pa-ab*h);float br=uFs*(.30+.70*smoothstep(0.,.75,h))*(1.+.10*sin(h*9.));float st=mix(smoothstep(br*1.5,br*.45,q),smoothstep(uFs*1.5,uFs*.2,d),uFpt)*vo;diffuseColor.rgb=mix(diffuseColor.rgb,uFsc*(1.+.25*sin(h*23.)*sin(q*4000.)),st*uFd);diffuseColor.rgb*=1.-.22*(1.-uFpt)*vo*uFd*smoothstep(br*4.,br,q);
      totalEmissiveRadiance+=vec3(1.,.78,.42)*uGl*exp(-d*d/(uFr*uFr*.5));}
#include <emissivemap_fragment>`)};m.customProgramCacheKey=()=>(key?key():'')+'fleck22';m.needsUpdate=true}return U}

// Weicher, wolkiger Hintergrund. unten/hell = Gewebetöne, oben = Licht außerhalb der Haut ab Höhe y1
export function hinter(b,{unten='#a8505f',hell='#e9a39c',oben='#fbe6cf',oben2='#bfe0ee',y1=2.0,z:zz=-4.2}={}){const m=new T.ShaderMaterial({fog:false,depthWrite:false,defines:{FLACH:''},uniforms:{uT:UT,a:{value:c3(unten)},h:{value:c3(hell)},o:{value:c3(oben)},o2:{value:c3(oben2)},y1:{value:y1}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`${RA} varying vec3 w;uniform float uT,y1;uniform vec3 a,h,o,o2;void main(){vec2 p=w.xy;p.x+=.25*sin(p.y*1.3);float n=mn(vec3(p*.75,uT*.12))*.55+mn(vec3(p.x*1.1+p.y*1.6,p.y*2.2-p.x*1.2,3.+uT*.1))*.45,f=mn(vec3((p.x*.8+p.y*.6)*5.,(p.y*.8-p.x*.6)*.9,7.));vec3 c=mix(a,h,smoothstep(.25,.8,n)*.8+f*.18);
   float u=smoothstep(y1-.5,y1+.7,w.y);float bk=smoothstep(.62,.80,mn(vec3(p*.9+3.,1.)));vec3 l=mix(mix(o,o2,smoothstep(y1+.3,y1+3.6,w.y)),vec3(1.),bk*.5);gl_FragColor=vec4(mix(c,l,u),1.);\n#include <tonemapping_fragment>\n}`});const q=new T.Mesh(new T.PlaneGeometry(26,26),m);q.position.set(0,0,zz);q.renderOrder=-9;b.s.add(q);return q}
// Zellen auseinanderschieben: L=[{p,r}], halt(p,r) hält sie von Hindernissen fern. Feste Zahl Durchläufe, daher ohne Gedächtnis
export function entzerren(L,halt,n=7,eng=.86){for(let k=0;k<n;k++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c=L[j];if(a.fest||c.fest)continue;const d=c.p.clone().sub(a.p),l=d.length()||1e-3,s=(a.r+c.r)*eng-l;if(s>0){d.multiplyScalar(s*.5/l);a.p.sub(d);c.p.add(d)}}if(halt)for(const a of L)if(!a.fest)halt(a.p,a.r)}return L}
export const abstand=(a,b,R)=>{const A=V(...a),D=V(...b).sub(A),l=D.lengthSq();return(p,r)=>{const u=clamp(p.clone().sub(A).dot(D)/l),q=A.clone().addScaledVector(D,u),d=p.clone().sub(q),n=d.length(),m=R*(.3+.7*stufe(0,.62,u))+r*.9;if(n<m){if(n<1e-4)d.set(0,0,1);p.copy(q).addScaledVector(d.normalize(),m)}}};
