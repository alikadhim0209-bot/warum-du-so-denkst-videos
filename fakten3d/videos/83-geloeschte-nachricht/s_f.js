// Antons Treppenhaus: Handy auf der Stufe, Borsten, Stiel, Hände, Anton. Letztes Bild = erstes Bild
import {T,V,W,kf,lerp,clamp,umfass,flach,frei,misch,armMisch,kamBahn,schnitt,PI,sin,cos,abs,exp,s1,mix,L,S,haeng,wo,steh,mess,kopfP,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import {treppe,stufeOben,SH,ST,Z0,XL,ZW} from './treppe.js';import {lehnH,KN,KW,EI,X0,ZT,linse,koerperL,staub} from './s_a.js';
const IA=2,XH=-.40;const zeigA=(h,t)=>h.zeig({name:'Theo',bild:'#c98a1e',kopf:'#24506b',blasen:[{text:D.SATZ,punkt:true,gross:55,eng:96,von:'Theo',farbe:'#ffc370'}],feld:D.SATZ,entwurf:true,fp:55,feldY:776,strich:(t*1.6%1)<.62});
export default [
S('antonhandy',33,null,null,-.06,b=>{const O=treppe(b,{art:'anton'}),h=D.handy(b,{farbe:'#7a2f2a'}),be=D.besen(b),li=b.punkt([XH,.62,-.5],'#dcecff',.35,.9);const TB=b.zeit(33,'Hand')-.05,DD=b.dauer;
  return t=>{O.licht(1);const br=t<1.0?1:0,vib=.0016*sin(t*170)*br;zeigA(h,t);lehnH(h,IA,XH+.028*s1(t,0,.95)-.028+vib,.010*br*sin(t*150),0);
    const u=s1(t,TB,TB+.55),ph=Math.max(0,t-TB-.55)*2.15,x=lerp(-.84,-.574,u)-.022*(1-cos(2*PI*ph))*(u>=1?1:0);be.setze(V(x,SH*IA+.006+.03*(1-u)+.02*Math.max(0,-cos(2*PI*ph))*(u>=1?1:0),stufeOben(IA).z-.055),V(-.40,1,.42),V(1,0,.22));be.bieg(-.03*cos(2*PI*ph)*(u>=1?1:.3),.0);
    const [c1,z1]=K.ueberH(h,.46,.052,0,0,-.012),[c2,z2]=K.ueberH(h,.42,.048,0,0,-.014);kamBahn(b,t,[[0,c1,z1,35,0],[DD,c2,z2,35,0]]);b.fokus(h.position,{blende:.4})}}),
S('stiel',34,null,null,-.06,b=>{const O=treppe(b,{art:'anton'}),m=L.anton(b),be=D.besen(b),h=D.handy(b,{farbe:'#7a2f2a'}),k=D.karton(b,{breite:.52}),st=staub(b);k.position.copy(EI);k.visible=false;lehnH(h,IA,XH);zeigA(h,0);const DD=b.dauer;
  return t=>{O.licht(1);const ph=.10+t*2.15;K.fegen(m,be,t,ph,{X:X0,Z0:ZT,yaw:-.05,kopf:[.05,0,0],ab:.22,w:.28});m.schoss(.10+.10*sin(2*PI*ph),.10*sin(2*PI*ph+.6),t*4);m.gurtw(.35*sin(2*PI*ph-.8),.10);m.schau(V(-.05,.4,1.6),.75);mf(m,t,[[0,'eifrig']]);st(t,ph,m);
    kamBahn(b,t,[[0,[.02,.52,2.25],[-.05,.16,.60],38,0],[.55,[.02,.54,2.22],[-.05,.18,.60],38,0],[DD-.25,[.10,1.16,1.95],[-.04,.92,.10],38,0],[DD,[.10,1.18,1.92],[-.04,.95,.10],38,0]]);b.fokus(be.am(lerp(.1,1.1,s1(t,.55,DD-.3))),{blende:.35})}}),
S('antonda',35,'Im',null,-.27,b=>{const O=treppe(b,{art:'anton'}),m=L.anton(b),be=D.besen(b),h=D.handy(b,{farbe:'#7a2f2a'}),k=D.karton(b,{breite:.52});k.position.copy(EI);const DD=b.dauer;zeigA(h,0);
  return t=>{O.licht(1);lehnH(h,IA,XH);const tz=DD-t,u=1-s1(tz,.015,.44),ph=.25-Math.max(0,tz-.44)*2.15;
    kamBahn(b,t,[[0,...KW],[DD-.54,...KW],[DD-.06,...KN],[DD,...KN]]);
    if(u>0){koerperL(m,t,u,{yaw:-.04});linse(b,m,be,t,u,{seit:-.055-.24*(1-u),ph:.25,ab0:.22,fo:{w:.22,x:-.12}})}else{K.fegen(m,be,t,ph,{X:X0,Z0:ZT,yaw:-.05,kopf:[.02,0,0],ab:.22,w:.22,x:-.12});m.schoss(.10+.10*sin(2*PI*ph),.10*sin(2*PI*ph+.6),t*4);m.gurtw(.35*sin(2*PI*ph-.8),.10)}
    m.schauFolge(t,[[0,V(-1.1,.5,.4),.8],[.52,V(.03,1.45,3.2),.85,.18]]);mf(m,t,[[0,'verdutzt',1],[.30,'strahlt',1.1,.2],[.75,'jubelt',.9,.25]]);b.fokus(m.k.kopf,{blende:lerp(.7,.35,s1(t,DD-.9,DD))});mess(b,k.zeichen,t,'Karton')}}),
];
