// Shetlandpony: eigener SDF-Körper mit Skelett, Fell aus Halmen, dichte Mähne und Schweif, Halfter mit Schleife, Schritt mit fester Hufstellung.
// Blick +z, Meter, linke Seite = +x. Widerrist .95 m. Alles reine Funktion der übergebenen Werte.
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import {netz,smin,smax,kugel,ellipsoid,kapsel,faerben} from 'sdf';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {halme,fellMat} from './fell.js';
const {PI,sin,cos,abs,min,max,hypot}=Math;
// ---------- Kopf in (u,v): u Genick->Maul, v zur Stirnseite. KS = Größe gegen Pferdekopf
const KS=.75,PO=[1.095,.565],AX=[-.80,.60],NO=[.60,.80];
const uvW=(y,z)=>{const a=y-PO[0],b=z-PO[1];return[(a*AX[0]+b*AX[1])/KS,(a*NO[0]+b*NO[1])/KS]};
export const kopfW=(u,v,x=0)=>[x*KS,PO[0]+(u*AX[0]+v*NO[0])*KS,PO[1]+(u*AX[1]+v*NO[1])*KS];
const AUGE=[.205,.030,.092],EG=1.46;
function sdKopf(x,y,z){const a=abs(x)/KS,[u,v]=uvW(y,z);
  let d=ellipsoid(a,u,v,[0,.085,-.012],[.098,.128,.092]);
  d=smin(d,ellipsoid(a,u,v,[0,.185,.002],[.104,.125,.078]),.05);
  d=smin(d,ellipsoid(a,u,v,[.046,.185,-.088],[.054,.118,.092]),.06);
  d=smin(d,kapsel(a,u,v,[.012,.24,.000],[.012,.49,-.004],.060,.044),.06);
  d=smin(d,kapsel(a,u,v,[.026,.25,-.115],[.019,.48,-.070],.040,.031),.05);
  d=smin(d,ellipsoid(a,u,v,[0,.515,-.012],[.064,.074,.060]),.05);
  d=smin(d,ellipsoid(a,u,v,[0,.560,-.034],[.050,.036,.040]),.035);
  d=smin(d,ellipsoid(a,u,v,[0,.520,-.086],[.040,.046,.030]),.022);
  d=smin(d,kapsel(a,u,v,[.084,.155,.045],[.090,.232,.052],.018,.014),.035);
  d=smin(d,ellipsoid(a,u,v,[.046,.540,.008],[.022,.032,.024]),.022);
  {const c=cos(.55),s=sin(.55),p=u-.546,q=v-.012,uu=p*c+q*s,vv=-p*s+q*c;d=smax(d,-ellipsoid(a,uu,vv,[.066,0,0],[.022,.019,.0100]),.008)}
  {const vm=-.0620-.02*max(0,.54-u)+.012*stufe(.50,.44,u);d=smax(d,-max(abs(v-vm)-.0032,.455-u,-d-.009),.006)}
  d=smin(d,ellipsoid(a,u,v,[AUGE[2]-.004,AUGE[0],AUGE[1]],[.026,.054,.045]),.022);
  {const p=((u-AUGE[0])*.97+(v-AUGE[1])*.24)/EG,q=(-(u-AUGE[0])*.24+(v-AUGE[1])*.97)/EG;const m=max(hypot(p,q+.018)-.0375,hypot(p,q-.0205)-.038)*EG;d=smax(d,-max(m,.086-a),.004)}
  return d*KS}
function sdHals(x,y,z){const k=1.42-.30*stufe(.95,.66,y),X=x*k;let d=kapsel(X,y,z,[0,.72,.25],[0,.90,.40],.205,.158);d=smin(d,kapsel(X,y,z,[0,.90,.40],[0,1.045,.515],.158,.105),.07);
  d=smin(d,kapsel(X,y,z,[0,.99,.33],[0,1.10,.49],.052,.052),.09);return d/1.2}
const huf=(x,y,z)=>{const zc=z+y*.46-.004,r=.0585-y*.22;return smax(smax((hypot(x,zc)-r)*.9,y-.056,.010),.002-y,.004)};
function bein(a,y,z,vorn){let d;if(vorn){d=kapsel(a,y,z,[.128,.58,.265],[.123,.315,.290],.080,.043);
    d=smin(d,ellipsoid(a,y,z,[.123,.285,.296],[.043,.047,.044]),.03);
    d=smin(d,kapsel(a,y,z,[.123,.26,.290],[.123,.14,.287],.0345,.0325),.025);d=smin(d,kapsel(a,y,z,[.123,.27,.268],[.123,.14,.266],.020,.021),.022);
    d=smin(d,ellipsoid(a,y,z,[.123,.115,.287],[.042,.037,.044]),.022);d=smin(d,kapsel(a,y,z,[.123,.108,.292],[.123,.062,.316],.034,.043),.02);return min(d,huf(a-.123,y,z-.324))}
  d=kapsel(a,y,z,[.118,.60,-.345],[.114,.390,-.470],.105,.050);d=smin(d,kapsel(a,y,z,[.116,.60,-.42],[.112,.415,-.505],.042,.022),.05);
  d=smin(d,ellipsoid(a,y,z,[.112,.350,-.484],[.039,.054,.046]),.03);d=smin(d,kapsel(a,y,z,[.112,.405,-.516],[.112,.335,-.510],.023,.021),.022);
  d=smin(d,kapsel(a,y,z,[.112,.325,-.487],[.112,.145,-.477],.035,.033),.025);d=smin(d,kapsel(a,y,z,[.112,.33,-.507],[.112,.145,-.497],.020,.021),.022);
  d=smin(d,ellipsoid(a,y,z,[.112,.118,-.478],[.042,.038,.045]),.022);d=smin(d,kapsel(a,y,z,[.112,.110,-.472],[.112,.062,-.448],.034,.043),.02);return min(d,huf(a-.112,y,z+.440))}
function sdRumpf(x,y,z){const a=abs(x);let d=ellipsoid(a,y,z,[0,.675,.13],[.218,.232,.310]);d=smin(d,ellipsoid(a,y,z,[0,.622,-.09],[.298,.262,.352]),.09);
  d=smin(d,ellipsoid(a,y,z,[0,.725,-.300],[.212,.180,.250]),.10);d=smin(d,ellipsoid(a,y,z,[.060,.715,-.395],[.158,.182,.180]),.08);
  d=smin(d,kapsel(a,y,z,[0,.865,.23],[0,.845,.05],.060,.045),.10);d=smin(d,ellipsoid(a,y,z,[.112,.605,-.410],[.106,.200,.158]),.08);
  d=smin(d,kapsel(a,y,z,[.092,.80,.20],[.120,.62,.320],.088,.086),.08);d=smin(d,ellipsoid(a,y,z,[.050,.625,.350],[.098,.130,.098]),.08);return d}
const sdPony=(x,y,z)=>{const a=abs(x);let d=1e3;if(y>.36)d=sdRumpf(x,y,z);if(y<.80){const l=z>-.10?bein(a,y,z,true):bein(a,y,z,false);d=y>.36?smin(d,l,.055):l}
  if(z>.02&&y>.42){d=smin(d,sdHals(x,y,z),.09);if(y>.70)d=smin(d,sdKopf(x,y,z),.045)}return d};
// ---------- Knochen
const PK={r:[null,0,0,0],h1:['r',0,.74,.27],h2:['h1',0,.91,.41],k:['h2',0,1.055,.525],ki:['k',...kopfW(.09,-.045)]};
for(const [n,s] of [['l',1],['r',-1]]){PK['ua_'+n]=['r',.126*s,.62,.262];PK['ro_'+n]=['ua_'+n,.123*s,.285,.294];PK['fe_'+n]=['ro_'+n,.123*s,.115,.288];PK['hu_'+n]=['r',.116*s,.64,-.300];PK['sp_'+n]=['hu_'+n,.112*s,.352,-.486];PK['fh_'+n]=['sp_'+n,.112*s,.118,-.478]}
const PN=Object.keys(PK);
const HUF={vl:[.123,0,.324],vr:[-.123,0,.324],hl:[.112,0,-.440],hr:[-.112,0,-.440]};
function gew(x,y,z){const w={r:1},teil=(v,n,q)=>{if(!w[v])return;const m=w[v]*q;w[v]-=m;w[n]=(w[n]||0)+m},a=abs(x),n=x>0?'l':'r';
  if(z>.12&&y>.66){const s=((y-.74)*.772+(z-.27)*.636)/.408;teil('r','h1',stufe(-.05,.42,s));teil('h1','h2',stufe(.38,.78,s));const q=sdHals(x,y,z)-sdKopf(x,y,z);teil('h2','k',stufe(-.030,.040,q)*stufe(.55,.80,s+.2));
    if(w.k){const [u,v]=uvW(y,z),vm=-.0620-.02*max(0,.54-u)+.012*stufe(.50,.44,u);teil('k','ki',stufe(.012,-.006,v-vm-.06*stufe(.40,.24,u)*-1)*stufe(.20,.34,u))}}
  if(z>.05&&y<.66&&a>.02){const ab=max(0,min(kapsel(a,y,z,[.126,.60,.27],[.123,.12,.29],.055),kapsel(a,y,z,[.123,.12,.29],[.123,.02,.33],.06)));teil('r','ua_'+n,stufe(.09,.015,ab)*stufe(.62,.47,y));if(y<.36){teil('ua_'+n,'ro_'+n,stufe(.318,.255,y));teil('ro_'+n,'fe_'+n,stufe(.138,.095,y))}}
  if(z<-.10&&y<.74&&a>.02){const ab=max(0,min(kapsel(a,y,z,[.116,.60,-.34],[.113,.39,-.475],.085,.045),kapsel(a,y,z,[.112,.36,-.49],[.112,.02,-.45],.055)));teil('r','hu_'+n,stufe(.11,.02,ab)*stufe(.70,.50,y)*stufe(-.12,-.24,z));if(y<.46){teil('hu_'+n,'sp_'+n,stufe(.400,.315,y));teil('sp_'+n,'fh_'+n,stufe(.142,.098,y))}}
  return Object.entries(w).filter(e=>e[1]>.001).sort((p,q)=>q[1]-p[1]).slice(0,4)}
function gewichten(g){const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const e=gew(p.getX(i),p.getY(i),p.getZ(i)),s=e.reduce((a,v)=>a+v[1],0);e.forEach(([n,w],q)=>{si[i*4+q]=PN.indexOf(n);sw[i*4+q]=w/s})}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
// ---------- Farben
const C=h=>new T.Color(h),FELL=C('#f0dfbf'),HELL=C('#faf2e2'),MAUL=C('#b99584'),HORN=C('#7c6650'),DUNK=C('#3a2820'),ROSA=C('#d9a898');
function fellfarbe(x,y,z){const c=FELL.clone();c.lerp(HELL,stufe(.62,.42,y)*.55+stufe(.34,.12,y)*.45);c.multiplyScalar(1+rausch(x*9,y*9,z*7)*.05);
  if(y<.058){c.copy(HORN).multiplyScalar(.85+.25*rausch(x*8,y*160,z*8));if(y>.050)c.lerp(HELL,.5)}
  if(z>.52&&y>.62){const [u,v]=uvW(y,z),a=abs(x)/KS;if(u>.34&&v>-.2)c.lerp(MAUL,stufe(.41,.53,u)*.72);if(a>.05){const e=hypot(u-AUGE[0],(v-AUGE[1])*1.15);c.lerp(DUNK,stufe(.070,.052,e)*.55)}
    const c1=cos(.55),s1=sin(.55),p=u-.546,q=v-.012,uu=p*c1+q*s1,vv=-p*s1+q*c1;if(a>.03&&hypot(uu,vv*1.9)<.020)c.lerp(C('#3a1f1a'),.88);if(abs(v+.0620+.02*max(0,.54-u))<.0050&&u>.455)c.multiplyScalar(.42)}
  return c}
const treffe=(f,p,r,mx=.5)=>{let s=0;for(let i=0;i<70;i++){const d=f(p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s);if(d<.0002||s>mx)break;s+=d*.8}return[p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s]};
const MF0=C('#f6e7c8'),MF1=C('#fffaf0');
// Strähne: flaches Rohr; Farbe und Schwung (0 Wurzel … 1 Spitze) je Punkt
function straehne(pts,r0,i,seg=12,r1=.10,fl=1.5){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,seg,r0,6),p=g.attributes.position,F=[],S=[];const h=.93+.10*zufall(i,71),w=zufall(i,72)*.5;for(let k=0;k<p.count;k++){const q=Math.floor(k/7)/seg,m=c.getPointAt(min(1,q)),f=max(r1,sin(min(1,.30+q*.78)*PI)**.7);p.setXYZ(k,m.x+(p.getX(k)-m.x)*f,m.y+(p.getY(k)-m.y)*f,m.z+(p.getZ(k)-m.z)*f*fl);const e=MF0.clone().lerp(MF1,clamp(.18+w+q*.62)).multiplyScalar(h*(.80+.20*stufe(0,.25,q)));F.push(e.r,e.g,e.b);S.push(q*q)}
  g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(F,3));g.setAttribute('schwung',new T.Float32BufferAttribute(S,1));return g}
function riemen_(P,N,b,h,zu=true){const n=P.length,pos=[],I=[];for(let i=0;i<n;i++){const a=V(...P[zu?(i+n-1)%n:max(0,i-1)]),c=V(...P[zu?(i+1)%n:min(n-1,i+1)]),t=c.sub(a).normalize(),no=V(...N[i]).normalize(),q=t.clone().cross(no).normalize(),p=V(...P[i]);for(const [e,f] of [[-1,0],[-1,1],[1,1],[1,0]]){const w=p.clone().addScaledVector(q,e*b).addScaledVector(no,f*h);pos.push(w.x,w.y,w.z)}}
  for(let i=0;i<(zu?n:n-1);i++){const j=(i+1)%n;for(let k=0;k<4;k++){const l=(k+1)%4;I.push(i*4+k,j*4+k,j*4+l,i*4+k,j*4+l,i*4+l)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(I);const h2=g.toNonIndexed();h2.computeVertexNormals();return h2}
let PF=null;
function teile(){if(PF)return PF;const f=sdPony;
  const augnah=(p,q,A,B)=>{const [u,v]=uvW(p.getY(q),p.getZ(q));return abs(p.getX(q))/KS>.058&&abs(u-AUGE[0])<A&&abs(v-AUGE[1])<B};
  const G=[netz(f,[[-.36,.30,-.66],[.36,1.02,.56]],.0105),netz(f,[[-.24,-.01,-.60],[.24,.33,.44]],.0070),netz(f,[[-.17,.70,.50],[.17,1.22,.96]],.0042)];
  // Körpernetz: im Kopfbereich nicht doppelt
  {const g=G[0],p=g.attributes.position,x=g.index.array,I=[],weg=q=>p.getZ(q)>.512&&p.getY(q)>.712;for(let k=0;k<x.length;k+=3)if(!(weg(x[k])&&weg(x[k+1])&&weg(x[k+2])))I.push(x[k],x[k+1],x[k+2]);g.setIndex(I)}
  {const g=G[2],p=g.attributes.position,x=g.index.array,I=[];const nah=q=>augnah(p,q,.062,.054);for(let k=0;k<x.length;k+=3)if(!(nah(x[k])&&nah(x[k+1])&&nah(x[k+2])))I.push(x[k],x[k+1],x[k+2]);g.setIndex(I)}
  for(const s of [1,-1]){const m=kopfW(AUGE[0],AUGE[1],s*.092),g=netz(f,[[m[0]-.036,m[1]-.066,m[2]-.066],[m[0]+.036,m[1]+.066,m[2]+.066]],.0018),p=g.attributes.position,x=g.index.array,I=[];const nah=q=>augnah(p,q,.066,.058);for(let k=0;k<x.length;k+=3)if(nah(x[k])&&nah(x[k+1])&&nah(x[k+2]))I.push(x[k],x[k+1],x[k+2]);g.setIndex(I);G.push(g)}
  G.forEach(g=>{gewichten(g);faerben(g,fellfarbe)});
  // Fell: kurze Halme, am Bauch, an der Brust, am Kinn und an den Fesseln länger
  const kamm=(x,y,z)=>y<.36?[0,-1,-.15]:z>.55&&y>.72?[0,-AX[0]*-1,AX[1]]:z>.3?[0,-1,-.2]:[0,-.75,-.65];
  const lang=(x,y,z,nx,ny)=>{if(y<.062)return 0;if(y<.16)return .030*stufe(.062,.085,y)+.012;if(z>.52&&y>.72){const [u,v]=uvW(y,z),a=abs(x)/KS;if(u>.44||u>.33&&v<-.03||a>.05&&hypot(u-AUGE[0],v-AUGE[1])<.070)return 0;return v<-.11&&u<.34?.024:.0085*stufe(.50,.38,u)+.002}return .013+.020*stufe(-.2,-.85,ny)*(y<.62?1:0)+.014*stufe(.30,.42,z)*stufe(.85,.70,y)};
  const hf=(x,y,z,nx,ny,nz,i)=>{const c=fellfarbe(x,y,z);return[c.r,c.g,c.b]};
  const H=[halme(G[0],{n:17000,l:lang,breit:.0062,kamm,steh:.30,wirr:.40,krumm:.30,farbe:hf,wurzel:.86,spitze:1.06}),halme(G[1],{n:8000,l:lang,breit:.0055,kamm,steh:.22,wirr:.30,krumm:.2,farbe:hf,wurzel:.86,spitze:1.06}),halme(G[2],{n:7000,l:lang,breit:.0042,kamm,steh:.24,wirr:.28,krumm:.25,farbe:hf,wurzel:.88,spitze:1.05})];
  // Mähne: geschlossene Decke am Hals, darüber Strähnen nach beiden Seiten
  const d0=[.905,.150],dr=[.645,.764],dn=[-.764,.645];const decke=netz((x,y,z)=>{const p=y-d0[0],q=z-d0[1],al=p*dr[0]+q*dr[1],w=p*dn[0]+q*dn[1],b=min(sdHals(x,y,z),sdRumpf(x,y,z))-.020-.008*sin(al*95+w*8)-.006*rausch(al*30,w*8,x*9);const r=max(w-.150-.030*sin(al*50),-.02-al,al-.41)*.8;return smax(b,r,.02)},[[-.20,.62,.05],[.20,1.24,.62]],.0072);
  gewichten(decke);faerben(decke,(x,y,z)=>{const s=.80+.12*rausch(x*30,y*20,z*60);return MF0.clone().lerp(MF1,.30).multiplyScalar(s).toArray()});decke.setAttribute('schwung',new T.Float32BufferAttribute(new Float32Array(decke.attributes.position.count),1));
  const kk=new T.CatmullRomCurve3([[.885,.120],[.955,.225],[1.035,.325],[1.105,.420],[1.150,.500],[1.160,.560]].map(([y,z])=>V(0,y,z))),ma=[];
  for(let i=0;i<440;i++){const s=i%2?1:-1,q=.01+.97*((i+.5)/440),c=kk.getPoint(q),o=treffe(f,[(zufall(i,8)-.5)*.02,c.y+.10*.64,c.z-.10*.77],[0,-.64,.77],.25),lage=zufall(i,3),L=(.175+.085*sin(q*PI)+.075*zufall(i,2))*(q<.10?.65:1),vz=.10+.22*zufall(i,4),pts=[[o[0]+s*.004,o[1]+.004+.012*lage,o[2]]];const n=6;
    for(let j=1;j<=n;j++){const e=j/n,y=o[1]+.018*(1-e)-L*e**1.12,z=o[2]+L*e*vz-.022*e*(zufall(i,5)-.5)+.008*sin(e*5+i);const h=treffe(f,[s*.32,y,z],[-s,0,0],.33),x0=abs(h[0])<.03?.03*Math.sqrt(e):abs(h[0]);pts.push([s*(max(x0,.055*Math.sqrt(e))+.012+.022*lage+.006*sin(e*7+i)+.012*e*e),y,z])}ma.push(straehne(pts,(.0066+.0050*zufall(i,7)),i,11))}
  for(let i=0;i<54;i++){const x0=(zufall(i,1)-.5)*.075,L=.20+.11*zufall(i,2),zug=.050+.045*zufall(i,9),pts=[];for(let j=0;j<=6;j++){const e=j/6,u=-.035+L*e,x=x0*(1+e*.7)+zug*e**1.4,p0=kopfW(u,.26,x/KS*1),h=treffe(f,p0,[0,-NO[0],-NO[1]],.30),o=.007+.016*zufall(i,3)*(1-.4*e);pts.push([h[0],h[1]+NO[0]*o,h[2]+NO[1]*o])}ma.push(straehne(pts,.0072+.0035*zufall(i,4),i+400,11))}
  const mg=mergeGeometries(ma);gewichten(mg);
  const sw=[];for(let i=0;i<170;i++){const a=zufall(i,1)*6.28,r=Math.sqrt(zufall(i,2)),L=.52+.18*zufall(i,3),dx=cos(a)*r,dz=sin(a)*r;sw.push(straehne([[dx*.018,dz*.016+.006,.030],[dx*.032,.022+dz*.018,-.045],[dx*.062,-.060,-.098+dz*.030],[dx*.090,-L*.42,-.105+dz*.055],[dx*.098+.010*sin(i),-L*.76,-.085+dz*.055],[dx*.055,-L,-.066+dz*.035]],.0092+.005*zufall(i,4),i+700,14,.10,1.2))}
  const sg=mergeGeometries(sw);
  const ohr=netz((x,y,z)=>{const q=clamp(y/.165);let d=ellipsoid(x-.006*q,y,z,[0,.05,0],[.036,.094,.028]);d=smax(d,-ellipsoid(x-.006*q,y,z,[0,.066,.024],[.024,.070,.022]),.006);return smin(d,kugel(x,y,z,[0,-.022,-.004],.030),.03)},[[-.055,-.06,-.05],[.055,.16,.05]],.0045);faerben(ohr,(x,y,z,nx,ny,nz)=>{const c=FELL.clone();if(nz>.1&&z>-.012&&abs(x)<.024&&y>.0)c.lerp(ROSA,.65);return c});
  const of=halme(ohr,{n:900,l:(x,y,z)=>.014,breit:.005,kamm:()=>[0,1,0],steh:.3,wirr:.3,krumm:.2,farbe:()=>[HELL.r,HELL.g,HELL.b],wurzel:.85});
  // Halfter
  const li=[],nrm=p=>{const e=.005,g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return f(...a)-f(...b)}),l=hypot(...g);return g.map(v=>v/l)},riemen=(P,b=.0085,zu=true)=>{const M=P.map(nrm);li.push(riemen_(P.map((p,i)=>p.map((v,k)=>v+M[i][k]*.0045)),M,b,.0045,zu))};
  const ring=(u0,u1,vm,n=56)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*2*PI,cx=cos(a),cv=sin(a),u=lerp(u0,u1,(1-cv)/2),o=kopfW(u,cv*.28+vm,cx*.28),m=kopfW(u,vm,0),r=[m[0]-o[0],m[1]-o[1],m[2]-o[2]],l=hypot(...r);P.push(treffe(sdKopf,o,r.map(v=>v/l),l))}return P};
  riemen(ring(.395,.360,-.035));
  for(const s of [1,-1]){const P=[];for(let j=0;j<=22;j++){const e=j/22,u=lerp(.385,.035,e),v=lerp(-.035,-.022,e)-.030*sin(e*PI);P.push(treffe(f,kopfW(u,v,s*.28),[-s,0,0],.25))}riemen(P,.0078,false)}
  {const P=[];for(let i=0;i<=44;i++){const a=lerp(-.12,PI+.12,i/44),cx=cos(a),cv=sin(a),m=kopfW(.02,-.02,0),o=kopfW(.02-.05*max(0,cv),-.02+cv*.27,cx*.28),r=[m[0]-o[0],m[1]-o[1],m[2]-o[2]],l=hypot(...r);P.push(treffe(f,o,r.map(v=>v/l),l))}riemen(P,.0078,false)}
  const ringe=[1,-1].map(s=>treffe(sdKopf,kopfW(.385,-.036,s*.28),[-s,0,0],.25));
  // Schleife (Ursprung Knoten, Fläche +z)
  const se=[];for(const s of [1,-1]){se.push(netz((x,y,z)=>{const q=clamp(s*x/.046);return smax(ellipsoid(x,y,z,[s*.027,.004,0],[.026,.019*(.55+.6*q),.012]),-ellipsoid(x,y,z,[s*.036,.004,.012],[.012,.008,.012]),.004)},[[-.06,-.03,-.02],[.06,.035,.02]],.0024));const g=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(s*.012,-.022,.004),V(s*.020,-.048,.002)]),8,.008,6);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.35);g.computeVertexNormals();g.deleteAttribute('uv');se.push(g)}{const g=new T.SphereGeometry(.0105,16,12);g.deleteAttribute('uv');se.push(g)}
  return PF={G,H,decke,mg,sg,ohr,of,li:mergeGeometries(li),ringe,se:mergeGeometries(se)}}
// Haar: Schwung nach uSw (m, Knochen-/Weltraum egal: Objektkoordinaten) mal Anteil zur Spitze
const haarMat=u=>{const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.45,sheenRoughness:.45,sheenColor:C('#fff0cf')});m.onBeforeCompile=s=>{s.uniforms.uSw=u;s.vertexShader='attribute float schwung;uniform vec3 uSw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=uSw*schwung;');s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*dot(outgoingLight,vec3(.36)),.30)*1.06;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'ponyhaar';return m};
const FELLSH=u=>s=>{s.uniforms.uAt=u;s.vertexShader='uniform float uAt;varying vec3 vRuhe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRuhe=position;transformed+=normal*uAt*smoothstep(.42,.18,abs(position.z+.08))*smoothstep(.36,.5,position.y)*smoothstep(.95,.8,position.y);');s.fragmentShader='varying vec3 vRuhe;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q=vRuhe;q.z+=q.y*.5;float a=n3(q*vec3(330.,260.,75.)),b=n3(q*vec3(330.,260.,75.)+37.);normal=normalize(normal+.10*vec3(a-.5,b-.5,0.));diffuseColor.rgb*=.90+.20*a;}')};
// Kreidestrich um die Silhouette: aufgeblasene Rückseite, zittert in Stufen
const kreideMat=(dick,saat,u)=>{const m=new T.MeshBasicMaterial({side:T.BackSide,transparent:false,toneMapped:false,fog:false});m.onBeforeCompile=s=>{s.uniforms.uT=u.t;s.uniforms.uD=u.d;s.vertexShader=`uniform float uT;varying vec3 vR;\nfloat nk(vec3 p){return sin(p.x*17.+uT*5.1+${saat}.)*sin(p.y*13.+uT*3.7+${saat*3}.)*sin(p.z*15.+uT*4.3);}\n`+s.vertexShader.replace('#include <begin_vertex>',`vR=position;vec3 transformed=position+normal*(${dick}*(1.+.75*nk(position*1.3)));transformed+=.010*vec3(sin(position.y*19.+uT*6.),sin(position.z*17.+uT*7.),0.)*${saat%2?1:-1}.;`).replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz+normalize(mvPosition.xyz)*.32,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`);
  s.fragmentShader='uniform float uD;varying vec3 vR;float hk(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*4375.5);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float a=hk(vR*260.),b=hk(vR*90.+7.);if(a*.7+b*.3>.86-uD)discard;float w=fract(vR.z*.9+vR.y*.75+${saat}.*.37);vec3 c=mix(vec3(1.,.36,.55),vec3(1.,.80,.18),smoothstep(.05,.25,w));c=mix(c,vec3(.20,.80,.72),smoothstep(.35,.52,w));c=mix(c,vec3(.36,.56,1.),smoothstep(.62,.78,w));c=mix(c,vec3(1.,.36,.55),smoothstep(.86,1.,w));diffuseColor.rgb=c*(.88+.24*b);}`)};m.customProgramCacheKey=()=>'ponykreide'+dick+saat;return m};
export class Pony extends T.Group{
  constructor({kreide=false}={}){super();const P=teile();this.k={};const bs=PN.map(n=>{const o=new T.Bone();this.k[n]=o;return o});for(const n of PN){const [pa,...a]=PK[n],p=pa?PK[pa].slice(1):[0,0,0];this.k[n].position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);(pa?this.k[pa]:this).add(this.k[n])}this.updateMatrixWorld(true);const sk=new T.Skeleton(bs);
    this.uAt={value:0};this.uSm={value:V()};this.uSs={value:V()};const fell=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.78,sheen:.5,sheenRoughness:.55,sheenColor:C('#ffeecb')});fell.onBeforeCompile=FELLSH(this.uAt);fell.customProgramCacheKey=()=>'ponyfell';
    const hm=haarMat(this.uSm),hs=haarMat(this.uSs),hx=fellMat({roughness:.85});
    const add=(g,m,s=true)=>{const q=new T.SkinnedMesh(g,m);q.bind(sk,new T.Matrix4());q.castShadow=s;q.receiveShadow=true;q.frustumCulled=false;this.add(q);return q},M=(g,m,p,s=true)=>{const q=new T.Mesh(g,m);q.castShadow=s;q.receiveShadow=true;q.frustumCulled=false;p.add(q);return q};
    const kp=PK.k.slice(1),kg=this.kg=new T.Group();kg.position.set(-kp[0],-kp[1],-kp[2]);this.k.k.add(kg);
    P.G.forEach(g=>add(g,fell));P.H.forEach(g=>add(g,hx,false));add(P.decke,hm);add(P.mg,hm,false);
    const led=new T.MeshPhysicalMaterial({color:'#2467c9',roughness:.55,sheen:.3}),mes=new T.MeshStandardMaterial({color:'#e0b04a',metalness:.9,roughness:.28});M(P.li,led,kg);
    P.ringe.forEach((p,i)=>{const r=M(new T.TorusGeometry(.0135,.0028,10,28),mes,kg),s=i?-1:1;r.position.set(p[0]+s*.010,p[1],p[2]);r.rotation.y=PI/2});this.ring=P.ringe;
    const rot=new T.MeshPhysicalMaterial({color:'#d8202c',roughness:.5,sheen:.4,side:T.DoubleSide});for(const s of [1,-1]){const q=treffe(sdKopf,kopfW(.100,-.050,s*.28),[-s,0,0],.25),g=M(P.se,rot,kg);g.position.set(q[0]+s*.014,q[1]+.004,q[2]);g.rotation.set(0,s*1.25,s*-.25,'YXZ');g.scale.setScalar(1.15);if(s<0)g.visible=true}
    this.ohren=[1,-1].map(s=>{const g=new T.Group();g.position.set(...kopfW(.004,.052,s*.062));kg.add(g);M(P.ohr,fell,g);M(P.of,hx,g,false);g.scale.setScalar(.62);return g});
    this.lider=[];[1,-1].forEach(s=>{const g=new T.Group();g.position.set(...kopfW(AUGE[0],AUGE[1],s*(AUGE[2]-.0165)));g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,...AX).multiplyScalar(-s),V(0,...NO),V(s,0,0)));g.scale.setScalar(KS*EG);kg.add(g);const e=M(new T.SphereGeometry(.0325,40,28),new T.MeshPhysicalMaterial({map:augTex(),roughness:.08,clearcoat:1,clearcoatRoughness:.03}),g,false);e.rotation.y=-PI/2;
      for(const [x,y,r] of [[.0085,.0105,.0044],[-.0090,-.0060,.0018]]){const p=M(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),g,false);const z=Math.sqrt(.0325**2-x*x-y*y);p.position.set(x,y,z);p.scale.z=.35}
      const l=M(new T.SphereGeometry(.0342,32,16,0,7,0,PI/2),new T.MeshStandardMaterial({color:'#b89a76',roughness:.8}),g,false);this.lider.push(l);
      const w=[];for(let i=0;i<15;i++){const a=lerp(.55,2.6,i/14),r=.0345;w.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(cos(a)*r*.93,0,sin(a)*r*.93),V(cos(a)*r*1.18,-.001,sin(a)*r*1.18),V(cos(a)*r*1.42,.006,sin(a)*r*1.42)]),5,.00065,4))}M(mergeGeometries(w),new T.MeshStandardMaterial({color:'#4a352a',roughness:.8}),l,false)});
    const s=this.schweif=new T.Group();s.position.set(0,.800,-.535);this.k.r.add(s);M(P.sg,hs,s);
    if(kreide){this.uk={t:{value:0},d:{value:0}};this.kreide=[[.0115,1],[.021,4]].flatMap(([d,q])=>{const m=kreideMat(d.toFixed(4),q,this.uk);return[...P.G.slice(0,3).map(g=>add(g,m,false)),add(P.mg,m,false),M(P.sg,m,s,false),...this.ohren.map(o=>M(P.ohr,m,o,false))]});this.kreide.forEach(m=>{m.receiveShadow=false})}
    this.L={};for(const n of ['l','r'])for(const [o,a,b,c,h] of [['v','ua_','ro_','fe_','v'],['h','hu_','sp_','fh_','h']]){const A=PK[a+n].slice(1),B=PK[b+n].slice(1),F=PK[c+n].slice(1),H=HUF[h+n];this.L[o+n]={A,B,F,H,K:[a+n,b+n,c+n],l1:hypot(B[1]-A[1],B[2]-A[2]),l2:hypot(F[1]-B[1],F[2]-B[2]),w1:Math.atan2(B[2]-A[2],A[1]-B[1]),w2:Math.atan2(F[2]-B[2],B[1]-F[1]),s:o==='v'?1:-1}}
    this.halt({});this.steht()}
  // Huf in Körperkoordinaten: P=[x,y,z] Hufmitte, phi = Spitze nach unten
  huf(n,P,phi=0){const q=this.L[n],r=this.k.r,I=r.matrix.compose(r.position,r.quaternion,r.scale).clone().invert(),p=V(...P);const oy=q.F[1],oz=q.F[2]-q.H[2],F=V(p.x,p.y+oy*cos(phi)-oz*sin(phi),p.z+oy*sin(phi)+oz*cos(phi)).applyMatrix4(I),dx=F.x-q.A[0]-(q.F[0]-q.A[0]),ga=Math.atan2(dx,q.A[1]-F.y),y=q.A[1]-hypot(dx,q.A[1]-F.y),z=F.z,vy=q.A[1]-y,vz=z-q.A[2],D=min(q.l1+q.l2-.0008,hypot(vy,vz)),be=Math.acos(clamp((q.l1**2+D*D-q.l2**2)/(2*q.l1*D),-1,1)),t0=Math.atan2(vz,vy),t1=t0+q.s*be,ky=cos(t1)*q.l1,kz=sin(t1)*q.l1,t2=Math.atan2(sin(t0)*D-kz,cos(t0)*D-ky),a1=q.w1-t1,a2=q.w2-t2,e=new T.Euler().setFromQuaternion(r.quaternion,'XYZ').x;
    this.k[q.K[0]].quaternion.setFromAxisAngle(V(0,0,1),ga).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),a1));this.k[q.K[1]].rotation.set(a2-a1,0,0);this.k[q.K[2]].rotation.set(phi-e-a2,0,-ga)}
  // steht: Gewicht pendelt langsam; ruhe 0..1 = ein Hinterhuf entlastet
  steht(t=0,{ruhe=0,versatz={}}={}){const r=this.k.r;r.position.set(.006*sin(t*.9),-.010+.002*sin(t*2.1),.004*sin(t*.7));r.rotation.set(0,0,.008*sin(t*.9));for(const n of ['vl','vr','hl','hr']){const h=HUF[n],v=versatz[n]||[0,0,0];this.huf(n,[h[0]+v[0],h[1]+v[1]+(n==='hr'?.012*ruhe:0),h[2]+v[2]+(n==='hr'?.05*ruhe:0)],n==='hr'?.55*ruhe:v[3]||0)}return this}
  // Schritt auf einer Bahn: bahn(s)->[x,z,yaw]; Hufe bleiben stehen, solange sie tragen
  geht(s,bahn,{L=.50,duty=.64,hub=.075}={}){const [x,z,y]=bahn(s);this.position.set(x,0,z);this.rotation.set(0,y,0);const r=this.k.r,w=2*PI*s/L;r.position.set(.008*sin(w),-.016-.006*cos(2*w),0);r.rotation.set(.012*sin(2*w+.6),0,.022*sin(w+.5));this.schritt=w;
    const I=new T.Matrix4().makeRotationY(y).setPosition(x,0,z).invert();const platz=(n,m)=>{const q=bahn(m),h=HUF[n],c=cos(q[2]),e=sin(q[2]);return V(q[0]+h[0]*c+h[2]*e,0,q[1]-h[0]*e+h[2]*c)};
    for(const [n,o] of [['hl',0],['vl',.25],['hr',.5],['vr',.75]]){const u=s/L+o,i=Math.floor(u),f=u-i,s0=(i-o)*L,mit=s0+duty*L/2;let P=platz(n,mit),phi=0;if(f<duty){phi=.0+.55*stufe(duty-.12,duty,f)**1.5;if(phi>0)P.y+=.030*phi/.55*.8}else{const g=(f-duty)/(1-duty),N=platz(n,mit+L),e=g*g*(3-2*g);P.lerp(N,e);P.y=hub*sin(PI*Math.pow(g,.85))+.024*(1-g)**2;phi=.55*(1-g)**1.2+.55*sin(PI*g)*(1-g)-.12*stufe(.75,.95,g)*(1-stufe(.95,1,g))}P.applyMatrix4(I);this.huf(n,P.toArray(),phi)}return this}
  // hals/kopf>0 = senken, gier + = nach links (+x), roll; ohr -1…1, lid 0…1, kau = Kieferöffnung 0..1, kauS = seitlich
  halt({hals=0,kopf=0,gier=0,roll=0,ohr=.5,ohr2=ohr,lid=1,kau=0,kauS=0,t=0,mae=[0,0,0],schweif=0,atem=1}={}){const k=this.k;k.h1.rotation.set(hals*.55,gier*.35,roll*.25,'YXZ');k.h2.rotation.set(hals*.45,gier*.30,roll*.35,'YXZ');k.k.rotation.set(kopf-hals*.35,gier*.40,roll*.5,'YXZ');k.ki.rotation.set(kau*.20,kauS*.10,0);k.ki.position.x=(PK.ki[1]-PK.k[1])+kauS*.004;
    this.ohren.forEach((o,i)=>{const s=i?-1:1,e=i?ohr2:ohr;o.rotation.set(lerp(-.80,.10,(e+1)/2),s*lerp(1.3,.40,(e+1)/2),-s*.26,'XYZ')});this.lider.forEach(l=>{l.rotation.x=lerp(1.25,-.52,clamp(lid))});
    this.schweif.rotation.set(.04*sin(t*1.3),0,.09*sin(t*1.9)+.05*sin(t*3.1)+schweif);this.uAt.value=.0055*atem*sin(t*2.1);this.uSm.value.set(...mae).add(V(.004*sin(t*2.3),0,.004*sin(t*1.7)));this.uSs.value.set(.02*sin(t*1.9-.7)+schweif*-.2,0,.012*sin(t*1.4));if(this.uk)this.uk.t.value=Math.floor(t*9)/9*4;return this}
  kopfpunkt(u,v,x=0){this.updateMatrixWorld(true);return this.kg.localToWorld(V(...kopfW(u,v,x)))}
  ringpunkt(i=0){this.updateMatrixWorld(true);return this.kg.localToWorld(V(...this.ring[i]))}
}
// Blinzeln und Ohrenspiel als feste Folge
export const lebt=(t,o={})=>{const z=t*.43+(o.saat||0),f=z-Math.floor(z),bl=1-stufe(0,.03,f)*(1-stufe(.045,.09,f));return{t,lid:(o.lid??.96)*bl,ohr:.45+.35*sin(t*1.7+1)*sin(t*.63),ohr2:.45+.4*sin(t*1.3+2.2)*sin(t*.91+.5)}};
// Mahlen: Kiefer kreist
export const kaut=(t,a=1)=>({kau:a*(.45+.45*sin(t*8.4)),kauS:a*cos(t*8.4)});
// Mähne schütteln: x = Zeit seit Beginn, d = Dauer
export const schuettelt=(x,d=.9)=>{const h=stufe(0,.12,x)*(1-stufe(d-.25,d,x)),w=26;return{roll:.42*h*sin(x*w*.62),gier:.16*h*sin(x*w*.62+.6),mae:[.13*h*sin(x*w*.62-1.2),.035*h*abs(sin(x*w*.62)),.02*h],lidS:1-.8*h,ohrS:-.8*h}};
let AT=null;function augTex(){if(AT)return AT;const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#e8ddd0';g.fillRect(0,0,1024,512);g.save();g.translate(512,256);const q=g.createRadialGradient(0,0,20,0,0,215);q.addColorStop(0,'#5a3216');q.addColorStop(.55,'#6b3d1a');q.addColorStop(.84,'#2a150a');q.addColorStop(1,'#140a06');g.fillStyle=q;g.beginPath();g.arc(0,0,215,0,7);g.fill();for(let i=0;i<150;i++){const a=zufall(i)*6.283,r=90+zufall(i,2)*80;g.strokeStyle=`rgba(${170+zufall(i,3)*60},${105+zufall(i,4)*30},50,.24)`;g.lineWidth=3;g.beginPath();g.moveTo(cos(a)*70,sin(a)*56);g.lineTo(cos(a)*r,sin(a)*r);g.stroke()}g.fillStyle='#0a0605';g.beginPath();g.ellipse(0,0,100,74,0,0,7);g.fill();g.restore();AT=new T.CanvasTexture(c);AT.colorSpace=T.SRGBColorSpace;AT.anisotropy=8;return AT}
