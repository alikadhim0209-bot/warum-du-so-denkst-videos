"""EINORDNUNG SEIT AUFTRAG 14: Dies ist NICHT mehr die Produktionskette des Studios. Die Produktionskette ist skripte/30_film.py
(studio/kern/kette.py, 21 Schritte). Diese alte Kette bleibt unveraendert erhalten – als Vergleichsstand fuer die Regressionstests
(qa/kette_selbsttest.py, qa/kern_lauf_test.py) und damit die Testvideos aus Auftrag 11 nachvollziehbar bleiben. Neue Filme entstehen hier nicht.

Stufe 13 – GESCHICHTE -> VIDEO (Auftrag 11). Verbindet die vorhandenen Module Schritt fuer Schritt, nichts davon ist neu gebaut:
jeder Schritt ruft ein bestehendes Modul oder Werkzeug auf und traegt Ergebnis, Dauer und Dateien in PROJEKT/ausgabe/produktion.json ein.

    blender -b --factory-startup -P skripte/13_geschichte_zu_video.py -- PROJEKT [--stil STYLE_002] [--runden 5] [--qualitaet entwurf]
            [--bis-sekunden 15] [--vollfilm-freigegeben] [--lebendig voll|deutlich] [--ohne-render]

--lebendig: ausdruecklich angegeben gilt die Stufe fuer ALLE Szenen dieses Laufs; ohne Angabe gilt der Wert je Szene im Drehbuch
(Standard "voll"). Bis Lauf 3 von Auftrag 11 hatte der Drehbuchwert Vorrang, --lebendig deutlich blieb dadurch wirkungslos.

SPERRE (Auftrag 11, Regel 7): Ohne --vollfilm-freigegeben werden hoechstens --bis-sekunden (Standard 15 s) gerendert und
zusammengebaut – ein ganzer Film braucht die Freigabe des Nutzers. Das Ergebnis heisst dann video_test.mp4.

 1 Geschichte analysieren        studio/geschichte.py          -> PROJEKT/drehbuch.json (ein vorhandenes, von Hand verbessertes bleibt)
 2 Drehbuch-JSON pruefen          studio/drehbuch.py gegen studio/katalog.json; bei Fehlern Abbruch
 3 Stimme erzeugen               werkzeuge/stimme_piper.py     -> ausgabe/produktion/stimme.wav, sprechzeiten.json (gemessene Wortzeiten)
 4 Szenen planen                  Satzdauern aus der STIMME (nicht mehr geschaetzt) -> studio/planung.py -> ausgabe/plan.json
 5 Charaktere auswaehlen          aus dem Drehbuch (Hauptfigur, Outfit je Ort, Monster je Szene, Varianten) – im Protokoll vermerkt
 6 Animationen planen            studio/regie.py mit OPTIONEN_A11 (Gang mit Anlauf/Schlussschritt, Krampus natur, natuerliches Tempo)
 7 Kamera und Licht              Ausschnitt je Einstellung (regie.rahmen), Licht aus dem Schauplatz (+ Wetter) – im Protokoll vermerkt
 8 Pruefen und korrigieren       Szenenpruefung, Vermessung, Videoanalyse, studio/selbstkorrektur.py (Runden), dann Kontrollrunde
 9 Storyboard                    ein Bild je Einstellung + werkzeuge/storyboard_bogen.py
10 Sounddesign                   Toene aus der Regie (Schritte auf gemessenen Fussaufsaetzen), Atmo je Ort, Tonplan -> werkzeuge/tonmischung.py
11 Untertitel                    aus den gemessenen Wortzeiten (werkzeuge/zusammenbau.py, Akzentfarbe des Stils)
12 Rendern                       in der Kontrollrunde, nur bis zur Sperre
13 Qualitaetskontrolle           Bildfolge, Video- und Tonmetrik, Endabnahme mit ALTEN und KALIBRIERTEN Regeln parallel (Standard bleibt
                                 "alt"), Einzelstil, Ton-Bild, Uebergaenge, Verstaendlichkeit
14 Export                        ausgabe/video_test.mp4 (mit Freigabe video.mp4) und ausgabe/bericht.md
"""
import copy
import json
import os
import shutil
import subprocess
import sys
import time

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
sys.path.insert(0, os.path.join(WURZEL, "werkzeuge"))
import bpy  # noqa: E402
import szene_vermessen as sv  # noqa: E402
import zusammenbau as zb  # noqa: E402  (nur schreibe_ass, reines Python)
from studio import geschichte, drehbuch as db, planung, stilprofil, regie, pruefung, render, produktion  # noqa: E402
from studio.selbstkorrektur import Selbstkorrektur  # noqa: E402

VENV = "/root/.horror-venv/bin/python"
FPS = produktion.FPS


def argumente():
    a = _pfad.argumente()
    out = {"projekt": os.path.abspath(a[0]), "stil": "STYLE_002", "runden": 5, "qualitaet": "entwurf", "bis_sekunden": produktion.SPERRE_SEKUNDEN,
           "vollfilm": "--vollfilm-freigegeben" in a, "lebendig": "voll", "lebendig_ausdruecklich": "--lebendig" in a, "render": "--ohne-render" not in a}
    for k, typ in (("stil", str), ("runden", int), ("qualitaet", str), ("bis-sekunden", float), ("lebendig", str)):
        if f"--{k}" in a:
            out[k.replace("-", "_")] = typ(a[a.index(f"--{k}") + 1])
    return out


class Protokoll:
    def __init__(self, pfad, arg):
        self.pfad = pfad
        self.daten = {"start": time.strftime("%Y-%m-%d %H:%M:%S"), "aufruf": {k: v for k, v in arg.items()}, "schritte": []}
        self.t = time.time()

    def schritt(self, nr, name, status, **info):
        jetzt = time.time()
        self.daten["schritte"].append({"nr": nr, "name": name, "status": status, "sekunden": round(jetzt - self.t, 1), **info})
        self.t = jetzt
        json.dump(self.daten, open(self.pfad, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"SCHRITT {nr:>2} {name}: {status}", flush=True)


def venv(*args, pruefen=True):
    r = subprocess.run([VENV] + [str(x) for x in args], capture_output=True, text=True)
    if pruefen and r.returncode not in (0, 1):
        raise RuntimeError(f"{os.path.basename(str(args[0]))} endete mit {r.returncode}: {r.stderr.strip()[-600:]}")
    return r


# ------------------------------------------------------------------ 6-8 und 12: Szenen bauen, messen, (rendern)
def ton_datei(sp, info, ordner):
    json.dump({"szene": sp["id"], "bild0": sp["bild0"], "bild1": sp["bild1"], "ereignisse": [produktion.atmo_ereignis(sp)] + info["toene"]},
              open(os.path.join(ordner, f"{sp['id']}_ton.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)


def ziele_aus(plan, rigs_je):
    out = {}
    for sp in plan["szenen"]:
        rigs = rigs_je.get(sp["id"], {})
        out[sp["id"]] = {e["nr"]: (list(rigs.values()) if e["ziel"] == "beide" else [rigs.get(e["ziel"])]) for e in sp["einstellungen"]}
    return out


def baue_alle(plan, d, korr, aus, prod, render_bis=None, qualitaet="entwurf"):
    vermessungen, rigs_je, szenen = {}, {}, {}
    for sp in plan["szenen"]:
        sc, info = regie.baue_szene(sp, d, {int(k): v for k, v in korr.get(sp["id"], {}).items()}, optionen=regie.OPTIONEN_A11)
        sc.frame_set(sp["bild1"])                                   # pruefen, wenn alle Figuren aufgetreten sind
        e = pruefung.pruefe(sc, "Layout")
        v = sv.vermesse(sc, schritt=1)
        json.dump(v, open(os.path.join(aus, "vermessung", f"{sp['id']}.json"), "w", encoding="utf-8"))
        ton_datei(sp, info, os.path.join(prod, "szenen"))
        meldungen = [f"{p['titel']}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"] if m["stufe"] == "fehler"]
        aussehen = [m for m in meldungen if "Fingerabdruck" in m or "Aussehen weicht" in m]
        szenen[sp["id"]] = {"pruefung": e["ergebnis"], "fehler": meldungen, "fingerabdruecke_unveraendert": not aussehen, "rigs": info["rigs"],
                            "toene": len(info["toene"]), "schritt_toene_gemessen": sum(1 for t in info["toene"] if t.get("quelle") == "Fussaufsatz gemessen"),
                            "licht": info["ort"].get("licht") or info["ort"].get("stimmung"), "wetter": sp.get("wetter"), "lebendig": sp.get("lebendig"),
                            "lebendig_quelle": sp.get("lebendig_quelle")}
        vermessungen[sp["id"]] = v
        rigs_je[sp["id"]] = info["rigs"]
        if render_bis is not None:                                  # Kontrollrunde: Storyboard und Bilder dieser Szene
            render.einstellen(sc, None, "entwurf")
            sc.render.resolution_percentage = 30
            for ein in sp["einstellungen"]:
                mitte = (ein["bild0"] + ein.get("sprung_bilder", 0) + ein["bild1"]) // 2
                render.bild(os.path.join(aus, "storyboard", f"{sp['id']}_E{ein['nr']:02d}.png"), sc, mitte)
            if render_bis >= sp["bild0"]:
                t_r = time.time()
                render.einstellen(sc, None, qualitaet)
                t = render.bildfolge(os.path.join(prod, f"bilder_{qualitaet}"), sp["bild0"], min(sp["bild1"], render_bis), sc)
                szenen[sp["id"]]["sekunden_je_bild"] = t
                szenen[sp["id"]]["render_s"] = round(time.time() - t_r, 1)
        print(f"  gebaut {sp['id']}: Szenenpruefung {e['ergebnis']}", flush=True)
    return vermessungen, rigs_je, szenen


def videoanalyse(aus, prod, name):
    pfad = os.path.join(aus, name)
    subprocess.run(["python3", os.path.join(WURZEL, "qa", "videoanalyse.py"), os.path.join(aus, "vermessung"), os.path.join(prod, "untertitel.ass"),
                    "--aus", pfad, "--ton", os.path.join(prod, "szenen")], capture_output=True, text=True)
    return json.load(open(pfad, encoding="utf-8"))


def main():
    arg = argumente()
    projekt = arg["projekt"]
    aus = os.path.join(projekt, "ausgabe")
    prod = os.path.join(aus, "produktion")
    for o in (aus, prod, os.path.join(aus, "vermessung"), os.path.join(aus, "storyboard"), os.path.join(prod, "szenen")):
        os.makedirs(o, exist_ok=True)
    log = Protokoll(os.path.join(aus, "produktion.json"), arg)
    bericht = {"projekt": os.path.relpath(projekt, WURZEL), "korrekturen": [], "ergebnis": None}
    # 1 + 2 ----------------------------------------------------------------
    pfad_db = os.path.join(projekt, "drehbuch.json")
    if os.path.exists(pfad_db):
        d = db.lade(pfad_db)
        log.schritt(1, "Geschichte analysieren", "uebersprungen", grund="vorhandenes drehbuch.json benutzt (nicht ueberschrieben)")
    else:
        text = open(os.path.join(projekt, "geschichte.txt"), encoding="utf-8").read()
        d = geschichte.drehbuch_aus_text(text, stil=arg["stil"], titel=os.path.basename(os.path.normpath(projekt)))
        json.dump(d, open(pfad_db, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        log.schritt(1, "Geschichte analysieren", "ok", szenen=len(d["szenen"]), saetze=sum(len(s["beats"]) for s in d["szenen"]), datei="drehbuch.json")
    meldungen = db.pruefe(d)
    if any(m["stufe"] == "fehler" for m in meldungen):
        log.schritt(2, "Drehbuch-JSON pruefen", "fehler", meldungen=meldungen)
        return 1
    log.schritt(2, "Drehbuch-JSON pruefen", "ok", meldungen=meldungen)
    profil = stilprofil.lade(d["stil"])
    # 3 ---------------------------------------------------------------------
    st = produktion.sprechtext(d, profil)
    st_pfad = os.path.join(prod, "sprechtext.json")
    alt = json.load(open(st_pfad, encoding="utf-8")) if os.path.exists(st_pfad) else None
    if alt == st and os.path.exists(os.path.join(prod, "sprechzeiten.json")) and os.path.exists(os.path.join(prod, "stimme.wav")):
        zeiten = json.load(open(os.path.join(prod, "sprechzeiten.json"), encoding="utf-8"))
        log.schritt(3, "Stimme erzeugen", "uebersprungen", grund="Sprechtext unveraendert, vorhandene Stimme benutzt")
    else:
        json.dump(st, open(st_pfad, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        venv(os.path.join(WURZEL, "werkzeuge", "stimme_piper.py"), st_pfad)
        zeiten = json.load(open(os.path.join(prod, "sprechzeiten.json"), encoding="utf-8"))
        log.schritt(3, "Stimme erzeugen", "ok", stimme=zeiten["stimme"], dauer_s=zeiten["dauer_s"], woerter=zeiten["woerter_gesamt"],
                    woerter_pro_min=zeiten["woerter_pro_min"], von_der_erkennung_bestaetigt=zeiten["woerter_von_der_erkennung_bestaetigt"],
                    hinweis="Klang nicht angehoert (KI kann nicht hoeren)")
    if len(zeiten["saetze"]) != sum(len(s["beats"]) for s in d["szenen"]):
        log.schritt(4, "Szenen planen", "fehler", grund="Zahl der gesprochenen Saetze passt nicht zum Drehbuch")
        return 1
    # 4 + 5 -----------------------------------------------------------------
    d_t = produktion.zeitplan(d, zeiten)
    plan = planung.plane(d_t, profil)
    stufen = produktion.lebendig_je_szene(d_t, arg["lebendig"], arg["lebendig_ausdruecklich"])   # Fehler aus Lauf 2/3 behoben, siehe dort
    for sp in plan["szenen"]:
        sp["lebendig"], sp["lebendig_quelle"] = stufen[sp["id"]]["lebendig"], stufen[sp["id"]]["quelle"]
    json.dump(plan, open(os.path.join(aus, "plan.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    abw = round(plan["kennzahlen"]["dauer_s"] - zeiten["dauer_s"], 3)
    log.schritt(4, "Szenen planen", "ok", einstellungen=plan["kennzahlen"]["einstellungen"], dauer_s=plan["kennzahlen"]["dauer_s"],
                abweichung_zur_stimme_s=abw, kamera_ist=plan["kennzahlen"]["anteile_ist"], kamera_stil=plan["kennzahlen"]["anteile_soll"])
    log.schritt(5, "Charaktere auswaehlen", "ok", rollen={k: v for k, v in d["figuren"].items()},
                je_szene={sp["id"]: sp["figuren"] for sp in plan["szenen"]}, quelle="studio/geschichte.py (Drehbuch)")
    film = produktion.film(d, plan, profil, zeiten["dauer_s"])
    json.dump(film, open(os.path.join(prod, "film.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    n_bloecke = zb.schreibe_ass(os.path.join(prod, "untertitel.ass"), zeiten, film)
    # 6-8 -------------------------------------------------------------------
    sk = Selbstkorrektur(plan)
    runden = []
    for r in range(1, arg["runden"] + 1):
        verm, rigs_je, szenen = baue_alle(plan, d, sk.korrekturen(), aus, prod)
        va = videoanalyse(aus, prod, f"videoanalyse_runde{r}.json")
        res = sk.runde(r, va["funde"], verm, ziele_aus(plan, rigs_je))
        runden.append({"runde": r, "videoanalyse": va["urteil"], "fehler": va["fehler"], "hinweise": va["hinweise"], "punkte_rahmen": res["punkte"],
                       "angenommen": len(res["angenommen"]), "zurueckgenommen": len(res["zurueckgenommen"]), "neue_versuche": len(res["neue_versuche"]),
                       "szenenpruefung": {k: v["pruefung"] for k, v in szenen.items()},
                       "fingerabdruecke_unveraendert": all(v["fingerabdruecke_unveraendert"] for v in szenen.values())})
        for v in res["neue_versuche"]:
            bericht["korrekturen"].append({"runde": r, "szene": v["einstellung"][0], "einstellung": v["einstellung"][1], "befund": v["befund"], "variante": v["variante"]})
        print(f"RUNDE {r}: {va['urteil']} ({va['fehler']} Fehler, {va['hinweise']} Hinweise), Rahmen-Punkte {res['punkte']}, neue Versuche {len(res['neue_versuche'])}", flush=True)
        if not res["neue_versuche"]:
            break
    log.schritt(6, "Animationen planen", "ok", optionen=regie.OPTIONEN_A11, aktionen={sp["id"]: [f"{a['figur']}:{a.get('name', a['art'])}@{a['bild0']}" for a in sp["aktionen"]]
                                                                                     for sp in plan["szenen"]})
    log.schritt(7, "Kamera und Licht planen", "ok", einstellungen={sp["id"]: [f"E{e['nr']} {e['groesse']}/{e['ziel']}/{e['bewegung']}" for e in sp["einstellungen"]]
                                                                for sp in plan["szenen"]},
                licht={k: {"lebendig": v["lebendig"], "quelle": v["lebendig_quelle"], "wetter": v["wetter"]} for k, v in szenen.items()},
                hinweis="Licht kommt aus dem Schauplatz (keine eigene Lichtplanung)")
    log.schritt(8, "Pruefen und korrigieren", "ok", runden=runden, selbstkorrektur=sk.bericht())
    # Kontrollrunde mit dem besten gemessenen Stand: bauen, messen, Storyboard, rendern ---------------------------------------
    gesamt = plan["szenen"][-1]["bild1"]
    bis = produktion.render_grenze(gesamt, arg["bis_sekunden"], arg["vollfilm"])
    gesperrt = bis < gesamt
    if arg["render"]:
        shutil.rmtree(os.path.join(prod, f"bilder_{arg['qualitaet']}"), ignore_errors=True)
    verm, rigs_je, szenen = baue_alle(plan, d, sk.bestand(), aus, prod, render_bis=bis if arg["render"] else None, qualitaet=arg["qualitaet"])
    va = videoanalyse(aus, prod, "videoanalyse_kontrolle.json")
    bericht.update({"ergebnis": va["urteil"], "kontrolle": {"fehler": va["fehler"], "hinweise": va["hinweise"],
                    "befunde": [{k: f.get(k) for k in ("regel", "urteil", "szene", "figur", "von_s", "bis_s")} for f in va["funde"]]},
                    "kontakt_ton": va.get("kontakt_ton_geprueft", [])})
    json.dump(bericht, open(os.path.join(aus, "bericht.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    venv(os.path.join(WURZEL, "werkzeuge", "storyboard_bogen.py"), aus)
    log.schritt(9, "Storyboard", "ok", datei="ausgabe/storyboard.png", kontrollrunde={"videoanalyse": va["urteil"], "fehler": va["fehler"], "hinweise": va["hinweise"]},
                hinweis="Die Zeit dieses Schritts enthaelt die Kontrollrunde (bauen, messen) und das Rendern der Bilder (Schritt 12)")
    # 10 + 11 ---------------------------------------------------------------
    json.dump(produktion.tonplan(plan, profil, zeiten["dauer_s"]), open(os.path.join(prod, "tonplan.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    venv(os.path.join(WURZEL, "werkzeuge", "tonmischung.py"), prod, "--dauer", zeiten["dauer_s"], "--spuren", os.path.join(prod, "spuren"))
    tb = json.load(open(os.path.join(prod, "ton_bericht.json"), encoding="utf-8"))
    log.schritt(10, "Sounddesign", "ok", lufs=tb["lufs"], spitze_dbtp=tb["spitze_dbtp"], lautheitsumfang_lu=tb["lautheitsumfang_lu"], effekte=tb["effekte"],
                stimme_ueber_begleitung_db=tb["stimme_ueber_begleitung_db"]["median"], spuren="ausgabe/produktion/spuren/{stimme,musik,effekte}.wav",
                hinweis="nur gemessen, nicht angehoert")
    log.schritt(11, "Untertitel synchronisieren", "ok", bloecke=n_bloecke, quelle="gemessene Wortzeiten", akzentfarbe=film["akzent"])
    if not arg["render"]:
        log.schritt(12, "Video rendern", "uebersprungen", grund="--ohne-render")
        return 0
    sperre = (f"aktiv: nur die ersten {bis / FPS:.1f} s gerendert (ganzer Film braucht --vollfilm-freigegeben)" if gesperrt else
              ("Freigabe erteilt: ganzer Film" if arg["vollfilm"] else f"Testsequenz ({gesamt / FPS:.1f} s) liegt unter der Sperre von {arg['bis_sekunden']:.0f} s"))
    log.schritt(12, "Video rendern", "ok", bilder=bis, von=gesamt, sperre=sperre, qualitaet=arg["qualitaet"],
                sekunden_je_bild={k: v.get("sekunden_je_bild") for k, v in szenen.items()}, render_sekunden=round(sum(v.get("render_s", 0) for v in szenen.values()), 1))
    # 13 + 14 ---------------------------------------------------------------
    name = "video" if not gesperrt and arg["vollfilm"] else "video_test"
    venv(os.path.join(WURZEL, "werkzeuge", "zusammenbau.py"), prod, "--bilder", f"bilder_{arg['qualitaet']}", "--ton", "ton.wav", "--aus", f"{name}.mp4",
         *(["--bis", bis] if gesperrt else []))
    video = os.path.join(prod, f"{name}.mp4")
    tag = "kette_" + os.path.basename(os.path.normpath(projekt))
    q = {}
    r = venv(os.path.join(WURZEL, "qa", "bildfolge_pruefen.py"), prod, "--bilder", f"bilder_{arg['qualitaet']}", "--name", tag)
    q["bildfolge"] = r.stdout.strip().splitlines()[-1][:200] if r.stdout.strip() else r.returncode
    venv(os.path.join(WURZEL, "qa", "videometrik.py"), video, "--out", os.path.join(WURZEL, "qa", "berichte"), "--tag", tag)
    venv(os.path.join(WURZEL, "qa", "audiometrik.py"), video, "--out", os.path.join(WURZEL, "qa", "berichte"), "--tag", tag, "--woerter", os.path.join(prod, "wortzeiten_messung.json"))
    dauer = bis / FPS
    for regeln in ("alt", "kalibriert"):
        r = venv(os.path.join(WURZEL, "qa", "stilvergleich.py"), os.path.join(WURZEL, "qa", "berichte", tag), "--soll-dauer", round(dauer - 1, 2), round(dauer + 1, 2), "--regeln", regeln)
        q[f"endabnahme_{regeln}"] = (r.stdout.strip().splitlines() or ["?"])[-1][:200]
    r = venv(os.path.join(WURZEL, "qa", "stilvergleich.py"), os.path.join(WURZEL, "qa", "berichte", tag), "--soll-dauer", round(dauer - 1, 2), round(dauer + 1, 2), "--stil", d["stil"])
    q["endabnahme_einzelstil"] = (r.stdout.strip().splitlines() or ["?"])[-1][:200]
    r = venv(os.path.join(WURZEL, "qa", "tonsync.py"), prod, os.path.join(prod, "spuren", "effekte.wav"), "--szenen", "szenen", "--name", tag)
    q["ton_bild"] = (r.stdout.strip().splitlines() or ["?"])[-1][:200]
    r = venv(os.path.join(WURZEL, "qa", "uebergaenge.py"), prod, os.path.join(WURZEL, "qa", "berichte", f"{tag}_metrik.json"), video, "--szenen", "szenen",
             "--vermessung", os.path.join(aus, "vermessung"), "--stil", d["stil"], "--aus", os.path.join(WURZEL, "qa", "berichte", f"{tag}_uebergaenge.json"))
    q["uebergaenge"] = (r.stdout.strip().splitlines() or ["?"])[-1][:200]
    r = venv(os.path.join(WURZEL, "qa", "verstaendlichkeit.py"), prod, "--ton", f"{name}.mp4", "--name", tag)
    q["verstaendlichkeit"] = (r.stdout.strip().splitlines() or ["?"])[-1][:200]
    log.schritt(13, "Qualitaetskontrolle", "ok", ergebnisse=q, berichte=f"qa/berichte/{tag}_*",
                hinweis="Standard der Endabnahme bleibt 'alt'; 'kalibriert' laeuft parallel und entscheidet nichts. Bei einer Testsequenz sind die Stil-Zaehlwerte nur bedingt aussagekraeftig.")
    shutil.copyfile(video, os.path.join(aus, f"{name}.mp4"))
    log.schritt(14, "Export", "ok", datei=f"ausgabe/{name}.mp4", sekunden=round(dauer, 2), testsequenz=gesperrt or not arg["vollfilm"])
    print("GESCHICHTE->VIDEO fertig:", os.path.join(aus, f"{name}.mp4"))
    return 0


main()
