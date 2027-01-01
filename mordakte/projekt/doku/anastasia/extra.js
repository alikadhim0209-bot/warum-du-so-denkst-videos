// Eigene Bausteine: wie neu_szenen.js, aber mit dem Hinweis REKONSTRUKTION. Dazu Schnitte innerhalb einer Szene:
// p.kk=[{w:Grad um das Motiv, n:Abstand-Faktor, y:Höhe, r:Motivabstand, f:Brennweiten-Faktor, x:Schwenk Grad, h:Neigung Grad}, …] gilt ab der Zeitmarke ^ (p.z[i]) der Reihe nach.
import*as T from'three';
import{reg as alt}from'/neu_szenen.js';import{IMG,film,foto,quelle,tag,tx,W,H,G,ss}from'/szenen.js';import{BLICK}from'/bau.js';
const RE=g=>tag(g,'REKONSTRUKTION',W-60,78,{a:'right'});
const welche=(t,p)=>{let i=-1;(p.z||[]).forEach((z,j)=>{if(t>=z&&j<(p.kk||[]).length)i=j});return i};
const blick=(q,u)=>cam=>{const r=q.r||2.4,v=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),m=cam.position.clone().addScaledVector(v,r),o=cam.position.clone().sub(m);o.applyAxisAngle(new T.Vector3(0,1,0),(q.w||0)*Math.PI/180);o.multiplyScalar(q.n||1);cam.position.copy(m).add(o);cam.position.y+=q.y||0;cam.lookAt(m);cam.rotateY((q.x||0)*Math.PI/180);cam.rotateX((q.h||0)*Math.PI/180);cam.fov*=(q.f||1)*(1-.05*u);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
export const reg=(S,C)=>{alt(S,C);const pc=S.pc,fo=S.foto;
 S['3d']=(g,t,d,p)=>{const i=welche(t,p),z0=i<0?0:p.z[i];try{if(i>=0)BLICK.f=blick(p.kk[i],(t-z0)/Math.max(d-z0,.1));film(g,C.O[p.f](t+(p.ab||0),p.dd||d,p.m,p))}finally{BLICK.f=null}RE(g);if(p.l)tag(g,p.l,60,78,{tc:G,o:ss(.3,1,t)})};
 // Foto mit zweitem Ausschnitt ab der Zeitmarke
 // Hochformat und kleine alte Abzüge stehen als Bild im Raum (nie unscharf aufgeblasen), die Schrift bekommt links Platz.
 const teil={},art=f=>{const im=IMG[f];if(!im)throw Error('Foto '+f);const hoch=im.width/im.height<1.15,klein=im.width<700;return hoch||klein?{voll:false,cx:hoch?.67:.6,bw:hoch?900:1120}:{voll:true}};
 const schnitt=(f,q)=>{const k=f+'|'+(q.z||1.3)+(q.x??.5)+(q.y??.2);if(!teil[k]){const im=IMG[f],z=q.z||1.3,w=im.width/z,h=im.height/z,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,(im.width-w)*(q.x??.5),(im.height-h)*(q.y??.2),w,h,0,0,w,h);c.q=im.q;IMG[k]=c;teil[k]=1}return k};
 S.foto=(g,t,d,p)=>{const i=welche(t,p);if(i<0)return fo(g,t,d,{...p,z:undefined,...art(p.f)});const n=p.kk[i],f=n.f||p.f,A=art(f),q={...p,z:undefined,...n,...A,f};if(f!==p.f&&n.c===undefined)q.c=q.c2=null;if(!A.voll){q.f=schnitt(f,n);q.z=q.x=q.y=undefined}fo(g,t-p.z[i]+(q.c===p.c&&q.c?9:0),Math.max(d-p.z[i],.1),{...q,zz:q.c===p.c&&q.c?0:q.zz})};
 const text=CanvasRenderingContext2D.prototype.fillText;
 S.pc=(g,t,d,p)=>{g.fillText=function(s,...a){return text.call(this,s==='NACHGESTELLTE SZENE'?'REKONSTRUKTION':s,...a)};try{pc(g,t,d,p)}finally{delete g.fillText}};
};
