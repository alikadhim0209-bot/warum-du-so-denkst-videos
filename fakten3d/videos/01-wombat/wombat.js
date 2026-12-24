import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz} from 'sdf';
import {Tier,F,misch,ss,auge,kralle,merk} from './tier.js';
// Nacktnasenwombat, ~1 m lang, schaut nach +z
const vB=[[.115,.25,.2],[.135,.14,.17],[.125,.045,.21]],hB=[[.115,.24,-.27],[.14,.15,-.18],[.13,.045,-.275]];
export const korpus=(x,y,z)=>{const a=Math.abs(x);
  let d=ellipsoid(x,y,z,[0,.335,-.06],[.205,.195,.33]);d=smin(d,ellipsoid(x,y,z,[0,.33,-.29],[.198,.195,.185]),.1);d=smin(d,ellipsoid(x,y,z,[0,.32,.2],[.17,.165,.17]),.1);
  d=smin(d,kapsel(x,y,z,[0,.34,.25],[0,.355,.42],.135,.115),.08);
  d=smin(d,ellipsoid(x,y,z,[0,.365,.46],[.122,.102,.135]),.05);d=smin(d,ellipsoid(a,y,z,[.06,.325,.50],[.058,.056,.075]),.05);d=smin(d,ellipsoid(x,y,z,[0,.335,.585],[.066,.054,.065]),.045);d=smin(d,ellipsoid(x,y,z,[0,.292,.55],[.05,.026,.07]),.025);
  d=smax(d,-ellipsoid(a,y,z,[.081,.393,.560],[.0145,.0115,.015]),.014); // Augenmulde
  d+=.004*Math.exp(-(((y-.302-a*.12)/.005)**2))*(z>.5&&a<.06?1:0); // Maul
  let e=ellipsoid(a,y,z,[.088,.462,.405],[.030,.05,.018]);e=smax(e,-ellipsoid(a,y,z,[.09,.468,.426],[.019,.038,.016]),.008);d=smin(d,e,.022);
  const L=(q,r)=>smin(kapsel(a,y,z,q[0],q[1],r[0],r[1]),kapsel(a,y,z,q[1],q[2],r[1],r[2]),.03);
  d=smin(d,L(vB,[.078,.06,.05]),.05);d=smin(d,ellipsoid(a,y,z,[.127,.034,.245],[.05,.034,.062]),.03);
  d=smin(d,L(hB,[.1,.075,.05]),.05);d=smin(d,ellipsoid(a,y,z,[.134,.03,-.235],[.047,.031,.082]),.03);
  d=smin(d,kapsel(x,y,z,[0,.36,-.46],[0,.335,-.495],.02,.012),.02);
  return smax(d,.002-y,.01)};
const K={rumpf:[null,[0,.33,-.1],[0,.33,0],.17],becken:['rumpf',[0,.33,-.2],[0,.33,-.34],.16],brust:['rumpf',[0,.33,.06],[0,.33,.22],.15],hals:['brust',[0,.34,.24],[0,.35,.36],.11],kopf:['hals',[0,.355,.38],[0,.34,.58],.09],
  ohr_l:['kopf',[.085,.43,.41],[.09,.5,.405],.012,1],ohr_r:['kopf',[-.085,.43,.41],[-.09,.5,.405],.012,-1],schw:['becken',[0,.36,-.455],[0,.335,-.5],.005]};
for(const [n,s] of [['l',1],['r',-1]]){const m=p=>[p[0]*s,p[1],p[2]];K['vo_'+n]=['brust',m(vB[0]),m(vB[1]),.05,s];K['vu_'+n]=['vo_'+n,m(vB[1]),m(vB[2]),.04,s];K['vf_'+n]=['vu_'+n,m(vB[2]),[.127*s,.03,.29],.035,s];K['ho_'+n]=['becken',m(hB[0]),m(hB[1]),.06,s];K['hu_'+n]=['ho_'+n,m(hB[1]),m(hB[2]),.05,s];K['hf_'+n]=['hu_'+n,m(hB[2]),[.134*s,.03,-.17],.035,s]}
const NASE=[0,.348,.645];
const farbe=(A,B,Cc)=>(x,y,z,nx,ny,nz)=>{const s=.85+.25*rausch(x*30,y*30,z*30);let c=misch(A,B,clamp(.45+ny*.5+.35*rausch(x*7,y*7,z*7)));c=misch(c,Cc,ss(.2,.08,y)*.5);const a=Math.abs(x);
  if(z>.52)c=misch(c,[.05,.028,.018],ss(.60,.64,z)*.75);if(z>.4&&y>.445&&nz>.3)c=misch(c,[.30,.15,.12],ss(.45,.468,y)*ss(.505,.485,y)*ss(.026,.012,Math.abs(a-.09)));return[c[0]*s,c[1]*s,c[2]*s]};
export class Wombat extends Tier{
  constructor({dunkel=false,fell=70000,mat,name=''}={}){const A=F(dunkel?'#4a3a30':'#6b5240'),B=F(dunkel?'#7d6858':'#9d8068'),Cc=F('#3a2a20'),fa=farbe(A,B,Cc);
    super({name:'wombat'+dunkel+fell+name,f:korpus,box:[[-.24,-.01,-.54],[.24,.54,.68]],s:.0095,knochen:K,bl:.075,farbe:fa,mat,
      fell:fell?{n:fell,dichte:(x,y,z)=>z>.5?6:z>.34?4:y<.13?2.2:1,breit:.0032,steh:.42,wirr:.4,krumm:.3,wurzel:.5,l:(x,y,z)=>{const a=Math.abs(x);if(Math.hypot(a-.08,y-.396,(z-.562))<.0165)return 0;if(z>.61&&y>.318)return 0;let l=.034;if(z>.36)l=.017+.014*ss(.46,.36,z);if(z>.53)l=.017-.006*ss(.53,.6,z);if(y>.445&&z>.38)l=.009;if(y<.14)l=.018;if(y<.05)l=.009;if(y<.014)l=0;return l},
        kamm:(x,y,z,nx,ny)=>z>.36?[x*1.5,(y-.35)*1.2,-1]:(y<.2||z<-.36)?[x*.6,-1,-.25]:[x*.3,-.45+ny*.2,-1]}:null});
    const leder=merk('leder',()=>new T.MeshPhysicalMaterial({color:'#2b211e',roughness:.42,clearcoat:.35,bumpScale:1}));
    const ng=merk('wnase',()=>netz((x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(x,y,z,[0,.35,.632],[.05,.034,.026]);d=smin(d,ellipsoid(x,y,z,[0,.374,.61],[.034,.016,.03]),.02);d=smax(d,-ellipsoid(a,y,z,[.024,.345,.66],[.0085,.012,.012]),.006);d=smax(d,-kapsel(x,y,z,[0,.345,.664],[0,.31,.655],.0025),.004);return d+.0005*rausch(x*330,y*330,z*330)},[[-.07,.3,.56],[.07,.41,.68]],.0032));
    this.nase=this.dran('kopf',new T.Mesh(ng,leder));this.nase.position.set(-K.kopf[1][0],-K.kopf[1][1],-K.kopf[1][2]);
    this.augen=[1,-1].map(s=>{const g=auge(.0138,{farbe:'#3a1f0e',pupille:'gross'});this.dran('kopf',g,[.0800*s,.3945,.5545]);g.rotation.set(-.12,.62*s,0);
      const lid=new T.Mesh(new T.SphereGeometry(.0150,24,12,0,6.2832,0,Math.PI/2),new T.MeshStandardMaterial({color:'#5b4433',roughness:.95,side:T.DoubleSide}));g.add(lid);g.lid=lid;return g});
    const km=merk('wkr',()=>new T.MeshPhysicalMaterial({color:'#d8c6a4',roughness:.35,clearcoat:.4}));
    for(const [n,s] of [['l',1],['r',-1]]){for(let i=0;i<5;i++){const x=(i-2)*.0185,k=kralle(.042-Math.abs(i-2)*.004,.0085,km,.35);this.dran('vf_'+n,k,[.127*s+x,.03,.296-Math.abs(i-2)*.009],[.12,(i-2)*.12,0])}
      for(let i=0;i<4;i++){const x=(i-1.5)*.02,k=kralle(.032,.007,km,.35);this.dran('hf_'+n,k,[.134*s+x,.025,-.162-Math.abs(i-1.5)*.007],[.12,(i-1.5)*.12,0])}}
    this.lid(1)}
  lid(o){for(const a of this.augen)a.lid.rotation.x=lerp(1.35,-.62,o);return this}
  blinzeln(t){const p=(t+.6)%2.7;return p<.18?Math.abs(p-.09)/.09:1}
  // Füße auf Boden; ph = Gangphase (null = stehen), v: Schrittlänge je Zyklus
  gang(ph=null,{hub=.045,schritt=.22,heben={}}={}){const q=this.getWorldQuaternion(new T.Quaternion()),off={hl:0,vl:.25,hr:.5,vr:.75};this.updateMatrixWorld(true);
    for(const e of ['h','v'])for(const [n,s] of [['l',1],['r',-1]]){const R=e==='v'?vB[2]:hB[2];let dz=0,dy=heben[e+n]||0;if(ph!==null){const p=((ph+off[e+n])%1+1)%1,st=.65;if(p<st)dz=schritt*st*(.5-p/st);else{const u=(p-st)/(1-st);dz=schritt*st*(-.5+u*u*(3-2*u));dy=hub*Math.sin(u*Math.PI)}}
      this.ik(e+'o_'+n,e+'u_'+n,this.p(R[0]*s,R[1]+dy,R[2]+dz),V(.15*s,.2,e==='v'?-1:1).applyQuaternion(q),[0,.1,e==='v'?-1:1]);this.welt(e+'f_'+n,q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(dy*5,0,0))))}return this}
  laufen(ph,o={}){const k=this.k,w=ph*2*Math.PI;k.rumpf.position.y=.33+.007*Math.sin(w*2);k.becken.rotation.y=.07*Math.sin(w);k.becken.rotation.z=.05*Math.sin(w);k.brust.rotation.y=-.08*Math.sin(w);k.hals.rotation.x=.12+.05*Math.sin(w*2+1);k.kopf.rotation.x=.03*Math.sin(w*2);return this.gang(ph,o)}
  static SCHRITT=.22;
}
// Kot: dunkel, erdig, mit Grasfasern (Muster aus der Ruhelage im Shader)
export const kotMat=()=>merk('kotm',()=>{const m=new T.MeshStandardMaterial({color:'#4b3521',roughness:.94});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK;float hk(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}float nk(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hk(i),hk(i+vec3(1,0,0)),f.x),mix(hk(i+vec3(0,1,0)),hk(i+vec3(1,1,0)),f.x),f.y),mix(mix(hk(i+vec3(0,0,1)),hk(i+vec3(1,0,1)),f.x),mix(hk(i+vec3(0,1,1)),hk(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>','#include <color_fragment>\nfloat k1=nk(vK*7.),k2=nk((mat3(.80,.36,.48,-.60,.48,.64,0.,-.80,.60)*vK)*vec3(8.,44.,14.)+k1*5.),k3=nk((mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*vK)*vec3(42.,9.,15.)+k1*5.),k4=nk(vK*60.);diffuseColor.rgb*=.55+.7*k1+.35*(k4-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.22,.10),smoothstep(.74,.86,max(k2,k3))*.42);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float h=(k4*.5+k2*.5+k1)*.0016*length(sx)/max(length(dFdx(vK)),1e-5)*28.;float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.8);}')};return m});
// Wombatwürfel mit abgerundeten Kanten, leicht unregelmäßig
export function wuerfel(b,gr=.05,pos,saat=0,eltern){const g=merk('wuerf'+(saat%5),()=>{const s=saat%5;return netz((x,y,z)=>{const h=[.5+.05*rausch(s*3,1,1),.46+.05*rausch(s*5,2,2),.5],r=.13;const q=[x,y,z].map((v,i)=>Math.abs(v+.05*rausch(y*1.5+s,x*1.5,z*1.5+i))-h[i]+r);let d=Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r;return d+.022*rausch(x*5+s*7,y*5,z*5)+.012*rausch(x*16,y*16+s,z*16)},[[-.68,-.68,-.68],[.68,.68,.68]],.045)});
  const f=merk('wuerfm',()=>kotMat());const m=b.netz(g,f,pos,null,eltern);m.scale.setScalar(gr);return m}
