// Der Pilzsammler (links roter Handschuh, rechts nackt), loser roter Handschuh, Weidenkorb. Füße folgen dem Gelände H.
import {T,V,lerp,clamp,zufall as zf,rausch,griffziel} from 'fakten3d';
import {Mensch} from 'mensch';
import * as W from 'welt';
import {H,steinpilz,LAUB} from './wald.js';import {nachnaehen} from './kleid.js';
export const ROT='#d3161f';
export const SCHUH='#6b4427';
const wink=a=>Math.atan2(Math.sin(a),Math.cos(a));
const filter=(g,sel)=>{const I=g.index,t=I.teil||[I.count,0],A=I.array,o=[],n=[0,0];for(const k of [0,1]){const a=k?t[0]:0,e=a+t[k];for(let i=a;i<e;i+=3)if(sel(A[i])&&sel(A[i+1])&&sel(A[i+2])){o.push(A[i],A[i+1],A[i+2]);n[k]+=3}}const N=new T.BufferAttribute(new A.constructor(o),1);N.teil=n;return N};
// Füße auf dem Gelände: jede Fußangabe ist Höhe über dem Boden bei p.y - m.position.y
export function aufGelaende(m,h=H){const f=Mensch.prototype.fuss;m.boden=h;m.fuss=function(n,z,o={}){const p=z.isVector3?z.clone():V(...z),hoch=p.y-m.position.y,g=m._gang;if(g){const q=n==='l'?1:-1,ph=g.ph+(n==='l'?0:.5),k=Math.floor(ph),u=ph-k,bx=.082*q,ort=(phi,lz)=>{const [x,zz,r]=g.pfad(m.gehWeg(phi-(n==='l'?0:.5)-g.p0,g.op)),c=Math.cos(r),s=Math.sin(r),e=m.scale.x;return[x+(bx*c+lz*s)*e,zz+(-bx*s+lz*c)*e,r]},L=g.op.laenge||.62,A=ort(k,.5*L);let dr=o.drehung??.14;
      if(u<.6){p.x=A[0];p.z=A[1];dr+=q*wink(A[2]-m.rotation.y)}else{const E=ort(k+.6,-.5*L),w=(u-.6)/.4,s=1-w*w*(3-2*w);p.x+=(A[0]-E[0])*s;p.z+=(A[1]-E[1])*s;dr+=q*wink(A[2]-E[2])*s}o={...o,drehung:dr}}
    p.y=h(p.x,p.z)+hoch-.006;return f.call(m,n,p,o)};
  m.stell=(x,z,dreh=0)=>{m.position.set(x,h(x,z),z);m.rotation.y=dreh;return m};
  // s = Weg in m, pfad(s) -> [x,z,Richtung]
  m.wandern=(s,pfad,op={})=>{const [x,z,r]=pfad(s);m.stell(x,z,r);m.updateMatrixWorld(true);const p0=op.phase||0,ph=m.gehPhase(s,op)+p0;m._gang={ph,p0,pfad,op};m.gehen(ph,op);m._gang=null;return m};
  // Stand mit freier Fußstellung: fuesse {l:[x,z,op], r:[…]} im Figurenraum
  m.stand=(t,{l=[.10,.02],r=[-.10,-.02],...op}={})=>{m.pose({atem:Math.sin(t*1.9),tief:.012,...op});m.fuss('l',m._p(l[0],l[3]||0,l[1]),l[2]||{});m.fuss('r',m._p(r[0],r[3]||0,r[1]),r[2]||{});return m};return m}
export function mann(b,extra={}){let F0=null;const P=Mensch.prototype,alt=P.verdecke;P.verdecke=function(fn){if(fn.length)F0=fn;return alt.call(this,fn)};let m;
  try{m=new Mensch({gesicht:'Bruno',alter:55,bart:'schnauz',haarfarbe:'#6e6358',groesse:1.80,hut:{form:'muetze',farbe:'#e3cf9f',bommel:true},teile:[{schnitt:'schnuerstiefel',farbe:SCHUH},{schnitt:'arbeitshose',farbe:'#6a5638',farbe_z:'#54432b',gewebe:'cord'},{schnitt:'handschuhe',farbe:ROT,farbe_z:'#b80f1a'},{schnitt:'hemdarbeit',farbe:'#d9c79c',muster:'karo',farbe2:'#6d7a45',gewebe:'baumwolle'},{schnitt:'jacke',farbe:'#2c5d78',farbe_z:'#24485c'}],...extra})}finally{P.verdecke=alt}
  b.s.add(m);aufGelaende(m);
  // rechter Handschuh weg, rechte Hand frei
  const G=m.teile.handschuhe,g=G.geometry,X=g.attributes.position;m.handschuhGeo=g;const voll=g.index;g.setIndex(filter(g,i=>X.getX(i)>0));
  const w=m._r('ha_r'),f=m.form.hand.r.f,Q=m.form.P,nackt=v=>{const x=Q[v*3]-w.x,y=Q[v*3+1]-w.y,z=Q[v*3+2]-w.z;return Q[v*3]<0&&Math.hypot(x,y,z)<.25&&x*f.x+y*f.y+z*f.z>-.045};
  if(F0){const q=v=>F0.some(k=>k(v))&&!nackt(v);q.key='ohneRechts_'+F0.map(k=>k.key).join();m.verdecke([q])}
  m.losGeo=voll;nachnaehen(m);return m}
// Loser Handschuh: aus dem rechten Handschuh der Figur gebacken. Ursprung = Bündchenrand Mitte, Finger nach -y, Handfläche +z
export function handschuh(b,m){const g=m.handschuhGeo,G=m.teile.handschuhe,X=g.attributes.position,rec=filter({index:m.losGeo},i=>X.getX(i)<0);
  m.position.set(0,0,0);m.rotation.set(0,0,0);m.pose({});m.finger('r',.10,{zei:.06,mit:.12,rin:.16,kle:.2,dau:.12,spreiz:.25});m.updateMatrixWorld(true);m.skelett.update();
  const ids=new Map(),I=[];for(let i=0;i<rec.teil[0];i++){const v=rec.array[i];if(!ids.has(v))ids.set(v,ids.size);I.push(ids.get(v))}
  const ha=m.k.ha_r,q=ha.getWorldQuaternion(new T.Quaternion()),o=ha.getWorldPosition(V()),f=m.form.hand.r.f.clone().applyQuaternion(q).normalize(),p=m.form.hand.r.p.clone().applyQuaternion(q);p.addScaledVector(f,-p.dot(f)).normalize();const d=f.clone().cross(p).normalize();
  const n=ids.size,R=new Float32Array(n*3),geo=new T.BufferGeometry(),v=V();const vs=[...ids.keys()];G.updateMatrixWorld(true);
  vs.forEach((k,i)=>{v.fromBufferAttribute(X,k);G.applyBoneTransform(k,v);v.sub(o);R[i*3]=v.dot(d);R[i*3+1]=-v.dot(f);R[i*3+2]=v.dot(p)});
  let top=-9,zm=0;for(let i=0;i<n;i++)top=Math.max(top,R[i*3+1]);let c=0,xm=0;for(let i=0;i<n;i++)if(R[i*3+1]>top-.02){zm+=R[i*3+2];xm+=R[i*3];c++}zm/=c;xm/=c;
  let lang=0;for(let i=0;i<n;i++){let x=R[i*3]-xm,y=R[i*3+1]-top,z=R[i*3+2];const u=clamp(-y/.20);z=(z-lerp(zm,.012,u))*lerp(.42,.62,u);z+=.0035*rausch(x*42,y*30,3);x*=1.03;R[i*3]=x;R[i*3+1]=y;R[i*3+2]=z;lang=Math.max(lang,-y)}
  for(const k in g.attributes){if(/position|normal|skin/.test(k))continue;const a=g.attributes[k],B=new a.array.constructor(n*a.itemSize);vs.forEach((s,i)=>{for(let j=0;j<a.itemSize;j++)B[i*a.itemSize+j]=a.array[s*a.itemSize+j]});geo.setAttribute(k,new T.BufferAttribute(B,a.itemSize,a.normalized))}
  const pa=new T.BufferAttribute(R.slice(),3);geo.setAttribute('position',pa);geo.setIndex(I);
  // Normalen über Nahtkopien glätten
  const key=new Map(),grp=new Int32Array(n);for(let i=0;i<n;i++){const s=Math.round(R[i*3]*4e4)+','+Math.round(R[i*3+1]*4e4)+','+Math.round(R[i*3+2]*4e4);if(!key.has(s))key.set(s,i);grp[i]=key.get(s)}
  const na=new T.BufferAttribute(new Float32Array(n*3),3);geo.setAttribute('normal',na);
  const normalen=()=>{const N=new Float32Array(n*3),A=pa.array;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b2=I[i+1]*3,c2=I[i+2]*3,ux=A[b2]-A[a],uy=A[b2+1]-A[a+1],uz=A[b2+2]-A[a+2],vx=A[c2]-A[a],vy=A[c2+1]-A[a+1],vz=A[c2+2]-A[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of [I[i],I[i+1],I[i+2]]){const e=grp[k]*3;N[e]+=x;N[e+1]+=y;N[e+2]+=z}}for(let i=0;i<n;i++){const e=grp[i]*3,l=Math.hypot(N[e],N[e+1],N[e+2])||1;na.array[i*3]=N[e]/l;na.array[i*3+1]=N[e+1]/l;na.array[i*3+2]=N[e+2]/l}na.needsUpdate=true};
  const mat=G.material.clone();mat.onBeforeCompile=G.material.onBeforeCompile;mat.customProgramCacheKey=G.material.customProgramCacheKey;mat.userData=G.material.userData;mat.side=T.DoubleSide;
  const K=new T.Mesh(geo,mat);K.castShadow=K.receiveShadow=true;K.frustumCulled=false;K.name='handschuh_lose';const grup=new T.Group();grup.add(K);b.s.add(grup);grup.lang=lang;
  // biege: Bogen in rad über die Länge (um die Daumenachse), seit: seitlich, falte: Bündchen zwischen den Fingern zusammengedrückt 0–1
  let letzte='';grup.form=({biege=0,seit=0,falte=0}={})=>{const s=biege.toFixed(4)+seit.toFixed(4)+falte.toFixed(3);if(s===letzte)return grup;letzte=s;const A=pa.array;for(let i=0;i<n;i++){let x=R[i*3],y=R[i*3+1],z=R[i*3+2];const u=-y/lang,fa=falte*Math.exp(-u*u*20.7);x*=1-.42*fa;z=z*(1-.45*fa)+fa*.010*Math.sin(x*120);
      if(biege){const a=biege*Math.max(0,u),L=u>0?lang/biege*Math.sin(a):-y*1,Z=u>0?lang/biege*(1-Math.cos(a)):0;const cz=Math.cos(a),sz=Math.sin(a);y=-L+z*sz*(u>0?1:0);z=Z*1+z*cz}
      if(seit){const a=seit*Math.max(0,u)*Math.max(0,u);const c1=Math.cos(a),s1=Math.sin(a),X1=x*c1-y*s1;y=x*s1+y*c1;x=X1}
      A[i*3]=x;A[i*3+1]=y;A[i*3+2]=z}pa.needsUpdate=true;normalen();return grup};grup.form({biege:.0001});
  // Lage: Bündchen an P, Finger in Richtung f, Handfläche in Richtung p
  grup.lege=(P,fr,pr)=>{const y=V(...(fr.isVector3?fr.toArray():fr)).normalize().negate(),z=V(...(pr.isVector3?pr.toArray():pr));z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z);grup.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));grup.position.copy(P.isVector3?P:V(...P));return grup};
  let zx=-9;for(let i=0;i<n;i++)zx=Math.max(zx,R[i*3+2]);grup.dick=zx;return grup}
// Weidenkorb. Ursprung = Griffmitte des Henkels, hängt nach unten; Henkelbogen in der z-Ebene
export function korb(b,{pilze=true}={}){const G=new T.Group(),B=new W.Bauer(b,3),LX=.125,LZ=.185,TI=.15,HE=.20,n=30;const y0=-HE-TI;const rad=(y,k)=>{const u=(y-y0)/TI;return[LX*(.80+.20*Math.sqrt(u))*k,LZ*(.82+.18*Math.sqrt(u))*k]};
  const F=['#b5834a','#a8743c','#c4955a','#9a6a38'];
  for(let r=0;r<13;r++){const y=y0+.006+r*(TI-.01)/12,P=[];for(let i=0;i<n*4;i++){const a=i/(n*4)*6.2832,[rx,rz]=rad(y,1+.022*Math.cos(a*n/2+(r%2)*Math.PI));P.push([Math.sin(a)*rx,y+.0012*Math.sin(a*7+r),Math.cos(a)*rz])}B.rohr(P,.0062,'holz:'+F[r%4],{zu:true,seg:n*4,rund:6,ton:(x,yy,z)=>.72+.35*zf(Math.round(Math.atan2(x,z)*n/3.14)+r*31,2)})}
  for(let i=0;i<n;i++){const a=i/n*6.2832,P=[];for(let k=0;k<=3;k++){const y=lerp(y0,-HE+.006,k/3),[rx,rz]=rad(y,1);P.push([Math.sin(a)*rx,y,Math.cos(a)*rz])}B.rohr(P,.0036,'holz:#8f6231',{seg:4,rund:5})}
  for(const s of [0,1]){const P=[];for(let i=0;i<72;i++){const a=i/72*6.2832,[rx,rz]=rad(-HE,1+.03*Math.cos(a*14+s*Math.PI));P.push([Math.sin(a)*rx,-HE+.004+.006*Math.sin(a*14+s*Math.PI),Math.cos(a)*rz])}B.rohr(P,.0075,'holz:'+F[s],{zu:true,seg:110,rund:7})}
  B.dreh([[0,y0],[LX*.8,y0+.002],[LX*.8,y0+.010],[0,y0+.012]],'holz:#8f6231',null,null,{seg:26,s:[1,1,LZ/LX]});
  for(const s of [-.007,0,.007]){const P=[];for(let i=0;i<=16;i++){const a=(i/16-.5)*Math.PI;P.push([s*Math.cos(i*1.3)*1+s*.4,-HE*1.0+Math.cos(a)*HE-.0,Math.sin(a)*LZ*1.0])}P[0][1]-=.05;P[16][1]-=.05;B.rohr(P,.0065,'holz:'+F[s?1:0],{seg:40,rund:7})}
  G.add(B.ende());
  if(pilze){const L=[[0,.052,.0,1.25,0,.12,.1],[.055,.035,-.075,.95,1,.5,.3],[-.05,.032,-.07,1.0,2,-.4,.5],[.045,.030,.085,.9,3,.3,-.6],[-.055,.034,.07,.95,4,-.5,-.3],[0,.02,-.12,.8,5,.8,0],[.0,.018,.125,.8,6,-.9,.2],[-.02,.0,.0,1,7,1,1],[.07,.012,.01,.8,8,0,1.1],[-.075,.012,0,.8,9,.2,-1.1]];for(const [x,y,z,s,i,rx,rz] of L){const p=steinpilz(b,{gr:s*.95,saat:i+1,pos:[x,-HE-.065+y,z],rot:[rx,i,rz],eltern:G})}}
  b.s.add(G);
  // an die Hand: P Griffpunkt, dreh = Richtung der Figur, px/pz Pendelwinkel
  G.haenge=(P,dreh=0,px=0,pz=0)=>{G.position.copy(P);G.rotation.set(px,dreh,pz,'YXZ');return G};return G}
// Korb hängt in der linken Faust
export function traegt(m,k,t,{vor=.0,ab=.24,px=0,pz=0,beuge=.05,arm=true}={}){if(arm)m._haengen('l',{vor,ab,beuge});m.finger('l',.78,{dau:.75});k.haenge(m.handpunkt('l',.080,.026,0),m.rotation.y,px,pz);return k}
export {griffziel};
