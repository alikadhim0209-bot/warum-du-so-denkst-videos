"""Findet Bilder mit leerem Papier (Szene fehlt, z. B. falsches o=nur:). Aufruf: python3 finde_leer.py <film.mp4>"""
import subprocess,numpy as np,sys
r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-an','-vf','scale=54:96','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,96,54).astype(int); oben=a[:,:40]; print(len(a),'Bilder, leer:',[i for i in range(len(a)) if oben[i].std()<3])
