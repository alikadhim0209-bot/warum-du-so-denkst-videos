"""Bewegung Version 4. Braucht bpy.

Erweitert den Darsteller aus Version 3 (Gehen mit festen Fuessen, Umdrehen, Gewicht, Blick) um:
- Laufen: Flugphase (beide Fuesse kurz in der Luft), Fuss setzt unter dem Koerper auf und steht fest, bis er abhebt,
  Koerper tiefer und staerker nach vorn geneigt, Arme angewinkelt und pumpend, Faeuste, Abbremsen mit Nachschwingen.
- Einzelner Schritt in eine Richtung, ohne sich umzudrehen (zum Beispiel erschrocken zurueckweichen).
- Handformen (rund, offen, faust, zeigen, flach) als Schluesselbilder.
- Bewegliche Brauen: Heben und Kippen laufen weich (nicht sprunghaft) und nicken auf betonten Woertern mit.
- Weiche Ausdruckswechsel: Brauen zuerst, bei starken Wechseln ein kurzes Zwinkerbild, Augen, dann der Mund.
- Lidschlag mit Zwischenbildern (offen - Schlitz - zu - Schlitz - offen) statt eines harten Ein/Aus.
- Betonungen ohne Ruck: Nicken, Hand-Takt und Brauen-Puls setzen weich ein (in Version 3 sprang der Kopf im ersten
  Bild schon um etwa 3 Grad, das sah man in Nahaufnahmen als Bildsprung).
- Mundbilder Bild fuer Bild aus der Tonspur (siehe pipeline/tools/v4_dialog_ton.py).
"""
import math

import bpy

from ..bl_utils import fcurves_of, set_interpolation
from ..v3 import motion3 as m3
from ..v3.motion3 import Kurve, _glatt, links, wrap
from . import figur4, gesicht4


def _schwung4(t, c1=1.2):
    """Weich los, kleines Ueberschwingen am Ende. Die Art 'schwung' aus Version 3 legt schon im ersten Bild etwa 60 %
    des Weges zurueck; das wirkt in Nahaufnahmen wie ein Sprung."""
    c2 = c1 * 1.525
    if t < 0.5:
        return (2 * t) ** 2 * ((c2 + 1) * 2 * t - c2) / 2
    return ((2 * t - 2) ** 2 * ((c2 + 1) * (2 * t - 2) + c2) + 2) / 2


# neue Bewegungsart fuer Version 4 (nur hinzugefuegt; die Arten von Version 3 bleiben unveraendert)
m3.ARTEN.setdefault("schwung4", _schwung4)


class Darsteller4(m3.Darsteller):
    def __init__(self, fig, seed=1, lebendig=1.0):
        super().__init__(fig, seed, lebendig)
        self.lauf_phasen = []
        self.brauen = Kurve((0.0, 0.0))            # heben, kippen (-1 bis 1)
        self.handformen = []
        self._lift = {}
        self.akzente4 = []                         # Betonungen (weich), siehe akzent()

    # ------------------------------------------------------------------ Position
    def pos_bei(self, f):
        for ph in self.lauf_phasen:
            if ph["fs"] - 1 <= f <= ph["fe"] + 1:
                return self.pos.bei(f)
        return super().pos_bei(f)

    def _gehgewicht(self, f):
        w = super()._gehgewicht(f)
        for ph in self.lauf_phasen:
            if ph["fs"] - 8 <= f <= ph["fe"] + 16:
                w = max(w, _glatt(max(0.0, min(1.0, (f - ph["fs"] + 8) / 10.0, (ph["fe"] + 16 - f) / 16.0))))
        return w

    # ------------------------------------------------------------------ Laufen
    def laufen(self, f0, ziel, ende_richtung=None, tempo=0.085, takt=6, stand=0.45):
        """Laeuft ab Bild f0 zum Punkt ziel. tempo in Metern pro Bild (0,085 = 2,6 m/s). Gibt das Bild zurueck,
        an dem die Figur steht."""
        x0, y0 = self.pos_bei(f0)
        h0 = self.dreh.bei(f0)[0]
        dx, dy = ziel[0] - x0, ziel[1] - y0
        L = math.hypot(dx, dy)
        d = (dx / L, dy / L)
        hw = h0 + wrap(math.degrees(math.atan2(dx, -dy)) - h0)
        he = hw if ende_richtung is None else hw + wrap(ende_richtung - hw)
        S = max(2, round(stand * takt))
        fs = f0 + 4
        dauer = max(3 * takt, round(L / tempo / (1 - 0.16 / 2)))
        fe = fs + dauer
        self.pos.setze(fs, (x0, y0), 1, "linear")
        self.pos.setze(fs + 1, (ziel[0], ziel[1]), dauer, "gehen")
        if abs(hw - h0) > 1:
            self.dreh.setze(fs - 3, (hw,), takt + 2, "weich")
        if abs(he - hw) > 1:
            self.dreh.setze(fe - takt, (he,), takt + 4, "weich")
        lift = {"L": fs - 1, "R": fs + S // 2}
        kontakte = list(range(fs + takt // 2, fe - takt // 2 + 1, takt))
        reihe = ("R", "L") if self.rnd.random() < 0.5 else ("L", "R")
        hub = 0.20 * self.beinlaenge
        for k, c in enumerate(kontakte):
            side = reihe[k % 2]
            mitte = c + S / 2.0
            bx, by = self.pos.bei(mitte)
            lx, ly = links(math.radians(hw))
            sg = 1 if side == "L" else -1
            plant = (bx + lx * sg * self.hx * 0.8, by + ly * sg * self.hx * 0.8, hw)
            self.zuege[side].append(dict(f0=lift[side], f1=c, von=self.stand[side], nach=plant, hub=hub if k > 1 else hub * 0.6))
            self.stand[side] = plant
            lift[side] = c + S
        for i, side in enumerate(("L", "R") if reihe[len(kontakte) % 2] == "L" else ("R", "L")):
            lx, ly = links(math.radians(he))
            sg = 1 if side == "L" else -1
            plant = (ziel[0] + lx * sg * self.hx, ziel[1] + ly * sg * self.hx, he)
            ende = max(fe - 1 + i * 2, lift[side] + 4)
            self.zuege[side].append(dict(f0=lift[side], f1=ende, von=self.stand[side], nach=plant, hub=hub * 0.4))
            fe = max(fe, ende)
            self.stand[side] = plant
        fe = fe + 1
        self.lauf_phasen.append(dict(fs=fs, fe=fe, d=d, takt=takt, S=S, kontakte=kontakte, schritt=tempo * takt))
        self.handformen += [(fs - 2, "L", "faust"), (fs - 2, "R", "faust"), (fe + 6, "L", "rund"), (fe + 6, "R", "rund")]
        return fe

    def schritt(self, f0, versatz, dauer=7):
        """Ein Schritt in eine Richtung (Welt, Meter), ohne die Blickrichtung zu aendern: erst ein Fuss, dann der andere."""
        x, y = self.pos_bei(f0)
        h = self.dreh.bei(f0)[0]
        erst = "L" if self.rnd.random() < 0.5 else "R"
        for i, side in enumerate((erst, "R" if erst == "L" else "L")):
            a = self.stand[side]
            ziel_fuss = (a[0] + versatz[0], a[1] + versatz[1], h)
            beginn = f0 + i * (dauer // 2 + 1)
            self.zuege[side].append(dict(f0=beginn, f1=beginn + dauer // 2 + 1, von=a, nach=ziel_fuss, hub=0.05 * self.beinlaenge))
            self.stand[side] = ziel_fuss
        self.pos.setze(f0, (x + versatz[0], y + versatz[1]), dauer + 2, "weich")
        return f0 + dauer + 2

    def _gehschicht(self, f):
        h, r, k, hand = super()._gehschicht(f)
        for ph in self.lauf_phasen:
            fs, fe, T, S = ph["fs"], ph["fe"], ph["takt"], ph["S"]
            if f < fs - 6 or f > fe + 22:
                continue
            w = _glatt(max(0.0, min(1.0, (f - fs) / (1.5 * T), (fe - f) / (1.5 * T))))
            vorher = [c for c in ph["kontakte"] if c <= f]
            if vorher and f <= fe:
                u = (f - vorher[-1]) / T
                h[1] += (-0.032 - 0.022 * math.cos(2 * math.pi * (u - S / (2.0 * T)))) * w
            r[0] += 13.0 * w
            k[0] += -6.0 * w
            for side, s in (("L", 1), ("R", -1)):
                frei = 1.0 - min(1.0, sum(abs(v) for v in self.hand[side].bei(f)) * 5)
                rel = self._fuss_rel(side, f - 1, {"d": ph["d"], "s": ph["schritt"]})
                hand[side][0] += -s * 0.035 * w * frei
                hand[side][1] += (0.19 + 0.04 * abs(rel)) * w * frei
                hand[side][2] += (0.05 - 0.17 * rel) * w * frei
            if fs - 6 <= f < fs + 2:                            # Anlauf: kurz in die Knie, zuruecklehnen
                b = math.sin(math.pi * (f - (fs - 6)) / 8)
                r[0] += -5.0 * b
                h[1] += -0.025 * b
            if f >= fe - 1:                                     # Abbremsen: Oberkoerper schwingt kraeftig nach
                t = f - (fe - 1)
                r[0] += 11.0 * math.exp(-t / 5.0) * math.sin(t * 0.45)
                h[1] += -0.03 * math.exp(-t / 4.0) * min(1.0, t / 2.0)
                k[0] += -4.0 * math.exp(-t / 5.0) * math.sin(t * 0.45 - 0.6)
        return h, r, k, hand

    # ------------------------------------------------------------------ Betonung ohne Ruck
    def akzent(self, frame, staerke=1.0):
        """Betonung: Kopf nickt, eine erhobene Hand gibt den Takt, die Brauen heben sich kurz. Anders als in Version 3
        (dort Sprung im ersten Bild) beginnt und endet jede Bewegung weich."""
        self.akzente4.append((frame, staerke))
        self.stoesse.append((frame, "kopf", (4.2 * staerke, 0.0, 0.0), 10, "nicken"))
        for side in "LR":
            self.stoesse.append((frame, f"hand.{side}", (0.0, -0.022 * staerke, 0.0), 9, "takt"))

    def _stoss_bei(self, f, kanal):
        """Wie in Version 3, dazu die weichen Arten 'nicken' und 'takt': sin^2-Bogen ueber 'dauer' Bilder und ein
        kleiner Rueckschwung, Geschwindigkeit am Anfang und Ende null. 'takt' wirkt nur, wenn die Hand erhoben ist."""
        out = [0.0, 0.0, 0.0]
        for fr, ka, werte, dauer, art in self.stoesse:
            t = f - fr
            if ka != kanal or t < 0 or t > dauer * 2.5:
                continue
            if art == "beule":
                k = math.sin(math.pi * t / dauer) if t <= dauer else 0.0
            elif art in ("nicken", "takt"):
                k = math.sin(math.pi * t / dauer) ** 2 if t <= dauer else (
                    -0.3 * math.sin(math.pi * (t - dauer) / dauer) ** 2 if t <= 2 * dauer else 0.0)
                if art == "takt":
                    k *= min(1.0, sum(abs(v) for v in self.hand[ka[-1]].bei(f)) * 6)
            else:                                         # nachschwingen: ausschlagen, zurueckfedern, auslaufen
                ein = _glatt(min(1.0, t / 3.0))             # in 3 Bildern weich einsetzen (sonst Ruck im ersten Bild)
                k = ein * math.exp(-3.0 * t / dauer) * math.sin(3.0 * math.pi * t / dauer) * 1.6
            for i in range(3):
                out[i] += werte[i] * k
        return out

    # ------------------------------------------------------------------ Hand, Gesicht
    def handform(self, frame, side, form):
        self.handformen.append((frame, side, form))

    def _jetzt(self, prop, frame):
        fc = next((c for c in fcurves_of(self.rig) if c.data_path.endswith(f'["{prop}"]') and '["face"]' in c.data_path), None)
        return int(round(fc.evaluate(frame))) if fc else int(self.rig.pose.bones["face"][prop])

    def ausdruck(self, frame, stimmung, stark=False, nicken=0.0, **kw):
        """Weicher Ausdruckswechsel: Brauen 2 Bilder vorher, bei starken Wechseln 1 Bild Schlitzaugen davor,
        dann Augen und Zusaetze, der Mund 1 Bild spaeter. Brauen heben/kippen gleiten in die neue Lage."""
        rig = self.rig
        a, b, m, ex, bl, bh, bk = gesicht4.STIMMUNG[stimmung]
        figur4.setze_gesicht(rig, frame=frame - 2, brauen=kw.get("brauen", b if b != "keine" else rig.get("v4_ruhe_brauen", "keine")))
        self.brauen.setze(frame - 3, (kw.pop("brauen_hoch", bh), kw.pop("brauen_kipp", bk)), 6, "schwung4")
        if stark:
            figur4.setze_gesicht(rig, frame=frame - 1, augen="schlitz")
        mund_vorher = gesicht4.MUND[self._jetzt("mund", frame - 1)]
        figur4.setze_gesicht(rig, frame=frame, stimmung=stimmung, **kw)
        neu = gesicht4.MUND[self._jetzt("mund", frame)]
        if neu != mund_vorher and "mund" not in kw:
            figur4.setze_gesicht(rig, frame=frame, mund=mund_vorher)
            figur4.setze_gesicht(rig, frame=frame + 1, mund=neu)
        if nicken:
            self.akzent(frame, nicken)

    def mund_spur(self, bilder):
        """Mundbilder Bild fuer Bild: [{'bild': f, 'mund': name}]."""
        for e in bilder:
            figur4.setze_gesicht(self.rig, frame=e["bild"], mund=e["mund"])

    # ------------------------------------------------------------------ Backen
    def backen(self, f0, f1):
        super().backen(f0, f1)
        rig = self.rig
        for frame, side, form in sorted(self.handformen):
            if f0 - 10 <= frame <= f1:
                figur4.handform(rig, side, form, frame=max(f0, frame))
        pb = rig.pose.bones["face"]
        for f in range(f0, f1 + 1):
            hb, kb = self.brauen.bei(f)
            puls = sum(s * 0.4 * math.sin(math.pi * (f - a) / 12.0) ** 2 for a, s in self.akzente4 if 0 <= f - a <= 12)
            pb["brauen_hoch"] = max(-1.0, min(1.0, hb + puls))
            pb["brauen_kipp"] = max(-1.0, min(1.0, kb))
            pb.keyframe_insert('["brauen_hoch"]', frame=f)
            pb.keyframe_insert('["brauen_kipp"]', frame=f)
        brauen_weich(rig)


def brauen_weich(rig):
    """Brauen heben/kippen sollen weich laufen; andere Werkzeuge stellen alle Gesichtswerte auf 'konstant'."""
    for key in ("brauen_hoch", "brauen_kipp"):
        set_interpolation(rig, "LINEAR", path_contains=f'["face"]["{key}"]')


OFFEN = {"lid", "punkt", "oval", "lid_tief", "schraeg", "ring", "ring_klein", "ring_gross", "schmal", "ungleich"}


def blinzeln4(d, f0, f1):
    """Lidschlag mit Zwischenbildern: offen - Schlitz - zu (1-2 Bilder) - Schlitz - offen. Alle 2 bis 4 Sekunden und
    bei grossen Blickspruengen. Kehrt zur gerade gueltigen Augenform zurueck."""
    rig, A = d.rig, gesicht4.AUGEN
    pb = rig.pose.bones["face"]
    fc = next((c for c in fcurves_of(rig) if c.data_path.endswith('["augen"]')), None)
    keys = [kp.co[0] for kp in fc.keyframe_points] if fc else []
    plan, f = [], f0 + d.rnd.randint(18, 50)
    while f < f1 - 6:
        plan.append(f)
        f += d.rnd.randint(60, 115)
    plan += [s for s in d.blickspruenge if d.rnd.random() < 0.6]
    gesetzt = []
    for f in sorted(set(plan)):
        if any(-2 <= k - f <= 6 for k in keys) or any(abs(f - g) < 24 for g in gesetzt):
            continue
        jetzt = int(round(fc.evaluate(f))) if fc else int(pb["augen"])
        if A[jetzt] not in OFFEN:
            continue
        zu_lang = 2 if d.rnd.random() < 0.35 else 1
        folge = [(f, "schlitz"), (f + 1, "zu")] + [(f + 2, "zu")] * (zu_lang - 1) + [(f + 1 + zu_lang, "schlitz"), (f + 2 + zu_lang, A[jetzt])]
        for fr, form in folge:
            pb["augen"] = A.index(form)
            pb.keyframe_insert('["augen"]', frame=fr)
        gesetzt.append(f)
        fc = fc or next((c for c in fcurves_of(rig) if c.data_path.endswith('["augen"]')), None)
    set_interpolation(rig, "CONSTANT", path_contains='["face"]["augen"]')
    return gesetzt


blicke_backen = m3.blicke_backen
gesicht_backen = m3.gesicht_backen
