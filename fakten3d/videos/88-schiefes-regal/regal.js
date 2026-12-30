// Das schiefe Regal und die rollenden Orangen. Alles eine reine Funktion der Zeit
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';
const {PI,sin,cos,abs,sqrt}=Math;
export const WINKEL=12*PI/180,RM=V(0,1.42,.125),RL=1.10,RT=.22,RD=.034,OR=.042,LEISTE=1.86;
const D=V(cos(WINKEL),-sin(WINKEL),0),N=V(sin(WINKEL),cos(WINKEL),0);
// Punkt auf dem Brett: s = Weg vom linken (hohen) Ende, h = Höhe über der Brettfläche
export const auf=(s,h=0,z=0)=>RM.clone().addScaledVector(D,s-RL/2).addScaledVector(N,RD/2+h).add(V(0,0,z));
export const HOCH=auf(0),TIEF=auf(RL);
export function regal(b){const g=new T.Group();b.s.add(g);const B=new W.Bauer(b,31);B.in([RM.x,RM.y,0],[0,0,-WINKEL],1,()=>{B.q(RL,RD,RT,'holz:#b9783f',[0,-RD/2,RM.z],null,{r:.005});for(const x of [-.36,.36]){B.form([[0,0],[.17,0],[.17,-.018],[.03,-.135],[0,-.135]],.020,'eisen:#33363b',[x+.010,-RD/2,.012],[0,-PI/2,0],{fase:.002});}});
  g.add(B.ende());return g}
// ---------- Orange: matte Schale mit feinen Poren, Blütenansatz am Pol
let GE=null,MA=null;
const mats=()=>{if(GE)return;GE=new T.SphereGeometry(OR,56,40);const p=GE.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=y/OR,k=1-.035*stufe(.72,1,abs(q))-.02*q*q;p.setXYZ(i,x*1.0,y*k,z*1.0)}GE.computeVertexNormals();
  const farb=malTex('orange88f',1024,512,(c,w,h)=>{c.fillStyle='#ee7c12';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=20+70*zufall(i,3);const g=c.createRadialGradient(x,y,0,x,y,r),hell=zufall(i,4)>.5;g.addColorStop(0,hell?'rgba(255,168,48,.20)':'rgba(214,84,6,.18)');g.addColorStop(1,'rgba(230,110,10,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<5200;i++){c.fillStyle=`rgba(186,72,4,${.12+.16*zufall(i,7)})`;c.beginPath();c.arc(zufall(i,5)*w,zufall(i,6)*h,1.3+zufall(i,8),0,7);c.fill()}const s=c.createLinearGradient(0,0,0,h*.10);s.addColorStop(0,'#c9782a');s.addColorStop(1,'rgba(230,120,20,0)');c.fillStyle=s;c.fillRect(0,0,w,h*.10)});
  const poren=malTex('orange88p',1024,512,(c,w,h)=>{c.fillStyle='#b4b4b4';c.fillRect(0,0,w,h);for(let i=0;i<6500;i++){const x=zufall(i,5)*w,y=zufall(i,6)*h,r=2.2+1.8*zufall(i,8),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(40,40,40,.8)');g.addColorStop(1,'rgba(120,120,120,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}},{farbe:false});
  MA={haut:new T.MeshPhysicalMaterial({map:farb,bumpMap:poren,bumpScale:.9,roughness:.80,specularIntensity:.35,sheen:.25,sheenRoughness:.8,sheenColor:new T.Color('#ffb45a')}),stiel:new T.MeshStandardMaterial({color:'#5d7a35',roughness:.9})}};
export function orange(b,eltern){mats();const g=new T.Group(),i=new T.Group();g.add(i);i.rotation.set(PI/2-.55,0,-.9);const k=new T.Mesh(GE,MA.haut);k.castShadow=k.receiveShadow=true;i.add(k);const st=new T.Group();st.position.y=OR*.948;for(let a=0;a<5;a++){const m=new T.Mesh(new T.SphereGeometry(1,12,8),MA.stiel);m.scale.set(.0052,.0012,.0028);m.position.set(cos(a*1.257)*.0042,0,-sin(a*1.257)*.0042);m.rotation.y=a*1.257;st.add(m)}const c=new T.Mesh(new T.SphereGeometry(.0024,12,8),MA.stiel);c.scale.y=.6;st.add(c);i.add(st);(eltern||b.s).add(g);g.lege=(P,w=0,ry=0)=>{g.position.copy(P);g.rotation.set(0,ry,-w);g.updateMatrixWorld(true)};return g}
// ---------- Bahn: loslassen bei s0 zur Zeit 0, rollen, kippen, fallen, ein kleiner Hopser, ausrollen, liegen
export const AR=.60,S0=.08;
export function bahn(tau,{s0=S0,a=AR,vz=.10,brems=1.15,e=.24,ab=.50}={}){
  const sk=RL+.004,T1=sqrt(2*(sk-s0)/a),v1=a*T1,t=Math.max(0,tau);
  if(t<=T1){const s=s0+.5*a*t*t;return{P:auf(s,OR),w:(s-s0)/OR,phase:'rollt',v:a*t,s}}
  const A=auf(sk,OR),vx=v1*cos(WINKEL),vy=-v1*sin(WINKEL),H=A.y-OR,T2=(vy+sqrt(vy*vy+4*4.905*H))/(2*4.905),w1=(sk-s0)/OR,om=v1/OR,x=t-T1;
  if(x<=T2)return{P:V(A.x+vx*x,A.y+vy*x-4.905*x*x,A.z+vz*x),w:w1+om*x,phase:'faellt',v:v1,T1,T2:T1+T2};
  const Ax=A.x+vx*T2,Az=A.z+vz*T2,vu=e*(-(vy-9.81*T2)),T3=2*vu/9.81,vx2=vx*ab,vz2=vz*ab*1.6,y=x-T2,w2=w1+om*T2,om2=vx2/OR;
  if(y<=T3)return{P:V(Ax+vx2*y,OR+vu*y-4.905*y*y,Az+vz2*y),w:w2+om2*y,phase:'hopst',v:vx2,T1,T2:T1+T2};
  const B=V(Ax+vx2*T3,OR,Az+vz2*T3),v=vx2*.85,T4=v/brems,z=Math.min(T4,y-T3),weg=v*z-.5*brems*z*z;
  return{P:B.add(V(weg,0,weg*vz2/vx2)),w:w2+om2*T3+weg/OR,phase:z<T4?'rollt aus':'liegt',v:v-brems*z,T1,T2:T1+T2,Tl:T1+T2+T3}}
export const ZEITEN=(()=>{const T1=sqrt(2*(RL+.004-S0)/AR),q=bahn(T1+5);return{kipp:T1,land:q.T2,lieg:q.Tl+.6}})();
// Jede Orange hat ihre eigene Bremse, damit alle nebeneinander liegen bleiben: Nummer 3, 4, 5
export const ART={3:{vz:.10},4:{vz:.20,brems:1.5,ab:.42},5:{vz:.44,brems:2.2,ab:.22}};
const ENDE=n=>bahn(20,ART[n]);
export const LIEGT=[{P:V(1.235,OR,.40),w:1.1},{P:V(1.445,OR,.30),w:2.6},ENDE(3),ENDE(4),ENDE(5)];
// n liegende Orangen auf dem Teppich
export const teppichorangen=(b,n)=>LIEGT.slice(0,n).map((l,i)=>{const o=orange(b);o.lege(l.P,l.w,i<2?.6+i:0);return o});
