"""Hintergrundleben Version 4.5: Passanten, die wirklich etwas TUN. Braucht bpy.

In 4.4 gab es zwei Passanten, von denen nur einer kurz zu sehen war. In 4.5 hat jede Hintergrundfigur eine Taetigkeit:
- schaufenster: kommt die Strasse entlang, bleibt vor einem Schaufenster stehen, beugt sich vor, zeigt auf etwas, nickt,
  geht weiter (das ist zugleich das 'Vorbeigehen').
- bank: sitzt auf einer Bank, schaut sich um, sieht auf die Uhr.
- gespraech: zwei stehen zusammen und unterhalten sich (abwechselnd reden mit Mundbewegung und Gesten, zuhoeren, nicken,
  lachen).
Alle reagieren auf Ereignisse: rennt jemand vorbei, drehen sie den Kopf und schauen hinterher; beim Hoehepunkt schauen
sie herueber.
Ort und Zeit werden GESUCHT (wie in 4.4 mit der Kameraspur): moeglichst lange im Hintergrund der gewaehlten
Einstellungen zu sehen, nie vor den Hauptfiguren, nie mit dem Kopf hinter einem Kopf, nie in einem Weg.
Danach wird mit Sichtstrahlen nachgemessen, was wirklich zu sehen ist.
"""
import math

import bpy
from mathutils import Vector

from ..v41 import gesicht41
from ..v42 import kamera42, strasse42
from ..v43 import leben43
from ..v44 import leben44
from .motion45 import Darsteller45, Kurve, Pfad, facing, richtung_von

GZ = strasse42.GEHWEG_Z
SITZ_Z = GZ + leben43.SITZ_HOEHE
# (Blumenladen-Fenster nicht: davor stehen die Blumenkuebel - ein Passant lief hindurch, gemessen von der Bodenpruefung)
FENSTER = [(2.10, 2.02, "Baeckerei"), (2.70, 2.02, "Baeckerei"), (1.60, 2.02, "Baeckerei"), (-1.75, 2.02, "Cafe")]
SPRECHMUND = ("offen", "l", "oval", "fv", "linie", "rund", "kurz", "offen", "mbp")


def neu(fig, ort, h, seed):
    """Figur an einen Ort stellen und einen frischen Darsteller dafuer anlegen."""
    rig = fig["rig"]
    rig.location = (ort[0], ort[1], GZ)
    rig.rotation_euler = (0.0, 0.0, math.radians(h))
    bpy.context.view_layer.update()
    d = Darsteller45(fig, seed=seed)
    d.z0 = GZ
    d.pos, d.dreh = Kurve(tuple(ort)), Kurve((h,))
    lx, ly = math.cos(math.radians(h)), math.sin(math.radians(h))
    d.stand = {sd: (ort[0] + lx * sg * d.hx, ort[1] + ly * sg * d.hx, h) for sd, sg in (("L", 1), ("R", -1))}
    d.start_stand = dict(d.stand)
    gesicht41.setze_gesicht41(d.rig, frame=1, stimmung="neutral")
    d.blick(1, ("fest", (0.0, 0.0)))
    return d


def _sicht(S, x, y, kopf_z=1.2):
    """(sichtbar, stoert, grund) fuer eine Figur an (x, y) in einem Stichprobenbild der Kameraspur."""
    if any(math.hypot(x - qx, y - qy) < r + 0.24 for qx, qy, r in S["pos"]):
        return False, True, "Hauptfigur im Weg"
    kopf = kamera42.projektion(Vector((x, y, GZ + kopf_z)), S["loc"], S["quat"], S["lens"])
    fuss = kamera42.projektion(Vector((x, y, GZ + 0.05)), S["loc"], S["quat"], S["lens"])
    if kopf is None or fuss is None or not (-0.05 <= kopf[0] <= 1.05 and fuss[1] < 1.0 and kopf[1] > 0.0):
        return False, False, ""
    d = (Vector((x, y, GZ + 1.0)) - S["loc"]).length
    if d < 2.4 or (S["koepfe"] and d < S["dmin"] - 0.45):
        return False, True, "Vordergrund"
    if any(math.hypot(kopf[0] - kx, (kopf[1] - ky) * 16 / 9) < 2.4 * kr for kx, ky, kr, kz, kw in S["koepfe"]):
        return False, True, "Kopf hinter einem Kopf"
    if any(b[0] <= kopf[0] <= b[1] and b[2] <= (kopf[1] + fuss[1]) / 2 <= b[3] for b in S["sperr"]):
        return False, False, "verdeckt"
    if not (0.07 <= kopf[0] <= 0.93 and kopf[1] < 0.96):
        return False, kopf[1] < 1.0, "angeschnitten"
    return True, False, ""


def zaehle(spur, ort_bei, f0=None, f1=None, belegt=None, abstand=0.56, bilder=None):
    """Zaehlt Stichprobenbilder, in denen die Figur (ort_bei(f) -> (x, y) oder None) im Hintergrund zu sehen ist.
    Liefert (n, grund). grund ist gesetzt (und n = 0), wenn sie stoeren wuerde:
    - im Weg einer Hauptfigur oder im Vordergrund: nie erlaubt;
    - zu nah an einer anderen Figur zur selben Zeit (belegt: {bild: [(x, y), ...]}): nie erlaubt;
    - Kopf hinter einem Kopf: bei einer STEHENDEN Figur hoechstens zwei Stichproben (0,4 s) hintereinander - laenger saehe
      es aus, als wuechse ein Kopf aus dem anderen. Wer GEHT, darf hinter den Hauptfiguren vorbeiziehen (das ist das
      gewollte 'Vorbeigehen' im Hintergrund); diese Bilder zaehlen aber nicht als sichtbar."""
    bilder = bilder if bilder is not None else sorted(spur)
    orte = {}
    for f in bilder:
        if (f0 is not None and f < f0) or (f1 is not None and f > f1):
            continue
        p = ort_bei(f)
        if p is None:
            continue
        if belegt and any(abs(p[0] - x) < abstand and math.hypot(p[0] - x, p[1] - y) < abstand for x, y in belegt.get(f, ())):
            return 0, "andere Figur zu nah"
        orte[f] = p
    n, folge, vorher, p_alt = 0, 0, None, None
    for f, p in orte.items():
        geht = p_alt is not None and math.hypot(p[0] - p_alt[0], p[1] - p_alt[1]) > 0.05
        p_alt = p
        ok, stoert, grund = _sicht(spur[f], p[0], p[1])
        if stoert and grund == "Kopf hinter einem Kopf":
            if geht:
                continue
            folge = folge + 1 if vorher is not None and f - vorher <= 6 else 1
            vorher = f
            if folge > 2:
                return 0, grund
            continue
        folge = 0
        if stoert and grund != "angeschnitten":
            return 0, grund
        n += ok
    return n, ""


def nachmessen(scene, cam, einst, d, namen, von=1, bis=10 ** 6, kopf_z=None):
    """Mit Sichtstrahlen: Anteil der Bilder je Einstellung, in denen der Kopf der Figur wirklich zu sehen ist."""
    out, summe = [], 0
    for x in einst:
        alle = list(range(x.von + 2, x.bis, 6))
        fr = [f for f in alle if von <= f <= bis]
        if not fr:
            continue
        a = leben44.sichtbar(scene, cam, lambda f: [d.kopf_welt(bpy.context.evaluated_depsgraph_get())], fr, namen, rand=0.04)
        if a > 0:
            out.append((x.nr, round(a * len(fr) / max(1, len(alle)), 2)))
            summe += int(round(a * len(fr))) * 6
    return out, summe


# --------------------------------------------------------------------------- Reaktion auf Ereignisse
def reagieren(d, laeufe, hoehepunkte=(), von=1, bis=10 ** 6, weite=3.6):
    """laeufe: (darsteller, bild_von, bild_bis) - rennt jemand nah vorbei, dreht die Figur den Kopf und schaut hinterher.
    hoehepunkte: (bild, darsteller, stimmung) - schaut herueber. Gibt die Liste der Reaktionen."""
    out = []
    for laeufer, a, b in laeufe:
        for f in range(a, b, 2):
            if not (von <= f <= bis):
                continue
            qx, qy = d.pos_bei(f)
            mx, my = laeufer.pos_bei(f)
            if math.hypot(qx - mx, qy - my) < weite:
                f1 = f + d.verzug // 2
                d.blick(f1, laeufer)
                for k in range(0, 46, 9):                       # Kopf folgt dem Laeufer
                    w = max(-38.0, min(38.0, d.winkel_zu(f1 + k, laeufer.pos_bei(min(b + 20, f1 + k)))))
                    d.kopf.setze(f1 + k, (0.0, w, 0.0), 9, "weich")
                d.kopf.setze(f1 + 58, (0.0, 0.0, 0.0), 14, "sanft")
                d.reaktion45(f1 - d.verzug + 2, "ueberrascht", 0.7)
                d.reaktion45(f1 + 44, "freundlich", 0.6)
                d.blick(f1 + 62, ("fest", (0.0, 0.0)))
                out.append({"bild": f1, "auf": f"{laeufer.cid} rennt vorbei"})
                break
    for f, ziel, stimmung in hoehepunkte:
        if not (von <= f <= bis):
            continue
        qx, qy = d.pos_bei(f)
        zx, zy = ziel.pos_bei(f)
        if math.hypot(qx - zx, qy - zy) < 7.5 and not any(abs(o["bild"] - f) < 70 for o in out):
            d.blick(f + d.verzug, ziel)
            w = max(-32.0, min(32.0, d.winkel_zu(f, (zx, zy))))
            d.kopf.setze(f + d.verzug, (0.0, w, 0.0), 12, "weich").setze(f + d.verzug + 60, (0.0, 0.0, 0.0), 14, "sanft")
            d.reaktion45(f + 4, stimmung, 0.7)
            d.blick(f + d.verzug + 66, ("fest", (0.0, 0.0)))
            out.append({"bild": f + d.verzug, "auf": "Hoehepunkt der Szene"})
    return out


# --------------------------------------------------------------------------- Taetigkeit: auf der Bank sitzen
def bank_sitzen(fig, bank_xy, seite, seed, ende):
    bx, by = bank_xy
    h = -10.0 * seite
    d = neu(fig, (bx + 0.34 * seite, by - 0.30), h, seed)
    tief, zurueck = d.sitzmasse(SITZ_Z)
    fx, fy = facing(h)
    ab = max(zurueck, 0.27)
    d = neu(fig, (bx + 0.34 * seite + fx * ab, by - 0.05 + fy * ab), h, seed)
    d.sitzt(1, SITZ_Z)
    for sd in "LR":
        d.hand[sd] = Kurve(d.hand_lokal(sd, d.knie_punkt()))
    f, k = 30 + d.rnd.randint(0, 30), 0
    while f < ende - 60:                                       # schaut sich um, sieht ab und zu auf die Uhr
        art = k % 4
        if art == 3:
            f = d.g_uhr(f) + 20
        else:
            w = (24.0, -28.0, 12.0)[art]
            d.kopf.setze(f, (0.0, w, 0.0), 14, "sanft").setze(f + 70, (0.0, 0.0, 0.0), 16, "sanft")
            d.blick(f, ("fest", (0.5 if w > 0 else -0.5, 0.0)))
            d.blick(f + 74, ("fest", (0.0, 0.0)))
            f += 110
        f += d.rnd.randint(20, 60)
        k += 1
    return d


# --------------------------------------------------------------------------- Taetigkeit: Schaufenster (und Vorbeigehen)
def schaufenster_suche(spur, welt, fig, seed, ende, belegt=None, feste=(), fenster=FENSTER, log=None):
    """Sucht Fenster, Herkunft und Ziel (Haustueren oder Strassenenden), Ankunftszeit und Verweildauer: moeglichst viele
    Bilder sichtbar, nie stoerend. belegt: {bild: [(x, y)]} - wo andere Figuren zu dieser Zeit sind; feste: [(x, y, r)]
    stehende/sitzende Passanten (Hindernis fuer den Weg)."""
    probe = neu(fig, (0.0, 1.5), 90.0, seed)
    r = probe.S["R"]
    bilder = sorted(spur)
    enden = [((14.2, 1.60), "Strassenende Ost"), ((-14.2, 1.60), "Strassenende West")]
    for tx, tn in leben44.TUEREN:
        p = welt.stellplatz((tx, 1.92), r + 0.03, andere=feste, suche=0.6)
        if p is not None:
            enden.append((p, f"Tuer {tn}"))
    best, verworfen, wege = None, {}, {}
    for fx_, fy_, name in fenster:
        platz = welt.stellplatz((fx_, fy_), r + 0.03, andere=feste, suche=0.5)
        if platz is None:
            verworfen["kein Platz am Fenster"] = verworfen.get("kein Platz am Fenster", 0) + 1
            continue
        ost = sorted([e_ for e_ in enden if e_[0][0] > platz[0] + 1.5], key=lambda e_: e_[0][0])[:3]
        west = sorted([e_ for e_ in enden if e_[0][0] < platz[0] - 1.5], key=lambda e_: -e_[0][0])[:3]
        for (her, n_her), (hin, n_hin) in [(a_, b_) for a_ in ost for b_ in west] + [(a_, b_) for a_ in west for b_ in ost]:
            w_in, w_out = welt.weg(her, platz, r, andere=feste), welt.weg(platz, hin, r, andere=feste)
            if w_in is None or w_out is None:
                continue
            p_in, p_out = Pfad([her] + w_in), Pfad([platz] + w_out)
            probe.pos = Kurve(her)
            d_in = probe.gehen44(0, w_in, nur_dauer=True)
            v = p_in.L / max(1, d_in - 5)
            for t_an in range(max(40, d_in - 60), ende - 150, 30):
                for bleiben in (160, 260):
                    t0, t_ab = t_an - d_in, t_an + bleiben + 26

                    def ort(f, t0=t0, t_an=t_an, t_ab=t_ab):
                        if f < max(1, t0):
                            return None
                        if f <= t_an:
                            return p_in.bei(min(p_in.L, max(0.0, (f - t0 - 5) * v)))
                        if f <= t_ab:
                            return platz
                        s_ = (f - t_ab - 5) * v
                        return p_out.bei(s_) if s_ <= p_out.L else None
                    n, grund = zaehle(spur, ort, belegt=belegt, bilder=bilder)
                    if grund:
                        verworfen[grund] = verworfen.get(grund, 0) + 1
                        continue
                    n_fenster, _ = zaehle(spur, ort, t_an, t_ab, bilder=bilder)
                    punkte = n + 2 * n_fenster            # am Fenster zu sehen zaehlt doppelt (dort passiert die Taetigkeit)
                    if n >= 2 and (best is None or punkte > best["punkte"]):
                        best = {"fenster": name, "platz": platz, "richtung": f"{n_her} -> {n_hin}", "w_in": w_in, "w_out": w_out, "her": her,
                                "t0": t0, "t_an": t_an, "bleiben": bleiben, "n": n, "n_fenster": n_fenster, "punkte": punkte, "v": v,
                                "nach_westen": hin[0] < her[0]}
    if log is not None:
        log.append({"passant": probe.cid, "taetigkeit": "Schaufenster", "verworfen": verworfen,
                    "bestes": {k: v for k, v in (best or {}).items() if k not in ("w_in", "w_out")}})
    return best


def schaufenster_setzen(fig, seed, best, ende):
    her, w_in = best["her"], best["w_in"]
    t0 = best["t0"]
    if t0 < 1:                                                 # war schon unterwegs: Weg ab der Stelle zu Bild 1
        pf = Pfad([her] + w_in)
        s0 = (1 - t0 - 5) * best["v"]
        w_in = [q for q, c in zip(pf.p[1:], pf.cum[1:]) if c > s0 + 0.05]
        her, t0 = pf.bei(max(0.0, s0)), 1
    h0 = richtung_von(w_in[0][0] - her[0], w_in[0][1] - her[1])
    d = neu(fig, her, h0, seed)
    an = d.gehen45(t0, w_in, ende_richtung=180.0)              # dreht sich zum Fenster (eigene Phase)
    f = an + 6
    M = d.M
    bis = an + best["bleiben"]
    d.blick(an, ("fest", (0.0, -0.1)))
    k = 0
    while f < bis - 50:
        art = k % 4
        if art == 0:                                           # vorbeugen und genau hinsehen
            d.rumpf.setze(f, (13.0, 0.0, 0.0), 14, "sanft").setze(f + 46, (0.0, 0.0, 0.0), 16, "sanft")
            d.kopf.setze(f, (6.0, 0.0, 7.0), 14, "sanft").setze(f + 46, (0.0, 0.0, 0.0), 16, "sanft")
            f += 66
        elif art == 1:                                         # auf etwas im Fenster zeigen
            x, y = d.pos_bei(f)
            f = d.g_zeigen(f, ziel=(x + 0.35, y + 0.55, GZ + 0.95), side="R") + 8
        elif art == 2:                                         # Kopf zur Seite, einen Schritt weiter
            d.kopf.setze(f, (0.0, 20.0, 0.0), 12, "sanft").setze(f + 30, (0.0, 0.0, 0.0), 14, "sanft")
            f = d.schritt(f + 20, (-0.26 if best.get("nach_westen") else 0.26, 0.0), dauer=9) + 20
        else:
            f = d.g_nicken(f) + 26
        k += 1
    start_ab = max(f, bis)
    x, y = d.pos_bei(start_ab)
    w_out = [p for p in best["w_out"] if math.hypot(p[0] - x, p[1] - y) > 0.3]
    ab = d.gehen45(start_ab, w_out)
    _ = M
    return d, {"von": t0, "am_fenster": (an, start_ab), "bis": min(ende + 5, ab)}


# --------------------------------------------------------------------------- Taetigkeit: Gespraech zu zweit
def gespraech_suche(spur, welt, r, kandidaten, f0=None, f1=None, belegt=None, feste=(), log=None):
    best, verworfen = None, {}
    for mx, my in kandidaten:
        paar = welt.paar((mx, my), 0.0, 0.92, r + 0.04, r + 0.04, 0.0, cheat=28.0, andere=feste)
        if paar is None:
            verworfen["kein Platz"] = verworfen.get("kein Platz", 0) + 1
            continue
        (p1, h1), (p2, h2) = paar
        n1, g1 = zaehle(spur, lambda f: p1, f0, f1, belegt=belegt)
        n2, g2 = zaehle(spur, lambda f: p2, f0, f1, belegt=belegt)
        if g1 or g2:
            verworfen[g1 or g2] = verworfen.get(g1 or g2, 0) + 1
            continue
        n = min(n1, n2) * 2 + max(n1, n2)
        if n and (best is None or n > best["n"]):
            best = {"mitte": (mx, my), "paar": paar, "n": n, "n1": n1, "n2": n2}
    if log is not None:
        log.append({"taetigkeit": "Gespraech", "kandidaten": len(kandidaten), "verworfen": verworfen,
                    "bestes": {k: v for k, v in (best or {}).items() if k != "paar"}})
    return best


def _reden(d, f0, f1):
    """Mundbewegung fuer einen Redebeitrag (ohne Ton - Hintergrund), dazu kleine Betonungen."""
    f, i = f0, d.rnd.randint(0, 5)
    while f < f1:
        gesicht41.set_face41(d.rig, frame=f, mund=SPRECHMUND[i % len(SPRECHMUND)])
        f += 3 + (i % 2)
        i += 1
    gesicht41.set_face41(d.rig, frame=f1, mund="laecheln")
    for g in range(f0 + 6, f1 - 6, 24):
        d.akzent(g, 0.5)


def gespraech_setzen(fig_a, fig_b, seeds, best, ende):
    (p1, h1), (p2, h2) = best["paar"]
    A, B = neu(fig_a, p1, h1, seeds[0]), neu(fig_b, p2, h2, seeds[1])
    for d, o in ((A, B), (B, A)):
        d.ausdruck(2, "freundlich")
        d.blick(1, o)
    f, k = 12, 0
    while f < ende - 40:
        sp, zu = (A, B) if k % 2 == 0 else (B, A)
        dauer = 70 + sp.rnd.randint(0, 50)
        f1 = min(ende - 10, f + dauer)
        _reden(sp, f, f1)
        art = (k * 7 + sp.seed) % 5
        if art == 0:
            sp.g_offen(f + 8)
        elif art == 1:
            sp.g_schulterzucken(f + 14)
        elif art == 2:
            x, y = sp.pos_bei(f)
            sp.g_zeigen(f + 10, ziel=(x + (3.0 if k % 4 < 2 else -3.0), y - 0.6, GZ + 1.0))
        elif art == 3:
            sp.g_an_brust(f + 10)
        zu.g_nicken(f + dauer // 2 + zu.verzug)
        if k % 3 == 2:
            zu.lachen45(f1 - 12, 30, 0.6)
            sp.reaktion45(f1 - 6, "gluecklich", 0.6)
        f = f1 + 10 + zu.verzug
        k += 1
    return A, B


# --------------------------------------------------------------------------- Tauben
def tauben(scene, cam, obj, M, welt, spur, mitte, laeufer, lauf, einst, ende, n_max=3, f_von=1, log=None):
    """Tauben vor einer Bank: picken, drehen sich; fliegen auf, wenn der Laeufer naeher als 1,7 m kommt."""
    out, elemente = [], []
    a0, a1 = lauf
    kand = [(mitte[0] + dx, mitte[1] + dy) for dy in (-0.85, -1.10, -0.60) for dx in (-0.25, 0.25, -0.75, 0.75, 0.0)]
    for i, ort in enumerate(kand):
        if len(out) >= n_max:
            break
        if any(math.hypot(ort[0] - t.ort.x, ort[1] - t.ort.y) < 0.42 for t in out) or not welt.frei(ort[0], ort[1], 0.12):
            continue
        p = Vector((ort[0], ort[1], GZ + 0.1))
        vorn = False
        for f, S in spur.items():
            if f < f_von or not S["koepfe"]:
                continue
            pr = kamera42.projektion(p, S["loc"], S["quat"], S["lens"])
            if pr is None or not (0.0 <= pr[0] <= 1.0 and 0.0 <= pr[1] <= 1.0):
                continue
            if 0.25 / pr[2] * S["lens"] / 36.0 > 0.16:
                vorn = True
                break
        if vorn:
            if log is not None:
                log.append({"element": f"Taube bei {ort}", "ergebnis": "verworfen (zu gross im Vordergrund)"})
            continue
        t = leben43.Taube(obj, M, f"taube45_{i}", ort, (-30.0, 25.0, 60.0)[len(out)], seed=60 + i)
        auf = next((f for f in range(a0, a1) if math.hypot(laeufer.pos_bei(f)[0] - ort[0], laeufer.pos_bei(f)[1] - ort[1]) < 1.7), a1 - 10)
        f = 3 + len(out) * 7
        while f < auf - 14:
            f = t.picken(f, 2) + 8 + len(out) * 2
            if f < auf - 22:
                f = t.drehen(f, (-30.0, 35.0)[(f // 9) % 2], 6) + 6
        sx = -1.0 if ort[0] < mitte[0] else 1.0             # zur naeheren Seite weg - erst flach, dann hoch (in 4.5 gesehen: eine
        flug = [Vector((ort[0] + sx * 0.5, ort[1] - 0.15, GZ + 0.35)),   # Taube flog ueber die Bank und stand im Bild auf Gerdas Kopf)
                Vector((ort[0] + sx * 1.4, ort[1] - 0.20, GZ + 1.1)),
                Vector((ort[0] + sx * 2.6, ort[1] + 0.40, GZ + 4.0)), Vector((ort[0] + sx * 3.6, ort[1] + 1.60, GZ + 8.0))]
        flug_ende = t.fliegen(auf + len(out) * 2, flug, 34)
        t.backen(1, ende)
        for f in range(flug_ende + 1, ende + 1):
            t.koerper.scale = (0.0, 0.0, 0.0)
            t.koerper.keyframe_insert("scale", frame=f)
        bpy.context.view_layer.update()
        sicht = [(x.nr, round(leben44.sichtbar(scene, cam, lambda f, t=t: [t.koerper.matrix_world.translation + Vector((0, 0, 0.08))],
                                               list(range(x.von + 2, min(x.bis, flug_ende), 6)) or [x.von], {t.koerper.name, t.kopf.name}), 2))
                 for x in einst if x.von < flug_ende]
        sicht = [s for s in sicht if s[1] > 0]
        if log is not None:
            log.append({"element": f"Taube {i}", "ort": [round(v, 2) for v in ort], "fliegt_auf": auf, "sichtbar": sicht,
                        "ergebnis": "gesetzt" if sicht else "verworfen (nicht zu sehen)"})
        if sicht:
            out.append(t)
            elemente.append({"name": f"Taube {i}", "art": "Taube", "sichtbar": sicht})
        else:
            for o in [t.koerper, t.kopf] + t.fluegel:
                bpy.data.objects.remove(o, do_unlink=True)
    return out, elemente
