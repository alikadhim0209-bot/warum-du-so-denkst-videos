// Vorschaubilder: Zeiten 400 (Silvester) und 402 (ab Neujahr)
import {sh,cam,spiel} from './lib.js';
const T_=(a,z1,neu)=>sh(a,a+2,'abend','thumb'+a,(l,b,S,d)=>{S.tisch.visible=false;S.fw.sicht(!neu);S.fw.setze(7.41);S.lampe(.9);
 spiel(S.h,9,l,{x:-1.02,z:-1.55,ry:.12,ges:[['tasse_halten',{hoch:.13}]],mimik:['lachen',.6],blick:[-1.0,1.60,.4],blickK:.9});cam(b,[-1.18,1.55,.02],[-1.42,1.46,-1.6],31,{t:0,wackeln:0})},
 g=>{const v=g.createLinearGradient(0,0,1250,0);v.addColorStop(0,'rgba(8,12,24,.72)');v.addColorStop(.6,'rgba(8,12,24,.30)');v.addColorStop(1,'rgba(8,12,24,0)');g.fillStyle=v;g.fillRect(0,0,1920,1080);
  const s=(t,y,c,p)=>{g.font=`900 ${p}px Montserrat, sans-serif`;g.lineJoin='round';g.lineWidth=26;g.strokeStyle='#0b0f1a';g.strokeText(t,70,y);g.fillStyle=c;g.fillText(t,70,y)};
  s(z1,330,'#fff',176);s('ZU HAUSE?',525,'#ffcf3f',176);g.save();g.translate(80,700);g.rotate(-.04);g.fillStyle='#d8352f';g.beginPath();g.roundRect(0,0,720,190,26);g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='900 118px Montserrat, sans-serif';g.fillText('7 ZEICHEN',360,137);g.restore()});
T_(400,'SILVESTER',false);T_(402,'GERNE',true);
// Rohbild für das Split-Thumbnail (Zeit 404): er allein, nah, Blick in die Kamera
sh(404,408,'abend','thumb_nah',(l,b,S,d)=>{S.tisch.visible=false;S.fw.sicht(false);S.lampe(.75);S.licht.intensity=.0;
 spiel(S.h,9,l,{x:.62,z:-1.55,ry:-.10,mimik:l<1?['besorgt',.9]:l<2?['skeptisch',.9]:l<3?['traurig',.7]:['ueberraschung',.55],pose:{kopf:[.03,.0,.09]},blick:[.40,1.60,.2],blickK:1});cam(b,[.42,1.58,-.62],[.60,1.585,-1.6],33,{t:0,wackeln:0})});
// wie 405.5, aber alles außer ihm weg und Hintergrund grün → Maske
import {T as T3} from './lib.js';
sh(412,414,'abend','thumb_maske',(l,b,S,d)=>{S.tisch.visible=false;S.fw.sicht(false);S.lampe(.75);S.licht.intensity=0;
 spiel(S.h,9,1.5,{x:.62,z:-1.55,ry:-.10,mimik:['skeptisch',.9],pose:{kopf:[.03,0,.09]},blick:[.40,1.60,.2],blickK:1});cam(b,[.42,1.58,-.62],[.60,1.585,-1.6],33,{t:0,wackeln:0});
 b.s.background=new T3.Color('#00ff00');b.s.fog=null;b.s.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;let p=o;while(p&&p!==S.h)p=p.parent;if(!p)o.layers.disableAll()})});
