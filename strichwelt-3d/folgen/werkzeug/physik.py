#!/usr/bin/env python3
"""Kleine Physik-Hilfe für Animationen. Alles in Metern und Sekunden, nur Standardbibliothek.

  python3 physik.py fall 1.0 30          Höhe je Bild beim Fallen aus 1 m, 30 Bilder/s
  python3 physik.py sprung 0.4 30        Sprung 40 cm hoch: Höhe je Bild
  python3 physik.py ball 1.5 0.57 30     Ball aus 1,5 m, springt auf 57 % der Höhe zurück
  python3 physik.py riese 12             Zeitfaktor für eine 12 m große Figur (Mensch 1,75 m)
  python3 physik.py pruefen h.txt 30     Höhen (eine Zahl je Bild, nur die Bilder in der Luft): stimmt die Schwerkraft?
"""
import sys, math
G = 9.81

def fall(h, fps):
    t = math.sqrt(2*h/G); return t, [max(0.0, h-G*(i/fps)**2/2) for i in range(math.ceil(t*fps)+1)]

def sprung(h, fps):
    v = math.sqrt(2*G*h); t = 2*v/G
    return t, [max(0.0, v*i/fps-G*(i/fps)**2/2) for i in range(math.ceil(t*fps)+1)]

def ball(h, anteil, fps, dauer=6.0):
    stuecke = []; t0 = math.sqrt(2*h/G); stuecke.append((0.0, t0, h, 0.0)); t = t0
    while h*anteil > 0.005 and t < dauer:
        h *= anteil; v = math.sqrt(2*G*h); stuecke.append((t, t+2*v/G, 0.0, v)); t += 2*v/G
    werte = []
    for i in range(math.ceil(t*fps)+1):
        z = i/fps; y = 0.0
        for a, b, s, v in stuecke:
            if a <= z < b: y = max(0.0, s+v*(z-a)-G*(z-a)**2/2); break
        werte.append(y)
    return t, werte

def pruefen(hoehen, fps):
    """Kleinste Quadrate: h = a + b t + c t², Beschleunigung = -2c."""
    n = len(hoehen)
    if n < 4: raise SystemExit("Mindestens 4 Bilder nötig.")
    ts = [i/fps for i in range(n)]; m = sum(ts)/n; ts = [x-m for x in ts]
    S = lambda p: sum(x**p for x in ts)
    T = lambda p: sum(y*x**p for x, y in zip(ts, hoehen))
    c = (n*T(2)-S(2)*T(0))/(n*S(4)-S(2)**2)
    return -2*c

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("fall", "sprung", "ball", "riese", "pruefen"): raise SystemExit(__doc__)
    if a[0] == "riese":
        k = math.sqrt(float(a[1])/1.75); print(f"Bewegungen dauern {k:.2f}-mal so lang wie beim Menschen, der Gang ist in m/s {k:.2f}-mal so schnell."); sys.exit()
    if a[0] == "pruefen":
        g = pruefen([float(x) for x in open(a[1]).read().split()], float(a[2]))
        print(f"Beschleunigung nach unten: {g:.1f} m/s² (echt: 9,8). " + ("Passt." if 8 <= g <= 12 else "Zu langsam, wirkt schwebend." if g < 8 else "Zu schnell, wirkt gerissen.")); sys.exit()
    t, w = {"fall": lambda: fall(float(a[1]), float(a[2])), "sprung": lambda: sprung(float(a[1]), float(a[2])), "ball": lambda: ball(float(a[1]), float(a[2]), float(a[3]))}[a[0]]()
    print(f"Dauer {t:.2f} s"); print(" ".join(f"{x:.3f}" for x in w))
