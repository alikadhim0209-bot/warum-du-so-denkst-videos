import {T,V} from 'fakten3d';import * as W from 'welt';import * as L from './leute.js';import {kamBahn} from './griffe.js';import * as D from './dinge.js';
const boden=b=>{b.netz(new T.PlaneGeometry(30,30),b.mat('#b9b2a4'),[0,0,0],[-Math.PI/2,0,0])};
const S=(name,ab,fn,p,z,f=36)=>({name,ab,bau(b){W.himmelswelt(b,{art:'mild',weite:4});boden(b);const u=fn(b);return t=>{u&&u(t);kamBahn(b,0,[[0,p,z,f]])}}});
const at=(g,x,y,z,ry=0,rx=0)=>{g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');return g};
export default{stimmung:'ohne',musik:'ohne',ton:[],szenen:[
S('klein',0,b=>{const h=at(D.handy(b),-.2,.35,0),t=at(D.tablet(b),0,.35,0),l=at(D.laptop(b),.0,0,.0),c=at(D.becher(b),.24,0.03,.1),m=at(D.messgeraet(b),-.25,.09,.1),lu=at(D.lupe(b),.28,.25,0),br=at(D.brief(b),.0,.5,0),fb=at(D.fernbedienung(b),-.12,.02,.3);return t0=>{h.setze(t0);t.setze(t0,0);l.setze(t0);m.setze(.3,1,1)}},[0,.45,1.6],[0,.26,0],24),
S('trommel',{satz:1},b=>{at(D.trommel(b),0,.8,0,.35);at(D.trommelLiegend(b),1.7,0,0,-.3);at(D.heu(b),-1.9,0,-.4)},[0,1.5,7.5],[0,.7,0],38),
S('kasten',{satz:2},b=>{const k=at(D.kasten(b),0,0,0,.2),s=at(D.mehlsack(b),1.0,0,.3,-.2),w=at(D.werkzeugkiste(b),-.9,0,.4,.2);w.setze(1);return t=>k.setze(t,1)},[0,1.3,4.4],[0,.6,0],34),
S('tv',{satz:3},b=>{const a=at(D.fernseher(b),-.5,0,0,.25),c=at(D.fernseher(b,{gross:false}),.75,0,.4,-.2);const w=D.welle(b);return t=>{a.setze(t,1);c.setze(t,0);w.setze(V(0,1.2,.5),.9,1,V(0,0,1))}},[0,1.2,4.6],[0,.65,0],34),
S('tvh',{satz:4},b=>{at(D.fernseher(b),0,0,0,2.7)},[0,1.2,4],[0,.65,0],34),
S('owen',{satz:5},b=>{const m=L.owen(b);m.rotation.y=.4;return t=>{m.stehen(t);m.mimik('wut70',1,{t})}},[0,1.2,5],[0,1.0,0],26)]};
