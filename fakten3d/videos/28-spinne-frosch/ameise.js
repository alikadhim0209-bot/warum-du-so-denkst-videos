// Ameisen als Instanzen: Kopf mit Kiefern und geknickten Fühlern, Brust, Stielchen, Hinterleib; sechs Beine an der Brust, Dreifußgang.
// Länge 1 (Kopf nach +z), steht auf y=0; Maßstab je Ameise über s.
import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {F,misch,ss,merk,halme,fellMat} from './tier.js';
const YK=.235;
function leib(x,y,z){const a=Math.abs(x);y-=YK;let d=ellipsoid(x,y,z,[0,.035,.345],[.108,.082,.125]);d=smin(d,ellipsoid(a,y,z,[.050,.040,.275],[.052,.060,.060]),.03);
  d=smin(d,kapsel(x,y,z,[0,.02,.24],[0,.015,.16],.030),.02);d=smin(d,ellipsoid(x,y,z,[0,.035,.105],[.066,.074,.095]),.03);d=smin(d,ellipsoid(x,y,z,[0,.010,-.055],[.052,.056,.105]),.035);
  d=smin(d,kapsel(x,y,z,[0,-.012,-.15],[0,-.012,-.225],.019),.012);d=smin(d,ellipsoid(x,y,z,[0,.022,-.185],[.028,.048,.022]),.014);d=smin(d,ellipsoid(x,y,z,[0,.028,-.375],[.115,.112,.165]),.012);
  if(z<-.24)d+=.0032*Math.max(0,Math.cos((z+.24)*2*Math.PI/.075))**6;return d}
const kief=(x,y,z)=>{const a=Math.abs(x);let d=9;const P=[[.055,YK+.005,.44],[.075,YK-.005,.50],[.045,YK-.012,.555],[.008,YK-.012,.572]],R=[.020,.019,.014,.005];for(let i=0;i<3;i++)d=smin(d,kapsel(a,y,z,P[i],P[i+1],R[i],R[i+1]),.01);return d};
const rohr=(P,R,s=6)=>{const K=new T.CatmullRomCurve3(P.map(p=>V(...p)),false,'catmullrom',.25),g=new T.TubeGeometry(K,14,1,s,false),p=g.attributes.position;for(let i=0;i<=14;i++){const c=K.getPointAt(i/14),u=i/14*(R.length-1),k=Math.min(R.length-2,Math.floor(u)),r=lerp(R[k],R[k+1],u-k);for(let j=0;j<=s;j++){const q=i*(s+1)+j;p.setXYZ(q,c.x+(p.getX(q)-c.x)*r,c.y+(p.getY(q)-c.y)*r,c.z+(p.getZ(q)-c.z)*r)}}g.computeVertexNormals();return g};
const eins=l=>{const P=[],N=[],C=[],I=[];let o=0;for(const g of l){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array);const n=g.attributes.position.count;for(const i of g.index.array)I.push(i+o);o+=n}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g};
const ROT=F('#5a2614'),DU=F('#1d0d08'),HE=F('#9a4a24');
const fb=(x,y,z)=>misch(misch(ROT,HE,clamp(.3+.5*rausch(x*14,y*14,z*14))),DU,Math.max(ss(-.22,-.30,z)*.85,Math.exp(-((Math.hypot(Math.abs(x)-.094,(y-YK-.055),(z-.355))/.021)**4))));
const geo=()=>merk('am',()=>{const a=faerben(netz(leib,[[-.14,.06,-.57],[.14,.40,.50]],.0088),fb),h=halme(a,{n:420,l:()=>.034,breit:.0035,kamm:()=>[0,.2,-1],steh:1,wirr:.5,farbe:()=>F('#c58a55')});
  const k=faerben(netz(kief,[[-.11,.19,.41],[.11,.27,.59]],.0065),()=>misch(ROT,DU,.5));
  const fu=[];for(const s of[1,-1]){fu.push(faerben(rohr([[.035*s,YK+.05,.45],[.10*s,YK+.15,.50],[.155*s,YK+.20,.56]],[.011,.010,.012]),()=>ROT),faerben(rohr([[.155*s,YK+.20,.56],[.15*s,YK+.12,.68],[.12*s,YK-.02,.80]],[.010,.012,.016,.008]),()=>HE))}
  const B=[[.045,.10,.62],[.05,.0,0],[.04,-.09,-.62]].map(([x,z,w],i)=>{const l=[1,1.02,1.22][i],Q=[[0,0,0],[.05,-.012,0],[.19*l,.125,0],[.33*l,-.085,0],[.385*l,-YK+.013,0],[.45*l,-YK+.010,0]];const g=eins([faerben(rohr(Q.slice(0,3),[.026,.016,.024,.014]),()=>ROT),faerben(rohr(Q.slice(2,5),[.014,.017,.012,.008]),()=>misch(ROT,DU,.3)),faerben(rohr(Q.slice(4),[.008,.009,.005]),()=>HE)]);return{g,x,z,w}});
  return{k:eins([a,k,...fu]),h,B}});
export class Ameisen{
  // n Ameisen; setze(fn) mit fn(i)->{p:[x,y,z],gier,s,weg,nick?,roll?,wild?} oder null
  constructor(eltern,n){const G=geo(),m=merk('amm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.34,clearcoat:.55,clearcoatRoughness:.25}));this.n=n;const I=(g,mat,k,sch=true)=>{const q=new T.InstancedMesh(g,mat,k);q.castShadow=sch;q.receiveShadow=true;q.frustumCulled=false;eltern.add(q);return q};
    this.k=I(G.k,m,n);this.h=I(G.h,fellMat(),n,false);this.b=G.B.map(b=>I(b.g,m,n*2));this.G=G}
  setze(fn){const A=new T.Object3D(),L=new T.Object3D(),N=new T.Matrix4().makeScale(0,0,0),M=new T.Matrix4();A.rotation.order=L.rotation.order='YXZ';
    for(let i=0;i<this.n;i++){const q=fn(i);if(!q){this.k.setMatrixAt(i,N);this.h.setMatrixAt(i,N);for(const b of this.b){b.setMatrixAt(i*2,N);b.setMatrixAt(i*2+1,N)}continue}
      const ph=(q.weg||0)/(q.s*.46);A.position.set(q.p[0],q.p[1]+.010*q.s*Math.sin(ph*4*Math.PI),q.p[2]);if(q.quat)A.quaternion.copy(q.quat);else A.rotation.set((q.nick||0)+.02*Math.sin(ph*6.283),(q.gier||0)+.05*Math.sin(ph*6.283),q.roll||0);A.scale.setScalar(q.s);A.updateMatrix();this.k.setMatrixAt(i,A.matrix);this.h.setMatrixAt(i,A.matrix);
      this.G.B.forEach((b,j)=>{for(const r of[0,1]){const s=r?-1:1,f=((ph+((j+r)%2?.5:0))%1+1)%1,st=.55;let a,h=0;if(f<st)a=.5-f/st;else{const u=(f-st)/(1-st);a=-.5+u*u*(3-2*u);h=Math.sin(u*Math.PI)}if(q.wild){a+=.8*Math.sin(q.wild*17+j*2+r);h=.5+.5*Math.sin(q.wild*23+j+r*3)}
        L.position.set(b.x*s,YK-.012,b.z);L.rotation.set(0,(r?Math.PI:0)-s*(b.w+a*.75),h*.34);L.updateMatrix();M.multiplyMatrices(A.matrix,L.matrix);this.b[j].setMatrixAt(i*2+r,M)}})}
    for(const x of[this.k,this.h,...this.b])x.instanceMatrix.needsUpdate=true}
}
