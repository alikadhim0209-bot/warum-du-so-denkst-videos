// Einstiegstext: hängt an der Kamera, liegt auf Ebene 1 (ohne Tiefenschärfe/Bloom), Schrift und Kontur wie die Untertitel.
// zeilen: [[Text, gelb?]], y = obere Kante (Bildhöhe 0…1), breite = Bildbreite der breitesten Zeile, ab = Filmzeit bei Szenenbeginn, bis = Filmzeit des Endes
import {T,V,clamp} from 'fakten3d';
export function hookText(b,zeilen,{y=.045,breite=.88,ab=0,bis=1.8,gr=[1,1.25]}={}){
  const FS=170,c=document.createElement('canvas'),g=c.getContext('2d'),F=i=>`900 ${FS*(gr[i]||1)}px Montserrat`;
  const w=Math.max(...zeilen.map(([s],i)=>{g.font=F(i);return g.measureText(s).width})),R=FS*.16,Hs=zeilen.map((_,i)=>FS*(gr[i]||1)*1.0);c.width=Math.ceil(w+R*2);c.height=Math.ceil(Hs.reduce((a,x)=>a+x,0)+R*2);
  g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';let Y=R;zeilen.forEach(([s,gelb],i)=>{g.font=F(i);const m=Y+Hs[i]*.52;g.lineWidth=FS*.24*(i?1.1:1);g.strokeStyle='#0b0b0b';g.strokeText(s,c.width/2,m);g.fillStyle=gelb?'#ffd21f':'#fff';g.fillText(s,c.width/2,m);Y+=Hs[i]});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=999;m.layers.set(1);m.frustumCulled=false;m.castShadow=false;b.add(m);
  b.effekte.push({setze(lt){const zt=lt+ab;m.visible=zt<bis;if(!m.visible)return;const k=b.cam,d=.5,H=2*d*Math.tan(k.fov*Math.PI/360),B=H*k.aspect,u=clamp((bis-zt)/.12),s=.6+.4*u,bw=B*breite,bh=bw*c.height/c.width;k.updateMatrixWorld();
    m.position.copy(k.localToWorld(V(0,H*(.5-y)-bh/2,-d)));m.quaternion.copy(k.quaternion);m.scale.set(bw*s,bh*s,1);m.material.opacity=u}});return m}
