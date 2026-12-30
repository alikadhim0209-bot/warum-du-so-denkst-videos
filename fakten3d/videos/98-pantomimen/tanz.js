// Der Wackeltanz: beide bekommen dieselbe Funktion. x = Tanzzeit
import {V,lerp,clamp,stufe} from 'fakten3d';import {frei,PI,sin,cos,abs} from './griffe.js';
export function tanz(m,x,px,pz,yaw,y,{ende=0,wank=0}={}){const f=x*9,ph=x%3.6;const B=(a,b)=>stufe(a-.12,a+.12,ph)*(1-stufe(b-.12,b+.12,ph)),s1=B(0,1.05)+(ph>3.48?stufe(3.48,3.6,ph):0),s2=B(1.05,2.05),s3=B(2.05,2.75),s4=Math.max(0,1-s1-s2-s3);
  const hop=.10*abs(sin(f*.5))*s2,dreh=2*PI*stufe(2.05,2.75,ph);m.position.set(px+.07*sin(f*.5)*s1,y+hop,pz);m.rotation.set(0,yaw+dreh,0);m.updateMatrixWorld(true);
  m.pose({becken:[0,.0,.16*sin(f)*(s1+.5*s4)],beugen:.05+.12*s2,tief:.07+.05*abs(sin(f*.5+.6))*s2,neigen:-.13*sin(f)*(s1+.5*s4)+wank,drehen:.24*sin(f)*s4,kopf:[-.04,.12*sin(f)*s1,.16*sin(f)*(s1+s4)],atem:1});
  const hb=s4;m.fuss('l',m._p(.15+.05*s2,.03*Math.max(0,sin(f*.5))*s1,.03),{drehung:.25,knie:m._p(.32+.12*s2*abs(cos(f*.5)),.6,1.3)});m.fuss('r',m._p(-.15-.05*s2,.03*Math.max(0,-sin(f*.5))*s1+.34*hb,.03+.05*hb),{drehung:.25,spitze:.55*hb,knie:m._p(-.32-.25*hb-.12*s2,.7,1.3)});m.updateMatrixWorld(true);
  for(const [n,s] of [['l',1],['r',-1]]){const w=sin(f+(s>0?0:PI));
    // 1 Schlangenarme oben, 2 Hühnerflügel, 3 Drehung mit hohen Armen, 4 Storch
    const A=[.42+.10*w,1.74+.10*w,.14],H=[.17,1.26,.14],C=[.30,1.98,.02],E=[.66,1.46+.12*w,.10];const mi=i=>A[i]*s1+H[i]*s2+C[i]*s3+E[i]*s4;const fi=[.25*s1+.35*s+0, 0,0];
    frei(m,n,[mi(0),mi(1),mi(2)],[(.25+.5*w)*s1-.55*s2+.05*s3+.8*s4,1*s1-.25*s2+1*s3+.45*s4+.5*w*s4,.1*s1+.75*s2+.1*s3+.1*s4],[-.4*s1-.2*s2-.8*s3+0*s4,-.1*s1-1*s2-.8*s4+.1,1*s1+.2*s2+.4*s3+.5*s4],[.9,-.5*s1+(.25+.45*w)*s2-.2*s3-.9*s4,-.3],.12+.5*s2,{spreiz:.4*(1-s2)})}
  return{s1,s2,s3,s4}}
