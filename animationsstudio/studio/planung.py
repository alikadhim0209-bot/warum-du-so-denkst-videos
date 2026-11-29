"""Automatische Kamera- und Animationsplanung (Auftrag 10): Drehbuch + Stilprofil -> Plan mit Bildnummern. Ohne Blender lauffaehig.

    from studio import planung, stilprofil
    plan = planung.plane(drehbuch, stilprofil.lade(drehbuch["stil"]))

Regeln (jede Einstellung traegt ihren Grund im Feld "grund"):
  Einstellungsgroesse   erster Beat einer Szene: Totale (alle Figuren) · Monster erscheint: Nah auf das Monster · Gefuehl der
                        Hauptfigur (Ausdruck): Nah auf sie · Hauptfigur geht oder rennt: Halbtotale · Monstergeste: Halbnah auf das
                        Monster · sonst Halbnah auf beide. Eine Angabe "kamera" im Drehbuch geht immer vor.
  Laenge                eine Einstellung je Beat; ist ein Beat laenger als 2,2 x die mittlere Einstellungsdauer des Stils, wird er
                        geteilt (zweite Haelfte eine Groesse enger).
  Bewegung              statisch / Push-in / Schwenk – so verteilt, dass die Anteile des Stils erreicht werden (jeweils die Bewegung
                        mit dem groessten Rueckstand); Tempo = Median des Stils.
  Uebergaenge           zwischen Szenen Abblende oder harter Schnitt im Verhaeltnis des Stils; innerhalb einer Szene Kamerasprung
                        mit der mittleren Sprungdauer des Stils.
  Animation             Aktionen und Ausdruecke beginnen mit ihrem Beat (Ausdruck 3 Bilder vor dem Satz, Gesten 6 Bilder nach
                        Satzbeginn), Gehen/Rennen fuellen den Beat; Toene sitzen auf dem Aktionsbild.
  Untertitel            ein Block je Beat (Satz), fuer die Pruefung "Schrift ueber Gesicht".
"""
GROESSEN = ("totale", "halbtotale", "halbnah", "nah", "grossaufnahme")


def _enger(g):
    return GROESSEN[min(len(GROESSEN) - 1, GROESSEN.index(g) + 1)]


def _groesse(beat, erster, rollen, figs):
    if beat.get("kamera"):
        return beat["kamera"]["groesse"], beat["kamera"]["ziel"], "Drehbuch"
    if erster:
        return "totale", "beide", "erster Beat der Szene"
    arten = [(a["figur"], a["art"]) for a in beat.get("aktionen", [])]
    for f, art in arten:
        if art == "erscheinen":
            return "nah", f, f"{f} erscheint"
    if "kind" in (beat.get("ausdruecke") or {}) and not any(art in ("gehen", "rennen") for f, art in arten if f == "kind"):
        return "nah", "kind", f"Gefuehl der Hauptfigur ({beat['ausdruecke']['kind']})"
    if any(f == "kind" and art in ("gehen", "rennen") for f, art in arten):
        return "halbtotale", "kind", "Hauptfigur bewegt sich"
    for f, art in arten:
        if art in ("geste", "bewegen") and "monster" in rollen.get(f, {}):
            return "halbnah", f, f"{f}: {art}"
    return "halbnah", "beide" if len(figs) > 1 else figs[0], "Grundregel"


def plane(d, profil, fps=30):
    k, s = profil["kamera"], profil["schnitt"]
    ziel_anteile = {"statisch": k["anteil_statisch"], "push_in": k["anteil_push_in"], "schwenk": k["anteil_schwenk"]}
    summe = sum(ziel_anteile.values()) or 1.0
    ziel_anteile = {a: v / summe for a, v in ziel_anteile.items()}
    zaehler = {a: 0 for a in ziel_anteile}
    median_s = k["einstellung_dauer_median_s"]
    sprung = int(round(k["sprung_bilder_median"]))
    abblenden = {"ja": 0, "alle": 0}
    rollen = d["figuren"]
    plan = {"format": "plan/1", "fps": fps, "stil": d["stil"], "titel": d.get("titel"), "szenen": [],
            "stilwerte": {"einstellung_dauer_median_s": median_s, "anteile": ziel_anteile, "push_in_pct_s": k["push_in_pct_s_median"],
                          "schwenk_pct_s": k["schwenk_pct_s_median"], "sprung_bilder": sprung, "anteil_abblenden": s["anteil_abblenden"]}}
    bild = 1
    for i, sz in enumerate(d["szenen"]):
        if i == 0:
            rein = "start"
        else:
            abblenden["alle"] += 1
            rein = "abblende" if abblenden["ja"] < s["anteil_abblenden"] * abblenden["alle"] else "hart"
            abblenden["ja"] += rein == "abblende"
        p = {"id": sz["id"], "ort": sz["ort"], "lebendig": sz.get("lebendig", "voll"), "wetter": sz.get("wetter"), "figuren": sz["figuren"],
             "uebergang_rein": rein, "bild0": bild, "einstellungen": [], "aktionen": [], "ausdruecke": [], "ton": [], "untertitel": []}
        for j, b in enumerate(sz["beats"]):
            dauer = int(round(float(b.get("dauer_s", 2.5)) * fps))
            b0, b1 = bild, bild + dauer - 1
            groesse, ziel, grund = _groesse(b, j == 0, rollen, sz["figuren"])
            teile = [(b0, b1, groesse, grund)]
            if dauer > 2.2 * median_s * fps:                          # langer Satz: zwei Einstellungen, die zweite enger
                mitte = b0 + dauer // 2
                teile = [(b0, mitte - 1, groesse, grund), (mitte, b1, _enger(groesse), grund + " – zweite Haelfte enger")]
            for e0, e1, g, gr in teile:
                n = len([e for sz_ in plan["szenen"] for e in sz_["einstellungen"]]) + len(p["einstellungen"]) + 1
                rueckstand = {a: ziel_anteile[a] * n - zaehler[a] for a in ziel_anteile}
                bew = max(rueckstand, key=lambda a: (rueckstand[a], a == "statisch"))
                zaehler[bew] += 1
                p["einstellungen"].append({"nr": len(p["einstellungen"]) + 1, "bild0": e0, "bild1": e1, "groesse": g, "ziel": ziel, "beat": j, "grund": gr,
                                           "bewegung": bew, "tempo_pct_s": {"statisch": 0.0, "push_in": k["push_in_pct_s_median"], "schwenk": k["schwenk_pct_s_median"]}[bew],
                                           "sprung_bilder": sprung if p["einstellungen"] else 0})
            if b.get("ausdruecke"):
                for rolle, a in b["ausdruecke"].items():
                    p["ausdruecke"].append({"figur": rolle, "ausdruck": a, "bild": max(p["bild0"], b0 - 3), "monster": "monster" in rollen[rolle]})
            versatz = {}
            for a in b.get("aktionen", []):
                eintrag = dict(a, beat=j)
                v = versatz.get(a["figur"], 0)
                if a["art"] in ("gehen", "rennen", "bewegen"):            # Fortbewegung beginnt nach den Gesten, die im Satz davor stehen
                    eintrag.update({"bild0": min(b1 - 10, b0 + v), "bild1": b1})
                else:
                    eintrag.update({"bild0": min(b1, b0 + 6 + v)})
                    versatz[a["figur"]] = v + 18
                p["aktionen"].append(eintrag)
            for t in b.get("ton", []):
                ziel_bild = next((x["bild0"] for x in p["aktionen"] if x["beat"] == j and x["art"] != "erscheinen"), b0 + 6)
                p["ton"].append({"bild": ziel_bild, "t": round((ziel_bild - 1) / fps, 3), "art": t})
            p["untertitel"].append({"bild0": b0, "bild1": b1, "text": b["text"]})
            bild = b1 + 1
        p["bild1"] = bild - 1
        plan["szenen"].append(p)
    alle = [e for sz in plan["szenen"] for e in sz["einstellungen"]]
    plan["kennzahlen"] = {"einstellungen": len(alle), "dauer_s": round((bild - 1) / fps, 2),
                          "einstellung_dauer_median_s": sorted((e["bild1"] - e["bild0"] + 1) / fps for e in alle)[len(alle) // 2] if alle else None,
                          "anteile_ist": {a: round(sum(e["bewegung"] == a for e in alle) / len(alle), 2) for a in ziel_anteile} if alle else {},
                          "anteile_soll": {a: round(v, 2) for a, v in ziel_anteile.items()},
                          "abblenden": abblenden["ja"], "uebergaenge": abblenden["alle"]}
    return plan
