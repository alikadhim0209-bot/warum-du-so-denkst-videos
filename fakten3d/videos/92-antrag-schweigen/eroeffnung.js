// Das Anfangsbild: eine einzige Funktion für Bild 0 (tau>=0) und das Ende von Bild 22 (tau<=0)
import {T,V,kf,lerp,clamp,s1,PI,sin,cos,abs,exp,L,D,O,mf,einKnie,boxHand,frei,armMisch,nick,kamBahn,leg,W,mess} from './platz.js';
export const Z0=-1.15,KU=[.55,.34,-2.50];
export function eroeffnung(b,o={}){const pl=O.platz(b,{seite:'n',ziel:[0,.9,-.6],weite:3.0}),e=L.er(b),bx=D.schachtel(b);bx.scale.setScalar(1.12);b.quader(1.0,.34,.72,b.mat('#cbb896',{roughness:.9}),[KU[0],.17,KU[2]],[0,-.14,0],{r:.02});const ku=O.kuebel(b,KU,{breite:.37,rot:-.14,s:1.30});for(const x of [-1.12,1.12])if(!o.ohneTritt)D.tritt(b,{pos:[x,0,-3.4]});
 const v0=2.2,T0=-2*Z0/v0,zAt=q=>q<=0?Z0:q>=T0?0:Z0+v0*q-v0*q*q*v0/(4*-Z0);
 const lage=(q,t,x={})=>{const v=q<0?s1(q,-.30,-.02):clamp(1-q/T0),br=q<T0?0:exp(-(q-T0)*5)*sin((q-T0)*17),z=zAt(q),gl=clamp(q<0?s1(q,-.35,0):1-s1(q,T0-.12,T0+.06));
  const zur=q<0?s1(q,-1.0,-.62)*(1-s1(q,-.30,.20)):1-s1(q,-.30,.20);// Schachtel zurückgezogen
  e.wind.set(.010*v+.012*v*sin(q*31),.012*v*sin(q*23)+.02*br,.030*v+.010*v*sin(q*27)-.03*br);e.jacke.set(.17*v+.05*v*sin(q*21)+.05*abs(br),q*24);
  einKnie(e,0,z,.02+.05*sin(q*3)*gl,q,{beugen:lerp(.10,-.14,gl)+.30*br+.03*sin(q*2.6),neigen:.09*gl*sin(q*7+1.2)+.05*br,drehen:-.14*gl-.06*(1-gl)*sin(q*2.4),sitz:.25*gl,kopf:[lerp(-.10,.10,gl)-.25*br+nick(q,2.0,2,.3,.12)+nick(q,2.85,1,.4,.14),.05*sin(q*2.1),.07*sin(q*4+.6)+.12*s1(q,2.5,2.8)]});
  let P=e._p(lerp(.05,.03,1-zur)+.0,lerp(.96,.88,zur)+.012*br+.004*sin(q*38)*(x.zitter||0),lerp(.56,.34,zur)+.05*br);
  boxHand(e,'l',bx,P,e._r_(.03,.10,1),x.deckel??clamp(lerp(1,.12,zur)+.10*br),{kipp:.10});
  if(q>0&&q<1){P.y+=(.15+.05*s1(q,.3,.55))*s1(q,0,.12)*(1-s1(q,.72,.98))}
  if(q>1.3){const h=clamp((q-1.55)/.5),k=s1(q,2.55,2.75);P.addScaledVector(e._r_(0,.05,1),.05*sin(PI*h)+.04*k)}
  // freier Arm schwingt zur Seite
  const w=q*5.5+.4;if(!x.rechts)armMisch(e,'r',()=>frei(e,'r',[.52+.03*sin(w),1.16+.14*sin(w),-.04+.10*cos(w)],[.85,.45+.2*sin(w),.1],[0,.25,1],[.2,-1,-.4],.10,{spreiz:.6}),()=>frei(e,'r',[lerp(.50,.30,s1(q,1.9,2.3)),lerp(1.02,1.22,s1(q,1.9,2.3))+.03*sin(q*6),.24],[lerp(.80,.15,s1(q,1.9,2.3)),lerp(.10,.95,s1(q,1.9,2.3)),.45],[0,lerp(1,.1,s1(q,1.9,2.3)),lerp(.25,1,s1(q,1.9,2.3))],[.4,-1,-.3],.14,{spreiz:.45}),1-gl);else x.rechts(q);
  e.schau(x.blick||b.cam.position,.55);
  return{z,gl,br}};
 const kam=(q,t)=>kamBahn(b,q,[[-9,[.15,1.60,Z0+1.00],[.11,1.13,Z0+.05],60,0],[0,[.15,1.60,Z0+1.00],[.11,1.13,Z0+.05],60,0],[.14,[.16,1.62,Z0+1.42],[.115,1.12,Z0+.32],60,.01],[.50,[.17,1.54,.68],[.12,1.10,-.40],58,.02],[T0+.03,[.22,1.42,1.30],[.14,1.12,0],54,0],[1.75,[.24,1.22,1.42],[.13,1.18,0],52,0],[2.15,[.22,1.22,1.36],[.12,1.18,0],52,0],[3.55,[.17,1.33,1.06],[.115,1.17,0],47,-.02],[4,[.17,1.33,1.05],[.115,1.17,0],47,-.02]],{schuettel:0});
 return{e,bx,ku,pl,lage,kam,T0}}
