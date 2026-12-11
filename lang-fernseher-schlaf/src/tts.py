"""Sprecherspur + Zeitplan.  Aufruf: python3 tts.py <buildDir>
Ergebnis: <buildDir>/voice.wav (48 kHz mono) und <buildDir>/timeline.json (Einstellungen, Woerter, Untertitel)."""
import asyncio, json, os, re, subprocess, sys
import certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts, numpy as np, soundfile as sf
import story

SR = 48000
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
GAP_LINE, GAP_SHOT, LEAD_IN, TAIL = 0.28, 0.5, 0.5, 1.6


async def synth(text, mp3):
    for attempt in range(4):
        try:
            com = edge_tts.Communicate(text, story.VOICE, rate=story.RATE, pitch=story.PITCH, boundary="WordBoundary")
            words = []
            with open(mp3, "wb") as f:
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
            return words
        except Exception as e:  # Netzfehler -> nochmal
            print("  retry", attempt, e)
            await asyncio.sleep(2 + attempt * 3)
    raise RuntimeError("TTS fehlgeschlagen: " + text)


def load(mp3):
    wav = mp3[:-4] + ".wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1", wav], check=True)
    a, _ = sf.read(wav, dtype="float32")
    env = np.convolve(np.abs(a), np.ones(240) / 240, mode="same")
    idx = np.where(env > 0.012)[0]
    s, e = max(0, idx[0] - int(0.03 * SR)), min(len(a), idx[-1] + int(0.1 * SR))
    return a[s:e], s / SR


def tokens_timed(text, words, start, dur, off):
    """Ordnet jedem Text-Token (mit Satzzeichen) eine Zeit zu: gleiche Woerter sind Anker, der Rest wird interpoliert."""
    toks = text.split()
    norm = lambda x: re.sub(r"[^\wäöüß]", "", x.lower())
    times, wi = [None] * len(toks), 0
    for i, tk in enumerate(toks):
        for j in range(wi, min(wi + 4, len(words))):
            if norm(words[j]["w"]) == norm(tk) and norm(tk):
                times[i] = start + words[j]["t"] - off
                wi = j + 1
                break
    if times[0] is None:
        times[0] = start
    anchors = [(i, t) for i, t in enumerate(times) if t is not None] + [(len(toks), start + dur)]
    for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
        for i in range(i0 + 1, i1):
            times[i] = t0 + (t1 - t0) * (i - i0) / (i1 - i0)
    return [{"w": tk, "t": round(t, 3)} for tk, t in zip(toks, times)]


def chunks(toks):
    out, cur = [], []
    for tk in toks:
        cur.append(tk)
        n = sum(len(c["w"]) for c in cur) + len(cur) - 1
        if re.search(r"[.,:!?]$", tk["w"]) or len(cur) >= 4 or n >= 20:
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


t = LEAD_IN
pieces, shots, caps = [], [], []
for si, sh in enumerate(story.SHOTS):
    shot = {k: v for k, v in sh.items() if k != "lines"}
    shot["lines"] = []
    for li, text in enumerate(sh["lines"]):
        mp3 = os.path.join(OUT, f"{sh['id']}_{li}.mp3")
        meta = mp3 + ".json"
        if os.path.exists(meta) and json.load(open(meta))["text"] == text + story.VOICE + story.RATE:
            words = json.load(open(meta))["words"]
        else:
            words = asyncio.run(synth(text, mp3))
            json.dump({"text": text + story.VOICE + story.RATE, "words": words}, open(meta, "w"))
        a, off = load(mp3)
        dur = len(a) / SR
        pieces.append((t, a))
        toks = tokens_timed(text, words, t, dur, off)
        shot["lines"].append({"text": text, "start": round(t, 3), "end": round(t + dur, 3), "words": toks})
        cs = chunks(toks)
        for k, c in enumerate(cs):
            end = cs[k + 1][0]["t"] if k + 1 < len(cs) else t + dur + 0.2
            caps.append({"start": round(c[0]["t"] - 0.04, 3), "end": round(end - 0.04, 3), "words": c})
        t += dur + GAP_LINE
    t += GAP_SHOT - GAP_LINE
    shots.append(shot)

# Schnitt jeweils kurz vor der ersten Zeile der Einstellung
for i, s in enumerate(shots):
    s["start"] = 0.0 if i == 0 else round(s["lines"][0]["start"] - 0.22, 3)
total = round(t + TAIL, 2)
for i, s in enumerate(shots):
    s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else total

mix = np.zeros(int(total * SR) + SR, dtype=np.float32)
for s, a in pieces:
    i0 = int(s * SR); mix[i0:i0 + len(a)] += a
mix = mix / (np.max(np.abs(mix)) or 1) * 0.9
sf.write(os.path.join(OUT, "voice.wav"), mix[: int(total * SR)], SR)
json.dump({"fps": 30, "duration": total, "shots": shots, "captions": caps},
          open(os.path.join(OUT, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for s in shots:
    print(f"{s['start']:7.2f}-{s['end']:7.2f} {s['id']} {s['kind']}")
print("Dauer:", total, "s  | Woerter:", sum(len(l['words']) for s in shots for l in s['lines']))
