// Bild 0 und Bild 24 benutzen dieselbe Haltung und Kamera. u = Zeit relativ zum Schnitt der Schleife
import {T,V,kf,lerp,clamp,stufe,zufall as zf,s1,PI,sin,cos,abs,exp,L,D,OR,mf,wo,frei,kneif,leg,kamBahn,haut,hook,mess,huhn,cam} from './platz.js';
const APEX=.12,HO=.42,TF=Math.sqrt(HO/4.905);// Sprung: Absprung APEX-TF, Landung APEX+TF
export const RP=[-.12,1.10],HP=[.60,.06];
export function buehne(b,{ende=false}={}){const O=OR.saal(b,{ziel:[0,.9,.6],weite:2.4,licht:[.25,1,.85],wolken:true,decke:ende,vorn:false,schild:!ende});const r=L.ronny(b),h=huhn(b,{muetze:ende}),ding=ende?D.schild(b,'gold'):D.brief(b);
  // Ring aus Ballons dicht vor der Linse
  const R=[],radial=[];const K0=V(.12,3.36,3.10),Z0=V(.10,1.40,.66),vor=Z0.clone().sub(K0).normalize(),re=vor.clone().cross(V(0,1,0)).normalize(),ob=re.clone().cross(vor);[[-.37,.42,0],[.38,.46,1],[-.41,.02,2],[.41,-.02,0],[-.37,-.42,1],[.38,-.46,2],[-.18,-.70,0],[.18,-.72,1]].forEach(([x,y,f],i)=>{const p=K0.clone().addScaledVector(vor,1.16+.05*(i%3)).addScaledVector(re,x).addScaledVector(ob,y);radial.push(re.clone().multiplyScalar(x).addScaledVector(ob,y));R.push([p.x,p.y,p.z,.105,f])});const ring=OR.ballons(b,R,{schnur:false});
  const S={r,h,ding,O,ring,TF,radial};
  S.sprung=(u,n=9)=>{// Folge von Sprüngen alle .95 s, der erste liegt um u=0
    const per=.95,k=Math.max(0,Math.min(n,Math.round((u-APEX)/per))),x=u-APEX-k*per,y=abs(x)<TF?HO-4.905*x*x:0,vorher=stufe(-.44,-.32,x)*stufe(-TF+.02,-.34,x)*1,nach=x>TF?exp(-(x-TF)*8)*sin((x-TF)*12):0;return{y,luft:abs(x)<TF?1-(x/TF)**4:0,tief:.11*vorher+.12*Math.max(0,nach),x}};
  S.ronny=(u,t,{auf=1,sp=S.sprung(u)}={})=>{const w=sin(t*9);wo(r,RP[0],RP[1],.10,sp.y);r.pose({tief:.02+sp.tief,beugen:.04+sp.tief*1.4-.10*sp.luft,neigen:.04*w*auf,kopf:[-.12*auf,0,.04*w],atem:0});r.fuss('l',r._p(.15,.16*sp.luft,-.13*sp.luft),{spitze:.6*sp.luft});r.fuss('r',r._p(-.13,.05*sp.luft,-.02),{spitze:.5*sp.luft});r.updateMatrixWorld(true);
    const wa=.03*sin(t*11);if(auf>=1){frei(r,'l',[.25+wa,1.97,.12],[.35,1,.25],[-.05,-.15,1],[.8,-.1,-.5],.08,{spreiz:.55});S.halte(u,t,r._p(-.20+wa,2.05,.24))}};
  S.halte=(u,t,Z)=>{const c=cam(b),zi=c.clone().sub(Z).normalize(),q=.10*sin(t*8);kneif(r,'r',Z,{finger:r._r_(-.12,1,.30),flaeche:r._r_(.25,-.1,1),ellbogen:r._r_(-.8,-.1,-.5)});leg(ding,Z,zi,V(-.16+q,1,0).applyQuaternion(r.quaternion),ende?[0,-.028,0]:[.02,-.054,0]);ding.position.addScaledVector(zi,.004);ding.updateMatrixWorld(true)};
  S.huhn=(u,t,{auf=1,schn=0,o={}}={})=>{const w=sin(t*8.4),hp=.07*abs(sin((u+.06)*PI/.475));h.steh(HP[0],HP[1],-.10,{y:hp*auf,neig:-.13*auf,kipp:.05*w*auf,...(o.steh||{})});h.fuesse({hl:.05*Math.max(0,w),hr:.05*Math.max(0,-w)});if(auf>=1){h.hoch('l',.08*w);h.hoch('r',-.08*w-.12)}h.schau(cam(b),{schnabel:schn,braue:.8,roll:.06*w,...(o.miene||{})})};
  S.kam=(u,t,o={})=>kamBahn(b,u,[[-3,K0.toArray(),Z0.toArray(),56],[-.10,K0.toArray(),Z0.toArray(),56],[.9,[.08,3.10,2.92],[.10,1.27,.62],55],[2.7,[-.10,2.92,2.98],[.10,1.22,.60],54]],o);
  return S}
