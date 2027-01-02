"""„Bei jeder Luege wird es groesser. Dann luegt ER“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_l/l_01.mp3 ..) wird die Uhr gedehnt: l_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=61.4; STI=WD+'/stimme_l'; WF=WD+'/l_warp.json'
# W Wirtin, F Fischer, K Kapitaen, H Held
TEXT=[('W',.3,2.0,'Keiner lügt jetzt!'),('W',2.5,4.7,'Bei jeder Lüge wird es größer.'),('F',5.3,6.9,'Ich hab keine Angst.'),('F',8.6,10.8,'Und ich hab es nicht reingelassen!'),('K',12.9,15.7,'Ruhig, Leute! Ich hab alles im Griff!'),('W',18.5,20.2,'Kann denn keiner helfen?'),('H',23.0,25.0,'Ich kann es töten.'),('K',28.4,29.4,'Du lügst?'),('W',36.4,38.2,'Sagt ihm was Wahres!'),('F',38.9,41.3,'Der Fisch war nur so groß.'),('K',42.1,44.1,'Ich kann nicht mal schwimmen!'),('W',44.6,46.6,'Die Suppe ist von letzter Woche!'),('W',48.7,49.6,'Und du?'),('H',51.6,54.4,'Ich hab Angst. Jeden Tag.'),('W',57.5,59.0,'Kommst du mal wieder?'),('H',59.7,60.2,'Klar.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/l_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
