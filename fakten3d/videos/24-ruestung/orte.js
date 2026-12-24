// Orte um 1600: Plattnerei (Werkstatt des Harnischmachers) und Hof mit Fachwerk
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {brust,helm,blech,stahl} from './harnisch.js';
const PI=Math.PI;
const hammer=(B,p,r,s=1,k=0)=>B.in(p,r,s,()=>{B.stab([0,0,0],[0,.32,0],.012,'holz:#a87746');if(k%3===0){B.q(.035,.035,.12,'eisen:#5a5f66',[0,.31,0],null,{r:.004})}else if(k%3===1){B.q(.032,.032,.07,'eisen:#666b72',[0,.31,.0],null,{r:.004});B.zyl(.026,.03,'metall:#8a9097',[0,.326,.035],[PI/2,0,0],{seg:18})}else{B.stab([0,.326,-.09],[0,.326,.05],.013,'eisen:#5a5f66');B.kug(.021,'metall:#8a9097',[0,.326,.06])}});
export function plattnerei(b,{licht=true,feuer=true,wand=true,ziel=[0,1,0],weite=2.6,staub=true,sonne=[-4.2,3.6,2.4],staerke=4.2,glut=13}={}){
  const zh=-2.7,w=5.0,h=3.1,q={x:.2,y:1.05,w:1.5,h:1.25};
  const f=W.requisit((B,o)=>{W.raum(B,{b:w,zh,zv:4.2,h,wand:'putz:#b8a182',boden:'stein:#8d8272',decke:'altholz:#6a4d33',links:[q],sockel:null});
    B.in([-w/2,1.05,q.x+.75],[0,PI/2,0],1,()=>W.fenster(B,{w:1.5,h:1.25,fluegel:3,sprossen:4,rahmen:'altholz:#5a3f28',aussicht:'himmel',hell:1.25,griff:false,bankstoff:'altholz:#7a5a3a',kreuz:true}));
    for(const x of [-2.42,-.95,.75,2.42])B.q(.17,h,.13,'altholz:#5e432b',[x,0,zh+.05]);B.q(w,.18,.14,'altholz:#5e432b',[0,1.95,zh+.055]);B.q(w,.16,.14,'altholz:#5e432b',[0,h-.17,zh+.06]);for(const z of [-1.8,-.3,1.2,2.7])B.q(w,.22,.20,'altholz:#5a3f28',[0,h-.22,z]);
    B.stab([-.93,1.98,zh+.07],[-1.75,3.0,zh+.07],.07,'altholz:#5e432b',{seg:4});
    // Esse rechts hinten: gemauerter Block, Glut, Rauchfang
    B.in([1.72,0,zh+.62],null,1,()=>{B.q(1.25,.82,1.0,'ziegel:#a58d78',[0,0,0]);B.q(1.35,.08,1.1,'stein:#9a8f80',[0,.82,0],null,{r:.02});for(let i=0;i<46;i++){const a=zufall(i,3)*6.28,r=Math.sqrt(zufall(i,4))*.30;B.kug(.030+.026*zufall(i,5),i%4?'matt:#1d1816':'leucht:#ff6a1e',[Math.cos(a)*r,.915+.03*(1-r*2.4),Math.sin(a)*r*.8+.05],{ringe:4,seg:7})}
      B.form([[-.72,0],[.72,0],[.34,.95],[-.34,.95]],.62,'putz:#a08a70',[0,1.62,-.45]);B.q(1.5,.12,.78,'altholz:#5a3f28',[0,1.54,-.10]);for(const s of [-1,1])B.q(.12,.74,.12,'stein:#9a8f80',[s*.60,.88,.38]);B.q(1.3,1.0,.05,'ziegel:#6d5a4e',[0,.88,-.46]);
      // Zange im Feuer
      B.stab([.05,.95,.1],[.35,1.0,.62],.009,'eisen:#4a4e54');B.stab([.08,.95,.1],[.40,1.0,.60],.009,'eisen:#4a4e54')});
    // Amboss auf Eichenklotz
    B.in([-1.62,0,-1.35],.5,1,()=>{B.zyl(.24,.52,'rinde:#8a6a4a',null,null,{seg:26});B.zyl(.235,.01,'holz:#c39a66',[0,.52,0]);B.q(.26,.06,.20,'eisen:#4a4f56',[0,.53,0],null,{r:.012});B.q(.16,.12,.13,'eisen:#4a4f56',[0,.58,0],null,{r:.02});B.q(.46,.10,.14,'metall:#7b828b',[-.02,.70,0],null,{r:.008});B.dreh([[.052,0],[.045,.08],[.026,.17],[.004,.24]],'metall:#7b828b',[.20,.745,0],[0,0,-PI/2],{glatt:2});hammer(B,[-.06,.82,.05],[PI/2,.3,.9],.9,1)});
    // Werkbank links an der Rückwand
    B.in([-.55,0,zh+.42],null,1,()=>{B.kontakt(1.9,.9);B.q(1.75,.08,.66,'altholz:#9a7448',[0,.80,0],null,{r:.01});for(const x of [-.78,.78])for(const z of [-.24,.24])B.q(.10,.80,.10,'altholz:#7d5c3a',[x,0,z]);B.q(1.6,.05,.5,'altholz:#7d5c3a',[0,.24,0]);hammer(B,[-.30,.895,.16],[PI/2,0,1.2],.9,0);hammer(B,[.05,.895,.2],[PI/2,0,-1.0],.8,2);W.kiste(B,{pos:[.45,.265,0],b:.4,h:.26,t:.32});W.eimer(B,{pos:[-.45,.265,.03],stoff:'holz:#8a6a44',s:.8});W.kerze(B,{pos:[.72,.88,-.12],h:.13});for(let i=0;i<9;i++)B.stab([.25+i*.03,.885,-.14],[.27+i*.032,.885,.05+.02*(i%3)],.004,'eisen:#5b6067')});
    // Hammerleiste
    B.q(1.5,.05,.05,'altholz:#7d5c3a',[-.1,1.56,zh+.05]);for(let i=0;i<9;i++)hammer(B,[-.72+i*.155,1.21+.02*(i%2),zh+.09],[0,PI/2,(zufall(i)-.5)*.08],.95+.2*zufall(i,2),i);
    // Regal mit Helmen (Bretter), Fass, Eimer, Spieße
    for(const y of [2.18])B.q(1.55,.04,.30,'altholz:#7d5c3a',[-.1,y,zh+.20]);
    W.fass(B,{pos:[-2.1,0,-2.2],s:.95,farbe:'#7a5a3a'});W.eimer(B,{pos:[1.0,0,-1.75],stoff:'holz:#8a6a44'});W.kiste(B,{pos:[2.1,0,-.55],b:.6,h:.42,t:.45});for(let i=0;i<4;i++)B.in([2.32,0,.35+i*.11],[0,0,.07],1,()=>{B.stab([0,0,0],[0,2.35,0],.013,'holz:#a87c4c');B.dreh([[.014,0],[.022,.05],[.0,.24]],'metall:#9aa1a9',[0,2.35,0],null,{seg:8})});
    for(let i=0;i<60;i++)B.q(.02+.03*zufall(i,6),.002,.015+.02*zufall(i,7),'metall:#6c727a',[-1.4+2.6*zufall(i,8),.002,-2.0+2.4*zufall(i,9)],[0,zufall(i,2)*3,0],{r:.0005});
    return{}},{});f(b,{});
  // echte Stücke an der Wand
  const S=stahl({color:'#aab0b9'});if(wand){for(const [x,y,s,r] of [[-.62,2.20,.95,.3],[-.1,2.20,.95,-.2],[.42,2.20,.95,.15]]){const g=helm(b,{ma:S});g.position.set(x,y+.115,zh+.20);g.rotation.y=r;g.scale.setScalar(s);b.add(g)}
    for(const [x,y,z,ry] of [[-1.72,1.30,zh+.0,0]]){const g=brust(b,{ma:S,fein:.5});const k=new T.Group();k.add(g);g.position.y=-1.23;k.position.set(x,y+.25,z);k.rotation.y=ry;b.add(k)}}
  if(licht){b.umgebung('werkstatt',{staerke:.52});b.licht({sonne,farbe:'#ffe2b8',staerke,umgebung:.46,weite,ziel,weich:4,kante:.5,kantenfarbe:'#ffb070'});b.punkt([1.55,1.35,-1.7],'#ff7a2c',glut,5.5);b.punkt([.17,1.15,-2.2],'#ffb968',1.2,2.5)}
  if(feuer)b.feuer([1.72,.93,-2.04],{groesse:.26,rauch:false,n:34});
  b.strahl([-2.6,2.3,.2],[.6,.1,-.7],{r1:.55,r2:.95,farbe:'#ffe0ae',staerke:.20});if(staub)b.staub({mitte:[-.4,1.4,0],groesse:[3.4,2.4,3.4],n:150});return{zh}}
// Fachwerkhof im Freien
export function hof(b,{zeit='mild',sonne=[4.4,5.2,4.2],ziel=[0,1,0],weite=3.6,staerke=3.8}={}){W.himmelswelt(b,{art:zeit,licht:false,nebel:.006});b.licht({sonne,ziel,weite,staerke,farbe:'#ffeccb',umgebung:.72,weich:4,kante:.4});b.umgebung('stadt',{staerke:.62});
  W.requisit((B)=>{B.boden(44,44,'pflaster:#a39a8c');
    const haus=(x,z,w,h,ry,f,k)=>B.in([x,0,z],ry,1,()=>{B.q(w,h,.4,'putz:'+f,[0,0,-.2]);B.q(w,.75,.46,'stein:#a3978a',[0,0,-.2]);const m='altholz:#53392a';for(let i=0;i<=5;i++)B.q(.17,h-.75,.06,m,[-w/2+.085+i*(w-.17)/5,.75,.02]);for(const y of [.75,2.45,2.75,h-.17])B.q(w,.17,.07,m,[0,y,.02]);
      for(let i=0;i<3;i++)for(const y of [1.15,3.15]){const X=-w/2+w*(i+.5+(i-1)*.0)/3;if(y<2&&i===1&&k){B.q(1.1,2.1,.10,'altholz:#6e4a2e',[X,0,.04]);for(let j=0;j<3;j++)B.q(1.0,.06,.03,'eisen:#33363a',[X,.35+j*.65,.10]);continue}B.q(.82,1.0,.05,'holz:#6e4a2e',[X,y,.03]);B.q(.68,.86,.06,'scheibenglas:#5f7480',[X,y+.07,.03]);B.q(.04,.86,.07,'holz:#6e4a2e',[X,y+.07,.035]);for(const s of [-1,1])B.q(.36,1.0,.04,'holz:#7c3327',[X+s*.62,y,.04],[0,-s*.25,0])}
      B.in([0,h,0],null,1,()=>B.form([[-w/2-.3,0],[w/2+.3,0],[w/2-.5,2.2],[-w/2+.5,2.2]],.2,'dach:#7d5445',[0,0,-.3]))});
    haus(-2.6,-5.6,6.2,5.0,.10,'#e3d3b4',1);haus(3.9,-5.9,6.0,5.4,-.16,'#d9b98e',0);haus(-7.8,-2.5,6,4.8,1.1,'#d8c8b0',0);haus(8.4,-2.7,6,5,-1.15,'#e6d8bd',1);
    W.fass(B,{pos:[-2.9,0,-4.6]});W.fass(B,{pos:[-2.25,0,-4.8],s:.9});W.kiste(B,{pos:[2.0,0,-4.9],b:.8,h:.55,t:.6});for(let i=0;i<3;i++)B.polster(.95,.42,.55,'stoff:#c9a552',[2.9+.1*i,(i%2)*.42,-4.7+.12*i],[0,.2*i,0],{r:.08});W.eimer(B,{pos:[1.35,0,-4.3],stoff:'holz:#8a6a44'});W.handkarren?.(B,{pos:[-1.0,0,-4.5],rot:.5})},{})(b,{});}
