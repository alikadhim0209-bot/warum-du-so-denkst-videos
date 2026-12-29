import*as B from'./gemein.js';const{T,K,ORT,P,PI,std,flat,sonne,folge,bild,himmel,S,sitz,box,V,blick,wander}=B;
const TB=()=>{B.S.background=new T.Color('#8a94a0');B.S.add(new T.HemisphereLight('#dfe8f4','#8a7a64',1.2));const s=B.sonne('#fff0d8',3.2,[4,6,5],6);B.folge(s,0,0);B.flat(30,30,std('#8d8576'),0,0,0,-PI/2);return{}};
export function test(t,d,m,p={}){ORT('test',TB,.5);const N=p.n;N.forEach((n,i)=>{const x=(i-(N.length-1)/2)*(p.ab||.8);if(m==='sitz')sitz(n,x,.55,0,p.ry||0,'sit_idle',t);else P(n,x,0,p.ry||0,m,t,{m:p.m});if(p.w)wander(n,t)});const f=p.k||[0,1.0,4.6,0,.95,0,26];K.look(...f,t);return bild(1)}
import*as OA from'./orte.js';
export function nah(t,d,m,p){OA[p.o](t,d,m,p.p||{});const n=p.n,q=n?B.kn(n,p.b||'Head'):{x:0,y:0,z:0};K.look(q.x+p.k[0],q.y+p.k[1],q.z+p.k[2],q.x+(p.k[4]||0),q.y+(p.k[5]||0),q.z+(p.k[6]||0),p.k[3],t);return bild(1)}
export function faust(t,d,m,p){ORT('test',TB,.5);const n=p.n;P(n,0,0,0,'idle',t);const h=B.kn(n,'Spine2');for(const s of['Left','Right']){const e=s==='Left'?1:-1;B.greif(n,s,new V(e*.2,h.y-.15,.42),{h:.08});B.griff(n,s,p.g);B.palm(n,s,B.RUNTER)}K.look(0,h.y+.15,1.1,0,h.y-.15,.35,34);return bild(1)}
