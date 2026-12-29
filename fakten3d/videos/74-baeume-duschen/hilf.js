import {T,V,lerp} from 'fakten3d';
// Hocke: rechtes Knie fast am Boden, linker Fuß vorn. Füße bleiben am Boden
export const hocke=(m,t,o={})=>{m.pose({atem:Math.sin(t*3),tief:.50,beugen:.4,...o});m.fuss('l',m._p(.14,0,.22),{drehung:.25});m.fuss('r',m._p(-.12,.10,-.26),{spitze:1.0,knie:m._r_(-.35,-.6,1)})};export const klee=0;
