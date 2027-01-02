"""„Kein MONSTER frisst sie, aber heute hat eins GEBLUTET“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_p/p_01.mp3 ..) wird die Uhr gedehnt: p_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=66.; STI=WD+'/stimme_p'; WF=WD+'/p_warp.json'
# E Erzaehler, K Putzerin, F die Falsche, H Held, D Putzerin und Falsche zusammen
TEXT=[('E',.2,1.9,'Jeden Tag steigt sie in dieses Maul.'),('E',2.9,4.4,'Und kein Monster frisst sie.'),('E',5.4,7.0,'Sie stehen sogar Schlange.'),('K',8.0,9.2,'Der Nächste, bitte!'),('E',11.0,12.2,'Das gibt es wirklich.'),('E',12.6,15.0,'Ein kleiner Fisch putzt Räubern das Maul.'),('E',15.4,17.2,'Und die anderen schauen zu.'),('E',18.9,20.4,'Aber heute blutet eins.'),('K',23.4,24.6,'Ich war das nicht!'),('F',27.4,28.5,'Ich auch nicht.'),('E',29.4,30.3,'Es sind zwei.'),('E',31.6,34.0,'Auch im Meer gibt es einen Doppelgänger.'),('E',34.4,36.0,'Er tanzt sogar genauso.'),('E',36.4,37.8,'Nur beißt er zu.'),('D',39.0,40.5,'Sie ist die Falsche!'),('H',43.9,44.8,'Lacht mal.'),('H',53.9,54.9,'Zähne putzen.'),('E',56.4,58.0,'Die anderen haben zugeschaut.'),('K',60.9,62.0,'Der Nächste, bitte!'),('H',63.2,64.0,'Lach mal.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/p_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
