// Bilder 1–5: er platzt heraus, „Nur Stroh!“, der Ellbogen bricht ein, die Kuh ist schuld
import {T,V,W,S,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,wisch,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,OR,ST,mf,wo,steh,mess,nick,pulse,feder,beb,kopfP,schultern,arme,huefte,leg,setz,ZA,ZE,luecke,cam,wind,H,HR,hmix,look,reden,kuh,kuhLebt,LO,LR,KA,kanneAuf,geheim,kuhAn,mitTasse,faehrt,lenker,kopfstroh,blicke,blick,Pw,wurf,ENDE} from './platz.js';
// ---------- das Ausbruchsbild (Bild 0 und letztes Bild): a = Sekunden seit dem Durchbruch
export const KAM0={p:[.05,1.12,1.40],q:[.045,1.50,.30],f:62};
export function ausbruchPose(m,tas,a){const v=stufe(-.16,.10,a),n=feder(a,.05,.10,17,5),z=lerp(-.05,.36,v)+n*.25;wo(m,LO[0]+.02,z,-.12,.44);m.pose({tief:.34-.06*n,becken:[lerp(.2,.42,v),0,0],beugen:lerp(.4,.74,v)+n*.4,kopf:[lerp(.2,-.74,v)-.2*n,.06,.07+.05*sin(a*9)*exp(-Math.max(0,a)*2)],drehen:.08,atem:sin(a*3)});m.fuss('l',m._p(.12,0,.04));m.fuss('r',m._p(-.12,0,-.10));m.updateMatrixWorld(true);
  const w=.03*sin(a*13)*exp(-Math.max(0,a)*1.5);mitTasse(m,tas,m.position.clone().add(V(-.36,.99+w+.05*v,.42+.04*v)),{a:V(-.10+w*2,1,.12).normalize(),fl:V(.95,.05,.05),ell:V(-.9,-.9,.0)});
  frei(m,'l',[.40+.02*w,1.06+.20*v+w,.40],[.35,.85,.35],[-.1,.1,1],[.9,-.5,-.2],.12,{spreiz:.55})}
export function rahmenBild(b,{zeit='morgen',wand=true}={}){const O=OR.feld(b,{zeit,wand,loch:false,weite:5,ziel:[-.8,1.1,1],nah:[0,1.4],halme:2200,gw:[4,3]});return O}
export default [
S('platzt',null,null,0,0,b=>{look(b);const O=rahmenBild(b),lo=geheim(b),m=L.bauer(b),tas=D.tasse(b),ka=kanneAuf(b),k=kuhAn(b,1.62,.30,-PI/2),h=hook(b,'Da wohnt\njemand?!',{oben:.088,bis:1.18,breite:.52,akzent:'jemand?!'}),n=L.nachbarin(b),r=D.rad(b),hf=ST.haufen(b,[.50,.33,.40],{n:1300}),hb=ST.haufen(b,[.62,.20,.42],{n:700,saat:5});
  ST.ausbruch(b,300,[LO[0],LO[1],.05],i=>-.16,{v:4.6,breit:1.25,vor:.8,frei:(P,i)=>{const c=V(KAM0.p[0],KAM0.p[1],KAM0.p[2]),d=V(...P).sub(c),l=d.length();return l<.42}});ST.ausbruch(b,150,[LO[0],LO[1]+.3,.1],i=>-.05+.35*zufall(i,5),{v:2.4,breit:1.1,vor:.5,saat:4});b.staubwolke([LO[0],LO[1]-.5,.1],{start:-.4,groesse:.35,n:8,farbe:'#d9b878'});
  const T1=b.zeit(1,'Aus')-.05,TH=b.zeit(1,'Bauer')+.02,TL=b.zeit(1,'Schlafanzug')+.10,TE=b.dauer,TS=TL+.62,fall=.46,TA=TL-fall;kopfstroh(b,m,T1+.35,34);kopfstroh(b,m,TL,22,5);b.staubwolke([.3,.03,.95],{start:TL,groesse:.30,n:12,farbe:'#c9a878'});
  const hoch=.62;
  return t=>{hf.visible=t<T1;hf.position.set(LO[0]+.14,.60,.40);hb.visible=!hf.visible;hb.position.set(LO[0]+.55,0,.12);lo.stell(0,.04);k.position.x=t<T1?1.50:2.15;k.position.z=t<T1?.52:.95;ka.rotation.y=t<T1?.36:.10;ka.position.x=ka.kl.position.x=t<T1?-.155:KA[0];kuhLebt(k,t,{gier:.10+.12*stufe(T1,T1+.4,t),kau:1,kopf:.05});
    if(t<T1)ausbruchPose(m,tas,t);
    else if(t<TA){ // auf den Rand steigen: rechter Stiefel auf die Kante, schüttelt das Stroh ab, richtet sich auf, geht in die Hocke
      const x=t-T1,sch=s1(t,T1+.28,T1+.42)*(1-s1(t,T1+.95,T1+1.1)),u=s1(t,T1,T1+.35),ho=s1(t,TA-.30,TA-.02);wo(m,LO[0]+.02,lerp(.10,.02,u),-.10+.25*u,lerp(.42,hoch,u));m.pose({tief:lerp(.24,.30,u)+.12*ho,beugen:lerp(.86,.55,u)+.16*ho,kopf:[-.40,.30*sch*sin(x*25),.18*sch*sin(x*25+1)],atem:sin(t*3)});m.fuss('l',m._p(.12,0,.02+.10*u),{knie:m._p(.25,.6,1)});m.fuss('r',m._p(-.12,0,.02+.06*u),{knie:m._p(-.25,.6,1)});m.updateMatrixWorld(true);
      mitTasse(m,tas,m._p(-.34,1.16+.04*sin(x*5),.36),{a:V(.03*sin(x*9),1,0),ell:m._r_(-.9,-.6,0)});
      const an=[LO[0]+LR[0]*.93,LO[1]+.18,.06];frei(m,'l',[.42,.98+.03*sin(x*7),.22],[.5,.5,.6],[-.3,0,-1],[.9,-.3,-.4],.3,{spreiz:.35});
      wind(m,[.02*sch*sin(x*25),0,0],t)}
    else if(t<TL){const a=t-TA,y0=hoch-.02,vy=(0-y0+4.905*fall*fall)/fall,y=y0+vy*a-4.905*a*a,u=a/fall;wo(m,LO[0]+.02+.10*u,lerp(.02,.92,u),.15,Math.max(0,y));m.pose({tief:.16-.06*sin(PI*u),beugen:.36,kopf:[-.2,0,0]});m.fuss('l',m._p(.16,.02+.10*sin(PI*u),.16*sin(PI*u)),{spitze:.3*sin(PI*u)});m.fuss('r',m._p(-.16,.02+.14*sin(PI*u),-.02),{spitze:.5*sin(PI*u)});m.updateMatrixWorld(true);mitTasse(m,tas,m._p(-.42,1.36,.26),{ell:m._r_(-.9,-.6,-.1)});frei(m,'l',[.55,1.45,.15],[.7,.7,.1],[0,-.2,1],[.7,-.6,-.4],.1,{spreiz:.6});wind(m,[0,.05,0],t)}
    else{const x=t-TL,sq=.17*exp(-x*5.5)*cos(x*9),st=s1(t,TL+.30,TL+.62),se=s1(t,TS+.05,TS+.25);wo(m,LO[0]+.12,.92,.15-.35*se);m.pose({tief:.015+Math.max(-.01,sq),beugen:.30*exp(-x*5)+.02-.08*st+.05*se,kopf:[-.12*st*(1-se)+.03,0,.06*st],atem:sin(t*3),drehen:.06*sin(t*2)*st});m.fuss('l',m._p(.15,0,.03));m.fuss('r',m._p(-.15,0,0));m.updateMatrixWorld(true);
      mitTasse(m,tas,m._p(lerp(-.42,-.27,st),lerp(1.36-.10*exp(-x*6),1.17,st),lerp(.26,.33,st)),{a:V(.12*exp(-x*4)*sin(x*18),1,0),ell:m._r_(-.9,-.6,-.1)});
      H(m,hmix([[.55,1.45,.15],[.7,.7,.1],[0,-.2,1],[.7,-.6,-.4],.1,{spreiz:.6}],[[.235,1.00,.06],[-.5,-.5,.6],[-.85,.1,-.5],[1,0,-.55],.25],st))}
    mf(m,t,[[0,'jubel',1.25],[T1+.25,'klemmt',.7,.10],[T1+1.0,'froh',1,.2],[TA-.05,'kapiert',.8,.1],[TL+.18,'sieg',1.1,.18],[TS+.12,'grossauge',1.1,.10],[TS+.55,'starrlaechel',1,.2]]);
    if(t<T1)m.schau(V(...KAM0.p),.9);else blicke(m,t,[[0,V(.3,1.2,3),.7],[TL+.2,V(-.2,1.5,4),.7,.2],[TS,V(-2.6,1.3,2.6),.95,.16]]);m.gl();
    // ihr Schatten rollt heran
    const w=s1(t,TS-.75,TE+.35);const X=lerp(-4.4,-1.75,Math.min(1,w*1.05));n.visible=r.visible=t>TS-.8;if(n.visible){faehrt(n,r,X,2.75,PI/2,X+5,t);mf(n,t,[[0,'verdutzt']]);n.gl()}
    if(t<T1-1e-6){const u=stufe(0,T1,t);b.kamera([KAM0.p[0],KAM0.p[1],KAM0.p[2]+.05*u],KAM0.q,KAM0.f,{t,wackeln:.003,schuettel:.02*exp(-t*6)});h(t);b.fokus(null,{blende:0})}
    else{h(t);kamBahn(b,t,[[T1,[-.95,.95,2.15],[.02,1.13,.10],46],[TA-.02,[-.75,.85,2.25],[.06,1.10,.10],46],[TA+.0001-.02,[-.75,.62,3.55],[.10,1.02,.55],46],[TL+.05,[-.72,.66,3.45],[.10,.92,.75],46],[TS+.1,[-.55,.95,3.35],[.06,.98,.80],46],[TE,[-.50,1.0,3.30],[.04,1.0,.80],46]],{schuettel:t>TL?.03*exp(-(t-TL)*9):0});b.fokus(null,{blende:0})}
    mess(b,ka.zeichen,t,'Kanne')}}),
];
