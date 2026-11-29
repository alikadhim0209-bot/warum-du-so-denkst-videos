"""Stufe 12 – GESCHICHTE -> STORYBOARD, mit Pruefung und Selbstkorrektur (Auftrag 10). Erzeugt KEIN fertiges Video.

    blender -b --factory-startup -P skripte/12_geschichte_zu_storyboard.py -- PROJEKTORDNER [--stil STYLE_002] [--runden 3] [--prozent 30]

Kette (jeder Schritt ist ein eigenes, einzeln nutzbares Modul):
  1. PROJEKTORDNER/geschichte.txt -> Drehbuch (studio/geschichte.py). Liegt schon ein drehbuch.json im Ordner, wird DIESES benutzt
     (von Hand nachgebessert) und nicht ueberschrieben.
  2. Drehbuch pruefen (studio/drehbuch.py gegen studio/katalog.json) – bei Fehlern Abbruch mit Bericht.
  3. Plan: Einstellungen, Kamerabewegung, Uebergaenge, Aktionen, Toene (studio/planung.py, Kennzahlen aus dem Stilprofil).
  4. Je Szene bauen (studio/regie.py), Szenenpruefung (studio/pruefung.py), Bild-fuer-Bild-Vermessung (qa/szene_vermessen.py),
     Storyboardbild je Einstellung.
  5. Videoanalyse ueber alle Szenen (qa/videoanalyse.py, mit Untertitelzeiten und Tonplan).
  6. Selbstkorrektur: Befunde am Bildausschnitt (Anschnitt, Kopffreiheit, Randluft, Schrift ueber Kopf/Auge, Fuesse angeschnitten)
     werden in eine Korrektur der betroffenen Einstellung uebersetzt (verschieben / weiten); dann zurueck zu 4. Hoechstens --runden.
  7. Storyboard-Bogen (werkzeuge/storyboard_bogen.py) und Bericht PROJEKTORDNER/ausgabe/bericht.json und .md.
Was die Selbstkorrektur NICHT anfasst: Bewegungsfehler (Rutschen, Eintauchen, Tempo), Ton – die werden gemeldet, nicht verdeckt.
"""
import json
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import szene_vermessen as sv  # noqa: E402
from studio import geschichte, drehbuch as db, planung, stilprofil, regie, pruefung, render  # noqa: E402

KORRIGIERBAR = {"anschnitt_stehend", "kopffreiheit", "randluft", "schrift_kopf", "schrift_auge", "fuesse_angeschnitten"}
GRENZE_FAKTOR, GRENZE_DX = 1.6, 1.2          # mehr Korrektur je Einstellung nicht – dann "nicht automatisch loesbar" (statt Pendeln)
VENV = "/root/.horror-venv/bin/python"


def argumente():
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = {"projekt": a[0], "stil": "STYLE_002", "runden": 3, "prozent": 30}
    for k in ("stil", "runden", "prozent"):
        if f"--{k}" in a:
            v = a[a.index(f"--{k}") + 1]
            out[k] = int(v) if k != "stil" else v
    return out


def ass_zeit(bild, fps=30):
    s = (bild - 1) / fps
    return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"


def korrektur_aus(fund, e, verm, ist_ziel=True):
    """Uebersetzt einen Befund in eine Aenderung des Ausschnitts (Meter auf der Spielebene / Faktor der Bildhoehe).
    Zielfigur der Einstellung: zu ihr hin verschieben und weiten. Nebenfigur, die am Rand angeschnitten ist: aus dem Bild schieben."""
    bild = int(round(fund["von_s"] * 30)) + 1
    eintrag = min(verm["bilder"], key=lambda b: abs(b["bild"] - bild))
    cx, cz, h = eintrag["kamera"]
    breite = h * 1080 / 1920
    x = eintrag["figuren"].get(fund["figur"], {})
    k = x.get("kopf")
    r = fund["regel"]
    if r in ("anschnitt_stehend", "randluft") and k:
        mitte = (k[0] + k[2]) / 2
        if not ist_ziel and "oben" not in fund.get("rand", []):
            return {"dx": round(-0.3 * breite if mitte < 0.5 else 0.3 * breite, 3)}   # Nebenfigur ganz hinaus statt halb im Bild
        return {"dx": round((mitte - 0.5) * breite * 0.8, 3), "faktor": 1.12}
    if r == "kopffreiheit":
        return {"dz": round(0.08 * h, 3), "faktor": 1.08}
    if r in ("schrift_kopf", "schrift_auge") and k:
        unten = k[3]                                                  # Unterkante des Kopfes (0 = oben, 1 = unten); muss ueber 0,72 liegen
        return {"dz": round(-max(0.05, unten - 0.70) * h, 3)}
    if r == "fuesse_angeschnitten":
        return {"faktor": 1.10, "dz": round(-0.05 * h, 3)}
    return None


def main():
    arg = argumente()
    projekt = arg["projekt"]
    aus = os.path.join(projekt, "ausgabe")
    for o in ("vermessung", "ton", "storyboard"):
        os.makedirs(os.path.join(aus, o), exist_ok=True)
    bericht = {"projekt": projekt, "schritte": []}
    pfad_db = os.path.join(projekt, "drehbuch.json")
    if os.path.exists(pfad_db):
        d = db.lade(pfad_db)
        bericht["drehbuch"] = "vorhandenes drehbuch.json benutzt (nicht ueberschrieben)"
    else:
        text = open(os.path.join(projekt, "geschichte.txt"), encoding="utf-8").read()
        d = geschichte.drehbuch_aus_text(text, stil=arg["stil"], titel=os.path.basename(os.path.normpath(projekt)))
        json.dump(d, open(pfad_db, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        bericht["drehbuch"] = "aus geschichte.txt erzeugt -> drehbuch.json"
    meldungen = db.pruefe(d)
    bericht["drehbuch_pruefung"] = meldungen
    if any(m["stufe"] == "fehler" for m in meldungen):
        bericht["ergebnis"] = "abgebrochen: Drehbuch fehlerhaft"
        json.dump(bericht, open(os.path.join(aus, "bericht.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print("ABBRUCH Drehbuch:", meldungen)
        return 1
    plan = planung.plane(d, stilprofil.lade(d["stil"]))
    json.dump(plan, open(os.path.join(aus, "plan.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    bericht["plan"] = plan["kennzahlen"]
    with open(os.path.join(aus, "untertitel.ass"), "w", encoding="utf-8") as f:
        f.write("[Events]\n")
        for sp in plan["szenen"]:
            for u in sp["untertitel"]:
                f.write(f"Dialogue: 0,{ass_zeit(u['bild0'])},{ass_zeit(u['bild1'] + 1)},Untertitel,,0,0,0,,{u['text']}\n")
    korrekturen = {sp["id"]: {} for sp in plan["szenen"]}
    protokoll = []
    for runde in range(1, arg["runden"] + 1):
        szenen_info = {}
        for sp in plan["szenen"]:
            sc, info = regie.baue_szene(sp, d, {int(k): v for k, v in korrekturen[sp["id"]].items()})
            sc.frame_set(sp["bild1"])                                 # pruefen, wenn alle Figuren aufgetreten sind (vorher sind spaete Monster verborgen)
            e = pruefung.pruefe(sc, "Layout")
            verm = sv.vermesse(sc, schritt=1)
            json.dump(verm, open(os.path.join(aus, "vermessung", f"{sp['id']}.json"), "w", encoding="utf-8"))
            json.dump({"szene": sc.name, "bild0": sp["bild0"], "bild1": sp["bild1"], "ereignisse": info["toene"]},
                      open(os.path.join(aus, "ton", f"{sp['id']}_ton.json"), "w", encoding="utf-8"), indent=1)
            render.einstellen(sc, None, "entwurf")
            sc.render.resolution_percentage = arg["prozent"]
            for ein in sp["einstellungen"]:
                mitte = (ein["bild0"] + ein.get("sprung_bilder", 0) + ein["bild1"]) // 2
                render.bild(os.path.join(aus, "storyboard", f"{sp['id']}_E{ein['nr']:02d}.png"), sc, mitte)
            szenen_info[sp["id"]] = {"rigs": info["rigs"], "pruefung": e["ergebnis"], "fehler": [f"{p['titel']}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"] if m["stufe"] == "fehler"],
                                     "rahmen": info["rahmen"], "toene": len(info["toene"]), "verm": verm}
            print(f"RUNDE {runde} {sp['id']}: Szenenpruefung {e['ergebnis']}", flush=True)
        va_pfad = os.path.join(aus, f"videoanalyse_runde{runde}.json")
        subprocess.run(["python3", os.path.join(WURZEL, "qa", "videoanalyse.py"), os.path.join(aus, "vermessung"), os.path.join(aus, "untertitel.ass"),
                        "--aus", va_pfad, "--ton", os.path.join(aus, "ton")], capture_output=True, text=True)
        va = json.load(open(va_pfad, encoding="utf-8"))
        neu = 0
        for fund in va["funde"]:
            if fund.get("regel") not in KORRIGIERBAR or fund.get("urteil") == "OK":
                continue
            sp = next(s for s in plan["szenen"] if s["id"] == fund["szene"])
            bild = int(round(fund["von_s"] * 30)) + 1
            ein = next((x for x in sp["einstellungen"] if x["bild0"] <= bild <= x["bild1"]), None)
            if ein is None:
                continue
            ziel_rigs = [szenen_info[sp["id"]]["rigs"].get(z) for z in (sp["figuren"] if ein["ziel"] == "beide" else [ein["ziel"]])]
            k = korrektur_aus(fund, ein, szenen_info[sp["id"]]["verm"], ist_ziel=fund.get("figur") in ziel_rigs)
            if not k:
                continue
            alt = korrekturen[sp["id"]].get(str(ein["nr"]), {})
            if alt.get("gesperrt"):
                continue
            zusammen = {"dx": round(alt.get("dx", 0) + k.get("dx", 0), 3), "dz": round(alt.get("dz", 0) + k.get("dz", 0), 3),
                        "faktor": round(alt.get("faktor", 1.0) * k.get("faktor", 1.0), 3)}
            if zusammen["faktor"] > GRENZE_FAKTOR or abs(zusammen["dx"]) > GRENZE_DX:
                korrekturen[sp["id"]][str(ein["nr"])] = dict(alt, gesperrt=True)
                protokoll.append({"runde": runde, "szene": sp["id"], "einstellung": ein["nr"], "befund": fund["regel"], "zeit_s": fund["von_s"],
                                  "figur": fund.get("figur"), "korrektur": None, "gesamt": alt, "hinweis": "Grenze erreicht – nicht automatisch loesbar, bleibt als Befund stehen"})
                continue
            if zusammen != alt:
                korrekturen[sp["id"]][str(ein["nr"])] = zusammen
                neu += 1
                protokoll.append({"runde": runde, "szene": sp["id"], "einstellung": ein["nr"], "befund": fund["regel"], "zeit_s": fund["von_s"],
                                  "figur": fund.get("figur"), "korrektur": k, "gesamt": zusammen})
        bericht["schritte"].append({"runde": runde, "videoanalyse": va["urteil"], "fehler": va["fehler"], "hinweise": va["hinweise"],
                                    "befunde": [{k: f.get(k) for k in ("regel", "urteil", "szene", "figur", "von_s", "bis_s")} for f in va["funde"]],
                                    "neue_korrekturen": neu, "szenenpruefung": {s: {"ergebnis": v["pruefung"], "fehler": v["fehler"]} for s, v in szenen_info.items()}})
        print(f"RUNDE {runde}: Videoanalyse {va['urteil']} ({va['fehler']} Fehler, {va['hinweise']} Hinweise), {neu} neue Korrekturen", flush=True)
        if neu == 0:
            break
    bericht["korrekturen"] = protokoll
    bericht["ergebnis"] = bericht["schritte"][-1]["videoanalyse"]
    bericht["kontakt_ton"] = va.get("kontakt_ton_geprueft", [])
    json.dump(bericht, open(os.path.join(aus, "bericht.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump(korrekturen, open(os.path.join(aus, "korrekturen.json"), "w", encoding="utf-8"), indent=1)
    r = subprocess.run([VENV, os.path.join(WURZEL, "werkzeuge", "storyboard_bogen.py"), aus], capture_output=True, text=True)
    print(r.stdout.strip()[-300:], r.stderr.strip()[-300:])
    print("GESCHICHTE->STORYBOARD", bericht["ergebnis"], "|", len(protokoll), "Korrekturen in", len(bericht["schritte"]), "Runden ->", aus)
    return 0


if __name__ == "__main__":
    main()
