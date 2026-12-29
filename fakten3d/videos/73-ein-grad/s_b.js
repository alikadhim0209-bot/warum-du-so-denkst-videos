// Bilder 5–11: Klebeband, Kiste, Kaktus, Western, Rennen, Tauziehen, Knack
import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,umfass,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,L,D,P,S,K0m,K1,K1m,X1,Y1,Z1,steh,sitzt,mf,haeng,auge,mess,liegen,amKnopf,amRand,legR,schalenden,zitter,puls,fall,wegGeh} from './platz.js';
import {kollegen} from './s_a.js';
const {TH,RY}=P,max=Math.max,min=Math.min;
export const venti=(R,t)=>R.ve.setze(t*30,1,.4*sin(t*1.3));
// Band quer über den Regler, liegt an: ab x = von .. bis
const LAGE=[[-.225,.006],[-.140,.014],[-.130,.066],[-.100,.076],[-.086,.106],[.086,.106],[.100,.076],[.130,.066],[.140,.014],[.225,.006]];
const lageAt=x=>{for(let i=0;i<LAGE.length-1;i++){const [a,c]=LAGE[i],[d,e]=LAGE[i+1];if(x<=d)return c+(e-c)*clamp((x-a)/(d-a))}return LAGE.at(-1)[1]};
const BW=.075;
// ---------- Band auf der Stirn (bleibt dort bis zum Schluss): Stück quer mit einem losen Ende
export const stirnband=(b)=>{const g=D.band(b,{n:30});return(m,t,u=1,von)=>{const p=(x,y,d=.009)=>haut(m,x,y,d);const A=[p(-.52,7.62),p(-.30,7.70),p(0,7.74),p(.30,7.72),p(.50,7.64)];const li=achsen(m).li,vor=achsen(m).vor,auf=achsen(m).auf;const E=A[4].clone().addScaledVector(li,.030).addScaledVector(vor,.010),F_=E.clone().addScaledVector(li,.030).addScaledVector(auf,-.030+.012*sin(t*4)).addScaledVector(vor,.012);const Z=[...A,E,F_];const q=Z.map((z,i)=>von&&u<1?von[i].clone().lerp(z,u).addScaledVector(vor,.06*sin(PI*u)*sin(i)):z);g.setze(q.map(z=>[z,lerp(BW,.040,u)]),{quer:auf});return g}};
// ---------- 5 Nora klebt zu
const kleben=S('05_kleben',3,b=>{const R=P.raum(b,{vorn:false,jahr:2}),m=L.nora(b),u=L.murat(b),bd=D.band(b),ST=stirnband(b),ro=D.rolle(b);R.re.dreh(-1);const TZ=b.zeit(3,'zu')+.30,TC=b.zeit(4)-1.38,TR=TC+.95,E=b.dauer;const gst=ST;
  return t=>{venti(R,t);const nah=t<TC;m.visible=nah;u.visible=!nah;ro.visible=false;
    if(nah){const a=s1(t,.0,TZ-.35),z=lerp(.34,0,a),st=s1(t,TZ-.20,TZ+.02);steh(m,[-.36,0,.50],2.15,t,{beugen:.06+.05*a,kopf:[.0,0,.06*sin(t*3)]});
      const zz=x=>z>.001?max(lageAt(x),z+.004*sin(x*30+t*9)*(1-a)):lageAt(x);bd.setze(LAGE.map(([x])=>[V(x,RY+.0,zz(x)),BW]),{quer:Y1});
      const we=(t-TZ+.05)*2.1,wi=st*clamp(we),lx=lerp(-.205,-.11,st),rx=lerp(.205,lerp(-.03,.17,.5-.5*cos(max(0,t-TZ)*8)),st);
      const dr=x=>V(x,RY,max(zz(x),st>0&&abs(x)<.13?lageAt(x):0));flach(m,'l',dr(lx).add(V(0,0,.004)),{finger:V(.15,.95,-.2),flaeche:V(0,0,-1),ellbogen:V(-.5,-1,.2)},.10,{spreiz:0,dau:.2},.105);flach(m,'r',dr(rx).add(V(0,0,.004)),{finger:V(-.45,.85,-.2),flaeche:V(0,0,-1),ellbogen:V(.5,-1,.6)},.10,{spreiz:0,dau:.2},.105);
      m.schauFolge(t,[[-9,V(.22,1.5,.55),.85],[TZ+.1,V(.9,1.55,1.15),.8,.22]]);mf(m,t,[[0,'zunge',1],[TZ+.05,'siegt',1.1]]);kamBahn(b,t,[[-1,[.55,1.56,2.30],[-.07,1.40,.30],38],[0,[.55,1.56,2.30],[-.07,1.40,.30],38],[TC,[.52,1.56,2.10],[-.05,1.42,.30],38]])}
    else{const zi=s1(t,TC+.25,TR-.05),sn=t-TR,kopf=[.0-.12*exp(-max(0,sn)*8)*(sn>0?1:0),0,.05*sin(t*2)];steh(u,[.40+.10*zi,0,.52+.08*zi],-2.10+.35*s1(t,TR,TR+.3),t,{beugen:.02-.14*zi+.10*s1(t,TR+.02,TR+.25),kopf});
      // Zug: rechtes Ende in der Hand, Ablösung läuft nach links
      const H=mix(V(.215,RY,.022),V(.50,RY-.02,.52),zi),los=lerp(.21,-.215,Math.pow(clamp((t-TC-.30)/(TR-TC-.34)),1.2));
      if(sn<0){const Q=[],A=LAGE.filter(([x])=>x<los-.01).map(([x,z])=>V(x,RY,z));const C=V(los,RY,lageAt(los));Q.push(...A,C);if(zi>.02){Q.push(C.clone().lerp(H,.35).add(V(0,-.012*(1-zi),.03*(1-zi))),C.clone().lerp(H,.7).add(V(0,-.008,.01)))}Q.push(H.clone().addScaledVector(H.clone().sub(C).normalize(),.012));bd.visible=true;gstV(false);bd.setze(Q.map((p,i)=>[p,BW*(zi>.4&&i>=Q.length-2?.9:1)]),{quer:Y1,welle:zi*.3,t})}
      else{bd.visible=false;const von=[0,1,2,3,4,5,6].map(i=>V(lerp(-.215,.50,i/6),RY-.02+.05*sin(i),lerp(.01,.52,i/6)));gstV(true);ST(u,t,clamp(sn/.12),von)}
      const h=s1(t,TR+.03,TR+.30);armMisch(u,'r',()=>kneif(u,'r',H,{finger:V(-.75,.05,-.65).normalize(),flaeche:V(-.55,-.2,.75).normalize(),ellbogen:V(.8,-.6,.5)}),()=>frei(u,'r',[.26,1.30+.02*sin(t*12),.34],[.15,.9,.4],[-.2,.1,1],[.9,-.5,-.1],.18,{spreiz:.6}),h);
      armMisch(u,'l',()=>haeng(u,'l'),()=>frei(u,'l',[.28,1.26+.02*sin(t*12+1),.34],[.15,.9,.4],[-.2,.1,1],[.9,-.5,-.1],.18,{spreiz:.6}),h);
      u.schauFolge(t,[[-9,V(.0,1.5,.1),.8],[TR+.02,haut(u,0,8.2,.10),.5,.06],[TR+.34,V(-.95,1.5,1.2),.8,.2]]);mf(u,t,[[0,'stur',1],[TR-.25,'schlau',1],[TR+.01,'schreck',1.2],[TR+.28,'baff',1]]);
      kamBahn(b,t,[[TC,K1m[0],[.20,1.45,.35],38],[TR-.05,[-.50,1.60,2.20],[.24,1.48,.40],37],[E+.2,[-.36,1.64,2.05],[.44,1.54,.60],32]])}
    b.fokus(nah?m.k.kopf:u.k.kopf,{blende:.7})};
  function gstV(v){b.s.traverse(()=>{});ST.v=v;if(ST.g===undefined){ST.g=ST(u,0,1)}ST.g.visible=v}});
// ---------- 6 Kiste drum, Nora stülpt sie Murat über
const kiste=S('06_kiste',4,b=>{const R=P.raum(b,{vorn:false,jahr:2,kisteAm:'wand'}),m=L.nora(b),u=L.murat(b),ST=stirnband(b);R.re.dreh(-1);const TW=b.zeit(4,'Kiste')+.12,TK=b.zeit(4,'drum')+.18,TC=b.zeit(5)-1.42,TO=TC+.72,E=b.dauer,W0=V(0,RY-.02,D.KT/2+.003);
  return t=>{venti(R,t);const nah=t<TC,K=R.ki;m.visible=!nah;
    if(nah){const a=1-Math.pow(1-clamp(t/TW),2);K.rotation.set(0,0,0);K.position.copy(W0).add(V(0,.02*(1-a),.30*(1-a)));K.updateMatrixWorld(true);steh(u,[.50,0,.62],-2.15,t,{beugen:.10,kopf:[.02,0,.04*sin(t*3)]});
      const w=s1(t,TW+.05,TW+.25),k=s1(t,TK+.10,TK+.32),SP=K.localToWorld(V(.02,-.135,D.KT/2+.05)),ei=puls(t,TK-.06,.12);
      const seit=(n,s)=>()=>flach(u,n,K.localToWorld(V(s*(D.KB/2+.004),-.03,.02)),{finger:V(s*-.1,.35,-1).normalize(),flaeche:V(-s,0,0),ellbogen:V(s*.8,-.6,.5)},.08,{dau:.25});const reib=(n,s)=>()=>{const r=.035*sin(t*22);frei(u,n,[.012,1.12+s*r,.36],[-.12,.55,.80],[-1,0,.1],[.9,-.5,-.1],.06,{dau:.15})};
      armMisch(u,'r',seit('r',1),()=>armMisch(u,'r',()=>flach(u,'r',SP.clone().add(V(0,-.01,.02+.03*(1-ei))),{finger:V(-.3,.75,-.55).normalize(),flaeche:V(0,0,-1),ellbogen:V(.7,-.8,.6)},.25,{},.12),reib('r',-1),k),w);armMisch(u,'l',()=>flach(u,'l',K.localToWorld(V(.02,-D.KH/2-.006,.03)),{finger:V(-.75,.05,-.6).normalize(),flaeche:V(0,1,0),ellbogen:V(-.1,-1,.4)},.10,{dau:.2}),reib('l',1),k);
      K.schloss.rotation.z=.10*exp(-max(0,t-TK)*7)*sin(t*30)*(t>TK?1:0);
      u.schauFolge(t,[[-9,V(0,1.45,.3),.8],[TK+.15,V(-.95,1.55,1.2),.8,.22]]);mf(u,t,[[0,'stur',1],[TK+.10,'stolz',1.2]]);kamBahn(b,t,[[-1,[-.55,1.60,2.55],[.20,1.36,.35],38],[0,[-.55,1.60,2.55],[.20,1.36,.35],38],[TC,[-.50,1.60,2.40],[.20,1.40,.35],37]])}
    else{const v=t-TC,ti=.10,g=s1(t,TC+.10,TC+.40),d=s1(t,TC+.42,TO),wob=exp(-max(0,t-TO)*4)*sin((t-TO)*24)*(t>TO?1:0);
      steh(u,[.17,0,.98],.12+.10*wob,t,{tief:ti+.05*exp(-max(0,t-TO)*8)*(t>TO?1:0),beugen:-.02+.05*wob,kopf:[-.05,0,0]});const KO=u.k.kopf.getWorldPosition(V()).add(V(0,.115,.02));
      const M1=V(.03,1.98,.72),pos=g<1?mix(W0,M1,g).add(V(0,.10*sin(PI*g),.10*sin(PI*g))):mix(M1,KO.clone().add(V(0,-.0,0)),d).add(V(0,.14*sin(PI*Math.pow(d,.7)),0));K.position.copy(pos);K.rotation.set(-PI/2*s1(t,TC+.18,TC+.55),0,0);if(t>TO){K.position.copy(KO);K.rotation.z=.09*wob}K.updateMatrixWorld(true);
      const lz=s1(t,TO+.05,TO+.30);steh(m,[-.33-.04*lz,.05*g*(1-lz),.66+.12*lz],1.05-.65*lz,t,{beugen:-.05,kopf:[-.10*(1-lz),0,.06*sin(t*4)]});if(g*(1-lz)>.1)for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(.10*s,0,.0),{spitze:.45*g*(1-lz)});
      for(const [n,s] of [['l',-1],['r',1]])armMisch(m,n,()=>flach(m,n,K.localToWorld(V(-(D.KB/2+.004),n==='l'?.10:-.10,-.07)),{finger:V(.1,.85,n==='l'?-.35:.35).normalize(),flaeche:V(1,0,0),ellbogen:V(-.3,-1,.5)},.10,{dau:.2}),()=>frei(m,n,[.06,1.02+(n==='l'?1:-1)*.03*sin(t*20),.30],[-.25,.5,.8],[-1,0,.1],[.9,-.5,-.1],.08,{dau:.15}),lz);
      const f=s1(t,TO,TO+.12);for(const [n,q] of [['l',1],['r',-1]])armMisch(u,n,()=>frei(u,n,[.02,1.06,.34],[-.12,.55,.8],[-1,0,.1],[.9,-.5,-.1],.06),()=>frei(u,n,[.42+.05*sin(t*19+q),1.18+.16*sin(t*17+q*1.2),.22],[.8,.5,.4],[0,-1,.2],[.6,-.7,-.4],.12,{spreiz:.7}),f);
      m.schauFolge(t,[[-9,V(.0,1.6,.4),.7],[TO+.12,V(.05,1.55,2.8),.85,.2]]);mf(m,t,[[0,'kraft',.7],[TO,'siegt',1.2],[TO+.3,'kichert',1]]);mf(u,t,[[0,'selig',1]]);u.schau(V(.1,1.6,3),.7);
      kamBahn(b,t,[[TC,[.05,1.55,3.10],[-.01,1.46,.7],41],[TO,[.05,1.55,3.05],[-.01,1.47,.7],41],[E+.2,[.05,1.55,2.95],[.01,1.49,.8],41]])}
    ST(u,t,1).visible=nah;b.fokus(null);mess(b,K.z,t,'Kiste')}});
// ---------- 7 Kaktus
const kaktus=S('07_kaktus',5,b=>{const R=P.raum(b,{vorn:false,jahr:2,kisteAm:'boden',kaktusAm:'da'}),m=L.nora(b),u=L.murat(b),ST=stirnband(b);R.re.dreh(-1);R.ki.z.visible=false;const TS=b.zeit(5,'Kaktus')+.15,TC=b.zeit(6)-1.55,TA=TC+.62,E=b.dauer,KP=V(0,D.HOCKH+.008,.62);
  return t=>{venti(R,t);const nah=t<TC;m.visible=nah;u.visible=!nah;
    if(nah){const a=s1(t,-.1,TS),A=KP.clone().add(V(-.10*(1-a),.20*(1-a)+.05*sin(PI*a),.16*(1-a))),lz=s1(t,TS+.12,TS+.35),wo=t>TS?exp(-(t-TS)*6)*sin((t-TS)*28):0;R.ka.position.copy(A);R.ka.rotation.set(0,.38,.03*wo);R.ka.ball.rotation.z=.05*wo;steh(m,[-.42,0,.74],1.70,t,{beugen:.16-.12*lz,kopf:[.02,0,.07*sin(t*3)]});
      for(const [n,s] of [['l',-1],['r',1]])armMisch(m,n,()=>flach(m,n,A.clone().add(V(-.145,.10,s*.135)),{finger:V(.85,.1,-s*.35).normalize(),flaeche:V(.25,0,-s).normalize(),ellbogen:V(-.6,-.8,s*.5)},.22,{dau:.35}),()=>flach(m,n,m._p((n==='l'?1:-1)*.19,.95,.04),{finger:m._r_((n==='l'?-1:1)*.4,-.3,.85),flaeche:m._r_((n==='l'?-1:1),0,0),ellbogen:m._r_((n==='l'?1:-1),-.1,-.4)},.25),lz);
      m.schauFolge(t,[[-9,V(0,1.1,.62),.8],[TS+.10,V(.9,1.25,1.9),.85,.2]]);mf(m,t,[[0,'stur',.8],[TS+.10,'siegt',1.2]]);R.ka.rotation.y=.38;kamBahn(b,t,[[-1,[.55,.95,2.55],[-.11,.98,.66],45],[0,[.55,.95,2.55],[-.11,.98,.66],45],[TC,[.50,.97,2.42],[-.10,.99,.68],44]]);mess(b,R.ka.z,t,'Topf')}
    else{R.ka.position.copy(KP);R.ka.rotation.set(0,.10,0);const v=t-TA,r=s1(t,TC+.05,TA),hop=max(0,v-.10),n=hop/.27,hy=v>.10?4*.10*(n%1)*(1-n%1):0,wo=v>0?exp(-v*5)*sin(v*26):0;R.ka.ball.rotation.z=.10*wo;
      steh(u,[.52+min(1.4,hop*.95),hy,.95+.15*min(1,hop)],lerp(-2.25,-.55,s1(t,TA+.04,TA+.30)),t,{beugen:.05,kopf:[v>0?-.12:0,0,.08*sin(t*5)],tief:v>.1?.03:.01});
      if(v>.08){const k=s1(v,.08,.22);u.fuss('l',u._p(.12,.34*k,.16*k),{spitze:.5*k,knie:u._r_(.2,.2,1)})}
      const Z=KP.clone().add(V(.10,D.TOPF+.20,.10)),such=.05*sin(t*11)*(1-s1(t,TA-.12,TA));
      armMisch(u,'r',()=>kuppe(u,'r',mix(V(.30,1.42,.55),Z,s1(t,TA-.20,TA)).add(V(such,such*.6,0)),{finger:V(-.75,-.10,-.45).normalize(),flaeche:V(0,-1,.1),ellbogen:V(.8,-.6,.3)},{mit:.3,rin:.4,kle:.4,zei:.08,dau:.2}),()=>frei(u,'r',[.10,1.36+.05*sin(t*26),.34],[-.2,1,.2],[-.6,.1,.8],[.9,-.6,0],.15,{spreiz:.5}),s1(t,TA+.02,TA+.14));
      armMisch(u,'l',()=>haeng(u,'l'),()=>umfass(u,'l',u._p(-.10,1.27+.05*sin(t*26),.34),{achse:u._r_(-.2,1,.2),flaeche:u._r_(-1,0,.2),ellbogen:u._r_(1,-.6,0)},{r:.03,f:.6}),s1(t,TA+.10,TA+.30));
      u.schauFolge(t,[[-9,V(-.9,1.6,2.2),.85],[TA+.02,haut(u,0,6.0,.3),.6,.07],[TA+.35,V(-.3,1.6,2.6),.7,.2]]);mf(u,t,[[0,'unschuld',1.1],[TA+.01,'aua',1.25]]);kamBahn(b,t,[[TC,[-.45,1.05,2.95],[.22,1.12,.72],44],[TA+.1,[-.44,1.05,2.92],[.24,1.13,.72],44],[E,[-.40,1.06,3.0],[.86,1.18,.95],46]]);ST(u,t,1);mess(b,R.ka.z,t,'Topf2')}
    ST(u,t,1).visible=!nah;b.fokus(null)}});
// ---------- 8 Wer gewinnt?
const western=S('08_western',6,b=>{const R=P.raum(b,{vorn:false,jahr:2,kisteAm:'boden',kaktusAm:'da'}),m=L.nora(b),u=L.murat(b),ST=stirnband(b),pk=D.papierkugel(b,.06),da=D.dampf(b,8,.55);R.re.dreh(-1);R.ki.z.visible=false;const E=b.dauer,C=[0,.24,.48,.76,.89].map(q=>q*E);
  return t=>{let i=0;while(i<4&&t>=C[i+1])i++;venti(R,t);R.be.visible=false;const B=R.be;
    sitzt(m,[-1.66,0,P.SZ],PI/2,t,{hoehe:.48,beugen:.12,kopf:[-.02,0,.02*sin(t*2)]});sitzt(u,[1.66,0,P.SZ],-PI/2,t,{hoehe:.48,beugen:.12,kopf:[0,0,.02*sin(t*2)]});
    B.visible=true;B.position.set(-1.33,1.02+.004*sin(t*3),P.SZ);B.rotation.y=PI/2;B.updateMatrixWorld(true);for(const [n,s] of [['l',-1],['r',1]])umfass(m,n,B.position.clone().add(V(0,.062,0)),{flaeche:V(.25,0,-s).normalize(),ellbogen:V(-.4,-1,s*.6)},{r:D.BR,f:.36,dau:.2});da.setze(B.position.clone().add(V(0,.13,0)),t,{l:.30,tempo:.7,an:i===0?1:.6});
    const f=.5+.5*sin(t*19);frei(u,'r',[.10,1.26-.47+.47*.0+.012*f,.215+.06*f],[-.70,.25,-.10],[-.1,0,-1],[.95,-.45,.1],.70,{dau:.4});frei(u,'l',[.16,.86,.42],[-.2,-.1,1],[0,-1,0],[.8,-.4,-.4],.2);
    const re=V(0,1.5,0),sch=t>E*.62;m.schauFolge(t,[[-9,u.k.kopf.getWorldPosition(V()),.8],[E*.80,re,.35,.12]]);u.schauFolge(t,[[-9,m.k.kopf.getWorldPosition(V()),.8],[E*.92,re,.35,.12]]);mf(m,t,[[0,'western',1.15]]);mf(u,t,[[0,'western',1.15]]);ST(u,t,1);
    const x=lerp(.55,-.52,clamp((t-C[2]+.12)/(C[3]-C[2]+.2)));pk.position.set(x,pk.r*.98+.012*abs(sin(x*17)),1.55);pk.rotation.set(.3*sin(x*5),.4,-x/pk.r);
    if(i===0)b.kamera([-.72+.08*t,1.30,P.SZ+.16],[-1.62,1.195,P.SZ-.075],36,{t});else if(i===1)b.kamera([.72-.08*(t-C[1]),1.42,P.SZ-.18],[1.62,1.33,P.SZ+.02],33,{t});else if(i===2)b.kamera([0,.40,3.05-.15*(t-C[2])],[0,.68,.6],42,{t});else if(i===3)b.kamera([-1.02,1.27,P.SZ+.05],[-1.62,1.235,P.SZ-.02],22,{t});else b.kamera([1.02,1.44,P.SZ-.05],[1.62,1.40,P.SZ+.02],22,{t});b.fokus(i===0||i===3?m.k.kopf:i===2?pk:u.k.kopf,{blende:.9});if(i===2)mess(b,R.ka.z,t,'Topf3');if(i===0)mess(b,B.z,t,'Becher8')}});
// ---------- 9 beide rennen los
const rennen=S('09_rennen',7,b=>{const R=P.raum(b,{jahr:2,offen:true,kaktusAm:'da',kstuhl:false,licht:{von:[.8,3.0,-1.6],ziel:[0,1,1.6],weite:3.2}}),m=L.nora(b,{kurz:1}),SE=schalenden(b),u=L.murat(b),ST=stirnband(b),K=L.kolA(b),B2=L.kolB(b);R.re.visible=false;R.stM.visible=true;const E=b.dauer,st=R.stuhl('stoff:#4a4f5a');st.position.set(.29,0,3.98);st.rotation.y=PI;
  return t=>{venti(R,t);const e=clamp(t/E),zug=s1(t,.02,.62);const kp=[lerp(0,-1.02,zug),0,lerp(.62,2.35,Math.pow(zug,.8))];R.kaktus(kp,-.3*zug);R.ka.position.y+=.012*abs(sin(t*30))*(zug<1?1:0);R.ka.rotation.z=.05*sin(t*24)*(zug<1?1:0);
    steh(K,[kp[0]-.12,0,kp[2]+.36],PI-.35,t,{beugen:.36});if(zug<.98){const c=t*13;for(const [n,s] of [['l',1],['r',-1]])K.fuss(n,K._p(.11*s,.10*max(0,sin(c+(s>0?0:PI))),-.16*cos(c+(s>0?0:PI))))}for(const [n,s] of [['l',-1],['r',1]])flach(K,n,V(kp[0]+s*.19,D.HOCKH-.005,kp[2]+.03),{finger:V(-s*.2,-.2,-1).normalize(),flaeche:V(-s,0,0),ellbogen:V(s*.8,.2,.8)},.3);K.schau(V(0,1.2,.6),.8);mf(K,t,[[0,'schreck',1.1]]);
    sitzt(B2,[.29,0,3.86],PI,t,{beugen:.05});B2.schau(V(0,1.2,1),.8);mf(B2,t,[[0,'baff',1]]);
    // Nora über den Tisch
    const a=clamp((t-.12)/(E-.20)),q=1-Math.pow(1-a,1.7),np=V(lerp(-1.25,-.50,q),TH+.135+.05*sin(t*11)*(1-q),lerp(1.62,1.18,q));liegen(m,[np.x,np.y,np.z],2.18+.10*sin(t*8),t,{auf:.70,kopf:[-.30,0,.10*sin(t*9)],strampel:.16,ph:1,knie:.3});for(const [n,s] of [['l',1],['r',-1]]){const w=sin(t*13+(s>0?0:PI)),v=s1(a,.75,1);frei(m,n,[.24,np.y+.30+.10*w,0],[0,.2,1],[0,-1,.1],[1,-.2,0],.1);const Z=m.k['oa_'+n].getWorldPosition(V()).add(m._r_(s*.02,.02+.08*w+.02*v,.40+.08*w));flach(m,n,Z,{finger:m._r_(0,.35,1).normalize(),flaeche:m._r_(0,-1,.35).normalize(),ellbogen:m._r_(s*.8,-.4,-.2)},.15,{spreiz:.6})}
    m.schau(V(.02,1.45,.0),.8);mf(m,t,[[0,'wild',1.1]]);SE(m,t,{l:.26});
    // Murat bäuchlings auf dem Rollstuhl
    const c=clamp((t-.05)/(E-.10)),w=1-Math.pow(1-c,1.6),mp=V(lerp(.98,.52,w),.625,lerp(3.1,1.42,w)),yaw=-2.82-.12*sin(t*6);R.stM.position.set(mp.x,0,mp.z);R.stM.rotation.y=yaw+.6*sin(t*5);liegen(u,[mp.x,mp.y,mp.z],yaw,t,{auf:.62,kopf:[-.38,0,.08*sin(t*7)],strampel:.18,knie:.15});for(const [n,s] of [['l',1],['r',-1]]){const q2=sin(t*11+(s>0?0:PI)),v=s1(c,.75,1);const Z=u.k['oa_'+n].getWorldPosition(V()).add(u._r_(s*.10,.06+.18*q2*(1-v)+.22*v,.42-.10*abs(q2)));flach(u,n,Z,{finger:u._r_(0,.4,1).normalize(),flaeche:u._r_(0,-1,.4).normalize(),ellbogen:u._r_(s*.8,-.3,-.2)},.15,{spreiz:.6})}u.schau(V(-.02,1.45,0),.8);mf(u,t,[[0,'wild',1.15]]);ST(u,t,1);
    kamBahn(b,t,[[-1,[0,1.60,-.75],[-.02,1.02,2.1],56],[0,[0,1.60,-.75],[-.02,1.02,2.1],56],[E,[0,1.50,-.55],[0,1.05,2.0],56]],{wackeln:.008})}});
// ---------- 10 Tauziehen (still)
const ziehen=S('10_tauziehen',8,b=>{const R=P.raum(b,{vorn:false,jahr:2,kisteAm:'boden'}),m=L.nora(b),u=L.murat(b),ST=stirnband(b);R.re.dreh(.0);const E=b.dauer;R.ki.position.set(0,D.KH/2+.002,D.KT/2+.03);
  return t=>{venti(R,t);const k=clamp(t/E),h=sin(t*7.5),zu=.10+.90*k,wa=zitter(t,.006*zu);R.re.position.set(.012*h+wa,RY+wa*.6,.010+.050*k*k+.010*k*abs(h));R.re.rotation.set(.02,.10*h*k,.16*h*zu+.02*zitter(t));R.re.dreh(.35*h);R.re.updateMatrixWorld(true);
    steh(m,[-.24-.03*h-.02*k,0,.40],1.85,t,{beugen:-.12-.10*k+.05*h,tief:.10+.05*k,kopf:[.16,0,.10*h]});m.fuss('l',V(-.26,.10,.10),{spitze:-.55});m.fuss('r',V(-.34,.0,.58));
    steh(u,[.315-.03*h+.02*k,0,.43],-1.85,t,{beugen:-.10-.12*k-.05*h,tief:.18+.05*k,kopf:[.20,0,.10*h]});u.fuss('r',V(.32,.10,.12),{spitze:-.55});u.fuss('l',V(.36,.0,.62));
    amRand(m,'l',R.re,-1,{dy:.055,hoch:.2,tief:.0,rein:.02});amRand(m,'r',R.re,-1,{dy:-.075,hoch:.2,tief:-.02,rein:.012});amRand(u,'r',R.re,1,{dy:.060,hoch:.2,tief:.0,rein:.02});amRand(u,'l',R.re,1,{dy:-.075,hoch:.2,tief:-.02,rein:.012});
    m.schau(mix(u.k.kopf.getWorldPosition(V()),V(0,1.4,1.6),.35),.7);u.schau(mix(m.k.kopf.getWorldPosition(V()),V(0,1.4,1.6),.35),.7);mf(m,t,[[0,'wild',1],[.35,'kraft',1.1],[E*.6,'kraft',1.35]]);mf(u,t,[[0,'wild',1],[.45,'kraft',1.1],[E*.65,'kraft',1.35]]);ST(u,t,1);
    kamBahn(b,t,[[-1,[.10,1.36,3.05],[0,1.24,.4],38],[0,[.10,1.36,3.05],[0,1.24,.4],38],[E*.52,[.06,1.38,2.75],[0,1.27,.4],37],[E*.52+.0001,[-.02,1.44,2.0],[0,1.42,.4],43],[E,[0,1.45,1.80],[0,1.44,.4],42]],{schuettel:.004*k});R.ki.z.visible=false}},null,-2.0);
// ---------- 11 Knack! auf den Hosenboden
export const boden=(m,x,z,yaw,t,o={})=>{sitzt(m,[x,0,z],yaw,t,{hoehe:o.h??.115,beugen:.10,...o});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*(o.weit??.20),0,o.vor??.52),{drehung:.35,knie:m._r_(s*.45,.8,.5)})};
const knack=S('11_knack',8,b=>{const R=P.raum(b,{jahr:2,offen:true,kstuhl:true,licht:{von:[.9,3.0,-1.4],ziel:[0,.6,1.7],weite:3.2}}),m=L.nora(b),u=L.murat(b),ST=stirnband(b),KO=kollegen(b);R.re.dreh(0);const E=b.dauer,TB=.30,T1=b.zeit(9)-.10,T2=b.zeit(9,'ab');R.kakt=null;
  return t=>{venti(R,t);const v=t+.06,f=clamp(1-(.62*v+4.905*v*v)/.56,0,1),s=1-f,pr=t>TB?.05*exp(-(t-TB)*7)*abs(sin((t-TB)*16)):0,z=lerp(1.05,1.78,1-Math.pow(1-clamp(v/.36),2));
    const yn=PI-.22,ym=PI+.22;boden(m,-.37,z,yn,t,{h:.115+.50*f+pr,beugen:.10-.28*(f>0?1:0)*f-.10*puls(t,TB,.3)});boden(u,.40,z+.06,ym,t+1,{h:.115+.58*f+pr*.8,beugen:.10-.28*f-.10*puls(t,TB,.3)});
    const rp=mix(V(0,1.42,.72),V(.0,.70,1.30),1-Math.pow(1-clamp(v/.36),1.6)).add(V(0,pr*1.5+.02*s1(t,T1,T1+.3),0));R.re.position.copy(rp);R.re.rotation.set(-.10-.7*f,PI+.05*sin(t*2),.10*sin(t*1.7)+.5*f,'YXZ');R.re.updateMatrixWorld(true);
    amRand(m,'r',R.re,1,{dy:-.03});amRand(u,'l',R.re,-1,{dy:-.03});for(const [q,n,w] of [[m,'l',-1],[u,'r',1]])armMisch(q,n,()=>frei(q,n,[.48,.95,.30],[.6,.7,.3],[0,0,1],[.5,-.6,-.3],.1,{spreiz:.7}),()=>flach(q,n,V((q===m?-.52:.58),.012,z-.08),{finger:q._r_(w*-0+.3*(n==='l'?1:-1),0,1),flaeche:V(0,-1,0),ellbogen:q._r_((n==='l'?1:-1)*.6,.2,-.8)},.1,{spreiz:.4}),s1(t,.12,.34));
    const RR=rp.clone(),NK=m.k.kopf.getWorldPosition(V()),MK=u.k.kopf.getWorldPosition(V());m.schauFolge(t,[[-9,V(0,1.2,.2),.6],[T1,RR,.85,.22],[T1+.70,MK,.75,.22],[T1+1.35,RR,.85,.22],[T1+1.95,V(0,.95,.1),.6,.25]]);u.schauFolge(t,[[-9,V(0,1.2,.2),.6],[T1+.06,RR,.85,.22],[T1+.78,NK,.75,.22],[T1+1.45,RR,.85,.22]]);
    mf(m,t,[[0,'schreck',1.2],[T1,'baff',.9],[T2+.05,'platt',.9],[T1+1.35,'klagt',1]]);mf(u,t,[[0,'schreck',1.2],[T1,'baff',1],[T2+.05,'platt',.9],[T1+1.45,'klagt',1.1]]);ST(u,t,1);KO.setze(t,V(0,.9,1.6),{es:false});mf(KO.A,t,[[0,'baff',1.2]]);mf(KO.B,t,[[0,'baff',1.2]]);
    kamBahn(b,t,[[-1,[0,1.10,-.55],[0,.88,1.7],46],[.10,[0,1.10,-.55],[0,.86,1.7],46],[.5,[0,1.06,-.65],[0,.78,1.7],44],[E,[0,1.02,-.45],[0,.76,1.7],43]],{schuettel:.020*exp(-t*7)})}});
export default [kleben,kiste,kaktus,western,rennen,ziehen,knack];
