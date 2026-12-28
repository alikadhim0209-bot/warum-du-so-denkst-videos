import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import {bad48,GLAS,ABLAGE,HAKEN} from './bad48.js';
import {amGlas} from './spiegel48.js';
import {hook} from './hook.js';
import {junge,schwester,PI,sin,cos,s1,augen,stell,fest,sprung,lage,kneif,punktHand,randhand} from './leute48.js';
import {handy,video,lichtpunkt,hirn,kino,KINO} from './dinge48.js';
const abs=Math.abs;
const kamBahn=(b,t,K,o={})=>{const k=kf(t,K.map(([z,p,q,f])=>[z,[...p,...q,f]]));b.kamera(k.slice(0,3),k.slice(3,6),k[6],{t,wackeln:.0025,...o});b.cam.updateMatrixWorld(true);return k.slice(0,3)};
const LOOK={farbtreu:.7,bloom:.3},LOOKR={...LOOK,kontakt:0};// LOOKR: Blick ins Zimmer, Gesichter nah: ohne Kontaktschatten, der legt eckige Flecken auf Nase und Stirn
// Handy lehnt immer an derselben Stelle auf der Ablage am Spiegel
const HANDYORT=(h)=>{h.position.set(.165,ABLAGE.y+.004,.058);h.rotation.set(-.30,PI+.10,.0,'YXZ')};
const AUGE=V(0,1.215,.205),AUGE2=V(0,1.365,.225);
const WY=1.243,STREIF=[.05,WY,.27,.027],WA=.33;// Dampfstreifen, Wischanfang rechts
const wischHand=(m,x,heb=0,y=WY)=>punktHand(m,'r',V(x,y-.03*Math.min(1,heb*8),.004+heb),{finger:V(-.85,.8,0),flaeche:V(0,0,-1),ellbogen:V(.95,-.45,.45)},[.05,{dau:.1,spreiz:.2}],.09,.018);
const KAM0=[[.292,1.328,.665],[.012,1.200,-.18],36];
const AUFGERISSEN={eyeWide:1.0,browInnerUp:.45,browOuterUp:.35,jawOpen:.10,mouthFunnel:0,mouthPucker:0};
const bruderHaltung=(j,o={})=>stell(j,o.auge||AUGE,{beugen:.42,kopf:[-.38,0,0],...o});

// 0 ------------------------------------------------------------------ Streifen wegwischen
const wischen={name:'wischen',ab:{satz:0},bau(b){const B=bad48(b),j=junge(),h=handy(b),H=hook(b,'Sein Spiegelbild\nschummelt',{oben:.075,breite:.92,akzent:'schummelt',bis:1.75});b.add(j);B.S.gesicht=()=>augen(j).add(V(0,-.045,0));b.look('klar',LOOK);const N=b.zeit(0,'Bewegen')-.35,E=b.zeit(0,'erwischen');
  return t=>{B.lauf(t,{dampf:{staerke:.06}});HANDYORT(h);const nah=s1(t,1.2,1.9),sn=t>E?sin(clamp((t-E)/.7)*PI):0;
    bruderHaltung(j,{auge:AUGE.clone().add(V(0,0,-.032*nah-.004*sn)),atem:sin(t*3)*.6+sn,kopf:[-.38+.03*nah,0,.05*sin(t*1.3)*nah]});
    // Hand liegt am Glas, wischt nach links über beide Augen, löst sich und geht zum Beckenrand
    const wx=kf(t,[[0,.158],[.10,.150],[.52,-.045],[.60,-.06]]),weg=s1(t,.58,1.05);
    if(t<1.05){const q=V(wx,WY,.004).lerp(V(.20,1.02,.20),weg);punktHand(j,'r',q,{finger:V(lerp(-.85,-.1,weg),lerp(.8,.35,weg),-.8*weg),flaeche:V(0,-.9*weg,-1),ellbogen:V(.95,-.45,.45)},[.05+.2*weg,{dau:.1,spreiz:.2}],.09,.018)}else randhand(j,'r',.23,{heb:.10*(1-s1(t,1.05,1.35))});randhand(j,'l',-.23);
    j.mimikFolge(t,[[0,'neugierig',.8],[1.15,'entschlossen',1,.30],[E-.05,'boese',.9,.15]],{kopf:false,leben:t>.7,regler:t<1.2?AUFGERISSEN:{noseSneer:.35*sn}});fest(j,0,0);
    B.S.setze({t,st:1,streif:STREIF,wisch:[WA,WY,Math.min(WA,wx),WY],r:.038,hauch:[.055,1.165,.05+.02*sn,.85*sn]});
    kamBahn(b,t,[[0,...KAM0],[3.4,[.280,1.305,.575],[.020,1.213,-.16],32]]);b.fokus(V(.05,1.25,0),{blende:.6});H(t)}}};

// 1 ------------------------------------------------------------------ Linkes Auge, rechtes Auge … starren
const augenS={name:'augen',ab:{satz:1},bau(b){const B=bad48(b),j=junge(),h=handy(b),P=lichtpunkt(b,B.S);b.add(j);B.S.gesicht=()=>augen(j).add(V(0,-.045,0));b.look('klar',LOOK);const L=b.zeit(1,'Linkes')+.12,R=b.zeit(1,'rechtes')+.12,c=b.zeit(2)-.06,S=b.zeit(2,'starren');
  return t=>{B.lauf(t,{dampf:{staerke:.05}});HANDYORT(h);const g=t>=c;
    bruderHaltung(j,{auge:AUGE.clone().add(V(0,0,-.03+.012*s1(t,c+.3,S+.4))),atem:sin(t*3)*.6,kopf:[-.36,0,g?.20*sin((t-c)*1.9)*s1(t,c+.2,c+.6):0]});randhand(j,'r',.23);randhand(j,'l',-.23);
    if(!g)j.mimikFolge(t,[[0,'konzentriert',.9],[R-.25,'misstrauisch',.8,.25]],{kopf:false,leben:false,regler:{eyeSquint:-.3,eyeWide:.35,browDownLeft:t<R?.5:0,browOuterUpLeft:t>=R?.5:0,browOuterUpRight:t<R?.6:0}});
    else j.mimikFolge(t,[[c,'skeptisch',1.1],[S-.1,'boese',1,.2],[S+.85,'schmollen',1.1,.25]],{kopf:false,regler:{eyeWide:.45,cheekPuff:.55*s1(t,S+.8,S+1.0)}});fest(j,0,0);
    B.S.setze({t,st:.75,streif:STREIF,wisch:[WA,WY,-.10,WY],r:.040});j.updateMatrixWorld(true);
    if(!g){kamBahn(b,t,[[0,[.290,1.300,.500],[.004,1.216,-.17],17.5],[L+.2,[.288,1.298,.500],[.0,1.216,-.17],16],[R+.3,[.284,1.294,.495],[.004,1.215,-.17],15],[c,[.282,1.292,.49],[.004,1.215,-.17],14.5]]);
      const i=t<R?0:1,u=i?t-R:t-L,p=amGlas(b.cam,j.augen[i].getWorldPosition(V()).add(V(0,0,-.012)));P.setze(p,.036*(1+.9*Math.exp(-u*11))*(1+.03*sin(t*9)),u<0?0:Math.min(1,u*14)*(i?1-s1(t,c-.18,c):1-s1(t,R-.10,R-.02)))}
    else{P.setze(V(),1,0);kamBahn(b,t,[[c,[-.300,1.320,.62],[-.012,1.200,-.18],34],[5.3,[-.285,1.285,.50],[-.006,1.213,-.17],25]])}
    b.fokus(V(0,1.25,0),{blende:.6})}}};

// 2 ------------------------------------------------------------------ Schwester sieht sein echtes Gesicht
const HOPS=(ab,bis,o=0,A=.30)=>{const F=[[0,-A*.9,0]];let i=0;for(let z=ab;z<bis;z+=.40+.13*zufall(i,o+3)){F.push([z,(i%2?-1:1)*A*(.85+.3*zufall(i,o+1)),.05*(zufall(i,o+2)-.5)]);i++}return F};
const flummis={name:'flummis',ab:{satz:3},bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),h=handy(b);b.add(j);b.add(s);b.look('klar',LOOKR);const c1=b.zeit(4)-.06,c2=b.zeit(4,'wie')-.10,La=b.zeit(3,'lacht')-.12,Fl=b.zeit(4,'Flummis');
  const F=HOPSF;return t=>{B.lauf(t,{tuch:.02+.12*s1(t,La,La+.4),dampf:{staerke:0}});HANDYORT(h);
    stell(j,V(t<c2?-.012:.03,1.245,t<c2?.47:.40),{beugen:.24,kopf:[-.21,0,.04*sin(t*2)],atem:sin(t*3)*.6,fuss:[0,.68]});randhand(j,'r',.23);randhand(j,'l',-.20);j.mimik('konzentriert',.9,{t,kopf:false,regler:{eyeWide:.55,browInnerUp:.2}});sprung(j,t,F);
    const l=s1(t,La,La+.25),bg=t>c2?s1(t,Fl+.10,Fl+.45):0,la=l*(.5+.5*sin(t*2*PI*4.6));
    if(t<c2){stell(s,V(lerp(-.08,-.05,s1(t,.1,.8)),1.425+.012*la,lerp(1.02,.93,s1(t,.1,.8))+.04*l),{beugen:.20+.10*l,neigen:-.05,kopf:[-.10-.12*l,.05,.10*l+.03*sin(t*8)*l],atem:la,fuss:[.0,1.12],ry:PI+.10});
      s._haengen('l');s._haengen('r');
      s.schau(augen(j),.55);s.mimikFolge(t,[[0,'neugierig',1],[.62,'ueberrascht',.7,.18],[La,'lachen',1,.2]],{kopf:false})}
    else{const q=t-c2,hu=abs(cos(q*2*PI*1.45));stell(s,V(-.40+.02*sin(t*9)*bg,1.38-.05*bg,.80),{beugen:.10+.30*bg,neigen:.06,kopf:[-.05+.10*bg,0,.12*sin(q*5)],atem:la,fuss:[-.42,.92],ry:PI-.20});
      // flache Hand hüpft wie ein Gummiball
      punktHand(s,'l',s._p(.10,1.13+.17*hu,.36),{finger:s._r_(-.35,.05,1),flaeche:s._r_(0,-1,0),ellbogen:s._r_(1,-.5,-.4)},[.05,{dau:.1,spreiz:.1}],.08,.0);
      punktHand(s,'r',s._p(-.12,.92,.13),{finger:s._r_(.9,-.1,.3),flaeche:s._r_(.1,0,-1),ellbogen:s._r_(-1,-.4,-.2)},[.3,{dau:.3}],.08,.02);
      s.schau(s._p(.10,1.15,.50).lerp(V(.10,1.30,.0),s1(q,.15,.45)),.5);s.mimikFolge(t,[[0,'lachen',1],[Fl+.1,'kaputtlachen',1,.2]],{kopf:false})}
    if(t<c1){kamBahn(b,t,[[0,[.33,1.335,.015],[.085,1.265,.47],46],[c1,[.31,1.335,.03],[.090,1.285,.47],44]]);b.fokus(t<.9?j.kopf:t<La-.05?j.kopf:s.kopf,{blende:.45})}
    else if(t<c2){kamBahn(b,t,[[c1,[.258,1.275,.10],[-.007,1.240,.46],18],[c2,[.243,1.272,.11],[-.007,1.240,.46],16.5]]);b.fokus(j.augen[1],{blende:.5})}
    else{kamBahn(b,t,[[c2,[.12,1.41,.0],[-.36,1.13,.80],50],[4,[.09,1.40,.03],[-.38,1.12,.80],47]]);b.fokus(s.kopf,{blende:.4})}}}};
const HOPSF=HOPS(.18,4.2,1);

// 3 ------------------------------------------------------------------ Ist der Spiegel kaputt? Klopfen am Rahmen
const kaputt={name:'kaputt',ab:{satz:5},bau(b){const B=bad48(b),j=junge(),s=schwester(),h=handy(b);b.add(j);b.add(s);B.S.gesicht=()=>augen(j).add(V(0,-.045,0));b.look('klar',LOOK);const K=b.zeit(5,'kaputt'),KL=[K-.05,K+.17,K+.39];
  return t=>{B.lauf(t,{dampf:{staerke:.10}});HANDYORT(h);const hor=s1(t,K+.50,K+.80);
    stell(j,V(lerp(.245,.28,hor),lerp(1.27,1.29,hor),lerp(.27,.24,hor)),{beugen:.22+.08*hor,neigen:-.05-.10*hor,kopf:[-.14,-.35-.55*hor,-.12-.10*hor],atem:sin(t*3),fuss:[.15,.58]});
    let ab=.045;for(const k of KL){const u=(t-k)/.10;ab*=1-Math.exp(-u*u*1.3)}ab=ab*(t<K-.25?1:1)+.05*(1-s1(t,.15,K-.2));const P=V(.448,1.345,.014);
    // Knöchel der lockeren Faust treffen die Holzleiste
    faustknoechel(j,'r',P.clone().add(V(0,0,ab)),{finger:V(-.15,.55,-1),flaeche:V(-1,-.1,.1),ellbogen:V(.9,-.8,.5)});randhand(j,'l',-.06);
    j.schau(hor>.5?V(.1,1.3,1.2):P,.0);j.mimikFolge(t,[[0,'misstrauisch',1],[K+.45,'lauschend',1.1,.2]],{kopf:false,regler:{browDownLeft:.4,browOuterUpRight:.5}});fest(j,lerp(.0,-.0,hor),0);
    stell(s,V(-.42,1.40,.72),{beugen:.10,kopf:[0,-.25,.10],fuss:[-.42,.78],ry:PI-.2,atem:sin(t*2)});s._haengen('l');s._haengen('r');s.mimik('kichern',.9,{t,kopf:false});fest(s,-.1,0);
    B.S.setze({t,st:.4,streif:STREIF,wisch:[WA,WY,-.10,WY],r:.040});
    kamBahn(b,t,[[0,[1.22,1.47,.52],[.315,1.255,.18],49],[K+.4,[1.16,1.46,.50],[.32,1.258,.175],46],[1.7,[1.08,1.45,.47],[.295,1.262,.20],44]]);b.fokus(t<K+.45?P:j.kopf,{blende:.4})}}};
// Faust, deren Knöchel (Zeige-/Mittelfinger-Mittelgelenk) auf P liegen
function faustknoechel(m,n,P,op){const h=P.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,.95,{dau:.6});m.updateMatrixWorld(true);const a=m.k['zei2_'+n].getWorldPosition(V()).add(m.k['mit2_'+n].getWorldPosition(V())).multiplyScalar(.5);if(i<3)h.add(P.clone().add(V(0,0,.012)).sub(a))}}

// 4 ------------------------------------------------------------------ Platztausch
const tausch={name:'tausch',ab:{satz:6},bau(b){const B=bad48(b),j=junge(),s=schwester(),h=handy(b);b.add(j);b.add(s);b.look('klar',LOOK);const c=b.zeit(6,'Plätze')-.10;
  return t=>{B.lauf(t,{tuch:.08,dampf:{staerke:.10}});HANDYORT(h);
    if(t<c){const u=s1(t,-.15,c+.15),z=s1(t,.12,.40);// er geht rückwärts zur Seite und zieht sie am Ärmel nach vorn
      j.position.set(lerp(.18,.34,u),0,lerp(.60,.74,u));j.rotation.y=-PI/2-.45;j.pose({beugen:.10,drehen:-.10,tief:.03,atem:sin(t*3),kopf:[0,0,.05]});
      s.position.set(lerp(-.42,-.24,u),0,lerp(.84,.72,u));s.rotation.y=PI/2+.60;s.pose({beugen:.06-.05*z,drehen:.18*z,neigen:.06*z,tief:.03,atem:sin(t*4),kopf:[-.05,0,-.08]});
      for(const [m,ph,k0] of [[j,.2,-1],[s,.55,1]])for(const [n,k] of [['l',1],['r',-1]]){const sch=sin(clamp((u-(n==='l'?.0:.42))/.55)*PI);m.fuss(n,m._p(k*.095,.05*sch,.02*k*k0),{knie:m._r_(k*.12,.05,1),spitze:.25*sch})}
      s.updateMatrixWorld(true);const G=j._p(.02,.98,.0).lerp(s._p(0,.98,.0),lerp(.72,.60,u));const H=kneif(s,'r',G.clone().add(s._r_(.02,-.03,.10)),{finger:s._r_(.2,-.1,1),flaeche:s._r_(.6,-1,0),ellbogen:s._r_(-1,-.7,-.4)},{f:.35,zei:.3,mit:.35,dau:.2});s.updateMatrixWorld(true);
      const e=s.k.ua_r.getWorldPosition(V()),w=s.k.ha_r.getWorldPosition(V()),A=e.clone().lerp(w,.78).add(V(.0,.006,.030));/* Hand greift von vorn um den Ärmel: Handrücken zur Kamera, Daumen oben, Finger unten herum */punktHand(j,'l',A,{finger:V(-.92,-.38,-.05),flaeche:V(-.05,-.15,-1),ellbogen:V(.5,-.8,.35)},[.40,{zei:.36,mit:.42,rin:.48,kle:.52,dau:.25,spreiz:.10}],.080,.016);j._haengen('r');s._haengen('l');
      j.schau(augen(s),.7);s.schau(augen(j),.7);j.mimik('entschlossen',1,{t,kopf:false});s.mimik('kichern',1,{t,kopf:false});B.S.setze({t,st:.4,streif:STREIF,wisch:[WA,WY,-.10,WY],r:.040});
      kamBahn(b,t,[[0,[.42,1.04,2.48],[.0,.77,.55],50],[c,[.38,1.04,2.38],[.02,.77,.55],49]]);b.fokus(V(0,1,.7),{blende:.15})}
    else{const q=t-c;stell(s,V(-.02,1.37,.28),{beugen:.36,kopf:[-.33,0,.06*sin(q*4)],atem:sin(t*3),fuss:[-.02,.62]});randhand(s,'l',-.26);randhand(s,'r',.24);s.mimik('grinsen',1.1,{t,kopf:false,leben:false,regler:{browOuterUp:.4}});fest(s,0,0);
      stell(j,V(-.37,1.29,.36),{beugen:.16,kopf:[-.10,-.35,.06],atem:sin(t*3),fuss:[-.42,.60],ry:PI-.2});j._haengen('l');j._haengen('r');j.mimik('neugierig',1,{t,kopf:false});fest(j,-.12,0);
      B.S.setze({t,st:.3,streif:STREIF,wisch:[WA,WY,-.10,WY],r:.040});kamBahn(b,t,[[c,[.75,1.56,1.72],[-.13,1.15,.0],47],[1.6,[.70,1.54,1.58],[-.13,1.16,.0],46]]);b.fokus(V(0,1.3,.0),{blende:.35})}}}};

// 5 ------------------------------------------------------------------ Jetzt sieht er ihre Augen hüpfen
const IHRE=HOPS(.12,2.2,5,.30);
const ihre={name:'ihre',ab:{satz:7},bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),h=handy(b);b.add(j);b.add(s);b.look('klar',LOOKR);const A=b.zeit(7,'Augen');
  return t=>{B.lauf(t,{dampf:{staerke:0}});HANDYORT(h);stell(s,V(-.03,1.385,.49),{beugen:.24,kopf:[-.21,0,.04*sin(t*2)],atem:sin(t*3)*.6,fuss:[-.03,.70]});randhand(s,'r',.22);randhand(s,'l',-.24);s.mimik('grinsen',.42,{t,kopf:false,leben:false,regler:{eyeWide:.5,eyeSquint:-.4}});sprung(s,t,IHRE);
    const v=s1(t,.25,.75);stell(j,V(lerp(-.06,-.105,v),1.325,lerp(.98,.90,v)),{beugen:.12,neigen:.04,kopf:[-.06-.06*v,.0,-.08*v],atem:sin(t*4),fuss:[-.20,1.04],ry:PI-.10});
    j._haengen('l');j._haengen('r');
    j.schau(augen(s),.6);j.mimikFolge(t,[[0,'misstrauisch',.9],[A-.1,'staunen',1.1,.20]],{kopf:false,regler:t>A-.1?{jawOpen:.25,eyeWide:.6}:{}});
    kamBahn(b,t,[[0,[-.33,1.455,.015],[-.092,1.365,.49],47],[1.9,[-.31,1.455,.03],[-.10,1.360,.49],45]]);b.fokus(s.kopf,{blende:.22})}}};

// 6 ------------------------------------------------------------------ aber sie sieht nichts
const siehtnichts={name:'siehtnichts',ab:{satz:7,wort:'aber'},bau(b){const B=bad48(b),s=schwester(),j=junge(),h=handy(b);b.add(s);b.add(j);B.S.gesicht=()=>augen(s).add(V(0,-.045,0));b.look('klar',LOOK);const N=b.zeit(7,'nichts');
  return t=>{B.lauf(t,{dampf:{staerke:.10}});HANDYORT(h);const f=s1(t,N-.25,N+.15);stell(s,AUGE2.clone().add(V(0,0,.02-.05*s1(t,.1,.7))),{beugen:.42,kopf:[-.38,0,.10*f],atem:sin(t*3)*.6,fuss:[0,.62]});randhand(s,'r',.25);randhand(s,'l',-.25);
    stell(j,V(-.30,1.31,.62),{beugen:.12,kopf:[-.06,-.35,.05],fuss:[-.40,.72],ry:PI-.35});j._haengen('l');j._haengen('r');j.mimik('staunen',.9,{t,kopf:false});fest(j,-.2,0);
    s.mimikFolge(t,[[0,'grinsen',1],[.55,'neutral',.6,.22],[N-.12,'ratlos',.9,.25]],{kopf:false,leben:t<.4,lidschlag:false,regler:{eyeWide:.5+.5*f,browInnerUp:.4*f,mouthPucker:.25*f}});fest(s,0,0);
    B.S.setze({t,st:0,rand:.9});kamBahn(b,t,[[0,[.225,1.475,.68],[-.01,1.350,-.19],37],[1.7,[.200,1.455,.59],[.0,1.362,-.18],33]]);b.fokus(V(.05,1.39,0),{blende:.6})}}};

// 7 ------------------------------------------------------------------ er filmt sich
const FILM=HOPS(.45,1.6,9,.30);
// Handy in der rechten Hand: Finger hinten, Daumen vorn an der Kante. p = Mitte des Handys, ry = Richtung des Bildschirms, nick = Neigung
function haelt(m,h,n,p,ry,nick,{ell}={}){h.rotation.set(nick,ry,0,'YXZ');h.updateMatrix();const o=V(0,.076,0).applyEuler(h.rotation);h.position.copy(p).sub(o);h.updateMatrixWorld(true);const k=n==='r'?1:-1,L=(x,y,z)=>V(x,y,z).applyEuler(h.rotation);
  // Handfläche hinter dem unteren Drittel, vier Finger greifen um die ferne Kante, Daumen liegt vorn an der nahen
  const G=h.localToWorld(V(k*.004,.058,-.013));punktHand(m,n,G,{finger:L(-k*.86,.50,-.06),flaeche:L(0,.0,1),ellbogen:ell||m._r_(n==='r'?-.9:.9,-1,-.1)},[.30,{zei:.15,mit:.37,rin:.38,kle:.30,dau:.10,spreiz:.0}],.070,.021)}
const FILMORT=V(.03,1.13,.40),FILMAUGE=V(-.03,1.275,.70);
const filmt={name:'filmt',ab:{satz:8},bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),h=handy(b,{an:true});b.add(j);b.add(s);b.look('klar',LOOKR);const F=b.zeit(8,'filmt')-.10,St=b.zeit(8,'Handy')+.14;h.schirm.material.color.set('#e9d2b4');const li=new T.PointLight('#dfe6f5',.045,.8,1.6);b.add(li);
  const rot=b.leucht('#ff3b28',1.2),pu=b.kugel(.0022,rot,[.016,.128,-.0098],h);
  return t=>{B.lauf(t,{dampf:{staerke:0}});const hoch=s1(t,-.25,F),stp=s1(t,St-.12,St)*(1-s1(t,St+.06,St+.2));
    stell(j,FILMAUGE,{beugen:.05,kopf:[.04,0,.03*sin(t*2)],atem:sin(t*3)*.6,fuss:[-.03,.72]});const P=V(.30,1.02,.42).lerp(FILMORT,hoch);haelt(j,h,'r',P.add(V(0,.0025*sin(t*5)-.004*stp,0)),0,lerp(-.7,-.30,hoch));
    // linker Zeigefinger tippt Stopp auf den Bildschirm
    const T0=h.localToWorld(V(-.018,.030,.006)),u=s1(t,St-.46,St-.10)*(1-s1(t,St+.17,St+.55));j._haengen('l');if(u>0)tipp(j,'l',T0.add(V(-.004,.0,.030*(1-stp))),u);
    li.position.copy(h.localToWorld(V(0,.08,.05)));pu.visible=t>F&&t<St&&(t*2.4%1)<.62;h.schirm.material.color.set(t<F?'#8a7f70':'#e9d2b4');
    j.mimikFolge(t,[[0,'entschlossen',.9],[F+.1,'konzentriert',1,.2]],{kopf:false,leben:t<F,regler:{mouthSmileLeft:.55*s1(t,St,St+.15),mouthSmileRight:.35*s1(t,St,St+.15),eyeWide:.6*s1(t,F,F+.2)*(1-s1(t,St,St+.2))}});sprung(j,t,FILM.filter(q=>q[0]<St));j._blick[1]-=.16;
    const r=.5+.5*sin(t*3.2);stell(s,V(.27+.03*r,1.43+.012*r,.93),{beugen:.10,neigen:.10+.04*r,kopf:[.02,.20,.14+.06*r],atem:sin(t*3),fuss:[.36,1.0],ry:PI+.25,tief:-.004});s._haengen('l');s._haengen('r');s.schau(P,.55);s.mimik('neugierig',1.1,{t,kopf:false});
    kamBahn(b,t,[[0,[-.25,1.33,.02],[.060,1.165,.66],57],[1.9,[-.24,1.325,.03],[.055,1.170,.66],55]]);b.fokus(j.kopf,{blende:.35})}}};
// Zeigefingerkuppe auf Punkt
// u: 0 = Arm hängt locker, 1 = Kuppe auf dem Punkt; der Finger streckt sich erst unterwegs
function tipp(m,n,ziel,u=1){const k=n==='l'?1:-1,f=s1(u,.25,.85);m.updateMatrixWorld(true);if(u<1){const a=m.k['zei3_'+n].getWorldPosition(V());ziel=a.lerp(ziel,u).add(m._r_(k*.10,0,.05).multiplyScalar(sin(u*PI)))}const op={finger:m._r_(-k*.05,-1,.12).lerp(m._r_(-k*.75,.12,.65),u),flaeche:m._r_(-k,0,-.2).lerp(m._r_(0,-.6,-.6),u),ellbogen:m._r_(k*lerp(.35,1,u),lerp(-.35,-.7,u),lerp(-1,-.1,u))};const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,lerp(.26,.85,f),{zei:lerp(.20,.08,f),mit:lerp(.26,.85,f),rin:lerp(.30,.9,f),kle:lerp(.32,.9,f),dau:lerp(.3,.6,f)});m.updateMatrixWorld(true);if(i<3){const a=m.k['zei3_'+n].getWorldPosition(V()),c=m.k['zei2_'+n].getWorldPosition(V());h.add(ziel.clone().sub(a.clone().add(a.clone().sub(c).setLength(.018))))}}}

// 8 ------------------------------------------------------------------ Und da hüpfen sie!
const VID=HOPS(.10,2.4,12,.30);
const huepfen={name:'huepfen',ab:{satz:9},bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),k=junge(),h=handy(b,{an:true});b.add(j);b.add(s);b.add(k);b.look('klar',LOOK);const V0=video(b,h,{weg:[j,s,h],nur:[k]}),Hu=b.zeit(9,'hüpfen');
  return t=>{B.lauf(t,{dampf:{staerke:.05}});
    stell(k,V(0,1.275,.70),{beugen:.05,kopf:[.02,0,.03*sin(t*2)],atem:sin(t*3)*.6,fuss:[0,.72]});k._haengen('l');k._haengen('r');k.mimik('konzentriert',.9,{t,kopf:false,leben:false,regler:{eyeWide:.7,browInnerUp:.2}});sprung(k,t,VID);V0.setze([.0,1.245,.335],[0,1.268,.70],31,{lauf:clamp(.05+t*.45)});
    const zu=s1(t,Hu-.1,Hu+.15);// beide rücken über dem Handy zusammen
    stell(j,V(-.150+.012*zu,1.255+.006*sin(t*9)*zu,.66),{beugen:.16,neigen:-.03,kopf:[.30,-.10,.04],atem:sin(t*3),fuss:[-.17,.76]});stell(s,V(.165-.014*zu,1.335,.69),{beugen:.22,neigen:.03,kopf:[.30,.14,-.05],atem:sin(t*3.4),fuss:[.19,.84]});
    const P=V(.0,1.03,.46);haelt(j,h,'r',P,0,-.62,{ell:V(.35,-1,.35)});s._haengen('r');s._haengen('l');j._haengen('l');
    j.schau(P,.0);j.mimik('staunen',1,{t,kopf:false});s.mimik('staunen',1,{t,kopf:false});
    kamBahn(b,t,[[0,[.02,1.60,1.22],[.0,1.010,.42],38],[Hu+.05,[.01,1.47,.93],[.0,1.005,.41],37],[Hu+.35,[.0,1.42,.83],[.0,1.005,.41],35],[1.7,[.0,1.41,.81],[.0,1.007,.41],34]]);b.fokus(P,{blende:.55})}}};

// 9 ------------------------------------------------------------------ Wer versteckt das vor ihm?
const wer={name:'wer',ab:{satz:10},bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),h=handy(b,{an:true});h.schirm.material.color.set('#e9d2b4');b.add(j);b.add(s);b.look('klar',LOOKR);const v=b.zeit(10,'versteckt'),d=b.zeit(10,'dann'),i=b.zeit(10,'ihm');
  // Blicke: Spiegel (vorn), Schwester, Dusche hinten, eigene Stirn
  const kopfY=t=>kf(t,[[0,0],[v-.12,0],[v+.10,.62],[v+.28,.62],[d-.05,-.70],[i-.20,-.70],[i+.02,0]]),K=[[0,0,-.30],[.30,.05,.02],[v-.16,.32,.05],[v+.14,.10,.06],[v+.23,-.32,.02],[d-.02,-.18,.05],[i-.22,.20,.10],[i-.02,.0,.50]];
  return t=>{B.lauf(t,{tuch:.05,dampf:{staerke:0}});const se=s1(t,.05,.6),y=kopfY(t),st=s1(t,i-.10,i+.12);stell(j,V(-.10,1.265,.64),{beugen:.06,drehen:-.12*y,kopf:[.05-.10*st,y*.9,.05*y],atem:sin(t*3),fuss:[-.10,.70]});
    haelt(j,h,'r',V(.02,lerp(1.07,.90,se),.40),.05,lerp(-.4,-1.0,se));j._haengen('l');
    j.mimikFolge(t,[[0,'staunen',1.1],[.42,'misstrauisch',1.1,.25],[i-.05,'verwirrt',1,.15]],{kopf:false,leben:false,regler:{eyeWide:.35+.4*st,browDownLeft:.35*(1-st),mouthPucker:.2*se*(1-st)}});sprung(j,t,K);
    stell(s,V(.125,1.415,.80),{beugen:.10,kopf:[.02,.0,-.05],atem:sin(t*2.7),fuss:[.18,.86],ry:PI-.1});s._haengen('l');s._haengen('r');s.schau(V(.02,1.0,.4).lerp(augen(j),s1(t,v-.02,v+.16)).lerp(V(-1.2,1.3,2.2),s1(t,d-.02,d+.22)*(1-s1(t,i-.14,i+.08))),.5);s.mimikFolge(t,[[0,'staunen',1.1],[v+.05,'pfeifen',1,.25],[d,'verwirrt',1,.2]],{kopf:false,regler:{}});
    kamBahn(b,t,[[0,[-.0,1.37,-.02],[.015,1.235,.70],52],[i-.25,[-.02,1.355,.0],[.005,1.25,.70],50],[2.2,[-.09,1.33,.16],[-.095,1.262,.64],34]]);b.fokus(j.kopf,{blende:.35})}}};

// 10 ----------------------------------------------------------------- Kopfkino
const kopfkino={name:'kopf',ab:{satz:11},async bau(b){const B=bad48(b,{ohneSpiegel:true}),j=junge(),s=schwester(),h=handy(b,{an:true});h.schirm.material.color.set('#e9d2b4');b.add(j);b.add(s);b.look('klar',LOOK);const K=await kino(b),g=hirn(b,K.G);const Z=b.zeit(11,'Kopf')+.10,Bei=b.zeit(12),Sp=b.zeit(12,'Sprung'),Da=b.zeit(12,'dämpft'),Ku=b.zeit(12,'kurz'),Se=b.zeit(12,'Sehen'),Ve=b.zeit(12,'vermutlich'),Da2=b.zeit(12,'damit'),We=b.zeit(12,'Welt'),Vw=b.zeit(12,'verwischt');
  const J=[Bei+.10,Sp+.08,Da+.06,Ku+.02,Se+.04],J2=[Ve+.55,Da2+.02,Da2+.34,We+.06,We+.32,Vw+.10],EN=Vw+.56;const zi=(i)=>[(i%2?-1:1)*.105,.014*(zufall(i,4)-.5)];
  const blick=(t)=>{let a=[-.06,0],roh=0;[...J,...J2,EN+.02].forEach((z,i)=>{const u=clamp((t-z)/.07);if(u>0){const n=zi(i);a=[lerp(a[0],n[0],u*u*(3-2*u)),lerp(a[1],n[1],u)]}});return a};
  const daempf=t=>{let v=0;for(const z of J)v=Math.max(v,s1(t,z-.09,z-.01)*(1-s1(t,z+.15,z+.30)));return Math.max(v,s1(t,EN-.12,EN)*(1-s1(t,EN+.30,EN+.55)))};
  const wusch=t=>{const an=s1(t,Ve+.45,We-.05)*(1-s1(t,EN-.05,EN+.06));let p=0;for(const z of J2)p=Math.max(p,Math.exp(-(((t-z-.05)/.085)**2)));return an*(.30+.70*p)};
  return t=>{const in_=t>=Z;B.visible=!in_;j.visible=s.visible=h.visible=!in_;K.G.visible=in_;if(in_)b.look('klar',{...LOOK,kontakt:1});else b.look('klar',LOOKR);
    if(!in_){B.lauf(t,{dampf:{staerke:0}});stell(j,V(-.10,1.265,.64),{beugen:.06,kopf:[-.05,0,.02*sin(t*5)],atem:sin(t*3),fuss:[-.10,.70]});haelt(j,h,'r',V(.02,.90,.40),.05,-1.0);j._haengen('l');j.mimikFolge(t,[[0,'verwirrt',1],[.55,'staunen',1,.2]],{kopf:false,leben:false,regler:{eyeWide:.7,browInnerUp:.3}});fest(j,0,.50);
      stell(s,V(.125,1.415,.80),{beugen:.10,kopf:[.02,.2,-.05],atem:sin(t*2.7),fuss:[.18,.86],ry:PI-.1});s._haengen('l');s._haengen('r');s.schau(augen(j),.5);s.mimik('verwirrt',1,{t,kopf:false});const m=augen(j);
      kamBahn(b,t,[[0,[-.09,1.33,.16],[-.095,1.262,.64],34],[.72,[-.092,1.332,.175],[-.096,1.262,.64],33.5],[Z-.10,[-.10,1.332,.40],[-.10,1.327,.64],36],[Z,[-.10,1.331,.522],[-.10,1.331,.64],40]]);b.fokus(V(-.10,1.31,.58),{blende:.3});b.blende('#ffd9b8',s1(t,Z-.10,Z));return}
    b.blende('#ffd9b8',1-s1(t,Z,Z+.16));
    const v=daempf(t),w=wusch(t),bl=blick(t),be=blick(t-.03);const frei=s1(t,Ve+.20,Ve+.45)*(1-s1(t,EN-.32,EN-.12)),au=1-v;// Regler: 1 = klar, 0 = gedämpft
    K.regler(au);K.S.b.value=v;K.S.o.value.set(.035+bl[0]+w*.10*sin(t*23),bl[1]+w*.03*sin(t*17));const dx=(bl[0]-be[0]);K.S.w.value.set((t>Ve?.02+w*(.26+.08*sin(t*31)):0),w*.05*sin(t*13));K.S.z.value=.66;
    // ertappt: dreht sich zu uns, Hand hoch, dann zurück an die Arbeit
    const er=s1(t,Z+.18,Z+.34)*(1-s1(t,Bei-.12,Bei+.14)),sw=w*s1(t,Da2,We),erl=s1(t,EN+.05,EN+.35);
    const kn=K.knopf(),S=KINO.sessel;const dr=t<Z+.4?lerp(-2.6,-.25,er):lerp(lerp(-1.0,-.25,er),-.45,sw);const pos=[S[0]+.0+.012*sin(t*27)*sw,.245+.008*abs(sin(t*21))*sw+.012*Math.exp(-(((t-Z-.30)/.09)**2)),S[2]+.02];
    const HK=kn.clone().add(V(.013,.038,-.011)),aL=V(S[0]-.200,.352,S[2]+.10),aR=V(S[0]+.205,.372,S[2]+.04);const wink=V(S[0]+.215,.545+.0,S[2]+.10+.0);wink.x+=.022*sin(t*17)*er;
    const l=HK.clone().lerp(aL.clone().add(V(.0,.0,0)),frei),r=aR.clone().add(V(0,.09,-.02)).lerp(aR,1).lerp(wink,er).lerp(aR.clone().add(V(0,.10,0)),erl);
    g.setze({pos,dreh:[.03+.10*sw*sin(t*19),dr+.06*sin(t*2),.10*sw*sin(t*15)],haende:[l.toArray(),r.toArray()],hrot:[[lerp(1.95,1.6,frei),0,lerp(.80,.2,frei)],[lerp(-1.35,.05,er),0,er*(.25*sin(t*17))]],greif:[lerp(1,.85,frei),lerp(.85,.05,er)],fuesse:[[S[0]-.10,.055+.02*sin(t*22)*sw,S[2]+.27,.25],[S[0]+.06,.055+.02*sin(t*22+2)*sw,S[2]+.27,.25]],
      blick:er>.5?[0,.02]:[lerp(-.05,0,er)+bl[0]*1.3,.16],offen:lerp(lerp(.80,1.08,Math.max(er,sw)),.55,v*.6)*(((t+.4)%2.1)<.10?.1:1),brau:lerp(.2,1.6,Math.max(er,sw)),schraeg:er*.9+sw*1.1-.5*v,mundAuf:lerp(lerp(.0,.42,er),.95,sw),laune:lerp(lerp(.75,-.1,er),-.8,sw)+.6*erl,quet:.05*Math.exp(-(((t-Z-.22)/.06)**2))-.02*sw*sin(t*25)});
    const Y=KINO.o[1];if(t>Ku-.06&&t<Ve-.03){kamBahn(b,t,[[Ku-.06,[-.50,Y+.70,.74],[-.035,Y+.395,.17],36],[Ve,[-.45,Y+.66,.70],[-.035,Y+.40,.17],34]]);b.fokus(V(-.17,Y+.40,.27),{blende:.2});return}
    kamBahn(b,t,[[Z,[.02,Y+.66,1.75],[.02,Y+.40,-.1],60],[Bei-.1,[.02,Y+.66,1.42],[.02,Y+.42,-.1],60],[Bei+.6,[-.02,Y+.70,1.28],[.01,Y+.435,-.1],60],[Ve,[-.04,Y+.70,1.18],[.01,Y+.435,-.1],60],[We,[.0,Y+.66,1.12],[.02,Y+.42,-.1],60],[Vw+.8,[.02,Y+.68,1.20],[.02,Y+.43,-.1],60]],{roll:.05*w*sin(t*9),schuettel:.004*sw});b.fokus(V(KINO.sessel[0],Y+.42,.05),{blende:.12})}}};

// 11 ----------------------------------------------------------------- Jetzt weiß er Bescheid
const bescheid={name:'bescheid',ab:{satz:13},bau(b){const B=bad48(b),j=junge(),s=schwester(),h=handy(b,{an:true});h.schirm.material.color.set('#e9d2b4');b.add(j);B.S.gesicht=()=>augen(j).add(V(0,-.045,0));b.add(s);b.look('klar',LOOK);const Be=b.zeit(13,'Bescheid'),No=b.zeit(13,'noch'),ge=b.zeit(13,'genau');
  return t=>{B.lauf(t,{dampf:{staerke:.04}});const vo=s1(t,Be+.30,ge+.05),ab=s1(t,Be+.38,No+.05),los=t>No+.08;
    stell(j,V(0,1.285,.56).lerp(AUGE.clone().add(V(0,.004,.02)),vo),{beugen:lerp(-.03,.42,vo),kopf:[lerp(-.02,-.38,vo),0,.05*(1-vo)],atem:.6+.4*sin(t*3),fuss:[0,.56],breit:.12});
    // Handy wie eine Urkunde vor der Brust, dann zurück an seinen Platz auf der Ablage
    if(!los){const P=V(.20,1.08,.34);haelt(j,h,'r',P,PI*.0+.0,-.25);if(ab>0){const p0=h.position.clone(),q0=h.quaternion.clone();HANDYORT(h);h.schirm.material.color.set('#e9d2b4').multiplyScalar(lerp(1,.012,s1(ab,.55,.98)));h.position.lerp(p0,1-ab);h.quaternion.slerp(q0,1-ab);h.updateMatrixWorld(true);const G=h.localToWorld(V(0,.060,lerp(-.016,.016,s1(t,Be+.3,No-.1))));punktHand(j,'r',G.lerp(h.localToWorld(V(0,.085,-.02)),0),{finger:V(-.45,.75,-.75),flaeche:V(-.55,.1,-1),ellbogen:V(.9,-.8,.3)},[.35,{dau:.2}],.075,.026)}}
    else{HANDYORT(h);h.schirm.material.color.set('#e9d2b4').multiplyScalar(.012);const w=s1(t,No+.08,ge);randhand(j,'r',lerp(.235,.23,w),{heb:.16*(1-w),z:lerp(.20,.345,w)})}
    if(vo>.02)randhand(j,'l',-.23,{heb:.12*(1-vo)});else{punktHand(j,'l',j._p(.175,.83,.02),{finger:j._r_(-.8,-.45,.5),flaeche:j._r_(-1,-.1,0),ellbogen:j._r_(1,.1,-.5)},[.35,{dau:.3}],.07,.02)}
    j.mimikFolge(t,[[0,'selbstsicher',1],[Be,'verschmitzt',1.1,.25],[ge-.1,'grinsen',.9,.25]],{kopf:false,regler:{browOuterUpRight:.45}});fest(j,0,0);
    stell(s,V(-.40,1.42,.86),{beugen:.12,kopf:[-.04,-.28,.08],atem:1,fuss:[-.44,.96],ry:PI-.30});for(const [n,k] of [['l',1],['r',-1]])punktHand(s,n,s._p(k*.035,1.10,.17),{finger:s._r_(-k*.35,1,.1),flaeche:s._r_(-k,0,-.2),ellbogen:s._r_(k,-1,-.1)},[.45,{dau:.3}],.07,.02);s.mimik('luft_anhalten',1.1,{t,kopf:false});fest(s,-.15,0);
    B.S.setze({t,st:0,rand:.95});const k=kf(t,[[0,[.33,1.36,.03,48]],[Be-.05,[.44,1.36,.07,47]],[Be+.45,[.72,1.39,.38,45]],[No+.12,[.62,1.40,.74,43]],[ge+.10,[.38,1.355,.72,38]],[2.75,[...KAM0[0],KAM0[2]]]]),zi=augen(j).add(V(-.045,-.075,0)).lerp(V(...KAM0[1]),s1(t,No,ge+.15));b.kamera(k.slice(0,3),zi.toArray(),k[3],{t,wackeln:.0025});b.fokus(j.kopf.getWorldPosition(V()).lerp(V(.05,1.25,0),s1(t,No,ge)),{blende:.35})}}};

// 12 ----------------------------------------------------------------- tut wieder, als wäre nichts
const nichts={name:'nichts',ab:{satz:14},bau(b){const B=bad48(b),j=junge(),s=schwester(),h=handy(b);b.add(j);B.S.gesicht=()=>augen(j).add(V(0,-.045,0));b.add(s);b.look('klar',LOOK);const D=b.dauer,ti=b.zeit(14,'tut'),wi=b.zeit(14,'wieder'),al=b.zeit(14,'als'),ni=b.zeit(14,'nichts');
  return t=>{const st=s1(t,al-.35,ni+.25);B.lauf(t,{dampf:{staerke:lerp(.05,.45,s1(t,ti,al+.2))*(1-.75*s1(t,ni,D-.05)),hoch:.62,ort:[.05,.80,.12],zieh:-.09,breit:.22}});HANDYORT(h);
    // die Schwester schleicht kichernd aus dem Spiegel
    s.visible=t<1.25;if(s.visible){const g=s1(t,.12,1.2),x=-.40-.62*g;stell(s,V(x,1.42+.014*abs(sin(t*9))*Math.min(1,g*8),.86),{beugen:.12,neigen:.05*g,kopf:[-.04,-.28-.25*g,.08],atem:sin(t*9),fuss:[x-.04,.96],ry:PI-.30});for(const [n,k] of [['l',1],['r',-1]])punktHand(s,n,s._p(k*.035,1.10,.17),{finger:s._r_(-k*.35,1,.1),flaeche:s._r_(-k,0,-.2),ellbogen:s._r_(k,-1,-.1)},[.45,{dau:.3}],.07,.02);s.mimikFolge(t,[[0,'luft_anhalten',1.1],[.12,'kichern',1.1,.2]],{kopf:false,leben:false});fest(s,-.15,0)}
    const se=t>al?sin(clamp((t-al)/.8)*PI):0;bruderHaltung(j,{auge:AUGE.clone().add(V(0,.004*(1-s1(t,ti,al)),.02*(1-s1(t,0,.5)))),atem:sin(t*3)*.6+se,kopf:[-.38,0,.05*sin(t*1.3)*(1-s1(t,ni,D))]});randhand(j,'l',-.23);
    const h0=ni-.02,u=s1(t,h0,D-.10);if(t<h0)randhand(j,'r',.23);else{const q=V(lerp(.23,.158,s1(u,.15,.95))+.045*sin(u*PI),lerp(.785,WY,s1(u,0,.80)),lerp(lerp(.335,.225,s1(u,0,.45)),.004,s1(u,.58,1)));/* erst vor dem Handy hoch, dann über ihm ans Glas; endet genau auf Bild 0 */punktHand(j,'r',q,{finger:V(-.85*u-.12*(1-u),.8*u,-(1-u)),flaeche:V(0,-(1-u),-u),ellbogen:V(.95,-.45,.45)},[lerp(.16,.05,u),{dau:.1,spreiz:.2}],lerp(.075,.09,u),lerp(.012,.018,u))}
    j.mimikFolge(t,[[0,'grinsen',.9],[wi-.15,'neutral',.7,.30],[al,'genervt',.9,.25],[ni+.25,'neugierig',.8,.35]],{kopf:false,leben:false,regler:t>ni+.3?AUFGERISSEN:{eyeWide:.35}});fest(j,0,0);
    B.S.setze({t,st,streif:STREIF,wisch:t>D-.12?[WA,WY,Math.min(WA,lerp(.22,.158,clamp((t-D+.12)/.10))),WY]:undefined,r:.038,hauch:[.055,1.165,.05+.02*se,.7*se]});kamBahn(b,t,[[0,...KAM0],[ti,[.215,1.31,.62],[.008,1.205,-.17],35.5],[al,[.215,1.31,.62],[.008,1.205,-.17],35.5],[D,...KAM0]]);b.fokus(V(.05,1.25,0),{blende:.6})}}};

// Einmal gebraucht: Leinwandbild fürs Kopfkino (Blick des Jungen in den Spiegel, quer aufgenommen)
export const kinobild={name:'kinobild',ab:{satz:0},bau(b){const B=bad48(b),j=junge(),h=handy(b);b.add(j);B.S.nur.push(j);b.look('klar',LOOK);return t=>{B.lauf(t,{dampf:{staerke:0}});HANDYORT(h);j.visible=true;bruderHaltung(j,{auge:AUGE.clone().add(V(0,.02,.03))});randhand(j,'r',.23);randhand(j,'l',-.23);j.mimik('neugierig',.8,{t,kopf:false,leben:false,regler:{eyeWide:.5}});fest(j,0,0);B.S.setze({t,st:0});b.kamera([.0,1.245,.56],[0,1.245,-.2],58,{t:0,wackeln:0,roll:PI/2});b.fokus(V(0,1.25,0),{blende:0});j.visible=false}}};
const FILM_=[wischen,augenS,flummis,kaputt,tausch,ihre,siehtnichts,filmt,huepfen,wer,kopfkino,bescheid,nichts];
// ------------------------------------------------------------------- Ton: nur gespeicherte Klänge, Höhepunkt genau auf das Bild
const SPITZ={"effekt-squeak":0.0,"effekt-boing":0.14,"effekt-plopp":0.12,"effekt-plopp_2":0.22,"alltag-taste_klick":0.02,"mensch-lachen_leise_frau":0.5,"mensch-lachen_leise_frau_2":0.82,"mensch-lachen_leise_frau_3":0.72,"neu-einatmen_schreck_frau":0.11,"alltag-kind_schnuppert":0.2,"mensch-seufzer_frau":0.3,"effekt-whoosh_sanft":0.54,"effekt-wisch_schnell":0.2,"effekt-whoosh2":0.56,"effekt-swish":0.38,"alltag-handy_ablegen":0.16,"alltag-ablegen_leicht":0.0,"alltag-stoff_jacke":0.68,"alltag-stoff_jacke_2":0.7,"alltag-stoff_jacke_3":0.66,"effekt-hiss":0.06,"effekt-tada":0.02,"neu-zurueckspulen":0.23,"alltag-wassertropfen":0.0,"mensch-aufatmen_mann":0.26,"effekt-drip":0.3,'neu-glas_wischen':0.08,'neu-flummi_hopp':0.02,'neu-holz_klopf':0.02,'neu-schieberegler':0.23,'neu-aufnahme_ton':0,'neu-frau_hm':0.06,'neu-barfuss_fliesen':0.02};
const k=(i,klang,t,vol,o={})=>{const {versatz=0,...ab}=FILM_[i].ab;return{klang,ab,versatz:+Math.max(versatz-.06+t-(SPITZ[klang]||0)/(o.tempo||1),i?-99:-.14).toFixed(3),vol,...o}};
const huepf=(i,F,von,bis,vol)=>F.slice(1).filter(q=>q[0]>von&&q[0]<bis).map((q,n)=>k(i,'neu-flummi_hopp',q[0]+.02,vol*(.85+.15*(n%2)),{tempo:1+.10*((n*2)%5)/2}));
const bett=(klang,satz,bis,vol,o={})=>({klang,ab:{satz},versatz:satz?-.25:-.14,...(bis?{bis:{satz:bis}}:{dauer:40}),schleife:true,vol,rein:satz?.35:.05,raus:.35,...o});
const ton=[
  bett('alltag-amb_wohnung',0,11,.42,{bis:{satz:11,wort:'Kopf'}}),bett('neu-wasserhahn_leise',0,11,.26,{bis:{satz:11,wort:'Kopf'}}),bett('neu-magen_raum',11,13,.34,{ab:{satz:11,wort:'Kopf'},versatz:-.1}),bett('neu-wasserhahn_leise',11,13,.05),bett('alltag-amb_wohnung',13,0,.42,{dauer:6.1}),bett('neu-wasserhahn_leise',13,0,.26,{dauer:6.1}),
  k(0,'neu-glas_wischen',.02,.62),k(0,'alltag-stoff_jacke',.80,.22),k(0,'alltag-ablegen_leicht',1.35,.22),k(0,'alltag-kind_schnuppert',2.60,.42),
  k(1,'effekt-plopp',.19,.42),k(1,'effekt-plopp_2',1.39,.42),k(1,'effekt-whoosh_sanft',2.56,.24),k(1,'effekt-drip',3.95,.34),k(1,'neu-frau_hm',4.45,.30,{tempo:1.22}),
  ...huepf(2,HOPSF,0,1.8,.24),...huepf(2,HOPSF,1.8,2.64,.55),k(2,'mensch-lachen_leise_frau',1.68,.46,{tempo:1.16}),...[.172,.517,.862,1.207].map((q,n)=>k(2,n%2?'neu-flummi_hopp':'effekt-boing',2.64+q,.30,{tempo:1.15+.1*n})),k(2,'mensch-lachen_leise_frau_3',3.25,.50,{tempo:1.16}),
  k(3,'effekt-wisch_schnell',.02,.16),k(3,'alltag-stoff_jacke_2',.40,.20),...[.74,.96,1.18].map((q,n)=>k(3,'neu-holz_klopf',q,.70-.06*n,{tempo:1+.03*n})),k(3,'alltag-stoff_jacke_3',1.40,.16),
  k(4,'alltag-stoff_jacke',.24,.38),k(4,'neu-barfuss_fliesen',.12,.40),k(4,'effekt-whoosh_sanft',.56,.24),k(4,'alltag-ablegen_leicht',.66,.24),k(4,'mensch-lachen_leise_frau_2',1.15,.30,{tempo:1.18}),
  ...huepf(5,IHRE,0,1.84,.42),k(5,'neu-einatmen_schreck_frau',1.20,.36,{tempo:1.12}),
  k(6,'effekt-whoosh_sanft',.02,.18),k(6,'effekt-drip',.98,.36),k(6,'mensch-seufzer_frau',1.22,.24,{tempo:1.12}),
  k(7,'alltag-stoff_jacke_3',.20,.30),k(7,'neu-aufnahme_ton',.38,.42),...huepf(7,FILM,0,1.4,.20),k(7,'alltag-taste_klick',1.40,.50),k(7,'neu-aufnahme_ton',1.44,.42,{tempo:.84}),
  k(8,'effekt-whoosh_sanft',.62,.28),...huepf(8,VID,0,1.6,.46),k(8,'neu-einatmen_schreck_frau',.82,.24,{tempo:1.12}),
  k(9,'effekt-swish',.38,.20),k(9,'effekt-swish',.88,.20,{tempo:.92}),k(9,'effekt-boing',1.61,.26,{tempo:1.35}),
  k(10,'effekt-whoosh2',1.0,.42),k(10,'effekt-plopp',1.10,.30),k(10,'effekt-squeak',1.36,.34),...[1.93,2.41,2.79,3.23,3.73].flatMap((q,n)=>[k(10,'neu-schieberegler',q-.10,n>2?.42:.30,{tempo:1+.04*n}),k(10,'neu-schieberegler',q+.16,n>2?.36:.24,{tempo:1.2})]),
  k(10,'effekt-swish',4.60,.22),...[4.83,4.91,5.23,5.31,5.57,5.79].map((q,n)=>k(10,'effekt-wisch_schnell',q+.03,n>1&&n<4?.13:.22,{tempo:1+.07*(n%3)})),k(10,'neu-zurueckspulen',5.30,.10),...[1.93,2.41,2.79,3.23,3.73].map((q,n)=>k(10,'neu-flummi_hopp',q+.02,.16,{tempo:1+.05*(n%3)})),k(10,'effekt-squeak',5.05,.26,{tempo:1.1}),k(10,'neu-schieberegler',6.17,.62,{tempo:.95}),k(10,'mensch-aufatmen_mann',6.42,.24,{tempo:1.3}),
  k(11,'neu-einatmen_schreck_frau',.20,.24,{tempo:1.12}),k(11,'effekt-tada',.64,.20),k(11,'alltag-stoff_jacke',1.05,.24),k(11,'alltag-handy_ablegen',1.56,.52),k(11,'alltag-ablegen_leicht',2.0,.22),k(11,'effekt-whoosh_sanft',1.35,.16),
  k(12,'mensch-lachen_leise_frau_3',.66,.30,{tempo:1.18}),k(12,'neu-barfuss_fliesen',.22,.34),{klang:'effekt-hiss',ab:{satz:14,wort:'wieder'},versatz:.15,dauer:1.3,vol:.10,rein:.35,raus:.6},k(12,'mensch-seufzer_frau',1.72,.30,{tempo:1.3}),k(12,'alltag-stoff_jacke_2',2.45,.24),k(12,'neu-glas_wischen',2.97,.40),
];
export default{look:'klar',musik:'musik-verspielt_1',szenen:FILM_,ton:[{ende:.015,ab:0},...ton]};
