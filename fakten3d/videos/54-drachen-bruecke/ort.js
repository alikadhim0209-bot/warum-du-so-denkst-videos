// Der Platz am Stumpf: Homan stemmt sich gegen den Zug, Haspel, Schnur, Drachen, Schal, Fährmann
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
import * as S from './schlucht.js';import * as L from './leute.js';import * as D from './dinge.js';
const {sin,cos,abs,PI}=Math;export const v3=(a)=>a.isVector3?a:V(...a);
export const WIND=V(.45,.10,1);
export function schal(b,m,{kurz=false,schmal=false}={}){const br=schmal?{breite:.098,fransen:14,fein:true}:{breite:.125},A=D.band(b,{laenge:kurz?.26:.62,farbe:L.TUERKIS,...br}),B=D.band(b,{laenge:kurz?.20:.50,farbe:L.TUERKIS,...br});return(t,{wind=WIND,kraft=1,quer=V(0,1,0),falt=0,schoss,amp=1,vor=0}={})=>{m.updateMatrixWorld(true);const q=m.k.brust.getWorldQuaternion(new T.Quaternion()),vo=V(0,-1,.16).applyQuaternion(q),qu=V(1,0,0).applyQuaternion(q).lerp(quer,clamp(kraft*.6)).normalize();const o={wind,kraft,quer:qu,runter:vo.normalize(),falt,schoss,amp};const an=(x,y,z)=>{const k=clamp((kraft-.4)*2.5),p=L.ruhepunkt(m,'brust',lerp(x,x*.5,k),y+.022*k+.034*falt,z-.022*k-.012*falt);return p.addScaledVector(wind.clone().setY(0).normalize(),-.055*k)};A.setz(t,an(.065,1.475,.165),{...o,saat:1});B.setz(t*1.05,an(-.055,1.485,.160),{...o,saat:3.7})}}
// Haltung im Zug: Körper seitlich, linker Stiefel am Stumpf, Gewicht nach hinten. k 0..1 wie stark
export function zugstand(m,t,{yaw=-1.15,k=1,ruck=0,x=0,z=-5.22,boden,drehen=.12,beugen=.02,rueck=1}={}){const y=boden(x,z);m.position.set(x,0,z);m.rotation.y=yaw;const zi=.012*sin(t*23)*k+.02*sin(t*3.1);m.pose({atem:sin(t*2.6),tief:.13*k+.03-.03*ruck,versatz:[(-.20*rueck+.10*ruck)*k,y,-.05*k],neigen:(.17*rueck-.12*ruck)*k+zi*.4,drehen:drehen+zi*.3,beugen:beugen+.04*ruck,becken:[0,.10*k,0]});
  const fL=V(x+.03,0,z+.33),fR=V(x-.10,0,z-.22);fL.y=boden(fL.x,fL.z);fR.y=boden(fR.x,fR.z);m.fuss('l',fL,{spitze:-.12,drehung:.62});m.fuss('r',fR,{drehung:.30})}
export function haltHaspel(m,h,{mitte,achse=V(.06,.86,-.5),zu,w=0,hL=.180,hR=-.165}={}){h.setz(mitte,achse,w);const a=achse.clone().normalize(),d=zu.clone().sub(mitte);d.addScaledVector(a,-d.dot(a)).normalize();const s=a.clone().cross(d).normalize();// s zeigt nach links (von der Figur zur Schnur gesehen)
  L.faust(m,'l',h.griff(hL),{finger:d,flaeche:s.clone().negate(),ellbogen:V(.5,-.8,-.4).applyQuaternion(m.quaternion)},.92,.070,.030);L.faust(m,'r',h.griff(hR),{finger:d,flaeche:s,ellbogen:V(-.6,-.6,-.5).applyQuaternion(m.quaternion)},.92,.070,.030)}
export const WINDLOK=(m,w=WIND)=>{const q=m.quaternion.clone().invert();const d=w.clone().normalize().applyQuaternion(q);return[d.x,d.y,d.z]};
// Der ganze Platz. o: zeit, flicken, faehr, kurz, spuren
export function platz(b,o={}){const R=S.schlucht(b,o),sommer=o.zeit==='sommer';R.st=S.stumpf(b,{schnee:!sommer&&o.haube!==false});R.schnee=sommer?null:S.trittschnee(b,{spuren:o.spuren||[[.03,-4.92,-.5],[-.10,-5.46,-.8],[.9,-3.9,2.6],[1.15,-3.75,2.7],[.6,-5.6,.4],[.9,-6.3,.3],[.45,-6.6,.2],[-.6,-6.2,.2],[1.3,-4.6,-2.8]]});R.boden=R.schnee?R.schnee.boden:S.hA;
  if(!sommer){R.flocken=S.treiben(b,{staerke:o.flocken??1,mitte:[0,1.6,-4.6],...(o.treiben||{})});if(o.fahnen!==0)S.windfahnen(b,{staerke:o.fahnen??1})}
  R.H=L.homan(b,{sommer});if(o.saum)L.saumfrei(R.H);if(!sommer)R.schal=schal(b,R.H,{kurz:o.kurz,schmal:o.schmal});R.h=D.haspel(b,{voll:o.voll??.6});R.s=D.faden(b,{n:64,r:.0021,...(o.faden||{})});if(o.drachen!==false)R.d=D.drachen(b,{flicken:o.flicken,...(o.drache||{})});
  if(o.faehr)R.F=L.faehrmann(b,{sommer});return R}
// Drachenbahn im Sturm um einen Punkt
export const tanz=(t,p,a=1)=>V(p[0]+a*(.55*sin(t*1.3)+.25*sin(t*2.9+1)),p[1]+a*(.40*sin(t*1.7+.6)+.18*sin(t*3.7)),p[2]+a*.3*sin(t*1.1));
