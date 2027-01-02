"""„Papa hat sie VERGESSEN. Fuer einen Eimer Wasser“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_e/e_01.mp3 ..) wird die Uhr gedehnt: e_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=67.; STI=WD+'/stimme_e'; WF=WD+'/e_warp.json'
# V Vater, M Mila, G Glashaendler, H Held
TEXT=[('V',.35,1.35,'Wer bist du?'),('M',1.9,3.5,"Papa? Ich bin's doch!"),('G',4.0,5.3,'Er hat dich vergessen.'),('G',5.6,7.1,'Für einen Eimer Wasser.'),('V',8.1,10.0,'Hast du Durst, Kleine?'),('M',11.5,13.2,'Gib ihm alles zurück!'),('G',14.4,15.0,'Gern.'),('G',15.4,17.8,'Dann gib mir deine Erinnerung an ihn.'),('M',20.0,21.0,'Nimm sie.'),('V',24.6,26.5,'Mila! Da bist du ja!'),('M',28.0,29.2,'Wer bist du?'),('G',31.4,33.3,'Das macht ihr jetzt jeden Tag.'),('G',33.8,35.6,'Und ein Rest bleibt immer hier.'),('H',37.0,38.0,'Nimm meine.'),('G',39.3,40.5,'Ist sie stark?'),('H',41.6,43.2,'Meine schlimmste.'),('G',50.0,51.4,'Nimm sie zurück!'),('H',52.2,53.0,'Geschenkt.'),('M',58.4,59.1,'Papa!'),('V',59.2,59.9,'Mila!'),('M',62.6,64.0,'Gehört die dir?')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/e_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
