// Körperdaten: laden, verformen (Basis + Summe Gewicht×Ziel), verfeinern (Catmull-Clark), Normalen, Beiwerk anpassen.
// Einheiten der Rohdaten: Dezimeter. Alle Funktionen hier rechnen in Rohkoordinaten; Mensch bringt sie auf Meter.
import * as T from 'three';
const HIER=new URL('./daten/mensch/',import.meta.url),TYP={Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Float32Array};
export async function ladePaket(rel){const r=await fetch(new URL(rel,HIER));if(!r.ok)throw new Error('fehlt: daten/mensch/'+rel);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),k=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  for(const [f,[t,o,l]] of Object.entries(k.felder))k[f]=new TYP[t](b,4+n+o,l);return k}
export const D=await ladePaket('koerper.bin.gz');
export const N=D.punkte,ZIEL=new Map(D.ziele.map((n,i)=>[n,i]));
{let a=0,b=0;D.zielDaten=D.zielBits.map((bits,i)=>{const n=(D.zielAb[i+1]-D.zielAb[i])*3;if(bits===8){a+=n;return D.d8.subarray(a-n,a)}b+=n;return D.d16.subarray(b-n,b)})}
// Ziel auf Punktfeld addieren
export function addiere(P,ziel,w){if(!w)return;const i=typeof ziel==='number'?ziel:ZIEL.get(ziel);if(i===undefined)throw new Error('Unbekannte Form: '+ziel);const a=D.zielAb[i],e=D.zielAb[i+1],I=D.zielIndex,d=D.zielDaten[i],s=D.zielSkala[i]*w;for(let k=a,q=0;k<e;k++,q+=3){const v=I[k]*3;P[v]+=d[q]*s;P[v+1]+=d[q+1]*s;P[v+2]+=d[q+2]*s}}
export const mitte=(P,a,n)=>{let x=0,y=0,z=0;for(let i=a;i<a+n;i++){x+=P[i*3];y+=P[i*3+1];z+=P[i*3+2]}return[x/n,y/n,z/n]};
export const gelenk=(P,name)=>{const [a,b]=D.gelenke[name];return mitte(P,a,b-a+1)};

// ---- Netz-Topologie aus Vierecken (Liste von Ecken, 4 je Fläche) mit einer Catmull-Clark-Stufe als Gewichtsschablone.
// Ergebnis: n Punkte; ab/idx/gew = Schablone (CSR) auf die groben Punkte; quads = feine Vierecke; von = grobe Fläche je feinem Viereck
export function verfeinere(quads,nGrob,stufe=1){const nq=quads.length/4;const benutzt=new Int32Array(nGrob).fill(-1);const G=[];for(const v of quads)if(benutzt[v]<0){benutzt[v]=G.length;G.push(v)}const nv=G.length;
  if(!stufe){const ab=new Uint32Array(nv+1),idx=new Uint32Array(nv),gew=new Float32Array(nv).fill(1);for(let i=0;i<nv;i++){ab[i+1]=i+1;idx[i]=G[i]}return{n:nv,ab,idx,gew,quads:Uint32Array.from(quads,v=>benutzt[v]),von:Uint32Array.from({length:nq},(_,i)=>i),grob:G,neu:benutzt}}
  const kanten=new Map(),E=[];const fE=new Uint32Array(nq*4),vF=Array.from({length:nv},()=>[]),vE=Array.from({length:nv},()=>[]);
  for(let f=0;f<nq;f++)for(let c=0;c<4;c++){const a=benutzt[quads[f*4+c]],b=benutzt[quads[f*4+(c+1)%4]];if(a===b){fE[f*4+c]=0xffffffff}else{const k=a<b?a*65536+b:b*65536+a;let e=kanten.get(k);if(e===undefined){e=E.length;kanten.set(k,e);E.push([a,b,[]]);vE[a].push(e);vE[b].push(e)}E[e][2].push(f);fE[f*4+c]=e}if(!vF[a].includes(f))vF[a].push(f)}
  const ecken=f=>{const s=[];for(let c=0;c<4;c++){const v=benutzt[quads[f*4+c]];if(!s.includes(v))s.push(v)}return s};
  const ab=[0],idx=[],gew=[];const schreib=m=>{for(const [v,w] of m)if(Math.abs(w)>1e-9){idx.push(G[v]);gew.push(w)}ab.push(idx.length)};const plus=(m,v,w)=>m.set(v,(m.get(v)||0)+w);
  for(let v=0;v<nv;v++){const m=new Map(),r=vE[v].filter(e=>E[e][2].length===1);if(r.length){plus(m,v,.75);for(const e of r)plus(m,E[e][0]===v?E[e][1]:E[e][0],.25/r.length)}else{const n=vE[v].length;plus(m,v,(n-3)/n);for(const f of vF[v]){const s=ecken(f);for(const q of s)plus(m,q,1/(n*vF[v].length*s.length))}for(const e of vE[v]){plus(m,E[e][0],1/(n*n));plus(m,E[e][1],1/(n*n))}}schreib(m)}
  for(const [a,b,fs] of E){const m=new Map();if(fs.length!==2){plus(m,a,.5);plus(m,b,.5)}else{plus(m,a,.25);plus(m,b,.25);for(const f of fs){const s=ecken(f);for(const q of s)plus(m,q,.25/s.length)}}schreib(m)}
  const Q=[],von=[];let nf=0;for(let f=0;f<nq;f++){const s=ecken(f),m=new Map();for(const q of s)plus(m,q,1/s.length);schreib(m);const F=nv+E.length+nf++;for(let c=0;c<4;c++){const e1=fE[f*4+c],e0=fE[f*4+(c+3)%4];if(e1===0xffffffff)continue;let p=e0;if(p===0xffffffff)p=fE[f*4+(c+2)%4];Q.push(benutzt[quads[f*4+c]],nv+e1,F,nv+p);von.push(f)}}
  return{n:ab.length-1,ab:Uint32Array.from(ab),idx:Uint32Array.from(idx),gew:Float32Array.from(gew),quads:Uint32Array.from(Q),von:Uint32Array.from(von),grob:G,neu:benutzt}}
export function schablone(S,P,k=3,aus=new Float32Array(S.n*k),liste){const {ab,idx,gew}=S;const eins=i=>{for(let c=0;c<k;c++){let s=0;for(let q=ab[i];q<ab[i+1];q++)s+=P[idx[q]*k+c]*gew[q];aus[i*k+c]=s}};
  if(k===3&&!liste){for(let i=0,o=0;i<S.n;i++,o+=3){let x=0,y=0,z=0;for(let q=ab[i],e=ab[i+1];q<e;q++){const v=idx[q]*3,g=gew[q];x+=P[v]*g;y+=P[v+1]*g;z+=P[v+2]*g}aus[o]=x;aus[o+1]=y;aus[o+2]=z}return aus}
  if(liste)for(const i of liste)eins(i);else for(let i=0;i<S.n;i++)eins(i);return aus}
export const dreiecke=(q,f)=>{const o=new Uint32Array(q.length/4*6);let n=0;for(let i=0;i<q.length/4;i++){if(f&&!f(i))continue;const a=q[i*4],b=q[i*4+1],c=q[i*4+2],d=q[i*4+3];
  // kürzere Diagonale egal: feine Vierecke sind fast eben
  o[n++]=a;o[n++]=b;o[n++]=c;if(c!==d){o[n++]=a;o[n++]=c;o[n++]=d}}return n===o.length?o:o.slice(0,n)};
// Flächennormalen aufsummieren (winkel-unabhängig, flächengewichtet) und normieren
export function normalen(P,quads,aus,fList){aus.fill(0);const nq=fList?fList.length:quads.length/4;for(let u=0;u<nq;u++){const i=(fList?fList[u]:u)*4,a=quads[i]*3,b=quads[i+1]*3,c=quads[i+2]*3,d=quads[i+3]*3;const ux=P[c]-P[a],uy=P[c+1]-P[a+1],uz=P[c+2]-P[a+2],vx=P[d]-P[b],vy=P[d+1]-P[b+1],vz=P[d+2]-P[b+2];const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;aus[a]+=x;aus[a+1]+=y;aus[a+2]+=z;aus[b]+=x;aus[b+1]+=y;aus[b+2]+=z;aus[c]+=x;aus[c+1]+=y;aus[c+2]+=z;if(d!==c){aus[d]+=x;aus[d+1]+=y;aus[d+2]+=z}}
  for(let i=0;i<aus.length;i+=3){const l=Math.hypot(aus[i],aus[i+1],aus[i+2])||1;aus[i]/=l;aus[i+1]/=l;aus[i+2]/=l}return aus}
// Skin-Gewichte (4 Knochen) für Punkte, die als Mischung von groben Körperpunkten beschrieben sind
export function mischeSkin(n,mische){const si=new Uint16Array(n*4),sw=new Float32Array(n*4),A=new Float32Array(D.knochen.length),be=[];for(let i=0;i<n;i++){be.length=0;mische(i,(v,w)=>{if(w<=0)return;for(let c=0;c<4;c++){const b=D.skinIndex[v*4+c],g=D.skinWeight[v*4+c]*w;if(g){if(!A[b])be.push(b);A[b]+=g}}});be.sort((a,b)=>A[b]-A[a]);let s=0;const m=Math.min(4,be.length);for(let c=0;c<m;c++)s+=A[be[c]];for(let c=0;c<m;c++){si[i*4+c]=be[c];sw[i*4+c]=A[be[c]]/s}if(!m)sw[i*4]=1;for(const b of be)A[b]=0}return[si,sw]}
export const skinVon=S=>mischeSkin(S.n,(i,f)=>{for(let q=S.ab[i];q<S.ab[i+1];q++)f(S.idx[q],S.gew[q])});
export const gruppe=name=>D.gruppen.indexOf(name);
export function quadsVon(...namen){const g=namen.map(gruppe),o=[];for(let f=0;f<D.quadGruppe.length;f++)if(g.includes(D.quadGruppe[f]))o.push(D.quads[f*4],D.quads[f*4+1],D.quads[f*4+2],D.quads[f*4+3]);return Uint32Array.from(o)}
