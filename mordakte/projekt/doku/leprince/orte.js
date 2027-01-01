// 3D-Orte für „Le Prince" (Dijon und Paris, September 1890). Gesichter erfunden.
export const FIG=['lp1','lp2','lp3','lp4','lp5'];
import{ladeWZ}from'./o_bahnsteig.js';import{ladeFilm}from'./o_film.js';export const vor=async()=>{await ladeWZ();await ladeFilm()};
export{bahnsteig}from'./o_bahnsteig.js';export{abteil,archiv}from'./o_innen.js';export{film,platz}from'./o_film.js';
