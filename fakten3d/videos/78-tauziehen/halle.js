// Schlichte Sporthalle der 70er: Parkett, Sprossenwand, hohe Fenster, Sprungkasten mit Schablonenzeichen
import {T,V} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';
const {PI}=Math;
export function halle(b){b.umgebung('wohnung',{staerke:.62});b.licht({sonne:[-1.8,5.2,3.4],farbe:'#fff0d6',staerke:2.3,umgebung:.62,weite:4.6,ziel:[0,.8,-1],weich:7,kante:.2});b.aufheller(.75,'#fff1dc');b.look('warm',{farbtreu:.70,bloom:.2,vignette:.2});b.himmel('#cfd8d8','#cfd8d8',{nebel:0,wolken:0,umgebung:'wohnung'});
  const S=new W.Bauer(b,31);S.schatten=false;S.fl(14,14,'holz:#c99a5e',[0,0,0],[-PI/2,0,0]);const w=(p,r)=>{S.fl(14,2.2,'wand:#e9ddc0',[p[0],3.3,p[2]],[0,r,0]);S.fl(14,2.2,'wand:#7f9f97',[p[0],1.1,p[2]],[0,r,0])};w([0,0,-6.2],0);w([5.2,0,0],-PI/2);w([-6,0,0],PI/2);b.add(S.ende());
  const C=new W.Bauer(b,32);C.q(14,.10,.04,'holz:#8a6038',[0,0,-6.16],null,{r:.01});C.q(.04,.10,14,'holz:#8a6038',[5.16,0,0],null,{r:.01});
  // Spielfeldlinien
  for(const x of [-2.4,2.6])C.q(.06,.003,12,'matt:#c23a2c',[x,.001,0],null,{r:.001});C.q(5,.003,.06,'matt:#2d5f9a',[.1,.001,-4.4],null,{r:.001});
  // Sprossenwände an der Rückwand und rechts
  const sp=(x,z,r)=>C.in([x,0,z],[0,r,0],1,()=>{for(const s of [-.5,.5])C.q(.045,2.5,.10,'holz:#c08a4c',[s,0,0],null,{r:.008});for(let i=0;i<13;i++)C.stab([-.5,.22+i*.185,.02],[.5,.22+i*.185,.02],.017,'holz:#d4a468',{seg:9})});for(let i=0;i<5;i++)sp(-3.2+i*1.12,-6.06,0);for(let i=0;i<4;i++)sp(5.04,-4.4+i*1.12,-PI/2);
  // Fensterband
  for(let i=0;i<4;i++){C.q(1.5,1.1,.04,'matt:#eef6fb',[-4+i*1.7,2.75,-6.17],null,{r:.01});C.q(1.56,.06,.07,'holz:#f0ebe0',[-4+i*1.7,2.70,-6.15],null,{r:.01})}
  b.add(C.ende());
  // Sprungkasten
  const K=new T.Group();b.add(K);K.position.set(1.12,0,-2.0);K.rotation.y=-.62;const h=b.stoff('holz',{meter:true,farbe:'#d2a062',rau:.6}),E={eltern:K};for(let i=0;i<4;i++)b.quader(1.46-.05*i,.215,.56-.05*i,h,[0,.112+i*.222,0],null,{r:.012,...E});b.quader(1.34,.13,.42,b.stoff('leder',{meter:true,farbe:'#8a5a34'}),[0,.945,0],null,{r:.055,...E});for(let i=0;i<4;i++)for(const s of [-1,1])b.quader(.16,.045,.006,b.mat('#3b2818'),[s*.55,.145+i*.222,.281-.025*i],null,{r:.003,...E});K.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  const WG=new T.Group();b.add(WG);D.M(b,{breite:2.0,stil:'schablone',farbe:'#3f6660',pos:[3.25,2.82,-6.17],rot:[0,0,0],eltern:WG});
  return K}
