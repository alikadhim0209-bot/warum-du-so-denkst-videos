// Eigene Bausteine: wie neu_szenen.js, aber mit dem Hinweis REKONSTRUKTION. Dazu Schnitte innerhalb einer Szene:
// p.kk=[{w:Grad um das Motiv, n:Abstand-Faktor, y:Höhe, r:Motivabstand, f:Brennweiten-Faktor, x:Schwenk Grad, h:Neigung Grad}, …] gilt ab der Zeitmarke ^ (p.z[i]) der Reihe nach.
import*as T from'three';
import{reg as alt}from'/neu_szenen.js';import{film,foto,quelle,tag,tx,W,H,G,ss}from'/szenen.js';import{BLICK}from'/bau.js';
const RE=g=>tag(g,'REKONSTRUKTION',W-60,78,{a:'right'});
const welche=(t,p)=>{let i=-1;(p.z||[]).forEach((z,j)=>{if(t>=z&&j<(p.kk||[]).length)i=j});return i};
const blick=(q,u)=>cam=>{const r=q.r||2.4,v=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),m=cam.position.clone().addScaledVector(v,r),o=cam.position.clone().sub(m);o.applyAxisAngle(new T.Vector3(0,1,0),(q.w||0)*Math.PI/180);o.multiplyScalar(q.n||1);cam.position.copy(m).add(o);cam.position.y+=q.y||0;cam.lookAt(m);cam.rotateY((q.x||0)*Math.PI/180);cam.rotateX((q.h||0)*Math.PI/180);cam.fov*=(q.f||1)*(1-.05*u);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
export const reg=(S,C)=>{alt(S,C);const pc=S.pc,fo=S.foto;
 S['3d']=(g,t,d,p)=>{const i=welche(t,p),z0=i<0?0:p.z[i];try{if(i>=0)BLICK.f=blick(p.kk[i],(t-z0)/Math.max(d-z0,.1));film(g,C.O[p.f](t+(p.ab||0),p.dd||d,p.m,p))}finally{BLICK.f=null}RE(g);if(p.l)tag(g,p.l,60,78,{tc:G,o:ss(.3,1,t)})};
 // Foto mit zweitem Ausschnitt ab der Zeitmarke
 S.foto=(g,t,d,p)=>{const i=welche(t,p);if(i<0)return fo(g,t,d,{...p,z:undefined});const q={...p,voll:true,...p.kk[i]},t1=t-p.z[i],d1=Math.max(d-p.z[i],.1);if(q.f!==p.f&&p.kk[i].c===undefined)q.c=q.c2=null;fo(g,t1+.0,d1,q)};
 const text=CanvasRenderingContext2D.prototype.fillText;
 S.pc=(g,t,d,p)=>{g.fillText=function(s,...a){return text.call(this,s==='NACHGESTELLTE SZENE'?'REKONSTRUKTION':s,...a)};try{pc(g,t,d,p)}finally{delete g.fillText}};
};
