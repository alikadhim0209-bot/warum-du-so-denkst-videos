"""Untertitel und Zusammenbau fuer „Mach die Tuer nicht auf“ (gleiche Befehle wie m_schnitt.py: liste | bild | teil | film)"""
import sys,os,types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from d_text import TEXT,ft,LANG,datei,dauer,STI
q=types.ModuleType('m_ton'); q.STIMME=[(ft(a),ft(b)+.15,t) for w,a,b,t in TEXT]; q.STI=STI; q.DF=LANG
q.stimmen=lambda: [(i,ft(a),dauer(datei(i)),datei(i)) for i,(w,a,b,t) in enumerate(TEXT) if os.path.exists(datei(i))]
sys.modules['m_ton']=q
import m_schnitt as S
S.FR=S.WD+'/fr_d'; S.FE=S.WD+'/fertig_d'; S.TON='d_ton'; S.VORN='d'; S.HAKEN=()
_b0=S.bild
def bild(im,i):
    if i/30.<S.HAKEN_ENDE: im=S.malen(im,[('ER',S.WEISS),('ODER',S.SONNE),('DU?',S.WEISS)],S.HAKEN_Y+70,170,i/30.+.2,S.HAKEN_ENDE+.2)
    return _b0(im,i)
S.bild=bild
S.WORTE={S.SONNE:('tür','nicht','schwert','liebst','töten','losgelassen','gewählt','machst','du'),S.MOND:('brunnen','nacht','ich')}
S.WORTE={S.SONNE:('nicht','liebst','töten','gewählt','hinter'),S.MOND:('brunnen','nacht','festgehalten')}
S.LAGE=[(ft(51.5),ft(54.3),1650)]          # (von, bis, y): wo unten Haende oder Zeichen sind
# grosse Frage am Schluss: „Was machst du?“ gross in der Mitte unten
if __name__=='__main__': S.lauf()
