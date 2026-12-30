// Milas Körperspiel: tapsiger Gang, Plumps, Hocke, Hase am Ohr. Alle Längen in Metern der Figur (Maßstab .444)
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {frei,misch,PI,sin,cos,abs,exp} from './griffe.js';import {s1,mund} from './spiel.js';
export const hy=m=>m._r('os_l').y+m.sohle;
// Weg je Phase (m in der Welt) bei Schrittlänge L
export const jePh=(m,L=.46)=>L/.58*m.scale.x;
// ph = Phase, Körper wankt von Fuß zu Fuß, Füße breit
export function taps(m,ph,{L=.46,breit=.17,hoch=.10,beugen=.06,kopf=[0,0,0],rennen=0,wank=1}={}){const c=2*PI*ph,sw=.050*wank;m.pose({beugen:beugen+.10*rennen,tief:.075+.022*cos(c*2)+.02*rennen,versatz:[sw*cos(c-.9),0,0],becken:[0,.16*cos(c),.07*wank*cos(c-.9)],neigen:-.07*wank*cos(c-.9),drehen:-.14*cos(c),kopf:[kopf[0],kopf[1],kopf[2]+.05*wank*cos(c-.9)]});
  for(const [n,s,o] of [['l',1,0],['r',-1,.5]]){const p=((ph+o)%1+1)%1,st=.58;let z,y=0,sp=0;if(p<st){z=lerp(L/2,-L/2,p/st);sp=stufe(.44,.58,p)*.35}else{const u=(p-st)/(1-st);z=lerp(-L/2,L/2,u*u*(3-2*u));y=(hoch+.05*rennen)*sin(PI*u);sp=.35*(1-u)-.20*sin(PI*u)}m.fuss(n,m._p(s*breit,y,z+.02),{spitze:sp,drehung:.30,knie:m._r_(s*.22,.1,1)})}m.updateMatrixWorld(true)}
// Arme auf halber Höhe seitlich (Balance)
export const balance=(m,ph,n='l',{hoch=1.08,weit=.36}={})=>{const s=n==='l'?1:-1,w=sin(2*PI*ph+(s>0?0:PI));frei(m,n,[weit,hoch+.05*w,.20-.06*w],[.35,.25,.9],[-.1,-1,.1],[.8,-.6,-.4],.22,{spreiz:.4})};
export function geht(m,bahn,s,o={}){const G=o.G??bahn.getLength(),u=clamp(s/G,0,1),p=bahn.getPointAt(u),d=bahn.getTangentAt(u);m.position.set(p.x,0,p.z);m.rotation.set(0,Math.atan2(d.x,d.z)+(o.quer||0),0);m.updateMatrixWorld(true);const ph=s/jePh(m,o.L);taps(m,ph,o);return ph}
export function steht(m,t,{tief=.06,beugen=.04,kopf=[0,0,0],breit=.17,drehen=0,neigen=0,becken=[0,0,0]}={}){const w=sin(t*2.2);m.pose({tief:tief+.008*sin(t*4.4),beugen,kopf,drehen,neigen:neigen+.02*w,versatz:[.02*w,0,0],becken:[becken[0],becken[1],becken[2]+.02*w],atem:sin(t*2.4)});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*breit,0,.02),{drehung:.32,knie:m._r_(s*.22,.1,1)});m.updateMatrixWorld(true)}
// sitzt auf dem Po, Beine breit nach vorn, Stiefelspitzen nach oben
export function sitzt(m,t,{kopf=[0,0,0],beugen=.10,drehen=0,neigen=0,wipp=0,hoch=0}={}){m.pose({tief:hy(m)-.125-hoch,beugen,becken:[-.12,0,0],kopf,drehen,neigen:neigen+.012*sin(t*1.7),atem:sin(t*2.4)});for(const [n,s] of [['l',1],['r',-1]]){const w=wipp*sin(t*7+(s>0?0:1.1));m.fuss(n,m._p(s*(.125+.02*w)+.13,.055,.63),{spitze:-1.15+.22*w,drehung:.20,knie:m._r_(s*.12+.22,.9,.35)})}m.updateMatrixWorld(true)}
// Hocke wie Kleinkinder: Po tief, Rücken gerade; u = 0..1
export function hockt(m,t,u,{kopf=[0,0,0],beugen=.45,drehen=0}={}){m.pose({tief:lerp(.06,hy(m)*.60,u),beugen:lerp(.04,beugen,u),kopf,drehen,versatz:[0,0,-.12*u],atem:sin(t*2.4)});for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(s*lerp(.17,.23,u),0,.03),{drehung:.42,knie:m._r_(s*.42,.25,1)});m.updateMatrixWorld(true)}
// Plumps: x = Zeit seit Beginn; fällt, federt
export function plumpst(m,t,x,o={},vor={}){const f=.30,u=clamp(x/f),h=x<f?0:.055*exp(-(x-f)*9)*abs(sin((x-f)*17));if(x<=0)return steht(m,t,vor);if(x<f)return misch(m,()=>steht(m,t,vor),()=>sitzt(m,t,{...o,beugen:.35}),u*u);sitzt(m,t,{...o,hoch:h,beugen:(o.beugen??.10)+.25*exp(-(x-f)*7)})}
// Hase am Ohr in Hand n; vor dem Aufruf muss die Hand stehen. wipp = Ausschlag
export function amOhr(m,g,n='r',{a=0,c=0,x=0,runter=.055,yaw}={}){m.updateMatrixWorld(true);const p=m.handpunkt(n,.072,.022);g.position.copy(p).add(V(0,-runter,0));const y=yaw??new T.Euler().setFromQuaternion(m.quaternion,'YXZ').y;g.rotation.set(a*.5,y,c,'YXZ');g.wipp(a*.6,c*.5,x);if(g.position.y<.30){const k=clamp((.30-g.position.y)/.2);g.rotation.x+=.9*k}m.finger(n,.86,{dau:.6});g.updateMatrixWorld(true);return g}
export const hasenarm=(m,n='r',{hoch=.98,weit=.30,vor=.10}={})=>{frei(m,n,[weit,hoch,vor],[.15,-.75,.55],[-.8,-.1,.2],[.7,-.5,-.6],.8,{dau:.5})};
