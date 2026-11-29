#!/usr/bin/env python3
"""audiometrik.py – misst die Tonspur eines Videos (Lautheit, Sprache, Musikbett, Effekte, Stille).

Aufruf
------
    python audiometrik.py VIDEO --out ORDNER [--tag NAME] [--woerter whisper.json]

`--woerter`: optionale Wortzeiten (Liste von Segmenten mit `words: [{w,s,e}]`, wie sie
`werkzeuge/transkript.py` schreibt). Ohne diese Datei wird Sprache ueber die Energie im
Sprachband (300–3400 Hz) geschaetzt und im Ergebnis als "geschaetzt" markiert.

Braucht: ffmpeg, numpy, scipy.  Ausgabe: ORDNER/NAME_audio.json
"""
import argparse, json, re, subprocess, sys
import numpy as np
from scipy import signal

SR = 44100


def load(video):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return x


def ebur128(video):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", video, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = err[err.rfind("Summary:"):]
    def grab(pat):
        m = re.search(pat, tail)
        return float(m.group(1)) if m else None
    return {"lufs_integriert": grab(r"I:\s+(-?[\d.]+) LUFS"), "lra_lu": grab(r"LRA:\s+(-?[\d.]+) LU"), "true_peak_dbtp": grab(r"Peak:\s+(-?[\d.]+) dBFS")}


def band_rms(x, lo, hi):
    sos = signal.butter(4, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def db(v):
    return float(20 * np.log10(max(v, 1e-9)))


def f0_median(mono, mask_frames, hop=512, win=2048):
    """Grundton der Stimme ueber Autokorrelation (nur in Sprach-Frames)."""
    vals = []
    lo, hi = int(SR / 320), int(SR / 60)
    for k in np.flatnonzero(mask_frames)[::3]:
        seg = mono[k * hop: k * hop + win]
        if len(seg) < win: break
        seg = seg - seg.mean()
        if np.sqrt((seg ** 2).mean()) < 0.01: continue
        ac = signal.correlate(seg, seg, mode="full")[win - 1:]
        if ac[0] <= 0: continue
        ac = ac / ac[0]
        j = lo + int(np.argmax(ac[lo:hi]))
        if ac[j] > 0.45:
            vals.append(SR / j)
    return (round(float(np.median(vals)), 1), len(vals)) if vals else (None, 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("--out", default="."); ap.add_argument("--tag", default=None); ap.add_argument("--woerter", default=None)
    a = ap.parse_args()
    tag = a.tag or a.video.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    x = load(a.video); L, R = x[:, 0], x[:, 1]; mono = x.mean(1); dur = len(mono) / SR
    res = {"datei": a.video, "dauer_s": round(dur, 2)}
    res["lautheit"] = ebur128(a.video)
    res["lautheit"]["spitze_dbfs"] = round(db(np.abs(x).max()), 2)
    res["lautheit"]["rms_dbfs"] = round(db(np.sqrt((mono ** 2).mean())), 2)
    side = (L - R) / 2; mid = (L + R) / 2
    res["stereo"] = {"korrelation_lr": round(float(np.corrcoef(L, R)[0, 1]), 3), "seite_zu_mitte_db": round(db(np.sqrt((side ** 2).mean())) - db(np.sqrt((mid ** 2).mean())), 1)}

    hop = 512
    nfr = len(mono) // hop
    fr_t = np.arange(nfr) * hop / SR
    sp = band_rms(mono, 300, 3400)
    e_sp = np.sqrt(np.add.reduceat(sp[: nfr * hop] ** 2, np.arange(0, nfr * hop, hop)) / hop)
    e_all = np.sqrt(np.add.reduceat(mono[: nfr * hop] ** 2, np.arange(0, nfr * hop, hop)) / hop)

    words = None
    if a.woerter:
        segs = json.load(open(a.woerter))
        words = [w for s in segs for w in s.get("words", [])]
        speech = np.zeros(nfr, bool)
        for w in words:
            speech[int(w["s"] * SR / hop): int(w["e"] * SR / hop) + 1] = True
        gaps = [words[i + 1]["s"] - words[i]["e"] for i in range(len(words) - 1)]
        sent_end = [i for i, w in enumerate(words[:-1]) if w["w"].strip()[-1:] in ".!?"]
        comma = [i for i, w in enumerate(words[:-1]) if w["w"].strip()[-1:] in ",;:"]
        span = words[-1]["e"] - words[0]["s"]
        res["sprache"] = {"quelle": "Whisper-Wortzeiten (gemessen)", "woerter": len(words), "erstes_wort_s": round(words[0]["s"], 2), "letztes_wort_ende_s": round(words[-1]["e"], 2),
                          "woerter_pro_min_gesamt": round(len(words) / span * 60, 1),
                          "woerter_pro_min_reine_sprechzeit": round(len(words) / max(1e-6, sum(w["e"] - w["s"] for w in words)) * 60, 1),
                          "pause_nach_satz_median_s": round(float(np.median([gaps[i] for i in sent_end])), 2) if sent_end else None,
                          "pause_nach_komma_median_s": round(float(np.median([gaps[i] for i in comma])), 2) if comma else None,
                          "pausen_ueber_1s": int(sum(g > 1.0 for g in gaps)), "laengste_pause_s": round(float(max(gaps)), 2),
                          "saetze": len(sent_end) + 1, "sprechanteil": round(float(speech.mean()), 3)}
    else:
        thr = np.percentile(e_sp, 60) * 0.5
        speech = signal.medfilt((e_sp > thr).astype(np.float32), 21) > 0.5
        res["sprache"] = {"quelle": "Energie im Sprachband (geschaetzt)", "sprechanteil": round(float(speech.mean()), 3)}
    # Einsatz der Stimme aus der Energie im Sprachband (Wortzeiten des ersten Worts sind bei ASR ungenau)
    on_thr = np.percentile(e_sp, 75) * 0.35
    on = np.flatnonzero(signal.medfilt((e_sp > on_thr).astype(np.float32), 5) > 0.5)
    res["sprache"]["stimme_setzt_ein_s"] = round(float(fr_t[on[0]]), 2) if len(on) else None
    f0, nf0 = f0_median(mono, speech, hop)
    res["sprache"]["grundton_hz_median"] = f0; res["sprache"]["grundton_messpunkte"] = nf0
    res["sprache"]["pegel_sprache_dbfs"] = round(db(np.sqrt((e_all[speech] ** 2).mean())), 1) if speech.any() else None

    # Musikbett / Atmosphaere: nur in Sprechpausen (mind. 0.25 s von Sprache entfernt)
    pad = int(0.25 * SR / hop)
    near = np.convolve(speech.astype(np.float32), np.ones(2 * pad + 1), mode="same") > 0
    bed = ~near
    res["bett"] = {"anteil_zeit_ohne_sprache": round(float(bed.mean()), 3)}
    if bed.sum() > 50:
        idx = np.flatnonzero(bed)
        chunks = np.concatenate([mono[k * hop: (k + 1) * hop] for k in idx])
        f, p = signal.welch(chunks, SR, nperseg=8192)
        tot = p.sum()
        def share(lo, hi): return round(float(p[(f >= lo) & (f < hi)].sum() / tot), 3)
        res["bett"].update({"pegel_dbfs": round(db(np.sqrt((chunks ** 2).mean())), 1),
                            "abstand_zur_sprache_db": round(res["sprache"]["pegel_sprache_dbfs"] - db(np.sqrt((chunks ** 2).mean())), 1) if res["sprache"]["pegel_sprache_dbfs"] is not None else None,
                            "energieanteil_unter_120hz": share(0, 120), "energieanteil_120_500hz": share(120, 500), "energieanteil_500_2000hz": share(500, 2000),
                            "energieanteil_ueber_2000hz": share(2000, 22050), "staerkste_frequenz_hz": round(float(f[np.argmax(p[f > 25]) + np.searchsorted(f, 25)]), 1)})

    # Effekte: breitbandige Einsaetze (Spektralfluss ueber 1,5 kHz und unter 150 Hz), getrennt in/ausserhalb Sprache
    _, _, Z = signal.stft(mono, SR, nperseg=2048, noverlap=2048 - hop, boundary=None)
    mag = np.abs(Z); ff = np.fft.rfftfreq(2048, 1 / SR)
    def flux(lo, hi):
        b = np.log1p(40 * mag[(ff >= lo) & (ff < hi)])
        d = np.maximum(b[:, 1:] - b[:, :-1], 0).sum(0)
        return np.concatenate([[0], d])
    events = []
    for name, lo, hi in (("sub", 25, 80), ("hoch", 1500, 9000)):          # "sub" liegt unter dem Grundton der Stimme -> auch in Sprache belastbar
        fl = flux(lo, hi); fl = fl / (np.median(fl) + 1e-9)
        pk, _ = signal.find_peaks(fl, height=6.0, distance=int(0.35 * SR / hop), prominence=4.0)
        for k in pk:
            if k < len(speech):
                events.append({"t": round(float(k * hop / SR), 2), "band": name, "staerke": round(float(fl[k]), 1), "in_sprache": bool(near[k])})
    events.sort(key=lambda e: e["t"])
    sub = [e for e in events if e["band"] == "sub"]
    hi_out = [e for e in events if e["band"] == "hoch" and not e["in_sprache"]]
    res["effekte"] = {"sub_schlaege": len(sub), "sub_schlaege_pro_10s": round(len(sub) / dur * 10, 2), "hohe_einsaetze_ausserhalb_sprache": len(hi_out),
                      "hinweis": "Sub-Schlaege (25–80 Hz: Booms, Klopfen, Stampfen) sind auch unter Sprache messbar. Hohe Einsaetze (Klirren, Zischen) "
                                 "lassen sich innerhalb der Sprache nicht von Konsonanten trennen und werden nur in Sprechpausen gezaehlt.",
                      "sub_liste": sub, "hoch_liste_ausserhalb_sprache": hi_out}

    # Stille-Loecher: Gesamtpegel faellt deutlich unter das Bett
    ref = np.percentile(e_all, 20)
    quiet = e_all < max(ref * 0.25, 10 ** (-60 / 20))
    holes, k = [], 0
    while k < nfr:
        if quiet[k]:
            j = k
            while j + 1 < nfr and quiet[j + 1]: j += 1
            if (j - k) * hop / SR >= 0.2 and 0.3 < k * hop / SR < dur - 1.0:
                holes.append({"t": round(float(k * hop / SR), 2), "dauer_s": round(float((j - k) * hop / SR), 2)})
            k = j + 1
        else:
            k += 1
    res["stille_loecher"] = holes
    res["ende"] = {"ausblende_letzte_s_db": round(db(np.sqrt((mono[-SR:] ** 2).mean())) - db(np.sqrt((mono[-4 * SR:-3 * SR] ** 2).mean())), 1)}
    json.dump(res, open(f"{a.out}/{tag}_audio.json", "w"), indent=1, ensure_ascii=False)
    print(json.dumps({k: v for k, v in res.items() if k not in ("effekte",)}, ensure_ascii=False))
    print("effekte: sub", res["effekte"]["sub_schlaege"], "| hoch ausserhalb Sprache", res["effekte"]["hohe_einsaetze_ausserhalb_sprache"])


if __name__ == "__main__":
    sys.exit(main())
