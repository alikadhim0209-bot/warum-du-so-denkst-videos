// Ruderboot mit beweglichen Riemen. Längsachse z, Bug bei +z
import {T,V,lerp,clamp} from 'fakten3d';
import * as W from 'welt';
import {aufGeo} from '../../engine/marke.js';
const {sin,cos,abs,PI}=Math;
const halb=u=>.66*Math.pow(1-Math.pow(abs(u),2.5)*(u>0?.985:.60),.75),hoch=u=>.50+.24*u*u*(u>0?1.25:.55),kiel=u=>.10*Math.pow(abs(u),4)*(u>0?1.6:.6);
export function boot(b,{L=3.9,riemen=true}={}){const G=new T.Group();b.add(G);const l=L/2,n=44,k=12,aus=b.stoff('holz',{meter:.7,farbe:'#7a6b58'}),inn=b.stoff('holz',{meter:.6,farbe:'#a58d6c'}),br=b.stoff('holz',{meter:.5,farbe:'#b09672'}),rd=b.stoff('holz',{meter:.5,farbe:'#6a5138'});aus.side=inn.side=T.DoubleSide;
  const an=(g,m,p,r)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;G.add(o);return o};
  const pt=(u,q,d)=>{const w=Math.max(.012,halb(u)-d),y0=kiel(u)+d*1.2,y1=hoch(u);const f=Math.pow(abs(q),1.5);// breiter Boden, steile Seiten
    const x=Math.sign(q)*w*Math.pow(abs(q),.55)*(.80+.20*f),y=lerp(y0,y1,Math.pow(abs(q),2.4));const kl=.006*Math.max(0,sin(abs(q)*PI*7));return[x+Math.sign(q)*kl*(d?0:1),y,u*(l-(d?.03:0))]};
  const ha=(d,m)=>{const P=[],U=[],I=[];for(let i=0;i<=n;i++){const u=i/n*2-1;for(let j=0;j<=2*k;j++){const q=j/k-1,p=pt(u,q,d);P.push(...p);U.push(p[2],q*.8)}}for(let i=0;i<n;i++)for(let j=0;j<2*k;j++){const A=i*(2*k+1)+j,D=A+2*k+1;I.push(A,A+1,D,A+1,D+1,D)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return an(g,m)};const huelle=ha(0,aus);ha(.028,inn);
  // Kanal-Zeichen (Regel 21): mit weißer Farbe auf die Bordwand gemalt, wie ein Bootsname
  aufGeo(huelle,'ali-clips',{breite:.68,stil:'gemalt',richtung:[1,0,0],pos:[0,.355,-.84],tiefe:.3});
  // Heckspiegel
  {const q=[];for(let j=0;j<=2*k;j++){const p=pt(-1,j/k-1,0);q.push(new T.Vector2(p[0],p[1]))}const s=new T.Shape(q),g=new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false});an(g,aus,[0,0,-l-.012])}
  for(const s of [-1,1]){const p=[];for(let i=0;i<=n;i++){const u=i/n*2-1,q=pt(u,s,0);p.push(V(q[0]-s*.008,q[1]+.008,q[2]))}an(new T.TubeGeometry(new T.CatmullRomCurve3(p),60,.026,8),rd)}an(new T.CylinderGeometry(.03,.035,.40,10),rd,[0,.72,l-.02],[.12,0,0]);
  const innen=(z,y)=>{const u=z/l,w=Math.max(.012,halb(u)-.028),y0=kiel(u)+.034,y1=hoch(u);if(y<=y0)return 0;const q=Math.pow(clamp((y-y0)/(y1-y0)),1/2.4);return w*Math.pow(q,.55)*(.80+.20*Math.pow(q,1.5))};// halbe Innenbreite
  // geschlossener Boden knapp über der Wasserlinie, damit zwischen den Bodenbrettern kein Fluss zu sehen ist
  {const s=new T.Shape(),R=[];for(let i=0;i<=60;i++){const z=lerp(-l+.05,l-.05,i/60),x=innen(z,.070);if(x>.02)R.push([x+.004,-z])}R.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));for(let i=R.length-1;i>=0;i--)s.lineTo(-R[i][0],R[i][1]);an(new T.ShapeGeometry(s),rd,[0,.070,0],[-PI/2,0,0])}
  const bank=(z,t=.26)=>{const s=new T.Shape(),N=6;for(let i=0;i<=N;i++)s[i?'lineTo':'moveTo'](innen(z-t/2+t*i/N,.344)-.002,-(z-t/2+t*i/N));for(let i=N;i>=0;i--)s.lineTo(-innen(z-t/2+t*i/N,.344)+.002,-(z-t/2+t*i/N));an(new T.ExtrudeGeometry(s,{depth:.032,bevelEnabled:false}),br,[0,.344,0],[-PI/2,0,0])};G.baenke=[1.05,.02,-1.10];bank(1.05,.28);bank(.02,.28);bank(-1.10,.34);for(let i=-2;i<=2;i++){const x=abs(i)*.145+.0675;let a=0,e=0;while(a>-1.30&&innen(a-.02,.076)>x)a-=.02;while(e<1.20&&innen(e+.02,.076)>x)e+=.02;if(e-a>.3)an(new T.BoxGeometry(.135,.018,e-a),br,[i*.145,.085,(a+e)/2])};
  // Dollen und Riemen
  G.dolle=s=>V(s*(halb(-.144)+.0),hoch(-.144)+.105,-.144*l);for(const s of [-1,1]){const d=G.dolle(s);an(new T.BoxGeometry(.05,.10,.16),rd,[d.x,d.y-.065,d.z]);for(const e of [-1,1])an(new T.CylinderGeometry(.011,.011,.12,10),rd,[d.x,d.y+.02,d.z+e*.045])}
  const riem=()=>{const g=new T.Group();const o=(ge,p,r)=>{const m=new T.Mesh(ge,br);m.position.set(...p);if(r)m.rotation.set(...r);m.castShadow=m.receiveShadow=true;g.add(m)};o(new T.CylinderGeometry(.019,.021,2.25,12),[.60,0,0],[0,0,PI/2]);o(new T.CapsuleGeometry(.0205,.13,6,12),[-.50,0,0],[0,0,PI/2]);const s=new T.Shape();s.moveTo(0,-.022);s.quadraticCurveTo(.12,-.085,.55,-.075);s.lineTo(.57,.075);s.quadraticCurveTo(.12,.085,0,.022);o(new T.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}),[1.66,0,-.009]);return g};
  if(riemen){G.R={};for(const s of [-1,1]){const g=riem();G.add(g);G.R[s]=g}}
  // Riemen stellen: sch Schwenk (+ = Blatt nach vorn), heb = Blatt aus dem Wasser
  G.ruder=(sch,heb)=>{for(const s of [-1,1]){const g=G.R[s];g.position.copy(G.dolle(s));g.rotation.set(0,0,0);g.rotation.order='YZX';const dir=V(s*cos(sch),-.33+heb,sin(sch)).normalize();const x=dir,z=V(0,0,1).addScaledVector(x,-x.z).normalize(),y=z.clone().cross(x);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));if(s<0){}}G.updateMatrixWorld(true)};
  // Riemen eingezogen: sie liegen längs auf den Bänken
  G.einlegen=()=>{for(const s of [-1,1]){const g=G.R[s];g.position.set(s*.27,.398,-.80);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(-s*.07,0,1).normalize(),V(1,0,s*.07).normalize(),V(0,1,0)))}G.updateMatrixWorld(true)};
  G.griffe=s=>{G.updateMatrixWorld(true);return G.R[s].localToWorld(V(-.50,0,0))};G.riemdir=s=>V(1,0,0).applyQuaternion(G.R[s].getWorldQuaternion(new T.Quaternion()));
  if(riemen)G.ruder(.2,.12);G.halb=halb;G.hoch=hoch;return G}

// Rudern: der Mann sitzt auf der mittleren Bank und schaut zum Heck. Rückgabe: Zugstärke 0..1
export function rudert(F,G,L,t,{takt=.72,k=1}={}){const p=((t*takt)%1+1)%1,zug=p<.46,u=zug?p/.46:(p-.46)/.54,e=u*u*(3-2*u),sch=zug?lerp(.62,-.38,e):lerp(-.38,.62,e),heb=zug?0:.14*Math.sin(Math.PI*u);G.ruder(sch*k,heb+.02);F.position.set(0,.095,.08);F.rotation.set(0,PI,0);const r=(sch+.38);F.sitzen(t,.285,{beugen:-.05+.42*r,kopf:[-.10*r,0,0],drehen:0});for(const n of ['l','r'])F.fuss(n,F._p(n==='l'?.13:-.13,.0,.50),{spitze:-.25});for(const [n,s] of [['l',-1],['r',1]]){const g=G.griffe(s),d=G.riemdir(s),f=F._r_(0,.15,1).addScaledVector(d,-F._r_(0,.15,1).dot(d)).normalize();L.faust(F,n,g,{finger:f,flaeche:V(0,-1,0).addScaledVector(d,d.y).normalize(),ellbogen:F._r_(n==='l'?.8:-.8,-.6,-.6)},.92,.070,.032)}return zug?Math.sin(Math.PI*u):0}
