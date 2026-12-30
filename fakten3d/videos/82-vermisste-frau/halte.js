// Halteplatz: Bus längs hinten (Türseite zur Kamera, Fahrzeugfront rechts), Vordertür bei x=0, Haltepfosten mit Blechschild links der Tür
import {T,V,W,F,L,lerp,clamp,stufe,zufall,sin,cos,PI} from './platz.js';import {bus} from './bus.js';import * as D from './dinge.js';
export const SPIEGEL=V(1.05,1.86,.14),STUFE=.42;
export function halte(b,{ziel=[0,1.2,.6],weite=3.4,sucher=true,schild=true,licht={},kette=true}={}){const O=F.lava(b,{ziel,weite,rx:9,rz:5.5,moosN:0,moosUm:5,kies:200,bus:null,ketteO:kette?{z:-17,n:18,kegel:4}:null,mitte:[0,0,1],licht:{sonne:[-.50,.66,.56],nebel:.024,...licht}});
  const B=bus(b,{});B.position.set(-4.95,0,-1.25);B.rotation.y=PI/2;O.bus=B;b.punkt([0,2.15,-.75],'#ffc37c',9,5);b.punkt([-2.9,2.2,-1.2],'#ffca86',5,4);b.punkt([.1,2.3,1.0],'#ffc88c',3.4,4.2);
  // Lichtschein der Tür im Nebel
  const s=b.strahl([0,2.0,-.35],[.05,.0,2.6],{r1:.50,r2:1.25,farbe:'#ffc67e',staerke:.16});O.schein=s;
  if(schild){const S=D.schild(b,{breite:.66,h:.36});S.position.set(0,2.60,.075);O.schild=S}
  return O}
// Sitzt auf der Türstufe, bindet Stiefel. u = Zug an der Schleife
export function schnuert(m,t,{x=-.05,z=.02,yaw=.10}={}){m.position.set(x,0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,STUFE,{beugen:1.16,kopf:[.10,0,.04*sin(t*1.3)]});m.updateMatrixWorld(true);m.fuss('l',m._p(.07,0,.36),{drehung:.05});m.fuss('r',m._p(-.13,.0,.32),{drehung:.1});const u=.5+.5*sin(t*4.2),P=m._p(.07,.21,.46);for(const [n,s] of [['l',1],['r',-1]]){m.hand(n,m._p(.06+s*(.066+.035*u)-(s<0?.022*(1-u):0),.380+.040*u,.345),{finger:m._r_(-s*.75,-.55,.35),flaeche:m._r_(-s*.2,-.5,-.6),ellbogen:m._r_(s,-.1,-.2)});m.finger(n,.55,{zei:.4,dau:.5})}m.updateMatrixWorld(true)}
