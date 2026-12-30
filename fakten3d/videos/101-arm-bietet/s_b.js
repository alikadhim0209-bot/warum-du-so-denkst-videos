// Bilder 6–13: Tasche steigt mit, Tom lacht, der Umschlag fällt, Tom hält den Arm
import {T,V,kf,lerp,clamp,stufe,zufall as zf,s1,PI,sin,cos,abs,exp,L,D,OR,mf,S,wo,steh,frei,flach,kuppe,kneif,armMisch,misch,kamBahn,wisch,mix,haut,mund,achsen,feder,nick,schultern,mess,cam,ZA,ZE,luecke,umfass,GE,max0,kfade,strecken,eul,blicke,stoffpunkt,leg,wurf} from './platz.js';
import {KIPP,buehne,schwebe,haengt,trage,fahne,gurte,gurteU,tascheU,flug,gastTick,ruhe,glas,sch,laenge,LI,TO,TOL,HE,AU,G,MB,anBrust,handAnUm,stemm,SP,halten,muetzeMund,muetzeLiegt,UMB,umLage} from './buehne.js';
const LICHT={licht:[.45,.8,-1],ziel:[-.4,1.1,-.1],weite:2.4};
// Tränen auf den Wangen
const traenen=b=>{const M=new T.MeshPhysicalMaterial({color:'#dff2ff',roughness:.05,transmission:0,clearcoat:1,transparent:true,opacity:.42}),Q=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.0042,14,12),M);m.scale.set(1,1.8,.6);b.s.add(m);return m});return(m,t,T0)=>Q.forEach((q,i)=>{const s=i%2?1:-1,x=t-T0-.35*i,u=(x%1.4)/1.0;q.visible=x>0&&u<1;if(q.visible){q.position.copy(haut(m,s*(.36+.06*u),lerp(6.93,6.62,u*u),.003));q.quaternion.copy(m.k.kopf.getWorldQuaternion(new T.Quaternion()))}})};
// Tom lacht: Schütteln, Beugen
const lachPose=(m,t,k,o={})=>steh(m,TOL[0],TOL[1],PI+(o.yaw||0),t,{tief:.03+.05*k,beugen:.08+.30*k+.045*k*sin(t*19),neigen:.05*sin(t*5)*k,drehen:.06*sin(t*4)*k,kopf:[(o.kopf||0)+.05*k*sin(t*19+1),0,.06*sin(t*6)*k]});
// ---------- 6 Hand in der Tasche, dann steigt alles
const s6=b=>{const B=buehne(b,{wer:'lisa tom muetze',gaeste:[0,1,3,4,5,6],saal:LICHT}),{l,m,O}=B,e=b.dauer,R=e*.36;
  return t=>{const u=s1(t,R,R+.75),w=lerp(.62,1.50,s1(t,R+.05,R+1.0))+.05*sin((t-R-1)*3.5)*s1(t,R+1,R+1.3),sch0=s1(t,R+.55,R+.8);kamBahn(b,t,[[0,[-.10,1.18,-2.10],[-.04,1.02,-.25],40],[R,[-.12,1.15,-2.15],[-.06,1.04,-.25],41],[R+.95,[-.30,1.02,-2.36],[-.42,1.20,-.2],55],[e,[-.32,1.08,-2.20],[-.43,1.22,-.2],55]],{schuettel:.001});O.t.setze(t,[[0,'wirr']]);
    steh(l,0+.05*sch0,-.15,PI-.22,t,{tief:.02,beugen:.10*(1-u)-.03*u,neigen:-.10*u,kopf:[0,0,.06*(1-u)]});
    const tief=s1(t,0,.35)-.18*sin(t*9)*kfade(t,.3,.4,R-.15,R);const ein=()=>{const h=l._p(.115,.985+.13*(1-tief),.200);l.hand('l',h,{finger:l._r_(-.05,-1,.02),flaeche:l._r_(-.1,0,-1),ellbogen:l._r_(1,-.05,-.55)});l.finger('l',.2,{dau:.2})};
    armMisch(l,'l',ein,()=>schwebe(l,'l',w,{vor:.12,locker:.15}),u);tascheU(l,B.ta,B.g1,B.g2,t,s1(t,R+.0,R+.55),{pendel:.10*sin((t-R)*5)*s1(t,R+.4,R+.7)});
    armMisch(l,'r',()=>frei(l,'r',[.24,1.16,.20],[-.4,.5,.7],[-.6,.1,-.7],[.9,-.7,-.3],.3),()=>frei(l,'r',[.24,1.28,.26],[-.1,.95,.15],[-.2,.1,1],[.8,-.7,-.2],.1,{spreiz:.6}),sch0);
    blicke(l,t,[[0,()=>l._p(.12,1.0,.25),.7],[.40,V(.3,1.5,-2.4),.7,.2],[R+.35,()=>l.handpunkt('l',.08,.02),.8,.25]]);mf(l,t,[[0,'schalk',1],[.4,'lieb',1.05,.2],[R+.35,'verdutzt',1.1,.2],[R+.75,'fassungslos',1.1,.2]],{kopf:false,lidschlag:false});l.gl();
    lachPose(m,t,.75);frei(m,'l',[.20,.92,.28],[-.2,-.7,.7],[-.3,-.2,-1],[.8,-.4,-.6],.3);muetzeMund(m,B.mu);m.schau(GE(l),.6);mf(m,t,[[0,'lacht',1]],{kopf:false});m.gl();
    B.gaeste(t,i=>({ziel:l.handpunkt('l',.08,.02),nick:nick(t,R+1+.1*i,3,.4,.2),miene:[[0,'gespannt'],[R+.5,['grossauge','jubelw','baff'][i%3],1,.3]]}));b.fokus(GE(l),{blende:.22});mess(b,B.ta.zeichen,t,'tasche')}};
// ---------- 7 Tom lacht Tränen
const s7=b=>{const B=buehne(b,{wer:'lisa tom muetze',gaeste:[1,3,4,6],saal:{licht:[-.35,.75,-1],ziel:[-.8,1.2,.2]}}),{l,m,O}=B,e=b.dauer,Tl=b.zeit(5,'lacht'),Tt=b.zeit(5,'Tränen'),tr=traenen(b);
  return t=>{const auf=s1(t,Tl-.12,Tl+.12)*(1-s1(t,Tt+.75,Tt+1.05)),u=s1(t,0,.7);kamBahn(b,t,[[0,[-1.42,1.46,-1.85],[-.90,1.20,.2],46],[.75,[-1.36,1.42,-1.36],[-1.02,1.30,.4],43],[e,[-1.30,1.42,-1.20],[-1.02,1.32,.4],42]],{schuettel:.0015});O.t.setze(t,[[0,'wirr']]);
    steh(l,.05,-.15,PI-.22,t,{tief:.02,neigen:-.08});schwebe(l,'l',1.50+.05*sin(t*3),{vor:.12,locker:.15});haengt(l,'r');fahne(l,B.ta,B.g1,B.g2,t,{pendel:.05*sin(t*4)});gurteU(l,B.ta,B.g1,B.g2,1);l.schau(l.handpunkt('l',.08,.02),.8);mf(l,t,[[0,'fassungslos']],{kopf:false});l.gl();
    lachPose(m,t,lerp(1,.12,auf),{kopf:-.16*auf});muetzeMund(m,B.mu,.17*auf);const kl=pulsK(t,.12,7,.27);armMisch(m,'l',()=>flach(m,'l',m.k.os_l.getWorldPosition(V()).lerp(m.k.us_l.getWorldPosition(V()),.52).add(m._r_(.02,.085+.11*kl,.055)),{finger:m._r_(-.15,-.45,.9),flaeche:m._r_(0,-1,-.35),ellbogen:m._r_(.9,-.1,-.5)},.15),()=>frei(m,'l',[.12,1.12,.26],[-.9,.0,.25],[-.1,.1,-1],[.8,-.8,-.1],.3),auf);
    m.schau(GE(l),.35*(1-auf)+.1);mf(m,t,[[0,'prustet',1],[Tl-.1,'lacht',1.15,.12],[Tt+.8,'prustet',1,.15]],{kopf:false,lidschlag:false});tr(m,t,Tl+.2);m.gl();
    B.gaeste(t,i=>({ziel:GE(l),miene:[[0,['grossauge','froh','baff'][i%3]]]}));b.fokus(GE(m),{blende:.25});mess(b,m.zeichen,t,'shirt')}};
const pulsK=(t,T0,n,per)=>{const x=(t-T0)/per;return x<0||x>n?0:sin(PI*(x%1))};
// ---------- 8 Lisa fährt herum, Tom pfeift und platzt los
const s8=b=>{const B=buehne(b,{wer:'lisa tom muetze',gaeste:[1,3,4,6],saal:LICHT}),{l,m,O}=B,e=b.dauer,P=e-.72,W0=.12;
  return t=>{const he=s1(t,W0,W0+.30),pl=s1(t,P,P+.14);kamBahn(b,t,[[0,[-.40,1.42,-2.50],[-.48,1.16,0],56],[e*.5,[-.48,1.42,-2.44],[-.52,1.16,0],56],[e,[-.56,1.42,-2.34],[-.54,1.17,0],55.5]],{schuettel:.001});O.t.setze(t,[[0,'wirr']]);
    steh(l,.05,-.15,lerp(PI-.22,PI-.06,he),t,{tief:.02,beugen:.02+.05*he,neigen:.05*he-.05,drehen:.12*he,kopf:[0,.0,0]});schwebe(l,'l',1.44+.04*sin(t*3),{vor:lerp(.12,.30,he),locker:.15});armMisch(l,'r',()=>haengt(l,'r'),()=>{l.hand('r',l._p(-.215,1.02,.045),{finger:l._r_(.55,-.55,.62),flaeche:l._r_(.85,.1,-.5),ellbogen:l._r_(-1,0,-.55)});l.finger('r',.25,{dau:.1})},he);fahne(l,B.ta,B.g1,B.g2,t,{pendel:.12*exp(-max0(t-W0)*2)*sin((t-W0)*9)});gurteU(l,B.ta,B.g1,B.g2,1);
    blicke(l,t,[[0,()=>l.handpunkt('l',.08,.02),.8],[W0,()=>V(-1.1,1.62,-.62),.95,.25]]);mf(l,t,[[0,'fassungslos',1],[W0+.1,'argwohn',1.2,.2],[P+.12,'finster',1.1,.2]],{kopf:false,lidschlag:false});l.gl();
    const un=s1(t,W0+.12,W0+.32)*(1-pl);lachPose(m,t,lerp(.8,0,un),{kopf:-.12*un});frei(m,'l',[.15,1.02,.20],[-.9,-.1,.35],[-.1,.1,-1],[.8,-.6,-.4],.35);muetzeMund(m,B.mu,.20*un);
    blicke(m,t,[[0,()=>GE(l),.5],[W0+.12,V(-1.5,2.75,-1.1),.75,.2],[P,()=>GE(l),.45,.12]]);mf(m,t,[[0,'lacht',1],[W0+.12,'pfeift',1.15,.10],[P-.02,'prustet',1.1,.08],[P+.22,'lacht',1.1,.15]],{kopf:false,lidschlag:false});m.gl();
    B.gaeste(t,i=>({ziel:GE(l),miene:[[0,['grossauge','froh','verdutzt'][i%3]]]}));b.fokus(GE(t<W0+.4?l:m),{blende:.2});mess(b,B.ta.zeichen,t,'tasche')}};
// ---------- 9 Der Arm ruckt, die Tasche kippt, der Umschlag fällt
const FT=.50;
const s9=b=>{const B=buehne(b,{wer:'lisa tom muetze umschlag',gaeste:[1,3,4,6],saal:LICHT}),{l,m,O,u}=B,e=b.dauer,R=.30,F=R+.62,La=F+FT;
  return t=>{const k=s1(t,R,R+.28),ki=s1(t,R+.10,R+.62);kamBahn(b,t,[[0,[-.60,1.42,-2.34],[-.56,1.17,0],55],[F-.05,[-.72,1.40,-2.34],[-.66,1.24,0],54],[La,[-.98,.62,-1.60],[-.94,.22,.10],38],[e,[-.98,.52,-1.32],[-.94,.14,.12],36]],{schuettel:t>La?.002*exp(-(t-La)*8):.001});O.t.setze(t,[[0,'wirr']]);
    steh(l,.05+.03*k,-.15,PI-.06,t,{tief:.02,neigen:-.05-.08*k,drehen:.12});schwebe(l,'l',1.44+.42*k+.10*sin(PI*k),{vor:.24,locker:.10});haengt(l,'r',{w:.15*k});fahne(l,B.ta,B.g1,B.g2,t,{kipp:-1.75*ki+feder(t,R+.62,.25,14,5)*-1,pendel:.05*sin(t*5)});gurteU(l,B.ta,B.g1,B.g2,1);
    blicke(l,t,[[0,V(-1.1,1.62,-.62),.95],[R,()=>l.handpunkt('l',.08,.02),.8,.15],[F+.15,()=>u.position.clone(),.7,.25]]);mf(l,t,[[0,'finster',1.1],[R,'entsetzt',1,.12]],{kopf:false,lidschlag:false});l.gl();
    // Umschlag: steckt in der Tasche, rutscht heraus, fällt
    const ta=B.ta,qt=ta.quaternion.clone(),oeff=ta.localToWorld(V(0,.02,0)),raus=V(0,1,0).applyQuaternion(qt),x=t-F;const sitz=()=>{const s=s1(t,R+.38,F);leg(u,ta.localToWorld(V(-.02,lerp(-.17,.06,s*s),.0)),V(0,0,1).applyQuaternion(qt),V(1,0,0).applyQuaternion(qt).multiplyScalar(1))};
    if(x<0){sitz();b._u9=null}else{const X0=l.k.ha_l.getWorldPosition(V());const A=V(-.90,X0.y-.12,-.17),p=wurf(A,V(UMB.x,.09,UMB.z),FT,Math.min(x,FT)),f=clamp(x/FT);if(f<1){const q0=eul(0,PI,PI/2-.6),q1=eul(-PI/2+.5-2*PI,PI,0);const a=new T.Quaternion().setFromAxisAngle(V(1,0,0),-1.0-5.2*f);u.quaternion.copy(new T.Quaternion().setFromAxisAngle(V(0,1,0),PI+.5*sin(f*6)*(1-f)+.10*f)).multiply(eul(-.2-(2*PI+PI/2-KIPP-.2)*f,0,(1-f)*.9));u.position.copy(p);u.updateMatrixWorld(true)}else{const h=.05*exp(-(x-FT)*9)*abs(sin((x-FT)*16));umLage(u,UMB.clone().add(V(0,h,0)),.10,KIPP)}}
    lachPose(m,t,lerp(.7,.35,s1(t,F,La)));m.fuss('l',m._p(.15,0,.06));m.fuss('r',m._p(-.15,0,.06));m.updateMatrixWorld(true);frei(m,'l',[.15,1.02,.20],[-.9,-.1,.35],[-.1,.1,-1],[.8,-.6,-.4],.35);muetzeMund(m,B.mu,0);m.schau(GE(l),.5);mf(m,t,[[0,'lacht',1.1]],{kopf:false});m.gl();
    B.gaeste(t,i=>({ziel:GE(l),miene:[[0,['grossauge','froh','verdutzt'][i%3]]]}));b.fokus(x>0?u.position:GE(l),{blende:.25})}};
// ---------- 10 Vom Boden: Umschlag groß, Tom beugt sich darüber
const s10=b=>{const B=buehne(b,{wer:'lisa tom muetze umschlag',gaeste:[1,3,4,6],saal:{licht:[-.2,.7,-1],ziel:[-.95,.6,.2],umgebung:.8}}),{l,m,O,u}=B,e=b.dauer,Ts=b.zeit(7,'sieht'),Tu=b.zeit(7,'Umschlag');
  return t=>{const v=s1(t,.10,Ts+.65),st=s1(t,Ts+.1,Ts+.5);kamBahn(b,t,[[0,[-.88,.24,-.86],[-.95,.62,.10],72],[Ts+.4,[-.90,.22,-.80],[-.95,.47,.10],70],[e,[-.91,.21,-.72],[-.95,.45,.10],69]],{schuettel:.001});umLage(u,UMB,.10,KIPP);
    steh(l,.08,-.15,PI+.10,t,{tief:.02,neigen:-.10,drehen:.12});schwebe(l,'l',1.8+.05*sin(t*3),{vor:.24,locker:.10});haengt(l,'r');fahne(l,B.ta,B.g1,B.g2,t,{kipp:-1.75});gurteU(l,B.ta,B.g1,B.g2,1);l.schau(l.handpunkt('l',.08,.02),.7);l.gl();
    wo(m,TOL[0],TOL[1]+.08,PI);m.pose({atem:sin(t*2),tief:.03+.40*v,beugen:.12+.62*v+.03*sin(t*19)*(1-st),versatz:[0,0,-.10*v],neigen:.03*sin(t*4)*(1-st),kopf:[.05*sin(t*19+1)*(1-st)-.12*v,0,.08*v]});m.fuss('l',m._p(.15,0,.14),{knie:m._p(.36,.5,1)});m.fuss('r',m._p(-.15,0,.14),{knie:m._p(-.34,.5,1)});m.updateMatrixWorld(true);
    armMisch(m,'l',()=>frei(m,'l',[.15,1.02,.20],[-.9,-.1,.35],[-.1,.1,-1],[.8,-.6,-.4],.35),()=>flach(m,'l',m.k.os_l.getWorldPosition(V()).lerp(m.k.us_l.getWorldPosition(V()),.45+.5*v).add(m._r_(.03,.085,.045)),{finger:m._r_(-.25,-.5,.85),flaeche:m._r_(0,-1,-.4),ellbogen:m._r_(.9,.0,-.5)},.25),v);const g=s1(t,Ts-.1,Ts+.3);muetzeMund(m,B.mu,.27*g);
    blicke(m,t,[[0,()=>GE(l),.4],[Ts-.05,()=>u.position.clone(),.85,.25]]);mf(m,t,[[0,'lacht',1.1],[Ts+.05,'froh',1,.2],[Ts+.55,'verdutzt',1.1,.25],[Tu+.15,'gross',1.15,.2]],{kopf:false,lidschlag:false});m.gl();
    B.gaeste(t,i=>({ziel:GE(l)}));b.fokus(t<Ts?u.position:GE(m),{blende:.18})}};
// ---------- 11 Toms Gesicht fällt zusammen, die Mütze fällt, der Schwan nickt
const s11=b=>{const B=buehne(b,{wer:'tom muetze schwan',gaeste:[1,3,4,6,0],saal:{licht:[-.1,.75,-1],ziel:[-.7,1.3,-.1],weite:2.6}}),{m,O,w}=B,e=b.dauer,Tu=b.zeit(8,'Urlaubsgeld'),C=e-.86,F=Tu+.12;
  return t=>{const x=t-C;if(x<0){kamBahn(b,t,[[0,[-1.04,1.56,-1.20],[-.98,1.55,.40],38],[C,[-1.02,1.56,-.98],[-.98,1.63,.40],37]],{schuettel:.001});if(x>-.10)wisch(b,t,z=>[[lerp(-1.02,-.4,s1(z,C-.10,C)),1.56,-.98],[-.98+1.4*s1(z,C-.10,C+.05),1.63,.40],37])}else kamBahn(b,t,[[C,[1.12,1.52,-.30],[.22,1.50,-1.25],35],[e,[1.05,1.52,-.36],[.22,1.50,-1.25],34]]);
    O.t.setze(t,[[0,'wirr']]);const f=s1(t,.2,Tu+.3);steh(m,TOL[0],TOL[1],PI,t,{tief:.02,beugen:.10-.06*f,neigen:.02,kopf:[.10*(1-s1(t,.5,.8)),0,-.06*f]});
    const P0=()=>{const p=m._p(-.13,1.14,.30);return p};armMisch(m,'l',()=>haengt(m,'l'),()=>frei(m,'l',[.20,1.26,.28],[-.2,.9,.3],[-.5,.1,-.8],[.8,-.8,-.1],.25),s1(t,.35,.8));
    const off=s1(t,F-.08,F+.06),y=1.10-4.905*max0(t-F)**2,mu=B.mu;mu.scale.setScalar(1);const hp=P0();if(t<F){leg(mu,hp.clone().add(m._r_(0,-.055,.055)),m._r_(.2,-.55,.8),m._r_(0,.8,.55))}else{leg(mu,V(hp.x,Math.max(.02,hp.y-.055-4.905*(t-F)**2),hp.z),m._r_(.2,-.55-(t-F)*2,.8),m._r_(0,.8,.55+(t-F)*2))}
    frei(m,'r',[.13,1.165,.255],[-.15,-.25,1],[-.1,-1,-.2],[.8,-.8,-.2],lerp(.55,.08,off),{dau:lerp(.6,.1,off)});
    blicke(m,t,[[0,()=>V(UMB.x,.05,UMB.z),.55],[.75,()=>cam(b),.8,.25],[Tu+.35,V(-.35,1.95,-.15),.8,.22],[C-.45,V(.2,1.55,-1.25),.8,.2]]);mf(m,t,[[0,'starrlaechel',1],[.40,'verdutzt',.9,.25],[Tu-.05,'kinnlade',1.1,.30],[Tu+.55,'verzweifelt',1.15,.3]],{kopf:false,lidschlag:false});m.gl();
    w.nick(.03*sin(t*3)+nick(t,C+.20,2,.30,.40),.08*sin(x*6));w.wackel(0,.02*sin(t*12)*kfade(x,.05,.2,.5,.8));B.gaeste(t,i=>({ziel:V(-.3,1.7,-.15),miene:[[0,'grossauge']]}));b.fokus(x<0?GE(m):w.augen(),{blende:.3});mess(b,m.zeichen,t,'shirt')}};
// ---------- 12 Tom schlittert heran, Umschlag in ihre Rechte, hält ihren Arm, rutscht, stemmt sich
const s12=b=>{const B=buehne(b,{wer:'lisa tom muetze umschlag',gaeste:[0,1,3,4,5,6],saal:{...LICHT,ziel:[-.7,1.0,-.1],weite:2.8}}),{l,m,O,u}=B,e=b.dauer,Th=b.zeit(9,'hält'),Ta=b.zeit(9,'Arm'),Tf=b.zeit(9,'fest');const X0=-1.42,U=Th+.10;
  return t=>{const gl=s1(t,-.25,U-.05),gr=s1(t,U+.12,Ta+.02),ru=s1(t,Tf-.06,Tf+.38),w=lerp(1.42,.68,s1(t,Ta-.12,Tf-.02))+.02*sin(t*5);kamBahn(b,t,[[0,[-.80,1.30,-2.9],[-.62,1.06,0],57],[U+.3,[-.60,1.32,-2.9],[-.56,1.06,0],55],[Tf+.35,[-.90,1.34,-3.45],[-.89,1.12,0],64],[e,[-.94,1.34,-3.32],[-.93,1.13,0],64]],{schuettel:.001});O.t.setze(t,[[0,'wirr']]);
    steh(l,.02,-.15,PI+.12*(1-ru),t,{tief:.02+.02*gr,neigen:-.04+.06*ru,drehen:.05,kopf:[0,0,0]});schwebe(l,'l',w,{vor:.12+.05*sin(PI*gr),locker:.3});const nimm=s1(t,U-.02,U+.22);
    const uB=()=>anBrust(l,u);
    if(t<Tf-.06&&gr<1||t<U+.12){const x=lerp(X0,-.94,gl);steh(m,x,lerp(.12,-.08,gl),PI,t,{tief:.05+.05*sin(PI*gl),beugen:.10+.10*(1-gr),neigen:-.12*sin(PI*gl)-.10*gl*(1-gr),drehen:-.32*gl*(1-gr)});const s=x+.12;m.fuss('r',V(s+.12*(1-gl),0,-.10),{});m.fuss('l',V(x-.16,0,.02),{});m.updateMatrixWorld(true)}
    const bringt=()=>{const Z=V(-.24,1.14,-.44),A=m._p(-.12,1.12,.42),P=mix(A,Z,s1(t,U-.35,U));strecken(m,'r',P,{st:.97,f:.55,je:{dau:.5},fl:m._r_(.1,-.2,1).normalize().multiplyScalar(-1),ell:m._r_(-.5,-.8,-.2)})};
    const vorL=()=>frei(m,'l',[.34,1.18-.10*ru,.12],[.7,.3,.4],[.2,-.9,.2],[.5,-.6,-.6],.12,{spreiz:.5});
    if(gr<=0){bringt();vorL()}else halten(l,m,t,{schief:.40*ru+.18*s1(t,Tf+.62,Tf+.80)+.14*s1(t,Tf+1.12,Tf+1.28),zitter:.8*ru,greif:gr,saeule:s1(t,Tf+.02,Tf+.32),vorher:()=>{m.updateMatrixWorld(true);bringt()},vorherL:vorL});
    // Umschlag: in Toms Hand, dann an Lisas Brust
    const inTom=()=>{leg(u,m.handpunkt('r',.12,.018),V(0,.12,-1),V(.12,1,0),[-.095,0,0])};
    if(nimm<=0)inTom();else if(nimm>=1)uB();else{inTom();const p=u.position.clone(),q=u.quaternion.clone();anBrust(l,u,{nurDing:true});u.position.lerpVectors(p,u.position.clone(),nimm);const z=u.quaternion.clone();u.quaternion.copy(q).slerp(z,nimm);u.updateMatrixWorld(true)}
    armMisch(l,'r',()=>frei(l,'r',[.12,1.16,.34],[.5,.55,.6],[.4,-.2,-1],[.9,-.7,-.1],.15),()=>{const p=u.position.clone(),q=u.quaternion.clone();anBrust(l,u);if(nimm<1){u.position.copy(p);u.quaternion.copy(q);u.updateMatrixWorld(true)}},nimm);
    trage(l,B.ta,B.g1,B.g2,t);muetzeLiegt(B.mu);
    blicke(l,t,[[0,()=>GE(m),.8],[U-.1,()=>u.position.clone(),.7,.2],[Ta,()=>l.k.ha_l.getWorldPosition(V()),.7,.25],[Tf+.35,()=>GE(m),.8,.25]]);mf(l,t,[[0,'entsetzt',1],[U,'verdutzt',1,.2],[Ta,'gespannt',1.1,.2],[Tf+.4,'schreck',.9,.2],[Tf+.9,'froh',1,.3]],{kopf:false,lidschlag:false});l.gl();
    blicke(m,t,[[0,()=>GE(l),.8],[Ta-.1,()=>l.k.ha_l.getWorldPosition(V()),.7,.2],[Tf+.05,V(-1.4,.1,-.4),.5,.15],[Tf+.5,()=>GE(l),.7,.3]]);mf(m,t,[[0,'verzweifelt',1.1],[Ta-.1,'verkniffen',1,.2],[Tf,'schreck',1.1,.1],[Tf+.40,'stemmt',1.1,.25]],{kopf:false,lidschlag:false});m.gl();
    B.gaeste(t,i=>({ziel:GE(t<Ta?m:l),miene:[[0,['verdutzt','grossauge','baff'][i%3]]]}));b.fokus(GE(l),{blende:.15});mess(b,m.zeichen,t,'shirt');mess(b,B.ta.zeichen,t+.01,'tasche')}};
// ---------- 13 Der Herr hat das Höchstgebot, beide nicken ihm wild zu
const s13=b=>{const B=buehne(b,{wer:'lisa tom herr muetze umschlag',gaeste:[0,1,2,3,4,5,6,7],saal:{licht:[.35,.8,-1],ziel:[0,1.2,0],weite:3}}),{l,m,h,O,u}=B,e=b.dauer,C=e*.44;
  return t=>{const x=t-C;if(x<0)kamBahn(b,t,[[0,[.60,1.36,-1.15],[1.02,1.34,.30],36],[C,[.66,1.36,-1.02],[1.02,1.38,.30],34]]);else kamBahn(b,t,[[C,[-.86,1.46,-3.35],[-.85,1.16,0],64],[e,[-.86,1.46,-3.25],[-.85,1.17,0],64]]);O.t.setze(t,[[0,'wirr']]);
    B.herr(t,s1(t,.05,.30),{ziel:V(-.2,1.6,-1.6),miene:[[0,'grossauge'],[.2,'jubel',1,.15]]});
    const n1=nick(t,C+.12,5,.20,.34),n2=nick(t,C+.18,5,.19,.34);steh(l,.02,-.15,PI-.12,t,{tief:.02,beugen:.06,kopf:[n1,0,0]});schwebe(l,'l',.68+.02*sin(t*5),{vor:.12,locker:.3});halten(l,m,t,{schief:.55,zitter:.6,kopf:[n2,0,0]});anBrust(l,u);trage(l,B.ta,B.g1,B.g2,t);muetzeLiegt(B.mu);
    const Z=()=>GE(h);l.schau(Z(),.85);m.schau(Z(),.8);mf(l,t,[[0,'gespannt'],[C,'strahlt',1.1,.1]],{kopf:false});mf(m,t,[[0,'stemmt'],[C+.05,'strahlt',1.05,.1]],{kopf:false});l.gl();m.gl();
    B.gaeste(t,i=>({ziel:x<0?GE(h):GE(l),miene:[[0,['grossauge','jubelw','froh'][i%3]]]}));b.fokus(x<0?GE(h):GE(l),{blende:.22});if(x>0)mess(b,m.zeichen,t,'shirt')}};
export const TB=[S('sack',5,null,0,luecke([4,'teurer'],[5,'Ihr'],.30),s6),S('lacht',5,null,0,null,s7),S('was',6,null,0,null,s8),S('kippt',7,null,0,luecke([6,'angestellt'],[7,'Dann'],.20),s9),S('sieht',7,null,0,null,s10),S('geld',8,null,0,null,s11),S('haelt',9,null,0,null,s12),S('hoch',10,null,0,luecke([9,'fest'],[10,'Nur'],.50),s13)];
