import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,P,TV,mf,F,X1,Y1,Z1,steh,sitzt,haeng,auge,mess,huefte,stuhlAn,huepfer,drohen,ort,gu,fleck,klebt} from './platz.js';
import {CH} from './s_a.js';import {ruck} from './s_b.js';import * as ST from './strasse.js';
const {TX,TZ,TY}=D,max=Math.max,min=Math.min;const O62={jacke:true,dose:'tisch'},dose=r=>r.dose.position.set(TX,TY+.126,TZ+.12),TVP=V(0,1.03,-1.9);
// Fernseher mit allen Lagen, wie die Familie ihn hinterlassen hat
export const LA=[[0,0,.60,.45,0],[-.05,.02,.50,.36,.10],[.08,-.03,.46,.40,-.14],[-.02,.05,.54,.34,.06],[.05,-.02,.50,.42,-.05]];
export const lagen=(b,r,n=5)=>LA.slice(0,n).map(([x,y,w,h,ro],i)=>{const q=TV.tuch(b,r.tv.hz,{x,y,w,h,rot:ro,lage:i,saat:i+1,deck:.44,streifen:i<4});q.setze(0,0);return q});
const dunkel=r=>r.tv.bild.material.color.setScalar(.78);
// ---------- Gegenüber
const gegenueber=F('11_gegenueber',25.25,b=>{ST.himmelAbend(b);const B=new W.Bauer(b,95);ST.fassade(B);const Z=[ST.zimmer(b,B,0,ST.ET[0],{}),ST.zimmer(b,B,1,ST.ET[1],{tv:[-.92,-1.05,1.02],lampe:[1.1,-2.1]}),ST.zimmer(b,B,2,ST.ET[2],{})];b.s.add(B.ende());for(const z of Z)TV.tuch(b,z.tv.hz,{}).setze(0,0);
  for(const z of Z.slice(1))z.tv.bild.material.map=Z[0].tv.bild.tx;
  // eigenes Fenster, durch das die Kamera hinausfliegt
  const E=new W.Bauer(b,96);E.schatten=false;for(const s of [-1,1]){E.q(.09,1.9,.12,'seide:#ece2cb',[s*.72,3.2,9.0],null,{r:.012});W.vorhang(E,{pos:[s*.80,2.7,9.15],b:.40,h:2.6,stoff:'stoff:#5f7a6a',saat:s+4,stange:false})}for(const y of [3.15,4.95])E.q(1.5,.09,.12,'seide:#ece2cb',[0,y,9.0],null,{r:.012});const ef=E.ende();b.s.add(ef);
  const V0=ST.ET.map(y=>{const q=new T.Mesh(new T.PlaneGeometry(ST.FW,ST.FH),new T.MeshBasicMaterial({color:'#0b1426',transparent:true,depthWrite:false}));q.position.set(0,y+ST.FS+ST.FH/2,-.13);b.s.add(q);return q});const m=L.glatz(b),o=L.opa(b),a=L.oma(b),f=L.fraeulein(b),s1_=D.stuhl(b,{zeichen:false,holz:'holz:#8a5a34'}),s2_=D.stuhl(b,{zeichen:false,holz:'holz:#8a5a34'});const l0=Z.map(z=>z.li.intensity);
  return g=>{ef.visible=g<26.0;Z[0].tv.bild.male(g,(c,w,h,t)=>TV.fachmann(c,w,h,t,{ab:.5+.5*sin(t*4),mund:.5+.5*sin(t*17)}),{stoer:.6});
    [26.44,27.13,27.86].forEach((T0,i)=>{const e=g<T0?.05:1+.35*exp(-(g-T0)*9);Z[i].li.intensity=l0[i]*e;V0[i].material.opacity=g<T0?.80:.80*exp(-(g-T0)*22)});
    const ti=.40*s1(g,28.52,28.80),wo=.03*sin(g*3);
    // Glatzkopf klebt
    steh(m,[-.05,ST.ET[0],-1.03],-PI/2-.55,g,{beugen:.38-.26*s1(g,28.3,28.6),kopf:[.04,0,-ti]});const kl=huepfer(g,26.55,.24,.10)+huepfer(g,26.85,.24,.10);klebt(m,'r',Z[0].tv,.25,.10,{hoch:kl,fi:[-.6,.8,0]});klebt(m,'l',Z[0].tv,.27,-.10,{fi:[-.8,.6,0]});m.schau(Z[0].tv.hz.localToWorld(V(0,0,0)),.8);mf(m,g,[[0,'zunge71',1],[28.4,'schmal71',.8]]);
    // altes Paar rückt Stuhl an Stuhl
    const q1=ruck(g,[[0,.62],[27.20,.48,.17],[27.52,.34,.17],[27.80,.20,.17]]),q2=ruck(g,[[0,1.02],[27.36,.90,.17],[27.66,.78,.17],[27.95,.66,.17]]);for(const [p,q,st,zz,k] of [[o,q1,s1_,-1.42,0],[a,q2,s2_,-.78,1]]){sitzt(p,[q.z,ST.ET[1]+q.h,zz],-PI/2,g+k,{beugen:.10-.08*q.v,kopf:[.02,0,-ti]});stuhlAn(st,p);st.position.y=p.position.y;p.schau(Z[1].tv.hz.localToWorld(V(0,0,0)),.7);mf(p,g,[[0,'eifrig71',1],[28.4,'schmal71',.8]])}
    // junge Frau streicht glatt
    const x=.10*sin((g-27.8)*7);steh(f,[-.12,ST.ET[2],-1.05],-PI/2-.55,g,{beugen:.26-.18*s1(g,28.3,28.6),kopf:[.03,0,-ti]});klebt(f,'r',Z[2].tv,.17+x*.6,.12-.06*sin((g-27.8)*7),{fi:[-.6,.8,0]});klebt(f,'l',Z[2].tv,.21+x*.4,-.06+.06*sin((g-27.8)*7),{fi:[-.8,.6,0]});f.schau(Z[2].tv.hz.localToWorld(V(0,0,0)),.8);mf(f,g,[[0,'eifrig71',1],[28.4,'schmal71',.8]]);
    const c=i=>[[i===1?.45:.35,ST.ET[i]+1.55,3.1],[i===1?.02:-.06,ST.ET[i]+1.12,-.6]];kamBahn(b,g,[[25.2,[0,4.1,10.6],[0,3.6,0],50],[25.55,[0,4.1,9.7],[0,3.5,0],50],[26.20,[.30,2.6,4.6],[0,2.2,-.6],50],[26.48,...c(0),44],[26.95,[.33,ST.ET[0]+1.54,3.0],[-.06,ST.ET[0]+1.12,-.6],44],[27.20,...c(1),51],[27.68,[.43,ST.ET[1]+1.54,3.0],[.02,ST.ET[1]+1.12,-.6],51],[27.93,...c(2),44],[28.22,[.33,ST.ET[2]+1.54,3.0],[-.06,ST.ET[2]+1.12,-.6],44],[28.62,[.3,4.7,9.4],[0,3.75,-.6],52],[29.5,[.3,4.7,8.9],[0,3.75,-.6],52]])}});
// ---------- Die ganze Straße
const viele=F('12_strasse',29.40,b=>{const s=ST.strasse(b),m=L.laeufer(b),bu=ST.buendel(b);const bahn=new T.CatmullRomCurve3([V(-1.2,0,-18),V(-.8,0,-10),V(-.45,0,-5),V(-.42,0,-2.5),V(-.55,0,.2),V(-.75,0,4.2)],false,'centripetal'),GL=bahn.getLength();
  let sk=0;for(let i=0;i<400;i++){const u=i/400;if(bahn.getPointAt(u).z<-2.45)sk=u*GL}
  b.fokus(null,{blende:.35});return g=>{s.tick(g);const u=(g-29.35),st=s1(g,30.80,30.95)*(1-s1(g,31.15,31.45)),d=clamp(sk+(g-30.90)*3.0,0,GL-.01);const p=bahn.getPointAt(d/GL),ta=bahn.getTangentAt(d/GL);const y=.13*s1(g,30.84,30.96);m.position.set(p.x,y,p.z);m.rotation.set(0,Math.atan2(ta.x,ta.z),0);m.updateMatrixWorld(true);m.gehen(m.gehPhase(d,{laenge:1.15}),{laenge:1.15,rennen:.9,beugen:.10+.42*st});
    const Q=m._p(.0,1.16+.12*st,.30+.16*st);bu.position.copy(Q);bu.position.y+=huepfer(g,30.92,.42,.16);bu.rotation.y=m.rotation.y+g*.2*st;bu.zip(g);for(const [n,e] of [['l',1],['r',-1]])flach(m,n,Q.clone().add(m._r_(e*.14,-.06-.05*st,.02)),{finger:m._r_(-e*.35,.1,.9).normalize(),flaeche:m._r_(-e*.8,.6,0).normalize(),ellbogen:m._r_(e*.9,-.6,-.2)},.3,{spreiz:.2});
    m.schau(g<30.75||g>31.4?V(-.6,1.5,3):m._p(0,.1,.9),.6);mf(m,g,[[0,'eifrig71',1],[30.85,'baff71',1],[31.35,'strahlt71',.8]]);
    kamBahn(b,g,[[29.3,[.40,1.45,3.7],[.28,.50,-3.4],41],[31.9,[.34,2.6,4.2],[.26,-.16,-3.0],42]]);mess(b,s.z,g,'Schild')}});
// ---------- Können die alle falsch liegen?
const zweifel=F('13_zweifel',31.85,b=>{const r=P.raum(b,{...O62,fern:false,strahl:0,gegen:true}),m=L.papa(b),f=L.mama(b),st=D.stuhl(b);dose(r);r.jacke.z.visible=false;b.punkt([0,1.05,-1.45],'#b9cbe6',1.6,2.6);
  return g=>{r.tick(g);const z=CH;const gr=s1(g,33.52,33.78);sitzt(m,[0,0,z],PI,g,{beugen:.05+.16*gr,kopf:[.02,0,.05*sin(g*1.3)]});stuhlAn(st,m);
    const w=lerp(.16,.34,s1(g,32.75,33.15))-.05*s1(g,33.2,33.45);if(gr<1)for(const n of ['l','r'])armMisch(m,n,()=>{},()=>frei(m,n,[w+.012*sin(g*7),1.04,.40],[0,.72,.68],[-1,0,.1],[.7,-.6,-.2],.12,{spreiz:.15}),s1(g,32.45,32.80));
    if(gr>0)for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>{},()=>flach(m,n,m._p(s*.225,.49,.16),{finger:m._r_(-s*.15,-.90,.35).normalize(),flaeche:m._r_(-s,0,0),ellbogen:m._r_(s*.9,.1,-.6)},.8,{dau:.2}),gr);
    steh(f,[.45,0,z-.04],PI+.30,g+1,{beugen:.05,kopf:[0,0,-.05]});haeng(f,'l');flach(f,'r',f._p(-.10,1.02,.24),{finger:f._r_(.8,.15,.3).normalize(),flaeche:f._r_(0,0,-1),ellbogen:f._r_(-.9,-.4,0)},.3);
    const E1=auge(m),E2=auge(f);m.schauFolge(g-31.85,[[0,E2,.85],[.55,TVP,.8,.22],[1.05,E2,.85,.22],[1.45,TVP,.9,.25]]);f.schauFolge(g-31.85,[[0,E1,.85],[.60,TVP,.8,.22],[1.10,E1,.85,.22],[1.55,TVP,.8,.25]]);
    mf(m,g,[[0,'hofft71',1],[32.45,'ernst71',1],[33.1,'schmal71',1],[33.6,'wild71',1]]);mf(f,g,[[0,'hofft71',1],[32.5,'schmal71',.7],[33.6,'staunt71',.8]]);
    kamBahn(b,g,[[31.8,[.10,1.32,-1.95],[.17,1.17,-.2],51],[34.3,[.04,1.30,-1.74],[.12,1.15,-.2],49]])}});
// ---------- Weiter zurück
const RK=[[0,CH],[34.62,.00,.24],[35.02,.20,.20],[35.32,.46,.24]],RK2=[[0,.62],[36.18,.86,.24],[36.62,1.10,.24]];
const zurueck=F('14_zurueck',34.25,b=>{const r=P.raum(b,{...O62,strahl:0,gegen:true,kommode:false}),m=L.papa(b),f=L.mama(b),j=L.maja(b),st=D.stuhl(b);dose(r);lagen(b,r,5);dunkel(r);const fa=new T.Mesh(new T.CapsuleGeometry(.030,.62,6,20),new T.MeshStandardMaterial({color:'#7a3433',roughness:1}));fa.rotation.z=PI/2;fa.scale.set(1,1,1);b.s.add(fa);const fa2=fa.clone();b.s.add(fa2);
  return g=>{r.tick(g);gu(r,g,{ab:1});const A=g<35.92,q=ruck(g,A?RK:RK2),wi=A?0:s1(g,37.05,37.55),fl=A?0:s1(g,37.88,38.12);const z=q.z+1.22*fl*fl,h=q.h;
    sitzt(m,[0,h,z],PI,g,{beugen:.14-.26*q.v+.30*wi-.62*s1(g,37.84,37.98),kopf:[-.06-.10*wi,0,0]});stuhlAn(st,m);for(const [n,s] of [['l',1],['r',-1]])flach(m,n,m._p(s*.225,.49,.16),{finger:m._r_(-s*.15,-.90,.35).normalize(),flaeche:m._r_(-s,0,0),ellbogen:m._r_(s*.9,.1,-.6)},.8,{dau:.2});
    // Fußschub
    for(const [n,s] of [['l',1],['r',-1]])m.fuss(n,m._p(.13*s,0,.42+.10*q.v+.14*fl));
    m.schau(TVP,.9);mf(m,g,[[0,'wild71',1],[37.1,'kraft71',1]]);
    const ff=(X,y,k)=>{X.position.set(0,.012,z+.30+k*.10);X.scale.setScalar(1);X.scale.z=clamp((z-CH)*1.4)*(1.1-k*.3)*(z<1.35?1:0)+.001;X.scale.x=X.scale.z};ff(fa,0,0);ff(fa2,0,1);
    const bl=g<34.9?auge(m):g<35.3?TVP:auge(m);steh(f,[-.62,0,-1.02],1.1,g,{beugen:.03});steh(j,[-.95,0,-.66],1.3,g+1,{beugen:.03});haeng(f,'l');haeng(f,'r');haeng(j,'l');haeng(j,'r');f.schau(bl,.8);j.schau(g<35.1?TVP:auge(m),.8);mf(f,g,[[0,'staunt71',1]]);mf(j,g,[[0,'staunt71',1]]);
    const zz=z;kamBahn(b,g,A?[[34.2,[1.72,1.10,-.26],[0,.98,-.48],54],[34.62,[1.72,1.10,-.26],[0,.98,-.48],54],[35.6,[1.72,1.08,.46],[0,.98,.26],54],[35.95,[1.72,1.08,.48],[0,.98,.28],54]]:[[35.9,[.64,1.46,-.24],[-.15,1.22,2.10],52],[37.2,[.61,1.44,-.16],[-.14,1.22,2.10],52],[38.1,[.58,1.42,-.08],[-.13,1.22,2.10],52]]);if(!A)mess(b,r.jacke.z,g,'Jacke')}});
export default [gegenueber,viele,zweifel,zurueck];export{dose,TVP,dunkel};
