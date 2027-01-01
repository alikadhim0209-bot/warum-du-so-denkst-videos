"""Untertitel und Zusammenbau fuer „Er jagt den Wasserdieb“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from w_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_w'; S.FE=S.WD+'/fertig_w'; S.TON='w_ton'; S.VORN='w'; S.HAKEN=('ER KLAUT DEN','LETZTEN EIMER')
S.HAKEN_Y=128; S.HAKEN_AB=110; S.HAKEN_GR=100
S.WORTE={S.SONNE:('eimer','durst','nicht','kind','getötet','gieß','nein','ungeheuer'),S.MOND:('meer','heben','eins','tropfen','leise')}
S.LAGE=[]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
