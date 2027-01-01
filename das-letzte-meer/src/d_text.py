"""„Mach die Tuer nicht auf“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_d/d_01.mp3 ..) wird die Uhr gedehnt: d_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=64.6; STI=WD+'/stimme_d'; WF=WD+'/d_warp.json'
TEXT=[('L',0.10,3.35,'Mach die Tür nicht auf. Egal, wer draußen steht.'),('L',4.15,8.05,'Dieses Schwert nimmt immer den, den du am meisten liebst.'),('J',15.0,16.9,'Ich bin’s. Mach auf.'),('J',18.7,23.7,'Weißt du noch, der Brunnen? Ich hab dich die ganze Nacht festgehalten.'),('J',26.6,28.4,'Ich hab nicht losgelassen.'),('J',34.3,35.9,'Sie stehen hinter mir.'),('J',38.9,41.5,'Wenn du aufmachst, muss ich dich töten.'),('J',43.7,46.5,'Wenn du nicht aufmachst, töten sie mich.'),('L',51.6,53.7,'Es hat ihn schon gewählt.'),('J',59.5,60.4,'Ist gut.'),('J',61.2,62.2,'Was machst du?')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None            # [[echte Zeit, Skriptzeit],..]
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/d_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
