// Kanalzeichen (Regel 21) auf Dingen der Szene: Holzkistchen mit Schablone, Aufschrift am Postwagen, Emailleschilder, Holzschild an Omas Tür, gesticktes Bild im Flur
import {T,V} from 'fakten3d';import * as W from 'welt';import {marke,aufGeo} from '../../engine/marke.js';
const K='ali-clips',PI=Math.PI;
// Flaches Holzkistchen, Ursprung Bodenmitte, Front +z. Steht im Paketraum auf der Bienenkiste
export const ZB=.335,ZH2=.158,ZT2=.22;
export function kistchen(b,{pos=[0,0,0],rot=0,eltern}={}){const G=new T.Group();(eltern||b.s).add(G);G.position.set(...pos);G.rotation.y=rot;const f='holz:#c39a62',s='holz:#a8814e',d='holz:#8a6538';
  W.requisit(B=>{B.q(ZB-.004,.012,ZT2-.004,d,[0,0,0],null,{r:.002});for(const x of [-1,1])B.q(.012,ZH2-.012,ZT2-.024,s,[x*(ZB/2-.006),.006,0],null,{r:.002});B.q(ZB,ZH2-.012,.012,s,[0,.004,-ZT2/2+.006],null,{r:.002});for(let i=0;i<2;i++)B.q(ZB+.006,.012,ZT2/2-.001,s,[0,ZH2-.012,(i-.5)*(ZT2/2+.002)],null,{r:.003,streu:.10});for(const x of [-1,1])for(const y of [.022,.128])B.kug(.0032,'eisen:#4a4640',[x*(ZB/2-.008),y,ZT2/2+.0008],{seg:8,ringe:5})})(b,{eltern:G});
  const v=W.requisit(B=>B.q(ZB,ZH2-.013,.012,f,[0,.004,ZT2/2-.006],null,{r:.002}))(b,{eltern:G});aufGeo(v,K,{breite:.298,stil:'schablone'});G.front=v;return G}
// Aufschrift am Postwagen zwischen Tür und Fenster, auf die Bretter gemalt
export const wagenSchrift=(g,z,{x=1.08,y=1.77,breite=.86}={})=>aufGeo(g,K,{breite,stil:'gemalt',farbe:'#ecdcae',pos:[x,y,z]});
// Emailleschild; pos = Punkt auf der Fläche
export const schildEmaille=(eltern,breite,pos,rot)=>marke(K,{breite,stil:'emaille',pos,rot,eltern});
// Geschnitztes Holzschild an der Haustür
export function tuerSchild(b,eltern,pos){const n=W.requisit(B=>B.q(.55,.232,.018,'holz:#c79f68',[0,-.116,.009],null,{r:.008}))(b,{eltern,pos});for(const x of [-1,1]){const k=new T.Mesh(new T.SphereGeometry(.007,12,8),new T.MeshStandardMaterial({color:'#8d7440',metalness:.8,roughness:.4}));k.position.set(x*.262,0,.019);n.add(k)}aufGeo(n,K,{breite:.49,stil:'geschnitzt'});return n}
// Gesticktes Bild auf Leinen im Holzrahmen; +z zeigt von der Wand weg
export function stickbild(b,pos,rot){const G=new T.Group();b.s.add(G);G.position.set(...pos);G.rotation.set(...rot);const w=.77,h=.34;W.requisit(B=>{B.q(w,h,.006,'stoff:#efe5cd',[0,-h/2,.004]);const f='holz:#6d452a';for(const s of [-1,1]){B.q(.032,h+.064,.026,f,[s*(w/2+.016),-h/2-.032,.013],null,{r:.006});B.q(w,.032,.026,f,[0,s>0?h/2:-h/2-.032,.013],null,{r:.006})}B.stab([-.10,h/2+.028,.010],[0,h/2+.115,.006],.002,'eisen:#5a4a36');B.stab([.10,h/2+.028,.010],[0,h/2+.115,.006],.002,'eisen:#5a4a36');B.kug(.007,'gold:#b98f45',[0,h/2+.115,.008])})(b,{eltern:G});
  marke(K,{breite:.71,stil:'gestickt',farbe:'#a3262b',pos:[0,.004,.0075],eltern:G});return G}
