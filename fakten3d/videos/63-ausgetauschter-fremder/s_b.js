// Szenen 7 bis 12: Mila spottet, zweite Tür, Siegestanz
import {haltBecher,haltLoeffel,gustavSitzt,T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,kamA,KA,GX,GZ,SX,SZ,yawZu,tuerZug,tausch,mitlauf,bankgast,haltPlan,fremd,milaSteht,huefthand,mund,E,TW,TZ,TY} from './ort.js';
export const T2=21.55,TAUSCH=23.12;     // Filmzeit = innere Zeit der Tür + T2
// Die zweite Tür, F = Filmzeit. Dieselbe Funktion rechnet am Schluss die Wiederholung
export function zweiteTuer(b,{hinten=false,auf}={}){const r=P.platz(b,{rund:1,auf}),z=tuerZug(b),M=L.mila(b),A=L.fremdA(b),B=L.fremdB(b),H=L.hutmann(b),O=L.oma(b),Z=D.zeitung(b),pl=D.plan(b);
  const f=(F,{w1,w2,nah=0}={})=>{const q=F-T2,neu=F>=TAUSCH;r.tick(F);z(q,{blick:V(-3.5,1.5,.3)});
    // Mila: Hände in den Hüften, mustert, zeigt dann auf den Neuen
    const zg=s1(F,24.46,24.72)*(1-s1(F,25.38,25.60)),dr=.42+.10*s1(F,21.8,22.2)-.30*zg;milaSteht(M,F,{dreh:dr,huefte:[1,1-zg],op:{beugen:.03+.05*s1(F,22.7,23.3)-.02*zg+.03*exp(-(((F-24.2)/.12)**2)),drehen:-.12*zg}});
    if(zg>0){const Zt=V(SX,1.52,SZ+.1).add(V(.0,.02*sin(F*9)*(1-s1(F,25,25.6)),0));armMisch(M,'r',()=>haengt(M,'r'),()=>strecken(M,'r',Zt,{st:.94,f:.8,je:{zei:.03,mit:.78,rin:.86,kle:.86,dau:.55},fl:V(0,-1,.1)}),zg)}
    M.schauFolge(F,[[0,V(SX,1.62,SZ),.9],[21.95,V(1.0,1.60,-.1),.95,.25],[22.62,V(.32,1.66,TZ),.95,.3],[23.95,V(SX,1.74,SZ),.95,.2]]);
    mf(M,F,[[0,'schalk63',1],[22.1,'stutzt63',.6],[22.62,'prueft63',1.1],[24.0,'triumph63',1]]);if(w1)M.reden(w1.t,{worte:w1.w});
    const X=neu?B:A;if(hinten){const {u,w}=f.tausch(A,B,q,F);A.schau(u>.3?V(-3,1.2,-1):V(GX,1.55,GZ),.7);B.schau(w>.5?V(GX,1.55,GZ):V(-3,1.4,-.8),.7);haltPlan(B,pl,F,{C:[0,1.02,.27]});mf(A,F,[[0,'schalk63',1]]);mf(B,F,[[0,'nett63',1]]);return}
    A.visible=!neu;B.visible=neu;fremd(X,F,{schau:[[0,V(GX,1.55,GZ),.85],[19.8,V(GX-.2,1.2,GZ-.5),.7],[20.6,V(GX,1.55,GZ),.85],[21.75,V(E(q)+.15,1.6,-.2),.8,.2],[23.2,V(GX,1.55,GZ),.8,.01],[24.9,V(GX-.5,1.3,GZ),.7,.2],[25.5,V(GX,1.55,GZ),.8,.25]],mimik:neu?[[0,'nett63',1],[24.25,'erwischt63',1.1],[25.9,'grinst63',.8]]:[[0,'fragt63',1],[20.9,'nett63',1]],op:{beugen:.05}});
    const auf=neu?s1(F,24.75,25.05):0;haltPlan(X,pl,F,{hand:auf>0?'r':'lr',C:[-auf*.05,1.06,.33-.03*s1(F,21.3,21.6)+.05*s1(F,20.0,20.4)*(1-s1(F,21.3,21.7))]});if(auf>0)armMisch(X,'l',()=>kneif(X,'l',pl.rand(.03,.36),{finger:X._r_(-.7,.3,.6),flaeche:X._r_(-.45,.45,-.75),ellbogen:X._r_(.75,-.9,-.1)}),()=>frei(X,'l',[.25,1.40,.26],[.10,1,.1],[0,.05,1],[.7,-.8,-.1],.10,{spreiz:.35}),auf);
    H.visible=!neu;O.visible=neu;bankgast(b,neu?O:H,F,Z,{bl:neu?0:clamp((F-20.3)/.9)});
    kamA(b,F)};Object.assign(f,{schild:r.schild,tausch,z,M,A,B,H,O,Z});return f}
const TA=(b,f,F,w1)=>{f(F,{w1})};
const falle=S('10_falle',8,b=>{const f=zweiteTuer(b),W=b.worte(11).concat(b.worte(12).slice(0,5));
  return t=>{const F=t+19.67;f(F,{w1:F>23.9?{t,w:W}:null});
    // Erst völlig ruhig (Kamera A), dann Milas Gesicht, dann der ertappte Fremde mit der Bank dahinter
    if(F<24.62){b.fokus(F<21.9?f.A:F<24.1?f.M:f.B,{blende:.0022})}
    else if(F<25.56){const u=F-24.62;b.kamera([.62,1.66,-.62+.05*u],[.02,1.52,.72],36,{t});b.fokus(f.M,{blende:.006})}
    else{const u=s1(F,25.56,26.7);b.kamera([.50,1.66,1.35-.18*u],[-.02,1.60,-1.2],42,{t});b.fokus(f.B,{blende:.002})}
    mess(b,F<24.62?f.z.t.zeichen:F<25.56?f.schild:f.z.t.zeichen,t,'10')}},'Ein');
// ---------- Mila prustet am Laternenpfahl
const MLX=1.98,MLZ=1.12;
const klecksAuf=(b,m)=>{const k=b.netz(new T.SphereGeometry(1,24,16),b.mat('#f3a7b8',{rau:.5}));k.scale.set(.0085,.0075,.0055);return (an,gr=1,fall=0)=>{k.visible=an;if(!an)return;const {vor}=achsen(m);k.position.copy(haut(m,0,6.98,.002));k.quaternion.copy(m.k.kopf.getWorldQuaternion(new T.Quaternion()));k.scale.set(.0125*gr,.0115*gr,.0075*gr);if(fall>0){k.position.addScaledVector(vor,.12*fall);k.position.y-=4.905*fall*fall}}};
function milaPfahl(M,t,op={}){steh(M,MLX,MLZ,yawZu(MLX,MLZ,.2,.0),t,{neigen:-.05,...op})}
const prust=S('7_prust',6,b=>{const r=P.platz(b),M=L.mila(b),c=D.becher(b),l=D.loeffel(b,{klecks:true}),kl=klecksAuf(b,M),PR=b.zeit(6,'prustet'),G=L.gustav(b);D.tasche(b,G);let mu=V(),vo=V(0,0,1);
  const tr=b.teilchen(46,'punkt',(i,t)=>{const z=t-PR-.03-.10*zufall(i,1);if(z<0||z>.8)return null;const v=1.1+1.3*zufall(i,2),d=vo.clone().add(V(.7*(zufall(i,3)-.5),.55*(zufall(i,4)-.30),.7*(zufall(i,5)-.5))).normalize();return{p:[mu.x+d.x*v*z,mu.y+d.y*v*z-4.905*z*z,mu.z+d.z*v*z],s:.0022+.003*zufall(i,6),a:.9*(1-s1(z,.6,.8)),c:i%3?[.96,.68,.74]:[1,.94,.85]}},{boden:null});
  return t=>{r.tick(t);const p=s1(t,PR-.05,PR+.05),na=p*exp(-Math.max(0,t-PR)*2.2),la=s1(t,PR+.25,PR+.5),jit=.02*sin(t*26)*la;milaPfahl(M,t,{beugen:.04-.05*s1(t,PR-.35,PR-.05)*(1-p)+.22*na+jit,kopf:[.10*na+jit,0,.06*la]});gustavZeigtFern(G,t);
    M.schau(V(.1,1.58,.3),.6);mf(M,t,[[0,'schalk63',1],[PR-.62,'brust63',1.15,.35],[PR-.02,'lacht63',1.1,.08],[PR+.55,'lachzu63',.9,.3]]);
    mu=mund(M);const A=achsen(M);vo=A.vor.clone().add(V(0,-.12,0)).normalize();
    haltBecher(M,'l',c,M._p(.085,1.27+.01*sin(t*2),.25),{yaw:M.rotation.y-.25,auf:M._r_(.05,1,.10)});
    // Löffel: vom Mund weg, beim Prusten nach unten
    const Z0=mu.clone().addScaledVector(A.vor,.022).add(V(0,-.004,0)),Z1=M._p(-.10,1.33,.28),u=s1(t,PR-.75,PR-.40)*.55+p*.45;const Z=Z0.lerp(Z1,u);haltLoeffel(M,'r',l,Z,M._r_(.62,.12,-.45+.2*u));
    kl(t>PR+.06,1,t-PR-.88);b.kamera([.86+.05*t,1.60,.02+.05*t],[1.90,1.44,1.02],32-1.5*s1(t,0,2),{t,schuettel:.004*na});b.fokus(M,{blende:.012})}},'Studentin');
const gustavZeigtFern=(G,t)=>steh(G,-3,-3,0,t);
// ---------- Wie blöd kann man sein? Becher auf den Pfosten, auf Gustavs Platz
const PF=V(P.LAT.x-.62,.955,P.LAT.z+.25);
const bloed=S('8_bloed',7,b=>{const r=P.platz(b),M=L.mila(b),c=D.becher(b),l=D.loeffel(b),H=L.hutmann(b),Z=D.zeitung(b),W=b.worte(7).concat(b.worte(8).slice(0,6)),T1=b.zeit(8,'Versucht')-.05;
  return t=>{r.tick(t);bankgast(b,H,t+2,Z);
    if(t<T1){milaPfahl(M,t,{kopf:[0,.05*sin(t*7)*s1(t,.1,.4),.05*sin(t*3)],beugen:.03});M.schau(V(.0,1.62,.2),.75);mf(M,t,[[0,'spott63',1.1]]);haltBecher(M,'l',c,M._p(.11,1.27,.25),{yaw:M.rotation.y-.25,auf:M._r_(.05,1,.10)});{const w=.02*sin(t*9);haltLoeffel(M,'r',l,M._p(-.17,1.33+w,.34),M._r_(.10,.75,.60),{fi:M._r_(.3,.75,.55),fl:M._r_(.75,-.1,-.4)})}
      b.kamera([.80,1.60,.10],[1.90,1.45,1.05],31,{t});b.fokus(M,{blende:.012})}
    else{const z=t-T1,wi=s1(z,.15,.4)*(1-s1(z,1.2,1.42)),dr=lerp(-.35,.42,s1(z,.95,1.4));c.setze(PF);l.setze(PF.clone().add(V(.012,.055,.004)),V(.25,1,.12));
      milaSteht(M,t,{dreh:dr,huefte:[1,1-wi],op:{beugen:.02,neigen:.04*sin(z*9)*wi}});armMisch(M,'r',()=>huefthand(M,'r'),()=>frei(M,'r',[.34,1.34+.03*sin(z*17),.30],[-.1+.55*sin(z*17),.95,.1],[.35,.05,.95],[.8,-.9,-.1],.12+.2*(.5+.5*sin(z*17+1)),{}),wi);
      M.schauFolge(z,[[0,V(3.2,1.55,1.1),1],[1.05,V(SX,1.6,SZ),.9,.3]]);mf(M,t,[[0,'schalk63',1.1]]);const u=s1(z,.0,1.42);b.kamera([lerp(.82,KA[0].x,u),lerp(1.66,KA[0].y,u),lerp(2.02,KA[0].z,u)],[lerp(-.30,KA[1].x,u),lerp(1.52,KA[1].y,u),lerp(-.4,KA[1].z,u)],lerp(41,KA[2],u),{t,wackeln:.0015});b.fokus(M,{blende:.002})}
    M.reden(t,{worte:W})}});
// ---------- Siegestanz, Oma blättert hinten um
const tanz=S('11_tanz',13,b=>{const r=P.platz(b),M=L.mila(b),O=L.oma(b),Z=D.zeitung(b);
  return t=>{r.tick(t);bankgast(b,O,t,Z,{bl:clamp((t-.35)/.95)});const f=2.35,ph=t*f*PI,hu=abs(sin(ph)),se=sin(ph);steh(M,.04,.45,.30+.10*se,t,{tief:.035+.030*(1-hu),beugen:.02,neigen:.07*se,drehen:.14*se,becken:[0,-.12*se,-.05*se],kopf:[-.08+.05*hu,0,-.09*se]});for(const [n,s] of [['l',1],['r',-1]]){M.fuss(n,M._p(s*.14,.035*Math.max(0,s*se),.0),{spitze:.35*Math.max(0,s*se),drehung:.25});const h=.5+.5*sin(ph+(s>0?0:PI));if(s<0)frei(M,n,[.27,1.40+.22*h,.22],[-.10,1,.05],[-.9,.05,-.35],[.8,-.7,-.2],.95,{dau:.75});else huefthand(M,n)}
    M.schau(V(.45,1.62,3),.6);mf(M,t,[[0,'triumph63',1],[.75,'lachzu63',.85,.25],[1.35,'triumph63',1]]);b.kamera([1.05,1.60,2.70-.10*t],[.02,1.42,-.05],42,{t});b.fokus(M,{blende:.0016})}});
const du=S('12_du',14,b=>{const r=P.platz(b),M=L.mila(b),O=L.oma(b),Z=D.zeitung(b),T1=b.zeit(14,'vielleicht')-.08,T3=b.zeit(14,'auch')-.02;
  return t=>{r.tick(t);bankgast(b,O,t+1.7,Z);const st=1-s1(t,.0,.16);steh(M,-.02,.55,.16,.4,{tief:.03,neigen:.04*st,beugen:.02});for(const [n] of [['l'],['r']])frei(M,n,[.27,1.38-.03*s1(t,.2,.8),.24],[-.10,1,.05],[-.9,.05,-.35],[.8,-.7,-.2],.9,{dau:.75});
    M.schauFolge(t,[[0,V(.45,1.62,3),.6],[T1-.10,V(3.0,1.60,2.0),.55,.14],[T1+.17,V(-2.4,1.60,2.0),.62,.16],[T3,V(.42,1.62,2.6),.95,.16]]);mf(M,t,[[0,'triumph63',1],[.06,'starr63',1.15,.12]]);b.kamera([.42,1.60,2.45-.35*s1(t,.0,.9)],[-.0,1.555,.4],19,{t,wackeln:.001});b.fokus(M,{blende:.006})}});
export default{falle,prust,bloed,tanz,du};
