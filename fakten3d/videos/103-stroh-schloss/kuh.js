// Schwarz-weiße Kuh. Kopien rind.js/tier.js, hier angepasst (kein Buckel, keine lange Wamme, ohne Hörner, ohne Bemalung)
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {Rind} from './rind.js';
export const kuh=(b,o={})=>{const k=new Rind(b,{art:'scheck',lod:'fein',haar:['kopf','rumpf','hinten'],augen:0,kreuz:0,horn:false,glocke:true,...o});b.s.add(k);return k};
// lebt: Kauen, Ohren, Schwanz, Blinzeln. kau 0..1, gier = Kopf seitlich, senk = grasen
export const kuhLebt=(k,t,{kau=1,gier=0,senk=0,kopf=0,ohr=.12,schlag=0,gang=null,roll=0}={})=>{if(gang!=null)k.gang(gang);else k.stand(t);const q=k.kauen(t*1.15);k.hals({senk,gier:gier+.03*Math.sin(t*.7),kopf:kopf+.02*Math.sin(t*1.1),roll,kau:q.kau*kau,mahl:q.mahl*kau});const z=(Math.max(0,Math.sin(t*2.3+1))**14)*.5;k.ohr(ohr+.06*Math.sin(t*1.3),ohr+.05*Math.sin(t*1.7+2),t,z);k.lid(k.blinzeln(t));k.wedel(t,{a:.26,f:.55,schlag:schlag||.7*Math.max(0,Math.sin(t*1.1))**6});k.updateMatrixWorld(true);return k};
