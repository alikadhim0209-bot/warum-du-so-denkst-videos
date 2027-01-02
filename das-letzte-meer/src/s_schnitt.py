"""Untertitel und Zusammenbau fuer „Dieses Schwert findet jeden Moerder“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from s_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_s'; S.FE=S.WD+'/fertig_s'; S.TON='s_ton'; S.VORN='s'; S.HAKEN=('DAS SCHWERT KENNT','DEN MÖRDER'); S.HAKEN_Y=190; S.HAKEN_AB=112; S.HAKEN_GR=104
S.WORTE={S.SONNE:('umgebracht','getötet','mörder','hände','kind','richter','viele','fuß'),S.MOND:('schwert','papa','lieb','niemanden','klemmt','schwerer','marmelade')}
S.LAGE=[(ft(6.47),ft(9.15),1690),(ft(46.73),ft(48.25),1700),(ft(59.3),ft(60.38),1700)]          # (von, bis, y): wo unten Haende oder Zeichen sind
if __name__=='__main__': S.lauf()
