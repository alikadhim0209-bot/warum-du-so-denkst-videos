"""Baut timeline.json + voice.wav aus Sprecher-MP3, Wort-Zeiten (ElevenLabs Scribe) und akt-Datei.
Aufruf: python3 build.py <akt.json> <voice.mp3> <words.json> <buildDir>"""
import json, subprocess, sys
akt, mp3, wordsf, B = sys.argv[1:5]
A = json.load(open(akt)); tempo = A.get("tempo", 1.0)
W = json.load(open(wordsf)); W = W["words"] if isinstance(W, dict) else W
W = [w for w in W if w.get("type", "word") == "word"]
lead = 0.3
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", f"atempo={tempo},adelay={int(lead*1000)}", "-ar", "48000", "-ac", "1", f"{B}/voice.wav"], check=True)
chunks, shots, i = [], [], 0
for c in A["chunks"]:
    text = c[0]; n = len(text.split())
    ws = W[i:i + n]; i += n
    t0 = ws[0]["start"] / tempo + lead; t1 = ws[-1]["end"] / tempo + lead
    chunks.append({"text": text, "t0": round(t0, 3), "t1": round(t1, 3), "said": " ".join(w["text"] for w in ws)})
    if len(c) > 1 and c[1]:
        shots.append({"name": c[1], "t0": round(t0 - 0.06, 3), "flags": {}})
    if len(c) > 2: shots[-1]["flags"][c[2]] = round(t0, 3)
assert i == len(W), (i, len(W))
shots[0]["t0"] = 0
dur = chunks[-1]["t1"] + 1.6
for a, b in zip(shots, shots[1:] + [{"t0": dur}]): a["t1"] = b["t0"]
for a, b in zip(chunks, chunks[1:] + [None]):
    a["end"] = b["t0"] if b and b["t0"] - a["t1"] < 0.9 else a["t1"] + 0.35
json.dump({"fps": 30, "duration": round(dur, 3), "chunks": chunks, "shots": shots}, open(f"{B}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("duration", dur, "shots", len(shots))
for c in chunks: print(f'{c["t0"]:6.2f} {c["text"]:28s} | {c["said"]}')
