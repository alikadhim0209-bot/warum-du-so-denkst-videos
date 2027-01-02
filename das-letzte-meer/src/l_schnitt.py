"""Untertitel und Zusammenbau fuer „Bei jeder Luege wird es groesser. Dann luegt ER“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from l_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_l'; S.FE=S.WD+'/fertig_l'; S.TON='l_ton'; S.VORN='l'; S.HAKEN=('EINE LÜGE','ZU VIEL'); S.HAKEN_Y=190; S.HAKEN_AB=112; S.HAKEN_GR=104
S.WORTE={S.SONNE:('lüge','lügt','größer','lügst','töten','reingelassen','angst','griff'),S.MOND:('wahres','helfen','fisch','schwimmen','woche','du','klar','jeden')}
S.LAGE=[]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
