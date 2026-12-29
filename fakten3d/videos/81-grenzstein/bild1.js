// Bild 1 als eigener Baustein: wird als erste Szene, rückwärts, als Blase und als letzte Einstellung benutzt
import {T,V,L,F,kamBahn,stemm,rucke,mf,lerp,sin,cos,PARK,zufall,clamp} from './platz.js';import {traktor,rauch} from './traktor.js';
export function bild1(b){const O=F.feld(b,{tag:'morgen',rille:true,ziel:[1.0,.8,0],weite:4.5,nah:[.6,.6],halme:4200});const m=L.bauer(b),tr=traktor(b);b.s.add(tr);tr.position.set(PARK[0],0,PARK[1]);tr.rotation.y=PARK[2];rauch(b,tr);
  // Erdbröckchen spritzen bei jedem Ruck vor dem Stein und an den Stiefeln
  const st=b.teilchen(34,'ballen',(i,t0)=>{const t=O.zeit??t0,R=rucke(t),per=.46,a=(R.u-.24)*per-.05*zufall(i,3);if(a<0||a>.40)return null;const s=i%3?1:-1,k=R.n*7+i,x0=s>0?R.xs+.24:R.xs-1.02,vx=(s>0?.7:-1.0)*(.4+.9*zufall(k,1)),vy=.7+1.2*zufall(k,2),y=.05+vy*a-4.905*a*a;if(y<0)return null;return{p:[x0+vx*a,y,(zufall(k,4)-.5)*.5],s:.010+.014*zufall(k,5),a:1,c:[.20,.13,.08]}});
  const tick=t=>{O.zeit=t;const R=rucke(t);O.setzeStein(R.xs,-.012*sin(Math.PI*R.e),.010*sin(R.xs*31));stemm(m,R.xs,t,{...R,zit:.4+R.stoss,kopf:.05*sin(t*5)});mf(m,t+20,[[0,'kraft']]);L.hochrot(m,1);tr.position.y=.004*sin(t*44);tr.rotation.z=.003*sin(t*37)};
  const kam=(t,o={})=>{const R=rucke(t),d=t*.17/.46,x=.95+d,s=.010*R.stoss;kamBahn(b,0,[[0,[-1.33+d*1.86,1.06+s,1.62],[x-.40,.965-s*.6,-.10],37,0]],{wackeln:.0,...o});b.fokus(m.k.kopf,{blende:.9})};
  return{O,m,tr,tick,kam}}
