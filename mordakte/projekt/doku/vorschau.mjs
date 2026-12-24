// node vorschau.mjs <film> <arbeiter-nr> <anzahl> : kleine Vorschau (960x540, 12,5 Bilder/s) -> <film>/vorschau/NNN.mp4
import{open}from'./web.mjs';import{spawn}from'child_process';import fs from'fs';const D=process.argv[2],w=+process.argv[3],n=+process.argv[4];const{p,TL,close}=await open('index.html?d='+D);fs.mkdirSync(D+'/vorschau',{recursive:true});
const FE=await p.evaluate(()=>window.FEHLT||[]);if(FE.length)console.log('Bilder fehlen:',FE.join(' '));
await p.evaluate(async()=>{const{K}=await import('/figur.js');K.R.setSize(1120,630,false);const o=window.OUT=document.createElement('canvas');o.width=960;o.height=540});
const F=12.5,L=150,N=Math.round(TL.total*F),C=Math.ceil(N/L);let done=0,t0=Date.now();
for(let c=0;c<C;c++){const f=`${D}/vorschau/${String(c).padStart(3,'0')}.mp4`;if(fs.existsSync(f))continue;const lk=f+'.lock';try{fs.writeFileSync(lk,''+process.pid,{flag:'wx'})}catch{continue}
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',''+F,'-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','21','-threads','1','-g','25',f+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let i=c*L;i<Math.min(N,(c+1)*L);i++){const u=await p.evaluate(async t=>{await vor(t);draw(t);OUT.getContext('2d').drawImage(document.getElementById('c'),0,0,960,540);return OUT.toDataURL('image/jpeg',.88)},i/F);if(!ff.stdin.write(Buffer.from(u.slice(23),'base64')))await new Promise(r=>ff.stdin.once('drain',r));done++}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code){console.log('FFMPEG',code);process.exit(1)}fs.renameSync(f+'.tmp.mp4',f);fs.unlinkSync(lk);console.log(f,done,((Date.now()-t0)/done|0)+'ms/Bild')}
await close();console.log('FERTIG',w);
