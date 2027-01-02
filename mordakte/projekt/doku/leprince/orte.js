// 3D-Orte für „Le Prince" (Dijon und Paris, September 1890). Gesichter erfunden.
export const FIG=['lp1','lp2','lp3','lp4','lp5'];
import{ladeWZ}from'./o_bahnsteig.js';import{ladeFilm}from'./o_film.js';export const vor=async()=>{await ladeWZ();await ladeFilm()};
import{bahnsteig as b}from'./o_bahnsteig.js';import{abteil as a,archiv as r}from'./o_innen.js';import{mitFahrt}from'./fahrt.js';export const bahnsteig=mitFahrt(b),abteil=mitFahrt(a),archiv=mitFahrt(r);export{film,platz}from'./o_film.js';
