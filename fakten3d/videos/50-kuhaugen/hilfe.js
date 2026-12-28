export {ss,puls,mix} from './tier.js';
// Schrift am oberen Bildrand, nach b.kamera im Tick rufen
import {T} from 'fakten3d';
export function hookText(b,zeilen,{y=.80,bis=1.8,breite=.84,farben=['#ffffff','#ffd21f']}={}){const g=new T.Group();b.cam.add(g);b.s.add(b.cam);const Z=zeilen.map((z,i)=>{const m=b.schrift(z.toUpperCase(),{hoehe:1,farbe:farben[i%farben.length],rand:'#0b0b0b',dicke:.20,eltern:g,immerVorn:true});m.geometry.computeBoundingBox();m.b=m.geometry.boundingBox.max.x*2;m.h=m.geometry.boundingBox.max.y*2;return m});
  return t=>{const an=t>=-.0005&&t<bis+.14;g.visible=an;if(!an)return;const c=b.cam,h=Math.tan(c.fov*Math.PI/360),w=h*c.aspect,s=Math.min(...Z.map(m=>w*2*breite/m.b),h*.30/Z[0].h),k=(1+.05*Math.sin(Math.min(1,t/.25)*Math.PI))*(t>bis?1-(t-bis)/.14:1);let yy=h*y;for(const m of Z){m.position.set(0,yy,-1);m.scale.setScalar(Math.max(.0001,s*k));yy-=s*m.h*.80}}}
