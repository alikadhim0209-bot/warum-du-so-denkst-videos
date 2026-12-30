// Gemeinsames: Kürzel, Haltungen, Bühne
import {T,V,kf,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade} from './spiel.js';import {hook} from './hook.js';import {huepfWeg,plumps,amBoden,hocke,kniet} from './koerper.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as OR from './ort.js';import {marke,markePixel,aufGeo} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,strecken,stoffpunkt,kfade,hook,huepfWeg,plumps,amBoden,hocke,kniet,L,D,OR,marke,markePixel,aufGeo};
export const {mf}=L,{HP,NP,LAT,BAUM,TON,STU}=OR;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const wo=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
export const steh=(m,x,z,yaw,t,op={})=>{wo(m,x,z,yaw,op.y||0);const {y,...p}=op;m.stehen(t,p);m.updateMatrixWorld(true)};
export const mess=(b,o,t,n)=>{if(!new URLSearchParams(location.search).get('id'))return;const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const feder=(t,T0,a,f=20,d=7)=>t<T0?0:a*exp(-(t-T0)*d)*sin((t-T0)*f);
export const kopfP=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.09,0));
// Schultern hoch (nach pose, vor hand)
export const schultern=(m,k)=>{if(k)for(const [n,s] of [['l',1],['r',-1]]){m.k['sb_'+n].rotation.z+=.20*k*s;m.k['sb_'+n].updateMatrixWorld(true)}};
export const arme=(m,o={})=>{for(const n of ['l','r'])if(o[n]!==0)frei(m,n,...(o[n]||[[.22,.92,.10],[-.05,-1,.25],[-1,0,.1],[.7,-.3,-.7],.3]))};
export const huefte=(m,n,k=1)=>{const s=n==='l'?1:-1;m.hand(n,m._p(s*(m.hx||.235),1.02,.045),{finger:m._r_(-s*.55,-.55,.62),flaeche:m._r_(-s*.85,.1,-.5),ellbogen:m._r_(s*1,.0,-.55)});m.finger(n,.25,{dau:.1})};
export const verschraenkt=(m,h=1.20,z=.215)=>{for(const [n,s] of [['l',1],['r',-1]]){const o=n==='r';m.hand(n,m._p(-s*(o?.050:.055),h+(o?.045:-.02),z+(o?.050:-.02)),{finger:m._r_(-s*.97,o?.12:.05,-.22),flaeche:m._r_(-s*.18,o?-.10:-.05,-1),ellbogen:m._r_(s*.80,-.75,.05)});m.finger(n,o?.30:.4,{dau:.25})}};
// Ding so ausrichten: lokale Achsen z=vor, y=oben; Punkt p (lokal) liegt auf P
export const leg=(g,P,z,y,p=[0,0,0])=>{const Z=z.clone().normalize(),Y=y.clone().addScaledVector(Z,-y.dot(Z)).normalize(),X=Y.clone().cross(Z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));g.position.copy(P).sub(V(...p).applyQuaternion(g.quaternion).multiplyScalar(g.scale.x));g.updateMatrixWorld(true);return g};
export const setz=(g,p,ry=0,s)=>{g.position.set(...p);g.rotation.set(0,ry,0);if(s)g.scale.setScalar(s);g.updateMatrixWorld(true);return g};

// Fahrer am Steuer: sitzt links (+x) auf dem Sitz des Wagens G. Hände am Lenkrad (3/9 Uhr), lenk dreht mit
export const amSteuer=(m,G,t,{lenk=0,beugen=.02,kopf=[0,0,0],drehen=0,neigen=0,rechts=true,links=true,tiefer=0}={})=>{G.updateMatrixWorld(true);const p=G.L(.37,0,-.10);m.position.copy(p);m.rotation.set(0,G.rotation.y,0);const hg=m._r('os_l').y+m.sohle;m.pose({atem:sin(t*1.9),tief:hg-(.545-tiefer)/m.scale.y,beugen,becken:[-.18,0,0],kopf,drehen,neigen});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,G.L(.37+s*.12,.27,.52),{knie:G.L(.37+s*.16,1.1,.6),spitze:-.25});m.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]])if(n==='l'?links:rechts)lenkgriff(m,G,n,lenk)};
export const lenkgriff=(m,G,n,lenk=0,wi)=>{const s=n==='l'?1:-1,L=G.lenkradOrt;L.updateMatrixWorld(true);const a=(wi??1.25)*-s*-1+0,w=PI/2-s*0;/* Winkel ab oben */const al=s*(wi??1.35)-lenk*1.2,P=L.localToWorld(V(sin(al)*.187,cos(al)*.187,0)),tg=L.localToWorld(V(sin(al)*.187+cos(al),cos(al)*.187-sin(al),0)).sub(P).normalize(),in_=L.localToWorld(V(0,0,0)).sub(P).normalize(),ax=s>0?tg.clone().negate():tg;const q=G.getWorldQuaternion(new T.Quaternion());umfass(m,n,P,{achse:ax.y<0?ax.negate():ax,flaeche:in_.clone().multiplyScalar(.6).add(V(0,-.1,.8).applyQuaternion(q)),ellbogen:V(s*.7,-1,-.4).applyQuaternion(q)},{r:.0135,f:.72,dau:.5})};
// Ding in die Hand: Griffachse (lokal z des Dings) auf der Achse a, Punkt p des Dings an P
export const inHand=(m,n,g,P,a,oben,{p=[0,0,0],flaeche,ell,r=.0155,f=.68,dau=.5}={})=>{leg(g,P,a,oben,p);umfass(m,n,P,{achse:a,flaeche,ellbogen:ell||m._r_((n==='l'?1:-1)*.7,-.8,-.3)},{r,f,dau})};
export const strahltest=(b,x,y,n='')=>{const r=new T.Raycaster();r.layers.enableAll();b.cam.updateMatrixWorld(true);b.s.updateMatrixWorld(true);r.setFromCamera(new T.Vector2(x,y),b.cam);const h=[];b.s.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.name==='himmel')return;const l=r.intersectObject(o,false)[0];if(l)h.push([l.distance,o.geometry.type,o.material.type,o.material.color?.getHexString?.(),l.point.toArray().map(v=>v.toFixed(2)).join()])});h.sort((a,c)=>a[0]-c[0]);console.log('TREFFER',n,JSON.stringify(h.slice(0,7)))};
