// Die drei Gesten, für Opa, Emil und Papa genau gleich: Klopfen (rechts), Kitzeln (links), Klappe ziehen (rechts)
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {umfass,frei,armMisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {LL,FL} from './dinge.js';
const Y=V(0,1,0);
// Hub des Löffels: 0 = liegt auf, 1 = oben. H = Schlagzeiten
export function hub(t,H,{vor=.42,nach=.5,ruhe=1}={}){let n=H.findIndex(h=>h>t);if(n===0)return ruhe*1-(ruhe)*Math.pow(clamp((t-(H[0]-.13))/.13),2)*1;if(n<0){const x=t-H[H.length-1];return ruhe*stufe(.05,nach,x)}const a=H[n-1],e=H[n],p=(t-a)/(e-a);return p<.62?stufe(0,.62,p):1-Math.pow((p-.62)/.38,2)}
// Löffelhaltung: P = Punkt auf dem Deckel, u = Hub, kraft = Höhe des Ausholens. Legt den Löffel in die rechte Hand von m
export function klopf(m,lo,P,u,{kraft=1,n='r',seit=1}={}){const s=(n==='l'?1:-1)*seit,k=Math.min(1,m.scale.x*1.0);const kl=m.o?.alter<8;
  const fl=-.30-.12*0,w=lerp(-.24,1.02*kraft,u);// Neigung: beim Aufschlag zeigt der Kopf leicht nach unten
  const hor=m._r_(-s*.62,0,.78).normalize(),ri=hor.clone().multiplyScalar(cos(w)).addScaledVector(Y,sin(w)).normalize();
  const hz=lerp(1,.80,u),G=P.clone().addScaledVector(hor,-LL*cos(-.24)*1.0).add(V(0,.0125+LL*sin(.24)+.115*kraft*u,0));
  lo.position.copy(G);const up=Y.clone().addScaledVector(ri,-ri.y).normalize(),x=ri.clone().cross(up);lo.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,ri,up));lo.updateMatrixWorld(true);
  umfass(m,n,G,{achse:ri,flaeche:m._r_(-s*.45,-.55,.35).normalize(),ellbogen:m._r_(s*.9,-.55,-.25)},{r:.0095,f:.80,dau:.55});return G}
// Kitzeln: x = seitliche Lage der Federspitze um P (m). Kleiner Finger ab
export function kitzel(m,fe,P,x,{n='l',heb=0,dreh=0}={}){const s=n==='l'?1:-1;const sp=P.clone().add(m._r_(x,0,0)).add(V(0,.004+heb,0));
  const G=P.clone().add(m._r_(s*.150+x*.55,0,-.060)).add(V(0,.196+heb,0));const ri=sp.clone().sub(G).normalize();G.copy(sp).addScaledVector(ri,-FL);
  fe.position.copy(G);const vo=m._r_(0,.25,1).addScaledVector(ri,-m._r_(0,.25,1).dot(ri)).normalize(),X=ri.clone().cross(vo);fe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,ri,vo));fe.position.addScaledVector(X,-.030);fe.updateMatrixWorld(true);
  halte(m,fe,n);return sp}
// Feder am Kiel halten (Daumen + Zeigefinger, kleiner Finger ab)
export function halte(m,fe,n='l',op={}){const s=n==='l'?1:-1;fe.updateMatrixWorld(true);const Z=fe.localToWorld(V(0,-.012,0));kneif(m,n,Z,{finger:m._r_(-s*.50,-.25,.62).normalize(),flaeche:m._r_(-s*.45,-.80,.10).normalize(),ellbogen:m._r_(s*.9,-.65,-.30),...op},{mit:.50,rin:.34,kle:.02,dau:.36})}
// Feder frei tragen: aufrecht vor der Schulter
export function trag(m,fe,p,ri,n='l'){const s=n==='l'?1:-1,G=m._p(s*p[0],p[1],p[2]),R=m._r_(s*ri[0],ri[1],ri[2]).normalize();fe.position.copy(G);const vo=m._r_(0,0,1);vo.addScaledVector(R,-vo.dot(R)).normalize();fe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R.clone().cross(vo),R,vo));fe.updateMatrixWorld(true);kneif(m,n,fe.localToWorld(V(0,-.012,0)),{finger:m._r_(-s*.55,.55,.45).normalize(),flaeche:m._r_(-s*.55,-.15,.75).normalize(),ellbogen:m._r_(s*.7,-.9,-.2)},{mit:.5,rin:.40,kle:.10,dau:.36})}
// Klappe ziehen: Hand am roten Knopf, auf = 0..1 (dreht die Klappe mit)
export function zieh(m,d,auf,{n='r'}={}){const s=n==='l'?1:-1;d.klappe.rotation.x=-1.25*auf;const K=d.knopf();kneif(m,n,K,{finger:m._r_(-s*.72,-.30,.30-.35*auf).normalize(),flaeche:m._r_(-s*.25,-.30,-.90).normalize(),ellbogen:m._r_(s*.95,-.10,.10)},{zei:.40,mit:.50,rin:.62,kle:.55,dau:.34});return K}
