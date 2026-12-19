"""Bewegung Version 4.4. Braucht bpy (ueber motion43).

Baut auf motion43 auf (Stile, Sitzen, Gesten, Reaktionen je Figur). Neu:
- Wege statt Strecken: gehen44 und rennen44 folgen einer geplanten Linie mit mehreren Punkten (aus der Wegeplanung
  aufstellung44). Fuesse, Koerper und Blickrichtung folgen der Linie; in Kurven legt sich ein rennender Koerper leicht
  in die Kurve. Ist die erste Richtung mehr als 100 Grad von der Blickrichtung entfernt, dreht sich die Figur erst auf
  der Stelle (Erkenntnis aus 4.3: Gehen waehrend einer grossen Drehung erzeugt Bildspruenge).
- Eigenes Rennen je Figur (stil44.RENNEN): Takt, Tempo, Bodenkontakt, Fusshoehe, Vorlage, Armschwung und -hoehe,
  Auf und Ab, Anlauf und Bremsweg. Jeder Schritt weicht in Dauer und Hoehe etwas ab (kein mechanischer Zyklus); die
  Vorlage folgt der echten Geschwindigkeit (Beschleunigen = mehr Vorlage, Bremsen = Zuruecklehnen).
- Greifen in Stufen (greifen44): Hand oeffnet sich, wird vor dem Ziel langsamer und halb geschlossen, schliesst beim
  Kontakt und drueckt kurz nach; der Oberkoerper beugt sich von selbst vor, wenn der Arm sonst nicht reicht.
  ablegen44 und uebergabe44 genauso.
- Fingerbewegungen: Formwechsel im Abstand weniger Bilder (zaehlen, nesteln, tippen) mit den neuen Handformen
  'greifen_halb', 'spreizen', 'zwei' (hand44).
- Gewichtsverlagerung bei Gesten: das Becken geht zum Standbein (Gegenseite der Hand), Schulter und Kopf gleichen aus.
- Koerpersprache beim Zuhoeren je Figur (haltung44) und neue Reaktionen (freuen44, ueberrascht44, jubeln44).
Alle Zufallswerte eines Weges haengen nur von Figur und Wegnummer ab: dieselbe Anfrage ergibt dieselbe Dauer
(die Planung kann vorab rechnen, wann eine Figur ankommt).
"""
import math
import random

from ..v3 import motion3 as m3
from ..v3.motion3 import Kurve, _glatt, links, wrap
from ..v43 import hand43
from ..v43 import motion43 as m43
from . import hand44, stil44


def facing(h):
    a = math.radians(h)
    return math.sin(a), -math.cos(a)


def richtung_von(dx, dy):
    return math.degrees(math.atan2(dx, -dy))


class Pfad:
    """Linie aus Punkten mit Bogenlaenge (keine Glaettung - die macht die Wegeplanung, die auch den Abstand prueft)."""

    def __init__(self, punkte):
        pts = []
        for p in punkte:
            p = (float(p[0]), float(p[1]))
            if not pts or math.hypot(p[0] - pts[-1][0], p[1] - pts[-1][1]) > 1e-4:
                pts.append(p)
        if len(pts) == 1:
            pts.append((pts[0][0] + 1e-4, pts[0][1]))
        self.p = pts
        self.cum = [0.0]
        for a, b in zip(pts, pts[1:]):
            self.cum.append(self.cum[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        self.L = self.cum[-1]

    def bei(self, s):
        s = max(0.0, min(self.L, s))
        for i in range(len(self.p) - 1):
            if s <= self.cum[i + 1] or i == len(self.p) - 2:
                seg = max(1e-9, self.cum[i + 1] - self.cum[i])
                u = (s - self.cum[i]) / seg
                a, b = self.p[i], self.p[i + 1]
                return a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
        return self.p[-1]

    def richtung(self, s, fenster=0.22):
        a, b = self.bei(s - fenster), self.bei(s + fenster)
        if math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-5:
            a, b = self.p[-2], self.p[-1]
        return richtung_von(b[0] - a[0], b[1] - a[1])


def _stetig(vorher, neu):
    return vorher + wrap(neu - vorher)


class Darsteller44(m43.Darsteller43):
    def __init__(self, fig, seed=1, stil=None, lebendig=None):
        st = stil or stil44.stil(fig["spec"]["id"])
        super().__init__(fig, seed, st, lebendig)
        self.wege = []                 # geplante Wege (fuer Pruefung und Bericht)
        self._weg_nr = 0
        self.haltungen = []            # (von, bis, art)

    # ------------------------------------------------------------------ Grundlagen
    def handform(self, frame, side, form):
        if form not in hand44.HANDFORMEN44:
            raise ValueError(f"unbekannte Handform {form}")
        self.handformen.append((frame, side, form))

    def backen(self, f0, f1):
        alt = hand43.handform
        hand43.handform = hand44.handform          # die 4.3-Backfunktion setzt die Handformen ueber hand43
        try:
            super().backen(f0, f1)
        finally:
            hand43.handform = alt

    def _zufall(self):
        return random.Random(self.seed * 7919 + self._weg_nr * 104729)

    def _fuss_rel(self, side, f, ph):
        if not ph.get("pfad"):
            return super()._fuss_rel(side, f, ph)
        fx, fy = self.fuss_bei(side, f)[:2]
        x, y = self.pos_bei(f)
        d = facing(self.dreh.bei(f)[0])
        return max(-1.0, min(1.0, ((fx - x) * d[0] + (fy - y) * d[1]) / max(0.05, ph.get("s", ph.get("schritt", 0.4)))))

    # ------------------------------------------------------------------ Gehen auf einem Weg
    def gehen44(self, f0, punkte, ende_richtung=None, gang=None, drehen_ab=100.0, nur_dauer=False):
        """Geht ab Bild f0 ueber die Punkte (Weltkoordinaten x, y). Gibt das Bild zurueck, an dem beide Fuesse stehen
        (mit nur_dauer=True wird nichts gesetzt, nur das Endbild berechnet)."""
        g = dict(self.stil["geh"], **(gang or {}))
        rnd = self._zufall()
        x0, y0 = self.pos.bei(f0)
        P = Pfad([(x0, y0)] + [tuple(p[:2]) for p in punkte])
        L = P.L
        if L < 0.06:
            return f0
        h0 = self.dreh.bei(f0)[0]
        hw0 = _stetig(h0, P.richtung(0.0))
        if abs(hw0 - h0) > drehen_ab:
            f0 = (f0 + 5 + self.T(12)) if nur_dauer else self.umdrehen43(f0, hw0, 12)
            f0 += 1
            h0 = hw0
        takt, st = g["takt"], g["streuung"]
        schritt = g["schritt"] * self.beinlaenge
        hub = g["hub"] * self.beinlaenge
        n = max(2, round(L / schritt) + 1)
        s = L / (n - 1)
        he_roh = P.richtung(L - 0.01, 0.15)
        h_letzt = _stetig(h0, he_roh)
        he = h_letzt if ende_richtung is None else h_letzt + wrap(ende_richtung - h_letzt)
        fs = f0 + 5
        t = fs
        reihe = ("R", "L") if rnd.random() < 0.5 else ("L", "R")
        vorher, h_vor = 0.0, hw0
        zuege, drehs = [], []
        for k in range(n):
            side = reihe[k % 2]
            basis = takt if 0 < k < n - 1 else max(5, round(takt * 0.85))
            dur = max(4, basis + (rnd.choice((-1, 0, 0, 0, 1)) if 0 < k < n - 2 and st > 0.03 else 0))
            if k < n - 2:
                entlang = min(L, max(vorher + 0.3 * s, s * (k + 1) * (1.0 + rnd.uniform(-st, st) * 0.5)))
                hk = h_vor + max(-12.0, min(12.0, wrap(P.richtung(entlang) - h_vor)))
                hb = h_vor + max(-12.0, min(12.0, wrap(P.richtung(max(0.0, entlang - 0.5 * s)) - h_vor)))
                drehs.append((t - 1, hb, dur + 2))
            else:
                entlang = L
                hk = he
            h_vor = hk
            vorher = entlang
            c = P.bei(entlang)
            lx, ly = links(math.radians(hk))
            sg = 1 if side == "L" else -1
            spur = self.hx * g["spur"]
            ziel_fuss = (c[0] + lx * sg * spur, c[1] + ly * sg * spur, hk)
            hh = hub * (0.65 if k in (0, n - 1) else 1.0) * (1.0 + rnd.uniform(-st, st) * 1.5)
            zuege.append((side, dict(f0=t, f1=t + dur, nach=ziel_fuss, hub=hh)))
            t += dur
        fe = t
        if nur_dauer:
            return fe
        self._weg_nr += 1
        for side, z in zuege:
            z["von"] = self.stand[side]
            self.zuege[side].append(z)
            self.stand[side] = z["nach"]
        ende = P.bei(L)
        self.pos.setze(fs, (x0, y0), 1, "linear")
        self.pos.setze(fs + 1, ende, fe - fs + 1, "gehen")
        if abs(hw0 - self.dreh.bei(fs - 1)[0]) > 1:
            self.dreh.setze(fs - 1, (hw0,), takt + 2, "weich")
        for fr, hb, d in drehs[1:]:
            self.dreh.setze(fr, (hb,), d, "weich")
        self.dreh.setze(fe - 2 * takt, (he,), 2 * takt + 2, "weich")
        dx, dy = ende[0] - x0, ende[1] - y0
        ln = max(1e-6, math.hypot(dx, dy))
        self.gehen_phasen.append(dict(fs=fs, fe=fe, s=s, d=(dx / ln, dy / ln), takt=takt, v43=True, gang=g, pfad=True))
        self.wege.append({"art": "gehen", "punkte": [tuple(round(v, 3) for v in p) for p in P.p], "fs": fs, "fe": fe,
                          "laenge": round(L, 2)})
        self.ereignisse.append((fs, "gehen"))
        return fe

    # ------------------------------------------------------------------ Rennen im eigenen Stil
    def rennen44(self, f0, punkte, ende_richtung=None, tempo=None, faeuste=("L", "R"), drehen_ab=100.0, nur_dauer=False):
        """Rennt ab Bild f0 ueber die Punkte. Gibt das Bild zurueck, an dem beide Fuesse stehen."""
        r = self.stil["renn"]
        tempo = tempo or r["tempo"]
        rnd = self._zufall()
        x0, y0 = self.pos_bei(f0)
        P = Pfad([(x0, y0)] + [tuple(p[:2]) for p in punkte])
        L = P.L
        if L < 0.3:
            return self.gehen44(f0, punkte, ende_richtung, nur_dauer=nur_dauer)
        h0 = self.dreh.bei(f0)[0]
        hw0 = _stetig(h0, P.richtung(0.0))
        if abs(hw0 - h0) > drehen_ab:
            f0 = (f0 + 5 + self.T(10)) if nur_dauer else self.umdrehen43(f0, hw0, 10)
            f0 += 1
            h0 = hw0
        takt, anl = r["takt"], r["anlauf"]
        fs = f0 + 4
        T = max(3 * takt, round(L / tempo / (1.0 - anl)))
        fe_k = fs + 1 + T
        erst = round(0.75 * takt)
        n = max(2, round((T - erst - 4) / takt - 1))
        if nur_dauer:
            return fe_k - 5 + 6 + 1
        self._weg_nr += 1

        def s_bei(f):
            return L * m3._gehen(max(0.0, min(1.0, (f - fs - 1) / T)), anl)

        hb_cache = {}

        def hb(f):
            f = int(round(f))
            if f not in hb_cache:
                vor = hb_cache.get(f - 1, hb_cache.get(f + 1, hw0))
                hb_cache[f] = _stetig(vor, P.richtung(s_bei(f)))
            return hb_cache[f]

        for f in range(fs - 1, fe_k + 2):
            hb(f)
        # Koerperbahn Bild fuer Bild (genau auf dem Weg)
        for f in range(fs, fe_k + 1):
            self.pos.setze(f - 1, P.bei(s_bei(f)), 1, "linear")
        # Blickrichtung folgt dem Weg
        if abs(hw0 - self.dreh.bei(fs - 3)[0]) > 1:
            self.dreh.setze(fs - 3, (hw0,), takt + 2, "weich")
        h_letzt = hb(fe_k)
        he = h_letzt if ende_richtung is None else h_letzt + wrap(ende_richtung - h_letzt)
        for f in range(fs + takt, fe_k - 5 - 6, 3):          # nur bis vor den Bremsschritt (sonst ueberschreiben diese
            self.dreh.setze(f, (hb(f + 3),), 3, "linear")    # Schluessel die Endrichtung - gesehen in 4.4: Max im Profil)
        # Kontakte: Dauer je Schritt veraenderlich, Summe passt genau auf den Bremsschritt
        dauern = [takt + (rnd.choice((-1, 0, 0, 1)) if r["streuung"] > 0.05 else rnd.choice((0, 0, 0, 1)) if r["streuung"] > 0.02 else 0)
                  for _ in range(n + 1)]
        c0 = fs + erst
        skala = (fe_k - 5 - c0) / float(sum(dauern))
        kontakte, acc = [c0], 0.0
        for k in range(n):
            acc += dauern[k]
            kontakte.append(c0 + round(acc * skala))
        c_brems = fe_k - 5
        c_schluss = c_brems + 6
        if abs(he - h_letzt) > 1:
            self.dreh.setze(c_brems - 4, (he,), 12, "weich")
        reihe = ("R", "L") if rnd.random() < 0.5 else ("L", "R")
        hub = r["hub"] * self.beinlaenge
        spur = self.hx * 0.8 * max(0.55, min(1.0, self.stil["geh"]["spur"]))
        lift = {reihe[0]: fs - 1, reihe[1]: None}
        zuege = []
        for k, c in enumerate(kontakte):
            side = reihe[k % 2]
            S = max(3, round(r["stand"] * dauern[k])) + (2 if k == 0 else 0)
            mitte = c + S / 2.0 - 0.5
            bx, by = P.bei(s_bei(mitte))
            hm = hb(mitte)
            lx, ly = links(math.radians(hm))
            sg = 1 if side == "L" else -1
            plant = (bx + lx * sg * spur, by + ly * sg * spur, hm)
            if lift[side] is None:
                lift[side] = kontakte[0] + 1
            faktor = 0.55 if k == 0 else 0.8 if k == 1 else 1.0 + rnd.uniform(-1.0, 1.0) * max(0.04, r["streuung"])
            zuege.append((side, dict(f0=lift[side], f1=c, von=self.stand[side], nach=plant, hub=hub * faktor, lauf=True)))
            self.stand[side] = plant
            lift[side] = c + S
        ende = P.bei(L)
        side_b = reihe[(n + 1) % 2]
        hbm = h_letzt + (he - h_letzt) * 0.5
        lx, ly = links(math.radians(hbm))
        sg = 1 if side_b == "L" else -1
        plant_b = (ende[0] + lx * sg * self.hx, ende[1] + ly * sg * self.hx, hbm)
        zuege.append((side_b, dict(f0=lift[side_b], f1=c_brems, von=self.stand[side_b], nach=plant_b, hub=hub * 0.75, lauf=True)))
        self.stand[side_b] = plant_b
        side_s = reihe[n % 2]
        lx, ly = links(math.radians(he))
        sg = 1 if side_s == "L" else -1
        plant_s = (ende[0] + lx * sg * self.hx, ende[1] + ly * sg * self.hx, he)
        zuege.append((side_s, dict(f0=lift[side_s], f1=c_schluss, von=self.stand[side_s], nach=plant_s, hub=hub * 0.45, lauf=True)))
        self.stand[side_s] = plant_s
        for side, z in zuege:
            self.zuege[side].append(z)
        fe = c_schluss + 1
        tempo_f = {f: (s_bei(f + 1) - s_bei(f - 1)) / 2.0 for f in range(fs - 2, fe + 3)}
        kurve_f = {f: wrap(hb(f + 2) - hb(f - 2)) / 4.0 for f in range(fs, fe_k)}
        dx, dy = ende[0] - x0, ende[1] - y0
        ln = max(1e-6, math.hypot(dx, dy))
        self.lauf_phasen.append(dict(fs=fs, fe=fe, d=(dx / ln, dy / ln), takt=takt, S=max(3, round(r["stand"] * takt)),
                                     kontakte=kontakte + [c_brems], schritt=tempo * takt, brems=c_brems, stop=fe_k, v44=True,
                                     renn=dict(r, tempo=tempo), pfad=True, tempo_f=tempo_f, kurve_f=kurve_f))
        for side in faeuste:
            self.handformen += [(fs - 2, side, "faust"), (fe + 6, side, "rund")]
        self.wege.append({"art": "rennen", "punkte": [tuple(round(v, 3) for v in p) for p in P.p], "fs": fs, "fe": fe,
                          "laenge": round(L, 2), "kontakte": kontakte + [c_brems], "dauern": dauern})
        self.ereignisse.append((fs, "rennen"))
        return fe

    def _gehschicht(self, f):
        alle = self.lauf_phasen
        self.lauf_phasen = [ph for ph in alle if not ph.get("v44")]
        try:
            h, r, k, hand = super()._gehschicht(f)
        finally:
            self.lauf_phasen = alle
        for ph in alle:
            if not ph.get("v44") or f < ph["fs"] - 6 or f > ph["fe"] + 22:
                continue
            R = ph["renn"]
            fs, fe, T0, S = ph["fs"], ph["fe"], ph["takt"], ph["S"]
            w = _glatt(max(0.0, min(1.0, (f - fs) / (1.5 * T0), (fe - f) / (1.5 * T0))))
            v = ph["tempo_f"].get(f, 0.0) / max(1e-6, R["tempo"])
            kt = ph["kontakte"]
            vorher = [c for c in kt if c <= f]
            if vorher and f <= fe:
                c = vorher[-1]
                nach = next((c2 for c2 in kt if c2 > c), c + T0)
                TT = max(3, nach - c)
                u = (f - c) / TT
                h[1] += (-0.030 - 0.021 * math.cos(2 * math.pi * (u - S / (2.0 * TT)))) * w * R["bob"]
            w_knie = _glatt(max(0.0, min(1.0, (f - fs + 6) / 6.0, (fe + 10 - f) / 10.0)))
            h[1] += -0.012 * w - (0.012 + 0.03 * max(0.0, R["stand"] - 0.45)) * w_knie
            r[0] += R["neigung"] * w * min(1.25, 0.35 + 0.75 * v)
            k[0] += -0.45 * R["neigung"] * w
            r[2] += max(-7.0, min(7.0, -1.3 * ph["kurve_f"].get(f, 0.0))) * w
            var = math.sin(2 * math.pi * f / 37.0 + self.seed) * 0.5 + math.sin(2 * math.pi * f / 23.0 + 2 * self.seed) * 0.5
            for side, s in (("L", 1), ("R", -1)):
                frei = 1.0 - min(1.0, sum(abs(x) for x in self.hand[side].bei(f)) * 5)
                rel = self._fuss_rel(side, f - 1, ph)
                a = R["arme"] * w * frei
                hand[side][0] += -s * 0.035 * a
                hand[side][1] += (0.15 * R["arme_hoch"] + 0.045 * abs(rel) * R["arme"]) * w * frei
                hand[side][2] += (0.05 - 0.17 * rel * R["arme"]) * w * frei * (1.0 + 0.10 * var)
                if side == "L":
                    r[1] += 5.0 * rel * a
            k[1] += 2.5 * var * w
            if fs - 6 <= f < fs + 2:
                b = math.sin(math.pi * (f - (fs - 6)) / 8)
                r[0] += -5.0 * b
                h[1] += -0.025 * b
            a, b = ph["brems"] - 10, ph["stop"] + 2
            if a <= f <= b:
                t = (f - a) / (b - a)
                r[0] += -(4.0 + 0.4 * R["neigung"]) * math.sin(math.pi * t) ** 2
                h[1] += -0.010 * math.sin(math.pi * t) ** 2
            if f >= fe - 1:
                t = f - (fe - 1)
                r[0] += (5.0 + 0.45 * R["neigung"]) * math.exp(-t / 5.0) * math.sin(t * 0.45)
                h[1] += -0.028 * math.exp(-t / 4.0) * min(1.0, t / 2.0)
                k[0] += -4.0 * math.exp(-t / 5.0) * math.sin(t * 0.45 - 0.6)
        return h, r, k, hand

    # ------------------------------------------------------------------ Gesten mit Gewicht
    def geste(self, f, side, ziel, dauer=10, form=None, art=None, ausholen=None, gewicht=True):
        e = super().geste(f, side, ziel, dauer, form, art, ausholen)
        if gewicht and sum(abs(v) for v in ziel) > 0.12 and self.sitz.bei(f)[0] < 0.2:
            sg = 1.0 if side == "L" else -1.0
            d = max(8, e - f)
            g = self.stil["gewicht"]["groesse"][1] * 0.8
            self.stoss(f, "huefte", (sg * g, -0.004, 0.0), 2 * d, "beule")      # Becken zum Standbein (Gegenseite)
            self.stoss(f, "rumpf", (0.0, 0.0, -sg * 2.5), 2 * d, "beule")       # Schulter gleicht aus
        return e

    # ------------------------------------------------------------------ Greifen in Stufen
    STUFEN = ((0.0, 0.0), (8.0, 0.0), (16.0, -0.02), (24.0, -0.05), (32.0, -0.08), (38.0, -0.10), (44.0, -0.12))

    def _vorbeugen_fuer(self, side, punkt, f_ziel, grenze):
        """Kleinste Kombination aus Vorneigung (Grad) und In-die-Knie-Gehen (m), mit der der Arm den Punkt erreicht."""
        alt_r, alt_h = self.rumpf.keys[:], self.huefte.keys[:]
        beste = self.STUFEN[-1]
        for neig, knie in self.STUFEN:
            self.rumpf.keys = alt_r + [(f_ziel - 1, (neig, 0.0, 0.0), 1, "linear")]
            self.huefte.keys = alt_h + [(f_ziel - 1, (0.0, knie, 0.0), 1, "linear")]
            _, reich = self.hand_genau(side, punkt, f_ziel, grenze=9.0)
            if reich <= grenze:
                beste = (neig, knie)
                break
        self.rumpf.keys, self.huefte.keys = alt_r, alt_h
        return beste

    def greifen44(self, f, side, punkt, dauer=14, grenze=0.93, vorbeugen=True, form_ende="halten"):
        """Hand zum Gegenstand: oeffnen, anfahren, vor dem Ziel langsamer und halb geschlossen, beim Kontakt schliessen,
        kurz nachdruecken. Gibt (bild_kontakt, reichweite) zurueck."""
        d = self.T(dauer)
        e = f + d
        neig, knie = self._vorbeugen_fuer(side, punkt, e, grenze) if vorbeugen else (0.0, 0.0)
        if neig > 0:
            self.rumpf.setze(f - 2, (neig, 0.0, 0.0), d, "weich")
            self.huefte.setze(f - 2, (0.0, knie, 0.0), d, "weich")
        ziel, reich = self.hand_genau(side, punkt, e, grenze)
        sh_z = self.M["schulter"][2]
        oben = (punkt[0], punkt[1], punkt[2] + 0.07)                    # Anfahrt von oben/vorn, die letzten 7 cm langsam
        vor, _ = self.hand_genau(side, oben, f + int(0.68 * d), grenze)
        self.hand[side].setze(f, vor, int(0.68 * d), self.art if self.art != "schwung43" else "schwung4")
        self.hand[side].setze(f + int(0.68 * d), ziel, d - int(0.68 * d) + 1, "sanft")
        self.handform(f + 1, side, "offen")
        self.handform(f + max(2, int(0.45 * d)), side, "greifen")
        self.handform(e - 2, side, "greifen_halb")
        self.handform(e, side, form_ende)
        self.stoss(e, f"hand.{side}", (0.0, -0.010, 0.0), 6, "beule")       # nachdruecken
        if self.sitz.bei(f)[0] < 0.2:
            self.stoss(e - 1, "huefte", (0.0, -0.006, 0.0), 8, "beule")
        self.ereignisse.append((e, "greifen"))
        _ = sh_z
        return e, reich

    def loslassen44(self, f, side, nachher=None, dauer=12):
        """Hand oeffnet sich (halb, dann offen), hebt kurz ab und geht zurueck (oder zu 'nachher')."""
        self.handform(f, side, "greifen_halb")
        self.handform(f + 2, side, "offen")
        self.stoss(f + 1, f"hand.{side}", (0.0, 0.020, 0.0), 6, "beule")
        if nachher is None:
            self.hand_zurueck(f + 4, side, dauer, "rund")
        else:
            self.hand[side].setze(f + 4, nachher, self.T(dauer), "weich")
            self.handform(f + 4 + self.T(dauer) // 2, side, "rund")
        rumpf = self.rumpf.bei(f)
        if abs(rumpf[0]) > 1:
            self.rumpf.setze(f + 3, (0.0, 0.0, 0.0), self.T(14), "weich")
            self.huefte.setze(f + 3, (0.0, 0.0, 0.0), self.T(14), "weich")
        return f + 4 + self.T(dauer)

    def ablegen44(self, f, side, punkt, dauer=14, grenze=0.95):
        """Gehaltenen Gegenstand auf einen Punkt stellen: anfahren ueber dem Ziel, langsam absenken. Gibt (bild_kontakt, reich)."""
        d = self.T(dauer)
        e = f + d
        neig, knie = self._vorbeugen_fuer(side, punkt, e, grenze)
        if neig > 0:
            self.rumpf.setze(f - 2, (neig, 0.0, 0.0), d, "weich")
            self.huefte.setze(f - 2, (0.0, knie, 0.0), d, "weich")
        ziel, reich = self.hand_genau(side, punkt, e, grenze)
        ueber = (punkt[0], punkt[1], punkt[2] + 0.06)
        vor, _ = self.hand_genau(side, ueber, f + int(0.7 * d), grenze)
        self.hand[side].setze(f, vor, int(0.7 * d), "weich")
        self.hand[side].setze(f + int(0.7 * d), ziel, d - int(0.7 * d) + 1, "sanft")
        self.ereignisse.append((e, "ablegen"))
        return e, reich

    # ------------------------------------------------------------------ Finger
    def finger_spiel(self, f0, f1, side, formen=("rund", "greifen_halb"), takt=7):
        """Nervoese Fingerbewegung: Handform wechselt im Abstand weniger Bilder, die Hand zuckt minimal mit."""
        rnd = self._zufall()
        f, i = f0, 0
        while f < f1:
            self.handform(f, side, formen[i % len(formen)])
            self.stoss(f, f"hand.{side}", (0.0, 0.006 if i % 2 else -0.004, 0.0), 4, "beule")
            f += takt + rnd.choice((-1, 0, 1))
            i += 1
        self.handform(f1, side, "rund")
        self.ereignisse.append((f0, "finger"))
        return f1

    def zaehlen(self, f, side, bis=2, hoehe=0.04, takt=9):
        """Mit den Fingern zaehlen: Hand hoch (Zeigefinger = eins), dann 'zwei'."""
        M = self.M
        hoch = self.hand_lokal(side, (M["schulter"][0] + 0.06, -0.20, M["schulter"][2] + hoehe))
        e = self.geste(f, side, hoch, 9, "zeigefinger")
        if bis >= 2:
            self.handform(e + takt, side, "zwei")
            self.stoss(e + takt, f"hand.{side}", (0.0, 0.018, 0.0), 6, "beule")
        self.ereignisse.append((f, "zaehlen"))
        return e + takt * (bis - 1)

    # ------------------------------------------------------------------ Koerpersprache und Reaktionen
    def haltung44(self, f0, f1, art=None, freie=("L", "R")):
        """Haltung beim Zuhoeren (je Figur). Haende nur, wenn sie frei sind; danach zurueck in die Ruhelage."""
        art = art or self.stil.get("zuhoeren", "ruhig")
        M, S = self.M, self.S
        if f1 - f0 < 24 or art == "ruhig":
            return None
        d = self.T(14)
        if art == "kopf_schief":
            self.stoss(f0, "kopf", (0.0, 0.0, 7.0), f1 - f0, "beule")
            if "R" in freie and f1 - f0 > 50:
                kinn = self.hand_lokal("R", (0.05, -0.20, M["C"][2] - 0.80 * S["R"]))
                self.geste(f0 + 6, "R", kinn, 14, "flach", gewicht=False)
                self.hand_zurueck(f1 - d, "R", 14)
        elif art == "arme_verschraenkt":
            if set("LR") <= set(freie):
                for side in "LR":
                    quer = self.hand_lokal(side, (-0.05, -0.20, M["schulter"][2] - 0.13 - (0.02 if side == "L" else 0.0)))
                    self.geste(f0 + (0 if side == "L" else 3), side, quer, 14, "flach", gewicht=False)
                    self.hand_zurueck(f1 - d, side, 14)
            self.stoss(f0, "rumpf", (-2.0, 0.0, 0.0), f1 - f0, "beule")
        elif art == "haende_am_stock":
            # Stock bleibt in der rechten Hand am Boden; die freie linke Hand ruht auf dem Bauch (die kurzen Arme reichen nicht
            # bis zum Stock an der Seite - gemessen: 3 % ueberstreckt)
            if "L" in freie:
                z = self.hand_lokal("L", (0.06, -0.22, S["hueft_z"] + 0.12))
                k = self.reich_ziel("L", z)
                if k > 0.93:
                    z = tuple(v * 0.93 / k for v in z)
                self.geste(f0 + 6, "L", z, 16, "flach", gewicht=False)
                self.hand_zurueck(f1 - d, "L", 16)
        elif art == "zappeln":
            self.zappeln(f0, f1)
            if "L" in freie:
                self.finger_spiel(f0 + 10, min(f1, f0 + 70), "L")
        else:
            return None
        self.haltungen.append((f0, f1, art))
        self.ereignisse.append((f0, f"haltung_{art}"))
        return art

    def freuen44(self, f, staerke=1.0):
        cid, M = self.cid, self.M
        if cid == "max":
            self.springen(f + 2, 0.07 * staerke, 9)
            hoch = self.hand_lokal("R", (M["schulter"][0] + 0.06, -0.10, M["C"][2] + 0.10))
            self.geste(f, "R", hoch, 7, "faust", gewicht=False)
            self.hand_zurueck(f + 26, "R")
        elif cid == "lea":
            for side in "LR":
                mitte = self.hand_lokal(side, (0.02, -0.21, M["schulter"][2] - 0.10))
                self.geste(f + (0 if side == "R" else 2), side, mitte, 10, "flach", gewicht=False)
                self.hand_zurueck(f + 30, side)
            self.stoss(f + 4, "kopf", (0.0, 0.0, 6.0), 18, "beule")
        elif cid == "gerda":
            for side in "LR":
                vor = self.hand_lokal(side, (0.05, -0.24, M["schulter"][2] - 0.08))
                self.geste(f, side, vor, 8, "flach", gewicht=False)
            for i in range(3):                                         # klatscht dreimal
                self.stoss(f + 9 + i * 7, "hand.L", (-0.022, 0.0, 0.0), 6, "beule")
                self.stoss(f + 9 + i * 7, "hand.R", (0.022, 0.0, 0.0), 6, "beule")
            for side in "LR":
                self.hand_zurueck(f + 34, side)
        else:
            self.stoss(f, "kopf", (6.0, 0.0, 0.0), 10, "nicken")
            self.stoss(f + 11, "kopf", (4.0, 0.0, 0.0), 10, "nicken")
        self.ereignisse.append((f, "freuen"))

    def ueberrascht44(self, f, staerke=1.0, frei=("L", "R")):
        """frei: Haende ohne Gegenstand. Eine Hand mit Gegenstand (Gerdas Stock) bleibt unten - sonst steht der Stock
        senkrecht vor dem Gesicht (gesehen in 4.4, Lehre schon aus Version 4)."""
        cid, M, S = self.cid, self.M, self.S
        if cid == "gerda":
            for side in [s_ for s_ in "LR" if s_ in frei]:
                wange = self.hand_lokal(side, (S["R"] * 0.85, -0.10, M["C"][2] - 0.35 * S["R"]))
                self.geste(f + (0 if side == "L" else 1), side, wange, 7, "flach", ausholen=0.0, gewicht=False)
            self.stoss(f, "rumpf", (-8.0 * staerke, 0.0, 0.0), 16, "nicken")
            self.stoss(f, "kopf", (-6.0 * staerke, 0.0, 0.0), 16, "nicken")
        elif cid == "lea":
            mund = self.hand_lokal("R", (0.05, -0.20, M["C"][2] - 0.75 * S["R"]))
            self.geste(f, "R", mund, 8, "flach", gewicht=False)
            self.stoss(f, "rumpf", (-4.0, 0.0, 0.0), 12, "nicken")
        elif cid == "max":
            self.erschrecken43(f, staerke)
        else:
            self.stoss(f, "huefte", (0.0, 0.010, 0.0), 6, "beule")
            self.stoss(f, "rumpf", (-5.0, 0.0, 0.0), 10, "nicken")
        self.ereignisse.append((f, "ueberrascht"))

    def jubeln44(self, f, dauer=30):
        """Beide Arme hoch, Finger gespreizt, kleiner Sprung ('Ueberraschung!')."""
        M = self.M
        for side in "LR":
            hoch = self.hand_lokal(side, (M["schulter"][0] + 0.16, -0.08, M["C"][2] + 0.14))
            self.geste(f + (0 if side == "L" else 1), side, hoch, 7, "spreizen", gewicht=False)
        self.springen(f + 3, 0.06, 9)
        for side in "LR":
            self.hand_zurueck(f + dauer, side)
        self.ereignisse.append((f, "jubeln"))
        return f + dauer
