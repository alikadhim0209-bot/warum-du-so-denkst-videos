#!/usr/bin/env python3
"""Hoerpruefung vorbereiten (Auftrag 11): Liste ALLER Audiospuren des Horror-Projekts, Hoerpaket und Hoerprotokoll fuer einen Menschen.

    python werkzeuge/hoerpruefung.py      ->  docs/hoerpruefung/  (MP3-Dateien, HOERPROTOKOLL.md, audiospuren.json)

Wichtig: Dieses Werkzeug HOERT NICHTS und urteilt nicht ueber den Klang. Es misst Laenge, Lautheit und Spitzen (ffmpeg ebur128),
stellt die Dateien zusammen und schreibt aus den Tonereignissen der Szenen die Fragen, die ein Mensch beim Anhoeren beantworten soll.
Einzelspuren (Stimme / Musik+Atmo / Effekte) entstehen mit werkzeuge/tonmischung.py --spuren --nur-spuren in einem eigenen Ordner –
keine vorhandene Mischung wird ueberschrieben.
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
REPO = os.path.dirname(WURZEL)
ZIEL = os.path.join(WURZEL, "docs", "hoerpruefung")
SPUREN = os.path.join(tempfile.gettempdir(), "hoerpruefung_spuren")   # Einzelspuren, nur lokal (lassen sich jederzeit neu erzeugen)
PY = sys.executable
DW = os.path.join(WURZEL, "projekte", "drei_wesen")
TK = os.path.join(WURZEL, "projekte", "test_kette", "ausgabe", "produktion")

QUELLEN = [  # (Datei relativ zum Repository, Rolle, Herkunft und Lizenz)
    ("animationsstudio/projekte/drei_wesen/stimme.wav", "Erzaehlstimme Drei Wesen (v1 und v2)", "Piper de_DE-thorsten-medium, CC0; bearbeitet (2 Halbtoene tiefer, Hochpass)"),
    ("animationsstudio/projekte/drei_wesen/ton.wav", "Mischung Drei Wesen v1", "werkzeuge/tonmischung.py: Stimme + berechnete Klaenge (keine Samples)"),
    ("animationsstudio/projekte/drei_wesen/ton_v2.wav", "Mischung Drei Wesen v2", "werkzeuge/tonmischung.py --aus ton_v2"),
    ("animationsstudio/projekte/drei_wesen/video.mp4", "Tonspur im Video v1 (AAC)", "Zusammenbau aus ton.wav"),
    ("animationsstudio/projekte/drei_wesen/video_v2.mp4", "Tonspur im Video v2 (AAC)", "Zusammenbau aus ton_v2.wav"),
    ("animationsstudio/projekte/test_kette/ausgabe/produktion/stimme.wav", "Erzaehlstimme Testsequenz (Auftrag 11)", "Piper de_DE-thorsten-medium, CC0"),
    ("animationsstudio/projekte/test_kette/ausgabe/produktion/ton.wav", "Mischung Testsequenz", "werkzeuge/tonmischung.py (aus der Kette skripte/13)"),
    ("animationsstudio/projekte/test_kette/ausgabe/video_test.mp4", "Tonspur im Testvideo (AAC)", "werkzeuge/zusammenbau.py"),
    ("horror-mittagsfrau-10s/voice.mp3", "Stimme Mittagsfrau-Demo (Stufe 1)", "ElevenLabs, Stimme 'Vincent Crowe'"),
    ("horror-mittagsfrau-10s/voice_paced.wav", "Stimme Mittagsfrau-Demo, getaktet (Stufe 1)", "aus voice.mp3"),
    ("horror-mittagsfrau-10s/mix.wav", "Mischung Mittagsfrau-Demo (Stufe 1)", "/horror-Befehl: Stimme + berechnete Klaenge"),
    ("horror-mittagsfrau-10s/video.mp4", "Tonspur Mittagsfrau-Demo (Stufe 1)", "/horror-Befehl"),
    ("horror-mittagsfrau/mix.wav", "Mischung Mittagsfrau lang, ohne Stimme (Stufe 1)", "/horror-Befehl: nur Klaenge (ohne Stimme)"),
    ("horror-mittagsfrau/video.mp4", "Tonspur Mittagsfrau lang (Stufe 1)", "/horror-Befehl"),
]


def messe(pfad):
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels,codec_name:format=duration",
                                      "-of", "json", pfad], capture_output=True, text=True).stdout or "{}")
    st = (info.get("streams") or [{}])[0]
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pfad, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    ende = r[r.rfind("Summary:"):]
    wert = lambda k: float(ende.split(k)[1].split()[0]) if k in ende else None
    return {"dauer_s": round(float(info.get("format", {}).get("duration", 0.0)), 2), "abtastrate": int(st.get("sample_rate", 0) or 0), "kanaele": st.get("channels"),
            "format": st.get("codec_name"), "lufs": wert("I:"), "lautheitsumfang_lu": wert("LRA:"), "spitze_dbtp": wert("Peak:")}


def im_git(rel):
    return subprocess.run(["git", "-C", REPO, "ls-files", "--error-unmatch", rel], capture_output=True).returncode == 0


def mp3(quelle, ziel):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", quelle, "-vn", "-c:a", "libmp3lame", "-b:a", "160k", ziel], check=True)


def spuren(projekt, szenen, ordner):
    os.makedirs(ordner, exist_ok=True)
    subprocess.run([PY, os.path.join(HIER, "tonmischung.py"), projekt, "--szenen", szenen, "--spuren", ordner, "--nur-spuren"], check=True, capture_output=True)


def zeit(t):
    return f"{int(t // 60)}:{t % 60:04.1f}".replace(".", ",")


def fragen_aus(ordner_szenen):
    """Je Tonereignis eine Frage mit Zeitpunkt (aus den *_ton.json der Szenen)."""
    zeilen = []
    for p in sorted(glob.glob(os.path.join(ordner_szenen, "*_ton.json"))):
        d = json.load(open(p, encoding="utf-8"))
        for e in d["ereignisse"]:
            if e["art"] == "atmo":
                zeilen.append((e["t"], f"Szene {d['szene']}: Hintergrundklang wechselt zu '{e['name']}' – hoerbar, passend zum Ort?"))
            elif e["art"] != "stille":
                zeilen.append((e["t"], f"Szene {d['szene']}: Klang '{e['art']}'" + (" (auf dem gemessenen Fussaufsatz)" if e.get("quelle") else "") + " – zu hoeren? Passt er zeitlich zum Bild?"))
    return sorted(zeilen)


def hinweise_testsequenz():
    """Messhinweise zur Testsequenz aus den Berichten der Kette (qa/berichte/kette_test_kette_*), damit sie zum letzten Lauf passen."""
    b = os.path.join(WURZEL, "qa", "berichte", "kette_test_kette_")
    z = []
    if os.path.exists(b + "verstaendlichkeit.json"):
        v = json.load(open(b + "verstaendlichkeit.json", encoding="utf-8"))
        ab = ", ".join(f"„{a['soll']}“ → „{a['gehoert']}“" for a in v["abweichungen"]) or "keine"
        z.append(f"- Testsequenz: Die Spracherkennung versteht {v['richtig_erkannt']} von {v['woerter']} Wörtern (Abweichungen: {ab}).")
    if os.path.exists(b + "tonsync.json"):
        t = json.load(open(b + "tonsync.json", encoding="utf-8"))
        auff = [f"{zeit(r['t_soll'])} '{r['art']}' {r['urteil']}" for r in t["zeilen"] if r["urteil"] != "ok"]
        z.append(f"- Testsequenz, Ton-Bild-Prüfung: {t['ok']} von {t['ereignisse']} Klängen deutlich am richtigen Bild" +
                 (f"; auffällig: {'; '.join(auff)} – bitte besonders darauf achten." if auff else "."))
    if os.path.exists(b + "audio.json"):
        a = json.load(open(b + "audio.json", encoding="utf-8"))["lautheit"]
        z.append(f"- Testsequenz: Lautheit {a['lufs_integriert']} LUFS, Lautheitsumfang {a['lra_lu']} LU, Spitze {a['true_peak_dbtp']} dBTP (gemessen).")
    return z


def main():
    os.makedirs(ZIEL, exist_ok=True)
    liste = []
    for rel, rolle, herkunft in QUELLEN:
        pfad = os.path.join(REPO, rel)
        e = {"datei": rel, "rolle": rolle, "herkunft": herkunft, "vorhanden": os.path.exists(pfad), "im_repository": im_git(rel)}
        if e["vorhanden"]:
            e.update(messe(pfad))
        e["bereitstellbar"] = ("ja" if e["vorhanden"] else "nein – Datei fehlt") + ("" if e["im_repository"] or not e["vorhanden"] else " (nur lokal, nicht im Repository: laesst sich neu erzeugen)")
        liste.append(e)
    # Einzelspuren neu erzeugen (eigener Ordner, nichts wird ueberschrieben)
    spuren(DW, "szenen_v2", os.path.join(SPUREN, "drei_wesen_v2"))
    paket = [("01_drei_wesen_v2_mischung.mp3", os.path.join(DW, "video_v2.mp4"), "Drei Wesen v2 – fertige Tonspur genau wie im Video", "szenen_v2"),
             ("02_drei_wesen_v2_stimme.mp3", os.path.join(SPUREN, "drei_wesen_v2", "stimme.wav"), "Drei Wesen v2 – nur Stimme (vor der Endbearbeitung)", None),
             ("03_drei_wesen_v2_musik_atmo.mp3", os.path.join(SPUREN, "drei_wesen_v2", "musik.wav"), "Drei Wesen v2 – nur Musikbett und Atmo", None),
             ("04_drei_wesen_v2_effekte.mp3", os.path.join(SPUREN, "drei_wesen_v2", "effekte.wav"), "Drei Wesen v2 – nur Effekte", None),
             ("05_drei_wesen_v1_mischung.mp3", os.path.join(DW, "video.mp4"), "Drei Wesen v1 – fertige Tonspur (zum Vergleich mit v2)", "szenen")]
    if os.path.exists(os.path.join(TK, "video_test.mp4")):
        paket += [("06_testsequenz_mischung.mp3", os.path.join(TK, "video_test.mp4"), "Testsequenz Auftrag 11 – fertige Tonspur", "szenen")]
        for name, datei, titel in (("07_testsequenz_stimme.mp3", "stimme.wav", "Testsequenz – nur Stimme"), ("08_testsequenz_musik_atmo.mp3", "musik.wav", "Testsequenz – nur Musik und Atmo"),
                                   ("09_testsequenz_effekte.mp3", "effekte.wav", "Testsequenz – nur Effekte")):
            if os.path.exists(os.path.join(TK, "spuren", datei)):
                paket.append((name, os.path.join(TK, "spuren", datei), titel, None))
    erzeugt = []
    for name, quelle, titel, szenen in paket:
        ziel = os.path.join(ZIEL, name)
        mp3(quelle, ziel)
        erzeugt.append({"datei": f"docs/hoerpruefung/{name}", "inhalt": titel, "quelle": os.path.relpath(quelle, REPO) if quelle.startswith(REPO) else "neu erzeugte Einzelspur (tonmischung --spuren)",
                        **messe(ziel), "groesse_kb": round(os.path.getsize(ziel) / 1024)})
    json.dump({"hinweis": "Messwerte, kein Hoerurteil – die KI kann nicht hoeren.", "audiospuren": liste, "hoerpaket": erzeugt},
              open(os.path.join(ZIEL, "audiospuren.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    # Hoerprotokoll
    z = ["# Hörprüfung – zum Ausfüllen durch einen Menschen", "",
         "Die KI, die diese Dateien zusammengestellt hat, **kann nicht hören**. Alle Angaben unten sind Messwerte oder Zeitpunkte aus den",
         "Bauplänen. Ob der Ton gut klingt, weiß niemand, bis ihn ein Mensch angehört hat. Bitte mit Kopfhörern UND einmal über einen",
         "Handylautsprecher hören (so hören die meisten Zuschauer Shorts).", "",
         "## Dateien", "", "| Datei | Inhalt | Länge | Lautheit (gemessen) | Spitze |", "|---|---|---|---|---|"]
    z += [f"| `{e['datei'].split('/')[-1]}` | {e['inhalt']} | {e['dauer_s']} s | {e['lufs']} LUFS | {e['spitze_dbtp']} dBTP |" for e in erzeugt]
    z += ["", "## Allgemeine Fragen (für jede Mischung 01, 05, 06)", "", "| Frage | 01 v2 | 05 v1 | 06 Test | Bemerkung |", "|---|---|---|---|---|"]
    for f in ("Ist die Stimme überall gut verständlich (auch über den Handylautsprecher)?", "Klingt die Stimme natürlich oder blechern/robotisch?",
              "Passt die Stimme (Tempo, Tiefe) zu einer Gruselgeschichte?", "Ist die Musik zu laut, zu leise oder richtig?",
              "Sind die Effekte zu laut, zu leise oder richtig?", "Gibt es Knacken, Klicken, Rauschen oder Aussetzer? Wenn ja, wann?",
              "Sind die Szenenwechsel im Ton weich oder springt der Ton?", "Ist das Ende (Ausblende) gut?", "Gesamteindruck: würden Sie das so veröffentlichen?"):
        z.append(f"| {f} | | | | |")
    for titel, ordner, datei in (("Drei Wesen v2 (Datei 01, Zeitpunkte wie im Video)", os.path.join(DW, "szenen_v2"), "01"),
                                 ("Testsequenz Auftrag 11 (Datei 06)", os.path.join(TK, "szenen"), "06")):
        if not os.path.isdir(ordner):
            continue
        z += ["", f"## Jeder Klang einzeln: {titel}", "", "| Zeit | Frage | gehört? (ja / nein / unsicher) | Bemerkung |", "|---|---|---|---|"]
        z += [f"| {zeit(t)} | {f} | | |" for t, f in fragen_aus(ordner)]
    z += ["", "## Hinweise der Messung (zur Orientierung, kein Urteil)", "",
          "- Drei Wesen v2, Ton-Bild-Prüfung (Auftrag 09): Windstoß und Knacken wurden als **schwach** gemessen – bitte besonders darauf achten.",
          "- Die Spracherkennung versteht in der Mischung von Drei Wesen 54 von 56 Wörtern („im“ → „in“, „Nachtkrapp“ → „Nachtgrab“) – ob das an der",
          "  Aussprache oder an der Erkennung liegt, kann nur ein Mensch beurteilen.",
          "- In v2 meldet die Erkennung am Ende zusätzlich Wörter, die nicht im Text stehen („SWR 2020“). Das ist vermutlich eine Fehlerkennung in Musik",
          "  oder Stille – bitte trotzdem hören, ob dort etwas Sprachähnliches zu hören ist.",
          "- Der Lautheitsumfang von v2 (3,0 LU) ist kleiner als bei den Referenzen (3,7–4,2 LU): möglicherweise klingt die Mischung gleichförmig.",
          *hinweise_testsequenz(),
          "", "Bitte die ausgefüllte Datei (oder Stichworte) zurückgeben – erst dann gilt der Ton als geprüft."]
    open(os.path.join(ZIEL, "HOERPROTOKOLL.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    print("HOERPRUEFUNG", len(liste), "Audiospuren gelistet,", len(erzeugt), "Dateien im Hoerpaket ->", ZIEL)
    for e in liste:
        print(f"  {'+' if e['vorhanden'] else '-'} {'git' if e['im_repository'] else 'lokal'}  {e['datei']}  {e.get('dauer_s')} s  {e.get('lufs')} LUFS")


if __name__ == "__main__":
    main()
