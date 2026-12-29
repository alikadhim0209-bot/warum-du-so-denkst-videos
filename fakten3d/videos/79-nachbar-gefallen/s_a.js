// Szenen 1-7: Treppenhaus am Morgen, Brunos Tür
import {schnitt,T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,O,mf,S,steh,geh,haeng,Q,mess,nick,pulse,nach,hz,marke} from './platz.js';
import {GELB} from './fisch.js';
const {KL,TW}=O;
// Selma an Brunos Klingel: linker Zeigefinger; dr = wie tief gedrückt 0..1
export const SX=-.80,SZ=.47,SY=.62;
export const drueck=(m,n,tk,dr,ell)=>{tk.position.z=-.010*dr;kuppe(m,n,V(KL.x,KL.y,KL.z+.016-.024*dr),{finger:V(.52*(n==='l'?1:1),-.05,-.80).normalize(),flaeche:V(-.35,-.75,-.25).normalize(),ellbogen:ell||m._r_(.75,-.75,-.15)},{})};
// halb abgerissener gelber Streifen am Klingelschild
const streifAlt=b=>{const s=D.streifen(b);return(t,wind=0)=>{const w=.03*sin(t*7)+wind;s.setze([V(-.585,1.345,.016),V(-.560,1.333,.017),V(-.535,1.300,.030+.02*w),V(-.528,1.245,.036+w*.35),V(-.540,1.190,.030+w*.6)],V(.35,.85,.05))}};
const HIEB=[.04,.22,.40,.58,.76,.94,1.12];
const bruno0=(r,t,z,op={})=>steh(r,.12,z,-.24,t,op);
const s0=S('Klingelsturm',null,null,null,null,b=>{const F=O.flurBruno(b),f=O.fischBruno(b),s=L.selma(b),r=L.bruno(b);D.amArm(b,s);const st=streifAlt(b),H=[...HIEB,1.72,2.14,2.42,2.62],HT=hook(b,'Ausgerechnet\nvom Erzfeind?!',{bis:2.0,akzent:'Erzfeind',oben:.115,breite:.88});
  return t=>{const a=s1(t,.42,.70),dr=t<1.25?pulse(t,H,.05,.07):pulse(t,H,.07,.12);O.tuerAuf(F.tuer,1.52*a+.05*nach(t,[.70],9,26));
    steh(s,SX,SZ,SY,t,{beugen:.06+.03*dr,drehen:.0,kopf:[.03*dr,0,.05]});haeng(s,'r');drueck(s,'l',F.knopf,dr,s._r_(.12,-1,-.25));s.schauFolge(t,[[0,V(-.2,1.45,-.1),.55],[.55,V(.17,1.62,-.1),.75,.22]]);mf(s,t,[[0,'frech',1],[.62,'strahl',.9,.18],[1.66,'frech',1.1,.2]]);
    const vo=s1(t,.62,1.02),z=lerp(-1.02,-.13,vo),zk=t>1.7?nach(t,[1.74,2.16,2.44],10,20):0;if(vo<1&&t>.5)geh(r,.12,z,-.24,vo*.9);else bruno0(r,t,z,{beugen:.06+.05*zk,kopf:[.03+.05*zk,.03,0]});
    const frb=n=>frei(r,n,[.32,1.10+.03*sin(t*3)+.03*zk,.26],[.35,.15,1],[-.1,1,-.1],[.7,-.7,-.4],.22,{spreiz:.35,dau:.1});frb('r');
    frb('l');
    r.schauFolge(t,[[0,V(-.85,1.42,.55),.8]]);mf(r,t,[[0,'verschlafen',1],[1.02,'empoert',1.1,.16],[1.72,'zuck',.0,.01],[1.73,'sauer',1,.08],[2.7,'empoert',1,.2]].filter(x=>x[1]!=='zuck'));
    st(t,.05*nach(t,[.45],5,14));kamBahn(b,t,[[0,[-.50,1.50,1.98],[-.585,1.325,.2],39],[.50,[-.47,1.50,2.05],[-.54,1.32,.2],39.5],[1.05,[-.40,1.48,2.80],[-.405,1.31,.1],42.5],[2.9,[-.40,1.48,2.68],[-.40,1.31,.05],42.5]]);HT(t);mess(b,s.zeichen,t,'Selma')}});
// „Ich brauche deinen Riesenfisch!“
const s1_=S('Riesenfisch',1,null,null,null,b=>{const F=O.flurBruno(b),f=O.fischBruno(b),s=L.selma(b),r=L.bruno(b);D.amArm(b,s);O.tuerAuf(F.tuer,1.52);const st=streifAlt(b),w=b.worte(1).slice(0,4),tf=b.zeit(1,'Riesenfisch'),te=w[3].ende,tj=te+.02,FK=V(-.27,1.27,-.60);
  const CT=tf+.34;return t=>{const A=t<CT,sp=s1(t,tj+.10,tj+.36),wk=nach(t,[tj+.36],9,22),ze=s1(t,.0,.30);st(t);r.visible=!A;f.visible=!A;
    if(A)steh(s,SX,SZ,1.80,t,{beugen:.06+.05*pulse(t,[tf],.10,.2),kopf:[0,0,.05*sin(t*3)]});else steh(s,SX,SZ,SY,t,{beugen:.07,kopf:[0,0,.05]});haeng(s,'r');
    armMisch(s,'l',()=>haeng(s,'l'),()=>{const S0=s.k.oa_l.getWorldPosition(V()),d=V(-.05,1.36,A?-.05:-.02).sub(S0).normalize(),H=A?V(-.50,1.47+.015*pulse(t,[tf],.08,.2),.12):S0.addScaledVector(d,.50);kuppe(s,'l',H,{finger:d,flaeche:V(-.2,-1,.1).normalize(),ellbogen:s._r_(.7,-.9,0)},{})},ze);
    s.schauFolge(t,[[0,V(.20,1.58,-.05),.75],[tf-.1,V(-.1,1.35,-.5),.55,.2],[tf+.30,V(.05,1.6,-.1),.8,.1]]);mf(s,t,[[0,'frech',1],[tf,'strahl',1,.15],[tj+.3,'verdutzt',.8,.15]]);s.reden(t,{worte:w});
    r.position.set(0,0,0);steh(r,lerp(.12,.0,sp),lerp(-.13,-.10,sp),lerp(-.24,-.06,sp),t,{beugen:.06-.05*sp,tief:.02+.03*sp,kopf:[.02,0,.04*wk]});
    for(const [n,q] of [['l',1],['r',-1]])armMisch(r,n,()=>frei(r,n,[.32,1.06,.24],[.35,.1,1],[-.1,1,-.1],[.7,-.7,-.4],.25,{spreiz:.3}),()=>flach(r,n,V(q*.425,1.44+.02*q,-.055),{finger:V(0,1,.25).normalize(),flaeche:V(q,0,.05),ellbogen:r._r_(q*.75,-.55,.1)},.08,{spreiz:.45,dau:-.1}),sp);
    r.schauFolge(t,[[0,V(-.85,1.42,.55),.8],[tf+.12,FK,.8,.18],[tf+.50,V(-.85,1.42,.55),.8,.16]]);mf(r,t,[[0,'empoert',.9],[tf+.10,'kiefer',1.1,.10],[tj+.12,'horror',1.0,.12]]);r.walross.position.y=.0035*sin(t*22)*exp(-Math.max(0,t-tf-.1)*3)*(t>tf+.1?1:0);
    schnitt(b,t,[[0,[[0,[.27,1.50,-.24],[-.74,1.25,.44],47],[CT,[.24,1.50,-.21],[-.74,1.26,.44],46]]],[CT,[[CT,[-.30,1.52,2.02],[-.16,1.38,-.1],41],[tj+.35,[-.28,1.52,1.92],[-.12,1.38,-.1],41]]]]);b.fokus(A?V(-.72,1.4,.45):t<CT+.30?FK:V(0,1.5,.0));if(A)mess(b,s.zeichen,t,'Selma')}});
// Bruno versteckt ihre Fußmatte
const s2=S('Fußmatte rutscht',1,'Bruno',null,null,b=>{const F=O.flurBruno(b),f=O.fischBruno(b),s=L.selma(b,{zeichen:false}),r=L.bruno(b);D.amArm(b,s);O.tuerAuf(F.tuer,1.52);const ma=D.matteRolle(b);const T0=.52,TF=T0+.30;
  return t=>{const x=t-T0,kn=s1(t,TF-.10,TF+.04),fa=x<0?0:Math.min(4.905*x*x*1.25,.52),ho=.018*nach(t,[TF],8,18);
    steh(r,0,-.10,-.06,t,{beugen:.0+.12*kn,tief:.02+.075*kn,kopf:[-.02-.13*s1(t,TF+.28,TF+.55),0,.05*s1(t,TF+.4,TF+.8)]});for(const [n,q] of [['l',1],['r',-1]]){r.fuss(n,r._p(q*lerp(.112,.150,kn),0,.02),{knie:r._r_(q*lerp(.12,-.36,kn),0,1),drehung:lerp(.14,-.25,kn)});flach(r,n,V(q*.425,1.44+.02*q-.02*kn,-.055),{finger:V(0,1,.25).normalize(),flaeche:V(q,0,.05),ellbogen:r._r_(q*.75,-.55,.1)},.08,{spreiz:.45,dau:-.1})}
    // Rolle: steckt unter der Jacke, rutscht zwischen die Knie
    const y=1.03-fa+ho;ma.visible=x>.02;ma.position.set(r.position.x+.004*sin(t*7)*(1-kn),y,r.position.z+lerp(.03,.185,stufe(.16,.40,fa)));ma.rotation.set(.04+.10*(1-kn),.5,.05*(1-kn)+.35*ho);
    r.schauFolge(t,[[0,V(-.7,1.45,1.1),.7],[T0+.12,V(0,.5,.5),.75,.16],[TF+.30,V(.5,3.4,1.4),.75,.22]]);mf(r,t,[[0,'horror',.8],[T0,'schreck',.8,.10],[TF+.35,'unschuld',1.15,.18]]);
    steh(s,-.66,1.12,2.60,t,{beugen:.05+.12*s1(t,T0+.2,T0+.6)});s.schauFolge(t,[[0,V(0,1.6,-.1),.7],[T0+.18,V(0,.6,0),.7,.2],[TF+.75,V(0,1.55,-.1),.6,.2]]);mf(s,t,[[0,'verdutzt',1]]);
    kamBahn(b,t,[[0,[.10,1.50,2.05],[-.01,1.38,0],40],[T0+.05,[.10,1.48,2.02],[-.01,1.34,0],40],[TF+.05,[.10,1.22,1.98],[-.01,.86,0],41],[TF+.28,[.10,1.22,1.94],[-.01,.88,0],41],[TF+.72,[.08,1.52,1.80],[-.01,1.46,0],38]])}});
// Kahler Fleck vor Selmas Tür
const s3=S('Kahler Fleck',2,null,null,-.80,b=>{const F=O.flurSelma(b);O.tuerAuf(F.tuer,0);const s=L.selma(b);D.amArm(b,s);
  return t=>{const d=s1(t,.26,.58);steh(s,-.34+.04*d,1.02,lerp(2.75,.55,d),t,{beugen:.10,drehen:.12*(1-d)*d,kopf:[0,0,.06*d]});for(const n of ['l','r'])armMisch(s,n,()=>haeng(s,n),()=>frei(s,n,[.36,1.00,.26],[.45,.0,1],[-.05,1,-.1],[.7,-.7,-.4],.16,{spreiz:.35}),s1(t,.02,.24));
    s.schauFolge(t,[[0,V(0,0,.42),.8],[.28,V(-.1,1.9,3.4),.85,.24]]);mf(s,t,[[0,'schreck',.8],[.40,'schmal',1.2,.16]]);
    kamBahn(b,t,[[0,[.10,2.05,2.55],[-.10,.88,.62],47],[.8,[.08,2.03,2.42],[-.12,.92,.62],46]])}});
// Drei gelbe Streifen
const s4=S('Klingel zugeklebt',2,null,null,null,b=>{const F=O.flurBruno(b),f=O.fischBruno(b),s=L.selma(b),r=L.bruno(b);D.amArm(b,s);O.tuerAuf(F.tuer,1.52);const S3=[0,1,2].map(()=>D.streifen(b,{br:.040})),TZ=[.30,.74,1.16],LA=[[[-.70,1.34],[-.50,1.20],V(.55,.8,0)],[[-.695,1.225],[-.505,1.325],V(-.5,.85,0)],[[-.715,1.275],[-.485,1.268],V(0,1,0)]];const HA=TZ[2]+.20;
  return t=>{steh(r,-.13,.44,-.92,t,{beugen:.07+.05*pulse(t,TZ,.06,.14),kopf:[.02,0,0]});haeng(r,'l');
    // rechte Hand: zum Streifen, reißt ab, zuletzt Selma vor die Nase
    const ri=t<TZ[0]+.22?0:t<TZ[1]+.22?1:2,L0=LA[ri][1],an=V(L0[0]+.012,L0[1],.034),weg=V(-.40,1.30,.42),hin=V(-.60,1.45,.68);const u=s1(t,TZ[ri]-.02,TZ[ri]+.16),zu=ri?s1(t,TZ[ri-1]+.20,TZ[ri]-.06):1,H=mix(mix(weg,an,zu),weg,u).lerp(hin,s1(t,HA,HA+.26)).add(V(0,.010*sin(t*17)*s1(t,HA+.2,HA+.3),0));
    kneif(r,'r',H,{finger:mix(V(-.75,.10,-.60),V(-.85,.45,.10),s1(t,HA,HA+.26)).normalize(),flaeche:V(-.1,-.3,-.9).normalize(),ellbogen:r._r_(-.8,-.7,-.2)},{});
    S3.forEach((q,i)=>{const [A,B,qu]=LA[i],a=V(A[0],A[1],.0165+.001*i),c=V(B[0],B[1],.0165+.001*i),x=s1(t,TZ[i]-.02,TZ[i]+.12);const pl=k=>a.clone().lerp(c,k);if(x<=0){q.setze([pl(0),pl(.3),pl(.65),pl(1)],qu);return}const h=H.clone().add(V(.004*(i-1),0,.003*i)),sw=.02*sin(t*9+i*1.4);const hg=k=>h.clone().add(V(-.030*k*(i-1)*1.3+sw*k,-.175*k+(k<.1?.01:0),.012*(i-1)+.03*k*sin(i*2+t*3)));const P=[1,.66,.33,0].map((k,j)=>{const w=pl(1-k);return w.lerp(hg(k),clamp(x*1.7-k*.7))});q.setze(P,u=>qu.clone().lerp(V(.6,.05,.75),x))});
    r.schauFolge(t,[[0,V(-.6,1.27,.05),.7],[HA,V(-1.0,1.42,.5),.85,.2]]);mf(r,t,[[0,'sauer',1],[HA+.05,'empoert',1.2,.14]]);
    const ve=s1(t,.75,1.10);steh(s,-.90,.76,.80,t,{beugen:.03-.03*ve,drehen:.10*ve,kopf:[-.04*ve,0,.07*ve]});haeng(s,'l');armMisch(s,'r',()=>haeng(s,'r'),()=>frei(s,'r',[.13,.96,-.20],[-.9,.25,-.1],[0,.1,-1],[.75,-.35,-.75],.45),ve);
    s.schauFolge(t,[[0,V(-.55,1.27,.05),.6],[HA+.05,H.clone(),.65,.18],[HA+.55,V(-1.5,2.4,1.6),.55,.25]]);mf(s,t,[[0,'verdutzt',.8],[.9,'gefroren',.6,.15],[HA+.5,'unschuld',1.1,.18]]);
    kamBahn(b,t,[[0,[-.60,1.46,2.64],[-.60,1.33,.3],40.5],[b.dauer,[-.59,1.47,2.54],[-.59,1.34,.3],40.5]]);mess(b,s.zeichen,t,'Selma')}});
// Der Fisch in voller Pracht, Fahrt vom Schwanz zum Kopf
const s5=S('Selbst geschnitzt',3,null,null,null,b=>{O.flurBruno(b,{nurInnen:true,wand:false,sonne:[-2.6,2.6,2.6]});const f=O.fischBruno(b),r=L.bruno(b);const te=b.worte(3).at(-1).ende;
  return t=>{const st=s1(t,te-.55,te-.15);steh(r,.245,-.93,-.30,t,{beugen:.62,neigen:.16,tief:.085,kopf:[-.42,.02,.24+.03*sin(t*2.2)]});
    const kr=.015*sin(t*4.2)*(1-.4*st);flach(r,'r',f.localToWorld(V(.42+kr,.585,-.02)),{finger:V(-.95,-.12,.25).normalize(),flaeche:V(.05,-1,-.05),ellbogen:r._r_(-.7,.3,.2)},.12,{spreiz:.25,dau:.05});frei(r,'l',[.30,.95,.16],[-.2,-.5,1],[-.6,-.3,-.5],[.8,-.5,-.4],.35);
    r.schauFolge(t,[[0,V(-.3,1.3,-.2),.5],[te-.5,V(-.05,1.35,1.4),.75,.3]]);mf(r,t,[[0,'selig',1],[te-.45,'stolz',1.15,.25]]);
    kamBahn(b,t,[[0,[-1.62,1.14,-1.32],[-.25,.86,-1.28],49],[.95,[-1.60,1.12,-1.31],[-.25,.86,-1.28],49],[te-.35,[-.30,1.34,.52],[-.055,1.27,-.55],44],[b.dauer,[-.25,1.35,.44],[-.05,1.29,-.55],43]]);mess(b,f.zeichen,t,'Sockel')}});
// Nein kippt in Ja
const s6=S('Nein. Ja.',4,null,null,null,b=>{const F=O.flurBruno(b),f=O.fischBruno(b),s=L.selma(b,{zeichen:false}),r=L.bruno(b);D.amArm(b,s);O.tuerAuf(F.tuer,1.52);const tn=b.zeit(4,'Nein')-.08,tj=b.zeit(5,'Ja'),te=b.worte(5).at(-1).ende;
  return t=>{const an=s1(t,.05,.45),vn=1-s1(t,tj-.34,tj-.04),sch=.30*sin((t-tn)*11.5)*s1(t,tn-.15,tn+.1)*vn,ni=nick(t,tj-.10,3,.30,.30)+.0,sc=s1(t,te+.12,te+.4);steh(r,.04,-.02,-.22,t,{beugen:.04-.05*an*(1-s1(t,tn,tn+.3)),kopf:[-.06*an*(1-sc)+ni+.10*sc,sch,0]});haeng(r,'l');
    // Zeigefinger: wedelt Nein, nickt dann einfach mit
    armMisch(r,'r',()=>haeng(r,'r'),()=>{const wg=.75*sin((t-tn)*11.5+.6)*s1(t,tn-.1,tn+.1)*vn,ni2=1.6*ni;frei(r,'r',[.215,1.44-.02*ni2,.30],[-.10+.45*wg,1-.4*ni2,.10+.8*ni2],[-.15,.1+.4*ni2,1],[.75,-.85,-.1],.92,{zei:.03,dau:.75,mit:.95,rin:.95,kle:.95})},an);const FI=r.k.zei3_r.getWorldPosition(V());
    r.schauFolge(t,[[0,V(-.8,1.42,.6),.75],[te+.10,FI.clone(),.55,.2]]);mf(r,t,[[0,'einatmen',1.2],[tn-.10,'nein',1.1,.14],[tj-.22,'verdutzt',.9,.12],[tj-.02,'ja',1.05,.10],[te+.15,'verdutzt',1.1,.18],[te+.55,'ratlos',.8,.2]]);
    steh(s,-.70,.52,.90,t,{beugen:.05,kopf:[0,0,.03]});haeng(s,'l');haeng(s,'r');s.schau(V(.05,1.6,0),.8);mf(s,t,[[0,'verdutzt',.7],[tj+.05,'kiefer',1.1,.14],[te+.45,'strahl',1,.25]]);
    const CJ=tj-.14;schnitt(b,t,[[0,[[0,[-.36,1.54,2.50],[-.345,1.42,.1],41],[CJ,[-.36,1.54,2.32],[-.34,1.44,.1],41]]],[CJ,[[CJ,[-.34,1.56,1.50],[-.045,1.49,0],34],[b.dauer,[-.32,1.56,1.36],[-.045,1.50,0],34]]]])}});
export default [s0,s1_,s2,s3,s4,s5,s6];
