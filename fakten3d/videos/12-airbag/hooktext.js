// Hook-Einblendung: hängt an der Kamera, Schrift wie die Untertitel, scharf (Ebene 1). zeilen=[[text,gelb],...]; y = Mitte in Bildhöhe 0 (oben) … 1; bis = Sekunden ab Szenenbeginn, puls = kleiner Auftakt bei t=0 (nur in der ersten Szene)
import {T,V,clamp} from 'fakten3d';
export function hookText(b,zeilen,{y=.115,bis=1.8,breite=.86,puls=true}={}){
  const FS=190,F=`900 ${FS}px Montserrat`,c=document.createElement('canvas'),g=c.getContext('2d');g.font=F;const w=Math.max(...zeilen.map(z=>g.measureText(z[0]).width)),R=FS*.16;c.width=Math.ceil(w+R*4);c.height=Math.ceil(zeilen.length*FS*1.08+R*4);g.font=F;g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
  zeilen.forEach(([s,gelb],i)=>{const Y=R*2+FS*1.08*(i+.5);g.lineWidth=FS*.26;g.strokeStyle='#0b0b0b';g.strokeText(s,c.width/2,Y);g.fillStyle=gelb?'#ffc71d':'#fff';g.fillText(s,c.width/2,Y)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=999;m.layers.set(1);m.frustumCulled=false;m.castShadow=false;b.add(m);
  b.effekte.push({setze(zt){m.visible=zt<bis;if(!m.visible)return;const k=b.cam,d=.5,H=2*d*Math.tan(k.fov*Math.PI/360),B=H*k.aspect,u=clamp((bis-zt)/.12),s=(puls?1+.05*Math.exp(-zt*9):1)*(.6+.4*u),bw=B*breite*s;k.updateMatrixWorld();
    m.position.copy(k.localToWorld(V(0,H*(.5-y),-d)));m.quaternion.copy(k.quaternion);m.scale.set(bw,bw*c.height/c.width,1);m.material.opacity=u}});return m}
