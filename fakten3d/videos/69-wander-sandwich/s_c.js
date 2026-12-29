// Bild 8 bis 11: das schwere Brot, der Ziegelstein, der stolze Alte, das Schild draußen
import {T,V,W,kf,lerp,clamp,umfass,flach,frei,kuppe,misch,armMisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,mix,L,D,BR,mf,steh,haengt,mess,TH,THEKE,Y1,X1,huefte,auge,br,F,rede,kam,ziegelteller,fassEnde,leuteAn,kneipe,aussen,KOF,ZX,ZZ,glock,QY} from './ort.js';
import {ZT,kofferAn} from './s_b.js';
const max=Math.max,min=Math.min,BY=THEKE.h+.002;
// Theke von innen gesehen: Paul davor, Krüge, Ziegelbrot. Gibt die Dinge zurück
const theke=(b,wer='')=>{const r=kneipe(b,{ziel:[2,1,-1.8]}),p=L.paul(b),G=leuteAn(b,wer),[tz,zb]=ziegelteller(b),ks=[[1.70,-2.50,.4],[2.40,-2.46,2.2]].map(([x,z,a])=>{const k=D.krug(b);k.position.set(x,BY,z);k.rotation.y=a;k.g0=[x,z];return k});tz.leg(ZT[0],BY,ZT[2],PI);r.stuhl.position.set(0,0,-1.22);return{r,p,G,tz,zb,ks}};
const s8=F('8_schwer',17.80,b=>{const {r,p,tz,zb,ks}=theke(b,'h'),ko=D.koffer(b),KN=18.62;ko.position.set(2.55,0,-1.62);
  return(T_,t)=>{r.tick(t);const h=T_<KN?.13*s1(T_,17.95,18.22)*(1-clamp((T_-18.40)/(KN-18.40))**2)+.006*sin(T_*55)*s1(T_,18,18.2)*(T_<18.4?1:0):0,la=s1(T_,17.86,18.12),sch=s1(T_,18.10,18.60),hoch=s1(T_,18.82,19.1),kl=T_>19.12&&T_<19.72?abs(sin((T_-19.12)/.2*PI)):0;
    zb.position.copy(tz.localToWorld(V(0,tz.ab+h,0)));zb.rotation.set(0,PI,.05*sin(T_*30)*(h>.01?1:0));zb.updateMatrixWorld(true);
    const hop=T_>KN?max(0,.055*sin(PI*clamp((T_-KN)/.21))):0;for(const [i,k] of ks.entries()){k.position.y=BY+hop*(i?1:.8);k.rotation.z=.10*(i?1:-1)*sin(PI*clamp((T_-KN)/.42))*exp(-(T_-KN)*3)*(T_>KN?1:0)}
    steh(p,[ZT[0]+.02,0,-1.86],PI,t,{tief:.02+.13*sch*(1-hoch)+.02*sin(T_*22)*sch*(1-hoch),beugen:.16+.24*sch*(1-hoch)+.16*hoch,kopf:[-.12*sch*(1-hoch)+.10*hoch,0,.03+.14*hoch]});
    for(const [n,e] of [['l',1],['r',-1]]){const H=()=>fassEnde(p,n,zb,e,{r:.074,f:.42});if(n==='l'){if(hoch<=0)H();else armMisch(p,'l',H,()=>flach(p,'l',V(1.72,BY+.004,-2.30),{finger:V(.35,-.02,-1).normalize(),flaeche:V(0,-1,0),ellbogen:p._r_(.9,-.3,-.4)},.14),hoch)}else{if(hoch<=0)H();else armMisch(p,'r',H,()=>{const Z=zb.localToWorld(V(-.03,.122,-.02));const q=Z.add(V(0,.005+.075*(1-kl),0));kuppe(p,'r',q.add(V(.0,.0,.0)),{finger:V(-.35,-.80,-.45).normalize(),flaeche:V(-.2,-.45,.85).normalize(),ellbogen:p._r_(-.9,-.1,-.2)},{zei:.55,mit:.6,rin:.7,kle:.8,dau:.6})},hoch)}}
    p.schau(zb.position.clone().add(V(0,.05,0)),.8);mf(p,T_,[[17.8,'schleich',1.1],[18.05,'kraft',1.3,.12],[KN,'schock',.9,.08],[18.95,'misstrau',1.3,.25]]);
    const wk=T_>KN?.012*exp(-(T_-KN)*12)*sin(T_*95):0;kam(b,T_,t,[[17.8,[1.88,1.56,-3.40],[2.0,1.17,-1.95],58],[18.8,[1.90,1.56,-3.42],[2.0,1.12,-1.95],61],[19.83,[1.88,1.58,-3.38],[2.01,1.03,-2.05],65]]);b.cam.position.y+=wk;b.fokus(p,{blende:.002})}});
const s9=F('9_ziegel',19.83,b=>{const {r,p,tz,zb,ks}=theke(b),A=19.98,B_=20.34;
  return(T_,t)=>{r.tick(t);const o=s1(T_,A,B_),zu=s1(T_,21.05,21.62),a=1.95*(o+.05*sin((T_-B_)*18)*exp(-max(0,T_-B_)*8)*(T_>B_?1:0))*(1-zu);zb.deckel(a);zb.updateMatrixWorld(true);
    const zr=s1(T_,20.30,20.55)*(1-s1(T_,20.95,21.3));steh(p,[ZT[0]+.02,0,-1.84+.05*zr],PI,t,{beugen:.40-.22*zr,tief:.10-.05*zr,kopf:[-.16+.10*zr,0,.04]});
    // rechte Hand klappt die obere Scheibe an der vorderen Kante auf und hält sie
    const Kt=zb.D.localToWorld(V(-.045,.012,2*ZZ-.012)),dv=zb.D.localToWorld(V(-.045,.012,0)).sub(Kt).normalize(),up=V(0,1,0).applyQuaternion(zb.D.getWorldQuaternion(new T.Quaternion()));kneif(p,'r',Kt,{finger:mix(V(-.25,-.55,-.8),V(-.45,.10,-.9),clamp(a/1.9)).normalize(),flaeche:mix(V(-.1,-.75,.65),V(-.4,-.85,-.1),clamp(a/1.9)).normalize(),ellbogen:p._r_(-.95,-.35,-.2)},{mit:.45,rin:.5,kle:.55});
    flach(p,'l',V(1.74,BY+.004,-2.30),{finger:V(.35,-.02,-1).normalize(),flaeche:V(0,-1,0),ellbogen:p._r_(.9,-.3,-.4)},.14);
    p.schau(zb.position.clone().add(V(0,.05,0)),.8);mf(p,T_,[[19.83,'misstrau',1.2],[20.22,'schock',1.25,.10],[21.15,'fassungslos',1,.3]]);
    const c=s1(T_,20.2,20.9);kam(b,T_,t,[[19.83,[1.90,1.60,-3.36],[2.02,1.0,-2.10],66],[20.4,[1.91,1.61,-3.335],[2.02,1.0,-2.10],66],[21.0,[1.93,1.62,-3.30],[2.02,1.0,-2.10],66],[21.72,[1.93,1.62,-3.28],[2.02,1.0,-2.10],66]]);b.fokus(zb,{blende:.0015})}});
const s10=F('10_stolz',21.72,b=>{const {r,p,G,tz,zb,ks}=theke(b,''),h=L.herr(b),d=L.dame(b),sv=D.serviette(b),kd=D.krug(b,{voll:.6}),ko=D.koffer(b);ks[1].visible=false;
  return(T_,t)=>{r.tick(t);const rein=s1(T_,21.72,22.1),kl=T_>22.12&&T_<22.95?abs(cos((T_-22.12)/.26*PI)):1,hol=s1(T_,22.92,23.16),dran=s1(T_,23.10,23.46),los=s1(T_,23.60,23.9),weg=s1(T_,24.05,24.79),ab=s1(T_,24.05,24.28);
    steh(p,[lerp(ZT[0]-.06,1.66,weg),0,lerp(-1.84,-1.45,weg)],PI+.10+.5*weg,t,{beugen:.10-.12*weg+.05*sin(T_*30)*0,kopf:[.05,0,-.05]});
    if(weg>0&&weg<1){const ph=weg*1.5;for(const [n,s] of [['l',1],['r',-1]]){const a=(ph+(n==='l'?0:.5))%1;p.fuss(n,p._p(s*.11,.05*max(0,sin(a*2*PI)),.10*cos(a*2*PI)))}p.updateMatrixWorld(true)}
    // Serviette: aus der Hand des Alten in Pauls Kragen, dann zieht Paul sie weg
    const K=br(p,0,1.385,.172),bq=p.k.brust.getWorldQuaternion(new T.Quaternion());
    steh(h,[lerp(2.60,2.46,rein),0,-1.78],PI+.40,t,{beugen:.16+.12*dran*(1-los)+.06*sin(T_*9)*(kl<1?1:0),kopf:[-.04,0,.06*sin(T_*3)]});
    const PB=zb.localToWorld(V(0,.126,0)).add(V(0,.004+.07*kl*(T_<22.95?1:0),0));
    armMisch(h,'l',()=>flach(h,'l',PB,{finger:V(-.75,-.12,-.6).normalize(),flaeche:V(0,-1,0),ellbogen:h._r_(.7,-.5,-.4)},.14,{},.10),()=>haengt(h,'l'),max(1-s1(T_,21.86,22.10),s1(T_,22.92,23.2)));
    const HS=h._p(-.05,1.20,.36),KP=mix(HS,K.clone().add(V(.02,.0,-.015)),dran);if(T_<22.95)haengt(h,'r');else armMisch(h,'r',()=>haengt(h,'r'),()=>kneif(h,'r',KP,{finger:V(-.85,.10,-.35).normalize(),flaeche:V(-.2,-.25,.9).normalize(),ellbogen:h._r_(-.8,-.7,-.1)},{}),hol*(1-los));
    const vis=T_>23.0;sv.visible=vis;if(vis){const am=dran>=1;let P=am?K.clone():KP.clone(),q=bq.clone();if(ab>0){const Hp=mix(K.clone().add(V(-.06,0,-.05)),p._p(-.30,1.02,.30),ab);P=Hp;}sv.position.copy(P);sv.quaternion.copy(am&&ab<=0?q.multiply(new T.Quaternion().setFromAxisAngle(X1,.10)):q);sv.falte(am?s1(ab,0,.6):1-dran,t)}
    // Koffer steht neben ihm am Boden: er reißt ihn mit der Linken hoch
    {const kg=s1(T_,24.12,24.30),hb=s1(T_,24.28,24.58),G0=V(1.46,KOF.h+.064,-1.50),G=mix(G0,p._p(.27,1.30,.16),hb),yw=lerp(PI/2,p.rotation.y+PI/2,hb);kofferAn(null,'l',ko,G,yw);armMisch(p,'l',()=>haengt(p,'l'),()=>kofferAn(p,'l',ko,G,yw,{ell:p._r_(.9,-.6,-.2)}),kg)}
    armMisch(p,'r',()=>haengt(p,'r'),()=>kneif(p,'r',sv.position.clone(),{finger:p._r_(.55,.25,.75).normalize(),flaeche:p._r_(.6,-.6,-.3).normalize(),ellbogen:p._r_(-.9,-.5,-.2)},{}),s1(T_,23.86,24.04));
    p.schauFolge(T_,[[21.72,zb.position,.8],[22.5,auge(h),.7,.25],[23.4,V(p.position.x,1.1,-2.3),.8,.2],[23.75,V(1.7,1.55,-3.2),.8,.22],[24.2,V(-1.8,1.4,-2.6),.8,.3]]);mf(p,T_,[[21.72,'fassungslos',1.1],[23.45,'baff',1,.15],[23.75,'hae',1.2,.2],[24.25,'ertappt',1,.2]]);
    h.schauFolge(T_,[[21.72,zb.position,.8],[22.25,V(1.8,1.6,-3.2),.6,.25],[22.95,K,.7,.25],[23.7,auge(p),.7,.2]]);mf(h,T_,[[21.72,'stolz',1.2],[22.25,'froh',1.2,.2]]);
    const la=s1(T_,22.75,22.95),z=abs(sin(T_*13))*la;steh(d,[2.24,0,-1.02],PI-.10,t,{beugen:.06+.10*la+.05*z,kopf:[-.10*la,0,.06]});d.position.y=0;D_(d,'r',kd,d._p(-.17,1.10,.30));armMisch(d,'l',()=>haengt(d,'l'),()=>flach(d,'l',br(d,.04,1.16,.15),{finger:d._r_(-.95,.2,.1),flaeche:d._r_(0,0,-1),ellbogen:d._r_(.9,-.4,.1)},.2),la);d.schau(auge(p),.7);mf(d,T_,[[21.72,'starrt',.8],[22.75,'lacht',1.3,.12]]);
    kam(b,T_,t,[[21.72,[1.90,1.60,-3.40],[2.12,1.18,-1.9],56],[23.4,[1.88,1.58,-3.38],[2.06,1.20,-1.9],56],[24.79,[1.86,1.57,-3.40],[1.84,1.22,-1.8],58]]);b.fokus(p,{blende:.002})}});
const D_=(m,n,k,P)=>{k.position.copy(P);const s=n==='l'?1:-1,h=m._r_(s*.93,0,-.36);k.rotation.set(0,Math.atan2(-h.z,h.x),0);k.updateMatrixWorld(true);const H=k.localToWorld(V(...D.HENKEL));umfass(m,n,H,{achse:Y1,flaeche:h.clone().negate(),ellbogen:m._r_(s*.75,-.75,-.25)},{r:.010,f:.86,dau:.55,d:.010})};
const s11=F('11_schild',24.79,b=>{const r=aussen(b),p=L.paul(b),a=L.gastA(b),ko=D.koffer(b,{zeichen:false}),hm=D.hammer(b),HT=26.60,SL=27.22;r.leiter.position.set(.84,0,1.02);r.leiter.rotation.y=PI/2;
  return(T_,t)=>{// Paul rückwärts aus der Tür, zieht sie zu, dreht sich, schaut hoch
    const s=s1(T_,24.6,26.1),zu=s1(T_,24.95,25.50),dr=s1(T_,25.85,26.35);r.auf(lerp(.75,0,zu));
    const px=lerp(.10,-.44,s1(T_,25.4,26.3)),pz=lerp(-.42,1.12,s);p.position.set(px,pz>0?0:0,pz);p.rotation.set(0,lerp(PI-.05,1.45,dr),0);p.updateMatrixWorld(true);const ph=p.gehPhase(-1.55*s,{laenge:.5});misch(p,()=>p.gehen(((ph%1)+1)%1,{laenge:.5,beugen:.06*(1-dr)-.02}),()=>p.stehen(t,{kopf:[0,0,.26*s1(T_,27.35,27.8)]}),s1(T_,25.8,26.1));p.updateMatrixWorld(true);
    armMisch(p,'r',()=>flach(p,'r',r.knauf(1).add(V(0,0,.02)),{finger:p._r_(.1,.15,1).normalize(),flaeche:p._r_(.3,-.3,.8).normalize(),ellbogen:p._r_(-.8,-.6,-.2)},.7,{dau:.5},.07,.03),()=>haengt(p,'r'),s1(T_,25.48,25.75));
    kofferAn(p,'l',ko,p._p(.21,.79,.04),p.rotation.y+PI/2,{});
    const wo=r.schild.localToWorld(V(0,-.35,0));p.schauFolge(T_,[[24.79,V(0,1.5,-2),.7],[25.8,wo,.95,.4],[27.72,V(-.7,1.35,5),.9,.28]]);mf(p,T_,[[24.79,'ertappt',1.1],[25.95,'baff',1,.25],[SL+.05,'schock',.8,.1],[27.45,'hae',1.2,.2],[27.85,'wut',1.0,.3]]);
    // Schild rutscht ab
    const q=T_-SL,ki=q>0?.52*(1-exp(-q*7)*cos(q*13)):0;r.schild.kipp(ki,.02*sin(T_*2)+.10*exp(-max(0,q)*2)*sin(q*8)*(q>0?1:0));
    // Leitermann hämmert bis das Wort fällt
    const hz=[25.05,25.42,25.79,26.16,26.53];let nah=9;for(const x of hz)nah=min(nah,abs(T_-x));const sl=T_<26.7?clamp(1-nah/.17):0,schr=s1(T_,SL,SL+.2);a.position.set(.84,.98,1.02);a.rotation.set(0,-2.05,0);a.updateMatrixWorld(true);a.stehen(t,{beugen:.06-.14*schr,kopf:[-.05,0,0]});a.updateMatrixWorld(true);
    const HP=V(.47+.13*(1-sl),2.72+.10*(1-sl),.80+.05*(1-sl));const ho=T_<26.8?0:s1(T_,26.8,27.1);const HQ=mix(HP,a._p(-.34,1.02,.22),ho);hm.position.copy(HQ);hm.quaternion.setFromEuler(new T.Euler(0,.2,lerp(1.35-.9*(1-sl),.2,ho)));hm.updateMatrixWorld(true);umfass(a,'r',hm.localToWorld(V(0,-.07,0)),{achse:V(0,1,0).applyQuaternion(hm.quaternion),flaeche:a._r_(.75,-.1,.6).normalize(),ellbogen:a._r_(-.8,-.6,-.2)},{r:.0125,f:.9});
    armMisch(a,'l',()=>flach(a,'l',V(.34,2.735,.775),{finger:V(-.55,.75,-.25).normalize(),flaeche:V(0,0,-1),ellbogen:a._r_(.6,-.8,.1)},.12),()=>frei(a,'l',[.34,1.50,.26],[.2,.9,.4],[-.5,.1,.7],[.7,-.7,-.2],.15,{spreiz:.5}),schr);a.schau(T_<SL?wo:r.schild.localToWorld(V(.3,-.5,0)),.8);mf(a,T_,[[24.79,'ernst',.8],[SL,'schock',.9,.1],[28.0,'ertappt',1.1,.2]]);
    kam(b,T_,t,[[24.79,[-.26,1.15,5.9],[-.27,1.50,.6],47],[25.9,[-.26,1.12,5.7],[-.26,1.56,.6],47],[26.6,[-.12,1.02,3.85],[-.02,1.98,.75],47],[28.43,[-.12,1.02,3.70],[-.02,1.98,.75],47]]);b.fokus(p,{blende:.0012});mess(b,r.zK||r.kiste,t,'11 Kiste')}});
export default {s8,s9,s10,s11};
