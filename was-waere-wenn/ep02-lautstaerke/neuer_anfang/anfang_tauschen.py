import subprocess,numpy as np,cv2
N=1422;cuts=[round(float(x)*30) for x in open('cut2') if float(x)<47.3]+[N]
# Einstellungen (Startbild), die stillstehen: langsame Fahrt darauf legen
ziel=[62,247,418,605,763,994,1256,1315]
Z={}
for a in ziel:
    c=[x for x in cuts if x<=a+2]; s=c[-1]; e=min(x for x in cuts if x>s); Z[s]=e; print(s,e,s/30,e/30)
def lies(p): return subprocess.Popen(['ffmpeg','-v','error','-i',p,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
neu,alt=lies('neu.mp4'),lies('hook.mp4')
C='-colorspace bt709 -color_primaries bt709 -color_trc bt709 -pix_fmt yuv420p -g 60 -threads 3 -an -video_track_timescale 30000'.split()
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,setsar=0','-c:v','libx264','-preset','faster','-crf','23.6','-maxrate','6M','-bufsize','12M']+C+['kopf.mp4'],stdin=subprocess.PIPE)
B=1920*1080*3;n=0
while n<N:
    f=alt.stdout.read(B)
    if len(f)<B: break
    if n<62: f=neu.stdout.read(B)
    for i,(a,e) in enumerate(Z.items()):
        if a<=n<e:
            z=1.004+.036*(n-a)/(e-a); im=np.frombuffer(f,np.uint8).reshape(1080,1920,3)
            M=np.float32([[z,0,960*(1-z)],[0,z,540*(1-z)]]); f=cv2.warpAffine(im,M,(1920,1080),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).tobytes()
    out.stdin.write(f); n+=1
out.stdin.close(); out.wait(); print('Bilder',n)
