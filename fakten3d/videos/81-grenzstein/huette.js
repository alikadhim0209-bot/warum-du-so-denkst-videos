// Feldhütte am Ackerrand: Bretter, helles Dach. Auf dem Dach (Südseite) das Zeichen
import {T,V,zufall} from 'fakten3d';import {marke} from '../../engine/marke.js';
export function huette(b,B,[x,y,z,yaw]){B.in([x,y,z],yaw,1,()=>{const w=2.5,t=2.0,h=1.95,g=.72,H=['#a58a68','#8f7656','#b69a76'];
  B.q(w+.1,.14,t+.1,'beton:#b3aa9a',[0,-.02,0]);
  for(let i=0;i<18;i++){const X=-w/2+.07+i*(w-.14)/17;for(const s of [1,-1]){if(s>0&&Math.abs(X-.45)<.42)continue;B.q(.135,h,.03,'holz:'+H[i%3],[X,.08,s*t/2],[0,0,.006*(zufall(i,3)-.5)])}}
  for(let i=0;i<14;i++){const Z=-t/2+.07+i*(t-.14)/13,hh=h+g*(1-Math.abs(Z)/(t/2));for(const s of [1,-1])B.q(.03,hh,.135,'holz:'+H[(i+1)%3],[s*w/2,.08,Z])}
  B.q(.82,1.72,.05,'holz:#6f8f86',[.45,.08,t/2+.012]);for(const Y of [.40,1.40])B.q(.80,.10,.03,'altholz:#5d7b72',[.45,Y,t/2+.05]);B.q(.05,.16,.05,'eisen:#4a4642',[.13,.98,t/2+.06]);
  B.q(.10,.46,.02,'altholz:#7a6248',[-.62,.95,t/2+.03]);B.q(.62,.05,.05,'altholz:#7a6248',[-.62,1.42,t/2+.03]);B.q(.56,.44,.02,'eisen:#39444a',[-.62,.96,t/2+.022]);
  // Holzstapel und Milchkanne
  for(let i=0;i<9;i++)B.zyl(.075,.5,'rinde:#8a6d52',[-w/2-.18,.08+.145*Math.floor(i/3),-.45+.155*(i%3)+.07*(Math.floor(i/3)%2)],[0,0,Math.PI/2],{mitte:true,seg:10});
  })
  const G=new T.Group();G.position.set(x,y,z);G.rotation.y=yaw;b.s.add(G);const w=2.95,t=2.0,h=2.02,g=.74,l=Math.hypot(t/2+.24,g*(t/2+.24)/(t/2)),a=Math.atan2(g,t/2);
  for(const s of [1,-1]){const d=new T.Group();d.position.set(0,h+g+.03,0);d.rotation.set(s>0?a:-a,0,0);G.add(d);const m=b.netz(new T.BoxGeometry(w,.05,l),b.stoff('blech',{meter:1.2,farbe:'#efe9db',metall:.05,rau:.8}),[0,0,s*l/2],null,d);for(let i=0;i<7;i++)b.netz(new T.BoxGeometry(.035,.035,l),m.material,[-w/2+.12+i*(w-.24)/6,.035,s*l/2],null,d);if(s>0&&b._dachZeichen!==false){const q=marke('ali-clips',{breite:2.62,stil:'gemalt',farbe:'#1d4f8c',pos:[0,.056,l*.50],rot:[-Math.PI/2,0,0],eltern:d});G.zeichen=q;b.dachZeichen=q}}
  b.netz(new T.BoxGeometry(w+.06,.05,.18),b.stoff('blech',{meter:1,farbe:'#d9d2c2',metall:.05,rau:.8}),[0,h+g+.045,0],null,G);return G}
