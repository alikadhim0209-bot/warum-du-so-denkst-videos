// Treppenhaus in zwei Fassungen mit genau derselben Geometrie: 'theo' (Honigholz, Altrosa, Eisenstäbe) und 'anton' (blaue Wände, helles Holz, Umzugskisten)
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {bau,gr,netz,ph,karton} from './dinge.js';
const {PI,sin,cos,abs}=Math;
export const SH=.17,ST=.28,Z0=-.35,XL=-1.0,XR=.12,NS=6,ZW=-1.0,TX=.74,TB=.35,TH=2.04,ZB=-3.05,HP=SH*NS;// Stufenhöhe/-tiefe, erste Stufe, Treppe links/rechts, Türwand, Tür Mitte/halbe Breite/Höhe, Rückwand, Podesthöhe
export const SCH1=V(.275,1.14,ZW+.012),SCH2=V(XL+.012,1.24,.02),NTX=-.15,NTB=.30;
export const stufeOben=i=>V(-.43,SH*i,Z0-ST*(i-.5));// Mitte der i-ten Stufe (1..6)
const ART={theo:{wand:'#cf9f86',sockel:'#6d4128',sockel2:'#7f4d30',leiste:'#54301c',boden:'terrazzo:#a8937c',stufe:'holz:#b9783c',setz:'holz:#8f5a2e',lauf:'#2f5a4c',stab:'eisen:#2b2a2c',hand:'holz:#7a4426',tuer:'seide:#3f6b58',tuer2:'seide:#36604e',rahmen:'seide:#efe3cf',ntuer:'seide:#8a3f34',schirm:'#ffd9a0',lampe:'#ffc98a',decke:'#ead9c6'},
 anton:{wand:'#5f8db8',sockel:'#dfe7ec',sockel2:'#cfdae2',leiste:'#b3c2cd',boden:'dielen:#8d8a86',stufe:'holz:#d9c6a4',setz:'seide:#eef1f2',lauf:null,stab:'seide:#f2f4f4',hand:'holz:#c9a878',tuer:'seide:#e7ecee',tuer2:'seide:#d6dfe4',rahmen:'seide:#f6f7f7',ntuer:'seide:#d99a3a',schirm:'#ffe0b0',lampe:'#ffd29a',decke:'#e6edf1'}};
function tuerblatt(Q,w,h,F,D,griff){Q.q(w,h-.012,.044,F,[-w/2,.008,0],null,{r:.005});for(const z of [-1,1])for(const [y,hh] of [[.16,.56],[.92,.98]]){Q.q(w-.20,hh,.006,D,[-w/2,y,z*.0232],null,{r:.004});for(const e of [-1,1]){Q.q(.014,hh,.012,F,[-w/2+e*(w-.20)/2,y,z*.0235],null,{r:.003});Q.q(w-.20,.014,.012,F,[-w/2,y+(e>0?hh-.007:-.007),z*.0235],null,{r:.003})}}const x=-w+.065,g='gold:#c79a4a';for(const z of [-1,1]){Q.q(.038,.17,.007,g,[x,.94,z*.025],null,{r:.007});Q.stab([x,1.04,z*.025],[x,1.04,z*.064],.009,g);Q.rohr([[x,1.04,z*.062],[x+.05,1.042,z*.066],[x+.115,1.036,z*.062]],.0088,g,{seg:12,rund:14})}Q.kug(.012,g,[-w/2,1.52,.026],{seg:14})}
export function treppe(b,{art='theo',nachbar=false,licht=true}={}){const A=ART[art],an=art==='anton',O={};const h=4.3,wm='wand:'+A.wand;let tI,tN;
  const g=bau(b,null,B=>{
    B.boden(3.6,4.2,A.boden,[.2,0,1.05]);
    // linke Wand mit Sockel, schräg an der Treppe entlang
    const zl=3.2,L=zl-ZB;B.q(.06,h,L,wm,[XL-.03,0,(zl+ZB)/2],null,{r:.001});B.q(.016,1.02,zl-Z0,'seide:'+A.sockel,[XL+.006,0,(zl+Z0)/2],null,{r:.003});B.q(.030,.036,zl-Z0,'seide:'+A.leiste,[XL+.013,1.02,(zl+Z0)/2],null,{r:.006});B.q(.026,.13,zl-Z0,'seide:'+A.leiste,[XL+.012,0,(zl+Z0)/2],null,{r:.005});
    for(let i=0;i<5;i++)B.q(.012,.70,.42,'seide:'+A.sockel2,[XL+.013,.22,.02+i*.60],null,{r:.004});
    const S=[[Z0,0],[Z0,1.02],[Z0-ST*NS,1.02+HP],[ZB,1.02+HP],[ZB,HP-.05],[Z0-ST*NS,HP-.05]];B.in([XL+.014,0,0],[0,PI/2,0],1,()=>{B.form(S.map(([z,y])=>[-z,y]),.004,'seide:'+A.sockel,[0,0,-.014],null,{fase:.001})});
    B.stab([XL+.016,1.035,Z0],[XL+.016,1.035+HP,Z0-ST*NS],.017,'seide:'+A.leiste);B.stab([XL+.016,1.035+HP,Z0-ST*NS],[XL+.016,1.035+HP,ZB],.017,'seide:'+A.leiste);
    // Stufen
    const w=XR-XL,xm=(XR+XL)/2;for(let i=1;i<=NS;i++){const y=SH*i,z=Z0-ST*(i-1),d=i===NS?(z-ZB):ST;B.q(w-.0,.034,d+.026,A.stufe,[xm,y-.034,z-d/2+.013],null,{r:.010});B.q(w-.004,SH-.034,.02,A.setz,[xm,y-SH,z-.012],null,{r:.002});if(A.lauf){B.q(.66,.006,d+.012,'stoff:'+A.lauf,[xm-.02,y,z-d/2+.018],null,{r:.002});B.q(.66,SH-.030,.006,'stoff:'+A.lauf,[xm-.02,y-SH+.004,z-.000],null,{r:.002});B.q(.58,.0068,d+.0125,'stoff:#3d6d5c',[xm-.02,y,z-d/2+.018],null,{r:.002});B.stab([xm-.38,y-SH+.012,z+.008],[xm+.34,y-SH+.012,z+.008],.005,'gold:#c79a4a')}}
    // Wange rechts und Geländer
    const zg=Z0-ST*NS;B.in([XR+.03,0,0],[0,PI/2,0],1,()=>B.form([[-Z0-.02,0],[-Z0-.02,SH+.03],[-zg,HP+.05],[-ZB,HP+.05],[-ZB,0]],.034,an?'seide:#e9eeef':'holz:#8a5530',[0,0,-.017],null,{fase:.004}));
    const xg=XR+.03,hl=.90;for(let i=0;i<NS*2;i++){const z=Z0-.07-i*ST/2;if(z<ZW-.02)break;const y0=.05+SH*(Z0-z)/ST+SH*.6,y1=hl+SH+SH*(Z0-z)/ST-.02;if(an)B.dreh([[.012,0],[.017,.10],[.011,.22],[.019,.36],[.011,.52],[.015,.70],[.010,y1-y0]],A.stab,[xg,y0,z],null,{seg:16,glatt:2});else{B.stab([xg,y0,z],[xg,y1,z],.0085,A.stab);if(i%2)B.rohr(Array.from({length:22},(_,k)=>{const a=k/21*2.6*PI,r=.046*(1-k/26);return[xg,y0+.40+sin(a)*r,z+cos(a)*r]}),.0048,A.stab,{seg:40,rund:6});else B.kug(.017,A.stab,[xg,y0+.42,z],{seg:12})}}
    B.rohr([[xg,hl+SH-.06,Z0+.06],[xg,hl+SH-.01,Z0-.02],[xg,hl+SH+SH*(-ZW+Z0)/ST,ZW+.0]].map(p=>p),.027,A.hand,{seg:30,rund:18});
    const nz=Z0+.075;if(an){B.q(.085,1.02,.085,'seide:#eef1f2',[xg,0,nz],null,{r:.008});B.q(.11,.03,.11,A.hand,[xg,1.02,nz],null,{r:.008});B.kug(.045,A.hand,[xg,1.09,nz],{seg:22})}else B.dreh([[.052,0],[.055,.06],[.040,.09],[.044,.20],[.030,.30],[.046,.48],[.030,.70],[.034,.86],[.050,.92],[.050,1.0],[.030,1.02],[.022,1.05],[.052,1.10],[.044,1.16],[.020,1.19],[0,1.195]],A.hand,[xg,0,nz],null,{seg:32});
    // Türwand rechts hinten mit Tür
    const xw=XR+.06,xe=2.0;for(const [x0,x1,y0,y1] of [[xw,TX-TB-.01,0,h],[TX+TB+.01,xe,0,h],[TX-TB-.01,TX+TB+.01,TH+.01,h]])B.q(x1-x0,y1-y0,.08,wm,[(x0+x1)/2,y0,ZW-.04],null,{r:.001});B.q(.06,h,ZW-ZB,wm,[xw+.03,0,(ZW+ZB)/2],null,{r:.001});
    for(const [x0,x1] of [[xw,TX-TB-.075],[TX+TB+.075,xe]]){B.q(x1-x0,1.02,.014,'seide:'+A.sockel,[(x0+x1)/2,0,ZW+.004],null,{r:.003});B.q(x1-x0,.036,.028,'seide:'+A.leiste,[(x0+x1)/2,1.02,ZW+.012],null,{r:.006});B.q(x1-x0,.13,.026,'seide:'+A.leiste,[(x0+x1)/2,0,ZW+.012],null,{r:.005})}
    for(const s of [-1,1])B.q(.070,TH+.07,.028,A.rahmen,[TX+s*(TB+.035),0,ZW+.012],null,{r:.007});B.q(TB*2+.14,.07,.028,A.rahmen,[TX,TH,ZW+.012],null,{r:.007});B.q(TB*2,.010,.10,'holz:#7a4a2a',[TX,0,ZW-.05],null,{r:.003});
    B.q(.56,.012,.36,'teppich:'+(an?'#4c5a66':'#7a4a34'),[TX,0,ZW+.26],null,{r:.004});B.q(.50,.014,.30,'teppich:'+(an?'#5d6d7a':'#96603f'),[TX,0,ZW+.26],null,{r:.004});
    // Klingel, Hausnummernlos; kleines Kranzchen
    B.zyl(.020,.012,'gold:#c79a4a',[TX-TB-.095,1.36,ZW+.004],[PI/2,0,0],{seg:22});B.zyl(.010,.014,'porzellan:#f4f0e4',[TX-TB-.095,1.36,ZW+.010],[PI/2,0,0],{seg:18});
    tI=B.teil('tuer',[TX+TB-.004,0,ZW-.06],0,Q=>tuerblatt(Q,TB*2-.010,TH,A.tuer,A.tuer2));
    // Flur hinter der Tür: warm, mit Garderobe
    if(!an){B.q(1.5,h,.05,'wand:#e2c79c',[TX,0,ZW-1.45],null,{r:.001});B.q(.05,h,1.4,'wand:#d9bb8e',[TX+.72,0,ZW-.75],null,{r:.001});B.q(1.3,.02,1.4,'dielen:#a87444',[TX,-.012,ZW-.75]);W.bilderrahmen(B,{pos:[TX-.05,1.55,ZW-1.42],b:.34,h:.42,motiv:2,rahmen:'holz:#d9a860'});B.kug(.07,'leucht:#ffd9a2',[TX+.30,2.2,ZW-1.0],{seg:18});B.q(.40,.03,.03,'holz:#8a5530',[TX-.15,1.10,ZW-1.41],null,{r:.004});for(const [x,c] of [[-.26,'#3f6fa8'],[-.06,'#b8483c']])B.polster(.16,.62,.09,'stoff:'+c,[TX+x-.02,.44,ZW-1.37],null,{r:.04,bauch:.3})}
    // Rückwand am Podest: Nachttfenster, Nachbartür
    const FX=-.735,FW=.40,FY=HP+.95,FH=1.02;for(const [x0,x1,y0,y1] of [[XL,FX-FW/2,0,h],[FX+FW/2,NTX-NTB,0,h],[FX-FW/2,FX+FW/2,0,FY],[FX-FW/2,FX+FW/2,FY+FH,h],[NTX-NTB,NTX+NTB,HP+1.96,h],[NTX+NTB,XR+.1,0,h]])B.q(x1-x0,y1-y0,.08,wm,[(x0+x1)/2,y0,ZB-.04],null,{r:.001});
    B.q(1.16,.95,.012,'seide:'+A.sockel,[-.98+.02,HP,ZB+.004]);
    for(const s of [-1,1])B.q(.034,FH+.06,.06,A.rahmen,[FX+s*(FW/2),FY-.03,ZB+.0],null,{r:.005});for(const y of [FY-.03,FY+FH-.01])B.q(FW+.05,.034,.06,A.rahmen,[FX,y,ZB],null,{r:.005});B.q(.022,FH,.04,A.rahmen,[FX,FY,ZB],null,{r:.004});B.q(FW,.020,.04,A.rahmen,[FX,FY+FH*.62,ZB],null,{r:.004});B.q(FW+.12,.026,.14,A.rahmen,[FX,FY-.055,ZB+.05],null,{r:.006});
    B.in([FX-.06,FY-.03,ZB+.07],null,.5,()=>{W.topf(B,{r:.10,h:.17});W.busch(B,{pos:[0,.14,0],hoehe:.50,karte:'fein',farbe:'#5b8a50',dicht:10})});
    for(const s of [-1,1])B.q(.055,2.02,.030,A.rahmen,[NTX+s*(NTB+.026),HP,ZB+.012],null,{r:.006});B.q(NTB*2+.11,.055,.030,A.rahmen,[NTX,HP+1.96,ZB+.012],null,{r:.006});tN=B.teil('ntuer',[NTX+NTB-.004,HP,ZB-.05],0,Q=>tuerblatt(Q,NTB*2-.010,1.955,A.ntuer,A.ntuer));B.q(.46,.012,.24,'teppich:'+(an?'#c9a25a':'#4a5f8a'),[NTX,HP,ZB+.24],null,{r:.004});
    if(nachbar){B.q(1.2,2.6,.05,'wand:#c9b488',[NTX,HP,ZB-.95],null,{r:.001});B.q(.05,2.6,.9,'wand:#b9a478',[NTX-.5,HP,ZB-.5]);B.q(1.2,.02,.95,'dielen:#8f6238',[NTX,HP-.012,ZB-.5]);B.kug(.06,'leucht:#ffd290',[NTX-.22,HP+1.85,ZB-.75],{seg:16})}
    B.q(3.2,.05,6.4,'wand:'+A.decke,[.4,h,0]);
    // Bilder an der Treppenwand (schräg steigend), Wandleuchte
    [[-.62,1.62,.27,.34,1],[-1.18,1.98,.24,.30,3],[-1.72,2.34,.28,.34,0]].forEach(([z,y,bw,bh,mo])=>B.in([XL+.004,y,z],[0,PI/2,0],1,()=>W.bilderrahmen(B,{b:bw,h:bh,motiv:mo,rahmen:an?'seide:#f4f5f5':'holz:#c99a4e'})));
    if(!an){// Schirmständer, Schuhe, Pflanze
      B.in([1.33,0,ZW+.24],null,1,()=>{W.topf(B,{r:.15,h:.27});W.busch(B,{pos:[0,.23,0],hoehe:.85,karte:'fein',farbe:'#4f7d49',dicht:14})});
      for(const [x,c,r] of [[.27,'#3f6fa8',.1],[.355,'#3f6fa8',-.06]])B.in([x,0,ZW+.15],[0,r,0],1,()=>{B.q(.070,.022,.21,'gummi:#ece8e0',null,null,{r:.010});B.polster(.066,.075,.19,'stoff:'+c,[0,.02,-.005],null,{r:.025,bauch:.3})})}
    else{B.q(.50,.34,.36,'karton:#c08f58',[1.30,0,ZW+.26],[0,.12,0],{r:.004});B.q(.42,.30,.34,'karton:#cfa36c',[1.29,.342,ZW+.26],[0,-.15,0],{r:.004});B.q(.05,.302,.342,'matt:#e2c890',[1.29,.342,ZW+.26],[0,-.15,0],{r:.001})}
    // Hängelampe über der Treppe
    B.stab([-.42,h,-1.55],[-.42,3.20,-1.55],.005,'matt:#2a2420');B.zyl(.05,.05,'gold:#b98b3f',[-.42,3.18,-1.55],null,{seg:24,oben:.02});
    // Wandleuchte rechts über der Türwand
    B.q(.06,.13,.02,'gold:#b98b3f',[.275,1.98,ZW+.008],null,{r:.008});B.stab([.275,2.02,ZW+.01],[.275,2.02,ZW+.09],.008,'gold:#b98b3f');
  },art==='theo'?83:84);
  O.g=g;O.tuer=tI;O.ntuer=tN;const F=c=>{const m=new T.MeshBasicMaterial({color:c,toneMapped:false});m._c=new T.Color(c);return m},lm=F(A.schirm),lm2=F(A.schirm);const K=new T.Mesh(new T.SphereGeometry(.17,40,28),lm);K.position.set(-.42,3.04,-1.55);b.s.add(K);const K2=new T.Mesh(new T.LatheGeometry([[.030,0],[.075,.02],[.085,.10],[.060,.16]].map(p=>new T.Vector2(...p)),32),lm2);lm2.side=T.DoubleSide;K2.position.set(.275,2.03,ZW+.09);b.s.add(K2);
  // Nachthimmel hinter dem Fenster
  const nt=malTex('nacht83',256,512,(c,w,hh)=>{const q=c.createLinearGradient(0,0,0,hh);q.addColorStop(0,'#101d44');q.addColorStop(1,'#33508a');c.fillStyle=q;c.fillRect(0,0,w,hh);c.fillStyle='#fdf3d0';c.beginPath();c.arc(170,120,30,0,7);c.fill();for(let i=0;i<26;i++){c.globalAlpha=.4+.6*zufall(i,1);c.fillRect(zufall(i,2)*w,zufall(i,3)*hh*.7,2.5,2.5)}c.globalAlpha=1;c.fillStyle='#0c1328';c.fillRect(0,430,w,90);c.fillStyle='#e9b65a';for(let i=0;i<7;i++)if(zufall(i,5)>.4)c.fillRect(14+i*34,448,13,18)});const nf=new T.Mesh(new T.PlaneGeometry(.42,1.06),new T.MeshBasicMaterial({map:nt,toneMapped:false,color:'#b0b0b0'}));nf.position.set(-.735,HP+1.45,ZB-.03);b.s.add(nf);
  // Lichtschalter, leuchten schwach
  const sm=new T.MeshStandardMaterial({color:'#f4efe2',roughness:.5}),gl=new T.MeshBasicMaterial({color:'#ffb45a',toneMapped:false}),schalter=(P,ry)=>{const q=new T.Group();q.position.copy(P);q.rotation.y=ry;b.s.add(q);netz(q,new T.BoxGeometry(.082,.082,.010),sm);const w=netz(q,new T.BoxGeometry(.050,.054,.010),sm,[0,0,.007]);const l=new T.Mesh(new T.CircleGeometry(.0055,16),gl);l.position.set(0,.014,.0062);w.add(l);q.wippe=w;q.an=u=>{w.rotation.x=lerp(-.13,.13,u)};q.an(1);return q};O.s1=schalter(SCH1,0);O.s2=schalter(SCH2,PI/2);
  if(licht){b.umgebung('wohnung');b.licht({sonne:[1.5,2.9,3.4],farbe:'#ffd9ae',staerke:2.0,umgebung:.36,weite:2.9,ziel:[-.1,.9,-.7],weich:4.5,kante:.32,kantenfarbe:'#ffd7a0'});b.aufheller(.80,'#ffd8b4');
    const p1=b.punkt([-.42,2.70,-1.35],A.lampe,5.2,5),p2=b.punkt([.30,2.10,ZW+.30],A.lampe,1.7,3),pt=b.punkt([TX+.05,2.0,ZW-.75],'#ffcb86',0,3.2),pn=b.punkt([NTX,HP+1.7,ZB-.35],'#ffc47a',0,2.6),mo=b.punkt([-.70,HP+1.4,ZB+.30],'#7fa4ff',.5,3.4);const e0=b.s.environmentIntensity,s0=b.sonne.intensity,k0=b.kante?.intensity||0,a0=b._auf.intensity;
    // u = Licht im Treppenhaus 0..1, t1 = Licht aus Idas Wohnung, t2 = Licht vom Nachbarn
    O.licht=(u=1,t1=0,t2=0)=>{const v=lerp(.050,1,u);b.sonne.intensity=s0*lerp(.012,1,u);if(b.kante)b.kante.intensity=k0*u;b._auf.intensity=a0*lerp(.05,1,u);b.s.environmentIntensity=e0*lerp(.10,1,u);if(b._probe)b._probe.intensity=1;p1.intensity=5.2*u;p2.intensity=1.7*u;pt.intensity=3.4*t1;pn.intensity=2.6*t2;mo.intensity=lerp(1.6,.45,u);pt.visible=t1>0;pn.visible=t2>0;for(const m of [lm,lm2])m.color.copy(m._c).multiplyScalar(lerp(.05,1.0,u))};O.licht(1)}
  O.auf=w=>{tI.rotation.y=-w};O.nauf=w=>{tN.rotation.y=-w};return O}
