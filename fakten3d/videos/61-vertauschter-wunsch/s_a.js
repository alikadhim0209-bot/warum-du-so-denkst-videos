// Szenen 0 bis 6: Nieser, Tausch, Milo ahnt nichts, Topfberg, Name unter dem Glas, Kosten
import {T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,hook,L,D,F,gaeste,mf,S,steh,haengt,auge,mess,halteLoeffel,RAND,handAmRand,nieserPose,pollen,NIES,OX,OZ,PX,PZ,TH,TX,TZ,PY,TR,RT,TPH,TPR} from './ort.js';
// Kamera des ersten und letzten Bildes
export const KAM0=[[.05,1.30,1.80],[.05,1.245,-.5],41];
export const duckVon=z=>i=>{const v=.05*zufall(i,9);return .30+.70*s1(z,-.25+v,.22+v)-.75*s1(z,2.3+v*4,3.2+v*4)};
// Oma am Drehteller im ersten Bild (z wie beim Nieser)
export function omaLauert(O,r,z){steh(O,OX,OZ,-.12,z+8,{beugen:.17+.02*sin(z*2),neigen:-.02,drehen:-.10,kopf:[0,0,.05]});haengt(O,'l',{vor:.16});handAmRand(O,r,2.72+.03*sin(z*3));O.schauFolge(z+9,[[0,V(TX,1.05,.02),.55],[8.35,V(PX,1.5,-.4),.45,.2]]);mf(O,z+9,[[0,'schalk61',1.05]])}
const hatschi=S('0_hatschi',null,b=>{const r=F.fest(b,{wanne:false,gras:1500}),gg=gaeste(b,{hut:'hand'}),O=L.oma(b),P=L.pfeffer(b),tu=D.tuch(b),po=pollen(b),h=hook(b,'BEIM EIGENEN ENKEL!',{oben:.085,bis:3,breite:.94,akzent:'eigenen'});r.teller.setze(0);const M=O.teile.schuerze;
  return t=>{r.tick(t);po(t);nieserPose(P,tu,t);omaLauert(O,r,t);gg(t,{duck:duckVon(t),blick:V(-.2,1.3,0),starr:.3});const st=exp(-Math.max(0,t-NIES)*6)*s1(t,NIES-.03,NIES+.02),zu=.34*s1(t,NIES-.02,NIES+.45);
    b.kamera([KAM0[0][0],KAM0[0][1],KAM0[0][2]+zu],KAM0[1],KAM0[2],{t,wackeln:.002,schuettel:.010*st});b.cam.updateMatrixWorld(true);b.fokus(P,{blende:.010});h(t);mess(b,M,t,'0 Schürze')}});
const zack=S('1_zack',0,b=>{const r=F.fest(b,{wanne:false,gras:1500}),gg=gaeste(b,{hut:'hand'}),O=L.oma(b),P=L.pfeffer(b),tu=D.tuch(b),po=pollen(b),T0=b.zeit(0,'zack')-.04,T1=T0+.78,TV=b.zeit(0,'vertauscht'),M=O.teile.schuerze;
  return t=>{const z=t+.88;r.tick(z);po(z);nieserPose(P,tu,z);// Halbe Runde: Ruck an der Hand, dann läuft der Teller aus und rastet weich ein
    const u=clamp((t-T0)/(T1-T0)),w=-PI*(u<=0?0:1-Math.pow(1-u,2.1))-.05*exp(-Math.max(0,t-T1)*7)*sin((t-T1)*22)*(t>T1?1:0);r.teller.setze(w);
    const an=s1(t,T0-.45,T0-.05),weg=s1(t,T0+.24,T0+.62),hal=s1(t,T0+.9,T0+1.4);
    steh(O,OX,OZ,-.12,t+8.9,{beugen:.17-.10*weg+.05*an*(1-weg),neigen:-.02,drehen:-.10+.16*s1(t,T0,T0+.18)*(1-weg),kopf:[-.03*hal,0,.05-.12*hal]});
    haengt(O,'l',{vor:.16});const am=()=>handAmRand(O,r,2.72+.22*an+Math.max(w,-.80));
    // danach verschwindet die Hand unschuldig an der Hüfte
    armMisch(O,'r',am,()=>frei(O,'r',[.27,1.06,.10],[-.3,-.75,.55],[-.95,0,-.2],[.9,.1,-.7],.35),weg);
    O.schauFolge(t+9,[[0,V(TX,1.05,.02),.6],[9+T0-.7,V(PX,1.5,-.4),.5,.2],[9+T0-.2,V(TX,1.05,.02),.6,.2],[9+T0+.75,V(1.4,2.25,.8),.85,.3],[9+T0+2.0,V(.3,1.45,1.6),.7,.25]]);mf(O,t+9,[[0,'schalk61',1.05],[9+T0+.62,'unschuld61',1.1,.2],[9+T0+2.05,'zwinkern',.9,.15]]);
    gg(z,{duck:duckVon(z),blick:V(-.2,1.3,0),starr:.3});
    kamBahn(b,t,[[0,[.36,1.21,1.34],[.18,1.17,-.15],44],[T0-.62,[.35,1.20,1.26],[.178,1.16,-.15],44],[T0-.14,[.33,1.155,.99],[.055,1.015,-.02],40],[T1+.02,[.33,1.155,.96],[.055,1.015,-.02],40],[T1+.72,[.26,1.27,1.44],[.21,1.225,-.3],40],[b.dauer,[.24,1.28,1.34],[.21,1.235,-.3],40]],{wackeln:.002});
    b.fokus(t<T0-.4?O:t<T1+.35?V(TX,1.05,.09):O,{blende:.016});mess(b,M,t,'1 Schürze')}},'Preisrichter');
// ---------- Milo hüpft, Oma legt den Finger an die Lippen
export function hopp(t,per=.62,h=.13){const u=((t%per)+per)%per/per,flug=2*Math.sqrt(2*h/9.81)/per,f=u<flug?u/flug:0,y=u<flug?4*h*f*(1-f):0,ho=u>=flug?sin(PI*(u-flug)/(1-flug)):0;return{y,ho,luft:u<flug?sin(PI*f):0}}
export function miloHuepft(m,ko,t,{x=0,z=.72,yaw=0,k=1,seite=1}={}){const H=hopp(t);m.position.set(x,H.y*k,z);m.rotation.set(0,yaw+.10*sin(t*3)*k,0);m.updateMatrixWorld(true);m.pose({beugen:.03+.10*H.ho*k,tief:.02+.055*H.ho*k,atem:sin(t*3),neigen:.05*sin(t*5)*k,kopf:[-.10*H.luft*k,0,.06*sin(t*5)*k]});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*.10,0,s*.02),{spitze:.5*H.luft*k,drehung:.12});
  // rechte Hand hält den Kochlöffel hoch, linke Faust jubelt
  const S=m.scale.x,P=m._p(-.235,1.36+.10*H.luft,.30),ax=m._r_(-.22+.10*sin(t*6),1,.06).normalize();if(ko){ko.position.copy(P);ko.quaternion.setFromUnitVectors(V(0,1,0),ax);ko.updateMatrixWorld(true);umfass(m,'r',P.clone().addScaledVector(ax,-.02),{achse:ax,flaeche:m._r_(.15,0,1),ellbogen:m._r_(-.45,-1,-.1)},{r:.0105,f:.80,dau:.8})}
  frei(m,'l',[.25,1.36+.12*H.luft,.27],[-.05,1,.12],[-.6,0,.8],[.45,-1,-.1],.92,{dau:.8})}
const enkel=S('2_enkel',1,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b),P=L.pfeffer(b),tu=D.tuch(b),M=L.milo(b),ko=D.kochloeffel(b),W=O.teile.schuerze;
  return t=>{r.tick(t+5);steh(P,PX-.10,PZ,.1,t+3,{beugen:.18,kopf:[.18,0,0]});{const C=mund(P).add(V(0,.02,.05));tu.knaeuel(C,.062,t,V(0,0,1));for(const [n,s] of [['l',1],['r',-1]])flach(P,n,C.clone().add(P._r_(s*.055,-.015,.0)),{finger:P._r_(-s*.45,.8,.35),flaeche:P._r_(-s,.05,-.25),ellbogen:P._r_(s*.8,-.9,0)},.45,{dau:.4})}mf(P,t,[[0,'niesen',.6]]);
    steh(O,OX+.02,OZ,-.08,t+4,{beugen:.16,neigen:-.05,kopf:[.05,0,.08]});haengt(O,'l',{vor:.16});const f=s1(t,.15,.45),psst=s1(t,1.0,1.15);armMisch(O,'r',()=>frei(O,'r',[.27,1.06,.10],[-.3,-.75,.55],[-.95,0,-.2],[.9,.1,-.7],.35),()=>{kuppe(O,'r',mund(O).add(O._r_(0,-.004,.014)),{finger:O._r_(.32,.95,-.05).normalize(),flaeche:O._r_(.55,-.05,-.85).normalize(),ellbogen:O._r_(-.8,-.8,.1)})},f);
    O.schauFolge(t,[[0,V(-.2,1.2,.9),.6],[.35,V(.05,1.25,2.4),.7,.25]]);mf(O,t,[[0,'schalk61',1],[.25,'pst61',1.1,.2]]);
    miloHuepft(M,ko,t+.12,{x:-.13,z:.50,yaw:.06});M.schau(V(-.3,1.5,2.5),.5);mf(M,t,[[0,'strahl61',1.35]]);gg(t,{klatsch:0,blick:V(-.3,1.2,.6)});
    kamBahn(b,t,[[0,[.10,1.24,1.98],[.10,1.19,-.3],43],[b.dauer,[.13,1.25,1.84],[.12,1.21,-.3],42]]);b.fokus(t<.30?M:O,{blende:.012});mess(b,W,t,'2 Schürze')}});
const milos=S('3_milos',2,b=>{const r=F.fest(b,{wanne:false,krug:true}),gg=gaeste(b),M=L.milo(b),ko=D.kochloeffel(b);
  return t=>{r.tick(t+7);miloHuepft(M,ko,t+.2,{x:.0,z:.80,yaw:-.04,k:.55});const s=s1(t,1.55,1.8);M.schauFolge(t,[[0,V(.5,1.25,2.6),.55],[.7,V(.0,1.25,2.6),.6,.25]]);mf(M,t,[[0,'froh61',1.2],[.9,'strahl61',1.4,.25],[1.70,'lacht61',1.2,.2]]);gg(t,{klatsch:i=>s1(t,.1+.1*i,.4+.1*i),blick:M._p(0,1.3,0)});
    kamBahn(b,t,[[0,[.14,1.20,2.62],[-.05,1.14,.6],37],[b.dauer,[.08,1.19,2.16],[-.05,1.17,.6],37]]);b.fokus(M,{blende:.013})}});
// ---------- Topfberg
const berg=S('4_topfberg',3,b=>{const r=F.fest(b,{zeichen:'wanne',kiste:false,krug:true,ziel:[1.4,.6,-.2],weite:2.4,grasmitte:[1.4,0,-1.2]}),bu=D.buerste(b),W=r.wanne.children[0];const TB=b.zeit(3,'Topfberg');bu.position.set(F.WANNE[0]-.33,F.WANNE[1]+.395,F.WANNE[2]+.13);bu.rotation.set(.28,.65,.50);
  const mm=D.marmeladeMat('gold'),tr=b.netz(new T.SphereGeometry(1,20,14),mm,[0,0,0]);
  return t=>{r.tick(t+9);const g=.45+1.5*s1(t,TB-.35,TB)*exp(-Math.max(0,t-TB)*.8);r.wanne.wackel(t,g);// Tropfen fällt vom oberen Topf in den Schaum
    const f=t-(TB-.55),q=r.wanne.oben.localToWorld(V(.02,-.005,.088));const y=q.y-4.905*Math.max(0,f)**2;tr.position.set(q.x,y,q.z+.012);const k=clamp((f+.6)/.6);tr.scale.set(.008*k,.011*k*(f>0?1.25:1),.008*k);tr.visible=y>F.WANNE[1]+.62;
    kamBahn(b,t,[[0,[1.38,.98,2.32],[1.60,.80,.1],35],[.9,[1.40,1.00,2.20],[1.60,.83,.1],35],[b.dauer,[1.47,1.08,1.98],[1.62,.835,.1],35]]);b.fokus(V(1.62,.9,.2),{blende:.012});mess(b,W,t,'4 Wanne')}});
// ---------- Omas Name unter dem Glas, Finger an der Schleife
const omatopf=S('5_omatopf',4,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b,{zeichen:false});const T2=b.zeit(4,'Siegerschleife')-.45;
  return t=>{r.tick(t+12);const k=s1(t,T2+.05,T2+.40),z=.10*sin(PI*s1(t,T2+.45,T2+.95));r.schleife.rotation.y=lerp(.32,0,s1(t,T2+.45,T2+.95));
    steh(O,OX+.06,OZ+.075,-.10,t+2,{beugen:.65,neigen:.02,drehen:-.10,kopf:[-.13,0,.05],tief:.04});flach(O,'l',V(.60,TH+.006,-.14),{finger:V(-.25,-.1,1).normalize(),flaeche:V(0,-1,0),ellbogen:O._r_(.8,.1,-.7)},.12);
    const Z=r.schleife.localToWorld(V(.060,.030,-.008));kuppe(O,'r',Z.clone().add(V(.10,.07,-.04).multiplyScalar(1-k)),{finger:V(-.62,-.42,.66).normalize(),flaeche:V(-.35,-.85,-.35).normalize(),ellbogen:O._r_(-.75,.15,-.5)});
    O.schauFolge(t,[[0,V(.1,1.0,.1),.55],[.8,V(.2,1.0,.8),.75,.3],[T2+.4,V(.12,.85,.25),.6,.25]]);mf(O,t,[[0,'schalk61',1.1],[T2+1.0,'zwinkern',.8,.2]]);gg(t,{blick:V(0,1.1,0)});
    kamBahn(b,t,[[0,[.085,.834,.214],[.118,1.075,.045],60],[T2-.0601,[.078,.834,.216],[.122,1.075,.040],60],[T2-.06,[-.085,.945,.89],[.16,1.045,-.05],51],[T2+.45,[-.10,.95,.84],[.165,1.045,-.05],51],[b.dauer,[-.11,.96,.81],[.17,1.045,-.05],51]],{wackeln:.0012});b.fokus(t<T2-.06?V(.1,1.0,.1):V(.12,.95,.2),{blende:.012})}});
// ---------- Aber halt: Pfeffer muss kosten
const halt=S('6_kosten',5,b=>{const r=F.fest(b,{wanne:false}),gg=gaeste(b),O=L.oma(b),P=L.pfeffer(b),tu=D.tuch(b),lo=D.loeffel(b,{last:'rosa'}),A=b.zeit(6,'Pfeffer')-.06,K=b.zeit(6,'kosten'),W=O.teile.schuerze;const X=V(TX,PY+TPH-.022,RT);
  return t=>{r.tick(t+14);const zu=s1(t,.05,.55);
    steh(P,PX+.02*s1(t,A,K),PZ,.10+.25*s1(t,A-.1,K),t+2,{beugen:.04+.17*s1(t,A,K),drehen:.12*s1(t,A,K),kopf:[-.03,0,0]});
    // rechts: Tuch in die Innentasche; links: Finger hoch, dann der winzige Löffel
    const C=mix(P._p(-.02,1.32,.24),P._p(.055,1.235,.135),zu);if(t<A+.15){tu.visible=true;tu.knaeuel(C,.055*(1-.55*zu),t,P._r_(0,0,1))}else tu.visible=false;
    const el=P._r_(-.8,-.7,.05);armMisch(P,'r',()=>flach(P,'r',C.clone().add(P._r_(-.045,-.01,.02)),{finger:P._r_(.82,.35,-.25),flaeche:P._r_(.35,-.1,-.9),ellbogen:el},.42,{dau:.35}),()=>haengt(P,'r'),s1(t,.62,1.0));
    lo.visible=t>=A-.001;if(t<A){frei(P,'l',[.27,1.46+.01*sin(t*9),.20],[-.05,1,.12],[-.55,0,.85],[.75,-.8,.1],.9,{zei:.02,dau:.7})}
    else{const rein_=s1(t,K-.42,K),raus_=s1(t,K+.35,K+.85),tief=rein_*(1-raus_);const Z=mix(V(X.x-.03,X.y+.17,X.z-.01),X,tief),vor=mix(V(.45,-.52,.62),V(.32,-.85,.42),tief).normalize(),auf=V(.55,.6,.5);lo.zeigLast(t>K+.1);halteLoeffel(P,'l',lo,Z,vor,{auf,fi:vor.clone().add(V(0,.10,0)).normalize(),fl:V(-.75,-.35,-.4).normalize(),ell:P._r_(.8,-.6,-.2),u:.60})}
    P.schauFolge(t,[[0,V(.2,1.5,2),.6],[A,V(TX,1.1,.1),.75,.2],[K+.9,V(.1,1.45,2),.6,.3]]);mf(P,t,[[0,'streng61',1],[A,'wichtig61',1.1,.2]]);
    steh(O,OX+.08,OZ,-.12,t+3,{beugen:.06+.07*s1(t,K,K+.4),kopf:[.02,0,.03]});haengt(O,'l');haengt(O,'r');O.schauFolge(t,[[0,V(-.3,1.55,-.4),.6],[A+.2,V(TX,1.12,.1),.75,.25],[K+.75,V(-.2,1.5,-.2),.6,.2]]);mf(O,t,[[0,'schalk61',1.1],[K-.10,'broeckel61',1.1,.35],[K+.5,'schreck61',.9,.3]]);gg(t,{blick:V(-.1,1.3,-.2)});
    kamBahn(b,t,[[0,[.06,1.46,1.02],[-.16,1.42,-.5],40],[A-.0001,[.05,1.46,.98],[-.16,1.42,-.5],40],[A,[.02,1.42,.94],[.155,1.27,-.10],49],[b.dauer,[-.01,1.42,.86],[.17,1.29,-.10],48]]);b.fokus(t<A?P:t<K+.55?V(TX,1.12,.1):O,{blende:.012});if(t>A)mess(b,W,t,'6 Schürze')}});
export default [hatschi,zack,enkel,milos,berg,omatopf,halt];
