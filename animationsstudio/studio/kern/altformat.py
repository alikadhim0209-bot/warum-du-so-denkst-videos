"""Adapter drehbuch/1 + plan/1  <->  film/2 (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

    m = aus_alt(drehbuch_mit_zeiten, plan, text=..., katalog=..., manifest=...)     # vorhandene Analyse und Planung ins Modell heben
    d, plan = zu_alt(m)                                                            # zurueck, damit studio/regie.baue_szene() baut

Der Weg hin und zurueck ist VERLUSTFREI: zu_alt(aus_alt(d, plan)) == (d, plan) – geprueft in qa/kern_selbsttest.py an allen
vorhandenen Projekten. Damit baut die unveraenderte Regie aus dem Modell genau dieselbe Szene wie die alte Kette.

Was der Adapter HINZUFUEGT, ist die Herkunft jeder Entscheidung. Sie folgt aus dem, was studio/geschichte.py und studio/planung.py
tatsaechlich tun (im Code nachgelesen, nicht vermutet):
    Ort              "text", wenn ein Ortswort gezaehlt wurde; "annahme", wenn "kein Ortswort – wie davor"
    Wetter           "text" (ein Wetterwort stand im Absatz)
    lebendig         "annahme" (geschichte.py traegt immer "voll" ein); "vorgabe" bei --lebendig
    Hauptfigur       "text", wenn ein Name gefunden wurde, sonst "annahme"; Outfit immer "annahme" (Tabelle je Ort)
    Monster          "text" (Monsterwort); Variante "annahme" (fest verdrahtet)
    Bewegung: Art    "text" (Verb); RICHTUNG "annahme" – geschichte.py liest keine Richtung: Gehen immer rechts, Rennen links,
                     sobald ein Monster da ist, Monster immer nach links
    Ausdruck         "text" (Gefuehlswort)
    Einstellung      Groesse und Ziel "regel" (planung._groesse, Grund steht dabei) oder "vorgabe" (Angabe im Drehbuch);
                     Kamerabewegung "stil" (Anteile des Stilprofils)
Ein Drehbuch, das nicht automatisch erzeugt wurde ("quelle" beginnt nicht mit "automatisch"), gilt als von Hand geschrieben:
alles daraus ist "vorgabe".
"""
import copy

from . import modell

MODUL_A, MODUL_P = "geschichte", "planung"
ZUSATZ_FIGUR = ("art", "hoehe_m", "fingerabdruck_soll")
RICHTUNG_GRUND = ("studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, "
                  "Monster bewegen sich immer nach links")


def _grund(beat, *stichworte):
    for g in beat.get("begruendung", []):
        if all(s in g for s in stichworte):
            return g
    return None


def aus_alt(d, plan, text=None, katalog=None, manifest=None, saetze=None):
    """saetze: [(absatz, text)] aus studio/geschichte.saetze(text), wenn der Originaltext vorliegt – sonst werden die Beats genommen."""
    beat_texte = [b["text"] for sz in d["szenen"] for b in sz["beats"]]
    if saetze is None or [s for _, s in saetze] != beat_texte:
        abweichung = saetze is not None
        saetze = [(None, t) for t in beat_texte]
    else:
        abweichung = False
    m = modell.neu(d.get("titel"), d.get("stil"), saetze, text=text, sprache=d.get("sprache", "de"), fps=plan.get("fps", 30))
    m["quelle"]["analyse"] = d.get("quelle")
    if abweichung:
        m["quelle"]["hinweis"] = "die Saetze des Textes stimmen nicht mit den Beats des Drehbuchs ueberein – Saetze aus dem Drehbuch genommen"
    auto = str(d.get("quelle", "")).startswith("automatisch")
    hk = (lambda h: h) if auto else (lambda h: "vorgabe")
    m["verstaendnis"]["verfahren"] = "Schluesselwoerter (studio/geschichte.py)" if auto else "von Hand geschriebenes Drehbuch"
    m["planung"].update({"stilwerte": copy.deepcopy(plan.get("stilwerte")), "kennzahlen": copy.deepcopy(plan.get("kennzahlen")), "titel": plan.get("titel")})
    m["altformat"] = {"drehbuch": {k: copy.deepcopy(v) for k, v in d.items() if k not in ("figuren", "szenen")}, "szenen": {}}
    kat_m = (katalog or {}).get("monster", {})
    man_m = (manifest or {}).get("monster", {})
    alle_beats = [b for sz in d["szenen"] for b in sz["beats"]]
    for rolle, f in d["figuren"].items():
        neu = copy.deepcopy(f)
        if "monster" in f:
            neu["art"] = "monster"
            if f["monster"] in kat_m:
                neu["hoehe_m"] = kat_m[f["monster"]]["hoehe_m"]
            eintrag = man_m.get(f["monster"], {})
            fa = eintrag.get("varianten", {}).get(f.get("variante")) if f.get("variante") else eintrag.get("fingerabdruck")
            if fa:
                neu["fingerabdruck_soll"] = fa
            m["figuren"][rolle] = neu
            g = next((x for x in (_grund(b, f["monster"], "erscheint") for b in alle_beats) if x), None)
            modell.entscheide(m, MODUL_A, f"figuren.{rolle}.monster", f["monster"], hk("text"), g or "Monster des Drehbuchs")
            if f.get("variante"):
                modell.entscheide(m, MODUL_A, f"figuren.{rolle}.variante", f["variante"], hk("annahme"), "in studio/geschichte.py fest eingetragen")
        else:
            neu["art"] = "hauptfigur"
            m["figuren"][rolle] = neu
            name = f.get("name_im_text")
            modell.entscheide(m, MODUL_A, f"figuren.{rolle}.vorlage", f.get("vorlage"), hk("text" if name else "annahme"),
                              f"Hauptfigur: haeufigster Name '{name}'" if name else "kein Name gefunden – Standardfigur")
            if f.get("outfit"):
                modell.entscheide(m, MODUL_A, f"figuren.{rolle}.outfit", f["outfit"], hk("annahme"), "Tabelle Outfit je Ort (erster Ort der Geschichte)")
    nr = 0
    for dsz, psz in zip(d["szenen"], plan["szenen"]):
        if dsz["id"] != psz["id"]:
            raise ValueError(f"Drehbuch und Plan passen nicht zusammen: Szene {dsz['id']} / {psz['id']}")
        sid = dsz["id"]
        p = f"szenen[{sid}]"
        sz = {"id": sid, "ort": psz["ort"], "umgebung": {"lebendig": psz.get("lebendig"), "wetter": psz.get("wetter")}, "figuren": list(psz["figuren"]),
              "uebergang_rein": psz.get("uebergang_rein"), "bild0": psz["bild0"], "bild1": psz["bild1"], "beats": [], "bewegungen": [], "ausdruecke": [],
              "einstellungen": copy.deepcopy(psz["einstellungen"]), "ton": [], "untertitel": copy.deepcopy(psz["untertitel"])}
        if "lebendig_quelle" in psz:
            sz["umgebung"]["lebendig_quelle"] = psz["lebendig_quelle"]
        m["altformat"]["szenen"][sid] = {"felder": [k for k in dsz if k != "beats"], "werte": {k: copy.deepcopy(dsz[k]) for k in ("lebendig", "wetter") if k in dsz},
                                         "plan_felder": list(psz), "beats": [list(b) for b in dsz["beats"]]}
        m["szenen"].append(sz)
        erster = dsz["beats"][0] if dsz["beats"] else {}
        g_ort = _grund(erster, "Ort ")
        modell.entscheide(m, MODUL_A, f"{p}.ort", sz["ort"], hk("annahme" if g_ort and "kein Ortswort" in g_ort else "text"), g_ort or "Ort des Drehbuchs",
                          satz=f"s{nr + 1:02d}")
        quelle_l = psz.get("lebendig_quelle")
        if sz["umgebung"]["lebendig"] is not None:
            modell.entscheide(m, "produktion" if quelle_l else MODUL_A, f"{p}.umgebung.lebendig", sz["umgebung"]["lebendig"],
                              "vorgabe" if quelle_l == "Aufruf --lebendig" else hk("annahme"),
                              f"Stufe der Umgebungsbewegung: {quelle_l or 'Drehbuch'}" + (" (geschichte.py traegt immer 'voll' ein)" if auto and quelle_l != "Aufruf --lebendig" else ""))
        if sz["umgebung"]["wetter"] is not None:
            modell.entscheide(m, MODUL_A, f"{p}.umgebung.wetter", sz["umgebung"]["wetter"], hk("text"), "Wetterwort im Absatz")
        aktionen, ausdruecke, toene = iter(psz["aktionen"]), iter(psz["ausdruecke"]), iter(psz["ton"])
        for j, b in enumerate(dsz["beats"]):
            nr += 1
            satz = f"s{nr:02d}"
            ut = psz["untertitel"][j]
            beat = {"id": f"b{j + 1:02d}", "satz": satz, "bild0": ut["bild0"], "bild1": ut["bild1"]}
            beat.update({k: copy.deepcopy(v) for k, v in b.items() if k not in ("aktionen", "ausdruecke", "ton")})
            sz["beats"].append(beat)
            for a in b.get("aktionen", []):
                pa = next(aktionen)
                bew = dict({"id": f"m{len(sz['bewegungen']) + 1:02d}"}, **copy.deepcopy(pa))
                sz["bewegungen"].append(bew)
                q = f"{p}.bewegungen[{bew['id']}]"
                wort = a.get("name", a["art"])
                modell.entscheide(m, MODUL_A, f"{q}.art", a["art"], hk("text"), _grund(b, wort.replace("AN_", "")) or _grund(b, a["art"]) or "Aktion des Drehbuchs", satz=satz)
                if a.get("name") is not None:
                    modell.entscheide(m, MODUL_A, f"{q}.name", a["name"], hk("text"), _grund(b, a["name"]) or "Geste des Drehbuchs", satz=satz)
                if a.get("richtung") is not None:
                    modell.entscheide(m, MODUL_A, f"{q}.richtung", a["richtung"], hk("annahme"), RICHTUNG_GRUND if auto else "Richtung des Drehbuchs", satz=satz)
            for rolle, ausdruck in (b.get("ausdruecke") or {}).items():
                pa = next(ausdruecke)
                x = dict({"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j}, **copy.deepcopy(pa))
                sz["ausdruecke"].append(x)
                modell.entscheide(m, MODUL_A, f"{p}.ausdruecke[{x['id']}].ausdruck", ausdruck, hk("text"),
                                  _grund(b, "Mimik", ausdruck) or _grund(b, "Ausdruck", ausdruck) or "Ausdruck des Drehbuchs", satz=satz)
            for _ in b.get("ton", []):
                sz["ton"].append(dict({"id": f"t{len(sz['ton']) + 1:02d}", "beat": j}, **copy.deepcopy(next(toene))))
        for e in sz["einstellungen"]:
            q = f"{p}.einstellungen[{e['nr']}]"
            satz = sz["beats"][e["beat"]]["satz"] if e.get("beat") is not None and e["beat"] < len(sz["beats"]) else None
            h = "vorgabe" if e.get("grund") == "Drehbuch" else "regel"
            modell.entscheide(m, MODUL_P, f"{q}.groesse", e["groesse"], h, e.get("grund") or "", satz=satz)
            modell.entscheide(m, MODUL_P, f"{q}.ziel", e["ziel"], h, e.get("grund") or "", satz=satz)
            modell.entscheide(m, MODUL_P, f"{q}.bewegung", e["bewegung"], "stil", "Anteile der Kamerabewegungen des Stilprofils (groesster Rueckstand)", satz=satz)
    return m


def zu_alt(m):
    """(drehbuch/1 mit den Zeiten des Modells, plan/1) – genau die Eingaben, die studio/regie.baue_szene() erwartet."""
    alt = m.get("altformat", {"drehbuch": {}, "szenen": {}})
    d = {}
    kopf = dict({"format": "drehbuch/1", "titel": m.get("titel"), "sprache": m.get("sprache"), "stil": m.get("stil")}, **alt["drehbuch"])
    kopf.update({"titel": m.get("titel"), "stil": m.get("stil")})
    for k in list(alt["drehbuch"]) or list(kopf):
        d[k] = kopf[k]
    d["figuren"] = {rolle: {k: copy.deepcopy(v) for k, v in f.items() if k not in ZUSATZ_FIGUR} for rolle, f in m["figuren"].items()}
    d["szenen"] = []
    plan = {"format": "plan/1", "fps": m["planung"].get("fps", 30), "stil": m.get("stil"), "titel": m["planung"].get("titel", m.get("titel")), "szenen": []}
    for sz in m["szenen"]:
        a = alt["szenen"].get(sz["id"], {})
        felder = a.get("felder") or ["id", "ort", "lebendig", "wetter", "figuren"]
        werte = {"id": sz["id"], "ort": sz["ort"], "lebendig": a.get("werte", {}).get("lebendig", sz["umgebung"].get("lebendig")),
                 "wetter": sz["umgebung"].get("wetter"), "figuren": list(sz["figuren"])}
        dsz = {k: copy.deepcopy(werte[k]) for k in felder if k in werte}
        dsz["beats"] = []
        for j, beat in enumerate(sz["beats"]):
            b = {k: copy.deepcopy(v) for k, v in beat.items() if k not in ("id", "satz", "bild0", "bild1")}
            b["aktionen"] = [{k: copy.deepcopy(v) for k, v in x.items() if k not in ("id", "beat", "bild0", "bild1")} for x in sz["bewegungen"] if x["beat"] == j]
            b["ausdruecke"] = {x["figur"]: x["ausdruck"] for x in sz["ausdruecke"] if x["beat"] == j}
            b["ton"] = [x["art"] for x in sz["ton"] if x["beat"] == j]
            reihenfolge = (a.get("beats") or [[]] * len(sz["beats"]))[j] if j < len(a.get("beats") or []) else []
            dsz["beats"].append({k: b[k] for k in reihenfolge if k in b} if reihenfolge else b)
        d["szenen"].append(dsz)
        werte_p = {"id": sz["id"], "ort": sz["ort"], "lebendig": sz["umgebung"].get("lebendig"), "wetter": sz["umgebung"].get("wetter"), "figuren": list(sz["figuren"]),
                   "uebergang_rein": sz.get("uebergang_rein"), "bild0": sz["bild0"], "einstellungen": copy.deepcopy(sz["einstellungen"]),
                   "aktionen": [{k: copy.deepcopy(v) for k, v in x.items() if k != "id"} for x in sz["bewegungen"]],
                   "ausdruecke": [{k: copy.deepcopy(v) for k, v in x.items() if k not in ("id", "beat")} for x in sz["ausdruecke"]],
                   "ton": [{k: copy.deepcopy(v) for k, v in x.items() if k not in ("id", "beat")} for x in sz["ton"]],
                   "untertitel": copy.deepcopy(sz["untertitel"]), "bild1": sz["bild1"]}
        if "lebendig_quelle" in sz["umgebung"]:
            werte_p["lebendig_quelle"] = sz["umgebung"]["lebendig_quelle"]
        plan["szenen"].append({k: werte_p[k] for k in (a.get("plan_felder") or list(werte_p)) if k in werte_p})
    if m["planung"].get("stilwerte") is not None:
        plan["stilwerte"] = copy.deepcopy(m["planung"]["stilwerte"])
    if m["planung"].get("kennzahlen") is not None:
        plan["kennzahlen"] = copy.deepcopy(m["planung"]["kennzahlen"])
    return d, plan
