// Die eine Wohnung des Films. Schlafzimmer z -2.2..1.9, Flur quer davor z 2.03..3.45, Küche z ab 3.58, Bad als eigener Raum bei x 7
import {T,V,kf,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import * as W from 'welt';
export const PI=Math.PI;
export const H=2.5,BETT={x:0,w:1.72,l:2.06,zk:-2.14,zf:-.08,y:.50},TUER={x:-.38,w:.88,h:2.05,z:1.9,z2:2.03},KTUER={x:1.15,w:1.05,h:2.3,z:3.58};
export const MELDER=[-.22,H,-.04],MELDER2=[.50,H,2.78],LEITERPLATZ=[1.0,0,2.16],KUEHL=[2.39,0,4.40],NACHT=[-1.13,.50,-1.94];
const WEISS='seide:#e9e2d2',MESS='gold:#b9914c',NUSS='holz:#7a4b2a',EICHE='holz:#a8753f';
const dreckTex=()=>malTex('r49-dreck',256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<90;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=6+zufall(i,3)*34,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(40,28,16,${.05+.07*zufall(i,4)})`);q.addColorStop(1,'rgba(40,28,16,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<40;i++){g.strokeStyle=`rgba(30,22,14,${.10+.14*zufall(i,5)})`;g.lineWidth=.6+zufall(i,6);const x=zufall(i,7)*w,y=zufall(i,8)*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(zufall(i,9)-.5)*50,y+(zufall(i,10)-.5)*18);g.stroke()}});
export const gebrauch=(B,w,h,pos,rot,st=1)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:dreckTex(),transparent:true,opacity:st,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.material.userData.tiefe=false;m.renderOrder=1;B.setze(m,pos,rot)};
const zarge=(B,w,h)=>{for(const s of [-1,1])B.q(.085,h+.08,.028,WEISS,[s*(w/2+.045),0,.013],null,{r:.008});B.q(w+.175,.085,.028,WEISS,[0,h,.013],null,{r:.008})};
const blatt=(Q,w,h,m,t=.042)=>{Q.q(w,h,t,m,[w/2,.008,0],null,{r:.004});for(const s of [1,-1]){for(const [y,q] of [[.15,.62],[.92,.96]]){Q.q(w-.24,q,.008,m,[w/2,y,s*t/2],null,{r:.003,ton:()=>.82});for(const e of [-1,1]){Q.q(.02,q,.018,m,[w/2+e*(w-.24)/2,y,s*t/2],null,{r:.007});Q.q(w-.24,.02,.018,m,[w/2,y+(e>0?q-.01:-.01),s*t/2],null,{r:.007})}}
  Q.q(.036,.19,.007,MESS,[w-.07,.95,s*(t/2+.003)],null,{r:.003});Q.stab([w-.07,1.07,s*.02],[w-.07,1.07,s*.058],.008,MESS);Q.rohr([[w-.07,1.07,s*.056],[w-.12,1.072,s*.06],[w-.19,1.066,s*.056]],.0085,MESS,{seg:12,rund:12})}};
// ---------- Schlafzimmer
const schlaf=W.ort((B,o,b)=>{const WA='wand:'+(o.wand||'#7f9a97'),AK='wand:'+(o.akzent||'#5d7f80'),z0=-2.2,z1=TUER.z,l=z1-z0,zm=(z0+z1)/2;
  W.wand(B,4,H,AK,[],{pos:[0,0,z0],dicke:0});W.wand(B,l,H,WA,[],{pos:[-2,0,zm],rot:[0,PI/2,0],dicke:0});
  W.wand(B,4,H,WA,[{x:-TUER.x,y:0,w:TUER.w,h:TUER.h}],{pos:[0,0,z1],rot:[0,PI,0],dicke:.13,laibung:WEISS});
  const f={x:-.55-zm,y:.72,w:1.24,h:1.5};W.wand(B,l,H,WA,[f],{pos:[2,0,zm],rot:[0,-PI/2,0],dicke:.2,laibung:WEISS});
  const sk=(a,p,r,q)=>W.sockel(B,a,WEISS,q||[],{pos:p,rot:r,h:.10});sk(4,[0,0,z0],0);sk(l,[-2,0,zm],[0,PI/2,0]);sk(l,[2,0,zm],[0,-PI/2,0]);sk(4,[0,0,z1],[0,PI,0],[{x:-TUER.x,y:0,w:TUER.w+.18,h:2}]);
  // Wandleiste hinter dem Bett
  B.in([0,0,z0],null,1,()=>{B.q(4,1.12,.010,'seide:#d9cdb2',[0,0,.004],null,{r:0});for(let i=0;i<17;i++)B.q(.012,1.02,.010,'seide:#c9bc9e',[-1.96+i*.245,.10,.012],null,{r:.003});B.q(4,.035,.035,'seide:#e4d9c0',[0,1.12,.016],null,{r:.012})});
  B.boden(4.05,l+.1,'dielen:#a4703f',[0,0,zm],{nx:10,ny:10,streu:0,ton:(x,y)=>1-.35*Math.exp(-(2-Math.abs(x))/.18)});B.boden(TUER.w+.02,.16,'holz:#6b4326',[TUER.x,.004,1.965]);
  B.in([TUER.x,0,z1],[0,PI,0],1,()=>zarge(B,TUER.w,TUER.h));
  // Fenster mit Vorhängen
  B.in([2,0,zm],[0,-PI/2,0],1,()=>{B.in([f.x,f.y,0],null,1,()=>{W.fenster(B,{w:f.w,h:f.h,sprossen:2,kreuz:true,rahmen:WEISS,aussicht:null,bankstoff:'marmor:#e8e0d0'});W.topfpflanze(B,{art:'farn',pos:[.34,0,.03],s:.45,topf:'porzellan:#c9683f'})});
    B.stab([f.x-.95,2.32,.09],[f.x+.95,2.32,.09],.012,MESS);for(const s of [-1,1]){B.kug(.024,MESS,[f.x+s*.96,2.32,.09],{seg:14});W.vorhang(B,{pos:[f.x+s*.74,.04,.09],b:.42,h:2.26,stoff:'stoff:'+(o.vorhang||'#d9a15a'),saat:s+4,stange:false,tiefe:.05})}
    if(o.licht!=='x')W.heizkoerper(B,{pos:[f.x,0,.02],w:1.0,h:.46})});
  // Bettgestell mit gepolstertem Kopfteil
  const {x,w,l:L,zk,zf,y}=BETT,zb=(zk+zf)/2;B.kontakt(w*1.12,L*1.08,[x,0,zb]);for(const s of [-1,1])for(const z of [zk+.06,zf-.02])B.q(.07,.24,.07,NUSS,[x+s*(w/2-.05),0,z]);for(const s of [-1,1])B.q(.035,.18,L,NUSS,[x+s*(w/2+.005),.16,zb],null,{r:.01});B.q(w+.04,.18,.035,NUSS,[x,.16,zf+.01],null,{r:.01});
  B.polster(w-.02,.24,L-.04,'stoff:#e9e2d4',[x,y-.25,zb],null,{r:.055,bauch:.02,n:9});for(let i=0;i<8;i++)B.in([x-w/2+.108+i*.215,.40,zk-.005],null,1,()=>B.polster(.213,.68,.075,'stoff:#7f3f30',null,null,{r:.03,bauch:.25,n:7}));B.q(w+.06,.05,.05,NUSS,[x,1.06,zk-.015],null,{r:.015});
  // Nachttische, Lampen, Kleinkram
  for(const s of [-1,1]){const X=s*1.14;W.nachttisch(B,{pos:[X,0,-1.95],holz:NUSS})}
  W.buch(B,{pos:[1.05,.5,-1.80],rot:.4,farbe:'#8c2f2a',b:.12,h:.18});W.glas(B,{pos:[1.24,.5,-1.80]});B.zyl(.024,.05,'porzellan:#dfe8ea',[1.02,.522,-1.95],null,{seg:18});
  // Bilder
  W.bilderrahmen(B,{pos:[-.52,1.40,z0+.012],b:.44,h:.58,motiv:2,rahmen:EICHE});W.bilderrahmen(B,{pos:[.02,1.52,z0+.012],b:.34,h:.42,motiv:1,rahmen:MESS});W.bilderrahmen(B,{pos:[.50,1.40,z0+.012],b:.38,h:.50,motiv:4,rahmen:EICHE});
  // Teppich, Schrank, Stuhl mit Wäsche, Kommode, Pflanze
  W.teppich(B,{pos:[-.15,.001,.72],b:2.5,l:1.5,farbe:'#8f3f34',farbe2:'#e2c99a',farbe3:'#2f4d5a'});W.schrank(B,{pos:[-1.68,0,.05],rot:PI/2,b:1.25,h:2.05,tueren:2,holz:EICHE});W.kommode(B,{pos:[1.05,0,1.65],rot:PI,b:1.1,h:.80,t:.42,holz:EICHE});
  W.bilderrahmen(B,{pos:[1.06,1.32,z1-.012],rot:[0,PI,0],b:.62,h:.46,motiv:3,rahmen:NUSS});W.topfpflanze(B,{art:'monstera',pos:[1.66,0,.98],s:1.0});W.buecher(B,{pos:[1.36,.80,1.68],w:.22,h:.2,t:.14});W.topfpflanze(B,{art:'strauch',pos:[.72,.80,1.68],s:.42,topf:'porzellan:#4f8f8a'});B.dreh([[.03,0],[.05,.02],[.045,.09],[.03,.13],[.034,.15]],'porzellan:#d8a24a',[1.02,.80,1.64],null,{seg:22,glatt:3});
  B.in([-1.62,0,1.32],[0,2.3,0],1,()=>{W.stuhl(B,{holz:EICHE,polster:'stoff:#d9cdb8'});B.polster(.34,.05,.30,'stoff:#6f8fae',[.02,.49,.02],[0,.2,.04],{r:.02});B.polster(.30,.05,.26,'stoff:#c9b28a',[.0,.53,.0],[.03,-.3,-.05],{r:.02});B.polster(.36,.42,.035,'stoff:#4b5d4a',[.02,.34,-.235],[-.10,0,.04],{r:.016})});
  // Hausschuhe der Frau
  B.in([1.02,0,-.95],[0,.4,0],1,()=>{for(const s of [-1,1])B.in([s*.07,.002,s*.03],[0,s*.15,0],1,()=>{B.polster(.095,.03,.25,'pluesch:#8f7fb0',null,null,{r:.013,n:6});B.polster(.1,.055,.13,'pluesch:#8f7fb0',[0,.01,.055],null,{r:.03,n:6})})});
  gebrauch(B,1.0,.5,[-1.4,.45,z0+.016]);gebrauch(B,1.3,.8,[-1.985,.9,1.2],[0,PI/2,0]);gebrauch(B,.7,.6,[.45,1.05,z1-.004],[0,PI,0]);
  const F=new W.Bauer(b,7);F.schatten=false;if(o.zimmerdecke!==false)F.fl(4,l,'wand:#e4ddcb',[0,H,zm],[PI/2,0,0]);B.objekte.push(F.ende());for(const [p,r,q] of [[[0,H-.04,z0+.03],0,4],[[0,H-.04,z1-.03],PI,4],[[-1.97,H-.04,zm],PI/2,l],[[1.97,H-.04,zm],-PI/2,l]])B.in(p,[0,r,0],1,()=>B.q(q,.045,.05,'seide:#e6dfcd',null,null,{r:.02}));
  // Türblatt steht offen an der Wand (Band links gesehen vom Zimmer)
  B.teil('tuer',[TUER.x-TUER.w/2+.01,0,z1-.02],0,Q=>blatt(Q,TUER.w-.02,TUER.h-.02,'seide:#ddd3bd'));return{plaetze:{}}},{});
// ---------- Flur
const flur=W.ort((B,o,b)=>{const WA='wand:'+(o.wand||'#c9b184'),z1=TUER.z2,z2=3.45,x0=-2.8,x1=3.2,l=x1-x0,xm=(x0+x1)/2,zm=(z1+z2)/2,w=z2-z1,SO='seide:#5d6f58';
  W.wand(B,l,H,WA,[{x:TUER.x-xm,y:0,w:TUER.w,h:TUER.h}],{pos:[xm,0,z1],dicke:.0});W.wand(B,l,H,WA,[{x:-(KTUER.x-xm),y:0,w:KTUER.w,h:KTUER.h}],{pos:[xm,0,z2],rot:[0,PI,0],dicke:.13,laibung:WEISS});
  const f={x:0,y:.92,w:.86,h:1.26};W.wand(B,w,H,WA,[f],{pos:[x0,0,zm],rot:[0,PI/2,0],dicke:.2,laibung:WEISS});W.wand(B,w,H,WA,[],{pos:[x1,0,zm],rot:[0,-PI/2,0],dicke:0});
  // Holzsockel halbhoch
  const so=(a,p,r,q=[])=>B.in(p,r,1,()=>{let x=-a/2;const s=(u,v)=>{if(v-u<.03)return;B.q(v-u,.98,.008,SO,[(u+v)/2,0,.004],null,{r:0});B.q(v-u,.03,.03,'seide:#6f8268',[(u+v)/2,.98,.012],null,{r:.010});B.q(v-u,.11,.02,'seide:#6f8268',[(u+v)/2,0,.010],null,{r:.006});const n=Math.max(1,Math.round((v-u)/.42));for(let i=0;i<n;i++){const c=u+(i+.5)*(v-u)/n,W0=(v-u)/n-.10;B.q(W0,.66,.010,'seide:#66795f',[c,.21,.008],null,{r:.004});B.q(W0-.06,.60,.012,SO,[c,.24,.010],null,{r:.005})}};for(const g of q){s(x,g.x-g.w/2-.09);x=g.x+g.w/2+.09}s(x,a/2)});
  so(l,[xm,0,z1],0,[{x:TUER.x-xm,w:TUER.w}]);so(l,[xm,0,z2],[0,PI,0],[{x:-(KTUER.x-xm),w:KTUER.w}]);so(w,[x0,0,zm],[0,PI/2,0]);
  B.in([TUER.x,0,z1],0,1,()=>zarge(B,TUER.w,TUER.h));B.in([KTUER.x,0,z2],[0,PI,0],1,()=>zarge(B,KTUER.w,KTUER.h));
  B.boden(l,w+.02,'parkett:#a06a3c',[xm,-.001,zm],{nx:16,ny:6,streu:0,ton:(x,y)=>1-.3*Math.exp(-(w/2-Math.abs(y))/.12)});B.boden(KTUER.w+.02,.16,'holz:#6b4326',[KTUER.x,.003,3.515]);
  B.in([x0,0,zm],[0,PI/2,0],1,()=>{B.in([f.x,f.y,0],null,1,()=>{W.fenster(B,{w:f.w,h:f.h,sprossen:1,fluegel:1,rahmen:WEISS,aussicht:null,bankstoff:'marmor:#e8e0d0'});W.topfpflanze(B,{art:'strauch',pos:[-.24,0,.03],s:.42,topf:'porzellan:#4f8f8a'})});for(const s of [-1,1])W.vorhang(B,{pos:[f.x+s*.52,.72,.08],b:.26,h:1.62,stoff:'stoff:#e8ddc4',saat:s+2,stange:false,tiefe:.035});B.stab([-.66,2.36,.08],[.66,2.36,.08],.010,MESS)});
  // Ende: Wohnungstür, Garderobe
  B.in([x1,0,zm],[0,-PI/2,0],1,()=>{zarge(B,.92,2.05);B.in([-.46,0,-.004],null,1,()=>blatt(B,.92,2.05,'holz:#6b3a28'))});
  B.in([2.35,0,z1],0,1,()=>{B.q(.9,.09,.022,NUSS,[0,1.66,.012],null,{r:.006});for(let i=0;i<5;i++){const x=-.36+i*.18;B.rohr([[x,1.70,.02],[x,1.69,.06],[x,1.72,.075]],.006,MESS,{seg:10})}
    const mantel=(x,c,L,s)=>{B.in([x,1.68-L,.10],[0,s*.18,0],[1,1,.42],()=>{B.dreh([[0,L],[.03,L],[.05,L-.03],[.13,L-.09],[.165,L-.20],[.150,L*.55],[.165,L*.25],[.185,.0],[.17,.004],[0,.02]],'stoff:'+c,null,null,{seg:26,glatt:3,kante:-1,ton:(a,y,d)=>.78+.22*Math.sin(Math.atan2(d,a)*7+y*5)});for(const e of [-1,1])B.rohr([[e*.12,L-.10,0],[e*.185,L-.28,.03],[e*.19,L-.52,.05],[e*.18,L-.66,.04]],u=>.050-.012*u,'stoff:'+c,{seg:14,rund:12})})};mantel(-.20,'#7a3f3a',.90,1);mantel(.18,'#3f5b6b',.82,-1)});
  B.in([2.35,0,z1+.17],0,1,()=>{B.q(.9,.035,.30,NUSS,[0,.40,0],null,{r:.008});for(const x of [-.42,.42])B.q(.03,.40,.28,NUSS,[x,0,0],null,{r:.005});B.q(.84,.02,.27,NUSS,[0,.15,0]);for(const [x,c,y] of [[-.28,'#7a3f2c',.17],[.02,'#2f4a5c',.17],[.28,'#d9b24a',.17],[-.15,'#55504a',.0],[.17,'#8a8f7a',.0]])for(const e of [-.05,.05])B.polster(.075,.075,.24,'leder:'+c,[x+e,y,0],[0,e,0],{r:.03})});
  // Wand gegenüber: Bilder, schmale Konsole, Spiegel
  B.in([-.75,0,z2],[0,PI,0],1,()=>{W.bilderrahmen(B,{pos:[.62,1.32,.012],b:.36,h:.46,motiv:2,rahmen:NUSS});W.bilderrahmen(B,{pos:[.18,1.40,.012],b:.30,h:.38,motiv:4,rahmen:MESS});W.bilderrahmen(B,{pos:[-1.0,1.36,.012],b:.40,h:.50,motiv:1,rahmen:NUSS})});
  B.in([-2.0,0,z1],0,1,()=>{W.bilderrahmen(B,{pos:[.1,1.35,.012],b:.42,h:.54,motiv:0,rahmen:EICHE});W.bilderrahmen(B,{pos:[.62,1.42,.012],b:.30,h:.38,motiv:3,rahmen:MESS})});
  W.topfpflanze(B,{art:'monstera',pos:[-2.45,0,3.12],s:.95});
  W.teppich(B,{pos:[-1.55,.001,zm+.02],rot:PI/2,b:.70,l:1.7,farbe:'#3f5b6b',farbe2:'#e3cfa2',farbe3:'#a34a3a'});
  gebrauch(B,1.4,.8,[-1.4,1.4,z1+.006]);gebrauch(B,1.2,.9,[.25,1.3,z2-.006],[0,PI,0]);
  const F=new W.Bauer(b,7);F.schatten=false;F.fl(l,w,'wand:#e6dcc4',[xm,H,zm],[PI/2,0,0]);B.objekte.push(F.ende());return{plaetze:{}}},{});
// ---------- Küche
const kueche=W.ort((B,o,b)=>{const WA='wand:#b98f5e',z0=KTUER.z,x0=.2,x1=2.72,w=x1-x0,xm=(x0+x1)/2,z1=6.6,zm=(z0+z1)/2,FR='seide:#6f9088',PL='holz:#b07a45';
  W.wand(B,w,H,WA,[{x:KTUER.x-xm,y:0,w:KTUER.w,h:KTUER.h}],{pos:[xm,0,z0],dicke:0});W.wand(B,z1-z0,H,WA,[{x:0,y:1.0,w:1.2,h:1.2}],{pos:[x0,0,zm],rot:[0,PI/2,0],dicke:.2,laibung:WEISS});W.wand(B,z1-z0,H,WA,[],{pos:[x1,0,zm],rot:[0,-PI/2,0],dicke:0});
  B.in([KTUER.x,0,z0],0,1,()=>zarge(B,KTUER.w,KTUER.h));B.boden(w,z1-z0,'zement:#d9c9a8',[xm,0,zm],{nx:8,ny:8,streu:0});W.sockel(B,.75,WEISS,[],{pos:[2.30,0,z0]});
  B.in([x1-.31,0,5.62],[0,-PI/2,0],1,()=>{B.q(1.70,.09,.52,'matt:#2a2622',[0,0,-.02]);B.q(1.70,.77,.58,FR,[0,.09,0],null,{r:.004});for(let i=0;i<3;i++){const x=-.56+i*.56;B.q(.53,.73,.02,FR,[x,.11,.295],null,{r:.006});B.q(.41,.55,.012,'seide:#789a91',[x,.20,.303],null,{r:.006});B.q(.12,.012,.014,MESS,[x,.76,.325],null,{r:.005})}B.q(1.72,.04,.63,PL,[0,.86,.01],null,{r:.008});
    B.q(1.70,.55,.012,'metro:#d9d2bd',[0,.90,-.295],null,{r:.002});B.q(1.70,.62,.32,FR,[0,1.46,-.13],null,{r:.004});for(let i=0;i<3;i++){B.q(.53,.58,.02,FR,[-.56+i*.56,1.48,.035],null,{r:.006});B.q(.41,.44,.012,'seide:#789a91',[-.56+i*.56,1.55,.043],null,{r:.006});B.q(.10,.012,.014,MESS,[-.56+i*.56,1.51,.06],null,{r:.005})}B.q(1.5,.014,.05,'leucht:#ffd694',[0,1.445,.0]);
    W.topfpflanze(B,{art:'strauch',pos:[-.66,.90,-.12],s:.36,topf:'porzellan:#c9683f'});B.dreh([[.055,0],[.075,.03],[.08,.09],[.06,.15],[.035,.17],[.0,.18]],'email:#a33a2c',[-.30,.90,-.02],null,{seg:28,glatt:3});B.rohr([[-.23,.99,-.02],[-.19,1.02,-.02],[-.17,1.06,-.02]],.012,'email:#a33a2c',{seg:10});B.rohr([[-.36,1.06,-.02],[-.30,1.13,-.02],[-.24,1.06,-.02]],.007,NUSS,{seg:14});W.tasse(B,{pos:[.05,.90,.08],farbe:'#d9b24a'})});
  // Wand zum Flur: Kalender; Uhr über dem Kühlschrank
  B.tafel(.30,.40,'r49-kalender',(g,w,h)=>{g.fillStyle='#f3ead4';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,0,0,h*.55);l.addColorStop(0,'#e8a24a');l.addColorStop(1,'#a8513a');g.fillStyle=l;g.fillRect(w*.06,h*.05,w*.88,h*.48);g.fillStyle='#39525a';g.beginPath();g.moveTo(w*.06,h*.53);g.lineTo(w*.34,h*.22);g.lineTo(w*.55,h*.44);g.lineTo(w*.72,h*.30);g.lineTo(w*.94,h*.53);g.fill();for(let i=0;i<31;i++){g.fillStyle=i%7===6?'#b8432f':'#4a443a';g.fillRect(w*(.10+(i%7)*.12),h*(.60+Math.floor(i/7)*.075),w*.05,h*.03)}},[.40,1.50,z0+.012],null,{px:256,rau:.8});W.bilderrahmen(B,{pos:[1.98,1.52,z0+.012],b:.30,h:.40,motiv:1,rahmen:EICHE});gebrauch(B,.8,.8,[2.1,.9,z0+.008]);
  const F=new W.Bauer(b,7);F.schatten=false;F.fl(w,z1-z0,'wand:#e2d3b4',[xm,H,zm],[PI/2,0,0]);B.objekte.push(F.ende());return{plaetze:{}}},{});
// Kühlschrank: runde Kanten, Chromgriff, Zettel. Türfläche bei z=+.33 (lokal)
export const kuehlschrank=W.requisit((B,o)=>{const F='email:#dfe6d2';B.kontakt(.78,.80);B.q(.58,.06,.54,'matt:#1f1f20',[0,0,0]);B.q(.62,1.62,.58,F,[0,.06,-.02],null,{r:.05});B.q(.60,.40,.055,F,[0,1.27,.302],null,{r:.026});B.q(.60,1.16,.055,F,[0,.09,.302],null,{r:.026});B.q(.61,.012,.30,'gummi:#6f7468',[0,1.255,.14]);
  for(const [y,h] of [[.86,.30],[1.32,.18]]){B.rohr([[-.245,y,.325],[-.245,y+.012,.365],[-.245,y+h-.012,.365],[-.245,y+h,.325]],.011,'chrom:#d5d8dc',{seg:20,rund:12})}B.q(.13,.022,.006,'chrom:#d5d8dc',[.16,1.60,.331],null,{r:.004});
  const zet=(k,x,y,w,h,r,mal,m)=>{B.tafel(w,h,'r49-zet'+k,mal,[x,y,.3318],[0,0,r],{px:200,rau:.9});B.dreh([[0,0],[.012,0],[.013,.004],[.010,.008],[0,.009]],'lack:'+m,[x,y+h*.40,.332],[PI/2,0,0],{seg:18})};
  zet(1,.10,.98,.13,.17,.06,(g,w,h)=>{g.fillStyle='#fbf3d9';g.fillRect(0,0,w,h);g.strokeStyle='#5a6a70';g.lineWidth=5;for(let i=0;i<7;i++){g.beginPath();g.moveTo(w*.12,h*(.24+i*.1));g.lineTo(w*(.45+.4*zufall(i,3)),h*(.24+i*.1));g.stroke()}},'#c8502f');
  zet(2,-.06,.70,.16,.12,-.08,(g,w,h)=>{g.fillStyle='#f6f3ea';g.fillRect(0,0,w,h);g.fillStyle='#e8b23a';g.beginPath();g.arc(w*.8,h*.25,w*.10,0,7);g.fill();g.fillStyle='#5f9a5a';g.fillRect(0,h*.72,w,h*.28);g.fillStyle='#c8502f';g.fillRect(w*.22,h*.42,w*.28,h*.34);g.fillStyle='#7a3f2c';g.beginPath();g.moveTo(w*.17,h*.42);g.lineTo(w*.36,h*.18);g.lineTo(w*.55,h*.42);g.fill()},'#2f7f86');
  zet(3,.13,1.44,.10,.10,.1,(g,w,h)=>{g.fillStyle='#f2c84a';g.fillRect(0,0,w,h);g.strokeStyle='#6a5320';g.lineWidth=7;g.beginPath();g.moveTo(w*.2,h*.55);g.lineTo(w*.42,h*.75);g.lineTo(w*.8,h*.3);g.stroke()},'#8f7fb0');gebrauch(B,.5,.9,[0,.7,.3312],null,.6)},{});
// ---------- Bad: Wanne quer hinten, Fliesen, Vorhangstange. Ursprung verschoben (o.pos)
const bad=W.ort((B,o,b)=>{B.in([7,0,0],null,1,()=>{const FL='metro:#7fa9a4';W.wand(B,2.8,H,FL,[],{pos:[0,0,-1.2],dicke:0,ao:.2});W.wand(B,3.2,H,FL,[],{pos:[-1.4,0,.4],rot:[0,PI/2,0],dicke:0,ao:.2});W.wand(B,3.2,H,FL,[{x:-.1,y:1.25,w:.6,h:.8}],{pos:[1.4,0,.4],rot:[0,-PI/2,0],dicke:.2,laibung:WEISS,ao:.2});B.boden(2.8,3.2,'fliesen:#d6cdb8',[0,0,.4]);
  B.q(2.8,.03,.03,'porzellan:#e8d9b0',[0,1.55,-1.19],null,{r:.01});
  // Wanne entlang der Rückwand
  B.in([0,0,-.80],null,1,()=>{const P=[],n=48,e=2/5;const ring=(a,c,y)=>Array.from({length:n},(_,i)=>{const t=i/n*PI*2,C=Math.cos(t),S=Math.sin(t);return[Math.sign(C)*Math.abs(C)**e*a,y,Math.sign(S)*Math.abs(S)**e*c]});const R=[ring(1.32,.36,.0),ring(1.34,.37,.50),ring(1.38,.39,.545),ring(1.37,.385,.57),ring(1.31,.33,.57),ring(1.28,.30,.54),ring(1.18,.24,.16),ring(1.0,.16,.13)];const p=[],q=[],I=[];R.forEach(r=>r.forEach(v=>p.push(...v)));for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,c=j*n+(i+1)%n;I.push(a,a+n,c+n,a,c+n,c)}const c0=p.length/3;p.push(0,.13,0);for(let i=0;i<n;i++)I.push((R.length-1)*n+i,c0,(R.length-1)*n+(i+1)%n);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();B.geo(g,'porzellan:#eef0ea',null,null,{})});
  B.in([-1.36,.0,-.8],[0,PI/2,0],1,()=>{B.zyl(.05,.02,'chrom:#d5d8dc',[0,.82,0],[PI/2,0,0],{seg:24});B.rohr([[0,.82,.02],[0,.83,.10],[0,.78,.13]],.014,'chrom:#d5d8dc',{seg:14});B.rohr([[.10,.82,.02],[.16,1.3,.03],[.10,1.95,.05],[.04,2.0,.09]],.008,'chrom:#d5d8dc',{seg:30});B.dreh([[.01,0],[.05,.03],[.052,.045],[0,.046]],'chrom:#d5d8dc',[.03,1.97,.12],[PI*.75,0,0],{seg:24})});
  for(const [x,c,h] of [[.75,'#c8683f',.16],[.86,'#e2c26a',.13],[.95,'#6f8fae',.18]])B.dreh([[.026,0],[.028,.01],[.028,h*.7],[.014,h*.82],[.014,h]],'plast:'+c,[x,.57,-1.12],null,{seg:20});B.kug(.03,'plast:#e8b52f',[.55,.60,-1.12],{seg:18});B.kug(.02,'plast:#e8b52f',[.555,.635,-1.105],{seg:16});B.dreh([[.007,0],[.001,.012]],'plast:#d9632a',[.557,.633,-1.087],[PI/2,0,0],{seg:10});
  B.stab([-1.4,2.02,-.40],[1.4,2.02,-.40],.012,'chrom:#d5d8dc');for(const s of [-1,1])B.zyl(.026,.012,'chrom:#d5d8dc',[s*1.394,2.02,-.40],[0,0,-s*PI/2],{seg:20});
  W.teppich(B,{pos:[-.1,.001,.25],b:.9,l:.55,farbe:'#d8a24a',farbe2:'#e9dcc0'});
  // Waschplatz rechts
  B.in([1.38,0,.75],[0,-PI/2,0],1,()=>{B.q(.66,.10,.42,'porzellan:#eef0ea',[0,.76,.21],null,{r:.03});B.q(.56,.55,.36,EICHE,[0,.20,.19],null,{r:.006});B.q(.52,.70,.02,'spiegel:#dfe8ea',[.0,1.20,.012],null,{r:.004});B.q(.56,.74,.016,MESS,[.0,1.18,.006],null,{r:.008});B.rohr([[0,.86,.08],[0,1.0,.08],[0,1.03,.14],[0,.98,.19]],.011,MESS,{seg:16})});B.in([-.55,0,1.99],[0,PI,0],1,()=>{B.stab([-.32,1.35,.06],[.32,1.35,.06],.009,MESS);B.polster(.42,.62,.035,'pluesch:#b0563c',[0,.74,.062],null,{r:.015,n:7});B.q(.42,.03,.037,'pluesch:#e2c99a',[0,.84,.062],null,{r:.01})});
  W.wand(B,2.8,H,FL,[],{pos:[0,0,2.0],rot:[0,PI,0],dicke:0,ao:.2});B.in([.45,0,2.0],[0,PI,0],1,()=>{zarge(B,.80,2.02);B.in([-.40,0,.006],null,1,()=>blatt(B,.80,2.02,'seide:#ddd3bd',.02))});B.in([-.05,0,1.985],[0,PI,0],1,()=>{});
  const F=new W.Bauer(b,7);F.schatten=false;F.fl(2.8,3.2,'wand:#d9d6c8',[7,H,.4],[PI/2,0,0]);b.s.add(F.ende())});return{plaetze:{}}},{});
export const BAD={x:7,stange:-.40,h:2.02,wand:-1.2};
// Himmel vor den Fenstern: Nacht mit Mond, Morgen
const himmel=(b,w,h,pos,ry,art)=>{const tx=malTex('r49-him-'+art,768,768,(g,W0,H0)=>{const l=g.createLinearGradient(0,0,0,H0);if(art==='nacht'){l.addColorStop(0,'#0d1b3a');l.addColorStop(.7,'#28447a');l.addColorStop(1,'#3f5f92')}else{l.addColorStop(0,'#8fc4ea');l.addColorStop(.6,'#fbe6bf');l.addColorStop(1,'#ffd49a')}g.fillStyle=l;g.fillRect(0,0,W0,H0);if(art==='nacht'){for(let i=0;i<110;i++){g.fillStyle=`rgba(255,255,255,${.25+.7*zufall(i,3)})`;const r=1+1.6*zufall(i,4);g.beginPath();g.arc(W0*zufall(i,1),H0*.62*zufall(i,2),r,0,7);g.fill()}const q=g.createRadialGradient(W0*.42,H0*.27,20,W0*.42,H0*.27,190);q.addColorStop(0,'rgba(225,235,255,.75)');q.addColorStop(1,'rgba(150,180,255,0)');g.fillStyle=q;g.fillRect(0,0,W0,H0);g.fillStyle='#f4f3e4';g.beginPath();g.arc(W0*.42,H0*.27,44,0,7);g.fill();g.fillStyle='rgba(180,185,190,.5)';for(const [x,y,r] of [[-14,-8,9],[10,6,12],[-6,18,6],[18,-16,5]]){g.beginPath();g.arc(W0*.42+x,H0*.27+y,r,0,7);g.fill()}}else{g.filter='blur(9px)';for(let i=0;i<16;i++){g.fillStyle='rgba(255,250,240,.75)';g.beginPath();g.ellipse(W0*zufall(i,21),H0*(.1+.3*zufall(i,22)),W0*.10,H0*.025,0,0,7);g.fill()}g.filter='none'}
  // Dächer und Bäume gegenüber
  for(let k=0;k<2;k++)for(let i=0;i<7;i++){const x=(i-.4+zufall(i,k)*.5)/6*W0,B0=W0*.17,y=H0*(.60+k*.13+zufall(i,k+3)*.07);g.fillStyle=art==='nacht'?['#121f3a','#0c162b'][k]:['#c9ad92','#a9806a'][k];g.fillRect(x,y,B0,H0);g.beginPath();g.moveTo(x-10,y);g.lineTo(x+B0/2,y-H0*.06);g.lineTo(x+B0+10,y);g.fill();for(let r=0;r<3;r++)for(let c=0;c<3;c++){const an=art==='nacht'?zufall(i*31+r*3+c,5+k)>.80:true;g.fillStyle=art==='nacht'?(an?'#ffcf7a':'#1a2a48'):'#f6e9cf';g.fillRect(x+B0*(.16+c*.27),y+H0*(.04+r*.09),B0*.15,H0*.045)}}});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,toneMapped:false,fog:false}));m.position.set(...pos);m.rotation.y=ry;b.add(m);m.castShadow=m.receiveShadow=false;return m};
// ---------- Alles zusammen. raeume: 'schlaf','flur','kueche','bad'; zeit: 'nacht'|'morgen'; lampe: Nachttischlampe an (0..1)
export {himmel};
export function wohnung(b,{raeume=['schlaf','flur'],zeit='nacht',blick='schlaf',licht,auf,umg,lampen=true}={}){const r={},N=zeit==='nacht';
  if(raeume.includes('schlaf')){r.s=schlaf(b,{licht:false});r.tuer=r.s.teile.tuer;r.tuer.rotation.y=PI/2+.0-.02;r.him=himmel(b,5.6,5.6,[4.6,1.9,-.55],-PI/2,zeit)}
  if(raeume.includes('flur')){r.f=flur(b,{licht:false});r.himF=himmel(b,5,5,[-5.0,1.7,2.74],PI/2,zeit)}
  if(raeume.includes('flur')&&!raeume.includes('kueche')){const z=KTUER.z+.02,q=b.netz(new T.BoxGeometry(2.4,2.5,.02),b.mat(N?'#2a2c33':'#c9b48c',{rau:.95}),[KTUER.x,1.25,z+1.1]),q2=b.netz(new T.BoxGeometry(2.4,.02,1.3),b.stoff('dielen',{meter:true,farbe:N?'#4a3a2e':'#a5774a'}),[KTUER.x,-.012,z+.55]);for(const s of [-1,1])b.netz(new T.BoxGeometry(.02,2.5,1.2),b.mat(N?'#30323a':'#cdb88f',{rau:.95}),[KTUER.x+s*.62,1.25,z+.55]);b.netz(new T.BoxGeometry(2.4,.02,1.3),b.mat(N?'#26282e':'#d8c8a4',{rau:.95}),[KTUER.x,2.49,z+.55])}
  if(raeume.includes('kueche')){r.k=kueche(b,{licht:false});r.kuehl=kuehlschrank(b,{pos:KUEHL,rot:-PI/2});r.himK=himmel(b,5,5,[-2.4,2,5.09],PI/2,zeit)}
  if(raeume.includes('bad')){r.b=bad(b,{licht:false});himmel(b,4,4,[10.2,2.2,.5],-PI/2,zeit)}
  b.umgebung(N?'nacht':'wohnung',{staerke:umg??(N?.34:.6)});
  const L={schlaf:N?{sonne:[3.4,3.3,.55],farbe:'#a9c4ff',staerke:3.4,ziel:[0,.55,-.95],weite:2.5}:{sonne:[3.6,2.3,.75],farbe:'#ffd9a0',staerke:4.2,ziel:[0,.7,-.2],weite:3.0},
    flur:N?{sonne:[-3.8,1.6,.5],farbe:'#a9c4ff',staerke:2.0,ziel:[-.4,.8,2.7],weite:3.0}:{sonne:[-3.6,1.7,.35],farbe:'#ffdba6',staerke:3.6,ziel:[0,.8,2.7],weite:3.2},
    kueche:{sonne:[-3.0,2.0,1.5],farbe:'#a9c4ff',staerke:2.4,ziel:[1.6,.9,4.3],weite:2.6},bad:{sonne:[2.8,2.2,.9],farbe:'#a9c4ff',staerke:2.4,ziel:[7,1.0,-.4],weite:2.2}}[blick];
  b.licht({umgebung:umg??(N?.32:.6),weich:N?4:6,kante:N?.55:.4,kantenfarbe:N?'#9fbcff':'#ffe9c8',...L,...licht});
  b.aufheller(auf??(N?.34:.5),N?'#c9d6f2':'#ffe8d2');b.look('klar',{farbtreu:.7,bloom:.3});return r}
