// Garten: Sonne, Rasen, Hecken auf allen Seiten, Bäume, Haus fern. tageszeit 0 = Nachmittag, 1 = tiefer Nachmittag, 2 = goldener Abend
import {T,V,lerp,zufall,stufe} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';
const {PI,sin,cos,abs}=Math;
export const OW={stumpf:[0,0,2.62],kiste:[0,0,1.36],karre:[1.46,0,-.78],schaufel:[.70,0,.0],tisch:[-2.55,0,-5.15],bank:[-.62,0,-5.75]};
const LI=[{sonne:[.45,.72,.60],sf:'#ffe9c4',st:3.3,um:.62,oben:'#4a90d0',mitte:'#a2cbe6',unten:'#e8eee4'},{sonne:[.52,.44,.80],sf:'#ffdfae',st:3.3,um:.60,oben:'#4f8fc9',mitte:'#aecbe0',unten:'#f1e8d4'},{sonne:[.62,.36,.70],sf:'#ffc27a',st:3.5,um:.56,oben:'#5b86b8',mitte:'#d8c4b0',unten:'#ffd9a0'}];
const kulisse=W.ort((B,o)=>{const H='#5b7d33';W.hecke(B,{l:15,h:1.9,t:.8,pos:[0,0,-8.4],farbe:H});W.hecke(B,{l:15,h:1.55,t:.8,pos:[0,0,7.4],farbe:H});for(const s of [-1,1])W.hecke(B,{l:15,h:1.65,t:.7,pos:[s*6.2,0,-.5],rot:PI/2,farbe:'#557831'});
  B.fern(Q=>{W.haus(Q,{pos:[-3.6,0,-18],b:8.5,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#e8cfa6',detail:0});W.haus(Q,{pos:[4,0,17],rot:PI,b:9,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#ead9b6',detail:0})});
  const F=['#c8488c','#e8b32e','#e06a3a','#d9d4ea','#7a63b8'];for(let i=0;i<8;i++)W.busch(B,{pos:[-4.6+i*1.32+B.zf(-.12,.12),0,-7.5-B.zf(0,.15)],hoehe:B.zf(.5,.85),breit:B.zf(.7,1.1),dicht:18,farbe:['#5f8538','#6a8a3c','#547a35'][i%3],bluete:F[i%5],bluetenzahl:12});for(let i=0;i<6;i++)W.busch(B,{pos:[-4.4+i*1.75,0,6.5],hoehe:B.zf(.45,.75),breit:B.zf(.7,1.0),dicht:16,farbe:['#5f8538','#6a8a3c'][i%2],bluete:F[(i+2)%5],bluetenzahl:10});return{plaetze:{}}},{});
export function garten(b,{zeit=0,gras=2300,mitte=[0,0,-.6],blick=[0,1.4],weite=5.2,tiefe=5.4,schatten=4.6,ziel=[0,.7,-.2],aus,stumpf=true,moebel=true,haube='zu',karre=true,schaufel=false,look=true,fuell}={}){const R={},L=LI[zeit];
  W.himmelswelt(b,{art:'tag',...L,weite:schatten,ziel,fern:16,weich:3,nebel:.006,nebelfarbe:'#e4e8de',wolkenArt:'natur',wolken:6});b.aufheller(fuell??(zeit===2?.42:.40),'#ffe9d0');
  W.gelaende(b,{weite:60,n:60,stoff:'wiese',ton:()=>new T.Color('#c3d67a')});kulisse(b,{licht:false,himmel:false});
  if(gras)W.gras(b,{weite,tiefe,mitte,hoehe:.055,breite:.0075,anzahl:gras,farbe:['#55802c','#b0cf5c'],blick,blumen:24,bfarben:['#ffffff','#fff3a8','#ffffff'],aus:(x,z)=>Math.hypot(x,z-OW.stumpf[2])<.78||(abs(x)<.40&&abs(z-OW.kiste[2])<.28)||(aus&&aus(x,z))});
  W.baum(b,{art:'apfel',hoehe:4.3,saat:5,pos:[-4.7,0,-2.6]});W.baum(b,{art:'linde',hoehe:5,saat:9,pos:[4.5,0,-6.3]});W.baeume(b,[{art:'linde',hoehe:7.5,saat:3},{art:'birke',hoehe:8,saat:4}],[[-7.6,-11.5],[1.8,-14],[6.8,-12.5],[-1.4,-15.5],[10.5,-9],[9.5,2],[-9.5,3],[-6,11.5],[1.5,12],[7.6,11]].map(([x,z])=>({pos:[x,0,z]})),{nah:1});
  if(stumpf){R.stumpf=D.stumpf(b);R.stumpf.position.set(...OW.stumpf)}
  if(moebel){R.tisch=D.tisch(b);R.tisch.position.set(...OW.tisch);R.tisch.rotation.y=.12;R.torte=D.torte(b,{fehlt:haube==='zu'?0:4});R.torte.position.set(OW.tisch[0]+.12,D.TH,OW.tisch[2]);R.haube=D.haube(b);if(haube==='zu')R.haube.position.set(OW.tisch[0]+.12,D.TH+.014,OW.tisch[2]);else{R.haube.position.set(OW.tisch[0]-.32,D.TH+.182,OW.tisch[2]+.06);R.haube.rotation.set(PI/2-.12,0,.3)}R.bank=D.bank(b);R.bank.position.set(...OW.bank)}
  if(karre){R.karre=D.karre(b);R.karre.position.set(...OW.karre);R.karre.rotation.y=karre===true?-.30:karre}
  if(schaufel){R.schaufel=D.schaufel(b);steckt(R.schaufel)}
  if(look)b.look('warm',{farbtreu:.72,bloom:.22,kontrast:1.02,vignette:.18});return R}
export const steckt=(s,k=0)=>{s.position.set(OW.schaufel[0],-.14,OW.schaufel[2]);s.rotation.set(.05+k,.5,-.07,'YXZ');return s};
