import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,s1,haut,mund,achsen,mix,hook,L,F,S,haeng,wo,steh,geh,Q,mess,pulse,nach,kopfP,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';
// ---------- Sammelplatz A: Helferin im Ursprung, Blick +z, Lampenkette hinten. Wird von Bild 1, 19, 22, 23, 24 benutzt
export const KA=-1.12; // Kalle links
export function platzA(b,o={}){return F.lava(b,{ziel:[-.2,1,-.4],weite:3.6,rx:3.8,rz:2.6,moosN:40,bus:[6.2,-24,-.42,1],...o,licht:{sonne:[.55,.60,.50],...(o.licht||{})}})}
// Haltung beim Rufen, für das erste und das letzte Bild gleich. u = Hände am Mund
export function rufPose(m,t,u=1,{yaw=.06,schrei=1}={}){steh(m,0,0,yaw,t,{beugen:.03+.05*schrei*(.5+.5*sin(t*9))*u,neigen:.02*sin(t*2.1),kopf:[-.10*u,.05*sin(t*1.7),.02*sin(t*3)]});}
export const K0=[[.30,1.37,1.30],[.02,1.315,0],30,0];
// die vier nahen Mitsuchenden, gleich im ersten und im letzten Bild. la = lachen 0..1
export function leuteA(b){const su=[[0,-2.5,-2.3,.5],[1,1.55,-2.0,-.35],[2,2.7,-3.3,-.6],[3,-1.0,-3.9,.15]].map(([i,x,z,y])=>[L.sucher(b,i),x,z,y]);return(t,la=0,P=null)=>su.forEach(([s,x,z,y],i)=>{const g=.18*sin(t*.8+i),w=la*.02*sin(t*30+i*2);steh(s,x+g,z,lerp(y+.3*sin(t*.9+i*2),Math.atan2(-x,-z),la),t+i*2,{beugen:.05+.10*la+w,kopf:[-.06*la,0,0]});if(la>.02)s.mimikFolge(1,[[0,i%2?'sucht82':'ruft82',1],[.5,'lacht82',la,.01]]);else s.mimik(i%2?'sucht82':'ruft82',1,{t:t+i});frei(s,'r',[.26,1.10+.03*sin(t*3+i),.34],[.05,-.1,1],[-.2,-1,0],[.8,-.8,-.1],.6)})}
export function lichtA(b){b.punkt([1.1,1.7,1.5],'#ffcf98',2.6,4);b.punkt([-1.5,2.2,1.7],'#ffd3a2',3.2,4)}
export default [
S('wo',null,null,0,0,b=>{const O=platzA(b),m=L.helferin(b),k=L.kalle(b),l=D.taschenlampe(b),la=D.taschenlampe(b,{farbe:'#b8452c'}),Li=F.licht(b,{st:20}),bm=K.baumel(b,l),h=hook(b,'Wo steckt\nsie bloß?',{oben:.115,bis:1.55,breite:.74,akzent:'sie'});lichtA(b);
  const su=leuteA(b);const Tr=b.zeit(0,'Rund'),Tb=b.zeit(0,'brüllen'),W0=b.worte(0).filter(w=>w.t0<Tr-.02);
  return t=>{O.tick(t);rufPose(m,t);const lk=m._p(-1.2+.0,1.4,5);
    m.schauFolge(t,[[0,V(.5,1.42,5),.6],[Tr+.15,V(-3.2,1.4,4),.75,.35],[Tb+.1,V(2.6,1.4,4),.7,.4]]);mf(m,t,[[0,'ruft'],[Tr-.05,'sucht',1,.2],[Tb-.12,'ruft',1,.18]]);if(t<Tr+.05)m.reden(t,{worte:W0});K.trichter(m,1);bm(m,'r',t,{sw:.20});
    const kt=stufe(Tr-.2,Tr+.25,t);steh(k,KA,-.35,.12,t+1,{beugen:.04+.05*(.5+.5*sin(t*8))*kt,kopf:[-.08,.12*sin(t*1.3),0]});k.schauFolge(t,[[0,V(-3,1.8,4),.7],[Tr+.4,V(1.5,1.7,5),.7,.4]]);mf(k,t,[[0,'sucht'],[Tr-.1,'ruft',1,.2]]);
    const w=-.35+.55*sin(t*1.5);K.lampeHalten(k,'r',la,Li,k._p(-.27,1.12,.34),V(sin(w)*.8,-.05,1),1);armMisch(k,'l',()=>haeng(k,'l'),()=>{const M=mund(k),A=achsen(k);k.hand('l',M.clone().addScaledVector(A.li,.085).addScaledVector(A.auf,-.13).addScaledVector(A.vor,.02),{finger:A.auf.clone().addScaledVector(A.vor,.35),flaeche:A.li.clone().negate().addScaledVector(A.vor,-.3),ellbogen:k._r_(.8,-1,.2)});k.finger('l',.24,{dau:.05,spreiz:-.5})},kt);
    su(t);
    kamBahn(b,t,[[0,...K0],[.42,[.29,1.375,1.34],[.01,1.32,0],30,0],[b.dauer*.78,[-.42,1.60,3.80],[-.50,1.20,-.2],43,0],[b.dauer,[-.50,1.62,3.98],[-.52,1.20,-.2],43,0]]);b.fokus(m.k.kopf,{blende:lerp(.8,.35,stufe(.4,2.4,t))});h(t)}}),
S('schlucht',1,'In',0,null,b=>{const O=F.lava(b,{ziel:[0,1,-1],weite:4.2,rx:2.1,rz:13,moosN:46,moosUm:6,bus:null,ketteO:{n:16,z:-20,kegel:5,breit:14,luecke:[-3.6,3.6]},felsen:[[-3.1,-4.5,1.6,1.5,1,.4],[3.2,-5.2,1.8,1.6,2,1.1],[-3.3,-8.5,2.2,1.7,3,2],[3.5,-9.5,2.4,1.7,4,.3],[-2.4,-13,2.4,1.8,5,1],[2.6,-14.5,2.6,1.9,1,2.6]],licht:{sonne:[.45,.72,.50],ziel:[0,1,-1]}});
  const k=L.kalle(b),m=L.helferin(b),l=D.taschenlampe(b),la=D.taschenlampe(b,{farbe:'#b8452c'}),Li=F.licht(b,{st:70,laenge:6.5,r2:1.35,kegel:.7,winkel:.24}),L2=F.licht(b,{st:36,laenge:5,r2:1.0,winkel:.22});b.punkt([-.8,2.4,3.0],'#ffd5a4',3.2,5);const Tv=b.zeit(1,'verschwunden');
  return t=>{O.tick(t);const v=.72,s=v*t,z=.6-s,st=1-stufe(Tv-.1,Tv+.35,t)*.0;geh(k,.42,z,PI+.03,s,{laenge:.60});const w=.55*sin(t*1.7+.4);K.lampeHalten(k,'r',la,Li,k._p(-.26,1.14,.36),V(-.12+w*.75,-.05+.10*sin(t*2.3),-1),1);k.schauFolge(t,[[0,V(-1.5,1.6,-9),.8],[Tv-.25,V(-1.1,1.35,z-.3),.8,.3]]);mf(k,t,[[0,'sucht'],[Tv-.2,'ernst',1,.2]]);
    geh(m,-.50,z-.45,PI-.04,s,{laenge:.50,ph:.4});const w2=-.5*sin(t*1.5);K.lampeHalten(m,'r',l,L2,m._p(-.26,1.10,.36),V(.15+w2*.7,-.02+.08*sin(t*2),-1),1);m.schauFolge(t,[[0,V(1.5,1.3,-9),.8],[Tv-.05,V(1.2,1.9,z-.3),.75,.3]]);mf(m,t,[[0,'sucht']]);
    kamBahn(b,t,[[0,[.40,1.72,z+2.75],[-.10,1.27,z-1.2],43,0],[b.dauer,[.26,1.78,z+2.60],[.06,1.31,z-1.2],43,0]]);b.fokus(k.k.brust,{blende:.35});mess(b,b._marken[0],t,'Weste')}}),
];
