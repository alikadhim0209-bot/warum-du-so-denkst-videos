#!/usr/bin/env python3
"""Zusammenbau eines Films: gerenderte Bilder + Abblenden + Untertitel + Einblendungen + Ton -> video.mp4

    python werkzeuge/zusammenbau.py projekte/<projekt> [--bilder bilder_sendung] [--aus video.mp4] [--ton ton.wav] [--bis BILD]

Liest   film.json                Akzentfarbe, Uebergaenge je Szene ("abblende" | "hart"), Schlussblende, Einblendungen (Monstername + Herkunft)
        sprechzeiten.json        Wortzeiten fuer die Untertitel
        szenen/*_ton.json        Bildbereiche der Szenen
        ton.wav                  fertige Tonmischung (--ton: eine andere Mischung derselben Fassung, z. B. ton_v2.wav)
Schreibt untertitel.ass und das Video (H.264, 30 Bilder/s, AAC).

Untertitel nach der Referenzmessung (Style-Bible, Abschnitt Untertitel): Source Sans 3 Bold, Textmitte bei 80,6 % der Bildhoehe,
hoechstens drei Woerter je Block, das gesprochene Wort in der Akzentfarbe, gesprochene weiss, kommende leicht gedimmt.
Abblende zwischen Szenen: 4 Bilder ab + 4 Bilder auf bis auf 25 % Resthelligkeit (gemessen) – die Schrift blendet nicht mit.
"""
import glob
import json
import os
import re
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
SCHRIFTEN = os.path.normpath(os.path.join(HIER, "..", "..", ".claude", "skills", "horror", "engine", "fonts"))
B, H, FPS = 1080, 1920, 30
ABBLENDE = [0.85, 0.65, 0.45, 0.25]                      # Helligkeit der letzten vier Bilder vor dem Schnitt; danach gespiegelt


def ass_zeit(s):
    s = max(0.0, s)
    return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"


def ass_farbe(hexfarbe):
    h = hexfarbe.lstrip("#")
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&".upper()


def bloecke(satz):
    """Teilt einen Satz in Bloecke zu hoechstens drei Woertern: erst an Kommas, dann gleichmaessig (7 -> 3+2+2)."""
    marken = satz["text"].split()
    woerter = satz["woerter"]
    assert len(marken) == len(woerter), (satz["text"], len(marken), len(woerter))
    phrasen, akt = [], []
    for m, w in zip(marken, woerter):
        akt.append((m, w))
        if m[-1] in ",;:":
            phrasen.append(akt); akt = []
    if akt:
        phrasen.append(akt)
    out = []
    for p in phrasen:
        k = -(-len(p) // 3)
        basis, rest = divmod(len(p), k)
        i = 0
        for j in range(k):
            n = basis + (1 if j < rest else 0)
            out.append(p[i:i + n]); i += n
    return out


def schreibe_ass(pfad, zeiten, film):
    akzent, weiss, matt = ass_farbe(film.get("akzent", "#fdd264")), "&HFFFFFF&", "&HD0D0D0&"
    kopf = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {B}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Untertitel,Source Sans 3,{film.get("untertitel_groesse", 104)},&H00FFFFFF,&H00FFFFFF,&H00181410,&H78000000,-1,0,0,0,100,100,0,0,1,4.5,3,5,40,40,0,1
Style: Name,Source Sans 3 Black,{film.get("name_groesse", 116)},&H00FFFFFF,&H00FFFFFF,&H00181410,&H78000000,-1,0,0,0,100,100,2,0,1,5,4,5,40,40,0,1
Style: Herkunft,Source Sans 3,46,&H00FFFFFF,&H00FFFFFF,&H00181410,&H78000000,-1,0,0,0,100,100,3,0,1,3,2,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    zeilen = []
    titel = {e["marke"]: e for e in film.get("einblendungen", [])}      # Saetze, die als Namenstafel statt als Untertitel erscheinen
    alle = [b for s in zeiten["saetze"] if s.get("marke") not in titel for b in bloecke(s)]
    y = round(H * 0.806)
    for bi, block in enumerate(alle):
        # Folgt der naechste Block ohne Sprechpause, wechselt die Schrift hart; nur an echten Pausen blendet sie ein und aus
        davor = bi > 0 and block[0][1]["start"] - alle[bi - 1][-1][1]["ende"] < 0.30
        danach = bi + 1 < len(alle) and alle[bi + 1][0][1]["start"] - block[-1][1]["ende"] < 0.30
        start = block[0][1]["start"] - (0.0 if davor else 0.06)
        ende = alle[bi + 1][0][1]["start"] if danach else block[-1][1]["ende"] + 0.22
        for i, (_, w) in enumerate(block):
            a = start if i == 0 else w["start"]
            e = block[i + 1][1]["start"] if i + 1 < len(block) else ende
            text = " ".join("{\\c" + (weiss if j < i else akzent if j == i else matt) + "}" + m for j, (m, _) in enumerate(block))
            ein = 90 if i == 0 and not davor else 0
            aus = 110 if i == len(block) - 1 and not danach else 0
            blende = f"\\fad({ein},{aus})" if ein or aus else ""
            zeilen.append(f"Dialogue: 2,{ass_zeit(a)},{ass_zeit(e)},Untertitel,,0,0,0,,{{\\pos({B // 2},{y})\\blur0.6{blende}}}{text}")
    marke = {s["marke"]: s for s in zeiten["saetze"]}
    for e in film.get("einblendungen", []):
        # Namenstafel an der Stelle der Untertitel: gross, in der Akzentfarbe, mit kurzem Aufspringen; darunter die Herkunft
        a = marke[e["marke"]]["start"] - 0.06 + e.get("versatz_s", 0.0)
        z = min(a + e.get("dauer_s", 1.5), min((s["start"] for s in zeiten["saetze"] if s["start"] > a + 0.3), default=1e9) - 0.08)
        pop = "\\fad(110,160)\\fscx114\\fscy114\\t(0,180,\\fscx100\\fscy100)\\blur0.8"
        zeilen.append(f"Dialogue: 3,{ass_zeit(a)},{ass_zeit(z)},Name,,0,0,0,,{{\\pos({B // 2},{y - 16})\\c{akzent}{pop}}}{e['titel']}")
        if e.get("zeile"):
            zeilen.append(f"Dialogue: 3,{ass_zeit(a + 0.16)},{ass_zeit(z)},Herkunft,,0,0,0,,{{\\pos({B // 2},{y + 78})\\c{akzent}\\fad(140,160)\\blur0.6}}{e['zeile']}")
    open(pfad, "w", encoding="utf-8").write(kopf + "\n".join(zeilen) + "\n")
    return len(alle)


def main():
    projekt = os.path.abspath(sys.argv[1])
    arg = sys.argv[2:]
    opt = lambda k, d=None: arg[arg.index("--" + k) + 1] if "--" + k in arg else d
    film = json.load(open(os.path.join(projekt, "film.json"), encoding="utf-8"))
    zeiten = json.load(open(os.path.join(projekt, "sprechzeiten.json"), encoding="utf-8"))
    szenen = sorted((json.load(open(p, encoding="utf-8")) for p in glob.glob(os.path.join(projekt, "szenen", "*_ton.json"))), key=lambda s: s["bild0"])
    letztes = int(opt("bis", szenen[-1]["bild1"]))
    bilder = os.path.join(projekt, opt("bilder", "bilder_sendung"))
    fehlend = [f for f in range(1, letztes + 1) if not os.path.exists(os.path.join(bilder, f"b{f:05d}.png"))]
    if fehlend:
        sys.exit(f"Es fehlen {len(fehlend)} Bilder, z. B. {fehlend[:5]} – erst fertig rendern.")
    ass = os.path.join(projekt, "untertitel.ass")
    n_bloecke = schreibe_ass(ass, zeiten, film)
    filter_ = []
    for s in szenen[1:]:
        if film.get("uebergaenge", {}).get(s["szene"], "hart") != "abblende" or s["bild0"] > letztes:
            continue
        c = s["bild0"] - 1                                   # ffmpeg zaehlt ab 0: Index des ersten Bildes der neuen Szene
        for i, f in enumerate(ABBLENDE):
            for n in (c - len(ABBLENDE) + i, c + len(ABBLENDE) - 1 - i):
                filter_.append(f"colorchannelmixer=rr={f}:gg={f}:bb={f}:enable='eq(n,{n})'")
    ass_esc = ass.replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
    filter_.append(f"ass='{ass_esc}':fontsdir='{SCHRIFTEN}'")
    dauer = letztes / FPS
    sb = film.get("schlussblende_s", 0.5)
    if "--bis" not in arg and sb:
        filter_.append(f"fade=t=out:st={dauer - sb:.3f}:d={sb:.3f}")
    filter_.append("format=yuv420p")
    ziel = os.path.join(projekt, opt("aus", "video.mp4"))
    cmd = ["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-start_number", "1", "-i", os.path.join(bilder, "b%05d.png"), "-i", os.path.join(projekt, opt("ton", "ton.wav")),
           "-frames:v", str(letztes), "-vf", ",".join(filter_), "-c:v", "libx264", "-preset", "slow", "-crf", str(film.get("crf", 17)), "-profile:v", "high",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:a", "aac", "-b:a", "192k", "-t", f"{dauer:.3f}", "-movflags", "+faststart", ziel]
    subprocess.run(cmd, check=True)
    # Wortzeiten im Format der Messwerkzeuge (qa/audiometrik.py --woerter)
    json.dump([{"words": [{"w": m, "s": w["start"], "e": w["ende"]} for m, w in zip(s["text"].split(), s["woerter"])]} for s in zeiten["saetze"]],
              open(os.path.join(projekt, "wortzeiten_messung.json"), "w", encoding="utf-8"), ensure_ascii=False)
    info = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate", "-of", "json", ziel], capture_output=True, text=True).stdout
    d = json.loads(info)
    print("FILM", json.dumps({"datei": os.path.relpath(ziel, projekt), "sekunden": round(float(d["format"]["duration"]), 2), "mb": round(int(d["format"]["size"]) / 1e6, 2),
                              "bild": [x for x in d["streams"] if x.get("width")][0], "untertitel_bloecke": n_bloecke, "abblenden": sum(1 for s in szenen[1:] if film.get("uebergaenge", {}).get(s["szene"]) == "abblende")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
