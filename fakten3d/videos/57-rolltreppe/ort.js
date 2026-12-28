// Gemeinsamer Aufbau der Kaufhaus-Szenen: feste Plätze für Puppe, Kasten, Bank, Kundschaft
import {T,V,kf,lerp,clamp,zufall} from 'fakten3d';
import {kaufhaus} from './kaufhaus.js';import {umfass,flach,frei,kuppe,kamBahn,PI,sin,cos,abs,exp} from './griffe.js';
import {s1,quat,mix,achsen} from './spiel.js';import * as L from './leute.js';import * as D from './dinge.js';import * as K from './koerper.js';import {XL,XR,HX,HOCH,ZO,GRIFF,bahn,tritt,TEIL,LANG} from './rolltreppe.js';
export {T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,kamBahn,PI,sin,cos,abs,exp,s1,quat,mix,achsen,L,D,K,XL,XR,HX,HOCH,ZO,GRIFF,bahn,tritt,TEIL,LANG};
export const PUP=[-2.05,.16,.72],BANK=[2.35,0,1.75],KAS=[-1.68,0,.42],TEMPO=.5;
export const VON_OBEN={sonne:[-2.2,5.5,-3.4],ziel:[XL,.9,.1]},VON_HALLE={sonne:[-2.2,5.2,4.0],ziel:[XL,.9,.3]};
export function halle(b,{puppe=0,hut=false,kasten=true,bank=true,...o}={}){const r=kaufhaus(b,{weg:[K.VERS,0],...o});if(puppe!==null){D.podest(b,[PUP[0],0,PUP[2]]);if(puppe!==false){const p=r.puppe=L.puppe(b,{hut});r.puppeTick=t=>{p.position.set(...PUP);p.rotation.set(0,PI/2+.55,0);p.pose({drehen:.10,neigen:.03,versatz:[.02,0,0],becken:[0,0,.05]});p.fuss('l',p._p(.10,0,.06),{drehung:.25});p.fuss('r',p._p(-.09,0,-.04),{drehung:.12});frei(p,'l',[.36,1.02,.10],[.35,-.8,.4],[0,-.3,1],[.8,-.3,-.5],.12);frei(p,'r',[.30,.92,.02],[.1,-1,.1],[1,0,.1],[.6,-.5,-.6],.16);p.schau(p._p(.1,1.62,3),.6)}}}
  if(kasten){r.kasten=D.kasten(b);r.kasten.position.set(...KAS);r.kasten.rotation.y=.35}if(bank)D.sitzbank(b,BANK,-2.2);r.tick=(t,a=0,c=0)=>{r.L?.setz(K.VERS+a);r.R?.setz(-c-TEMPO*t);r.menge?.(t);r.puppeTick?.(t)};return r}
// Kundschaft: [Nr,x,z,dreh]; F liefert je Person {blick,miene,st,huepf}
export function kunden(b,Q,o={}){const M=Q.map(([i])=>L.kunde(b,i,o));return(t,F)=>M.forEach((m,j)=>{const [i,x,z,r]=Q[j],f=F?.(j,t,m)||{},h=f.lachen||0,w=t*11+j*2.1;m.position.set(x,0,z);m.rotation.set(0,r+(f.dreh||0),0);m.updateMatrixWorld(true);m.stehen(t+j*1.7,{tief:.008+.006*h*(1+sin(w)),beugen:.02+.10*h+.025*h*sin(w),drehen:f.rumpf||0,versatz:[.02*sin(t*.6+j),0,0]});
   if(f.arme)f.arme(m,t);if(f.blick)m.schauFolge?m.schauFolge(t,Array.isArray(f.blick)?f.blick:[[0,f.blick,.9]],.32):0;m.mimikFolge(t,Array.isArray(f.miene)?f.miene:[[0,f.miene||'neutral',1]])})}
// Becher in der Hand: P Bodenmitte (Welt), a = Achse
export function halteBecher(m,n,c,P,a=V(0,1,0),{fl,ell,yaw=0,h=.056,f=.44}={}){const s=n==='l'?1:-1,A=a.clone().normalize();c.setze(P,A,yaw);umfass(m,n,P.clone().addScaledVector(A,h),{achse:A,flaeche:fl||m._r_(-s*.80,-.05,.58),ellbogen:ell||m._r_(s*.55,-.9,-.35)},{r:.0375,f,dau:.36,A:.068,d:.010})}
// Hand liegt oben auf dem Hut: Handgelenk hoch genug, damit der Unterarm schräg nach oben in die Hand läuft
export function amHut(m,n='r'){const s=n==='l'?1:-1,P=m.kopf.localToWorld(V(s*.040,.196,.030)),{auf,vor,li}=achsen(m);flach(m,n,P,{finger:li.clone().multiplyScalar(-s*.86).addScaledVector(auf,-.12).addScaledVector(vor,.42).normalize(),flaeche:auf.clone().multiplyScalar(-1).addScaledVector(li,-s*.12).normalize(),ellbogen:m._r_(s*.95,-.45,.05)},.30,{dau:.25,spreiz:.15})}
// Vorhandene Sonne je Einstellung umsetzen (b.licht legt sonst jedes Mal neue Lampen an)
export function sonne(b,{sonne=[-2.4,6,-3.2],ziel=[-.6,.9,0],staerke=2.5,umgebung=.62,weite=3.2}={}){const l=b.sonne,D=V(...sonne).length();l.position.set(...sonne).setLength(D).add(V(...ziel));l.target.position.set(...ziel);l.target.updateMatrixWorld(true);l.updateMatrixWorld(true);l.intensity=staerke*.95;b.s.environmentIntensity=umgebung*.86;const c=l.shadow.camera;if(c.right!==weite||c.far!==40){c.left=c.bottom=-weite;c.right=c.top=weite;c.far=40;c.updateProjectionMatrix();l.shadow.radius=-9*.006*39.9/(2*weite);l.shadow.bias=-Math.min(.008,weite*.008)/40;l.shadow.normalBias=weite*.0037}if(b.kante)b.kante.intensity=-staerke*.45*1.25}
export const kopfVon=m=>m.k.kopf.getWorldPosition(V()).add(V(0,.06,0));
export const S=(name,satz,bau,wort)=>({name,ab:satz?(wort?{satz,wort}:{satz}):0,bau});
// Verschränkte Arme vor der Brust
export function verschraenkt(m){frei(m,'l',[-.02,1.155,.245],[-.95,.22,.05],[0,-.25,-1],[.95,-.6,.15],.22);frei(m,'r',[-.045,1.215,.205],[-.90,.30,-.05],[0,-.2,-1],[.95,-.65,.05],.25)}
export const tl=(b,satz,wort,nr)=>b.zeit(satz,wort,nr);
