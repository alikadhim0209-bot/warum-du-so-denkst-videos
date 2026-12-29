// Szenen 0-6: Wohnzimmer, Fantasie, Hausflur mit Papp-Pony, Papas Nein, Grinsen, Hamster
import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,O,mf,S,steh,geh,haeng,Q,mess,nick,pulse,nach,hz,schnitt,wo,zimmer,sofaSitz,sesselSitz,knien,fantasie,ponySteht,PX,PZ,PYAW,KAM0,Pony,lebt,kaut,schuettelt} from './platz.js';
const {zopf}=L;
// Fridas Platz in Bild 0 und 25
export const F0=[-.27,2.10,.80];
// Beide Arme schwungvoll zum Balkon: w = 0 ausgeholt … 1 gestreckt
export const zeigArme=(f,w,t)=>{frei(f,'l',[lerp(.20,.50,w),lerp(.95,1.24,w)+.012*sin(t*9),lerp(.24,.02,w)],[lerp(.2,1,w),lerp(.8,.42,w),lerp(.8,-.1,w)],[0,lerp(0,.75,w),lerp(1,.6,w)],[.35,-1,-.3],.10,{spreiz:.5,dau:-.1});frei(f,'r',[lerp(.22,.28,w),lerp(.95,1.42,w)+.014*sin(t*9+1),lerp(.24,.04,w)],[lerp(-.1,.45,w),1,lerp(.6,-.05,w)],[lerp(0,-.2,w),.1,1],[.9,-.5,-.2],.10,{spreiz:.5,dau:-.1})};
const s0=S('Ein Pony',null,null,null,null,b=>{const R=zimmer(b,{vorn:false}),f=L.frida(b),p=L.papa(b),K=V(-.27,1.30,2.0),X=fantasie(b,K),h=hook(b,'Alles nach Plan',{bis:2.2,akzent:'Plan',oben:.105,breite:.86});const W1=[...b.worte(0),...b.worte(1),...b.worte(2).slice(0,3)],tb=b.zeit(1,'Balkon'),ts=b.zeit(2,'vierten');
  R.kiste.zeichen.position.x-=.014;
  return t=>{const w=s1(t,-.16,.10),w2=pulse(t,[tb+.08],.14,.24),w3=pulse(t,[ts+.05],.16,.26),hu=.045*sin(PI*clamp((t-tb+.04)/.24))+.03*sin(PI*clamp((t-ts)/.22));X.setze(t,1,0);const st=schuettelt(t-1.35,.55);ponySteht(X.p,t,t>1.35&&t<1.95?{gier:-.18+(st.gier||0),roll:st.roll||0,mae:st.mae||[0,0,0]}:{});
    wo(f,F0[0],F0[1],F0[2],Math.max(0,hu));f.stehen(t,{beugen:-.05+.05*w2,drehen:.16*w,kopf:[-.04,-.10,.05*sin(t*5)],tief:.012+.02*(1-w)});if(hu>0)for(const [n,q] of [['l',1],['r',-1]])f.fuss(n,f._p(q*.10,-.0,0),{spitze:Math.min(.45,hu*9)});f.updateMatrixWorld(true);zeigArme(f,w-.12*w2-.12*w3,t);zopf(f,.10+.22*w2+.2*w3+.08*nach(t,[.10],6,14),.10*sin(t*8));
    f.schauFolge(t,[[0,V(.35,1.42,4.2),.9],[tb+.5,V(.72,1.18,1.5),.7,.25],[ts+.35,V(.3,1.4,4.2),.8,.25]]);mf(f,t,[[0,'jubel',1.05],[tb-.05,'strahl',1.05,.12],[ts,'jubel',1,.12]]);f.reden(t,{worte:W1});
    const ru=s1(t,.10,.30);sofaSitz(p,t,-.14,{yaw:.30,beugen:.10-.12*pulse(t,[.36],.14,.3),kopf:[0,0,.03*ru]});for(const [n,q] of [['l',1],['r',-1]])flach(p,n,p._p(q*.17,.60,.40),{finger:p._r_(-q*.25,-.15,1),flaeche:V(0,-1,0),ellbogen:p._r_(q*.9,-.3,-.4)},.16);
    p.schauFolge(t,[[0,V(.0,.3,2.4),.7],[.10,V(-.30,1.12,2.12),.95,.18],[ts+.2,V(PX,.8,PZ),.8,.2]]);mf(p,t,[[0,'klein',.5],[.16,'schreck',1,.10],[1.15,'horror',.9,.2],[ts+.3,'kiefer',1.05,.15]]);
    const z=s1(t,0,b.dauer+.3);b.kamera([KAM0[0][0],lerp(1.60,1.58,z),lerp(4.86,4.70,z)],[KAM0[1][0],lerp(KAM0[1][1],KAM0[1][1]+.02,z),1.3],42,{t,wackeln:.003});b.cam.updateMatrixWorld(true);b.fokus(f,{blende:.55});h(t);mess(b,R.kiste.zeichen,t,'Kiste')}});
// Frida hat alles geplant
const s1_=S('Plan ausrollen',2,'Frida',null,null,b=>{const R=zimmer(b,{zk:false}),f=L.frida(b),p=L.papa(b),X=fantasie(b,V(-.12,1.02,1.60),{linie:false}),pl=D.plan(b),Tg=b.zeit(2,'geplant')+.02;pl.position.set(-.12,0,2.42);
  D.staub(b,i=>{const P=X.p.position,a=zufall(i,31)*6.28,r=.15+.42*zufall(i,32);return[P.x+cos(a)*r*1.2,.55+sin(a)*r*.75,P.z+.15+.2*zufall(i,33)]},Tg+.02,{n:520,weit:.62});
  return t=>{const u=kf(t,[[0,.10],[.16,.16],[.78,.94],[1.0,1]]),we=s1(t,Tg,Tg+.20);pl.roll(u);X.setze(t,1,s1(t,Tg-.02,Tg+.16));X.p.visible=t<Tg+.06;ponySteht(X.p,t);X.p.scale.setScalar(1+.05*pulse(t,[Tg+.03],.10,.1));
    const vo=1-s1(t,.24,.62),ta=s1(t,Tg-.10,Tg+.14);wo(f,-.12,1.62,0);knien(f,t,{sitz:.80-.45*vo,op:{beugen:.10+.62*vo-.10*ta,kopf:[-.18*vo,0,.05*sin(t*4)]}});
    for(const [n,q] of [['l',1],['r',-1]])armMisch(f,n,()=>{const r=pl.rolle,z=2.42+Math.min(r.z,-.54);flach(f,n,V(-.12+q*.15,.03+Math.max(.03,r.r*2),z),{finger:V(-q*.1,-.35,1).normalize(),flaeche:V(0,-1,.15).normalize(),ellbogen:f._r_(q,.2,-.3)},.14,{spreiz:.3})},()=>frei(f,n,[.36,1.02-.27,.24],[.7,.55,.3],[-.2,1,.35],[.8,-.8,-.2],.10,{spreiz:.45,dau:-.1}),s1(t,.42,.80)*.62+.38*ta);
    zopf(f,.25*vo,.05*sin(t*6));f.schauFolge(t,[[0,V(-.1,0,2.7),.7],[.95,V(.05,1.7,4.3),.8,.25]]);mf(f,t,[[0,'strahl',.9],[Tg,'jubel',1,.12]]);
    sofaSitz(p,t,-.14,{beugen:.16});for(const [n,q] of [['l',1],['r',-1]])flach(p,n,p._p(q*.17,.60,.40),{finger:p._r_(-q*.25,-.15,1),flaeche:V(0,-1,0),ellbogen:p._r_(q*.9,-.3,-.4)},.16);p.schauFolge(t,[[0,V(-.1,.0,2.5),.7],[Tg+.05,V(0,.8,-.8),.8,.15]]);mf(p,t,[[0,'verdutzt',1],[Tg,'schreck',.8,.12]]);
    const z=s1(t,0,b.dauer);b.kamera([lerp(-.10,-.16,z),lerp(1.98,1.92,z),lerp(4.74,4.62,z)],[-.10,lerp(.50,.56,z),1.95],45,{t,wackeln:.003});b.fokus(V(-.1,.35,2.1),{blende:.6})}});
// Sogar der Aufzug ist ausgemessen
const s2=S('Papp-Pony im Aufzug',3,'Aufzug',null,null,b=>{const R=O.flur(b,{matte:false}),f=L.frida(b),pa=D.pappPony(b),mb=D.massband(b);R.lift(1);R.pfeil(1);const Td=b.zeit(3,'ausgemessen')+.30;
  return t=>{const s=s1(t,-.30,.62),x=lerp(O.AX-.55,O.AX+.44,s),wa=nach(t,[.60],7,20);pa.position.set(x,0,O.AZ-.02);pa.rotation.set(0,-PI/2,-.0+.035*wa,'YXZ');
    const da=s1(t,Td-.18,Td);wo(f,.86,.30,-.62);f.stehen(t,{beugen:.04,neigen:-.03,kopf:[0,0,.06*da]});haeng(f,'l');haeng(f,'r');const A=V(O.AX-.050,1.22,O.AZ-O.AB+.03),B=V(O.AX-.050,1.22,O.AZ+O.AB+.004),au=s1(t,-.35,.32);mb.position.copy(A).add(V(0,0,-.045));mb.rotation.set(0,PI/2,0);mb.ziehe(A,mix(A,B,au),V(0,1,0),.010);
    umfass(f,'l',mb.position.clone(),{achse:V(0,0,1),flaeche:V(1,-.35,0).normalize(),ellbogen:f._r_(.8,-.9,-.2)},{r:.030,f:.62,dau:.45});
    armMisch(f,'r',()=>haeng(f,'r'),()=>frei(f,'r',[.26,.96,.30],[-.45,.1,.9],[-1,0,-.3],[.6,-.9,-.3],.95,{dau:-.55}),da);
    f.schauFolge(t,[[0,V(1.4,.8,1.4),.7],[Td-.22,V(-2,1.4,1.0),.95,.2]]);mf(f,t,[[0,'stolz',.8],[Td-.16,'zwinker',1.05,.14]]);zopf(f,.06*wa+.05,.08*sin(t*5));
    kamBahn(b,t,[[0,[-2.62,1.25,1.05],[1.2,.80,1.03],52],[b.dauer+.2,[-2.45,1.23,1.05],[1.2,.82,1.03],51.5]])}});
// Papa lacht. Nein! Auf keinen Fall!
const s3=S('Papa lacht',4,null,null,null,b=>{const R=zimmer(b,{zk:false}),f=L.frida(b),p=L.papa(b),pl=D.plan(b);pl.position.set(-.12,0,2.30);const Tn=b.zeit(5,'Nein'),Tk=b.zeit(6,'keinen'),W_=[...b.worte(5),...b.worte(6).slice(0,3)],E=W_[W_.length-1].ende,TC=E+.10,H=[.30,.58,.84].filter(x=>x<Tn-.1);
  return t=>{const A=t<TC,la=1-s1(t,Tn-.18,Tn-.02),kr=s1(t,Tn-.10,Tn+.08),kr2=pulse(t,[Tk+.05],.12,.20),zu=pulse(t,H,.10,.09);
    sofaSitz(p,t,-.14,{beugen:lerp(.10-.03*kr,-.16+.10*zu,la)+.05*kr2,kopf:[lerp(.02,-.20+.12*zu,la),0,.10*la*sin(t*7)],atem:la*sin(t*22)*1.6});p.position.y=.010*la*abs(sin(t*15));p.updateMatrixWorld(true);
    // Pantoffeln hüpfen
    for(const [n,q] of [['l',1],['r',-1]]){const h=la*.055*Math.max(0,sin(t*15+(q>0?0:PI)));p.fuss(n,p._p(.13*q,h,.44),{spitze:-h*3})}
    for(const [n,q] of [['l',1],['r',-1]])armMisch(p,n,()=>n==='r'?flach(p,n,p._p(-.16,.615+.24*(1-zu),.34),{finger:p._r_(.25,-.15,1),flaeche:V(0,-1,0),ellbogen:p._r_(-1,.0,-.4)},.14,{spreiz:.25}):flach(p,n,p._p(.03,1.02+.006*sin(t*22),.185),{finger:p._r_(-1,.1,.05),flaeche:p._r_(0,.05,-1),ellbogen:p._r_(1,-.5,.1)},.16,{spreiz:.2}),
      // Schiedsrichterkreuz: Unterarme vor der Brust gekreuzt, Fäuste nach außen oben
      ()=>frei(p,n,[-.135-.03*kr2,1.00+.05*kr2,n==='l'?.42:.355],[-.42,1,.0],[0,.12,n==='l'?1:1],[1,-.75,.05],.92,{dau:.6}),kr);
    p.schauFolge(t,[[0,V(-.4,1.75,1.7),.5],[Tn-.14,V(-1.6,1.12,1.95),.9,.12],[E+.1,V(-.4,0,2.4),.7,.2]]);mf(p,t,[[0,'lacht',1.15],[Tn-.12,'streng',1.1,.10]]);p.reden(t,{worte:W_});
    f.visible=!A;wo(f,-.62,1.60,.5);f.stehen(t,{});
    pl.visible=true;const ro=1-s1(t,TC+.02,TC+.62),ki=s1(t,TC+.62,TC+.80);pl.roll(Math.max(.0,ro));pl.rotation.y=0;
    // aufgerollt: Rolle kullert weiter und stößt an den Pantoffel
    const sch=kf(t,[[TC+.55,0],[TC+.95,.0]]);
    if(A){kamBahn(b,t,[[0,[-1.50,1.18,1.92],[.70,.80,1.81],49],[Tn-.1,[-1.44,1.18,1.92],[.70,.81,1.81],49],[Tn+.06,[-1.30,1.16,1.92],[.70,.83,1.81],49],[TC,[-1.27,1.16,1.92],[.70,.83,1.81],49]]);mess(b,R.kissen.zeichen,t,'Kissen')}else{kamBahn(b,t,[[TC,[-.62,.62,3.62],[-.02,.30,2.10],43],[b.dauer,[-.56,.56,3.46],[0,.28,2.0],43]]);b.fokus(V(-.1,.1,2.2))}}});
export default [s0,s1_,s2,s3];
