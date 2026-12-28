// Alle Szenen im Schalthaus und in der Stadt davor
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';import {Mensch} from 'mensch';
import {hook} from './hook.js';import {schalthaus,schaltmann,amHebel,kamBahn,faust,griffort,s1} from './schalthaus.js';import {stadt,grund} from './stadt.js';import {wagen,parkplatz,kegel} from './autos.js';
import {blitz,an} from './szenen_luft.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
// Lichtwelle läuft vom Schalthaus den Hang hinauf
export const welle=(t,L,dauer=.5)=>{let i=0;while(i+1<L.length&&t>=L[i+1][0])i++;const [t0,k]=L[i],vor=i?L[i-1][1]:1-k;return{vor,nach:k,front:lerp(-10,345,clamp((t-t0)/dauer)),breit:14}};
const START={kam:[[.12,1.30,2.06],[.02,1.432,0],32]};
const flug=(x,y,t,kurs=-.25,gr=1.5)=>[x,y,-150,kurs+.05*sin(t),.12*sin(t*2.1),gr];
export const hebel={name:'hebel',ab:{satz:0},bau(b){const O=schalthaus(b),m=schaltmann();b.add(m);b.look('spannung',{farbtreu:.7,bloom:.5});const h=hook(b,['Warum blinkt','die Stadt?'],{gelb:['blinkt'],y:.13,bis:2.05});const AN=b.zeit(1,'an')-.02,HO=b.zeit(1,'wieder')-.10;O.funken([[.06,1],[AN,.8]]);
  return t=>{const w=t<1?kf(t,[[0,.50],[.13,1.04],[.24,.975],[.36,1]]):1-kf(t,[[HO-.06,0],[AN,1.03],[AN+.09,.98],[AN+.2,1]]);const bl=blitz(t,1.72,.8);
    O.setze(t,{w,licht:{...welle(t,[[-.10,0],[AN,1]],.72),blitz:bl,richtung:[.35,.25,-1],flug:flug(lerp(-52,-37,t/4),lerp(31,33,t/4),t)}});
    const zug=t<1?1-s1(t,.1,.7):s1(t,HO-.3,HO)*(1-s1(t,AN,AN+.3));amHebel(m,t,w,{zug});
    m.schauFolge(t,[[0,V(-.9,2.9,1.9),.72],[1.1,V(-.45,2.75,2.1),.72,.5],[HO-.15,V(-.2,1.75,2.2),.6,.25],[AN+.02,V(-.45,2.45,2.5),.8,.25]]);
    m.mimikFolge(t,[[0,'schock',.95],[1.0,'panik',.7,.4],[HO-.1,'anstrengung',.8,.25],[AN+.02,'staunen',.9,.2]],{kopf:false});
    const [K,Z,f]=START.kam;kamBahn(b,t,[[0,K,Z,f],[1.6,[.12,1.33,1.98],[.02,1.425,0],31],[4,[.06,1.34,1.88],[.02,1.425,0],32]],{schuettel:.004*Math.exp(-Math.max(0,t-.1)*9)});b.fokus(m.kopf,{blende:.1});h(t)}}};
// Morsen: A = kurz lang, dann L = kurz lang …; Wechselzeiten in Szenenzeit
export const MORSE=[.14,.47,.80,1.80,2.13,2.46,2.79];
export const morse={name:'morse',ab:{satz:3},bau(b){const O=schalthaus(b),m=schaltmann();b.add(m);b.look('spannung',{farbtreu:.7,bloom:.5});const C=1.16;O.funken(MORSE.filter((_,i)=>i<3).map(t=>[t,.35]));O.Z.position.set(.36,1.12,.50);
  // Haus gegenüber: Frau im Nachthemd am offenen Fenster
  const S=O.S,H=new T.Group();S.add(H);const D=74,hx=-5.6;H.position.set(hx,grund(D)+8.2,-D+0);H.rotation.y=1.25;const B=new W.Bauer(b,21);const wa='putz:#b9a27e';B.q(3.6,2.0,.4,wa,[-1.08,-2.0,-.2]);B.q(3.6,2.2,.4,wa,[-1.08,1.45,-.2]);B.q(1.95,1.45,.4,wa,[-1.525,0,-.2]);B.q(.16,1.45,.4,wa,[.64,0,-.2]);B.q(.16,8,4,wa,[.64,-6,-2.38]);B.q(.24,.22,.5,'putz:#e4d9c2',[.64,-.35,-.17]);B.q(1.35,.09,.36,'putz:#e4d9c2',[0,-.07,.06],null,{r:.01});for(const s of [-1,1]){B.q(.09,1.47,.09,'holz:#e9e1cf',[s*.555,0,-.12]);if(s<0)B.in([s*.60,0,.02],[0,s*2.98,0],1,()=>{B.q(.52,1.42,.03,'holz:#e9e1cf',[s*-.26,.01,0]);B.q(.40,.60,.034,'lack:#121a22',[s*-.26,.08,0]);B.q(.40,.56,.034,'lack:#121a22',[s*-.26,.76,0])})}B.q(1.2,.08,.09,'holz:#e9e1cf',[0,1.40,-.12]);B.q(3,3,.05,'putz:#6d5540',[0,-1,-2.2]);B.q(1.5,.18,.05,'putz:#e4d9c2',[0,1.52,.02],null,{r:.02});const hg=B.ende();H.add(hg);S.uebernimm(hg);
  const f=new Mensch({gesicht:'Margarete',haar:'dutt',haarfarbe:'#b7b0a6',teile:[{schnitt:'schlafhose',farbe:'#dfe6ea'},{schnitt:'schlafhemd',farbe:'#e6ecef'}]});H.add(f);f.position.set(.12,-1.02,-.34);const kl=b.punkt([0,0,0],'#ffb364',0,3.2),st=b.punkt([0,0,0],'#ffa552',0,9);b.s.remove(kl);b.s.remove(st);H.add(kl);H.add(st);kl.position.set(.5,1.0,-1.0);st.position.set(1.3,-.4,2.0);
  const so=[];b.s.traverse(o=>{if(o.isDirectionalLight)so.push([o,o.intensity])});const ho=(x,y,z)=>H.localToWorld(V(x,y,z));
  return t=>{const li=an(t,MORSE),w=1-an(t+.05,MORSE,.10),drin=t<C;m.visible=drin;f.visible=!drin;so.forEach(([o,k])=>o.intensity=drin?k:k*.42);
    O.setze(t+5,{w,licht:{vor:li,front:-50,blitz:0,hell:1.15,flug:drin?null:flug(lerp(10,18,t/3),62,t,.2,1.3)}});S.regenwand.visible=drin;O.gl.visible=drin;
    if(drin){amHebel(m,t,w,{zug:.35*Math.abs(cos(w*PI/2)),kopf:[.10,.18,0]});m.schauFolge(t,[[0,V(.36,1.14,.50),.72]]);m.mimikFolge(t,[[0,'konzentriert',1]],{kopf:false,regler:{mouthPucker:.25+.25*sin(t*9)}});kamBahn(b,t,[[0,[-.52,1.66,1.22],[.17,1.19,.36],54],[C,[-.46,1.63,1.16],[.19,1.19,.37],52]]);b.fokus(V(.30,1.14,.50),{blende:.10})}
    else{const q=t-C;f.pose({atem:sin(t*2),beugen:.30,tief:0,kopf:[-.05,0,0]});for(const [n,s] of [['l',1],['r',-1]]){f.hand(n,ho(.12+s*.23,.105,.10),{finger:V(-s*.35,-.10,1).applyQuaternion(H.getWorldQuaternion(new T.Quaternion())).normalize(),flaeche:V(0,-1,0),ellbogen:V(s*.9,.2,-.4).applyQuaternion(H.getWorldQuaternion(new T.Quaternion()))});f.finger(n,.18)}
      f.schauFolge(q,[[-1,ho(2.0,-2.6,3),.6],[.35,ho(.2,1.2,5),.75,.35]]);f.mimikFolge(q,[[-1,'verwirrt',.8],[.30,'staunen',1,.25]],{kopf:false});kl.intensity=2.2;st.intensity=14*li;
      const c0=ho(-1.72,.92,1.42),c1=ho(-1.52,.88,1.28),z0=ho(.68,.40,-.17),z1=ho(.76,.42,-.17);kamBahn(b,q,[[0,c0.toArray(),z0.toArray(),55],[1.95,c1.toArray(),z1.toArray(),54]]);b.fokus(f.kopf,{blende:.08})}}}};
export const kreisen={name:'kreisen',ab:{satz:5},bau(b){const O=schalthaus(b),m=schaltmann();b.add(m);b.look('spannung',{farbtreu:.7,bloom:.5});const E=b.dauer;
  return t=>{const u=clamp(t/E),bl=blitz(t,1.30,.35);O.setze(t+9,{w:0,licht:{vor:1,front:-50,blitz:bl,richtung:[-.3,.3,-1],flug:flug(lerp(-46,58,u),lerp(30,33,u),t,-.05,1.7)},zittern:s1(t,E-.35,E),radioAn:.5+.35*s1(t,E-.3,E)*Math.abs(sin(t*19))});
    const x=lerp(-1.7,1.55,u*u*(3-2*u)),y=2.62+.22*sin(u*PI);amHebel(m,t,0,{zug:-.2,kopf:[-.10,0,.05*sin(u*PI*2)],atem:.5});m.schau(V(x,y,1.35),.82);m.mimikFolge(t,[[0,'lauschend',1],[.95,'angst',.7,.4]],{kopf:false,regler:{browInnerUp:.3,mouthPucker:.1}});
    kamBahn(b,t,[[0,[-.10,1.38,1.86],[.03,1.46,0],36],[E,[.10,1.40,1.62],[.05,1.47,0],35]]);b.fokus(m.kopf,{blende:.12})}}};
export const autos={name:'autos',ab:{satz:6},bau(b){const O=schalthaus(b),S=O.S,m=schaltmann();b.add(m);b.look('spannung',{farbtreu:.7,bloom:.5});const C=b.zeit(7,'Autos')-.10,E=b.dauer;
  // Straße: Wagen an beiden Rändern, der vorderste offen mit Fahrer im Schlafanzug (Lenkrad rechts, fährt links)
  const D0=46,GD=grund(D0);const Wa=wagen(b,{art:'roadster',farbe:'#7a2420'});b.s.remove(Wa);S.add(Wa);const fa=new Mensch({gesicht:'Henrik',outfit:'schlafanzug',hut:{form:'schiebermuetze',farbe:'#5b5348'}});Wa.add(fa);
  const art=['limousine','lieferwagen','limousine','roadster'],fb=['#33505c','#6b6a48','#5a2f2a','#c9b98f','#2d3f35'],P=[];for(let i=0;i<9;i++){const s=i%3===1?-1:1,d=s>0?D0+5.6+(i-Math.floor((i+1)/3))*5.6:D0+3+i*3.4;P.push({d,s,art:art[(i*3+1)%4],farbe:fb[(i*2+1)%5],t0:C+.12+i*.13})}const PK=new T.Group();S.add(PK);const roll=P.map(o=>{const g=parkplatz(b,[{pos:[0,0,0],rot:0,art:o.art,farbe:o.farbe}],{eltern:PK,schatten:false});return g});const KE=kegel(b,10,{lang:15,luft:.20,boden:2.6,eltern:S});
  const st=b.punkt([0,0,0],'#ffa552',0,12),vo=b.punkt([0,0,0],'#ffe0b0',0,6);for(const q of [st,vo]){b.s.remove(q);S.add(q)}const X=new T.Matrix4();const ste=(o,g,vor)=>{const d=o.d-vor;g.position.set(o.s*2.85,grund(d),-d);const sl=(grund(d+.8)-grund(d-.8))/1.6;g.rotation.set(o.s>0?sl:-sl,o.s>0?0:PI,0);g.updateMatrix()};
  const fahr=u=>u<=0?0:2.6*u*u;
  return t=>{const drin=t<C;m.visible=drin;Wa.visible=PK.visible=KE.visible=!drin;S.regenwand.visible=drin;O.gl.visible=drin;const kn=s1(t,.02,.14);
    O.setze(t+12,{w:0,licht:{vor:1,front:-50},radioAn:clamp(.35+.65*kn+.25*sin(t*31)*sin(t*13)),zittern:1,skalaPos:.02*sin(t*2)});
    if(drin){const g=s1(t,.10,.50),d2=s1(t,.05,.45);amHebel(m,t,0,{l:1-s1(t,.16,.34),frei:{l:{p:V(.40,.965,.30),op:{finger:V(.35,-.12,1).normalize(),flaeche:V(0,-1,0),ellbogen:V(.9,.2,-.5)},w:.12}},dreh:.30*d2,neig:-.10*g,kopf:[.05*g,.25*g,-.06*g]});m.schauFolge(t,[[0,V(1.5,2.7,1.3),.8],[.08,O.radio.position.clone().add(V(0,.15,.1)),.85,.22]]);m.mimikFolge(t,[[0,'angst',.7],[.12,'ueberrascht',1,.18],[.75,'hoffnungsvoll',1,.3]],{kopf:false,regler:{eyeWide:.35}});kamBahn(b,t,[[0,[.98,1.26,1.42],[.20,1.30,.12],44],[C,[1.00,1.24,1.26],[.22,1.30,.14],41]]);b.fokus(m.kopf,{blende:.14})}
    else{const q=t-C,vf=fahr(q-.34),o0={d:D0,s:1};Wa.position.set(2.85,grund(D0-vf),-(D0-vf));Wa.position.x-=.9*s1(vf,.2,3.2);Wa.rotation.set(0,-.20*s1(vf,.1,1.2)*(1-s1(vf,1.8,3.6)),0);Wa.position.y+=.006*sin(t*47)*s1(q,.05,.2);const k0=s1(q,.06,.14);Wa.an(k0);Wa.raeder(vf);Wa.updateMatrixWorld(true);
      fa.position.set(-.27,.23,-.40);fa.rotation.y=0;fa.sitzen(t,.50,{beugen:.10+.08*s1(q,.35,.55)});for(const [n,s] of [['l',1],['r',-1]])fa.fuss(n,fa._p(.10*s,.10,.52));fa.updateMatrixWorld(true);for(const [n,s] of [['l',1],['r',-1]]){const c=Wa.localToWorld(V(-.27+s*.150,1.10,.062));faust(fa,n,c,{finger:V(-s*.4,.45,.8).normalize(),flaeche:V(-s*.8,-.15,-.5).normalize(),ellbogen:V(s*.8,-.8,-.3)},.86)}
      fa.schau(Wa.localToWorld(V(.3,1.35,9)),.7);fa.mimik('entschlossen',1);Wa.updateMatrix();KE.setze(9,Wa.matrix,k0);
      P.forEach((o,i)=>{const k=s1(t,o.t0,o.t0+.07);ste(o,roll[i],fahr(t-o.t0-.38)*.8*o.s);roll[i].an(0,k);KE.setze(i,roll[i].matrix,k*.8)});KE.fertig(t);
      st.position.set(-1.2,GD+4.6,-D0+4.5);st.intensity=26;vo.position.set(1.3,GD+1.6,-D0+4.2-vf);vo.intensity=5*k0;
      const w=(x,y,d)=>S.localToWorld(V(x,GD+y,-d)).toArray();kamBahn(b,q,[[0,w(-1.0,1.50,D0-6.6),w(2.65,1.15,D0+1),46],[E-C,w(-1.35,1.55,D0-7.4),w(2.25,1.13,D0+1),46]],{schuettel:.0015});b.fokus(V(...w(2.6,1.2,D0-vf)),{blende:.07})}}}};
export const schluss={name:'schluss',ab:{satz:12},bau(b){const O=schalthaus(b),m=schaltmann();b.add(m);b.look('spannung',{farbtreu:.7,bloom:.5});const E=b.dauer,BR=b.zeit(12,'lieber')+.16;
  return t=>{const los=s1(t,.10,.42),zu=s1(t,BR+.28,BR+.50),w=kf(t,[[E-.17,0],[E,.44]]);O.setze(t+3,{w,licht:{vor:1,front:-50,hell:1,flug:t>BR-.35?flug(lerp(-62,-52.3,(t-BR+.35)/(E-BR+.35)),31,0):null}});
    const r=1-los+los*zu,lk=los*(1-zu);
    amHebel(m,t,w,{r,zug:t>E-.3?s1(t,E-.3,E):-.3*los*(1-zu),kopf:[.03*los*(1-zu),0,.04*los*(1-zu)],frei:{r:{p:m._p(-.27,.98,.12),op:{finger:V(.05,-1,.25).normalize(),flaeche:V(1,0,0),ellbogen:V(-.6,-.2,-.8)},w:.3}}});
    // linke Hand bleibt locker auf dem Griff, die Finger klopfen ihn zufrieden
    if(lk>0){const tp=i=>.30*lk*(t>.55&&t<1.4?Math.max(0,sin((t-.55)*2*PI/.30-i*.55)):0),o=.9-.12*lk;m.finger('l',o,{zei:o-tp(0),mit:o-tp(1),rin:o-tp(2),kle:o-tp(3),dau:lerp(-.8,-.55,lk)})}
    m.schauFolge(t,[[0,V(-.3,1.7,2.4),.7],[.45,V(.12,1.52,1.3),.6,.3],[1.05,V(.02,1.42,2.3),.6,.3],[BR+.05,V(-.9,2.9,1.9),.72,.24]]);m.mimikFolge(t,[[0,'hoffnungsvoll',.8],[.40,'erleichtert',.9,.3],[1.10,'freude',.75,.3],[BR+.04,'ueberrascht',1,.16],[E-.24,'schock',.95,.2]],{kopf:false});
    const [K,Z,f]=START.kam;kamBahn(b,t,[[0,[.02,1.36,1.92],[.03,1.41,0],34],[1.6,[.06,1.34,1.90],[.03,1.425,0],33],[E-.12,K,Z,f]]);b.fokus(m.kopf,{blende:.1})}}};
