#!/usr/bin/env python3
"""Einzelne Bilder eines fertigen Films tauschen, ohne den Rest neu zu rechnen. Ton bleibt unveraendert.
  python3 einsetzen.py FILM.mp4 NEU.mp4 '[[1776,"szene.mp4"],[9593,"-"]]'     Startbild + Ersatzfilm, "-" = Bild davor wiederholen
  Eintrag [von,"~",bis] = sehr ruhige Kamerafahrt (1,4 % je Sekunde) auf den Bildern von..bis-1, gegen Standbilder. Die Liste darf auch eine .json-Datei sein."""
import sys,json,subprocess,os,tempfile,cv2,numpy as np
film,neu,L=sys.argv[1],sys.argv[2],json.load(open(sys.argv[3])) if sys.argv[3].endswith('.json') else json.loads(sys.argv[3])
ZF=sorted([x[0],x[2]] for x in L if x[1]=='~'); L=[x for x in L if x[1]!='~']+[[a,'~',e] for a,e in ZF]; L.sort(key=lambda x:x[0])
run=lambda c:subprocess.run(c,check=True,capture_output=True).stdout
T=tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(neu)))
pk=[l.split(',') for l in run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts,flags','-of','csv=p=0',film]).decode().split()]
o=sorted((int(p[0]),'K' in p[1]) for p in pk); K=[i for i,(_,k) in enumerate(o) if k]; N=len(o)
zahl=lambda f:int(run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).decode().strip().strip(','))
B=[]
for a,f,*q in L:
    e=q[0] if f=='~' else a+(1 if f=='-' else zahl(f)); k1=max(k for k in K if k<=(a-1 if f=='-' else a)); k2=min([k for k in K if k>=e]+[N])
    if B and k1<B[-1][1]: B[-1][1]=max(k2,B[-1][1]); B[-1][2].append((a,e,f))
    else: B.append([k1,k2,[(a,e,f)]])
gr=sorted({x for b in B for x in b[:2] if 0<x<N}); print('Bloecke',[(b[0],b[1]) for b in B])
run(['ffmpeg','-v','error','-y','-i',film,'-map','0:v','-c','copy','-an','-f','segment','-segment_frames',','.join(map(str,gr)),'-reset_timestamps','1','-segment_format_options','video_track_timescale=30000',T+'/s%03d.mp4'])
gr=[0]+gr; teil=[f'{T}/s{i:03d}.mp4' for i in range(len(gr))]
C='-colorspace bt709 -color_primaries bt709 -color_trc bt709 -pix_fmt yuv420p -g 60 -threads 3 -an -video_track_timescale 30000'.split(); Z=1920*1080*3//2  # gleiche Farbwerte rein und raus (yuv420p), sonst werden die Stuecke dunkler
def fahr(b,z):
    F=np.frombuffer(b,np.uint8); o=0; aus=[]
    for w,h in ((1920,1080),(960,540),(960,540)):
        P=F[o:o+w*h].reshape(h,w); o+=w*h
        aus.append(cv2.warpAffine(P,np.float32([[z,0,(1-z)*(w-1)/2],[0,z,(1-z)*(h-1)/2*.9]]),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).tobytes())
    return b''.join(aus)
for k1,k2,R in B:
    i=gr.index(k1); assert zahl(teil[i])==k2-k1,(zahl(teil[i]),k1,k2)
    lies=lambda f:subprocess.Popen(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','yuv420p','-'],stdout=subprocess.PIPE)
    q=lies(teil[i]); r={a:lies(f) for a,e,f in R if f not in '-~'}; vor=None
    out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-s','1920x1080','-r','30','-i','-','-vf','setsar=0','-color_range','tv','-c:v','libx264','-preset','faster','-crf','19','-maxrate','6M','-bufsize','12M']+C+[teil[i]+'.neu.mp4'],stdin=subprocess.PIPE)
    for n in range(k1,k2):
        b=q.stdout.read(Z); assert len(b)==Z
        for a,e,f in R:
            if a<=n<e and f!='~': b=vor if f=='-' else r[a].stdout.read(Z); assert b and len(b)==Z
        vor=b
        for a,e,f in R:
            if f=='~' and a<n<e:
                z=1+min(.014,1.8/(e-a))*(n-a)/30
                b=fahr(b,z)
        out.stdin.write(b)
    out.stdin.close(); out.wait(); teil[i]+='.neu.mp4'
open(T+'/l.txt','w').write(''.join(f"file '{t}'\n" for t in teil))
run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',T+'/l.txt','-i',film,'-map','0:v','-map','1:a','-c','copy','-video_track_timescale','30000','-movflags','+faststart',neu])
q=sorted(int(x.split(',')[0]) for x in run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts','-of','csv=p=0',neu]).decode().split())
assert len(q)==N and {b-a for a,b in zip(q,q[1:])}=={o[1][0]-o[0][0]},'Zeitangaben der Bilder ungleichmaessig'
print(neu,'Bilder',len(q),'von',N,'Takt gleichmaessig'); [os.remove(os.path.join(T,x)) for x in os.listdir(T)]; os.rmdir(T)
