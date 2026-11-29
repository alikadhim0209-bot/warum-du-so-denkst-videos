"""Pruefung des Plans film/3 VOR dem Bau (Auftrag 14). Reines Python.

Prueft, was die Inszenierung entschieden hat, gegen den Text und gegen die Buehne – bevor ein Bild entsteht:
  Geschichte   kein verneintes oder nur beabsichtigtes Ereignis ist inszeniert; kein Ereignis blieb ohne Wirkung
  Raum         keine zwei Figuren am selben Platz; Richtungen des Textes sind eingehalten; kein Weg fuehrt durch ein Ding; Wege enden auf der Buehne
  Bewegung     Tempo passt zur Gangart; die Bewegungen einer Figur ueberschneiden sich nicht
  Kamera       das Ziel ist waehrend der Einstellung da; nicht dreimal dasselbe Bild; keine zu kurze Einstellung
  Ton          jedes Geraeusch des Textes steht im Tonplan
Jede Regel steht im Verzeichnis studio/kern/befund.py.
"""
from . import befund
from . import buehne as B
from . import inszenierung as I
from . import lexikon as L

QUELLE = "studio/kern/planpruefung3.py"
ZUSTAND = ("anhalten", "stehen", "warten", "bleiben", "erstarren", "liegen", "sitzen", "aufwachen", "lauern", "ducken")


def lage(sz, rolle, bild):
    """(x, tiefe) einer Rolle in einem Bild laut Plan; zwischen zwei Bewegungen bleibt sie stehen."""
    sp = sz["stellprobe"].get(rolle)
    if sp is None:
        return None
    x, t = sp["x"], sp.get("tiefe", 0.0)
    for w in sz["bewegungen"]:
        if w["figur"] != rolle or w["bild0"] > bild:
            continue
        q = min(1.0, (bild - w["bild0"]) / max(1, w["bild1"] - w["bild0"]))
        x, t = w["x0"] + (w["x1"] - w["x0"]) * q, w["tiefe0"] + (w["tiefe1"] - w["tiefe0"]) * q
    return x, t


def da(sz, rolle, bild):
    sp = sz["stellprobe"].get(rolle)
    return sp is not None and sp.get("sichtbar_ab", sz["bild0"]) <= bild


def pruefe(m, schritt=None):
    out = []

    def melde(regel, stufe, text, **mehr):
        ort = {k: v for k, v in mehr.items() if k in ("szene", "einstellung", "figur", "satz", "pfad")}
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort=ort, messwert=mehr.get("messwert"), grenze=mehr.get("grenze"),
                              ursache=mehr.get("ursache"), korrigierbar=mehr.get("korrigierbar", False)))

    figs = m["figuren"]
    ev = {e["id"]: e for e in m["verstaendnis"]["ereignisse"]}
    genutzt = set()
    for sz in m["szenen"]:
        sid = sz["id"]
        b = B.buehne(sz["ort"])
        for liste, feld in ((sz["bewegungen"], "ereignis"), (sz["ausdruecke"], "ereignis"), (sz["ton"], "ereignis"), (sz["umgebung"].get("effekte", []), "ereignis"),
                            (sz.get("blicke", []), "ereignis")):
            for x in liste:
                if x.get(feld):
                    genutzt.add(x[feld])
                    e = ev.get(x[feld])
                    if e and (e["verneint"] or e.get("modal") in L.NICHT_GESCHEHEN):
                        melde("geschichte.verneint_inszeniert", "fehler", f"{x.get('id', x.get('art'))} zeigt das Ereignis {e['id']} ({e['typ']}/{e['art']}), das laut Text NICHT geschieht "
                              f"({'verneint' if e['verneint'] else 'nur ' + str(e.get('modal'))})", szene=sid, satz=e["satz"])
        # ---- Raum: Richtung des Textes, Wege durch Dinge, Ende auf der Buehne
        for x in sz["bewegungen"]:
            e = ev.get(x.get("ereignis"))
            if e and e.get("richtung") and x.get("richtung") and x["art"] in I.GANG and x["richtung"] != e["richtung"]:
                melde("raum.richtung_gedreht", "fehler", f"Bewegung {x['id']} ({x['figur']}) geht nach {x['richtung']}, der Text sagt nach {e['richtung']}", szene=sid, figur=x["figur"],
                      satz=e["satz"], ursache="die Stellprobe hat die Richtung des Textes nicht eingehalten")
            if abs(x["tiefe1"] - x["tiefe0"]) > 0.05 and figs[x["figur"]]["art"] == "monster":
                halb = B.halb(figs[x["figur"]])
                for a, c, art in B.hindernisse(sz["ort"], x["tiefe0"], x["tiefe1"]):
                    for px in (x["x0"], x["x1"]):
                        if px + halb > a + 0.02 and px - halb < c - 0.02:
                            melde("raum.durch_ding", "fehler", f"Bewegung {x['id']} ({x['figur']}) wechselt die Tiefe {x['tiefe0']} -> {x['tiefe1']} bei x = {px}, dort steht '{art}' "
                                  f"({a} bis {c}) – die Figur ginge durch das Ding", szene=sid, figur=x["figur"])
                            break
            if x["art"] in I.GANG or x["art"] in ("bewegen", "auftritt"):
                if not x.get("abgang") and not (b["spiel"][0] - 0.05 <= x["x1"] <= b["spiel"][1] + 0.05) and x.get("weise") != "fenster":
                    melde("raum.ausserhalb", "hinweis", f"Bewegung {x['id']} ({x['figur']}) endet bei x = {x['x1']} ausserhalb der Spielflaeche {b['spiel']}, ist aber kein Abgang",
                          szene=sid, figur=x["figur"])
                dauer = max(1, x["bild1"] - x["bild0"]) / I.FPS
                if x["art"] in I.GANG and abs(x["x1"] - x["x0"]) > 0.05:
                    schritt_m, takt = I.GANG[x["art"]]
                    v, natur = abs(x["x1"] - x["x0"]) / dauer, schritt_m * takt
                    if not 0.55 <= v / natur <= 1.6:
                        melde("bewegung.tempo", "hinweis", f"Bewegung {x['id']} ({x['art']}): {v:.2f} m/s, natuerlich waeren {natur:.2f} m/s", szene=sid, figur=x["figur"],
                              messwert={"m_pro_s": round(v, 2), "natuerlich": round(natur, 2)}, grenze="0,55- bis 1,6-fach")
        # ---- Bewegungen einer Figur duerfen sich nicht ueberschneiden (Gesten der Monster liegen ueber der Bewegung)
        for rolle in sz["figuren"]:
            eigene = sorted((x for x in sz["bewegungen"] if x["figur"] == rolle and not (x["art"] == "geste" and (figs[rolle]["art"] == "monster" or x.get("schleife")))),
                            key=lambda x: x["bild0"])
            for a, c in zip(eigene, eigene[1:]):
                if c["bild0"] <= a["bild1"] and a["bild1"] > a["bild0"]:
                    melde("bewegung.ueberschneidung", "fehler", f"{rolle}: {a['id']} ({a['art']}, bis Bild {a['bild1']}) und {c['id']} ({c['art']}, ab Bild {c['bild0']}) ueberschneiden sich",
                          szene=sid, figur=rolle)
        # ---- zwei Figuren am selben Platz
        rollen = [r for r in sz["figuren"] if r in sz["stellprobe"]]
        gemeldet = set()
        for f in range(sz["bild0"], sz["bild1"] + 1, 6):
            for i, r1 in enumerate(rollen):
                for r2 in rollen[i + 1:]:
                    if (r1, r2) in gemeldet or not (da(sz, r1, f) and da(sz, r2, f)):
                        continue
                    (x1, t1), (x2, t2) = lage(sz, r1, f), lage(sz, r2, f)
                    if abs(x1) > b["spiel"][1] + 0.3 or abs(x2) > b["spiel"][1] + 0.3:
                        continue
                    grenze = B.halb(figs[r1]) + B.halb(figs[r2])
                    if abs(t1 - t2) < 0.5 and abs(x1 - x2) < grenze - 0.05:
                        gemeldet.add((r1, r2))
                        melde("raum.ueberschneidung", "fehler", f"{r1} und {r2} stehen in Bild {f} ineinander: Abstand {abs(x1 - x2):.2f} m bei gleicher Tiefe, noetig sind {grenze:.2f} m",
                              szene=sid, figur=r1, messwert={"abstand_m": round(abs(x1 - x2), 2), "bild": f}, grenze=f">= {grenze:.2f} m")
                    elif abs(t1 - t2) >= 0.5 and abs(x1 - x2) < 0.45 and abs(t1 - t2) < 2.5:
                        gemeldet.add((r1, r2))
                        melde("raum.verdeckt", "hinweis", f"{r1} und {r2} stehen in Bild {f} fast genau hintereinander (seitlich {abs(x1 - x2):.2f} m) – die hintere Figur ist verdeckt",
                              szene=sid, figur=r1)
        # ---- Kamera
        es = sz["einstellungen"]
        for e in es:
            if e["bild1"] - e["bild0"] + 1 < 30:
                melde("kamera.kurz", "hinweis", f"Einstellung {e['nr']} dauert {(e['bild1'] - e['bild0'] + 1) / I.FPS:.2f} s", szene=sid, einstellung=e["nr"], grenze=">= 1,0 s")
            if e["ziel"] != "ort":
                fehlend = [r for r in e["ziel_rollen"] if not any(da(sz, r, f) for f in (e["bild0"], (e["bild0"] + e["bild1"]) // 2, e["bild1"]))]
                if fehlend:
                    melde("kamera.ziel_abwesend", "fehler", f"Einstellung {e['nr']} zielt auf {', '.join(fehlend)} – die Figur ist in dieser Einstellung noch nicht aufgetreten",
                          szene=sid, einstellung=e["nr"])
        for a, c, d in zip(es, es[1:], es[2:]):
            if len({(x["groesse"], x["ziel"], x["bewegung"]) for x in (a, c, d)}) == 1:
                melde("kamera.einfoermig", "hinweis", f"Einstellungen {a['nr']}–{d['nr']} zeigen dreimal dasselbe ({a['groesse']}, Ziel {a['ziel']}, {a['bewegung']})", szene=sid,
                      einstellung=a["nr"])
    # ---- Ereignisse ohne Wirkung
    szenen_von = {bt["satz"]: sz for sz in m["szenen"] for bt in sz["beats"]}
    for e in m["verstaendnis"]["ereignisse"]:
        if e["id"] in genutzt or e["verneint"] or e.get("modal") in L.NICHT_GESCHEHEN:
            continue
        sz = szenen_von.get(e["satz"])
        typ, art = e["typ"], e["art"]
        if typ == "sprechen":
            continue                                                           # steht im Sprechtext
        if typ == "zustand" or (typ == "haltung" and art in ZUSTAND):
            continue                                                           # Zustand: Licht bzw. Platz der Stellprobe
        if typ == "umgebung":
            w = (sz or {}).get("umgebung", {})
            if w.get("wetter") or e["objekt"] in ("schnee",) and sz and sz["ort"] == "winterhof_nacht" or art == "da":
                continue
        if typ == "wahrnehmung" and sz and any(a["beat"] == next(i for i, bt in enumerate(sz["beats"]) if bt["satz"] == e["satz"]) for a in sz["einstellungen"]):
            continue                                                           # Wahrnehmung: die Kamera zeigt, was wahrgenommen wird
        if typ == "gefuehl" and e["wer"] and figs.get(e["wer"], {}).get("art") == "monster" and sz and any(a["figur"] == e["wer"] for a in sz["ausdruecke"]):
            continue
        melde("geschichte.ereignis_offen", "hinweis", f"Ereignis {e['id']} ({typ}/{art}{', ' + str(e['wer']) if e['wer'] else ''}) hat im Plan keine Bewegung, keinen Ausdruck, "
              f"keinen Ton und keinen Effekt ausgeloest", satz=e["satz"], szene=sz["id"] if sz else None)
    # ---- Geraeusche des Textes stehen im Tonplan
    for e in m["verstaendnis"]["ereignisse"]:
        if e["typ"] == "geraeusch" and not e["verneint"] and e.get("modal") not in L.NICHT_GESCHEHEN:
            sz = szenen_von.get(e["satz"])
            if sz and not any(t.get("ereignis") == e["id"] for t in sz["ton"]):
                melde("ton.geraeusch_fehlt", "fehler", f"Geraeusch {e['id']} ({e['art']}) aus dem Text steht nicht im Tonplan", satz=e["satz"], szene=sz["id"])
    return out
