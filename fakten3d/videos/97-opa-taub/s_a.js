// Bilder 0–4: Turm, Abwasch, beide Ohren, Gießkanne, Topfdeckel
import {T,V,kf,lerp,clamp,stufe,zufall as zf,s1,PI,sin,cos,abs,exp,L,D,OR,mf,S,wo,steh,sitzt,frei,flach,kuppe,kneif,armMisch,misch,kamBahn,mix,haut,mund,achsen,feder,nick,pulse,leg,setz,schultern,hook,mess,cam,ZA,ZE,luecke,umfass,strecken,huefte,kfade,eul,kuecheMitTurm,TW,TWR,imSessel,liest,saetze,wind,ohr,beb,KAM0,linker,rechter,haendeHoch,absZ,ENDE} from './platz.js';
export const SW=z=>[.070*sin(z*2.6+.35),.022*sin(z*1.7+1),.018*sin(z*3.9),.010*sin(z*3.1)];
// 0
const s0=b=>{const O=kuecheMitTurm(b,{oben:true,ziel:[0,1,0],weite:2.0,licht:[.5,1,.85]}),l=L.lotte(b),r=L.rudi(b),P=D.teller(b,2),hk=hook(b,'Er hört GAR NICHTS?',{oben:.060,bis:1.75,breite:.86,akzent:'GAR'}),e=b.dauer,Tk=.09;
  return t=>{const st=t>Tk?exp(-(t-Tk)*7)*cos((t-Tk)*30):0,vor=s1(t,1.0,1.45),weg=s1(t,1.72,2.15),z=absZ(b,t);KAM0(b,t,st);const s=SW(t);s[0]+=.030*(t>Tk?exp(-(t-Tk)*2.2)*sin((t-Tk)*13):0);O.sw=s;
    const hub=t<Tk?.085-.55*t-4.4*t*t:.004*max0(st);O.tu.schwank(...s,u=>.006*u*max0(st));
    linker(l,O,P,t,{hub,vor:0,gross:0});const los=s1(t,.85,1.15);if(los>0){const a=O.tu.lage(O.tu.H+.004,...s);P.position.copy(a.p);P.quaternion.copy(a.q)}
    const Lh=()=>{const g=P.localToWorld(V(-.112,.012,-.052));kneif(l,'l',g,{finger:V(.90,-.12,.34),flaeche:V(.10,-1,.1),ellbogen:V(-.7,-.6,-.6)},{zei:.30,mit:.34,rin:.5,kle:.6,dau:.45})};
    if(vor>0){steh(l,-.47+.03*vor,-.42-.10*vor,.50+.45*vor,t,{beugen:.02+.14*vor,neigen:-.115+.095*vor,tief:.0});}
    armMisch(l,'l',Lh,()=>frei(l,'l',[.30,1.20+.03*sin(t*9),.24],[-.3,.7,.65],[-.7,.1,-.5],[.7,-.8,-.4],.25,{spreiz:.3}),los);
    frei(l,'r',[.33,1.02+.04*sin(t*7+1),.20],[.35,.25,.9],[.1,.85,-.4],[.75,-.8,-.4],.22,{spreiz:.3});l.gl();
    rechter(r,t,{hoch:1-.35*weg,weg});haendeHoch(r,t,1-.12*weg);r.gl();
    l.schauFolge(t,[[0,cam(b),.95],[1.05,haut(r,0,6.8),.85,.28],[2.35,cam(b),.90,.25]]);r.schauFolge(t,[[0,cam(b),.95],[1.12,haut(l,0,6.8),.5,.2],[1.75,V(1.6,2.7,.9),.85,.30]]);
    mf(l,t,[[0,'bruellt',1.05],[.95,'finster',1.3,.2],[1.5,'argwohn',1.5,.2],[2.35,'fassungslos',1.4,.2]],{kopf:false,lidschlag:false});mf(r,t,[[0,'engel',1.15],[1.15,'engel',1.35,.2],[1.75,'pfeift',1.0,.18]],{kopf:false,lidschlag:false});r.brauen(.004+.003*sin(t*5));
    b.fokus(haut(r,0,6.8),{blende:.25});hk(t);mess(b,O.tw.zeichen,t,'tuch')}};
const max0=x=>x>0?x:0;
// 1: Abwasch!
const s1a=b=>{const O=kuecheMitTurm(b,{ziel:[.6,1.1,1.0],weite:1.9,licht:[.35,1,.95]}),l=L.lotte(b),r=L.rudi(b),e=b.dauer,Ta=b.zeit(1,'Abwasch')-0,Te=Ta+.44,W=b.worte(1).slice(5,6);
  return t=>{const bl=kfade(t,Ta-.02,Ta+.06,Te,Te+.30),ho=s1(t,.35,1.25),x=t-Te,nach=x>0?exp(-x*3)*sin(x*11):0;
    kamBahn(b,t,[[0,[.66,1.48,3.42],[.625,1.36,1.35],41],[Ta-.25,[.66,1.48,3.34],[.625,1.37,1.35],40],[Ta+.34,[.86,1.52,3.02],[.90,1.48,1.36],27],[e,[.90,1.52,2.98],[.925,1.485,1.36],25]],{schuettel:.004*bl});
    O.wiege(t,1+.6*bl);O.lampe.rotation.z=.05*sin(t*2)+.22*(t>Ta?exp(-(t-Ta)*.8)*sin((t-Ta)*4.2):0);O.lampe.updateMatrixWorld(true);
    steh(l,.33,1.42,1.12,t,{beugen:-.10*ho*(1-bl)+.20*bl,tief:.015,kopf:[0,0,0]});schultern(l,.7*ho*(1-bl));
    for(const [n,s] of [['l',1],['r',-1]])armMisch(l,n,()=>frei(l,n,[.24,1.05,.20],[-.1,.1,1],[-.7,.2,-.3],[.7,-.7,-.5],.3),()=>{const M=mund(l),a=achsen(l);l.hand(n,M.clone().addScaledVector(a.li,s*.098).addScaledVector(a.vor,-.050).addScaledVector(a.auf,-.055),{finger:a.vor.clone().multiplyScalar(.86).addScaledVector(a.auf,.50).addScaledVector(a.li,-s*.12),flaeche:a.li.clone().multiplyScalar(-s).addScaledVector(a.auf,.15),ellbogen:l._r_(s*.75,-.8,-.15)});l.finger(n,.10,{dau:.15,spreiz:.02})},s1(t,.35,.95));
    l.schau(haut(r,.3,6.9),.9);l.gl();mf(l,t,[[0,'finster',1.2],[.45,'tief',1.25,.3],[Ta-.05,'bruellt',1.15,.08],[Te+.1,'argwohn',1.4,.25]],{kopf:false,lidschlag:false});l.reden(t,{worte:W});
    steh(r,.92,1.36,-.34,t,{neigen:-.10*bl+.05*nach,beugen:.02,kopf:[0,0,-.10*bl]});for(const [n,s] of [['l',1],['r',-1]])frei(r,n,[.215,.93,.03],[-.1,-1,.15],[-1,0,.05],[.6,-.1,-.8],.3);r.gl();r.schau(cam(b),.75);mf(r,t,[[0,'leer',1.0],[Ta,'zu',.35,.1],[Te,'leer',1.35,.25]],{kopf:false,lidschlag:true});wind(r,[.075*bl+.03*nach,.020*bl,-.02*bl],t);wind(l,[.012*bl,0,0],t);
    b.fokus(haut(r,0,6.8),{blende:t>Ta?.6:.3})}};
// 2: Beide Ohren! Nix!
const s2=b=>{const O=kuecheMitTurm(b,{ziel:[.7,1,1.0],weite:2.0,licht:[.35,1,.95]}),l=L.lotte(b),r=L.rudi(b),e=b.dauer,Tn=b.zeit(2),Tf=Tn+.36,W=[...b.worte(1).slice(6),...b.worte(2).slice(0,1)];
  return t=>{const f=clamp((t-Tf)/.36),fa=f*f,la=Tf+.36,x=t-la,hopp=x>0?.030*exp(-x*7)*sin(x*20):0,nx=s1(t,Tn-.04,Tn+.14)*(1-s1(t,Tf,Tf+.15)),be=s1(t,la+.22,la+.62);
    kamBahn(b,t,[[0,[.72,1.42,3.62],[.70,1.20,1.1],45],[Tf,[.72,1.40,3.56],[.70,1.18,1.1],45],[la+.15,[.74,1.30,3.50],[.71,1.02,1.0],44],[e,[.74,1.28,3.44],[.71,1.02,1.0],44]],{schuettel:x>0?.006*exp(-x*9):0});
    O.wiege(t,1.15+1.2*(x>0?exp(-x*1.5):0));O.lampe.rotation.z=.06*sin(t*3.5);O.lampe.updateMatrixWorld(true);
    const A=()=>{steh(r,1.02,1.30,-.10,t,{neigen:.03*sin(t*6),beugen:-.12*f,tief:.02+.25*f});schultern(r,1.2*nx)},B2=()=>imSessel(r,t,{bein:be,wipp:1,hopp,kopf:[.10*exp(-max0(x)*6)*sin(max0(x)*20),0,0]});misch(r,A,B2,fa);
    const tp=nick(t,.10,3,.24,.020);for(const [n,s] of [['l',1],['r',-1]]){const ta=()=>{const Z=ohr(r,s).addScaledVector(r._r_(s,0,0),.004+tp);kuppe(r,n,Z,{finger:r._r_(-s*.92,.30,-.10),flaeche:r._r_(-s*.1,-.1,-1),ellbogen:r._r_(s*1,-.35,.15)})},hh=()=>haendeHoch1(r,n,t),ab=()=>flach(r,n,V(OR.SE[0]+s*.375,.592,1.02),{finger:V(-s*.1,-.05,1),flaeche:V(0,-1,0),ellbogen:V(s*.8,-.2,-1)},.25);
      if(t<Tn+.2)armMisch(r,n,ta,hh,s1(t,Tn-.10,Tn+.12));else armMisch(r,n,hh,ab,s1(t,la-.05,la+.35))}r.gl();r.schau(cam(b),.7);mf(r,t,[[0,'grossauge',1.0],[Tn-.05,'engel',1.2,.12],[la,'baff',.9,.06],[la+.25,'leer',1.5,.2]],{kopf:false,lidschlag:false});r.reden(t,{worte:W});wind(r,[0,.05*fa*(1-s1(t,la,la+.3)),.02*hopp*10],t);
    steh(l,.31,1.38,.30,t,{kopf:[0,0,0]});for(const n of ['l','r'])huefte(l,n);l.gl();l.schauFolge(t,[[0,haut(r,0,6.8),.9],[la+.35,O.tu.lage(O.tu.H,0,0).p,.6,.25],[la+.85,cam(b),.7,.25]]);mf(l,t,[[0,'fassungslos',1.3],[la,'finster',1.3,.2],[la+.8,'fassungslos',1.5,.2]],{kopf:false,lidschlag:false});
    b.fokus(haut(r,0,6.8),{blende:.35});mess(b,l.zeichen,t,'pulli')}};
const haendeHoch1=(m,n,t)=>frei(m,n,[.33,1.20,.22],[.62,.45,.60],[-.05,.95,.30],[.55,-1,-.15],.14,{spreiz:.42});
// 3: Müsli aus der Gießkanne
const s3=b=>{const O=kuecheMitTurm(b,{ziel:[.3,1,0],weite:1.8,licht:[.25,1,1.0],stuhlR:false,tuch:false});O.tu.position.set(-.24,OR.TH,-.12);const l=L.lotte(b,{}),r=L.rudi(b),g=D.giesskanne(b),lo=D.loeffel(b),br=D.brocken(b,22),st=OR.stuhlBei(b,.56,-.60,-.18),e=b.dauer,Tm=b.zeit(3),G0=V(.225,OR.TH,.10),Tg=[.62,1.02,1.42],Es=2.32;
  return t=>{const k=s1(t,.12,.52)*(1-s1(t,1.62,2.0)),X=.225,zi=-.50*k;setz(g,[G0.x-.02*k,G0.y+.085*k+.006*k*sin(t*14),G0.z]);g.rotation.z=zi;g.updateMatrixWorld(true);g.milch(t,.5+k);O.wiege(t,.8);
    kamBahn(b,t,[[0,[.33,1.42,1.80],[.33,.92,-.05],39],[1.7,[.34,1.42,1.74],[.34,.92,-.05],39],[Es+.45,[.40,1.37,1.52],[.40,1.01,-.10],41],[e,[.41,1.36,1.44],[.41,1.02,-.10],40]]);
    sitzt(l,.54,-.50,-.12,t,{h:.47,beugen:.33-.21*s1(t,2.0,2.5),vor:.34,kopf:[0,0,0]});
    const gz=g.localToWorld(g.tuelle.clone());const B0=V(.225+.352,.905,.105),ess=s1(t,2.0,Es)*(1-s1(t,Es+.42,Es+.75)),zw=s1(t,Es+.45,Es+.8);l.schauFolge(t,[[0,g.localToWorld(g.tuelle.clone()),.8],[2.1,haut(r,0,6.9),.85,.25],[e-.7,cam(b),.85,.25]]);const M=mund(l),ax=achsen(l);
    const R1=V(-.34,.10,.62).normalize(),bowl=mix(mix(B0,M.clone().addScaledVector(ax.vor,.030).addScaledVector(ax.auf,-.008),ess),V(.62,1.00,.10),zw),rich=mix(R1,ax.vor.clone().multiplyScalar(-1).addScaledVector(ax.li,-.55).addScaledVector(ax.auf,.10).normalize(),ess).normalize(),R3=mix(rich,V(-.2,.9,.3).normalize(),zw).normalize();
    leg(lo,bowl,R3,V(0,1,.05).addScaledVector(R3,0),[0,0,.362]);lo.muesli(t<Es+.2?stufe(Tg[0]+.1,Tg[2]+.25,t)*.98+.02:.0);
    umfass(l,'l',lo.localToWorld(V(0,0,.075)),{achse:R3,flaeche:V(-.3,-.75,.3),ellbogen:V(1,-.7,-.3)},{r:.012,f:.72,dau:.55});
    const bu=()=>umfass(l,'r',g.localToWorld(g.buegel.clone()),{achse:V(1,-.1,0).applyQuaternion(g.quaternion),flaeche:V(0,-1,.15),ellbogen:V(-.8,-.2,-.6)},{r:.012,f:.72,dau:.5});armMisch(l,'r',bu,()=>flach(l,'r',V(.35,OR.TH+.004,-.27),{finger:V(-.3,0,1),flaeche:V(0,-1,0),ellbogen:V(-1,.3,-.5)},.15),s1(t,2.15,2.6));l.gl();
    br.setze(i=>{const T0=Tg[i%3]+.018*(i>>1)+.02*zf(i,1),x=t-T0;if(x<0||x>.17)return null;const p=gz.clone();p.x+=.006+.25*x+(zf(i,2)-.5)*.018;p.z+=(zf(i,3)-.5)*.018;p.y+=-.02-.15*x-4.905*x*x;return p.y<B0.y?null:p});
    imSessel(r,t,{bein:1,wipp:1});for(const n of ['l','r'])frei(r,n,[.24,.72,.34],[-.4,-.1,1],[0,-1,0],[.8,-.4,-.6],.25);r.gl();r.schau(V(1.2,.9,2.5),.7);mf(r,t,[[0,'leer',1.2]],{kopf:false,lidschlag:true});
    mf(l,t,[[0,'finster',1.3],[Es-.25,'beisst',.9,.15],[Es+.08,'finster',1.3,.12],[Es+.5,'kaut',.5,.15],[Es+.55,'finsterkau',1.3,.1]],{kopf:false,lidschlag:false});
    b.fokus(t<1.9?g.localToWorld(V(0,.12,.1)):haut(l,0,6.8),{blende:.4});mess(b,g.zeichen,t,'kanne')}};
// 4: Topfdeckel
const s4=b=>{const O=kuecheMitTurm(b,{ziel:[.9,1,.3],weite:2.2,licht:[.25,1,1.0]}),l=L.lotte(b),r=L.rudi(b),Z=D.zeitung(b,{anzeige:false}),d=[D.deckel(b),D.deckel(b,'email:#1f6fc0')],Td=b.zeit(5),Tk=Td+.34,e=b.dauer;O.wecker=setz(D.wecker(b),[1.76,O.bth,1.04],-.1);O.tasse=setz(D.tasse(b),[1.51,O.bth,.93],.5);
  return t=>{const x=t-Tk,zu=clamp((t-(Tk-.11))/.11)**2,auf=s1(t,.1,.8),q=x>0?exp(-x*1.7):0,zi=x>0?sin(x*95)*q:0,ab=x>0?s1(t,Tk+.75,Tk+1.35):0;
    kamBahn(b,t,[[0,[.98,1.72,2.92],[.98,1.05,.7],43],[Td-.1,[.98,1.72,2.84],[.98,1.06,.6],43],[e,[.98,1.70,2.66],[.98,1.07,.6],42]],{schuettel:.016*(x>0?exp(-x*4.5):0)});
    O.wiege(t,.9+2*q);O.tu.position.x=.010*zi;O.lampe.rotation.z=.02*sin(t*2)+.10*zi*.4;O.lampe.updateMatrixWorld(true);O.wecker.position.y=O.bth+.010*max0(zi);O.tasse.position.y=O.bth+.007*max0(-zi);O.pflanze.rotation.z=.03*zi;
    steh(l,.98+.012*zi,-.62,0,t,{tief:.02+.05*sin(PI*s1(t,.1,1.1)),beugen:.05+.05*zu,kopf:[0,.10*zi,.08*zi],neigen:.03*zi});const w=lerp(.49,.050,x>0?1:zu*1)+(x>0?.10*s1(t,Tk+.03,Tk+.22)+.018*zi:0),y=1.30+.10*auf*(1-zu)-.25*ab+.012*zi,zz=.36;const we=lerp(.42,1,auf);
    for(const [n,s,i] of [['l',1,0],['r',-1,1]]){const P=l._p(s*(x>0?w:lerp(.050,.49,(1-zu)*we)),y,zz),N=l._r_(s,.0,lerp(.35,.05,x>0?1:zu));leg(d[i],P,N,l._r_(0,1,0),[0,0,-.012]);const G=d[i].localToWorld(V(0,0,.064)),ac=V(0,1,0).applyQuaternion(d[i].quaternion);d[i].rotateZ(PI/2);d[i].updateMatrixWorld(true);umfass(l,n,G,{achse:ac,flaeche:N.clone().negate(),ellbogen:l._r_(s*1,-.55,-.35)},{r:.010,f:.80,dau:.6})}l.gl();
    l.schauFolge(t,[[0,haut(r,0,7.3),.9],[Tk+.05,cam(b),.5,.1],[Tk+.85,haut(r,0,7.3),.9,.25]]);mf(l,t,[[0,'gierig',1.3],[Td-.05,'tief',1.2,.15],[Tk-.02,'zittert',1.3,.05],[Tk+.95,'fassungslos',1.5,.25]],{kopf:false,lidschlag:false});wind(l,[.012*zi,.02*q,.02*zi],t);
    imSessel(r,t,{bein:1,wipp:1,kopf:[0,0,0]});liest(r,Z,t,{y:.80,vor:.38,kipp:.30,fl:.012*q});const bu=s1(t,Tk+.45,Tk+1.05);if(bu>0&&bu<1||1){Z.seite??=D.blattWende(b,Z);Z.seite(bu);if(bu>.01&&bu<.99)armMisch(r,'r',()=>D.haltZ(r,'r',Z,flach),()=>kneif(r,'r',Z.sg,{finger:r._r_(.75,.30,.55),flaeche:r._r_(.1,-.5,-.8),ellbogen:r._r_(-.8,-.8,.1)}),s1(bu,.0,.12)*(1-s1(bu,.62,.9)))}r.gl();
    const ZM=Z.griff('l').lerp(Z.griff('r'),.5);r.schauFolge(t,[[0,ZM.clone().add(V(.08*sin(t*2.2),.06,0)),.50],[Tk+1.15,ZM.clone().add(V(-.10,.08,0)),.50,.3]]);mf(r,t,[[0,'stein',1.2],[Tk+.4,'leer',1.3,.3]],{kopf:false,lidschlag:true});wind(r,[0,.012*max0(zi)+.02*(x>0&&x<.2?1-x/.2:0),.035*(x>0?exp(-x*9):0)],t);
    b.fokus(haut(r,0,6.8),{blende:.20})}};
export const A=[S('turm',null,null,null,null,s0),S('abwasch',1,null,null,null,s1a),S('ohren',1,'Beide',null,null,s2),S('kanne',2,'Alles',null,null,s3),S('deckel',4,null,null,null,s4)];
