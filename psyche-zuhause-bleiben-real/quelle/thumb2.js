import {registriereGestik as G} from 'gestik';
import {sh,cam,spiel} from './lib.js';import {T as T3} from './lib.js';
G('psst2',{dauer:2.4},(g,t)=>{const e=1;g.koerper({beugen:.09,neigen:.02}).kopf(.02,-.08,.07).hand('h',{p:g.G('mund','h',.014,[0,window.DY??.03,.006]),an:'zei',f:[-.12,.99,.06],n:[-.75,.1,-.5],e:[.6,-1,.15],je:{zei:.02,mit:.92,rin:.98,kle:1,dau:.8},w:e})},'leise');
// Zeit 420+i: Kandidaten für Gesicht und Geste, 440+i dieselben als Maske
const KAND=[[['schadenfroh',.8],['psst2']],[['verschmitzt',1.1],['psst2']],[['grinsen',.8],['psst2']]];
window.KAND=KAND;
const mach=maske=>(l,b,S,d)=>{const i=Math.floor(l+1e-6),K=KAND[i]||KAND[0];S.tisch.visible=false;S.fw.sicht(false);S.lampe(.75);S.licht.intensity=0;
 spiel(S.h,9,1.5,{x:.62,z:-1.55,ry:-.10,mimik:K[0],ges:K[1].length?K[1].map(n=>[n,{hoch:.1}]):undefined,pose:{kopf:[.03,0,.06]},blick:[.40,1.60,.2],blickK:1});cam(b,[.46,1.56,-.62],[.60,1.545,-1.6],33,{t:0,wackeln:0});
 if(maske){b.s.background=new T3.Color('#00ff00');b.s.fog=null;b.s.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;let p=o;while(p&&p!==S.h)p=p.parent;if(!p)o.layers.disableAll()})}};
sh(420,432,'abend','thumb2',mach(false));sh(440,452,'abend','thumb2m',mach(true));
