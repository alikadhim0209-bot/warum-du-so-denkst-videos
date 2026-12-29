// Büro des Bürgermeisters (ohne Wappen, ohne Amtszeichen, ohne Namen). Schreibtischkante Kundenseite bei z=+.40, er sitzt bei z=-.55 mit Blick +z
import {T,V,lerp,clamp,zufall} from 'fakten3d';import * as W from 'welt';
export const TH=.76;
export function buero(b){W.himmelswelt(b,{art:'tag',sonne:[.62,.62,-.36],st:2.4,sf:'#ffeccb',um:.85,weite:3.2,ziel:[0,1,-.4],fern:12,oben:'#4f93d6',mitte:'#a6cdea',unten:'#e9eee8'});b.aufheller(.55,'#ffe7c8');const E=new T.Group();b.s.add(E);const B=new W.Bauer(b,61),O={E,B};
  const HOLZ='holz:#8a5a36',DU='holz:#6a4228';
  // Boden, Wände, Decke, Fensteröffnung hinten rechts (x .35..1.75)
  B.q(8,.06,7,'dielen:#a9794e',[0,-.06,0]);B.q(8,.1,7,'putz:#f0ebe0',[0,2.95,0]);
  const zw=-2.25,w='putz:#dfe3d2',fx0=.40,fx1=1.85,fy0=.95,fy1=2.35;B.q(4+fx0,2.95,.16,w,[(-4+fx0)/2,0,zw]);B.q(4-fx1,2.95,.16,w,[(4+fx1)/2,0,zw]);B.q(fx1-fx0,fy0,.16,w,[(fx0+fx1)/2,0,zw]);B.q(fx1-fx0,2.95-fy1,.16,w,[(fx0+fx1)/2,fy1,zw]);
  B.q(.16,2.95,7,w,[-2.9,0,0]);B.q(.16,2.95,7,w,[3.1,0,0]);
  // Wandtäfelung unten
  for(let i=0;i<26;i++){const x=-2.75+i*.225;B.q(.205,.86,.025,'holz:#a87b52',[x,.10,zw+.095],null,{r:.006})}B.q(5.9,.05,.05,DU,[.1,.96,zw+.10],null,{r:.01});B.q(5.9,.11,.03,DU,[.1,0,zw+.11],null,{r:.008});
  // Fenster mit Sprossen und Bank
  const fw=fx1-fx0,fm=(fx0+fx1)/2,R='lack:#f4f0e6';for(const x of [fx0+.03,fm,fx1-.03])B.q(.06,fy1-fy0,.07,R,[x,fy0,zw],null,{r:.008});for(const y of [fy0,fy0+.66,fy1-.06])B.q(fw,.06,.07,R,[fm,y,zw],null,{r:.008});B.q(fw+.24,.04,.26,R,[fm,fy0-.03,zw+.14],null,{r:.01});
  // Regal links mit Ordnern (ohne Schrift), Pokal, Ball
  B.in([-1.55,0,zw+.30],0,1,()=>{B.q(1.5,.04,.36,HOLZ,[0,0,0]);for(const y of [.0,.44,.88,1.32,1.76,2.16])B.q(1.5,.03,.36,HOLZ,[0,y,0],null,{r:.004});for(const x of [-.75,0,.75])B.q(.03,2.19,.36,HOLZ,[x,0,0]);B.q(1.5,2.19,.02,DU,[0,0,-.17]);
    const F=['#7a2f2a','#2f5a6a','#c79a3a','#5a6a3a','#a9b2b8','#8a4a5a','#e4ddca'];let k=0;for(const y of [.03,.47,.91,1.35,1.79])for(const s of [-1,1]){let x=s<0?-.72:.03;const E2=x+.68;while(x<E2-.09){k++;const q=zufall(k,7);if(q<.16){x+=.10;continue}const br=q>.7?.07:.03+.02*zufall(k,8),h=(q>.7?.32:.20+.10*zufall(k,9));B.q(br,h,.24,'karton:'+F[Math.floor(zufall(k,10)*F.length)],[x+br/2,y,.02],[0,0,zufall(k,11)>.88?-.12:0],{r:.004});if(q>.7)B.zyl(.012,.004,'metall:#bdb7a8',[x+br/2,y+.07,.142],[PI2,0,0],{seg:12});x+=br+.006}}});
  // Schreibtisch
  B.q(1.9,.045,.86,HOLZ,[0,TH-.045,0],null,{r:.012});B.q(1.8,.09,.76,DU,[0,TH-.135,0]);for(const s of [-1,1]){B.q(.46,.62,.72,HOLZ,[s*.68,.02,0],null,{r:.008});for(let i=0;i<3;i++){B.q(.40,.175,.02,DU,[s*.68,.05+i*.19,-.37],null,{r:.006});B.kug(.014,'metall:#c9a44a',[s*.68,.135+i*.19,-.39])}}B.q(1.0,.46,.03,HOLZ,[0,.16,.30]);for(let i=0;i<3;i++)B.q(.30,.36,.015,DU,[-.33+i*.33,.21,.322],null,{r:.01});
  // auf dem Tisch
  W.tischlampe?.(B,{pos:[-.72,TH,-.10],rot:.3});for(let i=0;i<9;i++)B.q(.21,.006+.004*zufall(i,2),.29,'karton:'+['#f4f1e8','#e9e2d0','#dfe5ea'][i%3],[.66,TH+i*.009,-.06],[0,.06*(zufall(i,3)-.5)*3,0]);B.zyl(.036,.10,'lack:#2f5a6a',[.42,TH,-.26],null,{seg:20});for(let i=0;i<5;i++)B.stab([.42+.012*Math.cos(i*2),TH+.01,-.26+.012*Math.sin(i*2)],[.42+.035*Math.cos(i*2),TH+.17+.01*i,-.26+.035*Math.sin(i*2)],.0035,'lack:'+['#e0a52a','#b03a2a','#2f6aa0','#3a7a4a','#e0a52a'][i],{seg:8});
  // Teppich, Sessel, Pflanze, Uhr, Bild (Landschaft ohne Text)
  B.q(3.4,.014,2.6,'stoff:#8f3f35',[0,0,.2],null,{r:.004});B.q(3.1,.016,2.3,'stoff:#c9a873',[0,0,.2]);B.q(2.95,.018,2.15,'stoff:#8f3f35',[0,0,.2]);
  W.topfpflanze?.(B,{pos:[2.25,0,-1.65],s:1.35});W.topfpflanze?.(B,{pos:[1.62,fy0+.012,zw+.17],s:.42});
  B.zyl(.16,.03,DU,[.02,2.02,zw+.09],[PI2,0,0],{seg:36});B.zyl(.145,.012,'matt:#f6f1e2',[.02,2.02,zw+.115],[PI2,0,0],{seg:36});for(let i=0;i<12;i++){const a=i/12*6.283;B.q(.008,.022,.003,'matt:#2b2622',[.02+Math.sin(a)*.122,2.02+Math.cos(a)*.122,zw+.129],[0,0,-a],{mitte:true})}
  const zg=(l,br)=>{const h=b.netz(new T.BoxGeometry(br,l,.004).translate(0,l*.42,0),b.mat('#2b2622',{rau:.5}),[.02,2.02,zw+.134],null,E);return h};O.zeiger=[zg(.075,.010),zg(.11,.007)];O.uhr=t=>{O.zeiger[1].rotation.z=-1.2-t*.105;O.zeiger[0].rotation.z=-5.2};
  // Vorhänge
  for(const s of [-1,1])for(let i=0;i<7;i++){const x=(s<0?fx0-.22:fx1+.02)+i*.034;B.zyl(.024,1.72,'stoff:#d9a441',[x,.80,zw+.17+.016*(i%2)],null,{seg:10})}B.stab([fx0-.35,2.54,zw+.18],[fx1+.35,2.54,zw+.18],.014,'metall:#b99a55',{seg:12});
  // draußen: Dach- und Baumkulisse
  W.gelaende(b,{weite:60,n:20,stoff:'wiese',eltern:E});E.position.y=0;for(const [x,z,s] of [[2.2,-9,1],[5.0,-12,1.2],[-.5,-14,1.1]]){const g=W.baum(b,{art:'linde',hoehe:5.5,saat:Math.round(x*3+9)});g.position.set(x,-2.2,z);g.scale.setScalar(s);E.add(g)}
  E.add(B.ende());
  // Drehstuhl
  const S=new W.Bauer(b,9);S.polster(.52,.10,.50,'leder:#5b3a28',[0,.42,0],null,{r:.04,bauch:.05});S.polster(.50,.66,.09,'leder:#5b3a28',[0,.56,-.27],[-.10,0,0],{r:.04,bauch:.06});for(const s of [-1,1]){S.rohr([[s*.26,.46,-.12],[s*.30,.60,-.12],[s*.30,.66,-.04],[s*.30,.66,.16]],.016,'holz:#6a4228',{seg:12,rund:8})}S.zyl(.028,.30,'metall:#8d8a84',[0,.12,0],null,{seg:16});for(let i=0;i<5;i++){const a=i/5*6.283;S.stab([0,.12,0],[Math.sin(a)*.27,.07,Math.cos(a)*.27],.018,'eisen:#3a3a3a',{seg:8});S.kug(.030,'gummi:#26241f',[Math.sin(a)*.28,.031,Math.cos(a)*.28])}O.stuhl=S.ende();b.s.add(O.stuhl);O.stuhl.position.set(0,0,-.82);return O}
const PI2=Math.PI/2;
