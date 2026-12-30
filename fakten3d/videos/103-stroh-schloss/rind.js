// Rind (Tswana-Art: kurzes Fell, Hörner, kleiner Buckel, Wamme). Blick +z, Meter, linke Seite = +x. Augenbemalung auf beiden Hinterbacken im Shader.
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {Tier,merk,F,misch,ss,puls,netze,gewichte,fell,fellShader,halme,schwanz,schritt,hornGeo,mergeGeometries} from './tier.js';
const PI=Math.PI;
// ---------- Kopf: Genick PO, u zum Maul, v zur Stirn
const PO=[1.285,.965],AX=[-.695,.719],NO=[.719,.695];
// kurzer, freundlicher Kopf: der Nasenrücken ist um 5,5 cm gestaucht (wahr → Bauplan-u und zurück)
const UW=u=>u<.17?u:u<.345?.17+(u-.17)*1.3143:u+.055,UR=u=>u<.17?u:u<.40?.17+(u-.17)/1.3143:u-.055;
const kopfUV=(y,z)=>{const a=y-PO[0],b=z-PO[1];return[UW(a*AX[0]+b*AX[1]),a*NO[0]+b*NO[1]]};
export const kopfW=(u0,v,x=0,u=UR(u0))=>[x,PO[0]+u*AX[0]+v*NO[0],PO[1]+u*AX[1]+v*NO[1]];
const AUG=[.150,.022,.087];// u,v,x
const mundV=u=>-.060+.26*Math.max(0,.425-Math.max(u,.335));
function sdKopf(x,y,z){const a=Math.abs(x),[u,v]=kopfUV(y,z);
  let d=ellipsoid(a,u,v,[0,.065,-.02],[.088,.115,.085]);
  d=smin(d,ellipsoid(a,u,v,[0,.10,.018],[.094,.12,.055]),.05);                 // breite Stirn
  d=smin(d,ellipsoid(a,u,v,[.040,.165,-.075],[.044,.125,.085]),.05);          // Backe
  d=smin(d,kapsel(a,u,v,[.013,.20,.010],[.016,.42,-.004],.058,.044),.055);     // Nasenrücken
  d=smin(d,kapsel(a,u,v,[.024,.20,-.105],[.018,.42,-.066],.034,.025),.045);    // Unterkiefer
  d=smin(d,ellipsoid(a,u,v,[.014,.440,-.010],[.076,.056,.057]),.035);         // Flotzmaul breit
  d=smin(d,ellipsoid(a,u,v,[.042,.450,.012],[.036,.040,.036]),.02);
  d=smin(d,ellipsoid(a,u,v,[0,.436,-.082],[.057,.050,.031]),.02);             // Unterlippe, Kinn
  d=smin(d,ellipsoid(a,u,v,[.02,-.008,.028],[.058,.036,.045]),.035);          // Genickwulst
  d=smin(d,kapsel(a,u,v,[.082,.105,.045],[.086,.185,.046],.017,.012),.03);     // Augenbogen
  d=smin(d,kapsel(a,u,v,[.076,.20,-.010],[.052,.33,-.022],.013,.008),.03);     // Jochleiste
  // Nüstern: Komma
  {const c=Math.cos(.75),s=Math.sin(.75),p=u-.470,q=v-.012,uu=p*c+q*s,vv=-p*s+q*c;d=smax(d,-ellipsoid(a,uu,vv,[.043,0,0],[.0135,.026,.0125]),.008)}
  {const vm=mundV(u);d=smax(d,-Math.max(Math.abs(v-vm)-.0018,.335-u,-d-.006),.006)}
  d=smin(d,ellipsoid(a,u,v,[AUG[2]-.006,AUG[0],AUG[1]],[.027,.050,.045]),.02);
  {const p=(u-AUG[0])*.97+(v-AUG[1])*.24,q=-(u-AUG[0])*.24+(v-AUG[1])*.97;const m=Math.max(Math.hypot(p,q+.019)-.049,Math.hypot(p,q-.022)-.0505);d=smax(d,-Math.max(m,.082-a),.004)}
  return d}
function sdHals(x,y,z){const k=1.55-.35*ss(1.25,1.0,y),X=x*k;let d=kapsel(X,y,z,[0,.99,.44],[0,1.10,.66],.255,.18);d=smin(d,kapsel(X,y,z,[0,1.10,.66],[0,1.225,.90],.18,.118),.08);
  const f=.010*Math.sin(z*62+y*30)*ss(.85,1.05,y)*ss(.12,.05,Math.abs(y-1.05)); // Hautfalten
  // Wamme: dünne Hautfalte von der Kehle zur Brust
  let w=kapsel(x*2.4,y,z,[0,1.02,.80],[0,.86,.68],.050,.075);
  return smin(d/1.25+f*.4,w/2.0,.08)}
const huf=(x,y,z)=>{const a=Math.abs(x)-.0245;let d=ellipsoid(a,y,z,[0,.008,.004],[.0262-y*.02,.080,.066]);d=smax(d,-(y-.0015),.004);return smax(d,y-.062,.01)};
export function sdBein(a,y,z,vorn){let d;if(vorn){const X=.145;
    d=kapsel(a,y,z,[.163,.69,.41],[X,.42,.45],.070,.040);d=smin(d,ellipsoid(a,y,z,[.170,.60,.435],[.046,.12,.058]),.04);
    d=smin(d,ellipsoid(a,y,z,[X,.385,.458],[.043,.060,.044]),.025);
    d=smin(d,smin(kapsel(a,y,z,[X,.34,.456],[X,.165,.452],.0285,.027),kapsel(a,y,z,[X,.35,.428],[X,.165,.428],.018,.019),.02),.02);
    d=smin(d,ellipsoid(a,y,z,[X,.138,.450],[.037,.038,.040]),.022);d=smin(d,kugel(a,y,z,[X+.017,.120,.412],.0125),.012);d=smin(d,kugel(a,y,z,[X-.017,.120,.412],.0125),.012);
    d=smin(d,kapsel(a,y,z,[X,.125,.455],[X,.068,.485],.031,.037),.018);return smin(d,huf(a-X,y,z-.50),.006)}
  const X=.145;
  d=kapsel(a,y,z,[.158,.78,-.50],[X,.54,-.735],.105,.044);d=smin(d,kapsel(a,y,z,[X,.74,-.71],[X,.555,-.795],.042,.019),.04);
  d=smin(d,ellipsoid(a,y,z,[X,.510,-.762],[.038,.062,.048]),.025);d=smin(d,kugel(a,y,z,[X,.560,-.800],.022),.02);
  d=smin(d,smin(kapsel(a,y,z,[X,.465,-.752],[X,.175,-.722],.030,.027),kapsel(a,y,z,[X,.47,-.782],[X,.175,-.748],.018,.019),.02),.02);
  d=smin(d,ellipsoid(a,y,z,[X,.146,-.722],[.037,.038,.041]),.022);d=smin(d,kugel(a,y,z,[X+.017,.126,-.762],.0125),.012);d=smin(d,kugel(a,y,z,[X-.017,.126,-.762],.0125),.012);
  d=smin(d,kapsel(a,y,z,[X,.13,-.716],[X,.068,-.688],.031,.037),.018);return smin(d,huf(a-X,y,z+.672),.006)}
export function sdRumpf(x,y,z){const a=Math.abs(x);
  let d=ellipsoid(a,y,z,[0,.86,.13],[.268,.345,.52]);d=smin(d,ellipsoid(a,y,z,[0,.825,-.17],[.285,.30,.46]),.12);
  d=smin(d,kapsel(a,y,z,[0,1.10,.32],[0,1.105,-.56],.10),.14);
  d=smin(d,ellipsoid(a,y,z,[0,1.075,.44],[.085,.10,.17]),.10);
  d=smin(d,kapsel(a,y,z,[.195,1.095,-.36],[.12,1.09,-.52],.052,.06),.17);                          // Hüfthöcker
  d=smin(d,ellipsoid(a,y,z,[.090,1.02,-.60],[.155,.17,.25]),.09);
  d=smin(d,kugel(a,y,z,[.088,1.075,-.800],.042),.07);                         // Sitzbein
  d=smin(d,ellipsoid(a,y,z,[.158,.885,-.62],[.118,.235,.215]),.08);           // Keule
  d=smin(d,kapsel(a,y,z,[.128,1.02,-.745],[.150,.76,-.720],.108,.080),.06);   // Hinterbacke
  d=smin(d,ellipsoid(a,y,z,[.178,.73,-.40],[.080,.13,.10]),.07);              // Knie
  d=smin(d,kapsel(a,y,z,[.115,1.12,.36],[.175,.80,.53],.085,.080),.12);       // Schulterblatt
  d=smin(d,kapsel(a,y,z,[.175,.80,.53],[.165,.68,.41],.080,.072),.09);        // Oberarm
  d=smin(d,ellipsoid(a,y,z,[0,.74,.56],[.10,.14,.16]),.08);
  d=smin(d,ellipsoid(a,y,z,[0,.585,-.42],[.130,.105,.150]),.05);               // Euter (klein)
  d=smin(d,kapsel(a,y,z,[.055,.54,-.37],[.058,.497,-.37],.0125,.009),.012);d=smin(d,kapsel(a,y,z,[.052,.545,-.46],[.055,.502,-.465],.0125,.009),.012);
  d+=.0035*Math.sin(z*44-y*5)*ss(.62,.80,y)*ss(1.08,.95,y)*ss(-.30,-.18,z)*ss(.34,.22,z);// Rippen
  // Schwanzgrube
  d=smax(d,-kapsel(a,y,z,[0,1.12,-.90],[0,.80,-.90],.030),.05);return d}
export const sdRind=(x,y,z)=>{const a=Math.abs(x);let d=1e3;
  if(y>.45)d=sdRumpf(x,y,z);if(y<.95){const l=z>-.12?sdBein(a,y,z,true):sdBein(a,y,z,false);d=y>.45?smin(d,l,.05):l}
  if(z>.12&&y>.45){d=smin(d,sdHals(x,y,z),.09);if(z>.72)d=smin(d,sdKopf(x,y,z),.045)}return d};
// ---------- Skelett
const kW=kopfW;const K={r:[null,[0,.9,0],[0,.9,.01],-1],hi:['r',[0,.98,-.12],[0,.98,-.62],.22],br:['r',[0,.95,-.12],[0,.95,.36],.25],
  h1:['br',[0,1.00,.46],[0,1.10,.66],.15],h2:['h1',[0,1.10,.66],[0,1.18,.81],.12],h3:['h2',[0,1.18,.81],[0,1.24,.91],.10],k:['h3',[0,1.25,.925],kW(.42,-.02),.08],kie:['k',kW(.06,-.06),kW(.42,-.09),-1]};
for(const [n,s] of [['l',1],['r',-1]]){Object.assign(K,{['sb_'+n]:['br',[.12*s,1.12,.36],[.18*s,.82,.55],.055,s],['ul_'+n]:['sb_'+n,[.185*s,.80,.55],[.165*s,.69,.41],.05,s],['ro_'+n]:['ul_'+n,[.165*s,.685,.41],[.145*s,.385,.455],.045,s],['kn_'+n]:['ro_'+n,[.145*s,.385,.455],[.145*s,.14,.45],.02,s],['fe_'+n]:['kn_'+n,[.145*s,.14,.45],[.145*s,.03,.51],.03,s],
  ['hu_'+n]:['hi',[.13*s,1.02,-.52],[.168*s,.74,-.43],.085,s],['ti_'+n]:['hu_'+n,[.168*s,.74,-.43],[.145*s,.515,-.765],.05,s],['mt_'+n]:['ti_'+n,[.145*s,.515,-.765],[.145*s,.148,-.722],.02,s],['hf_'+n]:['mt_'+n,[.145*s,.148,-.722],[.145*s,.03,-.665],.03,s]})}
const N=Object.keys(K),NK=N.indexOf('kie'),Nk=N.indexOf('k');
const extra=(x,y,z,q)=>{if(z<.75||y<.75)return;const [u,v]=kopfUV(y,z);if(u<.02||v>.0)return;const vm=mundV(u),w=u>.33?lerp(.5,v<vm?1:0,ss(.33,.40,u)):ss(vm+.035,vm-.035,v)*ss(.05,.22,u);if(w<=0)return;let s=0;for(const a of q)if(a[1]===Nk){s+=a[0];a[0]*=1-w}q.push([s*w,NK]);return q};
// ---------- Farben
export const ARTEN={
  unsere:{g:'#64351f',h:'#80492d',d:'#371b10',weiss:0,blesse:1,saat:3,horn:['#e9dcc0','#3a2c22'],maul:'#d9a58c'},
  creme:{g:'#d8bf97',h:'#e9d9ba',d:'#a98a62',weiss:.0,blesse:0,saat:5,horn:['#cfc2a6','#2c231d'],maul:'#5b4a42'},
  schwarz:{g:'#2d2422',h:'#41332d',d:'#181313',weiss:0,blesse:0,saat:8,horn:['#e6dcc6','#3a322b'],maul:'#4a4040'},
  grau:{g:'#9d9384',h:'#bdb3a2',d:'#6a6055',weiss:.0,blesse:0,saat:11,horn:['#d8ccb4','#2f2721'],maul:'#4d4440'},
  braun:{g:'#6a3c22',h:'#85532f',d:'#3d2214',weiss:.0,blesse:.0,saat:14,horn:['#dccfb2','#33271f'],maul:'#7a5a4c'},
  scheck:{g:'#1f1b1b',h:'#332d2c',d:'#120f0f',weiss:1.0,blesse:1,saat:17,horn:['#e6d9bd','#3a2c22'],maul:'#f0a7a0'}};
function farbe(A){const g=F(A.g),h=F(A.h),d=F(A.d),w=F('#f7f2e8'),sw=F('#1a1210'),m=F(A.maul),hf=F('#4a3d34');return(x,y,z,nx=0,ny=0,nz=0)=>{const n=rausch(x*4+A.saat,y*4,z*4),n2=rausch(x*13,y*13+A.saat,z*13);let c=misch(g,h,clamp(.35+.5*n+.25*ss(.9,.6,y)));c=misch(c,d,clamp(.55*ss(1.12,1.26,y)*(z<.7?1:0)+.35*ss(.55,.25,y)+.2*n2));
  {// Flecken unten und an den Flanken
    const f=rausch(x*2.6+A.saat*3,y*2.8,z*2.3+A.saat)+.35*rausch(x*9,y*9,z*9+A.saat)+.22*rausch(x*34,y*34,z*34);const lim=A.weiss>.9?.02:.9-1.5*ss(.74,.54,y);let u=!A.weiss?0:ss(lim,lim+.10,f+(A.weiss>.9?.5*ss(.8,.55,y)-.7*ss(-.45,-.62,z):0));if(z<-.50&&y>.72)u=0;if(y<.50)u=A.weiss>.9?u:0;if(y<.34&&y>.2)u=Math.max(u,A.blesse*ss(.33,.29,y+.03*n2)*(z>0?1:.9));if(y<=.2)u=Math.max(u,A.blesse);c=misch(c,w,u)}
  if(z>.72&&y>.78){const [u,v]=kopfUV(y,z),a=Math.abs(x);if(sdHals(x,y,z)>-.03||u>.05){if(A.blesse&&u>.0&&v>-.02)c=misch(c,w,ss(.040+.018*n2+.03*ss(.3,.44,u),.026+.018*n2+.02*ss(.3,.44,u),a)*ss(.02,.06,u));
    c=misch(c,m,ss(.345,.395,u+.010*n2)*(v>-.13?1:0)*.95);
    const e=Math.hypot(u-AUG[0],(v-AUG[1])*1.15);if(a>.05)c=misch(c,F('#dba69a'),ss(.066,.050,e)*.75);c=misch(c,sw,ss(.045,.018,u+.010*n2)*ss(-.03,.0,v)*ss(.075,.055,a)*.9);
    const p=u-.470,q=v-.012,cc=Math.cos(.75),s=Math.sin(.75),uu=p*cc+q*s,vv=-p*s+q*cc;if(a>.022&&a<.066&&Math.hypot((a-.043)*1.3,uu*.62,vv*1.25)<.0135)c=misch(c,F('#5e2b28'),.9);
    if(u>.335&&Math.abs(v-mundV(u))<.0036)c=misch(c,F('#9c4b48'),.75)}}
  if(y<.066)c=hf.map(v=>v*(.75+.5*Math.abs(rausch(x*9,y*120,z*9))+.1));else if(y<.085)c=misch(c,sw,.4);
  if(y<.605&&z<-.28&&z>-.58&&Math.abs(x)<.12&&y>.45)c=misch(c,F('#dba58f'),.75*ss(.605,.57,y));
  return c}}
const strich=(x,y,z)=>{let d=[0,-.5,-.87];const m=(q,g)=>{d=misch(d,q,g)};if(z<-.55)m([Math.sign(x)*.25,-.95,-.1],ss(-.55,-.75,z));if(z>.3)m([0,-.6,-.6],ss(.3,.55,z));m([0,-1,0],ss(.75,.55,y));if(z>.72&&y>.8){const q=sdHals(x,y,z)-sdKopf(x,y,z);m([Math.sign(x)*.15,-.25*AX[0]*0+AX[0],AX[1]],ss(-.03,.04,q))}return d};
// ---------- Bemalung (GLSL): uA = Fortschritt links/rechts, Glanz links/rechts; uK = Kreuz
const leer=()=>merk('maskleer',()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t});
export const AUGM=[.142,.955];// Mitte der gemalten Augen (|x|, y)
const MAL=`uniform sampler2D uMask;uniform float uMa;uniform vec4 uA;uniform float uK;uniform float uWeg;
vec3 malen(vec3 c,vec3 p,inout float be){if(uWeg>0.){float dn=n3(p*17.)*.65+n3(p*60.)*.35;if(dn<uWeg*1.05)discard;if(dn<uWeg*1.05+.05)c=mix(c,vec3(.75,.58,.38),.8);}if(p.z>-.52||p.y<.78||p.y>1.13)return c;float l=p.x>0.?1.:0.;float g=mix(uA.y,uA.x,l),gl=mix(uA.w,uA.z,l);float r1=n3(p*55.)-.5,r2=n3(p*vec3(240.,150.,240.))-.5,no=.0055*r1+.0045*r2;
 vec2 q=vec2(abs(p.x)-.142,p.y-.955);float st=n3(p*vec3(420.,60.,420.));float deck=.97-.30*smoothstep(.62,.95,st);
 if(uK>0.){vec2 k=vec2(q.x+q.y,q.x-q.y)*.7071;float d=min(max(abs(k.x)-.014,abs(k.y)-.085),max(abs(k.y)-.014,abs(k.x)-.085))+no;float m=smoothstep(.003,-.003,d);c=mix(c,vec3(.80,.78,.72),m*deck);be=max(be,m);}
 bool ma=uMa>.5&&l<.5;if(g<=0.&&!ma)return c;float ca=.985,sa=.173;vec2 w=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);
 const float A=.100,HO=.080,HU=.064;float RO=(A*A+HO*HO)/(2.*HO),RU=(A*A+HU*HU)/(2.*HU);float d=max(length(w-vec2(0.,HO-RO))-RO,length(w-vec2(0.,RU-HU))-RU)+no;
 float wa=smoothstep(.0,.012,g*.30-length(w)+no*3.);wa*=smoothstep(-.60,-.655,p.z);if(ma)wa=smoothstep(.42,.58,texture2D(uMask,w/vec2(.26,.20)+.5).r+no*12.)*smoothstep(-.60,-.655,p.z);float ws=smoothstep(.0025,-.0025,d)*wa;c=mix(c,vec3(.83,.81,.75)*(.93+.12*st),ws*deck);
 float an=atan(w.y,-w.x)/6.2832+.5;float um=smoothstep(.0,.03,smoothstep(.38,.98,g)*1.05-an);float br=mix(.011,.021,smoothstep(-.02,.04,w.y))+.003*r1;float ko=smoothstep(.0025,-.0025,abs(d-.004)-br)*um*step(.38,g)*smoothstep(-.60,-.655,p.z);float dd=mix(deck,1.,.7);c=mix(c,vec3(.018,.016,.015),ko*dd);
 vec2 iq=w-vec2(-.006,.006);float ir=length(iq)+no*.8;float pr=.054*smoothstep(.45,.92,g);float pu=smoothstep(.0025,-.0025,ir-pr)*smoothstep(.004,-.002,d)*step(.45,g);c=mix(c,vec3(.018,.016,.015),pu*dd);
 vec2 gq=vec2(p.x-(l>.5?.142:-.142)-.020,p.y-.981);float gd=length(gq*vec2(1.,.9))+no*.5;float gm=smoothstep(.002,-.002,gd-.0165*gl)*step(.02,gl);c=mix(c,vec3(.93,.92,.88),gm);
 be=max(be,max(max(ws,ko),pu));return c;}`;
// ---------- Auge mit waagerechter Pupille
const augTex=()=>merk('kuhaug',()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#8a6a55';g.fillRect(0,0,1024,512);g.save();g.translate(512,256);let q=g.createRadialGradient(0,0,20,0,0,200);q.addColorStop(0,'#6b3a1a');q.addColorStop(.65,'#572d14');q.addColorStop(.86,'#160b06');q.addColorStop(1,'#120906');g.fillStyle=q;g.beginPath();g.arc(0,0,200,0,7);g.fill();for(let i=0;i<150;i++){const a=zufall(i)*6.283;g.strokeStyle=`rgba(${130+zufall(i,3)*50},${70+zufall(i,4)*30},35,.20)`;g.lineWidth=3;g.beginPath();g.moveTo(Math.cos(a)*70,Math.sin(a)*45);g.lineTo(Math.cos(a)*140,Math.sin(a)*130);g.stroke()}g.fillStyle='#050304';g.beginPath();g.ellipse(0,0,96,74,0,0,7);g.fill();g.restore();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
// ---------- Geometrien je Feinheit
const augBox=(s,r)=>{const m=kopfW(AUG[0],AUG[1],s*.085);return{box:[[m[0]-(s>0?.062:.045),m[1]-.07,m[2]-.07],[m[0]+(s>0?.045:.062),m[1]+.07,m[2]+.07]],s:.0021,nur:(x,y,z,t)=>{if(x*s<.03)return false;const [u,v]=kopfUV(y,z);const q=t<0?-.004:.001;return Math.abs(u-AUG[0])<.060+q&&Math.abs(v-AUG[1])<.054+q}}};
const FEIN=()=>[{box:[[-.36,.42,-1.0],[.36,1.36,.80]],s:.0135,aus:[1,2,3,4,5]},{box:[[-.26,-.02,.28],[.26,.66,.62]],s:.0085},{box:[[-.26,-.02,-.88],[.26,.66,-.34]],s:.0085},{box:[[-.17,.76,.74],[.17,1.44,1.42]],s:.0048,aus:[4,5]},augBox(1),augBox(-1)];
// die Beinkästen decken nicht den Bauch: Lücke zwischen .60 und .66 überlappt, Rest (Euter) in Teil 6
const GROB=()=>[{box:[[-.36,.42,-1.0],[.36,1.36,.84]],s:.026,aus:[1,2,3]},{box:[[-.26,-.02,.28],[.26,.60,.62]],s:.0155},{box:[[-.26,-.02,-.88],[.26,.60,-.34]],s:.0155},{box:[[-.17,.76,.74],[.17,1.44,1.42]],s:.0125}];
const formen=lod=>merk('rindform'+lod,()=>netze(sdRind,lod==='fein'?FEIN():GROB()).map(g=>gewichte(g,K,N,.075,extra)));
const koerper=(lod,art)=>merk('rind'+lod+art,()=>{const fa=farbe(ARTEN[art]);const G=formen(lod).map(g=>{const q=new T.BufferGeometry();for(const a of ['position','normal','skinIndex','skinWeight'])q.setAttribute(a,g.attributes[a]);q.setIndex(g.index);return fell(q,sdRind,fa,strich,lod==='fein'?1:.7)});return G});
const haarLage=(art,teil)=>merk('rindhaar'+art+teil,()=>{const fa=farbe(ARTEN[art]),G=koerper('fein',art),L=[];const kurz=(x,y,z)=>{if(y<.10)return 0;if(z>.75&&y>.8){const [u,v]=kopfUV(y,z);if(u>.355||(u>.31&&Math.abs(v-mundV(u))<.011))return 0;if(Math.hypot(u-AUG[0],v-AUG[1])<.058)return 0;if(u<.06&&v>-.01&&Math.abs(x)<.075)return .052}return .0125};
  const opt={l:kurz,breit:.0024,kamm:strich,steh:.30,wirr:.30,krumm:.42,farbe:(x,y,z,a,b,c)=>fa(x,y,z,a,b,c),wurzel:.86,spitze:1.10};
  if(teil==='hinten')L.push(halme(G[0],{...opt,n:64000,dichte:(x,y,z)=>z<-.45?1:.03}));
  else if(teil==='kopf')L.push(halme(G[3],{...opt,n:26000}),halme(G[0],{...opt,n:14000,dichte:(x,y,z)=>z>.45?1:.05}));
  else L.push(halme(G[0],{...opt,n:30000}));return L});
const ohrG=art=>merk('kuhohr'+art,()=>{const A=ARTEN[art],g0=F(A.g),d0=F(A.d),in0=F('#c9907c');// Blatt nach +y, Öffnung +z
  const f=(x,y,z)=>{const q=clamp(y/.165);let d=ellipsoid(x-.012*q*q,y,z+.02*q*q,[0,.075,0],[.043,.100,.021]);d=smax(d,-ellipsoid(x-.012*q*q,y,z+.02*q*q,[0,.085,.020],[.031,.078,.019]),.006);return smin(d,kapsel(x,y,z,[0,-.03,0],[0,.02,0],.020,.024),.03)};
  const g=netz(f,[[-.07,-.06,-.06],[.08,.20,.05]],.0052);fell(g,f,(x,y,z,nx,ny,nz)=>{let c=misch(g0,d0,ss(.10,.17,y)*.7+.2*rausch(x*30,y*30,z*30));if(nz>.05&&z>-.02&&Math.abs(x-.012*(y/.165)**2)<.030&&y>.01&&y<.155)c=misch(c,in0,.8);return c},()=>[0,1,0],1);
  const h=halme(g,{n:1500,l:(x,y,z,nx,ny,nz)=>nz>.2&&Math.abs(x)<.03?.022:.013,breit:.0016,kamm:()=>[0,1,-.1],steh:.5,wirr:.5,krumm:.2,farbe:(x,y,z,nx,ny,nz)=>nz>.2?misch(g0,F('#f4e9d6'),.8):g0,wurzel:.7});return[g,h]});
const hornG=A=>merk('horn'+A.horn.join(),()=>{const a=F(A.horn[0]),b=F(A.horn[1]);return hornGeo([[0,0,0],[.075,.018,-.004],[.155,.055,.016],[.205,.130,.045],[.215,.225,.055],[.196,.305,.035]],u=>.0265*Math.pow(1-u,.62)+.0012,(u,k)=>{const n=.93+.10*rausch(u*26,k*.7,3)+.06*rausch(u*160,k*3,1);return misch(misch(F('#8d7a60'),a,ss(0,.12,u)),b,ss(.60,.92,u)).map(v=>v*n)},{rillen:26})});
const horn2G=A=>merk('hornk'+A.horn.join(),()=>{const a=F(A.horn[0]),b=F(A.horn[1]);return hornGeo([[0,0,0],[.06,.010,.004],[.115,.035,.03],[.135,.085,.06]],u=>.0235*Math.pow(1-u,.62)+.0012,(u,k)=>{const n=.85+.25*rausch(u*30,k*1.3,3);return misch(a,b,ss(.55,.9,u)).map(v=>v*n)},{rillen:12,seg:24})});
// ---------- Halm im Maul
const halmG=()=>merk('maulhalm',()=>{const L=[];const c1=F('#c9b25a'),c2=F('#e3cf86');const C=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c.map(v=>v*(.85+.3*zufall(Math.floor(i/3),4))),i*3);g.setAttribute('color',new T.BufferAttribute(a,3));L.push(g)};
  const kur=new T.CatmullRomCurve3([[-.03,0,0],[.04,.002,.01],[.12,-.012,.02],[.19,-.055,.022],[.225,-.105,.02]].map(p=>V(...p)));C(new T.TubeGeometry(kur,24,.0019,6),c1);for(let i=0;i<26;i++){const u=.66+.34*i/25,p=kur.getPointAt(u),t=kur.getTangentAt(u);const g=new T.SphereGeometry(1,6,5).scale(.0022,.0075,.0022);const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),t.clone().add(V((zufall(i)-.5)*.9,(zufall(i,2)-.5)*.9,(zufall(i,3)-.5)*.9)).normalize());g.applyQuaternion(q).translate(p.x+(zufall(i,5)-.5)*.007,p.y+(zufall(i,6)-.5)*.007,p.z+(zufall(i,7)-.5)*.007);C(g,c2)}
  for(const [u,l,s] of [[.35,.07,1],[.5,.055,-1]]){const p=kur.getPointAt(u);const g=new T.PlaneGeometry(.0055,l,1,5),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=(a.getY(i)/l+.5);a.setXYZ(i,a.getX(i)*(1-y*.9),y*l*.9,-y*y*l*.4*s)}g.rotateZ(-1.0*s).translate(p.x,p.y,p.z);g.computeVertexNormals();C(g,c1)}return mergeGeometries(L)});
// ---------- Glocke: geschmiedet, Aufhängung im Ursprung, hängt nach -y. r~.045 h~.10
export function glocke({rost=.4}={}){const G=new T.Group();const g=merk('glocke'+rost,()=>{const f=(x,y,z)=>{const h=.105,q=clamp(-y/h),a=lerp(.021,.036,q)+.007*ss(.86,1,q),c=lerp(.015,.028,q)+.006*ss(.86,1,q);const n=.0006*rausch(x*45,y*45,z*45)+.0002*rausch(x*190,y*190,z*190);const e=(k)=>{const px=x/(a-k),pz=z/(c-k);return(Math.pow(Math.abs(px)**2.7+Math.abs(pz)**2.7,1/2.7)-1)*(Math.min(a,c)-k)};let d=smax(smax(e(0),y+.012-.0,.008),-y-h,.003);d=smax(d,-smax(e(.0042),y+.020,.004),.002);const r=Math.hypot(Math.hypot(x,y+.004)-.013,z)-.0038;return Math.min(d,r)+n};return faerben(netz(f,[[-.055,-.115,-.045],[.055,.02,.045]],.0024),(x,y,z)=>{const n=rausch(x*28,y*28,z*28)+.5*rausch(x*90,y*90,z*90);let c=misch(F('#6f5a38'),F('#94784a'),clamp(.5+.6*n));c=misch(c,F('#5d3017'),ss(.55-rost,.95-rost,n+.25*ss(-.02,-.1,y))*.85);if(Math.hypot(x,z)<lerp(.012,.024,-y/.105)&&y<-.02)c=F('#241a12');return c})});
  const m=new T.Mesh(g,merk('glomat',()=>new T.MeshStandardMaterial({vertexColors:true,metalness:.72,roughness:.46})));m.castShadow=m.receiveShadow=true;G.add(m);const kl=new T.Group();kl.position.y=-.02;const eis=new T.MeshStandardMaterial({color:'#3a322c',metalness:.7,roughness:.6});const s=new T.Mesh(new T.CylinderGeometry(.0022,.0022,.07,8),eis);s.position.y=-.035;const k=new T.Mesh(new T.SphereGeometry(.0095,16,12),eis);k.position.y=-.078;kl.add(s,k);G.add(kl);G.kloeppel=kl;return G}
// Oberfläche von außen treffen
const treffe=(f,p,r,max=.6)=>{let s=0;for(let i=0;i<180;i++){const d=f(p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s);if(d<.0003||s>max)break;s+=d*.5}return[p[0]+r[0]*s,p[1]+r[1]*s,p[2]+r[2]*s]};
const bandG=()=>merk('halsband',()=>{const n=60,P=[],I=[],q=[];const M=[0,1.125,.735],ax=V(0,.48,.88).normalize(),up=V(0,.88,-.48);const f=(x,y,z)=>smin(sdRumpf(x,y,z),sdHals(x,y,z),.09);for(let i=0;i<n;i++){const a=i/n*2*PI,d=[Math.sin(a),Math.cos(a)*up.y,Math.cos(a)*up.z];const o=[0,1,2].map(k=>M[k]+d[k]*.45);const h=treffe(f,o,d.map(v=>-v));q.push([h,d])}
  for(let i=0;i<n;i++){const [h,d]=q[i];for(const [b,k] of [[-.015,.000],[-.0155,.010],[.0155,.010],[.015,.000]])P.push(h[0]+d[0]*k+ax.x*b,h[1]+d[1]*k+ax.y*b,h[2]+d[2]*k+ax.z*b)}
  for(let i=0;i<n;i++){const j=(i+1)%n;for(let k=0;k<4;k++){const l=(k+1)%4;I.push(i*4+k,j*4+k,j*4+l,i*4+k,j*4+l,i*4+l)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();gewichte(g,K,N,.075);return{g,unten:q[n/2][0]}});
// ---------- Klasse
export class Rind extends Tier{
  // lod fein|grob; haar: Liste aus 'hinten','kopf','rumpf'; augen 0|1; kreuz; glocke; halm
  constructor(b,{art='unsere',lod='fein',haar=[],augen=0,kreuz=0,glocke:gl=false,halm=false,hornkurz=false,horn=true}={}){super(K);const A=ARTEN[art];this.uni={uA:{value:new T.Vector4(augen,augen,augen,augen)},uK:{value:kreuz},uWeg:{value:0},uMask:{value:leer()},uMa:{value:0}};
    const mat=fellShader(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.70,specularIntensity:.26,sheen:.06,sheenRoughness:.5,sheenColor:new T.Color(A.h)}),{fein:lod==='fein'?330:210,staerke:.72,mal:MAL,uni:this.uni});this.mat=mat;
    koerper(lod,art).forEach(g=>this.haut(g,mat));
    if(haar.length){const hm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.66,side:T.DoubleSide}),{strich:false,mal:MAL,uni:this.uni});for(const h of haar)haarLage(art,h).forEach(g=>this.haut(g,hm,false))}
    const hm=merk('hornm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.25,clearcoatRoughness:.4}));const M=(g,m)=>new T.Mesh(g,m);
    if(horn)for(const s of [1,-1]){const h=M(hornkurz?horn2G(A):hornG(A),hm);const e=new T.Group();e.add(h);h.scale.x=s;h.material.side=T.DoubleSide;e.rotation.x=-.30;this.dran('k',e,kopfW(-.004,.012,s*.058))}
    const om=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),{fein:330,staerke:.5}),oh=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});this.ohren=[1,-1].map(s=>{const g=new T.Group(),i=new T.Group();const [a,h]=ohrG(art);i.add(M(a,om));if(lod==='fein')i.add(M(h,oh));i.rotation.set(0,0,0);i.scale.set(s*1.42,1.30,1.3);g.add(i);this.dran('k',g,kopfW(.045,-.012,s*.082));return g});
    this.lider=[];this.augen=[1,-1].map(s=>{const g=new T.Group();g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...[0,...AX]).multiplyScalar(-s),V(0,...NO),V(s,0,0)));const e=M(new T.SphereGeometry(.0430,lod==='fein'?40:14,lod==='fein'?28:10),merk('kuhaugm',()=>new T.MeshPhysicalMaterial({map:augTex(),roughness:.06,clearcoat:1,clearcoatRoughness:.02})));e.rotation.y=-PI/2-s*.30;e.castShadow=false;const l=M(new T.SphereGeometry(.0443,30,14,0,7,0,PI/2),merk('lid'+A.d,()=>new T.MeshStandardMaterial({color:new T.Color(art==='scheck'?'#cf9f93':A.d),roughness:.6})));l.castShadow=false;g.add(e,l);if(lod==='fein')for(const [x,y,r] of [[-.24,.40,.0100],[.26,-.30,.0045]]){const q=M(new T.SphereGeometry(r,18,12),merk('blick',()=>new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false})));const d=V(x*s,y,Math.sqrt(1-x*x-y*y));q.position.copy(d).multiplyScalar(.0424);q.quaternion.setFromUnitVectors(V(0,0,1),d);q.scale.z=.22;q.castShadow=false;g.add(q)}l.rotation.order='ZXY';this.dran('k',g,kopfW(AUG[0],AUG[1],s*(AUG[2]-.0125)));this.lider.push(l);
      if(lod==='fein'){const W=merk('wimpern',()=>{const L=[];for(let i=0;i<26;i++){const a=lerp(-1.05,1.05,i/25)+.04*(zufall(i)-.5),x=Math.sin(a),z=Math.cos(a),le=.017+.009*zufall(i,2);L.push(hornGeo([[x*.0441,.001,z*.0441],[x*(.0441+le*.5),-.001,z*(.0441+le*.5)],[x*(.0441+le),.008,z*(.0441+le)]],u=>.0012*(1-u*.8),()=>[.02,.015,.012],{seg:4,rund:4}))}return mergeGeometries(L)});l.add(M(W,hm))}return e});
    const dk=F(A.d),gk=F(A.g);const sm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),{fein:330,staerke:.5}),sq=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide});
    this.sw=schwanz({l:.74,n:9,r:u=>lerp(.0225,.0085,Math.pow(u,.55))*(.55+.45*ss(0,.10,u)),farbe:(u,k)=>{const h=.88+.2*zufall(k,Math.round(u*30));return misch(gk,dk,u*.8).map(v=>v*h)},quaste:{ab:.80,l:.21,n:lod==='fein'?420:90,breit:lod==='fein'?.0055:.012,bauch:.036,farbe:i=>A.blesse&&i%3?[.62,.55,.44]:dk},mat:sm,matQ:sq});this.dran('hi',this.sw,[0,1.135,-.795]);
    if(halm){const h=M(halmG(),merk('halmm',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})));const g=new T.Group();g.add(h);this.dran('k',g,kopfW(.425,-.060,.030));this.halm=g}
    if(gl){const B=bandG();this.haut(B.g,merk('band',()=>b.stoff('leder',{meter:.25,farbe:'#6b3f22'})));const g=glocke({rost:.25});g.scale.setScalar(1.05);this.dran('h2',g,[0,B.unten[1]-.012,B.unten[2]]);this.glock=g}
    this.stand()}
  // u 0…1: Körper zerfällt zu Staub
  aufloesen(u){this.uni.uWeg.value=u;this._rest??=(()=>{const L=[];this.traverse(o=>{if(o.isMesh&&!(o.material===this.mat||o.material.customProgramCacheKey?.().includes?.(String(MAL.length))))L.push(o)});return L})();this._rest.forEach(o=>o.visible=u<.42);this.traverse(o=>{if(o.isMesh&&o.material===this.mat)o.castShadow=u<.5});this.visible=u<.985;return this}
  // Pinselbahn auf der rechten Backe: P = Punkte [nach außen, hoch] um die Augenmitte, u 0..1 gemalter Anteil. Gibt die Spitze in Ruhekoordinaten zurück.
  bahn(P,u,b=.040){const W=260,H=200;if(!this._ma){const c=document.createElement('canvas');c.width=W*2;c.height=H*2;this._ma={c,g:c.getContext('2d'),t:new T.CanvasTexture(c)};this._ma.k=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0)),false,'centripetal')}const {g,t,k}=this._ma;g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W*2,H*2);g.setTransform(2000,0,0,-2000,W,H);g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=b;
    if(u>0){g.beginPath();const n=Math.max(1,Math.ceil(u*90));for(let i=0;i<=n;i++){const p=k.getPointAt(Math.min(1,u*i/n));i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(-.006,.006,.037,0,7);g.fill();g.globalCompositeOperation='source-over'}
    t.needsUpdate=true;this.uni.uMask.value=t;this.uni.uMa.value=1;const p=k.getPointAt(clamp(u)),x=p.x*.985-p.y*.173,y=p.x*.173+p.y*.985;return[-(.142+x),.955+y]}
  mal(l,r=l,gl=0,gr=gl){this.uni.uA.value.set(l,r,gl,gr);return this}
  blinzeln(t,s=0){const T0=3.1+s*.37,q=((t+s*1.7)%T0+T0)%T0;return 1-puls(q,.0,.26,.09)}
  // Hals: senk 0 (Ruhe) … 1 (grast), gier = seitlich gesamt in rad (+ = nach links/+x), roll; kopf = zusätzliches Nicken
  hals({senk=0,gier=0,kopf=0,roll=0,kau=0,mahl=0}={}){const k=this.k,g=gier;const q=(n,x,y,z=0)=>k[n].rotation.set(x,y,z,'YXZ');q('h1',senk*.98,g*.27);q('h2',senk*.56,g*.27);q('h3',senk*.30,g*.22,roll*.3);q('k',kopf-senk*.95,g*.24,roll*.7);k.kie.rotation.set(kau*.018,mahl*.13,mahl*.09,'YXZ');if(this.halm){this.halm.rotation.set(.06*kau,.10+.10*mahl,.10*mahl-.04*kau);}return this}
  // Kauen: seitliches Mahlen, Phase s
  kauen(s){const p=(s%1+1)%1;return{kau:.55*Math.max(0,Math.sin(p*2*PI))**1.2+.05,mahl:Math.cos(p*2*PI+.5)}}
  ohr(l=0,r=l,t=0,zuck=0){// 0 = waagerecht seitlich, + nach vorn/oben, - nach hinten/unten
    this.ohren.forEach((o,i)=>{const s=i?-1:1,e=(i?r:l)+zuck*(i?-1:1);const X=V(s*.95,.10+.35*e,.0+.45*e).normalize();const Zf=V(s*.15,-.25,1).normalize();const y=X,z=Zf.addScaledVector(y,-Zf.dot(y)).normalize(),x=y.clone().cross(z);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));const kq=new T.Quaternion().setFromAxisAngle(V(1,0,0),.42);o.quaternion.premultiply(kq)});return this}
  lid(w=1,boese=0){this.lider.forEach((l,i)=>{l.rotation.x=lerp(.90,-.46,clamp(w));l.rotation.z=(i?-1:1)*boese});return this}
  // Schwanz: seite = Ausschlag, Welle; heb = hebt nach hinten
  wedel(t,{a=.16,f=.75,heb=0,ph=0,schlag=0}={}){this.sw.stell((i,u)=>{const w=a*Math.sin(t*f*2*PI-u*1.9+ph)+schlag*Math.sin(Math.min(1,u*1.3)*1.6);return[i===0?w*.6:w*.42*(1-.2*u)*(i<3?1:.75),i===0?.62+heb*.6:i===1?-.40+heb*.1:i===2?-.17-heb*.3:-.006-heb*.16*(1-u)]});return this}
  haengGlocke(t,a=.12,f=1.1){if(!this.glock)return this;const g=this.glock,y=Math.atan2(...(q=>{const v=V(0,0,1).applyQuaternion(q);return[v.x,v.z]})(this.getWorldQuaternion(new T.Quaternion())));this.k.h2.updateWorldMatrix(true,false);const q=new T.Quaternion().setFromEuler(new T.Euler(a*.7*Math.sin(t*f*2*PI+.7),y,a*Math.sin(t*f*2*PI),'YXZ'));g.quaternion.copy(this.k.h2.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));g.kloeppel.rotation.set(a*1.6*Math.sin(t*f*2*PI-.9),0,a*2*Math.sin(t*f*2*PI-1.1));return this}
  // Füße: P={vl:{x,y,z,k},…} in Tierkoordinaten am Boden; boden(x,z) optional
  beine(P,{hub=0,neig=0,boden=null,kipp=0}={}){const k=this.k;k.r.position.set(this.ruhe.r.x+kipp,this.ruhe.r.y+hub,this.ruhe.r.z);k.r.rotation.set(neig,0,kipp*-.5);this.updateMatrixWorld(true);const sc=this.getWorldScale(V()).x;
    for(const n of ['l','r']){const s=n==='l'?1:-1;for(const v of [1,0]){const f=P[(v?'v':'h')+n],z0=v?.50:-.672;let y=f.y||0;const w=this.p(f.x,0,f.z);if(boden)y+=(boden(w.x,w.z)-w.y)/sc;const dz=f.z-z0,kp=f.k||0;// Fessel über dem Huf, bei Kippen über die Spitze
        const hy=.146,hz=v?-.050:-.050,X=.035;const c=Math.cos(kp),si=Math.sin(kp);const ry=hy*c-(hz-X)*si*0+0,rz=(hz-X)*c+hy*si+X;const ziel=this.p(f.x,y+hy*c+(X-hz)*si,f.z+(hz-X)*c+hy*si+X);
        if(v){k['sb_'+n].rotation.x=clamp(-dz*.55,-.3,.3);k['ul_'+n].rotation.x=clamp(-dz*.75+(y)*1.2,-.5,.6);k['sb_'+n].position.y=this.ruhe['sb_'+n].y;this.ik('ro_'+n,'kn_'+n,ziel,this.r(0,0,1),[0,0,1]);this.lage('fe_'+n,new T.Quaternion().setFromEuler(new T.Euler(kp,0,0)))}
        else{k['hu_'+n].rotation.x=clamp(-dz*.95-y*.8,-.55,.5);this.ik('ti_'+n,'mt_'+n,ziel,this.r(0,0,-1),[0,0,-1]);this.lage('hf_'+n,new T.Quaternion().setFromEuler(new T.Euler(kp,0,0)))}}}return this}
  stand(t=0,o={}){this.beine({vl:{x:.145,z:.50},vr:{x:-.145,z:.46},hl:{x:.145,z:-.672},hr:{x:-.145,z:-.70}},{hub:.004*Math.sin(t*1.7),...o});return this}
  // Gang: ph = Phase (1 = voller Schritt aller Beine), L = Weg je Zyklus in m
  gang(ph,{L=1.15,st=.64,...o}={}){const q=(d,v,s,hu)=>{const f=schritt(ph+d,L,{st,hub:hu});return{x:s*(v?.125:.115),z:(v?.47:-.69)+f.z,y:f.y,k:f.k}};this.beine({hl:q(0,0,1,.085),vl:q(.76,1,1,.10),hr:q(.5,0,-1,.085),vr:q(.26,1,-1,.10)},{hub:-.018+.010*Math.cos(ph*4*PI),kipp:.012*Math.sin(ph*2*PI),...o});return this}
  kopfpunkt(u,v,x=0){return this.punkt('k',kopfW(u,v,x))}
  // Punkt auf der bemalten Hinterbacke (Ruhelage auf die Haut projiziert)
  haut0(x,y){return merk('hp'+x+','+y,()=>treffe(sdRind,[x,y,-1.3],[0,0,1],.9))}
  backe(x,y){return this.punkt('hi',this.haut0(x,y))}
}
