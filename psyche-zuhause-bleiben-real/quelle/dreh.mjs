import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
const PW=createRequire(execFileSync('npm',['root','-g']).toString().trim()+'/x.js')('playwright');const R=import.meta.dirname;
const typ={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const f=path.join(R,q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':typ[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);await new Promise(r=>srv.once('listening',r));
const b=await PW.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:480,height:270}});p.on('console',m=>/GPU stall|GL Driver|favicon|404/.test(m.text())||console.log(m.text().slice(0,3000)));p.on('pageerror',e=>console.log('FEHLER',e.stack.slice(0,900)));await p.goto(`http://localhost:${srv.address().port}/film/film.html?w=64&h=36&max=1`);await p.waitForFunction('window.ok');

// Drehsprünge: Knochen, die sich in einem Bild viel weiter drehen als davor und danach; dazu Gesichtssprünge
const [von,bis]=process.argv[2].split('-').map(Number),SH=(await p.evaluate('SHOTS')).filter(s=>s[0]>=von-1e-6&&s[0]<bis-1e-6).sort((x,y)=>x[2]<y[2]?-1:1);let nb=0;
for(const [a,e,bn,n] of SH){const r=await p.evaluate(async([a,e])=>{const F=[];for(let f=Math.ceil(a*30-1e-6);f<e*30-1e-6;f++)F.push(await dreh(f/30));const out=[],w=(p,q)=>{const d=Math.abs(p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3]);return 2*Math.acos(Math.min(1,d))*57.3};
 for(const m of new Set(F.flatMap(f=>Object.keys(f)))){const G={};for(const k of Object.keys(F.find(f=>f[m])[m][0])){const v=F.map((f,i)=>i&&f[m]&&F[i-1][m]?w(f[m][0][k],F[i-1][m][0][k]):0);v.forEach((x,i)=>{if(x>5&&x>2.5*Math.max(v[i-1]||0,v[i+1]||0,.4))(G[i]??=[]).push([x,k])})}
  for(const [i,l] of Object.entries(G)){l.sort((x,y)=>y[0]-x[0]);out.push(`${m} @${(Math.ceil(a*30-1e-6)/30+i/30).toFixed(2)} DREH ${l.slice(0,3).map(([x,k])=>k+' '+x.toFixed(0)+'°').join(', ')} (${l.length} Knochen)`)}
  const M=F.map((f,i)=>i&&f[m]&&F[i-1][m]?f[m][1].reduce((s,x,j)=>s+Math.abs(x-F[i-1][m][1][j]),0):0);M.forEach((x,i)=>{if(x>1.1&&x>2.5*Math.max(M[i-1]||0,M[i+1]||0,.15))out.push(`${m} @${(Math.ceil(a*30-1e-6)/30+i/30).toFixed(2)} GESICHT ${x.toFixed(1)}`)})
  const da=F.map(f=>!!f[m]);da.forEach((x,i)=>i&&x!==da[i-1]&&out.push(`${m} taucht auf/ab @${(a+i/30).toFixed(2)}`))}
 return[F.length,out]},[a,e]);nb+=r[0];if(r[1].length)console.log(`${a} ${n}\n   `+r[1].join('\n   '))}
console.log(`fertig ${von}-${bis}: ${nb} Bilder`);await b.close();srv.close();process.exit(0)
