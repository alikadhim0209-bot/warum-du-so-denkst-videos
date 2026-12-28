// Alle Szenen im Hof
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import {registriereAusdruck} from 'mimik';
import {kopfPunkte} from '/engine/zubehoer.js';
import {sie,er,greif,kapseln,mitte,feder,PI,s1} from './figuren.js';
import {hof,SX,ZX,leineY,leineZ,korbBau} from './hof.js';
import {socke,bausch,haengLinie,tropfen} from './socke.js';
import {hook} from './hook.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs;
registriereAusdruck('prueft',{r:{eyeBlinkRight:1,eyeSquintRight:.9,cheekSquintRight:.9,browDownRight:.85,eyeSquintLeft:.25,browOuterUpLeft:1,browInnerUp:.25,noseSneerRight:.75,mouthLeft:.55,mouthPucker:.25,mouthPress:.4,mouthFrownLeft:.35,mouthShrugLower:.35},kopf:[0,0,0],blinz:0});
registriereAusdruck('gemuetlich',{r:{mouthSmile:.55,eyeBlink:.26,browInnerUp:.35,browOuterUp:.25,cheekSquint:.3,mouthDimple:.3},kopf:[0,0,.04],blinz:.6});
registriereAusdruck('klatschnass',{r:{eyeBlink:.30,browInnerUp:.9,browOuterUp:-.4,mouthPress:.75,mouthFrown:.6,mouthRollLower:.35,cheekPuff:.18},kopf:[.02,0,0],schweiss:1,blinz:1.2});
registriereAusdruck('hauchen',{r:{jawOpen:.34,mouthFunnel:.55,mouthPucker:.25,browInnerUp:.55,browOuterUp:.35,cheekPuff:.1,eyeSquint:.25},kopf:[0,0,0],blinz:.4});
export const kamBahn=(b,t,K,o={})=>{const k=kf(t,K.map(([z,p,q,f,r=0])=>[z,[...p,...q,f,r]]));b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,roll:k[7],wackeln:.003,...o});b.cam.updateMatrixWorld(true);return V(...k.slice(0,3))};
const SIE=V(-.30,0,.17),ER=V(.80,0,.20);
// Grundaufbau
export function garten(b,{korb=[-.86,.32],vol=false,nachbar=true,klammer=true,...o}={}){const h=hof(b,{vol,sockeKlammer:klammer,...o});const m=sie();b.add(m);m.position.copy(SIE);let e=null;if(nachbar){e=er();b.add(e);e.position.copy(ER);e.rotation.y=-1.15}const so=socke(b),dr=tropfen(b,{r:.040});const k=korbBau(b);k.position.set(korb[0],.015,korb[1]);k.rotation.y=.35;b.look('klar',{farbtreu:.7,bloom:.3});
  // Stoff des Kleids: nass = dunkler, glänzender
  const km=[];m.traverse(x=>{const M=x.material;if(M&&M.userData&&M.userData.kleid&&!km.some(y=>y[0]===M))km.push([M,M.color.clone(),M.roughness])});
  const nass=k=>{for(const [M,c,r] of km){M.color.copy(c).multiplyScalar(lerp(1,.50,k));M.roughness=lerp(r,.42,k)}};
  return{b,h,m,e,so,dr,k,nass}}
// Socke an der Leine, Hand der Figur m (n) greift sie. zu 0..1 = Hand an der Socke, druck 0..1
const OPL={r:{finger:V(.60,.16,.78),flaeche:V(.72,0,-.62),ellbogen:V(-.3,-.95,-.25)},l:{finger:V(-.60,.10,.79),flaeche:V(-.72,0,-.62),ellbogen:V(.3,-.95,-.25)}};
// AL: Durchhang durch nasse, schwere Wäsche (jede Szene setzt ihn zuerst)
let AL=0;export const ankerS=t=>V(SX+.002,leineY(SX,t,AL)-.004,leineZ(SX,t));
export function anLeine(G,t,L=[],{wind=.4,naeh=0,ab=.150}={}){const o=ankerS(t),w=.10*wind*sin(t*2.3)+.05*wind;let gr=null,st=0;const raff=[],kap=[];for(const {m,n,zu,druck} of L){if(zu>.25)kap.push(...kapseln(m,n));if(zu*druck>st){st=zu*druck;gr=mitte(m,n)}raff.push([.31,.72*stufe(.3,1,zu)*druck,.12])}G.so.setze({punkte:haengLinie(o,{w:w*(1-st),griff:st>0?gr:null,sg:.31,zug:Math.min(1,st*1.6),wel:.03*wind*sin(t*3.1)}),flach:V(.12*sin(t*1.7)*wind,0,1),kapseln:kap,raff,t,nass:G.sn??.4});return o}
// Griffpunkt an der hängenden Socke
export const griffP=(t,dx=0)=>{const o=ankerS(t);return V(o.x-.004+dx,o.y-.132,o.z+.004)};
export function handAnSocke(m,n,t,{zu=1,druck=1,weg}={}){const s=n==='r'?-1:1,Z=griffP(t),frei=weg||V(Z.x+s*.16,Z.y-.10,Z.z+.06),p=frei.clone().lerp(Z,zu),op=OPL[n],f=lerp(.22,lerp(.40,.72,druck),zu);greif(m,n,p,op,{f,dau:lerp(.1,.45,druck*zu)})}
// Socke an der Wange (rechte Hand, Kopf muss fertig sein): zusammengeknüllt unter den Fingern, der Fuß hängt aus der Faust. Liefert Mitte und Richtungen
let WP=null;
export function anWange(G,t,{druck=1}={}){const {m,so}=G;m.updateMatrixWorld(true);if(!G.bau)G.bau=bausch(G.b,so);const K=m.kopf,R=(x,y,z)=>V(x,y,z).transformDirection(K.matrixWorld),nr=R(-.86,-.06,.50),auf=R(.06,1,.02).addScaledVector(nr,0),vo=auf.clone().cross(nr).multiplyScalar(-1).normalize();auf.copy(nr).cross(vo).multiplyScalar(-1).normalize();
  const W0=K.localToWorld(V(-.0575,-.046,.054)),di=lerp(.036,.029,druck),M=W0.clone().addScaledVector(nr,di*.80);
  // Hand umfasst den Bausch von außen: Finger über die Oberseite gekrümmt, Daumen unter dem Kiefer
  const na=R(-.97,-.10,.22),fi=R(.10,.97,.14);const Z=M.clone().addScaledVector(na,.040-.006*(1-druck)*-1).addScaledVector(fi,-.082).addScaledVector(vo,-.012);
  const f=.40+.05*druck;m.hand('r',Z,{finger:fi,flaeche:na.clone().negate(),ellbogen:V(-.62,-.75,.25)});m.finger('r',f,{zei:f*.92,mit:f,rin:f*1.04,kle:f*1.08,dau:.30,spreiz:.10});m.updateMatrixWorld(true);
  if(!WP){WP=kopfPunkte(m).filter(p=>!p[3]&&p[0]<-.02&&p[1]<.045&&p[1]>-.11&&p[2]>-.02)}const haut=[];for(let i=0;i<WP.length;i+=3){const p=WP[i],w=K.localToWorld(V(p[0]*m.kopfMass,p[1]*m.kopfMass,p[2]*m.kopfMass)).addScaledVector(nr,-.0095);if(w.distanceTo(M)<.10)haut.push([w,null,.0098])}
  const fing=kapseln(m,'r');G.bau.setze({M,auf,vor:vo,nr,kapseln:[...fing,...haut],a:.047,v:.049,d:di});
  const P=(u,q,z=0)=>M.clone().addScaledVector(auf,u).addScaledVector(vo,q).addScaledVector(nr,z);
  // im Bausch liegt der Schaft aufgerollt, Ferse, Fuß und Spitze hängen frei herunter
  const pts=[P(.012,-.010),P(.014,.010),P(-.004,.014),P(-.010,-.006),P(-.018,.004),P(-.046,.012,.002)];const u=pts[5];pts.push(V(u.x-.002,u.y-.045,u.z+.012),V(u.x+.004+.003*sin(t*3),u.y-.090,u.z+.024),V(u.x+.026,u.y-.130,u.z+.032),V(u.x+.058,u.y-.165+.005*sin(t*3.7),u.z+.036),V(u.x+.082,u.y-.200,u.z+.036));
  so.setze({punkte:pts,flach:nr,kapseln:fing,raff:[[0,.8,.12],[.14,.8,.12],[.28,.75,.10]],t,nass:G.sn??.4,falten:1.25});return{M,nr,auf}}
// Socke frei in der Hand (Griff nahe am Bund)
export function inHand(G,t,n='r',{w=0,sg=.17,raff=.72,dir=1}={}){const {m,so}=G,g=mitte(m,n);const c=cos(w),s=sin(w),q=(x,y,z=0)=>V(g.x+(x*c-y*s)*dir,g.y+x*s+y*c,g.z+z);const pts=[q(-.028,.062,.004),q(-.014,.036),q(0,0),q(.004,-.050,.003),q(.004,-.105,.006),q(.010,-.150,.008),q(.040,-.190,.010),q(.085,-.212,.012),q(.125,-.245,.014),q(.146,-.285,.016)];so.setze({punkte:pts,flach:V(0,0,1),kapseln:kapseln(m,n),raff:[[sg,raff,.10]],t,nass:G.sn??.3})}
const nieder=(b,k,o={})=>{};
// Regentropfen platzen auf Kopf und Schultern
const aufKoerper=(b,m,n=60)=>{const P=['kopf','oa_l','oa_r'];return b.teilchen(n,'tropfen',(i,t)=>{const k=b._regen||0;if(zufall(i,9)>k)return null;const L=.22,a=(t/L+zufall(i))%1,id=i*13+Math.floor(t/L+zufall(i))*7,q=P[Math.floor(zufall(id,1)*3)],c=q==='kopf'?m.kopf.localToWorld(V((zufall(id,2)-.5)*.11,.115,(zufall(id,3)-.55)*.12)):m.k[q].getWorldPosition(V()).add(V((zufall(id,2)-.5)*.09,.045,(zufall(id,3)-.5)*.08));const w=zufall(id,4)*6.3;return{p:[c.x+cos(w)*.05*a,c.y+.055*a*(1-a)*2.4,c.z+sin(w)*.05*a],s:.0030+.0025*zufall(id,5),a:.75*(1-a),c:[.85,.93,1]}})};

// Wasser im Gesicht: stehende Perlen und Tropfen, die über Stirn, Wangen und Kinn laufen
const nassGesicht=(b,m,h)=>{const K=kopfPunkte(m).filter(p=>!p[3]&&p[2]>.015&&p[1]<.075&&p[1]>-.112).map(p=>V(p[0]*m.kopfMass,p[1]*m.kopfMass,p[2]*m.kopfMass));const nah=(x,y)=>{let e=null,d=9;for(const p of K){const q=Math.hypot(p.x-x,p.y-y);if(q<d-.0012||(q<d+.0012&&e&&p.z>e.z)){d=Math.min(d,q);e=p}}return e.clone()};
  const frei=(x,y)=>!(abs(abs(x)-.031)<.022&&abs(y)<.016)&&!(abs(x)<.028&&y<-.044&&y>-.096);const P=[];for(let i=0;P.length<46&&i<300;i++){const x=(zufall(i,41)-.5)*.13,y=lerp(-.10,.066,zufall(i,42));if(frei(x,y))P.push(nah(x,y))}
  const L=[];for(let i=0;i<12;i++){const s=i%2?1:-1,x=i<4?s*(.004+.007*zufall(i,43)):s*(.052+.012*zufall(i,43)),w=[];for(let q=0;q<=14;q++)w.push(nah(x*(1-.10*q/14),lerp(.066,-.108,q/14)));for(let r=0;r<2;r++)for(let q=1;q<14;q++)w[q].multiplyScalar(2).add(w[q-1]).add(w[q+1]).multiplyScalar(.25);L.push(w)}
  const M=h.wasserMat.clone();M.color.set('#c99a80');M.opacity=.20;M.envMapIntensity=1.3;M.specularIntensity=1;M.depthWrite=false;const v=b.viele(46+36,new T.SphereGeometry(1,12,10),M,(i,t)=>{const k=b._nassG||0;if(k<.02)return null;if(i<46){if(zufall(i,45)>k)return null;const p=m.kopf.localToWorld(P[i].clone()),s=.0007+.0011*zufall(i,44);return{p:p.toArray(),s:[s,s*1.15,s*.9]}}const n=i-46,j=n%12,w=L[j],T0=.75+.55*zufall(n,46),u0=((t/T0+zufall(n,47))%1),u=clamp(u0+.05*sin(u0*18)),q=u*13.99,a=Math.floor(q);if(zufall(n,48)>k||abs(w[a].x)<.028&&w[a].y<-.044&&w[a].y>-.092)return null;const p=m.kopf.localToWorld(w[a].clone().lerp(w[a+1],q-a)),s=.0011+.0008*zufall(n,49);return{p:p.toArray(),s:[s,s*2.1,s]}},{schatten:false});return v};
// Regen mit regelbarer Dichte k(t) 0..1
const regenK=(b,o,k)=>{const m=b.regen(o),s=m.setze;m.setze=t=>{s(t);m.geometry.instanceCount=Math.round(m.geometry.instanceCount*clamp(k(t)));m.visible=m.geometry.instanceCount>0};return m};
// ============ 0 Aufhänger
const WINK=.52;
const nahBild={p:[-.11,1.545,1.32],z:[-.225,1.545,.22],f:33};
const sieSteht=(m,t,o={})=>{m.rotation.y=WINK;m.stehen(t,{neigen:-.05,kopf:[0,0,.10],...o})};
const wangeKopf=(m,t,z)=>{m.schau(z||[.10,1.52,2.2],.55)};
export const auftakt={name:'nass-oder-kalt',ab:{satz:0},bau(b){const G=garten(b,{nachbar:false,klammer:false}),{h,m,dr}=G,H=hook(b,'Nass oder\nnur kalt?',{oben:.085,breite:.62,akzent:'kalt',bis:1.75});G.sn=.5;const K=b.zeit(0,'Kleid'),WA=b.zeit(0,'Wäsche'),NA=b.zeit(0,'nass');
  return t=>{h.setze(t,{dunkel:.15,wind:.55,nass:.8,tropf:1});const druck=.72+.28*(s1(t,.15,.40)-.6*s1(t,.62,.85)+.6*s1(t,.95,1.2)),seufz=s1(t,NA-.35,NA+.15);
    sieSteht(m,t,{beugen:.05*seufz,kopf:[.10*seufz,.04*sin(t*2.2),.10-.04*seufz]});
    // linke Hand: zeigt fassungslos auf die volle Leine, klatscht dann ans Kleid
    const ho=s1(t,WA-.45,WA-.05)-s1(t,NA-.10,NA+.13);const a=m._p(.25,.86,.06),z=m._p(.44,1.06,.30);m.hand('l',a.lerp(z,ho),{finger:m._r_(lerp(.10,.75,ho),lerp(-1,.18,ho),lerp(.15,.6,ho)),flaeche:m._r_(lerp(-1,-.1,ho),lerp(0,1,ho),0),ellbogen:m._r_(.6,-.6,-.6)});m.finger('l',lerp(.30,.12,ho));
    m.schauFolge(t,[[0,[.12,1.50,2.2],.55],[WA-.4,[-1.5,1.35,.6],.55,.35],[NA-.25,[.05,1.42,2.6],.6,.35]]);
    m.mimikFolge(t,[[0,'prueft',1],[WA-.35,'sprachlos',.9,.25],[NA-.2,'genervt',1,.3]],{kopf:false});
    anWange(G,t,{druck});dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t,k:.86+.14*feder(t,-.05,2.2,4),platz:t-(WA-.1),hoehe:.012});
    kamBahn(b,t,[[0,nahBild.p,nahBild.z,nahBild.f],[1.02,[-.10,1.55,1.25],[-.225,1.55,.22],32.4],[1.72,[.34,1.28,3.24],[-.44,.98,.19],43],[2.45,[.40,1.26,3.10],[-.40,1.02,.19],43],[3.30,[.22,1.50,2.05],[-.22,1.41,.19],40],[4.3,[.16,1.51,1.86],[-.21,1.43,.19],40]]);
    b.fokus([-.24,1.5,.24],{blende:lerp(.9,.35,s1(t,1,1.7))});H(t)}}};

// ============ 1 Jede Stunde: Zeitraffer
export const stunde={name:'jede-stunde',ab:{satz:1},bau(b){const G=garten(b,{nachbar:false}),{h,m,dr}=G;const DR=[b.zeit(1,'drückt')-.02,b.zeit(1,'Socke')-.18,b.zeit(2,'Nass')-.10];
  // Wassertropfen, die beim Drücken herausgepresst werden: erst viele, dann keine
  const wq=b.viele(26,h.tropfGeo,h.wasserMat,(i,t)=>{const r=i<18?0:1,d=DR[r]+.10+.30*zufall(i,3),u=t-d;if(u<0||u>.62)return null;const g=griffP(t),x=g.x+.004+(zufall(i,1)-.5)*.05,y0=g.y-.045-.05*zufall(i,2),y=y0-4.905*u*u;if(y<.03)return null;const s=.0045+.002*zufall(i,5);return{p:[x+(zufall(i,6)-.5)*.10*u,y,g.z+.02+(zufall(i,7)-.3)*.12*u],s:[s,s*(1.2+u*2),s]}},{schatten:false});
  return t=>{const zt=t*26,st=t<1.02?0:t<2.06?1:2;let zu=0,dru=0;for(const d of DR){const a=s1(t,d-.34,d-.10),z=d===DR[2]?0:s1(t,d+.46,d+.68);zu=Math.max(zu,a-z);dru=Math.max(dru,s1(t,d-.08,d+.06)*(1-(d===DR[2]?0:s1(t,d+.36,d+.52))))}const stf=s1(t,1.0,1.3)+s1(t,2.0,2.3);
    AL=.135-.022*stf;h.setze(t,{last:AL,dunkel:.15+.10*stf,wind:.5,nass:.8-.35*stf,tropf:st===0?.9:st===1?.25:0,zt});G.sn=.62-.24*stf;
    // Sonnenstand wandert: Schatten ziehen durchs Bild
    const q=lerp(-3.9,3.4,clamp((t+.1)/3.4));b.sonne.position.set(b.sonne.target.position.x+q*2.2,b.sonne.target.position.y+9,b.sonne.target.position.z+6);b.sonne.intensity*=1.65*(.74+.26*sin(t*9.5));
    m.rotation.y=1.36;m.position.set(-.34,.03,.15);m.stehen(t,{beugen:.03+.03*dru,drehen:0,neigen:-.02,kopf:[.05*dru,0,.08*sin(t*1.7)+.06*dru]});handAnSocke(m,'r',t,{zu,druck:dru});
    // linke Hand wandert vor Ungeduld in die Hüfte
    const hu=s1(t,.9,1.4);m.hand('l',m._p(.25,.86,.05).lerp(m._p(.205,.985,.035),hu),{finger:m._r_(lerp(.1,-.55,hu),lerp(-1,-.30,hu),lerp(.1,.75,hu)),flaeche:m._r_(-1,0,0),ellbogen:m._r_(1,.05,-.55)});m.finger('l',.30);
    const E=DR[2];m.schauFolge(t,[[0,griffP(t),.62],[E+.22,b.cam.position.clone(),.55,.28]]);m.mimikFolge(t,[[0,'hoffnungsvoll',.8],[DR[0]+.10,'ekel',.8,.14],[DR[1]-.35,'skeptisch',.9,.2],[DR[1]+.10,'igitt',1,.14],[E-.35,'genervt',1,.2],[E+.10,'boese',1.1,.12],[E+.55,'genervt',1.2,.25]],{kopf:false});
    anLeine(G,t,[{m,n:'r',zu,druck:dru}],{wind:.35*(1-zu*.8)});
    wq.setze(t);
    // Gedankentropfen: jedes Mal größer
    let i=-1;DR.forEach((d,j)=>{if(t>d+.10)i=j});const wo=m.kopf.localToWorld(V(.004,.118,-.004));if(i<0)dr.setze(wo,{k:0});else{const p=[.62,.9,1.22][i],pl=i<2?t-(DR[i+1]-.42):-1;dr.setze(wo,{t,k:feder(t,DR[i]+.10,2.3,6),gr:p,platz:pl,hoehe:.012})}
    kamBahn(b,t,[[0,[.80,1.60,1.66],[-.13,1.47,.06],38],[.95,[.78,1.60,1.60],[-.13,1.48,.06],38],[1.35,[.74,1.60,1.48],[-.14,1.495,.06],38],[2.0,[.73,1.60,1.45],[-.14,1.50,.06],38],[2.45,[.66,1.61,1.30],[-.15,1.525,.07],38],[3.6,[.64,1.61,1.24],[-.15,1.53,.07],38]]);b.fokus([-.15,1.54,.15],{blende:.45})}}};

// ============ 2 Der Nachbar fasst hin
export const nachbar={name:'nachbar',ab:{satz:3},bau(b){const G=garten(b),{h,m,e,dr}=G;G.sn=.28;const FA=b.zeit(3,'fasst'),SA=b.zeit(3,'sagt'),TR=b.zeit(4,'trocken');
  return t=>{AL=0;h.setze(t,{dunkel:.36+.05*t,wind:.5,nass:.3,tropf:0});
    // sie zieht die Hand weg und verschränkt fassungslos
    const w=s1(t,.05,.45);m.rotation.y=lerp(1.40,1.05,w);m.position.x=-.33;m.stehen(t,{beugen:.05-.10*w,neigen:0,kopf:[-.04*w,0,-.05]});const hoch=s1(t,TR+.05,TR+.4);m.hand('r',griffP(0).add(V(-.05,-.05,.05)).lerp(m._p(-.30,1.02,.30),w).lerp(m._p(-.34,1.18,.32),hoch),{finger:V(.60,.16,.78).lerp(m._r_(-.35,.35,1),w),flaeche:V(.72,0,-.62).lerp(m._r_(.25,1,-.1),w),ellbogen:V(-.4,-.9,-.2)});m.finger('r',lerp(.35,.16,w));
    // er beugt sich über den Zaun
    const vo=s1(t,FA-.42,FA+.02),zu=s1(t,FA-.30,FA+.06)-s1(t,TR-.34,TR-.10),dru=(s1(t,FA+.02,FA+.18)-.45*s1(t,FA+.32,FA+.46)+.45*s1(t,FA+.52,FA+.66))*(1-s1(t,TR-.42,TR-.28));const sch=s1(t,SA-.02,SA+.22)-s1(t,TR+.05,TR+.3);e.rotation.y=-1.05;e.position.x=lerp(.86,.76,vo);e.stehen(t+3,{beugen:.20*vo-.08*s1(t,TR-.3,TR),drehen:0,kopf:[.02,0,.10*vo-.05*sch]});
    if(zu>.02||t<TR-.05)handAnSocke(e,'l',t,{zu:clamp(zu),druck:clamp(dru),weg:t>SA?e._p(.26,1.0,.32):e._p(.24,.92,.24)});else{const q=s1(t,TR-.05,TR+.40);e.hand('l',e._p(.26,1.0,.32).lerp(e._p(.26,.90,.05),q),{finger:OPL.l.finger.clone().lerp(e._r_(.1,-1,.15),q),flaeche:OPL.l.flaeche.clone().lerp(e._r_(-1,0,0),q),ellbogen:OPL.l.ellbogen});e.finger('l',.28)}
    // Daumen hoch rechts
    const d=s1(t,TR-.28,TR+.02)+.0,dp=.018*sin((t-TR)*12)*Math.exp(-Math.max(0,t-TR)*4)*(t>TR?1:0);e.hand('r',e._p(-.26,.89,.05).lerp(e._p(-.17,1.33+dp,.40),d),{finger:e._r_(lerp(-.1,.85,d),lerp(-1,.05,d),lerp(.1,.55,d)),flaeche:e._r_(lerp(1,.45,d),0,lerp(0,-1,d)),ellbogen:e._r_(-.7,-.8,-.1)});e.finger('r',lerp(.25,1.0,d),{dau:lerp(.3,-.75,d)});
    for(const n of ['l','r'])if(sch>0)e.k['sb_'+n]&&(e.k['sb_'+n].rotation.z+=(n==='l'?1:-1)*.14*sch);
    const auge=e.kopf.getWorldPosition(V()),her=m.kopf.getWorldPosition(V());m.schauFolge(t,[[0,griffP(0),.6],[.30,auge,.7,.3],[FA-.05,griffP(t),.7,.25],[SA,auge,.75,.25]]);e.schauFolge(t,[[0,her,.6],[FA-.3,griffP(t),.65,.25],[SA-.05,her,.7,.3],[TR+.26,b.cam.position.clone(),.6,.22]]);
    m.mimikFolge(t,[[0,'boese',.8],[.30,'verwirrt',.9,.2],[FA+.1,'skeptisch',1,.25],[TR+.08,'sprachlos',1.1,.14]],{kopf:false});e.mimikFolge(t,[[0,'freude',.6],[FA,'nachdenklich',.8,.2],[SA-.05,'gemuetlich',1,.2],[TR,'freude',.75,.16]],{kopf:false});
    if(t>SA+.1&&t<TR+.6)e.reden(t,{text:'Trocken.',ab:TR,start:TR});
    anLeine(G,t,[{m:e,n:'l',zu:clamp(zu),druck:clamp(dru)}],{wind:.4});dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t,k:1,gr:1.0,platz:-1,hoehe:.012});
    kamBahn(b,t,[[0,[.24,1.62,2.3],[.06,1.48,.1],40],[.50,[.24,1.58,3.30],[.24,1.40,.1],43.5],[TR-.38,[.24,1.58,3.22],[.25,1.40,.1],43.5],[TR+.08,[.24,1.60,2.36],[.43,1.52,.1],38],[2.8,[.24,1.61,2.18],[.44,1.53,.1],38]]);b.fokus([lerp(-.1,.45,s1(t,.4,1.0)),1.55,.05],{blende:.35})}}};

// ============ 3 Wolke und Streit
export const wolke={name:'wolke-streit',ab:{satz:5},bau(b){const G=garten(b,{vol:true}),{h,m,e,dr}=G;G.sn=.28;const RE=b.zeit(5,'regnet'),RC=b.zeit(6,'recht'),BL=RE+.42;
  return t=>{const bl=t<BL?0:(Math.exp(-(t-BL)*16)+.8*Math.exp(-Math.max(0,t-BL-.13)*13)*(t>BL+.13?1:0));AL=0;h.setze(t,{dunkel:.56+.06*t,wind:.75,nass:.25,tropf:0,blitz:bl,zt:t*5+30});
    const st=s1(t,1.45,1.95),her=m.kopf.getWorldPosition(V()),ihn=e.kopf.getWorldPosition(V());m.rotation.y=lerp(lerp(1.05,1.40,st),.80,s1(t,RC-.12,RC+.30));m.position.x=-.33;const nick=st*(.03*sin(t*17)+.02*sin(t*9));m.stehen(t,{beugen:.02+.15*st,kopf:[lerp(-.02,.06,st)+nick,0,-.04]});e.rotation.y=-1.1;e.position.x=lerp(.82,.76,st);e.stehen(t+3,{beugen:.17*st,kopf:[.05*st+st*.03*sin(t*14+2),0,.05]});
    // er zeigt nach oben, danach zeigen beide auf die Socke; sie reckt zuletzt die Fingerspitze her
    const z=1-s1(t,1.35,1.75);const S=e.k.oa_r.getWorldPosition(V());const HZ=S.clone().add(V(-.10,.44,.16)),HU=S.clone().add(V(-.22,-.12,.36));e.hand('r',HU.lerp(HZ,z),{finger:V(-.45,.12,.45).lerp(V(-.15,1,-.10),z),flaeche:V(-.2,-1,.1).lerp(V(-.6,-.1,-.8),z),ellbogen:V(.5,-.7,.4)});e.finger('r',1,{zei:.03,dau:.55});e.hand('l',e._p(.26,.89,.06),{finger:e._r_(.1,-1,.15),flaeche:e._r_(-1,0,0)});e.finger('l',.3);
    const fo=s1(t,RC-.12,RC+.30);const A=V(SX-.12,1.50,.16),Z=V(-.045,1.385,.72);m.hand('r',m._p(-.25,.88,.06).lerp(A,st).lerp(Z,fo),{finger:V(.1,-1,.1).lerp(V(.85,.12,.45),st).lerp(V(.02,1,.22),fo),flaeche:V(.9,0,-.2).lerp(V(.1,-1,.1),st).lerp(V(0,-.2,1),fo),ellbogen:V(-.6,-.8,.1)});m.finger('r',lerp(.3,1,st),{zei:lerp(.25,.04,st),dau:.55});m.hand('l',m._p(.205,.985,.035),{finger:m._r_(-.55,-.30,.75),flaeche:m._r_(-1,0,0),ellbogen:m._r_(1,.05,-.55)});m.finger('l',.3);
    m.schauFolge(t,[[0,ihn,.7],[.30,[-.9,4.6,-3],.7,.35],[1.35,ihn,.8,.3],[RC-.05,V(.03,1.55,.9),.75,.3]]);e.schauFolge(t,[[0,[-.6,4.6,-2.4],.7],[1.35,her,.8,.3]]);
    m.mimikFolge(t,[[0,'sprachlos',1],[.45,'schock',.9,.2],[1.5,'boese',1,.2],[RC,'trotzig',.9,.25]],{kopf:false});e.mimikFolge(t,[[0,'ueberrascht',.8],[1.4,'skeptisch',.8,.25]],{kopf:false});if(t>1.55){if(sin(t*3.2+.4)>-.1)m.reden(t,{text:'Nass! Die ist doch nass! Fass doch noch mal hin!',ab:1.55,start:1.55});else e.reden(t,{text:'Trocken! Die ist ganz trocken!',ab:1.7,start:1.7})}
    anLeine(G,t,[],{wind:.75});dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t,k:1,hoehe:.012});
    kamBahn(b,t,[[0,[.25,1.57,3.2],[.26,1.44,.1],43],[.20,[.25,1.55,2.9],[.25,1.60,.05],43],[.80,[.10,1.45,2.2],[-.10,2.65,0],47],[1.28,[.08,1.45,2.2],[-.16,2.72,0],48],[1.82,[.24,1.57,3.2],[.25,1.42,.1],43],[RC+.02,[.22,1.57,3.0],[.22,1.44,.1],43],[2.98,[-.06,1.57,1.50],[-.080,1.535,.7],40]]);b.fokus(t>RC?[lerp(.2,.03,fo),1.55,lerp(.0,.76,fo)]:[.2,1.6,0],{blende:lerp(.3,.9,fo)})}}};

// ============ 9 Haucht und drückt noch mal
export const hauchen={name:'haucht',ab:{satz:13},bau(b){const G=garten(b,{nachbar:true,klammer:false}),{h,m,e,dr}=G;const WM=b.zeit(13,'warm'),DR=b.zeit(13,'drückt'),NO=b.zeit(13,'mal');G.sn=.12;
  const mund=()=>m.kopf.localToWorld(V(0,-.062,.105)),mr=()=>V(0,-.12,1).transformDirection(m.kopf.matrixWorld);
  const H=b.teilchen(46,'ballen',(i,t)=>{const T0=.14+i*.0215,a=t-T0;if(a<0||a>.75)return null;const p=mund(),d=mr(),u=.30*(1-Math.exp(-a*3.6)),q=(zufall(i,1)-.5)*.13*u/.3,w=(zufall(i,2)-.5)*.13*u/.3;return{p:[p.x+d.x*u+q,p.y+d.y*u+.17*a*a+.05*a+w,p.z+d.z*u+q*.4],s:.018+.085*a,r:zufall(i,3)*6+a,a:.50*Math.min(1,a*9)*(1-stufe(.25,.75,a)),e:.7,c:[1,1.02,1.05]}},{boden:null});
  return t=>{h.setze(t,{dunkel:.86,wind:.85,nass:.1,tropf:0,zt:t*4+60});const ha=1-s1(t,1.18,1.55),pu=.012*sin(t*22)*ha*(t<1.1?1:0);m.rotation.y=lerp(.72,.40,s1(t,1.1,1.6));m.stehen(t,{beugen:.10*ha+.03,kopf:[.06*ha,0,.05-.12*s1(t,DR,DR+.4)]});
    m.schauFolge(t,[[0,m._p(0,1.38,.6),.5],[1.25,m._p(-.18,1.42,.6),.6,.35],[DR+.45,m._p(-.05,1.52,2),.55,.3]]);m.mimikFolge(t,[[0,'hauchen',1],[1.12,'neutral',.8,.2],[DR-.1,'konzentriert',1,.25],[NO,'ueberrascht',.75,.25]],{kopf:false});m.updateMatrixWorld(true);
    const M=mund(),D=mr(),C0=M.clone().addScaledVector(D,.105).add(V(0,.018+pu*.3,0)),C1=m._p(-.105,1.44,.34),C=C0.clone().lerp(C1,1-ha),dru=ha>.5?.35:s1(t,DR-.05,DR+.12)-.5*s1(t,DR+.32,DR+.46)+.5*s1(t,NO-.02,NO+.12);
    // rechts greift durchgehend, links stützt beim Hauchen und lässt dann los
    const R=C.clone().add(m._r_(-.062*ha,0,0));greif(m,'r',R,{finger:m._r_(lerp(.52,.62,1-ha),lerp(.35,.30,1-ha),lerp(.70,.55,1-ha)),flaeche:m._r_(lerp(.75,.45,1-ha),0,-.6),ellbogen:m._r_(-.8,-.7,-.1)},{f:lerp(.42,.74,dru)});const L=C.clone().add(m._r_(.062,0,0)).lerp(m._p(.24,.98,.20),1-ha);greif(m,'l',L,{finger:m._r_(lerp(-.52,-.1,1-ha),lerp(.35,-.6,1-ha),.70),flaeche:m._r_(-.75,0,-.6),ellbogen:m._r_(.8,-.7,-.1)},{f:.42});m.updateMatrixWorld(true);
    const gr=mitte(m,'r'),gl=mitte(m,'l'),kap=kapseln(m,'r');if(ha>.6)kap.push(...kapseln(m,'l'));
    // Mittellinie: rechte Hand hält das Bein, Rest hängt; beim Hauchen liegt der Fuß in der linken Hand
    const qx=(x,y,z=0)=>gr.clone().add(m._r_(x,y,z));const hang=[qx(-.030,.060),qx(-.014,.036),gr.clone(),qx(.004,-.05),qx(.004,-.105),qx(.012,-.15),qx(.042,-.19),qx(.086,-.212),qx(.125,-.245),qx(.146,-.285)],zw=(u)=>gr.clone().lerp(gl,u),liegt=[qx(-.050,-.070),qx(-.034,-.030),gr.clone(),zw(.35).add(V(0,-.006,0)),zw(.68).add(V(0,-.006,0)),gl.clone(),gl.clone().add(m._r_(.028,-.030,0)),gl.clone().add(m._r_(.040,-.078,0)),gl.clone().add(m._r_(.036,-.125,.0)),gl.clone().add(m._r_(.030,-.168,.0))];const lk=s1(ha,.35,.95);const pts=hang.map((p,i)=>p.lerp(liegt[i],lk));
    G.so.setze({punkte:pts,flach:m._r_(0,.1,1),kapseln:kap,raff:[[.17,.55+.2*dru,.09],[.60,.5*lk,.10]],t,nass:G.sn});
    e.rotation.y=-1.0;e.stehen(t+3);e.schau(m.kopf.getWorldPosition(V()),.7);e.mimik('skeptisch',.7,{t});
    dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t:t*(1+1.2*s1(t,1.5,2)),k:1-.10*s1(t,WM,WM+.3),gr:1,hoehe:.012,neig:.14*sin(t*7)*s1(t,WM,WM+.4)});
    kamBahn(b,t,[[0,[.36,1.46,1.50],[-.13,1.435,.31],36],[1.15,[.30,1.46,1.40],[-.14,1.435,.31],36],[1.65,[.16,1.49,1.66],[-.24,1.43,.29],35],[2.8,[.14,1.49,1.50],[-.24,1.445,.29],35]]);b.fokus(m.kopf.localToWorld(V(-.03,-.05,.1)),{blende:.6})}}};

// ============ 10 Längst trocken
export const trocken={name:'trocken',ab:{satz:14},bau(b){const G=garten(b,{klammer:false}),{h,m,e,dr}=G;const UN=b.zeit(14,'und'),LA=b.zeit(14,'längst'),P0=.13;G.sn=0;
  return t=>{h.setze(t,{dunkel:.92,wind:.9,nass:0,tropf:0,zt:t*4+80});const ju=s1(t,.16,.50),fe=feder(t,.20,1.7,4.5),hop=Math.max(0,sin((t-LA+.12)*PI*2/.52))*.05*(t>LA-.12&&t<LA+.66?1:0);m.rotation.y=.40;m.stehen(t,{beugen:.03-.07*ju,tief:.03*s1(t,.05,.2)*(1-s1(t,.2,.35)),kopf:[-.05*ju,0,.05*sin(t*6)*ju]});m.position.y=0;
    const R0=m._p(-.105,1.44,.34),R1=m._p(-.27,1.63+.05*sin(t*7)*ju,.22);greif(m,'r',R0.lerp(R1,clamp(ju*lerp(1,fe,.2))),{finger:m._r_(lerp(.62,.45,ju),lerp(.30,.75,ju),lerp(.55,.42,ju)),flaeche:m._r_(.45,0,-.6),ellbogen:m._r_(-.85,-.55,.10)},{f:.74});m.hand('l',m._p(.24,.98,.20).lerp(m._p(.27,1.33+.03*sin(t*7),.24),ju),{finger:m._r_(-.15,lerp(-.4,1,ju),.35),flaeche:m._r_(-.6,.0,.6),ellbogen:m._r_(.9,-.6,-.1)});m.finger('l',lerp(.35,.95,ju),{dau:.5});m.updateMatrixWorld(true);
    m.schauFolge(t,[[0,m._p(-.05,1.52,2),.55],[.25,m._p(-.25,1.62,1.2),.55,.25],[LA-.1,e.kopf.getWorldPosition(V()),.45,.35]]);m.mimikFolge(t,[[0,'ueberrascht',1],[.24,'jubel',1,.16],[LA+.1,'freude',1,.3]],{kopf:false});
    inHand(G,t,'r',{w:.35*sin(t*7-.6)*ju});
    e.rotation.y=-.95;e.stehen(t+3,{tief:.02*Math.max(0,sin(t*9)),kopf:[.05*sin(t*9),0,0]});const d=s1(t,.55,.85);for(const n of ['l','r']){const s=n==='l'?1:-1;e.hand(n,e._p(s*.26,.89,.05).lerp(e._p(s*.20,1.33+.015*sin(t*9+s),.36),d),{finger:e._r_(lerp(s*-.05,s*-.80,d),lerp(-1,.05,d),lerp(.1,.6,d)),flaeche:e._r_(lerp(-s,-s*.45,d),0,-d),ellbogen:e._r_(s*.8,-.7,-.2)});e.finger(n,lerp(.25,1,d),{dau:lerp(.3,-.75,d)})}e.schau(m.kopf.getWorldPosition(V()),.6);e.mimikFolge(t,[[0,'skeptisch',.7],[.45,'freude',1,.25]],{kopf:false});
    dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t,k:.9,platz:t-P0,hoehe:.012});
    kamBahn(b,t,[[0,[.14,1.49,1.50],[-.24,1.445,.29],35],[.16,[.14,1.50,1.56],[-.23,1.46,.29],35],[.66,[.19,1.52,3.45],[.17,1.46,.1],45],[2.0,[.18,1.52,3.25],[.17,1.47,.1],45]]);b.fokus([-.2,1.55,.3],{blende:.4})}}};

// ============ 11 Greift zum Korb – Platsch
export const platsch={name:'korb-platsch',ab:{satz:15},bau(b){const KO=[-.17,.54],G=garten(b,{korb:KO,klammer:false}),{h,m,e,dr,k}=G;const KB=b.zeit(15,'Korb'),PL=b.zeit(16,'Platsch')+.04,FA=.47;G.sn=0;G.k.rotation.y=.30;const NG=nassGesicht(b,m,h),RG=regenK(b,{staerke:2.4,weite:3.2,wind:[.7,0,.15],boden:.02},t=>s1(t,PL+.10,PL+.50));
  // der erste dicke Tropfen: freier Fall, kommt oben ins Bild
  const glasig=new T.MeshPhysicalMaterial({color:'#4fb0ee',roughness:.03,transparent:true,opacity:.80,envMapIntensity:1.5,clearcoat:1,clearcoatRoughness:.02,emissive:'#1f7fd0',emissiveIntensity:.22});const drop=b.netz(h.tropfGeo,glasig);drop.castShadow=false;const DR=.050;let treff=null;
  // Spritzer: flacher Kranz feiner, durchsichtiger Tropfen, sie fallen und vergehen
  const kr=b.teilchen(260,'tropfen',(i,t)=>{const u=t-PL;if(u<0||u>.48||!treff)return null;const a=i/260*2*PI*11+zufall(i,1)*.5,v=.25+.80*zufall(i,2),vy=.45+1.05*zufall(i,3),q=sin(a)>0?.30:.8,s=(.0011+.0024*Math.pow(zufall(i,4),3))*(1-.6*stufe(.25,.48,u))*stufe(0,.04,u);return{p:[treff.x+cos(a)*(.03+v*u),treff.y+vy*u-4.905*u*u,treff.z+sin(a)*(.03+v*q*u)],s,a:.85*(1-stufe(.26,.48,u)),c:[.80,.92,1]}},{boden:null});
  // Nachzügler
  return t=>{h.setze(t,{dunkel:.97,wind:.6,nass:0,tropf:0,zt:t*4+90});const bu=s1(t,.12,KB-.12),auf=s1(t,PL+.02,PL+.22),er2=t>PL?Math.exp(-(t-PL)*9)*sin((t-PL)*48)*.010:0;
    m.rotation.y=.30;b._nassG=s1(t,PL+.02,PL+.16);G.nass(.95*s1(t,PL+.02,PL+.55));const beu=lerp(.0,1.05,bu)-.66*auf;m.stehen(t,{beugen:beu,tief:.20*bu-.06*auf,kopf:[-.22*bu-.16*auf+er2*6,0,.06*sin(t*2.6)*(1-auf)],versatz:[er2,0,-.05*bu]});
    k.updateMatrixWorld(true);const rand=k.localToWorld(V(.285,.300,.0)),rl=rand.clone().add(V(.0,.035,.0));
    // Links greift den Korbrand, rechts hält die Socke über den Korb
    const kH=k.localToWorld(V(-.10,.62,-.06)).lerp(m._p(-.24,.82,.30),auf);greif(m,'r',m._p(-.17,1.55,.22).lerp(kH,bu),{finger:m._r_(lerp(.45,.15,bu),lerp(.75,-.55,bu),lerp(.42,.8,bu)),flaeche:m._r_(.6,lerp(0,-.35,bu),-.5),ellbogen:m._r_(-.9,-.3,-.1)},{f:.72});{const kn=s1(t,.40,KB-.05)*(1-s1(t,PL+.05,PL+.35));m.hand('l',m._p(.24,.92,.12).lerp(m._p(.165,.60,.33),kn),{finger:m._r_(lerp(.05,-.35,kn),lerp(-1,-.55,kn),lerp(.25,.75,kn)),flaeche:m._r_(lerp(-1,-.15,kn),lerp(0,-.85,kn),lerp(0,-.5,kn)),ellbogen:m._r_(.9,.1,-.5)});m.finger('l',lerp(.3,.22,kn),{spreiz:.2})}m.updateMatrixWorld(true);
    inHand(G,t,'r',{w:.18*sin(t*5)*(1-auf*.6)});
    m.schauFolge(t,[[0,e.kopf.getWorldPosition(V()),.4],[.28,k.position.clone().add(V(0,.25,0)),.6,.35],[PL+.06,m._p(-.05,1.35,1.6),.75,.2]]);m.mimikFolge(t,[[0,'freude',1],[.4,'geniessen',.7,.35],[PL+.02,'schock',.95,.07],[PL+.38,'klatschnass',1,.2]],{kopf:false});
    e.rotation.y=-.8;e.stehen(t+3);e.schauFolge(t,[[0,m.kopf.getWorldPosition(V()),.6],[KB+.2,[0,4,-1],.6,.3]]);e.mimikFolge(t,[[0,'freude',.8],[KB+.3,'schock',.8,.2]],{kopf:false});
    m.updateMatrixWorld(true);const sch=m.kopf.localToWorld(V(.0,.112,.012));treff=sch.clone();NG.setze(t);const u=t-(PL-FA),vis=u>0&&t<PL;drop.visible=vis;if(vis){const g=9.81,Hh=.5*g*FA*FA,y=sch.y+Hh-.5*g*u*u;const w=.10*sin(u*30);drop.position.set(sch.x,y+DR,sch.z);drop.scale.set(DR*(1-w),DR*(1.12+w),DR*(1-w))}
    dr.setze(sch,{k:0});const Y=drop.visible?drop.position.y:sch.y;const f=s1(t,KB+.02,KB+.34),nah=s1(t,PL-.09,PL+.05);
    const K0=[.50,1.20,3.0],Z0=[-.18,.54,.30];const p=V(...K0).lerp(V(sch.x+.35,sch.y+.36,sch.z+2.15),f).lerp(V(sch.x+.12,sch.y+.34,sch.z+1.02),nah).lerp(V(sch.x+.16,sch.y+.02,sch.z+1.02),auf),z=V(...Z0).lerp(V(sch.x+.02,sch.y+.13,sch.z),f).lerp(V(sch.x,sch.y+.02,sch.z),nah).lerp(V(sch.x+.01,sch.y-.20,sch.z+.02),auf);b.kamera(p.toArray(),z.toArray(),lerp(lerp(lerp(42,47,f),40,nah),35,auf),{t,wackeln:.003,schuettel:t>PL?.004*Math.exp(-(t-PL)*9):0});b.cam.updateMatrixWorld(true);b.fokus(f>.5?sch:[-.3,1,.2],{blende:lerp(.3,.6,f)})}}};

// ============ 12 Jetzt ist sie wirklich nass
export const wirklichNass={name:'wirklich-nass',ab:{satz:17},bau(b){const G=garten(b,{klammer:false,vol:false}),{h,m,e,dr}=G;const NA=b.zeit(17,'nass'),D=b.dauer;b._regen=1;const NG=nassGesicht(b,m,h);const R=regenK(b,{staerke:2.4,weite:3.2,wind:[.7,0,.15],boden:.02},()=>b._regen);aufKoerper(b,m);
  // Pfützen auf den Platten und im Gras
  [[.12,1.02,.22,.13],[1.25,-.85,.30,.17],[1.0,.95,.26,.15]].forEach(([x,z,a,c],q)=>{const S=new T.Shape();for(let i=0;i<=60;i++){const w=i/60*2*PI,k=1+.16*sin(w*2+q)+.10*sin(w*3+q*2)+.05*sin(w*7+q);S[i?'lineTo':'moveTo'](cos(w)*a*k,sin(w)*c*k)}const w=b.netz(new T.ShapeGeometry(S,2),new T.MeshPhysicalMaterial({color:'#2f3532',roughness:.05,envMapIntensity:.9,transparent:true,opacity:.62}),[x,.030,z],[-PI/2,0,0]);w.castShadow=false});
  // Wasserfäden vom Kinn und vom Saum
  const flM=h.wasserMat.clone();flM.color.set('#a9d3ea');flM.opacity=.42;flM.depthWrite=false;const fl=b.viele(40,new T.SphereGeometry(1,12,10),flM,(i,t)=>{if(zufall(i,30)>b._regen+.12)return null;const D0=.34+.3*zufall(i,31),u=((t/D0+zufall(i,32))%1)*D0;let p;if(i<14){p=m.kopf.localToWorld(V((zufall(i,33)-.5)*.05,-.115,.075))}else if(i<28){const a=zufall(i,34)*2*PI;p=m._p(.20*cos(a),.47,.17*sin(a))}else{p=m.k.ua_r.getWorldPosition(V()).add(V(0,-.045,0))}const y=p.y-4.905*u*u;if(y<.03)return null;const s=.0024;return{p:[p.x,y,p.z],s:[s,s*(1.2+u*7),s]}},{schatten:false});
  return t=>{const E=D-.02,ende=s1(t,E-.62,E-.04),reg=1-ende;b._regen=reg;b._nassG=1-s1(t,E-.50,E-.06);h.setze(t,{dunkel:lerp(.95,.15,s1(t,E-.75,E)),wind:lerp(.8,.55,ende),nass:1,last:.13*(1-ende),tropf:1,zt:t*3+lerp(90,0,0)});G.nass(lerp(.95,0,s1(t,E-.45,E-.02)));G.sn=lerp(.95,.5,ende);
    // Anschluss: Haltung läuft in Bild 0 hinein
    const T0=t-E;sieSteht(m,T0,{kopf:[lerp(.05,0,ende),.04*sin(T0*2.2),.10]});const a=m._p(.25,.86,.06);m.hand('l',a,{finger:m._r_(.10,-1,.15),flaeche:m._r_(-1,0,0),ellbogen:m._r_(.6,-.6,-.6)});m.finger('l',.30);
    m.schauFolge(t,[[0,[.12,1.62,2.2],.55],[E-.6,[.12,1.50,2.2],.55,.4]]);m.mimikFolge(t,[[0,'klatschnass',1],[E-.72,'prueft',1,.35]],{kopf:false});anWange(G,T0,{druck:lerp(.6,.888,s1(t,.2,.9))});m.updateMatrixWorld(true);fl.setze(t);NG.setze(t);
    const kk=t>E-.16?.86+.14*0:0;dr.setze(m.kopf.localToWorld(V(.004,.118,-.004)),{t:T0,k:(.86+.14*feder(T0,-.05,2.2,4))*s1(t,E-.20,E-.06),hoehe:.012});
    // Nachbar flieht unter sein Vordach
    const lauf=clamp(t/1.25),wx=lerp(1.35,2.62,lauf),wz=lerp(-1.35,-3.35,lauf);e.position.set(wx,.16*s1(t,.95,1.2),wz);e.rotation.y=t<1.25?PI-.55+0:lerp(PI-.55,-.75,s1(t,1.25,1.6));if(t<1.25){e.gehen(t*2.3,{laenge:.95,rennen:.8,beugen:.18});for(const s of ['l','r'])e.hand(s,e.kopf.getWorldPosition(V()).add(e._r_(s==='l'?.10:-.10,.16,.0)),{finger:e._r_(s==='l'?-.8:.8,.1,.2),flaeche:V(0,-1,0)})}else{e.stehen(t);e.schau(m.kopf.getWorldPosition(V()),.7);e.mimik('verlegen',.9,{t})}
    kamBahn(b,t,[[0,[-.72,1.46,3.05],[.20,1.18,0],45],[.95,[-.68,1.47,2.95],[.18,1.22,0],45],[E-.42,[-.16,1.53,1.75],[-.20,1.50,.19],37],[E,nahBild.p,nahBild.z,nahBild.f]]);b.fokus([-.24,1.5,.24],{blende:lerp(.2,.9,s1(t,1,E))})}}};
