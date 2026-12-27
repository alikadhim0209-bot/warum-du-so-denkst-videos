// Das Zuhause der Hauptfigur (eigener Raum, aus den Bausteinen der Welt gebaut)
import {T,V,W,zufall,sin,cos,PI,neu,DINGE,max} from './lib.js';import * as WW from 'welt';
export const Z={sofaZ:-2.0,ecke:.74,mitteX:.1,sitz:.45,fensterX:-1.85,lampe:[1.58,0,-2.34]};
const zimmer=W.ort((B,o,b)=>{const zh=-2.7,w=5.6,h=2.75,q={x:Z.fensterX,y:.62,w:1.25,h:1.62},tq={x:-1.9,y:0,w:.92,h:2.04};
 W.raum(B,{b:w,zh,zv:3.6,h,wand:'wand:'+o.wand,boden:'parkett:#a8743f',hinten:[q],rechts:[tq],stuck:true});
 B.in([q.x,q.y,zh],null,1,()=>{W.fenster(B,{w:q.w,h:q.h,sprossen:0,aussicht:o.nacht?'nacht':'garten',hell:o.nacht?.75:1.15});for(const s of [-1,1])W.vorhang(B,{pos:[s*.86,-.58,.11],b:.44,h:2.42,stoff:'stoff:#7d8f86',saat:s+2,stange:false});B.stab([-1.2,1.88,.11],[1.2,1.88,.11],.012,'gold:#b9975a');for(const s of [-1,1])B.kug(.024,'gold:#b9975a',[s*1.21,1.88,.11],{seg:12});W.heizkoerper(B,{pos:[0,-.62,0],w:1.0,h:.42})});
 W.teppich(B,{pos:[.1,0,-.75],b:2.9,l:2.0,farbe:'#c9b691',farbe2:'#8f5a3c',farbe3:'#3d5a5e'});
 W.sofa(B,{pos:[Z.mitteX,0,-2.12],l:2.4,sitze:3,stoff:'stoff:#46606a',kissen:['stoff:#d99a3a']});
 // Decke über der Lehne
 W.bilderrahmen(B,{pos:[-.45,1.45,zh+.015],b:.5,h:.66,motiv:2,rahmen:'holz:#8a5a34'});W.bilderrahmen(B,{pos:[.16,1.56,zh+.015],b:.42,h:.52,motiv:1,rahmen:'holz:#8a5a34'});W.bilderrahmen(B,{pos:[.72,1.45,zh+.015],b:.46,h:.6,motiv:0,rahmen:'holz:#8a5a34'});
 // Couchtisch
 B.in([.1,0,-.98],null,1,()=>{B.kontakt(1.2,.8);B.form(Array.from({length:56},(_,i)=>[cos(i/56*2*PI)*.40,sin(i/56*2*PI)*.40]),.03,'seide:#5f3f2b',[0,.363,0],[-PI/2,0,0],{fase:.006});for(const a of [0,2.09,4.19])B.stab([sin(a)*.32,0,cos(a)*.32],[sin(a)*.2,.37,cos(a)*.2],.014,'holz:#5c3820',{oben:.02});W.buch(B,{pos:[-.2,.40,-.06],rot:.5,farbe:'#2f5d6b'});W.buch(B,{pos:[-.19,.43,-.06],rot:.8,farbe:'#b8523c',b:.13,h:.19});W.kerze(B,{pos:[-.02,.40,-.22],h:.09})});
 // Beistelltisch rechts neben der Ecke
 B.in([1.52,0,-1.80],null,1,()=>{B.kontakt(.44,.44);B.form(Array.from({length:56},(_,i)=>[cos(i/56*2*PI)*.20,sin(i/56*2*PI)*.20]),.022,'holz:#7d4f2e',[0,.531,0],[-PI/2,0,0],{fase:.004});B.stab([0,.02,0],[0,.52,0],.014,'metall:#2f3236');B.zyl(.14,.012,'metall:#2f3236',[0,0,0],null,{seg:30})});
 W.stehlampe(B,{pos:Z.lampe,h:1.62});
 W.topfpflanze(B,{pos:[-2.42,0,-1.75],s:1.15});W.topfpflanze(B,{pos:[2.4,0,-2.3],art:'strauch',s:1.0});
 // Kommode links mit Foto, Uhr, Radio
 B.in([-w/2+.24,0,-.3],[0,PI/2,0],1,()=>{W.kommode(B,{b:1.25,h:.82,t:.42,holz:'holz:#9a6a40'});W.vase(B,{pos:[.42,.82,0],h:.24,farbe:'#dfe4e0',blumen:['#d9774a','#f3e6c8','#c7473a']});W.radio(B,{pos:[-.36,.82,0]})});W.uhr(B,{pos:[-w/2+.02,1.72,-.3],rot:[0,PI/2,0],r:.17,tempo:1,zeit:o.zeit||19.94});
 W.regal(B,{pos:[w/2-.17,0,.35],rot:-PI/2,b:1.3,h:2.1,n:5,t:.3,holz:'holz:#8a5a34'});
 W.haengelampe(B,{pos:[.1,h,.2],l:.5,art:'papier'});
 // Lichterkette am Fenster
 const fk=(x)=>1.80+q.y-.10*(1-((x)/1.15)**2)*1.0;const pk=[];for(let i=0;i<=24;i++){const x=-1.15+i*2.3/24;pk.push([q.x+x,fk(x)-.02,zh+.16])}B.rohr(pk,.003,'matt:#30402f',{seg:40,rund:5});if(o.nacht)for(let i=1;i<24;i+=2)B.kug(.012,'leucht:#ffd58a',[pk[i][0],pk[i][1]-.022,pk[i][2]],{seg:8});
 return{plaetze:{}}},{wand:'#b9c4b4',nacht:true});
export function wohnung(b,o={}){const nacht=o.nacht!==false,g=zimmer(b,{...o,nacht,licht:false});
 // Tür in der rechten Wand
 const tuer=W.zimmertuer(b,{pos:[2.8,0,-1.9+.45+.0-.0],rot:-PI/2,w:.9});g.tuer=tuer;tuer.position.set(2.8,0,.45-1.9);
 if(nacht){b.s.background=new T.Color('#0f1a30');b.licht({sonne:[1.8,3.0,4.2],farbe:'#ffd7ab',staerke:1.55,umgebung:.34,weite:3.4,ziel:[0,.8,-1],weich:9,kante:.10});b.umgebung('wohnung',{staerke:.34});b.punkt([1.58,1.42,-2.12],'#ffbe78',5.5,4.6);b.punkt([-.6,1.9,.9],'#ffd6a8',2.2,5);b.aufheller(.42,'#ffe2c4')}
 else{b.licht({sonne:[-3.4,3.6,2.6],farbe:'#ffe9c9',staerke:3.3,umgebung:.72,weite:3.8,ziel:[0,.8,-.8],weich:7,kante:.12});b.umgebung('wohnung',{staerke:.72});b.aufheller(.4)}
 return g}
// Feuerwerk vor dem gemalten Nachthimmel: reine Funktion der Zeit
export function feuerwerk(b,{mitte=[Z.fensterX,1.75,-4.6],weite=[1.5,.75],gr=.55,n=8,takt=.55,s=.009}={}){const F=['#ffd27a','#ff7a6a','#8fd0ff','#b9ff9a','#ffb0f0','#fff2c8'],je=56,G=[];for(let c=0;c<F.length;c++){G.push(b.viele(n*je,new T.SphereGeometry(1,6,5),b.leucht(F[c],1.6),(i,t)=>{const k=Math.floor(i/je),j=i%je;const T0=n*takt,ph=t+k*takt+zufall(k,4)*.2,z=Math.floor(ph/T0),u=(ph-z*T0),sa=k*13+z*7+1;if(Math.floor(zufall(sa,9)*F.length)!==c)return null;const cx=mitte[0]+(zufall(sa,1)-.5)*2*weite[0],cy=mitte[1]+(zufall(sa,2)-.35)*2*weite[1]*.7;if(u<.5){if(j>5)return null;const v=u/.5-j*.03;if(v<0)return null;return{p:[cx,cy-(1-v)*(1-v)*1.6,mitte[2]],s:s*.7*(1-j/7)}}const a=(u-.5)/1.5;if(a>1)return null;const w=zufall(j,sa)*2*PI,q=Math.acos(2*zufall(j,sa+3)-1),r=gr*(.75+.35*zufall(j,5))*(1-Math.exp(-4*a));return{p:[cx+sin(q)*cos(w)*r,cy+cos(q)*r-.34*a*a,mitte[2]+sin(q)*sin(w)*r*.3],s:s*(1-a)*(.6+.6*zufall(j+Math.floor(t*12),2))}},{schatten:false}))}
 return{setze:t=>G.forEach(g=>g.setze(t)),sicht:v=>G.forEach(g=>g.visible=v)}}
