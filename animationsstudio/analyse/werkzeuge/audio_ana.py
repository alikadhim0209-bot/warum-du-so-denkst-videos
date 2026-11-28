"""Audio-Analyse eines Videos: Stems (Demucs), Whisper-Wortzeiten, Lautheit, Pegel, Tempo, Tonhoehe.
Aufruf: python3 -I audio_ana.py <ordner mit video.mp4>"""
import json, os, subprocess, sys, re
import numpy as np, soundfile as sf
d = sys.argv[1]; v = os.path.join(d, "video.mp4"); wav = os.path.join(d, "audio.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-vn", "-ac", "2", "-ar", "44100", wav], check=True)
out = {}
# 1) Lautheit (EBU R128) des Originals
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summ = r[r.rfind("Summary:"):]
def grab(key):
    m = re.search(key + r"\s*:?\s*(-?[\d.]+)", summ); return float(m.group(1)) if m else None
out["lufs_integrated"] = grab("I"); out["loudness_range_LU"] = grab("LRA"); out["true_peak_dbtp"] = grab("Peak")
# 2) Demucs 4 Stems
sd = os.path.join(d, "stems")
if not os.path.exists(os.path.join(sd, "htdemucs", "audio", "vocals.wav")):
    subprocess.run([sys.executable, "-m", "demucs", "-n", "htdemucs", "-o", sd, wav], check=True, capture_output=True)
st = {k: sf.read(os.path.join(sd, "htdemucs", "audio", f"{k}.wav"))[0].mean(axis=1) for k in ["vocals", "drums", "bass", "other"]}
sr = 44100
def rms_db(x, win=0.05):
    n = int(sr * win); m = len(x) // n
    e = np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(axis=1) + 1e-12); return 20 * np.log10(e)
R = {k: rms_db(x) for k, x in st.items()}
bg = st["drums"] + st["bass"] + st["other"]; Rbg = rms_db(bg)
voc_on = R["vocals"] > (R["vocals"].max() - 30)
out["voice_active_ratio"] = round(float(voc_on.mean()), 3)
out["stem_rms_db_when_voice"] = {k: round(float(np.median(R[k][voc_on])), 1) for k in R}
out["background_rms_db_when_voice"] = round(float(np.median(Rbg[voc_on])), 1)
out["background_rms_db_in_pauses"] = round(float(np.median(Rbg[~voc_on])), 1) if (~voc_on).any() else None
out["voice_minus_background_db"] = round(out["stem_rms_db_when_voice"]["vocals"] - out["background_rms_db_when_voice"], 1)
# Hintergrund-Verlauf je Sekunde (fuer Musik-Einsaetze / Stille)
per_s = Rbg[: len(Rbg) // 20 * 20].reshape(-1, 20).mean(axis=1)
out["background_db_per_second"] = [round(float(x), 1) for x in per_s]
import librosa
bgm = librosa.resample(bg.astype(np.float32), orig_sr=sr, target_sr=22050)
tempo, beats = librosa.beat.beat_track(y=bgm, sr=22050)
out["bg_tempo_bpm_estimate"] = round(float(np.atleast_1d(tempo)[0]), 1); out["bg_beat_count"] = int(len(beats))
chroma = librosa.feature.chroma_cqt(y=bgm, sr=22050).mean(axis=1)
names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
maj = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); mnr = np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
best = max([(np.corrcoef(np.roll(maj, i), chroma)[0, 1], names[i] + "-Dur") for i in range(12)] + [(np.corrcoef(np.roll(mnr, i), chroma)[0, 1], names[i] + "-Moll") for i in range(12)])
out["bg_key_estimate"] = best[1]; out["bg_key_confidence"] = round(float(best[0]), 2)
# SFX-Kandidaten: starke Onsets im Hintergrund (drums+other)
sfx = librosa.resample((st["drums"] + st["other"]).astype(np.float32), orig_sr=sr, target_sr=22050)
on = librosa.onset.onset_detect(y=sfx, sr=22050, units="time", delta=0.25, backtrack=False)
out["bg_strong_onsets"] = int(len(on)); out["bg_onset_times"] = [round(float(t), 2) for t in on[:200]]
# Tonhoehe der Stimme
vm = librosa.resample(st["vocals"].astype(np.float32), orig_sr=sr, target_sr=16000)
f0, vf, vp = librosa.pyin(vm, fmin=60, fmax=400, sr=16000, frame_length=1024)
f0v = f0[vf & ~np.isnan(f0)]
if len(f0v):
    out["voice_f0_median_hz"] = round(float(np.median(f0v)), 1)
    out["voice_f0_p10_p90_hz"] = [round(float(np.percentile(f0v, 10)), 1), round(float(np.percentile(f0v, 90)), 1)]
    out["voice_f0_range_semitones_p10_p90"] = round(float(12 * np.log2(np.percentile(f0v, 90) / np.percentile(f0v, 10))), 1)
# 3) Whisper Wortzeiten
from faster_whisper import WhisperModel
model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
segs, info = model.transcribe(vm, language=None, word_timestamps=True, vad_filter=False)
words = [{"w": w.word.strip(), "t0": round(w.start, 2), "t1": round(w.end, 2)} for s in segs for w in s.words]
out["language"] = info.language
out["word_count"] = len(words)
if words:
    dur = words[-1]["t1"] - words[0]["t0"]
    out["speech_span_s"] = round(dur, 2); out["words_per_minute"] = round(len(words) / dur * 60, 1)
    gaps = [round(words[i + 1]["t0"] - words[i]["t1"], 2) for i in range(len(words) - 1)]
    g = np.array(gaps)
    out["pause_over_0.3s"] = int((g > 0.3).sum()); out["pause_over_0.6s"] = int((g > 0.6).sum()); out["max_pause_s"] = float(g.max()) if len(g) else 0
    out["first_word_s"] = words[0]["t0"]; out["last_word_end_s"] = words[-1]["t1"]
json.dump(words, open(os.path.join(d, "words.json"), "w"), ensure_ascii=False, indent=0)
open(os.path.join(d, "transcript.txt"), "w").write(" ".join(w["w"] for w in words))
json.dump(out, open(os.path.join(d, "audio_metrics.json"), "w"), ensure_ascii=False, indent=1)
print(os.path.basename(d.rstrip("/")), {k: out[k] for k in out if k not in ("background_db_per_second", "bg_onset_times")})
