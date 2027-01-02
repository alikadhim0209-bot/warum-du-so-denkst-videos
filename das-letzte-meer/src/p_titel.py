"""Titelbilder: freie Kamera je Nummer.  p_titel.py grob ziel.jpg [A,B,..]  |  p_titel.py fein A,B  (EEVEE, schreibt exr_p/titel_<Name>/)  |  p_titel.py post A,B"""
import sys,os,json; sys.path.insert(0,'.')
T_={ # Name: (Zeit, (Ort x,y,z, Ziel x,y,z, Brennweite))
 'A':(2.95,(-.10,-4.35,.80,.18,-2.2,1.28,21)),      # Maul geht zu, sie steht drin
 'A2':(1.3,(-.55,-4.10,.62,.30,-2.2,1.42,19)),      # weit offen, von unten
 'B':(18.05,(-.35,-5.55,.62,.42,-4.55,.80,21)),     # das Kleine schreit, Blut, dahinter die Putzerin
 'B2':(18.05,(.05,-5.70,.50,.55,-4.60,.80,24)),
 'C':(29.6,(-.52,-5.60,1.05,-.52,-3.8,1.10,24)),    # Zwillinge nebeneinander
 'D':(49.3,(-.75,-4.70,1.20,-.80,-3.8,1.30,34)),    # die Falsche zeigt ihre Zaehne
 'D2':(49.3,(-1.15,-4.75,1.10,-.55,-3.7,1.25,27)),
 'E':(57.18,(-.95,-5.9,.75,-1.05,-10.5,2.0,22)),    # Riesenmaul ueber der Falschen
 'F':(50.93,(.55,-5.95,1.25,-.50,-5.15,1.45,26)),   # Biss in die Mondklinge
 'A3':(3.3,(-.25,-3.15,1.12,.10,-2.13,1.40,20)),     # sie im Maul, Zaehne ueber ihr
 'A4':(3.6,(.35,-3.10,1.05,.06,-2.13,1.36,19)),
 'B3':(18.05,(-.72,-5.00,.62,.50,-4.55,.80,22)),    # das Kleine schreit
 'C2':(29.6,(-.52,-5.00,1.02,-.52,-3.72,1.10,19)),  # Zwillinge, nah
 'D3':(49.4,(-1.72,-4.50,1.10,-.80,-3.70,1.14,24)), # die Falsche grinst, hinten die Echte
 'D4':(49.4,(-.98,-4.55,1.00,-1.06,-3.70,1.16,26)),
 'E2':(57.18,(-.98,-6.45,.95,-1.04,-8.0,1.32,19)),  # Riesenmaul direkt ueber ihr
 'E3':(57.10,(-.70,-6.60,.72,-1.04,-8.0,1.45,18)),
 'K1':(64.35,(-.62,-4.25,1.25,-.05,-3.74,1.12,45)), 'K2':(64.35,(.45,-4.35,1.25,-.05,-3.74,1.12,45)), 'K3':(64.35,(.02,-4.5,1.05,-.05,-3.74,1.12,45)),
 'D5':(49.4,(-1.00,-4.50,.98,-1.05,-3.70,1.17,44)),     # die Falsche, Gesicht gross
 'C3':(39.6,(-.52,-5.05,.98,-.52,-3.72,1.06,20)),    # zwei Gleiche zeigen aufeinander
 'A5':(3.3,(-.30,-2.95,1.10,.10,-2.13,1.42,24)),
}
if sys.argv[1:2]==['post']:       # p_titel.py post A6,C2,D6  -> ../out/p_titel_<Name>.jpg (ohne Schrift)
    A=sys.argv[2].split(','); sys.argv=['x']; import p_post as P; P.Z=None
    for n in A: i=int(round(T_[n][0]*30)); P.do(i,f'../out/p_titel_{n}.jpg',(1080,1920),f'{P.EX}/titel_{n}'); print(n,flush=True)
    os._exit(0)
if len(sys.argv)>2:
    import p_film as J, kern, cv2, numpy as np
    m=sys.argv[1]; s=J.Film()
    if m=='grob':
        N=sys.argv[3].split(',') if len(sys.argv)>3 else list(T_); R=[]
        for n in N: J.FREI=T_[n][1]; kern.grob([T_[n][0]],'/dev/shm/pt_.jpg',(405,720),s); a=cv2.imread('/dev/shm/pt_.jpg'); cv2.putText(a,n,(330,60),0,2,(0,0,255),4); R.append(a)
        cv2.imwrite(sys.argv[2],np.hstack(R),[1,90])
    if m=='fein':
        for n in sys.argv[2].split(','):
            J.FREI=T_[n][1]; o=f'{kern.CFG.EX}/titel_{n}'; os.makedirs(o,exist_ok=True); kern.render([int(round(T_[n][0]*30))],kern.RES if len(sys.argv)<4 else (540,960),kern.SMP if len(sys.argv)<4 else 2,o,s)
    print('FERTIG',flush=True); os._exit(0)
