// Szenen 0-9: Küche am Morgen
import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,K,GE,mf,TY,DZ,S,steh,haeng,Q,vk,mess,hopp,auf,tasse,tasseHalten,legLoeffel,legFeder} from './platz.js';
const {klopf,kitzel,zieh,hub,trag,halte}=GE;
export const OZ=-.79,EX=-.41,EZ=-.60,PX=.45,PZ=-1.12,HO=.34;
export const KAM0=[[0,1.33,1.40],[0,1.00,-.45],46];
export const nachhall=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h-.02?exp(-(t-h+.02)*k)*sin((t-h+.02)*f):0),0);
// Opa in der Frontalen: x-Lage und Haltung gleich in Bild 0 und im Schlussbild
export const opaVorn=(o,t,op={})=>steh(o,0,OZ,0,t,{beugen:.20,tief:.008,...op,kopf:[-.16+(op.kopf?.[0]||0),op.kopf?.[1]||0,op.kopf?.[2]||0]});
export const s0=S('Opa klopft',null,null,null,null,b=>{K.kueche(b);const d=D.dose(b,{pos:[0,TY,DZ]}),lo=D.loeffel(b),fe=D.feder(b),o=L.opa(b),e=L.emil(b),p=L.papa(b),ta=tasse(b);const H=[.10,.62,1.14],HT=hook(b,'Wozu die Feder?',{bis:2.0,akzent:'Feder',oben:.062,breite:.90});
  return t=>{const u=hub(t,H,{ruhe:.8}),nk=nachhall(t,H);
    opaVorn(o,t,{kopf:[.06*nk,0,.02*nk]});klopf(o,lo,d.P(0,0),u);const f=s1(t,1.25,1.95);trag(o,fe,[.26,1.08+.12*f,.32],[.10,.9,.20]);o.schau(V(0,1.02,.5),.7);mf(o,t,[[0,'ernst76',1]]);
    steh(e,EX,EZ,.32,t,{y:HO});haeng(e,'l');haeng(e,'r');e.schau(lo.localToWorld(V(0,D.LL,0)),.8);mf(e,t,[[0,'staunt76',1]]);
    steh(p,PX,PZ,-.28,t,{});tasseHalten(p,'r',ta,p._p(-.02,1.44,.20));p.schau(d.P(),.6);mf(p,t,[[0,'starr76',1]]);
    kamBahn(b,t,[[0,...KAM0],[2.4,[0,1.32,1.24],[0,1.02,-.45],45]]);HT(t);mess(b,o.teile.schuerze,t,'Schürze')}});
const s1_=S('Opa kitzelt',1,null,null,null,b=>{K.kueche(b);const d=D.dose(b,{pos:[0,TY,DZ]}),lo=D.loeffel(b),fe=D.feder(b),o=L.opa(b),p=L.papa(b),ta=tasse(b);
  return t=>{const w=t*2*PI/.86,x=.070*sin(w);steh(o,0,OZ+.03,0,t,{beugen:.24,kopf:[-.42,.03*sin(w),.07+.05*sin(w)]});kitzel(o,fe,d.P(0,0),x);haeng(o,'r');legLoeffel(lo);o.schau(d.P(x*.6,0),.4);mf(o,t,[[0,'spitz76',1]]);
    steh(p,PX+.02,PZ+.05,-.34,t,{});tasseHalten(p,'r',ta,p._p(-.06,1.30,.24));const r=s1(t,.45,1.25);p.schauFolge(t,[[0,d.P(),.7],[.50,V(.2,2.5,-.2),.55,.35],[1.15,V(1.4,2.0,.3),.6,.35]]);mf(p,t,[[0,'starr76',.8],[.45,'roll76',1,.25]]);p.k.kopf.rotation.z+=.10*r;
    kamBahn(b,t,[[0,[-.66,1.36,.96],[.05,1.17,-.48],39],[1.8,[-.38,1.34,.94],[.07,1.18,-.48],38]])}});
// Klappe auf, Keks rutscht in die Hand, Biss
const s2=S('Klappe auf',2,null,null,null,b=>{K.kueche(b);const d=D.dose(b,{pos:[0,TY,DZ]}),lo=D.loeffel(b),fe=D.feder(b),o=L.opa(b),bi=D.keksBiss(b.s,0),kr=D.kruemel(b,16,2);const tk=b.zeit(2,'klappe')-.05,ta=b.zeit(2,'aufziehen')+.02,tb=b.dauer-.42;bi.visible=false;
  const ab=V(0,TY+D.DO.fuss+D.KR,DZ+.040),H=V(.015,TY+.034,DZ+.170);
  return t=>{legLoeffel(lo);legFeder(fe,[.30,TY+.013,-.10]);const a=s1(t,tk,ta+.05),zu=s1(t,ta+.42,ta+.62);d.setz(3,a*(1-zu));const u=clamp((t-ta)/.26),sl=u*u,he=s1(t,ta+.40,tb),k=d.kekse[0];
    steh(o,-.03*(1-he),lerp(-.52,-.66,he),0,t,{beugen:lerp(.84,.22,he),tief:.01,kopf:[-.18,0,.05]});
    const griff=()=>zieh(o,d,a*(1-zu));if(he<1)armMisch(o,'r',griff,()=>frei(o,'r',[.30,1.05,.28],[-.2,.1,1],[0,-1,0],[.9,-.5,-.3],.35),s1(t,ta+.50,ta+.75));else frei(o,'r',[.30,1.05,.28],[-.2,.1,1],[0,-1,0],[.9,-.5,-.3],.35);
    // linke Hand: offene Schale vor der Klappe, dann mit Keks zum Mund
    const mu=mund(o),A=achsen(o),Ziel=mu.clone().addScaledVector(A.vor,.032).addScaledVector(A.auf,-.036);const Pk=mix(H,Ziel,he);
    if(he<=0){flach(o,'l',H.clone().add(V(0,-.010,0)),{finger:V(-.80,.05,.25).normalize(),flaeche:V(0,1,0),ellbogen:o._r_(.9,-.5,.1)},.28,{dau:.15,spreiz:.05},.085,.014)}
    else{const f=mix(V(-.80,.05,.25),o._r_(-.45,.75,-.30),he).normalize(),fl=mix(V(0,1,0),o._r_(-.25,.05,-1),he).normalize();flach(o,'l',Pk.clone().addScaledVector(fl,-.010),{finger:f,flaeche:fl,ellbogen:o._r_(.8,-.8,.1)},.30,{dau:.30,spreiz:.05},.085,.014)}
    const biss=t>tb;const obj=biss?bi:k;bi.visible=biss;k.visible=!biss;d.g.updateMatrixWorld(true);
    const q0=Q(-.16,0,.3),q1=Q(-PI/2+.10,0,.4),q2=o.k.kopf.getWorldQuaternion(new T.Quaternion()).multiply(Q(.15,PI,0));
    let P,q;if(u<1){P=ab.clone().lerp(H,sl);P.y=lerp(ab.y,H.y+.004,sl);q=q0.clone().slerp(q1,sl)}else{P=Pk.clone();q=q1.clone().slerp(q2,he)}if(biss){d.g.localToWorld(V());bi.position.copy(P);bi.quaternion.copy(q)}else{k.position.copy(d.g.worldToLocal(P.clone()));k.quaternion.copy(q)}
    kr(t,tb,mu.clone().add(V(0,-.01,.02)),TY);
    o.schauFolge(t,[[0,V(0,.8,0),.7],[ta+.45,V(0,1.25,1.2),.7,.3]]);mf(o,t,[[0,'ernst76',.8],[tb-.25,'staunt76',.75,.15],[tb,'kaut76',1,.10]]);
    const tc=ta+.30;kamBahn(b,t,[[0,[-.10,1.10,.66],[-.0,.82,-.18],39],[tc,[.02,1.07,.60],[.0,.80,-.16],38],[tc+.55,[-.06,1.34,1.10],[0,1.22,-.45],41],[b.dauer,[-.05,1.35,1.05],[0,1.23,-.45],41]]);if(t>tc+.3)mess(b,o.teile.schuerze,t,'Schürze')}});
// Papa: Hä?
const s3=S('Papa stutzt',3,null,null,null,b=>{K.kueche(b,{hocker:false});const p=L.papa(b),ta=tasse(b);const tr=new T.Mesh(new T.SphereGeometry(.0055,16,12),new T.MeshPhysicalMaterial({color:'#4a2a16',roughness:.1,clearcoat:1}));b.add(tr);const tu=b.zeit(4,'Unsinn');
  return t=>{const ki=.42*s1(t,.15,1.0);steh(p,PX,PZ+.1,-.18,t,{kopf:[0,0,.10*s1(t,.2,.6)]});const C=p._p(-.17,1.32,.26);tasseHalten(p,'r',ta,C,{kipp:[0,0,ki+.02*sin(t*3)]});haeng(p,'l');
    const S0=ta.localToWorld(V(-.043,.082,0)),x=t-tu,h=S0.clone();tr.visible=x>-.35;if(x<0){const w=clamp((x+.35)/.35);tr.scale.set(.6+.4*w,.6+.7*w,.6+.4*w);h.y-=.004*w}else{h.y-=4.905*x*x;tr.scale.set(.9,1.35,.9)}tr.position.copy(h);if(h.y<.1)tr.visible=false;
    p.schauFolge(t,[[0,V(0,.95,-.1),.75],[.50,V(.35,.9,.2),.75,.16],[1.0,V(-.05,1.0,-.1),.75,.16],[1.45,V(.18,1.55,1.2),.8,.18]]);mf(p,t,[[0,'starr76',.8],[.08,'hae76',1.35,.18]]);
    kamBahn(b,t,[[0,[.06,1.54,.36],[PX-.07,1.44,PZ],35],[2.2,[.12,1.57,.14],[PX-.07,1.47,PZ],34]])}});
// Emil macht alles nach: er steht jetzt mitten vor der Dose auf dem Hocker
export const KX=0,KZ=-.60;
const emilSzene=(b,o={})=>{K.kueche(b,{hocker:[KX],zeichen:false,...o});const d=D.dose(b,{pos:[0,TY,DZ],kekse:2}),lo=D.loeffel(b),fe=D.feder(b),e=L.emil(b),op=L.opa(b,{zeichen:false}),p=L.papa(b);return{d,lo,fe,e,op,p}};
const KE=[[0,[-.62,1.28,.92],[-.03,1.13,-.42],38],[1.63,[-.10,1.24,1.02],[-.02,1.13,-.42],37],[3.06,[.34,1.27,.98],[.0,1.14,-.42],36]];
const neben=(op,p,t,d,H)=>{const nk=nachhall(t,H,6,14);steh(op,-.50,-.86,.42,t,{kopf:[.10+.12*Math.max(0,nk),0,.05]});frei(op,'l',[.10,1.10,.27],[-.5,.75,.2],[-.2,-.2,-1],[.7,-.8,-.1],.6,{zei:.05});op.schau(d.P(),.6);mf(op,t,[[0,'froh76',1]]);steh(p,.52,-1.15,-.40,t,{});p.schau(d.P(),.6);mf(p,t,[[0,'starr76',.8]])};
const s4=S('Emil klopft',5,null,null,null,b=>{const {d,lo,fe,e,op,p}=emilSzene(b),H=[.42,.86,1.30];
  return t=>{const u=hub(t,H,{ruhe:.8});steh(e,KX,KZ,0,t,{y:HO,beugen:.14,kopf:[-.16+.05*nachhall(t,H),0,.04]});klopf(e,lo,d.P(0,0),u);haeng(e,'l');legFeder(fe,[.27,TY+.013,-.02]);e.schau(d.P(0,.06),.65);mf(e,t,[[0,'zunge76',1]]);neben(op,p,t,d,H);kamBahn(b,t,KE)}});
const s5=S('Emil kitzelt',5,'nach',null,.38,b=>{const {d,lo,fe,e,op,p}=emilSzene(b);const T1=.42,T2=1.02;
  return t=>{const na=s1(t,T1-.16,T1)*(1-s1(t,T2-.14,T2+.10)),sch=s1(t,T1+.08,T1+.16)*(1-s1(t,T2-.16,T2)),w=t*2*PI/.80,x=.060*sin(w)*(1-na);
    steh(e,KX,KZ,0,t,{y:HO,beugen:.14,kopf:[-.14-.06*na,.16*sch*sin(t*34),.05]});legLoeffel(lo);haeng(e,'r');
    const N=haut(e,.03,6.72,.008),A=achsen(e);const a=()=>kitzel(e,fe,d.P(0,0),x),c=()=>{const ri=V(-.62,.66,-.10).normalize(),G=N.clone().addScaledVector(ri,-D.FL+.012);const vo=V(0,0,1);vo.addScaledVector(ri,-vo.dot(ri)).normalize();fe.position.copy(G).addScaledVector(ri.clone().cross(vo),-.032);fe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ri.clone().cross(vo),ri,vo));halte(e,fe,'l',{finger:e._r_(-.55,.45,.30).normalize(),flaeche:e._r_(-.45,-.35,-.6).normalize()})};
    if(na<=0)a();else if(na>=1)c();else{a();const p0=fe.position.clone(),q0=fe.quaternion.clone();c();fe.position.lerpVectors(p0,fe.position.clone(),na);fe.quaternion.copy(q0.slerp(fe.quaternion.clone(),na));halte(e,fe,'l',{finger:e._r_(-.55,lerp(-.25,.45,na),lerp(.62,.30,na)).normalize(),flaeche:e._r_(-.45,lerp(-.8,-.35,na),lerp(.1,-.6,na)).normalize()})}
    e.schau(d.P(x,.05),.6);mf(e,t,[[0,'wuerde76',1],[T1,'kitzelt76',1,.08],[T2,'wuerde76',1,.16]]);neben(op,p,t,d,[.2,1.2]);kamBahn(b,t+1.63,KE)}});
// Papa: Zieh doch einfach!
export const P6=[.35,-.80],E6=[-.40,-.70];
const s6=S('Papa zieht',6,null,null,null,b=>{const k=K.kueche(b,{hocker:[E6[0]]}),d=D.dose(b,{pos:[0,TY,DZ],kekse:2}),lo=D.loeffel(b),fe=D.feder(b),e=L.emil(b),p=L.papa(b),ta=tasse(b);const w=b.worte(7).slice(0,3),t1=.34,t2=.62,t3=b.zeit(7,'zieh')-.05;const H=V(.045,TY+.060,DZ+.155);
  return t=>{legLoeffel(lo);legFeder(fe,[.30,TY+.013,-.26]);ta.position.set(.44,TY+.0*1,-.10);ta.rotation.y=.4;const ab=s1(t,0,.16),zu=s1(t,t2+.18,t2+.40),a=s1(t,t1-.12,t2)*(1-zu),he=s1(t,t2+.08,t3+.10);
    const we=he*sin((t-t3)*11)*.030;steh(p,...[P6[0],P6[1]],-.12,t,{beugen:lerp(1.0,.16,he),tief:.02,drehen:-.10*he,kopf:[-.05-.35*(1-he),0,.06*he+.04*sin(t*9)*he]});
    d.setz(2,a);const gr=()=>zieh(p,d,a);armMisch(p,'r',gr,()=>frei(p,'r',[.26,1.05,.24],[-.4,-.1,.8],[0,-1,0],[.9,-.5,-.4],.35),zu);
    // linke Hand holt den Keks und wedelt vor Emil
    const Wd=V(-.075+we,1.42+.012*sin(t*9),-.36),K_=mix(H,Wd,he),kk=d.kekse[1];const op={finger:mix(V(-.72,-.35,.35),V(-.75,.45,.10),he).normalize(),flaeche:mix(V(-.25,-.55,-.6),V(-.30,-.35,-.85),he).normalize(),ellbogen:p._r_(.9,-.6,.1)};
    kneif(p,'l',K_.clone().add(V(.030,0,0)),op,{zei:.30,mit:.36,rin:.45,kle:.5,dau:.25});const u=s1(t,t2-.12,t2+.10);kk.visible=true;const P0=V(.058,TY+D.DO.fuss+D.KR+.003,DZ-.018);const P=mix(P0,K_,u);kk.position.copy(d.g.worldToLocal(P.clone()));kk.quaternion.copy(Q(-.34,-.06,1.1).slerp(Q(-.05,.15,1.1+.3*sin(t*11)*he),u));if(u>.9||1){const rest=d.kekse[2];const r=s1(t,t2+.02,t2+.3);rest.position.lerpVectors(V(-.056,D.DO.fuss+D.KR+.003,-.016),V(0,D.DO.fuss+D.KR-.001,.012),r)}
    steh(e,E6[0],E6[1],.30,t,{y:HO,kopf:[0,0,-.05]});haeng(e,'l');haeng(e,'r');e.schauFolge(t,[[0,d.P(),.7],[t3,V(-.13,1.42,-.36),.8,.25],[t3+.5,V(.2,1.6,-.7),.8,.25]]);mf(e,t,[[0,'staunt76',.5],[t3+.2,'stur76',.75,.3]]);
    p.schauFolge(t,[[0,d.P(),.7],[t2+.2,V(-.4,1.32,-.55),.8,.25]]);mf(p,t,[[0,'grins76',1],[.2,'lacht76',.8,.2]]);p.reden(t,{worte:w});
    kamBahn(b,t,[[0,[-.17,1.32,1.28],[-.0,1.12,-.60],43],[b.dauer,[-.17,1.34,1.18],[-.0,1.17,-.60],43]]);mess(b,k.br.marke,t,'Brotkasten')}});
// Papas Gesicht hinter dem Glas
const s7=S('Nase im Glas',7,'die',null,null,b=>{K.kueche(b,{hocker:[-.42],zeichen:false});const d=D.dose(b,{pos:[0,TY,DZ],kekse:1}),lo=D.loeffel(b),fe=D.feder(b),e=L.emil(b),p=L.papa(b);const tk=b.zeit(8,'klopfen')+.10,tn=b.zeit(8,'nichts');
  return t=>{d.setz(1);const u=hub(t,[tk],{ruhe:.8});steh(p,.02,-.70,0,t,{y:-.62,beugen:.34,kopf:[-.30,0,.05*sin(t*2)]});const sh=s1(t,tn-.15,tn+.10)*(1-s1(t,tn+.45,tn+.7));
    const Kp=d.welt(.060,.105,.092);const zg=()=>kuppe(p,'l',Kp,{finger:V(-.85,-.10,-.35).normalize(),flaeche:V(-.2,-.7,-.5).normalize(),ellbogen:p._r_(.9,-.2,.2)},{});armMisch(p,'l',()=>auf(p,'l',.30,-.12),zg,s1(t,.35,.70)*(1-s1(t,tn-.2,tn)));auf(p,'r',-.24,-.10,[.3,0,1]);p.k.kopf.rotation.z+=.12*sh;
    steh(e,-.46,-.56,.62,t,{y:HO,beugen:.10});klopf(e,lo,d.P(-.07,.03).add(V(-.10*(1-s1(t,tk-.50,tk-.16)+s1(t,tk+.30,tk+.65)),.30*(1-s1(t,tk-.50,tk-.16)+s1(t,tk+.30,tk+.65)),0)),u,{kraft:.45});haeng(e,'l');legFeder(fe,[.32,TY+.013,-.26]);e.schau(d.P(0,0),.7);mf(e,t,[[0,'zunge76',.5],[tk+.1,'stur76',.8,.3]]);
    p.schauFolge(t,[[0,d.welt(0,.10,.0),.35],[.9,V(-.05,1.0,1.2),.6,.2],[tk-.1,d.P(),.5,.15],[tn-.1,V(-.35,1.35,-.3),.6,.2]]);mf(p,t,[[0,'grins76',1],[tn-.1,'ratlos76',.7,.15],[tn+.35,'grins76',1,.2]]);
    kamBahn(b,t,[[0,[.05,1.00,.62],[0,.885,-.40],44],[b.dauer,[-.06,1.04,.66],[-.02,.915,-.40],44]])}});
// Stille: Emil sieht Papa an und schlägt dreimal lauter
const s8=S('Emil bleibt stur',8,'nichts',null,.43,b=>{K.kueche(b,{hocker:[E6[0]],zeichen:false});const d=D.dose(b,{pos:[0,TY,DZ],kekse:1}),lo=D.loeffel(b),fe=D.feder(b),e=L.emil(b),p=L.papa(b),o=L.opa(b,{zeichen:false}),ta=tasse(b),bi=D.keksBiss(b.s,0);const H=[.78,1.12,1.46];
  return t=>{d.setz(1);const u=hub(t,H,{ruhe:t<.45?.35:1.1}),nk=nachhall(t,H,8,26);d.g.position.y=TY+H.reduce((a,h)=>a+hopp(t-h,.004),0);
    steh(e,E6[0]+.04,E6[1]+.06,.42,t,{y:HO,beugen:.12,kopf:[.05*nk,0,0]});klopf(e,lo,d.P(-.02,0),u,{kraft:1.05});haeng(e,'l');legFeder(fe,[.30,TY+.013,-.30]);e.schauFolge(t,[[0,V(.24,1.42,-.62),.85],[.62,d.P(),.5,.15],[1.6,V(.24,1.42,-.62),.85,.15]]);mf(e,t,[[0,'stur76',1]]);
    const zu=H.reduce((a,h)=>a+(t>h?exp(-(t-h)*7):0),0);steh(p,.18,-.88,-.20,t,{beugen:.34-.10*Math.min(1,zu),kopf:[-.28-.10*Math.min(1,zu),0,0]});haeng(p,'l');haeng(p,'r');p.schau(d.P(-.2,0),.6);mf(p,t,[[0,'grins76',.8],...H.flatMap(h=>[[h+.01,'zuck76',1,.04],[h+.16,'starr76',.9,.12]])]);
    ta.position.set(.40,TY+H.reduce((a,h)=>a+hopp(t-h,.010),0),-.08);ta.rotation.set(0,.4,.05*nk);ta.lo.position.y=.012+H.reduce((a,h)=>a+hopp(t-h-.01,.030),0);ta.lo.rotation.z=.26+.3*nk;
    steh(o,.54,-1.22,-.4,t,{kopf:[0,0,.05]});const mu=mund(o),A=achsen(o),P=mu.clone().addScaledVector(A.vor,.040).addScaledVector(A.auf,-.040);bi.position.copy(P);bi.quaternion.copy(o.k.kopf.getWorldQuaternion(new T.Quaternion()).multiply(Q(.15,PI,0)));const fl=o._r_(.3,.05,-1).normalize();flach(o,'r',P.clone().addScaledVector(fl,-.010),{finger:o._r_(.40,.8,-.25).normalize(),flaeche:fl,ellbogen:o._r_(-.8,-.8,.1)},.30,{dau:.3});o.schau(V(-.2,1.2,-.6),.5);mf(o,t,[[0,'kaut76',1]]);o.k.kopf.rotation.x+=.03*sin(t*13);
    kamBahn(b,t,[[0,[.02,1.36,.40],[-.34,1.27,-.60],34],[.55,[.03,1.36,.44],[-.33,1.27,-.60],34],[1.05,[-.02,1.38,1.34],[.03,1.13,-.62],44.5],[1.97,[-.02,1.38,1.28],[.03,1.14,-.62],44.5]])}});
export default [s0,s1_,s2,s3,s4,s5,s6,s7,s8];
