// Wasserzeichen (Regel 21): @die.psyche_22 und darunter die 22 auf Dingen und Stoffen dieser Wohnung. Jeder Träger sieht in allen Szenen gleich aus
import {T,V} from 'fakten3d';
import {marke,aufGeo,shirtMarke} from '../../engine/marke.js';
import * as W from 'welt';
const K='die-psyche',PI=Math.PI;
// Front der herausgerissenen Schublade: eingebrannt über dem Griff
export const ladeZeichen=la=>marke(K,{breite:.185,stil:'geschnitzt',farbe:'#2a140a',pos:[0,.1215,.1802],eltern:la});
// Kunstdruck mit der Sonne im Schlafzimmer: Schriftzug im dunklen Bergteil
export const bildZeichen=b=>marke(K,{breite:.385,stil:'gemalt',farbe:'#fff0d2',pos:[-1.20,1.62+.215,-2.55-.012-.0025],rot:[0,PI,0],eltern:b.s});
// Holzschild in der Küche über dem Durchgang zum Flur
const brett=W.requisit((B,o)=>{B.q(o.b,o.h,.018,'holz:#5f3820',[0,-o.h/2,.009],null,{r:.005});for(const s of [-1,1])B.zyl(.0065,.004,'gold:#c9a24e',[s*(o.b/2-.022),0,.0195],[PI/2,0,0],{seg:14})},{b:.56,h:.205});
export function kuechenSchild(b,{y=2.318,z=.10}={}){const g=brett(b,{pos:[-.862,y,z],rot:-PI/2});marke(K,{breite:.47,stil:'gemalt',farbe:'#fbeecb',pos:[0,0,.0182],eltern:g});return g}
// Emailleschild auf der glatten Flurseite der Schlafzimmertür (Blattmitte, Augenhöhe)
export const tuerZeichen=G=>marke(K,{breite:.42,stil:'emaille',grund:'#24506b',pos:[-.425,1.745,.0245],eltern:G});
// Neles weißes Oberteil, der Pullover und das T-Shirt im Versuch
export const neleZeichen=m=>shirtMarke(m,'tshirt',K,{breite:.165,hoch:.040,farbe:'#4b2a78'});
export const pulliZeichen=m=>(shirtMarke(m,'pullover',K,{breite:.248,hoch:.012,farbe:'#f7f1e2',stil:'druck'}),m);
export const hemdZeichen=m=>(shirtMarke(m,'tshirt',K,{breite:.27,hoch:.032,farbe:'#23262b'}),m);
// Schriftzug oben auf der Frontscheibe des Hochzeitsautos
export function autoZeichen(b,au,hoch){const z0=-.42,z1=-.62,A=V(30,hoch(0,z0),z0),B=V(30,hoch(0,z1),z1),n=V(0,0,0),e=B.clone().sub(A).normalize();n.crossVectors(e,V(-1,0,0)).normalize();if(n.y<0)n.negate();const M=A.clone().add(B).multiplyScalar(.5),auf=e.clone().negate(),re=auf.clone().cross(n).normalize();const m=marke(K,{breite:.70,stil:'druck',farbe:'#fdf6e6',abstand:.004,radius:0,eltern:b.s});m.position.copy(M);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(re,auf,n));return m}
