// Fingergrundgelenk im Längsschnitt (Schnittebene z=0). Finger steht senkrecht, unterer Knochen fest, oberer wandert mit g nach oben.
import {T,V,lerp,clamp,stufe,zufall,malTex,rausch} from 'fakten3d';
const G=(x,b)=>Math.exp(-(x*x)/(b*b));
function flaeche(eltern,mat,nu,nv,uvS=1){const n=(nu+1)*(nv+1),g=new T.BufferGeometry(),P=new Float32Array(n*3),U=new Float32Array(n*2),I=[];g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;I.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}g.setIndex(I);
  const m=new T.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;eltern.add(m);m.setze=(f,uy=0)=>{let k=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){const p=f(i/nu,j/nv);P[k*3]=p[0];P[k*3+1]=p[1];P[k*3+2]=p[2]||0;U[k*2]=p[0]*uvS;U[k*2+1]=(p[1]-uy)*uvS}g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()};return m}
// Polylinie nach v 0..1 abtasten (weich)
const kurve=(pts)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),false,'centripetal');return v=>c.getPoint(clamp(v))};
const texMark=()=>malTex('k7mark',512,512,(c,w,h)=>{c.fillStyle='#e9b98c';c.fillRect(0,0,w,h);for(let i=0;i<1100;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=4+zufall(i,3)*11;for(const ox of [0,w,-w])for(const oy of [0,h,-h]){c.fillStyle=i%3?`rgba(176,74,52,${.25+zufall(i,4)*.35})`:'rgba(255,226,186,.6)';c.beginPath();c.ellipse(x+ox,y+oy,r*.62,r,zufall(i,5)*3,0,7);c.fill()}}});
const texFett=()=>malTex('k7fett',512,512,(c,w,h)=>{c.fillStyle='#e58a72';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=zufall(i,1)*w,y=zufall(i,2)*h,r=15+zufall(i,3)*17;for(const ox of [0,w,-w])for(const oy of [0,h,-h]){const q=c.createRadialGradient(x+ox-r*.25,y+oy-r*.3,1,x+ox,y+oy,r);q.addColorStop(0,'#ffdba0');q.addColorStop(.8,'#f6b578');q.addColorStop(1,'rgba(222,124,92,.9)');c.fillStyle=q;c.beginPath();c.arc(x+ox,y+oy,r,0,7);c.fill()}}});
const M=(farbe,x={})=>new T.MeshPhysicalMaterial({color:farbe,roughness:.5,clearcoat:.35,clearcoatRoughness:.3,side:T.DoubleSide,...x});
export const blaseMat=(farbe='#ffffff')=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:new T.Color(farbe)},k:{value:1}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*(\n#ifdef USE_INSTANCING\ninstanceMatrix*\n#endif\nvec4(position,1.));v=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 f;uniform float k;varying vec3 n,v;void main(){vec3 N=normalize(n);float r=pow(1.-abs(dot(N,normalize(v))),1.7);float s=smoothstep(.93,.97,dot(N,normalize(vec3(-.45,.6,.72))))+.5*smoothstep(.95,.98,dot(N,normalize(vec3(.5,-.55,.7))));gl_FragColor=vec4(mix(f*.93,vec3(1.),clamp(r+s,0.,1.)),clamp(.30+.75*r+s,0.,1.)*k);\n#include <colorspace_fragment>\n}'});
export class Gelenk extends T.Group{
  constructor({arthrose=0}={}){super();this.a=arthrose;const A=arthrose;
    this.fett=[-1,1].map(()=>flaeche(this,M('#ffffff',{map:texFett(),bumpMap:texFett(),bumpScale:1.5}),4,90,.55));
    this.haut=[-1,1].map(()=>flaeche(this,M('#e39a78'),2,120));this.ober=[-1,1].map(()=>flaeche(this,M('#f2b797'),2,120));
    this.sehne=[-1,1].map(()=>flaeche(this,M('#f6ead6',{roughness:.35,clearcoat:.7}),6,70));
    this.aussen=flaeche(this,M('#e8a27c',{clearcoat:.12}),48,130);
    this.ruecken=flaeche(this,M(A?'#c14a44':'#5fa9cf',{roughness:.35}),32,40);
    this.kap=[-1,1].map(()=>flaeche(this,M(A?'#e0453c':'#d9655c',{roughness:.35,clearcoat:.8}),6,40));
    this.fluid=flaeche(this,new T.MeshPhysicalMaterial({color:A?'#d9b45a':'#37b9ff',emissive:A?'#8a5a10':'#0a7fd6',emissiveIntensity:.4,roughness:.3,clearcoat:1,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false}),24,40);this.fluid.renderOrder=2;
    const kn=()=>flaeche(this,M('#f7ead0',{roughness:.45}),16,110),mk=()=>flaeche(this,M('#ffffff',{map:texMark(),bumpMap:texMark(),bumpScale:2.5,roughness:.7}),16,100,.8);
    this.ku=kn();this.ko=kn();this.mu=mk();this.mo=mk();const cm=()=>flaeche(this,M(A?'#d8c79a':'#dff4fb',{roughness:.2,clearcoat:1,emissive:A?'#000':'#3d7f96',emissiveIntensity:.18}),40,6);this.cu=cm();this.co=cm();
    this.cur=flaeche(this,M(A?'#d8c79a':'#cfeaf4',{roughness:.2,clearcoat:1}),24,24);this.cor=flaeche(this,M(A?'#d8c79a':'#cfeaf4',{roughness:.2,clearcoat:1}),24,24);
    const bm=this.bm=blaseMat('#d8f3ff');this.blase=new T.Mesh(new T.SphereGeometry(1,48,32),bm);this.blase.renderOrder=5;this.add(this.blase);
    this.klein=new T.InstancedMesh(new T.SphereGeometry(1,20,14),blaseMat('#d8f3ff'),46);this.klein.frustumCulled=false;this.klein.renderOrder=6;this.add(this.klein);this.gef=[['#d8322c',.026,.86,1.7],['#3f6fc9',.030,.80,4.1],['#ffd95a',.020,.915,.4]].map(([f,r,x,ph])=>{const m=flaeche(this,M(f,{roughness:.3,clearcoat:.8}),10,120);m.userData={r,x,ph};return m});this.asz=Array.from({length:9},(_,i)=>{const m=flaeche(this,M(i%3===1?'#3f6fc9':'#d8322c',{roughness:.3,clearcoat:.8}),6,16);return m});
    this.teil=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:'#e4f8ff',transparent:true,opacity:.75,toneMapped:false}),40);this.teil.frustumCulled=false;this.teil.renderOrder=4;this.add(this.teil);this.setze({g:0})}
  // g: zusätzlicher Spalt, blase 0..1 Größe, klein 0..1 Fortschritt der Bläschen (0 = keine), t für Bewegung
  setze({g=0,blase=0,klein=0,t=0}={}){const A=this.a,kd=A?.035:.09,g0=A?-.085:0,H=g+g0;
    const ob=x=>1-0*x;const rau=(x,s)=>A?.022*rausch(x*14+s,s*3,1)+.016*rausch(x*31,s,2):0;
    const yu=x=>-.6+Math.sqrt(Math.max(0,.25-x*x)),R1=.5+kd;const cuO=th=>[(R1-kd*stufe(.8,1.62,Math.abs(th)))*Math.sin(th),-.6+(R1-kd*stufe(.8,1.62,Math.abs(th)))*Math.cos(th)+rau(th,1)];
    const spu=A*.13;
    const bu=kurve([[0,-.1],[.2,-.142],[.36,-.253],[.47,-.43],[.5+spu,-.6-spu*.2],[.475,-.78],[.40,-1.05],[.34,-1.45],[.33,-2.2],[.36,-4.6]]);
    const kv=x=>.72-Math.sqrt(.72*.72-Math.min(.52,x)**2),yO=.05+H,bo0=x=>yO+.09-kv(x)+(A?.0:0);
    const hub=(x,y)=>(bo0(Math.min(.47,Math.abs(x)))-bo0(.47))*(1-stufe(0,.55,y-bo0(.47)));const bo=kurve([[.47,bo0(.47)-.01],[.53+spu,bo0(.47)+.07-spu*.6],[.50,bo0(.47)+.24],[.40,H+.55],[.32,H+.95],[.30,H+1.6],[.33,H+4.6]]);
    const knoch=(k,sp)=>(u,v)=>{const p=k(v),x=(u*2-1);return[p.x*x,p.y,.03+.07*Math.sqrt(Math.max(0,1-x*x))*stufe(0,.05,v)]};
    // Knochen: v läuft auf der Kontur, Quermaß symmetrisch
    this.ku.setze(knoch(bu));this.ko.setze((u,v)=>{const p=bo(v),x=(u*2-1);return[p.x*x,p.y+hub(p.x*x,p.y),.03+.07*Math.sqrt(Math.max(0,1-x*x))]},H);
    const mark=(k,s,y0)=>(u,v)=>{const p=k(.02+v*.98),x=u*2-1;const q=Math.max(0,p.x-(.05+.03*stufe(0,.5,v)));const yy=p.y+s*.055*(1-stufe(.0,.3,v));return[q*x,yy,.036+.07*Math.sqrt(Math.max(0,1-x*x*(q/Math.max(.001,p.x))**2))*stufe(0,.05,v)+.004]};
    this.mu.setze(mark(bu,-1));this.mo.setze((u,v)=>{const w=.012+v*.988,p=bo(w),x=u*2-1,q=Math.max(0,p.x-(.06+.03*stufe(0,.5,v)));return[q*x,p.y+hub(q*x,p.y)+.05*(1-stufe(0,.3,v)),.034+.07*Math.sqrt(Math.max(0,1-(x*q/p.x)**2))+.004]},H);
    this.cu.setze((u,v)=>{const th=(u*2-1)*1.6,o=cuO(th),i=[.49*Math.sin(th),-.6+.49*Math.cos(th)];return[lerp(i[0],o[0],v),lerp(i[1],o[1],v),.05+.055*Math.sin(Math.PI*v)]});
    const coU=x=>yO+(.09-kd)-kv(x)+kd*.8*stufe(.36,.52,Math.abs(x))+rau(x,5);this.co.setze((u,v)=>{const x=(u*2-1)*.505;return[x,lerp(coU(Math.abs(x)),bo0(Math.abs(x))+.02,v),.05+.055*Math.sin(Math.PI*v)]});
    // Rückwände der Höhle (Halbdrehung nach hinten)
    this.cur.setze((u,v)=>{const a=Math.PI+u*Math.PI,o=cuO(v*1.6);return[o[0]*Math.cos(a),o[1],o[0]*Math.sin(a)]});
    this.cor.setze((u,v)=>{const a=Math.PI+u*Math.PI,x=v*.505;return[x*Math.cos(a),coU(x),x*Math.sin(a)]});
    const saug=Math.min(.12,.42*g),ka=kurve([[.46,-.80],[.555+A*.05,-.60],[.655-saug+A*.1,-.2+g*.45],[.60+A*.05,.06+g*.9+g0],[.485,.26+H]]),kd2=.075+A*.03;
    this.kap.forEach((m,i)=>{const s=i?1:-1;m.setze((u,v)=>{const p=ka(v),q=ka(Math.min(1,v+.02)),r=ka(Math.max(0,v-.02)),l=Math.hypot(q.x-r.x,q.y-r.y)||1,nx=(q.y-r.y)/l,ny=-(q.x-r.x)/l,d=(kd2)*u*(1-.45*Math.abs(v*2-1)**3);return[s*(p.x+nx*d),p.y+ny*d,.02+.05*Math.sin(Math.PI*u)]})});
    this.ruecken.setze((u,v)=>{const a=Math.PI+u*Math.PI,p=ka(v);return[p.x*Math.cos(a),p.y,p.x*Math.sin(a)]});
    this.fluid.setze((u,v)=>{const p=ka(v);return[p.x*(u*2-1),p.y,.012]});
    // Weichteile: links Handrücken (dünner), rechts Handfläche
    const zieh=y=>y+H*stufe(-.75,.55,y);const hautR=(y,s)=>{const f=s<0?.80:.98;return f+.05*G(y+.1,.75)-(s<0?.0:.05)*G(y-.62,.10)-(s<0?.025*G(y+.25,.05)+.02*G(y-.02,.045)+.02*G(y+.5,.05):.05*G(y+.75,.09))+.03*G(y-1.6,.6)-Math.min(.05,.18*g)*G(y,.5)};
    const inn=y=>{const a=Math.abs(y+.27)<.55?.52+.06*G(y+.25,.3):.25;return a};
    [-1,1].forEach((s,i)=>{const y=v=>-4+v*8;this.fett[i].setze((u,v)=>{const Y=y(v);return[s*lerp(inn(Y),hautR(Y,s)-.09,u),zieh(Y),0]},0);this.haut[i].setze((u,v)=>{const Y=y(v);return[s*(hautR(Y,s)-.1+.065*u),zieh(Y),.006+.018*Math.sin(Math.PI*u)]});this.ober[i].setze((u,v)=>{const Y=y(v);return[s*(hautR(Y,s)-.036+.036*u),zieh(Y),.006+.014*(1-u)]});
      const sr=Y=>s<0?.665+.03*G(Y+.2,.5)-.10*stufe(.4,1.4,Y)-.12*stufe(-.8,-1.8,Y):.74+.02*G(Y+.2,.5)-.13*stufe(.5,1.6,Y)-.16*stufe(-.8,-2,Y);this.sehne[i].setze((u,v)=>{const Y=y(v),w=s<0?.05:.10;return[s*(sr(Y)+w*u),zieh(Y),.012+.04*Math.sin(Math.PI*u)]})});
    this.aussen.setze((u,v)=>{const a=Math.PI+u*Math.PI,Y=-4+v*8,m=(Math.cos(a)+1)/2,r=lerp(hautR(Y,-1),hautR(Y,1),stufe(0,1,m));return[r*Math.cos(a),zieh(Y),r*Math.sin(a)*1.0]});
    this.gef.forEach(m=>{const {r,x,ph}=m.userData;const cx=Y=>x+.022*Math.sin(Y*3.1+ph)+.010*Math.sin(Y*8+ph)-.03*G(Y-.62,.3);m.setze((u,v)=>{const Y=-4+v*8,a=u*Math.PI*2;return[cx(Y)+r*Math.cos(a),zieh(Y),.045+r*Math.sin(a)]})});
    this.asz.forEach((m,i)=>{const s=i%2?1:-1,Y0=-1.9+i*.43,x0=s>0?.86:.60,x1=s>0?.76-.02*zufall(i):.72;m.setze((u,v)=>{const a=u*Math.PI*2,r=.013*(1-.75*v),x=lerp(x0,x1,v),Y=Y0+.22*v+.03*Math.sin(v*7+i);return[x*s+r*Math.cos(a)*.7,zieh(Y)+r*Math.cos(a),.022+r*Math.sin(a)]})});this.asz.forEach((m,i)=>m.visible=i%2===1);
    {const o=new T.Object3D();for(let i=0;i<40;i++){const x=(zufall(i,11)*2-1)*.5,ax=Math.abs(x),lo=cuO(Math.asin(clamp(x/.59,-1,1)))[1]+.02,hi=coU(Math.min(.5,ax))-.02,u=.5+.42*Math.sin(t*(.5+zufall(i,12))+i*2.4);o.position.set(x+.02*Math.sin(t*.8+i),lerp(lo,hi,u),.03);o.scale.setScalar(hi>lo?.004+.005*zufall(i,13):1e-4);o.updateMatrix();this.teil.setMatrixAt(i,o.matrix)}this.teil.instanceMatrix.needsUpdate=true}
    // Gasblase füllt den Spalt
    const b=blase;this.blase.visible=b>.01;const mi=(-.01+yO)/2,hh=(yO+.01)/2;this.blase.position.set(-.02+.012*Math.sin(t*2.1),mi-.012,.10);const wob=1+.03*Math.sin(t*9);this.blase.scale.set(Math.max(.001,b*.30*wob),Math.max(.001,b*Math.max(.03,hh*.92)/Math.sqrt(wob)),Math.max(.001,b*.13));
    const o=new T.Object3D();for(let i=0;i<46;i++){const st=zufall(i,3)*.45,u=clamp((klein-st)/.5),r=(.012+.022*zufall(i,4))*Math.sin(Math.PI*u);const x=(zufall(i,1)*2-1)*.42,x2=x*lerp(.4,1.1,u);const yb=(cuO(Math.asin(clamp(x2/.59,-1,1)))[1]+coU(Math.min(.5,Math.abs(x2))))/2;o.position.set(x2,yb+(zufall(i,2)-.5)*hh*.9+.01*Math.sin(t*3+i),.11+.02*zufall(i,6));o.scale.setScalar(Math.max(1e-4,klein>0&&klein<1?r:0));o.updateMatrix();this.klein.setMatrixAt(i,o.matrix)}this.klein.instanceMatrix.needsUpdate=true}
}
