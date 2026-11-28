"""Shot detection + per-shot stats for one video. Usage: python3 -I shots.py video.mp4 outdir"""
import json, sys, os
from scenedetect import open_video, SceneManager
from scenedetect.detectors import AdaptiveDetector, ContentDetector
v, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
res = {}
for name, det in [("adaptive", AdaptiveDetector()), ("content27", ContentDetector(threshold=27.0))]:
    video = open_video(v)
    sm = SceneManager(); sm.add_detector(det)
    sm.detect_scenes(video, show_progress=False)
    sc = sm.get_scene_list()
    res[name] = [(round(a.get_seconds(), 3), round(b.get_seconds(), 3)) for a, b in sc]
json.dump(res, open(os.path.join(out, "shots.json"), "w"), indent=1)
for k, sc in res.items():
    d = [b - a for a, b in sc]
    if d:
        d2 = sorted(d)
        print(f"{k}: {len(sc)} shots, mean {sum(d)/len(d):.2f}s, median {d2[len(d2)//2]:.2f}s, min {d2[0]:.2f}s, max {d2[-1]:.2f}s")
