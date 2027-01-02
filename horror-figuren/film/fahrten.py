"""Kameraplan aller Filme nach Regel 31 (nie still, nur 12 Bewegungen). python3 film/fahrten.py  schreibt web/fahrten/<film>.json, die web/fahrt.js liest.
Eintrag: <Nr>:<Buchstabe><Staerke>,<Zusatz>   D Dolly In · S/s Side Tracking rechts/links · B/b Backward Orbit · V/v Vertical Arc hoch/runter · C Crane Down · T/t Tilt hoch/runter
P POV · F FPV · W Selfie · R Backward Tracking · A 360 Arc · O Drone. Kleines e = die Fahrt, die im Film schon steht, bleibt (nur Zoom und Wackeln sind weg), Zahl dahinter = was dazukommt.
Zusatz d1.2 Abstand zum Hauptding, m.3 Ausgangsbild, z0 Zoom nicht in Fahrt umrechnen. 28b = zweites Stueck nach einem Schnitt innerhalb der Nummer."""
import json,os,re,sys
N=dict(D='Dolly In',S='Side Tracking',B='Backward Orbit',V='Vertical Arc',C='Crane Down',T='Tilt',P='POV',F='FPV',W='Selfie',R='Backward Tracking',A='360 Arc',O='Drone')
FILME=dict(
geldautomat='1:D.4 2:C 3:S.6 4:D 5:s.6 6:V.5 7:b.7 8:D 9:S 10:D.6 11:s 12:B 13:S.5 14:De 15:Ve 16:S.5 17:De 18:C.5 19:D.6 20:s 21:D 22:S.6 23:b 24:v.5 25:D 25b:D.5 26:D.5 27:s 28:D 28b:S.6 28c:D 28d:s.6 28e:D 29:S 30:Be',
supermarkt='1:D 2:Pe.5 3:D 4:s 5:P.4,d2 6:Se 7:D 8:s 9:Pe.5 10:s.6 11:D 12:P1,d2 13:S 14:De 15:s.7 16:D 17:Pe.6 18:De 19:S 20:D 21:b 22:D 23:S 24:D 25:s 26:P1,d2 27:D 28:V',
schlaffoto='1:D 2:S.6 3:Pe 4:D 5:P1,d.5 6:S.6 7:D.6 8:s.6 9:D.6 10:V.5 11:Pe,z0 12:S.5 13:D 14:s 15:D.6 16:S 17:D 18:S.6 19:D 20:P1',
friseur='1:D 2:s 3:Ce 4:S 5:D 6:b 7:D 8:S.7 9:b.7 10:De 11:Ve 12:C 13:s 14:D 15:b 16:D 17:S 18:D.6 19:b.7 20:De',
opa='1:D,d1.2 2:s 3:D 4:S.5 5:b.7 6:De 7:S 8:D.6 9:V.7 10:S 11:D 12:C.6,d1.2 13:s 14:Te 15:D 16:S.6 17:D 18:s.6 19:b.6 20:De.5,z0',
zahnarzt='1:D 2:V.6 3:Se 4:b 5:D 6:S.5 7:De.5 8:V 9:D 10:S 11:De 12:C 13:s 14:De 15:S.5 16:D.6 17:b 18:S 19:De',
haltestelle=' '.join(f'{i}:Pe.6,d1' for i in range(1,20)),
schneekugel='1:De 2:S 3:D 4:Ve 5:b.7 6:De 7:s 8:De 9:C 10:De 11:b.6 12:S 13:V 14:D 15:Be 16:S 17:D 18:V.7 19:S.7 20:De0 21:S 22:D 23:Fe',
briefschlitz='1:D 2:S 3:D 4:s 5:Ce 6:b 7:D 8:S.5 9:D 10:s.5 11:D 12:C 13:s 14:De 15:V.5 16:D 17:Ce 18:Ve 19:D 20:V.7 21:S 22:De 23:s 24:D 25:S 26:De',
hoergeraet='1:D 2:s 3:C 4:D 5:S 6:D 7:b 8:D.8 9:s 10:D 11:S 12:D 13:s 14:De 15:C 16:B.7 17:D 18:S 19:D 20:s 21:D 22:C 23:b 24:D 25:S 26:Fe 27:De',
narkose=' '.join(f"{k}:{'Pp'[i%2]}1.4,d.16,z0" for i,k in enumerate(range(1,26))),
umzug='1:D 2:s 3:D 3b:S 4:C 5:S 6:b.7 7:D 8:Se 9:D 10:s 11:Re 12:D 13:S 14:De 15:C 16:D.6 17:S.5 18:D 18b:b.7 19:D 20:C 21:s 21b:D 22:Oe 23:S 24:b.7 25:De 26:S 27:De',
radio='1:D 2:s 3:D 4:C 5:S 6:D 7:b 8:S 9:De.5 10:Se 11:D 12:Se 13:D 14:b 15:D 16:S 17:D 18:s 18b:D 19:C 20:D 21:b 22:D 23:S.6 24:D 25:s 26:b.7 27:D 28:S 29:De0',
tankstelle=' '.join(f"{k}:{'Pp'[i%2]}{ {8:.3,9:.3,20:.3,30:0}.get(k,1)},d.8"+(',z0' if k in (7,9,10,11,28,30) else '') for i,k in enumerate(range(1,31))),
anruf110='1:C.6 2:V.4 3:De 3b:S 3c:D 4:s 4b:D 5:V.4 6:S.5 7:D.6 8:s.5 9:D 9b:s 10:D 10b:b.6 10c:D 10d:S 11:Te 11b:Ve 12:S 12b:D 12c:s 13:D.6 14:Fe 15:D 15b:S 16:D 16b:s 16c:D 16d:S 16e:D 17:s 17b:D.3,d1 18:De 19:S.6 19b:D 20:C.6',
gondel='1:De0 2:De 3:Oe 4:De1 5:Se1 6:De1 6b:be1 7:s.5 8:be1 9:Se.6 10:De1 11:Oe0,z0 12:be.7 13:De0 14:Se1 15:De 16:se1 17:De1 18:Be1 19:De1 20:Se1 20b:De1 20c:be1 21:De0 22:Re 23:De1',
waschanlage='1:D1.5,d1.5 2:S.6 3:De 4:s 5:D 6:S.6 6b:D 7:C 7b:D 8:S.5 9:D 10:s 11:D 11b:S 11c:D 12:s 12b:D 13:S 14:D 14b:s 14c:D 14d:S 15:Ae 16:D 16b:s 17:D 18:S 18b:Te 19:D 19b:s 19c:D 19d:Ve 19e:D 20:S 20b:D 20c:s 21:D',
hallenbad='1:D 2:S 3:D 4:b 4b:S 5:D 5b:s 5c:D 5d:S 6:De 7:S.5 8:D 9:s 9b:D 10:S 10b:D 11:b.6 12:Re 13:s 14:D 15:S 16:D 17:s 17b:D 18:S 18b:D 18c:s 19:D 19b:S 20:D 20b:s 20c:D 20d:S 21:D 22:Te',
keller='1:D 1b:s 2:C 3:De 4:S 5:D 6:b.6 7:D 8:V.6 9:Se 10:D 10b:s 11:D 12:S.5 13:D 14:s 15:D 16:S 17:D 18:s 19:D 20:V 21:S.6 22:D 23:Se 24:D 25:s 25b:D 25c:S 25d:D 26:s 27:D 28:Re 29:De',
ferienwohnung='1:D 2:S 2b:D 3:s.5 3b:D.6 3c:S 4:De 4b:Ve 5:D 5b:s 5c:D 6:Re 6b:S 7:D 7b:V.6 8:C 8b:D 9:s 9b:D.6 10:S 10b:D 10c:s 11:D 11b:S 12:D.6 13:S.5 13b:D 13c:s 14:D 14b:S 14c:D 15:T.6 15b:De 16:s 16b:D 16c:S 17:D 17b:s.5,d1.5 17c:De 17d:S 17e:D 17f:s 17g:D 18:S 19:De 20:s 21:D 22:S.6',
souffleuse='1:D 2:s 3:De 4:S 5:D 6:C 7:D 8:S.5 9:D.6 10:s.5 11:b.7 12:De 13:S 14:Be 15:D 16:s 17:D 18:V.7 19:De 20:S 21:b 22:D 23:s 24:D 25:S.5 26:C 27:D 28:s 29:D 30:v.6 31:D 32:Se 33:D 34:O.8 35:De 36:se 37:D 38:S 39:D 40:s.5 41:D 42:S 43:D.7 44:s.5 45:D 46:C.3 47:D.8,d2 48:b 49:s 50:De 51:S.5 52:D 53:V.6 54:b.1 55:Se 56:D 57:Te 58:B.7 59:D 60:S 61:D 62:s 63:De 64:Se 65:D 66:s 67:D 68:S.5 69:D 70:s.5 71:C 72:De 73:b 74:De 75:S 76:D 77:s 78:De 79:S.7 80:Be 81:De',
dolmetscherin='1:C 2:De 3:S 4:D 5:s 6:Fe 7:D 8:S.6 9:D 10:Be 11:D 12:s 13:D 14:S.6 15:De 16:s 17:D 18:S 19:D 20:s 21:D 22:S 23:C 24:D 25:S.5 26:D 27:s 28:D 29:S 30:D 31:b 32:D 33:s 34:D 35:S 36:D 37:s.7 38:De 39:S.7 40:D 41:C 42:Te 43:D 44:s 45:De 46:S 47:D 48:s 49:D 50:S 51:D 52:s 53:D 54:Be 55:D 56:S 57:D 58:s 59:D 60:S 61:D 62:b 63:S 64:D 65:s.7 66:V 67:D 68:Se 69:D 70:Oe 71:s 72:De 73:S.6 74:D 75:s.6 76:D 77:S 78:b 79:D 80:C.6 81:D 82:S 83:D 84:O 85:S 86:D1.5,d2 87:s 88:D.6 89:S.7 90:De 91:s.5',
)
def lies(t):
    o={}
    for x in t.split():
        k,v=x.split(':'); v,*z=v.split(','); m=re.fullmatch(r'([A-Za-z])(e?)([\d.]*)',v); b,e,g=m.groups(); q={}
        if b.islower(): q['r']=-1
        if e or b in 'PFWRAO': q['e']=1
        if g: q['g']=float(g)
        for y in z: q[y[0]]=float(y[1:])
        o[k]=[N[b.upper()],q]
    return o
if __name__=='__main__':
    d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/fahrten'); os.makedirs(d,exist_ok=True)
    for n,t in FILME.items(): json.dump(lies(t),open(f'{d}/{n}.json','w'),separators=(',',':'))
    print(len(FILME),'Filme')
    if '--buch' in sys.argv:   # Name der Bewegung je Einstellung ins Drehbuch (zwischen die Marken, mehrmals ausfuehrbar)
        W=os.path.join(d,'../..')
        for n,t in FILME.items():
            p=next(x for x in (f'{W}/buecher/k1-{n}.md',f'{W}/../was-waehlst-du/buecher/{n}.md') if os.path.exists(x)); s=open(p).read()
            b='<!--KAMERA-->\n## Kamera je Einstellung (Regel 31, aus `film/fahrten.py`)\n'+' · '.join(f'**{k}** {v[0]}' for k,v in lies(t).items())+'\n<!--/KAMERA-->'
            s=re.sub(r'<!--KAMERA-->.*?<!--/KAMERA-->',lambda m:b,s,flags=re.S) if '<!--KAMERA-->' in s else s.rstrip('\n')+'\n\n'+b+'\n'
            open(p,'w').write(s)
