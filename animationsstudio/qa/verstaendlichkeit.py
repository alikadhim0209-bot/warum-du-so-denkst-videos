#!/usr/bin/env python3
"""verstaendlichkeit.py – versteht eine Spracherkennung die Erzaehlstimme in der fertigen Mischung?

    python qa/verstaendlichkeit.py projekte/<projekt> [--ton ton.wav | video.mp4] [--name BERICHTSNAME]

Laesst faster-whisper die fertige Tonspur hoeren (ohne den Text zu kennen) und vergleicht Wort fuer Wort mit sprechzeiten.json.
Das ist kein Ersatz fuer menschliches Hoeren – aber ein Wort, das die Maschine in der Mischung nicht mehr erkennt, ist ein Warnzeichen
fuer zu laute Musik oder Effekte an dieser Stelle. Schreibt qa/berichte/<projekt>_verstaendlichkeit.json.
"""
import difflib, json, os, re, subprocess, sys
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))


def main():
    projekt = os.path.abspath(sys.argv[1])
    ton = os.path.join(projekt, sys.argv[sys.argv.index("--ton") + 1] if "--ton" in sys.argv else "ton.wav")
    zeiten = json.load(open(os.path.join(projekt, "sprechzeiten.json"), encoding="utf-8"))
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", ton, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(roh, np.int16).astype(np.float32) / 32768.0
    from faster_whisper import WhisperModel
    seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(x, language=zeiten.get("sprache", "de"), beam_size=5, condition_on_previous_text=False)
    gehoert = " ".join(s.text.strip() for s in seg)
    norm = lambda t: re.findall(r"[0-9a-zäöüß]+", t.lower())
    soll = [w["wort"].lower() for s in zeiten["saetze"] for w in s["woerter"]]
    ist = norm(gehoert)
    sm = difflib.SequenceMatcher(a=soll, b=ist, autojunk=False)
    richtig = sum(i1 - i0 for tag, i0, i1, j0, j1 in sm.get_opcodes() if tag == "equal")
    abweichungen = [{"soll": " ".join(soll[i0:i1]), "gehoert": " ".join(ist[j0:j1])} for tag, i0, i1, j0, j1 in sm.get_opcodes() if tag != "equal"]
    bericht = {"ton": os.path.relpath(ton, projekt), "woerter": len(soll), "richtig_erkannt": richtig, "anteil": round(richtig / len(soll), 3), "gehoert": gehoert, "abweichungen": abweichungen}
    name = sys.argv[sys.argv.index("--name") + 1] if "--name" in sys.argv else os.path.basename(projekt)
    json.dump(bericht, open(os.path.join(HIER, "berichte", name + "_verstaendlichkeit.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("VERSTAENDLICHKEIT", f"{richtig} von {len(soll)} Woertern erkannt ({richtig / len(soll) * 100:.0f} %)", "| Abweichungen:", abweichungen)
    print("  gehoert:", gehoert)


if __name__ == "__main__":
    main()
