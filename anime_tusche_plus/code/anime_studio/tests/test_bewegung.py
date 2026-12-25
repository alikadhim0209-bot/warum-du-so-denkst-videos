import math
import unittest

from studio.bewegung import FPS, Spur, gelenke, HANDLUNGEN
from studio.figuren import MASSE


def lauf(name, start=0, **p):
    s = Spur(None, start)
    s.tu("stehen", dauer=0.3)
    s.tu(name, **p)
    s.tu("stehen", dauer=0.4)
    n = int(s.t * FPS)
    return s, [gelenke(s.haltung(i / FPS), MASSE) for i in range(n)]


FAELLE = [("gehen", dict(nach=2000)), ("gehen", dict(nach=-1700)), ("gehen", dict(nach=700)), ("rennen", dict(nach=3600)), ("rennen", dict(nach=-2600)),
          ("springen", dict(nach=800)), ("springen", {}), ("schlag", {}), ("tritt", {}), ("block", {}), ("getroffen", {}), ("reden", dict(dauer=2)), ("drehen", {})]


class Bewegung(unittest.TestCase):
    def test_kein_rutschen(self):
        for name, p in FAELLE:
            _, b = lauf(name, **p)
            for a, c in zip(b, b[1:]):
                for f in ("fussv", "fussh"):
                    if a[f][1] < 0.5 and c[f][1] < 0.5:
                        self.assertLess(abs(a[f][0] - c[f][0]), 3.0, f"{name} {p}: {f} rutscht")

    def test_keine_spruenge(self):
        grenze = dict(tritt=260, schlag=320, block=220, getroffen=170, rennen=260, springen=300)   # Pixel je Bild, schnelle Handlungen dürfen mehr
        for name, p in FAELLE:
            _, b = lauf(name, **p)
            for i, (a, c) in enumerate(zip(b, b[1:])):
                for g in ("huefte", "brust", "kopf", "handv", "handh", "kniev", "knieh", "knoechelv", "knoechelh"):
                    d = math.dist(a[g], c[g])
                    self.assertLess(d, grenze.get(name, 135), f"{name} {p}: {g} springt um {d:.0f} bei Bild {i}")

    def test_knochen_bleiben_lang(self):
        for name, p in FAELLE:
            _, b = lauf(name, **p)
            for i, q in enumerate(b):
                if abs(q["r"]) < 0.6:
                    continue
                for s in "vh":
                    self.assertAlmostEqual(math.dist(q["leiste" + s], q["knie" + s]), MASSE["oberschenkel"], delta=1)
                    self.assertAlmostEqual(math.dist(q["knie" + s], q["knoechel" + s]), MASSE["unterschenkel"], delta=14, msg=f"{name} {p} Bild {i}")

    def test_ziel_und_flugphase(self):
        s, _ = lauf("gehen", nach=2000)
        self.assertAlmostEqual(s.zustand()["x"], 2000, delta=2)
        _, b = lauf("rennen", nach=3600)
        self.assertTrue(any(q["fussv"][1] > 5 and q["fussh"][1] > 5 for q in b), "Rennen ohne Flugphase")
        _, b = lauf("gehen", nach=2000)
        self.assertFalse(any(q["fussv"][1] > 12 and q["fussh"][1] > 12 for q in b), "Gehen darf nicht fliegen")

    def test_alle_handlungen_getestet(self):
        self.assertEqual(set(HANDLUNGEN) - {n for n, _ in FAELLE}, {"stehen", "wache"})


if __name__ == "__main__":
    unittest.main()
