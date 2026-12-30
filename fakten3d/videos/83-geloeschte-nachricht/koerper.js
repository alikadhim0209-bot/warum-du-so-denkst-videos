// Handgriffe und Bewegungen des Films: Besen mit zwei Händen, Fegen, Pirouette, Handy halten und tippen, Sitzen auf der Stufe
import {T,V,W,kf,lerp,clamp,stufe,umfass,flach,frei,kuppe,misch,armMisch,PI,sin,cos,abs,exp,s1,haut,achsen,mix,steh,wo,haeng,hz} from './platz.js';
import {HW,HH,KSEND,KLOE} from './dinge.js';import {stufeOben,SH} from './treppe.js';
export const dir=(m,x,y,z)=>m._r_(x,y,z);
// Besen an zwei Händen: B = Borstenmitte, G = Punkt der oberen Hand am Stiel (beide Welt), quer = Richtung der Breite. nur = nur eine Hand
export function zweiHand(m,be,B,G,quer,{ab=.42,oben='l',f=.60,nur,ell}={}){const a=G.clone().sub(B),y=a.length();a.normalize();be.setze(B,a,quer);m.updateMatrixWorld(true);const un=oben==='l'?'r':'l';for(const [n,yy] of [[oben,y],[un,y-ab]]){if(nur&&nur!==n)continue;const s=n==='l'?1:-1;umfass(m,n,be.am(yy),{achse:a,flaeche:m._r_(-s*1,-.10,.30),ellbogen:ell?.[n]||m._r_(s*.75,-.75,-.25)},{r:.0135,f,dau:.55})}}
// wildes Fegen auf der Stelle. ph = Phase in Schlägen (1 = hin und her), w = Weite. Liefert die Lage der Borsten in Figurkoordinaten
export function fegeLage(ph,{w=.34,z=.66,x=.0,hoch=.045}={}){const c=2*PI*ph,vx=cos(c);return{x:x+w*sin(c),y:.002+hoch*Math.pow(Math.max(0,-vx),1.5),z:z-.07*abs(sin(c)),v:vx}}
export function fegen(m,be,t,ph,o={}){const {X=0,Z0=0,yaw=0,kopf=[0,0,0],beugen=.17,G=[.07,1.27,.28],y=0,wippe=1}=o,f=fegeLage(ph,o),k=m.scale.y;steh(m,X+.03*f.v*wippe*0,Z0,yaw,t,{y,beugen:beugen+.03*f.v,drehen:-.24*sin(2*PI*ph)*wippe,neigen:.03*sin(2*PI*ph),tief:.045+.012*abs(sin(2*PI*ph)),kopf,versatz:[.035*sin(2*PI*ph)*wippe,0,0]});m.fuss('l',m._p(.17,0,.10),{drehung:.25});m.fuss('r',m._p(-.16,0,-.10),{drehung:.25});m.updateMatrixWorld(true);const B=m._p(f.x,f.y,f.z);zweiHand(m,be,B,m._p(G[0]+.05*sin(2*PI*ph),G[1],G[2]),m._r_(1,0,.12*sin(2*PI*ph)),{ab:o.ab||.24});be.bieg(-.050*f.v*(f.v>0?1:.2),.010);return f}
// ---------- Handy: vor = Blickrichtung des Schirms, auf = oben. n hält von hinten, Daumen am Rand
export const legH=(h,P,vor,auf)=>{const z=vor.clone().normalize(),x=auf.clone().cross(z).normalize(),y=z.clone().cross(x);h.position.copy(P);h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));h.updateMatrixWorld(true);return h};
export function halte(m,n,h,P,vor,auf,ell){legH(h,P,vor,auf);const s=n==='l'?1:-1,q=h.localToWorld(V(-s*.011,-.036,-.004));umfass(m,n,q,{achse:auf,flaeche:vor.clone().normalize().multiplyScalar(.50).add(new T.Vector3().crossVectors(auf,vor).normalize().multiplyScalar(s*.86)).normalize(),ellbogen:ell||m._r_(s*.6,-.9,-.1)},{r:.027,f:.50,dau:.30,d:.010})}
// Zeigefinger der anderen Hand auf eine Taste. auf 0 = berührt, 1 = 3 cm davor
export function tippe(m,n,h,K,ab=0,seit=0){const s=n==='l'?1:-1,A=V(0,0,1).applyQuaternion(h.quaternion),O=V(0,1,0).applyQuaternion(h.quaternion),R=V(1,0,0).applyQuaternion(h.quaternion),Z=h.localToWorld(V(K[0]+seit,K[1],K[2]+.0012)).addScaledVector(A,.034*ab);const fi=O.clone().multiplyScalar(.62).addScaledVector(A,-.72).addScaledVector(R,-s*.22).normalize();return kuppe(m,n,Z,{finger:fi,flaeche:O.clone().multiplyScalar(-.55).addScaledVector(A,-.62).addScaledVector(R,-s*.45),ellbogen:m._r_(s*.8,-.75,-.1)},{zei:.10,dau:.45})}
// ---------- Sitzen auf Stufe i (1..6); fs = Stufe der Füße
export function setz(m,i,x,t,{fs=i-2,yaw=0,vor=.02,weit=.12,op={},fuesse=true,z=0}={}){const y0=SH*Math.max(0,fs),z0=stufeOben(i).z+vor+z;m.position.set(x,y0,z0);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.sitzen(t,SH*(i-Math.max(0,fs)),{beugen:.10,...op});if(fuesse)for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*weit,0,(stufeOben(Math.max(1,fs+0)).z+(fs<1?.42:.0)-z0)*1+(fs<1?0:.02)),{drehung:.10});m.updateMatrixWorld(true)}
// Handy in Betrachterhaltung (Schirm zum Gesicht) für Sitzende
export const VOR=V(0,.80,-.60),AUF=V(0,.60,.80);
export const schoss=(m,n,o=[.13,.64,.40])=>{};
// Hand auf den eigenen Oberschenkel / das Knie legen (Welt aus Knochen)
export const knie=(m,n,u=.72)=>{const a=m.k['os_'+n].getWorldPosition(V()),c=m.k['us_'+n].getWorldPosition(V());const s=n==='l'?1:-1;flach(m,n,a.lerp(c,u).add(V(0,.082*m.scale.y,.0)),{finger:m._r_(-s*.25,-.22,1),flaeche:V(0,-1,.05),ellbogen:m._r_(s*.8,-.4,-.3)},.18,{dau:.2})};

// Blick aus Theos Augen: eigene Brille, Haare und Brauen ausblenden
export const ich=(m,an)=>{for(const [n,o] of Object.entries(m.teile))if(/haar|brau|wimper|bart/.test(n)&&o?.isObject3D){o._v0??=o.visible;o.visible=an?false:o._v0}for(const o of Object.values(m.zubehoer))if(o?.isObject3D)o.visible=!an};
// Kamera senkrecht über dem Schirm: d = Abstand, dy = Versatz des Blickziels nach unten (m auf dem Schirm), seit = seitlich
export const ueberH=(h,d=.42,dy=.03,seit=0,kipp=0,quer=0)=>{const A=V(0,0,1).applyQuaternion(h.quaternion),O=V(0,1,0).applyQuaternion(h.quaternion),R=V(1,0,0).applyQuaternion(h.quaternion),z=h.position.clone().addScaledVector(O,-dy).addScaledVector(R,quer);return[z.clone().addScaledVector(A,d).addScaledVector(R,seit).addScaledVector(O,kipp).toArray(),z.toArray()]};
// Knien auf dem Boden, Blick +z, Oberkörper vorgebeugt
export const kniet=(m,x,z,yaw,t,{beugen=.5,kopf=[0,0,0],y=0,drehen=0,neigen=0}={})=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);const L=m._r('os_l').distanceTo(m._r('us_l')),hh=m._r('os_l').y;m.pose({atem:sin(t*1.9),tief:hh-L-.055,beugen,kopf,drehen,neigen});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.12,.02,-m._r('us_l').y*.98),{knie:m._r_(s*.10,-.6,1),spitze:1.25});m.updateMatrixWorld(true)};
