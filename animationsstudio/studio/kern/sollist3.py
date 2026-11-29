"""Soll-Ist-Vergleich nach dem Bau (Auftrag 14): der Plan film/3 gegen die Vermessung der gebauten Szene. Reines Python.

    befunde = vergleiche(modell, {szene_id: bau.json})          bau.json schreibt skripte/31_bauen.py --messen
    korrekturen = korrigiere(befunde, korrekturen)              Ursache -> Korrektur (nur was der Bau selbst beheben darf: der Bildausschnitt)

Geprueft wird GEOMETRISCH, an den gemessenen Umrissen jedes dritten Bildes – nicht am gerenderten Bild:
  Bewegung   gebaut wie geplant (Ziel, ausgelassene Bewegungen)
  Kamera     die Zielfigur ist im Bild und nicht angeschnitten (Kopf, Hoerner, Haende, Fuesse); eine Handlung findet nicht ausserhalb statt
  Raum       Figuren beruehren sich nicht (gleiche Tiefe) – gestaffelte Figuren (Tiefenabstand >= 0,5 m) gelten als hintereinander
  Umgebung   jeder geplante Effekt wurde gebaut
  Ton        Fortbewegung hat Schritt-Toene auf gemessenen Fussaufsaetzen
"""
from . import befund

QUELLE = "studio/kern/sollist3.py"
FUSS_GROESSEN = ("totale", "halbtotale")
FORT = ("gehen", "schnell_gehen", "rennen", "schleichen", "rueckwaerts", "bewegen", "auftritt")


def vergleiche(m, bau, schritt=None):
    out = []

    def melde(regel, stufe, text, **mehr):
        ort = {k: v for k, v in mehr.items() if k in ("szene", "einstellung", "figur", "satz")}
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort=ort, messwert=mehr.get("messwert"), grenze=mehr.get("grenze"),
                              ursache=mehr.get("ursache"), korrigierbar=mehr.get("korrigierbar", False)))

    figs = m["figuren"]
    for sz in m["szenen"]:
        sid = sz["id"]
        d = bau.get(sid)
        if d is None:
            melde("bau.szene_fehlt", "fehler", f"Szene {sid} wurde nicht gebaut", szene=sid)
            continue
        for r in sz["figuren"]:
            if r not in d["figuren"]:
                melde("figur.fehlt", "fehler", f"Rolle {r} wurde nicht gebaut", szene=sid, figur=r)
        ist = {x["id"]: x for x in d["bewegungen"]}
        unterwegs = {}                                                          # Rolle -> Bildbereiche von Auftritt und Abgang (dort darf sie angeschnitten sein)
        for x in sz["bewegungen"]:
            i = ist.get(x["id"])
            if i is None or i.get("ausgelassen"):
                melde("bewegung.fehlt", "fehler", f"Bewegung {x['id']} ({x['figur']}, {x['art']}) wurde nicht gebaut" + (f": {i['ausgelassen']}" if i else ""), szene=sid, figur=x["figur"])
                continue
            ab = abs(i.get("x1_ist", x["x1"]) - x["x1"])
            if ab > 0.6:
                melde("bewegung.ziel", "fehler", f"Bewegung {x['id']} ({x['figur']}, {x['art']}) endet bei x = {i['x1_ist']}, geplant war {x['x1']}", szene=sid, figur=x["figur"],
                      messwert={"abweichung_m": round(ab, 2)}, grenze="<= 0,6 m")
            elif ab > 0.3:
                melde("bewegung.ziel", "hinweis", f"Bewegung {x['id']} ({x['figur']}, {x['art']}) endet bei x = {i['x1_ist']}, geplant war {x['x1']} (ganze Schritte)", szene=sid,
                      figur=x["figur"], messwert={"abweichung_m": round(ab, 2)}, grenze="<= 0,3 m")
            if x["art"] in FORT and i.get("weise") not in ("gleiten", "da") and x.get("weise") not in ("fenster", "da") and not i.get("aufsaetze") and abs(x["x1"] - x["x0"]) > 0.3:
                if figs[x["figur"]].get("monster") in (None, "Krampus"):
                    melde("ton.schritte_fehlen", "hinweis", f"Bewegung {x['id']} ({x['figur']}, {x['art']}) hat keinen gemessenen Fussaufsatz – ohne Schritt-Ton", szene=sid, figur=x["figur"])
            if x.get("abgang") or x.get("auftritt") or (x["art"] == "auftritt" and x.get("weise") in ("seite", "hervor", "fenster")):
                unterwegs.setdefault(x["figur"], []).append((x["bild0"], x["bild1"]))
        for e in d["effekte"]:
            if not e["gebaut"]:
                melde("umgebung.nicht_gebaut", "fehler", f"Effekt {e['id']} ({e['art']}) wurde nicht gebaut: {e.get('grund')}", szene=sid)
        # ---- je Einstellung: Ziel im Bild, nicht angeschnitten
        zeilen = d.get("vermessung") or []
        if not zeilen:
            melde("bau.vermessung_fehlt", "fehler", f"Szene {sid} wurde nicht vermessen", szene=sid)
            continue
        for e in sz["einstellungen"]:
            hier = [z for z in zeilen if z["einstellung"] == e["nr"]]
            for r in e["ziel_rollen"]:
                frei = lambda f: not any(a <= f <= c for a, c in unterwegs.get(r, []))
                werte = [(z["bild"], z["figuren"][r]) for z in hier if r in z["figuren"] and z["figuren"][r]["da"]]
                if not werte:
                    continue
                kaum = [f for f, w in werte if w["im_bild"] < 0.5 and frei(f)]
                if len(kaum) > 0.3 * len(werte):
                    melde("kamera.ziel_nicht_im_bild", "fehler", f"Einstellung {e['nr']}: Ziel {r} ist in {len(kaum)} von {len(werte)} Stichbildern weniger als zur Haelfte im Bild "
                          f"(z. B. Bild {kaum[0]})", szene=sid, einstellung=e["nr"], figur=r, messwert={"bilder": len(kaum), "von": len(werte)}, grenze="hoechstens 30 %",
                          ursache="Ausschnitt deckt den Weg der Figur nicht ab", korrigierbar=True)
                    continue
                oben = [(f, w["oben_frei"]) for f, w in werte if w["oben_frei"] < 0.015 and frei(f)]
                seite = [(f, min(w["links_frei"], w["rechts_frei"])) for f, w in werte if min(w["links_frei"], w["rechts_frei"]) < -0.01 and frei(f)]
                unten = [(f, w["unten_frei"]) for f, w in werte if e["groesse"] in FUSS_GROESSEN and w["unten_frei"] < 0.0 and frei(f)]
                for name, liste, was in (("oben", oben, "Kopf, Muetze oder Hoerner"), ("seite", seite, "Koerper, Arm oder Hand"), ("unten", unten, "Fuesse")):
                    if len(liste) > max(1, 0.08 * len(werte)):
                        schlimm = min(liste, key=lambda p: p[1])
                        melde("kamera.anschnitt", "fehler", f"Einstellung {e['nr']}: {r} ist {name} angeschnitten ({was}) in {len(liste)} von {len(werte)} Stichbildern, "
                              f"am staerksten in Bild {schlimm[0]}", szene=sid, einstellung=e["nr"], figur=r, messwert={"rand": name, "frei_anteil": schlimm[1], "bilder": len(liste)},
                              grenze="Ziel ganz im Bild", ursache="Ausschnitt zu eng fuer die Bewegung der Figur", korrigierbar=True)
        # ---- Handlung ausserhalb des Bildes
        for x in sz["bewegungen"]:
            if x["art"] == "geste" and x.get("schleife"):
                continue
            hier = [z for z in zeilen if x["bild0"] <= z["bild"] <= x["bild1"] and x["figur"] in z["figuren"] and z["figuren"][x["figur"]]["da"]]
            if len(hier) < 3:
                continue
            draussen = [z["bild"] for z in hier if z["figuren"][x["figur"]]["im_bild"] < 0.25]
            if len(draussen) > 0.6 * len(hier) and not x.get("abgang"):
                stufe = "hinweis" if x["art"] in ("drehen", "geste") or figs[x["figur"]]["art"] == "monster" and x["art"] == "bewegen" else "fehler"
                melde("kamera.handlung_ausserhalb", stufe, f"Bewegung {x['id']} ({x['figur']}, {x['art']}) ist in {len(draussen)} von {len(hier)} Stichbildern nicht im Bild",
                      szene=sid, figur=x["figur"], messwert={"bilder": len(draussen), "von": len(hier)}, grenze="hoechstens 60 %")
        # ---- Figuren beruehren sich
        gemeldet = set()
        for z in zeilen:
            rollen = [r for r, w in z["figuren"].items() if w["da"] and w["im_bild"] > 0.05]
            for i, r1 in enumerate(rollen):
                for r2 in rollen[i + 1:]:
                    if (r1, r2) in gemeldet:
                        continue
                    a, c = z["figuren"][r1], z["figuren"][r2]
                    ueber = min(a["umriss"][1], c["umriss"][1]) - max(a["umriss"][0], c["umriss"][0])
                    hoch = min(a["umriss"][3], c["umriss"][3]) - max(a["umriss"][2], c["umriss"][2])
                    if ueber > 0.08 and hoch > 0.1 and abs(a["tiefe"] - c["tiefe"]) < 0.5:
                        gemeldet.add((r1, r2))
                        melde("raum.beruehrung", "fehler", f"{r1} und {r2} ueberlappen in Bild {z['bild']} um {ueber:.2f} m bei gleicher Tiefe", szene=sid, figur=r1,
                              messwert={"ueberlappung_m": round(ueber, 2), "bild": z["bild"]}, grenze="keine Ueberlappung bei Tiefenabstand < 0,5 m")
    return out


def korrigiere(befunde, korrekturen):
    """Aus den korrigierbaren Befunden die Korrekturen der naechsten Runde. Gibt (korrekturen, liste der Aenderungen) zurueck.
    Jede Einstellung wird je Runde hoechstens einmal veraendert; der Faktor waechst je Runde, bleibt aber unter 1,5 (keine Endlosschleife)."""
    neu = {k: dict(v) for k, v in (korrekturen or {}).items()}
    aenderungen, erledigt = [], set()
    for b in befunde:
        if not b.get("korrigierbar") or b["stufe"] != "fehler" or b["regel"] not in ("kamera.anschnitt", "kamera.ziel_nicht_im_bild"):
            continue
        schluessel = f"{b['ort'].get('szene')}/{b['ort'].get('einstellung')}"
        if schluessel in erledigt:
            continue
        erledigt.add(schluessel)
        k = neu.setdefault(schluessel, {"faktor": 1.0, "dx": 0.0, "dz": 0.0})
        if k["faktor"] >= 1.45:
            b["status"] = "nicht_loesbar"
            aenderungen.append({"einstellung": schluessel, "aenderung": None, "grund": "Grenze erreicht (Bildhoehe schon 1,45-fach) – nicht weiter korrigiert", "befund": b.get("id")})
            continue
        rand = (b.get("messwert") or {}).get("rand")
        k["faktor"] = round(min(1.5, k["faktor"] * (1.10 if rand in ("oben", "unten") else 1.14)), 3)
        aenderungen.append({"einstellung": schluessel, "aenderung": {"faktor": k["faktor"]}, "grund": f"{b['regel']}: {b['text']}", "befund": b.get("id"),
                            "modul": "studio/bau3.py (Bildausschnitt)"})
    return neu, aenderungen
