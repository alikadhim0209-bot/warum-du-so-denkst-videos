// Regel 31 (zentrale/kamera.md): Die Kamera steht nie still, je Einstellung genau eine der 12 Bewegungen, ohne Zoom und ohne Zittern.
// In orte.js: import{K as K0}from'/figur.js'; import{fahrt}from'/fahrt.js'; const{K,an:kam}=fahrt(K0); am Anfang jeder Szene kam(t,p).
// K.look(...) beschreibt dann nur noch den Bildausschnitt, p.cam=[Name,Stärke,Richtung] die Bewegung, p.c0/p.c1 Anfang und Ende der Einstellung (Szenenzeit).
import{cl,mix}from'/lib.js';
const S=Math.sin,C=Math.cos;
export const FAHRT={
 'Dolly In':(P,Q,u,s)=>{const f=mix(1+s*.6,1-s*.4,u);P.forEach((v,i)=>P[i]=Q[i]+(v-Q[i])*f)},
 'Side Tracking':(P,Q,u,s,r,D)=>{const a=Math.atan2(P[0]-Q[0],P[2]-Q[2]),w=mix(-.5,.5,u)*s*D*r;for(const X of[P,Q]){X[0]+=C(a)*w;X[2]-=S(a)*w}},
 'Tilt':(P,Q,u,s,r,D)=>{Q[1]+=mix(.5,-.5,u)*s*D*r},
 'Crane Down':(P,Q,u,s,r,D)=>{P[1]+=mix(1,0,u)*s*D;const k=mix(.35,0,u)*s*D;Q[1]+=k},
 'Vertical Arc':(P,Q,u,s,r,D)=>{const h=Math.hypot(P[0]-Q[0],P[2]-Q[2]),w=Math.atan2(P[1]-Q[1],h)+mix(-.5,.5,u)*s*r,a=Math.atan2(P[0]-Q[0],P[2]-Q[2]);P[1]=Q[1]+S(w)*D;P[0]=Q[0]+S(a)*C(w)*D;P[2]=Q[2]+C(a)*C(w)*D},
 'Backward Orbit':(P,Q,u,s,r,D)=>{const a=Math.atan2(P[0]-Q[0],P[2]-Q[2])+mix(-.5,.5,u)*s*r,f=mix(.86,1.12,u),h=Math.hypot(P[0]-Q[0],P[2]-Q[2])*f;P[0]=Q[0]+S(a)*h;P[2]=Q[2]+C(a)*h;P[1]=Q[1]+(P[1]-Q[1])*f},
 'Backward Tracking':(P,Q,u,s,r,D)=>{const f=mix(1-s*.5,1+s*.5,u);P.forEach((v,i)=>P[i]=Q[i]+(v-Q[i])*f)}, // der Ausschnitt läuft mit der Figur mit, die Kamera weicht rückwärts
 'POV':(P,Q,u,s,r,D)=>{const a=Math.atan2(Q[0]-P[0],Q[2]-P[2]),w=u*s*D;for(const X of[P,Q]){X[0]+=S(a)*w;X[2]+=C(a)*w}},
 'Drone':(P,Q,u,s,r,D)=>{const a=Math.atan2(Q[0]-P[0],Q[2]-P[2]),w=mix(-.5,.5,u)*s*D;for(const X of[P,Q]){X[0]+=S(a)*w;X[2]+=C(a)*w}}};
export const fahrt=K0=>{let st={};const K=Object.create(K0,{look:{value:(x,y,z,tx,ty,tz,f,t,sh)=>{const c=st.p?.cam;if(!c)return K0.look(x,y,z,tx,ty,tz,f,t,sh);
  const P=[x,y,z],Q=[tx,ty,tz],u=cl((st.t-st.p.c0)/(st.p.c1-st.p.c0)),F=FAHRT[c[0]];if(!F)throw Error('Bewegung '+c[0]);F(P,Q,u,c[1],c[2]??1,Math.hypot(x-tx,y-ty,z-tz));K0.look(...P,...Q,f,t,0)}}});
 return{K,an:(t,p)=>{st={t,p}},fest:(p,k)=>p?.cam?.6:k}};
