// 3D-Orte für „Crippen" (Montrose, Sommer 1910). Gesichter erfunden.
export const FIG=['cr1','cr2','cr3','cr4','cr5','cr6'];
import{ladeKarte}from'./o_aussen.js';import{ladeWZ,zeichen}from'./o_deck.js';export const vor=async()=>{await ladeKarte();await ladeWZ()};
import{funkraum as fr,bruecke as br}from'/bruecke.js';import{mitFahrt}from'/leprince/fahrt.js';import{box,mat}from'/bau.js';
// Aushang an der Wand des Funkraums mit dem Kanalzeichen
export const bruecke=mitFahrt(br),funkraum=mitFahrt((t,d,m,p={})=>fr(t,d,m,{...p,schild:S=>{box(.44,.34,.015,mat('#d8cfb4',.9),-1.12,1.66,-1.59,0,S);zeichen('dunkel',.36,S,-1.12,1.66,-1.575)}}));
import{see as se,karte}from'./o_aussen.js';import{deck as de}from'./o_deck.js';export const see=mitFahrt(se),deck=mitFahrt(de);export{karte};
