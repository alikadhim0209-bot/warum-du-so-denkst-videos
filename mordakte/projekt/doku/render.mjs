// node render.mjs worker anzahl [von-sek bis-sek]  -> teile/NNN.mp4 (vorhandene werden übersprungen)
import{open}from'./web.mjs';import{spawn}from'child_process';import fs from'fs';const[w,n]=[+process.argv[3],+process.argv[4]],D=process.argv[2];const{p,TL,close}=await open('index.html?d='+D);fs.mkdirSync(D+'/teile',{recursive:true});
const FE=await p.evaluate(()=>window.FEHLT||[]);if(FE.length)console.log('Bilder fehlen, Teile damit werden ausgelassen:',FE.join(' '));
const F=TL.FPS||25,L=300,N=Math.round(TL.total*F),C=Math.ceil(N/L);let done=0,t0=Date.now();
for(let c=0;c<C;c++){const f=`${D}/teile/${String(c).padStart(3,'0')}.mp4`;if(fs.existsSync(f))continue;if(TL.T.some(b=>FE.includes((b.p||{}).f)||FE.includes((b.p||{}).fb)?b.t<(c+1)*L/F+1&&b.t+b.d>c*L/F-1:0))continue;const lk=f+'.lock';try{fs.writeFileSync(lk,''+process.pid,{flag:'wx'})}catch{continue}
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',''+F,'-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-threads','1','-g','50','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 for(let i=c*L;i<Math.min(N,(c+1)*L);i++){const u=await p.evaluate(async t=>{await vor(t);draw(t);return document.getElementById('c').toDataURL('image/jpeg',.94)},i/F);if(!ff.stdin.write(Buffer.from(u.slice(23),'base64')))await new Promise(r=>ff.stdin.once('drain',r));done++}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code){console.log('FFMPEG',code);process.exit(1)}fs.renameSync(f+'.tmp.mp4',f);fs.unlinkSync(lk);console.log(f,done,((Date.now()-t0)/done|0)+'ms/Bild')}
await close();console.log('FERTIG',w);
