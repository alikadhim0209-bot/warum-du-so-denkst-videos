"""QA Stufe 1+2: prüft ein Drehbuch (JSON) vor der Produktion. Ohne Blender lauffähig.

Aufruf:  python3 check_drehbuch.py beispiel_drehbuch.json [--wpm 185]
Prüft: Pflichtfelder, Länge (Wörter -> Sekunden), Haken-Satz, jede Zeile in einer Einstellung,
Einstellungsdauer (Bildwechsel-Rhythmus), bekannte Figuren/Sets/Licht/Kamera-Werte, Abwechslung der
Einstellungsgrößen, englische Wörter in Bildtexten. Rückgabecode 1 bei FEHLER.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LICHT = {"SONNE_MITTAG", "GOLDENE_STUNDE", "NACHT_BLAU", "INNEN_WARM", "BUERO_TAG", "WELTRAUM", "BEWOELKT"}
GROESSEN = {"TOTALE", "HALBTOTALE", "AMERIKANISCH", "HALBNAH", "NAH", "GROSS", "DETAIL"}
WINKEL = {"AUGENHOEHE", "FROSCH", "LEICHT_UNTEN", "VOGEL", "TOP_DOWN"}
BEWEGUNG = {"push_in", "pull_out", "orbit", "pan", "tilt", "crane", "roll", "crash_zoom", "statisch"}
UEBERGANG = {"schnitt", "reissschwenk", "match_cut", "ueberblendung", "fahrt_durch", "partikel"}
AKTIONEN = {"idle", "walk", "talk", "wave", "point", "arms_up", "shrug", "nod", "head_shake", "jump", "fall_back", "turn", "hocken"}
ENGLISCH = {"the", "and", "you", "tonight", "first", "line", "room", "inbox", "flushing", "course", "mph", "career", "development"}


def words(t):
    return re.findall(r"[A-Za-zÄÖÜäöüß0-9]+", t)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("datei"); ap.add_argument("--wpm", type=float, default=185.0)
    a = ap.parse_args()
    d = json.loads(Path(a.datei).read_text(encoding="utf-8"))
    out = []

    def add(c, s, t):
        out.append((c, s, t))

    for k in ("titel", "format", "besetzung", "sets", "zeilen", "einstellungen"):
        if k not in d:
            add("pflichtfeld", "FEHLER", f"'{k}' fehlt")
    if any(s == "FEHLER" for _, s, _ in out):
        return report(out)
    figuren = {p.stem for p in (ROOT / "bibliothek" / "figuren").glob("*.json")}
    for fid in d["besetzung"]:
        if fid not in figuren:
            add("besetzung", "FEHLER", f"Figur '{fid}' hat keinen Steckbrief")
    zeilen = {z["id"]: z for z in d["zeilen"]}
    n_words = sum(len(words(z["text"])) for z in d["zeilen"])
    dur = n_words / a.wpm * 60 + 0.25 * len(d["zeilen"])
    ziel = d["format"].get("ziel_dauer_s", 60)
    add("laenge", "OK" if 0.85 * ziel <= dur <= 1.1 * ziel else "WARNUNG", f"{n_words} Wörter ≈ {dur:.0f} s bei {a.wpm:.0f} Wörtern/Min. (Ziel {ziel} s)")
    hook = d["zeilen"][0]
    add("haken", "OK" if hook.get("rolle") == "haken" and len(words(hook["text"])) <= 14 else "WARNUNG",
        f"erster Satz: {len(words(hook['text']))} Wörter, Rolle '{hook.get('rolle')}' (Ziel: Haken ≤ 14 Wörter)")
    rollen = [z.get("rolle") for z in d["zeilen"]]
    for r in ("haken", "aufloesung", "pointe"):
        if r not in rollen:
            add("dramaturgie", "WARNUNG", f"keine Zeile mit Rolle '{r}'")
    covered = set()
    prev_size = []
    for e in d["einstellungen"]:
        eid = e.get("id", "?")
        for zid in e.get("zeilen", []):
            if zid not in zeilen:
                add("einstellung.zeile", "FEHLER", f"{eid}: unbekannte Zeile {zid}")
            covered.add(zid)
        sec = sum(len(words(zeilen[z]["text"])) for z in e.get("zeilen", []) if z in zeilen) / a.wpm * 60
        if sec > 4.5:
            add("rhythmus", "WARNUNG", f"{eid}: ≈ {sec:.1f} s ohne Bildwechsel (Ziel 1,5–2,5 s, max ≈ 4 s) – Einstellung teilen oder Insert einplanen")
        if e.get("set") not in d["sets"]:
            add("einstellung.set", "FEHLER", f"{eid}: Set '{e.get('set')}' nicht definiert")
        s = d["sets"].get(e.get("set"), {})
        licht = s.get("licht") or d["sets"].get(s.get("basis", ""), {}).get("licht")
        if licht not in LICHT:
            add("einstellung.licht", "FEHLER", f"{eid}: Licht '{licht}' unbekannt")
        k = e.get("kamera", {})
        for key, allowed in (("groesse", GROESSEN), ("winkel", WINKEL), ("bewegung", BEWEGUNG)):
            if k.get(key) not in allowed:
                add("einstellung.kamera", "FEHLER", f"{eid}: kamera.{key}='{k.get(key)}' unbekannt")
        if k.get("bewegung") == "statisch":
            add("einstellung.kamera", "WARNUNG", f"{eid}: statische Kamera (Stil: Kamera bewegt sich immer)")
        if e.get("uebergang", "schnitt") not in UEBERGANG:
            add("einstellung.uebergang", "FEHLER", f"{eid}: Übergang '{e.get('uebergang')}' unbekannt")
        for f in e.get("figuren", []):
            if f.get("id") not in d["besetzung"]:
                add("einstellung.figur", "FEHLER", f"{eid}: Figur '{f.get('id')}' nicht in der Besetzung")
            if f.get("aktion", "idle") not in AKTIONEN:
                add("einstellung.aktion", "WARNUNG", f"{eid}: Aktion '{f.get('aktion')}' (noch) nicht in der Bewegungsbibliothek")
        prev_size.append(k.get("groesse"))
        if len(prev_size) >= 3 and len(set(prev_size[-3:])) == 1:
            add("abwechslung", "WARNUNG", f"{eid}: dreimal hintereinander '{k.get('groesse')}'")
        for txt in e.get("bildtexte", []):
            eng = [w for w in words(txt) if w.lower() in ENGLISCH]
            if eng:
                add("sprache", "FEHLER", f"{eid}: englische Wörter im Bild: {', '.join(eng)}")
    missing = [z for z in zeilen if z not in covered]
    add("abdeckung", "OK" if not missing else "FEHLER", "jede Zeile hat eine Einstellung" if not missing else f"ohne Einstellung: {', '.join(missing)}")
    n_shots = len(d["einstellungen"])
    add("schnittfrequenz", "OK" if dur / max(1, n_shots) <= 3.5 else "WARNUNG",
        f"{n_shots} Einstellungen ≈ alle {dur / max(1, n_shots):.1f} s (Ziel ≤ 2,5 s inkl. Inserts/Übergänge; Planung ≤ 3,5 s)")
    return report(out)


def report(out):
    s = {k: sum(1 for _, st, _ in out if st == k) for k in ("OK", "WARNUNG", "FEHLER")}
    print(json.dumps(s, ensure_ascii=False))
    for c, st, t in out:
        print(f"  [{st:7s}] {c}: {t}")
    sys.exit(1 if s["FEHLER"] else 0)


if __name__ == "__main__":
    main()
