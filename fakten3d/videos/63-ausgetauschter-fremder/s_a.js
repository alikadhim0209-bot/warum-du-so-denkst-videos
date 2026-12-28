// Szenen 0 bis 6: Tür zieht durch, Schuhtausch, anderer Mann, Vergleich, Gustav redet weiter
import {auge,T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,weg,GUX,mix,strecken,hook,L,D,P,mf,S,steh,haengt,mess,kamA,KA,GX,GZ,SX,SZ,yawZu,tuerZug,mitlauf,bankgast,haltPlan,fremd,gustavZeigt,E,TW,TZ,TY,geht} from './ort.js';
export const Q0=.40;   // innere Zeit der Tür im ersten Bild
// Aufnahme der ersten Tür, q = innere Zeit; auch für das Zurückspulen am Schluss
export function ersteTuer(b,{worte,rz}={}){const r=P.platz(b,{rund:0}),z=tuerZug(b),G=L.gustav(b),A=L.fremdA(b),H=L.hutmann(b),Z=D.zeitung(b),pl=D.plan(b);D.tasche(b,G);
  const f=(q,tw)=>{const t=q-Q0;r.tick(q+3);z(q,{blick:V(GX+.35,1.62,GZ+.9),mimik:[[0,'ruf63',.9],[Q0+1.1,'nett63',1]],reden:worte?{t:tw,w:worte}:null});gustavZeigt(G,t+3,1);mf(G,t+3,[[0,'eifrig63',1]]);
    fremd(A,t+3,{schau:[[0,V(-1.6,1.45,.9),.6],[3.12,V(E(q)+.1,1.6,-.2),.75,.18]],mimik:[[0,'nett63',1],[3.15,'fragt63',1.2]],op:{tief:.012,beugen:.04-.10*s1(t,.12,.4)}});haltPlan(A,pl,t+3);bankgast(b,H,t+6,Z);kamA(b,t)};f.z=z;f.G=G;f.A=A;f.H=H;return f}
const tuer=S('0_tuer',null,b=>{const f=ersteTuer(b,{worte:b.worte(0).slice(0,2)}),h=hook(b,'ER MERKT ES NICHT!',{oben:.10,bis:1.54,breite:.86,akzent:'nicht'});
  return t=>{f(t+Q0,t);b.fokus(f.G,{blende:.0035});h(t);mess(b,f.z.t.zeichen,t,'0 Tür')}});

// ---------- Unter der Tür: Turnschuhe gehen mit, Stiefel bleiben stehen
const schuhe=S('1_schuhe',0,b=>{const r=P.platz(b,{rund:0}),z=tuerZug(b),G=L.gustav(b),A=L.fremdA(b),B=L.fremdB(b),H=L.hutmann(b),Z=D.zeitung(b);
  return t=>{r.tick(t+2);bankgast(b,H,t+7.5,Z);const q=1.02+t*1.02;z(q);z.t.position.y+=.075;const e=E(q);
    steh(G,GX-.12,GZ-.05,yawZu(GX,GZ,SX,SZ)+.1,t,{});G.fuss('r',G._p(-.12,0,.10),{spitze:-.26*Math.max(0,sin(t*2*PI*1.9)),drehung:.2});
    // A: steht schon nach links gewandt und geht mit der Tür
    const T0=.50,s=Math.max(0,weg(t,[[T0,0],[T0+.35,.75],[3.2,1.25]])),mi=()=>{A.position.set(.02,0,-.78);A.rotation.set(0,-PI/2,0);A.updateMatrixWorld(true);A.stehen(t);A.updateMatrixWorld(true)};if(t<T0)mi();else misch(A,mi,()=>geht(A,.02-s,-.78,-PI/2,s,{laenge:.55}),s1(t,T0,T0+.22));
    // B: kommt mit der Tür, bleibt stehen, dreht sich nach vorn
    const T1=1.05,sb=Math.max(0,(T1-t))*.62,bx=.30+sb,bz=-.62-.0*sb;const gb=()=>geht(B,bx,bz,-PI/2,-sb,{laenge:.55}),st=()=>{steh(B,.30,bz,-PI/2+(PI/2-.12)*s1(t,T1+.05,T1+.5),t)};if(t<T1-.18)gb();else misch(B,gb,st,s1(t,T1-.18,T1+.08));
    b.kamera([.62-.07*t,.075,1.74-.05*t],[.05,.148+.006*t,-.35],34,{t,wackeln:.002});b.fokus(V(.2,.1,-.5),{blende:.004})}},'Zwei');
// ---------- Ein anderer Mann
const anderer=S('2_anderer',1,b=>{const f=ersteTuerB(b),T1=b.zeit(1,'anderer');return t=>{const u=s1(t,T1-.25,T1+.55);f(t);b.kamera([lerp(KA[0].x,.52,u),1.68,lerp(KA[0].z,1.35,u)],[lerp(KA[1].x,.06,u),lerp(1.5,1.60,u),lerp(-.52,-1,u)],lerp(KA[2],38,u),{t,wackeln:.0015});b.fokus(f.B,{blende:.0025})}});
function ersteTuerB(b){const r=P.platz(b,{rund:0}),z=tuerZug(b),G=L.gustav(b),B=L.fremdB(b),H=L.hutmann(b),Z=D.zeitung(b),pl=D.plan(b);D.tasche(b,G);const f=t=>{r.tick(t+4);z(2.42+t*1.05);const u=1-s1(t,.35,1.0);gustavZeigt(G,t+6,u,{blick:u>.5?null:V(SX,1.72,SZ)});if(u<=.5)G.schauFolge(t,[[0,V(-2.6,1.58,2.0),1],[.5,V(SX,1.74,SZ),.95,.35]]);mf(G,t+6,[[0,'eifrig63',1]]);
    const T1=1.35;fremd(B,t,{mimik:[[0,'nett63',1]],op:{kopf:[.13*Math.max(0,sin((t-1.05)*9))*s1(t,1.05,1.15)*(1-s1(t,1.75,1.85)),0,0]}});haltPlan(B,pl,t);bankgast(b,H,t+1,Z,{bl:clamp((t-.75)/1.0)})};Object.assign(f,{z,G,B,H,pl,r});return f}
// ---------- Jacke, Haare, Stimme
const vergleich=S('3_vergleich',2,b=>{const r=P.platz(b,{rund:0}),B=L.fremdB(b),A=L.fremdA(b),pl=D.plan(b),tu=D.tuer(b),T2=b.zeit(2,'andere',1)-.05,T3=b.zeit(2,'andere',2)-.05,W=b.worte(2);
  return t=>{r.tick(t);const wind=1+.4*sin(t*7);fremd(B,t,{mimik:[[0,'nett63',1],[T3,'brumm63',1]],blick:V(GX,1.62,GZ),op:{kopf:[0,0,.03*sin(t*4)]}});haltPlan(B,pl,t);if(t>T3+.05)B.reden(t,{staerke:.7});
    tu.setze(-1.42,0,-2.05,.10);const u=s1(t,T3+.12,T3+.42);A.position.set(-1.02+.24*u,0,-2.42);A.rotation.set(0,.35,0);A.updateMatrixWorld(true);A.stehen(t,{neigen:-.16*u,beugen:.05});A.schau(V(SX+.2,1.6,.5),.8);mf(A,t,[[0,'schalk63',1]]);kneifKante(A,tu);
    if(t<T2){const k=t/T2;b.kamera([.62-.10*k,1.46+.10*k,.0],[.17,1.36+.08*k,-1.0],32,{t});b.fokus(V(SX,1.3,SZ+.15),{blende:.010})}
    else if(t<T3){const k=(t-T2)/(T3-T2);b.kamera([-.55+.12*k,1.86,.02],[.24,1.76,-.92],23,{t});b.fokus(haut(B,.3,7.4),{blende:.012})}
    else{const k=(t-T3)/.9;b.kamera([.50-.05*k,1.62,.22],[.045,1.59,-1.0],35,{t});b.fokus(u<.3?mund(B):A,{blende:u<.3?.012:.003})}}});
const kneifKante=(A,tu)=>{const p=tu.localToWorld(V(TW/2,1.28,0));flach(A,'r',p.add(V(.01,0,-.02)),{finger:V(-.55,.35,.75).normalize(),flaeche:V(-.85,0,-.2).normalize(),ellbogen:A._r_(-.7,-.8,-.2)},.45)};
// ---------- Gustav erklärt weiter
const weiter=S('4_weiter',3,b=>{const r=P.platz(b,{auf:1.15}),G=L.gustav(b);const ta=D.tasche(b,G);
  return t=>{r.tick(t);const w=t*4.6;steh(G,GUX,GZ,yawZu(GUX,GZ,SX,SZ)+.12,t,{beugen:.05+.03*sin(t*2.6),drehen:.09*sin(t*2.3),neigen:.03*sin(t*1.7)});haengt(G,'r',{ab:.30,vor:-.05});
    // linke Hand malt Schleifen in die Luft
    const x=.30+.15*sin(w),y=1.36+.10*sin(w*2)+.05*t/2;frei(G,'l',[x,y,.42],[-.15+.35*cos(w),.75,.55],[-.45,-.35,.45],[.9,-.9,-.1],.75,{zei:.05,mit:.55,dau:.45});
    G.schauFolge(t,[[0,V(SX,1.72,SZ),.85],[.75,V(-.45,1.6,-.6),.7,.3],[1.55,V(SX,1.72,SZ),.85,.25]]);mf(G,t,[[0,'eifrig63',1.1],[.9,'strahl63',.8],[1.6,'eifrig63',1.1]]);G.reden(t+3,{staerke:.95});
    b.kamera([-.02-.10*t,1.56,-1.35+.18*t],[.16,1.42+.03*t,.72],42,{t});b.fokus(G,{blende:.004});mess(b,ta.zeichen,t,'4 Tasche')}});
// ---------- Merkt er das nicht?
const merkt=S('5_merkt',5,b=>{const r=P.platz(b),G=L.gustav(b),B=L.fremdB(b),pl=D.plan(b),br=()=>haut(G,-.47,7.12,.022);D.tasche(b,G);
  return t=>{r.tick(t);const v=s1(t,.02,.50);steh(G,GUX,lerp(.05,-.16,v),yawZu(GUX,GZ,SX,SZ),t,{beugen:.05+.22*v,kopf:[-.16*v,0,.10*v]});haengt(G,'l',{vor:.0});G.schau(auge(B),.9);
    armMisch(G,'r',()=>haengt(G,'r',{ab:.2}),()=>{const Z=br();kneif(G,'r',Z,{finger:G._r_(.45,.72,.35),flaeche:G._r_(.70,-.1,-.45),ellbogen:G._r_(-.75,-.75,.1)},{})},s1(t,.18,.55));mf(G,t,[[0,'eifrig63',.7],[.2,'stutzt63',1.1,.2]]);
    fremd(B,.4,{z:-.80,blick:V(GUX,1.70,-.2),mimik:[[0,'nett63',1],[.35,'luft63',1.15,.18]],op:{beugen:.02-.11*v,kopf:[-.06*v,0,0]}});haltPlan(B,pl,t,{C:[0,1.04,.26]});
    b.kamera([2.05-.12*t,1.74,-.56],[.12,1.63,-.52],40,{t});b.fokus(G,{blende:.003})}});
// ---------- Am Brunnen links!
const brunnen=S('6_brunnen',6,b=>{const r=P.platz(b,{auf:1.0,schild:0}),G=L.gustav(b),W=b.worte(6).slice(0,3),ta=D.tasche(b,G);
  return t=>{r.tick(t);const u=s1(t,.02,.30);steh(G,GUX,GZ,yawZu(GUX,GZ,SX,SZ)+.55*u,t,{beugen:.03,drehen:.10*u});haengt(G,'r',{ab:.30,vor:-.22});armMisch(G,'l',()=>haengt(G,'l'),()=>strecken(G,'l',V(-3.2,1.55+.03*sin(t*14)*exp(-t*2),1.75),{st:.94,f:.8,je:{zei:.03,mit:.75,rin:.85,kle:.85,dau:.55},fl:V(.1,-1,.1)}),u);
    G.schauFolge(t,[[0,V(SX,1.72,SZ),.85],[.30,V(-1.6,1.55,-.2),.55,.3],[.8,V(SX,1.7,SZ),.9,.3]]);mf(G,t,[[0,'strahl63',1.1]]);G.reden(t,{worte:W});b.kamera([1.15-.06*t,1.64,-1.35],[-.50,1.38,1.05],44,{t});b.fokus(G,{blende:.0012});mess(b,ta.zeichen,t,'6 Tasche')}});
export default{tuer,schuhe,anderer,vergleich,weiter,merkt,brunnen};
