// Dorfhecke mit hellem hölzernem Gartentor (Zeichen), Häuser, Garten. Vor der Hecke ist +z (Gehweg)
import {T,V,lerp,zufall,rausch} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';import {wolkenStand} from './feld.js';
export const TORX=.18,TOP=1.13;
export function dorf(b){W.himmelswelt(b,{art:'tag',sonne:[-.50,.70,.55],st:3.2,sf:'#fff1d8',um:.80,weite:3.6,ziel:[0,1.2,0],fern:18,wolken:9,wolkenArt:'natur',saat:7,oben:'#3f8ad4',mitte:'#93c3e8',unten:'#e6eff0'});b.aufheller(.40,'#ffe9cc');wolkenStand(0,0);const E=new T.Group();b.s.add(E);const B=new W.Bauer(b,71);
  W.gelaende(b,{weite:70,n:30,stoff:'wiese',eltern:E,h:()=>-.03});
  // Gehweg und Straße vorn
  B.q(24,.06,2.1,'pflaster:#cdbfa6',[0,-.04,1.55]);B.q(24,.12,.14,'beton:#b9b1a4',[0,-.05,2.65]);B.q(24,.03,5,'asphalt:#6b6a68',[0,-.05,5.2]);
  // Hecke links und rechts vom Tor
  const w=.98,xl=TORX-w/2-.12,xr=TORX+w/2+.12;W.hecke(B,{l:6,h:1.10,t:.55,pos:[xl-3,0,0],farbe:'#4c7d2e'});W.hecke(B,{l:6,h:1.10,t:.55,pos:[xr+3,0,0],farbe:'#4c7d2e'});
  // Pfosten + Tor aus hellen Brettern, oben sanft gebogen
  for(const x of [xl+.05,xr-.05]){B.q(.11,1.24,.11,'holz:#e6d3ae',[x,0,.10],null,{r:.008});B.q(.15,.035,.15,'holz:#d9c398',[x,1.24,.10],null,{r:.008});B.kug(.045,'holz:#e6d3ae',[x,1.31,.10])}
  for(let i=0;i<9;i++){const x=TORX-w/2+.055+i*(w-.11)/8,h=1.02+.075*Math.cos((x-TORX)/w*Math.PI);B.q(.104,h,.022,'holz:'+['#efdfbd','#ead8b2','#f2e4c6'][i%3],[x,.06,.10],null,{r:.005})}for(const y of [.22,.52])B.q(w-.02,.075,.03,'holz:#dcc79c',[TORX,y,.072],null,{r:.005});B.q(w,.05,.075,'holz:#f0e0bf',[TORX,TOP-.055,.095],null,{r:.012});
  B.stab([TORX+w/2-.07,.985,.13],[TORX+w/2+.03,.985,.13],.010,'eisen:#3d3a36',{seg:8});for(const y of [.24,.985])B.q(.16,.03,.008,'eisen:#3d3a36',[TORX-w/2+.05,y,.116]);
  const Z=marke('ali-clips',{breite:.80,stil:'gemalt',farbe:'#2c5f86',pos:[TORX,.80,.1125],eltern:E});
  // Garten: Beete, Sonnenblumen, Obstbaum, Wäscheleine, Bank
  W.blumen(B,{pos:[-1.5,0,.55],n:16,r:.34,hoehe:.42});W.blumen(B,{pos:[1.75,0,.55],n:16,r:.34,hoehe:.40,farben:['#f6c63a','#ffffff','#e86a8a']});W.blumen(B,{pos:[2.7,0,.6],n:12,r:.3,hoehe:.36});W.blumen(B,{pos:[-2.5,0,.6],n:12,r:.3,hoehe:.36});
  // Haus des Nachbarn und zwei weitere
  W.haus(B,{pos:[-3.9,0,-8.6],rot:.16,b:7.2,stock:1,eg:2.9,hs:2.6,art:'altbau',farbe:'#f0dcae',laden:1,nr:0});W.haus(B,{pos:[4.7,0,-9.8],rot:-.18,b:7.0,stock:1,eg:2.9,hs:2.6,art:'altbau',farbe:'#e3b49a',laden:2,nr:0});W.haus(B,{pos:[13,0,-13],rot:-.4,b:7.5,stock:1,eg:2.9,hs:2.6,art:'altbau',farbe:'#d6e0d2',laden:3,detail:0});W.haus(B,{pos:[-13,0,-12],rot:.4,b:7.5,stock:1,eg:2.9,hs:2.6,art:'altbau',farbe:'#e8d8c8',detail:0});
  E.add(B.ende());for(const [x,z,s,a,f] of [[1.0,-6.2,3.9,'obst','#c93a2a'],[-1.3,-12.5,6.5,'linde'],[8.4,-6.5,4.2,'obst'],[-8.2,-6.0,4.6,'obst'],[.6,-17,8,'linde']]){const g=W.baum(b,{art:a,hoehe:s,saat:Math.round(x*7+30),fruechte:f});g.position.set(x,-.03,z);E.add(g)}
  W.gras(b,{weite:9,tiefe:5,mitte:[0,0,-3.2],hoehe:.10,farbe:['#45681f','#b4cf62'],max:2600,blumen:40,eltern:E});return{E,zeichen:Z}}
// Einkaufskorb mit Brot und Lauch; Henkel oben bei y=.36
export function korb(b){const B=new W.Bauer(b,5);B.dreh([[.13,0],[.17,.09],[.185,.19]],'holz:#b98a52',null,null,{seg:28});B.dreh([[.175,.19],[.165,.09],[.12,.012],[0,.012]],'holz:#8a6236',null,null,{seg:28});for(let k=0;k<5;k++)B.dreh([[.135+k*.0125,.012+k*.040],[.147+k*.0125,.030+k*.040],[.139+k*.0125,.048+k*.040]],'holz:'+(k%2?'#c99a5e':'#a87a44'),null,null,{seg:28});B.rohr([[-.18,.18,0],[-.15,.31,0],[0,.36,0],[.15,.31,0],[.18,.18,0]],.011,'holz:#a87a44',{seg:22,rund:8});B.rohr([[-.05,.10,.02],[-.07,.26,.05],[-.10,.40,.07]],.034,'karton:#c98a48',{seg:10,rund:12});B.rohr([[.06,.10,-.03],[.09,.27,-.04],[.12,.42,-.06]],.017,'matt:#e9efd2',{seg:10,rund:10});for(let i=0;i<4;i++)B.stab([.12,.40,-.06],[.13+.05*(i-1.5),.56,-.07+.02*i],.009,'matt:#5f8f36',{seg:6});B.kug(.055,'matt:#c93a2a',[.02,.205,.07]);B.kug(.052,'matt:#d9a42a',[-.02,.205,-.08]);const g=B.ende();b.s.add(g);return g}
