"""Untertitel und Zusammenbau fuer „Sie zaehlt seine Narben“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from n_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_n'; S.FE=S.WD+'/fertig_n'; S.TON='n_ton'; S.VORN='n'; S.HAKEN=('SCHAU AUF','IHREN SCHATTEN')
S.HAKEN_Y=148; S.HAKEN_AB=112; S.HAKEN_GR=100          # Zeichen @Ani.verse_22 steht darunter auf dem Segel
S.WORTE={S.SONNE:('ich','auge','maul','sturm','mensch','eins'),S.MOND:('zählst','du','aufgehört')}
S.LAGE=[]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
