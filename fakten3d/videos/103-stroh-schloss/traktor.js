// Alter blauer Traktor (frei erfunden, ohne Marke). Vorne = +z, Ursprung am Boden unter der Hinterachse
import {T,V,lerp,clamp} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const {sin,cos,PI,abs}=Math;
export const RH=.70,RV=.40,RAD=1.98,SITZ=1.13,TRITT=.63,LENK=[0,1.50,.48];
const ROT='lack:#1f5fb8',CR='lack:#eadfc4',DK='eisen:#3a3a3a',GU='gummi:#2a2826';
function rad(B,r,br,fr,{lug=18,vorn=false}={}){ // Achse x
  const q=[0,0,PI/2];B.dreh([[r*.60,-br/2],[r*.90,-br*.52],[r*.97,-br*.40],[r*.97,br*.40],[r*.90,br*.52],[r*.60,br/2]],GU,null,q,{seg:44,kante:.6});
  if(!vorn)for(let i=0;i<lug;i++)for(const s of [1,-1]){const a=(i+(s>0?0:.5))/lug*PI*2;B.in([0,0,0],[a,0,0],1,()=>B.q(br*.56,.040,.055,GU,[s*br*.24,r*.945,0],[0,s*.62,0],{r:.008,mitte:false}))}
  else for(const o of [-.28,0,.28])B.dreh([[r*.965,-.012],[r*.995,0],[r*.965,.012]],GU,[o*br,0,0],q,{seg:40});
  B.dreh([[r*.12,-br*.12],[r*.45,-br*.10],[r*.56,-br*.34],[r*.635,-br*.44],[r*.635,br*.44],[r*.56,br*.34],[r*.45,br*.18],[r*.30,br*.16],[r*.12,br*.24]],fr,null,q,{seg:36,kante:.5});
  B.zyl(r*.15,br*.72,'eisen:#6d6a64',null,q,{mitte:true,seg:20});for(let i=0;i<6;i++){const a=i/6*2*PI;for(const s of [1,-1])B.zyl(.014,.02,'metall:#9a968c',[s*br*.23,cos(a)*r*.33,sin(a)*r*.33],q,{mitte:true,seg:6});}
  for(let i=0;i<8;i++){const a=i/8*2*PI;for(const s of [1,-1])B.zyl(r*.055,.012,'matt:#3b322a',[s*br*.185,cos(a+.2)*r*.44,sin(a+.2)*r*.44],q,{mitte:true,seg:12})}}
export function traktor(b,{zeichen=true}={}){const G=new T.Group(),B=new W.Bauer(b,17);
  // Rahmen, Motorblock
  B.q(.30,.26,1.9,DK,[0,.50,.95],null,{r:.03});B.q(.44,.44,.86,DK,[0,.52,1.36],null,{r:.03});B.q(.40,.36,.70,DK,[0,.46,.10],null,{r:.05});
  for(let i=0;i<4;i++)for(const s of [1,-1]){B.zyl(.05,.10,'eisen:#55504a',[s*.235,.70,1.08+i*.17],[0,0,PI/2],{mitte:true,seg:12});}
  B.rohr([[-.22,.62,1.0],[-.27,.72,1.1],[-.27,.75,1.6]],.022,'eisen:#7a5236',{seg:10,rund:8});
  // Haube: Querschnitt als Form, in z gezogen
  const Q=[[-.27,0],[.27,0],[.275,.15],[.275,.30]];for(let i=1;i<=26;i++){const a=i/27*PI,c=cos(a),k=2.7;Q.push([Math.sign(c)*Math.pow(abs(c),2/k)*.275,.30+Math.pow(sin(a),2/k)*.275])}Q.push([-.275,.30],[-.275,.15]);
  B.form(Q,1.42,ROT,[0,.91,.86],null,{fase:.012});
  B.form(Q.map(([x,y])=>[x*1.04,y*1.03-.01]),.10,ROT,[0,.91,2.26],null,{fase:.02});B.form(Q.map(([x,y])=>[x*1.03,y*1.02]),.03,CR,[0,.91,1.02],null,{fase:.004});
  B.q(.40,.42,.03,'matt:#26231f',[0,.97,2.365],null,{r:.01});for(let i=0;i<9;i++)B.q(.012,.40,.02,'metall:#b9b2a2',[-.176+i*.044,.98,2.385],null,{r:.004});B.q(.46,.03,.04,'metall:#c9c2b0',[0,1.385,2.37],null,{r:.01});
  // Lampen
  for(const s of [1,-1]){B.in([s*.35,.80,2.30],null,1,()=>{B.dreh([[0,-.13],[.05,-.12],[.10,-.05],[.115,.0],[.115,.02],[.10,.03]],ROT,null,[PI/2,0,0],{seg:28});B.dreh([[0,.012],[.09,.018],[.108,.024]],'metall:#d9d4c6',null,[PI/2,0,0],{seg:28});B.kug(.10,'milchglas:#f7f2dc',[0,0,.004],{sy:1,seg:24,ringe:8,ab:0,rot:[PI/2,0,0]});});B.stab([s*.16,.80,2.18],[s*.33,.80,2.22],.016,DK,{seg:8})}
  // Auspuff, Luftfilter
  B.stab([.16,1.40,1.72],[.16,2.08,1.72],.030,'eisen:#6b5140',{seg:14});B.zyl(.052,.34,'eisen:#7a5a45',[.16,1.55,1.72],null,{seg:18});B.rohr([[.16,2.07,1.72],[.16,2.13,1.70],[.16,2.17,1.63]],.030,'eisen:#6b5140',{seg:8,rund:12});
  B.zyl(.05,.20,DK,[-.14,1.43,1.45],null,{seg:16});B.dreh([[.0,0],[.085,0],[.085,.03],[.03,.075],[0,.08]],DK,[-.14,1.61,1.45],null,{seg:20});
  // Armaturen, Trittbretter
  B.form([[-.25,0],[.25,0],[.25,.46],[.15,.56],[-.15,.56],[-.25,.46]],.10,ROT,[0,.91,.76],null,{fase:.01});B.zyl(.055,.02,'metall:#d6d0c0',[-.09,1.34,.745],[-PI/2,0,0],{seg:20});B.zyl(.055,.02,'metall:#d6d0c0',[.09,1.34,.745],[-PI/2,0,0],{seg:20});B.zyl(.045,.022,'matt:#f2ead2',[-.09,1.34,.743],[-PI/2,0,0],{seg:20});B.zyl(.045,.022,'matt:#f2ead2',[.09,1.34,.743],[-PI/2,0,0],{seg:20});
  for(const s of [1,-1]){B.q(.34,.035,.62,'eisen:#5a564e',[s*.32,TRITT-.035,.46],null,{r:.008});for(let i=0;i<5;i++)B.q(.30,.008,.02,'eisen:#77726a',[s*.32,TRITT,.24+i*.11]);B.rohr([[s*.30,.40,.62],[s*.46,.36,.62],[s*.46,.60,.62]],.014,DK,{seg:8,rund:6})}
  // Kotflügel hinten
  for(const s of [1,-1]){const n=16,P=[],A=[];for(let i=0;i<=n;i++){const a=lerp(-.50,PI*.62,i/n);const R=RH+.075;A.push([cos(a+.0)*0,sin(a),cos(a)])}for(let i=0;i<44;i++){const n=44,a=lerp(-.05,PI*.86,(i+.5)/n),R=RH+.085;B.q(.36,.022,(R*PI*.91)/n+.010,ROT,[s*.70,RH+sin(a)*R,cos(a)*R],[PI/2-a-PI/2+PI/2,0,0],{mitte:true,r:.004})}
    B.q(.024,.50,.90,ROT,[s*.525,.90,-.02],null,{r:.012})}
  // Achsen
  B.stab([-.62,RH,0],[.62,RH,0],.075,DK,{seg:16});B.stab([-.52,RV,RAD],[.52,RV,RAD],.045,DK,{seg:14});B.q(.16,.24,.16,DK,[0,RV-.02,RAD]);
  // Sitz: Blechschale auf Blattfeder
  B.rohr([[0,.80,-.42],[0,.86,-.30],[0,SITZ-.10,-.12],[0,SITZ-.055,.0]],.022,DK,{seg:12,rund:6});
  B.dreh([[0,-.035],[.10,-.030],[.19,0],[.225,.05],[.215,.055],[.18,.014],[.10,-.012],[0,-.016]],'leder:#5a3a26',[0,SITZ-.03,-.02],null,{seg:32});B.form([[-.19,0],[.19,0],[.17,.20],[.10,.25],[-.10,.25],[-.17,.20]],.03,'leder:#5a3a26',[0,SITZ+.02,-.235],[-.18,0,0],{fase:.012});
  // Lenksäule
  B.stab([0,1.28,.80],[LENK[0],LENK[1]-.02,LENK[2]+.03],.020,DK,{seg:10});
  // Rost und Schmutz
  for(let i=0;i<14;i++)B.kug(.02+.02*B.zf(),'erde:#7a5f45',[B.zf(-.2,.2),.50+B.zf(0,.1),.3+B.zf(0,1.6)],{seg:6,ringe:4,sy:.4});
  G.add(B.ende());
  const teil=(fn,p)=>{const Q=new W.Bauer(b,19);fn(Q);const g=Q.ende(),h=new T.Group();h.add(g);h.position.set(...p);G.add(h);return h};
  const HL=teil(Q=>rad(Q,RH,.34,CR),[.70,RH,0]),HR=teil(Q=>rad(Q,RH,.34,CR),[-.70,RH,0]),VL=teil(Q=>rad(Q,RV,.17,CR,{vorn:true}),[.60,RV,RAD]),VR=teil(Q=>rad(Q,RV,.17,CR,{vorn:true}),[-.60,RV,RAD]);for(const q of [VL,VR])q.rotation.order='YXZ';
  const L=teil(Q=>{Q.in(null,null,1,()=>{const P=[];for(let i=0;i<40;i++){const a=i/40*2*PI;P.push([cos(a)*.20,0,sin(a)*.20])}Q.rohr(P,.0135,'matt:#2b2622',{zu:true,seg:60,rund:10});for(let i=0;i<3;i++){const a=i/3*2*PI+PI/2;Q.stab([0,-.01,0],[cos(a)*.19,0,sin(a)*.19],.008,'metall:#a49e90',{seg:8})}Q.zyl(.032,.03,'matt:#2b2622',[0,-.015,0],null,{seg:18})})},LENK);L.rotation.x=-.62;L.rotation.order='XYZ';
  G.lenk=L;if(zeichen)G.zeichen=[1,-1].map(s=>marke('ali-clips',{breite:.98,stil:'gemalt',farbe:'#fff7e2',pos:[s*.2752,1.115,1.66],rot:[0,s*PI/2,0],eltern:G}));
  // weg = gefahrene Strecke, lenk = Einschlag, holper = Neigung
  G.fahre=(weg,{lenk=0}={})=>{HL.rotation.x=HR.rotation.x=weg/RH;for(const q of [VL,VR]){q.rotation.y=lenk;q.rotation.x=weg/RV}L.rotation.set(-.62,0,0);L.rotateY(lenk*2.2);return G};
  G.auspuff=()=>G.localToWorld(V(.16,2.18,1.60));G.lenkrad=(a)=>L.localToWorld(V(cos(a)*.20,0,sin(a)*.20));
  G.lenkAchse=()=>V(0,1,0).applyQuaternion(L.getWorldQuaternion(new T.Quaternion()));
  G.fahre(0);return G}
// Rauchwölkchen aus dem Auspuff, im Takt
export const rauch=(b,G,{n=26,per=.16,st=1}={})=>b.teilchen(n,'ballen',(i,t)=>{if(!G.visible)return null;const L=n*per,a=((t+i*per)%L+L)%L;if(a>1.6)return null;const p=G.auspuff();return{p:[p.x+.10*a+.05*sin(i*3+a*3),p.y+.55*a+.10*a*a,p.z-.10*a+.05*cos(i*2.1)],s:.035+.15*a,a:.30*st*clamp(a*8)*(1-a/1.6),c:[.72,.70,.67],r:i+a}});
