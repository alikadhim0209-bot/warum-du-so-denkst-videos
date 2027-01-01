"""kleine Vorschau mit Ton und Untertiteln aus jedem 3. Bild:  vorschau.py m_schnitt ziel.mp4 [schritt]"""
import sys,os,importlib,subprocess,cv2
M=importlib.import_module(sys.argv[1]); S=getattr(M,'S',M); q=int(sys.argv[3]) if len(sys.argv)>3 else 3; ton=S.WD+f'/{S.TON}_ohne.wav'
p=subprocess.Popen(f"ffmpeg -y -hide_banner -loglevel error -f rawvideo -pix_fmt bgr24 -s 540x960 -framerate {30/q} -i - -i {ton} -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -r 30 -c:a aac -b:a 128k -shortest {sys.argv[2]}",shell=True,stdin=subprocess.PIPE); last=None
for i in range(0,S.NB,q):
    f=f'{S.FR}/{i:04d}.jpg'
    im=cv2.imread(f) if os.path.exists(f) else None
    if im is not None: last=cv2.resize(S.bild(im if im.shape[1]==S.W else cv2.resize(im,(S.W,S.H)),i),(540,960),interpolation=cv2.INTER_AREA)
    if last is not None: p.stdin.write(last.tobytes())
p.stdin.close(); p.wait(); print('fertig',sys.argv[2])
