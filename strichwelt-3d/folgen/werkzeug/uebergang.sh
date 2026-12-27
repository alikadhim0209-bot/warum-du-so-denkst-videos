#!/bin/bash
# uebergang.sh FOLGE SZENE_ALT SZENE_NEU STELLE LAENGE VON BIS ORDNER [quer]
# Rechnet den Uebergang neu, wenn aus einem fertigen Film etwas herausfaellt (danach werkzeug/kuerzen.py). Zahlen in Bildern der ungekuerzten Fassung:
# STELLE = Beginn der neuen Szene minus LAENGE, LAENGE = so viel faellt weg, VON BIS = zu rechnende Bilder um die Stelle. Ergebnis: arbeit/uebergang/ORDNER
# Beispiel (neid ohne die Handyszene): uebergang.sh neid pools turm 649.74 135 640 659 neid
set -e; Z=$(cd "$(dirname "$0")/.." && pwd); K=$1; AUS=$Z/arbeit/uebergang/$8; D2=$Z/arbeit/uebergang/_$8; mkdir -p $AUS; rm -rf $D2; cp -r $Z/src $D2; cp $Z/stand/$K/src/$K* $D2/
[ -d $D2/node_modules/three ] || (cd $D2 && npm install --no-audit --no-fund --silent)
python3 - "$D2" $K $2 $3 $4 $5 <<'P'
import sys,json,re
D,K,alt,neu,J,L=sys.argv[1:]; J=float(J)/30; L=float(L)/30
p=f'{D}/folge.js'; x=open(p).read()
a="    bilder(t) {\n"; assert a in x
x=x.replace(a,a+f"      if (!S.klebt) {{ const A = S.find((s) => s.id === '{alt}'), B = S.find((s) => s.id === '{neu}'); S.splice(0, S.length, {{ ...A, bis: {J}, o: A }}, {{ ...B, ab: {J}, bis: 1e9, o: B }}); S.klebt = 1; }}\n")
c="s.bau(R, plan, s)"; assert c in x; x=x.replace(c,"s.bau(R, plan, s.o || s)")
b="shot(s, t) { const a = hole(s); a.zeige(t);"; assert b in x
x=x.replace(b,f"shot(s, t) {{ const a = hole(s); a.zeige(s.id === '{neu}' ? t + {L} : t);")
open(p,'w').write(x)
q=f'{D}/{K}.de.untertitel.json'; u=json.load(open(q)); a,b=J-.0,J+L
v=[w for w in u if w['t']<J-.03]
if v: v[-1]=dict(v[-1],e=min(v[-1]['e'],J)) if v[-1]['e']>J else v[-1]
v+=[dict(w,t=w['t']-L,e=w['e']-L) for w in u if w['t']-L>=J-.05]
json.dump(v,open(q,'w'),ensure_ascii=False)
P
cd $D2; W=${9:+1920}; W=${W:-1080} Q="lang=de${9:+&quer=1}" timeout 1500 node render.js $K $AUS $6 $7; rm -rf $D2
