// Opas Küche: Tisch vorn, Anrichte mit Brotkasten, Fenster links, Kühlschrank ganz links, offene Tür zum Flur rechts. zeit: 'morgen' | 'nacht' (dunkel) | 'lampe' (nachts, Licht an)
import {T,V,zufall,malTex,lerp,clamp} from 'fakten3d';
import * as W from 'welt';
import * as D from './dinge.js';
import {haufen} from './stoff.js';
const {PI,sin,cos}=Math;
export const ZH=-2.6,TX=.92,TB=.82,TL=1.44,TT=.80,TY=.75,LX=0,LZ=-.42;
export const SCH=[.415,1.02];// Lichtschalter (x,y) an der Rückwand neben der Tür
const bau=W.ort((B,o,b)=>{const zh=ZH,w=4.4,h=2.72,nacht=o.zeit!=='morgen',A='holz:#b57b48',F='seide:#e9dcc0',WA='wand:#8fae9c';const q={x:-.86,y:1.22,w:.86,h:1.02},tu={x:TX,y:0,w:TB,h:2.03};
  W.raum(B,{b:w,zh,zv:4.2,h,wand:'wand:#a9c0ae',wandHinten:WA,boden:'dielen:#a8713f',hinten:[q,tu],sockel:'seide:#f3ead6'});
  B.in([q.x,q.y,zh],null,1,()=>{W.fenster(B,{w:q.w,h:q.h,aussicht:'garten',hell:nacht?.05:1.02,bankstoff:A});for(const s of [-1,1])W.vorhang(B,{pos:[s*.50,-.06,.07],b:.24,h:1.16,stoff:'stoff:#e8b8a0',saat:s+3,stange:false});B.stab([-.66,1.12,.07],[.66,1.12,.07],.010,'gold:#a8874e');for(let i=0;i<2;i++)B.in([-.20+i*.24,0,.05],null,.66,()=>{W.topf(B,{r:.075,h:.12});W.busch(B,{pos:[0,.1,0],hoehe:.24,karte:'fein',farbe:['#6f9a3c','#5a8a3c'][i],dicht:10})})});
  // Zeile mit Arbeitsplatte von links bis zur Tür
  const zeile=(x0,n,bw)=>{const z=zh+.3;for(let i=0;i<n;i++){const x=x0+(i+.5)*bw;B.q(bw-.008,.50,.02,F,[x,.12,z+.3],null,{r:.005});B.q(bw-.008,.17,.02,F,[x,.64,z+.3],null,{r:.005});B.q(bw-.13,.012,.008,F,[x,.17,z+.312],null,{r:.003});B.q(bw-.13,.012,.008,F,[x,.56,z+.312],null,{r:.003});for(const s of [-1,1])B.q(.012,.39,.008,F,[x+s*(bw/2-.065),.175,z+.312],null,{r:.003});for(const y of [.72,.52])B.kug(.014,'gold:#a8874e',[x,y,z+.322],{seg:12})}B.q(n*bw,.74,.56,F,[x0+n*bw/2,.11,z],null,{r:.004,ton:()=>.8});B.q(n*bw,.11,.5,'matt:#4a3a2c',[x0+n*bw/2,0,z-.02])};
  zeile(-1.12,3,.50);B.q(1.54,.04,.63,A,[-.37,.85,zh+.32],null,{r:.006});B.fl(1.54,.20,'metro:#f3ead2',[-.37,.99,zh+.006]);
  // Regal über dem Brotkasten, rechts vom Fenster: bunte Dosen, darunter Haken mit Töpfen
  B.q(.60,.026,.20,A,[.10,2.06,zh+.10],null,{r:.005});for(const s of [-1,1])B.form([[0,0],[.15,.15],[0,.15]],.02,A,[.10+s*.22,1.91,zh],[0,-PI/2,0]);for(let i=0;i<4;i++){const x=-.12+i*.145,c=['#c9563c','#3f7d8a','#e2a93a','#6b8a4a'][i],H=.12+.04*(i%2);B.dreh([[0,0],[.046,0],[.049,.006],[.049,H],[.044,H+.006]],'email:'+c,[x,2.086,zh+.10],null,{seg:22});B.zyl(.050,.016,'email:#f3ead6',[x,2.086+H+.004,zh+.10],null,{seg:22})}
  // Kleinkram auf der Platte
  B.dreh([[0,0],[.05,0],[.056,.04],[.050,.13],[.046,.13],[.05,.04],[0,.01]],'porzellan:#3f7d8a',[.22,.89,zh+.22],null,{seg:24});for(let i=0;i<4;i++)B.stab([.22+.012*(i-1.5),.90,zh+.22],[.22+.035*(i-1.5),1.18+.02*(i%2),zh+.20+.012*i],.006,'holz:#b98552');W.wasserkocher(B,{pos:[-.92,.89,zh+.28],rot:.6,s:.9});
  // Kühlschrank ganz links, Tür steht nachts einen Spalt offen
  B.in([-1.58,0,zh+.36],null,1,()=>{const m='lack:#e2a34a';B.kontakt(.8,.8);if(o.kuehl){B.q(.66,1.78,.03,m,[0,.05,-.28]);for(const s of [-1,1])B.q(.03,1.78,.56,m,[s*.315,.05,0]);B.q(.66,.03,.56,m,[0,1.80,0]);B.q(.66,.05,.56,m,[0,.05,0]);B.q(.60,1.70,.02,'leucht:#fff0cf',[0,.10,-.255]);for(const y of [.5,.85,1.2,1.5]){B.q(.60,.012,.46,'klarglas:#f4fbfb',[0,y,-.02]);for(let i=0;i<3;i++)B.dreh([[0,0],[.035,0],[.037,.10],[.03,.12],[0,.12]],['glatt:#c9423a','glatt:#e8c04a','porzellan:#f4f1ea'][(i+Math.round(y*10))%3],[-.18+i*.18,y+.012,.05],null,{seg:16})}B.in([-.33,.05,.29],[0,-.62,0],1,()=>{B.polster(.66,1.78,.06,m,[.33,0,.03],null,{r:.02,bauch:.01,n:6});B.rohr([[.60,.75,.06],[.60,.77,.10],[.60,1.08,.10],[.60,1.10,.06]],.011,'chrom:#d3d6d9',{seg:14})})}
    else{B.polster(.66,1.78,.62,m,[0,.05,0],null,{r:.06,bauch:.01,n:8});B.q(.665,.012,.63,'matt:#5a3a14',[0,.64,.005]);for(const [y,H] of [[.42,.16],[.80,.34]])B.rohr([[.26,y,.31],[.26,y+.02,.35],[.26,y+H-.02,.35],[.26,y+H,.31]],.011,'chrom:#d3d6d9',{seg:14})}});
  // Türrahmen, Flur dahinter, aufgeschlagenes Türblatt
  B.in([TX,0,zh],null,1,()=>{const z='seide:#f3ead6',H=tu.h;for(const s of [-1,1]){B.q(.085,H+.08,.03,z,[s*(TB/2+.035),0,.015],null,{r:.008});B.q(.02,H,.16,z,[s*(TB/2-.005),0,-.07])}B.q(TB+.155,.085,.03,z,[0,H,.015],null,{r:.008});B.q(TB,.02,.16,z,[0,H-.02,-.07]);const fl='wand:#c9a884';B.q(2.0,.02,1.5,'dielen:#a8713f',[0,-.02,-.85]);B.q(2.0,2.5,.04,fl,[0,0,-1.50]);for(const s of [-1,1])B.q(.04,2.5,1.4,fl,[s*.92,0,-.80]);B.q(2.0,.04,1.5,fl,[0,2.45,-.85]);B.in([TB/2-.02,0,-.16],[0,PI/2+.16,0],1,()=>{B.q(TB-.04,H-.03,.04,z,[(TB-.04)/2,.008,0],null,{r:.005});B.q(TB-.28,H*.40,.050,'seide:#e6dac0',[(TB-.04)/2,.15,0],null,{r:.004});B.q(TB-.28,H*.36,.050,'seide:#e6dac0',[(TB-.04)/2,H*.55,0],null,{r:.004})});if(!nacht){W.bilderrahmen(B,{pos:[-.1,1.35,-1.47],b:.42,h:.52,motiv:1,rahmen:'holz:#b98a55'})}});
  // Lichtschalter
  B.q(.078,.078,.008,'porzellan:#f6f1e4',[SCH[0],SCH[1]-.039,zh+.004],null,{r:.004});B.q(.040,.052,.010,'porzellan:#fffaf0',[SCH[0],SCH[1]-.026,zh+.010],[-.10,0,0],{r:.003});
  // Teppich, Tisch, Hocker
  B.in([0,0,.0],null,1,()=>{B.q(2.6,.010,2.0,'teppich:#b8503c',null,null,{r:.004});B.q(2.36,.012,1.76,'teppich:#efdcb8',null,null,{r:.0005});B.q(2.20,.014,1.60,'teppich:#b8503c',null,null,{r:.0005})});
  if(o.tisch!==false)B.in([0,0,-.02],null,1,()=>W.tisch(B,{l:TL,t:TT,h:TY,holz:'holz:#b9824c'}));if(o.tisch!==false){B.q(.62,.0030,TT+.012,'stoff:#efe4cc',[0,TY,-.02],null,{r:.0008});for(const s of [-1,1])for(const [x,w] of [[.275,.022],[.235,.010]])B.q(w,.0036,TT+.013,'stoff:#c2473a',[s*x,TY,-.02],null,{r:.0008});for(const z of [.30,.262])B.q(.62,.0036,z>.27?.020:.009,'stoff:#c2473a',[0,TY,z],null,{r:.0008});if(o.schale!==false)B.in([.56,TY+.001,.17],null,.62,()=>W.obstschale(B,{stoff:'porzellan:#3f7d8a'}))}
  if(o.hocker!==false)for(const x of (o.hocker||[-.50]))hockerB(B,x,-.72,.30);
  if(o.waesche!==false)B.in([.50,0,-1.74],null,1,()=>haufen(B,{b:1.0,t:.62,h:.42,n:24,saat:4}));
  const lampe=B.teil('lampe',[LX,h,LZ],0,Q=>{const l=h-2.02;Q.stab([0,0,0],[0,-l+.20,0],.004,'matt:#3a2c22');Q.zyl(.05,.022,'email:#3f7d8a',[0,-.022,0]);Q.dreh([[.030,-l+.18],[.055,-l+.165],[.105,-l+.115],[.165,-l+.045],[.195,-l],[.199,-l-.002],[.192,-l+.004],[.160,-l+.044],[.100,-l+.108],[.050,-l+.156],[0,-l+.16]],'email:#3f7d8a',null,null,{seg:44,kante:.4});Q.kug(.042,'leucht:#fff0c4',[0,-l+.075,0],{seg:18})});
  if(!nacht)W.licht(b,o,{sonne:[-3.0,3.6,3.4],farbe:'#ffe0b0',staerke:3.2,umgebung:.82,weite:3.4,ziel:[0,.9,-.5],weich:4,hdri:'wohnung'});
  else W.licht(b,o,{sonne:[-3.2,3.6,2.6],farbe:'#8fb4ff',staerke:1.0,umgebung:.20,weite:3.4,ziel:[0,.9,-.5],weich:5,hdri:'wohnung'});
  return{plaetze:{},mehr:{lampe}}});
export const hockerB=(B,x,z,h=.30)=>B.in([x,0,z],null,1,()=>{const m='holz:#c99659';B.kontakt(.5,.4);B.q(.40,.030,.32,m,[0,h-.030,0],null,{r:.010});for(const s of [-1,1])for(const e of [-1,1])B.stab([s*.17,0,e*.13],[s*.14,h-.02,e*.10],.015,m);B.stab([-.15,.10,.11],[.15,.10,.11],.010,m)});
// Lichtstimmungen: Küche + Lampen. L.setze(u): 0 = Mondlicht mit Kühlschrankspalt, 1 = Deckenlampe an
export function kueche(b,o={}){const zeit=o.zeit||'morgen',k=bau(b,{zeit,...o});b.schein??=null;const br=o.brot===false?null:D.brotkasten(b,{pos:[-.24,.89,ZH+.20],zeichen:o.zeichen!==false});
  const r=o.rahmen===false?null:D.rahmen(b);if(r)r.position.set(-.0+(o.rx??.10),1.62,ZH+.014);
  const L={k,br,rahmen:r,setze(){}};if(zeit==='morgen'){b.punkt([LX,1.80,LZ+.5],'#ffd9a0',.7,3.0);return L}
  const mond=b.sonne.intensity,ka=b.kante?.intensity||0,la=b.punkt([LX,2.25,LZ+.75],'#ffcf8c',0,7),la2=b.punkt([.5,2.2,1.3],'#ffdcaa',0,7),ku=b.punkt([-1.42,1.20,-1.70],'#ffd08a',0,3.6),fl=b.punkt([-.7,1.9,1.5],'#6d92ff',0,6),fl2=b.punkt([-1.1,2.0,-1.2],'#5f86ff',0,5);
  L.setze=u=>{b.sonne.intensity=lerp(mond,.25,u);if(b.kante)b.kante.intensity=ka*lerp(.6,.7,u);la.intensity=4.6*u;la2.intensity=1.5*u;ku.intensity=o.kuehl?lerp(o.kuehl===true?.9:o.kuehl,.5,u):0;fl.intensity=2.3*(1-u);fl2.intensity=2.2*(1-u);b.s.environmentIntensity=lerp(.09,.54,u)};L.setze(zeit==='lampe'?1:0);return L}
