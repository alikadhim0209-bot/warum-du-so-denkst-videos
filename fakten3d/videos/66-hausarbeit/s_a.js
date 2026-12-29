// Szenen 0-7: Streit um die Zettel, Emmi wird Richterin
import {T,V,W,kf,lerp,clamp,stufe,umfass,flach,frei,kuppe,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,hook,L,D,K,BG,SO,mf,S,JP,LP,EP,TY,Z7,Z6,KA0,KA,EI,BR,VA,UH,vk,Q,steh,haeng,auge,mess,hopp,tisch,tasseHalten,aufTisch,zettelHoch} from './platz.js';
const ltasse=b=>W.tasse(b,{farbe:'#7a5bb0',rot:-.4});
// Jonas beugt sich über den Tisch. u = Beugung 0..1
export const jBeug=(m,t,u,dx=0)=>{steh(m,JP[0]+dx,JP[1]+.04*u,.16,t,{beugen:.97*u,tief:.045*u+.008,drehen:-.08*u,neigen:-.04*u,kopf:[-.30*u,0,0]})};
// Schlag: Hand mit Zettel. x = Zeit bis Schlag (negativ = davor)
export const schlagBahn=(t,ts,P0,P1)=>{const u=clamp((t-(ts-.30))/.30),q=u*u*(1.6-.6*u);return P0.clone().lerp(P1,q).add(V(0,.05*sin(PI*q),0))};
// Zettel unter der Hand führen: hintere Kante hoch, die Schrift zeigt zur Kamera. a = Neigung (0 flach, PI/2 senkrecht), dx = Lage zur Hand
export const schlagLage=a=>({finger:V(0,-sin(a),cos(a)),flaeche:V(0,-cos(a),-sin(a))});
export const schlagZettel=(z,P,a,{dx=.03,ry=.05,k=1,t=0,fl=0,ab=.125}={})=>z.setze({pos:P.clone().add(V(dx*k,-.014,(ab+.040*Math.min(1,a))*k).applyQuaternion(Q(a,0,0))),quat:Q(a,ry,0),roll:0,flatter:.35*fl,t});
const s0=S('Siebzig Prozent! Jonas knallt den Zettel hin',0,null,(b,F)=>{const kue=K.kueche(b),h=tisch(b,F),j=L.jonas(b),l=L.lea(b),tl=ltasse(b),H=hook(b,'Das geht nicht auf!',{oben:.062,bis:1.9,breite:.84,akzent:'nicht'});const T1=b.zeit(0,'siebzig')+.02,T2=b.zeit(1,'knallt')+.08;
  const HA=V(-.17,TY+.012,-.21);
  return t=>{const auf=s1(t,.55,1.0)*(1-s1(t,1.75,2.05)),rich=s1(t,2.9,3.8);jBeug(j,t,1-.12*auf-.45*rich);
    // rechte Hand stützt sich ab
    armMisch(j,'r',()=>aufTisch(j,'r',V(-.53,TY,-.36),[-.15,0,1]),()=>haeng(j,'r'),s1(t,2.95,3.55));
    const oben=V(-.11,1.18,-.02),hoch=V(-.21,1.06,-.17);let P;if(t<T1+.12)P=schlagBahn(t,T1,oben,HA);else if(t<T2-.30)P=mix(HA,hoch,s1(t,T1+.16,T1+.55));else if(t<T2+.14)P=schlagBahn(t,T2,hoch,HA);else P=mix(HA,V(-.17,1.02,-.20),s1(t,T2+.7,T2+1.3));
    const fl=clamp((P.y-TY-.012)/.25),k=s1(t,T1+.2,T1+.5)*(1-s1(t,T2-.34,T2-.1));const an=.95*fl,la=schlagLage(an);flach(j,'l',P,{finger:t<T1?la.finger.add(V(.12,0,0)).normalize():V(.12,.55*fl*(1-k)+.2*k,1).normalize(),flaeche:t<T1?la.flaeche:V(0,-1,.55*fl*(1-k)).normalize(),ellbogen:j._r_(.85,.10,-.5)},lerp(.06,.55,k),{spreiz:.16*(1-k),dau:.1+.3*k});
    // Zettel klebt bis zum Schlag unter der Hand
    if(t<T1)schlagZettel(h.z70,P,an,{t,fl});else h.z70.setze({pos:Z7,rot:[0,.05,0],roll:.10+.5*exp(-(t-T1)*9)*abs(sin((t-T1)*20))});
    h.eiSetz(t-T1,t-T2);h.klirr(t<T2?t-T1:t-T2,t<T2?1:.7);
    // Lea: Tasse vor dem Mund, eine Braue hoch
    steh(l,LP[0],LP[1],-.30,t,{beugen:.06,drehen:.10,neigen:.03+.03*exp(-Math.max(0,t-T1)*4)*(t>T1?1:0)});haeng(l,'r');const zu=s1(t,2.4,3.3);tasseHalten(l,'l',tl,mix(V(.52,1.20,-.45),V(.53,1.13,-.42),zu).add(V(0,.012*exp(-Math.max(0,t-T1)*8)*(t>T1?sin((t-T1)*40):0),0)));
    j.schauFolge(t,[[0,V(.05,1.35,1.5),.95],[1.35,auge(l),.8,.3],[2.0,V(.0,1.2,1.4),.9,.2],[2.75,auge(l),.85,.3]]);l.schauFolge(t,[[0,auge(j),.7],[.32,V(-.05,.78,.05),.7,.2],[1.2,auge(j),.75,.3],[2.35,V(-.05,.78,.05),.7,.2],[3.1,auge(j),.8,.35]]);
    mf(j,t,[[0,'ruf66',.95],[1.05,'stolz66',.9,.25],[1.95,'ruf66',.6,.2],[2.5,'stolz66',1,.3]]);mf(l,t,[[0,'braue66',.8],[.3,'verdutzt66',.7,.15],[1.1,'braue66',1,.35]]);
    const r=.010*exp(-Math.max(0,t-T1)*9)*(t>T1?sin((t-T1)*55):0)+.007*exp(-Math.max(0,t-T2)*9)*(t>T2?sin((t-T2)*55):0);
    kamBahn(b,t,[[0,[.02,1.43,1.50],[.0,.845,-.35],55],[1.2,[.02,1.43,1.49],[.0,.835,-.35],55],[3.9,[-.03,1.43,1.36],[-.02,.81,-.35],54]].map(k=>[k[0],[k[1][0],k[1][1]+r,k[1][2]],k[2],k[3]]));H(t);mess(b,h.karton.z,t,'Karton')}});
const s1_=S('So viel mache ich',3.86,2,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true}),j=L.jonas(b),l=L.lea(b),tl=ltasse(b);const W2=b.worte(2),ich=b.zeit(2,'ich');h.eiSetz(9);
  return t=>{steh(j,JP[0],JP[1],.16,t,{beugen:lerp(.25,-.06,s1(t,0,.45)),drehen:.05*sin(t*2)});const u=s1(t,.05,.55),tip=.018*sin(Math.max(0,t-ich)*22)*exp(-Math.max(0,t-ich)*3.5)*(t>ich?1:0);
    // Daumen auf die eigene Brust
    if(1){haeng(j,'r');const B=haut(j,0,6.0,0);frei(j,'r',[.30,1.02,.10],[-.4,-.5,.6],[-.4,.3,-.6],[1,-.1,-.6],.55,{dau:.5})}
    armMisch(j,'l',()=>frei(j,'l',[.30,1.10,.42],[-.2,.1,1],[0,-1,0],[.8,-.4,-.3],.5),()=>frei(j,'l',[.10,1.37,.27+tip],[-.86,.18,-.35],[-.35,.05,-1],[1,-.55,.0],.92,{dau:-.10}),u);
    // Lea stellt die Tasse ab und zieht den eigenen Zettel unter dem Teller hervor
    const ab=s1(t,.1,.6),re=s1(t,.62,1.0),zi=s1(t,1.02,1.55);steh(l,LP[0],LP[1],-.26,t,{beugen:.06+.56*ab*(1-.75*zi),tief:.01+.02*ab,drehen:.12*re,kopf:[-.1*ab,0,0]});tasseHalten(l,'l',tl,mix(V(.53,1.13,-.42),V(.70,TY+.002,-.26),ab));
    const hz=mix(V(.42,TY+.012,-.06),V(.32,1.17,-.32),zi);armMisch(l,'r',()=>frei(l,'r',[.18,1.0,.30],[.1,0,1],[0,-1,0],[.8,-.3,-.4],.35),()=>kneif(l,'r',hz,{finger:l._r_(.15,-.25*(1-zi)+.3*zi,1).normalize(),flaeche:l._r_(.4,-1+zi*.9,.2).normalize(),ellbogen:l._r_(-.9,-.2,-.3)},{dau:.3}),re);
    const q=Q(-PI+PI/2*zi*.9,-.07-.18*zi,.10*zi);h.z60.setze({pos:hz.clone().add(V(.132,0,0).applyQuaternion(q)).add(V(0,-.004*(1-zi),0)),quat:q,roll:0,flatter:.5*zi*(1-zi)*4,t});h.teller.position.set(.52,TY+.012*re*(1-s1(t,1.35,1.6)),.10);h.teller.rotation.z=-.05*re*(1-s1(t,1.35,1.6));
    j.schauFolge(t,[[0,auge(l),.6],[.35,V(.3,1.7,1.6),.6,.35],[1.25,auge(l),.7,.3]]);l.schauFolge(t,[[0,auge(j),.8],[.55,V(.55,.8,.1),.8,.3],[1.45,auge(j),.85,.3]]);j.k.kopf.rotateX(-.10);
    mf(j,t,[[0,'stolz66',1],[1.5,'verdutzt66',.5,.3]]);mf(l,t,[[0,'braue66',1],[1.3,'grins66',.9,.3]]);j.reden(t,{worte:W2.slice(0,6)});
    kamBahn(b,t,[[0,[.02,1.46,1.34],[.02,1.10,-.6],52],[2.0,[.10,1.45,1.26],[.07,1.10,-.6],52]])}});
const s2=S('Lea knallt ihren daneben',5.74,2,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true}),j=L.jonas(b),l=L.lea(b),tl=ltasse(b);tl.position.set(.70,TY+.002,-.26);const T1=b.zeit(2,'knallt')+.14;const HA=V(.29,TY+.012,-.19);
  return t=>{const u=s1(t,-.1,T1-.05);steh(l,LP[0]-.03,LP[1]+.03,-.26,t,{beugen:lerp(.16,.93,u),tief:.02+.02*u,drehen:-.10*u,kopf:[-.60*u,0,0]});aufTisch(l,'l',V(.52,TY,-.36),[.1,0,1]);
    const P=schlagBahn(t,T1,V(.30,1.12,-.18),HA),fl=clamp((P.y-TY-.012)/.25),an=1.0*fl,la=schlagLage(an);flach(l,'r',P,{finger:la.finger.add(V(-.22*(1-fl),0,0)).normalize(),flaeche:la.flaeche,ellbogen:l._r_(-.85,.10,-.5)},.06,{spreiz:.16});
    if(t<T1)schlagZettel(h.z60,P,an,{dx:-.03,ry:-.07,ab:.115,t,fl});else h.z60.setze({pos:Z6,rot:[0,-.07,0],roll:.08+.4*exp(-(t-T1)*9)*abs(sin((t-T1)*20))});
    h.z70.setze({pos:V(...Z7).add(V(0,hopp(t-T1,.012),0)),rot:[0,.05,0],roll:.10+.9*exp(-Math.max(0,t-T1)*7)*(t>T1?abs(sin((t-T1)*17)):0)});h.eiSetz(9,t-T1);h.klirr(t-T1,1);tl.position.y=TY+.002+hopp(t-T1,.010);
    const sch=t>T1?exp(-(t-T1)*2.2)*s1(t,T1,T1+.10):0;steh(j,JP[0]-.02,JP[1],.20,t,{beugen:.02-.16*sch,neigen:.05*sch,tief:.01+.02*sch});frei(j,'r',[.26,1.02,.16],[-.3,-.6,.6],[-.5,.2,-.6],[1,-.1,-.6],.5);frei(j,'l',[.24+.03*sch,1.16+.08*sch,.30],[-.5,.6,.3],[-.2,.0,1],[.8,-.6,-.2],.35-.2*sch,{spreiz:.3*sch});
    j.schauFolge(t,[[0,auge(l),.8],[T1+.02,V(.23,.8,.05),.8,.18],[T1+.75,auge(l),.8,.3]]);l.schauFolge(t,[[0,V(.1,1.2,1.2),.8],[T1+.25,auge(j),.95,.25]]);
    mf(j,t,[[0,'stolz66',.7],[T1,'staunt66',1,.10],[T1+.8,'verdutzt66',.9,.3]]);mf(l,t,[[0,'trotz66',.6],[T1+.2,'grins66',1,.25]]);
    const r=.010*(t>T1?exp(-(t-T1)*9)*sin((t-T1)*55):0);kamBahn(b,t,[[0,[-.10,.855+r,1.30],[.09,1.03,-.5],54],[1.7,[-.04,.86+r,1.22],[.09,1.03,-.5],53]])}},'lea');
const s3=S('Sechzig Prozent',7.33,3,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true}),j=L.jonas(b),l=L.lea(b),tl=ltasse(b);tl.position.set(.70,TY+.002,-.26);const HA=V(.29,TY+.012,-.19);
  return t=>{const u=s1(t,.02,.42);steh(l,LP[0]-.03,LP[1]+.03,-.26,t,{beugen:.92-.34*u,tief:.05-.03*u,drehen:-.10,kopf:[-.44+.2*u,0,0]});aufTisch(l,'l',V(.52,TY,-.36),[.1,0,1]);const P=mix(HA,V(.36,1.04,-.24),u);flach(l,'r',P,{finger:V(-.22,.5*u,1).normalize(),flaeche:V(-.3*u,-1,.4*u).normalize(),ellbogen:l._r_(-.85,.10,-.5)},.06+.12*u,{spreiz:.16+.12*u});
    h.z60.setze({pos:Z6,rot:[0,-.07,0],roll:.08+.30*exp(-t*5)*abs(sin(t*14))});h.klirr(-1);
    steh(j,JP[0],JP[1],.16,t,{beugen:.74+.08*s1(t,.3,.9),tief:.03,kopf:[-.36,0,0]});aufTisch(j,'r',V(-.55,TY,-.34),[-.1,0,1]);aufTisch(j,'l',V(-.23,TY,-.33),[.05,0,1]);
    j.schauFolge(t,[[0,V(.2,.78,.06),.75],[.85,auge(l),.8,.25]]);l.schauFolge(t,[[0,V(.05,1.3,1.4),.9],[.45,auge(j),.8,.3]]);mf(j,t,[[0,'staunt66',.9],[.8,'verdutzt66',1,.3]]);mf(l,t,[[0,'grins66',1]]);
    kamBahn(b,t,[[0,[.05,1.62,1.52],[.05,.80,-.32],55],[1.2,[.06,1.60,1.42],[.05,.80,-.32],54.5]]);mess(b,h.karton.z,t,'Karton')}},undefined,undefined);
// Emmi mit beiden Zetteln in den Händen
const s4=S('Zusammen mehr als der ganze Haushalt',8.50,4,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true}),j=L.jonas(b),l=L.lea(b),e=L.emmi(b,{zeichen:false}),tl=ltasse(b);tl.position.set(.70,TY+.002,-.26);h.klirr(-1);const tm=b.zeit(4,'mehr'),tl_=b.zeit(5,'lügt'),nw=b.zeit(6,'nur');
  return t=>{const auf=s1(t,.05,.55),zeig=s1(t,tl_-.02,tl_+.24),duck=s1(t,tl_-.05,tl_+.2)*(1-s1(t,nw+.35,nw+.7)),leg=s1(t,nw+.05,nw+.62);
    const hh=-.62*(1-auf)-.09*duck;steh(e,EP[0],EP[1],0,t,{tief:-hh,beugen:.02+.40*leg+.5*(1-auf),kopf:[-.25*leg,0,0]});
    for(const [n,s,z,Z] of [['l',1,h.z60,Z6],['r',-1,h.z70,Z7]]){const rx=.05*s1(t,tm-.1,tm+.15)*(1-s1(t,tm+.7,tm+1.0));const P0=V(e.position.x+s*(.275-rx),1.255+hh*.9+.02*sin(t*2.2+s),-.52);if(leg<=0)zettelHoch(e,n,z,P0,{neig:-s*.10,dreh:-s*.10,t,dx:0});else{const q0=Q(PI/2-.10,-s*.10,-s*.10),q1=Q(0,s<0?.05:-.07,0),q=q0.clone().slerp(q1,leg),Pz1=V(Z[0]+(s>0?.02:-.02),TY+.004,Z[2]-D.ZL/2+.018),mi0=V(0,0,-(D.ZL/2-.018)).applyQuaternion(q0);
        // beim Ablegen wandert der Griff an die hintere Kante
        const c0=P0.clone().add(mi0),c1=V(...Z),c=mix(c0,c1,leg).add(V(0,.05*sin(PI*leg),0)),gr=mix(c0.clone().sub(c0).add(P0),Pz1,leg).add(V(0,.05*sin(PI*leg),0));z.setze({pos:c,quat:q,seite:.2*(1-leg),roll:.1*leg});kneif(e,n,gr,{finger:e._r_(-s*lerp(.45,.05,leg),lerp(.80,-.35,leg),lerp(-.25,1,leg)).normalize(),flaeche:e._r_(-s*.25,-.9*leg,1-leg).normalize(),ellbogen:e._r_(s*.8,-.6,-.2)},{dau:.3})}}
    // Eltern
    const em=V(0,1.3,-.6);steh(j,JP[0]-.13,JP[1]-.06,.34,t,{beugen:.04+.06*zeig,drehen:.35*zeig,neigen:-.03*zeig});steh(l,LP[0]+.09,LP[1]-.06,-.38,t,{beugen:.04+.06*zeig,drehen:-.35*zeig,neigen:.02*zeig});
    for(const [m,n,s] of [[j,'r',1],[l,'l',1]])haeng(m,n);
    const wj=.012*sin(t*11)*zeig,A=(m,n,Z,ruhe)=>armMisch(m,n,()=>haeng(m,n,{vor:-.05}),()=>kuppe(m,n,Z,{finger:Z.clone().sub(m.k['oa_'+n].getWorldPosition(V())).normalize(),flaeche:V(0,-1,.25),ellbogen:V(0,-1,.35)}),zeig);
    A(j,'l',V(.10+wj,1.60,-.50),[.18,1.12,.27]);A(l,'r',V(.03-wj,1.49,-.46),[.15,1.02,.24]);
    j.schauFolge(t,[[0,V(.1,1.0,-.4),.6],[.45,auge(e),.75,.3],[tm+.25,V(0,1.2,.6),.5,.3],[tl_-.02,auge(l),.9,.2]]);l.schauFolge(t,[[0,V(0,1.0,-.4),.6],[.55,auge(e),.75,.3],[tm+.5,V(0,1.2,.6),.5,.3],[tl_+.02,auge(j),.9,.2]]);
    e.schauFolge(t,[[0,V(0,1.25,1.5),.6],[.7,V(-.3,1.35,-.45),.8,.25],[1.35,V(.3,1.35,-.45),.8,.25],[2.05,V(0,1.35,1.5),.8,.3],[tl_+.10,auge(j),.75,.25],[tl_+.62,auge(l),.75,.25],[nw+.2,V(.05,.8,.05),.7,.3]]);
    mf(e,t,[[0,'froh66',.8],[1.9,'verdutzt66',1,.3],[tl_+.05,'staunt66',.8,.2],[nw+.2,'schalk66',.9,.3]]);mf(j,t,[[0,'verdutzt66',.8],[tm+.3,'staunt66',.7,.3],[tl_-.1,'trotz66',1,.15]]);mf(l,t,[[0,'grins66',.8],[tm+.3,'braue66',1,.3],[tl_-.1,'trotz66',1,.15]]);
    kamBahn(b,t,[[0,[.03,1.44,1.62],[.05,1.05,-.6],50],[2.2,[.03,1.44,1.36],[.05,1.05,-.6],50],[tl_,[.04,1.46,1.44],[.05,1.08,-.6],50],[5.1,[.04,1.48,1.36],[.05,1.00,-.6],50]])}});
const HUT=[0,.040,-.004];
export const hutAuf=(b,e,runter=0,kipp=0)=>{const m=D.muetze(b,{eltern:e.kopf});m.position.set(HUT[0],HUT[1]-runter,HUT[2]);m.rotation.set(kipp,0,0);return m};
const s5=S('Emmi setzt die Kochmütze auf',13.52,7,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true,brett:true}),e=L.emmi(b),m=D.muetze(b);h.klirr(-1);const tk=b.zeit(7,'kochmütze'),ta=b.zeit(7,'auf');
  return t=>{const sen=s1(t,.62,tk+.22),rut=s1(t,ta-.12,ta+.10),sch=s1(t,ta+.22,ta+.42);steh(e,-.06,-.72,.04,t,{beugen:-.02,kopf:[.05*rut-.10*sch,0,0]});e.schau(V(-.1,1.2,1),.6);e.updateMatrixWorld(true);
    const kq=e.k.kopf.getWorldQuaternion(new T.Quaternion()),kp=y=>e.kopf.localToWorld(V(HUT[0],HUT[1]+y,HUT[2]));const y=lerp(.17,.012,sen)-.034*rut+.026*sch;const vorn=V(-.06,1.36,-.40),P=mix(vorn,kp(y),s1(t,.25,.75)),q=Q(.5*(1-s1(t,.2,.8)),0,0).slerp(kq,s1(t,.2,.8)).multiply(Q(.05-.10*sch,0,.05*sin(t*9)*rut*(1-sch)));m.position.copy(P);m.quaternion.copy(q);m.scale.set(1,1+.10*exp(-Math.max(0,t-ta)*7)*(t>ta?sin((t-ta)*26):0),1);
    const weg=s1(t,ta-.30,ta+.05);for(const [n,s] of [['l',1],['r',-1]]){const G=P.clone().add(V(s*.112,.026,.012).applyQuaternion(q));const halt=()=>kneif(e,n,G,{finger:e._r_(-s*.25,.95,.05).normalize(),flaeche:e._r_(-s,.0,.12),ellbogen:e._r_(s*.8,-.8,.2)},{dau:.3});if(n==='l')armMisch(e,n,halt,()=>frei(e,n,[.19,.86,.14],[-.4,-.5,.6],[-.4,.3,-.6],[1,-.1,-.7],.5),weg);else armMisch(e,n,halt,()=>{const Z=kp(-.004+.022*sch).add(V(-.075,-.004,.098));kuppe(e,n,Z,{finger:e._r_(.45,.88,-.10).normalize(),flaeche:e._r_(.45,.0,-.9),ellbogen:e._r_(-1,-.55,.1)})},s1(t,ta-.25,ta+.20))}
    mf(e,t,[[0,'schalk66',.9],[ta-.05,'staunt66',.6,.12],[ta+.35,'ernst66',1,.25]]);
    kamBahn(b,t,[[0,[-.16,1.06,.42],[-.06,1.205,-.72],51],[2.1,[-.14,1.05,.38],[-.06,1.225,-.72],50]]);mess(b,zeichenVon(e),t,'Latz')}});
const zeichenVon=m=>{let r;m.traverse(o=>{if(o.userData?.marke?.enden)r=o});return r};export {zeichenVon};
const s6=S('Ruhe im Gericht',15.64,8,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true,brett:true,uhr:true}),e=L.emmi(b);hutAuf(b,e,.004);const lo=D.loeffel(b);h.klirr(-1);const w=[...b.worte(8),...b.worte(9)],t1=b.zeit(8,'ruhe')+.06,t2=b.zeit(8,'gericht')+.03,tu=b.zeit(9,'eieruhr'),tk=b.zeit(9,'klingelt'),tf=b.zeit(9,'urteil');
  return t=>{const hau=x=>{const u=clamp((x+.19)/.19);return x<0?u*u:1-s1(x,.05,.20)};const n=t<(t1+t2)/2+.04?hau(t-t1):hau(t-t2),lg=s1(t,t2+.32,t2+.62),nim=s1(t,t2+.35,tu+.05),dr=s1(t,tk-.12,tk+.42),ab=s1(t,tf-.32,tf+.05);
    steh(e,EP[0],EP[1],0,t,{beugen:.10+.16*n*(1-lg)+.18*ab,tief:.01,drehen:.06*n});
    // Löffel in der rechten Hand: Kopf trifft das Brett
    const K0=V(BR[0]+.02,TY+.022+.018,BR[2]+.02),hoch=V(-.24,1.36,-.42);const kopf=mix(hoch,K0,n),gr=mix(V(-.27,1.13,-.46),V(-.17,TY+.10,-.50),n);
    if(lg<1){const G=mix(gr,V(-.24,TY+.05,-.40),lg),Kp=mix(kopf,V(-.05,TY+.035,-.29),lg),ri=Kp.clone().sub(G).normalize();lo.quaternion.setFromUnitVectors(V(0,1,0),ri);lo.position.copy(Kp).addScaledVector(ri,-.248);umfass(e,'r',lo.position.clone().addScaledVector(ri,.02),{achse:ri,flaeche:e._r_(.35,-.2,.8),ellbogen:e._r_(-.9,-.5,-.2)},{r:.009,f:.80,dau:.55})}else{lo.position.set(-.24,TY+.030,-.40);const ri=V(.19,-.004,.11).normalize();lo.quaternion.setFromUnitVectors(V(0,1,0),ri);lo.position.copy(V(-.05,TY+.031,-.29)).addScaledVector(ri,-.248)}
    // Uhr: linke Hand hält sie von hinten hoch, rechte dreht den Knopf, dann hinstellen
    const U0=V(.12,TY,-.36),U1=V(.15,1.035,-.42),U=ab>0?mix(U1,V(...UH),ab).add(V(0,.04*sin(PI*ab),0)):mix(U0,U1,nim);h.uhr.g.position.copy(U);h.uhr.g.rotation.set(-.10*nim*(1-ab),0,0);h.uhr.setze(dr);
    const greif=s1(t,t2+.05,t2+.38);armMisch(e,'l',()=>frei(e,'l',[.20,.86,.16],[-.4,-.5,.6],[-.4,.3,-.6],[1,-.1,-.7],.5),()=>{const c=U.clone().add(V(.086,.085,-.012));umfass(e,'l',c.add(V(-.02,0,0)),{achse:V(0,1,.1),flaeche:e._r_(-1,.0,.25),ellbogen:e._r_(.8,-.7,-.1)},{r:.026,f:.42,dau:.35})},greif*(1-s1(t,tf+.12,tf+.4)));
    if(lg>=1||lg>.5){const kn=h.uhr.kn.getWorldPosition(V()),a=-dr*2.2;armMisch(e,'r',()=>frei(e,'r',[.20,.88,.24],[.3,.1,.9],[.2,-.9,.2],[.9,-.5,-.4],.4),()=>kneif(e,'r',kn.clone().add(V(-.012,.0,.022)),{finger:e._r_(.75,.25+.3*sin(a),-.35).normalize(),flaeche:e._r_(.45,-.2,-.85).normalize(),ellbogen:e._r_(-.9,-.6,.35)},{dau:.35}),s1(t,tu-.02,tu+.24)*(1-s1(t,tk+.46,tk+.70)))}
    e.schauFolge(t,[[0,V(0,1.25,1.4),.7],[t2+.30,V(.1,.95,-.3),.6,.25],[tu+.2,V(.0,1.3,1.4),.6,.25],[tk-.1,V(.05,1.05,-.35),.6,.25],[tk+.5,V(-.6,1.6,.2),.7,.3],[tf-.1,V(.7,1.45,.2),.7,.3]]);mf(e,t,[[0,'streng66',1],[tu,'ernst66',.9,.3],[tk+.4,'streng66',1,.3]]);e.reden(t,{worte:w});
    h.eiSetz(9);for(const [x,k] of [[t-t1,.5],[t-t2,.6]])if(x>0)h.klirr(x,k);const x=t>t2?t-t2:t-t1,r=x>0?.006*exp(-x*10)*sin(x*55):0;
    kamBahn(b,t,[[0,[.02,1.38+r,.92],[-.02,1.17,-.60],50],[1.2,[.02,1.37+r,.86],[.0,1.20,-.60],50],[3.1,[.03,1.33+r,.72],[.02,1.18,-.55],49]])}});
const s7=S('Einen Monat das Klo putzen',18.75,10,(b,F)=>{K.kueche(b);const h=tisch(b,F,{z60:true,brett:true,uhr:true}),e=L.emmi(b),j=L.jonas(b),l=L.lea(b),tl=ltasse(b),kl=D.klobuerste(b);tl.position.set(.70,TY+.002,-.26);hutAuf(b,e,.004);const lo=D.loeffel(b);{const ri=V(.19,-.004,.11).normalize();lo.quaternion.setFromUnitVectors(V(0,1,0),ri);lo.position.copy(V(-.05,TY+.031,-.29)).addScaledVector(ri,-.248)}h.klirr(-1);h.eiSetz(9);const w=b.worte(10).slice(0,7),tm=b.zeit(10,'monat'),tk=b.zeit(10,'klo');
  return t=>{h.uhr.setze(D.uhrRest(t+F));const hol=s1(t,.55,tm+.05),st=s1(t,tk-.20,tk+.03);const zur=s1(t,tm+.05,tm+.45)*.4+s1(t,tk-.02,tk+.25)*.6;
    steh(e,.06,EP[1],.0,t,{beugen:.03+.14*st,drehen:.20*st});
    const P0=V(.24,.66,-.62),P1=V(.30,1.12,-.44),P2=V(VA[0],TY+.03+.15,VA[2]),gr=st>0?mix(P1,P2,st).add(V(0,.16*sin(PI*st),0)):mix(P0,P1,hol),kq=Q(.05,0,-.25*(1-st)-.10*st+.04*sin(t*16)*hol*(1-st));const fe=t>tk?.07*exp(-(t-tk)*5)*sin((t-tk)*34):0;kl.quaternion.copy(kq).multiply(Q(0,0,fe));kl.position.copy(gr).add(V(0,-.15,0).applyQuaternion(kq));if(t>tk+.03){kl.position.set(VA[0],TY+.03,VA[2])}
    const los=s1(t,tk+.10,tk+.4);armMisch(e,'l',()=>umfass(e,'l',t>tk?P2:gr,{achse:V(0,1,0).applyQuaternion(kq),flaeche:e._r_(-.55,0,.85),ellbogen:e._r_(.9,-.7,-.1)},{r:.010,f:.80,dau:.55}),()=>frei(e,'l',[.21,.90,.18],[-.4,-.4,.7],[-.4,.3,-.6],[1,-.1,-.7],.5),Math.max(los,1-s1(t,.3,.6)));
    kuppe(e,'r',V(-.16,1.36+.02*sin(t*9),-.46),{finger:e._r_(.10,1,.12).normalize(),flaeche:e._r_(.5,.1,.8),ellbogen:e._r_(-.8,-.8,.1)});
    steh(j,JP[0]-.09*zur,JP[1]-.05*zur,.32,t,{beugen:.16-.30*zur,neigen:.06*zur,tief:.012+.02*zur});steh(l,LP[0]+.13*zur,LP[1]-.05*zur,-.34,t,{beugen:.16-.30*zur,neigen:-.08*zur,tief:.012+.02*zur});
    for(const [m,s] of [[j,1],[l,.88]])for(const n of ['l','r']){const k=n==='l'?1:.9;armMisch(m,n,()=>haeng(m,n),()=>frei(m,n,[.25*k,1.30*s,.30],[-.15,.95,.15],[-.05,.1,1],[.9,-.7,-.1],.12,{spreiz:.35}),zur)}
    const kp=kl.position.clone().add(V(0,.32,0));j.schauFolge(t,[[0,auge(e),.8],[.95,auge(l),.8,.3],[tm,kp,.8,.3]]);l.schauFolge(t,[[0,auge(e),.8],[1.05,auge(j),.8,.3],[tm+.08,kp,.8,.3]]);e.schauFolge(t,[[0,auge(j),.75],[.7,auge(l),.75,.3],[1.35,V(0,1.4,1.4),.7,.3],[tk-.15,kp,.7,.2],[tk+.3,V(0,1.4,1.4),.7,.3]]);
    mf(e,t,[[0,'streng66',1],[tm,'schalk66',1,.3]]);mf(j,t,[[0,'verdutzt66',.8],[.9,'trotz66',.6,.3],[tm,'igitt66',.9,.3]]);mf(l,t,[[0,'braue66',.9],[1.0,'grins66',.7,.3],[tm+.05,'igitt66',1,.3]]);e.reden(t,{worte:w});
    kamBahn(b,t,[[0,[.04,1.46,1.58],[.06,1.15,-.6],51],[tm,[.05,1.46,1.52],[.06,1.15,-.6],51],[2.6,[.06,1.46,1.40],[.07,1.15,-.6],51]]);}});
export default[s0,s1_,s2,s3,s4,s5,s6,s7];
