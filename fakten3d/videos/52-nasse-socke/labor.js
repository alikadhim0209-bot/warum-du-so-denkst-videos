// Der Versuch: trockene, kalte Platte auf dem Unterarm, Augen verbunden. Die eine fühlt Nässe, die andere nicht.
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import * as W from 'welt';
import {frauA,frauB,forscherin,greif,kapseln,mitte,feder,PI,s1} from './figuren.js';
import {kamBahn} from './garten.js';
import {augenbinde} from './binde.js';
import {tropfen} from './socke.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs;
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
// Kühlplatte aus Metall: flach, bereift, mit Bügelgriff aus Metall. Bügel quer zu den Fingern (dreh)
export function platte(b,dreh=0){const g=new T.Group();b.add(g);const me=b.mat('#bfe0f2',{metall:.75,rau:.30}),st=b.mat('#d5dde2',{metall:1,rau:.22}),gu=b.mat('#2f6f9a',{rau:.5});b.quader(.100,.010,.086,me,[0,.005,0],null,{r:.004,eltern:g});const h=new T.Group();h.rotation.y=dreh;g.add(h);
  b.rohr([V(-.040,.008,0),V(-.041,.040,0),V(-.034,.057,0),V(-.018,.062,0),V(.018,.062,0),V(.034,.057,0),V(.041,.040,0),V(.040,.008,0)],.0055,st,{seg:44,eltern:h});b.zylinder(.0088,.052,gu,[0,.062,0],[0,0,-PI/2],{seg:18,eltern:h});for(const s of [-1,1])b.zylinder(.011,.005,st,[s*.040,.009,0],null,{seg:18,eltern:h});
  return g}
// Geschirrtuch: weiß mit rotem Karo
const karoTuch=()=>malTex('n52-geschirrtuch',512,512,(g,w,h)=>{g.fillStyle='#fdfcf8';g.fillRect(0,0,w,h);g.fillStyle='#d2473a';g.globalAlpha=.62;for(let i=0;i<8;i++){g.fillRect((i+.3)*w/8,0,w/8*.30,h);g.fillRect(0,(i+.3)*h/8,w,h/8*.30)}g.globalAlpha=1;for(let i=0;i<3000;i++){g.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(60,40,30,.05)';g.fillRect(zufall(i,1)*w,zufall(i,2)*h,2,2)}});
const tuchStoff=b=>{const m=b.stoff('leinen',{wdh:[3,3],farbe:'#ffffff',side:T.DoubleSide,rau:.95});m.map=karoTuch();m.shadowSide=T.DoubleSide;return m};
// In der Mitte gefasstes Tuch: fällt in weichen Falten aus der Hand, Zipfel hängen tiefer. bau 0 = hängt, 1 = Bausch zum Tupfen
function handtuch(b){const NU=112,NV=40,n=(NU+1)*(NV+1),g=new T.BufferGeometry(),P=new Float32Array(n*3),UV=new Float32Array(n*2),I=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const k=j*(NU+1)+i,a=i/NU*2*PI,q=1/Math.max(abs(cos(a)),abs(sin(a))),v=j/NV;UV[k*2]=.5+.5*v*cos(a)*q;UV[k*2+1]=.5+.5*v*sin(a)*q}for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,d=a+NU+1;I.push(a,d,a+1,d,d+1,a+1)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.BufferAttribute(UV,2));g.setIndex(I);const m=b.netz(g,tuchStoff(b));m.frustumCulled=false;const p=V(),no=g.attributes.normal.array,ba=V(),oa=V();
  // o: g Griffpunkt, bau, schw Pendelwinkel, stoss = Kapseln [A,B,r], in die der Stoff nicht eindringt
  m.setze=(t,{g:G,bau=0,schw=0,stoss=[]})=>{for(let i=0;i<=NU;i++){const a=(i%NU)/NU*2*PI,zi=Math.pow(abs(sin(a*2+PI/2*0)),1.0),eck=Math.pow(abs(sin(2*a)),1.6),fa=cos(a*7+.6*sin(a*2))*.55+.28*cos(a*11+1.7)+.17*cos(a*4+.5);for(let j=0;j<=NV;j++){const v=j/NV,k=(j*(NU+1)+i)*3;
      // oben steht ein kleiner Zipfel aus der Faust, dann durch den Griff, dann nach außen
      const kopf=stufe(.20,.0,v),vh=Math.max(0,(v-.20)/.80),rH=.009+.016*Math.sin(PI*clamp(v/.20))*(v<.20?1:0)+.052*Math.pow(vh,.80),yH=v<.20?.030*(1-v/.20)*(1+.25*fa):-(.150+.030*eck)*Math.pow(vh,.96);
      const rB=.009+.014*Math.sin(PI*clamp(v/.20))*(v<.20?1:0)+(.052+.010*eck)*Math.sin(PI*.5*clamp(vh*1.25))-.018*stufe(.8,1,vh),yB=v<.20?yH:-.062*Math.sin(PI*.5*clamp(vh*1.5))+.030*stufe(.70,1,vh)*(.6+.4*fa);
      const f=1+fa*lerp(.46,.24,bau)*stufe(.10,.55,v),r=lerp(rH,rB,bau)*f,y=lerp(yH,yB,bau)+.004*fa*vh,w=schw*vh*vh;p.set(cos(a)*r,y,sin(a)*r*.80);p.x-=y*sin(w)*1.0;p.add(G);
      for(const [A,B,R] of stoss){ba.subVectors(B,A);oa.subVectors(p,A);const u=clamp(oa.dot(ba)/ba.dot(ba));ba.multiplyScalar(u).add(A);oa.subVectors(p,ba);const l=oa.length(),z=R+.003+.004*(1+fa);if(l<z)p.addScaledVector(oa,(z-l)/Math.max(l,1e-4))}
      P[k]=p.x;P[k+1]=p.y;P[k+2]=p.z}}g.attributes.position.needsUpdate=true;g.computeVertexNormals();for(let j=0;j<=NV;j++){const a=j*(NU+1)*3,z=a+NU*3;for(let e=0;e<3;e++){const s=no[a+e]+no[z+e];no[a+e]=no[z+e]=s/2}}};return m}
const dunst=(b,wo,n=26)=>b.teilchen(n,'ballen',(i,t)=>{const q=wo(i,t);if(!q)return null;const L=.9,a=((t/L+zufall(i))%1+1)%1,w=zufall(i,2)*6.3;return{p:[q.x+cos(w)*(.035+.05*a),q.y+.004-.045*a*a,q.z+sin(w)*(.03+.05*a)],s:.012+.030*a,r:w+a,a:.16*sin(a*PI)*(q.k??1),e:.4,c:[.86,.94,1]}},{boden:null});
const licht=b=>{b.umgebung('labor',{staerke:.5});b.licht({sonne:[-3.0,3.6,3.0],farbe:'#fff2dc',staerke:1.9,umgebung:.55,weite:2.4,ziel:[0,.9,0],weich:7,kante:.6});b.aufheller(.5);b.look('klar',{farbtreu:.7,bloom:.3})};
const XA=-.40,XB=.40,ZS=-.26;
const sitzt=(m,t,o={})=>{m.sitzen(t,.50,{beugen:.10,...o})};
// Unterarm auf dem Tisch, Handfläche oben. innen = Seite zur Mitte
const armAuf=(m,n,x,o={})=>{const s=n==='l'?1:-1;m.hand(n,V(x,TY+.040,.185),{finger:V(-s*.10,.02,1),flaeche:V(0,1,.05),ellbogen:V(x+s*.02,-.5,-.6).sub(V(x,0,0)).add(V(s*.25,0,0))});m.finger(n,.30,{dau:.15,zei:.24,kle:.36,...o})};
const armPunkt=(m,n,u=.55)=>{const a=m.k['ua_'+n].getWorldPosition(V()),b=m.k['ha_'+n].getWorldPosition(V());return a.lerp(b,u)};
function besetzung(b){licht(b);raum(b,{licht:false});const A=frauA(),B=frauB(),F=forscherin();b.add(A,B,F);A.position.set(XA,0,ZS);B.position.set(XB,0,ZS);F.position.set(0,0,-.70);const bA=augenbinde(A,'#2d3f63'),bB=augenbinde(B,'#5b2f4a');const P=[platte(b,-.54),platte(b,.54)];
  const st=b.stoff('holz',{meter:true,farbe:'#8a5a34'});for(const x of [XA,XB])b.zylinder(.17,.05,st,[x,.475,ZS-.02],null,{});return{A,B,F,bA,bB,P}}
// kalter Dunst fließt von den Platten nach unten
export const versuch={name:'versuch',ab:{satz:12},bau(b){const S=besetzung(b),{A,B,F,bA,bB,P}=S;const SP=b.zeit(12,'spürte'),HA=b.zeit(12,'Hälfte'),NA=b.zeit(12,'Nässe'),D=b.dauer,SCH=b.zeit(12,'Versuch')+.10;const dr=tropfen(b,{r:.044});
  // Wischtuch auf den Platten
  const LN=30,lg=new T.PlaneGeometry(1,1,LN,LN),lm=tuchStoff(b),la=b.netz(lg,lm);la.frustumCulled=false;lm.side=T.DoubleSide;const setzLappen=(c,t,PL)=>{const p=lg.attributes.position;for(let j=0;j<=LN;j++)for(let i=0;i<=LN;i++){const u=i/LN-.5,v=j/LN-.5,x=c.x+u*.21*(1-.12*Math.abs(v)),z=c.z+v*.18+.012*sin(u*14);let y=TY+.0095;for(const q of PL){const dx=Math.max(0,Math.abs(x-q.x)-.040),dz=Math.max(0,Math.abs(z-q.z)-.036);y=Math.max(y,TY+.0035+.0165*stufe(.035,.0,Math.hypot(dx,dz)))}const r=Math.hypot(u,v),fa=(.006*sin(u*38+v*9+3)+.005*sin(v*31-u*12)+.004*sin((u+v)*52))*stufe(.12,.45,r)+.012*stufe(.36,.5,Math.max(Math.abs(u),Math.abs(v)))*(.5+.5*sin(u*21+v*17+t*3));p.setXYZ(j*(LN+1)+i,x,y+Math.max(0,fa)+.0015,z)}p.needsUpdate=true;lg.computeVertexNormals()};
  // Wasserperlen auf den Platten, das Tuch nimmt sie mit
  const PO=[V(-.075,TY,.30),V(.075,TY,.30)];const wx=t=>lerp(-.205,.25,stufe(.06,.74,t))+.010*sin(t*24);const perl=b.viele(56,new T.SphereGeometry(1,12,8,0,2*PI,0,PI/2),new T.MeshPhysicalMaterial({color:'#cfe6f2',roughness:.03,transparent:true,opacity:.65,envMapIntensity:2.4,clearcoat:1}),(i,t)=>{if(t>=SCH)return null;const q=PO[i%2],x=q.x+(zufall(i,1)-.5)*.070,z=q.z+(zufall(i,2)-.5)*.060;if(x<wx(t)+.085)return null;const s=.0022+.0034*zufall(i,3);return{p:[x,TY+.0185,z],s:[s,s*.62,s]}},{schatten:false});
  dunst(b,(i,t)=>{const k=i%2;if(t<SCH){const q=PO[k];return V(q.x,TY+.02,q.z)}const q=P[k].position;return V(q.x,q.y,q.z)},36);
  return t=>{const nah=t<SCH,u=t-SCH;perl.setze(t);sitzt(A,t);sitzt(B,t+1.7);armAuf(A,'l',-.215);armAuf(B,'r',.215);A.hand('r',V(XA-.17,TY+.025,.06),{finger:V(.35,-.05,1),flaeche:V(0,-1,0)});A.finger('r',.22);B.hand('l',V(XB+.17,TY+.025,.06),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0)});B.finger('l',.22);
    const hoch=s1(t,HA-.05,HA+.16),nein=s1(t,HA+.22,HA+.42);A.schau(V(XA+.12,1.05,1.4),.4);B.schau(V(XB-.15,1.05,1.4),.4);const wk=.34*sin((t-HA-.22)*2*PI*1.75)*nein;B.kopf.rotation.y+=wk*.5;B.k.kopf.rotation.y+=wk*.5;A.k.kopf.rotation.x-=.10*hoch;
    A.mimikFolge(t,[[0,'neutral',.6],[SP-.02,'schock',.55,.12],[HA,'igitt',.85,.2]],{kopf:false,regler:{eyeBlinkLeft:.6,eyeBlinkRight:.6}});B.mimikFolge(t,[[0,'neutral',.6],[SP+.1,'nachdenklich',.8,.2],[HA+.15,'skeptisch',1,.2]],{kopf:false});bA.weht(t);bB.weht(t+1);A.updateMatrixWorld(true);B.updateMatrixWorld(true);
    la.visible=nah;P.forEach(p=>p.rotation.set(0,0,0));
    if(nah){P[0].position.set(PO[0].x,TY+.0195,PO[0].z);P[1].position.set(PO[1].x,TY+.0195,PO[1].z);P.forEach(p=>{p.rotation.x=PI;p.position.y=TY+.0185;p.children[1].visible=false});const c=V(wx(t),TY+.02,.30);setzLappen(c,t,PO);F.position.set(-.13+.58*(wx(t)+.205),0,-.24);F.stehen(t,{beugen:.62,kopf:[.12,0,0]});F.schau(c,.7);F.mimik('konzentriert',.8,{t});F.hand('r',V(c.x-.030,TY+.052,c.z-.085),{finger:V(.22,-.10,1),flaeche:V(0,-1,-.05),ellbogen:V(-.8,.3,-.4)});F.finger('r',.06,{spreiz:.35,dau:.10});F.hand('l',F._p(.27,.80,.10),{finger:F._r_(.1,-1,.2),flaeche:F._r_(-1,0,0)});F.finger('l',.3);
      A.visible=B.visible=false;dr.setze(V(),{k:0});b.kamera([lerp(.16,.10,t),1.30,.98],[lerp(-.02,.01,t),TY+.075,.26],34,{t,wackeln:.003});b.fokus([0,TY+.03,.30],{blende:.5});return}
    A.visible=B.visible=true;P.forEach(p=>p.children[1].visible=true);
    // Forscherin steht dahinter und drückt beide Platten gleichzeitig auf
    const an=s1(t,SP-.34,SP-.02),pr=.003*sin(t*9)*an;F.position.set(0,0,-.44);F.stehen(t,{beugen:.46+.08*an,kopf:[.05,0,0]});const pa=armPunkt(A,'l',.52),pb=armPunkt(B,'r',.52);[[pa,P[0],'r',-1],[pb,P[1],'l',1]].forEach(([q,p,n,s])=>{const o=q.clone().add(V(0,.030,0)),h=o.clone().add(V(-s*.03,.13,-.03));p.position.copy(h.lerp(o,an)).y+=pr;p.rotation.set(0,0,0);const gr=p.position.clone().add(V(0,.062,0));greif(F,n,gr,{finger:V(s*.42,-.62,.70),flaeche:V(-s*.10,-.62,-.55),ellbogen:V(s*.9,.15,-.3)},{f:.52})});
    F.schauFolge(t,[[0,A.kopf.getWorldPosition(V()),.6],[HA+.20,B.kopf.getWorldPosition(V()),.6,.3],[NA+.2,V(.05,1.5,2.5),.6,.3]]);F.mimikFolge(t,[[0,'konzentriert',.7],[HA,'neugierig',1,.25],[NA+.25,'schmunzeln',1,.3]],{kopf:false});
    dr.setze(A.kopf.localToWorld(V(0,.120,0)),{t,k:feder(t,HA+.06,2.2,5),hoehe:.012});
    kamBahn(b,t,[[SCH,[.05,1.66,1.75],[.0,.80,.02],44],[SP+.1,[.03,1.78,2.0],[.0,.80,-.12],46],[D,[.0,1.76,1.90],[.0,.83,-.12],46]]);b.fokus([0,1.05,-.1],{blende:.15})}}};
export const nurKalt={name:'nur-kalt',ab:{satz:12,wort:'dabei'},bau(b){const S=besetzung(b),{A,B,F,bA,bB,P}=S;const KA=b.zeit(12,'kalt'),D=b.dauer;const dr=tropfen(b,{r:.044});const hy=bA.position.y;
  const tu=handtuch(b);
  dunst(b,(i,t)=>{const q=P[i%2].position;return Object.assign(V(q.x,q.y,q.z),{k:1.2})},56);
  return t=>{sitzt(A,t+3);sitzt(B,t+4);armAuf(A,'l',-.215);armAuf(B,'r',.215);B.hand('l',V(XB+.17,TY+.025,.06),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0)});B.finger('l',.22);
    // A schiebt die Augenbinde hoch
    const he=s1(t,.10,.42),wg=s1(t,.62,.95);bA.position.y=hy+.046*he;bA.rotation.x=-.16*he;bA.scale.setScalar(lerp(1,.95,he));A.schauFolge(t,[[0,V(XA+.1,1.05,1.2),.4],[.34,V(-.16,1.12,.25),.75,.25],[KA+.10,V(-.12,1.02,.25),.75,.25],[KA+.55,V(.0,1.35,1.8),.6,.3]]);A.mimikFolge(t,[[0,'igitt',.8],[.34,'ueberrascht',1.1,.12],[KA+.12,'schock',.8,.15],[KA+.55,'lachen',.9,.25]],{kopf:false});A.updateMatrixWorld(true);
    const st=A.kopf.localToWorld(V(-.045,.030,.105)),rt=V(XA-.17,TY+.025,.06);greif(A,'r',rt.clone().lerp(st,s1(t,-.12,.14)).lerp(rt,wg).add(V(0,.05*he*(1-wg),0)),{finger:V(.35,-.05,1).lerp(V(.35,.88,-.10),s1(t,-.12,.14)*(1-wg)),flaeche:V(0,-1,0).lerp(V(.25,-.1,-1),s1(t,-.12,.14)*(1-wg)),ellbogen:V(-.8,-.5,.2)},{f:.5});
    B.schau(V(XB-.15,1.05,1.4),.4);B.mimik('schmunzeln',.9,{t});bA.weht(t);bB.weht(t+1);
    // rechts tupft sie die Stelle auf dem Arm ab und hält das trockene Tuch dann hoch, links hält sie die Kühlplatte
    const tp=s1(t,KA-.36,KA-.02),bg=s1(t,KA-.40,KA+.05);F.position.set(lerp(.03,.05,bg),0,lerp(-.42,-.46,bg));F.rotation.y=lerp(-.22,-.05,bg);F.stehen(t+2,{beugen:lerp(.46,.28,bg),kopf:[0,0,.04]});
    const el=A.k.ua_l.getWorldPosition(V()),hg=A.k.ha_l.getWorldPosition(V()),pa=el.clone().lerp(hg,.40),druck=.010*Math.abs(sin(t*15))*(1-tp);const tz=pa.clone().add(V(.010*sin(t*7.5)*(1-tp),.082+druck,0)).lerp(V(-.085,1.215,.16),tp);tz.y+=.05*sin(PI*tp)*0;
    greif(F,'r',tz,{finger:V(.10,-.80,.58).lerp(V(-.18,.02,.98),tp),flaeche:V(.55,-.45,-.60).lerp(V(.35,-.92,-.05),tp),ellbogen:V(-.85,.05,-.35)},{f:.60});F.updateMatrixWorld(true);const g=mitte(F,'r');tu.setze(t,{g,bau:1-tp,schw:.30*Math.exp(-Math.max(0,t-KA)*3)*sin((t-KA)*10)*tp+.04*sin(t*3),stoss:tp<.75?[[el,hg,.036]]:[]});
    const po=V(.165,1.045+.006*sin(t*2.4),.10);P[1].position.copy(po);P[1].rotation.set(.62,-.10,-.05);P[1].updateMatrixWorld(true);const gr=P[1].localToWorld(V(0,.062,0));greif(F,'l',gr,{finger:V(-.38,-.10,.92),flaeche:V(-.12,-.95,-.30),ellbogen:V(.85,-.15,-.4)},{f:.56});P[0].position.set(.04,TY+.0065,.42);P[0].rotation.y=.35;
    F.schau(A.kopf.getWorldPosition(V()),.6);F.mimikFolge(t,[[0,'schmunzeln',1],[KA,'freude',.8,.25]],{kopf:false});
    dr.setze(A.kopf.localToWorld(V(0,.120,0)),{t,k:1,platz:t-(KA+.12),hoehe:.012+.05*he});
    kamBahn(b,t,[[0,[.02,1.46,1.80],[-.13,.985,-.05],41],[KA,[-.02,1.45,1.68],[-.12,1.05,-.05],39],[D,[-.06,1.42,1.52],[-.15,1.09,-.05],39]]);b.fokus([-.2,1.15,.0],{blende:.35})}}};
