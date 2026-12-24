import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {Tier,F,misch,ss,auge,kralle,merk,halme,fellMat} from './tier.js';
// Buntspecht (Männchen), 4-fach vergrößert, klammert am Stamm: Stamm liegt bei +z, Schnabel zeigt nach +z, Spitze bei z=.325
const Z_=.325;
export const SPITZE=[0,.895,.325];
const f=(x,y,z)=>{const a=Math.abs(x);
  let d=ellipsoid(x,y,z,[0,.52,.0],[.125,.21,.13]);d=smin(d,ellipsoid(x,y,z,[0,.64,.02],[.115,.13,.12]),.08);d=smin(d,ellipsoid(x,y,z,[0,.36,.03],[.075,.12,.075]),.1);
  d=smin(d,kapsel(x,y,z,[0,.72,.02],[0,.86,.045],.085,.07),.07);d=smin(d,ellipsoid(x,y,z,[0,.905,.062],[.077,.075,.098]),.04);d=smin(d,ellipsoid(x,y,z,[0,.893,.13],[.045,.043,.05]),.04);
  d=smin(d,ellipsoid(a,y,z,[.115,.55,-.02],[.028,.19,.085]),.035); // Flügelbug
  d=smin(d,ellipsoid(a,y,z,[.06,.41,.10],[.045,.06,.07]),.04); // Schenkel
  return smax(d,-kugel(a,y,z,[.083,.916,.105],.02),.012)};
const K={rumpf:[null,[0,.42,.02],[0,.62,.0],.09],hals:['rumpf',[0,.72,.02],[0,.84,.04],.05],kopf:['hals',[0,.87,.05],[0,.9,.12],.05]};
const SW=F('#15151a'),WE=F('#f3ead8'),RO=F('#d3201c'),BE=F('#e2cfae');
export function muster(x,y,z,nx,ny,nz){const a=Math.abs(x);let c;
  if(y>.80){ // Kopf
    c=WE;const krone=ss(.928,.938,y-Math.max(0,.09-z)*.25+Math.max(0,z-.1)*-.25);c=misch(c,SW,krone);if(z>.145&&y>.90)c=BE;
    const st=.872-.5*(.12-z)*.25;c=misch(c,SW,ss(.013,.008,Math.abs(y-(.868+(.15-z)*-.12)))*ss(.02,.03,a)*(z<.17?1:0)); // Bartstreif
    if(z<.035&&a>.035)c=misch(c,SW,ss(.035,.02,Math.abs(z-.018))*ss(.80,.83,y)*(y<.93?1:0)); // Strich zum Nacken
    if(z<.012)c=y>.885&&y<.965?RO:SW;if(z>.02&&y<.856&&a<.05)c=WE;return c}
  const vorn=z>.035-ss(.7,.5,y)*.02&&a<.108;if(vorn){c=BE;if(y<.40)c=misch(BE,RO,ss(.42,.37,y));if(y>.62&&a>.07&&y<.82)c=misch(c,SW,ss(.72,.8,y)*ss(.07,.085,a));return c}
  if(a>.09&&y>.50&&y<.70&&z>-.055&&z<.05)return WE; // Schulterfleck
  return SW}
// Schwungfeder: flaches Blatt nach -y, mit weißen Binden
function feder(l,br,binden,rund=.5){return merk('fd'+[l,br,binden,rund],()=>{const P=[],C=[],I=[],n=28;for(let i=0;i<=n;i++){const u=i/n,w=br*.5*Math.min(1,u*7+.35)*(u>1-rund*.35?Math.sqrt(Math.max(0,1-((u-(1-rund*.35))/(rund*.35))**2)):1);const bi=binden&&(u*binden+.3)%1<.32&&u>.12;for(const s of[-1,-.12,0,.12,1]){P.push(s*w,-u*l,-Math.abs(s)*br*.09+.0);const c=bi&&Math.abs(s)>.5?WE:Math.abs(s)<.05?[.05,.045,.05]:[.009,.009,.012];C.push(...c)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g})}
export class Specht extends Tier{
  constructor({fuesse=true}={}){super({name:'specht',f,box:[[-.17,.2,-.17],[.17,1.0,.2]],s:.0068,knochen:K,bl:.07,farbe:(...q)=>muster(...q).map(v=>v*.8),
      fell:[{n:15000,flach:true,feder:true,breit:(x,y,z)=>y>.8?.0085:.021,l:(x,y,z)=>{if(Math.hypot(Math.abs(x)-.078,y-.916,z-.108)<.021)return 0;if(z>.172)return 0;return y>.82?.02:y>.72?.034:.05},dichte:(x,y,z)=>y>.8?3.2:1,steh:.14,wirr:.12,krumm:.12,wurzel:.7,spitze:1.05,kamm:(x,y,z)=>y>.8?[x*.5,-.55,-1]:[0,-1,.0],farbe:(...q)=>muster(...q)},
        {n:9000,breit:.0022,l:(x,y,z)=>y<.8||z>.172||Math.hypot(Math.abs(x)-.078,y-.916,z-.108)<.021?0:.024,dichte:(x,y,z)=>y>.8?6:.05,steh:.2,wirr:.2,krumm:.15,wurzel:.7,kamm:(x,y,z)=>[x*.5,-.5,-1],farbe:(...q)=>muster(...q)}],fellMat:{roughness:.5}});
    const fm=merk('fdm',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.45,side:T.DoubleSide}));
    // Flügel: gestaffelte Schwungfedern
    for(const s of[1,-1]){for(let i=0;i<11;i++){const u=i/10,g=new T.Mesh(feder(lerp(.26,.40,u),.05,7,.7),fm);g.rotation.order='YXZ';this.dran('rumpf',g,[s*lerp(.098,.128,1-u*.75)+s*.012,lerp(.60,.57,u),lerp(-.105,.015,1-u)-.005],[.10-.05*u,s*lerp(1.15,.85,u),s*lerp(-.10,-.24,u)])}}
    // Stützschwanz
    this.schwanz=new T.Group();this.schwanz.position.set(0,.30,.0);this.add(this.schwanz);for(let i=0;i<7;i++){const q=i-3,g=new T.Mesh(feder(.43-Math.abs(q)*.03,.052,Math.abs(q)>1?6:0,.9),fm);g.castShadow=true;g.position.set(q*.014,-.0,-.02-.004*Math.abs(q));g.rotation.set(-.72,q*.22,q*.075,'XYZ');this.schwanz.add(g)}
    // Schnabel: gerader Meißel
    const hm=merk('schn',()=>new T.MeshPhysicalMaterial({color:'#4a4d55',roughness:.32,clearcoat:.5}));const sg=merk('schng',()=>netz((x,y,z)=>{const u=clamp((z-.13)/.195),h=lerp(.030,.0075,u),w=lerp(.027,.0065,u);let d=(Math.pow(Math.pow(Math.abs(x)/w,1.5)+Math.pow(Math.abs(y-lerp(.893,.895,u))/h,1.5),1/1.5)-1)*Math.min(w,h);d=smax(d,z-.325,.004);d=smax(d,.12-z,.004);return d+.0022*Math.exp(-(((y-.892)/.0022)**2))},[[-.04,.85,.11],[.04,.94,.335]],.0034));
    const sn=this.dran('kopf',new T.Mesh(sg,hm));sn.position.set(...K.kopf[1].map(v=>-v));this.schnabel=sn;
    const bo=halmeBorsten();const bm=new T.Mesh(bo,fellMat({roughness:.7}));this.dran('kopf',bm);bm.position.set(...K.kopf[1].map(v=>-v));
    this.augen=[1,-1].map(s=>{const g=auge(.0165,{farbe:'#6b1f12',pupille:'gross'});this.dran('kopf',g,[.0705*s,.916,.1065]);g.rotation.set(0,1.15*s,0);const l=new T.Mesh(new T.SphereGeometry(.0182,24,12,0,6.2832,0,Math.PI/2),new T.MeshStandardMaterial({color:'#3a3a40',roughness:.7,side:T.DoubleSide}));g.add(l);g.lid=l;const r=new T.Mesh(new T.TorusGeometry(.0165,.0022,8,32),new T.MeshStandardMaterial({color:'#2a2a2e',roughness:.7}));r.position.z=.005;g.add(r);return g});this.lid(1);
    if(fuesse){const R0=.42,zs=x=>Z_+R0-Math.sqrt(R0*R0-x*x),zeh=[[-.026,.098],[.036,.102],[.072,-.040],[-.012,-.078]];
      const fg=merk('fuss',()=>{const T_=zeh.map(([dx,dy])=>{const p=u=>{const x=.085+dx*u,y=.375+dy*u;return[x,y,zs(x)-.0085-.010*Math.sin(u*Math.PI)*(u<1?1:0)]};return[p(.0),p(.35),p(.7),p(1)]});
        const f=(x,y,z)=>{const a=Math.abs(x);let d=kapsel(a,y,z,[.066,.40,.10],[.080,.362,.20],.0125,.0088);d=smin(d,kapsel(a,y,z,[.080,.362,.20],[.085,.375,Z_-.012],.0088,.0098),.012);const rg=Math.sin(z*420)*.0006*(z<Z_-.03?1:0);
          for(const q of T_){let e=9;for(let i=0;i<3;i++)e=smin(e,kapsel(a,y,z,q[i],q[i+1],.0088-.0011*i,.0078-.0011*i),.004);for(let i=1;i<4;i++)e=smin(e,kugel(a,y,z,[q[i][0],q[i][1],q[i][2]+.001],.0083-.0008*i),.004);e+=.0005*Math.sin(Math.hypot(a-.085,y-.375)*620);d=smin(d,e,.007)}return d+rg};
        return faerben(netz(f,[[-.185,.27,.09],[.185,.50,.40]],.0036),(x,y,z,nx,ny,nz)=>{const s=.8+.35*rausch(x*120,y*120,z*120)+.12*Math.sin(Math.hypot(Math.abs(x)-.085,y-.375)*620);return[.135*s,.135*s,.115*s]})});
      const fm2=new T.Mesh(fg,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,clearcoat:.12}));fm2.castShadow=fm2.receiveShadow=true;this.add(fm2);const km=merk('kum',()=>new T.MeshPhysicalMaterial({color:'#1d1b19',roughness:.32,clearcoat:.45}));
      for(const s of[1,-1])for(const [dx,dy] of zeh){const x=.085+dx,y=.375+dy,l=Math.hypot(dx,dy),k=kralle(.044,.0066,km,.72);k.position.set(x*s,y,zs(x)-.0095);k.up.set(0,0,-1);const x2=x+dx/l*.05;k.lookAt(V(x2*s,y+dy/l*.05,zs(x2)-.012));k.castShadow=true;this.add(k)}}}
  lid(o){for(const a of this.augen)a.lid.rotation.x=lerp(1.4,-.75,o);return this}
  blinzeln(t){const p=(t+.4)%2.2;return p<.14?Math.abs(p-.07)/.07:1}
  // p=1 Kontakt mit dem Holz, p=0 ausgeholt
  hacken(p,w=1){const q=(1-p)*w,k=this.k;k.rumpf.rotation.x=-.07*q;k.hals.rotation.x=-.42*q;k.kopf.rotation.x=.36*q;return this}
}
function halmeBorsten(){return merk('borst',()=>{const g=netz((x,y,z)=>ellipsoid(x,y,z,[0,.893,.152],[.03,.031,.02]),[[-.05,.84,.12],[.05,.94,.18]],.006);return halme(g,{n:900,breit:.0022,l:()=>.034,steh:.18,wirr:.3,krumm:.1,wurzel:.8,kamm:(x,y,z)=>[0,0,1],farbe:(x,y)=>y>.88?BE:SW})})}
// Stamm mit Rindenrelief; Vorderseite (zum Vogel) bei z=.325, Loch auf Schnabelhöhe
export function stamm(b,{loch=.05,tiefe=.10,farbe='#8a6f55',oben=1.9,unten=-.8,r=.42,geo=true}={}){const g=merk('stamm'+[loch,tiefe,oben,unten,r,farbe],()=>{const cz=.325+r;const fu=(x,y,z)=>{const w=Math.atan2(x,-(z-cz)),q=Math.hypot(x,z-cz);const rn=Math.abs(rausch(w*7,y*2.1,1)+.5*rausch(w*15,y*4.5,5));let d=q-r-.004+.04*Math.max(0,.36-rn)*1.0+.008*rausch(w*30,y*24,2);const fl=Math.hypot(x,y-.62);d=Math.max(d,(q-r)+.0*fl);const nah=Math.exp(-((Math.hypot(x*1.2,(y-.7)*.6)/.33)**4));d=lerp(d,q-r-.0,nah*.75);if(loch)d=smax(d,-ellipsoid(x,y,z,[0,.895,.325],[loch,loch*1.15,tiefe]),.014);return d};
    const G=netz(fu,[[-r-.05,unten,.28],[r+.05,oben,.325+r*1.25]],.0165),A=F(farbe),D=F('#3c2c20'),H=F('#e7c08a'),M=F('#7d9a4a');return faerben(G,(x,y,z,nx,ny,nz)=>{const w=Math.atan2(x,-(z-cz)),rn=Math.abs(rausch(w*7,y*2.1,1)+.5*rausch(w*15,y*4.5,5));const s=.8+.35*rausch(x*24,y*14,z*24)+.2*rausch(x*70,y*30,z*70);let c=misch(A,D,ss(.05,.32,.36-rn)*.75);c=misch(c,M,ss(.25,.6,rausch(w*3+4,y*2,3))*.55);if(loch){const d=Math.hypot(x,(y-.895)*.87);c=misch(c,H,ss(loch*1.5,loch*1.02,d+.012*rausch(x*60,y*60,1)))}return c.map(v=>v*s)})});
  if(!g.attributes.uv){const p=g.attributes.position,u=new Float32Array(p.count*2),cz=.325+r;for(let i=0;i<p.count;i++){u[i*2]=Math.atan2(p.getX(i),-(p.getZ(i)-cz))*r*1.4;u[i*2+1]=p.getY(i)*.75}g.setAttribute('uv',new T.BufferAttribute(u,2))}const m=b.stoff('rinde',{rau:.9,tiefe:2.5});m.vertexColors=true;m.color.setRGB(3.4,3.9,4.6);return b.netz(g,m)}
// Knochenschädel im selben Raum wie der Kopf; schnitt = Halbschnitt (x<0 weg)
export function schaedelGeo(){return merk('schaedel',()=>netz((x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(x,y,z,[0,.918,.030],[.062,.056,.060]);d=smin(d,kapsel(x,y,z,[0,.925,.07],[0,.905,.14],.036,.026),.03);const u=clamp((z-.13)/.195),h=lerp(.021,.007,u),w=lerp(.024,.006,u);let s=(Math.pow(Math.pow(Math.abs(x)/w,1.7)+Math.pow(Math.abs(y-.9)/h,1.7),1/1.7)-1)*Math.min(w,h);s=smax(s,z-.322,.004);s=smax(s,.10-z,.01);d=smin(d,s,.018);
  let uk=kapsel(a,y,z,[.043,.868,.045],[.012,.874,.17],.0085,.0085);uk=smin(uk,kapsel(x,y,z,[0,.876,.16],[0,.888,.295],.012,.0045),.012);d=Math.min(d,uk);
  d=smax(d,-ellipsoid(a,y,z,[.052,.912,.098],[.036,.034,.036]),.008);d=smax(d,-ellipsoid(a,y,z,[.02,.905,.17],[.01,.007,.022]),.005);return d+.0009*rausch(x*150,y*150,z*150)},[[-.08,.84,-.05],[.08,.99,.335]],.0036))}
export const knochen=()=>new T.MeshPhysicalMaterial({color:'#f0e4c8',roughness:.55,clearcoat:.15});
// Gehirn: vogel=true klein und glatt, sonst Mensch mit Windungen (Länge ~1)
export function hirnGeo(vogel){return merk('hirn'+vogel,()=>{if(vogel)return netz((x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(a,y,z,[.17,.05,.12],[.21,.24,.36]);d=smin(d,ellipsoid(x,y,z,[0,-.02,-.33],[.16,.18,.18]),.05);d=smin(d,ellipsoid(a,y,z,[.24,-.12,-.08],[.13,.12,.15]),.05);d=smin(d,kapsel(x,y,z,[0,-.15,-.25],[0,-.35,-.42],.09,.06),.06);d+=.02*Math.exp(-((x/.02)**2))*(y>0?1:0);if(z<-.2)d+=.008*Math.sin(y*90);return d+.006*rausch(x*9,y*9,z*9)},[[-.45,-.5,-.62],[.45,.4,.55]],.018);
  return faerben(netz((x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(a,y,z,[.17,.08,.02],[.2,.29,.46]);d=smin(d,ellipsoid(a,y,z,[.22,-.08,.08],[.14,.13,.27]),.05);const w=rausch(x*5.5+9,y*5.5,z*5.5)*2.6+rausch(x*11,y*11,z*11)*.8;d+=.017*(1-Math.min(1,Math.abs(Math.sin(w*3.1))*2.2));d+=.05*Math.exp(-((x/.018)**2));let c=ellipsoid(a,y,z,[.09,-.2,-.31],[.15,.1,.14])+.006*Math.sin(y*120);d=Math.min(d,c);return smin(d,kapsel(x,y,z,[0,-.12,-.16],[0,-.45,-.24],.07,.045),.03)},[[-.45,-.5,-.55],[.45,.45,.55]],.0145),(x,y,z,nx,ny,nz)=>{const w=rausch(x*5.5+9,y*5.5,z*5.5)*2.6+rausch(x*11,y*11,z*11)*.8,s=Math.min(1,Math.abs(Math.sin(w*3.1))*1.7);const q=lerp(.42,1,s);return[q,q*lerp(.7,1,s),q*lerp(.72,1,s)]})})}
