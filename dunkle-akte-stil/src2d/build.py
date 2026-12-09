"""Baut voice.wav + timeline.json fuer mehrere Akte.
Aufruf: python3 build.py <buildDir> <sceneDir> 1 2 3 ...   (erwartet aktN.json, aktN.txt, <build>/vN.mp3, <build>/wN.json)
aktN.json: {"tempo":..,"chunks":[[text, shot?, flag?],..]}  (von Hand)  oder  {"tempo":..,"marks":[[anker, shot?, flags..],..]} (automatisch)."""
import json, re, subprocess, sys
import numpy as np, soundfile as sf
B, S = sys.argv[1:3]; acts = sys.argv[3:]
SR = 48000; LEAD = 0.3; GAP = 0.45
norm = lambda w: re.sub(r"[^a-zäöüß0-9']", "", w.lower())
END = ".,?!:…"
def auto_chunks(words, marks):
    nw = [norm(w) for w in words]; brk = {}; pos = 0
    for m in marks:
        a = [norm(x) for x in m[0].split()]
        i = next(i for i in range(pos, len(nw)) if nw[i:i + len(a)] == a)
        brk[i] = m; pos = i + 1
    out = []; cur = []
    def flush(final):
        if not cur: return
        toks = [words[j].replace('"', '“').upper() for j in cur]
        if final:
            core = [re.sub(r"[^A-ZÄÖÜẞ']", "", x.replace("ß", "ẞ")) for x in toks]
            b = max(range(len(toks)), key=lambda j: (len(core[j]), j))
            if len(core[b]) >= 4: toks[b] = re.sub(r"^(„?)(.*?)(“?,?)$", r"\1*\2*\3", toks[b])
        m = brk.get(cur[0])
        out.append([" ".join(toks)] + (list(m[1:]) if m else []))
        cur.clear()
    for i, w in enumerate(words):
        if i in brk: flush(True)
        cur.append(i)
        endc = w.rstrip('"“”').endswith(tuple(END)) or w.endswith("-")
        if endc: flush(True)
        elif len(cur) == 3:
            nxt_end = i + 1 < len(words) and (i + 1) not in brk
            flush(False)
    flush(True)
    return out
voice = np.zeros(int(LEAD * SR), dtype=np.float32); chunks = []; shots = []
for a in acts:
    A = json.load(open(f"{S}/akt{a}.json")); tempo = A.get("tempo", 1.0)
    Wd = [w for w in json.load(open(f"{B}/w{a}.json"))["words"] if w.get("type", "word") == "word"]
    if "chunks" in A: CH = A["chunks"]
    else:
        words = open(f"{S}/akt{a}.txt").read().split(); assert len(words) == len(Wd), (a, len(words), len(Wd))
        CH = auto_chunks(words, A["marks"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{B}/v{a}.mp3", "-af", f"atempo={tempo}", "-ar", str(SR), "-ac", "1", f"{B}/_a.wav"], check=True)
    x, _ = sf.read(f"{B}/_a.wav", dtype="float32"); off = len(voice) / SR; i = 0
    for c in CH:
        n = len(c[0].split()); ws = Wd[i:i + n]; i += n
        t0 = ws[0]["start"] / tempo + off; t1 = ws[-1]["end"] / tempo + off
        chunks.append({"text": c[0], "t0": round(t0, 3), "t1": round(t1, 3)})
        if len(c) > 1 and c[1]: shots.append({"name": c[1], "t0": round(t0 - 0.06, 3), "flags": {}})
        for fl in c[2:]:
            if fl: shots[-1]["flags"][fl] = round(t0, 3)
    assert i == len(Wd), (a, i, len(Wd))
    voice = np.concatenate([voice, x, np.zeros(int(GAP * SR), dtype=np.float32)])
shots[0]["t0"] = 0
end = chunks[-1]["t1"] + 1.3
shots.append({"name": "theEnd", "t0": round(end, 3), "flags": {}})
dur = end + 3.0
for a, b in zip(shots, shots[1:] + [{"t0": dur}]): a["t1"] = b["t0"]
for a, b in zip(chunks, chunks[1:] + [None]): a["end"] = b["t0"] if b and b["t0"] - a["t1"] < 0.9 else a["t1"] + 0.35
voice = np.pad(voice, (0, max(0, int(dur * SR) - len(voice))))
sf.write(f"{B}/voice.wav", voice, SR)
json.dump({"fps": 30, "duration": round(dur, 3), "chunks": chunks, "shots": shots}, open(f"{B}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("duration", round(dur, 1), "shots", len(shots), "chunks", len(chunks))
