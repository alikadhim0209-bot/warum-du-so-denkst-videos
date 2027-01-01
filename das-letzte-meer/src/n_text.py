"""„Sie zaehlt seine Narben“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_n/n_01.mp3 ..) wird die Uhr gedehnt: n_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=63.5; STI=WD+'/stimme_n'; WF=WD+'/n_warp.json'
TEXT=[('M',0.15,1.95,'Eins. Halt still.'),('H',3.5,4.6,'Ein Sturm.'),('M',7.5,9.9,'Zwei. Wer näht denn so?'),('H',10.9,13.0,'Ich. Im Maul drin.'),('M',15.5,19.9,'Drei, vier, fünf. Die sind ja alle gleich.'),('H',21.5,25.4,'Jede ist ein Mensch, den ich zurückgeholt habe.'),('M',28.9,30.3,'Und die am Auge?'),('M',35.0,36.1,'Wer war das?'),('M',43.6,45.6,'Das bin ich.'),('M',48.5,50.2,'Warum bist du dann hier?'),('H',52.5,55.3,'Weil du aufgehört hast. Bei eins.'),('M',57.1,58.8,'Und wenn es wiederkommt?'),('H',60.5,62.2,'Dann zählst du weiter.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/n_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
