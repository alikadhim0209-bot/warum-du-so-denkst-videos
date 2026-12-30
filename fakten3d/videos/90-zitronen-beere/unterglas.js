// Das Bild von schräg unten durch die runde Glasplatte: Anfang und Ende des Films sind dieselbe Funktion von tau (0 = erstes Bild)
import {T,V,lerp,clamp,s1,PI,sin,cos,exp,L,D,mf,wo,steh,markt,tisch,kamBahn,flach,kneif,frei,mund,achsen,mix,spalteZu,leg,schultern,zitrone,feder,kfade,FASS,haenge} from './platz.js';
const KAM=t=>[[0,.70+.004*sin(t*.9),1.06],[0,1.345,-.10],41.5];
const RAND=x=>V(x,.988,.45-Math.sqrt(.415**2-x*x));
export function unterglas(b,{gurken=false}={}){const M=markt(b,{wett:false,ohneSchild:true}),ti=tisch(b),be=L.bernd(b,{zeichen:false}),td=L.tilda(b);
  const N=gurken?[[-.36,.1],[-.26,2],[-.17,.6],[.17,1.2],[.27,2.4],[.37,.3]]:[[-.37,.5],[-.27,2.6],[-.17,1.0],[.16,2.2],[.26,.4],[.36,1.5]];
  // Stücke liegen am hinteren Rand auf dem Glas; innen angeknabberte Schalen
  N.forEach(([x,r],i)=>{const g=gurken?D.gurke(b,{L:.10,R:.020,schnitt:.62,saat:i+1}):D.spalte(b,{biss:i<4?1:0});const z=.45-Math.sqrt(.36**2-Math.min(.34,Math.abs(x))**2);if(gurken){g.rotation.set(PI/2,0,r,'XYZ');g.position.set(x*.92,.9855+.019,z+.02)}else{g.rotation.set(-.98,r,0,'YXZ');g.position.set(x*.92,.9855+.024,z+.03)}});
  const sB=gurken?D.gurke(b,{L:.12,R:.020,schnitt:.58,saat:2}):D.spalte(b,{biss:1}),sT=gurken?D.gurke(b,{L:.12,R:.020,schnitt:.58,saat:3}):D.spalte(b),sT2=gurken?null:D.spalte(b,{biss:1});
  const gB=D.goldgurke(b),hB=haenge(gB,be);if(gurken)gB.an(hB);else gB.visible=false;
  return (tau,o={})=>{const t=tau;M.tick(t);M.uhr(gurken?12:10,gurken?3:50);b.kamera(...KAM(t),{t});b.cam.updateMatrixWorld(true);const c=b.cam.position;
    const zit=.5+.5*sin(t*3.1),kr=o.kr??1; // Bernd: Krampf
    wo(be,-.185,-.34,.12);be.stehen(t,{beugen:.40+.03*kr,neigen:-.03,drehen:.02,tief:.03,kopf:[-.18+.05*kr,.02*sin(t*23)*kr,.09*kr+.012*sin(t*31)*kr],atem:0});be.updateMatrixWorld(true);schultern(be,1.05*kr);
    flach(be,'l',RAND(-.10).add(V(0,.008,0)),{finger:V(-.1,-.12,1),flaeche:V(0,-1,-.05),ellbogen:be._r_(1,-.4,-.5)},.35,{spreiz:.2});
    const mB=mund(be),aB=achsen(be);
    be.schau(c,.42);mf(be,t,[[-9,'sauer',1]]);if(o.bernd)o.bernd(be,t);zitrone(be,kr);
    // Tilda
    const iss=gurken?0:kfade(t,.12,.36,.72,.98);
    wo(td,.185,-.30,-.12);td.stehen(t,{beugen:.27,neigen:.02,tief:.02,kopf:[-.20-.04*iss,.0,-.10+.03*sin(t*2.6)],drehen:0});td.updateMatrixWorld(true);
    flach(td,'r',RAND(.12).add(V(0,.008,0)),{finger:V(-.1,-.12,1),flaeche:V(0,-1,-.05),ellbogen:td._r_(-1,-.2,-.5)},.2);
    td.schau(c,.42);mf(td,t,o.tilda||(gurken?[[-9,'strahlt',1]]:[[-9,'strahlt',1],[.08,'beisst',.9,.22],[.48,'kaut',1,.12],[.80,'strahlt',1,.25]]));td.brauen90(.0015,0);
    // Spalten in der Hand
    const halt=(m,n,g,P,z,y,op)=>{leg(g,P,z,y);const s=n==='l'?1:-1;kneif(m,n,g.localToWorld(gurken?V(0,-.030,0):V(s*.012,-.002,-.034)),op,{zei:.42,dau:.42,mit:.52})};
    {const s=1,P=be._p(-.185,1.33+.006*zit,.40);const z=V(.15,.15,1).normalize();if(gurken)halt(be,'r',sB,P,V(0,-.35,1),V(.25,1,.2),{finger:be._r_(.45,.78,.05),flaeche:be._r_(.25,.1,1),ellbogen:be._r_(-.6,-.9,.1)});else halt(be,'r',sB,P,V(.1,-.5,1),V(.1,1,.5),{finger:be._r_(.30,.80,.35),flaeche:be._r_(.45,-.1,.95),ellbogen:be._r_(-.6,-.9,.1)})}
    {const mT=mund(td),a=achsen(td),R=td._p(.165,1.21,.40);const u=iss,P=mix(R,mT.clone().addScaledVector(a.vor,.004),u);if(gurken)halt(td,'l',sT,R,V(0,-.35,1),V(-.2,1,.2),{finger:td._r_(-.45,.78,.05),flaeche:td._r_(-.25,.1,1),ellbogen:td._r_(.6,-.9,.1)});else{const g=t<.50?sT:sT2;sT.visible=t<.50;sT2.visible=t>=.50;const z=mix(V(-.1,-.5,1),a.vor.clone().negate(),s1(u,.05,.8)),y=mix(V(-.1,1,.5),a.auf,u);halt(td,'l',g,P,z.normalize(),y,{finger:mix(td._r_(-.30,.80,.35),td._r_(-.75,.50,-.42),u),flaeche:mix(td._r_(-.45,-.1,.95),td._r_(-.45,-.15,-.9),u),ellbogen:td._r_(.7,-.9,.1)})}}
    gB.visible&&gB.an(hB,t)}}
