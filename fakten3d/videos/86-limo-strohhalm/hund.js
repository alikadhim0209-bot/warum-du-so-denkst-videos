// Bruno: mittelgroßer Mischling, Schulterhöhe 0,50 m. Blick +z, Meter, linke Seite = +x (weißes Ohr). Skelett, Lider, Brauen, Schlappohren mit Gliedern, Rute, Halstuch.
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz} from 'sdf';
import {Tier,merk,F,misch,ss,puls,netze,gewichte,fell,fellShader,halme,schritt,hornGeo} from './tier.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
// ---------- Kopf: Ursprung PO am Genick, u nach vorn, v nach oben
const PO=[.585,.235];
const kUV=(y,z)=>[z-PO[1],y-PO[0]];
export const kW=(u,v,x=0)=>[x,PO[0]+v,PO[1]+u];
const E={x:.0365,u:.0985,v:.031,r:.0168};
const EF=(()=>{const f=V(.27,.95,.12).normalize(),h=V(f.y,-f.x,0).normalize(),o=h.clone().cross(f).negate();if(o.z<0)o.negate();return{f,h,o}})();
const mundV=(u,a)=>-.0345+.009*ss(.150,.178,u)*(1-ss(.0,.014,a))+.010*ss(.105,.062,u)-.004*ss(.08,.13,u)*ss(.16,.12,u);
// Lidspalte: zwei Kreisbögen. >0 außerhalb
const LI={r1:.0174,c1:.0050,r2:.0182,c2:.0074};
const spalt=(a,u,v)=>{const q=[a-E.x,u-E.u,v-E.v],w=q[0]*EF.f.x+q[1]*EF.f.y+q[2]*EF.f.z,h=q[0]*EF.h.x+q[1]*EF.h.y,o=q[0]*EF.o.x+q[1]*EF.o.y+q[2]*EF.o.z,c=.985,s=.17,hh=h*c+o*s,oo=-h*s+o*c;return[Math.max(Math.hypot(hh,oo+LI.c1)-LI.r1,Math.hypot(hh,oo-LI.c2)-LI.r2),w]};
const roh=(a,u,v)=>{
  let d=ellipsoid(a,u,v,[0,.030,.026],[.071,.078,.058]);
  d=smin(d,ellipsoid(a,u,v,[.018,.070,.044],[.034,.036,.030]),.03);               // Stirnbeulen
  d=smin(d,ellipsoid(a,u,v,[.043,.056,-.012],[.033,.052,.040]),.035);              // Backen
  d=smin(d,kapsel(a,u,v,[0,.095,.002],[0,.176,-.006],.036,.029),.034);             // Fang
  d=smin(d,kapsel(a,u,v,[.004,.100,.022],[.003,.192,.010],.019,.016),.016);        // Nasenrücken
  d=smin(d,ellipsoid(a,u,v,[.0185,.163,-.019],[.0205,.040,.0215]),.014);           // Lefzen
  d=smin(d,kapsel(a,u,v,[.024,.045,-.036],[.009,.160,-.044],.021,.0135),.022);     // Unterkiefer
  d=smin(d,ellipsoid(a,u,v,[0,.172,-.0445],[.0165,.017,.0110]),.010);              // Kinn
  d=smin(d,kapsel(a,u,v,[.019,.092,.0535],[.050,.078,.0490],.0105,.0085),.022);    // Brauenwulst
  d=smin(d,kugel(a,u,v,[E.x,E.u-.0035,E.v],.0195),.014);
  d=smin(d,ellipsoid(a,u,v,[.056,.020,.055],[.017,.027,.015]),.018);               // Ohransatz
  return d};
const naseF=(a,u,v)=>{let d=ellipsoid(a,u,v,[0,.2035,.0085],[.0180,.0125,.0130]);d=smin(d,ellipsoid(a,u,v,[.0105,.2015,.0045],[.0085,.0100,.0085]),.006);d=smax(d,-ellipsoid(a,u,v,[.0082,.2155,.0065],[.0042,.0085,.0036]),.003);d=smax(d,-kapsel(a,u,v,[.0125,.212,.0045],[.0185,.204,.0040],.0013),.002);d=smax(d,-kapsel(a,u,v,[0,.2165,.005],[0,.2110,-.010],.0012),.002);return d};
function sdKopf(x,y,z){const a=Math.abs(x),[u,v]=kUV(y,z);let d=roh(a,u,v);
  {const [m,w]=spalt(a,u,v);d=smax(d,-Math.max(m,.003-w),.0022);d=smax(d,-kapsel(a,u,v,[.0205,.1125,.0215],[.0195,.121,.0150],.0014,.0008),.004)}
  {const vm=mundV(u,a);d=smax(d,-Math.max(Math.abs(v-vm)-.0019,.066-u),.0022)}
  return d}
const HA=[0,.430,.085],HB=[0,.572,.215];
const sdHals=(x,y,z)=>kapsel(x*1.06,y,z,HA,HB,.092,.064)/1.03;
const pfote=(a,y,z,cx,cz)=>{const x=a-cx,Z=z-cz;let d=ellipsoid(x,y,Z,[0,.024,-.012],[.030,.024,.036]);for(const [tx,tz] of [[-.0215,.013],[-.0078,.024],[.0078,.024],[.0215,.013]])d=smin(d,ellipsoid(x,y,Z,[tx,.0155,tz],[.0100,.0155,.0205]),.0045);return smax(d,-(y-.001),.004)};
export function sdBein(a,y,z,vorn){let d;if(vorn){const X=.072;d=kapsel(a,y,z,[.080,.275,.095],[X,.115,.118],.032,.0215);d=smin(d,ellipsoid(a,y,z,[X,.105,.121],[.0215,.024,.0225]),.012);d=smin(d,kapsel(a,y,z,[X,.105,.121],[X,.036,.140],.0195,.0215),.012);return smin(d,pfote(a,y,z,X,.156),.012)}
  const X=.070;d=kapsel(a,y,z,[.076,.270,-.165],[X,.142,-.314],.041,.0185);d=smin(d,kapsel(a,y,z,[.072,.255,-.255],[X,.150,-.326],.022,.0095),.03);d=smin(d,kugel(a,y,z,[X,.139,-.322],.0165),.014);d=smin(d,kapsel(a,y,z,[X,.135,-.316],[X,.038,-.296],.0170,.0200),.012);return smin(d,pfote(a,y,z,X,-.274),.012)}
export function sdRumpf(x,y,z){const a=Math.abs(x);
  let d=ellipsoid(a,y,z,[0,.372,.070],[.099,.137,.195]);d=smin(d,ellipsoid(a,y,z,[0,.392,-.115],[.082,.092,.18]),.07);
  d=smin(d,kapsel(a,y,z,[0,.450,.10],[0,.448,-.25],.042,.044),.05);d=smin(d,ellipsoid(a,y,z,[.030,.402,-.245],[.062,.086,.090]),.05);
  d=smin(d,kapsel(a,y,z,[.042,.470,.105],[.074,.350,.175],.030,.040),.045);d=smin(d,kapsel(a,y,z,[.074,.350,.175],[.080,.275,.098],.041,.033),.035);
  d=smin(d,ellipsoid(a,y,z,[0,.335,.195],[.060,.078,.055]),.045);
  d=smin(d,ellipsoid(a,y,z,[.064,.345,-.215],[.050,.108,.092]),.04);d=smin(d,kugel(a,y,z,[.076,.270,-.160],.036),.035);
  return d};
export const sdHund=(x,y,z)=>{const a=Math.abs(x);let d=1e3;if(y>.20)d=sdRumpf(x,y,z);if(y<.36)d=y>.20?smin(d,sdBein(a,y,z,z>-.03),.025):sdBein(a,y,z,z>-.03);if(z>-.02&&y>.30){d=smin(d,sdHals(x,y,z),.055);if(z>.13&&y>.47)d=smin(d,sdKopf(x,y,z),.022)}return d};
// ---------- Skelett
export const K={r:[null,[0,.42,-.05],[0,.42,-.04],-1],hi:['r',[0,.43,-.08],[0,.42,-.29],.075],br:['r',[0,.42,-.08],[0,.395,.15],.095],
  h1:['br',[0,.430,.085],[0,.505,.150],.07],h2:['h1',[0,.505,.150],[0,.565,.205],.06],k:['h2',[0,.578,.222],kW(.17,-.004),.05],kie:['k',kW(.036,-.020),kW(.165,-.046),-1],na:['k',kW(.196,.006),kW(.2,.006),-1]};
for(const [n,s] of [['l',1],['r',-1]])Object.assign(K,{['bi_'+n]:['k',kW(.092,.054,.018*s),kW(.10,.054,.018*s),-1],['ba_'+n]:['k',kW(.078,.049,.050*s),kW(.09,.049,.05*s),-1],['mw_'+n]:['k',kW(.075,-.026,.045*s),kW(.08,-.026,.045*s),-1],
  ['sb_'+n]:['br',[.042*s,.470,.105],[.074*s,.350,.175],.03,s],['ul_'+n]:['sb_'+n,[.074*s,.350,.175],[.080*s,.275,.095],.032,s],['ro_'+n]:['ul_'+n,[.080*s,.275,.095],[.072*s,.112,.118],.022,s],['pf_'+n]:['ro_'+n,[.072*s,.105,.120],[.072*s,.040,.140],.019,s],['ze_'+n]:['pf_'+n,[.072*s,.034,.140],[.072*s,.018,.176],.022,s],
  ['hu_'+n]:['hi',[.060*s,.405,-.240],[.076*s,.270,-.165],.062,s],['ti_'+n]:['hu_'+n,[.076*s,.270,-.165],[.070*s,.142,-.316],.028,s],['mt_'+n]:['ti_'+n,[.070*s,.139,-.320],[.070*s,.045,-.298],.016,s],['hp_'+n]:['mt_'+n,[.070*s,.036,-.296],[.070*s,.018,-.262],.022,s]});
const N=Object.keys(K),ni=n=>N.indexOf(n);
const extra=(x,y,z,q)=>{if(z<0&&y>.24){const S=x>=0?'l':'r',i=ni('hu_'+S),f=lerp(1,ss(-.105,-.165,z),ss(.262,.31,y));let weg=0;for(const e of q)if(e[1]===i){weg+=e[0]*(1-f);e[0]*=f}if(weg>0)q.push([weg,ni(z>-.10?'br':'hi')]);return q}if(z<.235||y<.5)return;const [u,v]=kUV(y,z),a=Math.abs(x),S=x>=0?'l':'r';if(u<.01)return;
  const nimm=(n,w)=>{if(w<=.003)return;for(const e of q)e[0]*=1-w;const g=q.reduce((A,e)=>A+e[0],0)||1e-9;q.push([w*g/(1-w+1e-6),ni(n)])};
  const vm=mundV(u,a),ki=u>.066?lerp(.5,v<vm?1:0,ss(.066,.090,u)):v<.0?ss(vm+.020,vm-.018,v)*ss(.01,.056,u):0;
  if(ki>.003){let s=0;for(const e of q){s+=e[0];e[0]*=1-ki}q.push([s*ki,ni('kie')])}
  if(ki<.5){const g=(du,dv,da,ru,rv,ra)=>Math.exp(-(du*du/ru/ru+dv*dv/rv/rv+da*da/ra/ra)),mi=ss(.002,.010,a);nimm('bi_'+S,.92*mi*g(u-.088,v-.056,a-.020,.020,.0125,.016));nimm('ba_'+S,.9*g(u-.074,v-.050,a-.052,.020,.012,.015));nimm('mw_'+S,.7*g(u-.076,v+.027,a-.042,.020,.016,.02));if(u>.185)nimm('na',.7*ss(.185,.198,u))}
  return q};
// ---------- Farbe
export const FELLE={bruno:{G0:'#b98147',G1:'#dcae72',G2:'#8a5528',WE:'#f1e4cd',ohr:[1,0],blesse:1},
  grau:{G0:'#5d5a59',G1:'#8d8884',G2:'#2c2a2b',WE:'#d9d4cc',ohr:[0,0],blesse:0},
  creme:{G0:'#e2cfae',G1:'#f1e6cf',G2:'#b7905f',WE:'#f8f2e4',ohr:[0,0],blesse:0}};
const SW=F('#15100e');
const farbeF=art=>{const f=FELLE[art],G0=F(f.G0),G1=F(f.G1),G2=F(f.G2),WE=F(f.WE);return(x,y,z,nx=0,ny=0,nz=0)=>{const a=Math.abs(x),n=rausch(x*9,y*9,z*9),n2=rausch(x*34,y*34,z*34);let c=misch(G0,G1,clamp(.22+.35*n+.6*ss(.36,.26,y)));c=misch(c,G2,clamp(.50*ss(.44,.50,y)*(z<.17?1:0)+.14*n2));
  const e=.010*n+.006*n2;if(z<.235||y<.5){c=misch(c,WE,ss(.052,.040,a+e-.02*ss(.30,.24,y))*ss(.50,.44,y+.02*n)*ss(.10,.17,z));c=misch(c,WE,.85*ss(.05,.03,a+e)*ss(.32,.27,y)*ss(-.22,-.12,z));c=misch(c,WE,ss(.098,.070,y+e*1.4)*(z>-.03?1:.95))}
  if(z>.225&&y>.485){const [u,v]=kUV(y,z);const g=(du,dv,da,r)=>Math.exp(-(du*du+dv*dv+da*da)/r/r),h=ss(-.02,.02,u);
    c=misch(c,WE,h*ss(-.050,-.064,v+e*.6)*ss(.06,.0,u));
    c=misch(c,WE,h*ss(.098,.114,u+e*1.2+.25*Math.max(0,-v-.02)));c=misch(c,WE,h*.95*ss(-.030,-.040,v+e*.4)*ss(.04,.08,u));
    if(f.blesse)c=misch(c,WE,ss(.0135,.0085,a*(1+.0*u)+e*.45-.008*ss(.10,.14,u))*ss(.055,.075,u+v*.0)*ss(.085,.076,v));
    // Brauenflecken: dunkel, damit man sie lesen kann; darunter heller Hof
    if(u>.062){const q=kapsel(a,0,v,[.0225,0,.0585],[.0425,0,.0555],.0068,.0046);c=misch(c,G2,.45*ss(.008,.0,q));c=misch(c,misch(G2,SW,.55),.92*ss(.0030,-.0030,q+e*.3))}
    c=misch(c,G1,.7*g(u-.108,v-.008,a-.045,.018));
    const [m,w]=spalt(a,u,v);if(w>-.012){c=misch(c,misch(G2,SW,.5),.55*ss(.0085,.002,m));c=misch(c,SW,ss(.0036,.0014,m)*.96)}
    c=misch(c,SW,.8*ss(.0026,.0,kapsel(a,u,v,[.0205,.1125,.0215],[.0190,.123,.0130],.0015,.0008)));
    const na=naseF(a,u,v);c=misch(c,SW,ss(.0045,.0015,na));
    if(a<.0016&&u>.18&&v<.0&&v>-.028)c=misch(c,SW,.7);
    const vm=mundV(u,a);if(u>.062){const inn=roh(a,u,v);c=misch(c,F('#1a100f'),.94*ss(.0042,.0020,Math.abs(v-vm))*(inn>-.004?1:0));if(inn<-.004&&Math.abs(v-vm)<.005)c=v>vm?F('#8a4742'):F('#6e322f')}
    if(a>.016&&u>.140&&u<.186&&v>-.028&&v<.002){const r=Math.abs(((v+.028)/.0085)%1-.5)*.0085,p=Math.abs(((u-.140+Math.floor((v+.028)/.0085)*.004)/.0095)%1-.5)*.0095;c=misch(c,misch(G2,SW,.3),.6*ss(.0017,.0007,Math.hypot(r,p)))}}
  if(y<.012&&ny<-.5)c=misch(c,SW,.8);return c}};
const strich=(x,y,z)=>{const s=Math.sign(x)||1;let d=[0,-.40,-.92];const m=(q,g)=>{d=misch(d,q,g)};m([0,-1,-.12],ss(.32,.24,y));if(z>.10&&y>.40&&z<.26)m([s*.15,-.75,-.62],.9);if(z>.225&&y>.49){const [u,v]=kUV(y,z),a=Math.abs(x);m([s*(.25+.55*ss(.0,.04,a)),v>.02?.25:-.55,-.85],ss(-.01,.03,u))}return d};
// ---------- Halstuch: Schale über Hals und Brust, vorn als Dreieck
const tuchR=(x,y,z)=>{const L=Math.hypot(HB[1]-HA[1],HB[2]-HA[2]),dy=(HB[1]-HA[1])/L,dz=(HB[2]-HA[2])/L,s=(y-HA[1])*dy+(z-HA[2])*dz,q=-(y-HA[1])*dz+(z-HA[2])*dy;// s entlang Hals, q nach vorn unten
  const vorn=ss(-.02,.05,q);let r=Math.max(s-(.118-.004*sin(x*60)),(.070-.022*vorn)-s);const yy=(.455-y);const dr=Math.max(Math.abs(x)-.066*(1-yy/.100)-.004,yy-.096,-yy-.02,.155-z);return Math.min(r,smax(dr,-1,.01))};
const sdTuch=(x,y,z)=>{const b=smin(sdRumpf(x,y,z),sdHals(x,y,z),.055),r=tuchR(x,y,z);const w=.0016*sin(x*95+y*40+4*rausch(x*22,y*22,z*22))+.0014*rausch(x*60,y*60,z*60);return smax(Math.abs(b-.0122-w)-.0042,r,.004)};
// ---------- Netze
const TE=(k)=>[{box:[[-.17,.20,-.38],[.17,.60,.30]],s:.0078*k,aus:[1,2,3]},{box:[[-.125,-.004,.035],[.125,.262,.215]],s:.0050*k},{box:[[-.13,-.004,-.375],[.13,.285,-.10]],s:.0052*k},{box:[[-.115,.490,.130],[.115,.700,.462]],s:.0027*(k>1?1.8:1)}];
const BAND=(x,y,z)=>Math.abs((y-.492)*.66+(z-.135)*.751);
const koerper=(art,lod)=>merk('hund'+art+lod,()=>{const geo=merk('hundnetz'+lod,()=>netze(sdHund,TE(lod==='fein'?1:1.7)).map(q=>{gewichte(q,K,N,.040,extra);
    const p=q.attributes.position,x=q.index.array,I=[],nk=ni('kie'),si=q.attributes.skinIndex.array,sw=q.attributes.skinWeight.array,w=i=>{for(let j=0;j<4;j++)if(si[i*4+j]===nk)return sw[i*4+j];return 0};for(let k=0;k<x.length;k+=3){const a=x[k],b=x[k+1],c=x[k+2];if(p.getZ(a)>.30){const W=[w(a),w(b),w(c)];if(Math.max(...W)>.95&&Math.min(...W)<.05&&kUV(p.getY(a),p.getZ(a))[0]>.092)continue}I.push(a,b,c)}q.setIndex(I);return q}));
  return geo.map(q=>{const g=q.clone();return fell(g,sdHund,farbeF(art),strich)})});
const haare=art=>merk('hundfell'+art,()=>{const G=koerper(art,'fein'),L=[],f=farbeF(art),unter=(x,y,z)=>BAND(x,y,z)<.020&&(tuchR(x,y+.010,z)<.006||tuchR(x,y,z)<.004);
  L.push(halme(G[3],{n:30000,l:(x,y,z)=>{const [u,v]=kUV(y,z),a=Math.abs(x);if(unter(x,y,z))return 0;const [m,w]=spalt(a,u,v);if(w>-.015&&m<.0022)return 0;if(Math.abs(v-mundV(u,a))<.0045&&u>.062)return 0;if(naseF(a,u,v)<.003)return 0;return u>.13?.0050:u>.02?.0075:.0115},breit:.0011,kamm:strich,steh:.30,wirr:.36,krumm:.4,farbe:f,wurzel:.93,spitze:1.07}));
  L.push(halme(G[0],{n:34000,l:(x,y,z)=>unter(x,y,z)?0:z>.12&&y>.28?.019:.0145,breit:.0019,kamm:strich,steh:.26,wirr:.36,krumm:.45,farbe:f,wurzel:.85,spitze:1.12}));
  L.push(halme(G[1],{n:9000,l:(x,y,z)=>y<.022?.004:.0095,breit:.0015,kamm:strich,steh:.28,wirr:.3,krumm:.4,farbe:f,wurzel:.86}));L.push(halme(G[2],{n:12000,l:(x,y,z)=>y<.022?.004:y>.16&&z<-.25?.019:.0105,breit:.0016,kamm:strich,steh:.28,wirr:.32,krumm:.4,farbe:f,wurzel:.86}));return L});
// Ohrlappen: läuft von (0,0,0) nach -y, Außenseite +x, vorn +z
const OL=.128,ON=5;
const ohrG=(art,seite,lod)=>merk('hundohr'+art+seite+lod,()=>{const fF=FELLE[art],hell=fF.ohr[seite]===1;const f=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,-.020,0],[.0125,.036,.025]);d=smin(d,ellipsoid(x,y,z,[0,-.062,.002],[.0090,.050,.0365]),.02);d=smin(d,ellipsoid(x,y,z,[0,-.092,.001],[.0075,.036,.0310]),.02);return smax(d,-ellipsoid(x,y,z,[-.0125,-.058,.002],[.0090,.054,.0270]),.006)};
  const g=netz(f,[[-.02,-.140,-.050],[.02,.026,.050]],lod==='fein'?.0026:.0045),p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4),dl=OL/ON;for(let i=0;i<p.count;i++){const q=clamp(-p.getY(i)/dl,0,ON-1e-3),k=Math.floor(q),u=q-k,w=.5+.5*Math.min(1,Math.abs(u-.5)*2),j=u<.5?Math.max(0,k-1):Math.min(ON-1,k+1);si[i*4]=k;si[i*4+1]=j;sw[i*4]=j===k?1:w;sw[i*4+1]=j===k?0:1-w}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  const A=hell?F(fF.WE):F(fF.G2),B=hell?F('#e6cfa8'):F(fF.G0),ro=F('#c99583');const fa=(x,y,z,nx,ny,nz)=>{const n=rausch(x*40,y*40,z*40);if(nx<-.35)return misch(ro,A,clamp(.35+.5*ss(.012,.026,Math.abs(z))+.2*n));return misch(misch(A,B,clamp(.25+.35*n+.5*ss(-.03,.0,y))),hell?F(fF.WE):misch(F(fF.G2),SW,.35),.55*ss(-.075,-.115,y))};
  fell(g,f,fa,()=>[0,-1,0]);return[g,lod==='fein'?halme(g,{n:5200,l:(x,y,z,nx)=>nx<-.35?.006:.0125+.005*ss(-.09,-.12,y),breit:.0013,kamm:(x,y,z)=>[0,-1,z*3],steh:.22,wirr:.35,krumm:.4,farbe:fa,wurzel:.86,spitze:1.1}):null]});
// Rute: Kette nach -y, buschig, helle Spitze
const RL=.33,RN=9;
const ruteG=(art,lod)=>merk('hundrute'+art+lod,()=>{const f0=FELLE[art],G0=F(f0.G0),G2=F(f0.G2),WE=F(f0.WE);const r=u=>lerp(.021,.0275,ss(0,.35,u))*Math.sqrt(Math.max(0,1-ss(.45,1,u)**1.6*.985))+.001,S=44,R=18,P=[],NO=[],C=[],SI=[],SG=[],ST=[],I=[],dl=RL/RN;for(let j=0;j<=S;j++){const u=j/S,rr=r(u);for(let k=0;k<=R;k++){const a=k/R*2*PI,b=rr*(1+.10*rausch(cos(a)*3,u*14,sin(a)*3));P.push(cos(a)*b,-u*RL,sin(a)*b);NO.push(cos(a),-.2*ss(.6,1,u)*3,sin(a));const n=rausch(cos(a)*2,u*9,sin(a)*2);C.push(...misch(misch(G0,G2,clamp(.35-.6*sin(a)+.3*n)),WE,Math.max(ss(.74,.84,u+.03*n),.6*ss(.2,.8,sin(a)))));ST.push(0,-1,0);const f=clamp(u*RN,0,RN-1e-3),i=Math.floor(f),w=f-i,q=w<.5?[i,Math.max(0,i-1),.5+w]:[i,Math.min(RN,i+1),1.5-w];SI.push(q[0],q[1],0,0);SG.push(q[2],1-q[2],0,0)}}for(let j=0;j<S;j++)for(let k=0;k<R;k++){const a=j*(R+1)+k,b=a+R+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(NO,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('strich',new T.Float32BufferAttribute(ST,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SG,4));g.setIndex(I);
  const fa=(x,y,z)=>{const u=-y/RL,l=Math.hypot(x,z)||1;const n=rausch(x*70,u*9,z*70);return misch(misch(G0,G2,clamp(.35-.6*z/l+.3*n)),WE,Math.max(ss(.74,.84,u+.03*n),.6*ss(.2,.8,z/l)))};
  return[g,lod==='fein'?halme(g,{n:6500,l:(x,y,z)=>.017+.016*ss(.1,.7,-y/RL)*ss(-.2,.8,z/(Math.hypot(x,z)||1)),breit:.0017,kamm:()=>[0,-1,0],steh:.30,wirr:.4,krumm:.35,farbe:fa,wurzel:.82,spitze:1.12}):null]});
// ---------- Auge
const augTex=(iris)=>merk('hundaug'+iris,()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#efe8de';g.fillRect(0,0,1024,512);g.translate(512,256);for(const s of [-1,1]){const q=g.createRadialGradient(s*205,0,10,s*205,0,95);q.addColorStop(0,'rgba(190,90,80,.55)');q.addColorStop(1,'rgba(230,200,190,0)');g.fillStyle=q;g.fillRect(-512,-256,1024,512)}const R=136,[d,m,h]=iris.split(',');let q=g.createRadialGradient(0,0,20,0,0,R);q.addColorStop(0,d);q.addColorStop(.55,m);q.addColorStop(.82,h);q.addColorStop(1,'#120a06');g.fillStyle=q;g.beginPath();g.arc(0,0,R,0,7);g.fill();for(let i=0;i<200;i++){const a=zufall(i)*6.283,r0=R*(.42+.08*zufall(i,2)),r1=R*(.62+.28*zufall(i,3));g.strokeStyle=zufall(i,4)>.5?'rgba(210,150,80,.22)':'rgba(40,18,6,.35)';g.lineWidth=1.4;g.beginPath();g.moveTo(cos(a)*r0,sin(a)*r0);g.lineTo(cos(a)*r1,sin(a)*r1);g.stroke()}g.lineWidth=13;g.strokeStyle='#120a06';g.beginPath();g.arc(0,0,R,0,7);g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
const n3=(a,b,k)=>a.map((q,i)=>lerp(q,b[i],k));
// Limofleck auf der weißen Schnauze (0..1), sitzt oben links
export const FLECK={value:0};const MAL=`uniform float uLimo;vec3 malen(vec3 c,vec3 p,inout float be){float nn=.008*n3(p*52.)+.003*n3(p*120.)-.0055;vec3 z=vec3(1.,1.,.6);float k=smoothstep(.0180,.0155,length((p-vec3(.027,.590,.400))*z)+nn);k=max(k,smoothstep(.0135,.0105,length((p-vec3(.012,.612,.398))*z)+nn));k=max(k,smoothstep(.0068,.0050,length((p-vec3(-.010,.618,.392))*z)));k=max(k,smoothstep(.0056,.0040,length((p-vec3(-.022,.600,.402))*z)));return mix(c,vec3(.72,.018,.035),k*uLimo);}`,UNI={uLimo:FLECK};
export class Hund extends Tier{
  constructor(b,{lod='fein',art='bruno',tuch='#2f7d4a',iris='#2a1408,#4f2b12,#7a4a20'}={}){super(K);const M=(g,m)=>new T.Mesh(g,m),fein=lod==='fein';this.b=b;
    const mat=merk('hundmat',()=>fellShader(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.74,sheen:.22,sheenRoughness:.55,sheenColor:new T.Color('#e8caa0')}),{fein:560,staerke:.55,mal:MAL,uni:UNI}));koerper(art,lod).forEach(g=>this.haut(g,mat));
    const hm=merk('hundhalm',()=>fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),{strich:false,mal:MAL,uni:UNI}));if(fein)haare(art).forEach(g=>this.haut(g,hm,false));
    // Keulen: feste Schale über der Falte zwischen Bauch und Schenkel, nur im Sitzen und Liegen
    {const f=FELLE[art],G0=F(f.G0),G1=F(f.G1);this.keulen=[1,-1].map((s,i)=>{const [g,h]=merk('hundkeule'+art+i+lod,()=>{const sd=(x,y,z)=>{const a=x*s;let d=ellipsoid(a,y,z,[.068,.355,-.205],[.046,.088,.070]);d=smin(d,ellipsoid(a,y,z,[.078,.292,-.158],[.043,.050,.050]),.04);return d};const g=netz(sd,[[s>0?.0:-.135,.225,-.30],[s>0?.135:0,.46,-.08]],.0055);const fa=(x,y,z)=>{const n=rausch(x*9,y*9,z*9);return misch(G0,G1,clamp(.30+.35*n))};fell(g,sd,fa,()=>[0,-.55,-.8]);g.computeVertexNormals();return[g,fein?halme(g,{n:9000,l:()=>.0145,breit:.0018,kamm:()=>[0,-.55,-.8],steh:.26,wirr:.36,krumm:.45,farbe:fa,wurzel:.85,spitze:1.12}):null]});
      const G=new T.Group();for(const [q,m] of [[g,mat],[h,hm]])if(q){const o=M(q,m);o.position.set(0,0,0);G.add(o)}return this.dran('hu_'+(i?'r':'l'),G,[0,0,0])})}
    // Halstuch
    if(tuch){const g=merk('hundtuch',()=>{const q=netz(sdTuch,[[-.13,.33,-.03],[.13,.60,.32]],.0033);{const x=q.index.array,I=[],p=q.attributes.position,HW=.0125,sd=i=>(p.getY(i)-.492)*.66+(p.getZ(i)-.135)*.751,D0=Array.from({length:p.count},(_,i)=>sd(i));for(let k=0;k<x.length;k+=3){const w=i=>Math.abs(D0[i]);if(Math.min(w(x[k]),w(x[k+1]),w(x[k+2]))<HW)I.push(x[k],x[k+1],x[k+2])}for(let i=0;i<p.count;i++){const d=D0[i];if(Math.abs(d)>HW){const e=d-Math.sign(d)*HW;p.setY(i,p.getY(i)-e*.66);p.setZ(i,p.getZ(i)-e*.751)}}q.setIndex(I);q.computeVertexNormals()}gewichte(q,K,N,.045);return q});this.tuch=this.haut(g,merk('tuchm'+tuch,()=>{const m=new T.MeshPhysicalMaterial({color:tuch,roughness:.88,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#9fd0a8'),side:T.DoubleSide});return m}));
      const kn=new T.Group();for(const [p,s] of [[[0,0,0],[.013,.011,.012]],[[.018,-.010,-.004],[.018,.007,.010]],[[-.018,-.012,-.004],[.018,.007,.010]]]){const q=M(new T.SphereGeometry(1,18,12).scale(...s),this.tuch.material);q.position.set(...p);q.rotation.z=p[0]*-22;kn.add(q)}this.dran('h1',kn,[0,.548,.088])}
    // Nase, feucht
    {const g=merk('hundnase',()=>{const q=netz((x,y,z)=>{const [u,v]=kUV(y,z);return naseF(Math.abs(x),u,v)},[[-.026,PO[0]-.012,PO[1]+.186],[.026,PO[0]+.026,PO[1]+.222]],.0011);q.translate(-K.na[1][0],-K.na[1][1],-K.na[1][2]);return q}),m=M(g,merk('nasem',()=>{const t=new T.MeshPhysicalMaterial({color:'#1c1615',roughness:.42,clearcoat:1,clearcoatRoughness:.16});t.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN0;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN0=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vN0;float hn(vec3 p){vec3 i=floor(p),f=fract(p);float m=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),q=i+g;vec3 o=fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5);m=min(m,length(g+o-f));}return m;}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float h=hn(vN0*900.);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-.00022*sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*clamp(1.-length(vViewPosition)*.6,0.,1.));}')};return t}));this.dran('na',m,K.na[1]);this.nase=m}
    // Augen
    this.lider=[];this.unten=[];this.augen=[1,-1].map(s=>{const g=new T.Group(),f=V(EF.f.x*s,EF.f.z,EF.f.y).normalize(),up=V(s*.17,1,0),x=up.clone().cross(f).normalize(),y=f.clone().cross(x);g.quaternion.copy(basis(x,y,f));
      const e=new T.Group(),k=M(merk('hak',()=>new T.SphereGeometry(E.r,48,36)),merk('haum'+iris,()=>new T.MeshPhysicalMaterial({map:augTex(iris),roughness:.08,clearcoat:1,clearcoatRoughness:.02,emissive:'#ffffff',emissiveMap:augTex(iris),emissiveIntensity:.07})));k.rotation.y=-PI/2;k.castShadow=false;e.add(k);
      const pu=M(merk('hap',()=>new T.SphereGeometry(E.r*1.004,28,8,0,7,0,.36).rotateX(PI/2)),merk('hapm',()=>new T.MeshPhysicalMaterial({color:'#040302',roughness:.05,clearcoat:1})));pu.castShadow=false;e.add(pu);g.add(e);
      // Lichtpunkt, steht still, während das Auge wandert
      const gl=M(new T.SphereGeometry(.0019,14,10),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}));gl.position.set(-.0050,.0052,E.r*.945);gl.castShadow=false;const g2=M(new T.SphereGeometry(.0009,10,8),gl.material);g2.position.set(.0050,-.0045,E.r*.955);g2.castShadow=false;g.add(gl,g2);
      const f0=FELLE[art],lm=merk('hundlid'+art,()=>new T.MeshStandardMaterial({color:new T.Color(f0.G2).lerp(new T.Color('#3a2414'),.35),roughness:.8})),lu=merk('hundlidu'+art,()=>new T.MeshStandardMaterial({color:new T.Color(f0.G0).lerp(new T.Color('#3a2414'),.45),roughness:.8})),lr=merk('hundlidr',()=>new T.MeshStandardMaterial({color:'#120c0a',roughness:.35}));
      const kap=m=>{const l=new T.Group(),a=M(merk('hlk',()=>new T.SphereGeometry(E.r*1.06,30,14,0,7,0,PI/2)),m),r=M(merk('hlr',()=>new T.TorusGeometry(E.r*1.052,.0011,8,44)),lr);r.rotation.x=PI/2;a.castShadow=r.castShadow=false;l.add(a,r);return l};const o=kap(lm),u=kap(lu),ug=new T.Group();ug.rotation.z=PI;ug.add(u);g.add(o,ug);this.lider.push(o);this.unten.push(u);this.dran('k',g,kW(E.u,E.v,s*E.x));return e});
    // Ohren als Kette
    const om=merk('hundohrm',()=>fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),{fein:560,staerke:.5}));
    this.ohren=[1,-1].map((s,i)=>{const G=new T.Group(),bs=[];let p=G;for(let k=0;k<ON;k++){const q=new T.Bone();q.position.y=k?-OL/ON:0;p.add(q);bs.push(q);p=q}G.updateMatrixWorld(true);const sk=new T.Skeleton(bs),[a,h]=ohrG(art,i,lod);for(const [g,m] of [[a,om],[h,hm]]){if(!g)continue;const q=new T.SkinnedMesh(g,m);q.bind(sk,new T.Matrix4());q.castShadow=q.receiveShadow=true;q.frustumCulled=false;G.add(q)}G.bs=bs;this.dran('k',G,kW(.020,.0575,s*.0585));return G});
    // Rute
    {const G=new T.Group(),bs=[];let p=G;for(let k=0;k<=RN;k++){const q=new T.Bone();q.position.y=k?-RL/RN:0;p.add(q);bs.push(q);p=q}G.updateMatrixWorld(true);const sk=new T.Skeleton(bs),[a,h]=ruteG(art,lod);for(const [g,m] of [[a,mat],[h,hm]]){if(!g)continue;const q=new T.SkinnedMesh(g,m);q.bind(sk,new T.Matrix4());q.castShadow=q.receiveShadow=true;q.frustumCulled=false;G.add(q)}G.bs=bs;this.dran('hi',G,[0,.442,-.312]);this.rute=G}
    // Zunge, Zähne, Rachen
    this.innen=[];const di=(n,o,p)=>{this.innen.push(o);return this.dran(n,o,p)},za=merk('hzahn',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.4})),zahn=(l,r)=>hornGeo([[0,0,0],[0,-l*.5,.001],[0,-l,-.002]],u=>r*Math.pow(1-u,.6)+.0003,()=>[.88,.84,.72],{seg:10,rund:8});
    for(const s of [1,-1]){di('k',M(merk('hz1',()=>zahn(.0135,.0030)),za),kW(.172,-.027,s*.0155));const u=M(merk('hz2',()=>zahn(.011,.0026)),za);u.rotation.x=PI;di('kie',u,kW(.176,-.040,s*.0105))}
    for(let i=0;i<6;i++){const x=(i-2.5)*.0040;di('k',M(merk('hz3',()=>zahn(.0050,.0020)),za),kW(.183-.0012*Math.abs(i-2.5),-.026,x));const u=M(merk('hz3',()=>zahn(.0050,.0020)),za);u.rotation.x=PI;di('kie',u,kW(.179-.0012*Math.abs(i-2.5),-.039,x*.8))}
    {const g=merk('hzunge',()=>{const q=new T.SphereGeometry(1,28,18).scale(.0175,.0055,.052),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-.0026*Math.exp(-((x/.004)**2))+.004*(z/.05)**2)}q.computeVertexNormals();return q}),zu=new T.Group(),m=M(g,merk('hzum',()=>new T.MeshPhysicalMaterial({color:'#cf6f74',roughness:.42,clearcoat:.4})));m.position.z=.040;zu.add(m);di('kie',zu,kW(.095,-.0405,0));this.zunge=zu;const ra=M(new T.SphereGeometry(1,24,16).scale(.027,.018,.050),new T.MeshStandardMaterial({color:'#4a1c1c',roughness:.6,side:T.DoubleSide}));ra.castShadow=false;di('k',ra,kW(.115,-.030,0))}
    {const L=[];for(const s of [1,-1])for(let i=0;i<9;i++){const r=i%3,c=Math.floor(i/3),l=.035+.030*zufall(i,s+5),st=kW(.150+c*.012,-.022+r*.0085,s*(.0375-c*.004)),ho=(r-1)*.2;L.push(hornGeo([st,[st[0]+s*l*.5,st[1]+l*.5*ho,st[2]-l*.1],[st[0]+s*l*.9,st[1]+l*ho-.008,st[2]-l*.4]].map(p=>[p[0],p[1]-K.k[1][1],p[2]-K.k[1][2]]),u=>.00042*(1-u*.85),()=>[.55,.45,.35],{seg:8,rund:4}))}for(const g of L){const w=M(g,za);w.castShadow=false;this.k.k.add(w)}}
    this.steh();this.gesicht()}
  // Rumpf und Beine. neig = Drehung des Beckens (−1 = sitzt), bru = zusätzliche Drehung des Brustkorbs, hy/hz = Lage der Hüftgelenke, P = Pfoten {x,z,y,k}, mt 0 = Mittelfuß steht, 1.25 = liegt flach
  fleck(w){FLECK.value=w}
  stell(P,{neig=0,bru=0,hy=.405,hz=-.240,hx=0,roll=0,gier=0,mt=0,atem=0,vb=0}={}){const k=this.k;k.r.rotation.set(neig,0,roll,'YXZ');k.r.position.set(0,0,0);k.hi.rotation.set(0,0,0);k.br.rotation.set(bru,gier,0,'YXZ');
    const o=V(0,.405,-.240).sub(V(...K.r[1])).applyEuler(k.r.rotation);k.r.position.set(hx-o.x,hy-o.y+atem*.4,hz-o.z);k.br.scale.set(1+atem*2.2,1+atem*1.5,1);k.h1.scale.set(1/(1+atem*2.2),1/(1+atem*1.5),1);this.updateMatrixWorld(true);const sc=this.getWorldScale(V()).x;
    for(const n of ['l','r']){const s=n==='l'?1:-1;for(const v of [1,0]){const f=P[(v?'v':'h')+n],kp=f.k||0,y=f.y||0,c=cos(kp),si=sin(kp);
      const m=f.mt??(v?0:mt),dr=(f.dreh||0)*s,q=x=>new T.Quaternion().setFromEuler(new T.Euler(0,dr,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(x,0,0)));
      // Gelenk Zehen (J) über dem Boden, dann Mittelfuß bis Hand-/Sprunggelenk
      const J=v?[.034,-.016]:[.036,-.022],M=v?[.071,-.020]:[.103,-.024],Z=v?.020:.022,phi=kp*.6-m;
      const jy=y+J[0]*c-(J[1]-Z)*si,jz=J[0]*si+(J[1]-Z)*c+Z,my=M[0]*cos(phi)-M[1]*sin(phi),mz=M[0]*sin(phi)+M[1]*cos(phi),o3=V(0,jy+my,jz+mz).applyAxisAngle(V(0,1,0),dr);const ziel=this.p(f.x+o3.x,o3.y,f.z+o3.z);
      if(v){k['sb_'+n].rotation.set(f.sb??clamp(-(f.z-.156)*.5,-.4,.4)*(1-Math.min(1,Math.abs(neig))),0,0);this.ik('ul_'+n,'ro_'+n,ziel,this.r(s*(f.aus||0),f.pol??.15,-1),[0,0,-1]);this.lage('pf_'+n,q(phi));this.lage('ze_'+n,q(kp))}
      else{this.ik('hu_'+n,'ti_'+n,ziel,this.r(s*(f.aus??.22),f.pol??.1,f.nach??1),[0,0,1]);this.lage('mt_'+n,q(phi));this.lage('hp_'+n,q(kp))}}}return this}
  steh(t=0,o={}){this.keulen.forEach(k=>k.visible=false);return this.stell({vl:{x:.066,z:.156},vr:{x:-.066,z:.146},hl:{x:.070,z:-.274},hr:{x:-.070,z:-.290}},{hy:.400,atem:.006*sin(t*2.6),...o})}
  geh(ph,{L=.42,st=.62,hub=.045,...o}={}){this.keulen.forEach(k=>k.visible=false);const q=(d,v,s)=>{const f=schritt(ph+d,L,{st,hub:v?hub:hub*.85});return{x:s*.058,z:(v?.150:-.278)+f.z,y:f.y,k:f.k}};return this.stell({hl:q(0,0,1),vl:q(.76,1,1),hr:q(.5,0,-1),vr:q(.26,1,-1)},{hy:.392+.006*cos(ph*4*PI),hx:.006*sin(ph*2*PI),...o})}
  gehWeg(ph,{L=.42}={}){return ph*L*this.scale.x}
  // Sitzen. duck 0 = kerzengerade … 1 = macht sich klein (Brust sinkt, Rücken rund)
  sitz(t=0,{duck=0,atem=1,vz=.150,...o}={}){this.keulen.forEach(k=>k.visible=true);const d=duck,X=lerp(.056,.070,d),h={z:lerp(.020,-.005,d),mt:1.32,dreh:.38,aus:lerp(.75,1.0,d),pol:-.05};return this.stell({vl:{x:X,z:vz+.075*d,pol:.1},vr:{x:-X,z:vz+.070*d,pol:.1},hl:{x:lerp(.108,.130,d),...h},hr:{x:-lerp(.108,.130,d),...h}},{hy:lerp(.128,.150,d),hz:-.150,neig:lerp(-.76,-.46,d),bru:lerp(.10,.16,d),atem:atem*.006*sin(t*2.7),...o})}
  // Platt wie eine Sphinx
  lieg(t=0,{vor=.30,atem=1,roll=0,...o}={}){this.keulen.forEach(k=>k.visible=true);return this.stell({vl:{x:.066,z:vor,mt:1.30,pol:-.35,aus:.25,sb:.0},vr:{x:-.066,z:vor-.012,mt:1.30,pol:-.35,aus:.25,sb:.0},hl:{x:.135,z:-.085,mt:1.34,dreh:.3,aus:1.0,pol:.0},hr:{x:-.135,z:-.090,mt:1.34,dreh:.3,aus:1.0,pol:.0}},{hy:.182,hz:-.235,neig:.0,bru:.03,roll,atem:atem*.006*sin(t*2.2),...o})}
  // Hals und Kopf im Raum des Tiers: hals = Neigung nach vorn unten (0 Ruhe), nick/gier/roll des Kopfs
  kopf({hals=0,hgier=0,nick=0,gier=0,roll=0,vor=0}={}){const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),b0=this.k.r.rotation.x+this.k.br.rotation.x;this.lage('h1',q(lerp(b0,hals,.62),hgier*.5,0));this.lage('h2',q(hals+vor,hgier*.8+gier*.25,roll*.3));this.lage('k',q(nick,gier,roll));return this}
  // Kopf dreht zu einem Weltpunkt; anteil 0..1, Rest machen die Augen. Gibt den Blick für gesicht() zurück
  zu(ziel,anteil=.8,{hals=0,nick=0,gier=0,roll=0,hgier=null,...o}={}){ziel=ziel.isVector3?ziel:V(...ziel);let g=0,x=0;for(let i=0;i<2;i++){this.kopf({hals,hgier:hgier??g*.6,nick:x,gier:g,roll,...o});const d=this.worldToLocal(ziel.clone()).sub(this.worldToLocal(this.punkt('k',kW(E.u,E.v))));g=clamp(Math.atan2(d.x,d.z),-1.35,1.35)*anteil+gier;x=-Math.atan2(d.y,Math.hypot(d.x,d.z))*anteil+nick}this.kopf({hals,hgier:hgier??g*.6,nick:x,gier:g,roll,...o});return this.blickAuf(ziel)}
  blickAuf(ziel){ziel=ziel.isVector3?ziel:V(...ziel);this.k.k.updateWorldMatrix(true,false);const l=this.k.k.worldToLocal(ziel.clone()).add(V(...K.k[1])).sub(V(...kW(E.u,E.v)));return[clamp(Math.atan2(l.x,l.z),-.62,.62),clamp(Math.atan2(l.y,Math.hypot(l.x,l.z)),-.45,.45)]}
  // Gesicht: lid 0 zu…1 normal…1.5 weit, unt Unterlid 0..1, bi/ba Brauen innen/außen (cm, auch [l,r]), ohr −1 angelegt…0 hängt…1 gespitzt (auch [l,r]), kiefer 0..1, mw Mundwinkel [zurück, hoch] cm, blick [zur Seite, hoch] rad, nase 0..1 Schnuppern
  gesicht({lid=1,lidl=lid,lidr=lid,unt=.10,bi=0,ba=0,ohr=0,wack=0,kiefer=0,mw=[0,0],blick=[0,0],zunge=0,nase=0,t=0}={}){const k=this.k,R=this.ruhe,p=x=>Array.isArray(x)?x:[x,x];[lidl,lidr].forEach((w,i)=>{this.lider[i].rotation.x=(w<1?lerp(.52,-.50,w):lerp(-.50,-1.05,clamp((w-1)*2)))-blick[1]*.45;this.unten[i].rotation.x=lerp(-.92,-.05,unt)});
    ['l','r'].forEach((n,i)=>{const I=p(bi)[i],A=p(ba)[i];k['bi_'+n].position.copy(R['bi_'+n]).add(V(0,I*.01,I*.002));k['ba_'+n].position.copy(R['ba_'+n]).add(V(0,A*.01,0));k['mw_'+n].position.copy(R['mw_'+n]).add(V((n==='l'?1:-1)*mw[0]*.003,mw[1]*.01,-mw[0]*.01))});
    k.na.position.copy(R.na).add(V(.0012*sin(t*23)*nase,.0022*nase*sin(t*17),0));k.kie.rotation.x=kiefer*.75;this.innen.forEach(o=>o.visible=kiefer>.06);this.zunge.position.z=K.kie?kW(.095,0)[2]-K.kie[1][2]+zunge*.010:0;this.zunge.rotation.x=.04*zunge;
    this.augen.forEach((e,i)=>{const s=i?-1:1;e.rotation.set(-blick[1],blick[0]-s*.20,0,'YXZ')});
    this.ohren.forEach((o,i)=>{const s=i?-1:1,w=p(ohr)[i],an=clamp(-w),auf=clamp(w);let d=n3(n3([.90,.10,-.02],[.62,-.02,-.80],an),[.80,.52,.14],auf),x=n3(n3([-.05,1,.05],[.62,.62,.42],an),[-.20,.60,-.70],auf);const D=V(s*d[0],d[1],d[2]).normalize(),Y=D.clone().negate(),X=V(s*x[0],x[1],x[2]);X.addScaledVector(Y,-X.dot(Y)).normalize();o.quaternion.copy(basis(X,Y,X.clone().cross(Y)));const B=n3(n3([-.42,-.62,-.44,-.12,.02],[-.22,-.30,-.24,-.12,.0],an),[-.30,-.85,-.78,-.20,.05],auf);o.bs.forEach((q,j)=>q.rotation.set(0,0,B[j]+wack*(j-.5)*.22))});return this}
  blinzel(t,s=0){const T0=3.3+s*.5,q=((t+s*1.3)%T0+T0)%T0;return 1-puls(q,.0,.22,.07)}
  // Rute: heb = Grundwinkel (0 hängt, 1.6 waagrecht, 2.6 steht), a = Ausschlag zur Seite, f = Schläge je s, ph = Phase in Umläufen statt t*f
  wedel(t,{heb=.55,a=0,f=3,ph=t*f,krumm=.10,klemm=0,seit=0}={}){this.rute.bs.forEach((q,i)=>{const u=i/RN;q.rotation.set(i===0?heb-this.k.r.rotation.x*0:(krumm-klemm*.28)*(i<7?1:.4),0,(i===0?.55:.22)*a*sin(ph*2*PI-u*1.6)+seit*(i===0?.6:.12),'XYZ')});return this}
}
export {ss,puls,E as AUGE};
