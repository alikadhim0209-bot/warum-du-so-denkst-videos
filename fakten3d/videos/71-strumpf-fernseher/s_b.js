import {W,T,V,kf,lerp,clamp,stufe,zufall,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,P,TV,mf,F,X1,Y1,Z1,steh,sitzt,haeng,auge,mess,huefte,stuhlAn,huepfer,drohen,ort,gu,fleck,klebt} from './platz.js';
import {CH} from './s_a.js';
const {TX,TZ,TY}=D,max=Math.max,min=Math.min;
const O62={jacke:false,dose:'tisch'};const dose=r=>r.dose.position.set(TX,TY+.126,TZ+.12);
const TVP=V(0,1.03,-1.9);
// Hände am Stuhlsitz
const amSitz=(m,st,u=1)=>{for(const [n,s] of [['l',1],['r',-1]])flach(m,n,m._p(s*.235,.485,.06),{finger:m._r_(s*.05,-.95,.30).normalize(),flaeche:m._r_(-s,0,0),ellbogen:m._r_(s*.9,.1,-.6)},.55,{dau:.1})};
// ---------- Der Fachmann im Fernsehen, drei Köpfe nicken mit
const fachmann=F('05_fachmann',9.15,b=>{const r=P.raum(b,{...O62,strahl:0,tisch:false}),m=L.papa(b),f=L.mama(b),j=L.maja(b),st=D.stuhl(b),tu=TV.tuch(b,r.tv.hz,{});dose(r);
  return g=>{r.tick(g);const ni=max(0,sin((g-9.45)*PI*2/.62))*(g>9.45&&g<11.05?1:0),ab=s1(g,11.12,11.50),n2=max(0,sin((g-9.55)*PI*2/.62))*(g>9.55&&g<11.1?1:0);gu(r,g,{nick:ni,ab:ab>0?ab*(.86+.14*cos((g-11.5)*7)):null,zieh:s1(g,9.2,10.6),mund:g<11?0:.5+.5*sin(g*18)});
    const c=[0,0,CH];sitzt(m,c,PI,g,{beugen:.06,kopf:[.05+.26*n2,.06,0]});stuhlAn(st,m);
    const h=s1(g,11.32,11.70);if(h>0)for(const n of ['l','r'])armMisch(m,n,()=>{},()=>frei(m,n,[lerp(.12,.46,s1(g,11.40,11.95))+.02*sin(g*8),1.02,.40],[0,.75,.65],[-1,0,.1],[.7,-.6,-.2],.12,{spreiz:.15}),h);
    steh(j,[-.60,0,-.80],PI-.42,g+1,{beugen:.04,kopf:[.05+.28*n2,0,0]});haeng(j,'l');haeng(j,'r');steh(f,[.36,0,-.86],PI+.30,g+2,{beugen:.04,kopf:[.05+.22*n2,0,.05]});haeng(f,'l');haeng(f,'r');
    for(const q of [m,j,f])q.schau(TVP,.6);mf(m,g,[[0,'eifrig71',1]]);
    kamBahn(b,g,[[9.1,[-.60,1.46,2.42],[-.015,.77,-.6],33],[9.7999,[-.59,1.46,2.38],[-.01,.77,-.6],33],[9.80,[-.20,1.14,-.66],[.0,.985,-1.9],40],[10.9499,[-.12,1.10,-.86],[.0,.985,-1.9],39],[10.95,[-.58,1.455,2.34],[-.005,.77,-.6],33],[12.5,[-.56,1.45,2.28],[.0,.77,-.6],33]]);st.visible=!(g>=9.8&&g<10.95);if(g<9.8||g>=10.95)mess(b,st.z,g,'Lehne')}});
// ---------- Vor und zurück, Köpfe kippen
const ruck=(g,L_)=>{let z=L_[0][1],h=0,v=0;for(let i=1;i<L_.length;i++){const [t0,z1,d]=L_[i],z0=L_[i-1][1],u=clamp((g-t0)/d);if(g>=t0){z=lerp(z0,z1,u*u*(3-2*u));if(u<1){h=4*.035*u*(1-u);v=sin(PI*u)}}}return{z,h,v}};
export {ruck};
const vorZurueck=F('06_vor_zurueck',12.35,b=>{const r=P.raum(b,{...O62,strahl:0,gegen:true,stecker:false,tuer:0}),m=L.papa(b),f=L.mama(b),j=L.maja(b),st=D.stuhl(b,{zeichen:false}),tu=TV.tuch(b,r.tv.hz,{});dose(r);
  const K=[[0,CH],[12.50,-.52,.20],[12.85,-.74,.20],[13.18,-1.24,.22],[13.86,-.74,.20],[14.10,-.50,.20],[14.34,CH,.20]];
  return g=>{r.tick(g);r.tv.visible=g<14.44;if(g<14.44)gu(r,g,{ab:.8});const q=ruck(g,K),na=s1(g,13.2,13.38)*(1-s1(g,13.72,13.86));
    const kl=-.34*s1(g,14.62,14.80)+.68*s1(g,15.02,15.20)-.34*s1(g,15.52,15.72);
    sitzt(m,[0,q.h,q.z],PI,g,{beugen:.10+.46*na-.10*q.v,kopf:[-.04-.30*na,0,kl],neigen:-kl*.25});amSitz(m,st);stuhlAn(st,m);
    const k2=-.36*s1(g,14.72,14.90)+.72*s1(g,15.12,15.30)-.36*s1(g,15.60,15.80);
    steh(j,[-.40,0,-.08],PI-.18,g+1,{beugen:.04+.10*na,kopf:[-.02,0,k2],neigen:-k2*.3});haeng(j,'l');haeng(j,'r');
    steh(f,[.36,0,.10],PI+.20,g+2,{beugen:.10,kopf:[0,0,k2],neigen:-k2*.25});flach(f,'r',f._p(-.09,.95,.25),{finger:f._r_(.8,.1,.3).normalize(),flaeche:f._r_(0,0,-1),ellbogen:f._r_(-.9,-.4,0)},.3);flach(f,'l',f._p(.09,.98,.27),{finger:f._r_(-.8,.1,.3).normalize(),flaeche:f._r_(0,0,-1),ellbogen:f._r_(.9,-.4,0)},.3);
    for(const [p,w] of [[m,.6],[j,.6],[f,.6]])p.schau(V(.05,1.05,-1.95),w);
    mf(m,g,[[0,'eifrig71',1],[13.25,'staunt71',1],[13.8,'ernst71',.6],[14.60,'augeL71',1],[15.05,'augeR71',1],[15.5,'hofft71',1]]);mf(j,g,[[0,'hofft71',1],[13.3,'staunt71',.8],[14.6,'schmal71',.8],[15.6,'hofft71',1]]);mf(f,g,[[0,'hofft71',1],[14.6,'schmal71',.9],[15.6,'hofft71',1]]);
    kamBahn(b,g,[[12.3,[-2.1,1.26,-.70],[.0,1.02,-.58],54],[12.48,[-2.1,1.26,-.70],[.0,1.02,-.60],54],[12.95,[-2.05,1.27,-1.06],[.0,1.05,-1.02],53],[13.35,[-1.95,1.28,-1.24],[.0,1.10,-1.38],52],[13.8,[-1.95,1.28,-1.26],[.0,1.10,-1.38],52],[14.4399,[-2.1,1.26,-.76],[.0,1.02,-.66],54],[14.44,[.02,1.30,-1.80],[.0,1.10,-.2],50],[16,[.02,1.28,-1.66],[.0,1.11,-.2],49]])}});
// ---------- „Da! Rot!“
const rot=F('07_rot',15.90,b=>{const r=P.raum(b,{...O62,links:false}),m=L.papa(b),tu=TV.tuch(b,r.tv.hz,{}),st=D.stuhl(b);dose(r);st.position.set(.30,0,-.10);st.rotation.y=PI;const wo=[...b.worte(8),...b.worte(9).slice(0,1)];
  return g=>{r.tick(g);const a=s1(g,15.92,16.10)*(.86+.14*sin(g*9));gu(r,g,{ab:.8,rot:[318+20*sin(g*2.6),200+8*sin(g*4.1),88+6*sin(g*5),a]});
    const J=s1(g,16.72,16.95),be=(g-16.8)*PI*2/.42,hu=J*sin(be),au=huepfer(g,15.98,.30,.10)+J*.045*abs(sin(be));
    steh(m,[.42,au,-1.02],PI+lerp(.78,.95,J),g,{beugen:.12-.10*J,drehen:.16*hu,neigen:.13*hu,kopf:[-.05-.08*J,0,-.10*hu],versatz:[.035*hu,0,0]});
    armMisch(m,'r',()=>strecken(m,'r',V(-.02,.99,-1.86),{st:.93,f:.85,je:{zei:.03,mit:.92,rin:.95,kle:.95,dau:.7}}),()=>frei(m,'r',[.34+.04*hu,1.86,.12],[.05,1,.1],[0,0,1],[.8,-.2,-.2],.12,{spreiz:.3}),J);
    armMisch(m,'l',()=>frei(m,'l',[.34,1.12,.30],[-.2,.5,.8],[-.5,0,.4],[.8,-.6,-.2],.15,{spreiz:.3}),()=>frei(m,'l',[.34-.04*hu,1.86,.12],[.05,1,.1],[0,0,1],[.8,-.2,-.2],.12,{spreiz:.3}),J);
    m.schau(J<.5?V(0,1.0,-1.86):b.cam.position,.75);mf(m,g,[[0,'staunt71',1],[16.35,'strahlt71',.9],[16.75,'jubelt71',1]]);m.reden(g-15.90,{worte:wo});
    kamBahn(b,g,[[15.85,[-.50,1.24,-.70],[.04,1.06,-1.80],36],[16.08,[-.52,1.25,-.66],[.05,1.07,-1.80],37],[16.55,[-.92,1.36,.14],[.31,1.24,-1.42],56],[17.9,[-.90,1.34,.20],[.31,1.24,-1.42],56]])}});
// ---------- Nein. Nur Majas Pulli
const pulli=F('08_pulli',17.80,b=>{const r=P.raum(b,{...O62,links:false}),m=L.papa(b),j=L.maja(b),tu=TV.tuch(b,r.tv.hz,{});dose(r);
  return g=>{r.tick(g);const w=s1(g,17.95,18.2)*(1-s1(g,19.35,19.55)),wi=sin((g-17.9)*13)*w,weg=s1(g,19.62,19.92)*(1-s1(g,20.18,20.42));
    gu(r,g,{ab:.8,rot:[345+60*wi-300*weg,230-14*abs(wi),92,(1-weg)*.95]});
    const x=-.40-.40*weg;steh(j,[x,huepfer(g,19.62,.30,.05)+huepfer(g,20.18,.26,.05),-.72],PI/2+.15,g,{beugen:.03,neigen:.10*wi,kopf:[0,0,.08*wi]});haeng(j,'r');armMisch(j,'l',()=>haeng(j,'l'),()=>frei(j,'l',[.22+.12*wi,1.80,.10],[.25*wi,1,.1],[0,0,1],[.8,-.4,-.1],.08,{spreiz:.3}),w);
    const s=s1(g,18.75,19.5),t2=s1(g,20.25,20.5);steh(m,[.50,0,-1.20],-PI+.85+.95,g,{beugen:.02+.14*s,kopf:[.10*s+.10*t2,0,0]});for(const n of ['l','r'])armMisch(m,n,()=>frei(m,n,[.36,1.80,.12],[.05,1,.1],[0,0,1],[.8,-.2,-.2],.15,{spreiz:.25}),()=>haeng(m,n),s);
    j.schauFolge(g-17.8,[[0,V(0,1.0,-1.86),.6],[.75,b.cam.position,.8,.3],[1.85,V(.60,1.55,-1.2),.7,.25]]);mf(j,g,[[0,'eifrig71',1],[18.6,'strahlt71',.7],[19.7,'sieg71',.7]]);
    m.schau(g<18.7?V(0,1.0,-1.86):V(x,1.1,-.62),.85);mf(m,g,[[0,'jubelt71',1],[17.95,'staunt71',1],[18.9,'sinkt71',1]]);
    kamBahn(b,g,[[17.7,[-.50,1.32,.66],[.06,1.14,-1.35],50],[20.8,[-.46,1.30,.48],[.06,1.15,-1.35],50]])}});
// ---------- Mama übernimmt
const schublade=F('09_schublade',20.70,b=>{const r=P.raum(b,{...O62,strahl:0,links:false,tisch:false,sofa:false,pflanze:false}),m=L.papa(b),f=L.mama(b);b.punkt([.3,1.95,2.1],'#ffe2bd',2.4,3);r.dose.visible=false;const wo=b.worte(11).slice(0,5),handles=z=>r.kom.localToWorld(V(-.27,D.KOH-.86+.602+.112,D.KOT/2+.045));
  return g=>{r.tick(g);const a=s1(g,21.42,21.72);r.kom.setze(a);
    const u=s1(g,20.66,20.98),st=s1(g,20.90,21.35);const gx=g-20.92,sw=gx>0?exp(-gx*3.2)*sin(gx*11):0;
    steh(m,[lerp(1.12,.98,st),0,lerp(1.0,.42,st)],lerp(1.3,.75,st),g,{neigen:.32*sw,drehen:.25*sw,beugen:.05,kopf:[0,0,.2*sw]});for(const n of ['l','r'])armMisch(m,n,()=>haeng(m,n),()=>frei(m,n,[.52,1.22,.10],[.8,.3,.1],[0,-1,0],[.6,-.5,-.3],.1,{spreiz:.35}),clamp(gx>0?exp(-gx*2.2)*1.3:0));
    steh(f,[lerp(.86,1.27,u),0,lerp(1.50,1.35,u)],lerp(1.4,1.05,u),g,{beugen:.10+.42*s1(g,21.0,21.42),neigen:-.20*s1(g,20.8,20.95)*(1-s1(g,21.0,21.3)),kopf:[0,-.10,0]});
    const G0=handles();armMisch(f,'r',()=>huefte(f,'r'),()=>kneif(f,'r',G0,{finger:V(.92,-.25,.10).normalize(),flaeche:V(-.1,-.95,-.2).normalize(),ellbogen:f._r_(-.8,-.6,-.2)},{}),s1(g,21.08,21.40));
    armMisch(f,'l',()=>haeng(f,'l'),()=>frei(f,'l',[.26,1.22+.04*sin(g*8),.34],[-.1,.75,.6],[-.7,.3,.5],[.7,-.7,-.1],.15,{spreiz:.2}),s1(g,20.9,21.2)*(1-.0));
    f.schau(g<21.35?V(1.0,1.6,.5):g<21.9?G0:b.cam.position,.8);mf(f,g,[[0,'trotz71',.5],[21.0,'empoert71',.6],[21.75,'sieg71',.9]]);f.reden(g-20.70,{worte:wo});
    m.schau(g<21.6?auge(f):V(1.5,.8,1.8),.8);mf(m,g,[[0,'baff71',1],[21.7,'staunt71',1]]);
    kamBahn(b,g,[[20.6,[-.10,1.50,2.46],[1.34,1.02,1.66],54],[21.4,[-.08,1.52,2.46],[1.38,1.01,1.70],54],[22.5,[.06,1.62,2.46],[1.46,.96,1.74],52]]);mess(b,r.kiste.z,g,'Kiste')}});
// ---------- Jetzt schneidet auch Mama
const alle=F('10_alle_kleben',22.45,b=>{const r=P.raum(b,{...O62,links:true,strahl:0}),m=L.papa(b),f=L.mama(b),j=L.maja(b),sc=D.schere(b),ba=D.band(b,{deck:1}),st=[0,1,2].map(()=>D.band(b,{n:14}));dose(r);const fu=b.punkt([-.2,1.95,-1.5],'#ffe2bd',2.6,3.4);
  const LA=[[0,0,.60,.45,0],[-.05,.02,.50,.36,.10],[.08,-.03,.46,.40,-.14],[-.02,.05,.54,.34,.06],[.05,-.02,.50,.42,-.05]],tu=LA.map(([x,y,w,h,ro],i)=>TV.tuch(b,r.tv.hz,{x,y,w,h,rot:ro,lage:i,saat:i+1,deck:.44,streifen:i<4}));const Z0=[0,22.6,23.62,24.02,24.42];
  const kl=[-1,1].map(s=>TV.streif(b.s,V(0,0,0),0,.07,.022));const C=[22.60,23.02,23.44];
  return g=>{r.tick(g);r.tv.visible=g<24.42;r.an=g>23.7&&g<24.42?.2:1;const GG=g>=24.42;const na=tu.map((q,i)=>{const u=i?s1(g,Z0[i]-.16,Z0[i]):1;q.visible=!i||g>Z0[i]-.16;q.position.z=.16*(1-u);q.setze(0,g);return u});const dunkel=.10*s1(g,23.0,24.5);gu(r,g,{nick:.5+.5*sin(g*3)});r.tv.bild.material.color.setScalar(1-dunkel*2.2);
    // Mama schneidet
    const Zs=V(-.46,1.12,-.62),Hd=V(-.30,1.28,-.66);let auf=1;for(const c of C){if(g>c-.22&&g<c)auf=1-s1(g,c-.16,c);else if(g>=c&&g<c+.24)auf=s1(g,c+.08,c+.24)}
    const A=g<23.70;fu.intensity=A?2.6:GG?lerp(1.5,.7,s1(g,24.5,25.1)):0;const hf=.5-.5*cos((g-22.5)*15);
    if(A){steh(f,[-.44,0,-.24-.02],PI,g,{beugen:.10,kopf:[.10,0,.05*sin(g*8)],drehen:.05*sin(g*7.5)});
      // Mama blickt zum Fernseher (-z): links = -x
      const Zl=V(-.60,1.30,-.58),Zc=V(-.60,1.12+.0,-.58);kneif(f,'l',Zl,{finger:f._r_(-.62,-.10,.70).normalize(),flaeche:f._r_(-.35,-.90,-.1).normalize(),ellbogen:f._r_(.9,-.6,-.1)},{});D.haltSchere(f,'r',sc,Zc,V(-1,.12,-.06),V(.10,.8,.6),auf,{ell:f._r_(-.9,-.75,-.1)});
      const n=C.filter(c=>g>=c).length,L0=.21,e=n?exp(-(g-C[n-1])*6)*sin((g-C[n-1])*24):0;const lang=n?lerp(L0*.88,.32,s1(g,C[n-1]+.06,C[n-1]+.22)):.32;ba.visible=true;ba.setze([[Zl.clone().add(V(0,.02,0)),.04],[Zl.clone().add(V(0,-.03,0)),.05],[Zl.clone().add(V(.02*e,-lang*.6,.02*e)),.058],[Zl.clone().add(V(.06*e,-lang,.03*e)),.062]],{quer:X1,bund:[0,0],flat:-.34});
      f.schau(g<23.35?Zc:b.cam.position,.8);
      st.forEach((q,i)=>{const u=g-C[i];q.visible=u>0&&u<1.4;if(!q.visible)return;const y=max(.03,1.06-1.5*u*u-.5*u),x=-.60+(.10+.05*i)*sin(u*5+i)*u,z=-.62-.20*u;q.setze([[V(x-.05,y+.05*sin(u*9),z),.06],[V(x,y,z+.01),.065],[V(x+.06,y+.04*cos(u*8+i),z+.02),.06]],{quer:V(0,.3,1).normalize(),bund:[0,0]})})}
    else{sc.visible=false;ba.visible=false;st.forEach(q=>q.visible=false);const v=s1(g,24.45,24.85);GG?steh(f,[.32,0,-.86],PI+.12,g,{beugen:.10+.30*v,kopf:[-.16*v,0,.16*v]}):steh(f,[-.66,0,-.62],PI-.55,g,{});haeng(f,'l');haeng(f,'r');f.schau(V(0,1.0,-1.86),.7)}
    sc.visible=A;{b.cam.updateMatrixWorld(true);const R=new T.Raycaster();R.setFromCamera(new T.Vector2(582/360-1,1-620/640),b.cam);for(const h of R.intersectObject(b.s,true))if(h.distance>.15){const c=h.object.geometry.attributes.color,f=h.face,K=[];let o=h.object;while(o){K.push(o.type+':'+o.position.toArray().map(x=>x.toFixed(2)));o=o.parent}console.log('STRAHL',K.join(' < '),h.object.material.type,h.object.material.name,h.object.material.metalness,h.object.material.roughness,c?[c.getX(f.a),c.getY(f.a),c.getZ(f.a)]:'',Object.keys(h.object.geometry.attributes),f.normal.toArray(),h.point.toArray(),h.object.geometry.attributes.position.count)}}mf(f,g,[[0,'kraft71',.5],[22.65,'sieg71',.9],[24.4,'hofft71',1]]);
    // Maja mit Streifen
    const jx=A?-.06:-.44;GG?steh(j,[-.31,0,-1.02],PI-.12,g+1,{beugen:.05+.14*s1(g,24.45,24.85),kopf:[-.06,0,-.14*s1(g,24.5,24.9)]}):steh(j,[jx,0,A?-.16:-.98],A?PI+.25:PI-.12,g+1,{beugen:.05,kopf:[.02,0,0]});for(const [n,s,i] of [['l',1,1],['r',-1,0]]){const h=A?1:1-s1(g,24.3,24.5);const Q=j._p(s*.15,1.02+.03*sin(g*7+s),.30);if(h>.02){kuppe(j,n,Q,{finger:j._r_(-s*.12,.85,.45).normalize(),flaeche:j._r_(-s*.2,-.4,.9).normalize(),ellbogen:j._r_(s*.8,-.7,-.1)},{});kl[i].visible=g<24.3;kl[i].position.copy(Q).add(j._r_(0,.030,.012));kl[i].quaternion.copy(j.quaternion);kl[i].rotateZ(PI/2)}else{haeng(j,n);kl[i].visible=false}}
    j.schau(A?Zs:V(0,1.0,-1.86),.7);mf(j,g,[[0,'eifrig71',1],[24.4,'hofft71',1]]);
    // Papa klebt
    if(A){steh(m,[.62,0,-1.0],PI,g,{});m.visible=false}else{m.visible=true;const v=s1(g,24.45,24.85),i=Z0.findIndex((z,k)=>k>1&&g<z+.12),d=i<0?0:clamp(1-abs(g-Z0[i])/.24);if(GG)steh(m,[.0,0,-.40],PI,g,{beugen:.16+.40*v,kopf:[-.30*v,0,-.06*v]});else steh(m,[.30,0,-1.34],PI+.46,g,{beugen:.24+.05*d,kopf:[.02,0,0]});if(GG){haeng(m,'l');haeng(m,'r')}else klebt(m,'r',r.tv,.24,.02+.12*(i%2||0),{hoch:.10*(1-d)*(i<0?0:1),fi:[-.3,.95,0],spreiz:.1});if(GG);else if(v<1)armMisch(m,'l',()=>klebt(m,'l',r.tv,-.06,.13,{hoch:.14*(1-d),fi:[-.45,.89,0],spreiz:.1}),()=>haeng(m,'l'),v);else haeng(m,'l');m.schau(V(0,1.0,-1.86),.75);mf(m,g,[[0,'zunge71',.8],[24.4,'hofft71',1]])}
    kamBahn(b,g,[[22.4,[-.10,1.36,-1.84],[-.44,1.18,-.40],50],[23.6999,[-.34,1.34,-1.80],[-.44,1.18,-.40],50],[23.70,[-.14,1.66,.62],[-.06,1.12,-1.55],50],[24.4199,[.0,1.62,.52],[-.06,1.12,-1.55],49],[24.42,[.02,1.36,-2.10],[.0,1.27,-.8],54],[25.3,[.02,1.36,-2.04],[.0,1.29,-.8],52]])}});
export default [fachmann,vorZurueck,rot,pulli,schublade,alle];
