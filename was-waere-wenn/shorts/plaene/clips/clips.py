# Clip-Liste: Folge, Nummer, Teile, Titel (Zeile 2 gelb)
C=[
(1,[[0,178.4]],"BEIN HOCH","ZEIT STEHT"),
(1,[[184.8,362.2]],"WER HAT DAS","AUTO GESTOPPT?"),
(1,[[362.2,505.9]],"SECHS WOCHEN","ZEIT-STOPP"),
(1,[[505.95,667.7]],"14 JAHRE ALT","ODER DOCH 17?"),
(1,[[667.7,824.6]],"OPA STEHT AUF","ZUM ERSTEN MAL"),
(1,[[845.9,855.5],[824.6,976.8]],"43 MENSCHEN","EIN BEIN"),
(2,[[0,170.45]],"140 DEZIBEL","UND EIN KEKS"),
(2,[[170.45,345.25]],"DREIMAL OSLO","KEINER HÖRT DICH"),
(2,[[345.25,508.1]],"40 NACHBARN","KEINE FENSTER"),
(2,[[508.1,675.6]],"EIN WORT","EIN SCHORNSTEIN"),
(2,[[675.6,828.0]],"DU RUFST HILFE","64 WINKEN"),
(2,[[777.4,789.9],[828.0,974.3]],"DU SINKST","OHNE EINEN TON"),
(2,[[990.2,995.25],[974.3,1120.5]],"SEIT NEUN JAHREN","HÖRT SIE NICHTS"),
(3,[[0,170.3]],"NEIN SAGEN","VERBOTEN"),
(3,[[170.3,312.95]],"EIN STÜCK KUCHEN","EIN FALSCHES WORT"),
(3,[[304.9,459.2]],"800 LEUTE RENNEN","WEGEN KUCHEN"),
(3,[[449.4,598.7]],"SAGST DU NUR JA","WEIL DU MUSST?"),
(3,[[598.7,775.8]],"ZWÖLF SEILE","EIN KIND"),
(3,[[775.8,949.2]],"SIE HÄNGT OBEN","KEINER KOMMT"),
(3,[[949.2,1109.5]],"DAS ZWÖLFTE SEIL","FEHLT"),
(4,[[0,155.4]],"14 NACHBARN","EIN GEHEIMNIS"),
(4,[[155.4,319.9]],"ZWEI MAL DREI?","JEDEN MORGEN"),
(4,[[319.9,478.2]],"KLASSENFAHRT MIT","13 AUFPASSERN"),
(4,[[478.2,652.8]],"DU WACHST AUF","AUF DER STRASSE"),
(4,[[641.2,770.95]],"SEINE LAMPE","IST AUS"),
(4,[[770.95,894.9]],"EIN GLÖCKCHEN","WECKT ALLE"),
(4,[[894.9,1041.9]],"ZEHN JAHRE LANG","JEDE NACHT"),
]
N={i:sum(c[0]==i for c in C) for i in range(1,5)}

import json as _j,os as _o
def _nah(f,t):
    p=f'E{f}.json'
    if not _o.path.exists(p): return t
    k=[v for e in _j.load(open(p)) for v in e]; q=min(k,key=lambda v:abs(v-t)); return q if abs(q-t)<=.2 else t
C=[(f,[[_nah(f,a),_nah(f,b)] for a,b in T],x,y) for f,T,x,y in C]
