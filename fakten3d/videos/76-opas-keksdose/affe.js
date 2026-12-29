// Junger Schimpanse, sitzend. Blick +z, Meter, Boden y=0, linke Seite +x. Dunkles anliegendes Fell als geschlossene Masse, helles Gesicht
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz} from 'sdf';
import {Tier,merk,F,misch,ss,puls,gewichte,fell,fellShader,halme} from './tier.js';
const PI=Math.PI,{sin,cos,abs}=Math;
const FE=F('#2b211c'),FE2=F('#40322a'),HA=F('#8f6a56'),HA2=F('#74533f'),LI=F('#5a3a30'),PF=F('#6f4f40'),DU=F('#140e0b');
// ---------- Körper (Ruhe = Sitzhaltung)
const S_=[.128,.405,-.012],EL=[.205,.245,.020],HG=[.215,.075,.105];
const rumpf=(x,y,z)=>{const a=abs(x);let d=ellipsoid(a,y,z,[0,.105,-.045],[.108,.100,.102]);d=smin(d,ellipsoid(a,y,z,[0,.205,-.012],[.102,.120,.098]),.06);d=smin(d,ellipsoid(a,y,z,[0,.330,-.020],[.110,.120,.086]),.06);d=smin(d,kapsel(a,y,z,[.05,.425,-.022],[.122,.408,-.014],.050,.046),.05);d=smin(d,kapsel(a,y,z,[0,.42,-.015],[0,.50,.012],.060,.050),.05);
  d=smin(d,kapsel(a,y,z,[.070,.095,.0],[.150,.225,.125],.062,.045),.03);d=smin(d,kapsel(a,y,z,[.150,.225,.125],[.122,.050,.185],.043,.027),.022);
  return smin(d,smin(kapsel(a,y,z,S_,EL,.046,.034),kapsel(a,y,z,EL,HG,.036,.021),.02),.022)};
const fussF=(a,y,z)=>{let d=kapsel(a,y,z,[.121,.024,.168],[.128,.021,.250],.022,.021);d=smin(d,ellipsoid(a,y,z,[.121,.040,.180],[.024,.030,.026]),.02);for(let i=0;i<4;i++){const x=.108+i*.0135,l=.300-.006*abs(i-1.2);d=smin(d,kapsel(a,y,z,[x+.001,.017,.250],[x+(i-1.5)*.002,.012,l],.0085,.0072),.007)}return smin(d,kapsel(a,y,z,[.112,.017,.205],[.080,.012,.245],.011,.0085),.012)};
const koerper=(x,y,z)=>{const d=rumpf(x,y,z);return y<.12&&z>.10?smin(d,fussF(abs(x),y,z),.012):d};
const K={r:[null,[0,.10,-.04],[0,.10,-.03],-1],hu:['r',[0,.10,-.045],[0,.17,-.03],.10],ba:['hu',[0,.18,-.02],[0,.27,-.018],.10],br:['ba',[0,.29,-.02],[0,.40,-.02],.10],ne:['br',[0,.43,-.012],[0,.49,.008],.05],k:['ne',[0,.505,.012],[0,.60,.02],-1]};
for(const [n,s] of [['l',1],['r',-1]])Object.assign(K,{['oa_'+n]:['br',[S_[0]*s,S_[1],S_[2]],[EL[0]*s,EL[1],EL[2]],.040,s],['ua_'+n]:['oa_'+n,[EL[0]*s,EL[1],EL[2]],[HG[0]*s,HG[1],HG[2]],.028,s],['ha_'+n]:['ua_'+n,[HG[0]*s,HG[1],HG[2]],[HG[0]*s,.05,.14],-1,s],['be_'+n]:['hu',[.070*s,.095,.0],[.150*s,.225,.125],.052,s],['us_'+n]:['be_'+n,[.150*s,.225,.125],[.122*s,.03,.25],.028,s]});
const N=Object.keys(K);
const hautfuss=(x,y,z)=>y<.075&&z>.13&&fussF(abs(x),y,z)<.006;
const farbeK=(x,y,z,nx,ny,nz)=>{const n=rausch(x*22,y*22,z*22);if(hautfuss(x,y,z))return misch(PF,HA2,.30+.3*n);let c=misch(FE,FE2,clamp(.4+.5*n));const b=ss(.055,.0,abs(x))*ss(.02,.06,z)*ss(.10,.16,y)*ss(.40,.30,y);return misch(c,F('#6a4c3d'),.45*b)};
const strichK=(x,y,z)=>{const a=abs(x);if(a>.13&&y<.40&&y>.06)return[Math.sign(x)*.25,-.8,z>.05?.45:-.1];return[x*1.2,-1,z<-.03?-.25:.05]};
// ---------- Kopf (Ursprung = Kopfmitte): fliehende Stirn, Brauenwulst, lange Oberlippe, vorspringende Schnauze
const E=[.0205,.0120,.0545],ym=(a,z)=>-.0440+.0060*Math.pow(clamp(a/.036),2)-.003*ss(.04,0,z);
const kopfV=(x,y,z)=>{const a=abs(x);let d=ellipsoid(a,y,z,[0,.018,-.018],[.0645,.0590,.0740]);d=smin(d,kapsel(a,y,z,[0,.0285,.0530],[.036,.0250,.0420],.0118,.0098),.016);d=smin(d,ellipsoid(a,y,z,[0,-.033,.054],[.0440,.0345,.0510]),.026);d=smin(d,ellipsoid(a,y,z,[.040,-.016,.022],[.024,.028,.030]),.024);d=smin(d,ellipsoid(a,y,z,[0,-.0060,.0835],[.0165,.0075,.0120]),.014);d=smin(d,ellipsoid(a,y,z,[.0560,-.028,.004],[.0150,.0300,.0240]),.014);
  d=smax(d,-ellipsoid(a,y,z,[E[0],E[1],.0690],[.0128,.0088,.0150]),.007);d=smax(d,-ellipsoid(a,y,z,[.0066,-.0078,.0985],[.0036,.0026,.0070]),.003);d=smin(d,kapsel(a,y,z,[.0,-.0335,.1010],[.026,-.031,.084],.0036,.0030),.013);return d};
const ueb=a=>.0030*ss(.026,.036,a);// außerhalb der Mundwinkel überlappen Ober- und Unterkopf, dort ist kein Spalt
const oben=(x,y,z)=>{const a=abs(x),d=kopfV(x,y,z);return z>.010?smax(d,ym(a,z)-ueb(a)-y,.0030):smax(d,-.052-.5*(.010-z)-y,.006)};
const unten=(x,y,z)=>{const a=abs(x);let d=smin(kopfV(x,y,z)+.0012*(1-ss(.026,.036,a)),ellipsoid(a,y,z,[0,-.056,.064],[.028,.017,.028]),.016);d=smax(d,y-ym(a,z)+.0010-ueb(a),.0030);return smax(d,.004-z,.008)};
// Gesichtshaut: unregelmäßiger, weicher Haarrand, in der Stirnmitte etwas tiefer
const inGes=(x,y,z)=>{const a=abs(x),n=.20*(rausch(x*60,y*60,z*60)-.5)+.16*(rausch(x*150,y*150,z*150)-.5),q=Math.hypot(a/(.0455-.006*ss(-.02,-.05,y)),(y+.002)/(y>-.002?.0385-.0045*ss(.014,.0,a):.078));return ss(1.12,.84,q+n)*ss(.006,.022,z)};
const farbeH=(x,y,z,nx,ny,nz)=>{const a=abs(x),n=rausch(x*60,y*60,z*60),g=inGes(x,y,z);let h=misch(HA,HA2,clamp(.15+.6*n));h=misch(h,F('#5a4034'),.70*Math.exp(-(((a-E[0])/.018)**2+((y-.010)/.013)**2)));h=misch(h,F('#a37b63'),.55*ss(-.014,-.030,y)*ss(.05,.08,z));h=misch(h,F('#6b4c3e'),.55*Math.exp(-((a/.018)**2+((y+.006)/.008)**2))*ss(.06,.08,z));h=misch(h,LI,.7*Math.exp(-(((y-ym(a,z))/.0036)**2))*ss(.036,.028,a)*(z>.03?1:0));h=misch(h,DU,.85*ss(.0052,.0028,Math.hypot(a-.0066,(y+.0078)*1.15))*(z>.085?1:0));h=misch(h,DU,.45*ss(.0165,.0115,Math.hypot(a-E[0],(y-E[1])*1.5))*ss(.05,.06,z));
  return misch(misch(FE,FE2,clamp(.4+.6*n)),h,g)};
const strichH=(x,y,z)=>[x*15,y*10-.12,-1];
// Falten und Poren je Bildpunkt (vRuhe = Kopfkoordinaten); fH ist das Relief
const FALTEN=`float li(float d,float w){return exp(-d*d/(w*w));}
vec3 malen(vec3 c,vec3 p,inout float bem){float a=abs(p.x);float q=length(vec2(a/.0455,(p.y+.002)/(p.y>-.002?.036:.078)));float g=smoothstep(1.02,.86,q)*smoothstep(.012,.026,p.z);if(g<=0.)return c;
 float w=(n3(p*160.)-.5)*.0022+(n3(p*420.)-.5)*.0006;vec2 e=vec2(a-${E[0].toFixed(4)},(p.y-${E[1].toFixed(4)})*1.12);float r=length(e)+w,u=smoothstep(.003,-.005,e.y),f=0.;
 f+=u*(.95*li(r-.0142,.00075)+.8*li(r-.0172,.0008)+.55*li(r-.0206,.0008));
 f+=.55*smoothstep(.002,.007,e.y)*(li(r-.0150,.0008)+li(r-.0185,.0008));
 f+=.7*smoothstep(.007,.012,p.y)*smoothstep(.028,.020,p.y)*(li(a-.0030+w,.0007)+.7*li(a-.0068+w,.0007));
 float y=p.y;f+=.95*smoothstep(-.040,-.032,y)*smoothstep(-.004,-.010,y)*li(a-(.0165+(-.006-y)*.42)+w,.0010);
 f+=.55*smoothstep(-.034,-.028,y)*smoothstep(-.008,-.014,y)*li(a-(.0225+(-.006-y)*.40)+w,.0009);
 f+=.22*smoothstep(-.041,-.036,y)*smoothstep(-.018,-.026,y)*smoothstep(.028,.018,a)*pow(.5+.5*sin(p.x*1500.+n3(p*200.)*5.),6.);
 f+=.35*smoothstep(-.050,-.054,y)*pow(.5+.5*sin(y*1500.+n3(p*180.)*4.),5.)*smoothstep(.026,.010,a);
 float po=n3(p*900.)-.5,fl=n3(p*55.)-.5;fH=mix(fH,.30*po-1.2*f,g);return c*(1.-g*.50*clamp(f,0.,1.))*(1.+g*(.16*po+.30*fl));}`;
const ohrF=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,0,0],[.0062,.0300,.0245]);d=smax(d,-ellipsoid(x,y,z,[.0065,.001,.0025],[.0060,.0215,.0160]),.004);return smin(d,kapsel(x,y,z,[.001,-.010,-.010],[.002,.008,-.006],.0035,.003),.006)};
// ---------- Hand: Ursprung Handgelenk, +z Finger, Handfläche -y. Griffmitte GH, Griffachse x
export const GH=[0,-.021,.076];
const handF=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,0,.034],[.0225,.0125,.0400]);d=smin(d,kapsel(x,y,z,[0,0,-.02],[0,0,.012],.0195,.0170),.016);for(let i=0;i<4;i++){const X=(i-1.5)*.0117,l=1-.07*abs(i-1.4);d=smin(d,smin(smin(kapsel(x,y,z,[X,.001,.064],[X*1.05,-.007,.064+.032*l],.0072,.0066),kapsel(x,y,z,[X*1.05,-.007,.064+.032*l],[X*1.05,-.031,.066+.030*l],.0066,.0060),.004),kapsel(x,y,z,[X*1.05,-.031,.066+.030*l],[X*1.02,-.040,.074],.0060,.0052),.004),.005)}
  return smin(d,smin(kapsel(x,y,z,[-.018,-.005,.022],[-.026,-.020,.044],.0088,.0072),kapsel(x,y,z,[-.026,-.020,.044],[-.014,-.036,.060],.0070,.0056),.004),.010)};
export class Affe extends Tier{
  constructor(b){super(K);const M=(g,m,s=true)=>{const o=new T.Mesh(g,m);o.castShadow=s;o.receiveShadow=true;return o};
    const fm=fellShader(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.86,sheen:.22,sheenRoughness:.45,sheenColor:new T.Color('#8a7264')}),{fein:330,staerke:.75,glatt:1}),hm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),{strich:false}),hautM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.2,sheenColor:new T.Color('#ffcdb0')});
    const km=fellShader(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.74,sheen:.04,sheenRoughness:.5,sheenColor:new T.Color('#8a7264')}),{fein:330,staerke:.75,glatt:1,gl:[.07,.14],mal:FALTEN}),um=km.clone();{const kb=km.onBeforeCompile,U=this.uKi={value:0};um.onBeforeCompile=q=>{kb(q);q.uniforms.uKi=U;q.vertexShader='uniform float uKi;\n'+q.vertexShader.replace('vRuhe=position;','vRuhe=position;{float w=uKi*(1.-smoothstep(.008,.034,abs(position.x)));vec2 k=vec2(position.y+.014,position.z-.004);float c=cos(w),s=sin(w);transformed.y=c*k.x-s*k.y-.014;transformed.z=s*k.x+c*k.y+.004;}')};um.customProgramCacheKey=()=>'affekiefer76'}
    const G=merk('affe76',()=>{const g=netz(koerper,[[-.29,-.01,-.17],[.29,.56,.33]],.0062);gewichte(g,K,N,.055);fell(g,koerper,farbeK,strichK);const h=halme(g,{n:60000,l:(x,y,z)=>hautfuss(x,y,z)?0:.017,breit:.0024,kamm:strichK,steh:.30,wirr:.34,krumm:.45,farbe:(x,y,z,a,c,d,i)=>misch(FE,FE2,zufall(i,41)),wurzel:.8,spitze:1.5});
      const o=fell(netz(oben,[[-.085,-.075,-.105],[.085,.10,.120]],.0020),oben,farbeH,strichH),u=fell(netz(unten,[[-.080,-.090,-.01],[.080,-.01,.120]],.0020),unten,farbeH,strichH),hh=(g_)=>halme(g_,{n:g_===u?7000:34000,l:(x,y,z)=>{const g=inGes(x,y,z);if(g>.80||(g_===u&&abs(x)<.024&&z>.03&&y>-.066))return 0;return(.0120+.0085*ss(.030,.050,abs(x))*ss(.02,-.01,y)+.004*ss(.03,.05,y))*(1-.78*g)},breit:.0013,kamm:strichH,steh:(x,y,z)=>.30+.25*ss(.0,.5,inGes(x,y,z)),wirr:.50,krumm:.16,farbe:(x,y,z,a,c,d,i)=>misch(misch(FE,FE2,zufall(i,41)),F('#6a5444'),.35*zufall(i,43)),wurzel:.8,spitze:1.5}),ho=hh(o),hu=hh(u);
      const oh=fell(netz(ohrF,[[-.014,-.036,-.030],[.014,.036,.030]],.0019),ohrF,(x,y,z)=>misch(HA2,HA,.35+.3*rausch(x*90,y*90,z*90)),()=>[0,1,0]),ha=fell(netz(handF,[[-.04,-.05,-.045],[.032,.022,.115]],.0024),handF,(x,y,z)=>misch(misch(PF,HA2,.35),FE2,ss(.030,.004,z)*.95),()=>[0,0,1]);return{g,h,o,u,ho,hu,oh,ha}});
    this.haut(G.g,fm);this.haut(G.h,hm,false);
    const ko=new T.Group();ko.add(M(G.o,km),M(G.ho,hm,false),M(G.hu,hm,false));this.kief=new T.Group();this.kief.position.set(0,-.014,.004);ko.add(M(G.u,um),this.kief);
    for(const s of [1,-1]){const o=M(G.oh,hautM);o.position.set(s*.0690,.012,-.010);o.scale.x=s;o.rotation.y=s*-.62;ko.add(o)}
    // Mundhöhle, Zähne, Zunge
    const inn=M(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:'#5a2020',roughness:.6}),false);inn.scale.set(.026,.016,.044);inn.position.set(0,-.042,.046);ko.add(inn);const zm=new T.MeshPhysicalMaterial({color:'#d8c9a4',roughness:.45,clearcoat:.25});for(let i=0;i<8;i++){const w=(i-3.5)*.158,X=sin(w)*.034,q=M(new T.SphereGeometry(.0031,12,10),zm,false);q.scale.set(1,1.15,.7);q.position.set(X,ym(abs(X),.09)+.0012,.049+cos(w)*.038);q.rotation.y=w;ko.add(q);const p=M(new T.SphereGeometry(.0028,12,10),zm,false);p.scale.set(1,1.1,.7);p.position.set(X*.94,ym(abs(X),.09)+.0004+.014,.046+cos(w)*.037-.004);p.rotation.y=w;this.kief.add(p)}
    // Augen
    const am=new T.MeshPhysicalMaterial({color:'#26150d',roughness:.30,clearcoat:.55,clearcoatRoughness:.10,envMapIntensity:.45}),im=new T.MeshPhysicalMaterial({color:'#5a2f14',roughness:.30,clearcoat:.55,clearcoatRoughness:.10,envMapIntensity:.45}),pm=new T.MeshPhysicalMaterial({color:'#060403',roughness:.30,clearcoat:.55,clearcoatRoughness:.10,envMapIntensity:.45}),lm=new T.MeshStandardMaterial({color:'#6a4b3c',roughness:.78}),R=.0100;this.augen=[];this.lid=[];
    for(const s of [1,-1]){const g=new T.Group();g.position.set(s*E[0],E[1],E[2]);const e=new T.Group();e.add(M(new T.SphereGeometry(R,28,20),am,false));const kap=(w,r,m)=>{const k=new T.SphereGeometry(r,28,10,0,7,0,w);k.rotateX(PI/2);e.add(M(k,m,false))};kap(.62,R*1.006,im);kap(.30,R*1.012,pm);g.add(e);const li=new T.Group();li.add(M(new T.SphereGeometry(R*1.07,26,12,0,7,0,PI/2),lm,false));g.add(li);const lu=new T.Group();lu.rotation.z=PI;const l2=M(new T.SphereGeometry(R*1.06,26,12,0,7,0,PI/2),lm,false);l2.rotation.x=-.62;lu.add(l2);g.add(lu);ko.add(g);this.augen.push(e);this.lid.push(li)}
    ko.scale.setScalar(1.16);this.kopf=ko;this.dran('k',ko,[0,.570,.028]);
    for(const n of ['l','r']){const s=n==='l'?1:-1,h=new T.Group(),q=M(G.ha,hautM);h.add(q);h.scale.set(s*-1,1,1);h.traverse(o=>{if(o.isMesh&&s>0)o.material=hautM});const gr=new T.Group();gr.add(h);this.k['ha_'+n].add(gr);this['h_'+n]=gr}
    this.gesicht()}
  // lid 0 zu … 1 offen; kiefer 0..1; blick [rechts-links, hoch]
  gesicht({lid=.8,kiefer=0,blick=[0,0]}={}){this.lid.forEach(l=>l.rotation.x=lerp(.75,-.62,lid));this.augen.forEach(e=>e.rotation.set(-blick[1],blick[0],0,'YXZ'));this.kief.rotation.x=.34*kiefer;this.uKi.value=.34*kiefer;return this}
  haltung({nick=0,dreh=0,neig=0,vor=0,atem=0}={}){this.null();this.k.ba.rotation.x=vor*.5;this.k.br.rotation.x=vor*.5+.012*atem;this.k.ne.rotation.set(nick*.35,dreh*.4,neig*.35);this.k.k.rotation.set(nick*.65-vor*.7,dreh*.6,neig*.65,'YXZ');this.updateMatrixWorld(true);return this}
  // Hand an Weltpunkt P (Griffmitte), finger/flaeche = Weltrichtungen
  arm(n,P,{finger,flaeche,ell}={}){const s=n==='l'?1:-1,f=(finger||this.r(0,-.3,1)).clone().normalize(),fl=(flaeche||this.r(0,-1,0)).clone();fl.addScaledVector(f,-fl.dot(f)).normalize();const sc=this.getWorldScale(V()).x,y=fl.clone().negate(),x=y.clone().cross(f),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f));const h=P.clone().sub(V(GH[0]*sc,GH[1]*sc,GH[2]*sc).applyQuaternion(q));this.ik('oa_'+n,'ua_'+n,h,ell||this.r(s*.8,-.5,-.6),[s*.6,-.2,-.8]);if(this.zuWeit>.01)console.warn('Affe Arm '+n+' '+(this.zuWeit*100|0)+' cm zu kurz');this.k['ha_'+n].quaternion.identity();this['h_'+n].quaternion.identity();this.updateMatrixWorld(true);const pq=this.k['ha_'+n].getWorldQuaternion(new T.Quaternion());this['h_'+n].quaternion.copy(pq.invert().multiply(q));this.updateMatrixWorld(true);return this}
  // Hände locker auf den Knien
  ruh(n){const s=n==='l'?1:-1;return this.arm(n,this.p(s*.165,.262,.165),{finger:this.r(-s*.1,-.45,1),flaeche:this.r(0,-1,-.3)})}
  mund(){this.updateMatrixWorld(true);return this.kopf.localToWorld(V(0,-.044,.108))}
  blickAuf(P,a=.8){this.updateMatrixWorld(true);const l=this.k.ne.parent.worldToLocal(P.clone()),h=V(0,.19,.03),d=l.sub(h);return{dreh:clamp(Math.atan2(d.x,d.z),-1.1,1.1)*a,nick:clamp(-Math.atan2(d.y,Math.hypot(d.x,d.z)),-.7,.8)*a}}
}
