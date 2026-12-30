// Der Versuch: blauer Raum, Staffelei mit zwei Tafeln, Tisch mit Zeichen
import {T,V} from 'fakten3d';import {marke} from '../../engine/marke.js';import {bau,gr,KAN} from './raum.js';
const {PI}=Math;
export const ZT=.35,KIPP=-.07,Y0=1.10,CHH=.62,GR=Y0+.115,XREF=-.90,XK=-.68,XF=-.45,XR_=-.22,HL={ref:.40,kurz:.13,falsch:.25,richtig:.40};
// Punkt auf der Tafel: x, Höhe über der Grundlinie, vor der Fläche
export const tafel=(x,h,vor=0)=>{const y=GR-Y0+h;return V(x,Y0+y*Math.cos(KIPP),ZT+y*Math.sin(KIPP)).add(V(0,-Math.sin(KIPP)*vor,Math.cos(KIPP)*vor))};
export const TI={x:1.28,b:1.36,h:.76,t:.52,z:.62};
export function studio(b){const g=gr(b);b.umgebung('studio',{staerke:.55});b.studio('#2c5f96');
 bau(b,g,B=>{const h='holz:#a5723f';// Staffelei
  for(const x of [-1.00,-.14])B.stab([x,0,ZT-.03],[(x+.57)*.55-.57,1.86,ZT-.10],.019,h,{seg:16});B.stab([-.57,0,ZT-.62],[-.57,1.80,ZT-.09],.018,h,{seg:16});B.q(1.06,.030,.075,h,[-.57,Y0-.030,ZT+.018],null,{r:.005});B.q(.62,.035,.022,h,[-.57,1.70+.05,ZT-.080],null,{r:.004});
  const K='karton:#f6f1e4',L='matt:#1f2126';for(const [x,w] of [[XREF,.25],[XF,.66]])B.in([x,Y0,ZT],[KIPP,0,0],1,()=>B.q(w,CHH,.012,K,[0,0,-.006],null,{r:.002}));
  for(const [x,hh] of [[XREF,HL.ref],[XK,HL.kurz],[XF,HL.falsch],[XR_,HL.richtig]])B.in(tafel(x,0,.0005).toArray(),[KIPP,0,0],1,()=>B.q(.024,hh,.0012,L,[0,0,0],null,{r:.0004}));
  // Tisch mit Blende
  B.q(TI.b,.035,TI.t,'holz:#c99a63',[TI.x,TI.h-.035,TI.z],null,{r:.008});B.q(TI.b-.06,.60,.022,'seide:#f0ebdf',[TI.x,.125,TI.z+TI.t/2-.04],null,{r:.004});for(const s of [-1,1]){B.q(.045,TI.h-.04,.045,'holz:#a5723f',[TI.x+s*(TI.b/2-.05),0,TI.z-TI.t/2+.05],null,{r:.004});B.q(.022,.60,TI.t-.10,'seide:#e6dfd0',[TI.x+s*(TI.b/2-.03),.125,TI.z],null,{r:.004})}
 },41);
 g.zeichen=marke(KAN,{breite:.60,stil:'gemalt',farbe:'#23356b',pos:[TI.x-.30,.44,TI.z+TI.t/2-.028],eltern:g});
 b.licht({sonne:[1.6,4.4,4.6],farbe:'#fff1dc',staerke:2.5,umgebung:.6,weite:2.2,ziel:[.2,1,.4],weich:6});b.aufheller(.4);return g}
