"""Untertitel und Zusammenbau fuer „Er tötet das MONSTER jeden Tag, aber es wird JÜNGER“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from j_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_j'; S.FE=S.WD+'/fertig_j'; S.TON='j_ton'; S.VORN='j'; S.HAKEN=('JEDEN TAG','TOT'); S.HAKEN_Y=170; S.HAKEN_AB=118; S.HAKEN_GR=112
S.WORTE={S.SONNE:('jünger','jung','wirklich','gut','hilft','aufgehört','regen'),S.MOND:('tötet','monster','stirbt','immer','haus','pferd','hund','sieben','nein','gesagt')}
S.LAGE=[]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
