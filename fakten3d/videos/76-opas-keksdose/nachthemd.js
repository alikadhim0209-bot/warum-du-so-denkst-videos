// Nachthemd: langes Hemd bis zum Knie (Bauweise aus Film 14)
import {T,clamp} from 'fakten3d';
import {KOERPERDATEN} from 'mensch';
export function tunika(m,{arm=.35,hals=1.478,y0=.93,lang=2.35}={}){const q=m.teile.schlafhemd,a=q.geometry,g=new T.BufferGeometry();for(const n in a.attributes)g.setAttribute(n,a.attributes[n]);const p=a.attributes.position.clone(),raus=i=>Math.abs(p.getX(i))>arm||p.getY(i)>hals,ix=a.index.array,o=[],teil=[],klemm=new Set();let von=0;
  for(const n of a.index.teil){let k=0;for(let i=von;i<von+n;i+=3){const v=[ix[i],ix[i+1],ix[i+2]],r=v.map(raus);if(r[0]&&r[1]&&r[2])continue;v.forEach((w,j)=>r[j]&&klemm.add(w));o.push(...v);k+=3}teil.push(k);von+=n}
  for(const w of klemm){p.setX(w,clamp(p.getX(w),-arm,arm));p.setY(w,Math.min(p.getY(w),hals))}
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0)p.setY(i,y0-(y0-y)*lang)}
  const na=a.attributes.naht.clone();for(let i=0;i<na.count;i++)na.setXYZ(i,1,1,1);g.setAttribute('naht',na);const ao=a.attributes.ao.clone();for(let i=0;i<ao.count;i++)ao.setX(i,1);g.setAttribute('ao',ao);g.setAttribute('position',p);g.setIndex(o);g.index.teil=teil;q.geometry=g;q.userData.innen.geometry=g;const f=v=>KOERPERDATEN.pos[v*3+1]>-3.05&&KOERPERDATEN.pos[v*3+1]<4.7&&Math.abs(KOERPERDATEN.pos[v*3])<(KOERPERDATEN.pos[v*3+1]<.6?2.4:KOERPERDATEN.pos[v*3+1]<4.75?1.75:1.35);f.key='tunika';m.verdecke([f])}
