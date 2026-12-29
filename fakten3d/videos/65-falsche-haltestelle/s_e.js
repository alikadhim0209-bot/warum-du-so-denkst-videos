// Bild 23 bis 26: Apfelkuchen, er stutzt, fünfzig Jahre, und morgen wieder
import {T,V,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,geht,sitzt,dameSitzt,mannSitzt,halt,auge,W,DX,MX,MAST,ST,SITZ,O,becherHalt,taschHand} from './ort.js';import {anfang,tritt,KA,TX,TZ,TY} from './s_a.js';
const FO={z:[-1.3,1.3]};
// zwei Becher auf der Bank zwischen beiden
const zweiBecher=(b,z=false)=>{const a=D.becher(b,{zeichen:z}),c=D.becher(b,{zeichen:false});return t=>{a.setze(V(.035,SITZ+.008,.13),O,.1);c.setze(V(-.075,SITZ+.008,.06),O,1);a.dampf(t+3);c.dampf(t+5);return a}};
// Dose auf ihrem Schoß; Dosenboden in Weltkoordinaten
const DOSE=A=>A._p(.0,.660,.41);
const doseHalt=(A,n,do_,h=.035)=>{const s=n==='l'?1:-1;flach(A,n,do_.localToWorld(V(s*(D.DO.b/2+.013),h,.02)),{finger:A._r_(-s*.42,.05,1),flaeche:A._r_(-s,.10,0),ellbogen:A._r_(s*.9,-.8,-.3)},.35,{dau:.2})};
const strNeben=(st)=>st.setze(V(.80,SITZ+.10,.02),V(.10,1,-.30),0);   // Strauß lehnt rechts neben ihm an der Lehne
// ---------- Bild 23: Wer ist die Dame? Sie öffnet ihre Tasche. Apfelkuchen!
const kuchen23=S('23_kuchen',33,b=>{const T1=b.zeit(34)-.10,T2=b.zeit(35)-.24,Ta=b.zeit(35);const r=P.platz(b,{weite:6,mast:0,fallOpt:FO}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.75}),ta=D.tasche(b),to=D.tasche(b,{zeichen:false,ecke:0,offen:1}),zb=zweiBecher(b),do_=D.dose(b),k1=D.kuchen(b,{saat:1}),k2=D.kuchen(b,{saat:9});
  const gl=new T.PointLight('#ffd894',0,1.2,2);b.s.add(gl);
  return t=>{r.tick(t+59);zb(t);gl.intensity=0;const a=t<T1,c=t>=T2;mannSitzt(M,null,t+59,{});st.setze(V(.86,SITZ+.10,-.02),V(.10,1,-.28),0);
    M.schauFolge(t,[[0,V(1.5,1.1,4),.6],[T1+.3,V(-.4,.8,.4),.85,.35]]);mf(M,t,[[0,'ruhig',1],[T1+.3,'schielt',.6,.3],[Ta-.02,'strahlt',1.05,.2]]);
    ta.visible=a;to.visible=!a;do_.visible=do_.deckel.visible=!a;k1.visible=k2.visible=c;
    if(a){dameSitzt(A,ta,t+59);A.schauFolge(t,[[0,auge(M),.88],[.95,V(-.2,1.22,3),.7,.4]]);mf(A,t,[[0,'geruehrt',.9],[1.0,'schmunzelt',1.1,.35]]);
      kamBahn(b,t,[[0,[.12,1.26,2.75],[-.24,.82,.05],38],[1.6,[.02,1.25,2.34],[-.30,.815,.05],38]],{t:t+59});mess(b,ta.zeichen,t,'23 Tasche');b.fokus(auge(A),{blende:.007});return}
    if(!c){const k=t-T1;sitzt(A,DX,t+59,{op:{beugen:.10,kopf:[.10,0,0]}});const s=1/A.scale.y,C=A.localToWorld(V(0,(SITZ+.150)*s,.355*s));to.setze(C,A._r_(1,0,0),A._r_(0,1,-.06));to.updateMatrixWorld(true);const h=s1(k,.45,1.15);
      const Q=to.localToWorld(V(0,lerp(.10,.31,h),-.043)),ob=A._r_(0,.0,1);do_.setze(Q,A._r_(1,0,0),ob);do_.updateMatrixWorld(true);do_.deckel.setze(do_.localToWorld(V(0,D.DO.h,0)),A._r_(1,0,0),ob);
      const g=s1(k,.12,.42);for(const n of ['l','r']){const s_=n==='l'?1:-1;armMisch(A,n,()=>kneif(A,n,to.localToWorld(V(s_*lerp(.05,.17,s1(k,-.1,.15)),D.TA.h-.004,.045)),{finger:A._r_(-s_*.35,-.85,.35),flaeche:A._r_(0,-.35,-.9),ellbogen:A._r_(s_*.95,-.5,-.2)},{}),()=>{const q=do_.localToWorld(V(s_*(D.DO.b/2+.010),.030,-.045));flach(A,n,q,{finger:A._r_(-s_*.06,-1,-.02),flaeche:A._r_(-s_,-.05,0),ellbogen:A._r_(s_*.95,-.4,-.4)},.22,{dau:.55})},g)}
      A.schau(Q,.75);mf(A,t,[[0,'schmunzelt',1.1]]);kamBahn(b,k,[[0,[.02,1.42,1.50],[-.40,.86,.22],38],[1.3,[-.06,1.40,1.38],[-.41,.88,.22],37]],{t:t+59});b.fokus(do_.position,{blende:.005});return}
    // Dose auf dem Schoß, Deckel geht auf, zwei Stücke
    const k=t-T2;to.setze(V(-.93,SITZ+.012,.03),V(1,0,.12),V(0,1,-.12));sitzt(A,DX,t+59,{op:{beugen:.10,kopf:[.12,0,0]}});const Q=DOSE(A);do_.setze(Q,A._r_(1,0,0),A._r_(0,1,0));do_.updateMatrixWorld(true);const o=s1(k,.10,.42);
    do_.deckel.setze(do_.localToWorld(V(lerp(0,.23,o),D.DO.h+lerp(0,.075,o),lerp(0,.02,o))),A._r_(1,lerp(0,.75,o),0),A._r_(lerp(0,-.75,o),1,0));do_.deckel.updateMatrixWorld(true);
    k1.setze(do_.localToWorld(V(-.046,.016,0)),A._r_(0,0,1),A._r_(0,1,0));k2.setze(do_.localToWorld(V(.058,.016,.003)),A._r_(0,0,1),A._r_(0,1,0));
    doseHalt(A,'r',do_);{const q=do_.deckel.localToWorld(V(D.DO.b/2+.004,-.010,0));kneif(A,'l',q,{finger:A._r_(-.75,.15,.55),flaeche:A._r_(-.35,-.9,.1),ellbogen:A._r_(.95,-.6,-.2)},{})}
    gl.position.copy(Q).add(V(-.1,.34,.18));gl.intensity=.55*s1(k,.1,.4);A.schauFolge(t,[[0,Q,.8],[Ta+.30,auge(M),.88,.35]]);mf(A,t,[[0,'schmunzelt',1.1],[Ta+.25,'strahlt',.8,.3]]);
    kamBahn(b,k,[[0,[-.34,1.62,.98],[-.39,.54,.31],35],[1.4,[-.28,1.55,.90],[-.39,.56,.31],34]],{t:t+59});b.fokus(Q.clone().add(V(0,.05,0)),{blende:.005})}});
// Stück in der rechten Hand vor dem Mund
const isst=(M,kb,u,t)=>{const m=mund(M),a=achsen(M),Z=m.clone().addScaledVector(a.vor,lerp(.052,.17,u)).addScaledVector(a.auf,lerp(-.022,-.125,u)).addScaledVector(a.li,-.035);const x=M._r_(lerp(-.75,-.9,u),lerp(-.12,-.05,u),.55).normalize();kb.setze(Z.clone().addScaledVector(x,.0).add(V(0,-.02,0)),x.clone().multiplyScalar(-1),V(0,1,0));kb.updateMatrixWorld(true);const G=kb.localToWorld(V(-.020,.022,0));const g=kb.localToWorld(V(D.KU.b/2-.024,.024,0));kneif(M,'r',g,{finger:x.clone().multiplyScalar(-1).add(V(0,.55,0)).normalize(),flaeche:M._r_(.35,.15,-.9),ellbogen:M._r_(-.85,-.9,.1)},{zei:.38,mit:.46,dau:.30})};
// ---------- Bild 24: Er kaut und stutzt. Der schmeckt ja wie von meiner Frau!
const stutzt=S('24_stutzt',36,b=>{const Ts=b.zeit(36,'stutzt')-.10,T1=b.zeit(37)-.08,W1=b.worte(37).slice(0,7);const r=P.platz(b,{weite:6,mast:0,fallOpt:FO}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.75}),zb=zweiBecher(b),do_=D.dose(b),k1=D.kuchen(b,{saat:1}),k2=D.kuchen(b,{saat:9,biss:1});const kr=D.kruemel(b,8,(i,t)=>{const z=t-.12-.12*zufall(i,3);if(z<0)return null;const y=1.20-4.0*z*z*.5-.1*z;if(y<.66)return null;return{p:[.36+.03*(zufall(i,4)-.5)+.03*z,y,.30+.03*zufall(i,5)],r:[z*9,i,0],s:.0028}});
  return t=>{r.tick(t+63);zb(t);kr.setze?.(t);st.setze(V(.86,SITZ+.10,-.02),V(.10,1,-.28),0);const z=t>=T1;const steif=s1(t,Ts,Ts+.12);
    sitzt(M,MX,t+63,{op:{beugen:.06-.03*steif,kopf:[(1-steif)*.018*sin(t*13),z?0:.0,.04*s1(t,Ts+.2,Ts+.6)],drehen:-.16*s1(t,Ts+.3,Ts+.9)}});flach(M,'l',M.k.us_l.getWorldPosition(V()).lerp(M.k.os_l.getWorldPosition(V()),.25).add(M._r_(.0,.085,.0)),{finger:M._r_(-.35,-.15,1),flaeche:M._r_(0,-1,-.1),ellbogen:M._r_(.9,-.6,-.4)},.25);
    M.schauFolge(t,[[0,V(.3,.95,2.0),.6],[Ts+.10,V(.2,1.35,3),.3,.15],[Ts+.45,auge(A),.92,.4]]);mf(M,t,[[0,'kaut',1.1],[Ts,'stutzt',1.2,.15],[T1+.05,'freundlich',.6,.3],[T1+1.0,'ahnt',1.1,.4]]);M.reden(t,{worte:W1,staerke:.9});isst(M,k2,lerp(.42,1,s1(t,Ts+.25,Ts+.7)),t);
    sitzt(A,DX,t+63,{op:{beugen:.03,drehen:.10}});const Q=DOSE(A);do_.setze(Q,A._r_(1,0,0),A._r_(0,1,0));do_.updateMatrixWorld(true);do_.deckel.setze(V(-.78,SITZ+.040,.04),V(1,0,.1),V(0,1,0));k1.setze(do_.localToWorld(V(-.046,.016,0)),A._r_(0,0,1),A._r_(0,1,0));doseHalt(A,'r',do_);doseHalt(A,'l',do_);
    A.schau(auge(M),.88);mf(A,t,[[0,'schmunzelt',.8],[T1+.2,'hofft',.55,.4],[T1+1.2,'geruehrt',1,.4]]);
    if(!z){kamBahn(b,t,[[0,[.18,1.27,1.45],[.40,1.14,.08],33],[1.5,[.16,1.27,1.22],[.40,1.15,.08],32]],{t:t+63});b.fokus(auge(M),{blende:.006})}
    else{kamBahn(b,t-T1,[[0,[-1.0,1.38,1.86],[.10,1.09,.08],38],[2.3,[-.86,1.37,1.70],[.14,1.10,.08],37]],{t:t+63});b.fokus(auge(M),{blende:.0045})}}});
// ---------- Bild 25: „Ist er auch.“ „Ich backe ihn dir seit fünfzig Jahren.“
const fuenfzig=S('25_fuenfzig',37,b=>{const T1=b.zeit(38,'Ich')-.10,T2=b.zeit(38,'fünfzig')-.30,W1=b.worte(37).slice(7,10),W2=b.worte(38).slice(0,7);const r=P.platz(b,{weite:5,mast:0,karte:4096,fallOpt:{z:[1.6,3]}}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.8});
  return t=>{r.tick(t+66);const c=t>=T2,k=t-T2;const drueck=.004*sin(t*2.4);
    sitzt(A,DX+.04,t+66,{yaw:.30,op:{beugen:.10,drehen:.22}});sitzt(M,MX-.06,t+66,{yaw:-.34,op:{beugen:.25,drehen:-.16,neigen:.10,kopf:[-.12,0,0]}});const PH=A.k.os_l.getWorldPosition(V()).lerp(A.k.us_l.getWorldPosition(V()),.74);PH.y+=.082;
    // Strauß in ihrer linken Hand auf dem Schoß außen
    halt(A,'l',st,[.10,.86,.34],[-.35,1,.18],{ell:[.8,-.9,-.2]});
    // seine rechte Hand liegt auf dem Knie, ihre rechte legt sich darauf
    flach(M,'r',PH,{finger:V(-.62,-.12,.60),flaeche:V(.05,-1,.05),ellbogen:M._r_(-.75,-.8,-.4)},.16,{dau:.15});flach(M,'l',M._p(.14,.62,.36),{finger:M._r_(-.4,-.2,1),flaeche:M._r_(0,-1,-.1),ellbogen:M._r_(.9,-.6,-.4)},.25);
    const an=s1(t,T2+.02,T2+.42),ZH=M.handpunkt('r',.055,-.030);const ziel=ZH.clone().add(V(lerp(-.10,0,an),lerp(.11,.004+drueck*.4,an),lerp(.0,.0,an)));flach(A,'r',ziel,{finger:V(.72,-.10,.42),flaeche:V(-.05,-1,-.02),ellbogen:A._r_(-.9,-.5,-.3)},.22,{dau:.2,spreiz:.05});
    A.schauFolge(t,[[0,auge(M),.92]]);M.schauFolge(t,[[0,auge(A),.92]]);mf(A,t,[[0,'geruehrt',1.15],[T1+.1,'weich',1,.3]]);A.reden(t,{worte:[...W1,...W2],staerke:.75});mf(M,t,[[0,'ahnt',1.1],[T1+.5,'geruehrt',1,.6]]);
    if(t<T1){kamBahn(b,t,[[0,[.60,1.25,1.14],[-.31,1.145,.12],31],[1.5,[.54,1.25,1.04],[-.32,1.155,.12],30]],{t:t+66});b.fokus(auge(A),{blende:.007})}
    else if(!c){kamBahn(b,t-T1,[[0,[-.04,1.28,2.50],[-.02,1.06,.10],41],[1.0,[-.03,1.27,2.32],[-.02,1.07,.10],41]],{t:t+66});b.fokus(mix(auge(M),auge(A),.5),{blende:.003})}
    else{kamBahn(b,k,[[0,[PH.x-.02,1.03,1.10],[PH.x+.005,PH.y+.015,PH.z],27],[1.4,[PH.x+.02,.99,1.00],[PH.x+.005,PH.y+.018,PH.z],26]],{t:t+66});b.fokus(PH.clone().add(V(0,.05,0)),{blende:.007})}}},'Ist');
// ---------- Bild 26: Und morgen ist wieder Hochzeitstag → Bild 1
const wieder=S('26_wieder',38,b=>{const {r,M,A,st,ta}=anfang(b,{frisch:true}),Tm=b.zeit(38,'Hochzeitstag')-.30;const zt=()=>b.dauer;
  return t=>{const D_=zt(),q=t-D_-.07;r.tick(t-D_);const a=t<Tm;r.M.schlag(-1,1,1);
    M.visible=st.visible=!a;const an=s1(t,Tm-.30,D_-1.10),X=lerp(-.60,TX,an);
    if(q>-.72){tritt(M,q,t-D_);M.schlips(.10,.10*sin(q*11)*0)}else{const yw=lerp(1.25,TY,s1(q,-1.05,-.72));if(an<.985)geht(M,X,TZ,yw,X+.60,{laenge:.66,beugen:.16});else tritt(M,-.72,t-D_);M.schlips(.0)}
    const sch=s1(t,Tm+.02,Tm+.26)*(1-s1(q,-.85,-.55));halt(M,'l',st,[lerp(.30,.12,sch),lerp(1.16-.06*0,1.32,sch),lerp(.32,.36,sch)],[lerp(.12,.75,sch),1,lerp(.30,.35,sch)],{});M.updateMatrixWorld(true);
    const v=0;frei(M,'r',[.36+.05*v,1.02,.16],[.1,.25,1],[-.95,.1,.1],[.7,-.7,-.7],.92,{dau:.8});
    M.schauFolge(q,[[-9,M.k.ha_l.getWorldPosition(V()),.85],[-.80,V(.40,1.34,3.3),.98,.28]]);mf(M,q,[[-9,'empoert',1],[-.75,'wut',1.1,.3]],{kopf:false},12);
    dameSitzt(A,ta,t-D_);A.schauFolge(q,[[-9,V(-3,1.35,2.2),.8],[-1.35,V(.5,1.3,1.2),.9,.35]]);mf(A,q,[[-9,'geruehrt',.9],[-1.5,'normal',1,.4]],{kopf:false},12);
    if(a){kamBahn(b,t,[[0,[-.98,1.22,1.36],[-.44,1.10,.05],33],[1,[-.98,1.23,1.25],[-.44,1.11,.05],32]],{t});b.fokus(auge(A),{blende:.006})}
    else{b.kamera(KA[0],KA[1],KA[2],{t:t-D_,wackeln:.0012});b.cam.updateMatrixWorld(true);b.fokus(auge(M),{blende:.0035});mess(b,r.M.zeichen,t,'26 Eimer')}}},'Und');
export default {kuchen23,stutzt,fuenfzig,wieder};
