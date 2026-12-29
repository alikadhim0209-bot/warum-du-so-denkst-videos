import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,F,S,haeng,wo,steh,geh,Q,mess,nick,pulse,nach,hz,schnitt,kopfP,mf,SX} from './platz.js';
import {blase} from './blase.js';import {dorf,korb,TORX,TOP} from './hecke.js';
const NX=TORX+.03,NZ=-.36; // Nachbar hinter dem Tor
const frau=(b)=>{const f=L.dorffrau(b),k=korb(b);const st=(t,yaw,o={})=>{steh(f,-.62,.82,yaw,t,{beugen:.04,...o});const G=f._p(-.30,.80,.10);umfass(f,'r',G,{achse:f._r_(0,0,-1),flaeche:f._r_(0,1,0),ellbogen:f._r_(-.9,-.3,-.6)},{r:.011,f:.85,dau:.6});k.position.copy(G).add(V(0,-.36,0));k.rotation.y=yaw+PI/2+.04*sin(t*2)};return{f,k,st}};
// Unterarm locker auf dem Tor
const auflegen=(m,n,x)=>{flach(m,n,V(x,TOP+.012,.085),{finger:V(n==='l'?-.85:.85,-.05,.35).normalize(),flaeche:V(0,-1,0),ellbogen:V(n==='l'?.8:-.8,-.4,-.7)},.18,{spreiz:.12})};
export default [
// ---- Bild 1 rückwärts, Rand wird Blase, Rückfahrt: alles nur erzählt. Falsch! Du hast nur ein Gerücht gesehen.
S('falsch2',29,'Falsch!',0,-.92,async b=>{const O=dorf(b),n=L.nachbar(b),fr=frau(b),Bl=await blase(b);const TF=b.zeit(29,'Falsch!'),Tg=b.zeit(30,'Gerücht'),Tn=b.zeit(30,'nur'),TE=b.dauer,TP=Tg+.10;const ORT=[TORX+.02,2.70,-.30],HB=2.02;
  const fe=b.teilchen(30,'zettel',(i,t)=>{const a=t-TP;if(a<0||a>.95)return null;const w=i/30*6.283,v=1.5+1.2*zufall(i,1),r=.45+v*(1-exp(-a*4))/4;return{p:[ORT[0]+cos(w)*r*1.15,ORT[1]+sin(w)*r-1.6*a*a,ORT[2]+.1+.3*zufall(i,2)*a],s:.030+.030*zufall(i,3),a:1-stufe(.55,.95,a),c:[1.0,.95,.82],r:i+a*7}});
  return t=>{const zu=stufe(TF-.30,TF+.55,t);kamBahn(b,t,[[0,[.05,1.60,3.95],[.02,1.72,-.2],41,0],[TF+.1,[.05,1.60,3.95],[.02,1.72,-.2],41,0],[TF+.9,[.03,1.56,4.35],[.02,1.70,-.2],41,0],[TE,[.0,1.54,4.15],[.02,1.67,-.2],41,0]]);
    // Nachbar: raunt der Dorffrau zu, schiebt mit den Armen einen riesigen Stein
    const sch=stufe(TF+.55,TF+.95,t)*(1-stufe(TP-.05,TP+.12,t)),er=stufe(TP,TP+.10,t);steh(n,NX,NZ,-.42,t,{beugen:.20-.16*er+.03*sin(t*5)*sch,neigen:-.10*(1-er),drehen:.05*sin(t*2)});
    const st=sin(t*5.2);for(const [h,s] of [['l',1],['r',-1]]){const L1=()=>auflegen(n,h,NX+s*.20-.05),S1=()=>{n.hand(h,n._p(s*.17,1.20,.40+.06*st),{finger:n._r_(-s*.05,1,.15),flaeche:n._r_(-s*.05,.05,1),ellbogen:n._r_(s*.8,-.8,-.2)});n.finger(h,.12,{spreiz:.35})},H1=()=>{n.hand(h,n._p(s*.27,1.44,.24),{finger:n._r_(s*.15,1,.1),flaeche:n._r_(-s*.2,0,1),ellbogen:n._r_(s*.8,-.8,-.2)});n.finger(h,.10,{spreiz:.5})};if(er>0)armMisch(n,h,S1,H1,er);else armMisch(n,h,L1,S1,sch)}
    n.schauFolge(t,[[0,kopfP(fr.f),.85],[TP+.02,V(ORT[0],2.5,.4),.8,.12],[TP+.55,b.cam.position.clone(),.7,.22]]);mf(n,t,[[0,'tratsch'],[TP,'schreck',1,.09],[TP+.5,'verlegen',1,.2]]);n.mund?.(t);
    fr.st(t,PI-.62,{beugen:.06-.06*er});fr.f.schauFolge(t,[[0,kopfP(n),.85],[TP+.05,V(ORT[0],2.6,-.2),.85,.15]]);mf(fr.f,t,[[0,'staunt']]);
    // Blase
    const da=t<TP+.05;Bl.q.visible=da;if(da){Bl.zeichen(1-stufe(TF-.25,TF-.05,t));Bl.rechne(t<TF?1.30-1.28*t/TF:.02+.20*(1-cos((t-TF)*2.4)));const po=clamp((t-TP+.02)/.07);Bl.lege(t,{voll:1-zu,rund:stufe(.18,TF+.10,t),ort:[ORT[0]+.02*sin(t*1.7),ORT[1]+.02*sin(t*2.1),ORT[2]],hoch:HB,skal:1+.16*po})}
    const kp=kopfP(n),pk=i=>stufe(TF+.42-i*.05+.0,TF+.60-i*.05,t)*(t<TP?1:0);Bl.punkte([[[kp.x+.05,2.02,NZ+.10],.026],[[kp.x+.12,2.085,NZ+.10],.038],[[kp.x+.03,2.165,NZ+.10],.052]],[pk(0),pk(1),pk(2)]);
    b.fokus(n.k.kopf,{blende:.22*stufe(TF+.4,TF+.7,t)});mess(b,O.zeichen,t,'Tor')}}),
// ---- „Pst! Hast du schon gehört?“ Neue Blase wächst auf uns zu = Bild 1
S('pst',31,'„Pst!',0,null,async b=>{const O=dorf(b),n=L.nachbar(b),fr=frau(b),Bl=await blase(b);const Th=b.zeit(32,'Hast'),Tg=b.zeit(32,'gehört'),TE=b.dauer,TB=Tg-.12,TV=TE-.62;
  return t=>{kamBahn(b,t,[[0,[.10,1.60,3.45],[.20,1.38,-.2],36,0],[Th,[.12,1.60,3.25],[.20,1.38,-.2],36,0],[TE,[.13,1.60,3.10],[.20,1.38,-.2],36,0]]);
    const vor=stufe(-.05,.35,t),pst=stufe(.02,.24,t)*(1-stufe(Th+.05,Th+.30,t)),ho=stufe(Th+.02,Th+.42,t);steh(n,NX,NZ,.06,t,{beugen:.12+.14*vor+.015*sin(t*3),neigen:.05*sin(t*1.8)});
    n.schau(b.cam.position.clone(),.9);n.updateMatrixWorld(true);auflegen(n,'l',NX+.24);
    const pf=()=>{const M=mund(n),A=achsen(n);kuppe(n,'r',M.clone().addScaledVector(A.vor,.012).addScaledVector(A.auf,.006),{finger:A.auf.clone().addScaledVector(A.vor,-.10).addScaledVector(A.li,.12).normalize(),flaeche:A.vor.clone().negate().addScaledVector(A.li,.45).normalize(),ellbogen:n._r_(-.75,-.75,.1)})},ohr=()=>{const A=achsen(n),M=mund(n);n.hand('r',M.clone().addScaledVector(A.li,-.075).addScaledVector(A.auf,-.130).addScaledVector(A.vor,.045),{finger:A.auf.clone().addScaledVector(A.vor,.30).addScaledVector(A.li,-.05).normalize(),flaeche:A.li.clone().addScaledVector(A.vor,-.30).normalize(),ellbogen:n._r_(-.8,-.8,.05)});n.finger('r',.16,{spreiz:.05,dau:.1})},au=()=>auflegen(n,'r',NX-.24);
    if(ho>0)armMisch(n,'r',pf,ohr,ho);else armMisch(n,'r',au,pf,stufe(.0,.22,t));
    mf(n,t,[[0,'pst'],[Th,'tratsch',1,.2]]);n.reden(t,{worte:[...b.worte(31),...b.worte(32)]});
    fr.st(t,PI-.62+.5*stufe(0,.5,t),{});fr.f.schau(b.cam.position.clone(),.6*stufe(.1,.5,t));mf(fr.f,t,[[0,'neugier']]);
    const da=t>TB;Bl.q.visible=da;const kp=kopfP(n);if(da){Bl.zeichen(stufe(.55,.95,clamp((t-TV)/(TE-TV-.09))));Bl.rechne(Math.max(0,.20*(TE-t)));const g=stufe(TB,TB+.16,t)*(1+.12*nach(t,[TB+.12],9,22)),w=clamp((t-TV)/(TE-TV-.09)),w1=clamp(w/.75),v=w1*w1*(3-2*w1);Bl.lege(t,{voll:v,rund:1-stufe(.55,1,w),ort:[kp.x+.15,2.14,-.05],hoch:.88,skal:Math.max(.02,g)})}
    const pk=i=>stufe(TB-.16+i*.05,TB-.08+i*.05,t)*(1-stufe(TV+.05,TV+.2,t));Bl.punkte([[[kp.x+.15,1.79,.02],.015],[[kp.x+.185,1.825,.02],.021],[[kp.x+.20,1.875,.02],.027]].map(([p,r],i)=>[p,r]),[pk(0),pk(1),pk(2)]);
    b.fokus(n.k.kopf,{blende:.45*(1-stufe(TV,TE-.2,t))+.02});mess(b,O.zeichen,t,'Tor')}}),
];
