// Gemeinsames aller Szenen
import {T,V,kf,lerp,clamp,stufe,zufall,raus,rein,feder} from 'fakten3d';import * as W from 'welt';import {markePixel} from '../../engine/marke.js';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp} from './griffe.js';import {kneif,tellerHand} from './griffe2.js';import {s1,quat,haut,mund,achsen,mix,strecken} from './spiel.js';import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import {garten,OW,steckt} from './garten.js';import {augenbinde,punkte} from './binde.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,raus,rein,feder,markePixel,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,tellerHand,s1,quat,haut,mund,achsen,mix,strecken,hook,L,D,garten,OW,steckt,augenbinde,punkte};
export const mf=L.mf;
const PRUEF=0;
export const S=(name,ab,bau)=>({name,ab,bau(b){const f=bau(b);let alt=-1;return t=>{f(t);if(PRUEF&&alt!==t){alt=t;const z=[];b.s.updateMatrixWorld(true);b.s.traverse(o=>{if(o.userData.marke&&o.visible){try{const r=markePixel(b,o);z.push('Z'+r.breite+'@'+r.mitte)}catch(e){}}if(o.k?.kopf&&o.visible){const p=o.k.kopf.getWorldPosition(V()).add(V(0,.06,0)),n=p.clone().project(b.cam);z.push(o.o.gesicht.slice(0,3)+' '+p.toArray().map(v=>v.toFixed(2)).join(',')+'>'+n.x.toFixed(2)+','+(.5-.5*n.y).toFixed(2))}});console.log(name+' t'+t.toFixed(2)+' '+z.join(' | '))}}}});
export const kopf=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const stell=(m,x,z,yaw=0,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0,'YXZ');m.updateMatrixWorld(true);return m};
// Ziel so nah an die Schulter holen, dass der Arm reicht
export const reich=(m,n,P,R=.545)=>{m.updateMatrixWorld(true);const s=m.k['oa_'+n].getWorldPosition(V()),d=P.clone().sub(s),l=d.length(),M=R*m.scale.x;return l>M?s.addScaledVector(d,M/l):P};
// ---------- Reihe am Seil: Seite der Figur (x), Standort z
export const REIHE={jan:[.21,0],lukas:[-.20,-.92],mia:[.17,-1.72],mama:[-.25,-2.42],papa:[.31,-3.22],opa:[-.27,-4.02]};
export const FAUST={zei:.90,mit:.93,rin:.95,kle:.95,dau:.62};
// Zughaltung am Seil. k = Kraft 0..1 (Rücklage), ruck = kurzer Ruck 0..1, hand:[vorn,hinten] z-Abstände vor der Standmitte, hy = Seilhöhe
export function zug(m,t,{k=1,ruck=0,hy=1.0,dreh,kopf=[0,0,0],haende=['l','r'],vor=[.47,.27],rutsch=0,fest=true,rx=0,atem=1,stampf=0,tief=0,beug=0,tausch=false}={}){const g=m.scale.x,z0=m.position.z,sx=m.position.x>0?1:-1,le=k*(.33+.07*ruck);
  m.pose({beugen:-.05-.10*k-.05*ruck+beug,tief:.05+.13*k+.02*ruck+tief,becken:[-le,0,0],versatz:[0,0,-.22*k-.06*ruck],drehen:dreh??-.20*sx,atem:atem*sin(t*3.1),kopf:[le*.8+.12*k+kopf[0],kopf[1],kopf[2]]});
  m.fuss('l',m._p(.15,stampf>0?stampf*.10:0,.30+.14*k+rutsch),{knie:m._p(.26,.6,1.2),spitze:-.10*k,drehung:.18});m.fuss('r',m._p(-.15,stampf<0?-stampf*.10:0,.04+.12*k),{knie:m._p(-.30,.6,1.2),spitze:-.04*k,drehung:-.30});
  const ha=(n,i)=>{const s=n==='l'?1:-1,P=typeof hy==='function'?hy(z0+vor[i]*g-.36*k*g-.03*ruck):V(rx,hy,z0+vor[i]*g-.36*k*g-.03*ruck);return[n,P,s]};
  m.updateMatrixWorld(true);haende.forEach((n,i)=>{const [,P,s]=ha(n,(n===(sx>0?'l':'r'))!==tausch?1:0);{const q=m.k['oa_'+n].getWorldPosition(V()),r=.53*g,h=r*r-(P.x-q.x)**2-(P.y-q.y)**2;P.z=Math.min(P.z,q.z+Math.sqrt(Math.max(.0004,h)))}umfass(m,n,P,{achse:V(0,0,s>0?1:1),flaeche:V(-s,-.35,0),ellbogen:s===sx?V(s*.95,-.85,.05):V(s*.8,-.75,-.35)},{r:D.SR,f:.86,...FAUST,d:.006})});return m}
// Knick des Seils liegt in der vorderen Hand
export const zv=(k=1,ruck=0,v=.47)=>v-.36*k-.03*ruck+.03;
// Seilpunkte durch die Reihe: vom Anker A zu den Händen und weiter bis zEnde; hinter dem Letzten fällt es ins Gras
export const straff=(A,hy,zv,ze,{ende=true}={})=>{const P=[A.clone(),A.clone().lerp(V(0,hy,zv),.5),V(0,hy,zv)];for(let z=zv-.4;z>ze;z-=.5)P.push(V(0,hy,z));P.push(V(0,hy,ze));if(ende)P.push(V(.02,hy*.72,ze-.22),V(.05,.18,ze-.40),V(.10,D.SR,ze-.62),V(-.05,D.SR,ze-.95));return P};
// Augenbinden-Bilder: hinter Jan fällt das Seil gleich hinter seinem Körper herab
export const blindSeil=(A,z,h=0)=>[A.clone(),A.clone().lerp(V(0,.98,z),.5),V(0,.98,z),V(0,.98,z-.16-h),V(.02,.97,z-.32-h),V(.16,.72,z-.46-h),V(.26,.30,z-.52-h),V(.30,.02,z-.62-h),V(.42,.018,z-.9-h)];
// schlaff im Gras in Schlangen von z0 bis z1
export const schlaff=(z0,z1,x=0)=>{const P=[];for(let z=z0,i=0;z>z1;z-=.32,i++)P.push(V(x+.11*sin(i*1.3)+.05*sin(i*2.7),D.SR+.004,z));return P};
// Waage auf Kiste an ihrem Platz, Blatt nach -z
export function waageDa(b,{kette=true}={}){const k=D.kiste(b),w=D.waage(b);k.position.set(...OW.kiste);k.rotation.y=PI;w.position.set(OW.kiste[0],D.KH,OW.kiste[2]);w.rotation.y=PI;w.updateMatrixWorld(true);const R={kiste:k,waage:w};if(kette){R.kette=D.kette(b,{n:16});R.anker=V(0,.30,OW.stumpf[2]-.42);R.straffK=(h=0)=>R.kette.setze(w.ring(-1),R.anker,h)}return R}
export const ZITTER=(t,a=.006)=>a*(sin(t*31)*.6+sin(t*47+1)*.4);
// Ruck im Takt: Spitze bei t=ph, Abstand T
export const takt=(t,T=.86,ph=.10)=>Math.pow(Math.max(0,cos((t-ph)/T*2*PI)),2.2);
// Hocke vor der Waage (Mia)
export const hocke=(m,t,o={})=>{const k=o.k??1;m.pose({atem:sin(t*1.9),tief:.46*k,beugen:.24*k+(o.beug||0),versatz:[0,0,-.08*k],kopf:[-.10*k,0,0],drehen:o.drehen||0,neigen:o.neigen||0,becken:[0,0,0]});m.fuss('l',m._p(.16,0,.16*k),{knie:m._p(.34,.5,1)});m.fuss('r',m._p(-.14,0,-.16*k),{spitze:.62*k,knie:m._p(-.34,.3,1)});return m};
// Hände ruhig: hängend
export const haengt=(m,t,n,o={})=>{m._haengen(n,{vor:.10+.012*sin(t*.8+(n==='l'?1:-1)),ab:.13,beuge:.05,...o});m.finger(n,.28,{zei:.2,kle:.34,dau:.3})};
// auf den Boden plumpsen: T0 Beginn, fällt nach 4,905 t²
export function plumps(m,t,T0,A){const x=t-T0;if(x<=0)return A();const hg=m._r('os_l').y+m.sohle,H=(hg-.19),y=Math.min(H,4.905*x*x/m.scale.x+.10),u=clamp((y-.10)/(H-.10)),na=x-Math.sqrt((H-.10)*m.scale.x/4.905),f=na>0?.045*Math.exp(-na*7)*cos(na*22):0;
  m.pose({tief:y-f,beugen:lerp(-.10,.10,u)+(na>0?.20*Math.exp(-na*5)*sin(na*13):0),becken:[-.22*(1-u*.4),0,0],versatz:[0,0,-.13-.30*u],kopf:[.10+(na>0?.25*Math.exp(-na*5)*sin(na*12):0),0,0]});
  m.fuss('l',m._p(.20,0,.34+.16*u),{knie:m._p(.42,1.0,.5),drehung:.25});m.fuss('r',m._p(-.20,0,.22+.26*u),{knie:m._p(-.42,1.0,.5),drehung:-.25});
  for(const [n,s] of [['l',1],['r',-1]]){const w=Math.min(1,u*1.2);m.hand(n,reich(m,n,m._p(s*lerp(.30,.36,w),lerp(1.05,.10,w),lerp(.36,-.52,w)),.50),{finger:m._r_(s*.5,lerp(.6,-.1,w),lerp(.6,-.3,w)),flaeche:m._r_(0,-1,.0),ellbogen:m._r_(s*.9,-.1,-.5)});m.finger(n,.12,{spreiz:.4})}return na}
