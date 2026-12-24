import {T,V,kf,lerp,clamp,stufe,raus,rein,feder,zufall} from 'fakten3d';
import {Mensch} from 'mensch';import * as W from 'welt';import {K,DINGE} from 'gestik';
export {T,V,kf,lerp,clamp,stufe,raus,rein,feder,zufall,Mensch,W,K,DINGE};
export const {sin,cos,PI,min,max,abs}=Math;
export const SH=[],BUEHNEN={};
export const sh=(a,e,st,name,f,ov)=>SH.push({a,e,st,name,f,ov});
export const buehne=(n,f)=>{BUEHNEN[n]=f};
// Figur in Szene setzen
export const neu=(b,o)=>{const m=new Mensch(o);b.s.add(m);m.traverse(x=>{x.frustumCulled=false});m.visible=false;m.setz=(x,y,z,ry=0)=>{m.visible=true;m.position.set(x,y,z);m.rotation.set(0,ry,0);m.updateMatrixWorld(true);return m};return m};
// Vor jedem Bild alle Figuren/Requisiten ausblenden
export const verstecke=l=>()=>{for(const o of l)o.visible=false};
export const cam=(b,p,z,f,o)=>{b.kamera(p,z,f,o);b.cam.updateMatrixWorld(true)};
// ---- Regie: eine Figur in einem Bild. Reihenfolge wie in der Engine verlangt.
export const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Gang mit stetiger Schwungphase: Ferse löst sich genau dort, wo das Abrollen endet, und setzt dort auf, wo es beginnt
export const gang=(h,ph,op={})=>{const {laenge:L=.62,rennen:R=0}=op;h.gehen(ph,op);const st=.6-R*.24,ende=.62+R*.25,weg=q=>lerp(.5,-.5,q/st)*L*(st/.6);
  for(const [n,s,o] of [['l',1,0],['r',-1,.5]]){const p=((ph+o)%1+1)%1;if(p<st)continue;const u=(p-st)/(1-st),kn=h._r('fu_'+n),hz=kn.y+h.sohle,ro=(pz,a)=>[hz*(cos(a)-1)+pz*sin(a),pz*(1-cos(a))+hz*sin(a)];
    const A=ro(h._r('ze_'+n).z-kn.z,ende),B=ro(-.052,-.34*(1-R)),e=u*u*(3-2*u);h.fuss(n,h._p(.082*s*(1-R*.35),sin(PI*u)*(.05+R*.20)+A[0]*(1-u)*(1-u)+B[0]*u*u,lerp(weg(st)+A[1],weg(0)+B[1],e)),{spitze:lerp(ende,-.34*(1-R),ss(0,.9,u)),drehung:.09})}};
export const spiel=(h,t,l,o={})=>{if(o.ges&&!o.ges.length)o={...o,ges:undefined};h.setz(o.x||0,o.y||0,o.z||0,o.ry||0);const tt=t+(o.off||0);
  if(o.gehen!==undefined)gang(h,o.gehen,o.schritt||{});else if(o.sitz&&!o.ges)h.sitzen(tt,o.sitz,o.pose||{});else if(!o.sitz&&!(o.ges&&o.roh))h.stehen(tt,o.pose||{});
  for(const g of [].concat(o.ges||[])){const [n,op={}]=Array.isArray(g)?g:[g];h.gestik(n,op.lokal?l:tt,{sitzend:o.sitz||undefined,mimik:false,...op})}
  if(o.hand)for(const [n,p,q] of o.hand)h.hand(n,p,q||{});
  if(o.blick)h.schau(o.blick,o.blickK??.8);
  if(o.mf)h.mimikFolge(l,o.mf);else if(o.mimik){const [n,k=1]=[].concat(o.mimik);h.mimik(n,k,{t:tt})}else h.mimik('neutral',1,{t:tt});
  if(o.reden){const r=o.reden;if(r===true||typeof r==='number')h.reden(tt,{staerke:r===true?.75:r,start:0,dauer:1e4});else h.reden(l,r)}
  return h};
// Phase des Gangs aus dem Weg: ein Zyklus = Schrittlänge/0,6 (Standbein steht dann wirklich)
export const phase=(weg,L,skal=1)=>weg*.6/(L*skal);
// weicher Übergang zwischen zwei Haltungen: erst A stellen, merken, dann B, dann mischen (k: 0=A, 1=B)
const ARM={l:/^(oa|ua|ha|dau|zei|mit|rin|kle|sb|sg).*_l$/,r:/^(oa|ua|ha|dau|zei|mit|rin|kle|sb|sg).*_r$/};
export const misch=(hs,k,A,B,nur)=>{if(k<=0)return A();if(k>=1)return B();A();hs=[].concat(hs);const m=[],mo=[];for(const h of hs){for(const [n,q] of Object.entries(h.k))if(q&&q.isBone&&(!nur||ARM[nur].test(n)))m.push([q,q.quaternion.clone(),q.position.clone()]);if(!nur)h.traverse(o=>o.morphTargetInfluences&&mo.push([o,[...o.morphTargetInfluences]]))}
 B();for(const [q,r,p] of m){const z=q.quaternion.clone();q.quaternion.copy(r).slerp(z,k);q.position.lerpVectors(p,q.position.clone(),k)}for(const [o,v] of mo)v.forEach((w,i)=>o.morphTargetInfluences[i]=w+(o.morphTargetInfluences[i]-w)*k);hs.forEach(h=>h.updateMatrixWorld(true))};
export const fahrt=(b,l,d,p0,p1,z0,z1,f0,f1=f0)=>{const u=ss(0,1,min(1,l/d)*.5+.5*min(1,l/d));const m=(a,c)=>a.map((v,i)=>lerp(v,c[i],u));cam(b,m(p0,p1),m(z0,z1),lerp(f0,f1,u),{t:l+p0[0]*3,wackeln:.0022})};
// Blickwechsel: das Ziel wandert ab t in w Sekunden von A nach B (nie hart umschalten, sonst springt der Kopf)
export const zu=(l,t,A,B,w=.42)=>{const k=ss(t,t+w,l);return A.map((v,i)=>lerp(v,B[i],k))};
// Übergänge an Schaltzeiten glätten: f(l') stellt die Figur; um jede Zeit T wird die Haltung davor in die danach übergeblendet
export const glatt=(h,l,Ts,f)=>{for(const [T0,w=.2] of Ts)if(abs(l-T0)<w/2)return misch(h,ss(T0-w/2,T0+w/2,l),()=>f(min(l,T0-.012)),()=>f(max(l,T0+.012)));return f(l)};
