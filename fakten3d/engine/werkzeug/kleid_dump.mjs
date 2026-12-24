// Körperformen und Knochenmatrizen aus der Figur holen (Grundlage für schneider.py). node kleid_dump.mjs AUSGABEORDNER
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
let PW;try{PW=createRequire(import.meta.url)('playwright')}catch{PW=createRequire(execFileSync('npm',['root','-g']).toString().trim()+'/x.js')('playwright')}
const aus=process.argv[2],R=path.resolve(import.meta.dirname,'..');fs.mkdirSync(aus,{recursive:true});
const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const b=await PW.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:64,height:64}});p.on('pageerror',m=>console.log('FEHLER',m.stack));
await p.goto(`http://localhost:${s.address().port}/test_mensch.html`);await p.waitForFunction('window.ok',null,{timeout:120000});
const r=await p.evaluate(()=>{const F={m:{kleidung:false,frisur:false,barfuss:true},w:{frau:true,kleidung:false,frisur:false,barfuss:true}},o={};const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
  for(const k in F){const m=new MM.Mensch(F[k]);S.add(m);const e=o[k]={P:b64(m.form.P),ur:m.form.ur,s:m.form.s,sohle:m.sohle,pose:{}};const nimm=(n,f)=>{f(m);m.updateMatrixWorld(true);m.skelett.update();e.pose[n]=b64(m.skelett.boneMatrices.slice(0,m.skelett.bones.length*16))};
    nimm('ruhe',m=>m.pose({}));nimm('stehen',m=>m.stehen(0));nimm('gehen0',m=>m.gehen(0));nimm('gehen25',m=>m.gehen(.25));nimm('sitzen',m=>m.sitzen(0,.45));nimm('hoch',m=>{m.stehen(0);for(const [n,s] of [['l',1],['r',-1]])m.hand(n,m._p(.3*s,2.0,.05))});nimm('vor',m=>{m.stehen(0);for(const [n,s] of [['l',1],['r',-1]])m.hand(n,m._p(.18*s,1.25,.42))})}
  o.knochen=MM.KNOCHEN.map(k=>k.name);return o});
fs.writeFileSync(`${aus}/koerper.json`,JSON.stringify(r));console.log('ok',Object.keys(r));await b.close();s.close();
