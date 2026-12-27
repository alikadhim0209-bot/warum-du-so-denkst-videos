"""Platzhalter-Zeitplan fuer die Testbilder von "Rote oder gruene Tuer?" (noch OHNE Stimmen, Zeiten geschaetzt mit 15 Zeichen je Sekunde). Aufruf: python3 film/tueren_plan.py <build-ordner>
Beim Einsprechen ersetzt der echte Plan aus film/ml30.py diese Datei. ZEILEN ist zugleich die Zaehlgrundlage fuer das Drehbuch."""
import json, sys
ZEILEN = [(.15, 'juri', 'J1', 'Bist du immer noch im Keller?'), (1.75, 'ronja', 'R1', 'Nur noch der eine Karton.'), (5.3, 'juri', 'J2', 'Ronja? Wer ist denn da bei dir?'),
 (13.0, 'kolb', 'K1', 'Um zehn schließ ich ab, Frau Adam.'), (15.4, 'ronja', 'R2', 'Da ist jemand drin! Der hat mein Handy!'), (18.6, 'kolb', 'K2', 'Dann lassen wir ihn mal nicht raus.'), (22.0, 'kolb', 'K3', 'Weiß wer, dass Sie hier unten sind?'), (24.8, 'ronja', 'R3', 'Mein Freund. Wieso?'),
 (28.0, 'kolb', 'K4', 'Nur eine lockere Birne. Zwanzig Jahre dreh ich die schon rein.'), (37.0, 'kolb', 'K5', 'Nicht mich! Nimm sie!'), (42.0, 'ronja', 'R4', 'Zu! Und er hat den Schlüssel.'), (49.0, 'ronja', 'R5', 'Es frisst das Licht.'),
 (61.6, 'ronja', 'R6', 'Herr Kolb? Sind Sie das?'), (68.0, 'ronja', 'R7', 'Mein Handy! Das ist Juri!'), (70.2, 'ronja', 'R8', 'Und da kommt Luft durch. Da geht es raus.'), (75.0, 'ronja', 'R9', 'Aber wer steht da?'),
 (77.6, 'ronja', 'R10', 'Hinter Rot ist der Schlüssel. Und der Mann, der mich opfern wollte.'), (83.2, 'ronja', 'R11', 'Hinter Grün ist mein Handy. Und irgendwas bewegt sich da.'), (88.2, 'ronja', 'R12', 'Es ist gleich dunkel! Welche Tür?')]
if __name__ == '__main__':
    z, u = {}, []
    for a, wer, k, t in ZEILEN:
        W = t.split(); q = a; w = []
        for x in W: d = (len(x) + 1)/15; w.append(dict(a=round(q, 3), b=round(q + d*.92, 3), t=x)); q += d
        z[k] = dict(a=a, b=round(q, 3), wer=wer, w=w); g = []
        for i, x in enumerate(w):
            g.append(x)
            if x['t'][-1] in '.!?,' or len(g) == 3 or i == len(w) - 1: u.append(dict(a=g[0]['a'], b=g[-1]['b'] + .08, t=' '.join(y['t'] for y in g), wer=wer)); g = []
    json.dump(dict(fps=30, dauer=98.0, zeilen=z, unter=u), open(sys.argv[1] + '/plan.json', 'w'), ensure_ascii=False)
    n = {}
    for _, wer, _, t in ZEILEN: n[wer] = n.get(wer, 0) + len(t)
    print(n, 'zusammen', sum(n.values()))
