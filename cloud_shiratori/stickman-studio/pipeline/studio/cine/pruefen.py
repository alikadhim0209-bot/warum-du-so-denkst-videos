"""pruefen.py - Kamera-, Figuren- und Kompositionspruefung aus pruefung/kamera_<id>.json (System-Python).

    python pipeline/studio/cine/pruefen.py <produktionsordner> [s01 s02 ...]

Meldet (nichts wird schoengerechnet; jede Meldung muss am Bild angesehen werden):
  ruck        Kamera aendert ihre Geschwindigkeit sprunghaft (ausserhalb gewollter Schnitte)
  untertitel  ein Kopf ragt in die Untertitelzone (y 1450..1660 von 1920, mittig)
  anschnitt   ein grosser Teil eines Kopfes ist am Bildrand abgeschnitten (laenger als 0,3 s)
  verdeckt    ein Kopf ist laenger als 0,5 s von einem fremden Objekt verdeckt
  kollision   etwas liegt naeher als 30 cm vor der Linse
  ruhig       Kamera steht in der ganzen Einstellung still (nur Hinweis - Ruhe kann gewollt sein)
"""
import json
import math
import sys
from pathlib import Path

UT = (1450 / 1920, 1660 / 1920)
HUT = 1.25


def _winkel(a, b):
    s = sum(x * y for x, y in zip(a, b))
    return math.degrees(math.acos(max(-1.0, min(1.0, s))))


def _gruppen(bilder, mindest=1):
    out = []
    for b in sorted(bilder):
        if out and b - out[-1][1] <= 2:
            out[-1][1] = b
        else:
            out.append([b, b])
    return [(a, b) for a, b in out if b - a + 1 >= mindest]


def pruefe(daten):
    B, schnitte = daten["bilder"], set(daten["schnitte"])
    bef = []
    v = []            # (Positions-Geschwindigkeit m/Bild, Dreh-Geschwindigkeit Grad/Bild)
    for i in range(1, len(B)):
        if B[i]["f"] in schnitte:
            v.append(None)
            continue
        v.append((math.dist(B[i]["ort"], B[i - 1]["ort"]), _winkel(B[i]["blick"], B[i - 1]["blick"])))
    rucke = []
    for i in range(1, len(v)):
        if v[i] is None or v[i - 1] is None:
            continue
        dp, dd = abs(v[i][0] - v[i - 1][0]), abs(v[i][1] - v[i - 1][1])
        abstand = 1.0
        if dd > 0.9 or dp > max(0.12, 0.6 * max(v[i][0], v[i - 1][0]) + 0.05) * abstand:
            rucke.append(B[i + 1]["f"])
    for a, b in _gruppen(rucke):
        bef.append({"art": "ruck", "von": a, "bis": b})
    ut, an, vd, koll = {}, {}, {}, []
    for e in B:
        if "nah" in e:
            koll.append(e["f"])
        for cid, k in e["koepfe"].items():
            x, y, rx, ry = k["x"], k["y"], k["rx"], k["ry"]
            if y + ry * 0.85 > UT[0] and y - ry * 0.85 < UT[1] and x + rx > 0.12 and x - rx < 0.88:
                ut.setdefault(cid, []).append(e["f"])
            ax, ay = rx * HUT, ry * HUT        # Muetze/Brille/Haare stehen ueber den Kopfkreis hinaus
            sicht_x = max(0.0, min(1.0, x + ax) - max(0.0, x - ax)) / max(1e-6, 2 * ax)
            sicht_y = max(0.0, min(1.0, y + ay) - max(0.0, y - ay)) / max(1e-6, 2 * ay)
            if 0.12 < sicht_x * sicht_y < 0.72:
                an.setdefault(cid, []).append(e["f"])
            if k.get("verdeckt"):
                vd.setdefault(cid, []).append(e["f"])
    for art, d, mind in (("untertitel", ut, 3), ("anschnitt", an, 9), ("verdeckt", vd, 15)):
        for cid, liste in d.items():
            for a, b in _gruppen(liste, mind):
                bef.append({"art": art, "figur": cid, "von": a, "bis": b})
    for a, b in _gruppen(koll, 2):
        bef.append({"art": "kollision", "von": a, "bis": b})
    if v and sum(x[0] + x[1] / 20 for x in v if x) < 0.02:
        bef.append({"art": "ruhig", "von": 1, "bis": daten["n"]})
    return bef


def main():
    prod = Path(sys.argv[1])
    ids = sys.argv[2:] or sorted(p.stem.split("_")[1] for p in (prod / "pruefung").glob("kamera_s*.json"))
    alles = {}
    for eid in ids:
        p = prod / "pruefung" / f"kamera_{eid}.json"
        if not p.exists():
            print(eid, "keine Messung")
            continue
        bef = pruefe(json.loads(p.read_text(encoding="utf-8")))
        alles[eid] = bef
        kurz = ", ".join(f"{b['art']}{'(' + b['figur'] + ')' if 'figur' in b else ''} {b['von']}-{b['bis']}" for b in bef)
        print(eid, len(bef), "Befunde" if bef else "Befunde", "|", kurz[:600])
    (prod / "pruefung" / "kamera_befunde.json").write_text(json.dumps(alles, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
