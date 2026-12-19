"""Bewegung Version 4.5. Braucht bpy.

Baut auf motion44 auf (Wege, eigenes Rennen, Greifen in Stufen, Koerpersprache). Behebt die Schwaechen aus dem Test 4.4:
- Getrennte Phasen: Bremsen/Ankommen - Drehen - Losgehen. Ist die Endrichtung eines Wegs mehr als 45 Grad von der
  Wegrichtung entfernt, kommt die Figur erst in Wegrichtung an und dreht sich DANACH auf der Stelle (drehen45, hoechstens
  etwa 8 Grad je Bild - in 4.4 drehte sich Max am Wegende 160 Grad in 16 Bildern). Vor dem Losgehen dreht sie sich ab
  70 Grad erst um.
- Glieder-Schutz (glieder_schuetzen): nach dem Backen wird Bild fuer Bild gemessen; ist ein Bein oder Arm laenger
  gestreckt als 98,5 % seiner Laenge, rueckt das Becken zum Fuss bzw. das Handziel zur Schulter - weich ueber mehrere
  Bilder verteilt. Wiederholt, bis nichts mehr ueberstreckt ist.
- Sitzen: Haende liegen auf den Knien VOR dem Bauch (in 4.4 lagen sie im Bauch - das "Linienknaeuel").
- Gesten mit Anfang, Bewegung, Halten und Ende (geste45) und eine Sammlung benannter Gesten, die die Regie aus dem
  Drehbuch aufruft (zeigen, abwinken, schulterzucken, hinhalten, psst, an_brust, ans_herz, offen, zwei, zeigefinger,
  verbeugen, stups, abwehren, wegsehen ...). Jede Geste vermerkt, ob sie das Gesicht absichtlich beruehren darf.
- Reaktionen je Figur mit eigener Verzoegerung (Max schnell, Gerda langsam) - niemand reagiert im selben Bild.
- Lachen in zwei Wellen mit Blick zu einer anderen Figur (lachen45).
"""
import math

import bpy
from mathutils import Vector

from ..bl_utils import fcurves_of
from ..v3.motion3 import Kurve, wrap
from ..v44 import motion44 as m44
from ..v44.motion44 import Pfad, _stetig, facing, richtung_von

VERZUG = {"max": 4, "lea": 9, "brandt": 11, "gerda": 13, "passant": 8}
DREH_JE_BILD = 7.5


class Darsteller45(m44.Darsteller44):
    def __init__(self, fig, seed=1, stil=None, lebendig=None):
        super().__init__(fig, seed, stil, lebendig)
        self.gesicht_erlaubt = []          # (von, bis, {"mund", "augen", "kopf"}) - absichtliche Beruehrung des Gesichts
        self.gesten = []                   # (bild_anfang, bild_schlag, bild_ende, seite, art) - fuer die Pruefung
        self.haelt = {}                    # seite -> Requisit (von der Regie gesetzt)
        self.kamera_az = 0.0

    @property
    def verzug(self):
        return VERZUG.get(self.cid, VERZUG["passant"]) + self.rnd.randint(0, 3)

    # ------------------------------------------------------------------ Sitzen: Haende auf die Knie
    def knie_punkt(self):
        return (self.M["huefte"][0] + 0.075, -(self.sitz_zurueck + 0.035), self.S["hueft_z"] + 0.055)

    # ------------------------------------------------------------------ Drehen, Gehen, Rennen in getrennten Phasen
    def drehen45(self, f0, richtung, nur_dauer=False):
        """Drehung auf der Stelle als eigene Phase. Die Dauer richtet sich nach dem Winkel: hoechstens etwa 11 Grad je Bild
        an der schnellsten Stelle (weicher An- und Auslauf: Spitze = 1,65 x Mittel). Das Temperament der Figur aendert
        das nur in engen Grenzen - in 4.4 wurde die Dauer mit dem Tempo der Figur malgenommen, so drehte sich Max 160 Grad
        in 16 Bildern (gemessen: bis 21 Grad je Bild)."""
        h0 = self.dreh.bei(f0)[0]
        dh = abs(wrap(richtung - h0))
        if dh < 4:
            return f0
        tempo = max(1.0, min(1.15, self.stil["tempo"]))
        dauer = max(8, int(math.ceil(dh / (5.2 / tempo))))   # Spitze = etwa 2,05 x Mittel (weiche Kurve und 5 % Ueberschwingen)
        if nur_dauer:
            return f0 + 5 + dauer
        kv = {"max": 0.5, "lea": 0.62, "brandt": 0.32, "gerda": 0.45}.get(self.cid, 0.5)
        e = self.umdrehen(f0, richtung, dauer=dauer, kopf_vorweg=min(kv, 45.0 / max(dh, 1.0)))
        self.ereignisse.append((f0, "drehen"))
        return e

    def _zerlegt(self, f0, punkte, ende_richtung, weg, nur_dauer, **kw):
        """Gemeinsame Logik: erst umdrehen (ab 70 Grad), dann den Weg in Wegrichtung, dann Enddrehung als eigene Phase."""
        x0, y0 = self.pos.bei(f0) if weg == "gehen" else self.pos_bei(f0)
        P = Pfad([(x0, y0)] + [tuple(p[:2]) for p in punkte])
        if P.L < 0.06:
            return self.drehen45(f0, ende_richtung, nur_dauer) if ende_richtung is not None else f0
        h0 = self.dreh.bei(f0)[0]
        hw0 = _stetig(h0, P.richtung(0.0))
        f = f0
        if abs(hw0 - h0) > 70.0:
            f = self.drehen45(f0, hw0, nur_dauer) + 2
        h_ende = P.richtung(P.L - 0.01, 0.15)
        getrennt = ende_richtung is not None and abs(wrap(ende_richtung - h_ende)) > 45.0
        fn = super().gehen44 if weg == "gehen" else super().rennen44
        fe = fn(f, punkte, None if getrennt else ende_richtung, nur_dauer=nur_dauer, drehen_ab=400.0, **kw)
        if getrennt:
            fe = self.drehen45(fe + (3 if weg == "gehen" else 6), ende_richtung, nur_dauer)
        return fe

    def gehen45(self, f0, punkte, ende_richtung=None, gang=None, nur_dauer=False):
        return self._zerlegt(f0, punkte, ende_richtung, "gehen", nur_dauer, gang=gang)

    def rennen45(self, f0, punkte, ende_richtung=None, faeuste=("L", "R"), nur_dauer=False):
        return self._zerlegt(f0, punkte, ende_richtung, "rennen", nur_dauer, faeuste=faeuste)

    # ------------------------------------------------------------------ Gesten mit Anfang, Bewegung, Halten, Ende
    def freie_hand(self, bevorzugt=None):
        frei = [s for s in "LR" if s not in self.haelt]
        if not frei:
            return None
        return bevorzugt if bevorzugt in frei else frei[0]

    def kamera_hand(self, f):
        """Hand auf der Kameraseite (liegt beim Heben neben dem Kopf nicht vor dem Gesicht)."""
        h = math.radians(self.dreh.bei(f)[0])
        az = math.radians(self.kamera_az)
        links = (math.cos(h), math.sin(h))
        zur_kamera = (math.sin(az), -math.cos(az))
        return "L" if links[0] * zur_kamera[0] + links[1] * zur_kamera[1] >= 0 else "R"

    def hand_seite(self, f, ziel_xy):
        """Hand auf der Seite eines Ziels (zum Zeigen, Reichen)."""
        return "L" if self.winkel_zu(f, ziel_xy) > 0 else "R"

    def geste45(self, f, side, ziel, form=None, anlauf=9, halten=14, zurueck=True, art=None, gewicht=True, name="geste", ruhe_form="rund"):
        """Eine Geste in vier Teilen: Ausholen und Hinbewegen (anlauf), kleines Nachfedern am Schlagpunkt, Halten mit
        leichtem Leben, weiches Zurueckgehen. Die Handform wechselt unterwegs (nicht im Stand). Gibt das Endbild."""
        schlag = self.geste(f, side, ziel, anlauf, form, art=art, gewicht=gewicht)
        self.stoss(schlag, f"hand.{side}", (0.0, 0.010, 0.0), 6, "nicken")
        ende = schlag + halten
        if zurueck:
            ruhe = self.hand_lokal(side, self.knie_punkt()) if self.sitz.bei(f)[0] > 0.5 and side not in self.haelt else (0.0, 0.0, 0.0)
            d = self.T(13)
            self.hand[side].setze(ende, ruhe, d, "sanft")
            self.handform(ende + d // 2, side, "halten" if side in self.haelt else ruhe_form)
            ende += d
        self.gesten.append((f, schlag, ende, side, name))
        self.ereignisse.append((f, name))
        return ende

    def _halte_z(self, side, z):
        """Hoehe fuer eine Hand mit Gegenstand: so tief, dass der Gegenstand (Hoehe ueber dem Griff) unter dem Kinn bleibt."""
        r = self.haelt.get(side)
        h = getattr(r, "hoehe45", 0.0) if r is not None else 0.0
        return min(z, self.M["C"][2] - 0.92 * self.S["R"] - h) if h else z

    def _neben_kopf(self, side, aussen=0.20, hoch=0.0, vor=-0.08):
        M, R = self.M, self.S["R"]
        return self.hand_lokal(side, (max(M["schulter"][0] + aussen, R + 0.11), vor, M["C"][2] + hoch))

    # --- benannte Gesten (die Regie ruft sie ueber GESTEN auf) ---
    def g_zeigen(self, f, ziel=None, side=None, **kw):
        side = side or self.freie_hand(self.hand_seite(f, ziel[:2]))
        if side is None:
            return f
        z = self.hand_zu(side, ziel, f + 8, reich=0.80)
        return self.geste45(f, side, z, "zeigen", 9, 16, name="zeigen")

    def g_abwinken(self, f, **kw):
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        M = self.M
        z = self.hand_lokal(side, (M["schulter"][0] + 0.14, -0.20, M["schulter"][2] - 0.14))
        e = self.geste45(f, side, z, "flach", 8, 16, name="abwinken")
        for i in range(3):
            self.stoss(f + 9 + i * 5, f"hand.{side}", (0.022 if i % 2 else -0.022, 0.0, 0.0), 5, "beule")
        return e

    def g_schulterzucken(self, f, **kw):
        M = self.M
        e = f
        for side in [s for s in "LR" if s not in self.haelt]:
            z = self.hand_lokal(side, (M["schulter"][0] + 0.17, -0.16, M["schulter"][2] - 0.20))
            e = self.geste45(f + (0 if side == "L" else 2), side, z, "offen", 8, 10, name="schulterzucken", gewicht=False)
        self.stoss(f + 2, "huefte", (0.0, 0.012, 0.0), 14, "beule")
        self.stoss(f + 2, "kopf", (0.0, 0.0, 7.0), 20, "beule")
        return e

    def g_uhr(self, f, **kw):
        side = self.freie_hand("R")
        if side is None:
            return f
        e = self.uhr_ansehen(f, side, 24)
        self.gesten.append((f, f + 9, e, side, "uhr"))
        return e

    def g_hinhalten(self, f, ziel=None, was=None, **kw):
        side = next((s for s, r in self.haelt.items() if was is None or getattr(r, "name45", None) == was), None)
        if side is None:
            return f
        M = self.M
        z = self.hand_lokal(side, (0.10, -0.36, self._halte_z(side, M["schulter"][2] - 0.08)))
        self.rumpf.setze(f, (7.0, 0.0, 0.0), self.T(10), "weich")
        self.rumpf.setze(f + 34, (0.0, 0.0, 0.0), self.T(14), "weich")
        return self.geste45(f, side, z, "halten", 10, 22, zurueck=kw.get("zurueck", True), name="hinhalten", ruhe_form="halten")

    def g_psst(self, f, **kw):
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        M, R = self.M, self.S["R"]
        z = self.hand_lokal(side, (0.035, -(R + 0.05), M["C"][2] - 0.62 * R))
        e = self.geste45(f, side, z, "zeigefinger", 8, 18, name="psst")
        self.gesicht_erlaubt.append((f, e, {"mund", "kopf"}))
        self.stoss(f + 4, "rumpf", (6.0, 0.0, 0.0), 22, "beule")
        return e

    def g_an_brust(self, f, **kw):
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        z = self.hand_lokal(side, (0.05, -0.23, self.M["schulter"][2] - 0.12))
        return self.geste45(f, side, z, "flach", 9, 20, name="an_brust")

    def g_ans_herz(self, f, was=None, **kw):
        side = next(iter(self.haelt), None) if was is None else next((s for s, r in self.haelt.items() if getattr(r, "name45", None) == was), None)
        if side is None:
            return self.g_an_brust(f)
        z = self.hand_lokal(side, (0.07, -0.24, self._halte_z(side, self.M["schulter"][2] - 0.15)))
        self.stoss(f + 4, "kopf", (-4.0, 0.0, 6.0), 30, "beule")
        return self.geste45(f, side, z, "halten", 12, 30, name="ans_herz", ruhe_form="halten")

    def g_offen(self, f, **kw):
        M = self.M
        e = f
        for side in [s for s in "LR" if s not in self.haelt]:
            z = self.hand_lokal(side, (M["schulter"][0] + 0.20, -0.14, M["schulter"][2] - 0.10))
            e = self.geste45(f + (0 if side == "L" else 1), side, z, "offen", 7, 16, name="offen", gewicht=False)
        self.stoss(f + 1, "rumpf", (-4.0, 0.0, 0.0), 12, "nicken")
        return e

    def g_abwehren(self, f, **kw):
        M = self.M
        e = f
        for side in [s for s in "LR" if s not in self.haelt]:
            z = self.hand_lokal(side, (M["schulter"][0] + 0.10, -0.24, M["schulter"][2] - 0.06))
            e = self.geste45(f + (0 if side == "L" else 2), side, z, "flach", 7, 14, name="abwehren", gewicht=False)
            for i in range(2):
                self.stoss(f + 8 + i * 6, f"hand.{side}", (0.018 if i % 2 else -0.018, 0.0, 0.0), 6, "beule")
        return e

    def _vor_brust(self, side, hoch=-0.03):
        """Hand vor der eigenen Brust (fuer enge Reihen: neben dem Kopf waere sie hinter dem Kopf des Nachbarn)."""
        M = self.M
        return self.hand_lokal(side, (0.11, -0.33, M["schulter"][2] + hoch))

    def g_zwei(self, f, eng=False, **kw):
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        ziel = self._vor_brust(side) if eng else self._neben_kopf(side, 0.21, 0.02)
        e = self.geste45(f, side, ziel, "zwei", 8, 26, name="zwei")
        self.stoss(f + 12, f"hand.{side}", (0.0, 0.016, 0.0), 6, "beule")
        if eng:
            self.stoss(f + 2, "rumpf", (6.0, 0.0, 0.0), 30, "beule")
        return e

    def g_kopf_kratzen(self, f, **kw):
        """Verlegen: Hand an den Hinterkopf (liegt hoch - auch hinter Sitzenden zu sehen). Beruehrt den Kopf mit Absicht."""
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        M, R = self.M, self.S["R"]
        ziel = self.hand_lokal(side, (R * 0.95, 0.03, M["C"][2] + 0.42 * R))
        e = self.geste45(f, side, ziel, "flach", 9, 22, name="kopf_kratzen")
        for i in range(3):
            self.stoss(f + 11 + i * 5, f"hand.{side}", (0.0, 0.012 if i % 2 else -0.012, 0.0), 5, "beule")
        self.stoss(f + 4, "kopf", (6.0, 0.0, 5.0 if side == "L" else -5.0), 26, "beule")
        self.gesicht_erlaubt.append((f, e, {"kopf"}))
        return e

    def g_zeigefinger(self, f, eng=False, **kw):
        side = self.freie_hand(self.kamera_hand(f))
        if side is None:
            return f
        ziel = self._vor_brust(side, 0.0) if eng else self._neben_kopf(side, 0.19, -0.10)
        e = self.geste45(f, side, ziel, "zeigefinger", 8, 18, name="zeigefinger")
        for i in range(2):
            self.stoss(f + 9 + i * 6, f"hand.{side}", (0.014 if i % 2 else -0.014, 0.0, 0.0), 6, "beule")
        return e

    def g_verbeugen(self, f, **kw):
        self.stoss(f, "rumpf", (15.0, 0.0, 0.0), 20, "nicken")
        self.stoss(f + 2, "kopf", (8.0, 0.0, 0.0), 18, "nicken")
        self.ereignisse.append((f, "verbeugen"))
        return f + 30

    def g_stups(self, f, ziel=None, **kw):
        side = self.freie_hand(self.hand_seite(f, ziel[:2]))
        if side is None:
            return f
        z = self.hand_zu(side, ziel, f + 6, reich=0.84)
        return self.geste45(f, side, z, "flach", 6, 5, art="zack", name="stups")

    def g_wegsehen(self, f, ziel=None, **kw):
        w = self.winkel_zu(f, ziel[:2]) if ziel else 20.0
        self.kopf.setze(f, (4.0, -22.0 if w > 0 else 22.0, 0.0), self.T(10), "weich").setze(f + 26, (0.0, 0.0, 0.0), self.T(12), "weich")
        return f + 36

    def g_strauss_ansehen(self, f, **kw):
        side = next(iter(self.haelt), None)
        if side is None:
            return f
        z = self.hand_lokal(side, (0.09, -0.27, self._halte_z(side, self.M["schulter"][2] - 0.10)))
        self.kopf.setze(f, (14.0, 8.0 if side == "L" else -8.0, 0.0), self.T(10), "sanft").setze(f + 34, (0.0, 0.0, 0.0), self.T(10), "sanft")
        return self.geste45(f, side, z, "halten", 10, 24, name="ansehen", ruhe_form="halten")

    def g_streuen(self, f, **kw):
        side = self.freie_hand()
        if side is None:
            return f
        M = self.M
        vor = self.hand_lokal(side, (M["huefte"][0] + 0.14, -(self.sitz_zurueck + 0.20), self.S["hueft_z"] + 0.10))
        e = self.geste45(f, side, vor, "offen", 8, 6, art="schwung4", name="streuen")
        return e

    def g_nicken(self, f, **kw):
        self.stoss(f, "kopf", (7.0, 0.0, 0.0), 9, "nicken")
        self.stoss(f + 10, "kopf", (5.0, 0.0, 0.0), 9, "nicken")
        return f + 20

    # ------------------------------------------------------------------ Reaktionen und Lachen
    def reaktion45(self, f, art, staerke=1.0):
        """Reaktion mit der eigenen Verzoegerung der Figur; Koerper je nach Art und Figur verschieden."""
        fr = f + self.verzug
        stimmung = {"geruehrt": "gluecklich"}.get(art, art)
        try:
            self.ausdruck(fr, stimmung, stark=art in ("ueberrascht", "geschockt", "aengstlich"))
        except KeyError:
            self.ausdruck(fr, "neutral")
        sitzt = self.sitz.bei(fr)[0] > 0.5
        if art in ("ueberrascht", "geschockt"):
            if self.cid == "gerda":
                self.ueberrascht44_frei(fr, staerke)
            elif self.cid == "max" and not sitzt:
                self.stoss(fr, "huefte", (0.0, 0.024 * staerke, 0.0), 8, "beule")
                self.stoss(fr, "rumpf", (-9.0 * staerke, 0.0, 0.0), 12, "nicken")
            else:
                self.stoss(fr, "rumpf", (-5.0 * staerke, 0.0, 0.0), 12, "nicken")
                self.stoss(fr, "kopf", (-4.0 * staerke, 0.0, 0.0), 12, "nicken")
        elif art in ("verlegen", "beschaemt"):
            self.stoss(fr, "kopf", (9.0, 0.0, 5.0 if self.cid != "brandt" else 0.0), 26, "beule")
            if self.cid == "max":
                self.stoss(fr + 2, "huefte", (0.012, 0.0, 0.0), 20, "beule")
        elif art in ("skeptisch", "frech"):
            self.stoss(fr, "kopf", (0.0, 0.0, 8.0 if self.cid in ("lea", "max") else 4.0), 28, "beule")
        elif art in ("begeistert", "gluecklich", "geruehrt", "freundlich"):
            if self.cid == "max" and not sitzt and art == "begeistert":
                self.stoss(fr, "huefte", (0.0, 0.02, 0.0), 8, "beule")
            self.stoss(fr, "kopf", (-3.0, 0.0, 6.0 if self.cid in ("lea", "gerda") else 2.0), 24, "beule")
        elif art in ("aengstlich", "besorgt"):
            self.stoss(fr, "rumpf", (-4.0, 0.0, 0.0), 14, "nicken")
        self.ereignisse.append((fr, f"reaktion_{art}"))
        return fr

    def ueberrascht44_frei(self, f, staerke=1.0):
        frei = tuple(s for s in "LR" if s not in self.haelt)
        if self.cid == "gerda" and frei:
            M, S = self.M, self.S
            side = frei[0]
            wange = self.hand_lokal(side, (S["R"] * 0.92, -0.08, M["C"][2] - 0.40 * S["R"]))
            e = self.geste45(f, side, wange, "flach", 7, 22, name="hand_an_wange")
            self.gesicht_erlaubt.append((f, e, {"kopf"}))
        self.stoss(f, "rumpf", (-7.0 * staerke, 0.0, 0.0), 16, "nicken")
        self.stoss(f, "kopf", (-5.0 * staerke, 0.0, 0.0), 16, "nicken")

    def lachen45(self, f, dauer=40, staerke=1.0, blick_zu=None):
        """Lachen in zwei Wellen (erst stark, kurze Pause, kleiner Nachlacher), Kopf erst zurueck, dann vor."""
        fr = f + self.verzug
        self.ausdruck(fr - 2, "lachend")
        self._lach_koerper(fr, int(dauer * 0.6), staerke)
        nach = fr + int(dauer * 0.6) + self.rnd.randint(5, 10)
        self.stoesse.append((nach, "rumpf", (1.6 * staerke, 0.0, 0.0), int(dauer * 0.4), "lachen"))
        self.stoss(nach, "kopf", (4.0, 0.0, 0.0), int(dauer * 0.4), "nicken")
        if blick_zu is not None:
            self.blick(fr + 8, blick_zu)
        self.ereignisse.append((fr, "lachen"))
        return nach + int(dauer * 0.4)

    def _lach_koerper(self, f, dauer, staerke):
        """Koerper beim Lachen ohne Hand vor dem Mund (Leas Hand-vor-dem-Mund aus 4.3 verdeckte das Gesicht)."""
        s = staerke * self.stil["reaktion"]
        if self.cid == "max":
            self.stoss(f, "rumpf", (10.0 * s, 0.0, 0.0), self.T(14), "nicken")
            self.stoesse.append((f + 4, "rumpf", (3.0 * s, 0.0, 0.0), dauer, "lachen"))
            self.stoss(f + 2, "kopf", (-8.0 * s, 0.0, 3.0), dauer, "nicken")
        elif self.cid == "lea":
            self.stoesse.append((f + 3, "rumpf", (1.4 * s, 0.0, 0.0), dauer, "lachen"))
            self.stoss(f + 2, "kopf", (-3.0, 0.0, 8.0 * s), dauer, "nicken")
        elif self.cid == "brandt":
            self.stoesse.append((f, "rumpf", (1.2 * s, 0.0, 0.0), dauer, "lachen"))
            for i in range(2):
                self.stoss(f + i * 9, "kopf", (3.5 * s, 0.0, 0.0), 8, "nicken")
        else:
            self.stoesse.append((f + 2, "rumpf", (2.8 * s, 0.0, 0.0), dauer, "lachen"))
            self.stoss(f, "kopf", (-9.0 * s, 0.0, 2.0), dauer, "nicken")


GESTEN = {n[2:]: n for n in dir(Darsteller45) if n.startswith("g_")}


# --------------------------------------------------------------------------- Glieder-Schutz (nach dem Backen)
def _achsen(rig, pb):
    """Weltachsen, in denen die 'location' eines Posenknochens wirkt."""
    ruhe = pb.bone.matrix_local.to_3x3()
    if pb.parent is not None:
        return rig.matrix_world.to_3x3() @ pb.parent.matrix.to_3x3() @ pb.parent.bone.matrix_local.to_3x3().inverted() @ ruhe
    return rig.matrix_world.to_3x3() @ ruhe


def _huelle(werte, f0, f1, breite=6):
    """Weiche Huelle ueber Korrekturen je Bild (Vektor): jeder Wert wirkt mit Kosinus-Fenster auf +-breite Bilder."""
    out = {}
    for f in range(f0, f1 + 1):
        best = None
        for g in range(f - breite, f + breite + 1):
            v = werte.get(g)
            if v is None:
                continue
            w = 0.5 + 0.5 * math.cos(math.pi * (g - f) / (breite + 1))
            c = v * w
            if best is None or c.length > best.length:
                best = c
        if best is not None and best.length > 1e-5:
            out[f] = best
    return out


def _addiere(rig, knochen, f, lokal):
    pfad = f'pose.bones["{knochen}"].location'
    for fc in fcurves_of(rig):
        if fc.data_path != pfad:
            continue
        for kp in fc.keyframe_points:
            if int(round(kp.co[0])) == f:
                kp.co[1] += lokal[fc.array_index]
                kp.handle_left[1] += lokal[fc.array_index]
                kp.handle_right[1] += lokal[fc.array_index]
                break


def _streckung(rig):
    pb, mw = rig.pose.bones, rig.matrix_world
    Lb = pb["leg_upper.L"].length + pb["leg_lower.L"].length
    La = pb["arm_upper.L"].length + pb["arm_lower.L"].length
    out = {}
    for s in "LR":
        out["bein", s] = (mw @ pb[f"ik_foot.{s}"].head - mw @ pb[f"leg_upper.{s}"].head, Lb)
        out["arm", s] = (mw @ pb[f"arm_upper.{s}"].head - mw @ pb[f"ik_hand.{s}"].head, La)
    return out


def glieder_messen(darsteller, scene, f0, f1, schritt=1):
    """Je Figur: groesste Streckung von Beinen und Armen (Anteil der Gliedlaenge) und die Bilder ueber 100 %."""
    erg = {d.cid: {"bein_max": 0.0, "arm_max": 0.0, "bein_ueber": [], "arm_ueber": []} for d in darsteller}
    for f in range(f0, f1 + 1, schritt):
        scene.frame_set(f)
        for d in darsteller:
            for (teil, s), (v, L) in _streckung(d.rig).items():
                k = v.length / L
                e = erg[d.cid]
                e[f"{teil}_max"] = max(e[f"{teil}_max"], k)
                if k > 1.0:
                    e[f"{teil}_ueber"].append(f)
    for e in erg.values():
        e["bein_max"], e["arm_max"] = round(e["bein_max"], 3), round(e["arm_max"], 3)
        e["bein_ueber"], e["arm_ueber"] = sorted(set(e["bein_ueber"])), sorted(set(e["arm_ueber"]))
    return erg


def glieder_schuetzen(darsteller, scene, f0, f1, grenze=0.985, runden=4):
    """Becken zum Fuss ruecken, wenn ein Bein ueberstreckt waere; Handziel zur Schulter, wenn ein Arm ueberstreckt waere.
    Alle Figuren in einem Durchlauf je Runde; ab der zweiten Runde nur noch die Umgebung der korrigierten Bilder.
    Gibt je Figur {'bein': korrigierte Bilder, 'arm': ..., 'runden': n} zurueck."""
    log = {d.cid: {"bein": 0, "arm": 0, "runden": 0} for d in darsteller}
    frames = list(range(f0, f1 + 1))
    for runde in range(runden):
        roh = {d.cid: {"bein": {}, "L": {}, "R": {}} for d in darsteller}
        for f in frames:
            scene.frame_set(f)
            for d in darsteller:
                c = Vector((0.0, 0.0, 0.0))
                for (teil, s), (v, L) in _streckung(d.rig).items():
                    if v.length <= grenze * L:
                        continue
                    k = v.normalized() * (v.length - grenze * L + 0.002)
                    if teil == "bein":
                        c += k
                    else:
                        roh[d.cid][s][f] = k
                if c.length > 1e-5:
                    roh[d.cid]["bein"][f] = c
        plan = {}
        for d in darsteller:
            r = roh[d.cid]
            if not (r["bein"] or r["L"] or r["R"]):
                continue
            log[d.cid]["runden"] = runde + 1
            log[d.cid]["bein"] += len(r["bein"])
            log[d.cid]["arm"] += len(r["L"]) + len(r["R"])
            for f, v in _huelle(r["bein"], f0, f1).items():
                plan.setdefault(f, []).append((d, "hips", v))
            for s in "LR":
                for f, v in _huelle(r[s], f0, f1, 4).items():
                    plan.setdefault(f, []).append((d, f"ik_hand.{s}", v))
        if not plan:
            break
        for f in sorted(plan):
            scene.frame_set(f)
            for d, knochen, v in plan[f]:
                _addiere(d.rig, knochen, f, _achsen(d.rig, d.rig.pose.bones[knochen]).inverted() @ v)
        for d in darsteller:
            for fc in fcurves_of(d.rig):
                fc.update()
        nah = set()
        for f in plan:
            nah.update(range(max(f0, f - 8), min(f1, f + 8) + 1))
        frames = sorted(nah)
    return log


def drehrate(d, f0, f1):
    """Groesste Koerperdrehung je Bild (Grad) und die Bilder ueber 11 Grad."""
    werte = [(f, abs(wrap(d.dreh.bei(f)[0] - d.dreh.bei(f - 1)[0]))) for f in range(f0 + 1, f1 + 1)]
    return {"max_grad_je_bild": round(max(w for _, w in werte), 1), "ueber_11": [f for f, w in werte if w > 11.0]}


Kurve = Kurve
Pfad, facing, richtung_von = Pfad, facing, richtung_von
