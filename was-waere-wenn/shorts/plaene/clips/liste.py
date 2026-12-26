import texte
T=['Mo','Di','Mi','Do','Fr','Sa','So'];L=texte.liste();o=['KURZE CLIPS AUS FOLGE 1 BIS 4',f'{len(L)} Clips, Teil für Teil, 3 am Tag, 6 Stunden Abstand, letzter um 22 Uhr. Liegt als Entwurf in Metricool, noch nichts eingeplant. Die Termine sind nur Platzhalter.','']
for c in L:
    t=c['termin'];s=round(c['laenge'])
    o+=['-'*40,f"Datei:   F{c['f']}_Clip{c['n']}.mp4  ({s//60}:{s%60:02d} Min.)",f"Termin:  {T[t.weekday()]}, {t.day}.{t.month}.{t.year}, {t:%H:%M} Uhr",f"Titel:   {c['titel']}",'',c['text'],'']
open('Clips_Titel_und_Termine.txt','w',encoding='utf8').write('\n'.join(o))
from collections import Counter
print(len(L),Counter(c['termin'].date() for c in L).most_common(1),L[0]['termin'],L[-1]['termin'],max(len(c['titel']) for c in L))
for c in L[::3]: print(c['termin'],c['f'],c['n'])
