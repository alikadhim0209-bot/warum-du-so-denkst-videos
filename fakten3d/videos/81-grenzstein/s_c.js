import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,F,S,haeng,wo,steh,geh,Q,mess,nick,pulse,nach,hz,schnitt,kopfP,stemm,mf,SX} from './platz.js';
import * as D from './dinge.js';import {buero,TH} from './buero.js';import {claraMit,halte} from './s_b.js';import {kuh,kuhLebt} from './kuh.js';
const SITZT=-.80;
// Bürgermeister auf dem Stuhl, Füße am Boden
export const sitzt=(m,t,o={})=>{wo(m,0,SITZT,0);m.sitzen(t,.515,{beugen:.04,...o});m.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,V(.14*s,0,SITZT+.36),{drehung:.15});m.updateMatrixWorld(true)};
const becherHand=(m,be,t)=>{const c=be.localToWorld(be.henkelP.clone());umfass(m,'r',c,{achse:V(0,1,0).applyQuaternion(be.quaternion),flaeche:V(1,0,.25).applyQuaternion(be.quaternion),ellbogen:V(-.8,-.8,-.35)},{r:.012,f:.72,dau:.35,d:.012})};
export default [
// ---- Im Rathaus lacht der Bürgermeister
S('lacht',10,'Im',0,null,b=>{const O=buero(b),m=L.meister(b),c=claraMit(b),be=D.becher(b),z=D.zeitungZu(b),r=D.rolle(b);D.laubImHaar(b,c);z.position.set(.30,TH+.010,.10);z.rotation.set(-PI/2,0,.25);const Tr=b.zeit(11,'„Wegen'),TE=b.dauer;
  return t=>{O.uhr(t);const la=1-stufe(Tr-.25,Tr-.05,t)*.55,h=abs(sin(t*9.2))*la;sitzt(m,t,{beugen:-.10+.10*stufe(Tr-.3,Tr+.1,t)+.025*h,kopf:[-.12*la+.05*h,.0,.05*sin(t*3)]});
    be.position.set(-.055,1.005+.010*h,SITZT+.375);be.rotation.set(.04*h,.10,.02*sin(t*9));be.updateMatrixWorld(true);becherHand(m,be,t);m.updateMatrixWorld(true);
    // linke Hand klopft beim Lachen auf den Tisch
    const kl=pulse(t,[.55,1.05,1.55],.10,.12)*la;armMisch(m,'l',()=>flach(m,'l',V(.27,TH+.012,-.35),{finger:V(-.25,-.05,1).normalize(),flaeche:V(0,-1,0),ellbogen:V(1,-.2,-.5)},.12,{spreiz:.2}),()=>flach(m,'l',V(.27,TH+.11,-.37),{finger:V(-.25,.15,1).normalize(),flaeche:V(0,-1,0),ellbogen:V(1,-.2,-.5)},.12,{spreiz:.2}),kl);
    mf(m,t,[[0,'lacht'],[Tr-.10,'strahl',1,.18],[TE-.35,'lacht',.8,.2]]);const fl=m.teile.fliege;if(fl&&!fl.isSkinnedMesh)fl.rotation.z=.10*sin(t*26)*h;m.schau(V(.55,1.55,1.4),.6);m.reden(t,{worte:b.worte(11).filter(w=>w.t0<b.zeit(11,'Dann')-.05)});
    steh(c,-.20,1.0,PI+.10,t,{beugen:.05+.02*sin(t*5),atem:sin(t*5)});const P=c._p(0,1.02,.40);r.position.copy(P);r.quaternion.setFromUnitVectors(V(0,0,1),c._r_(.95,.18,.1).normalize());for(const [n,s] of [['l',1],['r',-1]])umfass(c,n,P.clone().add(c._r_(s*.13,.025*s,.013*s)),{achse:c._r_(s,.18*s,0),flaeche:c._r_(0,-.4,1),ellbogen:c._r_(s*.8,-.9,-.2)},{r:.024,f:.72,dau:.5});mf(c,t,[[0,'eilig'],[.8,'fordernd',1,.3]]);c.schau(kopfP(m),.8);
    kamBahn(b,t,[[0,[.31,1.72,2.40],[-.05,1.13,-.55],36,0],[TE*.42,[.30,1.58,1.75],[-.05,1.09,-.55],32,0],[TE,[.28,1.50,1.22],[-.04,1.06,-.55],30,0]]);b.fokus(m.k.kopf,{blende:.8});mess(b,be.zeichen,t,'Becher')}}),
// ---- Dann sieht er die Karte. Und schluckt
S('schluckt',11,'Dann',0,null,b=>{const O=buero(b),m=L.meister(b),c=claraMit(b),be=D.becher(b),z=D.zeitungZu(b),k=D.karte(b);D.laubImHaar(b,c);const Tk=b.zeit(11,'Karte'),Tu=b.zeit(12,'Und'),Ts=b.zeit(12,'schluckt'),TE=b.dauer,TA=Math.max(Ts+.36,TE-1.22);
  const guss=b.teilchen(40,'tropfen',(i,t)=>{const T0=Ts-.02+i*.018,a=t-T0;if(a<0||T0>TA+.02)return null;const p=be.localToWorld(V(.055,.145,.035));const y=p.y-4.905*a*a-.25*a;if(y<TH+.006)return null;return{p:[p.x+.10*a+.004*sin(i*5),y,p.z+.06*a],s:.011,a:1,c:[.20,.10,.04],r:0}});
  const see=b.netz(new T.CircleGeometry(1,40),b.mat('#3a1f0f',{rau:.12,lack:.6}),[-.02,TH+.004,-.26],[-PI/2,0,0]);
  return t=>{O.uhr(t);const e=stufe(.02,.42,t),tip=stufe(Tk-.30,Tk-.04,t),frost=stufe(Tk-.10,Tk+.25,t),kip=stufe(Ts-.16,Ts+.35,t)*(1-stufe(TA,TA+.18,t)),auf=stufe(TA,TA+.42,t),sch=stufe(Ts-.03,Ts+.10,t)*(1-stufe(Ts+.14,Ts+.32,t));
    const sitz=()=>{sitzt(m,t,{beugen:.02+.08*tip,kopf:[.02-.04*sch,0,0]});be.position.set(-.115,1.0-.02*kip,SITZT+.375);be.rotation.set(.35*kip,.10,-.95*kip,'YXZ');be.updateMatrixWorld(true);becherHand(m,be,t);flach(m,'l',V(.27,TH+.012,-.35),{finger:V(-.25,-.05,1).normalize(),flaeche:V(0,-1,0),ellbogen:V(1,-.2,-.5)},.12,{spreiz:.2})};
    const hoch=()=>{wo(m,.06,SITZT+.08,.25);m.stehen(t,{beugen:.10,tief:.02});m.updateMatrixWorld(true);be.position.set(-.36,TH,-.18);be.rotation.set(0,.4,0);be.updateMatrixWorld(true);becherHand(m,be,t);const Z=m._p(.24,1.06,.27);umfass(m,'l',Z,{achse:m._r_(-.5,.9,0),flaeche:m._r_(-.35,0,-1),ellbogen:m._r_(1,-.4,-.2)},{r:.018,f:.62,dau:.4})};
    if(auf<=0)sitz();else misch(m,sitz,hoch,auf);if(auf>0){be.position.set(lerp(-.115,-.36,auf),lerp(1.0,TH,auf),lerp(SITZT+.375,-.18,auf));be.rotation.set(0,lerp(.10,.4,auf),lerp(-.95*0,0,auf));}be.kaffee.visible=t<Ts+.3;
    // Zeitung: liegt, dann in der linken Hand
    if(t<TA+.16){z.position.set(.30,TH+.010,.02);z.rotation.set(-PI/2,0,.25)}else{const q=m.handpunkt('l',.075,.028),u=stufe(TA+.16,TA+.36,t);z.position.lerpVectors(V(.30,TH+.05,.02),q.add(V(.02,.06,.03)),u);z.quaternion.setFromEuler(new T.Euler(-PI/2,0,.25)).slerp(new T.Quaternion().setFromEuler(new T.Euler(-.2,.5,.35)),u)}
    O.stuhl.position.z=-.82-(.95*(1-(1-stufe(TA+.05,TA+.95,t))**2)*.9);O.stuhl.rotation.y=.9*stufe(TA+.05,TA+.9,t);
    const gr=stufe(Ts,TA+.3,t);see.visible=gr>0;see.scale.set(.02+.17*gr,.02+.10*gr,1);
    mf(m,t,[[0,'strahl'],[Tk-.16,'gefroren',1,.16],[Tu-.10,'schluck',1,.22],[TA-.05,'schreck',1,.12]]);m.schauFolge(t,[[0,V(.5,1.5,1.2),.7],[.35,V(.0,.93,.12),.75,.22],[Tu+.10,V(.12,1.35,1.2),.7,.22],[TA-.10,V(-.1,.76,-.2),.7,.10],[TA+.32,V(1.6,1.4,2.0),.8,.2]]);
    // Karte: Rückseite zur Kamera, Oberkante unter seinem Gesicht
    const br=.60,x=.10,yk=lerp(.70,1.0,e)-.34*stufe(TA-.05,TA+.30,t),zk=lerp(.50,.03,e);const li=V(x-br/2+.10*(1-e),yk,zk),re=V(x+br/2-.10*(1-e),yk,zk),au=V(0,.93,.37).normalize(),no=V(0,.37,-.93).normalize();k.lege(re,li,au,no,{bauch:-.05-.25*(1-e),halt:.45,t,wind:.05+.45*pulse(t,[Tk-.02,Tk+.22],.07,.09)+.5*pulse(t,[TA+.2],.1,.4)});
    steh(c,.20,.60,PI,t,{beugen:.30,atem:sin(t*4)});c.updateMatrixWorld(true);
    mf(c,t,[[0,'fordernd']]);c.schau(kopfP(m),.8);c.visible=false;
    kamBahn(b,t,[[0,[-.36,1.50,.62],[.0,1.03,-.55],46,0],[Tk,[-.30,1.42,.54],[.0,1.02,-.55],45,0],[Ts,[-.24,1.38,.42],[-.02,1.03,-.55],45,0],[TA,[-.26,1.40,.46],[-.01,1.08,-.55],44,0],[TA+.45,[-.32,1.47,.64],[.05,1.22,-.55],52,0],[TE,[-.33,1.48,.66],[.05,1.22,-.55],52,0]]);b.fokus(m.k.kopf,{blende:.9});mess(b,be.zeichen,t,'Becher')}}),
];
