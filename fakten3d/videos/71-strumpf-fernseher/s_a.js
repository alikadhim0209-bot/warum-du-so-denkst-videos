import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,P,TV,mf,F,X1,Y1,Z1,steh,sitzt,haeng,auge,mess,huefte,stuhlAn,huepfer,drohen,ort,gu,fleck,klebt} from './platz.js';
const {TX,TZ,TY}=D;
// ---------- Schneiden am Tisch: für das erste und das letzte Bild gleich gebaut
export function schneider(b,m,ban,sc,rest){const Zs=V(TX+.150,1.075,TZ-.12),Hd=V(TX+.165,1.255,TZ-.15);
  // auf: Öffnung 0..1, ab: Sekunden seit dem Schnitt (<0 = noch ganz), x: {heb, zweit}
  return(t,{auf,ab,heb=0,zweit=-1,zieh=0,weg=0,beug=.20,kopf=[.16,.10,.10]})=>{sitzt(m,[TX+.0,0,TZ-.56],0,t,{beugen:beug,kopf,neigen:-.03});
    const H=Hd.clone().add(V(.01*heb,.10*heb+.012*sin(t*9)*zieh,.02*heb));
    kneif(m,'l',H,{finger:m._r_(-.62,-.10,.60).normalize(),flaeche:m._r_(-.40,-.88,-.12).normalize(),ellbogen:m._r_(.95,-.55,-.10)},{});
    const Z=Zs.clone().add(V(-.21*weg,.03*weg,.0));D.haltSchere(m,'r',sc,Z,V(1,.16-.3*weg,.10+.2*weg),V(-.12,.8,-.6),auf,{ell:m._r_(-.9,-.75,-.10)});
    const U=[V(TX+.13,TY+.130,TZ+.10),V(TX+.135,TY+.132,TZ+.0),V(TX+.143,TY+.136,TZ-.055)];
    if(ab<0){ban.setze([[U[0],.085],[U[1],.085],[U[2],.075],[Zs.clone(),.056],[H.clone().add(V(0,-.02,0)),.046],[H.clone().add(V(.004,.018,0)),.040]],{quer:X1,bund:[.0,.12],flat:-.28});rest.visible=false}
    else{const e=exp(-ab*4.2)*sin(ab*21),L2=zweit>=0?.13:.20,kr=exp(-ab*3)*.10;
      ban.setze([[H.clone().add(V(.004,.018,0)),.040],[H.clone().add(V(0,-.03,0)),.047],[H.clone().add(V(.05*e,-L2*.55+kr*.5,.02*e+.03*kr)),.058],[H.clone().add(V(.13*e+.03*sin(t*3)*.3,-L2+kr*1.5,.05*e)),.064]],{quer:X1,bund:[0,0]});
      const f=clamp(ab/.22),y=lerp(1.07,TY+.02,f*f);rest.visible=true;rest.setze([[U[0],.085],[U[1],.085],[U[2].clone().lerp(V(TX+.16,TY+.02,TZ-.07),f),.08],[V(TX+.16+.05*f,max(TY+.05,y),TZ-.08-.05*f),.066]],{quer:X1,bund:[0,.25]})}
    return{H,Z}}}
const max=Math.max,min=Math.min;
const schnipp=F('01_schnipp',0,b=>{const r=P.raum(b,{jacke:false,dose:'tisch',strahl:0}),m=L.papa(b),f=L.mama(b),sc=D.schere(b),ba=D.band(b),re=D.band(b),fall=D.band(b,{n:16}),pose=schneider(b,m,ba,sc,re),st=D.stuhl(b,{zeichen:false});st.position.set(TX,0,TZ-.56);const H=hook(b,'Gleich wird\nes bunt!',{oben:.155,bis:.72,breite:.48,akzent:'bunt',x:.23}),H2=hook(b,'Gleich wird es bunt!',{oben:.055,bis:1.0,breite:.78,akzent:'bunt',ab:.28}),O=ort(b,'Schweden, 1962',{oben:.036,bis:2.3,breite:.60,x:0});r.dose.position.set(TX,TY+.126,TZ+.12);b.look('warm',{});
  return g=>{r.tick(g);gu(r,g,{nick:.5+.5*sin(g*3)});
    const S1=.27,S2=1.62;let auf=g<S1?1-s1(g,.05,S1-.01):g<S2-.35?s1(g,.44,.66)*.9:g<S2?.9*(1-s1(g,S2-.22,S2)):.75*s1(g,S2+.12,S2+.35)*(1-s1(g,2.5,2.7));
    const q=pose(g,{auf,ab:g-S1,zweit:g-S2,heb:.35*s1(g,.5,.9)+.65*s1(g,1.9,2.4),zieh:g<S1?1:.2,weg:s1(g,.40,.7)*(1-s1(g,1.05,1.40))*.8+s1(g,1.95,2.4),kopf:[.16-.20*s1(g,2.0,2.5),.10+.14*s1(g,2.0,2.5),.10*cos(g*2.2)]});
    // abgeschnittenes Stück segelt auf den Tisch
    if(g>S2){const u=g-S2,y=max(TY+.012,1.08-.9*u*u-.35*u),k=clamp((y-TY-.012)/.35),x=TX+.17+.05*sin(u*6)*k;fall.visible=true;fall.setze([[V(x-.05*(1-k)-.01,y+.12*k,TZ-.10),.062],[V(x+.02,y+.05*k+.006,TZ-.09),.066],[V(x+.05+.03*(1-k),y,TZ-.09+.03*k),.064]],{quer:mix(X1,Z1,1-k),bund:[0,0]})}else fall.visible=false;
    m.schau(g<1.95?q.Z:q.H.clone().add(V(0,-.05,0)),.85,{});mf(m,g,[[0,'zunge71',1],[1.95,'strahlt71',.8]]);
    // Mama erstarrt in der Tür
    steh(f,[-1.46,0,-2.05],.32,g*.4,{beugen:-.05*s1(g,.3,.6)});const h=s1(g,.35,.62);haeng(f,'l');armMisch(f,'r',()=>haeng(f,'r'),()=>flach(f,'r',haut(f,0,5.9,.0).add(f._r_(-.02,-.13,.075)),{finger:f._r_(.72,.55,.0),flaeche:f._r_(0,-.1,-1),ellbogen:f._r_(-.8,-.6,.1)},.14),h);f.schau(q.H,.9);mf(f,g,[[0,'neutral',1],[.30,'entsetzt71',1]]);
    const k=[[-1,[-.76,1.24,1.42],[-.775,1.215,.3],26],[.5799,[-.76,1.24,1.43],[-.775,1.215,.3],27],[.58,[-.72,1.265,2.06],[-.91,.825,.3],46],[3.7,[-.76,1.265,1.92],[-.93,.825,.3],46]];kamBahn(b,g,k);H(g<.575?g:99);H2(g<.575?-1:g);O(g-1.32);mess(b,r.dose.z,g,'Dose')}});
// ---------- Am Fernseher kleben
const kleben=F('02_kleben',3.66,b=>{const r=P.raum(b,{jacke:false,dose:'tisch'}),m=L.papa(b),tu=TV.tuch(b,r.tv.hz,{});r.dose.position.set(TX,TY+.126,TZ+.12);
  r.an=.25;return g=>{r.tick(g);gu(r,g,{nick:.5+.5*sin(g*4),mund:.5+.5*sin(g*17)});const KL=4.72,e=s1(g,4.18,4.50)*(1-s1(g,KL-.09,KL));tu.setze(e,g,-1);tu.kl[0].visible=e<.05;const z=.006*exp(-(g-KL)*9)*(g>KL?sin((g-KL)*50):0);r.tv.position.x=z;
    steh(m,[.29+.02*sin(g*2),0,-1.45],PI+.42,g,{beugen:.30+.05*e,kopf:[.10,0,0]});
    klebt(m,'r',r.tv,.265,lerp(.12,.0,s1(g,3.75,4.3)),{fi:[-.35,.93,0],spreiz:.10});
    const a=s1(g,4.12,4.40)*(1-s1(g,KL-.14,KL));klebt(m,'l',r.tv,-.20+.06*a,.165-.05*(1-s1(g,3.7,4.0)),{hoch:.20*a,fi:[-.45,.89,0],spreiz:.12});
    m.schau(TV.aufScheibe(r.tv,lerp(.2,-.24,s1(g,4.15,4.4)),.14),.9);mf(m,g,[[0,'eifrig71',1],[4.30,'baff71',.7],[4.70,'strahlt71',.9]]);
    kamBahn(b,g,[[3.6,[-.86,1.50,-.20],[.13,1.20,-1.65],47],[5.35,[-.80,1.46,-.36],[.14,1.19,-1.65],46]])}});
// ---------- Mama entdeckt es
const meinStrumpf=F('03_mein_strumpf',5.30,b=>{const r=P.raum(b,{jacke:false,vorne:false,dose:'tisch'}),f=L.mama(b),ba=D.bausch(b,.05,2),wo=b.worte(3).slice(0,2);
  return g=>{r.tick(g);const z=s1(g,5.42,5.72),h=huepfer(g,5.62,.22,.03);steh(f,[-1.44,h,-2.0],.30-.08*z,g,{beugen:.04+.10*z,kopf:[-.06*sin(g*9)*z,0,0]});
    strecken(f,'l',V(0,1.05,-1.85),{u:1,st:lerp(.55,.95,z),f:.85,je:{zei:.03,mit:.92,rin:.95,kle:.95,dau:.7},fl:f._r_(0,-1,0)});
    const Q=f._p(-.13,1.30+.06*z+.02*sin(g*16)*z,.30);ba.position.copy(Q);ba.rotation.y=f.rotation.y+.4;ba.zipfel(g,.22,.05,.05*sin(g*8));flach(f,'r',Q.clone().add(f._r_(-.03,0,0)),{finger:f._r_(.55,.35,.55).normalize(),flaeche:f._r_(.72,0,-.5).normalize(),ellbogen:f._r_(-.8,-.7,-.1)},.72,{dau:.55},.07,.035);
    f.schau(g<5.55?V(0,1.05,-1.85):b.cam.position,.85);mf(f,g,[[0,'entsetzt71',1],[5.6,'empoert71',1]]);f.reden(g-5.30,{worte:wo});
    kamBahn(b,g,[[5.25,[-.98,1.47,-.42],[-1.36,1.36,-1.95],44],[5.70,[-1.04,1.47,-.62],[-1.34,1.36,-1.95],43],[6.9,[-1.05,1.47,-.70],[-1.34,1.37,-1.95],42]])}});
// ---------- Pst!
export const CH=-.30;
const pst=F('04_pst',6.75,b=>{const r=P.raum(b,{jacke:false,rueck:false,fern:false,dose:'tisch',strahl:0,gegen:true}),m=L.papa(b),j=L.maja(b),st=D.stuhl(b),w3=b.worte(3).slice(2),w4=b.worte(4).slice(0,5);b.punkt([0,1.05,-1.45],'#b9cbe6',1.6,2.6);r.dose.position.set(TX,TY+.126,TZ+.12);
  const bahn=new T.CatmullRomCurve3([V(-1.35,0,-1.75),V(-.95,0,-.75),V(-.62,0,-.02),V(-.42,0,.16)],false,'centripetal'),GL=bahn.getLength();
  return g=>{r.tick(g);const PL=7.72,u=s1(g,7.36,PL),nach=exp(-max(0,g-PL)*7)*(g>PL?1:0);st.position.set(0,0,CH+.10*(1-s1(g,6.6,7.0)));st.rotation.y=PI;
    const A=()=>{steh(m,[0,0,CH-.40],PI,g,{beugen:.14,kopf:[.05,.10,.0]});arm()},B=()=>{sitzt(m,[0,0,CH],PI,g,{beugen:.10+.10*nach*sin((g-PL)*30),kopf:[-.03,.06*sin(g*2),0]});arm()};
    const arm=()=>{const M=mund(m),a=achsen(m);if(g<8.0)armMisch(m,'r',()=>{kuppe(m,'r',M.clone().addScaledVector(a.vor,.012).addScaledVector(a.auf,-.005),{finger:a.auf.clone().multiplyScalar(.95).addScaledVector(a.li,.28).addScaledVector(a.vor,-.06).normalize(),flaeche:a.li.clone().multiplyScalar(.9).addScaledVector(a.vor,-.45).normalize(),ellbogen:m._r_(-.7,-.8,.15)})},()=>frei(m,'r',[.17,.72,.36],[-.2,-.25,1],[0,-1,0],[.6,-.4,-.4],.2),s1(g,7.62,8.0));if(g<7.7)frei(m,'l',[.40,1.02+.04*sin(g*12)*(g<7.4?1:0),.36],[.1,-.12,1],[-.1,-1,-.1],[.8,-.4,-.3],.12,{spreiz:.2})};
    misch(m,A,B,u);m.schau(g<7.5?b.cam.position.clone().add(V(-.7,.25,0)):V(.02,1.05,-1.9),.8);mf(m,g,[[0,'psst71',1],[7.45,'eifrig71',.9],[8.65,'strahlt71',.75]]);m.reden(g-6.75,{worte:[...w3,...w4]});
    const s=clamp((g-7.05)/1.25)*GL,ra=s>=GL-.001;const p=bahn.getPointAt(min(1,s/GL)),d=bahn.getTangentAt(min(1,s/GL));if(!ra){j.position.copy(p);const yw=Math.atan2(d.x,d.z);j.rotation.set(0,yw,0);j.updateMatrixWorld(true);j.gehen(j.gehPhase(s,{laenge:.9}),{laenge:.9,rennen:.8,beugen:.08})}else{const k=s1(g,8.30,8.62);steh(j,[p.x,huepfer(g,8.52,.24,.05),p.z],lerp(Math.atan2(d.x,d.z),PI-.15,k),g,{beugen:.05});haeng(j,'l');flach(j,'r',V(-.205,.965,CH+.265),{finger:V(.2,.1,-1).normalize(),flaeche:V(0,-1,0),ellbogen:j._r_(-.6,-.7,-.2)},.3)}
    j.schau(V(0,1.05,-1.9),.7);mf(j,g,[[0,'eifrig71',1],[8.5,'hofft71',.8]]);
    kamBahn(b,g,[[6.7,[.38,1.52,-1.78],[-.02,1.42,-.6],46],[7.35,[.36,1.50,-1.80],[-.02,1.40,-.6],46],[7.80,[.34,1.24,-1.84],[-.06,1.12,-.35],48],[9.2,[.30,1.20,-1.72],[-.08,1.12,-.35],47]])}});
export default [schnipp,kleben,meinStrumpf,pst];
