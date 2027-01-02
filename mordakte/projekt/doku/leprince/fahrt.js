// Kamerafahrt je Einstellung (Regel 31, zentrale/kamera.md): genau eine der 12 Bewegungen, gleichmäßig über die ganze Einstellung, nie Stillstand.
// Schnittplan: p.fahrt={n:Name, a:Anfang, l:Länge, r:Abstand zum Motiv, v:Stärke}. Auch crippen/ nutzt diese Datei.
import*as T from'three';import{BLICK}from'/bau.js';
const V=T.Vector3,UP=new V(0,1,0),m=(a,b,u)=>a+(b-a)*u;
// w = Grad um das Motiv · n = Abstand · y = Höhe (Anteil am Abstand) · s = seitlich (Anteil) · h = Kippen in Grad
const B={
 'Dolly In':(u,v)=>({n:m(1+.15*v,1-.15*v,u)}),
 'Backward Orbit':(u,v)=>({w:m(-11*v,11*v,u),n:m(1-.08*v,1+.14*v,u)}),
 'Vertical Arc':(u,v)=>({e:m(-9*v,11*v,u)}),
 'Crane Down':(u,v)=>({y:m(.34*v,-.02*v,u)}),
 'Tilt':(u,v)=>({h:m(7*v,-3*v,u)}),
 'Side Tracking':(u,v)=>({s:m(-.15*v,.15*v,u)}),
 'Backward Tracking':(u,v)=>({n:m(1-.07*v,1+.1*v,u)}),
 'Drone':(u,v)=>({y:m(.3*v,.12*v,u),n:m(1.14,1-.1*v,u),w:m(-5*v,5*v,u)}),
 'FPV':(u,v)=>({n:m(1+.3*v,1-.32*v,u)}),
};
export const mitFahrt=f=>(t,d,mo,p={})=>{const q=p.fahrt;if(!q)return f(t,d,mo,p);const alt=BLICK.f,u=Math.min(1,Math.max(0,(t-q.a)/q.l));if(!B[q.n])throw Error('Kamerafahrt '+q.n);const b=B[q.n](u,q.v??1),r=q.r||2.4;
 BLICK.f=(cam,X)=>{alt&&alt(cam,X);const e=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ'),rollen=e.z,f=new V(0,0,-1).applyQuaternion(cam.quaternion),z=cam.position.clone().addScaledVector(f,r),o=cam.position.clone().sub(z);
  if(b.w)o.applyAxisAngle(UP,b.w*Math.PI/180);if(b.e){const s=new V().crossVectors(UP,o).normalize();o.applyAxisAngle(s,-b.e*Math.PI/180)}o.multiplyScalar(b.n||1);cam.position.copy(z).add(o);cam.position.y+=(b.y||0)*r;cam.lookAt(z);
  if(b.s)cam.position.addScaledVector(new V(1,0,0).applyQuaternion(cam.quaternion),b.s*r);if(b.h)cam.rotateX(b.h*Math.PI/180);cam.rotateZ(rollen);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
 try{return f(t,d,mo,p)}finally{BLICK.f=alt}};
