import{T,K,S,P,ORT,box,std,sonne,folge,bild}from'./gemein.js';
const B=()=>{box(40,.1,40,std('#5a5f66'),0,-.05,0,0);const s=sonne('#fff2dd',3,[6,9,7]);S.add(new T.HemisphereLight('#c8d8e8','#504840',.8));return{su:s}};
// p.L = [[figur,clip],…], m = Winkel
export function schau(t,d,m,p){const o=ORT('schau',B,.5);folge(o.su,0,0);S.background=new T.Color('#7d868f');const n=p.L.length;p.L.forEach(([f,c],i)=>P(f,(i-(n-1)/2)*.95,0,+m,c||'idle',t));K.look(0,p.y??1.25,p.z??5.2,0,p.ty??.95,0,p.f??38);if(m==='namen')console.error(p.L.map(([f])=>{const s=new Set;K.act[f].scene.traverse(q=>q.isMesh&&[].concat(q.material).forEach(m=>s.add(m.name)));return f+': '+[...s].join(', ')+' | '+Object.keys(K.act[f].clips)}).join('\n'));return bild(1)}
