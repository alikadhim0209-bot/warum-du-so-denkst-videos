"""Titelbilder: freie Kamera je Nummer.  j_titel.py grob ziel.jpg [A,B,..]  |  j_titel.py fein A,B  (EEVEE, schreibt exr_j/titel_<Name>/)  |  j_titel.py post A,B"""
import sys,os,json; sys.path.insert(0,'.')
T_={ # Name: (Zeit, (Ort x,y,z, Ziel x,y,z, Brennweite))
 'A':(32.3,(-1.05,2.95,.42,.33,1.85,1.10,21)),      # Seite/unten: das Kleine schaut hoch, die Klinge haengt ueber ihm
 'B':(32.3,(.62,1.05,.60,-.02,2.6,.42,24)),         # ueber das Knie des Helden auf das Gesicht des Kleinen
 'C':(50.35,(.55,-3.6,.95,0,1.5,3.1,22)),           # Riesenmaul hinter dem ruhigen Helden
 'D':(60.7,(-2.2,-.9,1.55,1.0,2.6,1.75,26)),        # Hand an der Nase des Riesen
 'E':(39.0,(.35,3.6,1.55,.25,1.5,1.50,40)),         # Kleines auf der Schulter, zwei Gesichter
 'A2':(32.3,(-.85,1.80,.28,.22,2.02,.98,18)), 'A3':(32.3,(-.62,2.02,.22,.18,2.12,.80,16)), 'G':(32.3,(.95,.70,2.05,.10,2.35,.55,24)),
 'C2':(50.35,(.45,-2.5,.55,0,1.4,2.9,19)), 'D2':(60.7,(-1.2,.6,1.45,1.4,3.0,1.85,24)), 'D3':(60.7,(.1,-.6,1.65,1.1,2.9,1.75,24)),
 'A4':(32.3,(-1.45,1.75,.30,.25,2.06,.98,21)), 'A5':(32.3,(-1.0,1.35,.28,.10,2.30,.80,18)), 'D4':(60.7,(-1.0,-.8,1.60,1.25,2.9,1.80,23)), 'D5':(60.7,(-.6,-1.2,1.2,1.15,2.9,1.95,24)),
 'C3':(50.35,(1.3,-2.4,.45,.1,1.4,3.0,20)), 'E2':(39.4,(.1,3.3,1.75,.12,1.5,1.62,52)),
 'A6':(32.3,(-1.12,1.66,.27,.20,2.08,.95,19.5)), 'D6':(60.7,(-.55,-.35,1.62,1.2,2.9,1.80,23)),      # Auswahl: A6, C2, D6
 'F':(27.05,(-.95,1.75,.35,.10,2.20,.34,30)),       # Finger trifft Nase
}
if sys.argv[1:2]==['post']:       # j_titel.py post A6,C2,D6  -> ../out/j_titel_<Name>.jpg (ohne Schrift)
    A=sys.argv[2].split(','); sys.argv=['x']; import j_post as P; P.Z=None
    for n in A: i=int(round(T_[n][0]*30)); P.do(i,f'../out/j_titel_{n}.jpg',(1080,1920),f'{P.EX}/titel_{n}'); print(n,flush=True)
    os._exit(0)
if len(sys.argv)>2:
    import j_film as J, kern, cv2, numpy as np
    m=sys.argv[1]; s=J.Film()
    if m=='grob':
        N=sys.argv[3].split(',') if len(sys.argv)>3 else list(T_); R=[]
        for n in N: J.FREI=T_[n][1]; kern.grob([T_[n][0]],'/dev/shm/jt_.jpg',(405,720),s); a=cv2.imread('/dev/shm/jt_.jpg'); cv2.putText(a,n,(330,60),0,2,(0,0,255),4); R.append(a)
        cv2.imwrite(sys.argv[2],np.hstack(R),[1,90])
    if m=='fein':
        for n in sys.argv[2].split(','):
            J.FREI=T_[n][1]; o=f'{kern.CFG.EX}/titel_{n}'; os.makedirs(o,exist_ok=True); kern.render([int(round(T_[n][0]*30))],kern.RES,kern.SMP,o,s)
    print('FERTIG',flush=True); os._exit(0)
