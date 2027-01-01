"""„Der Wasserdieb“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_w/w_01.mp3 ..) wird die Uhr gedehnt: w_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=61.0; STI=WD+'/stimme_w'; WF=WD+'/w_warp.json'
TEXT=[('N',0.15,2.3,'Triff mich! Aber nicht den Eimer!'),('H',3.0,4.9,'Drei Nächte. Drei Eimer.'),('H',5.3,7.6,'Und unten weint ein Kind vor Durst.'),('N',8.2,10.0,'Ich weiß! Ich höre es auch!'),('H',13.0,14.7,'Kein Tropfen verschüttet.'),('H',15.3,18.5,'Deine Lippen sind ganz rissig. Warum trinkst du nicht?'),('N',19.0,20.5,'Es ist nicht für mich.'),('H',21.1,22.1,'Für wen dann?'),('N',27.0,29.0,'Leise. Sie hat Angst vor dir.'),('H',31.9,33.0,'Ein Ungeheuer.'),('N',33.4,34.1,'Ein Kind.'),('N',34.6,36.5,'Ihre Mutter hast du getötet.'),('N',37.8,40.3,'Sie kommen. Bitte. Sie hat nur mich.'),('N',42.2,42.9,'Nein!'),('H',45.0,45.6,'Gieß.'),('H',52.6,55.6,'Sie trinken das Meer nicht. Sie heben es auf.'),('N',57.5,58.7,'Da ruft noch eins.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/w_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
