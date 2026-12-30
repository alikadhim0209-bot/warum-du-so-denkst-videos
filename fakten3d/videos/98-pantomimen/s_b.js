// Szenen 7 bis 12
import {S,L,D,OR,V,T,W,steh,wo,kamBahn,mf,misch,armMisch,frei,umfass,flach,kuppe,kneif,leg,setz,lerp,clamp,stufe,s1,sin,cos,abs,exp,PI,mess,schultern,wind,ZA,ZE,luecke,haut,mund,achsen,mix,kf,feder,kfade,wurf,nick,strecken,huefte,becherHalt,klemm,nach} from './platz.js';
import {traegt,traegtNichts,kofferAn,trippel,GH} from './s_a.js';
export const GQ=[-4.7,-.55];
// Koffer mit beiden Händen vor der Brust: P = Griffmitte
const schild=(m,k,P,{vor=0,kipp=0}={})=>{leg(k,P,m._r_(0,kipp,1).normalize(),m._r_(0,1,-kipp).normalize());for(const [n,s] of [['l',1],['r',-1]])flach(m,n,k.localToWorld(V(s*.312,-.27,-.015)),{finger:m._r_(-s*.10,.32,.94),flaeche:m._r_(-s,0,.05),ellbogen:m._r_(s*.9,-.8,-.4)},.22,{dau:-.1})};
// leere Hände in derselben Haltung
const schildLeer=(m,h=1.24,z=.40)=>{for(const n of ['l','r'])frei(m,n,[.325,h,z-.12],[-.10,.32,.94],[-1,0,.05],[.9,-.8,-.4],.22,{dau:-.1})};
// ---------- 7: Koffer als Schild, er platzt auf
const s7=b=>{const O=OR.kreuzung(b,{ziel:[GQ[0],1.3,GQ[1]],weite:2.4});const m=L.mateo(b),r=L.ramon(b),k=D.koffer(b),d=b.dauer,T0=.12,Tk=b.zeit(7,'das')-.10,z=D.schwall(b,64,{t0:Tk+.02,ort:i=>V(GQ[0]-.12+.4*(((i*7)%10)/10-.5),1.24,GQ[1]+.36),hoch:6.6,weit:1.05,saat:5,dauer:.42,boden:GH+.004});
  return t=>{const u=stufe(0,.24,t-T0),v=stufe(0,.24,t-T0-.36),a=t-Tk,ru=a>0?exp(-a*5)*sin(a*30):0;
    steh(m,GQ[0]-.14,GQ[1],.05,t,{y:GH,tief:.05*sin(PI*clamp((t-T0)/.4)),beugen:.03-.10*stufe(0,.12,a),kopf:[-.30*stufe(.10,.45,a)+.05,0,0]});steh(r,GQ[0]+.33,GQ[1]-.30,-.12,t,{y:GH+.06,tief:.05*sin(PI*clamp((t-T0-.36)/.4)),beugen:.03-.10*stufe(0,.12,a-.3),kopf:[-.30*stufe(.10,.45,a-.32)+.05,0,.06]});schultern(m,.8*u);schultern(r,.8*v);
    const P=m._p(0,lerp(1.24,1.50,u)-.115*stufe(Tk,Tk+.22,t)+.012*ru,lerp(.34,.36,u)+.02*ru);schild(m,k,P,{kipp:.08});schildLeer(r,lerp(.95,1.24,v),.44);
    const op=a<0?0:Math.min(1,a/.10)*(1-.0)+.10*exp(-a*7)*sin(a*26);k.auf(a<0?.02*pulseK(t,Tk):op);z.setze(t);
    kamBahn(b,t,[[0,[GQ[0]-.02,1.20,GQ[1]+2.65],[GQ[0]+.02,1.36,GQ[1]],42],[Tk,[GQ[0]+.0,1.10,GQ[1]+2.45],[GQ[0]+.03,1.42,GQ[1]],42],[Tk+.45,[GQ[0]+.05,.92,GQ[1]+1.92],[GQ[0]+.07,1.62,GQ[1]],46],[d,[GQ[0]+.06,.92,GQ[1]+1.85],[GQ[0]+.07,1.66,GQ[1]],46]]);
    const hoch=V(GQ[0]+.1,lerp(1.7,3.4,stufe(.05,.4,a)),GQ[1]+1.5);m.schau(hoch,.5);r.schau(V(hoch.x,lerp(1.7,3.4,stufe(.05,.4,a-.3)),hoch.z),.5);
    mf(m,t,[[0,'argwohn'],[T0+.05,'zu',1,.15],[Tk,'schreck',1,.08],[Tk+.55,'kinnlade',1,.2]]);mf(r,t,[[0,'argwohn',1.1],[T0+.4,'zu',1,.15],[Tk+.32,'schreck',1.1,.08],[Tk+.88,'kinnlade',1.1,.2]]);m.gl();r.gl();m.krawatte.neu();if(a<.0)mess(b,k.zeichen,t,'koffer')}};
const pulseK=(t,T1)=>t>T1-.18?abs(sin((t-T1)*60)):0;
// Koffer offen am Boden und verstreute Zettel, so bleiben sie in den Gehwegbildern liegen
const liegt=b=>{const k=D.koffer(b);k.position.set(GQ[0]-.62,GH+.455,GQ[1]-.95);k.rotation.y=.35;k.auf(1);const s=D.schwall(b,64,{t0:-30,ort:i=>V(GQ[0]-.12+.4*(((i*7)%10)/10-.5),1.24,GQ[1]-.10),hoch:6.6,weit:1.25,saat:5,dauer:.42,boden:GH+.004});s.setze(0);return k};
// Griff um den Zettel: rechte Hand neben dem Gesicht, Finger hinter dem Blatt, Daumen davor
const zeigt=(m,z,H=m._p(-.235,1.385,.40),o={})=>{m.hand('r',H,{finger:m._r_(.10,1,.05),flaeche:m._r_(.10,-.02,1),ellbogen:m._r_(-.22,-1,-.05)});m.updateMatrixWorld(true);return klemm(m,'r',z,o)};
// ---------- 8: der Strafzettel, ganz nah: fällt ihm zwischen Daumen und Finger
const s8=b=>{const O=OR.kreuzung(b,{ziel:[GQ[0],1.3,GQ[1]],weite:1.8});const m=L.mateo(b),r=L.ramon(b),z=D.zettel(b,1.15),sw=D.schwall(b,34,{t0:-1.2,ort:i=>V(GQ[0]+(((i*7)%11)/11-.5)*1.4,1.5,GQ[1]-.1-.6*((i*3)%5)/5),hoch:7.0,weit:.7,saat:9,dauer:.5,boden:GH});liegt(b);const d=b.dauer,Tg=.36;
  return t=>{const u=clamp(t/Tg),g=stufe(Tg-.03,Tg+.10,t);steh(m,GQ[0]-.16,GQ[1],.05,t,{y:GH});steh(r,GQ[0]+.40,GQ[1]-.42,-.16,t,{y:GH+.08});r._haengen('l');r._haengen('r');m._haengen('l');sw.setze(t);
    const e=zeigt(m,z,m._p(-.235,1.385-.05*(1-stufe(0,Tg,t)),.40),{t,welle:.5*(1-g)+.08});
    if(t<Tg){const v=1-u;z.position.add(V(.10*sin(v*5)*v,.40*v,.05*v));z.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(.5*v*cos(u*7),.45*sin(v*6)*v,.5*sin(v*6)*v)));z.updateMatrixWorld(true)}
    const X=GQ[0]-.16;kamBahn(b,t,[[0,[X-.10,1.70,GQ[1]+1.68],[X-.07,1.715,GQ[1]],38],[d,[X-.11,1.70,GQ[1]+1.50],[X-.08,1.715,GQ[1]],38]]);b.fokus?.(z,{blende:.35});
    m.schau(z.position,.55);r.schau(z.position,.5);const F=[[0,'spaeht'],[Tg,'schalk',1.1,.22]];mf(m,t,F);mf(r,t,nach(F,.30));m.gl();r.gl();m.krawatte.neu()}};
// ---------- 8b: lacht, knüllt, wirft über die Schulter, der Pantomime fängt
export const lachNacken=q=>({beugen:-.20*stufe(0,.28,q)-.018*sin(q*19)*stufe(.2,.4,q),kopf:[-.50*stufe(0,.28,q)-.03*sin(q*19)*stufe(.2,.4,q),0,.04*sin(q*5)]});
const s8b=b=>{const O=OR.kreuzung(b,{ziel:[GQ[0],1.3,GQ[1]],weite:2.2});const m=L.mateo(b),r=L.ramon(b),z=D.zettel(b,1.15),ku=D.kugel(b),kf0=liegt(b),d=b.dauer,Tl=.10,Tk=b.zeit(8,'Mateo')+.05,Tw=b.zeit(8,'nur')+.22,FL=.60,Tb=Tw+FL+.28;
  return t=>{const q=t-Tl,ab=1-stufe(Tw+.35,Tw+.8,t),l=lachNacken(q);steh(m,GQ[0]-.16,GQ[1],.05,t,{y:GH,beugen:.02+l.beugen*ab,kopf:l.kopf.map(x=>x*ab)});const f=stufe(Tw+.12,Tw+FL,t);const lr=lachNacken(q-.34),ar=1-stufe(Tw-.10,Tw+.22,t);steh(r,GQ[0]+.40,GQ[1]-.42,-.16,t,{y:GH+.08,beugen:.02+lr.beugen*ar,kopf:lr.kopf.map(x=>x*ar)});
    const kn=stufe(Tk,Tk+.40,t),wa=t-Tw;m._haengen('l');
    // Hand: hält den Zettel seitlich hoch, knüllt, wirft
    const H0=m._p(-.235,1.385,.40),H1=m._p(-.21,1.32,.38),HA=m._p(-.27,1.46,.20),HB=m._p(-.20,1.70,.02),H=kf(t,[[0,H0.toArray()],[Tk,H1.toArray()],[Tw-.18,HA.toArray()],[Tw,HB.toArray()],[Tw+.25,m._p(-.24,1.60,-.02).toArray()],[Tw+.75,m._p(-.27,.92,.12).toArray()]]);const wf=stufe(Tw-.2,Tw,t);
    m.hand('r',V(...H),{finger:m._r_(.10+.12*wf,1,lerp(.05,-.55,wf)),flaeche:m._r_(lerp(.10,.35,wf),lerp(-.02,.35,wf),lerp(1,.5,wf)),ellbogen:m._r_(lerp(-.22,-.75,wf),-1,.0)});if(t>Tw+.3){m.hand('r',V(...H),{finger:m._r_(.05,lerp(1,-1,stufe(Tw+.3,Tw+.7,t)),.2),flaeche:m._r_(.9,0,.2),ellbogen:m._r_(-.8,-.5,-.4)})}m.finger('r',lerp(.10,.86,kn)*(t<Tw?1:1-.8*stufe(Tw,Tw+.08,t)),{dau:.4});m.updateMatrixWorld(true);const gr=kn<=0?klemm(m,'r',z,{t}):null;
    const hp=m.handpunkt('r',.075,.030);z.visible=t<Tk+.42;ku.visible=t>=Tk+.30;if(kn>0){z.form({knuell:kn,welle:.08,t,roll:.22});if(t<Tk+.42){z.position.copy(mix(m.handpunkt('r',.215,.034),hp,kn));const F=m.handpunkt('r',1,0).sub(m.handpunkt('r',0,0)).normalize(),N=m.handpunkt('r',0,1).sub(m.handpunkt('r',0,0)).normalize();z.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(F.clone().cross(N),F,N))}}
    // Flug und Fang
    const F0=(()=>{if(!b._f0&&false)return 0;return V(GQ[0]-.16-.20+.03,GH+1.80,GQ[1]+.05)})(),FZ=r._p(-.13,1.33,.34);const pf=wa<0?hp:wurf(F0,FZ,FL,Math.min(wa,FL));if(wa<FL)ku.position.copy(pf);
    // Ramón fängt mit der rechten Hand (Bildseite links), schaut den Ball an
    const Hr=FZ.clone(),hr=stufe(Tw-.02,Tw+FL-.08,t);armMisch(r,'r',()=>{r._haengen('r');r.finger('r',.3)},()=>{flach(r,'r',Hr.clone().add(V(0,-.028,0)),{finger:r._r_(.25,.35,.9),flaeche:r._r_(.05,1,-.25),ellbogen:r._r_(-.7,-.9,-.3)},lerp(.15,.62,stufe(0,.10,wa-FL)),{dau:.3,spreiz:.2})},hr);if(wa>=FL)ku.position.copy(r.handpunkt('r',.075,.036));ku.rotation.set(wa*9,wa*7,0);
    kamBahn(b,t,[[0,[GQ[0]-.06,1.62,GQ[1]+2.45],[GQ[0]+.0,1.56,GQ[1]],43],[Tw,[GQ[0]-.02,1.62,GQ[1]+2.25],[GQ[0]+.05,1.58,GQ[1]],42],[Tw+FL+.15,[GQ[0]+.30,1.70,GQ[1]+1.30],[GQ[0]+.34,1.60,GQ[1]-.42],36],[d,[GQ[0]+.33,1.71,GQ[1]+1.02],[GQ[0]+.385,1.64,GQ[1]-.42],36]]);
    if(q<.02)m.schau(V(GQ[0],1.75,GQ[1]+3),.25);r.schau(mix(V(GQ[0]-.2,1.75,GQ[1]+.6),ku.position,stufe(Tw-.05,Tw+.1,t)*(1-stufe(Tb-.25,Tb,t))).lerp(b.cam.position,stufe(Tb-.25,Tb,t)),.5);
    mf(m,t,[[0,'schalk'],[Tl,'lacht',1,.15]]);mf(r,t,[[0,'schalk',1.1],[Tl+.34,'lacht',1.1,.15],[Tw+.05,'gross',.9,.15],[Tb-.10,'schalkw',1,.15],[Tb+.25,'braue',1.1,.12],[Tb+.50,'stein',1,.12],[Tb+.72,'braue',1.1,.12]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 9: Zettel und Stift hin, leere Handschuhe
export const RP=[-4.82,-1.55],MP=[-4.36,-.62];
const stift=b=>{const g=new T.Group(),q=new T.Mesh(new T.CylinderGeometry(.0052,.0052,.13,14),new T.MeshStandardMaterial({color:'#1443c8',roughness:.4})),s=new T.Mesh(new T.ConeGeometry(.0052,.016,14),new T.MeshStandardMaterial({color:'#20242a',roughness:.5}));s.position.y=.073;g.add(q,s);q.castShadow=true;b.s.add(g);return g};
const s9=b=>{const O=OR.kreuzung(b,{ziel:[RP[0],1.2,RP[1]+.4],weite:2});const m=L.mateo(b),r=L.ramon(b),z=D.zettel(b,.9),st=stift(b),kf0=liegt(b),d=b.dauer,T1=b.zeit(9,'schreibt')-.25;
  return t=>{const YM=PI+.42;steh(m,MP[0],MP[1],YM,t,{y:GH,beugen:.04,drehen:-.10,kopf:[0,0,.05]});steh(r,RP[0],RP[1],.86,t,{y:GH,beugen:.03+.03*stufe(T1,T1+.4,t),kopf:[.10*kfade(t,T1+.1,T1+.4,d,d+1),0,-.05]});m._haengen('l');
    const u=stufe(-.1,.38,t)*(1-stufe(T1+.55,T1+.95,t)),Zp=mix(m._p(-.24,1.05,.20),V(-4.62,GH+1.30,-1.06),u);kneif(m,'r',Zp,{finger:V(-.45,.45,-.75),flaeche:V(-.75,-.1,.35),ellbogen:V(.7,-.9,.3)},{zei:.35,mit:.42,rin:.55,kle:.6,dau:.45});z.quaternion.setFromEuler(new T.Euler(-.10,.35,.10));z.position.copy(Zp).add(V(0,.085,.0).applyQuaternion(z.quaternion));z.form({welle:.25,t,roll:.3});st.position.copy(Zp).add(V(-.055,.035,.012));st.rotation.set(-.3,0,.75);
    // Handschuhe: erst Rücken, dann langsam umdrehen
    const h=stufe(T1-.35,T1,t),w=stufe(T1+.05,T1+.62,t),nn=.03*sin(PI*clamp((t-T1-.7)/.35));for(const [n,s] of [['l',1],['r',-1]])armMisch(r,n,()=>{r._haengen(n);r.finger(n,.25)},()=>{const a=lerp(-1.25,1.35,w),f=[-s*.12,.62,.78],fl=[-s*cos(a)*1.0,sin(a),-.35*sin(a)*0+.0];frei(r,n,[.225,1.17+nn,.36],[f[0]*s,f[1],f[2]],[-cos(a),sin(a)*.9,-.5*sin(a)],[.8,-.9,-.3],.08,{spreiz:.32,dau:-.05})},h);
    kamBahn(b,t,[[0,[-2.05,1.62,-.42],[-4.62,1.40,-1.06],41],[T1,[-2.2,1.62,-.50],[-4.64,1.41,-1.14],39],[d,[-2.45,1.60,-.62],[-4.68,1.42,-1.26],37]]);m.schau(haut(r,0,7.0,0),.5);const au=haut(m,0,7.0,0);r.schau(mix(au,r._p(0,1.2,.5),stufe(T1,T1+.2,t)*(1-stufe(T1+.6,T1+.85,t))),.55);
    mf(m,t,[[0,'schalk'],[T1+.75,'verdutzt',1,.2]]);mf(r,t,[[0,'schalk',1.15],[T1+.45,'schulterz',1.1,.2]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 10: unsichtbarer Reißverschluss, Schlüssel weg, Mateo schaut ihm nach
const s10=b=>{const O=OR.kreuzung(b,{ziel:[RP[0],1.3,RP[1]+.4],weite:1.8});const m=L.mateo(b),r=L.ramon(b),d=b.dauer,T1=b.zeit(10,'sagt')-.05,T2=b.zeit(10,'Wort')-.10,T3=T2+.55;
  return t=>{steh(m,MP[0]+.10,MP[1]+.05,PI+.42,t,{y:GH,beugen:.02,kopf:[0,.0,0]});steh(r,RP[0],RP[1],.86,t,{y:GH,beugen:.03,drehen:-.22*kfade(t,T3-.18,T3,T3+.1,T3+.4),kopf:[0,0,.05*sin(t)]});m._haengen('l');m._haengen('r');
    const M=mund(r),A=achsen(r),zu=stufe(T1+.10,T1+.60,t),Z0=M.clone().addScaledVector(A.li,-.052).addScaledVector(A.vor,.024),Z1=M.clone().addScaledVector(A.li,.054).addScaledVector(A.vor,.020),dreh=.8*sin(PI*clamp((t-T2)/.35)*1.0);const Zi=mix(Z0,Z1,zu),weg=t-T3;
    const griff=(Z,dr=0)=>kneif(r,'r',Z,{finger:A.vor.clone().multiplyScalar(-.50).addScaledVector(A.auf,.85+dr*.4).addScaledVector(A.li,.30),flaeche:A.li.clone().multiplyScalar(.75).addScaledVector(A.vor,-.35).addScaledVector(A.auf,-.45-dr*.4),ellbogen:r._r_(-.85,-.9,.25)},{zei:.42,mit:.72,rin:.8,kle:.85,dau:.5});
    armMisch(r,'r',()=>{r._haengen('r');r.finger('r',.3)},()=>griff(Zi,dreh),stufe(T1-.32,T1+.05,t));
    if(weg>-.16){const w=stufe(-.16,.10,weg),zr=stufe(.45,.85,weg);armMisch(r,'r',()=>griff(Z1,0),()=>{frei(r,'r',[lerp(.42,.27,zr),lerp(1.62,.86,zr),lerp(-.02,.08,zr)],[.6,lerp(.75,-.9,zr),-.25],[.2,.2,.9],[.7,-.7,-.4],.10,{spreiz:.4})},w)}
    r._haengen('l');
    kamBahn(b,t,[[0,[-3.25,1.70,-.72],[-4.76,1.60,-1.44],33],[T2,[-3.35,1.70,-.76],[-4.78,1.61,-1.47],33],[T3+.02,[-3.30,1.70,-.72],[-4.76,1.61,-1.42],34],[T3+.38,[-2.55,1.66,-.62],[-4.66,1.58,-1.13],40],[d,[-2.50,1.66,-.62],[-4.66,1.58,-1.12],40]]);
    // Bahn des unsichtbaren Schlüssels: nach links hinten oben, dann hinunter
    const k=clamp(weg/.75),key=V(-5.1-1.1*k,1.9+3.0*k*.75-4.905*(k*.75)**2,-1.2-.1*k);m.schau(weg<0?haut(r,0,7,0):key,weg<0?.5:.95);r.schau(haut(m,0,7,0),.5);if(weg>0&&weg<.5)r.schau(key,.3);
    mf(m,t,[[0,'schalk'],[T1+.4,'argwohn',1,.2],[T3+.05,'verdutzt',1,.2]]);mf(r,t,[[0,'schalk',1.1],[T1+.2,'klappzu2',1,.4],[T3+.35,'verdutzt',1.05,.2]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 11: Hände in die Hüften, zeigen. Von der Seite, beide ganz groß
const s11=b=>{const O=OR.kreuzung(b,{ziel:[-4.8,1,-1.6],weite:2.4,halte:true});liegt(b);const m=L.mateo(b),r=L.ramon(b),d=b.dauer,T1=.10,T2=b.zeit(11,'ihn')-.05,H=.34,ZX=-4.75;
  const spiel=(p,q1,q2,s,Z)=>{const a=s>0?'l':'r',c=s>0?'r':'l',hi=stufe(0,.28,q1),z=stufe(0,.16,q2),rk=q2>0?.03*exp(-q2*7)*sin(q2*32):0;armMisch(p,a,()=>{p._haengen(a);p.finger(a,.3)},()=>huefte(p,a),hi);armMisch(p,c,()=>armMisch(p,c,()=>{p._haengen(c);p.finger(c,.3)},()=>huefte(p,c),hi),()=>strecken(p,c,Z.clone().add(V(0,rk,0)),{st:.96,f:.92,je:{zei:.02,mit:.92,rin:.95,kle:.95,dau:.65}}),z)};
  return t=>{const q1=t-T1,q2=t-T2;steh(m,ZX,-.92,PI-.62,t,{y:GH,beugen:.03+.13*stufe(0,.18,q2),drehen:.20*stufe(0,.18,q2)});steh(r,ZX-.02,-2.08,.80,t,{y:GH,beugen:.03+.08*stufe(0,.18,q2-H),drehen:-.30*stufe(0,.18,q2-H)});
    spiel(m,q1,q2,1,V(ZX,GH+1.50,-1.75));spiel(r,q1-H,q2-H,-1,V(ZX+.16,GH+1.30,-1.25));
    kamBahn(b,t,[[0,[-1.75,1.52,-1.40],[-4.75,1.34,-1.47],46],[d,[-1.85,1.52,-1.45],[-4.75,1.35,-1.50],46]]);m.schau(haut(r,0,7,0),.6);r.schau(haut(m,0,7,0),.6);
    mf(m,t,[[0,'finster'],[T2,'wuetend',1,.12]]);mf(r,t,[[0,'finster',1],[T2+H,'wuetend',1.1,.12]]);m.gl();r.gl();m.krawatte.neu()}};
// ---------- 11b: Lucía am Steuer lässt den Becher sinken und prustet los
const s11b=b=>{const O=OR.kreuzung(b,{ziel:[-1.4,1.8,-6.8],weite:1.8,busklar:true,busmarke:'seite',schaerfe:.25});const l=L.lucia(b),be=D.becher(b),X=OR.BUSX+.62,Z=OR.BUSZ+4.60,d=b.dauer,T1=.06,T2=.30;
  return t=>{wo(l,X,Z,0,.42);const la=t-T2,w=la>0?sin(la*21)*.5+.5:0;l.sitzen(t,.72,{beugen:.04+.16*stufe(0,.12,la)*w-.02,kopf:[-.02+.14*stufe(0,.15,la)*w,0,.10*stufe(0,.3,la)]});l.updateMatrixWorld(true);l.hand('l',l._p(.16,1.02,.36),{finger:l._r_(-.2,.5,.8),flaeche:l._r_(-.1,-.3,1),ellbogen:l._r_(.9,-.8,-.2)});l.finger('l',.8,{dau:.6});
    const ab=stufe(T1,T1+.35,t),Pb=mix(mund(l).add(V(-.070,-.085,.075)),l._p(-.155,1.235,.27),ab);becherHalt(l,'r',be,Pb,{auf:V(.10*(1-ab),1,.10*(1-ab)).normalize(),yaw:2.6,ell:[-.9,-.8,-.1],fl:[.92,0,.10]});
    kamBahn(b,t,[[0,[X-.16,GH+1.92,Z+1.55],[X-.03,1.90,Z],25],[d,[X-.14,GH+1.90,Z+1.42],[X-.03,1.875,Z],25]]);l.schau(V(-4.4,1.5,-1.2),.5);mf(l,t,[[0,'klappzu'],[T2-.02,'prustet',1.05,.10],[T2+.42,'lacht',1.15,.2]]);l.gl()}};
// ---------- 12: Gesichter an der Scheibe
// drückt alles, was über die Scheibe hinausragt, platt an das Glas (örtliches x des Busses)
export const platt=(m,G,xg,U=G._pl??=(G._pl={a:{value:new T.Matrix4()},b:{value:new T.Matrix4()}}))=>{m.traverse(o=>{if(!o.isMesh)return;const L=Array.isArray(o.material)?o.material:[o.material],N=L.map(vor=>{const mt=vor.clone();mt.userData=vor.userData;mt.onBeforeCompile=(q,r)=>{vor.onBeforeCompile?.call(mt,q,r);q.uniforms.uPA=U.a;q.uniforms.uPB=U.b;q.vertexShader='uniform mat4 uPA,uPB;\n'+q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 wp=modelMatrix*vec4(transformed,1.);vec4 lp=uPB*wp;float gx=${xg.toFixed(4)}+(lp.y<2.37?.075*(1.-smoothstep(1.19,1.33,lp.y)):.075),mm=.020;lp.x=lp.x<gx+mm?gx+mm*exp((lp.x-gx-mm)/mm):lp.x;wp=uPA*lp;mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;}`)};mt.customProgramCacheKey=()=>'platt98'+xg+(vor.customProgramCacheKey?.call(vor)??'');return mt});o.material=Array.isArray(o.material)?N:N[0]});return()=>{G.updateMatrixWorld(true);U.a.value.copy(G.matrixWorld);U.b.value.copy(G.matrixWorld).invert()}};
const s12=b=>{const O=OR.kreuzung(b,{ziel:[-3.6,1.6,-12],weite:5,halte:false,busmarke:'keine',hell:.75,sonne:[-.62,.62,-.35]});const G=O.bus,XG=-1.262,m=L.mateo(b),d=b.dauer;
  // [Gast, z im Bus, Höhe zusätzlich, Zeitpunkt, zeigende Hand, Miene, Neigung, Höhe der zeigenden Hand]
  const LE=[[1,-3.36,.02,-.30,'l','lacht',.10],[0,-2.88,-.05,-.10,'l','prustet',-.12],[2,-2.30,.01,.12,'l','lacht',.14],[3,-1.84,.05,.30,'r','prustet',-.08],[7,-1.36,-.03,.50,'l','lacht',.12],[5,-.80,.02,.70,'l','prustet',-.10],[6,-.42,.03,.86,'l','lacht',.10],[4,-.01,-.04,1.02,'r','prustet',-.08,-.30]].map(([i,z,h,T0,zg,mi,ne,zy=-.14])=>{const g=L.gast(b,i);G.add(g);return{g,i,z,h,T0,zg,mi,ne,zy,p:platt(g,G,XG)}});
  return t=>{const w=1;G.rotation.z=.026*w*sin(t*11);G.position.y=.030*w*abs(sin(t*11));G.updateMatrixWorld(true);
    for(const L0 of LE){const {g,i,z,h,T0,zg,mi,ne,zy}=L0,q=t-T0,u=stufe(-.30,0,q),la=sin(t*17+i*1.7),ho=1.40-(g._r('kopf').y+.03)*g.scale.y+h;const stell=x=>{g.position.set(x,.42+Math.max(-.12,Math.min(.34,ho)),z);g.rotation.set(0,-PI/2,0);g.updateMatrixWorld(true);g.pose({tief:.02+.012*la,beugen:.16*u,kopf:[-.10*u+.02*la,.0,ne+.04*la],atem:la});g.fuss('l',g._p(.12,0,-.12));g.fuss('r',g._p(-.12,0,-.24));g.updateMatrixWorld(true)};
      // Nase gerade so weit, dass sie sich an der Scheibe platt drückt
      stell(-.90);const nx=G.worldToLocal(haut(g,0,6.93,0)).x;stell(-.90+(XG-.010+.24*(1-u)-nx));const KP=g.worldToLocal(g.k.kopf.getWorldPosition(V()));
      for(const [n,s] of [['l',1],['r',-1]]){const zeigt=n===zg,Y=KP.y+(zeigt?zy:.02)+.02*sin(t*9+i),P=G.localToWorld(V(XG+.010,0,z)).setY(g.localToWorld(V(0,Y,0)).y).addScaledVector(g._r_(s,0,0),zeigt?.16:.155);armMisch(g,n,()=>{g._haengen(n);g.finger(n,.3)},()=>zeigt?kuppe(g,n,P,{finger:g._r_(-s*.45,.10,.85),flaeche:g._r_(-s*.2,-1,.1),ellbogen:g._r_(s*.7,-1,-.2)}):flach(g,n,P,{finger:g._r_(s*.22,1,.05),flaeche:g._r_(0,0,1),ellbogen:g._r_(s*.6,-1,-.3)},.04,{spreiz:.4,dau:-.2}),stufe(-.25,-.02,q))}
      g.schau(m.k.kopf.getWorldPosition(V()).add(V(-.6,0,0)),.16);mf(g,t+i*.37,[[0,mi,1.1]]);L0.p()}
    const zk=OR.BUSZ+kf(t,[[0,-3.12],[.35,-3.05],[1.05,-2.0],[1.55,-1.36],[1.80,-1.05],[2.20,.43],[d,.45]]);const na=stufe(1.80,2.20,t);
    const RO=stufe(1.8,2.4,t);steh(m,-4.42,OR.BUSZ+.46,-PI/2-.12,t,{y:GH,beugen:.05,tief:.02,kopf:[.12*RO,0,0]});schultern(m,1.9*RO);m._haengen('l');m._haengen('r');m.rot.value=RO;m.gl();m.krawatte.neu();
    b.kamera([lerp(-4.86,-5.72,na),1.80,zk],[-3.3,lerp(1.80,1.74,na),zk+lerp(.10,.0,na)],lerp(38,40,na),{t,wackeln:.004});b.cam.updateMatrixWorld(true);b.fokus?.([lerp(-3.33,-4.50,na),1.78,zk],{blende:.5});m.schau(b.cam.position.clone().add(V(0,-.35*RO,.5)),.4);mf(m,t,[[0,'ertappt'],[2.35,'peinlich2',1.1,.3]])}};
export const TB=[S('Wer ist das',7,null,0,-.42,s7),S('Strafzettel',8,null,0,0,s8),S('lacht und wirft',8,'lacht',0,-.02,s8b),S('schreibt keinen',9,null,0,0,s9),S('kein Wort',10,null,0,0,s10),S('macht ihn nach',11,null,0,0,s11),S('Lucia prustet',12,null,0,luecke([11,'nach'],[12,'Kein'],.06),s11b),S('Gesichter am Bus',12,null,0,luecke([11,'nach'],[12,'Kein'],.33),s12)];
