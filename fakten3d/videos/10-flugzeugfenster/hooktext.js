// Einstiegstext: hängt an der Kamera, gleiche Schrift wie die Untertitel. y = Bildhöhe der Mitte 0 (oben) … 1; bis = Ende in Szenenzeit
import {T,V,clamp} from 'fakten3d';
export function hookText(b,text,{y=.115,bis=1.8,breite=.88,farbe='#ffffff',akzent='#ffd21f',wort=null}={}){
  const z=text.toUpperCase().split('\n'),FS=190,F=`900 ${FS}px Montserrat`,c=document.createElement('canvas'),g=c.getContext('2d');g.font=F;const w=Math.max(...z.map(s=>g.measureText(s).width)),R=FS*.16;c.width=Math.ceil(w+R*3);c.height=Math.ceil(z.length*FS*1.08+R*3);g.font=F;g.textBaseline='middle';g.lineJoin='round';
  z.forEach((s,i)=>{const Y=R*1.5+FS*1.08*(i+.5),x0=(c.width-g.measureText(s).width)/2;g.lineWidth=FS*.26;g.strokeStyle='#0b0b0b';g.strokeText(s,x0,Y);let x=x0;for(const q of s.split(/(\s+)/)){g.fillStyle=wort&&q===wort.toUpperCase()?akzent:farbe;g.fillText(q,x,Y);x+=g.measureText(q).width}});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=999;m.layers.set(1);m.frustumCulled=false;m.castShadow=false;b.add(m);
  b.effekte.push({setze(zt){m.visible=zt<bis;if(!m.visible)return;const k=b.cam,d=.5,H=2*d*Math.tan(k.fov*Math.PI/360),B=H*k.aspect,u=clamp((bis-zt)/.12),s=.7+.3*u;k.updateMatrixWorld();const bw=B*breite;
    m.position.copy(k.localToWorld(V(0,H*(.5-y),-d)));m.quaternion.copy(k.quaternion);m.scale.set(bw*s,bw*s*c.height/c.width,1);m.material.opacity=u}});return m}
