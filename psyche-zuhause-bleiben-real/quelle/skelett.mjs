import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const PW=createRequire(execFileSync('npm',['root','-g']).toString().trim()+'/x.js')('playwright');const R=import.meta.dirname;
const typ={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const f=path.join(R,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':typ[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);await new Promise(r=>srv.once('listening',r));
const b=await PW.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:480,height:270}});p.on('console',m=>/GPU stall|GL Driver|favicon|404/.test(m.text())||console.log(m.text().slice(0,3000)));p.on('pageerror',e=>console.log('FEHLER',e.stack.slice(0,900)));await p.goto(`http://localhost:${srv.address().port}/film/film.html?w=64&h=36&max=1`);await p.waitForFunction('window.ok');

const st=process.argv[2].split(','),SH=await p.evaluate('SHOTS');const m={};
for(const s of st){for(const [a,e,bn,n] of SH.filter(x=>x[2]===s&&(!process.argv[3]||process.argv[3].split(',').includes(x[3])))){const r=await p.evaluate(async([a,e])=>{const F=[];for(let f=Math.ceil(a*30-1e-6);f<e*30-1e-6;f++)F.push(await pose(f/30));
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),out=[];const KN=['huefte','brust','kopf','ha_l','ha_r','ua_l','ua_r','us_l','us_r','fu_l','fu_r','ze_l','ze_r','zei3_l','zei3_r'];
 const namen=[...new Set(F.flatMap(f=>f[1].map(x=>x[0])))];
 for(const w of namen){const P=F.map(f=>f[1].find(x=>x[0]===w)?.[1]);const mel=(t,i)=>out.push(`${w}: ${t} @${(a+i/30).toFixed(2)}`);
  for(const k of KN){let best=0,bi=0;for(let i=1;i<P.length;i++){if(!P[i]||!P[i-1])continue;const v=d(P[i][k],P[i-1][k]),v0=i>1&&P[i-2]?d(P[i-1][k],P[i-2][k]):0,v1=P[i+1]?d(P[i+1][k],P[i][k]):0;const x=v>.045&&v>2.5*Math.max(v0,v1)?v:0;if(x>best){best=x;bi=i}}if(best)mel(`SPRUNG ${k} ${(best*100).toFixed(0)}cm`,bi)}
  {let sl=0,mx=0,mi=0,n=0;for(let i=1;i<P.length;i++){const A=P[i],B=P[i-1];if(!A||!B)continue;const h=s=>Math.min(...['ze_','fu_'].map(q=>Math.hypot(A[q+s][0]-B[q+s][0],A[q+s][1]-B[q+s][1],A[q+s][2]-B[q+s][2])));const v=Math.min(h('l'),h('r'));sl+=v;if(v>mx){mx=v;mi=i}}if(mx>.006||sl>.06)mel(`STANDBEIN rutscht max ${(mx*100).toFixed(1)}cm/Bild, Summe ${(sl*100).toFixed(0)}cm`,mi)}
  for(const s of 'lr'){let my=9;P.forEach(q=>q&&(my=Math.min(my,q['ze_'+s][1])));let sl=0,n=0,mx=0,mi=0;for(let i=1;i<P.length;i++){if(!P[i]||!P[i-1])continue;const A=P[i]['ze_'+s],B=P[i-1]['ze_'+s];if(A[1]<my+.012&&B[1]<my+.012){const h=Math.hypot(A[0]-B[0],A[2]-B[2]);sl+=h;n++;if(h>mx){mx=h;mi=i}}}
   const win=(x,y,z)=>{const u=x.map((v,i)=>v-y[i]),w=z.map((v,i)=>v-y[i]);return Math.acos(u.reduce((a,v,i)=>a+v*w[i],0)/Math.hypot(...u)/Math.hypot(...w))*57.3};
   let eb=180,ei=0,kb=180,ki=0;P.forEach((q,i)=>{if(!q)return;const e=win(q['oa_'+s],q['ua_'+s],q['ha_'+s]),k=win(q['os_'+s],q['us_'+s],q['fu_'+s]);if(e<eb)eb=e,ei=i;if(k<kb)kb=k,ki=i});if(eb<32)mel(`ELLBOGEN ${s} ${eb.toFixed(0)}°`,ei);if(kb<40)mel(`KNIE ${s} ${kb.toFixed(0)}°`,ki)}
  let mv=0;for(let i=1;i<P.length;i++)if(P[i]&&P[i-1])mv=Math.max(mv,d(P[i].kopf,P[i-1].kopf));if(mv<2e-5)mel('STARR',0);
 }
 return [F.length,out]},[a,e]);console.log(`${a} ${n} ${r[0]}B`+(r[1].length?'\n   '+r[1].join('\n   '):' ok'))}}
await b.close();srv.close();process.exit(0)
