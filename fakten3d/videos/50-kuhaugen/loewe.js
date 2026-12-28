// Löwe (Männchen). Blick +z, Meter, linke Seite = +x. Schulterhöhe rund 1,07 m. Kopf mit Brauen, Lidern, Ohren, Kiefer und Mundwinkeln.
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz} from 'sdf';
import {Tier,merk,F,misch,ss,puls,netze,gewichte,fell,fellShader,halme,schwanz,schritt,hornGeo,mergeGeometries} from './tier.js';
const PI=Math.PI;
// ---------- Kopf: Ursprung PO am Genick, u nach vorn, v nach oben
const PO=[1.115,.735],AX=[-.13,.9915],NO=[.9915,.13];
const kUV=(y,z)=>{const a=y-PO[0],b=z-PO[1];return[a*AX[0]+b*AX[1],a*NO[0]+b*NO[1]]};
export const kW=(u,v,x=0)=>[x,PO[0]+u*AX[0]+v*NO[0],PO[1]+u*AX[1]+v*NO[1]];
const E={x:.0555,u:.166,v:.047,r:.0225};// Auge
const EF=(()=>{const f=V(.34,.93,.12).normalize(),h=V(f.y,-f.x,0).normalize(),o=h.clone().cross(f).negate();if(o.z<0)o.negate();return{f,h,o}})();
const mundV=(u,a)=>-.060+.012*ss(.27,.31,u)*(1-ss(0,.02,a))-.009*ss(.25,.12,u)+.006*ss(.0,.03,a);
const roh=(a,u,v)=>{
  let d=ellipsoid(a,u,v,[0,.065,.015],[.100,.120,.088]);
  d=smin(d,ellipsoid(a,u,v,[.062,.115,-.018],[.056,.080,.055]),.05);              // Jochbogen, Backe
  d=smin(d,kapsel(a,u,v,[.010,.15,.052],[.013,.275,.024],.043,.034),.045);          // breiter Nasenrücken
  d=smin(d,ellipsoid(a,u,v,[.031,.268,-.024],[.040,.052,.040]),.024);              // Lefzenpolster
  d=smin(d,ellipsoid(a,u,v,[0,.205,-.030],[.050,.070,.050]),.035);                  // Oberkiefer füllt zwischen Backe und Lefze
  d=smin(d,ellipsoid(a,u,v,[0,.312,.018],[.031,.019,.021]),.014);                  // Nasenspiegel
  d=smin(d,kapsel(a,u,v,[.052,.07,-.075],[.018,.245,-.088],.034,.026),.035);        // Unterkiefer
  d=smin(d,ellipsoid(a,u,v,[0,.262,-.090],[.034,.040,.028]),.02);                  // Kinn
  d=smin(d,kapsel(a,u,v,[.036,.148,.080],[.080,.128,.070],.017,.014),.030);         // Brauenwulst
  d=smin(d,kugel(a,u,v,[E.x,E.u-.004,E.v],.0275),.020);
  return d};
function sdKopf(x,y,z){const a=Math.abs(x),[u,v]=kUV(y,z);let d=roh(a,u,v);
  // Nase: Löcher und Kerbe
  d=smax(d,-ellipsoid(a,u,v,[.0165,.328,.012],[.0075,.013,.0065]),.005);d=smax(d,-kapsel(a,u,v,[0,.334,.006],[0,.318,-.045],.0032),.005);
  // Lidspalte: Mandel, außen höher
  {const q=[a-E.x,u-E.u,v-E.v],w=q[0]*EF.f.x+q[1]*EF.f.y+q[2]*EF.f.z,h=q[0]*EF.h.x+q[1]*EF.h.y,o=q[0]*EF.o.x+q[1]*EF.o.y+q[2]*EF.o.z,c=.966,s=.259,hh=h*c+o*s,oo=-h*s+o*c;const m=Math.max(Math.hypot(hh,oo+.0135)-.0290,Math.hypot(hh,oo-.0165)-.0305);d=smax(d,-Math.max(m,.004-w),.003);
   // Tränenrinne
   d=smax(d,-kapsel(a,u,v,[.0335,.188,.030],[.0325,.212,.010],.003,.0015),.006)}
  // Maulspalte
  {const vm=mundV(u,a);d=smax(d,-Math.max(Math.abs(v-vm)-.0030,.135-u),.003)}
  return d}
const sdHals=(x,y,z)=>{const k=1.12;return kapsel(x*k,y,z,[0,.90,.34],[0,1.09,.72],.195,.128)/1.06};
const pfote=(a,y,z,cx,cz)=>{const x=a-cx,Z=z-cz;let d=ellipsoid(x,y,Z,[0,.040,-.020],[.050,.040,.060]);for(const [tx,tz] of [[-.036,.022],[-.013,.040],[.013,.040],[.036,.022]])d=smin(d,ellipsoid(x,y,Z,[tx,.026,tz],[.0165,.026,.034]),.007);return smax(d,-(y-.002),.006)};
export function sdBeinL(a,y,z,vorn){let d;if(vorn){const X=.125;d=kapsel(a,y,z,[.140,.55,.275],[X,.22,.335],.060,.041);d=smin(d,ellipsoid(a,y,z,[.142,.50,.30],[.052,.11,.058]),.04);d=smin(d,ellipsoid(a,y,z,[X,.205,.340],[.040,.045,.042]),.02);d=smin(d,kapsel(a,y,z,[X,.20,.340],[X,.07,.372],.036,.041),.02);d=smin(d,kugel(a,y,z,[X-.022,.155,.312],.013),.012);return smin(d,pfote(a,y,z,X,.405),.02)}
  const X=.118;d=kapsel(a,y,z,[.135,.54,-.36],[X,.275,-.655],.074,.034);d=smin(d,kapsel(a,y,z,[.125,.50,-.56],[X,.30,-.690],.036,.016),.05);d=smin(d,kugel(a,y,z,[X,.285,-.680],.030),.022);d=smin(d,kapsel(a,y,z,[X,.27,-.665],[X,.075,-.595],.031,.037),.02);return smin(d,pfote(a,y,z,X,-.550),.02)}
export function sdRumpfL(x,y,z){const a=Math.abs(x);
  let d=ellipsoid(a,y,z,[0,.735,.20],[.185,.265,.37]);d=smin(d,ellipsoid(a,y,z,[0,.765,-.22],[.150,.185,.38]),.12);
  d=smin(d,kapsel(a,y,z,[0,.915,.22],[0,.935,-.52],.085,.090),.10);
  d=smin(d,ellipsoid(a,y,z,[.060,.83,-.54],[.115,.175,.195]),.08);
  d=smin(d,kapsel(a,y,z,[.082,.985,.25],[.145,.74,.42],.055,.075),.07);
  d=smin(d,kapsel(a,y,z,[.145,.74,.42],[.142,.56,.28],.080,.062),.06);
  d=smin(d,ellipsoid(a,y,z,[.118,.715,-.51],[.085,.205,.165]),.06);d=smin(d,kugel(a,y,z,[.138,.565,-.36],.075),.07);
  d=smin(d,kapsel(a,y,z,[.10,.62,-.30],[.02,.60,-.05],.030,.03),.08);d+=.0025*Math.sin(z*50-y*6)*ss(.60,.72,y)*ss(.92,.82,y)*ss(-.25,-.12,z)*ss(.18,.08,z);
  return d}
export const sdLoewe=(x,y,z)=>{const a=Math.abs(x);let d=1e3;if(y>.40)d=sdRumpfL(x,y,z);if(y<.72)d=y>.40?smin(d,sdBeinL(a,y,z,z>-.05),.04):sdBeinL(a,y,z,z>-.05);if(z>.05&&y>.55){d=smin(d,sdHals(x,y,z),.08);if(z>.58)d=smin(d,sdKopf(x,y,z),.03)}return d};
// ---------- Skelett
const K={r:[null,[0,.85,0],[0,.85,.01],-1],hi:['r',[0,.88,-.14],[0,.88,-.62],.13],br:['r',[0,.84,-.14],[0,.82,.34],.17],
  h1:['br',[0,.93,.36],[0,1.02,.56],.13],h2:['h1',[0,1.02,.56],[0,1.09,.70],.12],k:['h2',[0,1.10,.72],kW(.24,-.01),.085],kie:['k',kW(.075,-.045),kW(.25,-.09),-1],
  bi:['k',kW(.150,.080),kW(.16,.08),-1],ba:['k',kW(.130,.074),kW(.14,.074),-1],mw:['k',kW(.17,-.06),kW(.18,-.06),-1]};
for(const [n,s] of [['l',1],['r',-1]])Object.assign(K,{['sb_'+n]:['br',[.082*s,.985,.25],[.145*s,.74,.42],.05,s],['ul_'+n]:['sb_'+n,[.145*s,.74,.42],[.140*s,.55,.275],.05,s],['ro_'+n]:['ul_'+n,[.140*s,.55,.275],[.125*s,.205,.340],.03,s],['pf_'+n]:['ro_'+n,[.125*s,.18,.343],[.125*s,.04,.42],.035,s],
  ['hu_'+n]:['hi',[.105*s,.86,-.50],[.138*s,.555,-.36],.08,s],['ti_'+n]:['hu_'+n,[.138*s,.555,-.36],[.118*s,.28,-.67],.045,s],['mt_'+n]:['ti_'+n,[.118*s,.28,-.67],[.118*s,.085,-.60],.025,s],['hp_'+n]:['mt_'+n,[.118*s,.075,-.598],[.118*s,.03,-.53],.035,s]});
const N=Object.keys(K),ni=n=>N.indexOf(n),nk=ni('k');
const extra=(x,y,z,q)=>{if(z<.70||y<.85)return;const [u,v]=kUV(y,z),a=Math.abs(x);if(u<.03)return;const nimm=(n,w)=>{if(w<=.003)return;for(const e of q)e[0]*=1-w;const g=q.reduce((A,e)=>A+e[0],0)||1e-9;q.push([w*g/(1-w+1e-6),ni(n)])};
  const vm=mundV(u,a);const ki=u>.133?lerp(.5,v<vm?1:0,ss(.133,.172,u)):v<.0?ss(vm+.035,vm-.03,v)*ss(.02,.115,u):0;
  if(ki>.003){let s=0;for(const e of q){s+=e[0];e[0]*=1-ki}q.push([s*ki,ni('kie')]);}
  if(ki<.5){const g=(du,dv,da,ru,rv,ra)=>Math.exp(-(du*du/ru/ru+dv*dv/rv/rv+da*da/ra/ra));nimm('bi',.9*g(u-.150,v-.082,a-.026,.028,.017,.024)*(a<.05?1:.8));nimm('ba',.9*g(u-.128,v-.073,a-.078,.030,.016,.024))}
  {const w=.75*Math.exp(-(((u-.150)/.030)**2+((v+.066)/.026)**2+((a-.058)/.03)**2));if(w>.01)nimm('mw',w*(ki<.5?1:.95))}
  return q};
// ---------- Farbe
const G0=F('#b98a50'),G1=F('#d8b57c'),G2=F('#8d6136'),WE=F('#f0e4cb'),SW=F('#17100c'),NA=F('#7d4a3f'),MA1=F('#9c6a34'),MA2=F('#593418'),MA3=F('#2c190e');
const maehneF=(x,y,z,i=0)=>{const [u,v]=kUV(y,z),q=ss(.10,-.18,u)*.36+ss(-.06,-.50,u)*.30+ss(1.02,.68,y)*.34+.22*rausch(x*9,y*9,z*9);let c=misch(MA1,MA2,clamp(q));c=misch(c,MA3,clamp((q-.60)*1.2));if(zufall(i,31)>.88)c=misch(c,G1,.30*ss(-.45,-.12,u));return c};
// wo wächst Mähne: 0..1
const maehne=(x,y,z)=>{const [u,v]=kUV(y,z),a=Math.abs(x);const rand=.050+.024*ss(.07,.0,v)+.072*ss(-.045,-.095,v);if(z<.05||y<.56)return 0;const yu=lerp(.55,.74,ss(.02,.15,a));let m=ss(.02,.16,z+.10*ss(.8,1.0,y))*ss(yu,yu+.12,y);if(z>.66)m*=ss(rand+.018,rand-.012,u);if(y<.80)m*=ss(.175,.13,a)*ss(.20,.34,z);return m};
// Masse unter den Haaren: Hals und Brust, liegt am Körper an, unten Mitte spitz zulaufend. Strähnen als Rippen.
const dicke=(x,y,z)=>{const a=Math.abs(x),yu=lerp(.55,.74,ss(.02,.15,a));return ss(.02,.24,z+.12*ss(.8,1.0,y))*ss(yu,yu+.20,y)*ss(.75,.60,z)*lerp(.052,.082,ss(.72,.98,y))};
const sdMasse=(x,y,z)=>{const k=dicke(x,y,z);let d=smin(sdRumpfL(x,y,z),sdHals(x,y,z),.10)-k+.005+.012*ss(.03,.0,k);if(k>.004&&Math.abs(d)<.06){const w=Math.atan2(x,z+.10),s=y+.55*z,v=ss(.0,.05,k);d+=v*(.016*rausch(w*7+2.2*rausch(x*4,s*5,1),s*5,3)+.007*rausch(w*19,s*9,7))}return d};
const farbe=(x,y,z,nx=0,ny=0,nz=0)=>{const a=Math.abs(x),n=rausch(x*5,y*5,z*5),n2=rausch(x*18,y*18,z*18);let c=misch(G0,G1,clamp(.30+.4*n+.55*ss(.70,.52,y)));c=misch(c,G2,clamp(.55*ss(.88,1.02,y)*(z<.6?1:0)+.18*n2));c=misch(c,WE,.55*ss(.18,.10,a)*ss(.66,.56,y)*ss(-.45,-.3,z)*ss(.4,.2,z));
  const m=maehne(x,y,z);if(m>0)c=misch(c,maehneF(x,y,z),m*.95);
  if(z>.76&&y>.88){const [u,v]=kUV(y,z);if(u>.02){const g=(du,dv,da,r)=>Math.exp(-(du*du+dv*dv+da*da)/r/r);
    c=misch(c,G2,.35*g(u-.10,v-.10,a,.06));c=misch(c,G2,.30*ss(.17,.24,u)*ss(.02,.045,v)*ss(.035,.02,a));
    c=misch(c,WE,.85*g(u-.185,v-.012,a-.066,.026));c=misch(c,WE,.6*g(u-.155,v-.086,a-.052,.018));                 // hell unter und über dem Auge
    c=misch(c,WE,.92*ss(.225,.262,u+.015*n2)*ss(.018,-.006,v));c=misch(c,WE,.90*ss(.16,.21,u)*ss(-.066,-.078,v));
    // Schnurrhaarreihen
    if(a>.028&&u>.225&&v>-.055&&v<.004){const r=Math.abs(((v+.055)/.0135)%1-.5)*.0135,q=Math.abs(((u-.225+Math.floor((v+.055)/.0135)*.005)/.0125)%1-.5)*.0125;c=misch(c,SW,.75*ss(.0030,.0014,Math.hypot(r,q)))}
    // Auge: dunkler Lidrand und Tränenstrich
    const q=[a-E.x,u-E.u,v-E.v],h=q[0]*EF.h.x+q[1]*EF.h.y,o=q[0]*EF.o.x+q[1]*EF.o.y+q[2]*EF.o.z,w=q[0]*EF.f.x+q[1]*EF.f.y+q[2]*EF.f.z,hh=h*.966+o*.259,oo=-h*.259+o*.966,me=Math.max(Math.hypot(hh,oo+.0135)-.0290,Math.hypot(hh,oo-.0165)-.0305);if(w>-.02)c=misch(c,SW,ss(.0062,.0026,me)*.95);
    const tr=kapsel(a,u,v,[.0335,.186,.030],[.031,.214,.006],.0042,.002);c=misch(c,SW,.9*ss(.004,.0,tr));
    // Nase
    const na=Math.max(ellipsoid(a,u,v,[0,.322,.016],[.029,.020,.020]),v-.034);if(u>.300&&v>-.012+a*.62)c=misch(c,NA,ss(.004,-.001,na));c=misch(c,SW,.85*ss(.0095,.006,Math.hypot(a-.0165,(v-.012)*1.1))*(u>.31?1:0));if(a<.0035&&u>.30&&v<.006&&v>-.05)c=misch(c,SW,.8);
    // Lefzenrand und Mundhöhle
    const vm=mundV(u,a);if(u>.128){const inn=roh(a,u,v);c=misch(c,F('#1c1110'),.92*ss(.0062,.0030,Math.abs(v-vm))*(inn>-.005?1:0));if(inn<-.005&&Math.abs(v-vm)<.007)c=v>vm?F('#8a4742'):F('#6e322f')}}}
  if(y<.022&&ny<-.5)c=misch(c,SW,.7);
  return c};
const strich=(x,y,z)=>{const s=Math.sign(x);let d=[0,-.35,-.94];const m=(q,g)=>{d=misch(d,q,g)};m([0,-1,-.1],ss(.62,.48,y));if(z>.70&&y>.88){const [u,v]=kUV(y,z),a=Math.abs(x);m([s*(.25+.5*ss(.0,.08,a)),-AX[0]*.8+(v>.03?.35:-.55),-AX[1]*.8],ss(.0,.05,u))}return d};
// ---------- Auge
const augTex=()=>merk('loewaug',()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#d9c7a4';g.fillRect(0,0,1024,512);g.translate(512,256);const R=112;let q=g.createRadialGradient(0,0,10,0,0,R);q.addColorStop(0,'#8a4d10');q.addColorStop(.42,'#d08a1f');q.addColorStop(.75,'#e9b43f');q.addColorStop(.92,'#8a5212');q.addColorStop(1,'#150b05');g.fillStyle=q;g.beginPath();g.arc(0,0,R,0,7);g.fill();for(let i=0;i<220;i++){const a=zufall(i)*6.283,r0=R*(.34+.1*zufall(i,2)),r1=R*(.6+.32*zufall(i,3));g.strokeStyle=zufall(i,4)>.5?'rgba(255,225,140,.30)':'rgba(90,45,8,.30)';g.lineWidth=1.3;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);g.stroke()}g.lineWidth=11;g.strokeStyle='#150b05';g.beginPath();g.arc(0,0,R,0,7);g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
const FEIN=[{box:[[-.30,.36,-.90],[.30,1.16,.62]],s:.0125,aus:[1,2]},{box:[[-.22,-.01,.18],[.22,.52,.56]],s:.0068},{box:[[-.24,-.01,-.80],[.24,.52,-.30]],s:.0075},{box:[[-.19,.88,.615],[.19,1.28,1.10]],s:.0034}];
const GROB=[{box:[[-.30,.36,-.90],[.30,1.16,.62]],s:.02,aus:[1,2]},{box:[[-.22,-.01,.18],[.22,.52,.56]],s:.012},{box:[[-.24,-.01,-.80],[.24,.52,-.30]],s:.012},{box:[[-.19,.88,.60],[.19,1.28,1.10]],s:.0062}];
const koerper=lod=>merk('loewe'+lod,()=>{const t=lod==='fein'?FEIN:GROB;const g=netze(sdLoewe,t.map((q,i)=>i===0?{...q,nur:(x,y,z,s)=>z<.615||y<.88}:q));return g.map(q=>{gewichte(q,K,N,.06,extra);const p=q.attributes.position,x=q.index.array,I=[],nk=ni('kie'),si=q.attributes.skinIndex.array,sw=q.attributes.skinWeight.array,w=i=>{for(let j=0;j<4;j++)if(si[i*4+j]===nk)return sw[i*4+j];return 0};for(let k=0;k<x.length;k+=3){const a=x[k],b=x[k+1],c=x[k+2];if(p.getZ(a)>.8){const W=[w(a),w(b),w(c)];if(Math.max(...W)>.95&&Math.min(...W)<.05&&kUV(p.getY(a),p.getZ(a))[0]>.136)continue}I.push(a,b,c)}q.setIndex(I);return fell(q,sdLoewe,farbe,strich)})});
const haare=()=>merk('loewenfell',()=>{const G=koerper('fein'),L=[];
  L.push(halme(G[3],{n:34000,l:(x,y,z)=>{const [u,v]=kUV(y,z),a=Math.abs(x);if(maehne(x,y,z)>.6)return 0;const q=[a-E.x,u-E.u,v-E.v];if(Math.hypot(...q)<.030)return 0;if(Math.abs(v-mundV(u,a))<.007&&u>.13)return 0;if(u>.296&&v>-.012+a*.6)return 0;if(v<-.078&&u>.16)return .018;return u>.2?.006:.0095},breit:.0016,kamm:strich,steh:.32,wirr:.35,krumm:.4,farbe,wurzel:.85,spitze:1.12}));
  L.push(halme(G[0],{n:42000,l:(x,y,z)=>maehne(x,y,z)>.7?0:.015,breit:.0026,kamm:strich,steh:.28,wirr:.35,krumm:.45,farbe,wurzel:.85,spitze:1.12}));
  L.push(halme(G[1],{n:9000,l:(x,y,z)=>y<.04?0:.011,breit:.0022,kamm:strich,steh:.28,wirr:.3,krumm:.4,farbe,wurzel:.85}));return L});
const masseG=lod=>merk('maehnenmasse'+lod,()=>{const g=netz(sdMasse,[[-.34,.52,-.16],[.34,1.32,.80]],lod==='fein'?.011:.02);{const p=g.attributes.position,x=g.index.array,I=[],k=i=>dicke(p.getX(i),p.getY(i),p.getZ(i));for(let i=0;i<x.length;i+=3)if(Math.max(k(x[i]),k(x[i+1]),k(x[i+2]))>.006)I.push(x[i],x[i+1],x[i+2]);g.setIndex(I)}gewichte(g,K,N,.11,extra);return fell(g,sdMasse,(x,y,z)=>maehneF(x,y,z,1),(x,y,z)=>[Math.sign(x)*.25,-.62,-.72],1)});
const maehneG=lod=>merk('maehne'+lod,()=>{const G=koerper(lod),f=lod==='fein'?1:.42;const kamm=(x,y,z)=>{const [u,v]=kUV(y,z),a=Math.abs(x),s=x/(a+.02),am=Math.atan2(a,y-1.06);// rund um den Kopf nach außen, dann nach hinten unten
      const vorn=ss(.62,.72,z);const o=[Math.sin(am)*(x<0?-1:1),Math.cos(am),0];const auss=[o[0],o[1]*.9-.25,-.55],hint=[s*.25,-.62,-.72];return misch(hint,auss,vorn)};
  const lang=(x,y,z)=>{const m=maehne(x,y,z);if(m<.12)return 0;const [u,v]=kUV(y,z);let l=lerp(.125,.21,ss(.07,-.07,u));l=lerp(l,.25,ss(1.0,.80,y));l*=1-.22*ss(.05,.10,v)*(z>.6?1:0);return l*(.55+.45*m)};
  const M=masseG(lod);const kurz=(x,y,z)=>{const k=dicke(x,y,z);return k<.006?0:lerp(.045,.105,ss(.006,.06,k))};
  const o={l:lang,breit:lod==='fein'?.0062:.013,kamm,steh:(x,y,z)=>lerp(.50,1.15,ss(.62,.74,z)*ss(.86,.94,y)),wirr:.60,krumm:.30,fall:.30,farbe:(x,y,z,a,b,c,i)=>maehneF(x,y,z,i),wurzel:.50,spitze:1.28,form:[[0,.8],[.35,1],[.72,.55]],lang:true,flach:false};
  return[halme(M,{...o,l:kurz,steh:.16,wirr:.34,krumm:.16,fall:.10,breit:lod==='fein'?.0050:.011,wurzel:.74,spitze:1.14,n:Math.round(30000*f),dichte:(x,y,z)=>dicke(x,y,z)>.006?1:0}),halme(G[3],{...o,n:Math.round(21000*f),dichte:(x,y,z)=>maehne(x,y,z)>.1?1:0})]});
const ohrG=()=>merk('loewohr',()=>{// Blatt nach +y, Öffnung +z
  const f=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,.032,0],[.042,.048,.020]);d=smax(d,-ellipsoid(x,y,z,[0,.036,.018],[.031,.036,.018]),.005);return smin(d,ellipsoid(x,y,z,[0,-.012,0],[.034,.02,.018]),.015)};
  const g=netz(f,[[-.06,-.045,-.035],[.06,.095,.035]],.0036);const fa=(x,y,z,nx,ny,nz)=>{const vo=nz>.15&&Math.hypot(x,y-.036)<.034;let c=misch(G0,SW,vo?0:ss(-.002,-.010,z)*ss(.005,.03,y)*.9);if(vo)c=misch(F('#c99a78'),WE,.35);return c};fell(g,f,fa,()=>[0,1,0]);
  return[g,halme(g,{n:2600,l:(x,y,z,nx,ny,nz)=>nz>.15&&Math.abs(x)<.034?.030:.012,breit:.0020,kamm:(x,y,z)=>[-x*8,1,.3],steh:.5,wirr:.6,krumm:.3,farbe:(x,y,z,nx,ny,nz)=>nz>.15&&Math.abs(x)<.034?misch(G1,WE,.6):fa(x,y,z,nx,ny,nz),wurzel:.75})]});
export class Loewe extends Tier{
  constructor(b,{lod='fein',haar=true}={}){super(K);this.uni={uSchw:{value:V()},uZeit:b._uhr||{value:0}};const M=(g,m)=>new T.Mesh(g,m);
    const mat=fellShader(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.68,sheen:.18,sheenRoughness:.5,sheenColor:new T.Color('#e8c48c')}),{fein:lod==='fein'?340:240,staerke:.62});koerper(lod).forEach(g=>this.haut(g,mat));
    const hm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),{strich:false});if(haar)haare().forEach(g=>this.haut(g,hm,false));
    const mm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.6,side:T.DoubleSide}),{strich:false,schwung:true,uni:this.uni});maehneG(lod).forEach(g=>this.haut(g,mm));this.haut(masseG(lod),fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.6}),{fein:170,staerke:.85}));
    // Augen
    const basis=s=>new T.Matrix4().makeBasis(V(EF.h.x,EF.h.y*AX[0],EF.h.y*AX[1]).multiplyScalar(1),V(EF.o.x,EF.o.y*AX[0]+EF.o.z*NO[0],EF.o.y*AX[1]+EF.o.z*NO[1]),V(EF.f.x,EF.f.y*AX[0]+EF.f.z*NO[0],EF.f.y*AX[1]+EF.f.z*NO[1]));
    this.lider=[];this.unten=[];this.pup=[];this.augen=[1,-1].map(s=>{const g=new T.Group();const f=V(EF.f.x*s,EF.f.y*AX[0]+EF.f.z*NO[0],EF.f.y*AX[1]+EF.f.z*NO[1]).normalize(),up=V(s*.12,1,0),x=up.clone().cross(f).normalize(),y=f.clone().cross(x);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f));
      const e=new T.Group(),k=M(new T.SphereGeometry(E.r,44,32),new T.MeshPhysicalMaterial({map:augTex(),roughness:.05,clearcoat:1,clearcoatRoughness:.02,emissive:'#b87414',emissiveIntensity:.06}));k.rotation.y=-PI/2;k.castShadow=false;e.add(k);const p=M(new T.CircleGeometry(.0052,28),new T.MeshBasicMaterial({color:'#050302'}));// Pupille als gewölbte Kappe
      const pg=new T.SphereGeometry(E.r*1.004,24,8,0,7,0,.24);pg.rotateX(PI/2);const pu=M(pg,new T.MeshPhysicalMaterial({color:'#040302',roughness:.05,clearcoat:1}));pu.castShadow=false;e.add(pu);this.pup.push(pu);g.add(e);
      const lm=merk('loewlid',()=>new T.MeshStandardMaterial({color:'#8d6338',roughness:.7})),lr=merk('loewlidr',()=>new T.MeshStandardMaterial({color:'#1a110c',roughness:.4}));
      const kap=()=>{const l=new T.Group(),a=M(new T.SphereGeometry(E.r*1.055,28,14,0,7,0,PI/2),lm),r=M(new T.TorusGeometry(E.r*1.05,.0014,8,40),lr);r.rotation.x=PI/2;a.castShadow=r.castShadow=false;l.add(a,r);return l};const o=kap(),u=kap();u.children[0].material=merk('loewlidu',()=>new T.MeshStandardMaterial({color:'#cdb48a',roughness:.7}));const ug=new T.Group();ug.rotation.z=PI;ug.add(u);g.add(o,ug);this.lider.push(o);this.unten.push(u);this.dran('k',g,kW(E.u,E.v,s*E.x));return e});
    // Ohren
    const om=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),{fein:330,staerke:.5});this.ohren=[1,-1].map(s=>{const g=new T.Group();const [a,h]=ohrG();g.add(M(a,om),M(h,hm));g.scale.set(1.0,.88,1);this.dran('k',g,kW(.034,.080,s*.084));return g});
    // Zähne, Zunge, Schnurrhaare
    const za=merk('zahn',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.4}));const zf=()=>[.86,.80,.66];this.innen=[];const dran=this.dran.bind(this),di=(n,o,p)=>{this.innen.push(o);return dran(n,o,p)};const zahn=(l,r)=>hornGeo([[0,0,0],[0,-l*.5,.002],[0,-l,-.004]],u=>r*Math.pow(1-u,.6)+.0004,zf,{seg:14,rund:10});
    for(const s of [1,-1]){di('k',M(merk('zo',()=>zahn(.030,.0062)),za),kW(.278,-.050,s*.026));const u=M(merk('zu',()=>zahn(.024,.0055)),za);u.rotation.set(PI,0,0);di('kie',u,kW(.284,-.070,s*.018))}
    for(let i=0;i<6;i++){const x=(i-2.5)*.0058;di('k',M(merk('zs',()=>zahn(.0075,.0028)),za),kW(.294,-.052,x));const u=M(merk('zs2',()=>zahn(.0065,.0026)),za);u.rotation.x=PI;di('kie',u,kW(.290,-.068,x*.85))}
    {const g=merk('zunge',()=>{const q=new T.SphereGeometry(1,28,18).scale(.030,.011,.074),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-.004*Math.exp(-((x/.007)**2))+.006*(z/.07)**2)}q.computeVertexNormals();return q});const zu=new T.Group(),m=M(g,new T.MeshPhysicalMaterial({color:'#b8595a',roughness:.42,clearcoat:.4}));m.position.z=.055;zu.add(m);di('kie',zu,kW(.165,-.077,0));this.zunge=zu;const ra=M(new T.SphereGeometry(1,24,16).scale(.050,.040,.075),new T.MeshStandardMaterial({color:'#4a1c1c',roughness:.6,side:T.DoubleSide}));ra.castShadow=false;di('k',ra,kW(.170,-.046,0));ra.rotation.x=.13}
    {const L=[];for(const s of [1,-1])for(let i=0;i<13;i++){const r=i%4,c=Math.floor(i/4),l=.12+.09*zufall(i,s+5),st=kW(.246+c*.018,-.044+r*.0135,s*(.066-c*.008)),ho=(r-1.5)*.16+.12*(zufall(i,3)-.5);L.push(hornGeo([st,[st[0]+s*l*.5,st[1]+l*.5*ho+.004,st[2]-l*.06],[st[0]+s*l*.92,st[1]+l*ho-.02,st[2]-l*.34]].map(p=>[p[0],p[1]-K.k[1][1],p[2]-K.k[1][2]]),u=>.00078*(1-u*.85),()=>[.85,.82,.76],{seg:10,rund:4}))}const w=M(mergeGeometries(L),za);w.castShadow=false;this.k.k.add(w)}
    const sm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.7}),{fein:300,staerke:.5}),sq=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide});this.sw=schwanz({l:.86,n:10,r:u=>lerp(.030,.013,Math.pow(u,.5))*(.7+.3*ss(0,.08,u)),farbe:()=>G0,quaste:{ab:.88,l:.13,n:360,breit:.006,bauch:.034,farbe:i=>zufall(i,9)>.3?MA3:MA2},mat:sm,matQ:sq});this.dran('hi',this.sw,[0,.915,-.705]);
    this.stand().mimik()}
  // Beine. P wie beim Rind; mt = Neigung des Mittelfußes nach vorn unten (0 = wie Ruhe, 1.0 = flach am Boden)
  beine(P,{hub=0,neig=0,roll=0,quer=0,z=0,mt=0,blatt=[0,0],boden=null}={}){const k=this.k;k.r.position.set(quer,this.ruhe.r.y+hub,z);k.r.rotation.set(neig,0,roll);this.updateMatrixWorld(true);const sc=this.getWorldScale(V()).x;
    for(const n of ['l','r']){const s=n==='l'?1:-1;for(const v of [1,0]){const f=P[(v?'v':'h')+n],kp=f.k||0;let y=f.y||0;const w=this.p(f.x,0,f.z);if(boden)y+=(boden(w.x,w.z)-w.y)/sc;const c=Math.cos(kp),si=Math.sin(kp);
      if(v){const hy=.165,hz=-.078,X=.03,ziel=this.p(f.x,y+hy*c+(X-hz)*si,f.z+(hz-X)*c+hy*si+X);const dz=f.z-.42;k['sb_'+n].rotation.x=clamp(-dz*.6,-.35,.35)+neig*-.2;k['sb_'+n].position.y=this.ruhe['sb_'+n].y+blatt[s>0?0:1];k['sb_'+n].position.x=this.ruhe['sb_'+n].x*(1-1.2*blatt[s>0?0:1]);this.ik('ul_'+n,'ro_'+n,ziel,this.r(0,.15,-1),[0,0,-1]);this.lage('pf_'+n,new T.Quaternion().setFromEuler(new T.Euler(kp,0,0)))}
      else{const m=(f.mt??mt),hy=.205,hz=-.072;const pz=.0,ang=m+kp*.8;// Ferse über der Pfote: Ruhevektor (y .205,z -.072) dreht nach hinten unten
        const c2=Math.cos(ang),s2=Math.sin(ang);const fy=y+.075*c+.068*si,fz=f.z-.068*c+.075*si+.0;const ziel=this.p(f.x,fy+hy*c2+hz*-s2*-1*-1,fz+hz*c2-hy*s2);
        this.ik('hu_'+n,'ti_'+n,ziel,this.r(s*.18,.1,1),[0,0,1]);this.lage('mt_'+n,new T.Quaternion().setFromEuler(new T.Euler(-ang,0,0)));this.lage('hp_'+n,new T.Quaternion().setFromEuler(new T.Euler(kp,0,0)))}}}return this}
  stand(t=0,o={}){return this.beine({vl:{x:.125,z:.42},vr:{x:-.125,z:.38},hl:{x:.118,z:-.53},hr:{x:-.118,z:-.58}},{hub:-.015+.003*Math.sin(t*1.8),...o})}
  // Pirsch: tief geduckt, tief = 0..1, ph Phase, L Weg je Zyklus
  pirsch(ph,{L=.62,st=.72,tief=1,hub=0,...o}={}){const q=(d,v,s)=>{const f=schritt(ph+d,L,{st,hub:v?.13:.09});return{x:s*(v?.115:.12),z:(v?.42:-.50)+f.z,y:f.y,k:f.k}};const vl=q(.76,1,1),vr=q(.26,1,-1),hl=q(0,0,1),hr=q(.5,0,-1);const bl=a=>.055*tief*ss(-.15,.22,a.z-.42)*(a.y>.01?.35:1)+.02*tief;return this.beine({vl,vr,hl,hr},{hub:-.26*tief+.010*Math.cos(ph*4*PI)+hub,neig:.06*tief,mt:.35*tief,blatt:[bl(vl),bl(vr)],quer:.012*Math.sin(ph*2*PI),...o})}
  geh(ph,{L=1.05,st=.64,...o}={}){const q=(d,v,s)=>{const f=schritt(ph+d,L,{st,hub:v?.11:.09});return{x:s*(v?.105:.10),z:(v?.40:-.55)+f.z,y:f.y,k:f.k}};return this.beine({hl:q(0,0,1),vl:q(.76,1,1),hr:q(.5,0,-1),vr:q(.26,1,-1)},{hub:-.03+.012*Math.cos(ph*4*PI),quer:.012*Math.sin(ph*2*PI),...o})}
  // Sitzen: u 0 = geduckt/stehend … 1 = sitzt aufrecht
  sitz(u=1,{duck=0,atem=0,vz=.18,boden=null}={}){return this.beine({vl:{x:.11,z:lerp(.42,vz,u)},vr:{x:-.11,z:lerp(.40,vz-.02,u)},hl:{x:lerp(.118,.185,u),z:lerp(-.53,-.26,u)},hr:{x:lerp(-.118,-.185,u),z:lerp(-.56,-.28,u)}},{hub:lerp(-.26*duck,-.105,u)+atem,neig:-.72*u,z:lerp(0,.0,u),mt:lerp(.3*duck,1.15,u),boden})}
  hals({senk=0,gier=0,nick=0,roll=0}={}){const q=(n,x,y,z=0)=>this.k[n].rotation.set(x,y,z,'YXZ');q('h1',senk*.55,gier*.30);q('h2',senk*.45,gier*.30,roll*.3);q('k',nick-senk*.8,gier*.40,roll*.7);return this}
  // Gesicht. lid 0 zu…1 normal…1.5 aufgerissen, unt 0..1, bi/ba Brauen innen/außen in cm, ohr -1 (angelegt)…0…1 (nach vorn), kiefer 0..1, mw Mundwinkel cm [zurück, hoch], blick [rechts-links, hoch] in rad
  mimik({lid=.85,lidl=lid,lidr=lid,unt=.1,bi=0,ba=0,ohr=0,ohrl=ohr,ohrr=ohr,kiefer=0,mw=[0,0],blick=[0,0],pup=1,zunge=0,t=0}={}){const k=this.k,R=this.ruhe;[lidl,lidr].forEach((w,i)=>{this.lider[i].rotation.x=w<1?lerp(.55,-.48,w):lerp(-.48,-1.05,clamp((w-1)*2));this.unten[i].rotation.x=lerp(-1.02,-.1,unt)});
    k.bi.position.set(R.bi.x,R.bi.y+bi*.01,R.bi.z+bi*.002);k.ba.position.set(R.ba.x,R.ba.y+ba*.01,R.ba.z);k.mw.position.set(0,R.mw.y+mw[1]*.01,R.mw.z-mw[0]*.01);k.kie.rotation.x=kiefer*.80;this.innen.forEach(o=>o.visible=kiefer>.10);this.zunge.rotation.x=-.10*kiefer-zunge*.3;
    this.augen.forEach((e,i)=>{const s=i?-1:1;e.rotation.set(-blick[1],blick[0]-s*.25,0,'YXZ')});this.pup.forEach(p=>p.scale.set(pup,pup,1/Math.max(1,pup*.0+1)));
    this.ohren.forEach((o,i)=>{const s=i?-1:1,w=i?ohrr:ohrl;const y=V(s*(.62+.45*Math.max(0,-w)),.80-.55*Math.max(0,-w),-.10-.65*Math.max(0,-w)).normalize(),z0=V(s*(.45+.55*Math.max(0,-w)-.35*Math.max(0,w)),0-.1*Math.max(0,-w),.9-.6*Math.max(0,-w)),z=z0.addScaledVector(y,-z0.dot(y)).normalize(),x=y.clone().cross(z);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))});return this}
  schwung(x=0,y=0,z=0){this.uni.uSchw.value.set(x,y,z);return this}
  wedel(t,{a=.22,f=.45,heb=0,ph=0}={}){this.sw.stell((i,u)=>[(i===0?.5:.40)*a*Math.sin(t*f*2*PI-u*2.1+ph),i===0?.60+heb:i===1?-.10:i<4?-.14:i<7?.0+heb*.05:.16+heb*.1]);return this}
  blinzel(t,s=0){const T0=3.7+s*.4,q=((t+s*1.3)%T0+T0)%T0;return 1-puls(q,.0,.24,.08)}
}
