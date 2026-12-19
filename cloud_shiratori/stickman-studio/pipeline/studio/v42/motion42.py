"""Bewegung Version 4.2. Braucht bpy.

Baut auf motion41 auf (Kontrapost, weiche Knie, Reaktionen, Glaettung) und ersetzt das RENNEN. Gemessen in 4.1:
- 5 Schritte pro Sekunde (alle 6 Bilder ein Fusswechsel) - fuer die kurzen Beine wirkt das hektisch.
- Beim Abbremsen setzten die letzten beiden Fuesse nur 2 Bilder nacheinander auf (sichtbares Zappeln).
- Der Fuss startete und landete mit 70 % seiner mittleren Geschwindigkeit (Ruck beim Abheben und Aufsetzen).
- Am Anfang hoben beide Fuesse fast gleichzeitig ab (kleiner Hopser im Stand).

In 4.2:
- Takt 8 Bilder je Schritt (3,75 Schritte pro Sekunde), Tempo 0,072 m pro Bild (2,2 m/s), Schrittlaenge 0,58 m.
  (In 4.1 lag die echte Reisegeschwindigkeit 9 % ueber dem eingestellten Tempo - Rechenfehler in der Dauer, hier behoben.)
- Fussweg weich: Geschwindigkeit 0 beim Abheben und beim Aufsetzen (Kosinus-Weg), Fusshoehe sanft ansteigend.
- Anlauf: erster Schritt kurz und ohne Flugphase, Bodenkontakt in den ersten Schritten laenger.
- Abbremsen: Koerper bremst ueber den letzten Schritten ab, der Bremsfuss setzt im normalen Takt am Ziel auf, der
  hintere Fuss schliesst 6 Bilder spaeter ruhig auf (kein 2-Bilder-Wechsel mehr); Oberkoerper lehnt sich beim Bremsen
  zurueck und schwingt danach nach vorn.
- Kleine Unterschiede von Schritt zu Schritt (Hubhoehe, Armschwung, Kopf), damit sich nichts sichtbar wiederholt.
Neu ausserdem: springen() (kleiner Freudensprung mit beiden Fuessen) und abklopfen() (Taschen abklopfen).
Gehen (gehen), Umdrehen und Einzelschritte bleiben wie in 4.1.
"""
import math

from ..v3.motion3 import Kurve, _glatt, links, wrap
from ..v41 import motion41 as m41

LAUF_TAKT, LAUF_TEMPO, LAUF_STAND = 8, 0.072, 0.5


def _sanft(u):
    return 0.5 - 0.5 * math.cos(math.pi * max(0.0, min(1.0, u)))


class Darsteller42(m41.Darsteller41):
    def __init__(self, fig, seed=1, lebendig=1.0, knie=0.012):
        super().__init__(fig, seed, lebendig, knie)
        self.spruenge = []

    # ------------------------------------------------------------------ Rennen
    def laufen(self, f0, ziel, ende_richtung=None, tempo=LAUF_TEMPO, takt=LAUF_TAKT, stand=LAUF_STAND, r=0.16):
        """Rennt ab Bild f0 zum Punkt ziel. Gibt das Bild zurueck, an dem beide Fuesse stehen.

        Koerperbahn: Kurve 'gehen' (Anteil r beschleunigen, r bremsen). Die Dauer wird so gewaehlt, dass alle Schritte
        im festen Takt liegen: Anlaufschritt, gleichmaessige Schritte, Bremsschritt im Takt, Schliessschritt."""
        x0, y0 = self.pos_bei(f0)
        h0 = self.dreh.bei(f0)[0]
        dx, dy = ziel[0] - x0, ziel[1] - y0
        L = math.hypot(dx, dy)
        d = (dx / L, dy / L)
        hw = h0 + wrap(math.degrees(math.atan2(dx, -dy)) - h0)
        he = hw if ende_richtung is None else hw + wrap(ende_richtung - hw)
        S = max(3, round(stand * takt))
        fs = f0 + 4
        erst = round(0.75 * takt)                                  # erster Kontakt nach dem Losgehen
        ideal = L / tempo / (1 - r)                                # Reisegeschwindigkeit der Kurve 'gehen' = tempo
        n = max(2, round((ideal - erst - 4) / takt - 1))           # Zahl der gleichmaessigen Kontakte - 1
        dauer = erst + (n + 1) * takt + 4
        fe_koerper = fs + 1 + dauer
        self.pos.setze(fs, (x0, y0), 1, "linear")
        self.pos.setze(fs + 1, (ziel[0], ziel[1]), dauer, "gehen")
        if abs(hw - h0) > 1:
            self.dreh.setze(fs - 3, (hw,), takt + 2, "weich")
        kontakte = [fs + erst + k * takt for k in range(n + 1)]
        c_brems = kontakte[-1] + takt
        c_schluss = c_brems + 6
        if abs(he - hw) > 1:
            self.dreh.setze(c_brems - 4, (he,), 12, "weich")
        reihe = ("R", "L") if self.rnd.random() < 0.5 else ("L", "R")
        hub = 0.21 * self.beinlaenge
        lift = {reihe[0]: fs - 1, reihe[1]: None}
        zuege = []
        for k, c in enumerate(kontakte):
            side = reihe[k % 2]
            sk = S + (2 if k == 0 else 0)                          # erster Schritt (Koerper noch langsam): laenger am Boden
            mitte = c + sk / 2.0 - 0.5                                # Fuss landet knapp vor dem Koerper (Bein nie ganz gestreckt)
            bx, by = self.pos.bei(mitte)
            lx, ly = links(math.radians(hw))
            sg = 1 if side == "L" else -1
            plant = (bx + lx * sg * self.hx * 0.8, by + ly * sg * self.hx * 0.8, hw)
            if lift[side] is None:                                   # zweiter Fuss hebt erst nach dem ersten Kontakt ab
                lift[side] = kontakte[0] + 1
            faktor = 0.55 if k == 0 else 0.8 if k == 1 else 1.0 + self.rnd.uniform(-0.08, 0.08)
            zuege.append((side, dict(f0=lift[side], f1=c, von=self.stand[side], nach=plant, hub=hub * faktor, lauf=True)))
            self.stand[side] = plant
            lift[side] = c + sk
        # Bremsschritt: im normalen Takt, Fuss setzt am Ziel auf (Koerper bremst ueber ihm ab)
        side_b = reihe[(n + 1) % 2]
        hb = hw + (he - hw) * 0.5
        lx, ly = links(math.radians(hb))
        sg = 1 if side_b == "L" else -1
        plant_b = (ziel[0] + lx * sg * self.hx, ziel[1] + ly * sg * self.hx, hb)
        zuege.append((side_b, dict(f0=lift[side_b], f1=c_brems, von=self.stand[side_b], nach=plant_b, hub=hub * 0.75, lauf=True)))
        self.stand[side_b] = plant_b
        # Schliessschritt: der hintere Fuss kommt ruhig neben den Bremsfuss
        side_s = reihe[n % 2]
        lx, ly = links(math.radians(he))
        sg = 1 if side_s == "L" else -1
        plant_s = (ziel[0] + lx * sg * self.hx, ziel[1] + ly * sg * self.hx, he)
        zuege.append((side_s, dict(f0=lift[side_s], f1=c_schluss, von=self.stand[side_s], nach=plant_s, hub=hub * 0.45, lauf=True)))
        self.stand[side_s] = plant_s
        for side, z in zuege:
            self.zuege[side].append(z)
        fe = c_schluss + 1
        self.lauf_phasen.append(dict(fs=fs, fe=fe, d=d, takt=takt, S=S, kontakte=kontakte + [c_brems], schritt=tempo * takt,
                                     brems=c_brems, stop=fe_koerper, v42=True))
        self.handformen += [(fs - 2, "L", "faust"), (fs - 2, "R", "faust"), (fe + 6, "L", "rund"), (fe + 6, "R", "rund")]
        return fe

    def fuss_bei(self, side, f):
        """Wie in 4.1; fuer Laufschritte (Kennzeichen 'lauf') weicher Weg: Abheben und Aufsetzen mit Geschwindigkeit 0,
        Hoehe sanft ansteigend mit dem hoechsten Punkt kurz vor der Mitte."""
        cur = self.start_stand[side]
        for z in sorted(self.zuege[side], key=lambda q: q["f0"]):
            if f < z["f0"]:
                break
            if f < z["f1"]:
                if not z.get("lauf"):
                    return super().fuss_bei(side, f)
                u = (f - z["f0"]) / (z["f1"] - z["f0"])
                e = _sanft(u)
                a, b = z["von"], z["nach"]
                hoch = z["hub"] * math.sin(math.pi * u) ** 1.3 * (1.0 + 0.3 * (0.5 - u))
                return (a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + wrap(b[2] - a[2]) * e,
                        hoch, 13.0 * math.sin(2 * math.pi * u))
            cur = z["nach"]
        return cur[0], cur[1], cur[2], 0.0, 0.0

    def _gehschicht(self, f):
        h, r, k, hand = super()._gehschicht(f)
        for ph in self.lauf_phasen:
            if not ph.get("v42") or f < ph["fs"] - 6 or f > ph["fe"] + 22:
                continue
            # Bremsen: Oberkoerper lehnt sich zurueck, solange der Koerper abbremst (vor dem Nachschwingen)
            a, b = ph["brems"] - 10, ph["stop"] + 2
            if a <= f <= b:
                t = (f - a) / (b - a)
                r[0] += -9.0 * math.sin(math.pi * t) ** 2
                h[1] += -0.010 * math.sin(math.pi * t) ** 2
            # kleine Unterschiede von Schritt zu Schritt: Armschwung und Kopf leicht veraenderlich
            w = _glatt(max(0.0, min(1.0, (f - ph["fs"]) / 12.0, (ph["fe"] - f) / 12.0)))
            h[1] += -0.013 * w                                    # beim Rennen etwas tiefer in den Knien (federnder, kein durchgestrecktes Bein)
            var = math.sin(2 * math.pi * f / 37.0 + self.seed) * 0.5 + math.sin(2 * math.pi * f / 23.0 + 2 * self.seed) * 0.5
            for side in "LR":
                hand[side][2] *= 1.0 + 0.10 * var * w
            k[1] += 2.5 * var * w
        return h, r, k, hand

    # ------------------------------------------------------------------ Springen, Taschen abklopfen
    def springen(self, f, hoehe=0.07, dauer=10):
        """Kleiner Freudensprung mit beiden Fuessen: in die Knie, hoch, landen und abfedern."""
        for side in "LR":
            a = self.stand[side]
            self.zuege[side].append(dict(f0=f, f1=f + dauer, von=a, nach=a, hub=hoehe))
        self.stoss(f - 6, "huefte", (0.0, -0.028, 0.0), 6, "beule")
        self.stoss(f, "huefte", (0.0, hoehe * 0.92, 0.0), dauer, "beule")
        self.stoss(f + dauer, "huefte", (0.0, -0.030, 0.0), 8, "beule")
        self.stoss(f - 2, "rumpf", (-5.0, 0.0, 0.0), dauer + 6, "nicken")
        self.spruenge.append((f, dauer))
        return f + dauer

    def abklopfen(self, f, side, punkte, takt=8, dauer=6):
        """Taschen abklopfen: Hand nacheinander zu den Punkten (im Raum der Figur), an jedem Punkt zweimal klopfen."""
        for i, p in enumerate(punkte):
            fi = f + i * (takt + 2 * dauer)
            self.hand[side].setze(fi, self.hand_lokal(side, p), takt, "weich")
            for j in range(2):
                self.stoss(fi + takt + j * dauer, f"hand.{side}", (0.0, -0.022, 0.012), dauer, "beule")
        return f + len(punkte) * (takt + 2 * dauer)


glaetten = m41.glaetten
blinzeln42 = m41.blinzeln41
blicke_backen = m41.blicke_backen
gesicht_backen = m41.gesicht_backen
brauen_weich = m41.brauen_weich
Kurve = Kurve
