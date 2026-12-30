// Bilder 0–5: Rutsch, ihr Schreck, Banner, Taschenuhr grün/rot, Geiger
import {S,T,V,W,kf,lerp,clamp,s1,kfade,PI,sin,cos,abs,exp,L,D,O,mf,wo,steh,sitz,einKnie,boxHand,frei,kuppe,flach,umfass,kneif,armMisch,misch,strecken,kamBahn,hook,mess,leg,setz,feder,nick,schultern,huefte,kopfP,haut,mund,achsen,mix,gaeste,gastSitzt,mitKarte,ihrTisch,uhrAn,stoffpunkt,zufall} from './platz.js';
import {eroeffnung,Z0} from './eroeffnung.js';
const s0=b=>{const E=eroeffnung(b),h=hook(b,'Sag doch was!',{oben:.055,bis:1.45,breite:.80,akzent:'was'}),tb=W.vogel(b,{farbe:'#f4f2ee',schnabel:'#e0a030',schlag:26}),d=b.dauer;return t=>{E.lage(t,t);E.kam(t,t);
  mf(E.e,t,[[-9,'strahl',1.5],[.50,'frage',1.5,.15],[1.25,'strahl',1.6,.2],[2.1,'frage',1.5,.2],[2.9,'strahl',1.6,.2]]);E.e.brauen92(.0025+.002*sin(t*5));
  const u=clamp((t-.70)/1.7);tb.position.set(lerp(-.55,-1.9,u),.12+2.9*u**.8,lerp(-1.6,-3.6,u));tb.rotation.set(-.55,-.6,.2*sin(t*6),'YXZ');tb.visible=u>0&&u<1;h(t);mess(b,E.ku.zeichen,t,'kuebel')}};
// 1: sie schnellt hoch, Lippen zu; das Goldpapier segelt vom Tisch
const s1b=b=>{O.platz(b,{seite:'s',ziel:[0,.9,1.6],weite:3.6,sonne:[.12,.62,-.80]});const e=L.sie(b),G=gaeste(b,[0,1,2,4]),ti=ihrTisch(b),ge=L.geiger(b),vi=D.geige(b),bo=D.bogen(b);O.cstuhl(b,{pos:[-.02,0,1.92],rot:PI-.25});const T1=b.zeit(2,'nichts'),d=b.dauer,p0=ti.papier.position.clone();
 return t=>{const up=1-s1(t,-.05,.24),nh=feder(t,.17,.07,18,6),v=s1(t,T1-.02,T1+.30),sm=s1(t,.36,.54),wg=s1(t,T1-.10,T1+.10);
  kamBahn(b,t,[[0,[.15,1.30,-.10],[.09,1.24,1.25],45,0],[.24,[.15,1.40,.02],[.08,1.38,1.25],45,0],[T1-.10,[.12,1.45,.16],[.04,1.42,1.25],43,0],[T1+.34,[.07,1.48,.28],[.02,1.44,1.25],43,0],[d,[.06,1.49,.34],[.015,1.45,1.25],43,0]]);
  const bl=t*2.9;steh(e,.0,1.25,PI+.06,t,{y:.05*Math.max(0,sin(PI*clamp((t-.12)/.22))),tief:.02+.42*up-.3*Math.min(0,nh),beugen:.36*up-.08+nh,neigen:.03*sin(bl),drehen:.08*sin(bl*.8),kopf:[-.04-.10*s1(t,.1,.4)+.16*sm*(1-wg)+.09*sin(t*8.5)*v,.12*sin(t*4.4)*s1(t,.7,1.0),.09*sin(t*3.6)+.10*sin(t*6)*v]});schultern(e,1.1*s1(t,-.05,.2)*(1-.6*s1(t,T1,T1+.4)));
  // erst reißt sie die Hände hoch, dann schlägt sie sie vor den Mund, dann wedelt sie hilflos
  for(const [n,q] of [['l',0],['r',1]]){const A=()=>frei(e,n,[lerp(.24,.30,s1(t,0,.2)),lerp(1.0,1.38,s1(t,0,.24)),.26],[.15,.95,.15],[-.2,.1,1],[.9,-.6,0],.08,{spreiz:.65}),M=()=>frei(e,n,[.105,1.445+.012*q,.215-.02*q],[-.62,.78,-.02],[-.10,.05,-1],[.9,-.8,.1],.22,{spreiz:.15}),F=()=>frei(e,n,[.29+.05*sin(t*15+q),1.33,.27],[.15+.5*sin(t*15+q),.95,.1],[-.1,.1,1],[.8,-.9,0],.06,{spreiz:.5});if(wg>0)armMisch(e,n,M,F,wg);else armMisch(e,n,A,M,sm)}
  e.schau(t<.62?V(.04,1.2,-.3):t<T1+.05?ti.papier.position:t<T1+.45?V(.04,1.2,-.3):t<T1+.78?V(1.2,1.5,-.2):t<T1+1.1?V(-1.2,1.6,-.2):V(.04,1.2,-.3),.5);mf(e,t,[[0,'schreckz',1.0],[.10,'schreckz',2.0,.12],[T1-.08,'notz',1.8,.14],[T1+.42,'bemerktz',1.8,.12],[T1+.80,'schreckz',1.8,.12],[T1+1.1,'flehz',1.7,.12]],{kopf:false,lidschlag:false});e.brauen92(.006*s1(t,0,.2)*(1-.4*v)+.002*sin(t*9),0,.002*v,0);
  e.flechte(t,{heb:x=>1.9*exp(-Math.max(0,x)*3.0)*cos(Math.max(0,x)*7)+.12,seit:x=>.30+.45*sin(x*6)*exp(-Math.max(0,x-.1)*.9)});
  // Papier segelt vom Teller weg
  const q=clamp((t-.10)/1.7);ti.papier.position.set(lerp(p0.x,-.16,s1(q,0,.9))+.05*sin(q*11),p0.y+.78*s1(q,0,.40)-.75*s1(q,.36,1.05),lerp(p0.z,.78,s1(q,0,.35))+.03*cos(q*11));ti.papier.scale.setScalar(1.35);ti.papier.rotation.set(1.1*sin(q*11),q*4,.9*cos(q*9));
  G.forEach((m,i)=>{gastSitzt(m,t,{beugen:.02+.42*v+.02*sin(t*5+i),kopf:[-.15*v,0,(.12*(i%2?1:-1))*v+.05*sin(t*3+i)]});m.schau(kopfP(e),.6);mf(m,t,[[0,'froh',1.4],[T1,'lauscht',1.7,.16]]);if(v>.02)for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.17,1.05,.40],[-.5,.1,.8],[0,-1,0],[.8,-.6,0],.2)});
  geigt(ge,vi,bo,t,-.74,2.75,-2.95,{str:t<T1?1:0,vor:v,T1});ge.schau(kopfP(e),.35);mf(ge,t,[[0,'geniesst',1.4],[T1,'lauscht',1.7,.14]]);vi.riss(0,0)}};
// Geiger spielt. str = streicht (1) oder hält inne (0)
export const VG={P:[.075,1.505,.105],f:[.62,-.10,.78],u:[-.42,.90,.10]};
export function geigt(m,vi,bo,t,x,z,yaw,{str=1,vor=0,T1=99,rutsch=0,tief=0}={}){const w=t*4.6,s=str?sin(w):sin(T1*4.6);steh(m,x,z,yaw,t,{neigen:.05*sin(t*2.3)*str,beugen:.05+.22*vor,drehen:.05*sin(t*2.3)*str,kopf:[.10,.16,.10+.05*sin(t*2.3)*str],tief:.01+tief});
 leg(vi,m._p(...VG.P),m._r_(...VG.f),m._r_(...VG.u),[0,0,0]);const n0=vi.localToWorld(V(0,.012,.455)),ax=V(0,0,1).applyQuaternion(vi.quaternion),up=V(0,1,0).applyQuaternion(vi.quaternion);
 umfass(m,'l',n0,{achse:ax,flaeche:m._r_(-.5,.75,-.1),ellbogen:m._r_(.25,-1,.15)},{r:.017,f:.55,dau:.25,zei:.45+.12*sin(t*13),mit:.55+.12*sin(t*11+1),rin:.6+.1*sin(t*12+2)});
 const c=vi.localToWorld(V(0,.050,.195+.12*rutsch)),xa=V(1,0,0).applyQuaternion(vi.quaternion),d=m._r_(.93,.10,-.35).normalize();d.addScaledVector(up,-d.dot(up)).normalize().addScaledVector(up,.10+.55*rutsch).normalize();const sx=lerp(.34+.20*s,.62,rutsch);leg(bo,c.clone().addScaledVector(d,-sx),d,up,[0,-.022,0]);
 const g=bo.localToWorld(V(0,0,.035));umfass(m,'r',g,{achse:d.clone().negate(),flaeche:up.clone().negate().addScaledVector(m._r_(1,0,0),.2),ellbogen:m._r_(-1,-.35,-.1)},{r:.008,f:.62,dau:.5});return{c,d}}
// 2: das Banner entrollt sich, er zeigt stolz mit dem Daumen, das Grinsen der Helfer rutscht
const HX=.62,HZ=-1.42;
export const helfer=(m,x,z,t,op={},yaw=0)=>{steh(m,x,z,yaw,t,{y:D.TRH,...op});m.updateMatrixWorld(true)};
export const haelt=(m,n,P,ell)=>{const s=n==='l'?1:-1;umfass(m,n,P,{achse:V(0,0,1).applyQuaternion(m.quaternion),flaeche:m._r_(-s*.2,.9,.3),ellbogen:ell||m._r_(s*.9,-.6,-.2)},{r:.022,f:.72,dau:.6})};
const s2=b=>{O.platz(b,{seite:'n',ziel:[0,1.1,-.6],weite:3.2});const e=L.er(b),bx=D.schachtel(b),h1=L.hilda(b),h2=L.hilf(b),ba=D.banner(b),ro=D.rolle(b,1.68),wa=D.wagen(b);bx.scale.setScalar(1.12);wa.position.set(.665,0,-.86);for(const x of [-HX,HX])D.tritt(b,{pos:[x,0,HZ-.10],s:1.55});const TB=b.zeit(3,'Banner'),TH=b.zeit(3,'hängt'),d=b.dauer,TR=TH+.62;
 return t=>{const au=s1(t,.10,TB+.32),wip=feder(t,TB+.32,.05,15,5),ru=s1(t,TR,TR+.5);
  kamBahn(b,t,[[0,[.10,1.24,1.42],[.02,1.17,0],46,0],[.12,[.10,1.24,1.44],[.02,1.17,0],46,0],[TB+.10,[.02,1.50,2.86],[.02,1.16,-1.0],50,0],[TR-.1,[.02,1.50,2.86],[.02,1.15,-1.0],50,0],[TR+.3,[.02,1.52,2.70],[.06,1.24,-1.0],49,0],[d,[.07,1.66,2.25],[.16,1.46,-1.0],47,0]]);
  einKnie(e,0,0,.03,t,{beugen:-.02+.03*sin(t*5),drehen:-.12*s1(t,.1,.4),neigen:.03*sin(t*4),kopf:[-.08+nick(t,TH,2,.30,.12),0,.08+.05*sin(t*4)]});boxHand(e,'l',bx,e._p(.06,.95,.50),e._r_(.05,.1,1),1,{kipp:.1});
  const dz=.05*abs(sin(t*7))*(1-ru);frei(e,'r',[.27,1.27+dz,.30],[-.45,.10,.85],[-.88,0,-.45],[.6,-1,0],.95,{dau:0});
  e.schau(b.cam.position,.6);mf(e,t,[[0,'stolz',1.5],[.18,'zwinkert',1.6,.10],[.62,'stolz',1.5,.14],[TB+.5,'zwinkert',1.6,.12],[TB+1.0,'strahl',1.6,.16]]);e.brauen92(.002);
  const yo=2.13,A=V(-.79,yo-.04*ru,HZ+.24),C=V(.79,yo-.10*ru,HZ+.22);ba.zwischen(A,C,t,{auf:Math.max(.03,au+wip*.3),hang:.05+.05*ru,weh:.4*(1-s1(t,.6,1.6))});ro.position.set(0,yo-.06-D.BH*au-.02,HZ+.25);ro.visible=au<.96;ro.rotation.set(-au*26,0,0);
  for(const [m,x,s,k] of [[h1,-HX,-1,0],[h2,HX,1,1]]){helfer(m,x,HZ,t+k,{y:.68,neigen:.03*sin(t*4+k),beugen:-.03+.06*ru,kopf:[-.06+.18*ru,0,s*-.08]},s*-.10);const P=s<0?A:C,I=V(s*.36,yo-.03,HZ+.22);haelt(m,s<0?'r':'l',P,m._r_(s*.9*(s<0?1:1),-.9,.1));haelt(m,s<0?'l':'r',I,m._r_(-s*.2,-1,.1));m.schau(t<TR-.1?b.cam.position:kopfP(s<0?h2:h1),.6);mf(m,t+k*.1,[[0,'jubel',1.5],[TB+.7,'froh',1.6,.2],[TR+k*.12,'peinlich',1.8,.22]])}
  mess(b,wa.zeichen,t,'wagen')}};
// 3 und 4: Zeitlupe, die Taschenuhr schwebt neben seinem Gesicht
const perle=b=>{const m=new T.Mesh(new T.SphereGeometry(.0050,18,14),new T.MeshPhysicalMaterial({color:'#e8f6ff',roughness:.03,transmission:0,clearcoat:1,envMapIntensity:3,transparent:true,opacity:.5}));m.scale.set(.8,1.25,.6);m.layers.set(1);b.s.add(m);return m};
const uhrBild=(b,rot)=>{O.platz(b,{seite:'n',ziel:[0,1.1,0],weite:1.6,blende:.75});const e=L.er(b),bx=D.schachtel(b),u=D.taschenuhr(b,{r:.040}),pe=perle(b);bx.scale.setScalar(1.12);const d=b.dauer,TN=rot?b.zeit(5,'Nein'):9;
 return t=>{const T_=rot?t+2.4:t,au=rot?1:s1(t,-.10,.42),ro=rot?.055*s1(t,TN-.05,TN+.3):0,zz=rot?.7+.6*s1(t,.3,1):.15;
  kamBahn(b,T_,[[0,[-.01,1.34,1.08],[-.035,1.165,0],38,0],[2.4,[-.01,1.33,1.0],[-.035,1.17,0],37,0],[4.2,[.005,1.33,.99],[-.005,1.17,0],37,ro]]);
  const lu=T_*1.2;einKnie(e,.02,0,.05,T_*.4,{beugen:.02,neigen:.012*sin(lu)-(rot?.05*s1(t,.35,1.0):0),kopf:[-.02+(rot?.10*s1(t,.2,1.1):0),.0,.05*sin(lu*.8)-(rot?.07*s1(t,.4,.9):0)]});
  boxHand(e,'l',bx,e._p(.09+.0025*sin(t*47)*zz,1.055+.003*sin(t*53)*zz,.42),e._r_(-.05,.1,1),1,{kipp:.1});frei(e,'r',[.34,1.0,.20],[.4,.2,.8],[0,1,.2],[.5,-1,-.3],.2);
  const fall=1-au,w=T_*1.5;const P=e._p(-.150+(rot?.022:0)-.012*sin(w),lerp(1.02,1.325,au)+.018*sin(w*1.2+.5),lerp(.20,.335,au));const q=new T.Quaternion().setFromEuler(new T.Euler(-.05+.10*sin(w*.9)-1.2*fall,.10+.10*sin(w*.7),.16*sin(w)+1.6*fall+(rot?.05*sin(t*39)*kfade(t,.18,.28,.5,.75):0),'YXZ'));uhrAn(e,u,P,t,{q});
  u.zeiger(rot?lerp(D.GRUEN-.012,.78,s1(t,.02,d*.9)*.9+.10*t/d):lerp(.01,D.GRUEN-.012,clamp(t/d)));
  // Schweißtropfen von der Schläfe in den Bart
  const s=clamp((T_-1.0)/2.6),y=lerp(7.62,6.62,s*s*.6+s*.4),x=lerp(.50,.56,s);pe.position.copy(haut(e,Math.round(x*50)/50,Math.round(y*50)/50,.003));{const y1=Math.floor(y*25)/25,y2=y1+.04,f=(y-y1)/.04,xx=.52;pe.position.copy(haut(e,xx,+y1.toFixed(2),.003)).lerp(haut(e,xx,+y2.toFixed(2),.003),f)}pe.visible=T_>.9&&s<1;pe.quaternion.copy(e.k.kopf.getWorldQuaternion(new T.Quaternion()));
  e.schau(!rot&&t>1.25&&t<1.75?P:rot&&t>.25?mix(P,V(0,1.55,1.2),s1(t,.75,1.0)):b.cam.position.clone().add(V(.1,.1,0)),.35);
  mf(e,t,rot?[[0,'starrt',1.6],[.22,'starr2',1.6,.2],[.52,'schief',1.7,.22],[TN-.05,'sackt',1.7,.26]]:[[0,'strahl',1.6],[.75,'starrt',1.5,.4]]);e.brauen92(rot?.002:.003,0,rot?.002*sin(t*8):0,0)}};
// 5: der Geiger rutscht ab, die Saite schnalzt, Geige hinter den Rücken; die Gäste tauchen hinter Karten ab
const s5=b=>{O.platz(b,{seite:'s',ziel:[-.6,1.1,3.6],weite:3.2,blende:.45});const m=L.geiger(b),vi=D.geige(b),bo=D.bogen(b),G=gaeste(b),K=G.map((g,i)=>D.karte(b,['#8a2438','#2f5a4a','#2b4a78'][i%3])),d=b.dauer,X=-.42,Z=2.85,R=.16,HI=1.45,KA=2.02;
 return t=>{const ru=s1(t,.04,R+.04),ri=s1(t,R+.02,R+.16),hi=s1(t,HI,HI+.85);
  kamBahn(b,t,[[0,[X-.10,1.66,1.38],[X-.15,1.50,Z],43,0],[R+.05,[X-.10,1.66,1.30],[X-.16,1.51,Z],43,.03],[HI,[X-.08,1.64,1.26],[X-.12,1.50,Z],44,0],[KA-.1,[X+.10,1.62,.92],[X+.02,1.40,Z],49,0],[d,[X+.10,1.62,1.02],[X+.02,1.41,Z],48,0]]);
  const spiel=()=>geigt(m,vi,bo,t,X,Z,PI,{str:0,T1:.34,rutsch:ru,tief:.02*ru});
  const VB=()=>{const zu=.02*sin(t*3);steh(m,X,Z,PI+.05,t,{beugen:-.03+.05*sin(t*5.2),tief:.03+.03*sin(t*5.2),drehen:.09*sin(t*2.9),kopf:[-.06*s1(t,HI+.8,HI+1.1)+.05*sin(t*5.2),.34*sin(t*2.9),.16*sin(t*2.6)],neigen:.10*sin(t*2.6)});schultern(m,.7*Math.max(0,sin(t*5.2)));for(const [n,s] of [['l',1],['r',-1]])m.hand(n,m._p(s*.10,1.00+zu*0,-.24),{finger:m._r_(-s*.8,-.4,0),flaeche:m._r_(0,0,1),ellbogen:m._r_(s*1,0,-.5)}),m.finger(n,.6,{dau:.4})};
  if(hi<=0){spiel();schultern(m,1.0*ri)}else{spiel();const a=vi.position.clone(),qa=vi.quaternion.clone(),ba=bo.position.clone(),qb=bo.quaternion.clone();
   const side=()=>{steh(m,X,Z,PI+.05,t,{beugen:.04,kopf:[0,.1,0]});for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.42,1.02,.12],[.2,-.6,.8],[-1,0,.1],[.6,-.4,-.8],.6,{dau:.5})};
   const u1=clamp(hi*2),u2=clamp(hi*2-1);if(u2<=0)misch(m,spiel,side,u1);else misch(m,side,VB,u2);schultern(m,.7*(1-hi));m.updateMatrixWorld(true);
   const L1=m.handpunkt('l',.08,.03),R1=m.handpunkt('r',.08,.03);leg(vi,L1,m._r_(-.1,-.9,-.35).lerp(V(0,0,1).applyQuaternion(qa),1-u1),m._r_(0,0,-1).lerp(V(0,1,0).applyQuaternion(qa),1-u1),[0,.012,lerp(.455,.44,u1)]);leg(bo,R1,m._r_(.05,-1,-.3).lerp(V(0,0,1).applyQuaternion(qb),1-u1),m._r_(0,0,-1),[0,0,.035])}
  vi.riss(ri,Math.max(0,t-R));
  const sa=t<.62?vi.localToWorld(V(0,.05,.5)):t<.95?b.cam.position:t<1.2?V(1.6,1.6,1.2):t<1.42?V(-2.2,1.6,1.2):t<HI+.9?V(.1,1.3,.3):V(.6,2.6,1.4);m.schau(sa,.55);mf(m,t,[[0,'geniesst',1.5],[R,'entsetzt',1.7,.07],[.95,'peinlich',1.8,.16],[HI+.95,'pfeift',1.6,.2]]);
  G.forEach((g,i)=>{const h=s1(t,KA,KA+.17),gu=kfade(t,KA+.95+.07*i,KA+1.10+.07*i,KA+1.45+.05*i,KA+1.55+.05*i);gastSitzt(g,t,{beugen:.30*(1-h)+.12*h,kopf:[.1*h,0,.05*sin(t*3+i)]});g.schau(V(-.4,1.6,2.5),.6);mitKarte(g,K[i],h-.22*gu*(i%2?1:.0),t);mf(g,t,[[0,'lauscht',1.7],[R,'entsetzt',1.5,.12],[KA-.2,'peinlich',1.7,.15]])})}};
export const A=[S('rutsch',0,null,null,null,s0),S('schreck',2,'Und',null,null,s1b),S('banner',3,null,null,null,s2),S('uhrgruen',4,null,null,null,b=>uhrBild(b,false)),S('uhrrot',5,null,null,null,b=>uhrBild(b,true)),S('geiger',5,'Nein',null,.44,s5)];A[0].ab=0;
