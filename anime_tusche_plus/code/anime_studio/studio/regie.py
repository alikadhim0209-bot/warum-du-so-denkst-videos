"""regie.py - macht aus dem Szenenplan Zeiten, Bewegungsspuren, Mimik, Kamera und Effekte je Bild."""
import math
import random

from .bewegung import FPS, Spur, gelenke, mix, weich
from .figuren import AUSDRUCK

ABSTAND = dict(schlag=470, tritt=640)          # Abstand der Hüften, bei dem der Treffer sitzt
NAH = 560
UEBERGANG = 0.5


def baue_szene(sz, figuren, stimmen, start_x=None):
    """stimmen(wer, text, gefuehl) -> dict(datei, dauer, mund=[(offen, breit) je Bild])"""
    n = len(sz["figuren"])
    spur, mimik, reden, treffer = {}, {}, [], []
    for i, f in enumerate(sz["figuren"]):
        x = (start_x or {}).get(f, (i - (n - 1) / 2) * 1500)
        spur[f] = Spur(figuren[f], x, 1 if i < (n + 1) / 2 else -1)
        mimik[f] = [(0.0, "ruhig")]
    t, marken = 0.25, []

    def frei_ab(f, zeit):
        spur[f].warte_bis(zeit, "wache" if any(a[1] == f or a[2] == f for a in treffer) else "stehen")

    for b in sz["beats"]:
        f, s = b["wer"], spur[b["wer"]]
        andere = [o for o in sz["figuren"] if o != f]
        frei_ab(f, t)
        if b.get("gefuehl"):
            mimik[f].append((t, b["gefuehl"]))
        a = s.t
        if b["art"] == "rede":
            if andere:                          # Blickkontakt
                x, y = s.zustand(), spur[andere[0]].zustand()
                soll = 1 if y["x"] > x["x"] else -1
                if x["r"] != soll:
                    s.tu("drehen", richtung=soll)
                for o in andere:
                    if spur[o].zustand()["r"] == soll and spur[o].t <= s.t + 0.2:
                        frei_ab(o, a)
                        spur[o].tu("drehen", richtung=-soll)
            v = stimmen(f, b["text"], b.get("gefuehl") or "ruhig")
            t0, _ = s.tu("reden", dauer=v["dauer"] + 0.15)
            reden.append(dict(wer=f, t=t0 + 0.05, text=b["text"], **v))
        elif b["tun"] in ("schlag", "tritt"):
            z, d = spur[b["ziel"]], ABSTAND[b["tun"]]
            frei_ab(b["ziel"], a)
            xz, xa = z.zustand()["x"], s.zustand()["x"]
            r = 1 if xz > xa else -1
            if abs(abs(xz - xa) - d) > 90 or s.zustand()["r"] != r:
                s.tu("rennen" if abs(xz - xa) - d > 900 else "gehen", nach=xz - r * d)
                if s.zustand()["r"] != r:
                    s.tu("drehen", richtung=r)
            elif abs(abs(xz - xa) - d) > 4:     # Rest gleicht der Ausfallschritt aus
                pass
            t0, h = s.tu(b["tun"])
            rest = (xz - r * d) - s.teile[-1][1].z["x"]
            h.vor = h.vor + r * rest
            hit = t0 + h.treffer
            if z.zustand()["r"] == r:
                frei_ab(b["ziel"], max(z.t, hit - 1.0))
                z.tu("drehen", richtung=-r)
            vorlauf = 0.14 if b["reaktion"] == "block" else 0.02
            z.warte_bis(hit - vorlauf, "wache")
            z.tu(b["reaktion"])
            mimik[b["ziel"]] += [(hit, "ernst" if b["reaktion"] == "block" else "schmerz"), (hit + 1.0, "ernst")]
            mimik[f].append((max(a, t0 - 0.2), b.get("gefuehl") or "wut"))
            treffer.append((hit, f, b["ziel"], b["reaktion"], b["tun"]))
            t = max(t, z.t - 0.25)
        elif b["tun"] in ("gehen", "rennen", "springen"):
            z, w = s.zustand(), b.get("wohin")
            weit = dict(gehen=1300, rennen=2600, springen=820)[b["tun"]]
            if w in spur:
                o = spur[w].zustand()["x"]
                ziel = o - (1 if o > z["x"] else -1) * NAH
                if b["tun"] == "springen":
                    ziel = z["x"] + max(-900, min(900, ziel - z["x"]))
            else:
                ziel = z["x"] + (weit if w == "rechts" else -weit if w == "links" else 0)
            if abs(ziel - z["x"]) < 200 and b["tun"] != "springen":
                s.tu("stehen", dauer=0.6)
            else:
                s.tu(b["tun"], nach=ziel)
        elif b["tun"] == "drehen":
            s.tu("drehen")
        else:
            s.tu("stehen", dauer=b.get("dauer", 1.2))
        marken.append((a, s.t, b))
        t = max(t, s.t)
    dauer = max(t, max(s.t for s in spur.values())) + 0.45
    for s in spur.values():
        s.warte_bis(dauer)
    n = round(dauer * FPS)
    p = {f: [gelenke(s.haltung(i / FPS), figuren[f].masse) for i in range(n)] for f, s in spur.items()}
    return dict(szene=sz, bilder=n, dauer=n / FPS, punkte=p, reden=reden, treffer=treffer, marken=marken,
                mimik={f: mimikspur(sorted(m, key=lambda q: q[0]), [r for r in reden if r["wer"] == f], n, i) for i, (f, m) in enumerate(mimik.items())},
                ereignisse=sorted((t, a, x, f) for f, s in spur.items() for t, a, x in s.ereignisse()) + [(t, "treffer_" + a, 0, f) for t, f, _, a, _ in treffer])


def mimikspur(marken, reden, n, saat):
    """Ausdruck weich überblendet, natürliches Blinzeln, Mund aus der Stimme."""
    z, aus = random.Random(saat * 7 + 3), []
    blinzeln, t = [], 1.0 + saat * 0.7
    while t < n / FPS:
        blinzeln.append(t)
        t += z.uniform(2.0, 4.2)
    for i in range(n):
        t = i / FPS
        j = max(k for k, m in enumerate(marken) if m[0] <= t + 1e-9)
        a, b = AUSDRUCK[marken[max(0, j - 1)][1]], AUSDRUCK[marken[j][1]]
        q = weich((t - marken[j][0]) / 0.2) if j else 1
        g = {k: mix(a[k], b[k], q) for k in b}
        for bl in blinzeln:
            g["lid"] *= 1 - max(0, 1 - abs(t - bl) / 0.085)
        for r in reden:
            k = round((t - r["t"]) * FPS)
            if 0 <= k < len(r["mund"]):
                g["offen"], br = r["mund"][k]
                g["breite"] *= br
            elif -4 < k < len(r["mund"]) + 4:
                g["offen"] = 0.0
        aus.append(g)
    return aus


# ---------- Kamera ----------
def kamera(sg, seite=16 / 9):
    """Einstellungen mit harten Schnitten (höchstens ca. 3 s), jede mit Zweck; innerhalb weiche Mitfahrt. Kein Zoom."""
    n, P, namen = sg["bilder"], sg["punkte"], list(sg["punkte"])
    schnitte = [dict(ab=0, art="totale", wer=None)]

    def schnitt(t, art, wer=None, bis=None):
        b = round(t * FPS)
        if b - schnitte[-1]["ab"] < 20:
            if b <= schnitte[-1]["ab"] + 2:
                schnitte[-1].update(art=art, wer=wer)
            return
        schnitte.append(dict(ab=b, art=art, wer=wer))

    for a, e, b in sg["marken"]:
        if b["art"] == "rede":
            arten = ["gespraech", "tief", "halbtotale"]
        elif b["tun"] in ("schlag", "tritt"):
            schnitt(a, "folgen", b["wer"])
            hit = next(h for h in sg["treffer"] if h[0] >= a and h[1] == b["wer"])[0]
            schnitt(hit - 0.55, "kampf")
            schnitt(hit + 0.5, "tief")
            continue
        elif b["tun"] in ("gehen", "rennen", "springen"):
            arten = ["folgen", "beine", "totale"] if b["tun"] != "springen" else ["tief", "totale"]
        else:
            arten = ["halbnah", "totale"]
        t, i = a, 0
        while t < e - 0.6 or i == 0:
            schnitt(t, arten[i % len(arten)], b["wer"])
            t += 2.6 if e - a > 3.4 else 9
            i += 1
    for s, f in zip(schnitte, schnitte[1:] + [dict(ab=n)]):
        s["bis"] = f["ab"]
    aus = []
    for s in schnitte:
        art, w = s["art"], s["wer"]
        hut = lambda f, i: P[f][min(n - 1, max(0, i))]["huefte"]
        alle = [hut(f, i)[0] for f in namen for i in range(s["ab"], s["bis"])]
        breit = {"totale": 1900, "halbtotale": 1350, "folgen": 1180, "beine": 900, "halbnah": 800, "tief": 1250, "gespraech": 1300, "kampf": 1500}[art]
        zwei = art in ("totale", "gespraech", "kampf", "tief", "halbtotale") and len(namen) > 1
        spanne = max(max(hut(f, i)[0] for f in namen) - min(hut(f, i)[0] for f in namen) for i in range(s["ab"], s["bis"]))
        if zwei and spanne < 3200:
            breit = max(breit, spanne + 760)
        elif zwei:
            zwei = False
        hoch = breit * seite
        y0 = {"beine": 520, "halbnah": 1010, "tief": hoch / 2 - 230, "kampf": hoch / 2 - 330}.get(art, min(hoch / 2 - 260, 900 + (hoch - 1700) * 0.2))
        cx, cy = None, y0
        for i in range(s["ab"], s["bis"]):
            if zwei:
                l = [hut(f, i)[0] for f in namen]
                zx = (min(l) + max(l)) / 2
                zy = max(0, max(hut(f, i)[1] for f in namen) - 700) * 0.4
            else:
                f = w or namen[0]
                zx = hut(f, i + 5)[0] + P[f][i]["r"] * breit * 0.08
                zy = max(0, hut(f, i)[1] - 700) * 0.5
            if cx is None:
                cx, cy = zx, y0 + zy
            cx, cy = mix(cx, zx, 0.16 if not zwei else 0.1), mix(cy, y0 + zy, 0.18)
            t, dx, dy = i / FPS, 0.0, 0.0
            for h in sg["treffer"]:             # Erschütterung klingt aus
                d = t - h[0]
                if 0 <= d < 0.45:
                    k = 26 * (1 - d / 0.45) ** 2
                    dx, dy = k * math.sin(d * 70), k * math.cos(d * 83)
            atem = 7 * math.sin(t * 0.9)        # minimale Handkamera, nie ganz starr
            aus.append([cx + dx + atem, cy + dy + 5 * math.cos(t * 0.7), breit, art])
        # Endlage der Mitfahrt darf die Figur nicht verlieren: prüft pruefung.py
    sg["schnitte"] = schnitte
    return aus


# ---------- Effekte ----------
def effekte(sg):
    """Ortsfeste Effekte mit Start und Dauer; der Zeichner rechnet sie aus Alter und Saat."""
    aus = []
    for t, art, x, f in sg["ereignisse"]:
        b = min(sg["bilder"] - 1, round(t * FPS))
        if art in ("rennschritt", "landung", "sprung"):
            aus.append(dict(art="staub", t=t, dauer=0.7 if art != "rennschritt" else 0.42, x=x, y=0, gr=1.5 if art == "landung" else 0.7, r=sg["punkte"][f][b]["r"]))
    for t, f, z, reak, tun in sg["treffer"]:
        p = sg["punkte"][f][min(sg["bilder"] - 1, round(t * FPS))]
        o = p["handv"] if tun == "schlag" else p["knoechelh"]
        aus.append(dict(art="treffer", t=t, dauer=0.32, x=o[0] + p["r"] * 40, y=o[1], gr=0.8 if reak == "block" else 1.2, r=p["r"]))
        aus.append(dict(art="bogen", t=t - 0.12, dauer=0.24, x=0, y=0, gr=1, r=p["r"], figur=f, punkt="handv" if tun == "schlag" else "knoechelh"))
    return aus


def montiere(teile):
    """Szenen zum Film: Übergänge liegen über den letzten/ersten Bildern, nichts steht still."""
    film, bild = [], 0
    for i, sg in enumerate(teile):
        kam, eff = kamera(sg), effekte(sg)
        film.append(dict(sg=sg, start=bild, kamera=kam, effekte=eff, uebergang=sg["szene"]["uebergang"] if i else None))
        bild += sg["bilder"]
    return film, bild
