// Anfang und Ende des Films sind dieselbe Funktion von tau (0 = erstes Bild): Bernd taumelt sauer zurück, Tilda reisst das nächste Stück zum Mund
import {gurkeMund} from './s_c.js';
import {T,V,kf,lerp,clamp,s1,PI,sin,cos,abs,exp,L,D,mf,wo,steh,markt,tisch,kamBahn,kneif,frei,mund,achsen,mix,leg,schultern,zitrone,kfade,inHand,armMisch,haenge,gaeste,jubelt,PLATTE} from './platz.js';
// Stück quer vor dem Mund, Hand fasst nur das äussere Ende, kommt von der Seite
export const querGriff=(m,n,g,q,u=1,ell)=>{const s=n==='l'?1:-1;kneif(m,n,g.localToWorld(q),{finger:mix(m._r_(-s*.35,.80,.30),m._r_(-s*.94,.24,-.16),u).normalize(),flaeche:mix(m._r_(-s*.45,-.1,-.80),m._r_(-s*.10,-.22,-1),u),ellbogen:ell||m._r_(s*.9,-.62,.10)},{zei:.36,dau:.40,mit:.46,rin:.55,kle:.6})};
const REL=-.06; // Bernd lässt sein Stück los
export function unterglas(b,{gurken=false}={}){const M=markt(b,{wett:false}),ti=tisch(b),be=L.bernd(b,{zeichen:false}),td=L.tilda(b),G=gaeste(b,[['g3',-.60,-1.45,.25],['g1',.015,-1.75,0],['g4',.57,-1.30,-.25]]);
  const N=gurken?[[-.27,.40,.3],[-.13,.56,1.9],[.06,.50,.5],[.22,.36,2.3]]:[[-.27,.40,.5],[-.12,.57,-.25],[.07,.50,.35],[.23,.38,2.6]];
  N.forEach(([x,z,r],i)=>{const g=gurken?D.gurke(b,{L:.13,R:.023,schnitt:.62,saat:i+1}):D.spalte(b,{biss:i%2?0:1});if(gurken){g.rotation.set(PI/2,0,r,'XYZ');g.position.set(x,PLATTE+.024,z)}else{g.scale.multiplyScalar(1.25);g.rotation.set(-.98,r,0,'YXZ');g.position.set(x,PLATTE+.032,z)}});
  const st=k=>gurken?D.gurke(b,{L:.13,R:.021,schnitt:.60,saat:k}):null,sB=st(2)||D.spalte(b,{biss:1}),sT=st(3)||D.spalte(b),sT2=gurken?null:D.spalte(b,{biss:1});if(!gurken)for(const g of [sB,sT,sT2])g.scale.multiplyScalar(1.12);
  const gB=D.goldgurke(b),hB=haenge(gB,be);if(!gurken)gB.visible=false;
  const saft=D.tropfen(b,[...D.spritz(26,.20,[.20,1.50,-.18],{v:.85,hoch:.75,r:.0034,dt:.06}),...D.spritz(12,.32,[.20,1.50,-.18],{v:.5,hoch:.5,r:.0030,dt:.08,saat:5})],'#ffe680');b.fokus(V(0,1.5,-.25),{blende:.18});
  return (tau,o={})=>{const t=tau;M.tick(t+3);M.uhr(gurken?12:10,gurken?3:50);saft(t);
    kamBahn(b,t,[[-9,[0,1.32,1.62],[0,1.37,-.30],45],[0,[0,1.32,1.62],[0,1.37,-.30],45,.045],[.42,[.06,1.33,1.46],[.03,1.38,-.30],43,-.025],[1.55,[.0,1.35,1.36],[.01,1.385,-.30],42,.01]]);
    // Bernd: beisst (nur Schluss), krampft, taumelt rückwärts, rudert
    const kr=s1(t,-.50,-.36),rk=kf(t,[[-.42,0],[-.30,.10],[.08,1],[.30,.92],[.62,.30],[.92,.62],[1.25,.22],[1.55,.30]]),sw=sin(t*8.2+.6);
    steh(be,-.215+.03*rk,-.32-.16*rk,.14+.42*rk,t,{beugen:.10-.50*rk,neigen:-.10*rk+.05*kr*sw,drehen:.14*sw*kr,tief:.02+.05*rk,kopf:[-.04+.24*rk+.04*kr,.08*sin(t*11)*kr,-.10*rk+.12*kr*cos(t*7)],atem:0});schultern(be,1.25*kr);
    const los=s1(t,REL,REL+.16),mB=mund(be),aB=achsen(be);
    {const w=t*9.5+1.0;armMisch(be,'r',()=>frei(be,'r',[.22,1.20,.26],[-.2,.6,.5],[-.6,0,.4],[.8,-.7,-.2],.4),()=>frei(be,'r',[.25+.05*cos(w),1.70+.16*sin(w),.16+.14*cos(w)],[.25,.95+.2*sin(w),.15],[-.2,-.25,.9],[.9,-.45,0],.10,{spreiz:.5}),s1(t,-.40,-.12))}
    const u1=kfade(t,-1.10,-.80,-.62,-.36),Rl=be._p(.10,1.40,.40);
    armMisch(be,'l',()=>gurken?gurkeMund(be,'l',sB,u1,.013,{ruhe:[.10,lerp(1.20,1.40,s1(t,-.36,REL)),lerp(.34,.40,s1(t,-.36,REL))],auf:be._r_(-.25,1,-.1)}):frei(be,'l',[.14,1.34,.38],[-.45,.80,-.1],[-.40,-.1,-.85],[.8,-.8,0],.45,{zei:.36,dau:.4}),()=>{const w=t*8.4+2.2;frei(be,'l',[.03+.03*cos(w),1.22+.06*sin(w),.33],[-.35,.85,.25],[-.35,.1,-.9],[.8,-.75,.1],.35,{spreiz:.5})},los);
    if(t<REL){if(!gurken)inHand(be,'l',sB,{k:.1})}
    else{const x=t-REL,P0=V(.074,1.433,-.096),vy=1.05,vx=-.42,vz=.95,tl=(vy+Math.sqrt(vy*vy+4*4.905*(P0.y-1.012)))/9.81;const y=x<tl?P0.y+vy*x-4.905*x*x:1.012+.035*exp(-(x-tl)*7)*abs(sin((x-tl)*16)),q=Math.min(x,tl+.10*(1-exp(-(x-tl)*6)));sB.position.set(P0.x+vx*q,y,P0.z+vz*q);const dr=Math.min(x,tl)/tl;gurken?sB.rotation.set(1.57+dr*2*PI,.4,1.2*dr):sB.rotation.set(-.98+dr*2*PI,.5+1.2*dr,0,'YXZ');sB.updateMatrixWorld(true)}
    be.schau(b.cam.position,.45);mf(be,t,[[-9,'kaut',1.1],[-1.02,'beisst',1.1,.16],[-.70,'kaut',1.1,.1],[-.50,'sauer',1.3,.14],[.88,'zunge',1.2,.14]]);if(kr<.02&&o.bernd)o.bernd(be,t);zitrone(be,kr*(1-s1(t,.86,.98)));
    // Tilda: Schwung zum Mund, Biss von der Seite, Strahlen, Faust hoch
    const hin=s1(t,-.30,.14),weg=s1(t,.40,.60),hoch=s1(t,.72,1.05),bi=hin*(1-weg),nk=kfade(t,.12,.20,.26,.40),hp=t>.72?abs(sin((t-.72)*8.5))*.03:0;
    steh(td,.205,-.33,-.10,t,{y:hp*hoch,beugen:.16*(1-hin)+.05-.12*hoch+.05*nk,neigen:-.10*(1-hin)*(1-weg)+.05*sin(t*9)*hoch,drehen:-.22*(1-s1(t,-.30,.10))+.10*sin(t*8)*hoch,tief:.02,kopf:[-.02+.07*nk-.10*hoch,.10*bi,-.06+.10*sin(t*8.5)*s1(t,.45,.7)]});
    frei(td,'r',[.17,1.17+.10*hoch+.05*sin(t*9)*hoch,.27],[-.1,.7,.5],[-.6,0,-.5],[.8,-.8,-.1],.85,{dau:.7});
    const mT=mund(td),a=achsen(td),R0=td._p(.24,1.12,.42),RB=td._p(.27,1.42,.40),R1=td._p(.235,1.50+.36*hoch+.05*sin(t*9)*hoch,.34);
    let P;if(t<.30){const A=mix(R0,RB,hin),B=mix(RB,mT.clone().addScaledVector(a.vor,gurken?.02:.006).addScaledVector(a.li,.030),hin);P=mix(A,B,hin)}else P=mix(mT.clone().addScaledVector(a.vor,.006).addScaledVector(a.li,.030),R1,weg);
    if(gurken){const d=mix(td._r_(-.2,1,-.1),a.li.clone().negate().addScaledVector(a.auf,.25).addScaledVector(a.vor,-.35),bi).normalize();leg(sT,P,mix(td._r_(0,0,1),a.vor,bi),d,[0,.013,0]);querGriff(td,'l',sT,V(0,-.050,0),bi)}
    else{const g=t<.27?sT:sT2;sT.visible=g===sT;sT2.visible=g!==sT;leg(g,P,mix(td._r_(-.1,.5,.8),a.vor.clone().negate(),bi).normalize(),mix(td._r_(-.1,1,-.3),a.auf,bi).normalize());querGriff(td,'l',g,V(.036,0,-.020),bi)}
    td.schau(b.cam.position,.45);mf(td,t,[...(o.tilda||[[-9,'strahltw',1.1]]),[-.14,'beisst',1.15,.20],[.20,'kautw',1.2,.10],[.44,'strahltw',1.3,.16],[.95,'jubelw',1.2,.2]],{kopf:false,lidschlag:false});td.brauen90(.0015,0);
    // Zuschauer: links zuckt zurück, Mitte und rechts jubeln
    {const m=G[0],z=.5+.5*sin(t*4+1);steh(m,-.60-.05*z,-1.45-.10*z,.30,t,{beugen:-.16*z,kopf:[.10*z,.10*sin(t*6),-.12]});for(const [n,s] of [['l',1],['r',-1]])frei(m,n,[.17,1.38+.05*z,.30],[-.1,.95,.1],[-.2,0,1],[.8,-.8,0],.1,{spreiz:.4});m.schau(be._p(0,1.6,0),.5);mf(m,t+2,[[0,'sauer',1.15]]);zitrone(m,.8)}
    jubelt(G[1],t+2,1);mf(G[1],t,[[-9,'jubel',1.2]]);jubelt(G[2],t+2,2);mf(G[2],t,[[-9,'jubel',1.25]]);
    if(gurken)gB.an(hB,t,.10*rk)}}
