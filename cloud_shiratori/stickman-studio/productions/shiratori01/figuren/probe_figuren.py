import os, sys
os.environ["STIL_BESETZUNG"] = os.path.abspath(os.path.join(os.path.dirname(__file__), "besetzung_prod.py"))
sys.path.insert(0, r"C:/Users/Alika/stickman-studio/pipeline/studio/stil_3d_plastisch/figuren")
import sprite as SP
from besetzung_prod import NEU
out = os.path.join(os.path.dirname(__file__), "vorn"); os.makedirs(out, exist_ok=True)
for n in NEU:
    try:
        SP.zeichne_sprite(n, dict(aktion="stehen", mimik="neutral", t=0.5), os.path.join(out, n + ".png")); print("ok", n)
    except Exception as e: print("FEHLER", n, repr(e)[:200])
