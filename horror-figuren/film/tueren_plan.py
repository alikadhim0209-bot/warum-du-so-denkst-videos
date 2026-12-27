"""Platzhalter-Zeitplan fuer die Testbilder von "Rote oder gruene Tuer?" (noch OHNE Stimmen, Zeiten geschaetzt mit 14 Zeichen je Sekunde). Aufruf: python3 film/tueren_plan.py <build-ordner>
Beim Einsprechen ersetzt der echte Plan aus film/ml30.py diese Datei. ZEILEN ist zugleich die Zaehlgrundlage fuer das Drehbuch."""
import json, sys
# Welche Abschnitte der Szenen im Film bleiben (Szenenzeit von, bis). Geschnitten wird nur an den Raendern einer Einstellung.
STUECKE = [(0, 8.3), (8.7, 13.9), (15.55, 17.6), (18.75, 21.6), (22.0, 24.95), (26.2, 27.3), (27.6, 29.9), (31.7, 33.9), (34.4, 45.5), (46.4, 50.9), (51.0, 59.7), (60.2, 63.7), (64.7, 66.8), (67.4, 69.2), (70.15, 73.1), (74.6, 76.6), (77.2, 98.0)]
DAUER = round(sum(b - a for a, b in STUECKE), 3)
def neu(t):
    n = 0
    for a, b in STUECKE:
        if t < b: return round(n + max(0, t - a), 3)
        n += b - a
    return DAUER
# Beginn jeder Zeile in Szenenzeit, die Woerter laufen dann in Filmzeit weiter
ZEILEN = [(neu(a), *z) for a, *z in [(.15, 'ronja', 'R1', 'Juri, hier gehen die Lampen aus.'), (5.3, 'juri', 'J2', 'Ronja? Wer ist denn da bei dir?'),
 (13.2, 'ronja', 'R2', 'Herr Kolb! Da ist jemand drin!'), (18.85, 'kolb', 'K2', 'Dann lassen wir ihn mal nicht raus.'), (22.3, 'kolb', 'K3', 'Weiß wer, dass Sie hier unten sind?'), (27.9, 'kolb', 'K4', 'Im Licht tut es nichts.'),
 (37.0, 'kolb', 'K5', 'Nicht mich! Nimm sie!'), (42.0, 'ronja', 'R4', 'Zu! Und er hat den Schlüssel.'), (49.0, 'ronja', 'R5', 'Es frisst das Licht.'), (61.3, 'ronja', 'R6', 'Herr Kolb? Sind Sie das?'), (68.9, 'ronja', 'R8', 'Da kommt Luft durch! Da geht es raus.'),
 (77.6, 'ronja', 'R10', 'Hinter Rot ist der Schlüssel. Und der Mann, der mich opfern wollte.'), (83.2, 'ronja', 'R11', 'Hinter Grün ist mein Handy. Und irgendwas bewegt sich da.'), (88.2, 'ronja', 'R12', 'Es ist gleich dunkel! Welche Tür?')]]
if __name__ == '__main__':
    z, u = {}, []
    for a, wer, k, t in ZEILEN:
        W = t.split(); q = a; w = []
        for x in W: d = (len(x) + 1)/14; w.append(dict(a=round(q, 3), b=round(q + d*.92, 3), t=x)); q += d
        z[k] = dict(a=a, b=round(q, 3), wer=wer, w=w); g = []
        for i, x in enumerate(w):
            g.append(x)
            if x['t'][-1] in '.!?,' or len(g) == 3 or i == len(w) - 1: u.append(dict(a=g[0]['a'], b=g[-1]['b'] + .08, t=' '.join(y['t'] for y in g), wer=wer)); g = []
    json.dump(dict(fps=30, dauer=DAUER, stuecke=STUECKE, zeilen=z, unter=u), open(sys.argv[1] + '/plan.json', 'w'), ensure_ascii=False)
    n = {}
    for _, wer, _, t in ZEILEN: n[wer] = n.get(wer, 0) + len(t)
    print(n, 'zusammen', sum(n.values()), 'Dauer', DAUER)
    k = sorted(z.items(), key=lambda q: q[1]['a'])
    for (x, a), (y, b) in zip(k, k[1:]): print(f"{x} {a['a']:.2f}-{a['b']:.2f}  Luft bis {y}: {b['a'] - a['b']:.2f}")
