# Clip-Liste: Folge, Nummer, Teile, Titel (Zeile 2 gelb)
C=[
(1,[[0,173.2]],"BEIN HOCH","ZEIT STEHT"),
(1,[[173.2,347.8]],"WER HAT DAS","AUTO GESTOPPT?"),
(1,[[347.8,516.0]],"SECHS WOCHEN","ZEIT-STOPP"),
(1,[[516.0,667.7]],"14 JAHRE ALT","ODER DOCH 17?"),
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
(3,[[303.03,311.2],[170.3,312.95]],"EIN STÜCK KUCHEN","EIN FALSCHES WORT"),
(3,[[304.9,459.2]],"800 LEUTE RENNEN","WEGEN KUCHEN"),
(3,[[445.2,598.7]],"SAGST DU NUR JA","WEIL DU MUSST?"),
(3,[[598.7,775.8]],"ZWÖLF SEILE","EIN KIND"),
(3,[[775.8,949.2]],"SIE HÄNGT OBEN","KEINER KOMMT"),
(3,[[949.2,1109.5]],"DAS ZWÖLFTE SEIL","FEHLT"),
(4,[[0,172.27]],"14 NACHBARN","EIN GEHEIMNIS"),
(4,[[172.27,345.97]],"ZWEI MAL DREI?","JEDEN MORGEN"),
(4,[[345.97,509.67]],"13 AUFPASSER","EIN DACHS"),
(4,[[509.67,685.77]],"DU WACHST AUF","AUF DER STRASSE"),
(4,[[685.77,862.93]],"EIN GLÖCKCHEN","WECKT ALLE"),
(4,[[862.93,1041.3]],"ZEHN JAHRE LANG","JEDE NACHT"),
]
N={i:sum(c[0]==i for c in C) for i in range(1,5)}

import json as _j,os as _o
def _nah(f,t):
    p=f'E{f}.json'
    if not _o.path.exists(p): return t
    k=[v for e in _j.load(open(p)) for v in e]; q=min(k,key=lambda v:abs(v-t)); return q if abs(q-t)<=.2 else t
C=[(f,[[_nah(f,a),_nah(f,b)] for a,b in T],x,y) for f,T,x,y in C]
