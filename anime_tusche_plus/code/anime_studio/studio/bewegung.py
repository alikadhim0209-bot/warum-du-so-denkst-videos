"""bewegung.py - Bewegungskern. Handlungen erzeugen je Bild eine Haltung; Füße sind Weltpunkte, damit nichts rutscht.

Haltung: x, y (Hüfte in der Welt), neig (Rumpf), kopf, armv/armh = (Oberarm, Beugung) in Grad (0 = hängt, + = nach vorn),
fussv/fussh = (x, y, Winkel) des Ballens in der Welt, r = Blickrichtung -1..1 (dreht stufenlos).
"""
import math

FPS = 30
SPREIZ = 62                                    # halber Fußabstand im Stand


def weich(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    if isinstance(a, (tuple, list)):
        return tuple(mix(p, q, t) for p, q in zip(a, b))
    return a + (b - a) * t


STAND = dict(neig=2.0, kopf=0.0, armv=(-4.0, 18.0), armh=(6.0, 16.0), tief=0.0)
WACHE = dict(neig=10.0, kopf=-6.0, armv=(48.0, 88.0), armh=(28.0, 104.0), tief=52.0)
FREI = ("neig", "kopf", "armv", "armh", "tief")


def bilder(liste, t):
    """Schlüsselhaltungen [(zeit, {werte})] weich überblenden."""
    if t <= liste[0][0]:
        return dict(liste[0][1])
    for (ta, a), (tb, b) in zip(liste, liste[1:]):
        if t <= tb:
            q = weich((t - ta) / (tb - ta))
            return {k: mix(a[k], b[k], q) for k in a}
    return dict(liste[-1][1])


class Handlung:
    """Grundklasse: steht, atmet. Unterklassen ändern frei(t) und fuesse(t)."""
    dauer = 1.0
    ruhe = STAND

    def __init__(self, z, dauer=None, **p):
        self.z, self.p = dict(z), p
        if dauer:
            self.dauer = dauer
        self.r = z["r"]
        self.vorbereite()

    def vorbereite(self): pass
    def x(self, t): return self.z["x"]
    def hoch(self, t): return 0.0
    def richtung(self, t): return self.r
    def fuesse(self, t): return self.z["fussv"], self.z["fussh"]
    def ereignisse(self): return []

    def frei(self, t):
        a = math.sin(t * 2.1)
        h = dict(self.ruhe)
        h["neig"] += a * 0.8
        h["armv"] = (h["armv"][0] + a * 1.5, h["armv"][1] + a * 2)
        h["armh"] = (h["armh"][0] - a * 1.2, h["armh"][1] + a * 2)
        h["tief"] += 3 + 3 * a
        return h

    def haltung(self, t):
        v, h = self.fuesse(t)
        return {**self.frei(t), "x": self.x(t), "hoch": self.hoch(t), "r": self.richtung(t), "fussv": v, "fussh": h}


class Stehen(Handlung):
    pass


class Wache(Handlung):
    ruhe = WACHE


class Reden(Handlung):
    """Gestik beim Sprechen: Hände heben sich im Takt, Kopf nickt mit."""
    def frei(self, t):
        h = super().frei(t)
        e = weich(t / 0.35) * weich((self.dauer - t) / 0.35)
        s = 0.5 + 0.5 * math.sin(t * 5.1)
        s2 = 0.5 + 0.5 * math.sin(t * 3.7 + 1)
        h["armv"] = mix(h["armv"], (24 + 20 * s, 84 + 22 * s2), e)
        h["armh"] = mix(h["armh"], (10 + 14 * s2, 60 + 20 * s), e * 0.7)
        h["kopf"] += e * 4 * math.sin(t * 6.3)
        h["neig"] += e * 3 * s2
        return h


class Drehen(Handlung):
    dauer = 0.4

    def vorbereite(self):
        self.ziel = self.p.get("richtung", -self.z["r"])

    def richtung(self, t):
        return mix(self.z["r"], self.ziel, weich(t / self.dauer))

    def fuesse(self, t):
        x, r, aus = self.z["x"], self.ziel, []
        for i, (f, s) in enumerate(((self.z["fussv"], 1), (self.z["fussh"], -1))):
            q = weich((t / self.dauer - 0.4 * i) / 0.6)
            aus.append((mix(f[0], x + s * r * SPREIZ, q), 46 * math.sin(math.pi * q), 0.0))
        return tuple(aus)


class Gehen(Handlung):
    """Schrittplaner: Jeder Fuß bekommt feste Landepunkte in der Welt. u = Fortschritt in Schritten."""
    schritt, takt = 430, 0.48
    ab, auf = 0.08, 0.92                        # Schwungphase von Schritt k: k+ab .. k+auf
    hub, wippe, lehne = 62, 16, 5
    arm = (26, 22, 14)                          # Ausschlag, Grundbeugung, Zusatzbeugung
    geraeusch = "schritt"

    def vorbereite(self):
        x0, x1 = self.z["x"], self.p["nach"]
        self.x0, self.x1 = x0, x1
        self.r = 1 if x1 >= x0 else -1
        self.n = max(2, round(abs(x1 - x0) / self.schritt))
        self.dauer = self.n * self.takt + 0.35
        s = abs(x1 - x0) / self.n
        # Landepunkt = Ort der Hüfte in der Mitte der folgenden Standphase
        mitte = (self.auf + 2 + self.ab) / 2
        self.plan = {"fussv": [(-9, self.z["fussv"][0])], "fussh": [(-9, self.z["fussh"][0])]}
        for k in range(self.n + 1):
            f = "fussh" if k % 2 == 0 else "fussv"
            seite = 1 if f == "fussv" else -1
            letzter = k >= self.n - 1
            ziel = x1 + self.r * seite * SPREIZ if letzter else x0 + self.r * min((k + mitte) * s, self.n * s + SPREIZ * seite)
            self.plan[f].append((k, ziel))
        self.ende_u = self.n + self.auf

    def u(self, t):                             # weicher Anlauf und Auslauf, dazwischen gleichmäßig
        q, a = min(1, max(0, t / self.dauer)), min(0.3, 0.5 / self.dauer * 1.0)
        v = 1 / (1 - a)
        if q < a:
            p = v * q * q / (2 * a)
        elif q > 1 - a:
            p = 1 - v * (1 - q) ** 2 / (2 * a)
        else:
            p = v * (q - a / 2)
        return p * self.ende_u

    def x(self, t):
        return mix(self.x0, self.x1, min(1.0, self.u(t) / self.n) if self.u(t) < self.n - 0.5 else self._schluss(self.u(t)))

    def _schluss(self, u):                      # Hüfte läuft über den letzten Schritt aus
        a, e = self.n - 0.5, self.ende_u
        q, m = (u - a) / (e - a), (e - a) / self.n
        s = a / self.n
        return s + (1 - s) * (1 - (1 - min(1, q)) ** 2) if m else 1.0

    def _fuss(self, name, u):
        l = self.plan[name]
        for i in range(len(l) - 1, 0, -1):
            k, ziel = l[i]
            if u >= k + self.ab:
                ab = max(0.0, k + self.ab)      # erster Schritt beginnt am Boden, nicht mitten im Schwung
                q = (u - ab) / (k + self.auf - ab)
                if q >= 1:
                    return (ziel, 0.0, self._abrollen(name, i, u))
                von = l[i - 1][1]
                w = mix(-38, 12, weich(q * 1.2))
                return (mix(von, ziel, 0.45 * weich(q) + 0.55 * q), self.hub * math.sin(math.pi * q) ** 0.9, w * (1 - weich((q - 0.8) / 0.2) * 0.6) if i < len(l) - 1 else w * (1 - weich(q)))
        return (l[0][1], 0.0, self._abrollen(name, 0, u))

    def _abrollen(self, name, i, u):            # Ferse hebt sich, bevor der Fuß abdrückt; Ballen bleibt liegen
        l = self.plan[name]
        if i + 1 < len(l):
            q = (u - (l[i + 1][0] + self.ab - 0.55)) / 0.55
            return -38 * weich(q)
        return 0.0

    def fuesse(self, t):
        return self._fuss("fussv", self.u(t)), self._fuss("fussh", self.u(t))

    def frei(self, t):
        u = self.u(t)
        e = weich(u / 0.8) * weich((self.ende_u - u) / 0.9)
        s = math.sin(math.pi * (u - 0.5))       # gegengleich zu den Beinen
        A, B, C = self.arm
        h = dict(STAND)
        h["neig"] = mix(h["neig"], self.lehne + 1.5 * math.cos(2 * math.pi * u), e)
        h["kopf"] = mix(h["kopf"], -self.lehne * 0.6 + math.cos(2 * math.pi * u + 0.6), e)
        h["armv"] = mix(h["armv"], (A * s, B + C * (1 + s) / 2), e)
        h["armh"] = mix(h["armh"], (-A * s, B + C * (1 - s) / 2), e)
        h["tief"] = e * self.wippe * (1 + math.cos(2 * math.pi * u)) + 3
        return h

    def ereignisse(self):
        aus, t = [], 0.0
        ziele = [k + self.auf for k in range(self.n + 1)]
        while t < self.dauer and ziele:
            if self.u(t) >= ziele[0] - 1e-6:
                aus.append((t, self.geraeusch, self.x(t)))
                ziele.pop(0)
            t += 1 / FPS
        return aus


class Rennen(Gehen):
    schritt, takt = 640, 0.30
    ab, auf = -0.42, 0.98                       # Schwung länger als ein Schritt: echte Flugphase
    hub, wippe, lehne = 150, 20, 17
    arm = (52, 88, 14)
    geraeusch = "rennschritt"


class Springen(Handlung):
    """Ausholen, Abdruck, Flug (Wurfparabel), Landung mit Nachfedern."""
    dauer = 1.25
    T0, T1 = 0.32, 0.86

    def vorbereite(self):
        self.x1 = self.p.get("nach", self.z["x"])
        self.h = self.p.get("hoehe", 330)
        if abs(self.x1 - self.z["x"]) > 1:
            self.r = 1 if self.x1 > self.z["x"] else -1

    def flug(self, t):
        return min(1, max(0, (t - self.T0) / (self.T1 - self.T0)))

    def x(self, t):
        q = self.flug(t)
        vor = 34 * self.r * weich(t / self.T0) if self.x1 != self.z["x"] else 0
        return mix(self.z["x"] + vor, self.x1, q)

    def hoch(self, t):
        q = self.flug(t)
        return self.h * 4 * q * (1 - q)

    def fuesse(self, t):
        q, aus = self.flug(t), []
        for f, s in ((self.z["fussv"], 1), (self.z["fussh"], -1)):
            ziel = self.x1 + s * self.r * SPREIZ
            zug = math.sin(math.pi * q)
            aus.append((mix(f[0], ziel, q), self.hoch(t) + zug * (150 if s > 0 else 95), -42 * math.sin(math.pi * min(1, q * 1.4)) * (1 if q < 0.72 else 0.4) if 0 < q < 1 else -26 * weich((t - 0.2) / 0.12) * (q == 0)))
        return tuple(aus)

    def frei(self, t):
        return bilder([(0, STAND), (0.2, dict(neig=26, kopf=-16, armv=(-40, 20), armh=(-34, 20), tief=150)),
                       (0.46, dict(neig=6, kopf=-10, armv=(104, 30), armh=(84, 34), tief=0)),
                       (0.66, dict(neig=14, kopf=-8, armv=(92, 44), armh=(62, 50), tief=20)),
                       (0.86, dict(neig=12, kopf=-4, armv=(64, 30), armh=(-20, 34), tief=14)),
                       (0.98, dict(neig=30, kopf=-18, armv=(16, 42), armh=(-34, 40), tief=165)), (1.25, STAND)], t)

    def ereignisse(self):
        return [(self.T0, "sprung", self.z["x"]), (self.T1, "landung", self.x1)]


class Schlag(Handlung):
    """Gerader Schlag: ausholen, Schritt hinein, Treffer, zurück in die Deckung."""
    dauer, treffer, art = 0.72, 0.26, "schlag"
    ruhe = WACHE
    KEYS = [(0, WACHE), (0.16, dict(neig=-4, kopf=2, armv=(-46, 118), armh=(52, 84), tief=70)),
            (0.26, dict(neig=24, kopf=-12, armv=(88, 4), armh=(8, 112), tief=62)),
            (0.36, dict(neig=25, kopf=-12, armv=(90, 6), armh=(4, 112), tief=64)), (0.72, WACHE)]
    vor = 96

    def x(self, t):
        return self.z["x"] + self.r * self.vor * weich((t - 0.1) / 0.18)

    def fuesse(self, t):
        a, b = self.z["fussv"], self.z["fussh"]
        q, p = weich((t - 0.08) / 0.18), weich((t - 0.42) / 0.24)
        return ((a[0] + self.r * self.vor * q, 34 * math.sin(math.pi * q), 0.0),
                (b[0] + self.r * self.vor * p, 26 * math.sin(math.pi * p), -30 * weich((t - 0.12) / 0.12) * (1 - weich((t - 0.5) / 0.16))))

    def frei(self, t):
        return bilder(self.KEYS, t)

    def ereignisse(self):
        return [(max(0, self.treffer - 0.1), "luftzug", self.x(self.treffer)), (self.treffer, self.art, self.x(self.treffer) + self.r * 400)]


class Tritt(Schlag):
    dauer, treffer, art, vor = 0.95, 0.40, "tritt", 40
    KEYS = [(0, WACHE), (0.22, dict(neig=-6, kopf=2, armv=(30, 96), armh=(50, 96), tief=46)),
            (0.40, dict(neig=-30, kopf=20, armv=(-34, 50), armh=(58, 80), tief=6)),
            (0.52, dict(neig=-28, kopf=18, armv=(-30, 54), armh=(56, 84), tief=8)), (0.95, WACHE)]

    def fuesse(self, t):
        a, b = self.z["fussv"], self.z["fussh"]
        z = self.z["x"] + self.r * self.vor
        pfad = [(0, dict(p=(b[0], 0.0, 0.0))), (0.22, dict(p=(z + self.r * 170, 420.0, -40.0))), (0.40, dict(p=(z + self.r * 610, 800.0, 62.0))),
                (0.50, dict(p=(z + self.r * 600, 780.0, 60.0))), (0.70, dict(p=(z + self.r * 160, 360.0, -20.0))), (0.95, dict(p=(b[0] + self.r * self.vor, 0.0, 0.0)))]
        return a, bilder(pfad, t)["p"]


class Block(Schlag):
    dauer, treffer, art = 0.6, 0.14, "block"
    KEYS = [(0, WACHE), (0.12, dict(neig=-8, kopf=-4, armv=(78, 112), armh=(66, 118), tief=84)),
            (0.24, dict(neig=-15, kopf=-2, armv=(70, 116), armh=(60, 120), tief=96)), (0.6, WACHE)]
    vor = -46

    def fuesse(self, t):
        a, b = self.z["fussv"], self.z["fussh"]
        q, p = weich((t - 0.14) / 0.16), weich((t - 0.32) / 0.18)
        return (a[0] + self.r * self.vor * p, 14 * math.sin(math.pi * p), 0.0), (b[0] + self.r * self.vor * q, 18 * math.sin(math.pi * q), 0.0)

    def ereignisse(self):
        return []


class Getroffen(Block):
    dauer = 0.9
    KEYS = [(0, WACHE), (0.10, dict(neig=-26, kopf=-24, armv=(38, 30), armh=(64, 34), tief=40)),
            (0.30, dict(neig=-20, kopf=-12, armv=(52, 40), armh=(30, 60), tief=90)), (0.9, WACHE)]
    vor = -170


HANDLUNGEN = dict(stehen=Stehen, wache=Wache, reden=Reden, drehen=Drehen, gehen=Gehen, rennen=Rennen, springen=Springen,
                  schlag=Schlag, tritt=Tritt, block=Block, getroffen=Getroffen)


class Spur:
    """Alle Handlungen einer Figur hintereinander. Übergänge blenden Rumpf und Arme, Füße bleiben am Ort."""
    BLENDE = 0.18

    def __init__(self, figur, x, r=1):
        self.f = figur
        self.start = dict(x=x, r=r, fussv=(x + r * SPREIZ, 0.0, 0.0), fussh=(x - r * SPREIZ, 0.0, 0.0))
        self.teile = []                         # (t0, Handlung)
        self.t = 0.0

    def zustand(self):
        if not self.teile:
            return dict(self.start)
        t0, h = self.teile[-1]
        k = h.haltung(h.dauer)
        return dict(x=k["x"], r=round(k["r"]) or 1, fussv=k["fussv"], fussh=k["fussh"])

    def tu(self, name, dauer=None, **p):
        if name not in HANDLUNGEN:
            raise ValueError(f"Unbekannte Handlung: {name}")
        z = self.zustand()
        if "nach" in p and name != "drehen":
            soll = 1 if p["nach"] >= z["x"] else -1
            if soll != z["r"] and abs(p["nach"] - z["x"]) > 1:
                self.tu("drehen", richtung=soll)
                z = self.zustand()
        h = HANDLUNGEN[name](z, dauer, **p)
        self.teile.append((self.t, h))
        self.t += h.dauer
        return self.t - h.dauer, h

    def warte_bis(self, t, art="stehen"):
        if t > self.t + 1 / FPS:
            self.tu(art, dauer=t - self.t)

    def haltung(self, t):
        if not self.teile:
            return Stehen(self.start).haltung(t)
        i = max((k for k, (t0, _) in enumerate(self.teile) if t0 <= t + 1e-9), default=0)
        t0, h = self.teile[i]
        k = h.haltung(min(t - t0, h.dauer))
        if i and t - t0 < self.BLENDE:
            t1, v = self.teile[i - 1]
            alt, q = v.haltung(v.dauer), weich((t - t0) / self.BLENDE)
            for n in FREI:
                k[n] = mix(alt[n], k[n], q)
        return k

    def ereignisse(self):
        return [(t0 + t, art, x) for t0, h in self.teile for t, art, x in h.ereignisse()]


def gelenke(k, m):
    """Haltung -> Weltpunkte aller Gelenke (Vorwärtskinematik für Rumpf/Arme, Zwei-Knochen-IK für Beine)."""
    r, g = k["r"], math.radians
    p = {}
    knoe = {}
    for n in ("fussv", "fussh"):                # Knöchel aus dem liegenden Ballen und dem Fußwinkel
        fx, fy, w = k[n]
        if w < 0:                               # Ferse hoch: dreht um den Ballen
            a = g(-w)
            bx, by = m["ballen"] * 0.5, 0.0
            dx, dy = -bx, m["knoechel"]
            kx, ky = bx + dx * math.cos(a) + dy * math.sin(a), by - dx * math.sin(a) + dy * math.cos(a)
        else:                                   # Spitze hoch: dreht um die Ferse
            a = g(w)
            bx = -m["ferse"]
            dx, dy = -bx, m["knoechel"]
            kx, ky = bx + dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
        knoe[n] = (fx + r * kx, fy + ky)
    L1, L2 = m["oberschenkel"], m["unterschenkel"]
    hx, hy = k["x"], m["huefte"] - k["tief"] + k["hoch"]
    for n in knoe:                              # Hüfte so tief, dass jeder Fuß erreichbar ist
        dx = abs(knoe[n][0] - hx) + 10
        hy = min(hy, knoe[n][1] + math.sqrt(max(1.0, (0.982 * (L1 + L2)) ** 2 - dx * dx)))
    p["huefte"] = (hx, hy)
    a = g(k["neig"])
    p["brust"] = (hx + r * math.sin(a) * m["rumpf"], hy + math.cos(a) * m["rumpf"])
    b = a * 0.6 + g(k["kopf"]) * 0.4
    p["kopf"] = (p["brust"][0] + r * math.sin(b) * m["hals"], p["brust"][1] + math.cos(b) * m["hals"])
    p["kopfw"] = -r * (a * 0.35 + g(k["kopf"]))
    for n, s in (("v", 1), ("h", -1)):
        o, beug = k["arm" + n]
        q = (p["brust"][0] - math.sin(a) * r * 26 + s * 20 * (1 - abs(r)), p["brust"][1] - 26)
        w1 = g(o) - a * 0.25
        e = (q[0] + r * math.sin(w1) * m["oberarm"], q[1] - math.cos(w1) * m["oberarm"])
        w2 = w1 + g(max(2, beug))
        p["schulter" + n], p["ellbogen" + n] = q, e
        p["hand" + n] = (e[0] + r * math.sin(w2) * m["unterarm"], e[1] - math.cos(w2) * m["unterarm"])
        f = knoe["fuss" + n]
        h0 = (hx + s * r * 10, hy)
        dx, dy = f[0] - h0[0], f[1] - h0[1]
        d = min(L1 + L2 - 0.5, max(abs(L1 - L2) + 5, math.hypot(dx, dy)))
        c = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
        t, vor = math.atan2(dx, -dy), max(-1.0, min(1.0, r / 0.6))     # vor < 1: Knie zeigt beim Drehen zur Kamera (verkürzt)
        p["leiste" + n] = h0
        laengs, quer = math.cos(c) * L1, math.sin(c) * L1 * vor
        p["knie" + n] = (h0[0] + math.sin(t) * laengs + math.cos(t) * quer, h0[1] - math.cos(t) * laengs + math.sin(t) * quer)
        p["knoechel" + n] = f
        p["fuss" + n] = tuple(k["fuss" + n])
    p["r"] = r
    return p
