// Eigene Bausteine: wie neu_szenen.js, aber mit dem Hinweis REKONSTRUKTION. Dazu Schnitte innerhalb einer Szene:
// p.kk=[{w:Grad um das Motiv, n:Abstand-Faktor, y:Höhe, r:Motivabstand, f:Brennweiten-Faktor, x:Schwenk Grad, h:Neigung Grad}, …] gilt ab der Zeitmarke ^ (p.z[i]) der Reihe nach.
import*as T from'three';
import{reg as alt}from'/neu_szenen.js';import{IMG,film,foto,quelle,tag,tx,W,H,G,ss}from'/szenen.js';import{BLICK}from'/bau.js';
const RE=g=>tag(g,'REKONSTRUKTION',W-60,78,{a:'right'});
const welche=(t,p)=>{let i=-1;(Array.isArray(p.z)?p.z:[]).forEach((z,j)=>{if(t>=z&&j<(p.kk||[]).length)i=j});return i};
// Kamera-Regel 31: jede Einstellung genau eine benannte Bewegung (p.kb / q.kb): dolly, side, orbit, crane, tilt. Nie still, nie Wackeln.
const se=u=>{u=Math.max(0,Math.min(1,u));return .25*u+.75*(u*u*(3-2*u))};
const B={dolly:u=>({n:1.06-.14*u}),side:(u,v)=>({s:v*(.5-u)*.16}),orbit:(u,v)=>({w:v*(u-.5)*9,n:.96+.1*u}),crane:u=>({y:.13*(1-u),h:0}),tilt:(u,v)=>({h:v*(.5-u)*4.5})};
const blick=(q,kb,v,u0)=>cam=>{const u=se(u0),b=B[kb](u,v),r=q.r||2.4,V=T.Vector3,f=new V(0,0,-1).applyQuaternion(cam.quaternion),m=cam.position.clone().addScaledVector(f,r),o=cam.position.clone().sub(m);o.applyAxisAngle(new V(0,1,0),((q.w||0)+(b.w||0))*Math.PI/180);o.multiplyScalar((q.n||1)*(b.n||1));cam.position.copy(m).add(o);cam.position.y+=(q.y||0)+(b.y||0)*r/2;cam.lookAt(m);if(b.s)cam.position.addScaledVector(new V(1,0,0).applyQuaternion(cam.quaternion),b.s*r);cam.rotateY((q.x||0)*Math.PI/180);cam.rotateX(((q.h||0)+(b.h||0))*Math.PI/180);cam.fov*=(q.f>0?q.f:1);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
export const reg=(S,C)=>{alt(S,C);const pc=S.pc,fo=S.foto;
 S['3d']=(g,t,d,p)=>{const i=welche(t,p),z0=i<0?0:p.z[i],e=(p.kk||[])[i+1]&&p.z[i+1]||d;
  if(i>=0&&typeof p.kk[i].f==='string'){const q=p.kk[i];return S.foto(g,t-z0,Math.max(e-z0,.1),{zz:.12,...q,kk:[],l:undefined,kb:[p.kb[i+1]]})}
  try{const[kb,v]=(p.kb||[])[i+1]||['dolly',1];if(i>=0||kb!=='dolly')BLICK.f=blick(i<0?{}:p.kk[i],kb,v,(t-z0)/Math.max(e-z0,.1));film(g,C.O[p.f](t+(p.ab||0),p.dd||d,p.m,p))}finally{BLICK.f=null}RE(g);if(p.l)tag(g,p.l,60,78,{tc:G,o:ss(.3,1,t)})};
 // Foto mit zweitem Ausschnitt ab der Zeitmarke
 // Hochformat und kleine alte Abzüge stehen als Bild im Raum (nie unscharf aufgeblasen), die Schrift bekommt links Platz.
 const teil={},art=f=>{const im=IMG[f];if(!im)throw Error('Foto '+f);const hoch=im.width/im.height<1.15,klein=im.width<700;return hoch||klein?{voll:false,cx:hoch?.67:.6,bw:hoch?900:1120}:{voll:true}};
 const schnitt=(f,q)=>{const k=f+'|'+(q.z||1.3)+(q.x??.5)+(q.y??.2);if(!teil[k]){const im=IMG[f],z=q.z||1.3,w=im.width/z,h=im.height/z,c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,(im.width-w)*(q.x??.5),(im.height-h)*(q.y??.2),w,h,0,0,w,h);c.q=im.q;IMG[k]=c;teil[k]=1}return k};
 // Seitliche Fahrt ueber ein Foto: dx statt Groesser-werden
 const fahrt=(o,K)=>K&&K[0]==='side'&&o.voll?{...o,z:Math.max(o.z||0,1.16),zz:.015,dx:.42*K[1]}:{...o,zz:Math.max(o.zz??.1,.08)};
 S.foto=(g,t,d,p)=>{const K=p.kb||[];const i=welche(t,p);if(i<0){const A=art(p.f);if(Array.isArray(p.z))p={...p,z:undefined};return fo(g,t,d,fahrt({...p,z:undefined,...A,...(p.z>1&&!A.voll?{f:schnitt(p.f,p)}:p.z>1?{z:p.z}:{})},K[0]))}const n=p.kk[i],f=n.f||p.f,A=art(f),q={...p,z:undefined,...n,...A,f};if(f!==p.f&&n.c===undefined)q.c=q.c2=null;if(!A.voll){q.f=schnitt(f,n);q.z=q.x=q.y=undefined}fo(g,t-p.z[i]+(q.c===p.c&&q.c?9:0),Math.max(d-p.z[i],.1),fahrt({...q,zz:n.zz??.1},K[i+1]))};
 const text=CanvasRenderingContext2D.prototype.fillText;
 S.pc=(g,t,d,p)=>{g.fillText=function(s,...a){return text.call(this,s==='NACHGESTELLTE SZENE'?'REKONSTRUKTION':s,...a)};try{pc(g,t,d,p)}finally{delete g.fillText}};
};
