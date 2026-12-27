import subprocess,numpy as np,sys
f=sys.argv[1]; p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f,'-vf','scale=64:36','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); i=0
while True:
    b=p.stdout.read(6912)
    if len(b)<6912: break
    z=np.frombuffer(b,np.uint8).reshape(-1,3).astype(int)
    if (np.abs(z-[141,183,214]).max(1)<12).mean()>.6: print(f[-8:],i,round(i/30,3),flush=True)
    i+=1
print(f[-8:],'Bilder',i)
