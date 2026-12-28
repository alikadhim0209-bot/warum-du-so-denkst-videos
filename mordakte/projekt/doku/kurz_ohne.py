# python3 kurz_ohne.py <short…> : ohne Werbesatz und Endkarte -> kurz_ohne/<short>.mp4 (Bild bis Satzende, 0,35 s Ausklang)
import json,subprocess as sp,sys,os
for k in sys.argv[1:]:
    p=json.load(open(f'kurz/{k}/plan.json'));E=min(int(p['ende']*30),*[int(x['a']*30) for x in p['shots'] if p['ende']-.2<x['a']<p['ende']])/30-.034;T=p['ende']+.35
    a=sp.run(['python3','kurz_ton.py',k,'ohne'],capture_output=True,text=True);assert a.returncode==0,a.stderr[-500:]
    r=sp.run(['ffmpeg','-nostdin','-v','error','-y','-i',f'kurz/{k}/{k}.mp4','-i',f'kurz/{k}/ton_ohne.wav','-filter_complex',f'[0:v]trim=0:{E:.4f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.5[v]','-map','[v]','-map','1:a','-t',f'{T:.3f}','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',f'kurz_ohne/{k}.mp4'],capture_output=True,text=True)
    os.remove(f'kurz/{k}/ton_ohne.wav');assert r.returncode==0,r.stderr[-500:]
    w=p['worte'];print(k,round(p['total'],1),'->',round(T,2),'| Ende:',' '.join(x[0] for x in w if x[1]<E-.02)[-50:],'|| weg:',' '.join(x[0] for x in w if x[1]>=E-.02),'|',a.stdout.strip(),r.stderr[:200],os.path.getsize(f'kurz_ohne/{k}.mp4')>>20,'MB',flush=True)
