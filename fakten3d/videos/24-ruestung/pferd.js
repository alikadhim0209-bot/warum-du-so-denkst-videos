// Pferd, übernommen aus 19-kluger-hans (eigene Serie), ergänzt um Hinterbein-Knochen und Galopp. Blick +z, Meter, linke Seite = +x
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import {netz,smin,smax,kugel,ellipsoid,kapsel,faerben} from 'sdf';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// ================= PFERD (SDF, eigenes Skelett). Blick +z, Meter, linke Seite = +x =================
const PO=[2.02,.99],AX=[-.74,.6726],NO=[.6726,.74]; // Genick, Kopfachse (Genick->Maul), Stirnseite (y,z)
const kopfUV=(y,z)=>{const a=y-PO[0],b=z-PO[1];return[a*AX[0]+b*AX[1],a*NO[0]+b*NO[1]]};
const kopfW=(u,v,x=0)=>[x,PO[0]+u*AX[0]+v*NO[0],PO[1]+u*AX[1]+v*NO[1]];
const AUGE=[.185,.026,.081];
function sdKopf(x,y,z){const a=Math.abs(x),[u,v]=kopfUV(y,z);
  let d=ellipsoid(a,u,v,[0,.085,-.012],[.082,.125,.085]);
  d=smin(d,ellipsoid(a,u,v,[0,.19,.0],[.089,.125,.072]),.05);
  d=smin(d,ellipsoid(a,u,v,[.042,.18,-.085],[.045,.115,.095]),.05);           // Ganasche
  d=smin(d,kapsel(a,u,v,[.012,.22,.01],[.012,.5,.0],.054,.036),.05);          // Nasenrücken
  d=smin(d,kapsel(a,u,v,[.024,.24,-.115],[.017,.5,-.068],.034,.025),.045);     // Unterkiefer
  d=smin(d,ellipsoid(a,u,v,[0,.525,-.012],[.056,.075,.055]),.045);
  d=smin(d,ellipsoid(a,u,v,[0,.578,-.035],[.043,.034,.038]),.035);            // Oberlippe
  d=smin(d,ellipsoid(a,u,v,[0,.535,-.083],[.034,.045,.026]),.02);             // Kinn
  d=smin(d,kapsel(a,u,v,[.074,.235,-.012],[.05,.38,-.012],.012,.007),.03);     // Jochleiste
  d=smin(d,kapsel(a,u,v,[.075,.145,.045],[.078,.215,.05],.017,.013),.03);     // Augenbogen
  d=smin(d,ellipsoid(a,u,v,[.043,.553,.008],[.021,.034,.024]),.02);           // Nüsternwulst
  {const c=Math.cos(.55),s=Math.sin(.55),p=u-.56,q=v-.011,uu=p*c+q*s,vv=-p*s+q*c;d=smax(d,-ellipsoid(a,uu,vv,[.062,0,0],[.021,.021,.0105]),.008)}
  {const vm=-.0615-.02*Math.max(0,.55-u);d=smax(d,-Math.max(Math.abs(v-vm)-.0034,.475-u,-d-.009),.006)}
  // Auge: Wölbung, dann Mandelschlitz
  d=smin(d,ellipsoid(a,u,v,[AUGE[2]-.004,AUGE[0],AUGE[1]],[.022,.036,.03]),.018);
  {const p=(u-AUGE[0])*.96+(v-AUGE[1])*.28,q=-(u-AUGE[0])*.28+(v-AUGE[1])*.96;const m=Math.max(Math.hypot(p,q+.018)-.0375,Math.hypot(p,q-.0215)-.038);d=smax(d,-Math.max(m,.078-a),.004)}
  return d}
const hx=(f,k)=>(x,y,z)=>f(x*k,y,z)/1.18;
function sdHals(x,y,z){const k=1.62-.42*stufe(1.75,1.3,y),X=x*k;let d=kapsel(X,y,z,[0,1.27,.45],[0,1.58,.71],.31,.2);d=smin(d,kapsel(X,y,z,[0,1.58,.71],[0,1.9,.9],.2,.128),.08);
  d=smin(d,kapsel(X,y,z,[0,1.78,.6],[0,1.99,.87],.07,.075),.1);return d/1.2}
function bein(a,y,z,vorn){let d;if(vorn){d=kapsel(a,y,z,[.17,1.0,.45],[.166,.6,.487],.092,.047);d=smin(d,ellipsoid(a,y,z,[.178,.84,.485],[.06,.14,.07]),.05);
    d=smin(d,ellipsoid(a,y,z,[.165,.515,.497],[.046,.065,.05]),.03);d=smin(d,kugel(a,y,z,[.165,.545,.45],.022),.03);
    d=smin(d,smin(kapsel(a,y,z,[.165,.47,.497],[.165,.23,.49],.0305,.029),kapsel(a,y,z,[.165,.48,.462],[.165,.23,.462],.019,.02),.022),.025);
    d=smin(d,ellipsoid(a,y,z,[.165,.205,.483],[.041,.043,.05]),.025);d=smin(d,kapsel(a,y,z,[.165,.19,.492],[.165,.1,.538],.034,.043),.02);return Math.min(d,huf(a-.165,y,z-.552))}
  d=kapsel(a,y,z,[.16,.98,-.43],[.152,.66,-.725],.125,.052);d=smin(d,kapsel(a,y,z,[.155,.98,-.62],[.15,.7,-.785],.045,.021),.05);
  d=smin(d,ellipsoid(a,y,z,[.15,.595,-.74],[.042,.075,.052]),.03);d=smin(d,kapsel(a,y,z,[.15,.685,-.795],[.15,.57,-.785],.026,.024),.025);
  d=smin(d,smin(kapsel(a,y,z,[.15,.55,-.748],[.15,.24,-.735],.035,.031),kapsel(a,y,z,[.15,.56,-.782],[.15,.24,-.765],.019,.02),.022),.025);
  d=smin(d,ellipsoid(a,y,z,[.15,.212,-.742],[.042,.045,.052]),.025);d=smin(d,kapsel(a,y,z,[.15,.195,-.733],[.15,.1,-.69],.035,.043),.02);return Math.min(d,huf(a-.15,y,z+.676))}
function huf(x,y,z){const zc=z+(y-.0)*.42-.004,r=.071-y*.2,h=zc<0?1.0:1.0;return smax(smax((Math.hypot(x,zc*h)-r)*.9,y-.088,.012),.002-y,.004)}
function sdRumpf(x,y,z){const a=Math.abs(x);
  let d=ellipsoid(a,y,z,[0,1.235,.2],[.265,.355,.5]);d=smin(d,ellipsoid(a,y,z,[0,1.255,-.12],[.285,.29,.5]),.12);
  d=smin(d,ellipsoid(a,y,z,[0,1.35,-.4],[.25,.215,.36]),.14);d=smin(d,ellipsoid(a,y,z,[.075,1.35,-.55],[.18,.235,.29]),.1);
  d=smin(d,kapsel(a,y,z,[0,1.52,.42],[0,1.485,.12],.075,.05),.12);                                       // Widerrist
  d=smin(d,ellipsoid(a,y,z,[.135,1.15,-.6],[.135,.3,.23]),.1);d=smin(d,kapsel(a,y,z,[.17,1.18,-.42],[.17,1.0,-.38],.13,.11),.09); // Keule, Knie
  d=smin(d,kapsel(a,y,z,[.12,1.42,.34],[.15,1.15,.55],.11,.105),.1);d=smin(d,kapsel(a,y,z,[.155,1.14,.55],[.17,.98,.45],.105,.09),.09); // Schulter, Oberarm
  d=smin(d,ellipsoid(a,y,z,[.07,1.1,.555],[.1,.17,.14]),.09);d=smin(d,kugel(a,y,z,[.175,.985,.36],.05),.06);return d}
const sdPferd=(x,y,z)=>{const a=Math.abs(x);let d=1e3;
  if(y>.75)d=sdRumpf(x,y,z);if(y<1.35){const v=bein(a,y,z,true),h=bein(a,y,z,false);const l=z>-.15?v:h;d=y>.75?smin(d,l,.07):l}
  if(z>.1&&y>.7){d=smin(d,sdHals(x,y,z),.11);if(y>1.4)d=smin(d,sdKopf(x,y,z),.055)}return d};
const PK={r:[null,0,0,0],h1:['r',0,1.34,.42],h2:['h1',0,1.64,.72],k:['h2',0,1.93,.95]};
for(const [n,s] of [['l',1],['r',-1]]){PK['ua_'+n]=['r',.17*s,.985,.44];PK['ro_'+n]=['ua_'+n,.165*s,.515,.49];PK['fe_'+n]=['ro_'+n,.165*s,.205,.485]}
for(const [n,s] of [['l',1],['r',-1]]){PK['hu_'+n]=['r',.16*s,1.12,-.45];PK['sp_'+n]=['hu_'+n,.15*s,.62,-.755];PK['fh_'+n]=['sp_'+n,.15*s,.215,-.745]}
const PN=Object.keys(PK);
function pfGew(x,y,z){const w={r:1};const teil=(von,nach,q)=>{const m=w[von]*q;w[von]-=m;w[nach]=(w[nach]||0)+m};
  if(z>.12&&y>1.0){const s=((y-1.34)*.805+(z-.42)*.593)/.845;teil('r','h1',stufe(.12,.55,s));if(w.h1){teil('h1','h2',stufe(.42,.85,s));const q=sdHals(x,y,z)-sdKopf(x,y,z);if(w.h2)teil('h2','k',stufe(-.035,.05,q)*stufe(.6,.85,s+.25))}}
  if(z>.15&&y<1.12&&Math.abs(x)>.03){const n=x>0?'l':'r',a=Math.abs(x),ab=Math.max(0,Math.min(kapsel(a,y,z,[.17,1.0,.45],[.165,.2,.49],.07),kapsel(a,y,z,[.165,.2,.49],[.165,.03,.56],.09)));const g=stufe(.12,.03,ab)*stufe(1.06,.9,y);teil('r','ua_'+n,g);if(y<.6){teil('ua_'+n,'ro_'+n,stufe(.565,.465,y));teil('ro_'+n,'fe_'+n,stufe(.235,.175,y))}}
  if(z<-.2&&y<1.3&&Math.abs(x)>.03){const n=x>0?'l':'r',a=Math.abs(x),ab=Math.max(0,Math.min(kapsel(a,y,z,[.16,1.0,-.43],[.152,.66,-.725],.12,.05),kapsel(a,y,z,[.15,.62,-.76],[.15,.03,-.69],.07)));teil('r','hu_'+n,stufe(.16,.04,ab)*stufe(1.25,.9,y)*stufe(-.2,-.34,z));if(y<.75){teil('hu_'+n,'sp_'+n,stufe(.69,.55,y));teil('sp_'+n,'fh_'+n,stufe(.25,.185,y))}}
  return Object.entries(w).filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4)}
function gewichten(g){const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const e=pfGew(p.getX(i),p.getY(i),p.getZ(i)),s=e.reduce((a,v)=>a+v[1],0);e.forEach(([n,w],q)=>{si[i*4+q]=PN.indexOf(n);sw[i*4+q]=w/s})}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
const FELL=new T.Color('#6b3a1c'),FELLH=new T.Color('#8a5128'),SCHW=new T.Color('#1d130e'),HORN=new T.Color('#5a4d42'),MEHL=new T.Color('#3a241a');
function fellfarbe(x,y,z){const c=FELL.clone();c.lerp(FELLH,stufe(1.25,.95,y)*.55);const n=rausch(x*9,y*9,z*7)*.09+rausch(x*60,y*22,z*60)*.09;c.multiplyScalar(1+n);
  c.lerp(SCHW,stufe(.78,.5,y)*.93);if(y<.092){c.copy(HORN).multiplyScalar(.75+.35*rausch(x*8,y*110,z*8)+.2);if(y>.08)c.lerp(SCHW,.6)}
  if(z>.8&&y>1.3){const [u,v]=kopfUV(y,z);if(u>.36&&v>-.2)c.lerp(MEHL,stufe(.4,.54,u)*.85);if(Math.abs(x)>.05){const e=Math.hypot((u-AUGE[0])*1.0,(v-AUGE[1])*1.15);c.lerp(SCHW,stufe(.052,.03,e)*.8)}
    const c1=Math.cos(.55),s1=Math.sin(.55),p=u-.56,q=v-.011,uu=p*c1+q*s1,vv=-p*s1+q*c1;if(Math.abs(x)>.025&&Math.hypot(uu,vv*1.9)<.02)c.lerp(new T.Color('#120807'),.9);if(Math.abs(v+.0615+.02*Math.max(0,.55-u))<.0045&&u>.475)c.multiplyScalar(.35)}
  return c}
// Oberfläche suchen: von p in Richtung r (nach innen) marschieren
const treffe=(f,p,r,max=.5)=>{let s=0;for(let i=0;i<70;i++){const d=f(p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s);if(d<.0002||s>max)break;s+=d*.8}return[p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s]};
function straehne(pts,r0,seg=12,r1=.12){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,seg,r0,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=Math.floor(i/6)/seg,m=c.getPointAt(Math.min(1,q)),f=Math.max(r1,Math.sin(Math.min(1,.28+q*.8)*Math.PI)**.7);p.setXYZ(i,m.x+(p.getX(i)-m.x)*f,m.y+(p.getY(i)-m.y)*f,m.z+(p.getZ(i)-m.z)*f)}g.computeVertexNormals();return g}
function riemen_(P,N,b=.011,h=.005,zu=true){const n=P.length,pos=[],I=[];for(let i=0;i<n;i++){const a=V(...P[zu?(i+n-1)%n:Math.max(0,i-1)]),c=V(...P[zu?(i+1)%n:Math.min(n-1,i+1)]),t=c.sub(a).normalize(),no=V(...N[i]).normalize(),q=t.clone().cross(no).normalize(),p=V(...P[i]);for(const [e,f] of [[-1,0],[-1,1],[1,1],[1,0]]){const w=p.clone().addScaledVector(q,e*b).addScaledVector(no,f*h);pos.push(w.x,w.y,w.z)}}
  for(let i=0;i<(zu?n:n-1);i++){const j=(i+1)%n;for(let k=0;k<4;k++){const l=(k+1)%4;I.push(i*4+k,j*4+k,j*4+l,i*4+k,j*4+l,i*4+l)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(I);const h2=g.toNonIndexed();h2.computeVertexNormals();return h2}
let PF=null;
function pferdTeile(){if(PF)return PF;const f=sdPferd;
  const G=[netz(f,[[-.42,.84,-1.0],[.42,1.75,.98]],.0135),netz(f,[[-.33,-.02,-.92],[.33,.88,.72]],.009),netz(f,[[-.2,1.42,.62],[.2,2.24,1.5]],.0049)].map((g,i)=>{if(i===2){const p=g.attributes.position,x=g.index.array,I=[];const nah=q=>{const [u,v]=kopfUV(p.getY(q),p.getZ(q));return Math.abs(p.getX(q))>.055&&Math.abs(u-AUGE[0])<.043&&Math.abs(v-AUGE[1])<.036};for(let k=0;k<x.length;k+=3)if(!(nah(x[k])&&nah(x[k+1])&&nah(x[k+2])))I.push(x[k],x[k+1],x[k+2]);g.setIndex(I)}gewichten(g);return faerben(g,fellfarbe)});
  for(const s of [1,-1]){const m=kopfW(AUGE[0],AUGE[1],s*.082);const g=netz(f,[[m[0]-.034,m[1]-.066,m[2]-.066],[m[0]+.034,m[1]+.066,m[2]+.066]],.0019);const p=g.attributes.position,x=g.index.array,I=[];const nah=q=>{const [u,v]=kopfUV(p.getY(q),p.getZ(q));return Math.abs(u-AUGE[0])<.047&&Math.abs(v-AUGE[1])<.040};for(let k=0;k<x.length;k+=3)if(nah(x[k])&&nah(x[k+1])&&nah(x[k+2]))I.push(x[k],x[k+1],x[k+2]);g.setIndex(I);gewichten(g);G.push(faerben(g,fellfarbe))}
  // Mähne: fällt nach rechts (-x)
  const kamm=[[1.6,.36],[1.735,.47],[1.88,.61],[1.99,.74],[2.075,.87],[2.1,.97]],kk=new T.CatmullRomCurve3(kamm.map(([y,z])=>V(0,y,z)));const ma=[];const fh=(x,y,z)=>f(x,y,z);
  for(let i=0;i<150;i++){const q=.02+.97*((i+.5)/150),c=kk.getPoint(q);const o=treffe(fh,[(zufall(i,8)-.35)*.03,c.y+.12*.6,c.z-.12*.8],[0,-.6,.8],.3);const L=(.24+.13*Math.sin(q*Math.PI)+.1*zufall(i,2))*(q<.12?.6:1),pts=[[o[0]+.012,o[1]-.014,o[2]+.004]];const s=-1;const n=6,vz=.10+.12*zufall(i,4);
    for(let j=1;j<=n;j++){const e=j/n,y=o[1]-L*e+.012,z=o[2]+L*e*vz-.03*e*(zufall(i,5)-.5);const h=treffe(fh,[s*.32,y,z],[-s,0,0],.33);let xx=Math.abs(h[0])<.02?s*.02:h[0];pts.push([xx+s*(.009+.012*zufall(i,6)+.006*Math.sin(e*7+i)),y,z])}pts.splice(1,0,[(pts[0][0]*.4+pts[1][0]*.6),Math.max(pts[0][1],pts[1][1])+.010,(pts[0][2]+pts[1][2])/2]);ma.push(straehne(pts,.0085+.005*zufall(i,7),14))}
  // Schopf
  for(let i=0;i<22;i++){const x0=(zufall(i,1)-.5)*.05,L=.15+.09*zufall(i,2),pts=[];for(let j=0;j<=6;j++){const e=j/6,u=-.005+L*e,x=x0*(1+e*1.1);const p0=kopfW(u,.2,x),h=treffe(fh,p0,[0,-NO[0],-NO[1]],.3);const o=.006+.009*zufall(i,3);pts.push([h[0],h[1]+NO[0]*o,h[2]+NO[1]*o])}ma.push(straehne(pts,.008+.003*zufall(i,4),12))}
  const mg=mergeGeometries(ma);gewichten(mg);faerben(mg,(x,y,z)=>{const s=.8+.55*Math.abs(rausch(x*70,y*9,z*70));return[s,s*.92,s*.86]});
  // Schweif
  const sw=[];for(let i=0;i<120;i++){const a=zufall(i,1)*6.28,r=Math.sqrt(zufall(i,2)),L=.78+.3*zufall(i,3),dx=Math.cos(a)*r,dz=Math.sin(a)*r;sw.push(straehne([[dx*.022,dz*.02+.01,.03],[dx*.035,.015+dz*.02,-.075],[dx*.055,-.12,-.145+dz*.03],[dx*.075,-L*.45,-.15+dz*.055],[dx*.075+.012*Math.sin(i),-L*.78,-.135+dz*.05],[dx*.035,-L,-.12+dz*.03]],.0105+.005*zufall(i,4),16,.1))}
  const sg=faerben(mergeGeometries(sw),(x,y,z)=>{const s=.8+.55*Math.abs(rausch(x*80,y*7,z*80));return[s,s*.92,s*.86]});
  // Ohr: Blattform mit Muschel, Öffnung nach +z, Wurzel im Ursprung
  const ohr=netz((x,y,z)=>{const q=clamp(y/.165),br=.031*Math.sin(Math.PI*Math.min(1,.2+q*.8))**.75+.003;let d=ellipsoid(x-.006*q,y,z,[0,.06,0],[.031,.108,.024]);d=smax(d,-ellipsoid(x-.006*q,y,z,[0,.078,.021],[.0215,.083,.02]),.006);return smin(d,kugel(x,y,z,[0,-.022,-.004],.026),.03)},[[-.05,-.06,-.045],[.05,.18,.045]],.0045);faerben(ohr,(x,y,z,nx,ny,nz)=>{const c=FELL.clone();if(y>.12)c.lerp(SCHW,.7*stufe(.12,.165,y));if(nz>.1&&z>-.012&&Math.abs(x)<.02&&y>.0)c.lerp(new T.Color('#3a221a'),.7);return c});
  // Halfter
  const li=[];const kf_=sdKopf;const nrm=p=>{const e=.006,g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(...a)-f(...b)}),l=Math.hypot(...g);return g.map(v=>v/l)};const R0=riemen_;const riemen=(P,N,...r)=>{const M=P.map(nrm);return R0(P.map((p,i)=>p.map((v,k)=>v+M[i][k]*.0015)),M,...r)};const ring=(u0,u1,du,vm,n=56)=>{const P=[],N=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI,cx=Math.cos(a),cv=Math.sin(a),v0=cv*.26+vm,u=lerp(u0,u1,(1-cv)/2);const o=kopfW(u,v0,cx*.26),m=kopfW(u,vm,0),r=[m[0]-o[0],m[1]-o[1],m[2]-o[2]],l=Math.hypot(...r);const h=treffe(du||kf_,o,r.map(v=>v/l),l);P.push([h[0]-r[0]/l*.0015,h[1]-r[1]/l*.0015,h[2]-r[2]/l*.0015]);N.push(r.map(v=>-v))}return[P,N]};
  li.push(riemen(...ring(.4,.37,null,-.03)));
  for(const s of [1,-1]){const P=[],N=[];for(let j=0;j<=22;j++){const e=j/22,u=lerp(.392,.02,e),v=lerp(-.03,-.018,e)-.022*Math.sin(e*Math.PI);const o=kopfW(u,v,s*.25),h=treffe(f,o,[-s,0,0],.25);P.push([h[0]+s*.0015,h[1],h[2]]);N.push([s,0,0])}li.push(riemen(P,N,.0095,.005,false))}
  {const P=[],N=[];for(let i=0;i<=44;i++){const a=lerp(-.12,Math.PI+.12,i/44),cx=Math.cos(a),cv=Math.sin(a);const m=kopfW(.012,-.018,0),o=kopfW(.012-.03*Math.max(0,cv),-.018+cv*.24,cx*.24),r=[m[0]-o[0],m[1]-o[1],m[2]-o[2]],l=Math.hypot(...r),h=treffe(f,o,r.map(v=>v/l),l);P.push([h[0]-r[0]/l*.003,h[1]-r[1]/l*.003,h[2]-r[2]/l*.003]);N.push(r.map(v=>-v))}li.push(riemen(P,N,.0095,.005,false))}
  {const P=[],N=[];for(let i=0;i<=30;i++){const a=lerp(Math.PI+.12,2*Math.PI-.12,i/30),cx=Math.cos(a),cv=Math.sin(a);const m=kopfW(.06,-.05,0),o=kopfW(.06+.045*-cv,-.05+cv*.28,cx*.26),r=[m[0]-o[0],m[1]-o[1],m[2]-o[2]],l=Math.hypot(...r),h=treffe(f,o,r.map(v=>v/l),l);P.push([h[0]-r[0]/l*.003,h[1]-r[1]/l*.003,h[2]-r[2]/l*.003]);N.push(r.map(v=>-v))}li.push(riemen(P,N,.0085,.005,false))}
  const ringe=[1,-1].map(s=>{const o=kopfW(.392,-.032,s*.25);return treffe(kf_,o,[-s,0,0],.25)});
  return PF={G,mg,sg,ohr,li:mergeGeometries(li),ringe}}
export class Pferd extends T.Group{
  constructor(b){super();const P=pferdTeile();this.k={};const bs=PN.map(n=>{const o=new T.Bone();this.k[n]=o;return o});for(const n of PN){const [pa,...a]=PK[n],p=pa?PK[pa].slice(1):[0,0,0];this.k[n].position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);(pa?this.k[pa]:this).add(this.k[n])}this.updateMatrixWorld(true);const sk=new T.Skeleton(bs);
    const fell=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.56,clearcoat:.12,clearcoatRoughness:.45,sheen:.4,sheenRoughness:.4,sheenColor:new T.Color('#b98a5c')});
    fell.onBeforeCompile=FELLSH;const haar=new T.MeshPhysicalMaterial({color:'#1c1310',vertexColors:true,roughness:.42,sheen:.5,sheenColor:new T.Color('#8a7060'),sheenRoughness:.35}),led=b.mat('#8c4a1f',{rau:.45,lack:.35}),mes=b.mat('#d8a63a',{metall:.9,rau:.25});
    const add=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.bind(sk,new T.Matrix4());s.castShadow=s.receiveShadow=true;s.frustumCulled=false;this.add(s);return s};P.G.forEach(g=>add(g,fell));add(P.mg,haar);
    const M=(g,m,p)=>{const s=new T.Mesh(g,m);s.castShadow=s.receiveShadow=true;p.add(s);return s};
    const kg=this.kg=new T.Group();const kp=PK.k.slice(1);kg.position.set(-kp[0],-kp[1],-kp[2]);this.k.k.add(kg);M(P.li,led,kg);
    P.ringe.forEach((p,i)=>{const r=M(new T.TorusGeometry(.017,.0035,10,28),mes,kg),s=i?-1:1;r.position.set(p[0]+s*.007,p[1],p[2]);r.rotation.y=Math.PI/2});
    this.ohren=[1,-1].map(s=>{const g=new T.Group();g.position.set(...kopfW(.012,.058,s*.047));kg.add(g);M(P.ohr,fell,g);g.scale.setScalar(.86);return g});
    this.lider=[];this.augen=[1,-1].map(s=>{const g=new T.Group();g.position.set(...kopfW(AUGE[0],AUGE[1],s*(AUGE[2]-.0125)));g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...[0,...AX]).multiplyScalar(-s),V(0,...NO),V(s,0,0)));kg.add(g);const e=M(new T.SphereGeometry(.0325,40,28),new T.MeshPhysicalMaterial({map:augTex(),roughness:.06,clearcoat:1,clearcoatRoughness:.02}),g);e.rotation.y=-Math.PI/2;e.castShadow=false;const l=M(new T.SphereGeometry(.0336,32,16,0,7,0,Math.PI/2),b.mat('#2a1810',{rau:.5}),g);l.castShadow=false;this.lider.push(l);return e});
    const s=this.schweif=new T.Group();s.position.set(0,1.475,-.79);this.add(s);M(P.sg,haar,s);this.halt({})}
  // klopf 0 (steht) … 1 (gehoben), hals/kopf>0 = senken, gier = Kopf seitlich (+ = nach +x), ohr -1 (zurück)…1 (gespitzt)
  halt({klopf=0,links=0,hals=0,kopf=0,gier=0,ohr=.6,ohr2=ohr,lid=1,t=0}={}){const k=this.k;k.h1.rotation.set(hals*.55,gier*.4,0,'YXZ');k.h2.rotation.set(hals*.45,gier*.35,0,'YXZ');k.k.rotation.set(kopf-hals*.35,gier*.35,0,'YXZ');
    for(const [n,h] of [['r',klopf],['l',links]]){k['ua_'+n].rotation.x=-h*.82;k['ro_'+n].rotation.x=h*1.38;k['fe_'+n].rotation.x=h*.6}
    this.ohren.forEach((o,i)=>{const s=i?-1:1,e=i?ohr2:ohr;o.rotation.set(lerp(-.75,.12,(e+1)/2),s*lerp(1.3,.35,(e+1)/2),-s*.16,'XYZ');});this.lider.forEach(l=>{l.rotation.x=lerp(1.25,-.62,clamp(lid))});
    this.schweif.rotation.set(.05*Math.sin(t*1.3),0,.1*Math.sin(t*1.9)+.05*Math.sin(t*3.1));return this}
  // Galopp: Phase p (1 = ein Sprung). Beine reine Funktion der Phase
  galopp(p,st=1){const k=this.k,W=2*Math.PI,s=(a,o=0)=>Math.sin(W*(p+a)+o);this.rumpf=.07*s(.05)*st;k.r.position.y=.055*s(.2)*st;k.r.rotation.x=-.075*s(.1)*st;
    for(const [n,o] of [['l',0],['r',.12]]){const v=s(o),h=s(o+.42);k['ua_'+n].rotation.x=(-.25-.62*v)*st;const he=Math.max(0,s(o+.3));k['ro_'+n].rotation.x=(.12+1.35*he*he)*st;k['fe_'+n].rotation.x=(.2+.7*he)*st;
      k['hu_'+n].rotation.x=(-.1-.52*h)*st;const hh=Math.max(0,s(o+.42+.3));k['sp_'+n].rotation.x=(.1+.75*hh)*st;k['fh_'+n].rotation.x=(.1+.6*hh)*st}
    k.h1.rotation.x=(.16+.09*s(.35))*st;k.h2.rotation.x=.08*st;k.k.rotation.x=(-.12+.05*s(.4))*st;this.schweif.rotation.set(.85+.15*s(.2),0,.12*s(.6));return this}
  kopfpunkt(u,v,x=0){this.updateMatrixWorld(true);return this.kg.localToWorld(V(...kopfW(u,v,x)))}
}
const FELLSH=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRuhe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRuhe=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRuhe;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q=vRuhe;q.z+=q.y*.5;float a=n3(q*vec3(330.,260.,75.)),b=n3(q*vec3(330.,260.,75.)+37.);normal=normalize(normal+.13*vec3(a-.5,b-.5,0.));diffuseColor.rgb*=.8+.4*a*(.5+n3(q*14.));}')};
let AT=null;function augTex(){if(AT)return AT;const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#e8ddd0';g.fillRect(0,0,1024,512);const x=512,y=256;g.save();g.translate(x,y);let q=g.createRadialGradient(0,0,20,0,0,190);q.addColorStop(0,'#5a2f12');q.addColorStop(.6,'#4a2410');q.addColorStop(.82,'#1c0d06');q.addColorStop(1,'#140a06');g.fillStyle=q;g.beginPath();g.arc(0,0,190,0,7);g.fill();for(let i=0;i<150;i++){const a=zufall(i)*6.283,r=60+zufall(i,2)*60;g.strokeStyle=`rgba(${150+zufall(i,3)*60},${85+zufall(i,4)*30},40,.22)`;g.lineWidth=3;g.beginPath();g.moveTo(Math.cos(a)*55,Math.sin(a)*40);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.stroke()}g.fillStyle='#070405';g.beginPath();g.ellipse(0,0,72,40,0,0,7);g.fill();g.restore();AT=new T.CanvasTexture(c);AT.colorSpace=T.SRGBColorSpace;AT.anisotropy=8;return AT}
// Klopfen: Aufschlagzeiten z; liefert Hubhöhe 0..1
// Sattelzeug: Decke, Sattel mit hohen Zwieseln, Bügel, Zügel. Pferderücken bei y ~1.50
export function satteln(b,p,{decke='#7a1f28',gold='#c8a24a'}={}){const g=new T.Group();p.k.r.add(g);const L=b.mat('#4e2c1a',{rau:.5,lack:.25}),D=b.stoff('textil',{farbe:decke,wdh:[3,3]}),M=new T.MeshPhysicalMaterial({color:gold,metalness:1,roughness:.3});const f=sdPferd;
  const flaeche=(z0,z1,y0,o,mat,rund=0)=>{const n=26,k=46,P=[],U=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){const z=lerp(z0,z1,j/n),e=(i/k*2-1),yb=y0+rund*((j/n*2-1)**2);const a=e*Math.PI*.5;const ur=[Math.sin(a)*.6,Math.abs(e)<.5?1.9:lerp(1.9,yb,(Math.abs(e)-.5)*2),z];let d;if(Math.abs(e)<.5){const q=e*2,w=q*1.2;d=[-Math.sin(w),-Math.cos(w),0];ur[0]=Math.sin(w)*.75;ur[1]=1.22+Math.cos(w)*.75}else{const w=Math.sign(e);d=[-w,0,0];ur[0]=w*.75;const q=(Math.abs(e)-.5)*2;ur[1]=lerp(1.49,yb,q)}
      const h=treffe(f,ur,d,1.2);P.push(h[0]-d[0]*o,h[1]-d[1]*o,z);U.push(i/k*1.6,j/n*(z1-z0)*1.2)}for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=j*(k+1)+i;I.push(a,a+k+1,a+1,a+1,a+k+1,a+k+2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();mat.side=T.DoubleSide;const m=new T.Mesh(q,mat);m.castShadow=m.receiveShadow=true;g.add(m);return[P,k+1,n]};
  const [P,k,n]=flaeche(-.46,.30,.98,.014,D,-.03);const rohr=(pts,r,m,zu=false)=>{const e=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q)),zu),pts.length*3,r,8,zu),m);e.castShadow=e.receiveShadow=true;g.add(e);return e};const pk=i=>[P[i*3],P[i*3+1],P[i*3+2]];
  const rand=[];for(let i=0;i<k;i++)rand.push(pk(i));for(let j=1;j<=n;j++)rand.push(pk(j*k+k-1));for(let i=k-2;i>=0;i--)rand.push(pk(n*k+i));for(let j=n-1;j>0;j--)rand.push(pk(j*k));rohr(rand,.009,M,true);
  flaeche(-.30,.16,1.12,.042,L.clone(),.04);const sitz=new T.Mesh(netz((x,y,z)=>{let d=ellipsoid(x,y,z,[0,1.50,-.07],[.20,.055,.24]);d=smin(d,kapsel(x,y,z,[-.10,1.575,.13],[.10,1.575,.13],.035),.07);d=smin(d,kapsel(x,y,z,[-.15,1.60,-.28],[.15,1.60,-.28],.034),.08);return d},[[-.26,1.40,-.36],[.26,1.68,.22]],.011),L);sitz.castShadow=sitz.receiveShadow=true;g.add(sitz);
  for(const s of [1,-1]){rohr([[s*.27,1.46,.02],[s*.36,1.2,.05],[s*.385,.86,.08]],.009,L);const e=rohr(Array.from({length:14},(_,i)=>{const a=i/14*6.283;return[s*.385,.79+Math.cos(a)*.07,.08+Math.sin(a)*.06]}),.007,M,true)}
  {const pt=[];for(let i=0;i<=40;i++){const w=i/40*Math.PI*2,h=treffe(f,[Math.sin(w)*.8,1.25+Math.cos(w)*.8,.06],[-Math.sin(w),-Math.cos(w),0],1.2);pt.push([h[0]+Math.sin(w)*.006,h[1]+Math.cos(w)*.006,.06])}rohr(pt,.013,L,true)}
  p.sattel=g;return p}
