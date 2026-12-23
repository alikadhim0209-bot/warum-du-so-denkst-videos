// Berechneter Sprint: Fuß steht beim Bodenkontakt fest, Beine per Zwei-Knochen-IK, Arme gegengleich.
import*as T from'three';
const PI=Math.PI,V=T.Vector3,Q=T.Quaternion,X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1),rad=PI/180;
export const TAKT=.56,TEMPO=5;const ST=.31;
const kurve=(K,p)=>{p=((p%1)+1)%1;const n=K.length;let i=0;while(i<n-1&&p>=K[i+1][0])i++;const g=j=>{const w=Math.floor(j/n),k=K[((j%n)+n)%n];return[k[0]+w,...k.slice(1)]};const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=c[0]-b[0],u=(p-b[0])/h,o=[];for(let k=1;k<b.length;k++){const m0=(c[k]-a[k])/(c[0]-a[0])*h,m1=(d[k]-b[k])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1)}return o};
// Fersenhub in Grad
const PITCH=[[0,-4],[.08,0],[.16,6],[.24,24],[ST,46],[.40,72],[.52,78],[.66,48],[.80,14],[.92,-8]];
const B0=.40;const ferse=(p,s)=>{const a=kurve(PITCH,p)[0]*rad,f=.135*s,h=.085*s;return[-f*Math.cos(a)+h*Math.sin(a),f*Math.sin(a)+h*Math.cos(a)]};
const stand=(p,s)=>{const[x,y]=ferse(p,s);return[B0*s-TEMPO*TAKT*p+x,y]};
let KN={};const weg=s=>{const k=s.toFixed(3);if(KN[k])return KN[k];const K=[];for(let i=0;i<=8;i++){const p=ST*i/8;K.push([p,...stand(p,s)])}for(const[p,x,y]of[[.41,-.60,.33],[.51,-.46,.47],[.61,-.16,.47],[.71,.15,.41],[.81,.38,.33],[.91,.44,.19]])K.push([p,x*s,y*s]);return KN[k]=K};
function init(a){const S=a.scene,pos=S.position.clone(),rot=S.quaternion.clone(),par=S.parent;par?.remove(S);S.position.set(0,0,0);S.quaternion.identity();a.mix.stopAllAction();S.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose()});S.updateMatrixWorld(true);
 const b={},q={},w={};S.traverse(o=>{if(o.isBone){b[o.name]=o;q[o.name]=o.getWorldQuaternion(new Q);w[o.name]=o.getWorldPosition(new V)}});
 const auf=(von,nach,ziel)=>new Q().setFromUnitVectors(w[nach].clone().sub(w[von]).normalize(),ziel);const DN=new V(0,-1,0),A={};for(const s of['Left','Right']){A[s+'UpLeg']=auf(s+'UpLeg',s+'Leg',DN);A[s+'Leg']=auf(s+'Leg',s+'Foot',DN);A[s+'Arm']=auf(s+'Arm',s+'ForeArm',DN);A[s+'ForeArm']=auf(s+'ForeArm',s+'Hand',DN);const tb=w[s+'ToeBase'].clone().sub(w[s+'Foot']);tb.y=0;A[s+'Foot']=new Q().setFromUnitVectors(tb.normalize(),Z)}
 const L=w.LeftUpLeg.distanceTo(w.LeftLeg),U=w.LeftLeg.distanceTo(w.LeftFoot);const r={b,q,w,A,L,U,s:(L+U)/.86,li:Math.sign(w.LeftUpLeg.x),bones:[]};S.traverse(o=>{if(o.isBone)r.bones.push(o)});par?.add(S);S.position.copy(pos);S.quaternion.copy(rot);return r}
const R=(ax,g)=>new Q().setFromAxisAngle(ax,g);
export function sprint(a,t){const r=a.sp||(a.sp=init(a));if(a.cur!=='sprint'){a.mix.stopAllAction();a.cur='sprint'}const p=((t/TAKT)%1+1)%1,{b,q,w,A,s}=r,D={};
 const sw=Math.sin(2*PI*(p+.02)),lean=[9,12,15,17,9,3];const by=-7*rad*Math.cos(2*PI*(p-.02))*r.li,oy=10*rad*Math.cos(2*PI*(p-.02))*r.li;
 ['Hips','Spine','Spine1','Spine2','Neck','Head'].forEach((n,i)=>{const yaw=[by,by*.4+oy*.1,oy*.5,oy,oy*.35,0][i],roll=[2.5,1.5,0,-1.5,-.5,0][i]*rad*Math.cos(2*PI*(p-.14))*r.li;D[n]=R(Y,yaw).multiply(R(Z,roll)).multiply(R(X,lean[i]*rad))});
 for(const S of['Left','Right'])D[S+'Shoulder']=D.Spine2;
 const H=(.888+.018*-Math.cos(4*PI*(p-.13)))*s;const mit=w.LeftUpLeg.clone().add(w.RightUpLeg).multiplyScalar(.5);
 for(const[S,o]of[['Left',0],['Right',.5]]){const f=p+o,sd=S==='Left'?r.li:-r.li,off=w[S+'UpLeg'].clone().sub(mit).applyQuaternion(D.Hips);const[tx,ty]=kurve(weg(s),f);let dz=tx-off.z,dy=H+off.y-ty,d=Math.hypot(dz,dy);const M=(r.L+r.U)*.997;if(d>M){d=M}const w0=Math.atan2(dz,dy),c1=Math.acos(Math.min(1,(r.L*r.L+d*d-r.U*r.U)/(2*r.L*d))),c2=Math.acos(Math.max(-1,Math.min(1,(r.L*r.L+r.U*r.U-d*d)/(2*r.L*r.U))));const hi=w0+c1,kn=hi-(PI-c2),ad=R(Z,-sd*.055);
  D[S+'UpLeg']=ad.clone().multiply(R(X,-hi)).multiply(A[S+'UpLeg']);D[S+'Leg']=ad.clone().multiply(R(X,-kn)).multiply(A[S+'Leg']);const pi=kurve(PITCH,f)[0]*rad;D[S+'Foot']=R(X,pi).multiply(A[S+'Foot']);const st=((f%1)+1)%1;const zeh=st>.1&&st<.4?Math.max(0,1-Math.abs(st-.27)/.13):0;D[S+'ToeBase']=R(X,pi*(1-.8*zeh)).multiply(A[S+'Foot']);D[S+'Toe_End']=D[S+'ToeBase'];
  // Arme: gegengleich zum Bein
  const k=-Math.cos(2*PI*(f-.0)),ob=(-19+38*k)*rad,el=(101+9*k)*rad,rump=D.Spine2.clone();const ab=R(Z,sd*(.17-.05*k));D[S+'Arm']=R(Y,oy*.6).multiply(ab).multiply(R(X,-ob)).multiply(A[S+'Arm']);const vor=R(Y,oy*.6).multiply(R(Y,-sd*(.16+.2*Math.max(0,k)))).multiply(R(Z,sd*.06)).multiply(R(X,-(ob+el)));D[S+'ForeArm']=vor.clone().multiply(A[S+'ForeArm']);D[S+'Hand']=vor.clone().multiply(A[S+'ForeArm']);
  for(const o of r.bones){const m=o.name.match(new RegExp('^'+S+'Hand(Thumb|Index|Middle|Ring|Pinky)(\\d)'));if(m){const c=m[1]==='Thumb'?[8,18,24,24][m[2]-1]:[70,150,195,195][m[2]-1];D[o.name]=vor.clone().multiply(R(Z,-sd*c*rad)).multiply(A[S+'ForeArm'])}}}
 // Weltdrehungen in lokale umrechnen
 const wq=new Map();for(const o of r.bones){const P=o.parent,pw=P.isBone?wq.get(P):(r.pq||(r.pq=(()=>{const x=new Q();const kette=[];let n=P;while(n&&n!==a.scene){kette.unshift(n);n=n.parent}for(const k of kette)x.multiply(k.quaternion);return x})()));const g=D[o.name]?D[o.name].clone().multiply(q[o.name]):null;if(g){o.quaternion.copy(pw.clone().invert().multiply(g));wq.set(o,g)}else wq.set(o,pw.clone().multiply(o.quaternion))}
 const off=mit.clone().sub(w.Hips).applyQuaternion(D.Hips),z=new V(mit.x,H,0).sub(off);if(!r.hm){a.scene.updateMatrixWorld(true);r.hm=new T.Matrix4().copy(a.scene.matrixWorld).invert().multiply(b.Hips.parent.matrixWorld).invert()}b.Hips.position.copy(z.applyMatrix4(r.hm));a.scene.updateMatrixWorld(true)}
