"""Bewegung Version 4.1. Braucht bpy.

Baut auf motion4 auf (Rennen, Schritt, weiche Betonungen, Handformen, Brauen) und verbessert:
- Gewicht: im Stand leicht gebeugte Knie (Huefte 1,2 cm tiefer), deutlichere Gewichtsverlagerung (2-3 cm), dabei
  kippt das Becken zum Standbein, Schultern und Kopf gleichen gegenlaeufig aus (Kontrapost) - statt nur seitlich zu
  rutschen wie in V4.
- Reaktionen: reagiere() setzt Ausdruck und Koerperreaktion mit natuerlicher Verzoegerung (4-8 Bilder nach dem Ausloeser),
  zuhoeren() laesst eine Figur beim Sprechen der anderen leicht mitnicken, lachen() schuettelt Oberkoerper und Schultern.
- Keine abrupten Wechsel: nach dem Backen werden Huefte, Rumpf, Kopf und Haende sanft geglaettet (Binomialfilter ueber
  5 Bilder, Fuesse bleiben exakt), dazu die weiche Bewegungsart 'schwung4' aus motion4.
- Gesicht und Haende mit den Formenlisten von 4.1 (gesicht41, hand41).
"""
import math

import bpy
from mathutils import Vector, noise

from .. import motion as m1
from ..bl_utils import fcurves_of, new_action, set_interpolation
from ..v3 import motion3 as m3
from ..v3.motion3 import FPS, Kurve, _glatt, wrap
from ..v4 import motion4 as m4
from . import gesicht41, hand41

GLAETTEN = ('pose.bones["hips"]', 'pose.bones["torso"]', 'pose.bones["head"]', 'pose.bones["ik_hand.')


class Darsteller41(m4.Darsteller4):
    def __init__(self, fig, seed=1, lebendig=1.0, knie=0.012):
        super().__init__(fig, seed, lebendig)
        self.knie = knie
        self.reaktionen = []

    # ------------------------------------------------------------------ Gewicht
    def _gewicht_plan(self, f0, f1):
        self._gw = []
        f, seite = f0 + self.rnd.randint(10, 36), self.rnd.choice((-1, 1))
        while f < f1:
            if not any(ph["fs"] - 14 <= f <= ph["fe"] + 24 for ph in self.gehen_phasen + self.lauf_phasen):
                self._gw.append((f, seite * self.rnd.uniform(0.018, 0.028)))
                seite = -seite
            f += self.rnd.randint(70, 130)

    def _gewicht_bei(self, f):
        cur = 0.0
        for fk, ziel in self._gw:
            if f <= fk:
                break
            cur = cur + (ziel - cur) * _glatt(min(1.0, (f - fk) / 30.0))
        frei = 1.0 - max(self._gehgewicht(f), self._schrittgewicht(f))
        return cur * frei

    def _schrittgewicht(self, f):
        """1 waehrend eines Fusszugs (Schritt, Umdrehen), sonst 0 - dann keine Gewichtsverlagerung."""
        for side in "LR":
            for z in self.zuege[side]:
                if z["f0"] - 8 <= f <= z["f1"] + 8:
                    return 1.0
        return 0.0

    # ------------------------------------------------------------------ Reaktionen
    def ausdruck(self, frame, stimmung, stark=False, nicken=0.0, **kw):
        """Wie in V4 (Brauen zuerst, Mund ein Bild spaeter), aber mit der eigenen Mimik der Figur (gesicht41)."""
        rig = self.rig
        a, b, m, ex, bl, bh, bk = gesicht41.stimmung_der_figur(rig, stimmung)
        gesicht41.setze_gesicht41(rig, frame=frame - 2, brauen=kw.get("brauen", b))
        self.brauen.setze(frame - 3, (kw.pop("brauen_hoch", bh), kw.pop("brauen_kipp", bk)), 6, "schwung4")
        if stark:
            gesicht41.setze_gesicht41(rig, frame=frame - 1, augen="schlitz")
        mund_vorher = gesicht41.MUND[self._jetzt("mund", frame - 1)]
        gesicht41.setze_gesicht41(rig, frame=frame, stimmung=stimmung, **kw)
        neu = gesicht41.MUND[self._jetzt("mund", frame)]
        if neu != mund_vorher and "mund" not in kw:
            gesicht41.set_face41(rig, frame=frame, mund=mund_vorher)
            gesicht41.set_face41(rig, frame=frame + 1, mund=neu)
        if nicken:
            self.akzent(frame, nicken)

    def reagiere(self, ausloeser, stimmung, verzoegerung=6, koerper=None, staerke=1.0, **kw):
        """Reaktion auf etwas, das in Bild 'ausloeser' passiert: kommt nach der Reaktionszeit (4-8 Bilder).
        koerper: 'schreck' (zurueckzucken), 'freude' (kurz in die Knie und hoch), 'ducken' (Kopf einziehen), None."""
        f = ausloeser + verzoegerung
        self.ausdruck(f, stimmung, stark=koerper == "schreck", **kw)
        if koerper == "schreck":
            self.stoss(f - 1, "rumpf", (-7 * staerke, 0, 0), 12, "nicken")
            self.stoss(f - 1, "kopf", (-5 * staerke, 0, 0), 12, "nicken")
            self.stoss(f, "huefte", (0, -0.012 * staerke, 0.010 * staerke), 10, "nicken")
        elif koerper == "freude":
            self.stoss(f, "huefte", (0, -0.020 * staerke, 0), 8, "nicken")
            self.stoss(f + 8, "rumpf", (-4 * staerke, 0, 0), 10, "nicken")
        elif koerper == "ducken":
            self.stoss(f, "kopf", (8 * staerke, 0, 0), 20, "nicken")
            self.stoss(f, "huefte", (0, -0.015 * staerke, 0), 20, "nicken")
        self.reaktionen.append((ausloeser, f, stimmung, koerper))
        return f

    def zuhoeren(self, sprecher_woerter, bild_von_zeit, staerke=0.45, verzoegerung=6, nur_lange=True):
        """Mitnicken beim Zuhoeren: kleines weiches Nicken kurz nach betonten Woertern der sprechenden Figur."""
        for w in sprecher_woerter:
            if nur_lange and len(w["w"].strip(".,!?")) < 5:
                continue
            f = bild_von_zeit(w["start"]) + verzoegerung
            self.stoesse.append((f, "kopf", (2.6 * staerke, 0.0, 0.0), 12, "nicken"))

    def lachen(self, frame, dauer=36, staerke=1.0):
        """Lachen mit dem ganzen Koerper: Oberkoerper und Schultern schuetteln, Kopf leicht nach hinten."""
        self.stoesse.append((frame, "rumpf", (2.6 * staerke, 0.0, 0.0), dauer, "lachen"))
        self.stoesse.append((frame, "kopf", (-6.0 * staerke, 0.0, 2.0 * staerke), dauer, "nicken"))
        for side in "LR":
            self.stoesse.append((frame, f"hand.{side}", (0.0, 0.012 * staerke, 0.0), dauer, "lachen"))

    def _stoss_bei(self, f, kanal):
        """Impulse auf einen Kanal. Alle Arten setzen weich ein (keine Spruenge): 'beule', 'nicken'/'takt' (sin^2 mit
        kleinem Rueckschwung), 'lachen' (schnelles Schuetteln mit weicher Huelle), 'nachschwingen' (in 3 Bildern ein)."""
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
            elif art == "lachen":
                if t > dauer:
                    continue
                k = _glatt(min(1.0, t / 4.0)) * _glatt(min(1.0, (dauer - t) / 8.0)) * math.sin(2 * math.pi * t / 7.0)
            else:
                k = _glatt(min(1.0, t / 3.0)) * math.exp(-3.0 * t / dauer) * math.sin(3.0 * math.pi * t / dauer) * 1.6
            for i in range(3):
                out[i] += werte[i] * k
        return out

    def handform(self, frame, side, form):
        if form not in hand41.HANDFORMEN:
            raise ValueError(f"unbekannte Handform {form}")
        self.handformen.append((frame, side, form))

    def mund_spur(self, bilder):
        for e in bilder:
            gesicht41.set_face41(self.rig, frame=e["bild"], mund=e["mund"])

    # ------------------------------------------------------------------ Backen
    def backen(self, f0, f1):
        rig, pb = self.rig, self.rig.pose.bones
        if rig.animation_data is None or rig.animation_data.action is None:
            new_action(rig, f"ACT_spiel_{self.cid}")
        self._gewicht_plan(f0, f1)
        sd = self.seed * 7.31
        L = self.lebendig
        for f in range(f0, f1 + 1):
            x, y = self.pos_bei(f)
            h = self.dreh.bei(f)[0]
            rig.location = (x, y, self.z0)
            rig.keyframe_insert("location", frame=f)
            rig.rotation_euler = (0.0, 0.0, math.radians(h))
            rig.keyframe_insert("rotation_euler", frame=f)
            c, sn = math.cos(-math.radians(h)), math.sin(-math.radians(h))
            for side in "LR":
                fx, fy, fh, hoch, kipp = self.fuss_bei(side, f)
                lx, ly = (fx - x) * c - (fy - y) * sn, (fx - x) * sn + (fy - y) * c
                an = self.anker[side]
                m1._loc(pb[f"ik_foot.{side}"], f, rechts=lx - an[0], hoch=hoch, vor=-(ly - an[1]))
                m1._rot(pb[f"ik_foot.{side}"], f, nicken=kipp, drehen=wrap(fh - h))
            gh, gr, gk, ghand = self._gehschicht(f)
            gw = self._gewicht_bei(f)
            t = f / FPS
            atmen = math.sin(2 * math.pi * t / 3.6 + sd)
            nz = lambda i, frq: noise.noise(Vector((t * frq, sd + i * 3.7, 0.5)))
            bewegt = max(self._gehgewicht(f), self._schrittgewicht(f))
            ruhe = 1.0 - 0.6 * bewegt
            knie = self.knie * (1.0 - bewegt)
            # Huefte: weiche Knie, Gewicht zum Standbein, Becken kippt zum Standbein (Kontrapost)
            b = self.huefte.bei(f)
            st = self._stoss_bei(f, "huefte")
            m1._loc(pb["hips"], f, rechts=b[0] + gh[0] + gw + st[0],
                    hoch=b[1] + gh[1] - knie - abs(gw) * 0.22 + 0.0035 * atmen * L * ruhe + st[1], vor=b[2] + gh[2] + st[2])
            m1._rot(pb["hips"], f, kippen=gw * 150.0)
            # Rumpf: gleicht das Becken aus, Schultern kippen leicht gegenlaeufig
            b = self.rumpf.bei(f)
            st = self._stoss_bei(f, "rumpf")
            m1._rot(pb["torso"], f, nicken=b[0] + gr[0] + (0.8 * atmen + 0.8 * nz(1, 0.35)) * L * ruhe + st[0],
                    drehen=b[1] + gr[1] + 1.4 * nz(2, 0.25) * L * ruhe + st[1],
                    kippen=b[2] + gr[2] - gw * 230.0 + 0.8 * nz(3, 0.3) * L * ruhe + st[2])
            # Kopf: haelt sich gerade (gleicht Schultern aus), Rauschen, weiche Betonungen
            b = self.kopf.bei(f)
            st = self._stoss_bei(f, "kopf")
            m1._rot(pb["head"], f, nicken=b[0] + gk[0] + 1.3 * nz(4, 0.45) * L + st[0],
                    drehen=b[1] + gk[1] + 2.0 * nz(5, 0.3) * L + st[1],
                    kippen=b[2] + gk[2] + gw * 120.0 + 1.6 * nz(6, 0.4) * L + st[2])
            # Haende
            for side, s in (("L", 1), ("R", -1)):
                b = self.hand[side].bei(f)
                st = self._stoss_bei(f, f"hand.{side}")
                aktiv = min(1.0, (abs(b[0]) + abs(b[1]) + abs(b[2])) * 6)
                m1._loc(pb[f"ik_hand.{side}"], f,
                        rechts=b[0] + ghand[side][0] + 0.004 * nz(7 + s, 0.5) * L + st[0],
                        hoch=b[1] + ghand[side][1] + (0.003 + 0.008 * aktiv) * nz(9 + s, 0.8) * L + st[1] + knie * 0.6,
                        vor=b[2] + ghand[side][2] + (0.006 + 0.008 * aktiv) * nz(11 + s, 0.4) * L + st[2])
        for fc in fcurves_of(rig):
            if '["face"]["' in fc.data_path:
                continue
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
        schutz = [(ph["fs"] - 6, ph["fe"] + 6) for ph in self.gehen_phasen + self.lauf_phasen]
        glaetten(rig, f0, f1, schutz=schutz)
        for frame, side, form in sorted(self.handformen):
            if f0 - 10 <= frame <= f1:
                hand41.handform(rig, side, form, frame=max(f0, frame))
        pbf = rig.pose.bones["face"]
        for f in range(f0, f1 + 1):
            hb, kb = self.brauen.bei(f)
            puls = sum(s * 0.4 * math.sin(math.pi * (f - a) / 12.0) ** 2 for a, s in self.akzente4 if 0 <= f - a <= 12)
            pbf["brauen_hoch"] = max(-1.0, min(1.0, hb + puls))
            pbf["brauen_kipp"] = max(-1.0, min(1.0, kb))
            pbf.keyframe_insert('["brauen_hoch"]', frame=f)
            pbf.keyframe_insert('["brauen_kipp"]', frame=f)
        m4.brauen_weich(rig)


def glaetten(rig, f0, f1, gewichte=(1, 4, 6, 4, 1), schutz=()):
    """Sanftes Glaetten der gebackenen Kurven (Huefte, Rumpf, Kopf, Haende); Fuesse und Weg der Figur bleiben exakt.
    In 'schutz' (Geh- und Laufphasen) wird die Huefthoehe nicht geglaettet, sonst wuerden die Beine ueberstreckt."""
    n = len(gewichte) // 2
    summe = float(sum(gewichte))
    for fc in fcurves_of(rig):
        if not fc.data_path.startswith(GLAETTEN):
            continue
        huefte = fc.data_path == 'pose.bones["hips"].location'
        werte = {int(round(kp.co[0])): kp.co[1] for kp in fc.keyframe_points}
        if len(werte) < 5:
            continue
        neu = {}
        for f in werte:
            if f < f0 + n or f > f1 - n or (huefte and any(a <= f <= b for a, b in schutz)):
                continue
            nb = [werte.get(f + j, werte[f]) for j in range(-n, n + 1)]
            neu[f] = sum(w * v for w, v in zip(gewichte, nb)) / summe
        for kp in fc.keyframe_points:
            f = int(round(kp.co[0]))
            if f in neu:
                kp.co[1] = neu[f]
                kp.handle_left[1] = kp.handle_right[1] = neu[f]
        fc.update()


OFFEN = m4.OFFEN | {"breit"}


def blinzeln41(d, f0, f1):
    """Lidschlag wie motion4.blinzeln4, mit den Augenformen von 4.1."""
    rig, A = d.rig, gesicht41.AUGEN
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
brauen_weich = m4.brauen_weich
Kurve = Kurve
