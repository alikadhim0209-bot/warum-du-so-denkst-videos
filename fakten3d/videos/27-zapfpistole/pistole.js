// Zapfpistole als Modell und als echtes Schnittmodell. Einheit: 1 = 10 cm (Gruppe im Raum mit .1 skalieren).
// Liegt in der xy-Ebene: +x = Auslauf, +y = Seite der Membrankappe, Hebel unten. Schnittebene z=0, vordere Hälfte (z>0) fehlt.
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import {netz,smin,smax,kapsel,quader,ellipsoid,faerben,rausch} from 'sdf';
export const L1=.35,BR=.9,BW=.733,L2=.95,LG=L1+BR*BW+L2,LOCH=LG-.17,XS=1.4;
const cB=Math.cos(BW),sB=Math.sin(BW),EX=XS+L1+BR*sB,EY=-BR*(1-cB);
// Punkt auf der Mittellinie des Auslaufs + Versatz n nach oben
export const auslauf=(s,n=0)=>{if(s<L1)return[XS+s,n];if(s<L1+BR*BW){const a=(s-L1)/BR,r=BR+n;return[XS+L1+r*Math.sin(a),-BR+r*Math.cos(a)]}const q=s-L1-BR*BW;return[EX+q*cB+n*sB,EY-q*sB+n*cB]};
const sn=(x,y)=>{const dx=x-XS-L1,dy=y+BR;if(dx<=0)return[x-XS,y];const a=Math.atan2(dx,dy);if(a<=BW&&a>=0)return[L1+a*BR,Math.hypot(dx,dy)-BR];const px=x-EX,py=y-EY;return[L1+BR*BW+px*cB-py*sB,px*sB+py*cB]};
const zylY=(x,y,z,cx,r,y0,y1)=>{const a=Math.hypot(x-cx,z)-r,b=Math.max(y0-y,y-y1);return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))};
const kette=(P,r)=>(x,y,z)=>{let d=9;for(let i=1;i<P.length;i++)d=Math.min(d,kapsel(x,y,z,[...P[i-1],0],[...P[i],0],r));return d};
export const XM=.55,YM=.56,RM=.25,XV=1.08;                    // Membranachse, Membranhöhe, Radius, Engstelle
const LUFT_A=[[1.352,.066],[1.30,.18],[1.12,.42],[.99,.62],[.74,.695]],LUFT_V=[[XV,.05],[XV,.12],[1.02,.34],[.94,.60],[.76,.635]];
const luftA=kette(LUFT_A,.021),luftV=kette(LUFT_V,.021);
const enge=x=>x<XV?lerp(.15,.056,stufe(.80,XV-.02,x)):lerp(.056,.1,clamp((x-XV-.03)/.34));
export const aussen=(x,y,z)=>{let d=kapsel(x,y,z,[-1.42,.02,0],[-.3,.02,0],.225,.25);
  d=smin(d,quader(x,y,z*.92,[.27,-.055,0],[.68,.44,.30],.24),.16);d=smin(d,zylY(x,y,z,XM,.33,.1,.50)-.02,.12);d=smin(d,kapsel(x,y,z,[.85,.0,0],[1.36,0,0],.31,.165),.14);
  d=smin(d,kapsel(x,y,z,[.86,.34,0],[1.18,.14,0],.22,.17),.1);d=smin(d,kapsel(x,y,z,[.88,.64,0],[1.30,.25,0],.13,.125),.10);d=smin(d,zylY(x,y,z,XM,.12,-.585,-.3)-.015,.07);d=smin(d,zylY(x,y,z,0,.10,-.56,-.3)-.015,.07);return smin(d,zylY(x,y,z,0,.2,.2,.46)-.02,.08)};
const spritRaum=(x,y,z)=>{let d=kapsel(x,y,z,[-2.6,.02,0],[-.05,.02,0],.155);d=smin(d,zylY(x,y,z,0,.215,-.07,.13)-.02,.05);d=Math.min(d,zylY(x,y,z,0,.155,.1,.43));d=Math.min(d,zylY(x,y,z,0,.125,-.25,0));
  const zz=z*.6;let g=kapsel(x,y,zz,[0,-.285,0],[.28,-.25,0],.13,.15);g=smin(g,kapsel(x,y,zz,[.28,-.25,0],[.64,-.09,0],.15,.155),.05);g=smin(g,kapsel(x,y,z*.8,[.64,-.09,0],[.84,0,0],.155,.148),.05);g=Math.max(g,.135-Math.hypot(x-XM,z));d=Math.min(d,g);
  if(x>.78)d=Math.min(d,Math.max(Math.hypot(y,z)-enge(x),.80-x));return d};
const mechRaum=(x,y,z)=>{let d=zylY(x,y,z,XM,RM,.475,.725);d=Math.min(d,zylY(x,y,z,XM,.078,-.7,.49));d=Math.min(d,zylY(x,y,z,XM,.118,.185,.262));d=Math.min(d,zylY(x,y,z,0,.034,-.7,-.2));
  d=Math.min(d,luftA(x,y,z),luftV(x,y,z));return Math.min(d,Math.hypot(Math.hypot(y,z)-.092,x-XV)-.022)};
const kapRaum=(x,y,z)=>zylY(x,y,z,XM,.333,.463,1.2)-.02;
const F={lack:new T.Color('#0f6b4a'),schwarz:new T.Color('#17191b'),alu:new T.Color('#c9ced4'),alu2:new T.Color('#e4e8ec'),roh:new T.Color('#7f868d'),stahl:new T.Color('#b9bfc6')};
const C=new Map(),einmal=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};
const gehaeuseGeo=(schnitt)=>einmal('g'+schnitt,()=>{const s=schnitt?.0088:.0145;const f=schnitt?(x,y,z)=>Math.max(aussen(x,y,z),-spritRaum(x,y,z),-mechRaum(x,y,z),-kapRaum(x,y,z),z):(x,y,z)=>{let d=aussen(x,y,z);if(x<-.42&&x>-1.44)d+=.009*(.5+.5*Math.sin(x*52))*stufe(-1.44,-1.38,x)*stufe(-.42,-.5,x);return Math.max(d,-(Math.hypot(y-.02,z)-.155)*1-(x>-1.5?9:0))};
  const g=netz(f,[[-1.72,-.66,-.40],[1.58,.80,schnitt?.03:.40]],s);
  return faerben(g,(x,y,z,nx,ny,nz)=>{if(schnitt&&z>-.013&&nz>.5)return F.alu2;if(schnitt){const a=aussen(x,y,z);if(a<-.006)return F.alu}if(x<-.42&&x>-1.44)return F.schwarz;return F.lack})});
// Profil (n,z) entlang einer ebenen Kurve ziehen: scharfe Schnittkanten, glatte Rundungen. bahn(s)->[x,y,tx,ty]
export function ziehe(kanten,bahn,s0,s1,n){const P=[],N=[],C=[],I=[];for(const k of kanten){for(let j=0;j<k.p.length-1;j++){const v=P.length/3;for(let i=0;i<=n;i++){const [x,y,tx,ty]=bahn(lerp(s0,s1,i/n)),a=-ty,b=tx;for(const e of [0,1]){const [pn,pz]=k.p[j+e],[nn,nz]=k.glatt?k.n[j+e]:k.n[j];P.push(x+a*pn,y+b*pn,pz);N.push(a*nn,b*nn,nz);C.push(k.f.r,k.f.g,k.f.b)}}for(let i=0;i<n;i++){const q=v+i*2;I.push(q,q+1,q+3,q,q+3,q+2)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]],A=V().fromArray(P,a*3),B=V().fromArray(P,b*3).sub(A),D=V().fromArray(P,c*3).sub(A);if(B.cross(D).dot(V().fromArray(N,a*3))<0){I[i+1]=c;I[i+2]=b}}g.setIndex(I);return g}
export const halbring=(cn,ri,ro,ganz,f,fs)=>{const bo=(r,s)=>{const p=[],n=[],m=40;for(let i=0;i<=m;i++){const a=ganz?i/m*Math.PI*2:Math.PI+i/m*Math.PI;p.push([cn+Math.cos(a)*r,Math.sin(a)*r]);n.push([Math.cos(a)*s,Math.sin(a)*s])}return{p,n,glatt:1,f}};const k=[bo(ro,1)];if(ri>0)k.push(bo(ri,-1));if(!ganz)for(const q of [[cn-ro,cn-ri],[cn+ri,cn+ro]])k.push({p:[[q[0],0],[q[1],0]],n:[[0,1],[0,1]],f:fs});return k};
const bahnA=s=>{const p=auslauf(s),a=auslauf(s,1);return[p[0],p[1],a[1]-p[1],-(a[0]-p[0])]};
const FS=.34;const auslaufGeo=(schnitt)=>einmal('a'+schnitt,()=>[ziehe(halbring(0,.1,.122,!schnitt,F.stahl,F.alu2),bahnA,-.06,LG-FS+.003,90),ziehe(halbring(.066,.0215,.033,!schnitt,F.stahl,F.alu2),bahnA,-.06,LG-FS+.003,90)]);
// Rohrspitze im eigenen Rahmen (x entlang des Rohrs), fein aufgelöst: Loch, Röhrchenende, gerundete Kante
const spitzeGeo=(schnitt)=>einmal('sp'+schnitt,()=>{const f=(q,n,z)=>{q+=LG;const h=Math.hypot(n,z),ab=q-LG;const kante=.006;let a=h-.122,c=.1-h;let d=Math.max(a,c);d=smax(d,ab,kante*2);const t=Math.hypot(n-.066,z);d=Math.min(d,Math.max(t-.033,q-(LOCH+.05)));d=Math.max(d,-Math.max(t-.0215,q-(LOCH+.02)));if(n>.05)d=smax(d,-(Math.hypot(q-LOCH,z)-.027),.008);d=Math.max(d,-q+LG-FS);return schnitt?Math.max(d,z):d};
  const g=netz(f,[[-FS-.01,-.13,-.13],[.012,.13,schnitt?.012:.13]],.0036);return faerben(g,(x,y,z,nx,ny,nz)=>schnitt&&z>-.004&&nz>.5?F.alu2:F.stahl)});
// Hauptweg des Sprits: Punkte, Laufzeit (eng = schnell)
const WEG=(()=>{const P=[];const add=(x,y,r)=>P.push({x,y,r});for(let x=-2.6;x<-.16;x+=.03)add(x,.02,.155);for(const q of [[-.14,.01,.17],[-.09,-.02,.16],[-.03,-.08,.12],[0,-.15,.12],[.02,-.22,.13],[.07,-.27,.14],[.14,-.275,.145],[.21,-.265,.15],[.28,-.25,.15],[.35,-.22,.15],[.42,-.19,.15],[.5,-.15,.15],[.58,-.115,.155],[.66,-.08,.155],[.74,-.045,.15],[.80,-.01,.15]])add(...q);
  for(let x=.83;x<1.4;x+=.02)add(x,0,enge(x));for(let s=0;s<=LG+.001;s+=.02){const [x,y]=auslauf(s,-.02);add(x,y,.095)}let t=0;P[0].t=0;P[0].s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b.x-a.x,b.y-a.y),r=(a.r+b.r)/2;t+=d*(r*r)/(.155*.155);b.t=t;b.s=a.s+d}return P})();
export const LAUF=WEG[WEG.length-1].t,laufBei=x=>{let q=WEG[0];for(const p of WEG)if(p.x<=x)q=p;return q.t};
export const wegPunkt=t=>{let a=0,b=WEG.length-1;while(b-a>1){const m=(a+b)>>1;WEG[m].t<=t?a=m:b=m}const p=WEG[a],q=WEG[b],u=clamp((t-p.t)/(q.t-p.t));return{x:lerp(p.x,q.x,u),y:lerp(p.y,q.y,u),r:lerp(p.r,q.r,u)}};
const naechst=(x,y)=>{let m=9,k=0;for(let i=0;i<WEG.length;i++){const p=WEG[i],d=(p.x-x)**2+(p.y-y)**2;if(d<m){m=d;k=i}}const a=WEG[Math.max(0,k-1)],b=WEG[Math.min(WEG.length-1,k+1)],dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,u=clamp(((x-a.x)*dx+(y-a.y)*dy)/l),sl=Math.sqrt(l);return[lerp(a.t,b.t,u),((x-a.x)*-dy+(y-a.y)*dx)/sl/WEG[k].r]};
const spritGeo=()=>einmal('s',()=>{const f=(x,y,z)=>{let d;if(x>1.40){const [q,n]=sn(x,y);d=Math.max(Math.hypot(n,z)-.099,-(Math.hypot(n-.066,z)-.034),q-LG)}else d=spritRaum(x,y,z);if(x>-.2&&x<.7)d=Math.max(d,z*1);return Math.max(d+.002,z+.012)};
  const g=netz(f,[[-2.6,-1.12,-.27],[3.12,.46,.02]],.0125),p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++)a.set(naechst(p.getX(i),p.getY(i)),i*2);g.setAttribute('lauf',new T.BufferAttribute(a,2));return g});
export const LV=laufBei(.01);
export const BERN='#f2a01c';
// Fließender Sprit: Streifen wandern in Laufzeit-Koordinaten, werden also in der Engstelle von selbst lang und schnell
export function spritMat({farbe=BERN,glut=.32}={}){const U={uZ:{value:0},uZo:{value:0},uV:{value:LV},uVon:{value:-9},uBis:{value:99},uSog:{value:0},uTief:{value:-1e6},uNeig:{value:0},uZeit:{value:0}};const m=new T.MeshPhysicalMaterial({color:farbe,roughness:.16,clearcoat:1,clearcoatRoughness:.08});m.userData.u=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 lauf;varying vec2 vL;varying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=lauf;vO=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vL;varying vec3 vO;uniform float uZ,uZo,uV,uVon,uBis,uSog,uTief,uZeit,uNeig;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{if(vO.y<uTief-.010+(vO.z+.045)*uNeig+.016*sin(vO.x*13.+uZeit*11.)+.010*sin(vO.x*29.-uZeit*17.))discard; // endet aus Sicht der Kamera genau an der bewegten Oberfläche
float Z=vL.x<uV?uZo:uZ,q=vL.x-Z,r=vL.y;float w=nn(vec2(vL.x*3.,r*2.+Z*.7))*.6;float rand=(nn(vec2(vL.x*9.-Z*4.,r*5.))-.5)*.16;if((vL.x>uV&&vL.x+rand<uVon)||vL.x+rand>uBis)discard;
float a=nn(vec2(q*7.,(r+w)*7.)),b=nn(vec2(q*16.+5.,(r+w)*15.));float st=smoothstep(.45,.9,a*.6+b*.4);float mi=1.-smoothstep(.35,1.05,abs(r));
diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.62,.42,.25),diffuseColor.rgb,.45+.55*mi);diffuseColor.rgb+=vec3(1.,.78,.34)*st*.55;
float bl=smoothstep(.86,.93,nn(vec2(q*34.,r*17.+3.)));diffuseColor.rgb+=vec3(.5,.45,.3)*bl*.8;
float e=exp(-pow((vO.x-${XV.toFixed(2)})/.16,2.))*uSog;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.70),e*.45);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${glut.toFixed(2)};`)};m.customProgramCacheKey=()=>'sprit'+glut;return m}
export function federGeo(r,h,w,d){const P=[];const n=Math.round(w*26);for(let i=0;i<=n;i++){const a=i/n*w*Math.PI*2,e=clamp(Math.min(i,n-i)/26);P.push(V(Math.cos(a)*r,(i/n)*h,Math.sin(a)*r))}return new T.TubeGeometry(new T.CatmullRomCurve3(P),n*2,d,8)}
// Hebelkinematik: zug 0..1 = Hand zieht, aus 0..1 = Rastbolzen gefallen -> Ventilhub
export const hebel=(zug,aus)=>{const yh=lerp(-.80,-.43,zug),yp=-.62-.19*aus,ym=yp+(yh-yp)*(.55/1.55);return{yh,yp,ym,hub:Math.max(0,ym+.684)*1.0,w:Math.atan2(yp-yh,1.55)}};
export function pistole(b,{schnitt=false,sprit=schnitt,teile=true}={}){const g=new T.Group(),m={};b.add(g);
  const lack=new T.MeshPhysicalMaterial({vertexColors:true,color:'#fff',roughness:schnitt?.42:.36,metalness:0,clearcoat:schnitt?.25:.55,clearcoatRoughness:.22}),
    stahl=new T.MeshPhysicalMaterial({vertexColors:true,color:'#fff',roughness:.27,metalness:.92}),st=b.mat('#d2d7dc',{metall:.95,rau:.22}),dunkel=b.mat('#23262a',{rau:.55}),messing=b.mat('#c08c34',{metall:.9,rau:.40}),gummi=b.mat('#1a1b1d',{rau:.85}),rot=b.mat('#d8342a',{rau:.4,lack:.5});
  if(schnitt){stahl.metalness=.55;stahl.roughness=.33}
  m.gehaeuse=b.netz(gehaeuseGeo(schnitt),lack,null,null,g);m.auslauf=new T.Group();if(schnitt)m.auslauf.position.z=.003;g.add(m.auslauf);stahl.side=T.DoubleSide;for(const q of auslaufGeo(schnitt))b.netz(q,stahl,null,null,m.auslauf);{const [x,y]=auslauf(LG),q=b.netz(spitzeGeo(schnitt),stahl,[x,y,0],[0,0,-BW],m.auslauf)};
  // Membrankappe
  const kp=new T.Group();g.add(kp);m.kappe=kp;const halb=schnitt?[Math.PI*.5,Math.PI]:[0,Math.PI*2];const lathe=(pr,mt,pos,e=kp)=>{const q=new T.Mesh(new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),64,...halb),mt);q.castShadow=q.receiveShadow=true;q.position.set(...pos);e.add(q);return q};
  const kapmat=dunkel.clone();kapmat.side=T.DoubleSide;
  if(!schnitt){lathe([[0,.80],[.16,.80],[.27,.785],[.335,.75],[.35,.70],[.35,.50],[.33,.49]],kapmat,[XM,0,0]);for(let i=0;i<30;i++){const a=i/30*Math.PI*2;b.quader(.018,.17,.03,dunkel,[XM+Math.cos(a)*.35,.60,Math.sin(a)*.35],[0,-a,0],{eltern:kp,r:.006})}}
  else{const f=(x,y,z)=>Math.max(zylY(x,y,z,XM,.33,.47,.78)-.02,-zylY(x,y,z,XM,RM,.40,.725),-luftA(x,y,z),-luftV(x,y,z),z);const q=einmal('k',()=>faerben(netz(f,[[.15,.42,-.38],[.95,.82,.02]],.009),(x,y,z,nx,ny,nz)=>z>-.012&&nz>.5?new T.Color('#4a5057'):F.schwarz));b.netz(q,lack,null,null,kp)}
  if(!schnitt){m.deckel=b.zylinder(.2,.07,dunkel,[0,.5,0],null,{eltern:g});b.zylinder(.09,.05,dunkel,[0,.55,0],null,{eltern:g,seg:6})}
  // Überwurfring und Schutzfeder am Auslauf
  const ri=[[.13,0],[.185,0],[.195,.02],[.195,.12],[.17,.15],[.128,.15]];m.ring=lathe(ri,(()=>{const q=st.clone();q.side=T.DoubleSide;return q})(),[1.38,0,0],g);m.ring.rotation.z=-Math.PI/2;if(schnitt)m.ring.visible=false;
  if(!schnitt){const P=[];for(let i=0;i<=200;i++){const s=.16+i/200*.42,a=i/200*Math.PI*2*9,[x,y]=auslauf(s),w=s<L1?0:(s-L1)/BR;P.push(V(x+Math.cos(a)*.135*Math.sin(w),y+Math.cos(a)*.135*Math.cos(w),Math.sin(a)*.135))}m.schutz=b.netz(new T.TubeGeometry(new T.CatmullRomCurve3(P),700,.012,7),st,null,null,g)}
  // Bügel
  m.buegel=new T.Group();g.add(m.buegel);b.rohr([[-1.36,-.12,0],[-1.42,-.45,0],[-1.36,-.86,0],[-1.05,-.98,0],[-.2,-1.0,0],[.5,-.98,0],[.80,-.88,0],[.90,-.55,0],[.86,-.22,0]],.05,dunkel,{eltern:m.buegel,seg:90});
  // Ventil: Teller, Dichtung, Spindel, Feder
  m.ventil=new T.Group();g.add(m.ventil);const tl=new T.Group();m.ventil.add(tl);m.teller=tl;b.dreh([[0,.005],[.165,.005],[.172,.02],[.172,.045],[.15,.06],[.05,.075],[.045,.12],[0,.12]],messing,[0,0,0],null,{eltern:tl});b.dreh([[.06,-.028],[.150,-.028],[.163,-.012],[.165,.006],[.06,.006]],rot,[0,0,0],null,{eltern:tl});b.zylinder(.0275,.60,st,[0,-.29,0],null,{eltern:tl,seg:24});b.kugel(.034,st,[0,-.59,0],tl);
  m.feder=b.netz(federGeo(.105,1,6.5,.0165),st,null,null,m.ventil);
  // Rastbolzen, Stift, Kugeln, Membran
  m.bolzen=new T.Group();g.add(m.bolzen);{const f=(x,y,z)=>{let d=zylY(x,y,z,0,.071,-.60,.40);d=Math.max(d,-zylY(x,y,z,0,.036,.02,.5));d=Math.max(d,-(Math.hypot(y-.222,z)-.04));if(schnitt)d=Math.max(d,z);return d};b.netz(einmal('b'+schnitt,()=>netz(f,[[-.09,-.63,-.09],[.09,.42,.09]],.0065)),st,null,null,m.bolzen);b.kugel(.052,dunkel,[0,-.62,0],m.bolzen)}
  m.membran=new T.Group();g.add(m.membran);const hm=b.mat('#d93a26',{rau:.5,lack:.35});hm.side=T.DoubleSide;const nr=26,na=schnitt?40:72,HP=[],HI=[];const lage=(o)=>{const v=HP.length/3;for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const r=lerp(.004,RM+.012,i/nr),a=schnitt?Math.PI+j/na*Math.PI:j/na*Math.PI*2;HP.push(Math.cos(a)*r,o,Math.sin(a)*r)}for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const q=v+i*(na+1)+j;o>0?HI.push(q,q+1,q+na+2,q,q+na+2,q+na+1):HI.push(q,q+na+2,q+1,q,q+na+1,q+na+2)}};lage(.011);lage(-.011);if(schnitt)for(const s of [-1,1]){const v=HP.length/3;for(let i=0;i<=nr;i++)for(const o of [.011,-.011])HP.push(s*lerp(.004,RM+.012,i/nr),o,.001);for(let i=0;i<nr;i++){const q=v+i*2;HI.push(q,q+1,q+3,q,q+3,q+2)}}const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(HP,3));hg.setIndex(HI);hg.computeVertexNormals();m.haut=b.netz(hg,hm,null,null,m.membran);m.haut.userData.p0=Float32Array.from(HP);b.dreh([[0,.03],[.085,.03],[.095,.02],[.095,.008],[0,.008]],messing,null,null,{eltern:m.membran});b.dreh([[0,-.03],[.075,-.03],[.085,-.02],[.085,-.008],[0,-.008]],messing,null,null,{eltern:m.membran});m.stift=b.dreh([[0,-.47],[.012,-.46],[.012,-.375],[.033,-.352],[.033,0],[0,0]],messing,null,null,{eltern:m.membran,seg:28});
  m.kugeln=[-1,1].map(()=>b.kugel(.036,b.mat('#f4f7fa',{metall:1,rau:.12}),[0,0,0],g));
  m.mfeder=b.netz(federGeo(.06,1,3.2,.009),st,null,null,g);
  // Hebel: Blechform
  m.hebel=new T.Group();g.add(m.hebel);{const u=[[-2.12,.045],[-2.05,.005],[-1.6,.06],[-1.25,.045],[-.8,-.055],[.02,-.075],[.08,0],[.03,.07],[-.4,.055],[-.72,.055],[-1.18,.165],[-1.6,.175],[-2.08,.10]];b.form(u,.13,dunkel,[0,0,-.065],null,{fase:.018,eltern:m.hebel});b.zylinder(.035,.24,st,[0,0,0],[Math.PI/2,0,0],{eltern:m.hebel,seg:20})}
  if(sprit){m.sprit=b.netz(spritGeo(),spritMat(),null,null,g);m.sprit.castShadow=false}
  // zustand: zug, aus, sog (Membranhub 0..1), beben
  g.stelle=(o={})=>{const {zug=1,aus=0,sog=0,zeit=0,von=-9,bis=99,glut=0,beben=0,zeitOben=zeit}=o,h=hebel(zug,aus);m.hebel.position.set(XM,h.yp,0);m.hebel.rotation.z=h.w;tl.position.y=-.062+h.hub;const y0=tl.position.y+.075;m.feder.position.y=y0;m.feder.scale.y=.43-y0;m.bolzen.position.set(XM,-.19*aus,0);
    const mh=.038*sog;m.membran.position.set(XM,YM+mh,0);const p=m.haut.geometry.attributes.position,q=m.haut.userData.p0;for(let i=0;i<p.count;i++){const r=Math.hypot(q[i*3],q[i*3+2]),e=1-stufe(.09,RM,r);p.setY(i,q[i*3+1]-mh*(1-e)+.012*Math.sin(clamp((r-.1)/.14)*Math.PI)*(1+sog*.6)+beben*.004*Math.sin(r*60-zeit*50))}p.needsUpdate=true;m.haut.geometry.computeVertexNormals();
    const rk=lerp(.070,.037,stufe(.55,1,sog));m.kugeln.forEach((k,i)=>k.position.set(XM+(i?1:-1)*rk,.222-.19*aus,0));m.mfeder.position.set(XM,YM+mh+.035,0);m.mfeder.scale.y=.72-(YM+mh+.035);
    if(m.sprit){const U=m.sprit.material.userData.u;U.uZ.value=zeit;U.uZo.value=zeitOben;U.uVon.value=von;U.uBis.value=bis;U.uSog.value=glut}return h};g.stelle({zug:0});g.teile=m;return g}
// Luftweg: außen -> Loch -> Röhrchen -> Kammer -> Engstelle. Liefert Kurve
export const luftKurve=einmalKurve();function einmalKurve(){const P=[];const [hx,hy]=auslauf(LOCH,.066),n=[sB,cB];P.push(auslauf(LOCH-1.0,.25),auslauf(LOCH-.62,.235),auslauf(LOCH-.28,.235),auslauf(LOCH-.07,.215),auslauf(LOCH,.135),[hx,hy]);for(let s=LOCH-.08;s>0;s-=.1)P.push(auslauf(s,.066));P.push(...LUFT_A.slice(0,4),[.86,.695],[.70,.68],[.60,.66],[.68,.645],[.80,.63],...LUFT_V.slice(0,4).reverse());const c=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],.0)),false,'centripetal');c.arcLengthDivisions=900;c.L=c.getLength();const g=[];c.lochBei=(()=>{let u=0,m=9;for(let i=0;i<=600;i++){const p=c.getPointAt(i/600),d=Math.hypot(p.x-hx,p.y-hy);if(d<m){m=d;u=i/600}}return u})();return c}
// Luftperlen: n Kugeln; ab = Zeitpunkt, an dem am Loch keine neue mehr eintritt
export function luft(b,g,{n=90,r=.0135,v=1.1,ab=1e9,start=-9,streu=1,farbe='#5fd0ff'}={}){const c=luftKurve,Tz=c.L/v,uL=c.lochBei;const m=new T.InstancedMesh(new T.SphereGeometry(1,12,9),b.leucht(farbe,.55),n),o=new T.Object3D();m.frustumCulled=false;g.add(m);
  m.setze=t=>{for(let i=0;i<n;i++){const ph=(i+.5*zufall(i,4))/n*Tz;let k=((t+ph)%Tz+Tz)%Tz;const geb=t-k,u=k/Tz,ein=geb+uL*Tz;o.scale.setScalar(0);if(!(ein>ab)&&geb>=start){const p=c.getPointAt(clamp(u,0,.9999)),f=Math.max(0,(uL-u)/uL);o.position.set(p.x+(zufall(i,1)-.5)*.17*f**.5*streu,p.y+(zufall(i,2)-.5)*.17*f**.5*streu,p.z+(zufall(i,3)-.5)*.2*f**.5*streu+.004);const gr=r*(.75+.5*zufall(i,6));o.scale.setScalar(gr*stufe(0,.03,u)*(1+f*.3))}o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};return m}

// Freier Strahl aus Punkten; mit der Fließfarbe
export function strahl(b,g,punkte,r,mat,{n=60}={}){const c=new T.CatmullRomCurve3(punkte.map(p=>V(...p))),ge=new T.TubeGeometry(c,n,1,18),p=ge.attributes.position,a=new Float32Array(p.count*2),L=c.getLength(),R=typeof r==='function'?r:()=>r;for(let i=0;i<=n;i++){const z=c.getPointAt(i/n);for(let j=0;j<=18;j++){const k=i*19+j;p.setXYZ(k,z.x+(p.getX(k)-z.x)*R(i/n),z.y+(p.getY(k)-z.y)*R(i/n),z.z+(p.getZ(k)-z.z)*R(i/n));a.set([LAUF+i/n*L*.45,Math.sin(j/18*Math.PI*2)*.8],k*2)}}ge.setAttribute('lauf',new T.BufferAttribute(a,2));const m=b.netz(ge,mat,null,null,g);m.castShadow=false;return m}
