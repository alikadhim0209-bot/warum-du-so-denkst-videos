// Der Versuch: trockene, kalte Platte auf dem Unterarm, Augen verbunden. Die eine fühlt Nässe, die andere nicht.
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import * as W from 'welt';
import {frauA,frauB,forscherin,greif,kapseln,mitte,feder,PI,s1} from './figuren.js';
import {kamBahn} from './garten.js';
import {augenbinde} from './binde.js';
import {tuch} from './hof.js';
import {tropfen} from './socke.js';
const sin=Math.sin,cos=Math.cos;
const TY=.76;
const raum=W.ort((B)=>{const WA='wand:#cfd8d4',WE='seide:#f2efe6',H='holz:#c49a68';W.wand(B,5,2.8,WA,[{x:-1.25,y:1.0,w:1.15,h:1.35}],{pos:[0,0,-1.75],dicke:.2,laibung:WE});W.sockel(B,5,WE,[],{pos:[0,0,-1.75],h:.09});B.boden(5,5,'parkett:#a87c50',[0,0,.4],{nx:6,ny:6,streu:0});W.wand(B,4,2.8,'wand:#c2cfcc',[],{pos:[-2.5,0,.2],rot:[0,PI/2,0],dicke:0});W.wand(B,4,2.8,'wand:#c2cfcc',[],{pos:[2.5,0,.2],rot:[0,-PI/2,0],dicke:0});
  B.in([-1.25,1.0,-1.75],null,1,()=>{W.fenster(B,{w:1.15,h:1.35,sprossen:1,rahmen:WE,aussicht:'garten',hell:1.0});W.topfpflanze(B,{art:'farn',pos:[.30,0,.02],s:.5})});
  W.regal(B,{pos:[1.15,0,-1.56],b:1.15,h:2.0,t:.32,n:5,holz:H});W.topfpflanze(B,{art:'monstera',pos:[-.15,0,-1.5],s:1.2});
  // Tisch
  B.q(2.1,.045,.86,H,[0,TY-.045,.30],null,{r:.012});for(const x of [-.96,.96])for(const z of [-.05,.65])B.q(.06,TY-.045,.06,H,[x,0,z],null,{r:.008});B.q(1.9,.09,.03,H,[0,TY-.135,-.06]);
  B.q(.72,.006,.40,'gummi:#5d8f8a',[0,TY,.30],null,{r:.002});
  // Kühlkiste mit Eis, Thermometer, Papier
  B.in([.66,TY,.42],[0,-.25,0],1,()=>{B.q(.30,.02,.22,'glatt:#e8eef0',[0,0,0],null,{r:.008});for(const [w,d,x,z] of [[.30,.02,0,.10],[.30,.02,0,-.10],[.02,.20,.14,0],[.02,.20,-.14,0]])B.q(w,.13,d,'glatt:#e8eef0',[x,0,z],null,{r:.008});for(let i=0;i<14;i++)B.q(.045,.045,.045,'glatt:#cfe9f5',[B.zf(-.10,.10),.075+B.zf(0,.03),B.zf(-.06,.06)],[B.zf(-1,1),B.zf(-1,1),B.zf(-1,1)],{r:.010})});
  B.q(.21,.004,.297,'matt:#f6f3ea',[-.70,TY,.44],[0,.25,0]);B.stab([-.76,TY+.010,.40],[-.63,TY+.010,.50],.004,'lack:#c8432f');W.tasse(B,{pos:[-.86,TY,.20],farbe:'#5f8fb0'});return{plaetze:{}}},{});
export function platte(b){const g=new T.Group();b.add(g);const me=b.mat('#c6ced4',{metall:1,rau:.24}),ho=b.stoff('holz',{meter:.3,farbe:'#9a5a30'});b.quader(.085,.012,.075,me,[0,.006,0],null,{r:.004,eltern:g});b.dreh([[0,.012],[.016,.012],[.012,.022],[.012,.038],[.021,.050],[.024,.064],[.018,.078],[0,.082]],ho,null,null,{seg:28,eltern:g});
  // kalter Dunst fließt von der Platte nach unten
  return g}
const dunst=(b,wo,n=26)=>b.teilchen(n,'ballen',(i,t)=>{const q=wo(i,t);if(!q)return null;const L=.9,a=((t/L+zufall(i))%1+1)%1,w=zufall(i,2)*6.3;return{p:[q.x+cos(w)*(.035+.05*a),q.y+.004-.045*a*a,q.z+sin(w)*(.03+.05*a)],s:.012+.030*a,r:w+a,a:.16*sin(a*PI)*(q.k??1),e:.4,c:[.86,.94,1]}},{boden:null});
const licht=b=>{b.umgebung('labor',{staerke:.5});b.licht({sonne:[-3.0,3.6,3.0],farbe:'#fff2dc',staerke:1.9,umgebung:.55,weite:2.4,ziel:[0,.9,0],weich:7,kante:.6});b.aufheller(.5);b.look('klar',{farbtreu:.7,bloom:.3})};
const XA=-.40,XB=.40,ZS=-.26;
const sitzt=(m,t,o={})=>{m.sitzen(t,.50,{beugen:.10,...o})};
// Unterarm auf dem Tisch, Handfläche oben. innen = Seite zur Mitte
const armAuf=(m,n,x,o={})=>{const s=n==='l'?1:-1;m.hand(n,V(x,TY+.040,.185),{finger:V(-s*.10,.02,1),flaeche:V(0,1,.05),ellbogen:V(x+s*.02,-.5,-.6).sub(V(x,0,0)).add(V(s*.25,0,0))});m.finger(n,.30,{dau:.15,zei:.24,kle:.36,...o})};
const armPunkt=(m,n,u=.55)=>{const a=m.k['ua_'+n].getWorldPosition(V()),b=m.k['ha_'+n].getWorldPosition(V());return a.lerp(b,u)};
function besetzung(b){licht(b);raum(b,{licht:false});const A=frauA(),B=frauB(),F=forscherin();b.add(A,B,F);A.position.set(XA,0,ZS);B.position.set(XB,0,ZS);F.position.set(0,0,-.70);const bA=augenbinde(A,'#2d3f63'),bB=augenbinde(B,'#5b2f4a');const P=[platte(b),platte(b)];
  const st=b.stoff('holz',{meter:true,farbe:'#8a5a34'});for(const x of [XA,XB])b.zylinder(.17,.05,st,[x,.475,ZS-.02],null,{});return{A,B,F,bA,bB,P}}
export const versuch={name:'versuch',ab:{satz:12},bau(b){const S=besetzung(b),{A,B,F,bA,bB,P}=S;const SP=b.zeit(12,'spürte'),HA=b.zeit(12,'Hälfte'),NA=b.zeit(12,'Nässe'),D=b.dauer,SCH=b.zeit(12,'Versuch')+.10;const dr=tropfen(b,{r:.044});
  // Wischtuch auf den Platten
  const LN=30,lg=new T.PlaneGeometry(1,1,LN,LN),lm=b.mat('#fbfaf6',{rau:.95}),la=b.netz(lg,lm);la.frustumCulled=false;lm.side=T.DoubleSide;const setzLappen=(c,t,PL)=>{const p=lg.attributes.position;for(let j=0;j<=LN;j++)for(let i=0;i<=LN;i++){const u=i/LN-.5,v=j/LN-.5,x=c.x+u*.21*(1-.12*Math.abs(v)),z=c.z+v*.18+.012*sin(u*14);let y=TY+.0095;for(const q of PL){const dx=Math.max(0,Math.abs(x-q.x)-.040),dz=Math.max(0,Math.abs(z-q.z)-.036);y=Math.max(y,TY+.0035+.0165*stufe(.035,.0,Math.hypot(dx,dz)))}const r=Math.hypot(u,v),fa=(.006*sin(u*38+v*9+3)+.005*sin(v*31-u*12)+.004*sin((u+v)*52))*stufe(.12,.45,r)+.012*stufe(.36,.5,Math.max(Math.abs(u),Math.abs(v)))*(.5+.5*sin(u*21+v*17+t*3));p.setXYZ(j*(LN+1)+i,x,y+Math.max(0,fa)+.0015,z)}p.needsUpdate=true;lg.computeVertexNormals()};
  // Wasserperlen auf den Platten, das Tuch nimmt sie mit
  const PO=[V(-.075,TY,.30),V(.075,TY,.30)];const wx=t=>lerp(-.205,.25,stufe(.06,.74,t))+.010*sin(t*24);const perl=b.viele(56,new T.SphereGeometry(1,12,8,0,2*PI,0,PI/2),new T.MeshPhysicalMaterial({color:'#cfe6f2',roughness:.03,transparent:true,opacity:.65,envMapIntensity:2.4,clearcoat:1}),(i,t)=>{if(t>=SCH)return null;const q=PO[i%2],x=q.x+(zufall(i,1)-.5)*.070,z=q.z+(zufall(i,2)-.5)*.060;if(x<wx(t)+.085)return null;const s=.0022+.0034*zufall(i,3);return{p:[x,TY+.0185,z],s:[s,s*.62,s]}},{schatten:false});
  dunst(b,(i,t)=>{const k=i%2;if(t<SCH){const q=PO[k];return V(q.x,TY+.02,q.z)}const q=P[k].position;return V(q.x,q.y,q.z)},36);
  return t=>{const nah=t<SCH,u=t-SCH;perl.setze(t);sitzt(A,t);sitzt(B,t+1.7);armAuf(A,'l',-.215);armAuf(B,'r',.215);A.hand('r',V(XA-.17,TY+.025,.06),{finger:V(.35,-.05,1),flaeche:V(0,-1,0)});A.finger('r',.22);B.hand('l',V(XB+.17,TY+.025,.06),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0)});B.finger('l',.22);
    const hoch=s1(t,HA-.05,HA+.16),nein=s1(t,HA+.22,HA+.42);A.schau(V(XA+.12,1.05,1.4),.4);B.schau(V(XB-.15,1.05,1.4),.4);const wk=.34*sin((t-HA-.22)*2*PI*1.75)*nein;B.kopf.rotation.y+=wk*.5;B.k.kopf.rotation.y+=wk*.5;A.k.kopf.rotation.x-=.10*hoch;
    A.mimikFolge(t,[[0,'neutral',.6],[SP-.02,'schock',.55,.12],[HA,'igitt',.85,.2]],{kopf:false,regler:{eyeBlinkLeft:.6,eyeBlinkRight:.6}});B.mimikFolge(t,[[0,'neutral',.6],[SP+.1,'nachdenklich',.8,.2],[HA+.15,'skeptisch',1,.2]],{kopf:false});bA.weht(t);bB.weht(t+1);A.updateMatrixWorld(true);B.updateMatrixWorld(true);
    la.visible=nah;P.forEach(p=>p.rotation.set(0,0,0));
    if(nah){P[0].position.set(PO[0].x,TY+.0195,PO[0].z);P[1].position.set(PO[1].x,TY+.0195,PO[1].z);P.forEach(p=>{p.rotation.x=PI;p.position.y=TY+.0185;p.children[1].visible=false});const c=V(wx(t),TY+.02,.30);setzLappen(c,t,PO);F.position.set(-.02,0,-.26);F.stehen(t,{beugen:.62,kopf:[.12,0,0]});F.schau(c,.7);F.mimik('konzentriert',.8,{t});F.hand('r',V(c.x-.030,TY+.052,c.z-.085),{finger:V(.22,-.10,1),flaeche:V(0,-1,-.05),ellbogen:V(-.8,.3,-.4)});F.finger('r',.06,{spreiz:.35,dau:.10});F.hand('l',V(.24,TY+.028,.12),{finger:V(-.3,-.05,1),flaeche:V(0,-1,0),ellbogen:V(.8,.2,-.4)});F.finger('l',.12,{spreiz:.3});
      A.visible=B.visible=false;dr.setze(V(),{k:0});b.kamera([lerp(.16,.10,t),1.30,.98],[lerp(-.02,.01,t),TY+.075,.26],34,{t,wackeln:.003});b.fokus([0,TY+.03,.30],{blende:.5});return}
    A.visible=B.visible=true;P.forEach(p=>p.children[1].visible=true);
    // Forscherin steht dahinter und drückt beide Platten gleichzeitig auf
    const an=s1(t,SP-.34,SP-.02),pr=.003*sin(t*9)*an;F.position.set(0,0,-.44);F.stehen(t,{beugen:.46+.08*an,kopf:[.05,0,0]});const pa=armPunkt(A,'l',.52),pb=armPunkt(B,'r',.52);[[pa,P[0],'r',-1],[pb,P[1],'l',1]].forEach(([q,p,n,s])=>{const o=q.clone().add(V(0,.030,0)),h=o.clone().add(V(-s*.03,.13,-.03));p.position.copy(h.lerp(o,an)).y+=pr;p.rotation.set(0,0,0);const gr=p.position.clone().add(V(0,.062,0));greif(F,n,gr,{finger:V(s*.42,-.62,.70),flaeche:V(-s*.10,-.62,-.55),ellbogen:V(s*.9,.15,-.3)},{f:.52})});
    F.schauFolge(t,[[0,A.kopf.getWorldPosition(V()),.6],[HA+.20,B.kopf.getWorldPosition(V()),.6,.3],[NA+.2,V(.05,1.5,2.5),.6,.3]]);F.mimikFolge(t,[[0,'konzentriert',.7],[HA,'neugierig',1,.25],[NA+.25,'schmunzeln',1,.3]],{kopf:false});
    dr.setze(A.kopf.localToWorld(V(0,.120,0)),{t,k:feder(t,HA+.06,2.2,5),hoehe:.012});
    kamBahn(b,t,[[SCH,[.05,1.66,1.75],[.0,.80,.02],44],[SP+.1,[.03,1.78,2.0],[.0,.80,-.12],46],[D,[.0,1.76,1.90],[.0,.83,-.12],46]]);b.fokus([0,1.05,-.1],{blende:.15})}}};
export const nurKalt={name:'nur-kalt',ab:{satz:12,wort:'dabei'},bau(b){const S=besetzung(b),{A,B,F,bA,bB,P}=S;const KA=b.zeit(12,'kalt'),D=b.dauer;const dr=tropfen(b,{r:.044});const hy=bA.position.y;
  const tu=tuch(b,{x:0,b:.13,h:.15,y0:0,z0:0,mat:(()=>{const m=b.mat('#fbfaf6',{rau:.95});m.side=T.DoubleSide;return m})(),klammern:[.5],saat:3,form:v=>{const k=.10+.40*Math.min(1,v*1.7);return[.5-k,.5+k]},nx:24,ny:20});
  dunst(b,(i,t)=>{const q=P[0].position,o=V(0,-.0,0);return Object.assign(V(q.x,q.y,q.z),{k:1.2})},34);
  return t=>{sitzt(A,t+3);sitzt(B,t+4);armAuf(A,'l',-.215);armAuf(B,'r',.215);B.hand('l',V(XB+.17,TY+.025,.06),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0)});B.finger('l',.22);
    // A schiebt die Augenbinde hoch
    const he=s1(t,.10,.42),wg=s1(t,.62,.95);bA.position.y=hy+.046*he;bA.rotation.x=-.16*he;bA.scale.setScalar(lerp(1,.95,he));A.schauFolge(t,[[0,V(XA+.1,1.05,1.2),.4],[.34,V(-.16,1.12,.25),.75,.25],[KA+.10,V(-.12,1.02,.25),.75,.25],[KA+.55,V(.0,1.35,1.8),.6,.3]]);A.mimikFolge(t,[[0,'igitt',.8],[.34,'ueberrascht',1.1,.12],[KA+.12,'schock',.8,.15],[KA+.55,'lachen',.9,.25]],{kopf:false});A.updateMatrixWorld(true);
    const st=A.kopf.localToWorld(V(-.045,.030,.105)),rt=V(XA-.17,TY+.025,.06);greif(A,'r',rt.clone().lerp(st,s1(t,-.12,.14)).lerp(rt,wg).add(V(0,.05*he*(1-wg),0)),{finger:V(.35,-.05,1).lerp(V(.35,.88,-.10),s1(t,-.12,.14)*(1-wg)),flaeche:V(0,-1,0).lerp(V(.25,-.1,-1),s1(t,-.12,.14)*(1-wg)),ellbogen:V(-.8,-.5,.2)},{f:.5});
    B.schau(V(XB-.15,1.05,1.4),.4);B.mimik('schmunzeln',.9,{t});bA.weht(t);bB.weht(t+1);
    F.position.set(.05,0,-.48);F.stehen(t+2,{beugen:.40-.12*s1(t,.35,.7),kopf:[0,0,.04]});const pa=armPunkt(A,'l',.52);
    // links tupft das Tuch und hält es hoch, rechts hält die Platte daneben
    const tp=s1(t,.24,.52),tz=V(-.02,1.10+.012*sin(t*16)*(1-tp),.02).lerp(V(.055,1.30,.02),tp);greif(F,'l',tz,{finger:V(-.70,-.30,.62),flaeche:V(-.2,-.7,-.5),ellbogen:V(.9,-.2,-.2)},{f:.55});F.updateMatrixWorld(true);const g=mitte(F,'l');tu.position.copy(g).add(V(0,.004,.0));tu.setze(t,.10+.05*sin(t*7),.2);
    const pz=s1(t,KA-.34,KA-.04),po=V(-.13,.98,-.02).lerp(V(-.135,1.075,.055),pz);P[0].position.copy(po);P[0].rotation.set(lerp(0,.85,pz),.15*pz,0);P[0].updateMatrixWorld(true);const gr=P[0].localToWorld(V(0,.062,0));greif(F,'r',gr,{finger:V(-.42,-.50,.75).lerp(V(-.35,.05,.95),pz),flaeche:V(.10,-.62,-.55).lerp(V(.15,-1,-.1),pz),ellbogen:V(-.7,-.2,-.5)},{f:.52});P[1].position.set(.10,TY+.0065,.40);
    F.schau(A.kopf.getWorldPosition(V()),.6);F.mimikFolge(t,[[0,'schmunzeln',1],[KA,'freude',.8,.25]],{kopf:false});
    dr.setze(A.kopf.localToWorld(V(0,.120,0)),{t,k:1,platz:t-(KA+.12),hoehe:.012+.05*he});
    kamBahn(b,t,[[0,[.02,1.46,1.80],[-.13,1.02,-.05],40],[KA,[-.02,1.45,1.68],[-.12,1.05,-.05],39],[D,[-.06,1.42,1.52],[-.15,1.09,-.05],39]]);b.fokus([-.2,1.15,.0],{blende:.35})}}};
