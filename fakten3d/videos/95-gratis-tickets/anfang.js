// Bild 0 und Bild 24 benutzen dieselbe Haltung und Kamera. u = Zeit relativ zum Schnitt der Schleife
import {T,V,kf,lerp,clamp,stufe,zufall as zf,s1,PI,sin,cos,abs,exp,L,D,OR,mf,wo,frei,kneif,leg,kamBahn,haut,hook,mess,huhn,cam} from './platz.js';
const APEX=.12,HO=.42,TF=Math.sqrt(HO/4.905);// Sprung: Absprung APEX-TF, Landung APEX+TF
export const RP=[-.05,1.10],HP=[.50,.0];const HOK=[HO,.30,.24];// Sprunghöhen
export const K0=V(.02,2.72,2.66),Z0=V(.06,1.60,.50),F0=51;
export function buehne(b,{ende=false}={}){const O=OR.saal(b,{ziel:[0,.9,.6],weite:2.4,licht:[.25,1,.85],wolken:true,decke:ende,vorn:false,schild:!ende});const r=L.ronny(b),h=huhn(b,{muetze:ende}),ding=ende?D.schild(b,'gold'):D.brief(b);
  // Ring aus Ballons dicht vor der Linse
  const R=[],radial=[];const vor=Z0.clone().sub(K0).normalize(),re=vor.clone().cross(V(0,1,0)).normalize(),ob=re.clone().cross(vor);[[-.41,.36,0],[.42,.40,1],[-.40,-.40,1],[.40,-.44,2],[-.20,-.62,0],[.20,-.64,1]].forEach(([x,y,f],i)=>{const q=.60,p=K0.clone().addScaledVector(vor,.66+.03*(i%3)).addScaledVector(re,x*q).addScaledVector(ob,y*q*1.02);radial.push(re.clone().multiplyScalar(x*q).addScaledVector(ob,y*q));R.push([p.x,p.y,p.z,.052,f])});const ring=OR.ballons(b,R,{schnur:false});
  const S={r,h,ding,O,ring,TF,radial};
  S.sprung=(u,n=9)=>{// Folge von Sprüngen alle .95 s, der erste liegt um u=0
    const per=.95,k=Math.max(0,Math.min(n,Math.round((u-APEX)/per))),H=HOK[k%3],F=Math.sqrt(H/4.905),x=u-APEX-k*per,y=abs(x)<F?H-4.905*x*x:0,vorher=stufe(-.44,-.32,x)*stufe(-F+.02,-F-.05,x)*1,nach=x>F?exp(-(x-F)*8)*sin((x-F)*12):0;return{y,luft:abs(x)<F?1-(x/F)**4:0,tief:.11*vorher+.12*Math.max(0,nach),x,k}};
  // Sprung 1: auf die Linse zu. Sprung 2: volle Drehung. Sprung 3: küsst den Brief, hält ihn hin
  S.dreh=u=>ende?0:2*PI*stufe(.80,1.34,u);S.kuss=u=>ende?0:stufe(1.56,1.80,u)*(1-stufe(2.10,2.26,u));S.zeigt=u=>ende?0:stufe(2.10,2.32,u);
  S.ronny=(u,t,{auf=1,sp=S.sprung(u)}={})=>{const w=sin(u*9),zu=sp.k===0?sp.luft*auf:0;wo(r,RP[0],RP[1]+.24*zu,.05+S.dreh(u),sp.y);r.pose({tief:.02+sp.tief,beugen:.04+sp.tief*1.4-.10*sp.luft+.26*zu,neigen:.04*w*auf,kopf:[-.12*auf-.16*zu,0,.04*w],atem:0});r.fuss('l',r._p(.15,.16*sp.luft,-.13*sp.luft),{spitze:.6*sp.luft});r.fuss('r',r._p(-.13,.05*sp.luft,-.02),{spitze:.5*sp.luft});r.updateMatrixWorld(true);
    const wa=.03*sin(u*11);if(auf>=1){const ku=S.kuss(u),ze=S.zeigt(u);frei(r,'l',[.36+wa,1.84-.12*ku,.16],[.35,1,.25],[-.05,-.15,1],[.8,-.1,-.5],.08,{spreiz:.55});const lp=ku>.001?haut(r,0,6.56).add(r._r_(-.045,-.078,.030)):V(),Z=S.Zhoch(u).lerp(lp,ku).lerp(r._p(-.20,1.66,.46),ze);S.halte(u,t,Z)}};
  S.Zhoch=u=>r._p(-.215+.03*sin(u*11),1.80,.24);
  S.halte=(u,t,Z)=>{const c=cam(b),f=ende?0:Math.max(stufe(.76,.84,u)*(1-stufe(1.30,1.38,u)),S.kuss(u)),zi=c.clone().sub(Z).normalize().lerp(r._r_(-.15-.75*S.kuss(u),.10,1-.25*S.kuss(u)),f).normalize(),q=.10*sin(u*8)*(1-S.kuss(u));kneif(r,'r',Z,{finger:r._r_(-.12,1,.30),flaeche:r._r_(.25,-.1,1),ellbogen:r._r_(-.8,-.1,-.5)});leg(ding,Z,zi,V(-.16+q,1,0).applyQuaternion(r.quaternion),ende?[0,-.028,0]:[.02,-.054,0]);ding.position.addScaledVector(zi,.004);ding.updateMatrixWorld(true)};
  S.huhn=(u,t,{auf=1,schn=0,o={}}={})=>{const w=sin(u*8.4),hp=.07*abs(sin((u+.06)*PI/.475));h.steh(HP[0],HP[1],-.10,{y:hp*auf,neig:-.13*auf,kipp:.05*w*auf,...(o.steh||{})});h.fuesse({hl:.05*Math.max(0,w),hr:.05*Math.max(0,-w)});if(auf>=1){h.hoch('l',.08*w);h.hoch('r',-.08*w-.12)}h.schau(cam(b),{schnabel:schn,braue:.8,roll:.06*w,...(o.miene||{})})};
  S.kam=(u,t,o={})=>kamBahn(b,u,[[-3,K0.toArray(),Z0.toArray(),F0],[.15,K0.toArray(),Z0.toArray(),F0],[.52,[.04,2.46,2.72],[.08,1.22,.50],F0],[2.7,[-.04,2.16,2.58],[.05,1.30,.50],50]],o);
  return S}
