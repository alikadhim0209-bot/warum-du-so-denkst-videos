"""Kampf 2: wann wird was gerufen (Filmzeit) und welcher Laut kommt wann -> lippen.json (K2 Held, K2M Monster), k2_rufe.json (fuer den Ton)"""
import json,os,numpy as np,subprocess
from scipy.io import wavfile
import lippen as LP
WD=LP.WD
# japanische Rufe: Laute von Hand nach der Klangmessung gesetzt (Zeit in der Aufnahme)
R=[('oboro2.mp3',8.86,1.50,2.46,1.,[(1.52,1.72,'o'),(1.72,1.79,'b'),(1.79,1.92,'o'),(1.92,1.98,'r'),(1.98,2.40,'o')]),
   ('oboro2.mp3',9.79,3.38,4.20,1.,[(3.40,3.60,'i'),(3.60,3.75,'s'),(3.75,3.95,'ɛ'),(3.95,4.14,'n')]),
   ('shaku2.mp3',12.98,.02,1.16,1.,[(.04,.27,'ʃ'),(.27,.44,'a'),(.44,.50,'u'),(.50,.57,'k'),(.57,.62,'u'),(.62,.67,'n'),(.67,.80,'ɛ'),(.80,.87,'s'),(.87,1.08,'u')]),
   ('shaku2.mp3',14.16,1.42,2.95,1.,[(1.43,1.48,'r'),(1.48,1.70,'i'),(1.70,1.88,'n'),(1.88,1.95,'b'),(1.95,2.22,'u'),(2.22,2.82,'ɔ')]),
   ('ougi1.mp3',19.10,.32,1.14,1.,[(.34,.60,'o'),(.60,.68,'g'),(.68,1.06,'i')]),
   ('ougi1.mp3',20.45,1.68,4.40,1.,[(1.70,1.78,'k'),(1.78,1.93,'o'),(1.93,2.04,'k'),(2.04,2.14,'u'),(2.14,2.20,'j'),(2.20,2.53,'o'),(2.94,3.03,'r'),(3.03,3.10,'i'),(3.10,3.42,'o'),(3.42,3.47,'d'),(3.47,4.11,'a'),(4.11,4.30,'n')]),
   ('hiebe2.mp3',5.57,.05,.42,1.,[(.07,.14,'h'),(.14,.36,'a')]),
   ('hiebe1.mp3',5.90,.80,1.28,1.,[(.82,1.02,'s'),(1.02,1.16,'ɛ'),(1.16,1.25,'i')]),
   ('hiebe1.mp3',6.53,1.90,3.16,1.,[(1.92,2.04,'u'),(2.04,2.34,'o'),(2.34,2.42,'r'),(2.42,3.06,'a')])]
D=[('K2','Dann hol ich es mir zurück.','held2.mp3',2.02,.05,1.56,1.12),('K2','Das war erst der Anfang.','held2.mp3',25.70,8.52,9.80,.97),
   ('K2M','Das Meer','monster.mp3',.10,.15,1.36,1.22),('K2M','gehört','monster.mp3',.10+1.21/1.22-.02,1.66,2.42,1.22),('K2M','mir!','monster.mp3',1.42,2.86,3.40,1.05)]
KRAFT=16.05                                    # Kraftschrei beim Stich
if __name__=='__main__':
    O=json.load(open(WD+'/lippen.json')); O['K2']=[]; O['K2M']=[]; V=[]
    for d,t,a,b,te,L in R: O['K2']+=[(round(t+(u-a)/te,3),round(t+(v-a)/te,3),l) for u,v,l in L]; V.append((d,t,a,b,te,'held'))
    for s,txt,d,t,a,b,te in D: z=LP.ausrichten(txt,d,a,b,te); O[s]+=[(round(t+u,3),round(t+v,3),l) for u,v,l in z]; V.append((d,t,a,b,te,'monster' if s=='K2M' else 'held')); print(txt,' '.join(f'{l}:{t+u:.2f}' for u,v,l in z))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{WD}/sounds/held_kraft.mp3','-ac','1','-ar','16000','-c:a','pcm_f32le','/dev/shm/lip.wav'],check=True); x=np.abs(wavfile.read('/dev/shm/lip.wav')[1]); e=np.convolve(x,np.ones(640)/640,'same'); I=np.where(e>e.max()*.16)[0]/16000; u=v=I[0]
    for t in list(I[1:])+[99.]:
        if t-v>.05: O['K2']+=[(round(KRAFT+u,3),round(KRAFT+v,3),'a')]*(v-u>.04); u=t
        v=t
    O['K2'].sort(); json.dump(O,open(WD+'/lippen.json','w'),ensure_ascii=False); json.dump(V,open(WD+'/k2_rufe.json','w')); print(O['K2'])
