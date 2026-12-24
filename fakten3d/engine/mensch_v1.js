// Eigene Figuren: Körper, Kleidung, Hände und Kopf aus Formeln, mit Skelett, IK und Mimik.
import * as T from 'three';
import {smin,smax,kugel,ellipsoid,kapsel,quader,rausch,netz,faerben} from './sdf.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),S45=Math.SQRT1_2;
const J={huefte:[0,.95,0],bauch:[0,1.08,0],brust:[0,1.24,0],hals:[0,1.47,-.012],kopf:[0,1.60,.004]};
const seite=(s)=>{const sch=[.166*s,1.392,-.005],d=[S45*s,-S45,0],E=(a,l)=>a.map((v,i)=>v+d[i]*l),ell=E(sch,.27),han=E(ell,.245);
  return{sch,ell,han,d,ob:[.092*s,.92,0],kn:[.1*s,.495,.012],fu:[.102*s,.085,-.012],ze:[.108*s,.028,.13]}};
const L=seite(1),R=seite(-1);
const KNOCHEN={huefte:[null,J.huefte,J.bauch],bauch:['huefte',J.bauch,J.brust],brust:['bauch',J.brust,J.hals],hals:['brust',J.hals,J.kopf],kopf:['hals',J.kopf,[0,1.75,0]]};
for(const [n,q] of [['l',L],['r',R]]){KNOCHEN['oa_'+n]=['brust',q.sch,q.ell];KNOCHEN['ua_'+n]=['oa_'+n,q.ell,q.han];KNOCHEN['ha_'+n]=['ua_'+n,q.han,q.han.map((v,i)=>v+q.d[i]*.09)];KNOCHEN['os_'+n]=['huefte',q.ob,q.kn];KNOCHEN['us_'+n]=['os_'+n,q.kn,q.fu];KNOCHEN['fu_'+n]=['us_'+n,q.fu,q.ze]}
// Finger im Hand-Raum: f=Richtung Finger, n=Handfläche (zum Körper), z=Daumenseite
const FING=[['zei',.031,.094,.042,.028,.022,.0092],['mit',.0105,.099,.046,.031,.023,.0095],['rin',-.0105,.095,.043,.029,.022,.0091],['kle',-.031,.087,.034,.022,.019,.0081]];
for(const [n,q,s] of [['l',L,1],['r',R,-1]]){const f=q.d,pn=[-S45*s,-S45,0],P=(a,b,c)=>q.han.map((v,i)=>v+f[i]*a+pn[i]*b+(i===2?c:0));q.P=P;
  for(const [fn,z,a,l1,l2,l3] of FING){KNOCHEN[fn+'1_'+n]=['ha_'+n,P(a,0,z),P(a+l1,.002,z*1.08)];KNOCHEN[fn+'2_'+n]=[fn+'1_'+n,P(a+l1,.002,z*1.08),P(a+l1+l2,.005,z*1.1)];KNOCHEN[fn+'3_'+n]=[fn+'2_'+n,P(a+l1+l2,.005,z*1.1),P(a+l1+l2+l3,.009,z*1.1)]}
  KNOCHEN['dau1_'+n]=['ha_'+n,P(.024,.008,.026),P(.058,.02,.052)];KNOCHEN['dau2_'+n]=['dau1_'+n,P(.058,.02,.052),P(.088,.026,.066)];KNOCHEN['dau3_'+n]=['dau2_'+n,P(.088,.026,.066),P(.112,.029,.074)]}
const NAMEN=Object.keys(KNOCHEN);
const HAND=n=>NAMEN.filter(k=>k.endsWith('_'+n)&&/^(ha|zei|mit|rin|kle|dau|ua)/.test(k)),RUMPF=['huefte','bauch','brust','hals','oa_l','oa_r','ua_l','ua_r','os_l','os_r','us_l','us_r','fu_l','fu_r'];
function gewichte(g,liste,bl){const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let e=liste.map(k=>{const [,a,b]=KNOCHEN[k];let d=kapsel(x,y,z,a,b,0);if(k==='huefte')d=Math.max(0,d-.09);if(k==='bauch'||k==='brust')d=Math.max(0,d-.1);if(/^os/.test(k)&&x*a[0]<0)d+=.08;return[d,NAMEN.indexOf(k)]});
    const m=Math.min(...e.map(v=>v[0]));e=e.map(([d,n])=>[Math.max(0,1-(d-m)/bl)**2,n]).sort((a,b)=>b[0]-a[0]).slice(0,4);const s=e.reduce((a,v)=>a+v[0],0);e.forEach(([w,n],q)=>{si[i*4+q]=n;sw[i*4+q]=w/s})}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
const cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
// ---- Körperformeln
function rumpf(o){const w=o.w,b=o.bauch,br=o.breit;return(x,y,z)=>{const ax=Math.abs(x);
  let d=ellipsoid(x,y,z,[0,1.29,-.008],[.158*br,.175,.102+(w?0:.006)]);d=smin(d,ellipsoid(x,y,z,[0,1.1,.004+b*.03],[.128*br+b*.05,.16,.092+b*.07]),.1);d=smin(d,ellipsoid(x,y,z,[0,.95,-.008],[.148+(w?.012:0)+b*.03,.115,.108+b*.03]),.09);
  if(w)d=smin(d,kugel(ax,y,z,[.066,1.275,.075],.05),.05);else d=smin(d,ellipsoid(ax,y,z,[.07,1.33,.07],[.075,.05,.035]),.05);
  d=smin(d,kapsel(ax,y,z,[.03,1.43,-.012],[.158*br,1.388,-.006],.046,.05),.05);return smin(d,kapsel(x,y,z,[0,1.4,-.015],[0,1.53,-.004],.062,.053),.045)}}
const arm=(x,y,z,k=1)=>{const a=Math.abs(x);return smin(kapsel(a,y,z,L.sch,L.ell,.054*k,.041*k),smin(kapsel(a,y,z,L.ell,[L.ell[0]+.06,L.ell[1]-.06,0],.041*k,.043*k),kapsel(a,y,z,[L.ell[0]+.05,L.ell[1]-.05,0],L.han,.042*k,.029*k),.03),.02)};
const bein=(x,y,z,k=1)=>{const a=Math.abs(x);return smin(kapsel(a,y,z,L.ob,L.kn,.086*k,.058*k),smin(kapsel(a,y,z,L.kn,[.102,.36,-.008],.056*k,.06*k),kapsel(a,y,z,[.102,.36,-.008],L.fu,.058*k,.04*k),.04),.03)};
const armL=(x,y,z)=>{const a=Math.abs(x);return((a-L.sch[0])*S45-(y-L.sch[1])*S45)};
const BOX=[[-.72,.0,-.26],[.72,1.62,.3]];
function kleider(o){const k=`${o.w}|${o.bauch}|${o.breit}|${o.aermel}|${o.hose}|${o.jacke}|${o.rock}`;return merk('kl'+k,()=>{const R0=rumpf(o),lang=o.aermel==='lang',ae=o.aermel==='ohne'?-.02:lang?.49:.17,dick=o.jacke?.02:.011;
  const falte=(x,y,z)=>.0035*rausch(x*16+y*7,y*11,z*14)+.002*rausch(x*34,y*30+x*20,z*30);
  const ob=(x,y,z)=>{const r=R0(x,y,z)-dick;let a=arm(x,y,z,1)-dick*(lang?.75:1);a=smax(a,armL(x,y,z)-ae,.008);let d=smin(r,a,.028);d=smin(d,ellipsoid(x,y,z,[0,.9,-.004+o.bauch*.02],[.176+o.bauch*.035+(o.w?.004:0),.2,.136+o.bauch*.045]),.05);d=smax(d,y-(1.475-.35*Math.max(0,z)*(z>0?1:0)),.012);d=smax(d,(o.jacke?.86:.9)-y,.01);d+=falte(x,y,z)*(o.jacke?1.4:1);return d};
  const kurz=o.hose==='kurz';const un=(x,y,z)=>{let d;if(o.rock){const h=(.98-y);d=Math.max(Math.hypot(x/1.12,z)-(.125+.16*Math.max(0,h)),y-1.0,.5-y)}else{const a=Math.abs(x);d=smin(ellipsoid(x,y,z,[0,.93,-.008],[.148+o.bauch*.03,.11,.11+o.bauch*.03]),smin(kapsel(a,y,z,[.088,.9,-.002],[.1,.5,.008],.09,.071),kapsel(a,y,z,[.1,.5,.008],[.104,.07,-.006],.071,.061),.03),.035);d=smax(d,(kurz?.52:.075)-y,.008);d=smax(d,y-.985,.01)}return d+falte(x,y,z)};
  const haut=(x,y,z)=>{let d=Math.min(arm(x,y,z),1e3);d=Math.min(d,kapsel(x,y,z,[0,1.4,-.015],[0,1.55,0],.062,.05));if(o.aermel==='ohne')d=smin(d,R0(x,y,z)+.004,.03);if(kurz||o.rock)d=Math.min(d,smax(bein(x,y,z),y-(o.rock?.66:.6),.01));return d};
  const schuh=(x,y,z)=>{const a=Math.abs(x);let d=smin(kapsel(a,y,z,[.1,.05,-.035],[.108,.04,.125],.046,.042),kapsel(a,y,z,L.fu,[.103,.13,-.015],.047,.047),.04);return smax(d,.004-y,.006)};
  return{ob:gewichte(netz(ob,BOX,.0115),RUMPF.filter(k=>!/^(us|fu)/.test(k)),.075),un:gewichte(netz(un,[[-.4,.03,-.35],[.4,1.08,.35]],.0115),['huefte','bauch','os_l','os_r','us_l','us_r'],.08),haut:gewichte(netz(haut,BOX,.011),RUMPF,.06),schuh:gewichte(netz(schuh,[[-.22,-.02,-.12],[.22,.2,.22]],.008),['fu_l','fu_r','us_l','us_r'],.03),
    sohle:gewichte(netz((x,y,z)=>smax(schuh(x,y,z)-.005,Math.abs(y-.012)-.012,.004),[[-.22,-.02,-.12],[.22,.06,.22]],.007),['fu_l','fu_r'],.02)}})}
function haende(){return merk('ha',()=>[['l',L,1],['r',R,-1]].map(([n,q,s])=>{const P=q.P,f=(x,y,z)=>{ // in Hand-Raum
    const dx=x-q.han[0],dy=y-q.han[1],a=dx*q.d[0]+dy*q.d[1],b=dx*-S45*s+dy*-S45,c=z;
    let d=quader(a,b,c,[.052,0,0],[.048,.0145,.04],.014);d=smin(d,kapsel(a,b,c,[-.03,0,0],[.02,0,0],.0285,.026),.03);d=smin(d,ellipsoid(a,b,c,[.035,.01,.024],[.03,.014,.018]),.02);let F=1;
    for(const [,z0,a0,l1,l2,l3,r] of FING){const p0=[a0-.012,0,z0],p1=[a0+l1,.002,z0*1.08],p2=[a0+l1+l2,.005,z0*1.1],p3=[a0+l1+l2+l3-.006,.008,z0*1.1];F=Math.min(F,smin(kapsel(a,b,c,p0,p1,r*1.06,r),smin(kapsel(a,b,c,p1,p2,r,r*.95),kapsel(a,b,c,p2,p3,r*.95,r*.82),.004),.004))}
    d=smin(d,F,.012);return smin(d,smin(kapsel(a,b,c,[.02,.006,.022],[.058,.02,.052],.016,.012),kapsel(a,b,c,[.058,.02,.052],[.106,.028,.072],.0115,.0095),.006),.014)};
  const m=P(.09,.0,.0),g=netz(f,[[m[0]-.12,m[1]-.12,-.06],[m[0]+.12,m[1]+.12,.1]],.0034);
  faerben(g,(x,y,z)=>{const dx=x-q.han[0],dy=y-q.han[1],a=dx*q.d[0]+dy*q.d[1],b=dx*-S45*s+dy*-S45;let t=1,ro=0;for(const [,z0,a0,l1,l2,l3,r] of FING){const e=a0+l1+l2+l3;if(Math.abs(z-z0*1.1)<r*.75&&a>e-.017&&a<e-.001&&b<-.0002+(.008)-r*.35)t=1.22;for(const kn of [a0+l1,a0+l1+l2])if(Math.abs(a-kn)<.006&&b<0)ro=.5}if(a>.1)ro=Math.max(ro,.35);return[t,t*(1-ro*.12),t*(1-ro*.14)]});
  return gewichte(g,HAND(n),.014)}))}
// ---- Kopf
const Y0=-.0605,GA=.0105;
const MW=a=>Math.max(0,1-(a/.0245)**2)**1.05;
function kopfForm(o){const k=o.kiefer,ns=o.nase,wa=o.wange,li=o.lippen;return(x,y,z)=>{const a=Math.abs(x);const w=MW(a),lo=Y0-2*GA*w;
  let d=ellipsoid(x,y,z,[0,.032,-.014],[.0775,.089,.096]);d=smin(d,ellipsoid(x,y,z,[0,-.028,.02],[.059,.086,.067]),.045);
  d=smin(d,kapsel(a,y,z,[.043*k,-.058,-.002],[.011*k,-.124,.052],.019,.0165),.035);d=smin(d,ellipsoid(x,y,z,[0,-.124,.058],[.019*k,.0155,.0155]),.022);
  d=smin(d,kugel(a,y,z,[.041,-.03,.05],.0225+wa*.006),.03);d=smin(d,kapsel(a,y,z,[.014,.0235,.077],[.045,.024,.062],.0115,.01),.022);
  d=smax(d,-kugel(a,y,z,[.032,.003,.104],.0235),.014);
  d=smin(d,kapsel(x,y,z,[0,.014,.081],[0,-.024,.0985+ns*.007],.0062,.0098+ns*.0015),.014);d=smin(d,kugel(a,y,z,[.0105+ns*.002,-.0305,.0905],.0076+ns*.001),.007);d=smax(d,-ellipsoid(a,y,z,[.0068,-.0385,.0935],[.0038,.004,.006]),.004);
  const zl=.0825-a*a*18;d=smin(d,kapsel(a,y,z,[0,Y0+.0045,zl+.0015],[.0235,Y0-.0005,.0725],.0052*li,.0028),.009);
  d=smin(d,Math.hypot(y-(lo-.0045),(z-(zl-.001))*.9)+Math.max(0,a-.022)-.0062*li,.01);
  const cav=Math.max(a-.0245,y-Y0,lo-y,.045-z);d=smax(d,-cav,.0025);
  let e=ellipsoid(a,y,z,[.0835,-.006,-.012],[.009,.031,.0185]);e=smax(e,-ellipsoid(a,y,z,[.0915,-.002,-.006],[.0065,.02,.0105]),.005);d=smin(d,e,.008);
  return smin(d,kapsel(x,y,z,[0,-.05,-.022],[0,-.19,-.024],.05,.055),.035)}}
function kopfGeo(o){return merk('ko'+[o.kiefer,o.nase,o.wange,o.lippen].join(),()=>{const f=kopfForm(o),g=netz(f,[[-.1,-.175,-.125],[.1,.13,.125]],.0029),p=g.attributes.position,N=p.count;
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const zu=(x,y,z)=>{const a=Math.abs(x);if(z<-.03||y>Y0)return y;const w=MW(a),lo=Y0-2*GA*w,fr=ss(-.03,.035,z);if(y>lo&&a<.0245&&z>.04)return Y0;const t=ss(0,.046,lo-y),jaw=Math.exp(-((a/.062)**2)),dn=1-ss(.09,.112,Y0-y-.0);return y+2*GA*((1-t)*w+t*jaw)*fr*(t<1?1:Math.max(dn,z>.02?.999*dn+.001:0))};
  const auf=p.array.slice(),na=g.attributes.normal.array.slice(),c=new Float32Array(N*3);
  for(let i=0;i<N;i++){const x=auf[i*3],y=auf[i*3+1],z=auf[i*3+2],a=Math.abs(x);const w=MW(a),lo=Y0-2*GA*w;let t=[1,1,1];const innen=z>.03&&a<.0243&&y<Y0+.0005&&y>lo-.0005&&f(x,y,z+.004)<0===false&&z<.0825-a*a*18-.002;
    const lip=z>.06?Math.max(0,1-Math.abs(y-(Y0+.004))/.0062)*ss(.027,.02,a)+Math.max(0,1-Math.abs(y-(lo-.005))/.0072)*ss(.024,.017,a):0;const l=Math.min(1,lip*1.6);t=[1-l*.13,1-l*.42,1-l*.36];
    const wb=Math.exp(-(((a-.043)/.02)**2+((y+.028)/.018)**2))*(z>.02?1:0)+Math.exp(-((a/.013)**2+((y+.027)/.012)**2))*(z>.08?.8:0)+(a>.076?.5:0);t[1]*=1-wb*.13;t[2]*=1-wb*.15;
    if(innen)t=[.16,.04,.04];c.set(t,i*3);p.setY(i,zu(x,y,z))}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
  const basis=p.array,dAuf=new Float32Array(N*3),dL=new Float32Array(N*3),nA=new Float32Array(N*3);
  for(let i=0;i<N*3;i++){dAuf[i]=auf[i]-basis[i];nA[i]=(na[i]-g.attributes.normal.array[i])}
  for(let i=0;i<N;i++){const x=basis[i*3],y=basis[i*3+1],z=basis[i*3+2],a=Math.abs(x),s=Math.sign(x);if(z<.02)continue;const e=Math.exp(-(((a-.024)/.013)**2+((y-Y0)/.013)**2)),ck=Math.exp(-(((a-.042)/.02)**2+((y+.034)/.018)**2));dL[i*3]=s*(e*.0055);dL[i*3+1]=e*.0085+ck*.0035;dL[i*3+2]=ck*.003-e*.002}
  g.morphAttributes.position=[new T.BufferAttribute(dAuf,3),new T.BufferAttribute(dL,3)];g.morphAttributes.normal=[new T.BufferAttribute(nA,3),new T.BufferAttribute(new Float32Array(N*3),3)];g.morphTargetsRelative=true;return g})}
function haarGeo(art){return merk('hr'+art,()=>{if(art==='glatze')return null;const lang=art==='lang'||art==='zopf',lo=art==='locken';
  const f=(x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(x,y,z,[0,.036,-.016],[.0845+(lo?.012:0),.097+(lo?.012:0),.103+(lo?.01:0)]);
    if(lo)d+=-.009*rausch(x*62,y*62,z*62)-.004;else{const w=Math.atan2(x+(art==='scheitel'?.03:0),z+.03);d+=.0022*Math.sin(w*46+y*60)+.0016*rausch(x*120,y*25,z*120)}
    if(art==='scheitel'||art==='lang'||art==='zopf')d=smin(d,ellipsoid(x,y,z,[.018,.104,.03],[.062,.03,.055]),.03);if(art==='kurz')d=smin(d,ellipsoid(x,y,z,[0,.108,.035],[.05,.022,.046]),.03);
    const linie=.062+.02*Math.cos(x*30)-(art==='scheitel'?x*.12:0);let vorn=z>-.012?linie-y-(z>.04?0:(.04-z)*1.35):-.055-y;if(z<=-.012&&z>-.03)vorn=Math.min(vorn,-.0+0);const un=smax(d,vorn,.012);
    if(lang){let m;if(art==='lang'){m=ellipsoid(x,y,z,[0,-.05,-.045],[.098,.17,.07]);m=smin(m,kapsel(a,y,z,[.077,.02,.0],[.083,-.17,.012],.021,.012),.03);m+=.003*Math.sin(Math.atan2(x,z+.02)*50)+.001*rausch(x*90,y*14,z*90);m=smax(m,-ellipsoid(x,y,z,[0,-.045,.035],[.07,.13,.075]),.01)}else m=smin(kugel(x,y,z,[0,.045,-.125],.026),kapsel(x,y,z,[0,.03,-.135],[0,-.15,-.12],.026,.012),.02)+.0018*Math.sin(x*400);return smin(un,m,.018)}return un};
  return faerben(netz(f,[[-.13,-.24,-.18],[.13,.17,.12]],.0036),(x,y,z)=>{const s=1+.22*rausch(x*130,y*18,z*130);return[s,s,s]})})}
const auge=()=>merk('au',()=>{const c=document.createElement('canvas');c.width=c.height=256;return c});
function augTex(farbe){return merk('at'+farbe,()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#f3efe9';g.fillRect(0,0,512,256);const x=128,y=128;g.save();g.translate(x,y);g.scale(1,1);const R=33;let q=g.createRadialGradient(0,0,4,0,0,R);const f=new T.Color(farbe);q.addColorStop(0,'#'+f.clone().multiplyScalar(1.5).getHexString());q.addColorStop(.7,farbe);q.addColorStop(1,'#1b120c');g.fillStyle=q;g.beginPath();g.arc(0,0,R,0,7);g.fill();g.fillStyle='#050505';g.beginPath();g.arc(0,0,14.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(-9,-11,6,0,7);g.fill();g.restore();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})}
export function hautMat(farbe,mehr={}){const m=new T.MeshPhysicalMaterial({color:farbe,roughness:.52,vertexColors:true,clearcoat:.12,clearcoatRoughness:.5,...mehr});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.2);outgoingLight+=diffuseColor.rgb*vec3(.34,.1,.06)*fr*.55+diffuseColor.rgb*vec3(.05,.012,.006);\n#include <opaque_fragment>')};return m}
const stoffN=()=>merk('sn',()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createImageData(64,64);for(let i=0;i<4096;i++){const x=i%64,y=i>>6,v=128+50*Math.sin(x*Math.PI/4)*Math.sin(y*Math.PI/4)+20*Math.random();d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t});
export const stoffMat=(farbe,mehr={})=>new T.MeshPhysicalMaterial({color:farbe,roughness:.86,sheen:.5,sheenRoughness:.55,sheenColor:new T.Color(farbe).lerp(new T.Color('#fff'),.4),...mehr});
const HAUT={hell:'#e8a27c',mittel:'#cc8658',oliv:'#b87a4a',dunkel:'#6f3f26',braun:'#955734'};
// Optionen: haut hell|mittel|oliv|braun|dunkel oder #hex · haar kurz|scheitel|locken|lang|zopf|glatze · haarfarbe · auge · frau · bauch 0–1.5 · breit .9–1.15 · groesse (m)
// oben/unten/schuhe = Farben · aermel kurz|lang|ohne · hose lang|kurz · rock · jacke · bart voll|schnauz · kiefer/nase/wange/lippen · brille
export class Mensch extends T.Group{
  constructor(op={}){super();const o=this.o={haut:'hell',haar:'kurz',haarfarbe:'#3a2516',auge:'#5a3a1e',frau:false,bauch:0,breit:op.frau?.88:1,groesse:op.frau?1.68:1.8,oben:'#3f78c4',unten:'#2c3442',schuhe:'#e9e6e0',aermel:'kurz',hose:'lang',kiefer:op.frau?.8:1,nase:op.frau?-.4:.3,wange:.3,lippen:op.frau?1.2:.95,...op};o.w=!!o.frau;
    this.k={};const ks=NAMEN.map(n=>{const b=new T.Bone();b.name=n;this.k[n]=b;return b});for(const n of NAMEN){const [pa,a]=KNOCHEN[n];const p=pa?KNOCHEN[pa][1]:[0,0,0];this.k[n].position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);(pa?this.k[pa]:this).add(this.k[n])}
    this.updateMatrixWorld(true);const sk=this.skelett=new T.Skeleton(ks);const hf=HAUT[o.haut]||o.haut;const hm=this.hautMat=hautMat(hf);const hk=hautMat(hf);hk.vertexColors=false;
    const add=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.bind(sk,new T.Matrix4());s.castShadow=s.receiveShadow=true;s.frustumCulled=false;this.add(s);return s};
    const K=kleider(o);this.teile={haut:add(K.haut,hk),oben:add(K.ob,stoffMat(o.oben)),unten:add(K.un,stoffMat(o.unten)),schuhe:add(K.schuh,new T.MeshPhysicalMaterial({color:o.schuhe,roughness:.5,clearcoat:.2})),sohle:add(K.sohle,new T.MeshStandardMaterial({color:o.sohle||'#f4f2ee',roughness:.7}))};haende().forEach((g,i)=>this.teile['hand_'+'lr'[i]]=add(g,hm));
    if(o.jacke)this.teile.oben.material.roughness=.7;
    const kg=this.kopf=new T.Group();kg.scale.setScalar(1.3);kg.position.set(0,.045,.004);this.k.kopf.add(kg);const M=(g,m,p=kg)=>{const s=new T.Mesh(g,m);s.castShadow=s.receiveShadow=true;p.add(s);return s};
    this.gesicht=M(kopfGeo(o),hm);this.gesicht.frustumCulled=false;const hg=haarGeo(o.haar),haarM=new T.MeshPhysicalMaterial({color:o.haarfarbe,roughness:.55,vertexColors:true,sheen:.35,sheenColor:new T.Color(o.haarfarbe).lerp(new T.Color('#fff'),.5),sheenRoughness:.4});if(hg)this.haar=M(hg,haarM);
    const hart=new T.MeshStandardMaterial({color:o.haarfarbe,roughness:.8});this.augen=[];this.lider=[];this.brauen=[];
    for(const s of [1,-1]){const g=new T.Group();g.position.set(.0318*s,.003,.0668);kg.add(g);const e=M(new T.SphereGeometry(.0196,32,24),new T.MeshPhysicalMaterial({map:augTex(o.auge),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),g);e.castShadow=false;e.rotation.order='YXZ';this.augen.push(e);
      const lm=hautMat(hf);lm.vertexColors=false;const ob=M(new T.SphereGeometry(.0209,32,16,0,Math.PI*2,0,Math.PI/2),lm,g),un=M(new T.SphereGeometry(.0206,32,16,0,Math.PI*2,0,Math.PI/2),lm,g);lm.side=T.DoubleSide;ob.castShadow=un.castShadow=false;
      const wi=M(new T.TorusGeometry(.021,.0009+(o.w?.0008:0),6,28,Math.PI*.86),new T.MeshStandardMaterial({color:'#1a100a',roughness:.9}),ob);wi.rotation.x=Math.PI/2;wi.rotation.z=Math.PI*.07;wi.castShadow=false;this.lider.push([ob,un]);
      const br=new T.Group();br.position.set(.0325*s,.0265,.08);kg.add(br);const ff=kopfForm(o),zo=(x,y)=>{let z=.13;for(let i=0;i<40;i++){const d=ff(x,y,z);if(d<.0004)break;z-=d*.8}return z};const kv=new T.CatmullRomCurve3([[-.0175,-.003],[-.004,.0025],[.01,.0025],[.0195,-.003]].map(([x,y])=>V(x*s,y,zo((x+.0325)*s,y+.0285)-.0795)));const bg=new T.TubeGeometry(kv,20,o.w?.0022:.0034,8);{const p=bg.attributes.position;for(let i=0;i<p.count;i++){const q=Math.floor(i/9)/20,c=kv.getPoint(Math.min(1,q)),f=Math.sin(Math.min(1,q*1.05+.12)*Math.PI)**.5;p.setXYZ(i,c.x+(p.getX(i)-c.x)*f,c.y+(p.getY(i)-c.y)*f,c.z+(p.getZ(i)-c.z)*f*.6)}bg.computeVertexNormals()}const bm=M(bg,hart,br);bm.castShadow=false;br.userData.s=s;this.brauen.push(br)}
    this.zaehne=M(new T.CapsuleGeometry(.0042,.021,4,12),new T.MeshStandardMaterial({color:'#f5f1e8',roughness:.3}));this.zaehne.rotation.z=Math.PI/2;this.zaehne.position.set(0,Y0-.002,.066);this.zaehne.scale.set(1,1,.7);this.zunge=M(new T.SphereGeometry(.013,16,12),new T.MeshStandardMaterial({color:'#b5524e',roughness:.4}));this.zunge.scale.set(1,.45,1);this.zunge.position.set(0,Y0-.019,.057);
    if(o.bart){const bf=kopfForm(o),bg=merk('ba'+o.bart+[o.kiefer,o.nase,o.wange,o.lippen],()=>netz((x,y,z)=>{const a=Math.abs(x),d=bf(x,y>Y0?y:y-2*GA*Math.exp(-((a/.062)**2)),z)-.0045+.0016*rausch(x*220,y*90,z*220);const mund=ellipsoid(x,y,z,[0,Y0,.09],[.026,.0085,.03]);const vo=o.bart==='schnauz'?Math.max(y-(Y0+.02),Y0+.003-y,a-.032,.05-z):Math.max(y-(Math.min(.004,Y0+.021+Math.max(0,a-.03)*1.6)),-.03-z,-.13-y);return smax(smax(d,vo,.006),-mund,.004)},[[-.09,-.15,-.05],[.09,.03,.12]],.003));this.bart=M(bg,hart)}
    if(o.brille){const m=new T.MeshStandardMaterial({color:o.brille===true?'#1c1c1c':o.brille,roughness:.35,metalness:.3});for(const s of [1,-1]){const t=M(new T.TorusGeometry(.0225,.0018,8,36),m);t.position.set(.033*s,.001,.094);t.rotation.y=.14*s;M(new T.TubeGeometry(new T.CatmullRomCurve3([V(.055*s,.004,.092),V(.08*s,.006,.06),V(.086*s,.008,-.004)]),12,.0014,6),m)}const n=M(new T.CylinderGeometry(.0014,.0014,.022,6),m);n.rotation.z=Math.PI/2;n.position.set(0,.004,.097)}
    this.fak=o.groesse/1.8;this.scale.setScalar(this.fak);this.pose({});this.mimik({})}
  // offen 0–1, laecheln −1…1, lid 0 zu…1 normal…1.35 weit, braue −1 tief…1 hoch, zorn −1 (besorgt)…1 (wütend), blick [x,y] Bogenmaß
  mimik({offen=0,laecheln=.15,lid=1,braue=0,zorn=0,blick=[0,0]}={}){const i=this.gesicht.morphTargetInfluences;i[0]=offen;i[1]=laecheln;this.zaehne.visible=this.zunge.visible=offen>.12;this.zunge.position.y=Y0-.004-.016*offen;
    this.lider.forEach(([a,b])=>{a.rotation.x=T.MathUtils.lerp(.3,-.5,Math.min(1.5,lid))-blick[1]*.35;b.rotation.x=Math.PI+T.MathUtils.lerp(.27,.52,Math.min(1.4,lid))-Math.max(0,laecheln)*.14});this.augen.forEach(e=>e.rotation.set(-blick[1],blick[0],0));this.brauen.forEach(b=>{const s=b.userData.s;b.position.y=.0285+braue*.0065;b.rotation.z=zorn*.42*s;b.position.z=.08+Math.max(0,-braue)*.001;b.position.x=(.0325-Math.max(0,zorn)*.002)*s});return this}
  blinzeln(t,saat=0){const p=(t+saat*1.37)%3.4;return p<.16?Math.abs(p-.08)/.08:1}
  // Weltraum-Drehung eines Knochens setzen
  _welt(b,q){const p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(q));b.updateMatrixWorld(true)}
  _glied(a,b,ziel,pol,restPol){const A=this.k[a],B=this.k[b],[,a0,a1]=KNOCHEN[a],[,b0,b1]=KNOCHEN[b],l1=V(...a1).distanceTo(V(...a0))*this.fak,l2=V(...b1).distanceTo(V(...b0))*this.fak,o=A.getWorldPosition(V()),z=ziel.clone().sub(o);let d=Math.min(z.length(),(l1+l2)*.9985);d=Math.max(d,Math.abs(l1-l2)+.02);z.normalize();const p=pol.clone().addScaledVector(z,-pol.dot(z)).normalize(),c=(l1*l1+d*d-l2*l2)/(2*l1*d),s=Math.sqrt(Math.max(0,1-c*c));const m=o.clone().addScaledVector(z,l1*c).addScaledVector(p,l1*s),e=o.clone().addScaledVector(z,d);
    const Q=(rd,rp,wd,wp)=>{const B=(x,y)=>{const u=x.clone().normalize(),v=y.clone().addScaledVector(u,-y.dot(u)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,u.clone().cross(v)))};return B(wd,wp).multiply(B(rd,rp).invert())};
    const rp=restPol,r1=V(...a1).sub(V(...a0)),r2=V(...b1).sub(V(...b0));const n=p;this._welt(A,Q(r1,rp,m.clone().sub(o),s>.02?n:p));this._welt(B,Q(r2,rp,e.clone().sub(m),p));return e}
  // Hand an Weltpunkt; ellbogen = Richtung (Welt); finger/flaeche = Welt-Richtungen für Finger und Handfläche
  hand(n,ziel,{ellbogen,finger,flaeche}={}){const s=n==='l'?1:-1,q=this.getWorldQuaternion(new T.Quaternion());this.updateMatrixWorld(true);ziel=ziel.isVector3?ziel:V(...ziel);const pol=ellbogen?(ellbogen.isVector3?ellbogen.clone():V(...ellbogen)):V(.35*s,-.35,-1).applyQuaternion(q);this._glied('oa_'+n,'ua_'+n,ziel,pol,V(0,0,-1));
    if(finger){const f=(finger.isVector3?finger.clone():V(...finger)).normalize(),p=flaeche?(flaeche.isVector3?flaeche.clone():V(...flaeche)):V(0,-1,0);const S=n==='l'?L:R,rf=V(...S.d),rp=V(-S45*s,-S45,0);const B=(u,v)=>{v=v.clone().addScaledVector(u,-v.dot(u)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,u.clone().cross(v)))};this._welt(this.k['ha_'+n],B(f,p).multiply(B(rf,rp).invert()))}else this.k['ha_'+n].quaternion.identity();return this}
  fuss(n,ziel,{knie,spitze}={}){const q=this.getWorldQuaternion(new T.Quaternion());this.updateMatrixWorld(true);ziel=ziel.isVector3?ziel.clone():V(...ziel);ziel.y+=.085*this.fak;const s=n==='l'?1:-1;this._glied('os_'+n,'us_'+n,ziel,knie?(knie.isVector3?knie.clone():V(...knie)):V(.12*s,.1,1).applyQuaternion(q),V(0,0,1));this._welt(this.k['fu_'+n],q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(spitze||0,.14*s,0))));return this}
  // Finger krümmen: 0 flach … 1 Faust. je Finger möglich: {zei,mit,rin,kle,dau}
  finger(n,wert=.2,je={}){const s=n==='l'?1:-1;for(const f of ['zei','mit','rin','kle','dau']){const w=je[f]??wert;for(let i=1;i<4;i++){const b=this.k[f+i+'_'+n];if(f==='dau'){b.quaternion.setFromEuler(new T.Euler(-w*.5,w*.55*s*(i>1?1:.4),-w*.25*s*0));continue}b.quaternion.setFromAxisAngle(V(0,0,1),-s*w*[0,1.35,1.6,1.1][i])}}return this}
  schau(ziel,anteil=.8){this.updateMatrixWorld(true);ziel=ziel.isVector3?ziel:V(...ziel);const k=this.k.kopf,p=k.getWorldPosition(V()),q=this.k.brust.getWorldQuaternion(new T.Quaternion()).invert(),d=ziel.clone().sub(p).applyQuaternion(q).normalize();const y=T.MathUtils.clamp(Math.atan2(d.x,d.z),-1.15,1.15)*anteil,x=T.MathUtils.clamp(-Math.asin(d.y),-.8,.8)*anteil;this.k.hals.rotation.set(x*.4,y*.4,0,'YXZ');this.k.kopf.rotation.set(x*.6,y*.6,0,'YXZ');this.k.hals.updateMatrixWorld(true);return this}
  // Grundhaltung. beugen/drehen/neigen = Oberkörper; tief = Hüfte senken
  pose({beugen=0,drehen=0,neigen=0,tief=0,atem=0,kopf=[0,0,0]}={}){for(const n of NAMEN)this.k[n].quaternion.identity();const h=this.k.huefte;h.position.set(0,.95-tief,-Math.sin(Math.max(0,beugen))*.09);h.rotation.set(beugen*.35,drehen*.2,neigen*.3);this.k.bauch.rotation.set(beugen*.3,drehen*.4,neigen*.35);this.k.brust.rotation.set(beugen*.35-atem*.02,drehen*.4,neigen*.35);this.k.kopf.rotation.set(...kopf);this.updateMatrixWorld(true);return this}
  _p(x,y,z){return this.localToWorld(V(x,y,z))}
  stehen(t=0,op={}){const a=Math.sin(t*1.9);this.pose({atem:a,neigen:.015*Math.sin(t*.7),...op});for(const [n,s] of [['l',1],['r',-1]]){this.fuss(n,this._p(.115*s,0,.0));this.hand(n,this._p(.255*s,.83+a*.003,.055),{});this.finger(n,.28)}return this}
  // Gehen auf der Stelle/Strecke: phase in Schritten (1 = Doppelschritt). Position selbst verschieben: 1 Phase = laenge*2 m
  gehen(ph,{laenge=.62,rennen=0,beugen=.06}={}){const c=Math.PI*2*ph;this.pose({beugen:beugen+rennen*.25,drehen:.16*Math.sin(c),tief:.028+.02*Math.cos(c*2)+rennen*.05});for(const [n,s,o] of [['l',1,0],['r',-1,.5]]){let p=((ph+o)%1+1)%1,st=.6-rennen*.22,z,y=0,sp=0;if(p<st){z=T.MathUtils.lerp(.5,-.5,p/st)*laenge;sp=p/st>.75?(p/st-.75)*2.4:0;y=sp*.06}else{const u=(p-st)/(1-st);z=T.MathUtils.lerp(-.5,.5,u*u*(3-2*u))*laenge;y=Math.sin(u*Math.PI)*(.11+rennen*.25);sp=.6*(1-u)-.25*u}this.fuss(n,this._p(.09*s,y,z),{spitze:sp});const sw=-Math.sin(c+(s>0?0:Math.PI)+Math.PI/2);this.hand(n,this._p(.25*s,(.86+.05*Math.abs(sw))+rennen*.22,sw*(.2+rennen*.08)+.05+rennen*.1));this.finger(n,.35+rennen*.4)}return this}
  sitzen(t=0,hoehe=.45,op={}){const a=Math.sin(t*1.9);this.pose({atem:a,tief:.95-hoehe/this.fak-.1,...op});for(const [n,s] of [['l',1],['r',-1]]){this.fuss(n,this._p(.13*s,0,.42));this.hand(n,this._p(.14*s,hoehe/this.fak+.19,.32),{});this.finger(n,.25)}return this}
  // Punkt an Knochen hängen (z. B. Gegenstand in Hand): gibt Knochen zurück
  griff(n){return this.k['ha_'+n]}
  handpunkt(n,a=.08,b=.03,c=0){const S=n==='l'?L:R,p=S.P(a,b,c),h=KNOCHEN['ha_'+n][1];return this.k['ha_'+n].localToWorld(V(p[0]-h[0],p[1]-h[1],p[2]-h[2]))}
}
