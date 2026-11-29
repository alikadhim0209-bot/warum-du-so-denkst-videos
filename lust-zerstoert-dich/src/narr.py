"""Erzaehler: zerlegt die ElevenLabs-Aufnahme in Saetze, legt sie auf ihre Startzeit und
erzeugt Wort-Timings fuer die animierten Untertitel (1-3 Woerter, Schluesselwort rot).
Aufruf: python3 narr.py erzaehler.mp3 <arbeitsordner>
 -> ../stimmen/erz_XX.flac, captions.json"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
# (startzeit, text, schluesselwort)
LINES = [
    (0.3, "Es fing mit nur einem an.", "einem"),
    (2.7, "Er hatte Freunde.", "Freunde"),
    (9.9, "Er hatte Selbstvertrauen.", "Selbstvertrauen"),
    (15.3, "Eines Nachts war ihm langweilig.", "langweilig"),
    (19.2, "Dann fand er es.", "es"),
    (25.4, "Es fühlte sich gut an.", "gut"),
    (31.7, "Am nächsten Tag konnte er an nichts anderes denken.", "nichts"),
    (39.3, "Den ganzen Tag.", "Tag"),
    (53.3, "Dann jede Nacht.", "Nacht"),
    (56.7, "Er schaute stundenlang.", "stundenlang"),
    (60.4, "Er gierte danach.", "gierte"),
    (66.9, "Es fühlte sich weniger gut an. Also brauchte er mehr.", "mehr"),
    (75.3, "Er ging nicht mehr raus.", "raus"),
    (81.0, "Seine Freunde hörten auf zu fragen.", "fragen"),
    (89.4, "Das echte Leben kam gegen den Bildschirm nicht an.", "Bildschirm"),
    (95.0, "Nichts fühlte sich mehr genug an.", "genug"),
    (103.3, "Er wusste, dass er aufhören musste.", "aufhören"),
    (106.4, "Er schaltete es aus.", "aus"),
    (113.1, "Dreißig Minuten später.", "später"),
    (118.4, "Er schaute trotzdem. Er konnte nicht aufhören.", "trotzdem"),
    (129.3, "Es hat ihm nie etwas gegeben.", "nie"),
    (131.7, "Es hat nur genommen.", "genommen"),
    (153.4, "Da war noch jemand.", "jemand"),
    (157.15, "Der Drang kam zurück.", "zurück"),
    (159.65, "Schwächer.", "Schwächer"),
    (162.15, "Jede Nacht wurde er leiser.", "leiser"),
    (164.65, "Er gab nicht nach.", "nicht"),
    (169.8, "Und er zerbrach.", "zerbrach"),
    (178.4, "Das echte Leben war langsamer.", "langsamer"),
    (181.6, "Aber es war echt.", "echt"),
    (185.9, "Wähl das Echte.", "Echte"),
]
DISPLAY = {"Dreißig": "30"}

def chunks(words):
    """Woerter in Gruppen zu 1-3 aufteilen, an Satzzeichen trennen"""
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        end = re.search(r"[.,!?…]$", w) or len(cur) == 3
        if not end and len(cur) == 2 and i + 2 < len(words) and re.search(r"[.,!?]$", words[i + 2]):
            end = True  # lieber 2+2 als 3+1
        if end:
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def main():
    src, B = sys.argv[1], sys.argv[2]
    vdir = os.path.join(HERE, "..", "stimmen")
    pre = os.path.join(B, "erz")
    subprocess.run([sys.executable, os.path.join(HERE, "..", "..", "disziplin-kurzfilm", "src", "split_voice.py"), src, pre, str(len(LINES))], check=True)
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    caps = []
    for k, (t0, txt, key) in enumerate(LINES):
        wav = f"{pre}_{k:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, os.path.join(vdir, f"erz_{k:02d}.flac")], check=True)
        a, sr = sf.read(wav, dtype="float32")
        a16 = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
        segs, _ = m.transcribe(a16, language="de", word_timestamps=True, vad_filter=False)
        ww = [w for s in segs for w in s.words]
        words = txt.split()
        dur = len(a) / sr
        if len(ww) == len(words):
            starts = [w.start for w in ww]; ends = [w.end for w in ww]
        else:  # Fallback: nach Zeichenlaenge verteilen
            print(f"  Zeile {k}: {len(ww)} erkannte vs {len(words)} Woerter -> verteilt")
            L = np.cumsum([0] + [len(w) + 2 for w in words]); L = L / L[-1] * (dur - 0.15)
            starts = list(L[:-1] + 0.05); ends = list(L[1:] + 0.05)
        for ci, idx in enumerate(chunks(words)):
            for i in idx:
                w = words[i]
                disp = DISPLAY.get(w, w)
                red = re.sub(r"[^\wäöüÄÖÜß]", "", w).lower() == key.lower()
                caps.append({"line": k, "chunk": ci, "t": round(t0 + starts[i], 3), "end": round(t0 + ends[i], 3), "w": disp.upper(), "red": red})
        print(k, round(dur, 2), txt)
    json.dump({"lines": [l[0] for l in LINES], "words": caps}, open(os.path.join(HERE, "captions.json"), "w"), ensure_ascii=False, indent=0)

if __name__ == "__main__":
    main()
