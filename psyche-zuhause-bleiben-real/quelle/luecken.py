import json,subprocess,numpy as np
O=json.load(open('plan.json'));SR=48000
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','48000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
A={s:load(f'vo/{s}.mp3') for s in dict.fromkeys(o['sec'] for o in O)}
h=240
def env(x):
    n=len(x)//h;e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1));return 20*np.log10(np.convolve(e,np.ones(3)/3,'same')+1e-7)
E={s:env(a) for s,a in A.items()}
for s in E:print(s,'Laut95 %.1f'%np.percentile(E[s],95),'Boden %.1f'%np.percentile(E[s],3),'Dauer %.2f'%(len(A[s])/SR))
for a,b in zip(O,O[1:]):
    if a['sec']!=b['sec']:continue
    e=E[a['sec']];th=np.percentile(e,95)-32
    i,j=int((a['qe']-.15)*200),int((b['qs']+.15)*200);q=e[i:j]<th
    best=(0,0);c=0
    for k,v in enumerate(q):
        c=c+1 if v else 0
        if c>best[0]:best=(c,k)
    a['st']=best[0]/200;a['stm']=(i+best[1]-best[0]/2+.5)/200
    if a['st']<.08:print('kaum Pause %.3f'%a['st'],a['t'],'|',b['t'])
json.dump(O,open('plan2.json','w'),ensure_ascii=False)
