// Draußen: das winzige schmale Haus mit grüner Tür, Schildarm, Leiter, Kiste mit Zeichen, Nachbarhäuser, Pflaster
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';import {aufGeo} from '../../engine/marke.js';import {schildArm} from './kneipe.js';
const {sin,cos,PI}=Math,DU='holz:#3f2716';
export const AH={b:2.5,x0:-.55,x1:.55,h:2.34};
export function aussen(b,o={}){const R={};b.cam.near=.05;W.himmelswelt(b,{art:'mild',sonne:[.55,.62,.62],weite:5,ziel:[0,1.2,1],nebel:.004});
  const B=new W.Bauer(b,611);B.schatten=true;B.fl(30,3.2,'gehweg:#b9aa94',[0,0,1.6],[-PI/2,0,0]);B.q(30,.14,.22,'stein:#9a9284',[0,-.14,3.3],null,{r:.02});B.fl(30,14,'pflaster:#8d8274',[0,-.13,10.3],[-PI/2,0,0]);
  // Fassade: Türöffnung mittig
  const w=AH.b,H=5.5,m='ziegel:#a4553f';B.q((w-1.1)/2,2.75,.25,m,[-(w+1.1)/4,0,-.125]);B.q((w-1.1)/2,2.75,.25,m,[(w+1.1)/4,0,-.125]);B.q(1.1,2.75-AH.h,.25,m,[0,AH.h,-.125]);B.q(w,H-2.75,.25,m,[0,2.75,-.125]);
  B.q(w+.10,.10,.32,'stein:#d8cbb0',[0,3.12,-.09],null,{r:.02});B.q(w+.34,.16,.44,'stein:#d8cbb0',[0,H,-.06],null,{r:.03});B.q(w+.16,.12,.36,'stein:#c9bb9e',[0,H-.16,-.08],null,{r:.02});for(let i=0;i<7;i++)B.q(.09,.16,.16,'stein:#d8cbb0',[(i-3)*.38,H-.30,.08],null,{r:.01});
  B.q(.92,1.22,.05,'fenster:#5a6a74',[0,3.62,.012]);for(const s of [-1,1])B.q(.09,1.38,.10,'stein:#e3d8be',[s*.50,3.54,.03],null,{r:.01});B.q(1.18,.10,.16,'stein:#e3d8be',[0,3.50,.05],null,{r:.01});B.q(1.14,.15,.13,'stein:#e3d8be',[0,4.86,.04],null,{r:.02});W.blumenkasten(B,{pos:[0,3.60,.14],l:.9,farben:['#d8483a','#f0b030']});
  for(const s of [-1,1]){B.q(.16,AH.h+.04,.12,'stein:#e3d8be',[s*.63,0,.03],null,{r:.012});B.q(.36,.62,.03,'lack:#24574a',[s*1.0,1.02,.012],null,{r:.006});B.q(.28,.54,.036,'leucht:#e8b46a',[s*1.0,1.06,.014]);B.q(.02,.54,.05,'lack:#24574a',[s*1.0,1.06,.014]);B.q(.28,.02,.05,'lack:#24574a',[s*1.0,1.32,.014]);B.q(.44,.06,.10,'stein:#e3d8be',[s*1.0,.96,.04],null,{r:.01})}B.q(1.46,.18,.16,'stein:#e3d8be',[0,AH.h,.04],null,{r:.012});B.q(1.3,.06,.36,'stein:#a59c8c',[0,-.03,.12],null,{r:.012});
  // Nachbarn: breit und hoch, damit das Haus winzig wirkt
  W.haus(B,{pos:[-w/2-3.05,0,-.35],b:6,stock:3,eg:3.6,hs:3.2,art:'altbau',farbe:'#cbb48c',laden:0,detail:1});W.haus(B,{pos:[w/2+3.05,0,-.35],b:6,stock:3,eg:3.6,hs:3.2,art:'altbau',farbe:'#a9b3a0',laden:0,detail:1});
  W.laterne(B,{pos:[2.9,0,2.9],h:3.2,farbe:'#26302c'});
  // Hausflur hinter der Tür: warmer Schein der Wirtschaft
  B.fl(1.3,3,'dielen:#80583a',[0,.004,-1.5],[-PI/2,0,0]);B.q(1.7,.06,2.6,'holz:#5a3a22',[0,2.52,-1.42]);for(const z of [-.7,-1.5,-2.2])B.q(1.5,.12,.12,'holz:#3f2716',[0,2.42,z]);B.q(2.4,2.6,.05,'holz:#5d3a22',[0,0,-2.6]);B.q(1.0,.05,.3,'holz:#8a5a34',[.1,1.05,-2.1],null,{r:.01});B.q(1.0,1.05,.2,'holz:#4a2d1a',[.1,0,-2.15]);for(let i=0;i<7;i++)W.flasche(B,{pos:[-.40+i*.13,1.45,-2.5],h:.26,farbe:['#24442c','#6b2f1a','#1f3f5a'][i%3]});B.q(1.2,.04,.2,'holz:#8a5a34',[0,1.42,-2.5]);for(const s of [-1,1])B.q(.05,2.6,2.5,'holz:#6d4629',[s*.75,0,-1.4]);
  b.add(B.ende());b.punkt([0,2.0,-1.2],'#ffb868',7,3.4);
  const d=new T.Group();d.position.set(-.55,0,-.14);const E=new W.Bauer(b,612),q=1.1,g='lack:#24574a';E.q(q-.01,.98,.045,g,[q/2,.01,0],null,{r:.006});for(const x of [.06,q-.07])E.q(.12,AH.h-.02,.045,g,[x,.01,0],null,{r:.006});for(const y of [AH.h-.14,1.55])E.q(q-.01,y>2?.13:.05,.045,g,[q/2,y,0],null,{r:.006});E.q(q-.24,1.24,.006,'glas:#dfeaf0',[q/2,.98,0]);for(const s of [-1,1]){E.stab([q-.075,1.10,s*.02],[q-.075,1.10,s*.075],.010,'gold:#d0a24c');E.kug(.030,'gold:#d0a24c',[q-.075,1.10,s*.082])}d.add(E.ende());b.add(d);R.tuer=d;R.auf=a=>{d.rotation.y=a};R.auf(0);R.knauf=(s=1)=>d.localToWorld(V(q-.075,1.10,s*.082));
  R.schild=schildArm(b,b.s,{y:2.94,z:.72,breite:1.02});
  R.kiste=W.kiste(b,{b:.92,h:.62,t:.52,holz:'holz:#c79a62'});R.kiste.position.set(-1.05,0,.52);if(o.zeichen!==false)R.zK=aufGeo(R.kiste,'ali-clips',{breite:.50,versatz:[0,-.02],stil:'schablone',farbe:'#2c1a10'});
  R.leiter=W.leiter(b,{h:2.05,stoff:'holz:#b48a58'});return R}
