"""Untertitel und Zusammenbau fuer „Papa hat sie VERGESSEN. Fuer einen Eimer Wasser“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from e_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_e'; S.FE=S.WD+'/fertig_e'; S.TON='e_ton'; S.VORN='e'; S.HAKEN=('PAPA KENNT','SIE NICHT'); S.HAKEN_Y=170; S.HAKEN_AB=108; S.HAKEN_GR=100
S.WORTE={S.SONNE:('papa','mila','erinnerung','geschenkt','gehört','zurück'),S.MOND:('vergessen','eimer','rest','schlimmste','bist','jeden')}
S.LAGE=[]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
