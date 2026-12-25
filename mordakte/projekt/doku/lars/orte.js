// Lars-Szenen fuer die Shorts (Hochformat)
import{initHalle,halle as h}from'./halle.js';import*as Q from'./welt.js';
export const FIG=[];export const vor=initHalle;
const nur=x=>x.nodeName==='CANVAS'?x:x.c;
export const halle=(t,d,m)=>nur(h(t,d,m));
export const feld=(t,d,m)=>nur(Q.feld(t,d,m)),flur=(t,d,m)=>nur(Q.flur(t,d,m)),strasse=(t,d,m)=>nur(Q.strasse(t,d,m)),zaun=(t,d,m)=>nur(Q.zaun(t,d,m)),arzt=(t,d,m)=>nur(Q.arzt(t,d,m));
