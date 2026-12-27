import subprocess,numpy as np,sys
def D(f):
    p=subprocess.run(['ffmpeg','-v','error','-threads','2','-i',f,'-vf','scale=320:180,format=gray','-f','rawvideo','-'],capture_output=True); X=np.frombuffer(p.stdout,np.uint8).reshape(-1,320*180); r=np.zeros(len(X))
    for i in range(1,len(X)): r[i]=np.abs(X[i].astype(np.int16)-X[i-1]).mean()
    return r,p.stderr.decode()[-200:]
n=sys.argv[1]; a,_=D(f'F{n}.mp4'); b,e=D(f'G{n}.mp4'); d=b-a; w=[i for i in range(2,len(b)-2) if d[i]>1.2 and b[i]>2.5*np.median(b[i-2:i+3])]
print(n,len(a),len(b),'Fehler',repr(e),'neue Spruenge',[(i,round(i/30,2),round(a[i],1),round(b[i],1)) for i in w][:20])
