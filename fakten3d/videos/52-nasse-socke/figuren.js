// Figuren und Griffe für „Nasse Socke“
import {T,V,clamp,stufe,lerp} from 'fakten3d';
import {Mensch} from 'mensch';
export const PI=Math.PI,s1=(t,a,b)=>stufe(a,b,t);
export const sie=(o={})=>new Mensch({gesicht:'Valentina',haar:'dutt',haarfarbe:'#4a2616',groesse:1.66,teile:[{schnitt:'gummistiefel',farbe:'#e3b21c'},{schnitt:'kittelschuerze',farbe:{farbe:'#b0202f',gewebe:'baumwolle',relief:.6,muster:'blumen',farbe2:'#f2e6d0'}}],...o});
export const er=(o={})=>new Mensch({gesicht:'Henrik',groesse:1.84,teile:[{schnitt:'schnuerstiefel',farbe:'#4a3a2a'},{schnitt:'jeans',farbe:'#46536a'},{schnitt:'pullover',farbe:'#d9c59c',gewebe:'strick'}],...o});
export const frauA=(o={})=>new Mensch({gesicht:'Mirela',haar:'zopf',haarfarbe:'#8a4a24',teile:[{schnitt:'sneaker',farbe:'#efece4'},{schnitt:'jeans',farbe:'#46536a'},{schnitt:'tshirt',farbe:'#3f7f86'}],...o});
export const frauB=(o={})=>new Mensch({gesicht:'Imani',teile:[{schnitt:'sneaker',farbe:'#efece4'},{schnitt:'stoffhose',farbe:'#5a4a3a'},{schnitt:'tshirt',farbe:'#d8a53a'}],...o});
export const forscherin=(o={})=>new Mensch({gesicht:'Yuna',outfit:'labor',...o});
// Griff: hängt Stoff zwischen Daumen und Fingern. ziel = Punkt im Griff (Weltpunkt)
export const mitte=(m,n,q=.5)=>{const a=m.k['zei2_'+n].getWorldPosition(V()),b=m.k['mit2_'+n].getWorldPosition(V()),c=m.k['dau3_'+n].getWorldPosition(V());return a.add(b).multiplyScalar(.5).lerp(c,q)};
export function greif(m,n,ziel,op,w={}){const h=ziel.clone(),{f=.62,...r}=w;m.updateMatrixWorld(true);for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,f,{zei:f*.95,mit:f,rin:f*1.05,kle:f*1.1,dau:.45,...r});m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(mitte(m,n)))}return h}
// Fingerglieder einer Hand als Kapseln [A,B,r] für den Stoff
export function kapseln(m,n,k=1){const L=[],p=x=>m.k[x+'_'+n].getWorldPosition(V());for(const f of ['zei','mit','rin','kle','dau']){const a=p(f+'1'),b=p(f+'2'),c=p(f+'3'),d=c.clone().addScaledVector(c.clone().sub(b).normalize(),f==='dau'?.024:.019),r=(f==='dau'?.0100:f==='kle'?.0072:.0084)*k;L.push([a,b,r*1.08],[b,c,r],[c,d,r*.95])}const h=p('ha'),z=p('zei1'),q=p('kle1'),mi=p('mit1');L.push([h.clone().lerp(z,.35),z,.0135*k],[h.clone().lerp(mi,.3),mi,.0140*k],[h.clone().lerp(q,.35),q,.0130*k]);return L}
// weiche Kamerabahn
export const feder=(t,a,f=3.2,d=5)=>t<a?0:1-Math.exp(-(t-a)*d)*Math.cos((t-a)*f*2*PI);
// Wunschlage zwischen zwei Handhaltungen (Ziel, finger, flaeche, ellbogen)
export const misch=(A,B,u)=>{const o={};for(const k in B)o[k]=A[k]?A[k].clone().lerp(B[k],u):B[k];return o};
// gehobener Mundwinkel usw. kommt aus mimik
