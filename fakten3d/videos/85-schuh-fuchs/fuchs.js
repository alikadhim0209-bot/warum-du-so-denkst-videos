// Rotfuchs: schlank, vier dünne dunkle Läufe, spitze Schnauze, weiße Kehle und Schwanzspitze. Blick +z, Boden y=0, linke Seite +x. Schulterhöhe rund 40 cm
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {smin,smax,ellipsoid,kapsel,netz} from 'sdf';
import {Tier,merk,F,misch,ss,gewichte,fell,fellShader,halme,schwanz,hornGeo,mergeGeometries} from './tier.js';
const PI=Math.PI,{sin,cos,abs,hypot,max,exp}=Math;
const OR=F('#c65a18'),OD=F('#8f3b12'),OH=F('#dd8f4c'),WE=F('#f4ede1'),SW=F('#1d1512'),GR=F('#6b4a38');
// Läufe um ein Sechstel kürzer als der Entwurf: yn = Entwurf -> Bild, yo = zurück
const yn=y=>y<.30?y*.83:y-.051,yo=y=>y<.249?y/.83:y+.051;
const KZ=.82,rumpf=(x,yb,z)=>.81*rumpf0(x,yo(yb),z/KZ);// Rumpf auch in der Länge gestaucht
const rumpf0=(x,y,z)=>{const a=abs(x);let d=ellipsoid(a,y,z,[0,.318,.095],[.066,.088,.125]);d=smin(d,ellipsoid(a,y,z,[0,.334,-.06],[.055,.064,.170]),.06);d=smin(d,ellipsoid(a,y,z,[0,.336,-.205],[.060,.072,.095]),.05);d=smin(d,kapsel(a,y,z,[0,.350,.160],[0,.428,.262],.062,.050),.05);
  let v=kapsel(a,y,z,[.040,.325,.130],[.047,.215,.100],.036,.021);v=smin(v,kapsel(a,y,z,[.047,.215,.100],[.046,.078,.118],.0185,.0118),.012);v=smin(v,kapsel(a,y,z,[.046,.078,.118],[.046,.022,.132],.0122,.0125),.008);v=smin(v,ellipsoid(a,y,z,[.046,.0155,.150],[.0185,.0160,.0290]),.010);
  let h=kapsel(a,y,z,[.040,.325,-.205],[.053,.212,-.135],.050,.028);h=smin(h,kapsel(a,y,z,[.053,.212,-.135],[.050,.118,-.262],.0240,.0125),.022);h=smin(h,kapsel(a,y,z,[.050,.118,-.262],[.048,.024,-.232],.0120,.0122),.008);h=smin(h,ellipsoid(a,y,z,[.048,.0155,-.212],[.0180,.0158,.0300]),.010);return smin(d,smin(v,h,.004),.030)};
const K={r:[null,[0,.33,-.05],[0,.33,-.04],-1],hi:['r',[0,.335,-.12],[0,.335,-.25],.075],br:['r',[0,.33,-.02],[0,.32,.13],.075],h:['br',[0,.360,.165],[0,.440,.250],.045],k:['h',[0,.455,.268],[0,.47,.36],-1]};
for(const [n,s] of [['l',1],['r',-1]])Object.assign(K,{['v_'+n]:['br',[.040*s,.325,.130],[.047*s,.215,.100],.030,s],['w_'+n]:['v_'+n,[.047*s,.215,.100],[.046*s,.078,.118],.016,s],['p_'+n]:['w_'+n,[.046*s,.078,.118],[.046*s,.015,.150],.013,s],['b_'+n]:['hi',[.040*s,.325,-.205],[.053*s,.212,-.135],.040,s],['c_'+n]:['b_'+n,[.053*s,.212,-.135],[.050*s,.118,-.262],.018,s],['d_'+n]:['c_'+n,[.050*s,.118,-.262],[.048*s,.015,-.212],.013,s]});
for(const n in K)for(const j of [1,2])K[n][j]=[K[n][j][0],yn(K[n][j][1]),K[n][j][2]*KZ];
const N=Object.keys(K);
const farbeR=(x,yb,zb)=>{const y=yo(yb),z=zb/KZ,a=abs(x),n=rausch(x*26,y*26,z*26),n2=rausch(x*8,y*8,z*8);let c=misch(OR,OD,clamp(.30*n+.9*ss(.375,.420,y)*ss(.16,.05,z)));c=misch(c,OH,clamp(.65*ss(.335,.270,y)+.25*n2)*(y>.18?1:0));
  c=misch(c,WE,.95*ss(.268,.240,y+.012*n)*ss(.05,.035,a)*(y>.19?1:0));// Bauch
  const br=ss(.13,.19,z)*ss(.064,.036,a+.010*n)*ss(.17,.23,y)*ss(.47,.40,y-.35*(z-.2));c=misch(c,WE,.96*br);
  const lauf=z>0?ss(.215,.150,y+.02*n):ss(.150,.095,y+.02*n);c=misch(c,SW,.94*lauf);return c};
const strichR=(x,yb,z)=>yo(yb)<.20?[0,-1,z>0?.05:-.05]:z>.17?[x*3,-1,-.35]:[x*2.2,-.55,-1];
// ---------- Kopf: Ursprung Schädelmitte
const E=[.0262,.0085,.0440];
const kopfF=(x,y,z)=>{const a=abs(x);let d=ellipsoid(a,y,z,[0,.002,-.008],[.0450,.0395,.0540]);d=smin(d,ellipsoid(a,y,z,[.026,-.014,.010],[.0270,.0230,.0330]),.022);d=smin(d,kapsel(a,y,z,[0,-.002,.040],[0,-.0135,.1140],.0215,.0095),.026);d=smin(d,ellipsoid(a,y,z,[.0085,-.0200,.0920],[.0080,.0072,.0240]),.010);d=smin(d,ellipsoid(a,y,z,[0,-.0105,.1235],[.0092,.0078,.0080]),.003);d=smax(d,-ellipsoid(a,y,z,[E[0]+.002,E[1],.0530],[.0118,.0088,.0120]),.005);return smax(d,-ellipsoid(a,y,z,[.0045,-.0112,.1310],[.0019,.0022,.0030]),.0012)};
const kieferF=(x,y,z)=>{const a=abs(x);let d=kapsel(a,y,z,[.017,-.026,.018],[.0055,-.0290,.092],.0105,.0052);d=smin(d,ellipsoid(a,y,z,[0,-.0290,.0880],[.0095,.0058,.0170]),.008);return smin(d,ellipsoid(a,y,z,[0,-.030,.045],[.0170,.0080,.0350]),.010)};
const farbeK=(x,y,z)=>{const a=abs(x),n=rausch(x*60,y*60,z*60);let c=misch(OR,OD,clamp(.28*n+.35*ss(.02,.04,y)));c=misch(c,OH,.45*ss(.03,.05,a)*ss(-.02,.02,y));
  const w=ss(-.0010-.02*ss(.05,.10,z)+.010*ss(.022,.044,a),-.0125+.010*ss(.022,.044,a),y+.004*n)*ss(-.018,.010,z);c=misch(c,WE,.96*w);
  c=misch(c,GR,.55*exp(-(((a-.0135-.16*(.09-z))/.0055)**2))*ss(.050,.066,z)*ss(-.022,-.010,y));
  c=misch(c,SW,.90*ss(.0148,.0118,hypot(a-E[0]-.001,(y-E[1])*1.35))*(z>.030?1:0));c=misch(c,SW,.75*exp(-(((a-.0160)/.0040)**2+((y-.0045)/.0045)**2))*(z>.04?1:0));
  if(z>.1155&&y>-.0205)c=SW;return c};
const farbeU=(x,y,z)=>misch(WE,SW,.0);
const strichK=(x,y,z)=>[x*10,.05+y*7,-1.0];
const ohrF=(x,y,z)=>{const h=clamp((y+.004)/.082),w=.0265*Math.pow(1-h,.72)+.0022;let d=ellipsoid(x,y,z,[0,.016,-.002],[.0275,.075,.0100]);d=smax(d,abs(x)-w,.004);d=smax(d,-ellipsoid(x,y,z,[0,.018,.0085],[.0200,.056,.0095]),.003);return max(d,-.012-y)};
const farbeO=(x,y,z,a,c,d)=>d>.15&&abs(x)<.021-.24*y?misch(F('#e9d3b8'),F('#b98568'),ss(.0,.05,y)*.6):misch(OR,SW,ss(.006,.030,y));
export class Fuchs extends Tier{
  constructor(b,{dicht=1}={}){super(K);const M=(g,m,s=true)=>{const o=new T.Mesh(g,m);o.castShadow=s;o.receiveShadow=true;return o};
    const fm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:1}),{fein:330,staerke:.5}),hm=fellShader(new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),{strich:false});
    const G=merk('fuchs85'+dicht,()=>{const g=netz(rumpf,[[-.115,-.006,-.33],[.115,.52,.33]],.0050);gewichte(g,K,N,.045);fell(g,rumpf,farbeR,strichR,.7);
      const h=halme(g,{n:Math.round(82000*dicht),l:(x,yb,zb)=>{const y=yo(yb),z=zb/KZ,lauf=z>0?ss(.13,.24,y):ss(.10,.22,y);return lerp(.0048,lerp(.029,.042,ss(.12,.20,z)*ss(.52,.40,y)),lauf)},breit:.0021,kamm:strichR,steh:.22,wirr:.34,krumm:.45,farbe:farbeR,wurzel:.78,spitze:1.12});
      const k=fell(netz(kopfF,[[-.062,-.05,-.068],[.062,.052,.140]],.0019),kopfF,farbeK,strichK,.6),kh=halme(k,{n:Math.round(26000*Math.max(.6,dicht)),l:(x,y,z)=>{const a=abs(x);if(hypot(a-E[0],(y-E[1])*1.2)<.0145&&z>.030)return 0;if(z>.113)return 0;if(z>.055)return .0030;return lerp(.0070,.0260,ss(.024,.046,a)*ss(.018,-.010,y)*ss(.045,.005,z))},breit:.0013,kamm:strichK,steh:.20,wirr:.28,krumm:.45,farbe:farbeK,wurzel:.82,spitze:1.10});
      const u=fell(netz(kieferF,[[-.036,-.045,.0],[.036,-.012,.112]],.0018),kieferF,farbeU,strichK,.3),uh=halme(u,{n:5000,l:(x,y,z)=>y>-.026?0:.0042*(z>.09?.5:1),breit:.0012,kamm:strichK,steh:.22,wirr:.3,krumm:.4,farbe:farbeU,wurzel:.85,spitze:1.08});
      const o=fell(netz(ohrF,[[-.034,-.016,-.016],[.034,.092,.014]],.0018),ohrF,farbeO,()=>[0,1,0],.3),oh=halme(o,{n:3600,l:(x,y,z)=>z>.0?.010*ss(.055,.0,y):.0038,breit:.0012,kamm:(x,y,z)=>z>0?[-x*20,1,.4]:[x*4,1,-.2],steh:.25,wirr:.4,krumm:.2,farbe:(x,y,z,a,c,d)=>farbeO(x,y,z,a,c,d),wurzel:.85,spitze:1.05});return{g,h,k,kh,u,uh,o,oh}});
    this.haut(G.g,fm);this.haut(G.h,hm,false);const ko=this.ko=new T.Group();ko.add(M(G.k,fm),M(G.kh,hm,false));
    this.ohr=[1,-1].map(s=>{const g=new T.Group();g.add(M(G.o,fm),M(G.oh,hm,false));g.position.set(s*.0290,.0290,-.0140);ko.add(g);return g});
    this.kf=new T.Group();this.kf.position.set(0,-.018,.014);const ki=new T.Group();ki.position.set(0,.018,-.014);ki.add(M(G.u,fm),M(G.uh,hm,false));{const z=M(new T.SphereGeometry(1,18,10),new T.MeshStandardMaterial({color:'#c4736c',roughness:.55}),false);z.scale.set(.0085,.0025,.030);z.position.set(0,-.0235,.066);ki.add(z)}this.kf.add(ki);ko.add(this.kf);
    // Nase glatt, Augen bernstein mit senkrechter Pupille, Lider
    const na=M(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:'#14100f',roughness:.42}),false);na.scale.set(.0094,.0076,.0072);na.position.set(0,-.0098,.1250);ko.add(na);
    const R=.0098,iris=new T.MeshPhysicalMaterial({color:'#c07a1c',roughness:.10,clearcoat:1}),pu=new T.MeshPhysicalMaterial({color:'#060403',roughness:.08,clearcoat:1}),lm=new T.MeshStandardMaterial({color:'#4a2614',roughness:.95});this.lid=[];this.aug=[];
    for(const s of [1,-1]){const g=new T.Group();g.position.set(s*E[0],E[1]-.0005,.0415);g.rotation.set(0,s*.50,s*-.16);const e=new T.Group();e.add(M(new T.SphereGeometry(R,28,20),iris,false));const k=new T.SphereGeometry(R*1.012,24,10,0,7,0,.50);k.rotateX(PI/2);const p=M(k,pu,false);p.scale.set(.62,1.12,1.0);e.add(p);g.add(e);const L=[1,-1].map(o=>{const li=new T.Group(),m=M(new T.SphereGeometry(R*1.07,24,10,0,7,0,PI/2),lm,false);if(o<0)m.rotation.x=PI;li.add(m);g.add(li);return li});g.scale.set(1,.92,.90);ko.add(g);this.lid.push(L);this.aug.push(e)}
    {const L=[];for(const s of [1,-1])for(let i=0;i<8;i++){const r=i%2,c=Math.floor(i/2),l=.050+.025*zufall(i,s+4),st=[s*(.0115+c*.0014),-.0150-r*.004,.098-c*.005],ho=(1-r)*.25-.05;L.push(hornGeo([st,[st[0]+s*l*.5,st[1]+l*.5*ho+.003,st[2]-.004],[st[0]+s*l*.95,st[1]+l*ho-.006,st[2]-.022]],u=>.00038*(1-u*.85),()=>[.06,.05,.045],{seg:8,rund:4}))}ko.add(M(mergeGeometries(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),false))}
    ko.scale.setScalar(1.13);this.dran('k',ko,[0,.408,.262]);
    const cT=(i,u)=>misch(misch(OR,OD,.55*zufall(i,9)),misch(WE,SW,.0),ss(.70,.80,u+.05*(zufall(i,8)-.5)));
    this.sw=schwanz({l:.40,n:10,r:u=>.012+.020*sin(PI*clamp(u*.9+.08))**.8,farbe:u=>u>.80?WE:misch(OR,OD,.4),quaste:{ab:.02,l:.062,n:Math.round(27000*Math.max(.5,dicht)),breit:.0027,bauch:.034,ruhig:true,farbe:(i,u)=>u<.72&&zufall(i,7)<.05?SW:cT(i,u)},mat:fm,matQ:new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})});this.dran('hi',this.sw,[0,.302,-.228]);this.stell()}
  // hals/nick/dreh/neig = Kopf, ohr = [links,rechts] 0 seitlich … 1 nach vorn, maul 0…1, lid 0 zu … 1 auf, blick [x,y], tief = Vorderkörper senken, sw = Schwanzhub
  stell({t=0,hals=0,nick=0,dreh=0,neig=0,ohr=[1,1],maul=0,lid=.86,blick=[0,0],tief=0,sw=0,wedel=.1,geh=0}={}){this.null();const k=this.k,a=sin(t*3.2);k.br.scale.set(1+.010*a,1+.010*a,1);k.h.rotation.set(-.10+hals,dreh*.45,neig*.3);k.k.rotation.set(.10+nick-hals*.6,dreh*.55,neig*.7);
    for(const [n,s] of [['l',1],['r',-1]]){k['v_'+n].rotation.x=geh*s*.35;k['w_'+n].rotation.x=-Math.max(0,geh*s)*.45;k['b_'+n].rotation.x=-geh*s*.30;}
    this.ohr.forEach((o,i)=>{const s=i?-1:1,v=ohr[i]??1;o.rotation.set(lerp(-.45,-.06,v),s*lerp(1.1,.28,v),-s*lerp(.62,.30,v),'YXZ')});this.kf.rotation.x=.42*maul;const li=lid*(1-(Math.pow(clamp(1-abs(((t*.27+.4)%1)-.5)*28),.7)));this.lid.forEach(([o,u])=>{o.rotation.x=lerp(1.30,-1.02,li);u.rotation.x=lerp(-.05,.80,li)});this.aug.forEach(e=>e.rotation.set(-blick[1],blick[0],0));
    this.sw.stell((i,u)=>[.05*sin(t*1.7+u*2.4)*(i?1:0)+wedel*sin(t*2.1+u*2)*.2,i===0?1.02+sw:i<5?-.035:.075]);return this}
  // Punkt zwischen den Kiefern (Welt)
  mund(z=.088){return this.ko.localToWorld(V(0,-.0245,z))}
  achsen(){const q=this.ko.getWorldQuaternion(new T.Quaternion());return{x:V(1,0,0).applyQuaternion(q),y:V(0,1,0).applyQuaternion(q),z:V(0,0,1).applyQuaternion(q)}}
  // zwei Badelatschen an den Fersenkanten im Maul: hängen links und rechts schräg herab, Gesicht und Brust bleiben frei
  traegtLatschen(l,r,legS,w=0){const A=this.achsen(),P=this.mund(.082);for(const [g,s] of [[l,1],[r,-1]])legS(g,P.clone().addScaledVector(A.x,s*.004),A.x.clone().multiplyScalar(s*.80).addScaledVector(A.y,-.58+s*w).addScaledVector(A.z,.10),A.y.clone().multiplyScalar(.72).addScaledVector(A.x,s*.50).addScaledVector(A.z,.48),[0,.016,-.080])}
  // Laufschuh am Fersenrand: hängt mit der Spitze nach unten zur Seite, ganz unter dem Maul
  traegtSchuh(s,legS,{seit=1,w=0}={}){const A=this.achsen(),P=this.mund(.084);legS(s,P,A.x.clone().multiplyScalar(seit*(.62+w)).addScaledVector(A.y,-.78).addScaledVector(A.z,.10),A.y.clone().multiplyScalar(.62).addScaledVector(A.x,seit*.78),[0,.080,-.078])}
}
