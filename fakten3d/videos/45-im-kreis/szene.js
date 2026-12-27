import {T,V,kf,lerp,clamp,stufe,raus,rein,zufall,rausch,griffziel,hinlangen} from 'fakten3d';
import * as W from 'welt';
import {wald,fallLaub,H,steinpilz,STUMPF} from './wald.js';
import {mann,handschuh,korb,traegt} from './figur.js';
import {saumFrei} from './kleid.js';
import {hud,hook,spur} from './hud.js';
import {karte,kartenSonne,ortAuf,SONNE} from './karte.js';
import {feld,leute,HF} from './feld.js';
const TOP=STUMPF.h+.004,PI=Math.PI,kopfP=m=>m.k.kopf.localToWorld(V(0,.09,.09)),mix=(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u));
// Ziel auf Armlänge begrenzen
const reich=(m,n,P)=>{m.updateMatrixWorld(true);const q=k=>m.k[k+n].getWorldPosition(V()),a=q('oa_'),e=q('ua_'),h=q('ha_'),L=a.distanceTo(e)+e.distanceTo(h)-.02,d=P.clone().sub(a);return d.length()>L?a.add(d.setLength(L)):P};
const tick=(b,f)=>{b.weltTicks??=[];b.weltTicks.push(f)};
// Handschuh auf dem Stumpf: in Film immer genau gleich, Finger in Laufrichtung (+z)
const LAGE=h=>h.form({biege:.0001}).lege([-.05,TOP+h.dick*.9,-.125],[.16,0,1],[0,-1,0]);
// Ausstattung der Lichtung mit Mann
const FREI=(x,z)=>(Math.abs(x-.6)<.55&&z>-3.5&&z<4.5)||Math.hypot(x-1.15,z-1.3)<1.1||Math.hypot(x,z)<.7||(x<0&&x>-1.9&&Math.abs(z)<1.3)||Math.hypot(x+.2,z-1.2)<1;
const ort=(b,o={})=>{const w=wald(b,{frei:FREI,...o}),m=mann(b),h=handschuh(b,m),k=korb(b),f=fallLaub(b,{n:o.fall??14,...(o.fallO||{})});tick(b,t=>f.setze(t));if(o.mitStumpf!==false){steinpilz(b,{schnitt:true,gr:1.25,pos:[.40,H(.40,.27),.27]});steinpilz(b,{gr:1.15,pos:[.50,H(.50,.36),.36],rot:[.1,1,.1]});LAGE(h)}else h.visible=false;b.aufheller(.5,'#fff1df');b.look('neugier',{saett:1.04,vignette:.28,belichtung:1.05,kontrast:1.16});return{w,m,h,k,f}};
// Pendel des Korbs beim Gehen
const pend=(m,s,op={})=>{const p=m.gehPhase(s,op)*2*PI;return{px:.10*Math.sin(p+.6),pz:.05*Math.sin(p*2)}};
// Rechter Arm locker, Blick auf Punkt mit Mischung
const V3=a=>V(...a);
// Lichtschneise zur Sonne hin: hier steht kein Baum im Weg, sonst käme sie nie bei ihm an (Szene 10 und 11)
const SONNE_R=[.62,.62,.48],SCHNEISE=(x,z)=>{const l=Math.hypot(SONNE_R[0],SONNE_R[2]),dx=SONNE_R[0]/l,dz=SONNE_R[2]/l,q=x*dx+z*dz;return q>-1&&q<17&&Math.abs(x*dz-z*dx)<3.6+.05*q};
// Anfang und Ende des Films teilen sich Weg und Einstellung
const Z0=-.12,A0={laenge:.56,beugen:.07,phase:.10},WEG0=s=>[.60+.02*Math.sin(s*2),Z0+s,.02*Math.cos(s*2)];
const KAM0=(z)=>[[.44,2.42,z+1.18],[.42,1.17,z+.10],52];
const HIMMELBLICK=(m,t)=>{m.schau(m.position.clone().add(V(-.25+.12*Math.sin(t*1.7),4.2,2.3)),.95);m.mimik('besorgt',.95,{t,regler:{jawOpen:.10}})};
// ------------------------------------------------------------------ Ton: alles aus den Bildzeiten gerechnet
// Szenenanfänge: [Zuordnung, Abstand Wort - Szenenanfang]
const SZ=[[{satz:0},.2],[{satz:1},.06],[{satz:3},.06],[{satz:4},.06],[{satz:4,wort:'und'},.06],[{satz:6},.06],[{satz:6,wort:'und'},.06],[{satz:7},.06],[{satz:8},.06],[{satz:9,wort:'und'},.06],[{satz:10},.06],[{satz:11},.06],[{satz:12},.16]];
const PEAK={'effekt-whoosh_sanft':.54,'alltag-stoff_wolle':.76,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_3':.18,'mensch-aufatmen_mann':.26,'alltag-seufzer_mann':.28,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'effekt-swish':.38,'effekt-boing':.14,'effekt-glitzer':.38,'alltag-taste_klick':.02,'neu-schritt_laub':.12,'neu-schritt_laub_2':.12,'neu-klaps_stoff':.06,'neu-korb_knarzen':.3,'neu-laub_rascheln':.3,'neu-kraehe':.15};
// Klang k mit seinem Höhepunkt genau auf Sekunde t der Szene i
const kl=(i,k,t,vol,o={})=>{const p=(PEAK[k]||0)/(o.tempo||1);return{klang:k,ab:SZ[i][0],versatz:+Math.max(t-SZ[i][1]-p,i?-99:-.2).toFixed(3),vol,...o}};
// Aufsetzen der Füße aus dem Gangbild: Weg(t), Schrittlänge, Startphase
const tritte=(i,weg,L,p0,a,e,vol)=>{const R=[],ph=t=>Math.floor((weg(t)*.6/L+p0)*2+1e-6);let n=0;for(let t=a+.01;t<e;t+=.01)if(ph(t)>ph(t-.01)){R.push(kl(i,(n+i)%2?'neu-schritt_laub_2':'neu-schritt_laub',t,vol*(.85+.3*zufall(n,i)),{tempo:+(.92+.18*zufall(n,i+40)).toFixed(3)}));n++}return R};
// Einzelne Schritte im Gras aus der Aufnahme (erster Tritt der Datei bei 1,56 s)
const grasTritte=(i,weg,L,p0,a,e,vol)=>tritte(i,weg,L,p0,a,e,vol).map((k,n)=>({klang:'alltag-schritte_gras',ab:k.ab,versatz:+(k.versatz+.12/k.tempo-.09).toFixed(3),von:[1.47,2.03,2.63][n%3],dauer:.40,vol:k.vol,rein:.02,raus:.14}));
const TON=[
  {klang:'neu-amb_herbstwald',ab:{satz:0},versatz:-.2,bis:{satz:6},schleife:true,vol:.8,rein:.15,raus:.35},
  {klang:'raum-voegel_garten',ab:{satz:6},versatz:-.15,bis:{satz:7},schleife:true,vol:.7,rein:.2,raus:.3},
  {klang:'neu-amb_herbstwald',ab:{satz:7},versatz:-.2,dauer:15.45,schleife:true,vol:.8,rein:.3,raus:.15},
  // 0
  kl(0,'neu-kraehe',.45,.30),kl(0,'alltag-taste_klick',.03,.30),...tritte(0,t=>.98*Math.min(t,2.95),.56,.10,0,3.2,.36),kl(0,'neu-korb_knarzen',1.15,.20),kl(0,'effekt-whoosh_sanft',1.72,.27),kl(0,'neu-korb_knarzen',3.08,.28),kl(0,'alltag-stoff_jacke',3.34,.30),
  // 1
  ...tritte(1,t=>1.28*raus(clamp(t/1.02)*.85)/raus(.85),.56,0,0,1.02,.5),kl(1,'neu-laub_rascheln',1.05,.28),kl(1,'alltag-stoff_wolle',1.55,.39),kl(1,'mensch-lachen_leise_mann',2.25,.28),kl(1,'alltag-stoff_jacke',2.50,.30),kl(1,'alltag-stoff_jacke_2',2.95,.28),
  // 2
  kl(2,'alltag-stoff_wolle',.30,.25),kl(2,'neu-korb_knarzen',.55,.13),kl(2,'effekt-boing',1.00,.19),
  // 3
  kl(3,'alltag-stoff_wolle',.45,.40),kl(3,'alltag-ablegen_weich',.62,.50),kl(3,'neu-klaps_stoff',1.08,.39),kl(3,'neu-klaps_stoff',1.50,.36,{tempo:1.08}),
  // 4
  kl(4,'neu-laub_rascheln',.25,.34),kl(4,'neu-laub_rascheln',.95,.26,{tempo:1.12}),kl(4,'effekt-whoosh_sanft',1.02,.25),kl(4,'alltag-stoff_jacke_3',1.96,.16),kl(4,'neu-korb_knarzen',2.25,.16),kl(4,'effekt-swish',2.50,.10),kl(4,'neu-korb_knarzen',2.72,.16,{tempo:1.1}),kl(4,'neu-schritt_laub',2.97,.75),
  // 5, 6
  ...grasTritte(5,t=>Math.max(0,t-.10)*1.02,.58,0,.1,2.88,.34),...grasTritte(5,t=>Math.max(0,t-.10)*.989,.52,.35,.1,2.88,.24),kl(5,'horror-stift_schreibt_2',.25,.26,{dauer:2.2,raus:.3}),kl(6,'effekt-whoosh_sanft',.22,.34),{klang:'alltag-schritte_gras',ab:SZ[6][0],versatz:.0,von:1.0,bis:{satz:7},vol:.18,tempo:1.5,rein:.2,raus:.3},kl(6,'effekt-glitzer',.75,.20),
  // 7
  kl(7,'neu-klaps_stoff',.16,.49),kl(7,'neu-klaps_stoff',.52,.46,{tempo:.94}),kl(7,'alltag-seufzer_mann',.98,.34),kl(7,'alltag-stoff_wolle',1.48,.34),
  // 8
  ...tritte(8,t=>.35+1.05*t-(t>1.58?.18*(t-1.58):0),.62,0,0,3.9,.27),kl(8,'effekt-swish',.20,.12),kl(8,'alltag-uhr_tickt',.30,.15,{dauer:1.25,raus:.15}),kl(8,'effekt-whoosh_sanft',1.72,.26),kl(8,'neu-korb_knarzen',2.6,.16),
  // 9
  ...tritte(9,t=>26+1.05*t,.62,0,0,1.38,.18),kl(9,'effekt-whoosh_sanft',1.02,.15),kl(9,'alltag-taste_klick',1.12,.16),
  // 10
  ...tritte(10,t=>1.32*t,.70,0,0,1.22,.48),kl(10,'effekt-glitzer',.60,.32),{klang:'raum-voegel_garten',ab:{satz:10,wort:'Sonne'},versatz:-.3,bis:{satz:11,wort:'schiebt'},schleife:true,vol:.65,rein:.35,raus:.6},kl(10,'mensch-aufatmen_mann',1.02,.32),kl(10,'effekt-whoosh_sanft',1.24,.42),{klang:'alltag-uhr_tickt',ab:{satz:10,wort:'er'},versatz:.05,bis:{satz:11},schleife:true,vol:.24,tempo:1.6,raus:.15},
  // 11
  ...tritte(11,t=>t*1.3-.55*clamp((t-.5)/.7)*Math.max(0,t-.5)*.6,.70,0,0,1.3,.28),{klang:'effekt-wind',ab:{satz:11,wort:'dann'},von:14.6,dauer:2.6,vol:.28,rein:.5,raus:.8},kl(11,'alltag-stoff_jacke',.90,.14),kl(11,'alltag-seufzer_mann',.98,.16),kl(11,'effekt-whoosh_sanft',1.34,.22),{klang:'alltag-uhr_tickt',ab:{satz:11,wort:'Wolke'},versatz:.05,bis:{satz:12},schleife:true,vol:.15,tempo:1.95,raus:.1},kl(11,'effekt-ding',2.28,.20),
  // 12
  ...tritte(12,t=>t<.52?t*.93:.484,.56,.02,0,.52,.26),kl(12,'mensch-erschrecken_mann_2',.50,.17),kl(12,'neu-korb_knarzen',.66,.10),kl(12,'alltag-stoff_jacke_2',.90,.10),kl(12,'effekt-whoosh_sanft',1.52,.13),kl(12,'alltag-taste_klick',1.72,.20),kl(12,'neu-schritt_laub',2.10,.50),kl(12,'neu-schritt_laub_2',2.52,.50)
];
export default {stimmung:'neugier',musik:'musik-verspielt_1',szenen:[
// 0 ------------------------------------------------------------------ Hook: von oben, Rahmen, Uhr
{name:'Immer geradeaus',ab:{satz:0},bau(b){const {w,m,h,k}=ort(b,{sonne:0,blick:[0,1],laubMitte:[.3,.6]}),H0=hud(b,m),HO=hook(b,['ER MERKT','ES NICHT']);const T1=1.62,T2=2.02,HALT=3.06,v=.98;
  return t=>{w.licht(0);const tt=t<HALT-.25?t:HALT-.25+.25*raus((t-HALT+.25)/.5),s=tt*v;const um=-1.80*stufe(HALT-.16,HALT+.70,t);m.wandern(s,x=>{const q=WEG0(x);q[2]+=um;return q},A0);traegt(m,k,t,pend(m,s,A0));
    const u=stufe(T1-.25,T2,t),z=m.position.z;if(t<T1){HIMMELBLICK(m,t);if(t>T1-.3)m.schau(kopfP(m).lerp(V(0,0,0),0).add(V(0,lerp(3,.2,stufe(T1-.3,T1,t)),2)),.9)}
    else{// etwas Rotes im Augenwinkel: erst Blick, dann Kopf, dann dreht er sich über rechts zum Stumpf hinter sich um
      const q=stufe(HALT-.32,HALT+.42,t),g=-2.80*q;m.schau(kopfP(m).add(V(Math.sin(g)*3,lerp(-.03,-1.15,q),Math.cos(g)*3)),lerp(.8,.95,q));m.mimikFolge(t,[[0,'entschlossen',.9],[HALT-.22,'verwirrt',.95,.25]])}
    const e=u*u*(3-2*u),[p,q0,f]=KAM0(z),p1=[.72,1.58,z+1.85],q1=[.60,1.47,z];const P=mix(p,p1,e);b.fokus(kopfP(m),{blende:.7});b.kamera(P,mix(q0,q1,e),lerp(f,33,e),{t,wackeln:.003,roll:.04*Math.sin(e*PI)});
    H0.setze(t,{min:845,a:1-stufe(1.62,1.86,t),ra:1-stufe(1.5,1.75,t)});HO.setze(t,{aus:1.56,x:.29,y:.235,br:.50})}}},
// 1 ------------------------------------------------------------------ Fund
{name:'Roter Handschuh',ab:{satz:1},bau(b){const {w,m,h,k}=ort(b,{sonne:0,laubMitte:[.3,.3],blick:null});const T1=1.02,T2=1.86,g1=1.42;const pf=s=>{const u=clamp(s/1.5);return[lerp(.60,.66,u),2.75-s*1.35,PI-.06-.2*u]};
  const steh=(t,beug,tief)=>{m.stell(.70,-.02,-PI/2);m.stand(t,{l:[.12,.03],r:[-.12,-.05],beugen:beug,tief:tief})};
  const greif=(P)=>griffziel(P,[-.55,-.80,.10],[-.35,.1,1],{vor:.115,ab:.022});
  return t=>{w.licht(0);if(t<T1){const s=1.28*raus(clamp(t/T1)*.85)/raus(.85);m.wandern(s,pf,{laenge:.56,beugen:.12});traegt(m,k,t,pend(m,s,{laenge:.56}));m.schau(V(-.05,TOP,0),.95);m.mimik('neugierig',.95,{t});LAGE(h);const u=stufe(0,T1,t);const kq=stufe(.52,.90,t);b.fokus(kq<.5?V(-.03,TOP,0):kopfP(m),{blende:.9});b.kamera([lerp(-.40,-.55,kq),lerp(1.0,1.05,kq),lerp(-.66,-.95,kq)],[lerp(.02,.22,kq),lerp(.42,.98,kq),lerp(.10,.55,kq)],lerp(44,50,kq),{t});return}
    if(t<T2){// Griff in Großaufnahme
      const u=stufe(T1,g1,t),a=stufe(g1+.06,T2,t),K0=V(-.05,TOP+.018,-.10),auf=V(0,.30*a,0),Z=griffziel(K0.clone().add(auf).add(V(.10*(1-u),.16*(1-u),-.02*(1-u))),[-.72,-.66,.16],[.15,-.55,.8],{vor:.105,ab:.018});hinlangen(m,s=>steh(t,.55+.75*s,.05+.24*s),[['r',Z.ziel]]);traegt(m,k,t,{ab:.3,vor:.25,pz:.05*Math.sin(t*5)});m.hand('r',Z.ziel,{finger:Z.finger,flaeche:Z.flaeche,ellbogen:V(.3,.6,-.8)});m.finger('r',lerp(.16,.46,u),{dau:lerp(.1,.62,u)});m.schau(V(-.05,TOP,0),.9);m.mimik('neugierig',.9,{t});
      if(a<=0)LAGE(h);else{const q=stufe(0,.75,a);h.form({biege:-.5*Math.sin(q*PI)*.8,falte:.8*q});const f=V(.16,0,1).lerp(V(.02,-1,.12),q);h.lege(K0.clone().add(auf).add(V(0,.0,-.01)),f,V(0,-1,0).lerp(V(1,0,.1),q))}
      b.fokus(h.position,{blende:.9});b.kamera([-.62,1.16+.16*a,-.42],[-.05,.545+.20*a,-.07],37,{t});return}
    // aufgerichtet, strahlt, winkt damit zwischen die Bäume
    const u=t-T2,D=b.dauer-T2,auf=stufe(0,.34,u);steh(t,lerp(.35,.02,auf),lerp(.05,.012,auf));const wi=Math.sin((u-.3)*8.5)*stufe(.25,.5,u),P=m._p(-.375-.06*wi,lerp(1.16,1.66,auf)+.02*Math.cos(wi*3),.42);m.hand('r',P,{finger:m._r_(.10-.32*wi,.90,.36),flaeche:m._r_(.1,-.2,1),ellbogen:m._r_(-.8,-.8,-.1)});m.finger('r',.80,{zei:.72,dau:.70});traegt(m,k,t,{ab:.24,pz:.04*Math.sin(t*4)});
    const G=m.handpunkt('r',.082,.030,.0);h.form({biege:-.85*Math.cos((u-.3)*8.5-.6)*stufe(.25,.5,u),seit:.25*Math.sin((u-.3)*8.5),falte:.85});h.lege(G,m._r_(.62*Math.cos((u-.3)*8.5-.35)*stufe(.2,.5,u)*-.6,-1,.10),m._r_(0,.1,-1));
    const bl=stufe(.55,.85,u)-2*stufe(1.05,1.3,u);m.schau(m.position.clone().add(m._r_(1.6*bl,1.75,2.6)),.9);m.mimik('begeistert',lerp(.6,1,auf),{t});const kz=lerp(2.45,2.15,u/D);b.fokus(kopfP(m),{blende:.8});b.kamera([.70-kz,1.42,-.42+.10*u/D],[.66,1.40,-.12],38,{t})}}},
// 2 ------------------------------------------------------------------ Es ist sein eigener
{name:'Sein eigener',ab:{satz:3},bau(b){const {w,m,h,k}=ort(b,{sonne:0});return t=>{w.licht(0);const u=stufe(0,.42,t),z=stufe(.95,1.45,t);m.stell(.70,-.02,-PI/2);m.stand(t,{l:[.12,.03],r:[-.12,-.05],beugen:.05,kopf:[0,0,0]});
    // linke Hand (angezogen) zeigt den Handrücken, Korb hängt am Unterarm
    m.hand('l',m._p(.165,1.33,.36),{finger:m._r_(-.52,.42,.45),flaeche:m._r_(.05,-.05,-1),ellbogen:m._r_(.7,-.8,-.3)}).finger('l',.10,{dau:.12,spreiz:.25,kle:.18});
    const e=m.k.ua_l.getWorldPosition(V()),hg=m.k.ha_l.getWorldPosition(V()),d=hg.clone().sub(e);k.haenge(e.clone().addScaledVector(d,.20).add(V(0,.062,0)),Math.atan2(-d.z,d.x),.05*Math.sin(t*4),.03*Math.sin(t*3));
    const y=lerp(1.55,1.47,u)+.006*Math.sin(t*3);m.hand('r',m._p(lerp(-.26,-.17,u),y,.36),{finger:m._r_(.62,-.30,.50),flaeche:m._r_(.5,.1,-.8),ellbogen:m._r_(-.8,-.8,-.3)}).finger('r',.60,{zei:.62,dau:.66});const G=m.handpunkt('r',.098,.028,.006);h.form({biege:.12*Math.sin(t*5)*Math.exp(-t*1.4)-.10,falte:.8});h.lege(G,m._r_(.03+.12*Math.sin(t*6)*Math.exp(-t*2),-1,.05),m._r_(0,.05,-1));
    const bl=Math.sin(clamp((t-.25)/.8)*PI*2);m.schau(m._p(.02+.10*bl,1.30,.40),lerp(.62,.55,z));if(z>.6)m.schau(m._p(.0,1.42,1.2),.8);m.mimikFolge(t,[[0,'freude',.9],[.42,'verwirrt',.6,.25],[.95,'schock',.75,.22],[1.35,'verlegen',.9,.3]]);
    const f=kopfP(m);b.fokus(z<.5?h.position.clone().add(V(0,-.1,0)):f,{blende:1.3});const a=stufe(.75,1.5,t);b.kamera([.70-lerp(1.66,1.10,a),lerp(1.46,1.60,a),-.02-.10],[.62,lerp(1.27,1.54,a),-.02],lerp(40,34,a),{t})}}},
// 3 ------------------------------------------------------------------ Als Zeichen zurück
{name:'Als Zeichen',ab:{satz:4},bau(b){const {w,m,h,k}=ort(b,{sonne:0});const L=.62;const klaps=[1.08,1.50];return t=>{w.licht(0);const u=stufe(.02,L,t),lo=stufe(L,L+.36,t);let kl=0;for(const x of klaps)kl+=Math.exp(-(((t-x)/.075)**2));const K1=V(-.05,TOP+.018,-.125),halt=K1.clone().add(V(.02*(1-u),.17*(1-u),-.03*(1-u)));
    const weg=stufe(1.60,1.98,t),flach=lo;const Zg=griffziel(halt,[-.72,-.66,.16],[.15,-.55,.8],{vor:.105,ab:.018}),Zp=griffziel(V(-.065,TOP+.036+(.085*(1-clamp(kl))+.20*weg)*flach,-.035).add(V(.16*weg,0,-.04*weg)),[-.90,-.18,.42],[0,-1,0],{vor:.085,ab:.020});const Z={ziel:Zg.ziel.clone().lerp(Zp.ziel,lo).add(V(0,.05*Math.sin(lo*PI),0)),finger:Zg.finger.clone().lerp(Zp.finger,lo).normalize(),flaeche:Zg.flaeche.clone().lerp(Zp.flaeche,lo).normalize()};
    hinlangen(m,s=>{m.stell(.74,-.04,-PI/2);m.stand(t,{l:[.12,.03],r:[-.12,-.05],beugen:.62+.7*s,tief:.06+.26*s})},[['r',Z.ziel]]);traegt(m,k,t,{ab:.32,vor:.3});m.hand('r',Z.ziel,{finger:Z.finger,flaeche:Z.flaeche,ellbogen:V(.3,.6,-.7)});m.finger('r',lerp(.46,.10,lo),{dau:lerp(.62,.18,lo),spreiz:.1});m.schau(V(-.05,TOP,0),.9);m.mimik('konzentriert',.9,{t});
    if(u>=1){LAGE(h);const p=clamp(kl)*.12;h.scale.set(1,1,1-p)}else{h.scale.set(1,1,1);const q=1-u;h.form({biege:-.9*Math.sin(clamp(q*1.3)*PI/2),falte:.8*q});h.lege(K1.clone().setY(TOP+h.dick*.9).lerp(halt,q>0?1-Math.pow(u,6):0),V(.16,0,1).lerp(V(.05,-.9,.55),stufe(0,1,q)),V(0,-1,0).lerp(V(.4,-.5,-.5),stufe(0,1,q)))}
    b.fokus(V(-.03,TOP,-.02),{blende:.8});const a=t/b.dauer;b.kamera([-.40+.10*a,1.10-.08*a,-.50],[-.05,TOP-.02,-.075],39,{t,wackeln:.003})}}},
// 4 ------------------------------------------------------------------ Einbeintest
{name:'Einbeintest',ab:{satz:4,wort:'und'},bau(b){const {w,m,h,k}=ort(b,{sonne:0,laubMitte:[.8,1.1],blick:null,laubAus:(x,z)=>Math.hypot((x-1.16)/.24,(z-1.33)/.34)<1});const zk=b.zeit(5)-.02;return t=>{w.licht(0);const a=stufe(zk-.08,zk+.42,t),e=stufe(zk+.92,zk+1.10,t),hoch=a*(1-e),wk=Math.sin((t-zk)*10.5)*hoch,ruck=Math.exp(-(((t-zk-1.08)/.12)**2));const x=1.15,z=1.25;m.stell(x,z,.10);
    const nu=stufe(.75,1.4,t),wipp=Math.max(0,Math.sin((t-.05)*7))*(t<zk-.35?1:0),li=t%1.8<.9;
    m.stand(t,{l:[.085+.05*hoch,.02+.02*hoch,{spitze:-.35*wipp*(li?1:0)+.55*hoch,abrollen:hoch>0?undefined:'ferse',drehung:.05+.1*hoch},.24*hoch],r:[-.085,.0,{spitze:-.35*wipp*(li?0:1),abrollen:'ferse',drehung:.05}],neigen:.07*nu*(1-hoch)*Math.sin((t-1.0)*5.2)-.10*hoch+.13*wk-.10*ruck,beugen:lerp(.16,.05,a)+.18*ruck,tief:.012+.05*ruck,versatz:[-.075*hoch,0,0],becken:[0,0,.10*hoch-.05*wk]});
    const ar=.45*hoch;m.hand('r',reich(m,'r',m._p(lerp(-.29,-.60,hoch),lerp(.915,1.22-.20*wk,hoch),lerp(.08,.14,hoch))),{ellbogen:m._r_(-.4,-.4,-.8),finger:m._r_(lerp(-.05,-1,hoch),lerp(-1,.1,hoch),.12),flaeche:m._r_(lerp(1,.1,hoch),lerp(0,-1,hoch),0)}).finger('r',.16,{spreiz:.8*hoch,dau:.1});m.hand('l',reich(m,'l',m._p(lerp(.32,.53,hoch),lerp(.925,1.05+.16*wk,hoch),.12)),{ellbogen:m._r_(.5,-.4,-.7),finger:m._r_(lerp(0,.35,hoch),-1,.1),flaeche:m._r_(-1,lerp(0,-.4,hoch),0)});traegt(m,k,t,{arm:false,pz:-.55*wk*.6+.12*Math.sin(t*3),px:.10*Math.sin(t*4)});
    saumFrei(m);m.schau(hoch>.3?m._p(.05,1.45,1.6):m._p(.02+.35*nu*Math.sin((t-1.0)*5.2),lerp(.0,1.05,nu),lerp(.35,1.35,nu)),hoch>.3?.7:.95);m.mimikFolge(t,[[0,'misstrauisch',1],[zk+.12,'nervoes',.9,.2],[zk+.62,'panik',.55,.2],[zk+1.04,'verlegen',1,.2]]);
    const c=stufe(.62,1.45,t);b.fokus(c<.5?m._p(0,.12,.12):kopfP(m),{blende:.8});b.kamera([x+lerp(.45,.55,c),lerp(.46,1.25,c),z+lerp(1.35,2.62,c)],[x-.03*c+.03,lerp(.06,1.00,c),z],lerp(34,42,c),{t,wackeln:.004})}}},
// 5 ------------------------------------------------------------------ Versuch auf freiem Feld
{name:'Augenbinden',ab:{satz:6},bau(b){feld(b);const {a,c,f}=leute(b);b.look('lustig',{saett:1.02});b.aufheller(.35);const oa={laenge:.58,beugen:.03},oc={laenge:.52,beugen:.02,phase:.35};const pa=s=>[-.35-.002*s*s*3,-.35+s,-.07*s*.5],pc=s=>[.34+.002*s*s*3,-.75+s,.06*s*.5];
  const arme=(m,t,v)=>{for(const [n,q] of [['l',1],['r',-1]])m.hand(n,m._p(.20*q,1.10+.03*Math.sin(t*2.6+q+v),.36+.03*Math.sin(t*2.1+q*2+v)),{ellbogen:m._r_(.7*q,-.8,-.4),finger:m._r_(-.10*q,.32,1),flaeche:m._r_(-.15*q,-.75,.5)}).finger(n,.14,{spreiz:.55})};
  return t=>{const s=Math.max(0,t-.10)*1.02;a.wandern(s,pa,oa);arme(a,t,0);a.schau(a._p(.1*Math.sin(t*1.4),1.72,4),.8);a.mimik('selbstsicher',.95,{t});c.wandern(s*.97,pc,oc);arme(c,t,2);c.schau(c._p(.15*Math.sin(t*1.1+1),1.55,4),.8);c.mimik('schmunzeln',1,{t});
    f.stell(.0,-1.95,0);f.stand(t,{});f.gestik('schreiben',t+1.6,{mimik:'neugierig'});
    const u=stufe(.25,1.75,t),z=s*.98;b.fokus(u<.4?V(-.3,.5,z-.4):kopfP(a),{blende:.6});b.kamera([lerp(.16,.0,u),lerp(.42,1.50,u),z+lerp(2.0,2.65,u)],[lerp(.02,-.04,u),lerp(.80,1.17,u),z-.55],lerp(48,40,u),{t})}}},
// 6 ------------------------------------------------------------------ Spuren von oben
{name:'Mal links, mal rechts',ab:{satz:6,wort:'und'},bau(b){feld(b,{hoch:true});const {a,c,f:fo}=leute(b);b.look('lustig',{saett:1.02});const kurve=(P)=>{const C=new T.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z)),false,'centripetal');C.arcLengthDivisions=900;return{C,L:C.getLength(),p:C.getSpacedPoints(360).map(v=>[v.x,v.z]),f:s=>{const u=clamp(s/C.getLength()),q=C.getPointAt(u),d=C.getTangentAt(u);return[q.x,q.z,Math.atan2(d.x,d.z)]}}};
  // Kamera steht auf dem Kopf der Karte: +z ist im Bild oben
  const KA=kurve([[1.1,-7],[1.2,-4],[2.4,-1],[4.6,1.0],[6.2,3.6],[5.6,6.6],[2.8,8.2],[.6,10.4],[1.2,13.4],[3.6,15.6]]),KC=kurve([[-1.1,-7],[-1.3,-3.6],[-3.0,-.8],[-5.6,.6],[-6.6,3.2],[-4.6,4.9],[-2.6,3.2],[-3.6,.9],[-6.0,2.8],[-6.4,6.6],[-4.0,9.6],[-1.6,12.6],[-2.2,15.8]]);const SA=spur(b,KA.p,{h:HF,breite:.26,farbe:'#59e6ff',immer:true}),SC=spur(b,KC.p,{h:HF,breite:.26,farbe:'#ffe14a',immer:true});
  const arme=m=>{for(const [n,q] of [['l',1],['r',-1]])m.hand(n,m._p(.20*q,1.10,.38),{ellbogen:m._r_(.7*q,-.8,-.4),finger:m._r_(-.1*q,.3,1),flaeche:m._r_(-.15*q,-.75,.5)}).finger(n,.14,{spreiz:.5})};
  return t=>{const u=t/b.dauer,q=lerp(.13,1,Math.pow(u,1.05)),sa=q*KA.L*.985,sc=q*KC.L*.985;a.wandern(sa,KA.f,{laenge:.8});arme(a);a.mimik('selbstsicher',1,{t});c.wandern(sc,KC.f,{laenge:.8});arme(c);c.mimik('schmunzeln',1,{t});fo.stell(0,-9,0);fo.stand(t,{});fo.gestik('schreiben',t+2.4,{mimik:'neugierig'});a.scale.setScalar(a._s0??=a.scale.x);SA.laenge(sa-.2);SC.laenge(sc-.2);
    const h=lerp(28,33,stufe(0,.24,u)),z=lerp(-4.2,3.9,stufe(0,.7,u));b.fokus(V(0,0,z),{blende:0});b.sonne.target.position.set(0,0,z);b.kamera([.0,h,z-.02-1.2*(1-u)],[0,0,z+.0],lerp(44,46,u),{t,wackeln:.001,roll:0})}}},
// 7 ------------------------------------------------------------------ Entschuldigung an die Beine
{name:'Beine sind unschuldig',ab:{satz:7},bau(b){const {w,m,h,k}=ort(b,{sonne:0,laubMitte:[.8,1.1]});const x=1.15,z=1.25;const K=[.16,.52];return t=>{w.licht(0);const kr=stufe(.70,1.24,t);m.stell(x,z,.10);const bg=kf(t,[[0,.62],[.78,.66],[1.24,.03]]);let kl=0,seite=0;for(const [i,q] of K.entries()){kl+=Math.exp(-(((t-q)/.07)**2))}seite=stufe(.24,.44,t);m.stand(t,{l:[.10,.02],r:[-.10,-.02],beugen:bg,tief:.03+.05*bg});
    // rechte Hand klopft erst auf den rechten, dann auf den linken Oberschenkel
    const knR=m.k.os_r.getWorldPosition(V()).lerp(m.k.us_r.getWorldPosition(V()),.52),knL=m.k.os_l.getWorldPosition(V()).lerp(m.k.us_l.getWorldPosition(V()),.52),ab7=1-clamp(kl),vorn=m._r_(0,.12,1).multiplyScalar(.098+.035*ab7).add(m._r_(-.05*(1-seite)*ab7,.13*ab7,0)),Pk=knR.lerp(knL,seite).add(vorn);const Z=griffziel(Pk,m._r_(.35,-.8,.15).toArray(),m._r_(0,-.1,-1).toArray(),{vor:.085,ab:.018}),kopf=m.k.kopf.localToWorld(V(-.098,.105+.010*Math.sin(t*17)*kr,.015)),qk=m.k.kopf.getWorldQuaternion(new T.Quaternion()),Zk=griffziel(kopf,V(.35,.92,.05).applyQuaternion(qk),V(1,-.25,.0).applyQuaternion(qk),{vor:.150,ab:.030});
    const zi=Z.ziel.clone().lerp(Zk.ziel,kr).add(m._r_(-.14,0,.30).multiplyScalar(Math.pow(Math.sin(kr*PI),.8)).add(m._r_(0,0,.20*(1-clamp(bg/.66))*(1-kr))));m.hand('r',reich(m,'r',zi),{finger:Z.finger.clone().lerp(Zk.finger,kr).normalize(),flaeche:Z.flaeche.clone().lerp(Zk.flaeche,kr).normalize(),ellbogen:m._r_(-1,lerp(-.1,-.25,kr),-.3)}).finger('r',lerp(.12,.36+.10*Math.sin(t*17),kr),{dau:.25});traegt(m,k,t,{ab:.26,vor:.05+.2*bg,pz:.05*Math.sin(t*4),px:.06*Math.sin(t*5)});
    const ni=.10*Math.sin((t-.72)*13)*stufe(.70,.80,t)*(1-stufe(1.05,1.2,t));{const q=stufe(.76,1.30,t);m.schau(m._p(lerp(-.05,lerp(.2,.9,stufe(1.2,1.7,t)),q),lerp(.98,lerp(1.5,2.0,stufe(1.0,1.6,t)),q),lerp(.75,2.2,q)),.8)}m.k.kopf.rotation.x+=ni;m.mimikFolge(t,[[0,'schuldbewusst',1],[.75,'verlegen',.9,.2],[1.15,'ratlos',1,.25]]);
    const c=stufe(.62,1.25,t);b.fokus(c<.4?Pk:kopfP(m),{blende:.8});b.kamera([x+lerp(-.55,-.42,c),lerp(.92,1.42,c),z+lerp(2.25,1.95,c)],[x+lerp(.02,-.06,c),lerp(.90,1.36,c),z+.10],lerp(48,38,c),{t})}}},
// 8 ------------------------------------------------------------------ Kompass im Kopf, Stiefel daneben
{name:'Der Kopf irrt',ab:{satz:8},bau(b){const R=4.2,pf=s=>{const a=s/R;return[R-R*Math.cos(a),-1.2+R*Math.sin(a),a]};const frei=(x,z)=>{const d=Math.hypot(x-R,z+1.2);return d<R+4.6};const {w,m,k}=ort(b,{sonne:0,mitStumpf:false,saat:3,laubMitte:[.4,.6],frei,fallO:{mitte:[.4,0,1]}});const op={laenge:.62,beugen:.05},v=1.05,CY='#4fe3ff';
  // Leuchtpfeil über dem Kopf
  const sh=[[0,.20],[.105,.05],[.042,.05],[.042,-.17],[-.042,-.17],[-.042,.05],[-.105,.05]],AR=new T.Group(),pm=b.leucht(CY,.95);const pg=b.form(sh,.018,pm,[0,0,-.009],[PI/2,0,0],{fase:.008,eltern:AR});pg.castShadow=false;b.s.add(AR);const RI=new T.Group();b.s.add(RI);const rg=b.netz(new T.TorusGeometry(.265,.0075,8,72),b.leucht('#ffffff',.5),null,[PI/2,0,0],RI);rg.castShadow=false;for(let i=0;i<12;i++){const a=i/12*2*PI,q=b.netz(new T.BoxGeometry(.008,.008,i?.028:.065),b.leucht('#ffffff',i?.45:.8),[Math.sin(a)*.243,0,Math.cos(a)*.243],[0,a,0],RI);q.castShadow=false}
  // Linie „sein Geradeaus“ und Soll-Tritte
  const T1=b.zeit(9)-.12,wg=t=>.35+t*v-(t>T1?.18*(t-T1):0);
  const q0=Math.floor(m.gehPhase(wg(T1),op)*2),[ox,oz,or]=pf(m.gehWeg(q0/2,op)),gp=[];for(let i=0;i<=60;i++){const l=.28+i*.09;gp.push([ox+Math.sin(or)*l,oz+Math.cos(or)*l])}
  const LI=spur(b,gp,{h:H,breite:.05,hoch:.075,farbe:CY});
  return t=>{w.licht(0);const s=wg(t);m.wandern(s,pf,op);traegt(m,k,t,pend(m,s,op));const zuck=stufe(.1,1.5,t);m.schau(m._p(.15*Math.sin(t*1.7),1.64,4),.8);m.mimik('zufrieden',.35,{t,regler:{mouthSmile:.3}});m.mimik(t<T1?'selbstsicher':'neutral',.8,{t});
    const ho=m.k.kopf.localToWorld(V(0,.40,0));AR.position.copy(ho).add(V(0,.17+.012*Math.sin(t*5),0));const ab=.62*stufe(.25,1.5,t)*(.8+.2*Math.sin(t*6));AR.rotation.set(-.95,m.rotation.y+ab*1.25,0,'YXZ');AR.scale.setScalar(1.1);RI.position.copy(AR.position);RI.rotation.set(-.95,m.rotation.y,0,'YXZ');{const qn=new T.Quaternion().setFromEuler(new T.Euler(-.95,m.rotation.y,0,'YXZ'));RI.quaternion.copy(qn);AR.quaternion.copy(qn).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),ab*1.25))}AR.visible=RI.visible=t<T1;
    LI.visible=t>=T1-.02;LI.laenge(LI.gesamt*stufe(T1-.02,T1+.30,t));
    const y=m.rotation.y,r=m._r_(1,0,0),f=m._r_(0,0,1),p=m.position;if(t<T1){const u=t/T1;b.fokus(kopfP(m),{blende:.7});const C=p.clone().addScaledVector(f,lerp(-1.75,-1.45,u)).addScaledVector(r,lerp(.75,.35,u));b.kamera([C.x,1.98+p.y,C.z],[p.x+f.x*.2,p.y+lerp(1.70,1.83,u),p.z+f.z*.2],lerp(47,48,u),{t})}
    else{const u=stufe(T1,b.dauer,t),C=p.clone().addScaledVector(f,2.05).addScaledVector(r,-lerp(.30,.45,u)),Zz=p.clone().addScaledVector(f,.42).addScaledVector(r,-lerp(.05,.36,u));b.fokus(m.k.fu_l.getWorldPosition(V()).add(V(0,0,0)),{blende:.4});b.kamera([C.x,p.y+lerp(.95,1.15,u),C.z],[Zz.x,p.y+.0,Zz.z],lerp(42,46,u),{t})}}}},
// 9 ------------------------------------------------------------------ Er merkt es nicht
{name:'Er merkt es nicht',ab:{satz:9,wort:'und'},bau(b){// weiter Bogen nach links (Radius 14 m), gleiche Drehrichtung wie auf der Karte
  const R=14,S0=26,pf=s=>{const a=(s-S0)/R;return[R-R*Math.cos(a),-.6+R*Math.sin(a),a]},ab=(x,z)=>Math.abs(Math.hypot(x-R,z+.6)-R);const frei=(x,z)=>ab(x,z)<6.2&&z<9||Math.hypot(x,z)<5;const {w,m,k}=ort(b,{sonne:0,mitStumpf:false,saat:3,laubMitte:[.8,-4.5],laubR:11,laubN:5200,frei,weite:9,ziel:[.8,0,-3],fallO:{mitte:[.3,0,1]}});const op={laenge:.62,beugen:.02},H0=hud(b,m);const P=[];for(let s=1;s<S0+3;s+=.10)P.push(pf(s).slice(0,2));const SP=spur(b,P,{h:H,breite:.16,hoch:.07,farbe:'#4fe3ff'});
  return t=>{w.licht(0);const s=S0+t*1.05;m.wandern(s,pf,op);traegt(m,k,t,pend(m,s,op));m.schau(m._p(.1,1.78,3),.8);m.mimik('schmunzeln',1,{t,kopf:false,regler:{browOuterUp:.3}});SP.laenge(s-1.28);
    const u=stufe(.42,b.dauer-.02,t),e=u*u*(3-2*u),f=m._r_(0,0,1),r=m._r_(1,0,0),p=m.position,A=p.clone().addScaledVector(f,1.25).addScaledVector(r,.22);b.fokus(kopfP(m),{blende:lerp(.8,.1,e)});const zx=lerp(p.x,.95,e*e),zz=lerp(p.z,-4.2,e*e),of=f.multiplyScalar(1.25).addScaledVector(r,.22).multiplyScalar(lerp(1,.024,e));b.kamera([zx+of.x,lerp(p.y+1.60,19,e*e*.45+e*.55),zz+of.z],[zx,lerp(p.y+1.58,0,e),zz],lerp(33,46,e),{t,wackeln:.003*(1-e)});H0.setze(t,{min:915+t*4,a:stufe(.7,.95,t),ra:stufe(.75,1.0,t)})}}},
// 10 ----------------------------------------------------------------- Sonne
{name:'Sonne kommt raus',ab:{satz:10},bau(b){const frei=(x,z)=>Math.abs(x)<1.15&&z>-7&&z<9||SCHNEISE(x,z);const {w,m,k}=ort(b,{sonne:0,mitStumpf:false,saat:7,laubMitte:[0,.6],frei,sonnenRichtung:SONNE_R,fallO:{mitte:[0,0,1]}});const K=karte(b),op={laenge:.70,beugen:-.015},H0=hud(b,m),nah=b.s.children.filter(o=>o!==K.G&&!o.isLight&&o.name!=='himmel');const ST=[[-1.9,-4.2],[.9,-5.4],[2.2,-3.6],[-.6,-6.6]].map(([x,z],i)=>b.strahl([x+4.2,6.4,z+2.6],[x-.3,-.2,z-.3],{r1:.20,r2:.75+.2*i%.5,farbe:'#ffe2a0',staerke:.0}));const T1=b.zeit(10,'er')-.02,TS=b.zeit(10,'Sonne')-.30;const pf=s=>[.02*Math.sin(s),-1.6+s,.0];const fern=b.s.fog.density;
  return t=>{const so=stufe(TS,TS+.42,t);w.licht(so);w.licht.dichte(so);ST.forEach(S=>S.material.uniforms.k.value=1.1*so);const v=1.32,s=t*v;m.wandern(s,pf,op);traegt(m,k,t,pend(m,s,op));const auf=stufe(TS+.1,TS+.5,t);m.schau(m._p(-.3*auf*(1-stufe(1.1,1.5,t)),lerp(1.60,2.05,auf*(1-stufe(1.0,1.5,t))),3),.85);m.mimikFolge(t,[[0,'neutral',.8],[TS+.18,'geblendet',.55,.2],[TS+.62,'freude',1,.3]]);const top=t>=T1;nah.forEach(o=>{if(!o.isLight)o.visible=!top||o.layers.mask===2});K.sicht(top);kartenSonne(b,top,[21,2]);
    if(!top){const u=t/T1,p=m.position;b.fokus(kopfP(m),{blende:.7});b.kamera([.52-.16*u,p.y+1.38,p.z+lerp(2.35,2.15,u)],[.02,p.y+1.30,p.z],38,{t});H0.setze(t,{a:0,ra:0})}
    else{const q=(t-T1)/(b.dauer-T1),U=lerp(SONNE[0]+.015,SONNE[1]-.01,q),[x,z]=K.setze(t,U);b.s.fog.density=.0008;b.dunst(null);b.fokus(null,{blende:0});const h=lerp(52,60,q);b.kamera([lerp(32,31,q),h,lerp(5,-3,q)-.02],[lerp(32,31,q),0,lerp(5,-3,q)],42,{t,wackeln:0});H0.setze(t,{min:lerp(938,958,q),a:1,ra:1,kasten:[[x,4,z]],rand:.078})}}}},
// 11 ----------------------------------------------------------------- Wolke, dann schließt sich der Kreis
{name:'Wolke davor',ab:{satz:11},bau(b){const frei=(x,z)=>Math.abs(x)<1.15&&z>-7&&z<9||SCHNEISE(x,z);const {w,m,k}=ort(b,{sonne:1,mitStumpf:false,saat:7,laubMitte:[0,.6],frei,sonnenRichtung:SONNE_R,fallO:{mitte:[0,0,1]}});const K=karte(b),op={laenge:.70,beugen:-.01},H0=hud(b,m),nah=b.s.children.filter(o=>o!==K.G&&!o.isLight&&o.name!=='himmel');
  // Wolke als wandernder Schattenwerfer (selbst unsichtbar)
  const WO=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));WO.castShadow=true;WO.frustumCulled=false;b.s.add(WO);const so=V(...SONNE_R).normalize();const T1=b.zeit(11,'Wolke')-.05,pf=s=>[.02*Math.sin(s),-1.2+s,0];
  return t=>{const d=stufe(.28,.95,t);const li=1-.94*stufe(.45,1.12,t);w.licht(li);w.licht.dichte(li);const s=t*1.3-.55*stufe(.5,1.2,t)*Math.max(0,t-.5)*.6;m.wandern(s,pf,op);traegt(m,k,t,pend(m,s,op));const zu=stufe(.78,1.0,t)*(1-stufe(1.15,1.4,t));for(const n of ['l','r']){m.k['sb_'+n].rotation.z+=(n==='l'?1:-1)*.26*zu}m.k.sb_l.updateMatrixWorld(true);m.k.sb_r.updateMatrixWorld(true);traegt(m,k,t,{...pend(m,s,op),arm:false});m.schau(m._p(-.2,lerp(1.65,2.4,stufe(.45,.8,t)*(1-stufe(1.0,1.3,t))),2.4),.85);m.mimikFolge(t,[[0,'freude',1],[.5,'enttaeuscht',.9,.3],[1.0,'ratlos',.8,.25]]);
    const top=t>=T1;nah.forEach(o=>{o.visible=!top||o.layers.mask===2});K.sicht(top);kartenSonne(b,top,[21,2]);const p=m.position;WO.visible=!top;const c=p.clone().add(V(0,.9,0)).addScaledVector(so,6);WO.position.copy(c).add(V(0,-1,0).addScaledVector(so,so.y).normalize().multiplyScalar(lerp(10.4,.0,d)));WO.quaternion.setFromUnitVectors(V(0,0,1),so);
    if(!top){const u=t/T1;b.fokus(kopfP(m),{blende:.7});b.kamera([-.42+.1*u,p.y+1.36,p.z+lerp(2.3,2.05,u)],[.02,p.y+1.28,p.z],39,{t});H0.setze(t,{a:0,ra:0})}
    else{w.licht(.05);const q=clamp((t-T1)/(b.dauer-T1-.10)),e=q*q*(3-2*q)*Math.sqrt(q),U=lerp(SONNE[1],1,e),[x,z]=K.setze(t,U);b.s.fog.density=.0008;b.dunst(null);b.fokus(null,{blende:0});const h=lerp(60,122,stufe(-.08,.55,q)),X=lerp(31,19,stufe(0,.6,q)),Zz=lerp(-3,1,stufe(0,.6,q));b.kamera([X,h,Zz-.02],[X,0,Zz],42,{t,wackeln:0});H0.setze(t,{min:lerp(958,1000,e),a:1,ra:1,puls:false,kasten:[[x,4,z]],rand:.078})}}}},
// 12 ----------------------------------------------------------------- Wieder da
{name:'Wieder der Handschuh',ab:{satz:12,versatz:-.10},bau(b){const {w,m,h,k}=ort(b,{sonne:0,blick:[0,1],laubMitte:[.3,.6]}),H0=hud(b,m);const D=b.dauer,v=.98,AN=.52,LOS=1.80;
  // Weg endet genau am Bild 0: s(D)=0
  const sHalt=-(D-LOS-.10)*v;const s=t=>t<AN?sHalt-(AN-t)*v*.95*(1-.0):t<LOS?sHalt+.0:sHalt+v*Math.max(0,t-LOS-.10*(1-Math.exp(-(t-LOS)*12))/(1-Math.exp(-(D-LOS)*12)));
  return t=>{w.licht(0);const ss=s(t);m.wandern(ss,WEG0,A0);traegt(m,k,t,t<AN||t>LOS?pend(m,ss,A0):{px:pend(m,sHalt,A0).px+.22*Math.sin((t-AN)*7)*Math.exp(-(t-AN)*2.2),pz:.03*Math.sin(t*4)});LAGE(h);
    const h1=stufe(.60,1.18,t)*(1-stufe(1.56,1.98,t));if(h1>0){const p0=m.k.ha_r.getWorldPosition(V()),p1=m._p(-.28,1.19,.36);m.hand('r',p0.clone().lerp(p1,h1).add(m._r_(-.05*Math.sin(h1*PI),0,.06*Math.sin(h1*PI))),{finger:m._r_(.12*h1+.25*Math.sin(h1*PI),-Math.cos(h1*PI),.18+.75*Math.sin(h1*PI)),flaeche:m._r_(Math.cos(h1*PI/2)+.05,0,-Math.sin(h1*PI/2)),ellbogen:m._r_(-.9,-.6,-.4)}).finger('r',lerp(.34,.12,h1),{spreiz:.6*h1,dau:.1})}
    const rs=Math.sin((t-1.62)*26)*Math.exp(-(((t-1.76)/.13)**2));{const q1=stufe(.70,1.02,t),q2=stufe(1.55,1.84,t),q3=stufe(1.62,2.10,t),Ha=m.k.ha_r.getWorldPosition(V()).add(V(0,.10,0)),Vo=m._p(0,1.62,3).lerp(m.position.clone().add(V(-.25+.12*Math.sin((t-D)*1.7),4.2,2.3)),q3);
      m.schau(V(-.05,TOP+.1,.1).lerp(Ha,q1).lerp(Vo,q2),lerp(lerp(lerp(.6,.9,stufe(.2,.5,t)),.75,q1),.95,q2));if(q3>=1)HIMMELBLICK(m,t-D);else m.mimikFolge(t,[[0,'entschlossen',.8],[.45,'schock',1,.15],[1.2,'verwirrt',1,.2],[1.66,'entschlossen',.7,.2],[1.95,'besorgt',.95,.3]]);m.k.kopf.rotation.y+=.22*rs}
    const u=stufe(1.22,1.78,t),e=u*u*(3-2*u),[p,q,f]=KAM0(Z0);b.fokus(kopfP(m).lerp(h.position,t<.3?.55:.55*(1-stufe(.3,.7,t))),{blende:.7});b.kamera(mix([-.42,.74,.98-.10*t],p,e),mix([.18,.90,-.30],[q[0],q[1]+.42*(Z0-m.position.z),q[2]],e),lerp(50,f,e),{t:t-D,wackeln:.003});H0.setze(t-D,{min:1000,a:stufe(1.45,1.75,t),ra:stufe(1.5,1.8,t)})}}}
],ton:TON};
