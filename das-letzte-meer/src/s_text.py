"""„Dieses Schwert findet jeden Moerder“: Sprechertext und Zeitplan. Ohne Aufnahme gilt die geschaetzte Zeit, mit Aufnahme (stimme_s/s_01.mp3 ..) wird die Uhr gedehnt: s_text.py bauen"""
import json,os,subprocess,sys,numpy as np
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DAUER=68.; STI=WD+'/stimme_s'; WF=WD+'/s_warp.json'
# H Held, R Richter, B Baecker (der Riese), M Maedchen
TEXT=[('H',.3,2.1,'Einer von euch hat ihn umgebracht.'),('H',2.7,4.5,'Und dieses Schwert weiß, wer.'),('H',5.5,8.7,'Es wiegt so viel wie jeder, den du getötet hast.'),('R',9.5,11.7,'Der da! Schaut euch seine Hände an!'),('B',17.5,20.1,'Das ist Marmelade. Ich bin der Bäcker.'),('M',21.6,24.,'Jetzt ich. Er war mein Papa.'),('R',29.4,31.6,'Sie war es! Das Kind war es!'),('M',32.3,34.,'Nein! Ich hab ihn lieb!'),('H',35.6,37.2,'Wen hast du getötet?'),('M',38.,40.,'Niemanden. Es klemmt.'),('H',45.6,47.8,'Nimm deinen Fuß von meiner Kette.'),('M',51.6,52.6,'Jetzt du.'),('R',53.6,55.6,'Ich? Ich bin hier der Richter.'),('H',59.3,60.3,'So viele?'),('M',61.4,63.2,'Und wie schwer ist es für dich?'),('H',64.6,66.6,'Jeden Tag ein bisschen schwerer.')]
WARP=json.load(open(WF)) if os.path.exists(WF) else None
st=lambda T: float(np.interp(T,*zip(*WARP))) if WARP else T        # Film -> Skript
ft=lambda t: float(np.interp(t,[w[1] for w in WARP],[w[0] for w in WARP])) if WARP else t
LANG=ft(DAUER)
def datei(i): return f'{STI}/s_{i+1:02d}.mp3'
def dauer(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def bauen():
    W=[[0.,0.]]; T=t=0.
    for i,(w,a,b,s) in enumerate(TEXT):
        d=dauer(datei(i)) if os.path.exists(datei(i)) else b-a; T+=a-t; W.append([round(T,3),a]); T+=max(d,.72*(b-a)); W.append([round(T,3),b]); t=b
    W.append([round(T+DAUER-t,3),DAUER]); json.dump(W,open(WF,'w')); print('Filmlaenge',W[-1][0])
if __name__=='__main__' and sys.argv[1:]==['bauen']: bauen()
