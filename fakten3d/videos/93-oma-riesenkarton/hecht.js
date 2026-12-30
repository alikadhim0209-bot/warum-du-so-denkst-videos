// Bild 0, 1 und 25: genau eine Funktion. hecht(b,{neu}) -> t => Figuren und Kamera; t = 0 ist Bild 0 des Films
import {T,V,kf,lerp,clamp,s1,PI,sin,cos,abs,exp,L,D,OR,FL,mf,frei,flach,armMisch,misch,kamBahn,mix,haut,achsen,strecken,feder,stufe} from './platz.js';
import {liegt,hueftBahn,TLAND,ABS,anSeite} from './halten.js';
export const RP=[-.67,FL+.030,.50,.10],KP=[.33,0,.80,-.08],GRIFF=TLAND+.14;
export function hecht(b,{neu=false,zeichenT=true}={}){const O=OR.hof(b,{breite:.31}),r=D.riese(b,{neu}),k=D.klein(b,{neu}),ti=L.timo(b,{zeichen:zeichenT}),om=L.oma(b,{zeichen:false});r.position.set(...RP.slice(0,3));r.rotation.y=RP[3];const ky=O.kiste.position.y+O.kiste.h;k.position.set(KP[0],ky,KP[2]);k.rotation.y=KP[3];r.updateMatrixWorld(true);k.updateMatrixWorld(true);
  const XT=.06,ZA=hueftBahn(ABS)[1],R={O,r,k,ti,om,ky};
  // Anlauf vor dem Absprung: rennt auf die Kante zu
  const anlauf=t=>{const s=(t-ABS)*2.75;ti.position.set(XT,0,ZA+s-.10);ti.rotation.set(0,0,0);const ph=ti.gehPhase(s,{laenge:1.15})+.30;ti.gehen(ph,{laenge:1.15,rennen:1,beugen:.18});const a=s1(t,ABS-.34,ABS);for(const [n,q] of [['l',1],['r',-1]]){const w=sin(2*PI*ph+(q>0?0:PI));frei(ti,n,[lerp(.30,.24,a),lerp(1.08+.16*w,1.55,a),lerp(.16-.22*w,.46,a)],[0,lerp(.7,.35,a),1],[-.6,lerp(0,-.8,a),.1],[.7,-.7,-.7],lerp(.75,.15,a),{spreiz:.4*a})}};
  const flug=t=>{const [y,z]=hueftBahn(t),u=clamp((t-ABS)/(TLAND-ABS)),lan=t>TLAND?exp(-(t-TLAND)*6):0,th=lerp(.62,1.42,Math.pow(u,.75)),st=t*13,z2=s1(t,TLAND,TLAND+.2),kn=i=>lerp(.18+.30*(.5+.5*sin(st+i*PI)),.72+.26*sin(t*7.5+i*PI),z2);
    liegt(ti,XT,y,z,th,{beug:-.30*u-.26*z2+.10*lan,kopf:[lerp(-.55,-.50,u),0,-.16*z2],strampel:[kn(0),kn(1)]})};
  R.koerper=t=>{if(t<ABS)anlauf(t);else if(t<ABS+.10)misch(ti,()=>anlauf(ABS+(t-ABS)*.4),()=>flug(t),s1(t,ABS,ABS+.10));else flug(t);ti.updateMatrixWorld(true)};
  // Arme: im Flug weit nach vorn gespreizt, dann links und rechts an den kleinen Karton
  R.arme=(t,gier=0)=>{if(t<ABS)return;const g=s1(t,TLAND-.10,GRIFF),wf=.05*sin(t*19);for(const [n,q] of [['l',1],['r',-1]])armMisch(ti,n,()=>{const S=ti.k['oa_'+n].getWorldPosition(V());strecken(ti,n,S.clone().add(V(q*(.34+.06*gier),.10+q*wf,.80)),{st:.90,f:.12,je:{spreiz:.6,dau:.05},fl:V(-q*.3,-.8,.5).normalize(),ell:V(q*.8,-.6,-.2)})},()=>anSeite(ti,n,k,{y:.115,z:-.045,finger:V(-q*.25,.15,1),ell:V(q*.8,-.5,-.35),f:.14}),t<ABS+.1?0:g)};
  // Oma joggt hinterher, Arme hochgerissen, hüpft hinter der Kante
  R.oma=t=>{const zs=-4.35+1.9*t,ZH=-.98,an=(ZH+4.35)/1.9,x0=-.62-.42*(1-s1(t,.05,1.0));if(t<an){om.position.set(x0,0,zs);om.rotation.set(0,.06,0);om.gehen(om.gehPhase(zs+9,{laenge:.95}),{laenge:.95,rennen:1,beugen:.06})}else{const a=(t-an)%.46,h=max0(1.9*a-4.905*a*a-.02)*.7;om.position.set(x0,h,ZH);om.rotation.set(0,.12,0);om.stehen(t,{tief:.04*(h<.01?1:0)+.01,beugen:.04})}
    for(const [n,q] of [['l',1],['r',-1]])frei(om,n,[.30+.05*sin(t*9+q),1.82+.06*sin(t*12+q*1.4),.14],[q*.0+.15,1,.12],[-.25,-.1,1],[.95,-.2,-.1],.10,{spreiz:.5});om.gl();om.zopf(-.75-.45*sin(t*13),.30*sin(t*6.5));om.schau(V(0,1.1,.6),.6);mf(om,t+10,[[0,'jubelw',1.7]],{kopf:false,lidschlag:false})};
  return R}
const max0=x=>Math.max(0,x);
// Kamera: weicht beim Heranfliegen zurück, bleibt auf dem Gesicht
export const KAM=[[-2.1,[.10,1.50,1.30],[.03,1.18,-4],30],[-1.1,[.11,1.50,1.42],[.05,1.10,-2.4],40],[-.30,[.12,1.52,1.62],[.07,1.02,-1.0],56],[0,[.12,1.48,1.56],[.07,.98,-.8],56],[.22,[.14,1.44,1.90],[.14,1.0,-.35],56],[TLAND+.04,[.17,1.40,2.56],[.18,.78,.10],54],[1.0,[.18,1.38,2.66],[.17,.68,.30],51],[2.1,[.17,1.34,2.40],[.17,.71,.36],49]];
