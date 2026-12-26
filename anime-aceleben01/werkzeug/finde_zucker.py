"""Findet Bilder direkt nach einem Schnitt, auf die sofort noch ein Sprung folgt (die Kamera zuckt ein Bild lang).
Ursache: szene.js gibt der Kamera das Untertitel-Band aus dem Bild davor. Die gefundenen Nummern (+ erstes Filmbild des Teils) kommen in ZUCKER in fuege_zusammen.py.
Aufruf: python3 finde_zucker.py <film.mp4> <blatt.png>   (je Fund vier Bilder: davor, das Bild selbst, zwei danach)"""
import subprocess,numpy as np,sys
Z,ziel=sys.argv[1],sys.argv[2]
r=subprocess.run(['ffmpeg','-v','error','-i',Z,'-an','-vf','scale=108:192','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,192,108).astype(np.int16)
d=np.abs(np.diff(a,axis=0)).mean((1,2)); aus=[]
for n in range(1,len(d)-6):            # d[n-1]: Sprung auf Bild n, d[n]: von n auf n+1
    ruhe=np.median(d[n+1:n+6]); vor=np.median(d[max(0,n-6):n-1]) if n>2 else 0
    if d[n-1]>12 and (n<2 or d[n-2]<.4*d[n-1]) and d[n-1]>3*max(vor,.5) and d[n]>4 and d[n]>3*max(ruhe,.4): aus.append(n)
print(aus,[ (round(float(d[n-1]),1),round(float(d[n]),1)) for n in aus])
w='+'.join(f'between(n,{n-1},{n+2})' for n in aus)
if aus: subprocess.run(['ffmpeg','-v','error','-y','-i',Z,'-an','-vf',f"select='{w}',scale=150:-2,tile=8x{-(-len(aus)//2)}",'-fps_mode','passthrough','-frames:v','1',ziel])
