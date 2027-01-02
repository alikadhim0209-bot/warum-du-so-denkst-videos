"""„Er toetet das MONSTER jeden Tag, aber es wird JUENGER“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_j/j_01.mp3 ..) wird die Uhr gedehnt: j_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=66.; STI=WD+'/stimme_j'; WF=WD+'/j_warp.json'
# E Erzaehler, A alte Fischerin, C Dorfchef, H Held
TEXT=[('E',.25,2.05,'Er tötet dieses Monster jeden Tag.'),('E',2.9,4.5,'Aber es wird immer jünger.'),('E',5.2,6.8,'Tag zwei: groß wie ein Haus.'),('E',7.8,9.3,'Tag vier: groß wie ein Pferd.'),('E',10.3,11.8,'Tag sechs: groß wie ein Hund.'),('A',13.1,16.2,'Wer ihm weh tut, macht es wieder jung.'),('E',17.0,18.2,'Das gibt es wirklich.'),('E',18.6,20.8,'Eine Qualle, kleiner als dein Fingernagel.'),('E',21.7,22.6,'Tag sieben.'),('A',24.2,25.5,'Kleiner geht es nicht.'),('A',25.8,27.6,'Heute stirbt es für immer.'),('C',28.3,29.2,'Dann mach es!'),('C',30.6,31.9,'Worauf wartest du?'),('H',35.2,35.8,'Nein.'),('C',36.5,38.1,'Dann wird es wieder groß!'),('H',38.9,39.4,'Gut.'),('E',40.6,42.5,'Am achten Tag klaut es sein Essen.'),('E',43.5,45.5,'Am zehnten hält es den Regen ab.'),('E',46.5,48.7,'Am vierzehnten ist es wieder ein Monster.'),('C',49.2,50.5,"Ich hab's dir gesagt!"),('C',55.3,57.1,'Warum … hilft es dir?'),('H',58.3,60.2,'Ich hab einmal aufgehört.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/j_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
