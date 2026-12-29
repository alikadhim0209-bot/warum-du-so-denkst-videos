// Gemeinsames aller Szenen. Alle Zeiten in den Szenen sind FILMSEKUNDEN (F)
import {T,V,kf,lerp,clamp,stufe,zufall,griffziel,malTex} from 'fakten3d';import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';import {kneif} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,weg,strecken} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import {dorf,H,FEN,UHR,KASTEN,DAECHER,mauer} from './dorf.js';import {schaf as schaf0} from './schaf.js';import {M,A,markePixel} from './zeichen.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,griffziel,malTex,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,quat,haut,mund,achsen,mix,weg,strecken,hook,L,D,dorf,H,FEN,UHR,KASTEN,DAECHER,mauer,M,A,markePixel};
export const schaf=(b,o)=>{const s=schaf0(b,o);b.s.add(s);return s};
// Szene ab Filmzeit von; bau liefert f(F). worte(satz) in Filmzeit
const PRUEF=0;
export const S=(name,von,bau)=>({name,ab:von===0?0:von+.06,bau(b){const f=bau(b);let alt=-1;return t=>{f(t+von,t);if(PRUEF&&alt!==t){alt=t;b.s.updateMatrixWorld(true);const z=[];for(const q of b._marken||[]){try{const r=markePixel(b,q);const px=typeof r==='object'?(r.breite??r.px??JSON.stringify(r)):r;z.push('Z'+(typeof px==='number'?Math.round(px):px))}catch(e){z.push('?')}}b.s.traverse(o=>{if(o.k?.kopf&&o.visible){const p=o.k.kopf.getWorldPosition(V()).add(V(0,.06,0)),n=p.clone().project(b.cam);z.push(o.o.gesicht.slice(0,3)+'@'+p.toArray().map(v=>v.toFixed(2)).join(',')+'>'+n.x.toFixed(2)+','+(.5-.5*n.y).toFixed(2))}});console.log('F'+(t+von).toFixed(2)+' '+z.join(' | '))}}},von});
export const kopf=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const stell=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0,'YXZ');m.updateMatrixWorld(true)};
export const reden=(m,t,w,a,c,st=1.35)=>m.reden(t,{worte:w.slice(a,c),staerke:st});
export const kam=(b,F,K,o={})=>kamBahn(b,F,K,o);
export const setz=(g,p,ry=0,rx=0,rz=0)=>{g.position.set(...p);g.rotation.set(rx,ry,rz,'YXZ');return g};
export const lin=(F,K)=>kf(F,K,u=>u);
// Handy in der Faust: P Mitte, vorn = Schirmrichtung, oben = Oberkante
export function haltHandy(m,n,g,P,{vorn,oben=V(0,1,0),ellbogen,f=.42}={}){const z=vorn.clone().normalize(),a=oben.clone().addScaledVector(z,-oben.dot(z)).normalize();D.lageZ(g,P,z,a);umfass(m,n,P.clone().addScaledVector(a,-.030),{achse:a,flaeche:z,ellbogen},{r:.012,f,dau:.30,d:.010});return g}
// Tasse am Henkel. P = Tassenboden, vorn = Richtung des Zeichens
export function haltTasse(m,n,g,P,{vorn,oben=V(0,1,0),ellbogen}={}){D.lageZ(g,P,vorn,oben);const h=g.localToWorld(V(g.henkel?.[0]??.086,g.henkel?.[1]??.060,0)),x=V(1,0,0).applyQuaternion(g.quaternion);umfass(m,n,h,{achse:oben,flaeche:x.multiplyScalar(-1),ellbogen},{r:.010,f:.80,dau:.55,d:.010});return g}
// Platte (Tablet) mit beiden Händen an den Seiten. b2 = halbe Breite
export function haltPlatte(m,g,P,{vorn,oben=V(0,1,0),b2=.128,f=.35,tief=-.02}={}){D.lageZ(g,P,vorn,oben);const y=V(0,1,0).applyQuaternion(g.quaternion),x=V(1,0,0).applyQuaternion(g.quaternion);for(const n of ['l','r']){const s=n==='l'?1:-1;const li=m._r_(1,0,0),sx=li.dot(x)>0?s:-s;umfass(m,n,g.localToWorld(V(sx*b2,tief,0)),{achse:y,flaeche:x.clone().multiplyScalar(-sx).addScaledVector(vorn,.55),ellbogen:m._r_(s*.8,-.8,-.1)},{r:.008,f,dau:.35,d:.008})}return g}
// Hocke mit aufgestellten Füßen
export const hocke=(m,t,k=1,o={})=>{m.pose({atem:sin(t*1.9),tief:.50*k,beugen:.42*k,versatz:[0,0,-.10*k],kopf:[-.18*k,0,0],...o});m.fuss('l',m._p(.15,0,.12*k),{knie:m._p(.34,.6,1)});m.fuss('r',m._p(-.14,.0,-.18*k),{spitze:.55*k,knie:m._p(-.40,.4,1)})};
// Uhr zittert vor dem Umschlagen
export const zitter=(F,Z,von=1.5)=>F<Z?stufe(Z-von,Z-.15,F)*(.5+.5*sin(F*46))*(.5+.5*sin(F*17)):0;
export const klapp=(F,Z)=>clamp((F-Z+.085)/.085);
// Fensterleute an festen Plätzen: Kind mit Tablet, Opa mit Laptop, Bäckerin in der Ladentür
export const kindOrt=(m,dx=0,y=2.62,z=-.33)=>stell(m,FEN.kind[0]+dx,z,.35,y),opaOrt=(m,dx=0,z=-.42)=>stell(m,FEN.opa[0]+dx,z,.10,2.28);
export function kindTablet(b,O,{laeuft=()=>false,gesicht='starr70',nah=0,schau}={}){const m=L.kind(b),t=D.tablet(b);m.tab=t;return Object.assign(m,{spiel(F,o={}){const g=o.gesicht||gesicht,l=laeuft(F);kindOrt(m,.08);m.stehen(F,{beugen:.06+(o.beugen||0),atem:sin(F*2)});const P=V(FEN.kind[0]+.10,3.43+(o.hoch||0)+.006*sin(F*3)+(l?.012*abs(sin(F*6)):0),.00-(o.druck||0));haltPlatte(m,t,P,{vorn:V(.42,.18,1),oben:V(-.10,1,-.22)});t.setze(F,l);m.schau(schau||P.clone().add(V(0,.05,.03)),o.anteil??.9);m.mimik(g,o.st??1,{t:F})}})}
export function opaLaptop(b,O,{gesicht='gott70'}={}){const m=L.opa(b),l=D.laptop(b,{auf:1.80});m.lap=l;setz(l,[FEN.opa[0]+.16,3.255,-.02],.95);return Object.assign(m,{spiel(F,o={}){opaOrt(m,-.14);m.stehen(F,{beugen:.24,neigen:-.03,atem:sin(F*2)});const k=o.klopf??1,q=Math.pow(abs(sin(F*7.5)),3)*k;const P=l.deckel.localToWorld(V(-.10,.215+.055*(1-q),-.01));l.setze(F);l.rotation.z=.02*q*k;m.schau(l.deckel.localToWorld(V(0,.1,0)),.85);m.mimik(o.gesicht||gesicht,1,{t:F});m.hand('r',P.clone().add(V(-.06,.075,-.05)),{finger:V(.45,-.55,.70),flaeche:V(-.2,-.85,-.45),ellbogen:m._r_(-.8,-.25,-.4)});m.finger('r',.85);flach(m,'l',V(FEN.opa[0]+.34,3.262,-.16),{finger:V(-.3,0,1),flaeche:V(0,-1,0),ellbogen:m._r_(.8,-.4,-.4)},.15)}})}
export function owenFenster(b,o={}){return L.owen(b,o)}
export const OF=[FEN.owen[0],2.36,-.06];
export const ecke=(b,text,{breite=.40,oben=.055,links=.05}={})=>{const c=document.createElement('canvas'),g=c.getContext('2d'),fs=110,F0=`800 ${fs}px Montserrat`;g.font=F0;const w=Math.ceil(g.measureText(text).width+70);c.width=w;c.height=160;g.font=F0;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=22;g.strokeStyle='#0b0b0b';g.strokeText(text,35,84);g.fillStyle='#fff';g.fillText(text,35,84);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1,160/w),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.layers.set(1);m.renderOrder=999;m.frustumCulled=false;b.s.add(m);return u=>{const k=b.cam,d=Math.max(.3,k.near*4),Ho=2*d*Math.tan(k.fov*PI/360),Wi=Ho*k.aspect;m.visible=u>0;m.material.opacity=clamp(u);m.scale.setScalar(Wi*breite);k.updateMatrixWorld();m.position.set(-Wi/2+Wi*(links+breite/2),Ho*(.5-oben),-d).applyMatrix4(k.matrixWorld);m.quaternion.copy(k.quaternion)}};
export const gucker=(b,wer,name,y=2.2)=>{const m=wer(b);m.name=name;return m};
